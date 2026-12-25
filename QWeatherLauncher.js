// QWeather 启动器（极简防变砖版 + Gitee 主源 / GitHub Raw 兜底 + 24h 节流自动更新 + App 态双文件并行同步）：
// 1) 桌面小组件刷新且本地脚本已存在时：24 小时内直接本地秒开（不请求网络）；超过 24 小时静默检查一次主脚本更新（5s 短超时，失败后 1 小时内冷却不再请求），零触碰设置模块
// 2) App 内运行或本地脚本缺失时拉取线上最新脚本（Gitee 主源优先，失败自动回退 GitHub Raw，12s 超时），App 态并行同步主脚本与设置模块，校验通过后备份旧版(.bak)再更新；设置模块失败不阻塞主脚本运行
// 3) 新版启动异常时自动回滚至 .bak 并重试一次
//
// 参数说明（长按小组件 -> 编辑小组件 -> Parameter）：
// - 普通用户：留空即可！打开 Scriptable 点击运行本启动器，在图形化菜单中配置和风凭据。
// - 测试分支：填 dev（或 branch=dev）
// - 老用户兼容：仍支持 host,key[,token][,true] / branch||payload / 键值模式（优先级高于本地 Keychain）

const GITEE_REPO = "https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public";
const GITHUB_RAW_BASE = "https://raw.githubusercontent.com/Kelvin-Link/interesting-weather-widget";
const DEFAULT_BRANCH = "main";
const PRODUCTION_BRANCH = "main";
const TARGET_SCRIPT_FILENAME = "WeatherWidgetQWeather.js";
const SETTINGS_SCRIPT_FILENAME = "WeatherWidgetSettings.js";
const LAUNCHER_STATE_FILENAME = "weather-widget-launcher-state.json";
const BACKUP_SUFFIX = ".bak";
const MIN_SCRIPT_LENGTH = 200;
const REQUEST_TIMEOUT_SEC = 12;
const WIDGET_REQUEST_TIMEOUT_SEC = 5;
const WIDGET_UPDATE_TTL_MS = 24 * 60 * 60 * 1000;
const WIDGET_FAILURE_RETRY_MS = 60 * 60 * 1000;
const KNOWN_KV_PARAM_RE = /(?:^|[;&,，])\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken|jwttoken|mode|medium|mediummode)\s*=/i;
const KV_COMMA_SPLIT_RE = /[,，](?=\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken|jwttoken|mode|medium|mediummode)\s*=)/i;

const rawParam = String(args.widgetParameter || "").trim();
const parsed = parseLauncherParam(rawParam);
const branch = parsed.branch;
const forwardedParam = parsed.forwardedParam;
const ENCODED_BRANCH = encodeBranchPath(branch);
const RAW_URL = `${GITEE_REPO}/raw/${ENCODED_BRANCH}/${TARGET_SCRIPT_FILENAME}`;
const GITHUB_RAW_URL = `${GITHUB_RAW_BASE}/${ENCODED_BRANCH}/${TARGET_SCRIPT_FILENAME}`;
const RAW_URLS = [RAW_URL, GITHUB_RAW_URL];
const SETTINGS_RAW_URL = `${GITEE_REPO}/raw/${ENCODED_BRANCH}/${SETTINGS_SCRIPT_FILENAME}`;
const SETTINGS_GITHUB_RAW_URL = `${GITHUB_RAW_BASE}/${ENCODED_BRANCH}/${SETTINGS_SCRIPT_FILENAME}`;
const SETTINGS_RAW_URLS = [SETTINGS_RAW_URL, SETTINGS_GITHUB_RAW_URL];
const LOCAL_TARGET_FILENAME = resolveBranchLocalFilename(TARGET_SCRIPT_FILENAME, branch);
const LOCAL_SETTINGS_FILENAME = resolveBranchLocalFilename(SETTINGS_SCRIPT_FILENAME, branch);

