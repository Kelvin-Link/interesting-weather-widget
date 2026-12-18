const QWEATHER_TOKEN = "";
const QWEATHER_KEY = "";
const QWEATHER_API_HOST = "";
const QWEATHER_SIGNUP_URL = "https://dev.qweather.com/docs/start/";
const WIDGET_PADDING = { top: 30, left: 0, bottom: 16, right: 0 };
const EXTRA_WIDGET_PADDING = { top: 0, left: 16, bottom: 0, right: 16 }; // 参数最后一位为 true 时追加
const TARGET_OUTER_SIDE_MARGIN = 18; // 从 widget 外边缘到长条的总边距（pt）
const CACHE_FILENAME = "weather-widget-cache-qweather.json";
const LAST_LOCATION_FILENAME = "weather-widget-last-location-qweather.json";
const LOCATION_TIMEOUT_SECONDS = 5.5;
const BG_SPECKLE_VERSION = "v5";

// iOS（iPhone + iPad）小组件宽度映射（pt）。key 为 "短边x长边"。
// 来源：机型尺寸对照表，包含 Medium/Large 两档；iPad 使用“设备”列尺寸。
const IOS_WIDGET_SIZE_MAP = {
    // iPhone
    "320x568": { medium: 292, large: 311 },
    "375x667": { medium: 321, large: 337 },
    "375x812": { medium: 329, large: 345 },
    "390x844": { medium: 338, large: 354 },
    "393x852": { medium: 338, large: 354 },
    "402x874": { medium: 352, large: 370 },
    "414x736": { medium: 321, large: 337 },
    "414x896": { medium: 360, large: 379 },
    "428x926": { medium: 364, large: 382 },
    "430x932": { medium: 364, large: 382 },
    "440x956": { medium: 376, large: 394 },
    // iPad
    "744x1133": { medium: 260, large: 260 },
    "768x1024": { medium: 260, large: 260 },
    "810x1080": { medium: 272, large: 272 },
    "820x1180": { medium: 300, large: 300 },
    "834x1112": { medium: 288, large: 288 },
    "834x1194": { medium: 300, large: 300 },
    "954x1373": { medium: 350, large: 350 },
    "970x1389": { medium: 350, large: 350 },
    "1024x1366": { medium: 356, large: 356 },
    "1192x1590": { medium: 412, large: 412 },
};

const BG_PAPER_GRAIN_BASE = {
    tilePx: 128,
    tilePt: 64,
    sigmaFinePx: 0.8,
    sigmaCoarsePx: 2.0,
    seed: 20261219,
};

const BG_PAPER_GRAIN_LIGHT = {
    ...BG_PAPER_GRAIN_BASE,
    baseRgb: [252, 178, 0],
    highlightDelta: [2.1, 3.2, 2.3],
    shadowDelta: [-2.7, -3.4, 0.0],
};

const BG_PAPER_GRAIN_DARK = {
    ...BG_PAPER_GRAIN_BASE,
    baseRgb: [46, 50, 56],
    highlightDelta: [2.8, 2.9, 3.1],
    shadowDelta: [-2.8, -2.9, -3.1],
};

function makeColor(hex) {
    if (typeof Color !== "undefined") return new Color(hex);
    return { hex: String(hex) };
}

function detectDarkMode() {
    if (typeof Device !== "undefined" && typeof Device.isUsingDarkAppearance === "function") {
        try {
            return Boolean(Device.isUsingDarkAppearance());
        } catch (_) {
            return false;
        }
    }
    return false;
}

let IS_DARK_MODE = detectDarkMode();
let THEME = buildTheme(IS_DARK_MODE);

function buildTheme(isDark) {
    if (!isDark) {
        return {
            isDark: false,
            bgHex: "#FCB200",
            bg: makeColor("#FCB200"),
            tempAccent: makeColor("#1C130C"),
            textPrimary: makeColor("#1C130C"),
            textSecondary: makeColor("#AF7A10"),
            timelineBase: makeColor("#AB6201"),
            timelineRain: makeColor("#39AEE8"),
            timelineNight: makeColor("#393939"),
            timelineNightText: makeColor("#FEFFF8"),
            timelineNightDark: "#1E160E",
            timelineNightLight: "#4A423B",
            timelineDayDark: "#8E4E00",
            timelineDayLight: "#B77712",
            iconCloudHex: "#1D0B00",
            iconCloudSecondaryHex: "#5A3306",
            iconSunHex: "#FEFFF8",
            iconRainHex: "#3FC4FF",
            iconCloud: makeColor("#1D0B00"),
            iconCloudSecondary: makeColor("#5A3306"),
            iconSun: makeColor("#FEFFF8"),
            iconRain: makeColor("#3FC4FF"),
        };
    }

    // 夜间仅换配色，不改字体与图标结构。
    return {
        isDark: true,
        bgHex: "#2E3238",
        bg: makeColor("#2E3238"),
        tempAccent: makeColor("#FFC21A"),
        textPrimary: makeColor("#F4F6F8"),
        textSecondary: makeColor("#8B9098"),
        timelineBase: makeColor("#945400"),
        timelineRain: makeColor("#39AEE8"),
        timelineNight: makeColor("#3A3F47"),
        timelineNightText: makeColor("#FEFFF8"),
        timelineNightDark: "#2A2E35",
        timelineNightLight: "#666D78",
        timelineDayDark: "#7A4500",
        timelineDayLight: "#A8670E",
        iconCloudHex: "#FCB200",
        iconCloudSecondaryHex: "#9C6A00",
        iconSunHex: "#FEFFF8",
        iconRainHex: "#39AEE8",
        iconCloud: makeColor("#FCB200"),
        iconCloudSecondary: makeColor("#9C6A00"),
        iconSun: makeColor("#FEFFF8"),
        iconRain: makeColor("#39AEE8"),
    };
}

// 可调参数统一放在顶部，便于手动微调。
const TUNE = {
    header: {
        tempFontLarge: 117,
        tempFontMedium: 97,
        tempImageWidthFactor: 0.36,
        tempImageWidthBaseChars: 0.02,
        tempImageTopInset: 2,
        tempGlyphScaleXLarge: 0.78,
        tempGlyphScaleXMedium: 0.78,
        tempMetaSpacer: 7,
        metaTopSpacer: 1,
        cityFontLarge: 12,
        cityFontMedium: 10,
        condFontLarge: 28,
        condFontMedium: 24,
        condScale: 0.8,
        iconTopSpacer: 6,
        iconWLarge: 118,
        iconWMedium: 92,
        iconHLarge: 72,
        iconHMedium: 56,
    },
    timeline: {
        baseHeightLarge: 64,
        baseHeightMedium: 60,
        labelsTopSpacer: 4,
        labelsImageHeight: 20,
        labelsCanvasHeight: 40,
        labelsFontLarge: 19,
        labelsFontMedium: 17,
        labelsRectWidth: 52,
        labelsMarks: [3, 6, 9, 12, 15, 18, 21],
        numberFont: 48,
        numberYFactor: 0.8,
        numberYOffset: 1.5,
    },
    daily: {
        dayFontBase: 13,
        hiFontBase: 36,
        lowFontBase: 30,
        iconWBase: 36,
        iconHBase: 30,
        iconPadTop: 0,
        iconPadBottom: 8,
    },
};

const VALID_CONDITIONS = [
    "clear",
    "partly_cloudy",
    "cloudy",
    "overcast",
    "rain",
    "thunder",
    "sleet",
    "snow",
    "fog",
    "haze",
    "wind",
];

const CONFIG = {
    useLiveData: true,
    cacheMinutes: 20,
    enableSpeckleTexture: true,
    qweatherToken: QWEATHER_TOKEN,
    qweatherKey: QWEATHER_KEY,
    qweatherApiHost: QWEATHER_API_HOST,
    useCurrentLocation: true,
    location: {
        name: "SEATTLE",
        latitude: 47.6062,
        longitude: -122.3321,
    },
};

let RUNTIME_ENABLE_EXTRA_PADDING = false;
let RUNTIME_MAC_MODE_HINT = false;
let RUNTIME_KV_PARAMS = {};

function getRuntimeBranchName() {
    return String(globalThis.__WEATHER_LAUNCH_BRANCH__ || "").trim().toLowerCase();
}

function isDevBranch() {
    return getRuntimeBranchName() === "dev";
}

function getRuntimeDeviceLine() {
    const system = String(typeof Device !== "undefined" && Device.systemName ? Device.systemName() : "UnknownOS");
    const model = String(typeof Device !== "undefined" && Device.model ? Device.model() : "UnknownModel");
    return `${system}/${model}`;
}

function getRuntimeSizeLine() {
    const screen = typeof Device !== "undefined" && Device.screenSize ? Device.screenSize() : { width: 393, height: 852 };
    const w = Math.min(screen.width, screen.height);
    const h = Math.max(screen.width, screen.height);
    return `${w}x${h}`;
}

function getRuntimeMacModeLine() {
    return `mac mode: ${RUNTIME_MAC_MODE_HINT ? "true" : "false"}`;
}

// 分支级调试开关：仅当启动器分支为 dev 时生效。
const IS_DEV_BRANCH = isDevBranch();
const DEV_FORCE_CONDITION = null; // 可填 11 类天气之一
const DEV_APPLY_TO_TIMELINE = false;
const DEV_APPLY_TO_DAILY = false;
const DEV_LOG_DAILY_COUNT = true;

const SAMPLE_DATA = {
    location: "SEATTLE",
    conditionText: "多云",
    currentTemp: 21,
    high: 21,
    low: 13,
    currentCondition: "cloudy",
    hourly: [
        "cloudy", "cloudy", "cloudy", "cloudy", "cloudy", "clear",
        "clear", "clear", "clear", "clear", "clear", "clear",
        "cloudy", "cloudy", "cloudy", "cloudy", "cloudy", "cloudy",
        "cloudy", "cloudy", "cloudy", "cloudy", "cloudy", "cloudy",
    ],
    hourlyTemps: [
        24, 23, 23, 22, 22, 21, 21, 20, 19, 18, 17, 16,
        15, 14, 13, 12, 11, 12, 13, 14, 16, 18, 20, 22,
    ],
    hourlyTimes: Array.from({ length: 24 }, (_, i) => {
        const hour = (14 + i) % 24;
        const day = 14 + i >= 24 ? "2026-12-19" : "2026-12-18";
        return `${day}T${String(hour).padStart(2, "0")}:00+08:00`;
    }),
    startHour: 14,
    daily: [
        { day: "今天", fxDate: "2026-12-18", sunrise: "07:00", sunset: "17:00", cond: "partly_cloudy", high: 25, low: 10 },
        { day: "周五", fxDate: "2026-12-19", sunrise: "07:00", sunset: "17:00", cond: "rain", high: 30, low: 14 },
        { day: "周六", fxDate: "2026-12-20", sunrise: "07:01", sunset: "17:00", cond: "partly_cloudy", high: 24, low: 11 },
        { day: "周日", fxDate: "2026-12-21", sunrise: "07:01", sunset: "17:01", cond: "rain", high: 27, low: 10 },
        { day: "周一", fxDate: "2026-12-22", sunrise: "07:02", sunset: "17:01", cond: "rain", high: 27, low: 14 },
        { day: "周二", fxDate: "2026-12-23", sunrise: "07:02", sunset: "17:02", cond: "partly_cloudy", high: 29, low: 14 },
        { day: "周三", fxDate: "2026-12-24", sunrise: "07:03", sunset: "17:02", cond: "partly_cloudy", high: 29, low: 15 },
    ],
};

