// QWeather 启动器：
// 1) 拉取线上最新脚本到本地
// 2) 本地存在脚本则执行（用于作为小组件入口脚本）

const GITEE_REPO = "https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public";
const DEFAULT_BRANCH = "main";
const TARGET_SCRIPT_FILENAME = "WeatherWidgetQWeather.js";
const REQUEST_TIMEOUT_SEC = 12;

// 参数规则：
// 1) 仅分支：main / dev
// 2) 仅密钥：host,key[,token][,true]（默认分支 DEFAULT_BRANCH）
// 3) 分支+密钥：branch||host,key[,token][,true]
// 4) 键值模式（推荐，便于扩展）：
//    branch=dev;host=xxx;key=xxx;token=xxx
//    branch=dev&host=xxx&key=xxx&mac=true
const rawParam = String(args.widgetParameter || "").trim();
const parsed = parseLauncherParam(rawParam);
const branch = parsed.branch;
const forwardedParam = parsed.forwardedParam;
const RAW_URL = `${GITEE_REPO}/raw/${encodeURIComponent(branch)}/${TARGET_SCRIPT_FILENAME}`;

const fm = FileManager.local();
const scriptPath = fm.joinPath(fm.documentsDirectory(), TARGET_SCRIPT_FILENAME);

let updated = false;
let updateError = null;

try {
  const req = new Request(RAW_URL);
  req.timeoutInterval = REQUEST_TIMEOUT_SEC;
  const remoteCode = await req.loadString();

  if (!remoteCode || remoteCode.trim().length < 200) {
    throw new Error("远端脚本内容异常");
  }

  const localCode = fm.fileExists(scriptPath) ? fm.readString(scriptPath) : "";
  if (localCode !== remoteCode) {
    fm.writeString(scriptPath, remoteCode);
    updated = true;
  }
} catch (e) {
  updateError = e;
}

if (!fm.fileExists(scriptPath)) {
  throw new Error(`本地脚本不存在且拉取失败：${String(updateError)}`);
}

// 读取并执行本地脚本
const code = fm.readString(scriptPath);
await (async function runDownloadedScript() {
  // 将密钥参数透传给主脚本（主脚本按 args.widgetParameter 读取）
  args.widgetParameter = forwardedParam;
  // 向主脚本注入当前拉取分支，用于分支级调试开关。
  globalThis.__WEATHER_LAUNCH_BRANCH__ = branch;
  // 先清理旧的 Promise 句柄，再等待主脚本异步 main() 完成，避免脚本提前退出。
  globalThis.__WEATHER_MAIN_PROMISE__ = null;
  const wrapped = `(async () => {\n${code}\n})();`;
  await eval(wrapped);
  if (globalThis.__WEATHER_MAIN_PROMISE__ && typeof globalThis.__WEATHER_MAIN_PROMISE__.then === "function") {
    await globalThis.__WEATHER_MAIN_PROMISE__;
  }
})();

if (!config.runsInWidget && updateError) {
  console.log(`更新失败，已使用本地缓存脚本运行：${String(updateError)}`);
} else if (!config.runsInWidget && updated) {
  console.log("已更新并运行最新脚本");
}

const KNOWN_KV_PARAM_RE = /(?:^|[;&,，])\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken)\s*=/i;
const KV_COMMA_SPLIT_RE = /[,，](?=\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken)\s*=)/i;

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

  // 单值分支
  if (/^[A-Za-z0-9._/-]+$/.test(text) && !text.includes(",")) {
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
  const token = (kv.token || kv.apitoken || "").trim();
  const mac = normalizeBoolString(kv.mac || kv.m || "");

  if (kv.payload) return String(kv.payload).trim();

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