const fm = FileManager.local();
const scriptPath = fm.joinPath(fm.documentsDirectory(), LOCAL_TARGET_FILENAME);
const backupPath = scriptPath + BACKUP_SUFFIX;
const settingsPath = fm.joinPath(fm.documentsDirectory(), LOCAL_SETTINGS_FILENAME);
const settingsBakPath = settingsPath + BACKUP_SUFFIX;
const statePath = fm.joinPath(fm.documentsDirectory(), LAUNCHER_STATE_FILENAME);
const runsInWidget = typeof config !== "undefined" && Boolean(config.runsInWidget);

let updated = false;
let updateError = null;
let settingsUpdated = false;
let settingsUpdateError = null;
let rolledBack = false;

const hasLocalScript = fm.fileExists(scriptPath);
const launcherState = readLauncherState(fm, statePath);
const nowMs = Date.now();
const shouldSkipRemoteFetch = runsInWidget && hasLocalScript && !shouldFetchRemoteInWidget(launcherState, branch, nowMs);

if (!runsInWidget) {
  const [coreResult, settingsResult] = await Promise.allSettled([
    fetchScriptWithFallback(RAW_URLS, REQUEST_TIMEOUT_SEC),
    fetchScriptWithFallback(SETTINGS_RAW_URLS, REQUEST_TIMEOUT_SEC),
  ]);

  if (coreResult.status === "fulfilled") {
    updated = backupAndWriteScript(fm, scriptPath, backupPath, coreResult.value);
    launcherState.activeBranch = branch;
    launcherState.lastSuccessAtByBranch[branch] = Date.now();
    delete launcherState.lastFailureAtByBranch[branch];
  } else {
    updateError = coreResult.reason;
    launcherState.lastFailureAtByBranch[branch] = Date.now();
  }

  if (settingsResult.status === "fulfilled") {
    settingsUpdated = backupAndWriteScript(fm, settingsPath, settingsBakPath, settingsResult.value);
  } else {
    settingsUpdateError = settingsResult.reason;
  }

  writeLauncherState(fm, statePath, launcherState);
} else if (!shouldSkipRemoteFetch) {
  try {
    const timeoutSec = hasLocalScript ? WIDGET_REQUEST_TIMEOUT_SEC : REQUEST_TIMEOUT_SEC;
    const remoteCode = await fetchScriptWithFallback(RAW_URLS, timeoutSec);
    updated = backupAndWriteScript(fm, scriptPath, backupPath, remoteCode);
    launcherState.activeBranch = branch;
    launcherState.lastSuccessAtByBranch[branch] = Date.now();
    delete launcherState.lastFailureAtByBranch[branch];
    writeLauncherState(fm, statePath, launcherState);
  } catch (e) {
    updateError = e;
    launcherState.lastFailureAtByBranch[branch] = Date.now();
    writeLauncherState(fm, statePath, launcherState);
  }
}

if (!fm.fileExists(scriptPath)) {
  throw new Error(`本地脚本不存在且拉取失败：${String(updateError)}`);
}

try {
  await executeScriptFile(scriptPath);
} catch (execErr) {
  if (updated && fm.fileExists(backupPath)) {
    const backupCode = fm.readString(backupPath);
    fm.writeString(scriptPath, backupCode);
    if (!runsInWidget && settingsUpdated && fm.fileExists(settingsBakPath)) {
      const settingsBackupCode = fm.readString(settingsBakPath);
      fm.writeString(settingsPath, settingsBackupCode);
    }
    rolledBack = true;
    delete launcherState.lastSuccessAtByBranch[branch];
    launcherState.lastFailureAtByBranch[branch] = Date.now();
    launcherState.activeBranch = "";
    writeLauncherState(fm, statePath, launcherState);
    if (!runsInWidget) {
      console.log(`新版本脚本运行异常，已自动回滚至上一可用版本：${String(execErr)}`);
    }
    await executeScriptFile(scriptPath);
  } else {
    throw execErr;
  }
}

if (!runsInWidget && updateError) {
  console.log(`更新失败，已使用本地缓存脚本运行：${String(updateError)}`);
} else if (!runsInWidget && rolledBack) {
  console.log("已回滚并运行上一可用版本脚本");
} else if (!runsInWidget && updated) {
  console.log("已更新并运行最新脚本");
}
if (!runsInWidget && settingsUpdateError) {
  console.log(`设置模块更新失败，主脚本将继续使用本地缓存或自愈加载：${String(settingsUpdateError)}`);
}