// ===== 运行时参数 =====
function normalizeApiHost(rawHost) {
    if (typeof rawHost !== "string") return "";
    let cleaned = rawHost.trim();
    if (!cleaned) return "";
    cleaned = cleaned.replace(/^https?:\/\//i, "");
    const slashIdx = cleaned.indexOf("/");
    if (slashIdx >= 0) {
        cleaned = cleaned.slice(0, slashIdx);
    }
    return cleaned.trim().replace(/\/+$/, "");
}

// 运行时注入密钥；缺失则直接报错退出。
function applyRuntimeSecrets(targetConfig, rawParam) {
    const text = String(rawParam || "").trim();
    RUNTIME_KV_PARAMS = {};

    let host = "";
    let key = "";
    let token = "";

    if (text.startsWith("{")) {
        // 可选兼容：JSON 格式 {"host":"...","key":"...","token":"...","mac":true,"padding":true}
        let parsed = null;
        try {
            parsed = JSON.parse(text);
        } catch (_) {
            parsed = null;
        }
        if (parsed && typeof parsed === "object") {
            RUNTIME_MAC_MODE_HINT = parseBooleanLike(parsed.mac !== undefined ? parsed.mac : parsed.m);
            if (hasOwnValue(parsed, "padding") || hasOwnValue(parsed, "pad") || hasOwnValue(parsed, "p")) {
                const padVal = parsed.padding !== undefined ? parsed.padding : (parsed.pad !== undefined ? parsed.pad : parsed.p);
                RUNTIME_ENABLE_EXTRA_PADDING = parseBooleanLike(padVal);
            } else {
                RUNTIME_ENABLE_EXTRA_PADDING = false;
            }
            host = normalizeApiHost(String(parsed.host || parsed.apiHost || targetConfig.qweatherApiHost || ""));
            key = String(parsed.key || parsed.apiKey || targetConfig.qweatherKey || "").trim();
            token = String(parsed.token || parsed.apiToken || targetConfig.qweatherToken || "").trim();
        }
    } else if (text.includes("|") && !text.includes("=")) {
        // 可选兼容：key|host 格式
        RUNTIME_MAC_MODE_HINT = false;
        RUNTIME_ENABLE_EXTRA_PADDING = false;
        const parts = text.split("|").map(s => s.trim());
        key = String(parts[0] || targetConfig.qweatherKey || "").trim();
        host = normalizeApiHost(String(parts.slice(1).join("|") || targetConfig.qweatherApiHost || ""));
        token = String(targetConfig.qweatherToken || "").trim();
    } else {
        const kv = parseRuntimeKv(text);
        RUNTIME_KV_PARAMS = kv;

        if (Object.keys(kv).length > 0) {
            // 键值模式：host=...;key=...;token=...;mac=true
            RUNTIME_MAC_MODE_HINT = parseBooleanLike(kv.mac || kv.m || "");
            if (hasOwnValue(kv, "padding") || hasOwnValue(kv, "pad") || hasOwnValue(kv, "p")) {
                const padValue = kv.padding || kv.pad || kv.p;
                RUNTIME_ENABLE_EXTRA_PADDING = parseBooleanLike(padValue);
            } else {
                RUNTIME_ENABLE_EXTRA_PADDING = false;
            }
            host = normalizeApiHost(String(kv.host || targetConfig.qweatherApiHost || ""));
            key = String(kv.key || targetConfig.qweatherKey || "").trim();
            token = String(kv.token || targetConfig.qweatherToken || "").trim();
        } else {
            // 旧格式：host,key[,token][,true]
            RUNTIME_MAC_MODE_HINT = parseThirdParamBoolean(text);
            const parts = splitRuntimeParams(text);
            if (parts.length > 0 && isBooleanString(parts[parts.length - 1])) {
                RUNTIME_ENABLE_EXTRA_PADDING = parseBooleanString(parts.pop());
            } else {
                RUNTIME_ENABLE_EXTRA_PADDING = false;
            }
            host = normalizeApiHost(String(parts[0] || targetConfig.qweatherApiHost || ""));
            key = String(parts[1] || targetConfig.qweatherKey || "").trim();
            token = String(parts[2] || targetConfig.qweatherToken || "").trim();
        }
    }

    if (!host) {
        throw new Error(
            "缺少和风 API Host。请在小组件参数填写: host,key 或 host,key,token，或键值格式 host=...;key=..."
        );
    }
    if (!key && !token) {
        throw new Error(
            "缺少和风凭据。请在小组件参数填写: host,key 或 host,key,token，或键值格式 host=...;key=..."
        );
    }

    targetConfig.qweatherApiHost = host;
    targetConfig.qweatherKey = key;
    targetConfig.qweatherToken = token;
}

// 统一读取运行时键值参数（仅当使用 key=value 传参时有值）。
function getRuntimeParam(key, fallback = "") {
    const k = String(key || "").trim().toLowerCase();
    if (!k) return fallback;
    if (!Object.prototype.hasOwnProperty.call(RUNTIME_KV_PARAMS, k)) return fallback;
    const v = RUNTIME_KV_PARAMS[k];
    return v == null ? fallback : String(v);
}

function getRuntimeState() {
    return {
        enableExtraPadding: RUNTIME_ENABLE_EXTRA_PADDING,
        macModeHint: RUNTIME_MAC_MODE_HINT,
        kvParams: { ...RUNTIME_KV_PARAMS },
        isDarkMode: IS_DARK_MODE,
    };
}

function isBooleanString(value) {
    const v = String(value || "").trim().toLowerCase();
    return v === "true" || v === "false";
}

function parseBooleanString(value) {
    return String(value || "").trim().toLowerCase() === "true";
}

function parseThirdParamBoolean(rawParam) {
    const parts = splitRuntimeParams(rawParam);
    const third = String(parts[2] || "").toLowerCase();
    return third === "true" || third === "1" || third === "yes";
}

function splitRuntimeParams(rawParam) {
    return String(rawParam || "")
        .split(/[，,]/)
        .map(s => s.trim())
        .filter(Boolean);
}

function parseRuntimeKv(rawParam) {
    const text = String(rawParam || "").trim();
    if (!text.includes("=")) return {};
    const out = {};
    const items = text.split(/[;&]/).map(s => s.trim()).filter(Boolean);
    for (const item of items) {
        const idx = item.indexOf("=");
        if (idx <= 0) continue;
        const k = item.slice(0, idx).trim().toLowerCase();
        const v = item.slice(idx + 1).trim();
        if (!k) continue;
        out[k] = v;
    }
    return out;
}

function parseBooleanLike(value) {
    if (typeof value === "boolean") return value;
    const s = String(value || "").trim().toLowerCase();
    return s === "true" || s === "1" || s === "yes" || s === "on";
}

function hasOwnValue(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
}

function getRuntimeWidgetPadding() {
    if (!RUNTIME_ENABLE_EXTRA_PADDING) return WIDGET_PADDING;
    return {
        top: WIDGET_PADDING.top + EXTRA_WIDGET_PADDING.top,
        left: WIDGET_PADDING.left + EXTRA_WIDGET_PADDING.left,
        bottom: WIDGET_PADDING.bottom + EXTRA_WIDGET_PADDING.bottom,
        right: WIDGET_PADDING.right + EXTRA_WIDGET_PADDING.right,
    };
}

// 判断是否为“缺少凭据/配置”的错误。
function isCredentialConfigError(error) {
    if (isFatalConfigError(error)) return true;
    const message = String((error && error.message) || error || "");
    return message.includes("缺少和风") || message.includes("请先在小组件参数中填写");
}

// 缺少凭据时：Widget 展示跳转入口；App 手动运行直接打开注册页。
async function presentCredentialSetup(error) {
    const message = String((error && error.message) || "缺少和风凭据");
    const runsInWidget = typeof config !== "undefined" ? Boolean(config.runsInWidget) : false;
    if (!runsInWidget) {
        console.log(`[weather-widget-qweather] ${message}`);
        if (typeof Alert !== "undefined") {
            const shouldOpen = await confirmOpenSignup(message);
            if (shouldOpen && typeof Safari !== "undefined" && typeof Safari.open === "function") {
                await Safari.open(QWEATHER_SIGNUP_URL);
            }
        }
        return;
    }

    const hintWidget = new ListWidget();
    hintWidget.backgroundColor = THEME.bg;
    hintWidget.setPadding(20, 18, 20, 18);
    const title = hintWidget.addText("请先配置和风天气凭据");
    title.textColor = THEME.textPrimary;
    title.font = Font.boldSystemFont(16);
    hintWidget.addSpacer(6);
    const desc = hintWidget.addText("当前未填写密钥。点击前往和风开发文档注册，创建 API Host 与 API Token 后，在小组件参数填写：host,token（可选再加 ,true 开启额外 padding）。⚠️【注意】和风天气有免费调用额度，请留意剩余额度。");
    desc.textColor = THEME.textSecondary;
    desc.font = Font.mediumSystemFont(12);
    desc.lineLimit = 3;
    hintWidget.url = QWEATHER_SIGNUP_URL;
    if (typeof Script !== "undefined") {
        Script.setWidget(hintWidget);
    }
}

// App 手动运行场景：弹窗二次确认是否跳转注册页。
async function confirmOpenSignup(message) {
    const alert = new Alert();
    alert.title = "未配置和风天气凭据";
    alert.message = `${message}\n\n当前未填写密钥，需要先注册和风开发者账号，并创建 API Host 与 API Token。\n创建后请在小组件参数按「host,token」填写（可选再加 ,true 开启额外 padding）。\n⚠️【注意】和风天气有免费调用额度，请留意剩余额度。\n\n是否现在前往注册页面？`;
    alert.addAction("去注册");
    alert.addCancelAction("取消");
    const idx = await alert.presentAlert();
    return idx === 0;
}

// ===== v5 细腻哑光纸纹背景引擎（Light & Dark 双模式） =====
function getPaperGrainConfig(isDark) {
    return isDark ? BG_PAPER_GRAIN_DARK : BG_PAPER_GRAIN_LIGHT;
}

function getSpeckleCacheFilename(width, height, isDark = IS_DARK_MODE) {
    const mode = isDark ? "dark" : "light";
    return `weather-widget-bg-${BG_SPECKLE_VERSION}-${mode}-${Math.round(width)}x${Math.round(height)}.png`;
}

function hash2d(x, y, seed) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
}

function buildGaussianKernel1D(sigma) {
    const s = Math.max(0.1, Number(sigma) || 1);
    const radius = Math.max(1, Math.ceil(3 * s));
    const kernel = new Float32Array(radius * 2 + 1);
    const inv2s2 = 1 / (2 * s * s);
    let sum = 0;
    for (let k = -radius; k <= radius; k++) {
        const w = Math.exp(-(k * k) * inv2s2);
        kernel[k + radius] = w;
        sum += w;
    }
    for (let i = 0; i < kernel.length; i++) {
        kernel[i] /= sum;
    }
    return { radius, kernel };
}

function blurPeriodicSeparable(src, size, sigma) {
    const { radius, kernel } = buildGaussianKernel1D(sigma);
    const temp = new Float32Array(size * size);
    const out = new Float32Array(size * size);
    const isPow2 = (size & (size - 1)) === 0;
    const mask = size - 1;

    for (let y = 0; y < size; y++) {
        const rowOffset = y * size;
        for (let x = 0; x < size; x++) {
            let acc = 0;
            for (let k = -radius; k <= radius; k++) {
                const sx = isPow2 ? (x + k) & mask : (((x + k) % size) + size) % size;
                acc += src[rowOffset + sx] * kernel[k + radius];
            }
            temp[rowOffset + x] = acc;
        }
    }

    for (let y = 0; y < size; y++) {
        const rowOffset = y * size;
        for (let x = 0; x < size; x++) {
            let acc = 0;
            for (let k = -radius; k <= radius; k++) {
                const sy = isPow2 ? (y + k) & mask : (((y + k) % size) + size) % size;
                acc += temp[sy * size + x] * kernel[k + radius];
            }
            out[rowOffset + x] = acc;
        }
    }

    return out;
}

function buildPaperGrainTileRgb(cfgOrIsDark = BG_PAPER_GRAIN_LIGHT) {
    const cfg = typeof cfgOrIsDark === "boolean"
        ? getPaperGrainConfig(cfgOrIsDark)
        : (cfgOrIsDark || BG_PAPER_GRAIN_LIGHT);
    const size = cfg.tilePx;
    const total = size * size;
    const seedA = cfg.seed | 0;
    const seedB = (cfg.seed ^ 0x9e3779b9) | 0;
    const noise = new Float32Array(total);

    for (let y = 0; y < size; y++) {
        const rowOffset = y * size;
        for (let x = 0; x < size; x++) {
            noise[rowOffset + x] = hash2d(x, y, seedA) + hash2d(x, y, seedB) - 1;
        }
    }

    const fine = blurPeriodicSeparable(noise, size, cfg.sigmaFinePx);
    const coarse = blurPeriodicSeparable(noise, size, cfg.sigmaCoarsePx);
    const dog = new Float32Array(total);
    let mean = 0;
    for (let i = 0; i < total; i++) {
        const v = fine[i] - coarse[i];
        dog[i] = v;
        mean += v;
    }
    mean /= total;

    let varSum = 0;
    for (let i = 0; i < total; i++) {
        const d = dog[i] - mean;
        varSum += d * d;
    }
    const invStd = varSum > 0 ? 1 / Math.sqrt(varSum / total) : 0;

    const [baseR, baseG, baseB] = cfg.baseRgb;
    const [hiR, hiG, hiB] = cfg.highlightDelta;
    const [shR, shG, shB] = cfg.shadowDelta;
    const rgb = new Uint8Array(total * 3);

    for (let i = 0; i < total; i++) {
        const n = (dog[i] - mean) * invStd;
        let r, g, b;
        if (n >= 0) {
            r = baseR + n * hiR;
            g = baseG + n * hiG;
            b = baseB + n * hiB;
        } else {
            const mag = -n;
            r = baseR + mag * shR;
            g = baseG + mag * shG;
            b = baseB + mag * shB;
        }
        const idx = i * 3;
        rgb[idx] = clamp(Math.round(r), 0, 255);
        rgb[idx + 1] = clamp(Math.round(g), 0, 255);
        rgb[idx + 2] = clamp(Math.round(b), 0, 255);
    }

    return rgb;
}

let CRC32_TABLE = null;
function getCrc32Table() {
    if (CRC32_TABLE) return CRC32_TABLE;
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
        }
        table[n] = c >>> 0;
    }
    CRC32_TABLE = table;
    return table;
}

function crc32(buf, start = 0, len = buf.length - start) {
    const table = getCrc32Table();
    let c = 0xffffffff;
    const end = start + len;
    for (let i = start; i < end; i++) {
        c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
}

function adler32(buf) {
    let s1 = 1;
    let s2 = 0;
    const mod = 65521;
    for (let i = 0; i < buf.length; i++) {
        s1 += buf[i];
        if (s1 >= mod) s1 -= mod;
        s2 += s1;
        if (s2 >= mod) s2 -= mod;
    }
    return ((s2 << 16) | s1) >>> 0;
}

function writeUint32BE(arr, offset, value) {
    arr[offset] = (value >>> 24) & 0xff;
    arr[offset + 1] = (value >>> 16) & 0xff;
    arr[offset + 2] = (value >>> 8) & 0xff;
    arr[offset + 3] = value & 0xff;
}

function encodeRgbPng(width, height, rgbPixels) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const rowBytes = w * 3;
    const stride = rowBytes + 1;
    const raw = new Uint8Array(h * stride);

    for (let y = 0; y < h; y++) {
        const dstRow = y * stride;
        raw[dstRow] = 0;
        const srcRow = y * rowBytes;
        raw.set(rgbPixels.subarray(srcRow, srcRow + rowBytes), dstRow + 1);
    }

    const maxBlock = 65535;
    const blockCount = Math.max(1, Math.ceil(raw.length / maxBlock));
    const zlibLen = 2 + blockCount * 5 + raw.length + 4;
    const zlibBuf = new Uint8Array(zlibLen);
    zlibBuf[0] = 0x78;
    zlibBuf[1] = 0x01;

    let zPos = 2;
    let rawPos = 0;
    while (rawPos < raw.length || zPos === 2) {
        const remaining = raw.length - rawPos;
        const blockLen = Math.min(maxBlock, remaining);
        const isFinal = rawPos + blockLen >= raw.length ? 1 : 0;
        const nlen = (~blockLen) & 0xffff;
        zlibBuf[zPos++] = isFinal;
        zlibBuf[zPos++] = blockLen & 0xff;
        zlibBuf[zPos++] = (blockLen >>> 8) & 0xff;
        zlibBuf[zPos++] = nlen & 0xff;
        zlibBuf[zPos++] = (nlen >>> 8) & 0xff;
        zlibBuf.set(raw.subarray(rawPos, rawPos + blockLen), zPos);
        zPos += blockLen;
        rawPos += blockLen;
    }
    writeUint32BE(zlibBuf, zPos, adler32(raw));

    const ihdrData = new Uint8Array(13);
    writeUint32BE(ihdrData, 0, w);
    writeUint32BE(ihdrData, 4, h);
    ihdrData[8] = 8;
    ihdrData[9] = 2;
    ihdrData[10] = 0;
    ihdrData[11] = 0;
    ihdrData[12] = 0;

    const totalLen = 8 + (12 + 13) + (12 + zlibLen) + 12;
    const png = new Uint8Array(totalLen);
    png.set([137, 80, 78, 71, 13, 10, 26, 10], 0);

    let offset = 8;
    const writeChunk = (typeStr, data) => {
        const dataLen = data ? data.length : 0;
        writeUint32BE(png, offset, dataLen);
        offset += 4;
        const typeStart = offset;
        for (let i = 0; i < 4; i++) {
            png[offset++] = typeStr.charCodeAt(i);
        }
        if (dataLen > 0) {
            png.set(data, offset);
            offset += dataLen;
        }
        const crc = crc32(png, typeStart, 4 + dataLen);
        writeUint32BE(png, offset, crc);
        offset += 4;
    };

    writeChunk("IHDR", ihdrData);
    writeChunk("IDAT", zlibBuf);
    writeChunk("IEND", null);
    return png;
}

const BASE64_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

function uint8ToBase64(bytes) {
    const len = bytes.length;
    const parts = [];
    for (let i = 0; i < len; i += 3) {
        const b0 = bytes[i];
        const has1 = i + 1 < len;
        const has2 = i + 2 < len;
        const b1 = has1 ? bytes[i + 1] : 0;
        const b2 = has2 ? bytes[i + 2] : 0;
        const n = (b0 << 16) | (b1 << 8) | b2;
        parts.push(
            BASE64_CHARS[(n >>> 18) & 63] +
            BASE64_CHARS[(n >>> 12) & 63] +
            (has1 ? BASE64_CHARS[(n >>> 6) & 63] : "=") +
            (has2 ? BASE64_CHARS[n & 63] : "=")
        );
    }
    return parts.join("");
}

function makePaperGrainTileImage(cfgOrIsDark = BG_PAPER_GRAIN_LIGHT) {
    if (typeof Data === "undefined" || typeof Image === "undefined" || typeof Image.fromData !== "function") {
        return null;
    }
    try {
        const cfg = typeof cfgOrIsDark === "boolean"
            ? getPaperGrainConfig(cfgOrIsDark)
            : (cfgOrIsDark || BG_PAPER_GRAIN_LIGHT);
        const rgb = buildPaperGrainTileRgb(cfg);
        const pngBytes = encodeRgbPng(cfg.tilePx, cfg.tilePx, rgb);
        let data = null;
        if (typeof Data.fromBase64String === "function") {
            data = Data.fromBase64String(uint8ToBase64(pngBytes));
        } else if (typeof Data.fromBytes === "function") {
            data = Data.fromBytes(Array.from(pngBytes));
        }
        if (!data) return null;
        return Image.fromData(data) || null;
    } catch (_) {
        return null;
    }
}

function makeSpeckledBackgroundImage(width, height, isDark = IS_DARK_MODE) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const darkFlag = Boolean(isDark);
    const filename = getSpeckleCacheFilename(w, h, darkFlag);

    if (typeof FileManager !== "undefined") {
        try {
            const fm = FileManager.local();
            const cachePath = fm.joinPath(fm.documentsDirectory(), filename);
            if (fm.fileExists(cachePath) && typeof fm.readImage === "function") {
                const cachedImg = fm.readImage(cachePath);
                if (cachedImg) return cachedImg;
            }
        } catch (_) {}
    }

    const grainCfg = getPaperGrainConfig(darkFlag);
    const theme = buildTheme(darkFlag);
    const ctx = new DrawContext();
    ctx.size = new Size(w, h);
    ctx.opaque = true;
    ctx.respectScreenScale = true;

    ctx.setFillColor(theme.bg);
    ctx.fillRect(new Rect(0, 0, w, h));

    const tileImg = makePaperGrainTileImage(grainCfg);
    if (tileImg) {
        const step = grainCfg.tilePt;
        for (let ty = 0; ty < h; ty += step) {
            for (let tx = 0; tx < w; tx += step) {
                ctx.drawImageInRect(tileImg, new Rect(tx, ty, step, step));
            }
        }
    }

    const img = ctx.getImage();

    if (tileImg && typeof FileManager !== "undefined") {
        try {
            const fm = FileManager.local();
            const dir = fm.documentsDirectory();
            const cachePath = fm.joinPath(dir, filename);
            if (typeof fm.writeImage === "function") {
                fm.writeImage(cachePath, img);
                if (typeof fm.listContents === "function" && typeof fm.remove === "function") {
                    try {
                        const currentPrefix = `weather-widget-bg-${BG_SPECKLE_VERSION}-`;
                        const entries = fm.listContents(dir);
                        if (Array.isArray(entries)) {
                            for (const entry of entries) {
                                const name = String(entry || "");
                                if (
                                    name.startsWith("weather-widget-bg-v") &&
                                    name.endsWith(".png") &&
                                    !name.startsWith(currentPrefix)
                                ) {
                                    try {
                                        fm.remove(fm.joinPath(dir, name));
                                    } catch (_) {}
                                }
                            }
                        }
                    } catch (_) {}
                }
            }
        } catch (_) {}
    }

    return img;
}

function getWidgetBackgroundSize(family, layout) {
    const fam = family === "small" || family === "large" ? family : "medium";
    const isLarge = fam === "large";
    const deviceW = getWidgetWidthByDevice(isLarge);
    if (fam === "small") {
        const side = deviceW > 0 ? Math.max(125, Math.round(deviceW * 0.47)) : 158;
        return { width: side, height: side };
    }
    const width = deviceW > 0
        ? deviceW
        : Math.max(260, (layout ? layout.renderedBarWidth : 302) + TARGET_OUTER_SIDE_MARGIN * 2);
    const height = isLarge ? Math.round(width * 1.05) : Math.round(width * 0.47);
    return { width, height };
}

function applyWidgetBackground(widget, family, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    widget.backgroundColor = activeTheme.bg;
    if (!CONFIG.enableSpeckleTexture) return;
    try {
        const bgSize = getWidgetBackgroundSize(family, layout);
        const bgImg = makeSpeckledBackgroundImage(bgSize.width, bgSize.height, activeTheme.isDark);
        if (bgImg) {
            widget.backgroundImage = bgImg;
        }
    } catch (_) {}
}

// ===== 布局渲染 =====
// 渲染顶部信息区（温度、地点、天气名、主图标）。
function buildHeader(container, weather, largeMode, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    const alignRow = container.addStack();
    alignRow.layoutHorizontally();
    alignRow.addSpacer();

    const row = alignRow.addStack();
    row.layoutHorizontally();
    row.topAlignContent();
    row.size = new Size(layout.renderedBarWidth, 0);

    const left = row.addStack();
    left.layoutHorizontally();
    left.topAlignContent();

    const tempFontSize = largeMode ? TUNE.header.tempFontLarge : TUNE.header.tempFontMedium;
    const tempImage = makeTempNumberImage(String(weather.currentTemp), tempFontSize, largeMode, activeTheme);
    const tempView = left.addImage(tempImage);
    tempView.imageSize = tempImage.size;

    left.addSpacer(TUNE.header.tempMetaSpacer);

    const meta = left.addStack();
    meta.layoutVertically();
    meta.addSpacer(TUNE.header.metaTopSpacer);

    const city = meta.addText(weather.location);
    city.font = Font.mediumSystemFont(
        largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
    );
    city.textColor = activeTheme.textSecondary;

    const cond = meta.addText(weather.conditionText);
    cond.font = Font.mediumSystemFont(
        largeMode ? TUNE.header.condFontLarge : TUNE.header.condFontMedium
    );
    cond.textColor = activeTheme.textPrimary;
    cond.minimumScaleFactor = TUNE.header.condScale;
    cond.lineLimit = 1;

    if (isDevBranch()) {
        const debugDevice = meta.addText(getRuntimeDeviceLine());
        debugDevice.font = Font.mediumSystemFont(
            largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
        );
        debugDevice.textColor = activeTheme.textSecondary;
        debugDevice.lineLimit = 1;

        const debugSize = meta.addText(getRuntimeSizeLine());
        debugSize.font = Font.mediumSystemFont(
            largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
        );
        debugSize.textColor = activeTheme.textSecondary;
        debugSize.lineLimit = 1;

        const debugMacMode = meta.addText(getRuntimeMacModeLine());
        debugMacMode.font = Font.mediumSystemFont(
            largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
        );
        debugMacMode.textColor = activeTheme.textSecondary;
        debugMacMode.lineLimit = 1;
    }

    row.addSpacer();

    const iconWrap = row.addStack();
    iconWrap.layoutVertically();
    iconWrap.addSpacer(TUNE.header.iconTopSpacer);
    const iconW = largeMode ? TUNE.header.iconWLarge : TUNE.header.iconWMedium;
    const iconH = largeMode ? TUNE.header.iconHLarge : TUNE.header.iconHMedium;
    const iconSide = Math.min(iconW, iconH);
    const icon = iconWrap.addImage(makeMainConditionIcon(weather.currentCondition, largeMode, activeTheme));
    icon.imageSize = new Size(iconSide, iconSide);
    iconWrap.addSpacer();

    alignRow.addSpacer();
}

// 渲染 small 小尺寸小组件（紧凑布局，含纹理背景）。
function buildSmallWidget(widget, weather, theme = THEME) {
    const activeTheme = theme || THEME;
    const bgSize = getWidgetBackgroundSize("small", null);
    const widthScale = clamp(bgSize.width / 158, 0.84, 1.12);
    const pad = Math.round(clamp(14 * widthScale, 10, 16));
    applyWidgetBackground(widget, "small", null, activeTheme);
    widget.setPadding(pad, pad, pad, pad);

    const root = widget.addStack();
    root.layoutVertically();

    const topRow = root.addStack();
    topRow.layoutHorizontally();
    topRow.centerAlignContent();

    const meta = topRow.addStack();
    meta.layoutVertically();

    const city = meta.addText(String(weather.location || ""));
    city.font = Font.mediumSystemFont(Math.round(clamp(10 * widthScale, 9, 11)));
    city.textColor = activeTheme.textSecondary;
    city.lineLimit = 1;

    const cond = meta.addText(String(weather.conditionText || ""));
    cond.font = Font.mediumSystemFont(Math.round(clamp(16 * widthScale, 13, 18)));
    cond.textColor = activeTheme.textPrimary;
    cond.minimumScaleFactor = 0.75;
    cond.lineLimit = 1;

    topRow.addSpacer();

    const iconSide = Math.round(clamp(46 * widthScale, 38, 52));
    const iconImg = makeWeatherIcon(weather.currentCondition, iconSide * 2, activeTheme);
    const iconView = topRow.addImage(iconImg);
    iconView.imageSize = new Size(iconSide, iconSide);

    root.addSpacer();

    const bottomRow = root.addStack();
    bottomRow.layoutHorizontally();
    bottomRow.bottomAlignContent();

    const tempFont = Math.round(clamp(56 * widthScale, 46, 62));
    const tempImg = makeTempNumberImage(String(weather.currentTemp), tempFont, false, activeTheme);
    const tempView = bottomRow.addImage(tempImg);
    tempView.imageSize = tempImg.size;

    bottomRow.addSpacer();

    const range = bottomRow.addText(`${weather.high}° / ${weather.low}°`);
    range.font = Font.mediumSystemFont(12);
    range.textColor = activeTheme.textSecondary;
    range.minimumScaleFactor = 0.75;
    range.lineLimit = 1;

    return widget;
}