function encodeBranchPath(branchName) {
  return String(branchName || DEFAULT_BRANCH)
    .split("/")
    .filter(Boolean)
    .map(seg => encodeURIComponent(seg))
    .join("/");
}

function appendCacheBuster(url) {
  const sep = String(url || "").includes("?") ? "&" : "?";
  return `${url}${sep}_t=${Date.now()}`;
}

async function fetchAndValidateScript(url, timeoutSec) {
  const req = new Request(appendCacheBuster(url));
  req.headers = { "Cache-Control": "no-cache" };
  req.timeoutInterval = timeoutSec;
  const remoteCode = await req.loadString();
  validateRemoteScript(remoteCode, req.response);
  return remoteCode;
}

async function fetchScriptWithFallback(urls, timeoutSec) {
  const list = Array.isArray(urls)
    ? urls.filter((u, idx, arr) => Boolean(u) && arr.indexOf(u) === idx)
    : [];
  if (list.length === 0) {
    throw new Error("未配置可用的远端脚本地址");
  }
  const errors = [];
  for (const url of list) {
    try {
      return await fetchAndValidateScript(url, timeoutSec);
    } catch (err) {
      const reason = String((err && err.message) || err);
      errors.push(`[${url}] ${reason}`);
    }
  }
  throw new Error(`所有远端源均拉取失败：${errors.join("；")}`);
}

// 远端脚本校验：与 WeatherWidgetQWeather.js 的 validateRemoteSettingsCode 保持双侧同步。
function validateRemoteScript(code, response) {
  if (response && typeof response.statusCode === "number" && response.statusCode !== 200) {
    throw new Error(`远端拉取失败（HTTP ${response.statusCode}）`);
  }
  if (response && response.headers && typeof response.headers === "object") {
    for (const [k, v] of Object.entries(response.headers)) {
      if (String(k).toLowerCase() === "content-type" && /text\/html/i.test(String(v || ""))) {
        throw new Error("远端返回了 HTML 页面而非脚本");
      }
    }
  }
  const trimmed = String(code || "").trim();
  if (!trimmed || trimmed.length < MIN_SCRIPT_LENGTH) {
    throw new Error("远端脚本内容异常或过短");
  }
  if (trimmed.startsWith("<")) {
    throw new Error("远端返回内容疑似 HTML/XML，拒绝覆盖");
  }
  try {
    new Function(code);
  } catch (syntaxErr) {
    throw new Error(`远端脚本语法预检失败：${String(syntaxErr && syntaxErr.message ? syntaxErr.message : syntaxErr)}`);
  }
}

function backupAndWriteScript(fileManager, targetPath, bakPath, remoteCode) {
  const hasLocal = fileManager.fileExists(targetPath);
  const localCode = hasLocal ? fileManager.readString(targetPath) : "";
  if (hasLocal && localCode === remoteCode) {
    return false;
  }
  if (hasLocal && localCode) {
    fileManager.writeString(bakPath, localCode);
  }
  fileManager.writeString(targetPath, remoteCode);
  return true;
}

async function executeScriptFile(targetPath) {
  const code = fm.readString(targetPath);
  // 将密钥参数透传给主脚本（主脚本按 args.widgetParameter 读取）
  args.widgetParameter = forwardedParam;
  // 向主脚本注入当前拉取分支、主/兜底仓库地址与本地设置模块文件名，用于分支级调试与按分支隔离加载。
  globalThis.__WEATHER_LAUNCH_BRANCH__ = branch;
  globalThis.__WEATHER_LAUNCH_REPO__ = GITEE_REPO;
  globalThis.__WEATHER_LAUNCH_FALLBACK_RAW_BASE__ = GITHUB_RAW_BASE;
  globalThis.__WEATHER_SETTINGS_FILENAME__ = LOCAL_SETTINGS_FILENAME;
  // 先清理旧的 Promise 句柄，再等待主脚本异步 main() 完成，避免脚本提前退出。
  globalThis.__WEATHER_MAIN_PROMISE__ = null;
  const wrapped = `(async () => {\n${code}\n})();`;
  await eval(wrapped);
  if (globalThis.__WEATHER_MAIN_PROMISE__ && typeof globalThis.__WEATHER_MAIN_PROMISE__.then === "function") {
    await globalThis.__WEATHER_MAIN_PROMISE__;
  }
}