// 以图片绘制温度数字，规避系统文本在大字号时的顶部裁切。
// 并在绘制阶段做横向压缩，保证“只压宽不压高”。
function makeTempNumberImage(text, fontSize, largeMode, theme = THEME) {
    const activeTheme = theme || THEME;
    const baseWidth = Math.ceil(
        fontSize * (text.length * TUNE.header.tempImageWidthFactor + TUNE.header.tempImageWidthBaseChars)
    );
    const height = Math.max(12, Math.ceil(fontSize + TUNE.header.tempImageTopInset - 14));

    const baseCtx = new DrawContext();
    baseCtx.size = new Size(Math.max(4, baseWidth), height);
    baseCtx.opaque = false;
    baseCtx.respectScreenScale = true;
    baseCtx.setFont(new Font("DINCondensed-Bold", fontSize));
    baseCtx.setTextColor(activeTheme.tempAccent);
    baseCtx.drawText(String(text), new Point(0, TUNE.header.tempImageTopInset));
    const baseImage = baseCtx.getImage();

    const glyphScaleX = largeMode ? TUNE.header.tempGlyphScaleXLarge : TUNE.header.tempGlyphScaleXMedium;
    const outputWidth = Math.max(2, Math.round(baseWidth * glyphScaleX));
    const outCtx = new DrawContext();
    outCtx.size = new Size(outputWidth, height);
    outCtx.opaque = false;
    outCtx.respectScreenScale = true;
    outCtx.drawImageInRect(baseImage, new Rect(0, 0, outputWidth, height));
    return outCtx.getImage();
}

// 将文本预渲染为图片，避免窄列布局下系统文本出现省略或裁切。
function makeTextImage(text, font, color, options) {
    const opts = options || {};
    const str = String(text || "");
    const minChars = Number.isFinite(opts.minChars) ? opts.minChars : 0;
    const alignCenter = !!opts.alignCenter;
    const widthFactor = Number.isFinite(opts.widthFactor) ? opts.widthFactor : 0.6;
    const baseChars = Number.isFinite(opts.baseChars) ? opts.baseChars : 0.35;
    const padX = Number.isFinite(opts.padX) ? opts.padX : 2;
    const padTop = Number.isFinite(opts.padTop) ? opts.padTop : 1;
    const padBottom = Number.isFinite(opts.padBottom) ? opts.padBottom : 2;
    const fontSize = Number.isFinite(opts.fontSize) ? opts.fontSize : 12;
    const scaleX = Number.isFinite(opts.scaleX) ? opts.scaleX : 1;
    const charCount = Math.max(str.length, Math.max(0, Math.round(minChars)));

    const baseWidth = Math.max(6, Math.ceil(fontSize * (charCount * widthFactor + baseChars)) + padX * 2);
    const baseHeight = Math.max(6, Math.ceil(fontSize + padTop + padBottom));

    const baseCtx = new DrawContext();
    baseCtx.size = new Size(baseWidth, baseHeight);
    baseCtx.opaque = false;
    baseCtx.respectScreenScale = true;
    baseCtx.setFont(font);
    baseCtx.setTextColor(color);
    if (alignCenter) {
        baseCtx.setTextAlignedCenter();
        baseCtx.drawTextInRect(
            str,
            new Rect(padX, padTop, Math.max(1, baseWidth - padX * 2), Math.max(1, baseHeight - padTop - padBottom))
        );
    } else {
        baseCtx.drawText(str, new Point(padX, padTop));
    }
    const baseImage = baseCtx.getImage();

    if (Math.abs(scaleX - 1) < 0.01) return baseImage;

    const outWidth = Math.max(2, Math.round(baseWidth * scaleX));
    const outCtx = new DrawContext();
    outCtx.size = new Size(outWidth, baseHeight);
    outCtx.opaque = false;
    outCtx.respectScreenScale = true;
    outCtx.drawImageInRect(baseImage, new Rect(0, 0, outWidth, baseHeight));
    return outCtx.getImage();
}

// 按容器宽高等比压缩图片尺寸，避免图片超出行盒子。
function fitImageSize(size, maxWidth, maxHeight) {
    const srcW = Math.max(1, Math.round(size.width));
    const srcH = Math.max(1, Math.round(size.height));
    const boundW = Math.max(1, Math.round(maxWidth));
    const boundH = Math.max(1, Math.round(maxHeight));
    const scale = Math.min(1, boundW / srcW, boundH / srcH);
    return new Size(
        Math.max(1, Math.round(srcW * scale)),
        Math.max(1, Math.round(srcH * scale))
    );
}

// 渲染中部温度条与底部时间标签（2x 高分画布绘制）。
function buildTimeline(container, weather, largeMode, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    const renderedBarWidth = layout.renderedBarWidth;
    const barWidth = layout.barWidth;
    const barHeight = layout.barHeight;
    const barRenderHeight = barHeight / 2;

    const barAlign = container.addStack();
    barAlign.layoutHorizontally();
    barAlign.addSpacer();

    const barRow = barAlign.addStack();
    barRow.size = new Size(renderedBarWidth, 0);
    barRow.layoutHorizontally();
    const bar = barRow.addImage(
        makeTimelineBar(
            barWidth,
            barHeight,
            weather.hourly,
            weather.hourlyTemps,
            weather.hourlyTimes,
            weather.daily,
            activeTheme
        )
    );
    bar.imageSize = new Size(renderedBarWidth, barRenderHeight);
    barAlign.addSpacer();

    container.addSpacer(TUNE.timeline.labelsTopSpacer);

    const labelsAlign = container.addStack();
    labelsAlign.layoutHorizontally();
    labelsAlign.addSpacer();

    const labelsRow = labelsAlign.addStack();
    labelsRow.size = new Size(renderedBarWidth, 0);
    labelsRow.layoutHorizontally();
    const labelsImg = labelsRow.addImage(
        makeTimelineLabels(
            barWidth,
            weather.hourly.length,
            barHeight,
            largeMode,
            weather.startHour,
            activeTheme
        )
    );
    labelsImg.imageSize = new Size(renderedBarWidth, TUNE.timeline.labelsImageHeight);
    labelsAlign.addSpacer();
}

// 计算当前组件布局尺寸（长条宽高、绘制倍率）。
function getLayoutMetrics(largeMode) {
    const contentWidth = getWidgetContentWidth(largeMode);
    const renderedBarWidth = Math.round(
        clamp(contentWidth - TARGET_OUTER_SIDE_MARGIN * 2, 220, contentWidth)
    );
    return {
        renderedBarWidth,
        barWidth: renderedBarWidth * 2,
        barHeight: largeMode ? TUNE.timeline.baseHeightLarge : TUNE.timeline.baseHeightMedium,
    };
}

// 计算当前机型下 widget 的可用内容宽度。
function getWidgetContentWidth(largeMode) {
    const widgetWidth = getWidgetWidthByDevice(largeMode);
    const runtimePadding = getRuntimeWidgetPadding();
    if (widgetWidth > 0) {
        return widgetWidth - runtimePadding.left - runtimePadding.right;
    }
    return getAdaptiveTimelineWidthFallback(largeMode);
}

// 根据设备分辨率映射出 Medium/Large 组件宽度。
function getWidgetWidthByDevice(largeMode) {
    const screen = typeof Device !== "undefined" && Device.screenSize ? Device.screenSize() : { width: 393, height: 852 };
    const w = Math.min(screen.width, screen.height);
    const h = Math.max(screen.width, screen.height);
    const key = `${w}x${h}`;
    const entry = IOS_WIDGET_SIZE_MAP[key];
    if (!entry) return 0;
    return largeMode ? entry.large : entry.medium;
}

// 映射缺失时的兜底宽度估算。
function getAdaptiveTimelineWidthFallback(largeMode) {
    const screen = typeof Device !== "undefined" && Device.screenSize ? Device.screenSize() : { width: 393, height: 852 };
    const runtimePadding = getRuntimeWidgetPadding();
    const shortEdge = Math.min(screen.width, screen.height);
    // 通用兜底公式（未知机型）：
    // - 手机：medium≈0.86*短边, large≈0.901*短边
    // - 平板/桌面：medium≈0.35*短边, large≈0.372*短边
    const isPadLike = shortEdge >= 700;
    const ratio = isPadLike
        ? (largeMode ? 0.372 : 0.35)
        : (largeMode ? 0.901 : 0.86);
    const widgetWidth = Math.round(shortEdge * ratio);
    return Math.max(220, widgetWidth - runtimePadding.left - runtimePadding.right);
}

// 渲染 large 组件底部 7 日居中预报区（完整保留 41cf85b 排版结构）。
function buildDaily(container, weather, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    const source = Array.isArray(weather.daily) ? weather.daily.slice(0, 8) : [];
    if (source.length === 0) return;
    const contentWidth = Math.max(1, layout.renderedBarWidth);

    const align = container.addStack();
    align.layoutHorizontally();
    align.addSpacer();

    const row = align.addStack();
    row.layoutHorizontally();
    row.spacing = 0;
    row.size = new Size(layout.renderedBarWidth, 0);

    const count = source.length;
    const designColWidth = contentWidth / 8;
    let colWidth = Math.round(designColWidth);
    if (colWidth * count > contentWidth) {
        colWidth = Math.floor(contentWidth / count);
    }

    const colWidths = Array.from({ length: count }, () => colWidth);
    const usedByCols = colWidth * count;
    const gapCount = Math.max(0, count - 1);
    const remain = Math.max(0, contentWidth - usedByCols);
    const gapBase = gapCount > 0 ? Math.floor(remain / gapCount) : 0;
    let gapRemainder = gapCount > 0 ? remain - gapBase * gapCount : 0;
    const gapWidths = Array.from({ length: gapCount }, () => {
        const add = gapRemainder > 0 ? 1 : 0;
        gapRemainder = Math.max(0, gapRemainder - 1);
        return gapBase + add;
    });

    const scale = clamp(Math.min(...colWidths) / designColWidth, 0.72, 1.18);
    const dayFont = Math.round(TUNE.daily.dayFontBase * scale);
    const hiFont = Math.round(TUNE.daily.hiFontBase * scale * 1.12);
    const lowFont = Math.round(TUNE.daily.lowFontBase * scale);
    const iconW = Math.round(TUNE.daily.iconWBase * scale);
    const iconH = Math.round(TUNE.daily.iconHBase * scale);
    const colHeight = Math.round(130 * scale);
    const topGap = Math.max(1, Math.round(2 * scale));
    const rowW = Math.max(1, colWidth);
    const dayRowH = Math.max(16, Math.round(22 * scale));
    const iconRowH = Math.max(iconH, Math.round(26 * scale));
    const hiRowH = Math.max(20, Math.round(38 * scale));
    const lowRowH = Math.max(18, Math.round(34 * scale));

    for (let i = 0; i < count; i++) {
        const item = source[i];
        const col = row.addStack();
        col.layoutVertically();
        col.size = new Size(colWidths[i], colHeight);
        col.topAlignContent();

        const inner = col.addStack();
        inner.layoutVertically();
        inner.size = new Size(colWidths[i], colHeight);
        inner.centerAlignContent();

        const dayRow = inner.addStack();
        dayRow.layoutHorizontally();
        dayRow.size = new Size(rowW, dayRowH);
        dayRow.addSpacer();
        const dayImage = makeTextImage(
            item.day,
            Font.mediumSystemFont(dayFont),
            activeTheme.textPrimary,
            { fontSize: dayFont, widthFactor: 0.98, baseChars: 0.18, padX: 1, padTop: 0, padBottom: 2 }
        );
        const dayView = dayRow.addImage(dayImage);
        dayView.imageSize = fitImageSize(dayImage.size, rowW, dayRowH);
        dayRow.addSpacer();

        inner.addSpacer(topGap);
        const iconRow = inner.addStack();
        iconRow.layoutHorizontally();
        iconRow.size = new Size(rowW, iconRowH);
        iconRow.addSpacer();
        const icon = iconRow.addImage(makeDailyConditionIcon(item.cond, iconW, iconH, activeTheme));
        icon.imageSize = new Size(iconW, iconH);
        iconRow.addSpacer();

        inner.addSpacer(topGap);
        const hiRow = inner.addStack();
        hiRow.layoutHorizontally();
        hiRow.size = new Size(rowW, hiRowH);
        hiRow.addSpacer();
        const hiImage = makeTextImage(
            String(item.high),
            new Font("DINCondensed-Bold", hiFont),
            activeTheme.textPrimary,
            {
                fontSize: hiFont,
                widthFactor: 0.44,
                baseChars: 0.22,
                minChars: 0,
                alignCenter: true,
                padX: 2,
                padTop: 0,
                padBottom: 4,
                scaleX: 0.92,
            }
        );
        const hiView = hiRow.addImage(hiImage);
        hiView.imageSize = fitImageSize(hiImage.size, rowW, hiRowH);
        hiRow.addSpacer();

        const lowRow = inner.addStack();
        lowRow.layoutHorizontally();
        lowRow.size = new Size(rowW, lowRowH);
        lowRow.addSpacer();
        const lowImage = makeTextImage(
            String(item.low),
            new Font("DINCondensed-Bold", lowFont),
            activeTheme.textSecondary,
            {
                fontSize: lowFont,
                widthFactor: 0.54,
                baseChars: 0.22,
                minChars: 0,
                alignCenter: true,
                padX: 2,
                padTop: 0,
                padBottom: 4,
                scaleX: 0.94,
            }
        );
        const lowView = lowRow.addImage(lowImage);
        lowView.imageSize = fitImageSize(lowImage.size, rowW, lowRowH);
        lowRow.addSpacer();

        if (i < count - 1 && gapWidths[i] > 0) {
            row.addSpacer(gapWidths[i]);
        }
    }

    align.addSpacer();
}

// 计算时间轴极值温度标签水平位置（带边界钳位与防重叠分离）。
function computeExtremeLabelPositions(temps, capInset, sectionWidth, barWidth) {
    if (!Array.isArray(temps) || temps.length === 0) return [];
    const maxT = Math.max(...temps);
    const minT = Math.min(...temps);
    const hiIdx = findExtremeIndex(temps, "max");
    const loIdx = findExtremeIndex(temps, "min");

    const edgePad = Math.max(12, Math.round(capInset * 0.6));
    const minX = capInset + edgePad;
    const maxX = Math.max(minX, barWidth - capInset - edgePad);

    if (maxT === minT) {
        const rawX = capInset + (hiIdx + 0.5) * sectionWidth;
        return [{ idx: hiIdx, temp: maxT, x: clamp(rawX, minX, maxX), isMax: true }];
    }

    const hiItem = { idx: hiIdx, temp: maxT, x: capInset + (hiIdx + 0.5) * sectionWidth, isMax: true };
    const loItem = { idx: loIdx, temp: minT, x: capInset + (loIdx + 0.5) * sectionWidth, isMax: false };
    const [left, right] = hiItem.x <= loItem.x ? [hiItem, loItem] : [loItem, hiItem];
    const minGap = Math.max(24, Math.round(capInset * 1.5));

    const gap = right.x - left.x;
    if (gap < minGap) {
        const push = (minGap - gap) / 2;
        left.x -= push;
        right.x += push;
    }

    left.x = clamp(left.x, minX, maxX);
    right.x = clamp(right.x, minX, maxX);

    if (right.x - left.x < minGap && maxX - minX >= minGap) {
        if (left.x === minX) {
            right.x = Math.min(maxX, left.x + minGap);
        } else if (right.x === maxX) {
            left.x = Math.max(minX, right.x - minGap);
        } else {
            const mid = (left.x + right.x) / 2;
            left.x = clamp(mid - minGap / 2, minX, maxX - minGap);
            right.x = left.x + minGap;
        }
    }

    return [hiItem, loItem];
}

// 绘制 24 小时温度条（2x 高分画布 + 真实日出日落昼夜 + 极值防重叠）。
function makeTimelineBar(width, height, hourly, hourlyTemps, hourlyTimes, dailyList, theme = THEME) {
    const activeTheme = theme || THEME;
    const w = Math.max(40, Math.round(width));
    const h = Math.max(12, Math.round(height));
    const ctx = new DrawContext();
    ctx.size = new Size(w, h);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const conds = Array.isArray(hourly) && hourly.length > 0 ? hourly : ["cloudy"];
    const n = conds.length;
    const temps = normalizeHourlyTemps(hourlyTemps, n);
    const times = Array.isArray(hourlyTimes) ? hourlyTimes : [];

    const capInset = h / 2;
    const usableWidth = Math.max(1, w - capInset * 2);
    const sectionWidth = usableWidth / n;
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const nowHour = new Date().getHours();

    const daylightFlags = Array.from({ length: n }, (_, i) => {
        if (times[i]) return isDaylightSlot(times[i], dailyList);
        return !isNightHour((nowHour + i) % 24);
    });

    const colors = Array.from({ length: n }, (_, i) =>
        timelineColor(conds[i], temps[i], minTemp, maxTemp, daylightFlags[i], activeTheme)
    );

    // 先绘制无缝左右端帽，再绘制中间 n 段矩形，彻底避免底色断层与抗锯齿缝隙。
    fillCircle(ctx, capInset, capInset, capInset, colors[0]);
    fillCircle(ctx, w - capInset, capInset, capInset, colors[n - 1]);

    for (let i = 0; i < n; i++) {
        const x = capInset + i * sectionWidth;
        const segW = i === n - 1 ? sectionWidth : sectionWidth + 1;
        ctx.setFillColor(colors[i]);
        ctx.fillRect(new Rect(x, 0, segW, h));
    }

    const extremes = computeExtremeLabelPositions(temps, capInset, sectionWidth, w);
    const numberFontSize = Math.max(12, Math.round(h >= 48 ? TUNE.timeline.numberFont : TUNE.timeline.numberFont * 0.5));
    const numberY = Math.max(
        0,
        (h - numberFontSize * TUNE.timeline.numberYFactor) / 2 + TUNE.timeline.numberYOffset
    );
    const boxW = Math.max(32, Math.round(numberFontSize * 1.6));

    ctx.setFont(new Font("DINCondensed-Bold", numberFontSize));
    ctx.setTextAlignedCenter();
    for (const item of extremes) {
        const isPrecip = isPrecipCondition(conds[item.idx]);
        const isDay = daylightFlags[item.idx];
        const textColor = !isPrecip && !isDay ? activeTheme.timelineNightText : activeTheme.textPrimary;
        ctx.setTextColor(textColor);
        ctx.drawTextInRect(String(item.temp), new Rect(item.x - boxW / 2, numberY, boxW, h));
    }

    return ctx.getImage();
}

// 绘制温度条下方时间标签（2x 高分画布 + 真实起始整点对齐）。
function makeTimelineLabels(width, totalSections, barHeight, largeMode, startHour, theme = THEME) {
    const activeTheme = theme || THEME;
    const w = Math.max(40, Math.round(width));
    const height = TUNE.timeline.labelsCanvasHeight;
    const n = Math.max(1, Number(totalSections) || 24);
    const baseHour = Number.isFinite(Number(startHour))
        ? ((Number(startHour) % 24) + 24) % 24
        : new Date().getHours();

    const ctx = new DrawContext();
    ctx.size = new Size(w, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    ctx.setTextColor(activeTheme.textSecondary);
    ctx.setTextAlignedCenter();
    const labelFontSize = largeMode ? TUNE.timeline.labelsFontLarge : TUNE.timeline.labelsFontMedium;
    ctx.setFont(Font.mediumSystemFont(labelFontSize));

    const capInset = barHeight / 2;
    const usableWidth = Math.max(1, w - capInset * 2);
    const sectionWidth = usableWidth / n;
    const offsets = [0, ...TUNE.timeline.labelsMarks].filter(o => o < n);
    const rectWidth = TUNE.timeline.labelsRectWidth * 2;

    for (const offset of offsets) {
        const label = offset === 0 ? "现在" : String((baseHour + offset) % 24);
        const x = capInset + (offset + 0.5) * sectionWidth;
        ctx.drawTextInRect(label, new Rect(x - rectWidth / 2, 2, rectWidth, height));
    }

    return ctx.getImage();
}

// ===== 11 类矢量天气图标绘制（支持 Light/Dark 双模式 Theme） =====
function toColor(color) {
    return typeof color === "string" ? makeColor(color) : color;
}

function fillCircle(ctx, cx, cy, r, color) {
    ctx.setFillColor(toColor(color));
    ctx.fillEllipse(new Rect(cx - r, cy - r, r * 2, r * 2));
}

function fillPolygon(ctx, pts, color) {
    if (!Array.isArray(pts) || pts.length === 0) return;
    const p = new Path();
    p.move(new Point(pts[0][0], pts[0][1]));
    for (let i = 1; i < pts.length; i++) {
        p.addLine(new Point(pts[i][0], pts[i][1]));
    }
    p.closeSubpath();
    ctx.setFillColor(toColor(color));
    ctx.addPath(p);
    ctx.fillPath();
}

function drawPill(ctx, x, y, w, h, color) {
    const r = Math.min(w, h) / 2;
    const p = new Path();
    p.addRoundedRect(new Rect(x, y, w, h), r, r);
    ctx.setFillColor(toColor(color));
    ctx.addPath(p);
    ctx.fillPath();
}

// 平底双峰几何云（1 矩形 + 4 实心圆）
function drawCloud(ctx, x, y, w, h, color) {
    const yB = y + h;
    const r1 = 0.25 * h;
    const cx1 = x + r1;
    const cy1 = yB - r1;

    const r2 = 0.29 * h;
    const cx2 = x + w - r2;
    const cy2 = yB - r2;

    const rh = 0.44 * h;
    ctx.setFillColor(toColor(color));
    ctx.fillRect(new Rect(cx1, yB - rh, cx2 - cx1, rh));

    fillCircle(ctx, cx1, cy1, r1, color);
    fillCircle(ctx, cx2, cy2, r2, color);
    fillCircle(ctx, x + 0.32 * w, y + 0.60 * h, 0.28 * h, color);
    fillCircle(ctx, x + 0.56 * w, y + 0.42 * h, 0.42 * h, color);
}

// 倾斜胶囊雨点（以中心点 (mx, my) 锚定；1 闭合四边形 + 2 端点圆）
function drawCapsuleDropCentered(ctx, mx, my, len, thick, angleDeg, color) {
    const d = Math.max(2, thick);
    const r = d / 2;
    const segLen = Math.max(0.5, len - d);
    const rad = (angleDeg * Math.PI) / 180;
    const ux = -Math.sin(rad);
    const uy = Math.cos(rad);
    const nx = -uy;
    const ny = ux;

    const halfSeg = segLen / 2;
    const c1x = mx - ux * halfSeg;
    const c1y = my - uy * halfSeg;
    const c2x = mx + ux * halfSeg;
    const c2y = my + uy * halfSeg;

    fillPolygon(
        ctx,
        [
            [c1x + nx * r, c1y + ny * r],
            [c1x - nx * r, c1y - ny * r],
            [c2x - nx * r, c2y - ny * r],
            [c2x + nx * r, c2y + ny * r],
        ],
        color
    );
    fillCircle(ctx, c1x, c1y, r, color);
    fillCircle(ctx, c2x, c2y, r, color);
}

// 贴底几何闪电 + 云底分离缺口（纯闭合多边形）
function drawLightning(ctx, ox, oy, s, boltColor, cutoutColor) {
    const mapPts = (normPts) => normPts.map(([u, v]) => [ox + u * s, oy + v * s]);

    const cutoutPts = mapPts([
        [0.455, 0.460],
        [0.635, 0.460],
        [0.575, 0.625],
        [0.665, 0.625],
        [0.430, 0.935],
        [0.445, 0.745],
        [0.355, 0.745],
    ]);
    fillPolygon(ctx, cutoutPts, cutoutColor);

    const boltPts = mapPts([
        [0.485, 0.490],
        [0.595, 0.490],
        [0.525, 0.655],
        [0.620, 0.655],
        [0.440, 0.905],
        [0.485, 0.715],
        [0.395, 0.715],
    ]);
    fillPolygon(ctx, boltPts, boltColor);
}

// 均匀线宽圆头卷尾风纹（水平胶囊 + 采样闭合圆弧带多边形 + 末端圆帽）
function drawWindStream(ctx, x0, yBar, xJoin, thick, curlR, curlDir, sweepDeg, color, steps = 28) {
    const r = thick / 2;

    drawPill(ctx, x0, yBar - r, xJoin - x0 + r, thick, color);

    const cx = xJoin;
    const cy = yBar + curlDir * curlR;
    const aStart = curlDir > 0 ? -Math.PI / 2 : Math.PI / 2;
    const aEnd = aStart + curlDir * ((sweepDeg * Math.PI) / 180);
    const rOut = curlR + r;
    const rIn = Math.max(0.5, curlR - r);

    const outerPts = [];
    const innerPts = [];
    for (let i = 0; i <= steps; i++) {
        const a = aStart + (aEnd - aStart) * (i / steps);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        outerPts.push([cx + rOut * ca, cy + rOut * sa]);
        innerPts.push([cx + rIn * ca, cy + rIn * sa]);
    }
    fillPolygon(ctx, outerPts.concat(innerPts.reverse()), color);

    const tx = cx + curlR * Math.cos(aEnd);
    const ty = cy + curlR * Math.sin(aEnd);
    fillCircle(ctx, tx, ty, r, color);
}

// 11 种天气矢量图标统一渲染器。
// 兼容 drawWeatherIcon(ctx, cond, size, theme) 与 drawWeatherIcon(ctx, cond, w, h, theme)。
function drawWeatherIcon(ctx, cond, w, hOrTheme, maybeTheme) {
    let h = w;
    let theme = THEME;
    if (typeof hOrTheme === "number") {
        h = hOrTheme;
        if (maybeTheme) theme = maybeTheme;
    } else if (hOrTheme && typeof hOrTheme === "object") {
        theme = hOrTheme;
    }

    const bgHex = theme.bgHex || "#FCB200";
    const cloudHex = theme.iconCloudHex || "#1D0B00";
    const cloudSecHex = theme.iconCloudSecondaryHex || "#5A3306";
    const sunHex = theme.iconSunHex || "#FEFFF8";
    const rainHex = theme.iconRainHex || "#3FC4FF";

    const s = Math.min(w, h);
    const ox = (w - s) / 2;
    const oy = (h - s) / 2;
    const px = (u) => ox + u * s;
    const py = (v) => oy + v * s;

    switch (cond) {
        case "clear": {
            fillCircle(ctx, px(0.50), py(0.44), 0.32 * s, sunHex);
            break;
        }
        case "partly_cloudy": {
            fillCircle(ctx, px(0.56), py(0.43), 0.31 * s, sunHex);
            const pad = 0.040;
            drawPill(ctx, px(0.30 - pad), py(0.43 - pad), (0.35 + pad * 2) * s, (0.130 + pad * 2) * s, bgHex);
            drawPill(ctx, px(0.11 - pad), py(0.525 - pad), (0.43 + pad * 2) * s, (0.130 + pad * 2) * s, bgHex);
            drawPill(ctx, px(0.30), py(0.43), 0.35 * s, 0.130 * s, cloudHex);
            drawPill(ctx, px(0.11), py(0.525), 0.43 * s, 0.130 * s, cloudHex);
            break;
        }
        case "cloudy": {
            drawCloud(ctx, px(0.12), py(0.17), 0.76 * s, 0.48 * s, cloudHex);
            break;
        }
        case "overcast": {
            drawCloud(ctx, px(0.28), py(0.09), 0.60 * s, 0.38 * s, cloudSecHex);
            const pad = 0.028;
            drawCloud(ctx, px(0.10 - pad), py(0.24 - pad), (0.72 + pad * 2) * s, (0.44 + pad * 2) * s, bgHex);
            drawCloud(ctx, px(0.10), py(0.24), 0.72 * s, 0.44 * s, cloudHex);
            break;
        }
        case "rain": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.180 * s;
            const thick = Math.max(2, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.350), py(0.715), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.500), py(0.755), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.680), py(0.715), len, thick, 20, rainHex);
            break;
        }
        case "thunder": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            drawLightning(ctx, ox, oy, s, sunHex, bgHex);
            break;
        }
        case "sleet": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.175 * s;
            const thick = Math.max(2, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.335), py(0.725), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.665), py(0.725), len, thick, 20, rainHex);
            fillCircle(ctx, px(0.500), py(0.725), 0.050 * s, sunHex);
            break;
        }
        case "snow": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            fillCircle(ctx, px(0.330), py(0.700), 0.052 * s, sunHex);
            fillCircle(ctx, px(0.500), py(0.780), 0.052 * s, sunHex);
            fillCircle(ctx, px(0.670), py(0.700), 0.052 * s, sunHex);
            break;
        }
        case "fog": {
            drawCloud(ctx, px(0.14), py(0.09), 0.72 * s, 0.44 * s, cloudHex);
            drawPill(ctx, px(0.16), py(0.60), 0.68 * s, 0.08 * s, cloudSecHex);
            drawPill(ctx, px(0.24), py(0.74), 0.52 * s, 0.08 * s, cloudSecHex);
            break;
        }
        case "haze": {
            fillCircle(ctx, px(0.50), py(0.29), 0.19 * s, sunHex);
            drawPill(ctx, px(0.11), py(0.38), 0.78 * s, 0.14 * s, bgHex);
            drawPill(ctx, px(0.14), py(0.41), 0.72 * s, 0.08 * s, cloudSecHex);
            drawPill(ctx, px(0.22), py(0.55), 0.60 * s, 0.08 * s, cloudHex);
            drawPill(ctx, px(0.18), py(0.69), 0.52 * s, 0.08 * s, cloudSecHex);
            break;
        }
        case "wind": {
            const thick = 0.080 * s;
            drawWindStream(ctx, px(0.12), py(0.326), px(0.67), thick, 0.095 * s, -1, 250, cloudHex);
            drawPill(ctx, px(0.16), py(0.463 - 0.040), 0.70 * s, thick, cloudHex);
            drawWindStream(ctx, px(0.14), py(0.600), px(0.61), thick, 0.087 * s, +1, 250, cloudSecHex);
            break;
        }
        default: {
            drawCloud(ctx, px(0.12), py(0.17), 0.76 * s, 0.48 * s, cloudHex);
            break;
        }
    }
}