function parseLauncherParam(text) {
  if (!text) {
    return { branch: DEFAULT_BRANCH, forwardedParam: "" };
  }

  // 显式格式：branch||payload
  if (text.includes("||")) {
    const i = text.indexOf("||");
    const b = sanitizeBranchName(text.slice(0, i).trim() || DEFAULT_BRANCH);
    const p = text.slice(i + 2).trim();
    return { branch: b, forwardedParam: p };
  }

  // 键值模式：branch=...;host=...;key=...;token=...;mac=true（支持单键值与逗号/分号/与号混合分隔）
  if (looksLikeKvParam(text)) {
    const kv = parseKvParam(text);
    const branch = sanitizeBranchName(kv.branch || kv.b || DEFAULT_BRANCH);
    const forwardedParam = buildForwardedPayloadFromKv(kv);
    return { branch, forwardedParam };
  }

  // 单值显示模式（daily / overview）优先透传给主脚本，避免被误识别为分支名
  const lowerText = text.toLowerCase();
  if (lowerText === "daily" || lowerText === "overview") {
    return { branch: DEFAULT_BRANCH, forwardedParam: `mode=${lowerText}` };
  }

  // 单值分支（排除明显是和风 API 域名的输入，交由主脚本提示缺少 Key）
  if (
    /^[A-Za-z0-9._/-]+$/.test(text) &&
    !text.includes(",") &&
    !/\.qweather(?:api)?\.com(?:\/|$)/i.test(text)
  ) {
    return { branch: sanitizeBranchName(text), forwardedParam: "" };
  }

  // 其余视为密钥参数，分支走默认
  return { branch: DEFAULT_BRANCH, forwardedParam: text };
}

function looksLikeKvParam(text) {
  return KNOWN_KV_PARAM_RE.test(String(text || ""));
}

function parseKvParam(text) {
  const result = {};
  const rawSegments = String(text || "")
    .split(/[;&]/)
    .flatMap(seg => seg.split(KV_COMMA_SPLIT_RE))
    .map(s => s.trim())
    .filter(Boolean);

  for (const item of rawSegments) {
    const i = item.indexOf("=");
    if (i <= 0) continue;
    const key = item.slice(0, i).trim().toLowerCase();
    const value = item.slice(i + 1).trim();
    if (!key) continue;
    result[key] = value;
  }
  return result;
}

function buildForwardedPayloadFromKv(kv) {
  // 主脚本当前兼容的位置参数格式：host,key[,token]
  // 其中第三位在无 token 场景下可用于 mac 标记（true/false）。
  const host = (kv.host || kv.apihost || "").trim();
  const key = (kv.key || kv.apikey || "").trim();
  const token = (kv.token || kv.apitoken || kv.jwttoken || "").trim();
  const mac = normalizeBoolString(kv.mac || kv.m || "");
  const mode = (kv.mode || kv.medium || kv.mediummode || "").trim();

  if (kv.payload) {
    const payloadStr = String(kv.payload).trim();
    if (!mode) return payloadStr;
    if (payloadStr.startsWith("{")) {
      try {
        const parsedObj = JSON.parse(payloadStr);
        if (parsedObj && typeof parsedObj === "object" && !Array.isArray(parsedObj)) {
          const hasModeKey = Object.keys(parsedObj).some(
            k => /^(?:mode|mediummode|medium)$/i.test(k) &&
              parsedObj[k] !== undefined &&
              parsedObj[k] !== null &&
              String(parsedObj[k]).trim() !== ""
          );
          if (!hasModeKey) {
            parsedObj.mode = mode;
          }
          return JSON.stringify(parsedObj);
        }
      } catch (_) {}
      return payloadStr;
    }
    if (looksLikeKvParam(payloadStr)) {
      if (!/(?:^|[;&,，])\s*(?:mode|medium|mediummode)\s*=/i.test(payloadStr)) {
        return `${payloadStr};mode=${mode}`;
      }
      return payloadStr;
    }
    if (payloadStr.includes("|")) {
      const hasPipeMode = payloadStr.split("|").some(seg => /^(?:daily|overview)$/i.test(seg.trim()));
      return hasPipeMode ? payloadStr : `${payloadStr}|${mode}`;
    }
    const hasCommaMode = payloadStr.split(/[,，]/).some(seg => /^(?:daily|overview)$/i.test(seg.trim()));
    return hasCommaMode ? payloadStr : `${payloadStr},${mode}`;
  }

  if (mode) {
    const kvParts = [];
    if (host) kvParts.push(`host=${host}`);
    if (key) kvParts.push(`key=${key}`);
    if (token) kvParts.push(`token=${token}`);
    if (mac) kvParts.push(`mac=${mac}`);
    kvParts.push(`mode=${mode}`);
    return kvParts.join(";");
  }

  const parts = [];
  if (host) parts.push(host);
  if (key) parts.push(key);

  if (token) {
    parts.push(token);
  } else if (mac) {
    // 兼容当前主脚本“第三位作为 mac 标记”的行为。
    parts.push(mac);
  }
  return parts.join(",");
}