// 绘制正方形高精度矢量天气图标。
function makeWeatherIcon(condition, size, theme = THEME) {
    const dim = Math.max(8, Math.round(size));
    const ctx = new DrawContext();
    ctx.size = new Size(dim, dim);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    drawWeatherIcon(ctx, condition, dim, dim, theme || THEME);
    return ctx.getImage();
}

// 生成右上主天气图标（保持 1:1 不变形）。
function makeMainConditionIcon(condition, largeMode, theme = THEME) {
    const iconW = largeMode ? TUNE.header.iconWLarge : TUNE.header.iconWMedium;
    const iconH = largeMode ? TUNE.header.iconHLarge : TUNE.header.iconHMedium;
    const side = Math.min(iconW, iconH);
    return makeWeatherIcon(condition, side * 2, theme || THEME);
}

// 生成 daily 区域小天气图标（在安全画布内居中保持 1:1 不变形）。
function makeDailyConditionIcon(condition, targetW, targetH, theme = THEME) {
    const outW = Math.max(2, Math.round(targetW * 2));
    const outH = Math.max(2, Math.round(targetH * 2));
    const padTop = Math.max(0, Math.round(TUNE.daily.iconPadTop * 2));
    const padBottom = Math.max(0, Math.round(TUNE.daily.iconPadBottom * 2));
    const padSide = 2;
    const availW = Math.max(1, outW - padSide * 2);
    const availH = Math.max(1, outH - padTop - padBottom);
    const drawSide = Math.max(1, Math.min(availW, availH));

    const base = makeWeatherIcon(condition, 84, theme || THEME);
    const drawX = Math.round((outW - drawSide) / 2);
    const drawY = Math.round(padTop + (availH - drawSide) / 2);

    const ctx = new DrawContext();
    ctx.size = new Size(outW, outH);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    ctx.drawImageInRect(base, new Rect(drawX, drawY, drawSide, drawSide));
    return ctx.getImage();
}

// ===== 数据获取与定位缓存 =====
function isLegacyPublicHost(host) {
    const h = normalizeApiHost(host).toLowerCase();
    return h === "devapi.qweather.com" || h === "api.qweather.com" || h === "geoapi.qweather.com";
}

function resolveGeoEndpoint(apiHost) {
    const normalized = normalizeApiHost(apiHost);
    if (isLegacyPublicHost(normalized)) {
        return { host: "geoapi.qweather.com", path: "/v2/city/lookup" };
    }
    return { host: normalized, path: "/geo/v2/city/lookup" };
}

function createQWeatherRequest(url, token, key) {
    const req = new Request(url);
    const headers = {};
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    } else if (key) {
        headers["X-QW-Api-Key"] = key;
    }
    if (Object.keys(headers).length > 0) {
        req.headers = headers;
    }
    req.timeoutInterval = 10;
    return req;
}

// 获取天气数据：实时并发接口 + 按位置隔离缓存 + 弱网降级回退。
async function getWeatherData() {
    if (!CONFIG.useLiveData) return prepareWeatherData(SAMPLE_DATA, "sample:no_live_data");

    const loc = await resolveLocation();
    const locationKey = `${Number(loc.longitude).toFixed(2)},${Number(loc.latitude).toFixed(2)}`;
    const cache = readCache();
    const currentHourKey = getHourKey(new Date());
    const cacheHourKey = cache && typeof cache.hourKey === "string" ? cache.hourKey : null;
    const cacheLocMatch = !cache || !cache.locationKey || cache.locationKey === locationKey;

    if (
        cache &&
        cache.data &&
        cacheHourKey === currentHourKey &&
        cacheLocMatch &&
        isReliableLocationData(cache.data)
    ) {
        return prepareWeatherData(cache.data, "cache:fresh");
    }

    try {
        const live = await fetchQWeatherData(loc);
        if (isReliableLocationData(live)) {
            writeCache(live, locationKey);
        }
        return prepareWeatherData(live, "live:qweather");
    } catch (error) {
        if (isFatalConfigError(error)) throw error;
        if (cache && cache.data && isReliableLocationData(cache.data)) {
            return prepareWeatherData(cache.data, "cache:fallback_after_error");
        }
        return prepareWeatherData(buildFetchFallbackData(), "fallback:fetch_error");
    }
}

// 并发调用和风天气接口（now + 24h + 7d + 可选 GeoAPI）并转换为组件数据结构。
async function fetchQWeatherData(resolvedLoc) {
    const token = CONFIG.qweatherToken;
    const key = CONFIG.qweatherKey;
    const host = normalizeApiHost(CONFIG.qweatherApiHost);
    const hasToken = !!(token && token !== "YOUR_QWEATHER_TOKEN");
    const hasKey = !!(key && key !== "YOUR_QWEATHER_KEY");
    if (!hasToken && !hasKey) {
        throw fatalConfigError("请先在小组件参数中填写可用的和风 key 或 token");
    }
    if (!host) {
        throw fatalConfigError("请先在小组件参数中填写可用的和风 API Host");
    }

    const location = resolvedLoc || await resolveLocation();
    const { latitude, longitude, name } = location;
    const locationParam = `${Number(longitude).toFixed(2)},${Number(latitude).toFixed(2)}`;
    const base = `https://${host}/v7/weather`;
    const common = `location=${encodeURIComponent(locationParam)}&lang=zh-hans&unit=m`;
    const suffix = hasToken ? "" : `&key=${encodeURIComponent(key)}`;
    const geoEndpoint = resolveGeoEndpoint(host);
    const geoUrl = `https://${geoEndpoint.host}${geoEndpoint.path}?location=${encodeURIComponent(locationParam)}&lang=zh-hans${suffix}`;

    const [nowRaw, hourlyRaw, dailyRaw, geoRaw] = await Promise.all([
        createQWeatherRequest(`${base}/now?${common}${suffix}`, hasToken ? token : "", hasKey ? key : "").loadJSON(),
        createQWeatherRequest(`${base}/24h?${common}${suffix}`, hasToken ? token : "", hasKey ? key : "").loadJSON(),
        createQWeatherRequest(`${base}/7d?${common}${suffix}`, hasToken ? token : "", hasKey ? key : "").loadJSON(),
        createQWeatherRequest(geoUrl, hasToken ? token : "", hasKey ? key : "").loadJSON().catch(() => null),
    ]);

    const checkApiResponse = (raw, label, checkField) => {
        const code = raw && raw.code ? String(raw.code) : "unknown";
        if (code === "401" || code === "403") {
            throw fatalConfigError(`和风 ${label} 接口鉴权失败(code=${code})`);
        }
        if (!raw || code !== "200" || !checkField(raw)) {
            throw new Error(`和风 ${label} 接口不可用(code=${code})`);
        }
    };

    checkApiResponse(nowRaw, "now", r => !!r.now);
    checkApiResponse(hourlyRaw, "24h", r => Array.isArray(r.hourly));
    checkApiResponse(dailyRaw, "7d", r => Array.isArray(r.daily));

    let finalName = name;
    if (
        (!finalName || finalName === "当前位置") &&
        geoRaw &&
        String(geoRaw.code) === "200" &&
        Array.isArray(geoRaw.location) &&
        geoRaw.location.length > 0
    ) {
        const g = geoRaw.location[0];
        finalName = g.name || g.adm2 || g.adm1 || finalName;
    }

    if (location.fromGPS && finalName && finalName !== "当前位置") {
        writeJsonFile(LAST_LOCATION_FILENAME, {
            latitude: location.latitude,
            longitude: location.longitude,
            name: String(finalName),
            timestamp: Date.now(),
        });
    }

    const now = nowRaw.now;
    const hourlyList = hourlyRaw.hourly.slice(0, 24);
    const dailyList = dailyRaw.daily.slice(0, 8);

    const currentTemp = Math.round(Number(now.temp));
    const currentCondition = qweatherToCondition(now.icon, now.text, now.windSpeed, now.windScale);
    const hourlyTemps = hourlyList.map(item => Math.round(Number(item.temp)));
    const hourlyConds = hourlyList.map(item => qweatherToCondition(item.icon, item.text, item.windSpeed, item.windScale));
    const hourlyTimes = hourlyList.map(item => (typeof item.fxTime === "string" ? item.fxTime : ""));
    const firstParsed = parseIsoLocalTime(hourlyTimes[0]);
    const startHour = firstParsed ? firstParsed.hour : new Date().getHours();

    const dailyData = dailyList.map((item, i) => ({
        day: i === 0 ? "今天" : formatWeekday(item.fxDate),
        fxDate: String(item.fxDate || ""),
        sunrise: String(item.sunrise || ""),
        sunset: String(item.sunset || ""),
        cond: qweatherToCondition(item.iconDay, item.textDay, item.windSpeedDay, item.windScaleDay),
        high: Math.round(Number(item.tempMax)),
        low: Math.round(Number(item.tempMin)),
    }));

    const fallbackHigh = hourlyTemps.length ? Math.max(...hourlyTemps) : currentTemp;
    const fallbackLow = hourlyTemps.length ? Math.min(...hourlyTemps) : currentTemp;
    const todayHigh = dailyData.length ? dailyData[0].high : fallbackHigh;
    const todayLow = dailyData.length ? dailyData[0].low : fallbackLow;

    return {
        location: String(finalName || CONFIG.location.name),
        conditionText: now.text || conditionToZhByCond(currentCondition),
        currentTemp,
        high: todayHigh,
        low: todayLow,
        currentCondition,
        hourly: hourlyConds,
        hourlyTemps,
        hourlyTimes,
        startHour,
        daily: dailyData,
        locationReliable: location.locationReliable !== false,
    };
}

// 标记“应直接退出”的配置/凭据类错误。
function fatalConfigError(message) {
    const err = new Error(message);
    err.isFatalConfig = true;
    return err;
}

function isFatalConfigError(error) {
    return !!(error && error.isFatalConfig);
}