function normalizeBoolString(v) {
  const s = String(v || "").trim().toLowerCase();
  if (!s) return "";
  if (s === "true" || s === "1" || s === "yes" || s === "on") return "true";
  if (s === "false" || s === "0" || s === "no" || s === "off") return "false";
  return String(v || "").trim();
}

function sanitizeBranchName(branch) {
  const b = String(branch || "").trim();
  if (!b) return DEFAULT_BRANCH;
  return /^[A-Za-z0-9._/-]+$/.test(b) ? b : DEFAULT_BRANCH;
}

// 分支文件名 sanitize：与 WeatherWidgetQWeather.js 的 resolveBranchScopedFilename 保持双侧同步。
function resolveBranchLocalFilename(baseFilename, branchName, canonicalBranch = PRODUCTION_BRANCH) {
  const b = String(branchName || "").trim();
  if (!b || b === canonicalBranch) return baseFilename;
  const safeBranch = b.replace(/[^A-Za-z0-9._-]+/g, "_").replace(/\.{2,}/g, "_").replace(/^[._]+|[._]+$/g, "") || "branch";
  return baseFilename.replace(/\.js$/i, `.${safeBranch}.js`);
}

function readLauncherState(fileManager, targetStatePath) {
  const empty = {
    activeBranch: "",
    lastSuccessAtByBranch: {},
    lastFailureAtByBranch: {},
  };
  try {
    if (!fileManager.fileExists(targetStatePath)) return empty;
    const raw = fileManager.readString(targetStatePath);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return empty;
    return {
      activeBranch: typeof parsed.activeBranch === "string" ? parsed.activeBranch : "",
      lastSuccessAtByBranch:
        parsed.lastSuccessAtByBranch && typeof parsed.lastSuccessAtByBranch === "object"
          ? { ...parsed.lastSuccessAtByBranch }
          : {},
      lastFailureAtByBranch:
        parsed.lastFailureAtByBranch && typeof parsed.lastFailureAtByBranch === "object"
          ? { ...parsed.lastFailureAtByBranch }
          : {},
    };
  } catch (_) {
    return empty;
  }
}

function writeLauncherState(fileManager, targetStatePath, state) {
  try {
    fileManager.writeString(targetStatePath, JSON.stringify(state));
  } catch (_) {}
}

function shouldFetchRemoteInWidget(state, branchName, nowMs) {
  if (!state || typeof state !== "object") {
    return true;
  }
  const lastFailureAt = Number(state.lastFailureAtByBranch && state.lastFailureAtByBranch[branchName]) || 0;
  if (lastFailureAt > 0 && nowMs >= lastFailureAt && (nowMs - lastFailureAt) < WIDGET_FAILURE_RETRY_MS) {
    return false;
  }
  if (state.activeBranch !== branchName) {
    return true;
  }
  const lastSuccessAt = Number(state.lastSuccessAtByBranch && state.lastSuccessAtByBranch[branchName]) || 0;
  if (lastSuccessAt > 0 && nowMs >= lastSuccessAt && (nowMs - lastSuccessAt) < WIDGET_UPDATE_TTL_MS) {
    return false;
  }
  return true;
}