// 将 YYYY-MM-DD 日期字符串按本地时区解析为中文星期，避免 UTC 零点偏移。
function formatWeekday(dateStr) {
    const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    if (typeof dateStr === "string") {
        const m = dateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (m) {
            const date = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
            return days[date.getDay()];
        }
    }
    const fallback = new Date(dateStr);
    if (!Number.isNaN(fallback.getTime())) {
        return days[fallback.getDay()];
    }
    return "";
}

// 带超时的定位获取（Scriptable 优先 Timer.schedule，Node 环境回退 setTimeout）。
function getCurrentLocationWithTimeout(timeoutSeconds = LOCATION_TIMEOUT_SECONDS) {
    return new Promise((resolve, reject) => {
        let settled = false;
        let scriptTimer = null;
        let fallbackTimer = null;

        const cleanup = () => {
            if (scriptTimer && typeof scriptTimer.invalidate === "function") {
                try {
                    scriptTimer.invalidate();
                } catch (_) {}
                scriptTimer = null;
            }
            if (fallbackTimer !== null && typeof clearTimeout === "function") {
                clearTimeout(fallbackTimer);
                fallbackTimer = null;
            }
        };

        const onTimeout = () => {
            if (settled) return;
            settled = true;
            cleanup();
            reject(new Error("Location timeout"));
        };

        if (typeof Timer !== "undefined" && typeof Timer.schedule === "function") {
            scriptTimer = Timer.schedule(timeoutSeconds, false, onTimeout);
        } else if (typeof setTimeout === "function") {
            fallbackTimer = setTimeout(onTimeout, Math.round(timeoutSeconds * 1000));
        }

        Promise.resolve()
            .then(() => Location.current())
            .then((gps) => {
                if (settled) return;
                settled = true;
                cleanup();
                resolve(gps);
            })
            .catch((err) => {
                if (settled) return;
                settled = true;
                cleanup();
                reject(err);
            });
    });
}

// 解析当前位置（超时/失败时降级读取 last-location 文件或 CONFIG.location，不再直接 throw）。
async function resolveLocation() {
    const fallback = CONFIG.location;
    if (!CONFIG.useCurrentLocation) {
        return {
            name: String(fallback.name),
            latitude: fallback.latitude,
            longitude: fallback.longitude,
            locationReliable: true,
            fromGPS: false,
        };
    }

    if (typeof Location !== "undefined" && typeof Location.current === "function") {
        try {
            if (typeof Location.setAccuracyToThreeKilometers === "function") {
                Location.setAccuracyToThreeKilometers();
            }
            const loc = await getCurrentLocationWithTimeout(LOCATION_TIMEOUT_SECONDS);
            if (loc && Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) {
                let displayName = "";
                if (typeof Location.reverseGeocode === "function") {
                    try {
                        const geocode = await Location.reverseGeocode(loc.latitude, loc.longitude, "zh_cn");
                        if (geocode && geocode.length > 0) {
                            const first = geocode[0];
                            displayName =
                                first.locality ||
                                first.subLocality ||
                                first.administrativeArea ||
                                "";
                        }
                    } catch (_) {}
                }

                const prev = readJsonFile(LAST_LOCATION_FILENAME);
                const finalName = String(displayName || (prev && prev.name) || "当前位置");
                writeJsonFile(LAST_LOCATION_FILENAME, {
                    name: finalName,
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    timestamp: Date.now(),
                });

                return {
                    name: finalName,
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    locationReliable: true,
                    fromGPS: true,
                };
            }
        } catch (_) {}
    }

    const lastLoc = readJsonFile(LAST_LOCATION_FILENAME);
    if (lastLoc && Number.isFinite(lastLoc.latitude) && Number.isFinite(lastLoc.longitude)) {
        return {
            name: String(lastLoc.name || fallback.name),
            latitude: lastLoc.latitude,
            longitude: lastLoc.longitude,
            locationReliable: true,
            fromGPS: false,
            fromLastLocation: true,
        };
    }

    return {
        name: String(fallback.name),
        latitude: fallback.latitude,
        longitude: fallback.longitude,
        locationReliable: false,
        fromGPS: false,
        isFallback: true,
    };
}

// ===== 缓存文件读写 =====
function readJsonFile(filename) {
    if (typeof FileManager === "undefined") return null;
    try {
        const fm = FileManager.local();
        const path = fm.joinPath(fm.documentsDirectory(), filename);
        if (!fm.fileExists(path)) return null;
        return JSON.parse(fm.readString(path));
    } catch (_) {
        return null;
    }
}

function writeJsonFile(filename, payload) {
    if (typeof FileManager === "undefined") return;
    try {
        const fm = FileManager.local();
        const path = fm.joinPath(fm.documentsDirectory(), filename);
        fm.writeString(path, JSON.stringify(payload));
    } catch (_) {}
}

// 读取本地天气缓存文件。
function readCache() {
    return readJsonFile(CACHE_FILENAME);
}

// 写入本地天气缓存文件（含位置隔离键 locationKey）。
function writeCache(data, locationKey = "") {
    const payload = {
        timestamp: Date.now(),
        hourKey: getHourKey(new Date()),
        locationKey: String(locationKey || ""),
        data,
    };
    writeJsonFile(CACHE_FILENAME, payload);
}

// 本地小时槽位键（按设备本地时区），格式 YYYYMMDDHH。
function getHourKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const h = String(date.getHours()).padStart(2, "0");
    return `${y}${m}${d}${h}`;
}

// 判断天气数据是否来自可靠定位（避免默认地点污染缓存）。
function isReliableLocationData(data) {
    return !!(data && data.locationReliable !== false);
}

// 实时拉取失败且无可用缓存时的占位数据。
function buildFetchFallbackData() {
    return {
        ...SAMPLE_DATA,
        location: "定位失败",
        conditionText: "请稍后刷新",
        locationReliable: false,
    };
}

// ===== 昼夜判定与时间轴配色 =====
function parseIsoLocalTime(isoStr) {
    if (typeof isoStr !== "string") return null;
    const m = isoStr.trim().match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/);
    if (!m) return null;
    const hour = parseInt(m[2], 10);
    const minute = parseInt(m[3], 10);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
    return {
        date: m[1],
        hour,
        minute,
        totalMinutes: hour * 60 + minute,
    };
}

function parseHHMM(hhmm) {
    if (typeof hhmm !== "string") return null;
    const m = hhmm.trim().match(/^(\d{1,2}):(\d{2})$/);
    if (!m) return null;
    const hour = parseInt(m[1], 10);
    const minute = parseInt(m[2], 10);
    if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
    return hour * 60 + minute;
}

// 结合 daily[].sunrise / sunset 判断某小时槽位是否处于白天（跨日精确匹配）。
function isDaylightSlot(fxTime, dailyList) {
    const parsed = parseIsoLocalTime(fxTime);
    if (!parsed) return true;

    let sunriseMin = null;
    let sunsetMin = null;

    if (Array.isArray(dailyList) && dailyList.length > 0) {
        const matched = dailyList.find(d => d && d.fxDate === parsed.date) || dailyList[0];
        if (matched) {
            sunriseMin = parseHHMM(matched.sunrise);
            sunsetMin = parseHHMM(matched.sunset);
        }
    }

    if (sunriseMin === null || sunsetMin === null || sunsetMin <= sunriseMin) {
        sunriseMin = 7 * 60;
        sunsetMin = 19 * 60;
    }

    return parsed.totalMinutes >= sunriseMin && parsed.totalMinutes < sunsetMin;
}

function isPrecipCondition(cond) {
    return cond === "rain" || cond === "thunder" || cond === "sleet";
}

// 计算温度条分段颜色（夜间/白天/降水逻辑）。
function timelineColor(condition, temp, minTemp, maxTemp, isDaylightOrHour, theme = THEME) {
    const activeTheme = theme || THEME;
    const isDay = typeof isDaylightOrHour === "boolean"
        ? isDaylightOrHour
        : !isNightHour(Number(isDaylightOrHour));

    if (isPrecipCondition(condition)) return activeTheme.timelineRain;

    const t = maxTemp === minTemp ? 0 : Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));

    if (!isDay) {
        const nightT = Math.pow(t, 0.75);
        return makeColor(blendHex(activeTheme.timelineNightDark, activeTheme.timelineNightLight, nightT));
    }

    return makeColor(blendHex(activeTheme.timelineDayLight, activeTheme.timelineDayDark, t));
}

// 兜底夜间时段判断（19:00-07:00）。
function isNightHour(hour) {
    return hour >= 19 || hour < 7;
}

// ===== 映射与业务规则 =====
// 开发模式覆盖：强制天气类型，便于图标调试。
function applyDebugOverrides(weather) {
    const forceCond = isDevBranch() ? DEV_FORCE_CONDITION : null;
    if (!forceCond) return weather;

    if (!VALID_CONDITIONS.includes(forceCond)) return weather;

    const forced = { ...weather };
    forced.currentCondition = forceCond;
    forced.conditionText = conditionToZhByCond(forceCond);

    if (isDevBranch() && DEV_APPLY_TO_TIMELINE && Array.isArray(forced.hourly)) {
        forced.hourly = forced.hourly.map(() => forceCond);
    }

    if (isDevBranch() && DEV_APPLY_TO_DAILY && Array.isArray(forced.daily)) {
        forced.daily = forced.daily.map(item => ({ ...item, cond: forceCond }));
    }

    return forced;
}

// 统一收口：标准化 + 调试覆盖 +（开发模式）打印 daily 天数。
function prepareWeatherData(weather, sourceTag) {
    const normalized = normalizeWeatherData(weather);
    const prepared = applyDebugOverrides(normalized);
    const runsInWidget = typeof config !== "undefined" ? Boolean(config.runsInWidget) : false;
    if (!runsInWidget && isDevBranch() && DEV_LOG_DAILY_COUNT) {
        const dailyLen = Array.isArray(prepared.daily) ? prepared.daily.length : 0;
        console.log(`[weather-widget-qweather] source=${sourceTag} dailyCount=${dailyLen}`);
    }
    return prepared;
}

// 内部天气类型 -> 中文文案（11 类全覆盖）。
function conditionToZhByCond(condition) {
    switch (condition) {
        case "clear":
            return "晴";
        case "partly_cloudy":
            return "晴间多云";
        case "cloudy":
            return "多云";
        case "overcast":
            return "阴";
        case "rain":
            return "雨";
        case "thunder":
            return "雷阵雨";
        case "sleet":
            return "雨夹雪";
        case "snow":
            return "雪";
        case "fog":
            return "雾";
        case "haze":
            return "霾";
        case "wind":
            return "大风";
        default:
            return "多云";
    }
}

function parseWindScaleMax(windScale) {
    if (windScale === null || windScale === undefined) return 0;
    const matches = String(windScale).match(/\d+/g);
    if (!matches || matches.length === 0) return 0;
    return Math.max(...matches.map(n => parseInt(n, 10)).filter(Number.isFinite));
}

// 和风天气码/文案/风速映射到组件 11 类内部天气类型（涵盖 100-999 全编码段与强风升级）。
function qweatherToCondition(code, text, windSpeed, windScale) {
    const numCode = parseInt(String(code || "").trim(), 10);
    const desc = String(text || "");

    let base = null;
    if (numCode === 100 || numCode === 150) {
        base = "clear";
    } else if (numCode === 102 || numCode === 103 || numCode === 152 || numCode === 153) {
        base = "partly_cloudy";
    } else if (numCode === 101 || numCode === 151) {
        base = "cloudy";
    } else if (numCode === 104 || numCode === 154) {
        base = "overcast";
    } else if (numCode === 302 || numCode === 303 || numCode === 304) {
        base = "thunder";
    } else if (numCode === 313 || numCode === 404 || numCode === 405 || numCode === 406 || numCode === 456) {
        base = "sleet";
    } else if (numCode >= 300 && numCode <= 399) {
        base = "rain";
    } else if (numCode >= 400 && numCode <= 499) {
        base = "snow";
    } else if (numCode === 500 || numCode === 501 || numCode === 509 || numCode === 510 || numCode === 514 || numCode === 515) {
        base = "fog";
    } else if (
        numCode === 502 ||
        numCode === 503 ||
        numCode === 504 ||
        numCode === 507 ||
        numCode === 508 ||
        numCode === 511 ||
        numCode === 512 ||
        numCode === 513
    ) {
        base = "haze";
    } else {
        // 未知或 900/901/999 兜底：文本关键词优先
        if (/雷/.test(desc)) base = "thunder";
        else if (/(雨夹雪|冻雨)/.test(desc)) base = "sleet";
        else if (/雨/.test(desc)) base = "rain";
        else if (/雪/.test(desc)) base = "snow";
        else if (/雾/.test(desc)) base = "fog";
        else if (/(霾|沙|尘)/.test(desc)) base = "haze";
        else if (/阴/.test(desc)) base = "overcast";
        else if (/晴间多云|少云/.test(desc)) base = "partly_cloudy";
        else if (/晴/.test(desc)) base = "clear";
        else base = "cloudy";
    }

    // 强风升级规则：仅对非降水/非雪/非雾霾的基础天气提升，保证降水/雷暴/雪/雾霾优先。
    const canPromoteWind =
        base === "clear" ||
        base === "partly_cloudy" ||
        base === "cloudy" ||
        base === "overcast";

    if (canPromoteWind) {
        const speedVal = Number(windSpeed);
        const scaleMax = parseWindScaleMax(windScale);
        if (
            (Number.isFinite(speedVal) && speedVal >= 29) ||
            scaleMax >= 5 ||
            /(大风|狂风|烈风|暴风|台风|飓风)/.test(desc)
        ) {
            return "wind";
        }
    }

    return base;
}

// ===== 通用工具 =====
// 规范化天气数据结构，保证绘制阶段字段完整。
function normalizeWeatherData(weather) {
    const safe = { ...SAMPLE_DATA, ...(weather || {}) };

    const cond = String(safe.currentCondition || "").toLowerCase();
    safe.currentCondition = VALID_CONDITIONS.includes(cond) ? cond : SAMPLE_DATA.currentCondition;
    safe.conditionText = String(safe.conditionText || "").trim() || conditionToZhByCond(safe.currentCondition);
    safe.location = String(safe.location || "").trim() || SAMPLE_DATA.location;

    safe.currentTemp = Number.isFinite(Number(safe.currentTemp))
        ? Math.round(Number(safe.currentTemp))
        : SAMPLE_DATA.currentTemp;
    safe.high = Number.isFinite(Number(safe.high)) ? Math.round(Number(safe.high)) : safe.currentTemp;
    safe.low = Number.isFinite(Number(safe.low)) ? Math.round(Number(safe.low)) : safe.currentTemp;

    if (!Array.isArray(safe.hourly) || safe.hourly.length === 0) {
        safe.hourly = SAMPLE_DATA.hourly.slice(0, 24);
    }
    safe.hourly = safe.hourly.slice(0, 24).map(item => {
        const v = String(item || "").toLowerCase();
        return VALID_CONDITIONS.includes(v) ? v : safe.currentCondition;
    });
    if (safe.hourly.length === 0) safe.hourly = SAMPLE_DATA.hourly.slice(0, 24);

    safe.hourlyTemps = normalizeHourlyTemps(safe.hourlyTemps, safe.hourly.length, safe.currentTemp);
    safe.hourlyTimes = Array.isArray(safe.hourlyTimes)
        ? safe.hourlyTimes.slice(0, safe.hourly.length)
        : [];
    const firstParsed = parseIsoLocalTime(safe.hourlyTimes[0]);
    safe.startHour = Number.isFinite(Number(safe.startHour))
        ? ((Math.round(Number(safe.startHour)) % 24) + 24) % 24
        : (firstParsed ? firstParsed.hour : new Date().getHours());

    if (!Number.isFinite(Number(safe.high))) safe.high = Math.max(...safe.hourlyTemps);
    if (!Number.isFinite(Number(safe.low))) safe.low = Math.min(...safe.hourlyTemps);

    safe.daily = normalizeDailyData(safe.daily, safe.currentCondition, safe.currentTemp);
    return safe;
}

// 规范化小时温度数组长度与数值格式。
function normalizeHourlyTemps(hourlyTemps, length, fallbackTemp) {
    const fill = Number.isFinite(fallbackTemp) ? Math.round(fallbackTemp) : SAMPLE_DATA.currentTemp;
    if (!Array.isArray(hourlyTemps) || hourlyTemps.length < length) {
        return Array.from({ length }, () => fill);
    }
    return hourlyTemps.slice(0, length).map(v => Math.round(v));
}

// 规范化日预报数组（支持全 11 类，未知天气兜底为 "cloudy"）。
function normalizeDailyData(daily, fallbackCond, fallbackTemp) {
    const targetDays = 7;
    const source = Array.isArray(daily) ? daily.slice(0, targetDays) : [];
    const normalized = source.map((item, i) => {
        const raw = item || {};
        const cond = String(raw.cond || "").toLowerCase();
        return {
            day: String(raw.day || "").trim() || (i === 0 ? "今天" : `第${i + 1}天`),
            fxDate: String(raw.fxDate || ""),
            sunrise: String(raw.sunrise || ""),
            sunset: String(raw.sunset || ""),
            cond: VALID_CONDITIONS.includes(cond) ? cond : "cloudy",
            high: Number.isFinite(Number(raw.high)) ? String(Math.round(Number(raw.high))) : "--",
            low: Number.isFinite(Number(raw.low)) ? String(Math.round(Number(raw.low))) : "--",
        };
    });

    while (normalized.length < targetDays) {
        const i = normalized.length;
        const sample = SAMPLE_DATA.daily[i] || {};
        normalized.push({
            day: i === 0 ? "今天" : String(sample.day || `第${i + 1}天`),
            fxDate: String(sample.fxDate || ""),
            sunrise: String(sample.sunrise || ""),
            sunset: String(sample.sunset || ""),
            cond: "cloudy",
            high: "--",
            low: "--",
        });
    }

    return normalized;
}

// 查找数组极值索引（max/min）。
function findExtremeIndex(arr, mode) {
    let idx = 0;
    for (let i = 1; i < arr.length; i++) {
        if (mode === "max" && arr[i] > arr[idx]) idx = i;
        if (mode === "min" && arr[i] < arr[idx]) idx = i;
    }
    return idx;
}

// 两个十六进制颜色按比例混合。
function blendHex(a, b, t) {
    const ca = hexToRgb(a);
    const cb = hexToRgb(b);
    const k = clamp(t, 0, 1);
    const r = Math.round(ca.r + (cb.r - ca.r) * k);
    const g = Math.round(ca.g + (cb.g - ca.g) * k);
    const bl = Math.round(ca.b + (cb.b - ca.b) * k);
    return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

// 十六进制颜色转 RGB。
function hexToRgb(hex) {
    const s = String(hex).replace("#", "");
    return {
        r: parseInt(s.slice(0, 2), 16),
        g: parseInt(s.slice(2, 4), 16),
        b: parseInt(s.slice(4, 6), 16),
    };
}

// 数值转两位十六进制字符串。
function toHex(n) {
    return clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
}

// 数值限制在 [min, max] 区间。
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

// ===== 致命异常兜底与主入口 =====
function buildFatalFallbackWidget(err, theme = THEME) {
    const activeTheme = theme || THEME;
    const fallback = new ListWidget();
    fallback.backgroundColor = activeTheme.bg;
    fallback.setPadding(16, 16, 16, 16);

    const title = fallback.addText("天气加载失败");
    title.font = Font.boldSystemFont(15);
    title.textColor = activeTheme.textPrimary;

    fallback.addSpacer(6);

    const detail = fallback.addText(err ? String(err.message || err) : "发生未知错误，请稍后重试。");
    detail.font = Font.mediumSystemFont(11);
    detail.textColor = activeTheme.textSecondary;
    detail.minimumScaleFactor = 0.75;
    detail.lineLimit = 4;

    return fallback;
}

async function main() {
    IS_DARK_MODE = detectDarkMode();
    THEME = buildTheme(IS_DARK_MODE);

    const runsInWidget = typeof config !== "undefined" ? Boolean(config.runsInWidget) : false;
    const rawParam = typeof args !== "undefined" ? args.widgetParameter : "";

    let shouldStopRender = false;
    try {
        try {
            applyRuntimeSecrets(CONFIG, rawParam);
        } catch (error) {
            await presentCredentialSetup(error);
            shouldStopRender = true;
        }

        if (!shouldStopRender) {
            let data;
            try {
                data = await getWeatherData();
            } catch (error) {
                if (isCredentialConfigError(error)) {
                    await presentCredentialSetup(error);
                    shouldStopRender = true;
                } else {
                    throw error;
                }
            }

            if (!shouldStopRender) {
                const widget = new ListWidget();
                const family = (typeof config !== "undefined" && config.widgetFamily) || "medium";

                if (family === "small") {
                    buildSmallWidget(widget, data, THEME);
                } else {
                    const isLarge = family === "large";
                    const layout = getLayoutMetrics(isLarge);
                    applyWidgetBackground(widget, family, layout, THEME);
                    const runtimePadding = getRuntimeWidgetPadding();
                    widget.setPadding(
                        runtimePadding.top,
                        runtimePadding.left,
                        runtimePadding.bottom,
                        runtimePadding.right
                    );

                    const mainStack = widget.addStack();
                    mainStack.layoutVertically();

                    buildHeader(mainStack, data, isLarge, layout, THEME);
                    mainStack.addSpacer(isLarge ? 16 : 10);
                    buildTimeline(mainStack, data, isLarge, layout, THEME);

                    if (isLarge) {
                        mainStack.addSpacer(18);
                        buildDaily(mainStack, data, layout, THEME);
                    }
                }

                if (!runsInWidget) {
                    if (family === "small" && typeof widget.presentSmall === "function") {
                        await widget.presentSmall();
                    } else if (family === "large" && typeof widget.presentLarge === "function") {
                        await widget.presentLarge();
                    } else if (typeof widget.presentMedium === "function") {
                        await widget.presentMedium();
                    }
                }

                if (typeof Script !== "undefined") {
                    Script.setWidget(widget);
                }
                if (typeof Script !== "undefined") {
                    Script.complete();
                }
                return widget;
            }
        }

        if (typeof Script !== "undefined") {
            Script.complete();
        }
        return null;
    } catch (err) {
        const fallback = buildFatalFallbackWidget(err, THEME);
        if (typeof Script !== "undefined") {
            try {
                Script.setWidget(fallback);
            } catch (_) {}
            try {
                Script.complete();
            } catch (_) {}
        }
        return fallback;
    }
}

function shouldAutoRunScript({ isNodeProcess, hasScript, hasModule, moduleFilename, scriptName } = {}) {
    if (!hasScript) return false;
    if (isNodeProcess && hasModule) return false;
    if (!moduleFilename || !scriptName) return true;
    const stem = String(moduleFilename).split("/").pop().replace(/\.js$/i, "");
    return stem === String(scriptName);
}

const EXPORTED_API = {
    QWEATHER_SIGNUP_URL,
    WIDGET_PADDING,
    EXTRA_WIDGET_PADDING,
    TARGET_OUTER_SIDE_MARGIN,
    CACHE_FILENAME,
    LAST_LOCATION_FILENAME,
    LOCATION_TIMEOUT_SECONDS,
    BG_SPECKLE_VERSION,
    BG_PAPER_GRAIN_LIGHT,
    BG_PAPER_GRAIN_DARK,
    IOS_WIDGET_SIZE_MAP,
    TUNE,
    VALID_CONDITIONS,
    CONFIG,
    SAMPLE_DATA,
    IS_DEV_BRANCH,
    buildTheme,
    detectDarkMode,
    getPaperGrainConfig,
    getSpeckleCacheFilename,
    hash2d,
    buildGaussianKernel1D,
    blurPeriodicSeparable,
    buildPaperGrainTileRgb,
    crc32,
    adler32,
    encodeRgbPng,
    uint8ToBase64,
    makePaperGrainTileImage,
    makeSpeckledBackgroundImage,
    getWidgetBackgroundSize,
    applyWidgetBackground,
    normalizeApiHost,
    applyRuntimeSecrets,
    getRuntimeParam,
    getRuntimeState,
    getRuntimeWidgetPadding,
    getRuntimeBranchName,
    isDevBranch,
    isCredentialConfigError,
    presentCredentialSetup,
    buildHeader,
    buildSmallWidget,
    makeTempNumberImage,
    makeTextImage,
    fitImageSize,
    buildTimeline,
    getLayoutMetrics,
    getWidgetContentWidth,
    getWidgetWidthByDevice,
    getAdaptiveTimelineWidthFallback,
    buildDaily,
    computeExtremeLabelPositions,
    makeTimelineBar,
    makeTimelineLabels,
    fillCircle,
    fillPolygon,
    drawPill,
    drawCloud,
    drawCapsuleDropCentered,
    drawLightning,
    drawWindStream,
    drawWeatherIcon,
    makeWeatherIcon,
    makeMainConditionIcon,
    makeDailyConditionIcon,
    isLegacyPublicHost,
    resolveGeoEndpoint,
    getWeatherData,
    fetchQWeatherData,
    fatalConfigError,
    isFatalConfigError,
    formatWeekday,
    getCurrentLocationWithTimeout,
    resolveLocation,
    readJsonFile,
    writeJsonFile,
    readCache,
    writeCache,
    getHourKey,
    isReliableLocationData,
    buildFetchFallbackData,
    parseIsoLocalTime,
    parseHHMM,
    isDaylightSlot,
    isPrecipCondition,
    timelineColor,
    isNightHour,
    applyDebugOverrides,
    prepareWeatherData,
    conditionToZhByCond,
    parseWindScaleMax,
    qweatherToCondition,
    normalizeWeatherData,
    normalizeHourlyTemps,
    normalizeDailyData,
    findExtremeIndex,
    blendHex,
    hexToRgb,
    toHex,
    clamp,
    buildFatalFallbackWidget,
    shouldAutoRunScript,
    main,
};

if (typeof module !== "undefined" && module.exports) {
    module.exports = EXPORTED_API;
}

if (
    shouldAutoRunScript({
        isNodeProcess: typeof process !== "undefined",
        hasScript: typeof Script !== "undefined",
        hasModule: typeof module !== "undefined" && !!module && !!module.exports,
        moduleFilename: typeof module !== "undefined" && module ? module.filename : null,
        scriptName: typeof Script !== "undefined" && typeof Script.name === "function" ? Script.name() : "",
    })
) {
    main().catch((err) => {
        console.error("[WeatherWidgetQWeather] Unhandled error:", err);
        try {
            Script.setWidget(buildFatalFallbackWidget(err, THEME));
        } catch (_) {}
        try {
            Script.complete();
        } catch (_) {}
    });
}
