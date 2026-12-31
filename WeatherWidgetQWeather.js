const QWEATHER_TOKEN = "";
const QWEATHER_KEY = "";
const QWEATHER_API_HOST = "";
const QWEATHER_GUIDE_URL = "https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud";
const QWEATHER_CONSOLE_URL = "https://console.qweather.com";
const QWEATHER_DOCS_URL = "https://dev.qweather.com/docs/start/";
const CREDENTIALS_KEYCHAIN_KEY = "weather_widget_qweather_credentials_v1";
const WIDGET_PADDING = { top: 30, left: 0, bottom: 16, right: 0 };
const TARGET_OUTER_SIDE_MARGIN = 18; // 从 widget 外边缘到长条的总边距（pt）
const CACHE_FILENAME = "weather-widget-cache-qweather.json";
const GEO_CACHE_FILENAME = "weather-widget-geo-cache-qweather.json";
const GEO_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const LAST_LOCATION_FILENAME = "weather-widget-last-location-qweather.json";
const SETTINGS_FILENAME = "weather-widget-qweather-settings.json";
const LOCATION_TIMEOUT_SECONDS = 5.5;
const BG_SPECKLE_VERSION = "v5";

const DEFAULT_USER_SETTINGS = Object.freeze({
    appearanceMode: "system",      // "system" | "light" | "dark"
    lightThemeId: "amber",         // any key in THEME_PRESETS | "custom"
    customBgHex: "",               // validated "#RRGGBB" when lightThemeId === "custom"
    darkThemeId: "dark",           // any key in THEME_PRESETS | "custom"
    customDarkBgHex: "",           // validated "#RRGGBB" when darkThemeId === "custom"
    enableSpeckleTexture: true,    // boolean
    macContinuityMode: false,      // boolean: constrain inner width/padding for macOS iPhone Continuity widgets
    mediumMode: "overview",        // "overview" | "daily"
    cacheMode: "minutes",          // "minutes" | "hourly"
    tempUnit: "C",                 // "C" | "F"
    locationGranularity: "district", // "district" | "city"
    showLocationSuffix: false,     // boolean: true to show 市/区/县 suffix
});

const THEME_PRESETS = Object.freeze({
    amber: Object.freeze({
        id: "amber",
        cacheKey: "light",
        isDark: false,
        isLightThemeOption: true,
        label: "暖阳黄",
        bgHex: "#FCB200",
        tempAccent: "#1C130C",
        textPrimary: "#1C130C",
        textSecondary: "#AF7A10",
        timelineBase: "#AB6201",
        timelineRain: "#39AEE8",
        timelineNight: "#393939",
        timelineNightText: "#FEFFF8",
        timelineNightDark: "#1E160E",
        timelineNightLight: "#4A423B",
        timelineDayDark: "#8E4E00",
        timelineDayLight: "#B77712",
        iconCloudHex: "#1D0B00",
        iconCloudSecondaryHex: "#5A3306",
        iconSunHex: "#FEFFF8",
        iconRainHex: "#3FC4FF",
    }),
    crane: Object.freeze({
        id: "crane", cacheKey: "crane", isDark: false, isLightThemeOption: true, label: "丹顶鹤",
        bgHex: "#FFFFFF",
        tempAccent: "#C92A2A",
        textPrimary: "#18181A",
        textSecondary: "#686C73",
        timelineBase: "#D9DDE3",
        timelineRain: "#3A8EBF",
        timelineNight: "#1C1D21",
        timelineNightText: "#FFFFFF",
        timelineNightDark: "#111215",
        timelineNightLight: "#34363D",
        timelineDayDark: "#C4C9D2",
        timelineDayLight: "#D2D8E0",
        iconCloudHex: "#18181A",
        iconCloudSecondaryHex: "#80858E",
        iconSunHex: "#C92A2A",
        iconRainHex: "#2E7DAE",
    }),
    washi: Object.freeze({
        id: "washi", cacheKey: "washi", isDark: false, isLightThemeOption: true, label: "宣纸墨韵",
        bgHex: "#F2ECE1",
        tempAccent: "#B83B28",
        textPrimary: "#24211E",
        textSecondary: "#736B60",
        timelineBase: "#DDD4C3",
        timelineRain: "#6BA2C7",
        timelineNight: "#2C2926",
        timelineNightText: "#F5F0E6",
        timelineNightDark: "#1D1B19",
        timelineNightLight: "#4C4742",
        timelineDayDark: "#C5B9A4",
        timelineDayLight: "#CFC3AE",
        iconCloudHex: "#2B2723",
        iconCloudSecondaryHex: "#877E72",
        iconSunHex: "#D4522E",
        iconRainHex: "#357CA5",
    }),
    gray: Object.freeze({
        id: "gray",
        cacheKey: "gray",
        isDark: false,
        isLightThemeOption: true,
        label: "极简雾灰",
        bgHex: "#E3E3E3",
        tempAccent: "#3D3D3D",
        textPrimary: "#3D3D3D",
        textSecondary: "#8C8C8C",
        timelineBase: "#C9C9C9",
        timelineRain: "#6DA9D6",
        timelineNight: "#4A4A4A",
        timelineNightText: "#F5F5F5",
        timelineNightDark: "#2E2E2E",
        timelineNightLight: "#727272",
        timelineDayDark: "#6E6E6E",
        timelineDayLight: "#B3B3B3",
        iconCloudHex: "#3D3D3D",
        iconCloudSecondaryHex: "#7A7A7A",
        iconSunHex: "#A5A5A5",
        iconRainHex: "#949494",
    }),
    matcha: Object.freeze({
        id: "matcha", cacheKey: "matcha", isDark: false, isLightThemeOption: true, label: "青岚抹茶",
        bgHex: "#C7D3BE",
        tempAccent: "#1D2C1F",
        textPrimary: "#1D2C1F",
        textSecondary: "#4D614F",
        timelineBase: "#A4B599",
        timelineRain: "#58A4C8",
        timelineNight: "#2C3B30",
        timelineNightText: "#F4F7F0",
        timelineNightDark: "#1E2B22",
        timelineNightLight: "#435648",
        timelineDayDark: "#889C7C",
        timelineDayLight: "#9BB08D",
        iconCloudHex: "#223325",
        iconCloudSecondaryHex: "#607562",
        iconSunHex: "#D47E16",
        iconRainHex: "#267BA8",
    }),
    glacier: Object.freeze({
        id: "glacier", cacheKey: "glacier", isDark: false, isLightThemeOption: true, label: "北欧冰雾",
        bgHex: "#CBDCE6",
        tempAccent: "#152A3B",
        textPrimary: "#152A3B",
        textSecondary: "#496578",
        timelineBase: "#A4C0D1",
        timelineRain: "#55A5D6",
        timelineNight: "#1F3648",
        timelineNightText: "#F0F6FA",
        timelineNightDark: "#132433",
        timelineNightLight: "#35536B",
        timelineDayDark: "#83A7BE",
        timelineDayLight: "#9AB8CB",
        iconCloudHex: "#1B3447",
        iconCloudSecondaryHex: "#628299",
        iconSunHex: "#D47C15",
        iconRainHex: "#1D77B0",
    }),
    sakura: Object.freeze({
        id: "sakura", cacheKey: "sakura", isDark: false, isLightThemeOption: true, label: "暮樱烟粉",
        bgHex: "#E5CDD0",
        tempAccent: "#3A1E28",
        textPrimary: "#3A1E28",
        textSecondary: "#78535E",
        timelineBase: "#CCAAB0",
        timelineRain: "#689EC7",
        timelineNight: "#3D242E",
        timelineNightText: "#FBF2F4",
        timelineNightDark: "#29161E",
        timelineNightLight: "#5B3B48",
        timelineDayDark: "#B38B93",
        timelineDayLight: "#C6A4AA",
        iconCloudHex: "#42232F",
        iconCloudSecondaryHex: "#8F6A76",
        iconSunHex: "#C8661B",
        iconRainHex: "#3176A3",
    }),
    terracotta: Object.freeze({
        id: "terracotta", cacheKey: "terracotta", isDark: true, isLightThemeOption: true, label: "落日陶土",
        bgHex: "#9C3F29",
        tempAccent: "#FDE3A0",
        textPrimary: "#FFF8EE",
        textSecondary: "#F0C8B6",
        timelineBase: "#7B2F1D",
        timelineRain: "#2A78A0",
        timelineNight: "#381D17",
        timelineNightText: "#FFF8EE",
        timelineNightDark: "#24110D",
        timelineNightLight: "#542E25",
        timelineDayDark: "#561E11",
        timelineDayLight: "#732B1A",
        iconCloudHex: "#FFF6EA",
        iconCloudSecondaryHex: "#DDA894",
        iconSunHex: "#FAD85E",
        iconRainHex: "#72D2F7",
    }),
    burgundy: Object.freeze({
        id: "burgundy", cacheKey: "burgundy", isDark: true, isLightThemeOption: true, label: "微醺酒红",
        bgHex: "#52202B",
        tempAccent: "#F5C97B",
        textPrimary: "#FAF2EE",
        textSecondary: "#BE929B",
        timelineBase: "#6E2C3B",
        timelineRain: "#2C759E",
        timelineNight: "#301219",
        timelineNightText: "#FAF2EE",
        timelineNightDark: "#0E0306",
        timelineNightLight: "#1B070C",
        timelineDayDark: "#7D3546",
        timelineDayLight: "#A85266",
        iconCloudHex: "#F7ECE8",
        iconCloudSecondaryHex: "#C497A0",
        iconSunHex: "#F7CC6B",
        iconRainHex: "#64C6F2",
    }),
    espresso: Object.freeze({
        id: "espresso", cacheKey: "espresso", isDark: true, isLightThemeOption: true, label: "焙茶摩卡",
        bgHex: "#3B312B",
        tempAccent: "#F4A950",
        textPrimary: "#F7F1E8",
        textSecondary: "#AB9C90",
        timelineBase: "#574437",
        timelineRain: "#2D7FA8",
        timelineNight: "#241D19",
        timelineNightText: "#F7F1E8",
        timelineNightDark: "#0B0806",
        timelineNightLight: "#181310",
        timelineDayDark: "#634C3E",
        timelineDayLight: "#8F705C",
        iconCloudHex: "#F4ECE2",
        iconCloudSecondaryHex: "#B5A395",
        iconSunHex: "#F5B749",
        iconRainHex: "#5EC2EE",
    }),
    pine: Object.freeze({
        id: "pine", cacheKey: "pine", isDark: true, isLightThemeOption: true, label: "松烟黛绿",
        bgHex: "#1E3A30",
        tempAccent: "#EBD078",
        textPrimary: "#F2F5F0",
        textSecondary: "#8AA89B",
        timelineBase: "#284F41",
        timelineRain: "#287BA3",
        timelineNight: "#13261F",
        timelineNightText: "#EBF2EC",
        timelineNightDark: "#050D0A",
        timelineNightLight: "#0C1A15",
        timelineDayDark: "#305E4E",
        timelineDayLight: "#4D8572",
        iconCloudHex: "#EEF4EE",
        iconCloudSecondaryHex: "#90AFA1",
        iconSunHex: "#F2CE5B",
        iconRainHex: "#5CC4F0",
    }),
    blue: Object.freeze({
        id: "blue",
        cacheKey: "blue",
        isDark: true,
        isLightThemeOption: true,
        label: "深海藏青",
        bgHex: "#204680",
        tempAccent: "#F8E060",
        textPrimary: "#FCFCFC",
        textSecondary: "#889DBB",
        timelineBase: "#1A3C70",
        timelineRain: "#39AEE8",
        timelineNight: "#143060",
        timelineNightText: "#FCFCFC",
        timelineNightDark: "#0B1C3A",
        timelineNightLight: "#122B54",
        timelineDayDark: "#3B65A6",
        timelineDayLight: "#658FD1",
        iconCloudHex: "#FCFCFC",
        iconCloudSecondaryHex: "#B8C9E1",
        iconSunHex: "#F8E060",
        iconRainHex: "#3FC4FF",
    }),
    dark: Object.freeze({
        id: "dark",
        cacheKey: "dark",
        isDark: true,
        isLightThemeOption: false,
        label: "深灰夜色",
        bgHex: "#2E3238",
        tempAccent: "#FFC21A",
        textPrimary: "#F4F6F8",
        textSecondary: "#8B9098",
        timelineBase: "#945400",
        timelineRain: "#39AEE8",
        timelineNight: "#3A3F47",
        timelineNightText: "#FEFFF8",
        timelineNightDark: "#4B515B",
        timelineNightLight: "#767F8D",
        timelineDayDark: "#7A4500",
        timelineDayLight: "#A8670E",
        iconCloudHex: "#FCB200",
        iconCloudSecondaryHex: "#9C6A00",
        iconSunHex: "#FEFFF8",
        iconRainHex: "#39AEE8",
    }),
});

// 实验开关：当前已屏蔽静态尺寸表查表逻辑，100% 依赖实时 Device.* 数值动态计算。
const ENABLE_STATIC_SIZE_MAP = false;

// macOS WidgetKit 固定桌面小组件规格（pt），不随外接显示器分辨率或缩放变化。
const MAC_WIDGET_SIZE = {
    small: { width: 158, height: 158 },
    medium: { width: 338, height: 158 },
    large: { width: 338, height: 354 },
    extraLarge: { width: 715, height: 354 },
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

function makeColor(hex, alpha = 1) {
    const a = Number.isFinite(alpha) ? clamp(alpha, 0, 1) : 1;
    if (typeof Color !== "undefined") {
        return a < 1 ? new Color(hex, a) : new Color(hex);
    }
    return a < 1 ? { hex: String(hex), alpha: a } : { hex: String(hex) };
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

function normalizeHexColor(raw) {
    if (typeof raw !== "string") return "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    const match = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);
    if (!match) return "";
    let hex = match[1].toUpperCase();
    if (hex.length === 3) {
        hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
    }
    return `#${hex}`;
}

function getSelectableThemeIds() {
    return [...Object.keys(THEME_PRESETS), "custom"];
}

function normalizeLocationGranularity(value, fallback = DEFAULT_USER_SETTINGS.locationGranularity) {
    const raw = String(value || "").trim().toLowerCase();
    if (raw === "city" || raw === "district") return raw;
    return fallback === "city" ? "city" : "district";
}

function normalizeMediumMode(value, fallback = DEFAULT_USER_SETTINGS.mediumMode) {
    const raw = String(value || "").trim().toLowerCase();
    if (raw === "daily" || raw === "overview") return raw;
    return fallback === "daily" ? "daily" : "overview";
}

function sanitizeUserSettings(raw) {
    const src = raw && typeof raw === "object" ? raw : {};
    const selectableIds = getSelectableThemeIds();
    const appearanceMode = ["system", "light", "dark"].includes(src.appearanceMode)
        ? src.appearanceMode
        : DEFAULT_USER_SETTINGS.appearanceMode;
    const lightThemeId = selectableIds.includes(src.lightThemeId)
        ? src.lightThemeId
        : DEFAULT_USER_SETTINGS.lightThemeId;
    const customBgHex = normalizeHexColor(src.customBgHex);
    const darkThemeId = selectableIds.includes(src.darkThemeId)
        ? src.darkThemeId
        : DEFAULT_USER_SETTINGS.darkThemeId;
    const customDarkBgHex = normalizeHexColor(src.customDarkBgHex);
    const enableSpeckleTexture = typeof src.enableSpeckleTexture === "boolean"
        ? src.enableSpeckleTexture
        : DEFAULT_USER_SETTINGS.enableSpeckleTexture;
    const macContinuityMode = typeof src.macContinuityMode === "boolean"
        ? src.macContinuityMode
        : DEFAULT_USER_SETTINGS.macContinuityMode;
    const mediumMode = normalizeMediumMode(
        src.mediumMode,
        DEFAULT_USER_SETTINGS.mediumMode
    );
    const cacheMode = ["minutes", "hourly"].includes(src.cacheMode)
        ? src.cacheMode
        : DEFAULT_USER_SETTINGS.cacheMode;
    const tempUnit = ["C", "F"].includes(src.tempUnit)
        ? src.tempUnit
        : DEFAULT_USER_SETTINGS.tempUnit;
    const locationGranularity = normalizeLocationGranularity(
        src.locationGranularity,
        DEFAULT_USER_SETTINGS.locationGranularity
    );
    const showLocationSuffix = typeof src.showLocationSuffix === "boolean"
        ? src.showLocationSuffix
        : DEFAULT_USER_SETTINGS.showLocationSuffix;

    return {
        appearanceMode,
        lightThemeId,
        customBgHex,
        darkThemeId,
        customDarkBgHex,
        enableSpeckleTexture,
        macContinuityMode,
        mediumMode,
        cacheMode,
        tempUnit,
        locationGranularity,
        showLocationSuffix,
    };
}

function resolveBranchScopedFilename(baseFilename, branchName = getRuntimeBranchName()) {
    const base = String(baseFilename || "");
    const branch = String(branchName || "").trim();
    if (!branch || branch === "main") {
        return base;
    }
    // 分支文件名 sanitize：与 QWeatherLauncher.js 的 resolveBranchLocalFilename 保持双侧同步。
    const safeBranch = branch
        .replace(/[^A-Za-z0-9._-]+/g, "_")
        .replace(/\.{2,}/g, "_")
        .replace(/^[._]+|[._]+$/g, "") || "branch";
    const extMatch = base.match(/(\.(?:js|json))$/i);
    if (extMatch) {
        return `${base.slice(0, -extMatch[1].length)}.${safeBranch}${extMatch[1]}`;
    }
    return `${base}.${safeBranch}`;
}

function getLocalSettingsFilename() {
    return resolveBranchScopedFilename(SETTINGS_FILENAME);
}

function localFileExists(filename) {
    if (typeof FileManager === "undefined") return false;
    try {
        const fm = FileManager.local();
        return Boolean(fm.fileExists(fm.joinPath(fm.documentsDirectory(), filename)));
    } catch (_) {
        return false;
    }
}

function readUserSettings() {
    const filename = getLocalSettingsFilename();
    let raw = readJsonFile(filename);
    if (raw === null && filename !== SETTINGS_FILENAME && !localFileExists(filename)) {
        raw = readJsonFile(SETTINGS_FILENAME);
    }
    return sanitizeUserSettings(raw);
}

function writeUserSettings(settings) {
    const clean = sanitizeUserSettings(settings);
    writeJsonFile(getLocalSettingsFilename(), clean);
    return clean;
}

function materializeTheme(spec) {
    return {
        id: spec.id,
        cacheKey: spec.cacheKey,
        label: spec.label,
        isDark: Boolean(spec.isDark),
        isLightThemeOption: Boolean(spec.isLightThemeOption),
        bgHex: spec.bgHex,
        bg: makeColor(spec.bgHex),
        tempAccent: makeColor(spec.tempAccent),
        textPrimary: makeColor(spec.textPrimary),
        textSecondaryHex: spec.textSecondary,
        textSecondary: makeColor(spec.textSecondary),
        timelineBase: makeColor(spec.timelineBase),
        timelineRain: makeColor(spec.timelineRain),
        timelineNight: makeColor(spec.timelineNight),
        timelineNightText: makeColor(spec.timelineNightText),
        timelineNightDark: spec.timelineNightDark,
        timelineNightLight: spec.timelineNightLight,
        timelineDayDark: spec.timelineDayDark,
        timelineDayLight: spec.timelineDayLight,
        iconCloudHex: spec.iconCloudHex,
        iconCloudSecondaryHex: spec.iconCloudSecondaryHex,
        iconSunHex: spec.iconSunHex,
        iconRainHex: spec.iconRainHex,
        iconCloud: makeColor(spec.iconCloudHex),
        iconCloudSecondary: makeColor(spec.iconCloudSecondaryHex),
        iconSun: makeColor(spec.iconSunHex),
        iconRain: makeColor(spec.iconRainHex),
    };
}

function relativeLuminance(hex) {
    const norm = normalizeHexColor(hex);
    if (!norm) return 0;
    const { r, g, b } = hexToRgb(norm);
    const toLinear = (c) => {
        const s = c / 255;
        return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(hexA, hexB) {
    const ya = relativeLuminance(hexA);
    const yb = relativeLuminance(hexB);
    const lighter = Math.max(ya, yb);
    const darker = Math.min(ya, yb);
    return (lighter + 0.05) / (darker + 0.05);
}

function rgbDistance(hexA, hexB) {
    const normA = normalizeHexColor(hexA);
    const normB = normalizeHexColor(hexB);
    if (!normA || !normB) return 0;
    const a = hexToRgb(normA);
    const b = hexToRgb(normB);
    const dr = a.r - b.r;
    const dg = a.g - b.g;
    const db = a.b - b.b;
    return Math.sqrt(dr * dr + dg * dg + db * db);
}

function ensureHexMinContrast(hex, bgHex, targetHex, minCR = 1.45) {
    const candidate = normalizeHexColor(hex) || hex;
    const normBg = normalizeHexColor(bgHex) || bgHex;
    const normTarget = normalizeHexColor(targetHex) || targetHex;
    if (contrastRatio(candidate, normBg) >= minCR) return candidate;
    for (let step = 1; step <= 24; step++) {
        const mixed = blendHex(candidate, normTarget, step / 24);
        if (contrastRatio(mixed, normBg) >= minCR) return mixed;
    }
    return normTarget;
}

function resolveCustomRainColor(bgHex, isBgDark) {
    const defaultRain = "#39AEE8";
    if (contrastRatio(defaultRain, bgHex) >= 1.50 && rgbDistance(defaultRain, bgHex) >= 75) {
        return defaultRain;
    }
    if (isBgDark) {
        const iceBlue = "#7ED4FF";
        if (contrastRatio(iceBlue, bgHex) >= 1.55 && rgbDistance(iceBlue, bgHex) >= 75) {
            return iceBlue;
        }
        return ensureHexMinContrast("#145A8A", bgHex, "#FFFFFF", 1.55);
    }
    return ensureHexMinContrast("#145A8A", bgHex, "#0B2E4A", 1.55);
}

function buildCustomTheme(hex, fallbackIsDark = false) {
    const norm = normalizeHexColor(hex);
    if (!norm) return buildTheme(Boolean(fallbackIsDark));

    const { r, g, b } = hexToRgb(norm);
    const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    const relY = relativeLuminance(norm);
    const isBgDark = luminance < 0.52;
    const timelineRain = resolveCustomRainColor(norm, isBgDark);

    if (isBgDark) {
        const timelineDayDark = ensureHexMinContrast(blendHex(norm, "#FFFFFF", 0.24), norm, "#FFFFFF", 1.50);
        const timelineDayLight = ensureHexMinContrast(blendHex(norm, "#FFFFFF", 0.48), norm, "#FFFFFF", 2.40);
        let timelineNightDark;
        let timelineNightLight;
        if (relY >= 0.08) {
            timelineNightLight = ensureHexMinContrast(blendHex(norm, "#000000", 0.36), norm, "#000000", 1.50);
            timelineNightDark = ensureHexMinContrast(blendHex(norm, "#000000", 0.62), norm, "#000000", 2.10);
        } else {
            timelineNightDark = ensureHexMinContrast(blendHex(norm, "#8C9CB2", 0.42), norm, "#A8B8CE", 1.50);
            timelineNightLight = ensureHexMinContrast(blendHex(norm, "#C4D2E4", 0.58), norm, "#DCE6F2", 2.60);
        }

        return materializeTheme({
            id: "custom",
            cacheKey: `custom-${norm.slice(1).toLowerCase()}`,
            isDark: true,
            isLightThemeOption: true,
            label: "自定义颜色",
            bgHex: norm,
            tempAccent: "#F8E060",
            textPrimary: "#FFFFFF",
            textSecondary: blendHex(norm, "#FFFFFF", 0.55),
            timelineBase: timelineDayDark,
            timelineRain,
            timelineNight: timelineNightDark,
            timelineNightText: "#FFFFFF",
            timelineNightDark,
            timelineNightLight,
            timelineDayDark,
            timelineDayLight,
            iconCloudHex: "#FFFFFF",
            iconCloudSecondaryHex: blendHex(norm, "#FFFFFF", 0.64),
            iconSunHex: "#F8E060",
            iconRainHex: timelineRain,
        });
    }

    const timelineDayLight = ensureHexMinContrast(blendHex(norm, "#1C130C", 0.26), norm, "#1C130C", 1.48);
    const timelineDayDark = ensureHexMinContrast(blendHex(norm, "#1C130C", 0.52), norm, "#1C130C", 2.20);
    const timelineNightLight = ensureHexMinContrast(blendHex(norm, "#1C130C", 0.58), norm, "#1C130C", 2.60);
    const timelineNightDark = ensureHexMinContrast(blendHex(norm, "#1C130C", 0.85), norm, "#1C130C", 4.00);

    return materializeTheme({
        id: "custom",
        cacheKey: `custom-${norm.slice(1).toLowerCase()}`,
        isDark: false,
        isLightThemeOption: true,
        label: "自定义颜色",
        bgHex: norm,
        tempAccent: "#1C130C",
        textPrimary: "#1C130C",
        textSecondary: blendHex(norm, "#1C130C", 0.48),
        timelineBase: blendHex(norm, "#1C130C", 0.22),
        timelineRain,
        timelineNight: blendHex(norm, "#1C130C", 0.72),
        timelineNightText: "#FEFFF8",
        timelineNightDark,
        timelineNightLight,
        timelineDayDark,
        timelineDayLight,
        iconCloudHex: "#1C130C",
        iconCloudSecondaryHex: blendHex(norm, "#1C130C", 0.64),
        iconSunHex: luminance > 0.82 ? "#9E9E9E" : "#FEFFF8",
        iconRainHex: timelineRain,
    });
}

function buildTheme(isDark, options) {
    if (options && options.themeId) {
        const themeId = String(options.themeId).trim().toLowerCase();
        if (themeId === "custom") {
            return buildCustomTheme(options.customBgHex, Boolean(isDark));
        }
        if (Object.prototype.hasOwnProperty.call(THEME_PRESETS, themeId)) {
            return materializeTheme(THEME_PRESETS[themeId]);
        }
    }
    return materializeTheme(isDark ? THEME_PRESETS.dark : THEME_PRESETS.amber);
}

function resolveActiveTheme(settings, systemIsDark = false) {
    const clean = sanitizeUserSettings(settings);
    const useDarkSlot = clean.appearanceMode === "dark" || (clean.appearanceMode === "system" && Boolean(systemIsDark));
    if (useDarkSlot) {
        return buildTheme(true, {
            themeId: clean.darkThemeId,
            customBgHex: clean.customDarkBgHex,
        });
    }
    return buildTheme(false, {
        themeId: clean.lightThemeId,
        customBgHex: clean.customBgHex,
    });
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
        iconTopSpacer: 0,
        iconWLarge: 118,
        iconWMedium: 92,
        iconHLarge: 72,
        iconHMedium: 56,
        iconSideLarge: 104,
        iconSideMedium: 84,
        iconZoom: 1.12,
    },
    timeline: {
        baseHeightLarge: 32,
        baseHeightMedium: 30,
        labelsTopSpacer: 4,
        labelsImageHeight: 20,
        labelsFontLarge: 9.5,
        labelsFontMedium: 8.5,
        labelsAlpha: 0.8,
        labelsRectWidth: 52,
        labelsMarks: [3, 6, 9, 12, 15, 18, 21],
        numberFont: 24,
        numberYFactor: 0.8,
        numberYOffset: 0.75,
    },
    daily: {
        dayFontBase: 13,
        hiFontBase: 36,
        lowFontBase: 30,
        iconWBase: 36,
        iconHBase: 30,
        iconPadTop: 0,
        iconPadBottom: 2,
        iconZoom: 1.12,
    },
};

const VALID_CONDITIONS = [
    "clear",
    "partly_cloudy",
    "cloudy",
    "overcast",
    "light_rain",
    "rain",
    "heavy_rain",
    "thunder",
    "thunder_hail",
    "sleet",
    "light_snow",
    "snow",
    "heavy_snow",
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
    credentialSource: "none",
    overriddenByWidgetParam: false,
    useCurrentLocation: true,
    location: {
        name: "SEATTLE",
        latitude: 47.6062,
        longitude: -122.3321,
    },
};

let RUNTIME_KV_PARAMS = {};

function getRuntimeBranchName() {
    return String(globalThis.__WEATHER_LAUNCH_BRANCH__ || "").trim();
}

function isDevBranch() {
    return getRuntimeBranchName().toLowerCase() === "dev";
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

// 分支级调试开关：仅当启动器分支为 dev 时生效。
const IS_DEV_BRANCH = isDevBranch();
const DEV_VERSION_TAG = "v1-261231.3";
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
    const sepIdx = cleaned.search(/[/?#]/);
    if (sepIdx >= 0) {
        cleaned = cleaned.slice(0, sepIdx);
    }
    return cleaned.trim().replace(/\/+$/, "").toLowerCase();
}

function looksLikeJwtToken(value) {
    const s = String(value || "").trim();
    if (!s) return false;
    return /^eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(s) || (s.startsWith("eyJ") && s.split(".").length === 3);
}

function looksLikeApiHost(value) {
    const s = String(value || "").trim();
    if (!s || looksLikeJwtToken(s)) return false;
    if (/^https?:\/\//i.test(s)) return true;
    const normalized = normalizeApiHost(s);
    return /^[a-z0-9.-]+\.[a-z]{2,}$/i.test(normalized);
}

// ===== Keychain 凭据持久化、脱敏与连通性探测 =====
function getDefaultKeychainStore(store) {
    if (store && typeof store === "object") return store;
    if (typeof Keychain !== "undefined" && Keychain) return Keychain;
    return null;
}

function isPlaceholderSecret(value) {
    const s = String(value || "").trim();
    return (
        !s ||
        s === "YOUR_QWEATHER_KEY" ||
        s === "YOUR_QWEATHER_TOKEN" ||
        s === "YOUR_QWEATHER_API_HOST"
    );
}

function readStoredCredentials(store) {
    const ks = getDefaultKeychainStore(store);
    if (!ks || typeof ks.contains !== "function" || typeof ks.get !== "function") {
        return null;
    }
    try {
        if (!ks.contains(CREDENTIALS_KEYCHAIN_KEY)) return null;
        const raw = ks.get(CREDENTIALS_KEYCHAIN_KEY);
        if (!raw || typeof raw !== "string") return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return null;
        const apiHost = normalizeApiHost(String(parsed.apiHost || parsed.host || ""));
        let apiKey = String(parsed.apiKey || parsed.key || "").trim();
        let jwtToken = String(parsed.jwtToken || parsed.token || "").trim();
        if (apiKey && looksLikeJwtToken(apiKey) && !jwtToken) {
            jwtToken = apiKey;
            apiKey = "";
        }
        if (!apiHost || (!apiKey && !jwtToken)) return null;
        const authType = parsed.authType === "token" || (!apiKey && Boolean(jwtToken)) ? "token" : "key";
        return {
            version: 1,
            apiHost,
            apiKey,
            jwtToken,
            authType,
            updatedAt: typeof parsed.updatedAt === "string" ? parsed.updatedAt : "",
        };
    } catch (_) {
        return null;
    }
}

function writeStoredCredentials(creds, store) {
    const ks = getDefaultKeychainStore(store);
    if (!ks || typeof ks.set !== "function") {
        return null;
    }
    const src = creds && typeof creds === "object" ? creds : {};
    const apiHost = normalizeApiHost(String(src.apiHost || src.host || ""));
    let apiKey = String(src.apiKey || src.key || "").trim();
    let jwtToken = String(src.jwtToken || src.token || "").trim();
    let authType = src.authType === "token" ? "token" : "key";
    if (apiKey && looksLikeJwtToken(apiKey) && !jwtToken) {
        jwtToken = apiKey;
        apiKey = "";
        authType = "token";
    } else if (authType === "token" && !jwtToken && apiKey) {
        jwtToken = apiKey;
        apiKey = "";
    } else if (!apiKey && jwtToken) {
        authType = "token";
    }
    if (!apiHost || (!apiKey && !jwtToken)) {
        return null;
    }
    const payload = {
        version: 1,
        apiHost,
        apiKey: authType === "token" ? "" : apiKey,
        jwtToken: authType === "token" ? jwtToken : "",
        authType,
        updatedAt: new Date().toISOString(),
    };
    try {
        ks.set(CREDENTIALS_KEYCHAIN_KEY, JSON.stringify(payload));
        return payload;
    } catch (_) {
        return null;
    }
}

function clearStoredCredentials(store) {
    const ks = getDefaultKeychainStore(store);
    if (!ks || typeof ks.remove !== "function") {
        return false;
    }
    try {
        if (typeof ks.contains === "function" && !ks.contains(CREDENTIALS_KEYCHAIN_KEY)) {
            return false;
        }
        ks.remove(CREDENTIALS_KEYCHAIN_KEY);
        return true;
    } catch (_) {
        return false;
    }
}

const CREDENTIAL_FULL_MASK = "****************";

function maskCredentialValue(value) {
    return String(value || "").trim() ? CREDENTIAL_FULL_MASK : "";
}

function maskHostForDisplay(host) {
    return maskCredentialValue(normalizeApiHost(String(host || "")));
}

function maskSecretForDisplay(secret) {
    return maskCredentialValue(secret);
}

function buildCredentialState({ configObj = CONFIG, authStatus, authErrorMessage = "", rawParam, store } = {}) {
    const cfg = configObj && typeof configObj === "object" ? configObj : CONFIG;
    const stored = readStoredCredentials(store);
    const host = normalizeApiHost(String(cfg.qweatherApiHost || ""));
    const key = isPlaceholderSecret(cfg.qweatherKey) ? "" : String(cfg.qweatherKey || "").trim();
    const token = isPlaceholderSecret(cfg.qweatherToken) ? "" : String(cfg.qweatherToken || "").trim();
    const configured = Boolean(host && (key || token));
    const resolvedAuthStatus = authStatus === "invalid"
        ? "invalid"
        : (authStatus === "missing" || !configured ? "missing" : "valid");
    const authType = (!key && Boolean(token)) || (Boolean(token) && looksLikeJwtToken(token)) ? "token" : "key";
    const activeSecret = authType === "token" ? (token || key) : (key || token);
    const hasParamOverride = typeof rawParam === "string"
        ? extractParamCredentials(rawParam).hasAnyParamCredential
        : Boolean(cfg.overriddenByWidgetParam);
    const source = configured
        ? (cfg.credentialSource && cfg.credentialSource !== "none"
            ? cfg.credentialSource
            : (stored ? "keychain" : "source"))
        : "none";
    return {
        configured,
        authStatus: resolvedAuthStatus,
        authErrorMessage: resolvedAuthStatus === "invalid" ? String(authErrorMessage || "") : "",
        source,
        overriddenByWidgetParam: hasParamOverride,
        hasSavedInKeychain: Boolean(stored),
        authType,
        hostMasked: maskHostForDisplay(host),
        credentialMasked: maskSecretForDisplay(activeSecret),
        isLegacyHost: isLegacyPublicHost(host),
        updatedAt: stored && stored.updatedAt ? stored.updatedAt : "",
    };
}

function resolveEffectiveCredentials(configObj = CONFIG, store) {
    const cfg = configObj && typeof configObj === "object" ? configObj : CONFIG;
    const stored = readStoredCredentials(store);
    const runtimeHost = normalizeApiHost(String(cfg.qweatherApiHost || ""));
    const runtimeKey = isPlaceholderSecret(cfg.qweatherKey) ? "" : String(cfg.qweatherKey || "").trim();
    const runtimeToken = isPlaceholderSecret(cfg.qweatherToken) ? "" : String(cfg.qweatherToken || "").trim();
    const storedHost = stored ? normalizeApiHost(String(stored.apiHost || "")) : "";
    const storedKey = stored && !isPlaceholderSecret(stored.apiKey) ? String(stored.apiKey || "").trim() : "";
    const storedToken = stored && !isPlaceholderSecret(stored.jwtToken) ? String(stored.jwtToken || "").trim() : "";
    const apiHost = runtimeHost || storedHost;
    const hasRuntimeSecret = Boolean(runtimeKey || runtimeToken);
    const apiKey = hasRuntimeSecret ? runtimeKey : storedKey;
    const jwtToken = hasRuntimeSecret ? runtimeToken : storedToken;
    const authType = (!apiKey && Boolean(jwtToken)) || (Boolean(jwtToken) && looksLikeJwtToken(jwtToken)) ? "token" : "key";
    const activeSecret = authType === "token" ? (jwtToken || apiKey) : (apiKey || jwtToken);
    return { apiHost, apiKey, jwtToken, authType, activeSecret };
}

function copyTextToPasteboard(text) {
    const val = String(text || "");
    if (typeof Pasteboard === "undefined") return false;
    if (typeof Pasteboard.copy === "function") {
        Pasteboard.copy(val);
        return true;
    }
    if (typeof Pasteboard.copyString === "function") {
        Pasteboard.copyString(val);
        return true;
    }
    return false;
}

function extractParamCredentials(rawParam) {
    const text = String(rawParam || "").trim();
    let host = "";
    let key = "";
    let token = "";
    let kvParams = {};

    if (!text) {
        return { host, key, token, hasAnyParamCredential: false, kvParams };
    }

    if (text.startsWith("{")) {
        let parsed = null;
        try {
            parsed = JSON.parse(text);
        } catch (_) {
            parsed = null;
        }
        if (parsed && typeof parsed === "object") {
            host = normalizeApiHost(String(parsed.host || parsed.apiHost || ""));
            key = String(parsed.key || parsed.apiKey || "").trim();
            token = String(parsed.token || parsed.jwtToken || parsed.apiToken || "").trim();
        }
    } else if (text.includes("|") && !looksLikeRuntimeKv(text)) {
        const parts = text.split("|").map(s => s.trim()).filter(s => s && !isBooleanString(s) && !isMediumModeToken(s));
        if (parts.length === 1) {
            if (looksLikeApiHost(parts[0])) {
                host = normalizeApiHost(parts[0]);
            } else if (looksLikeJwtToken(parts[0])) {
                token = parts[0];
            } else {
                key = parts[0];
            }
        } else if (parts.length >= 2) {
            const hostIdx = parts.findIndex(p => looksLikeApiHost(p));
            let creds = [];
            if (hostIdx >= 0) {
                host = normalizeApiHost(parts[hostIdx]);
                creds = parts.filter((_, idx) => idx !== hostIdx);
            } else {
                host = normalizeApiHost(parts.slice(1).join("|"));
                creds = [parts[0]];
            }
            if (creds.length === 1) {
                if (looksLikeJwtToken(creds[0])) {
                    token = creds[0];
                } else {
                    key = creds[0];
                }
            } else if (creds.length >= 2) {
                if (looksLikeJwtToken(creds[0]) && !looksLikeJwtToken(creds[1])) {
                    token = creds[0];
                    key = creds[1];
                } else {
                    key = creds[0];
                    token = creds[1];
                }
            }
        }
    } else {
        const kv = parseRuntimeKv(text);
        kvParams = kv;
        if (Object.keys(kv).length > 0) {
            host = normalizeApiHost(String(kv.host || kv.apihost || ""));
            key = String(kv.key || kv.apikey || "").trim();
            token = String(kv.token || kv.apitoken || kv.jwttoken || "").trim();
        } else {
            const rawParts = splitRuntimeParams(text);
            const parts = rawParts.filter(p => !isBooleanString(p) && !isMediumModeToken(p));
            if (parts.length === 1) {
                if (looksLikeApiHost(parts[0])) {
                    host = normalizeApiHost(parts[0]);
                } else if (looksLikeJwtToken(parts[0])) {
                    token = parts[0];
                } else {
                    key = parts[0];
                }
            } else if (parts.length >= 2) {
                const hostIdx = parts.findIndex(p => looksLikeApiHost(p));
                let creds = [];
                if (hostIdx >= 0) {
                    host = normalizeApiHost(parts[hostIdx]);
                    creds = parts.filter((_, idx) => idx !== hostIdx);
                } else {
                    host = normalizeApiHost(parts[0]);
                    creds = parts.slice(1);
                }
                if (creds.length === 1) {
                    if (looksLikeJwtToken(creds[0])) {
                        token = creds[0];
                    } else {
                        key = creds[0];
                    }
                } else if (creds.length >= 2) {
                    if (looksLikeJwtToken(creds[0]) && !looksLikeJwtToken(creds[1])) {
                        token = creds[0];
                        key = creds[1];
                    } else {
                        key = creds[0];
                        token = creds[1];
                    }
                }
            }
        }
    }

    if (key && looksLikeJwtToken(key) && !token) {
        token = key;
        key = "";
    }

    return {
        host,
        key,
        token,
        hasAnyParamCredential: Boolean(host || key || token),
        kvParams,
    };
}

function extractQWeatherErrorInfo(raw, req) {
    const httpStatus = req && req.response && typeof req.response.statusCode === "number"
        ? String(req.response.statusCode)
        : "";
    const errObj = raw && raw.error && typeof raw.error === "object" ? raw.error : null;
    const errStatus = errObj && errObj.status != null ? String(errObj.status).trim() : "";
    const apiCode = raw && raw.code != null ? String(raw.code).trim() : "";
    const nonOkApiCode = apiCode && apiCode !== "200" ? apiCode : "";
    const status = errStatus || nonOkApiCode || (httpStatus && httpStatus !== "200" ? httpStatus : "");
    return {
        status,
        httpStatus,
        type: errObj && errObj.type ? String(errObj.type).trim() : "",
        title: errObj && errObj.title ? String(errObj.title).trim() : "",
        detail: errObj && errObj.detail ? String(errObj.detail).trim() : "",
    };
}

function translateQWeatherCredentialError({
    statusCode,
    apiCode,
    host,
    error,
    errorType = "",
    errorTitle = "",
    errorDetail = "",
} = {}) {
    const qwErr = error && error.qweatherError && typeof error.qweatherError === "object"
        ? error.qweatherError
        : {};
    const codeStr = String(apiCode || qwErr.status || statusCode || "").trim();
    const errMsg = String((error && error.message) || error || "");
    const normHost = normalizeApiHost(String(host || ""));
    const legacy = isLegacyPublicHost(normHost);
    const typeHint = `${String(errorType || qwErr.type || "")} ${String(errorTitle || qwErr.title || "")}`.toLowerCase();
    const detailHint = String(errorDetail || qwErr.detail || "").trim();

    if (legacy && (codeStr === "401" || codeStr === "403" || codeStr === "404" || /timeout|timed out|network|connect|cannot find host/i.test(errMsg))) {
        return "检测到旧公共域名（devapi.qweather.com / api.qweather.com）不可用，和风已停用旧公共域名，请改用控制台专属 *.qweatherapi.com 域名。";
    }
    if (codeStr === "401") {
        return "认证失败（401）：API Key 或 JWT Token 无效，或认证模式不匹配（请检查是否误将 JWT 填到 API Key）。";
    }
    if (codeStr === "403") {
        if (/invalid[-_\s]?host/.test(typeHint)) {
            return "API Host 不匹配（403）：请前往和风控制台「设置 → 开发者信息」核对专属 *.qweatherapi.com 域名。";
        }
        if (/security[-_\s]?restriction/.test(typeHint)) {
            return "请求被安全限制拦截（403）：请检查控制台凭据的「API 限制」是否勾选「天气预报」，且「应用限制」保持「不限制」。";
        }
        if (/no[-_\s]?credit/.test(typeHint)) {
            return "账户无可用额度（403）：请前往和风控制台检查按量计费状态与可用额度。";
        }
        if (/overdue/.test(typeHint)) {
            return "账户存在逾期账单（403）：请前往和风控制台结清账单后再试。";
        }
        if (/account[-_\s]?suspension/.test(typeHint)) {
            return "和风账号已被冻结（403）：请登录和风控制台查看账号状态。";
        }
        if (/deprecated/.test(typeHint)) {
            return "接口版本已停用（403）：当前请求的旧版 API 已下线，请更新小组件脚本至最新版本。";
        }
        return "无权限访问（403）：请检查控制台凭据的「API 限制」是否勾选「天气预报」，以及 API Host 与 Key 是否属于同一账号。";
    }
    if (codeStr === "402") {
        return "额度已耗尽或账户欠费（402）：免费调用额度已用完或账户欠费，请前往和风控制台查看。";
    }
    if (codeStr === "429") {
        return "请求过于频繁（429）：触发限流保护，请稍后再试。";
    }
    if (codeStr === "404") {
        return "接口地址不存在（404）：通常是 API Host 填写有误或残留多余路径，请核对控制台专属域名。";
    }
    if (codeStr === "400") {
        return detailHint
            ? `请求参数异常（400）：${detailHint}`
            : "请求参数异常（400）：请检查定位坐标或 API Host 后重试。";
    }
    if (legacy) {
        return "当前使用的是旧公共域名，和风已逐步停用旧域名，建议更换为控制台专属 *.qweatherapi.com 域名。";
    }
    if (/timeout|timed out|network|offline|cannot find host|could not connect|internet|dns|socket|econn|enotfound/i.test(errMsg)) {
        return "网络连接失败或超时，请检查当前网络状态或核对 API Host 拼写是否正确。";
    }
    if (codeStr) {
        return `和风接口返回异常（code=${codeStr}），请核对 API Host 与凭据后重试。`;
    }
    return errMsg || "连接探测失败，请检查 API Host、凭据与网络状态后重试。";
}

async function probeQWeatherCredentials({ apiHost, apiKey = "", jwtToken = "", authType } = {}) {
    const host = normalizeApiHost(String(apiHost || ""));
    let key = String(apiKey || "").trim();
    let token = String(jwtToken || "").trim();
    let mode = authType === "token" ? "token" : "key";

    if (key && looksLikeJwtToken(key) && !token) {
        token = key;
        key = "";
        mode = "token";
    } else if (mode === "token" && !token && key) {
        token = key;
        key = "";
    } else if (!key && token) {
        mode = "token";
    }

    if (!host) {
        return {
            ok: false,
            errorCode: "MISSING_HOST",
            message: "请先填写和风专属 API Host 域名（如 *.qweatherapi.com）。",
        };
    }
    if (!key && !token) {
        return {
            ok: false,
            errorCode: "MISSING_CREDENTIAL",
            message: "请先填写和风 API Key 或 JWT Token。",
        };
    }

    // 使用天气预报 API v1（北京坐标 39.90/116.41）探测凭据连通性，统一仅通过 Header 鉴权。
    const probeUrl = "https:" + "//" + host + "/weather/v1/current/39.90/116.41?lang=zh-hans";
    const req = createQWeatherRequest(probeUrl, mode === "token" ? token : "", mode === "token" ? "" : key);
    req.timeoutInterval = 10;

    try {
        const raw = await req.loadJSON();
        const statusCode = req.response && typeof req.response.statusCode === "number"
            ? req.response.statusCode
            : null;
        const errInfo = extractQWeatherErrorInfo(raw, req);
        const isHttpOk = statusCode === null || statusCode === 200;
        const hasValidCurrent = Boolean(
            raw &&
            !raw.error &&
            Number.isFinite(extractTempValue(raw.temperature))
        );
        if (isHttpOk && hasValidCurrent) {
            return {
                ok: true,
                apiHost: host,
                apiKey: mode === "token" ? "" : key,
                jwtToken: mode === "token" ? token : "",
                authType: mode,
                isLegacyHost: isLegacyPublicHost(host),
            };
        }
        const errorCode = errInfo.status || (statusCode ? String(statusCode) : "INVALID_RESPONSE");
        return {
            ok: false,
            errorCode,
            message: translateQWeatherCredentialError({
                statusCode,
                apiCode: errInfo.status,
                host,
                errorType: errInfo.type,
                errorTitle: errInfo.title,
                errorDetail: errInfo.detail,
            }),
            detail: errInfo.detail || errInfo.title || "",
        };
    } catch (error) {
        const statusCode = req.response && typeof req.response.statusCode === "number"
            ? req.response.statusCode
            : null;
        return {
            ok: false,
            errorCode: statusCode ? String(statusCode) : "NETWORK_ERROR",
            message: translateQWeatherCredentialError({ statusCode, host, error }),
            detail: String((error && error.message) || error || ""),
        };
    }
}

// 运行时注入密钥：四级优先级（widgetParameter > Keychain > 源码顶部常量 > 缺失抛错）。
// 静默忽略旧版 mac/padding 开关参数，确保老用户参数不报错。
function applyRuntimeSecrets(targetConfig, rawParam, options = {}) {
    const cfg = targetConfig && typeof targetConfig === "object" ? targetConfig : CONFIG;
    const extracted = extractParamCredentials(rawParam);
    RUNTIME_KV_PARAMS = extracted.kvParams;

    const stored = readStoredCredentials(options.store);
    const allowTargetFallback = cfg !== CONFIG;
    const sourceHost = normalizeApiHost(
        !isPlaceholderSecret(QWEATHER_API_HOST)
            ? QWEATHER_API_HOST
            : (allowTargetFallback && !isPlaceholderSecret(cfg.qweatherApiHost) ? String(cfg.qweatherApiHost) : "")
    );
    const sourceKey = !isPlaceholderSecret(QWEATHER_KEY)
        ? String(QWEATHER_KEY).trim()
        : (allowTargetFallback && !isPlaceholderSecret(cfg.qweatherKey) ? String(cfg.qweatherKey).trim() : "");
    const sourceToken = !isPlaceholderSecret(QWEATHER_TOKEN)
        ? String(QWEATHER_TOKEN).trim()
        : (allowTargetFallback && !isPlaceholderSecret(cfg.qweatherToken) ? String(cfg.qweatherToken).trim() : "");

    const hasL1Cred = Boolean(extracted.key || extracted.token);
    const hasL2Cred = Boolean(stored && (stored.apiKey || stored.jwtToken));

    let host = "";
    let key = "";
    let token = "";
    let credentialSource = "none";
    const overriddenByWidgetParam = extracted.hasAnyParamCredential;

    if (extracted.host) {
        host = extracted.host;
        credentialSource = "widgetParameter";
    } else if (stored && stored.apiHost) {
        host = stored.apiHost;
        credentialSource = "keychain";
    } else if (sourceHost) {
        host = sourceHost;
        credentialSource = "source";
    }

    if (hasL1Cred) {
        key = extracted.key;
        token = extracted.token;
        credentialSource = "widgetParameter";
    } else if (hasL2Cred) {
        key = stored.apiKey;
        token = stored.jwtToken;
        if (!overriddenByWidgetParam) credentialSource = "keychain";
    } else if (sourceKey || sourceToken) {
        key = sourceKey;
        token = sourceToken;
        if (credentialSource === "none") credentialSource = "source";
    }

    if (!host || (!key && !token)) {
        cfg.qweatherApiHost = host;
        cfg.qweatherKey = key;
        cfg.qweatherToken = token;
        cfg.credentialSource = "none";
        cfg.overriddenByWidgetParam = false;
        if (!host && !key && !token) {
            throw fatalConfigError(
                "缺少和风凭据。请打开 Scriptable 运行本脚本配置和风 API Host 与 API Key/Token。"
            );
        }
        if (!host) {
            throw fatalConfigError(
                "缺少和风凭据（缺少和风 API Host）。请打开 Scriptable 运行本脚本配置。"
            );
        }
        throw fatalConfigError(
            "缺少和风凭据。请打开 Scriptable 运行本脚本配置和风 API Key 或 JWT Token。"
        );
    }

    cfg.qweatherApiHost = host;
    cfg.qweatherKey = key;
    cfg.qweatherToken = token;
    cfg.credentialSource = overriddenByWidgetParam ? "widgetParameter" : credentialSource;
    cfg.overriddenByWidgetParam = overriddenByWidgetParam;
}

// 统一执行“写 Keychain → 更新运行时 CONFIG（保留真实 overriddenByWidgetParam）→ 清天气缓存 → 拉取真实天气”。
async function persistAndApplyCredentials({
    apiHost,
    apiKey = "",
    jwtToken = "",
    authType = "key",
    rawParam,
    configObj = CONFIG,
    store,
    loadData,
    loadDataOptions,
} = {}) {
    const cfg = configObj && typeof configObj === "object" ? configObj : CONFIG;
    const savedPayload = writeStoredCredentials(
        { apiHost, apiKey, jwtToken, authType },
        store
    );
    if (!savedPayload) {
        return {
            ok: false,
            saved: false,
            errorCode: "KEYCHAIN_WRITE_FAILED",
            message: "连接成功，但写入本机 Keychain 失败，请重试",
            overriddenByWidgetParam: false,
            credentialState: null,
            data: null,
        };
    }

    const effectiveRawParam = typeof rawParam === "string"
        ? rawParam
        : (typeof args !== "undefined" && args && typeof args.widgetParameter === "string"
            ? args.widgetParameter
            : "");
    const hasParamOverride = extractParamCredentials(effectiveRawParam).hasAnyParamCredential;

    cfg.qweatherApiHost = savedPayload.apiHost;
    cfg.qweatherKey = savedPayload.apiKey;
    cfg.qweatherToken = savedPayload.jwtToken;
    cfg.credentialSource = hasParamOverride ? "widgetParameter" : "keychain";
    cfg.overriddenByWidgetParam = hasParamOverride;

    clearWeatherCache();

    let refreshedData = null;
    if (typeof loadData === "function") {
        try {
            const opts = loadDataOptions && typeof loadDataOptions === "object"
                ? { forceRefresh: true, ...loadDataOptions }
                : { forceRefresh: true };
            refreshedData = await loadData(opts);
        } catch (_) {}
    }

    const credentialState = buildCredentialState({
        configObj: cfg,
        authStatus: "valid",
        authErrorMessage: "",
        rawParam: effectiveRawParam,
        store,
    });
    const message = credentialState.overriddenByWidgetParam
        ? "连接成功已存入本机 Keychain，但检测到小组件 Parameter 中仍填有旧凭据，请清空 Parameter 以使新凭据生效"
        : "连接成功，已保存并刷新真实天气";

    return {
        ok: true,
        saved: true,
        savedPayload,
        overriddenByWidgetParam: credentialState.overriddenByWidgetParam,
        credentialState,
        data: refreshedData,
        message,
    };
}

const KNOWN_RUNTIME_KV_RE = /(?:^|[;&,，])\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken|jwttoken|padding|pad|mode|medium|mediummode)\s*=/i;
const RUNTIME_KV_COMMA_SPLIT_RE = /[,，](?=\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken|jwttoken|padding|pad|mode|medium|mediummode)\s*=)/i;

function looksLikeRuntimeKv(rawParam) {
    return KNOWN_RUNTIME_KV_RE.test(String(rawParam || ""));
}

function isBooleanString(value) {
    const v = String(value || "").trim().toLowerCase();
    return (
        v === "true" || v === "false" ||
        v === "1" || v === "0" ||
        v === "yes" || v === "no" ||
        v === "on" || v === "off"
    );
}

function parseMediumModeToken(value) {
    const v = String(value || "").trim().toLowerCase();
    if (v === "daily" || v === "overview") return v;
    return "";
}

function isMediumModeToken(value) {
    return Boolean(parseMediumModeToken(value));
}

function resolveEffectiveMediumMode(userSettings, rawParam, options = {}) {
    const opts = options && typeof options === "object" ? options : {};
    const explicitOpt = parseMediumModeToken(opts.mediumMode);
    if (explicitOpt) return explicitOpt;

    const text = String(rawParam || "").trim();
    if (text) {
        if (text.startsWith("{")) {
            try {
                const parsed = JSON.parse(text);
                if (parsed && typeof parsed === "object") {
                    const jsonMode = parseMediumModeToken(parsed.mode ?? parsed.mediumMode ?? parsed.medium);
                    if (jsonMode) return jsonMode;
                }
            } catch (_) {}
        } else if (looksLikeRuntimeKv(text)) {
            const kv = parseRuntimeKv(text);
            const kvMode = parseMediumModeToken(kv.mode || kv.medium || kv.mediummode);
            if (kvMode) return kvMode;
        } else if (text.includes("|")) {
            for (const seg of text.split("|")) {
                const pipeMode = parseMediumModeToken(seg);
                if (pipeMode) return pipeMode;
            }
        } else {
            for (const seg of splitRuntimeParams(text)) {
                const tokenMode = parseMediumModeToken(seg);
                if (tokenMode) return tokenMode;
            }
        }
    }

    return normalizeMediumMode(
        userSettings && userSettings.mediumMode,
        DEFAULT_USER_SETTINGS.mediumMode
    );
}

function splitRuntimeParams(rawParam) {
    return String(rawParam || "")
        .split(/[，,]/)
        .map(s => s.trim())
        .filter(Boolean);
}

function parseRuntimeKv(rawParam) {
    const text = String(rawParam || "").trim();
    if (!looksLikeRuntimeKv(text)) return {};
    const out = {};
    const items = text
        .split(/[;&]/)
        .flatMap(seg => seg.split(RUNTIME_KV_COMMA_SPLIT_RE))
        .map(s => s.trim())
        .filter(Boolean);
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

// 判断是否为“缺少凭据/鉴权失败”的配置类错误。
function isCredentialConfigError(error) {
    if (isFatalConfigError(error)) return true;
    const message = String((error && error.message) || error || "");
    return (
        message.includes("缺少和风") ||
        message.includes("请先在小组件参数中填写") ||
        message.includes("鉴权失败") ||
        /code=(401|403)\b/.test(message)
    );
}

function buildScriptableRunUrl() {
    const scriptName =
        (typeof Script !== "undefined" && typeof Script.name === "function" && Script.name()) ||
        "WeatherWidgetQWeather";
    return "scriptable:" + "///run/" + encodeURIComponent(scriptName);
}

// Widget 态（或非交互态）渲染主题化引导卡片，点击直接拉起当前 Scriptable 脚本配置向导。
async function presentCredentialSetup(error, options = {}) {
    const opts = options && typeof options === "object" ? options : {};
    const activeTheme = opts.theme || THEME;
    const rawFamily = opts.family || (typeof config !== "undefined" && config.widgetFamily) || "medium";
    const fam = normalizeWidgetFamily(rawFamily);
    const isInvalid = opts.authStatus === "invalid" || /401|403|鉴权失败/.test(String((error && error.message) || error || ""));

    const hintWidget = new ListWidget();
    hintWidget.backgroundColor = activeTheme.bg;
    if (fam === "small") {
        hintWidget.setPadding(14, 14, 14, 14);
    } else if (fam === "large") {
        hintWidget.setPadding(24, 22, 22, 22);
    } else {
        hintWidget.setPadding(18, 20, 16, 20);
    }
    hintWidget.url = buildScriptableRunUrl();

    const titleText = isInvalid ? "和风凭据已失效" : "配置和风天气";
    const title = hintWidget.addText(titleText);
    title.textColor = activeTheme.textPrimary;
    title.font = Font.boldSystemFont(fam === "small" ? 15 : fam === "large" ? 20 : 17);
    title.lineLimit = 1;
    title.minimumScaleFactor = 0.8;

    hintWidget.addSpacer(fam === "small" ? 6 : 8);

    if (fam === "small") {
        const shortDesc = hintWidget.addText(
            isInvalid ? "点击重新验证凭据" : "点击打开设置页配置"
        );
        shortDesc.textColor = activeTheme.textSecondary;
        shortDesc.font = Font.mediumSystemFont(12);
        shortDesc.lineLimit = 2;
        shortDesc.minimumScaleFactor = 0.85;
        hintWidget.addSpacer();
        const cta = hintWidget.addText("前往配置 →");
        cta.textColor = activeTheme.tempAccent || activeTheme.textPrimary;
        cta.font = Font.boldSystemFont(12);
    } else {
        const step1 = hintWidget.addText(
            isInvalid
                ? "1. 当前 API Host 或 API Key / Token 校验失败"
                : "1. 点击本卡片进入 Scriptable 设置页"
        );
        step1.textColor = activeTheme.textSecondary;
        step1.font = Font.mediumSystemFont(fam === "large" ? 14 : 12.5);
        step1.lineLimit = 2;

        hintWidget.addSpacer(4);

        const step2 = hintWidget.addText(
            isInvalid
                ? "2. 点击本卡片打开设置页，更新并测试新凭据即可恢复"
                : "2. 填入和风专属 API Host 与 API Key"
        );
        step2.textColor = activeTheme.textSecondary;
        step2.font = Font.mediumSystemFont(fam === "large" ? 14 : 12.5);
        step2.lineLimit = 2;

        if (fam === "large") {
            hintWidget.addSpacer(10);
            const note = hintWidget.addText("凭据仅保存在本机 Keychain，一次配置全部小组件共享。");
            note.textColor = activeTheme.textSecondary;
            note.font = Font.mediumSystemFont(12);
            note.lineLimit = 2;
        }

        hintWidget.addSpacer();
        const cta = hintWidget.addText("点击前往配置 →");
        cta.textColor = activeTheme.tempAccent || activeTheme.textPrimary;
        cta.font = Font.boldSystemFont(fam === "large" ? 14 : 13);
    }

    if (typeof Script !== "undefined" && typeof Script.setWidget === "function") {
        Script.setWidget(hintWidget);
    }
    return hintWidget;
}


// ===== v5 细腻哑光纸纹背景引擎（多主题自适应） =====
function getPaperGrainConfig(isDarkOrTheme) {
    if (typeof isDarkOrTheme === "boolean") {
        return isDarkOrTheme ? BG_PAPER_GRAIN_DARK : BG_PAPER_GRAIN_LIGHT;
    }
    if (typeof isDarkOrTheme === "string") {
        const key = isDarkOrTheme.trim().toLowerCase();
        if (key === "amber" || key === "light") return BG_PAPER_GRAIN_LIGHT;
        if (key === "dark") return BG_PAPER_GRAIN_DARK;
        const customMatch = key.match(/^custom-([0-9a-f]{6})$/i);
        if (customMatch) {
            return getPaperGrainConfig(buildCustomTheme(`#${customMatch[1]}`));
        }
        if (Object.prototype.hasOwnProperty.call(THEME_PRESETS, key)) {
            return getPaperGrainConfig(THEME_PRESETS[key]);
        }
        return BG_PAPER_GRAIN_LIGHT;
    }
    if (isDarkOrTheme && typeof isDarkOrTheme === "object") {
        const id = String(isDarkOrTheme.id || "").toLowerCase();
        const cacheKey = String(isDarkOrTheme.cacheKey || "").toLowerCase();
        if (id === "amber" || id === "light" || cacheKey === "light") return BG_PAPER_GRAIN_LIGHT;
        if (id === "dark" || cacheKey === "dark") return BG_PAPER_GRAIN_DARK;

        const bgHex = normalizeHexColor(
            isDarkOrTheme.bgHex || (isDarkOrTheme.bg && isDarkOrTheme.bg.hex) || ""
        );
        if (bgHex) {
            const { r, g, b } = hexToRgb(bgHex);
            let hi;
            let sh;
            if (r >= 250 && g >= 250 && b >= 250) {
                hi = [0, 0, 0];
                sh = [-2.6, -2.6, -2.6];
            } else if (r === g && g === b) {
                hi = [2.4, 2.4, 2.4];
                sh = [-2.6, -2.6, -2.6];
            } else {
                const isCool = b >= r;
                hi = isDarkOrTheme.isDark
                    ? (isCool ? [2.6, 2.9, 3.2] : [2.8, 2.9, 3.0])
                    : (isCool ? [2.4, 2.6, 2.8] : [2.5, 2.6, 2.4]);
                sh = isDarkOrTheme.isDark
                    ? (isCool ? [-2.6, -2.9, -3.2] : [-2.8, -2.9, -3.0])
                    : (isCool ? [-2.4, -2.6, -2.8] : [-2.5, -2.6, -2.4]);
            }
            return {
                ...BG_PAPER_GRAIN_BASE,
                baseRgb: [r, g, b],
                highlightDelta: hi,
                shadowDelta: sh,
            };
        }
        return isDarkOrTheme.isDark ? BG_PAPER_GRAIN_DARK : BG_PAPER_GRAIN_LIGHT;
    }
    return BG_PAPER_GRAIN_LIGHT;
}

function getSpeckleCacheFilename(width, height, isDarkOrTheme = IS_DARK_MODE) {
    let mode;
    if (typeof isDarkOrTheme === "boolean") {
        mode = isDarkOrTheme ? "dark" : "light";
    } else if (isDarkOrTheme && typeof isDarkOrTheme === "object") {
        mode = String(isDarkOrTheme.cacheKey || isDarkOrTheme.id || (isDarkOrTheme.isDark ? "dark" : "light"));
    } else if (typeof isDarkOrTheme === "string" && isDarkOrTheme.trim()) {
        const raw = isDarkOrTheme.trim().toLowerCase();
        mode = raw === "amber" ? "light" : raw;
    } else {
        mode = isDarkOrTheme ? "dark" : "light";
    }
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

function makeSpeckledBackgroundImage(width, height, isDarkOrTheme = IS_DARK_MODE) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const filename = getSpeckleCacheFilename(w, h, isDarkOrTheme);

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

    const grainCfg = getPaperGrainConfig(isDarkOrTheme);
    let theme;
    if (isDarkOrTheme && typeof isDarkOrTheme === "object") {
        theme = isDarkOrTheme;
    } else if (typeof isDarkOrTheme === "string") {
        const customMatch = isDarkOrTheme.trim().match(/^custom-([0-9a-f]{6})$/i);
        theme = customMatch
            ? buildCustomTheme(`#${customMatch[1]}`)
            : buildTheme(isDarkOrTheme === "dark", { themeId: isDarkOrTheme });
    } else {
        theme = buildTheme(Boolean(isDarkOrTheme));
    }
    const ctx = new DrawContext();
    ctx.size = new Size(w, h);
    ctx.opaque = true;
    ctx.respectScreenScale = true;

    ctx.setFillColor(theme.bg || makeColor(theme.bgHex));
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

function getWidgetBackgroundSize(family, layout, screenOrDevice, maybeDevice) {
    if (
        layout &&
        Number.isFinite(layout.widgetWidth) && layout.widgetWidth > 0 &&
        Number.isFinite(layout.widgetHeight) && layout.widgetHeight > 0
    ) {
        return { width: Math.round(layout.widgetWidth), height: Math.round(layout.widgetHeight) };
    }
    const size = getWidgetSize(family, screenOrDevice, maybeDevice);
    return { width: size.w, height: size.h };
}

function applyWidgetBackground(widget, family, layout, theme = THEME, enableTexture = CONFIG.enableSpeckleTexture) {
    const activeTheme = theme || THEME;
    widget.backgroundColor = activeTheme.bg;
    if (!enableTexture) return;
    try {
        const bgSize = getWidgetBackgroundSize(family, layout);
        const bgImg = makeSpeckledBackgroundImage(bgSize.width, bgSize.height, activeTheme);
        if (bgImg) {
            widget.backgroundImage = bgImg;
        }
    } catch (_) {}
}

// ===== 布局渲染 =====
// 渲染顶部信息区（温度、地点、天气名、主图标）。
function buildHeader(container, weather, largeMode, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    const rawWidgetWidth = layout && Number.isFinite(layout.widgetWidth)
        ? layout.widgetWidth
        : layout.renderedBarWidth + TARGET_OUTER_SIDE_MARGIN * 2;
    const effectiveWidgetWidth = layout && Number.isFinite(layout.effectiveWidgetWidth)
        ? layout.effectiveWidgetWidth
        : (layout && layout.macContinuityMode
            ? Math.min(rawWidgetWidth, 324)
            : rawWidgetWidth);
    const headerScale = effectiveWidgetWidth < 338 ? clamp(effectiveWidgetWidth / 338, 0.76, 1) : 1;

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

    const baseTempFont = largeMode ? TUNE.header.tempFontLarge : TUNE.header.tempFontMedium;
    const tempFontSize = headerScale < 1 ? Math.round(baseTempFont * headerScale) : baseTempFont;
    const tempImage = makeTempNumberImage(String(weather.currentTemp), tempFontSize, largeMode, activeTheme);
    const tempView = left.addImage(tempImage);
    tempView.imageSize = tempImage.size;

    const tempMetaSpacer = headerScale < 1 ? Math.max(4, Math.round(TUNE.header.tempMetaSpacer * headerScale)) : TUNE.header.tempMetaSpacer;
    left.addSpacer(tempMetaSpacer);

    const meta = left.addStack();
    meta.layoutVertically();
    meta.addSpacer(TUNE.header.metaTopSpacer);

    const baseCityFont = largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium;
    const cityFontSize = headerScale < 1 ? Math.max(9, Math.round(baseCityFont * headerScale)) : baseCityFont;
    const city = meta.addText(weather.location);
    city.font = Font.mediumSystemFont(cityFontSize);
    city.textColor = activeTheme.textSecondary;
    city.lineLimit = 1;

    const baseCondFont = largeMode ? TUNE.header.condFontLarge : TUNE.header.condFontMedium;
    const condFontSize = headerScale < 1 ? Math.max(16, Math.round(baseCondFont * headerScale)) : baseCondFont;
    const cond = meta.addText(weather.conditionText);
    cond.font = Font.mediumSystemFont(condFontSize);
    cond.textColor = activeTheme.textPrimary;
    cond.minimumScaleFactor = TUNE.header.condScale;
    cond.lineLimit = 1;

    if (isDevBranch()) {
        const platformTag = (layout && layout.platform) || detectDevicePlatform();
        const debugDevice = meta.addText(`${getRuntimeDeviceLine()} [${platformTag}]`);
        debugDevice.font = Font.mediumSystemFont(cityFontSize);
        debugDevice.textColor = activeTheme.textSecondary;
        debugDevice.minimumScaleFactor = 0.75;
        debugDevice.lineLimit = 1;

        const debugSize = meta.addText(`${getRuntimeSizeLine()} · ${DEV_VERSION_TAG}`);
        debugSize.font = Font.mediumSystemFont(cityFontSize);
        debugSize.textColor = activeTheme.textSecondary;
        debugSize.minimumScaleFactor = 0.75;
        debugSize.lineLimit = 1;
    }

    row.addSpacer();

    const iconWrap = row.addStack();
    iconWrap.layoutVertically();
    const topSpacer = headerScale < 1 ? Math.max(0, Math.round(TUNE.header.iconTopSpacer * headerScale)) : TUNE.header.iconTopSpacer;
    if (topSpacer > 0) iconWrap.addSpacer(topSpacer);
    const baseIconSide = getMainHeaderIconSize(largeMode);
    const iconSide = headerScale < 1 ? Math.round(baseIconSide * headerScale) : baseIconSide;
    const icon = iconWrap.addImage(makeMainConditionIcon(weather.currentCondition, largeMode, activeTheme));
    icon.imageSize = new Size(iconSide, iconSide);
    iconWrap.addSpacer();

    alignRow.addSpacer();
}

// 渲染 small 小尺寸小组件（紧凑布局，含纹理背景）。
function buildSmallWidget(widget, weather, theme = THEME, enableTexture = CONFIG.enableSpeckleTexture) {
    const activeTheme = theme || THEME;
    const bgSize = getWidgetBackgroundSize("small", null);
    const widthScale = clamp(bgSize.width / 158, 0.84, 1.12);
    const pad = Math.round(clamp(14 * widthScale, 10, 16));
    applyWidgetBackground(widget, "small", null, activeTheme, enableTexture);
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
    const iconImg = makeWeatherIcon(weather.currentCondition, iconSide, activeTheme);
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
    range.font = Font.mediumSystemFont(Math.round(clamp(12 * widthScale, 10, 13)));
    range.textColor = activeTheme.textSecondary;
    range.minimumScaleFactor = 0.75;
    range.lineLimit = 1;

    return widget;
}

// 以图片绘制温度数字，规避系统文本在大字号时的顶部裁切。
// 并在绘制阶段做横向压缩，保证“只压宽不压高”。
function makeTempNumberImage(text, fontSize, largeMode, theme = THEME) {
    const activeTheme = theme || THEME;
    const str = String(text);
    const widthFactor = Math.max(TUNE.header.tempImageWidthFactor, 0.40);
    const widthBaseChars = Math.max(TUNE.header.tempImageWidthBaseChars, 0.14);
    const baseWidth = Math.ceil(
        fontSize * (str.length * widthFactor + widthBaseChars)
    );
    const height = Math.max(12, Math.ceil(fontSize * 0.86) + TUNE.header.tempImageTopInset);

    const baseCtx = new DrawContext();
    baseCtx.size = new Size(Math.max(4, baseWidth), height);
    baseCtx.opaque = false;
    baseCtx.respectScreenScale = true;
    baseCtx.setFont(new Font("DINCondensed-Bold", fontSize));
    baseCtx.setTextColor(activeTheme.tempAccent);
    baseCtx.drawText(str, new Point(0, TUNE.header.tempImageTopInset));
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
    const heightFactor = Number.isFinite(opts.heightFactor) ? opts.heightFactor : 1;
    const scaleX = Number.isFinite(opts.scaleX) ? opts.scaleX : 1;
    const charCount = Math.max(str.length, Math.max(0, Math.round(minChars)));

    const baseWidth = Math.max(6, Math.ceil(fontSize * (charCount * widthFactor + baseChars)) + padX * 2);
    const baseHeight = Math.max(6, Math.ceil(fontSize * heightFactor + padTop + padBottom));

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

function getScreenScale() {
    if (typeof Device !== "undefined" && Device && typeof Device.screenScale === "function") {
        try {
            const scale = Device.screenScale();
            if (typeof scale === "number" && Number.isFinite(scale) && scale > 0) return scale;
        } catch (_) {}
    }
    return 0;
}

function alignToScreenPixel(value, scale = getScreenScale()) {
    if (!Number.isFinite(value)) return value;
    if (!Number.isFinite(scale) || scale <= 0) return value;
    return Math.round(value * scale) / scale;
}

// 渲染中部温度条与底部时间标签（1x 逻辑画布 + respectScreenScale 原生倍率）。
function buildTimeline(container, weather, largeMode, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    const renderedBarWidth = layout.renderedBarWidth;
    const barHeight = layout.barHeight;

    const barAlign = container.addStack();
    barAlign.layoutHorizontally();
    barAlign.addSpacer();

    const barRow = barAlign.addStack();
    barRow.size = new Size(renderedBarWidth, 0);
    barRow.layoutHorizontally();
    const bar = barRow.addImage(
        makeTimelineBar(
            renderedBarWidth,
            barHeight,
            weather.hourly,
            weather.hourlyTemps,
            weather.hourlyTimes,
            weather.daily,
            activeTheme
        )
    );
    bar.imageSize = new Size(renderedBarWidth, barHeight);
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
            renderedBarWidth,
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

function resolveScreenSize(screenSize) {
    if (screenSize && Number.isFinite(Number(screenSize.width)) && Number.isFinite(Number(screenSize.height))) {
        return { width: Number(screenSize.width), height: Number(screenSize.height) };
    }
    if (typeof Device !== "undefined" && typeof Device.screenSize === "function") {
        try {
            const s = Device.screenSize();
            if (s && Number.isFinite(Number(s.width)) && Number.isFinite(Number(s.height))) {
                return { width: Number(s.width), height: Number(s.height) };
            }
        } catch (_) {}
    }
    return { width: 393, height: 852 };
}

function resolveScreenAndDevice(screenOrDevice, maybeDevice) {
    if (
        screenOrDevice &&
        typeof screenOrDevice === "object" &&
        !Number.isFinite(Number(screenOrDevice.width)) &&
        !Number.isFinite(Number(screenOrDevice.height)) &&
        maybeDevice === undefined
    ) {
        return { screenSize: undefined, deviceInfo: screenOrDevice };
    }
    return { screenSize: screenOrDevice, deviceInfo: maybeDevice };
}

function readDeviceProp(deviceInfo, prop, fallback) {
    if (deviceInfo && Object.prototype.hasOwnProperty.call(deviceInfo, prop) && deviceInfo[prop] !== undefined) {
        const v = deviceInfo[prop];
        return typeof v === "function" ? v() : v;
    }
    if (typeof Device !== "undefined" && typeof Device[prop] === "function") {
        try {
            return Device[prop]();
        } catch (_) {}
    }
    return fallback;
}

function normalizeWidgetFamily(family) {
    const raw = String(family || "").trim();
    if (raw === "small" || raw === "medium" || raw === "large") return raw;
    if (raw === "extraLarge" || raw === "extraLargePortrait") return "extraLarge";
    return "medium";
}

function resolveFamilyArg(familyOrLargeMode) {
    if (typeof familyOrLargeMode === "string") {
        return normalizeWidgetFamily(familyOrLargeMode);
    }
    return familyOrLargeMode ? "large" : "medium";
}

// 纯实时自动识别当前运行平台："mac" | "ipad" | "iphone"（零静态表查表）。
function detectDevicePlatform(screenSize, deviceInfo) {
    const screen = resolveScreenSize(screenSize);
    const shortSide = Math.min(screen.width, screen.height);
    const longSide = Math.max(screen.width, screen.height);
    const aspect = shortSide > 0 ? longSide / shortSide : 1;

    const systemName = String(readDeviceProp(deviceInfo, "systemName", "") || "").toLowerCase();
    const model = String(readDeviceProp(deviceInfo, "model", "") || "").toLowerCase();
    const hasExplicitIsPad = !!(deviceInfo && Object.prototype.hasOwnProperty.call(deviceInfo, "isPad") && deviceInfo.isPad !== undefined);
    const hasExplicitIsPhone = !!(deviceInfo && Object.prototype.hasOwnProperty.call(deviceInfo, "isPhone") && deviceInfo.isPhone !== undefined);
    const explicitPad = Boolean(readDeviceProp(deviceInfo, "isPad", false));
    const inferredPad = model.includes("ipad") || systemName.includes("ipados");
    const isPad = hasExplicitIsPad
        ? (explicitPad || inferredPad)
        : (hasExplicitIsPhone && Boolean(readDeviceProp(deviceInfo, "isPhone", false)) ? inferredPad : (explicitPad || inferredPad));
    const isPhone = hasExplicitIsPhone
        ? Boolean(readDeviceProp(deviceInfo, "isPhone", false))
        : (isPad ? false : Boolean(readDeviceProp(deviceInfo, "isPhone", false)));

    // 1. 显式 Mac
    if (systemName.includes("mac") || model.includes("mac")) {
        return "mac";
    }

    // 2. 明确 iPhone
    if (isPhone === true || (!isPad && shortSide < 700)) {
        return "iphone";
    }

    // 3. 明确 iPad（避免真实 iPad 或 iPad 外接 16:9 显示器被误判为 Mac）
    if (isPad) {
        return "ipad";
    }

    // 4. 非 iPad 大屏 / Mac 桌面宽屏识别
    if (
        (shortSide >= 780 && aspect >= 1.50) ||
        (shortSide >= 720 && aspect >= 1.45) ||
        shortSide >= 1200
    ) {
        return "mac";
    }

    // 5. 其余大屏一律按 iPad 处理
    return "ipad";
}

// 纯实时公式计算组件尺寸（pt，零静态表查表）。
function computeDynamicWidgetSize(family, platform, screenSize, deviceInfo) {
    const fam = normalizeWidgetFamily(family);
    const screen = resolveScreenSize(screenSize);
    const shortSide = Math.min(screen.width, screen.height);
    const resolvedPlatform = platform || detectDevicePlatform(screen, deviceInfo);

    if (resolvedPlatform === "mac") {
        const spec = MAC_WIDGET_SIZE[fam] || MAC_WIDGET_SIZE.medium;
        return { w: spec.width, h: spec.height };
    }

    if (resolvedPlatform === "ipad") {
        const baseW = Math.round(clamp(shortSide * 0.35, 260, 412));
        if (fam === "small") {
            const side = Math.round(clamp(baseW * 0.48, 124, 180));
            return { w: side, h: side };
        }
        if (fam === "medium") {
            return { w: baseW, h: Math.round(clamp(baseW * 0.47, 134, 182)) };
        }
        if (fam === "extraLarge") {
            return {
                w: Math.round(clamp(baseW * 2.08, 540, 840)),
                h: Math.round(clamp(baseW * 1.12, 296, 420)),
            };
        }
        return { w: baseW, h: Math.round(clamp(baseW * 1.12, 296, 420)) };
    }

    // iPhone 纯公式计算，贴合历代 iPhone 苹果 HIG 比例
    const mediumW = Math.round(clamp(shortSide * 0.865, 288, 378));
    const largeW = Math.round(clamp(shortSide * 0.90, 292, 394));
    const smallSize = Math.round(clamp(mediumW * 0.468, 140, 178));
    if (fam === "small") {
        return { w: smallSize, h: smallSize };
    }
    if (fam === "medium") {
        return { w: mediumW, h: smallSize };
    }
    return { w: largeW, h: Math.round(clamp(largeW * 1.055, 310, 412)) };
}

// 统一实时尺寸入口（零查表）。
function getWidgetSize(family, screenOrDevice, maybeDevice) {
    const { screenSize, deviceInfo } = resolveScreenAndDevice(screenOrDevice, maybeDevice);
    const platform = detectDevicePlatform(screenSize, deviceInfo);
    const size = computeDynamicWidgetSize(family, platform, screenSize, deviceInfo);
    return { w: size.w, h: size.h, width: size.w, height: size.h, platform };
}

// 计算当前组件布局尺寸（长条宽高、绘制倍率、平台与组件总宽）。
function applyMacContinuityLayout(layout, family, macContinuityMode = false) {
    if (!macContinuityMode || !layout || layout.platform !== "iphone") {
        return layout;
    }
    const fam = resolveFamilyArg(family || layout.family);
    if (fam === "small") {
        return layout;
    }
    const safeRenderedBarWidth = Math.min(layout.renderedBarWidth, 296);
    const effectiveWidgetWidth = Math.min(
        layout.widgetWidth,
        324,
        safeRenderedBarWidth + TARGET_OUTER_SIDE_MARGIN * 2
    );
    return {
        ...layout,
        effectiveWidgetWidth,
        renderedBarWidth: safeRenderedBarWidth,
        barWidth: safeRenderedBarWidth,
        macContinuityMode: true,
        padding: { top: 20, left: 0, bottom: 16, right: 0 },
    };
}

function getLayoutMetrics(familyOrLargeMode, screenOrDevice, maybeDevice, options) {
    const { screenSize, deviceInfo } = resolveScreenAndDevice(screenOrDevice, maybeDevice);
    const family = resolveFamilyArg(familyOrLargeMode);
    const isSmall = family === "small";
    const largeMode = family === "large" || family === "extraLarge";
    const platform = detectDevicePlatform(screenSize, deviceInfo);
    const size = computeDynamicWidgetSize(family, platform, screenSize, deviceInfo);
    const rawContentWidth = size.w - WIDGET_PADDING.left - WIDGET_PADDING.right;
    const contentWidth = isSmall ? Math.max(1, rawContentWidth) : Math.max(220, rawContentWidth);
    const renderedBarWidth = isSmall
        ? Math.max(1, Math.round(contentWidth - TARGET_OUTER_SIDE_MARGIN * 2))
        : Math.round(clamp(contentWidth - TARGET_OUTER_SIDE_MARGIN * 2, 220, contentWidth));
    const baseLayout = {
        platform,
        family,
        widgetWidth: size.w,
        widgetHeight: size.h,
        effectiveWidgetWidth: size.w,
        renderedBarWidth,
        barWidth: renderedBarWidth,
        barHeight: largeMode ? TUNE.timeline.baseHeightLarge : TUNE.timeline.baseHeightMedium,
    };
    return options && options.macContinuityMode
        ? applyMacContinuityLayout(baseLayout, family, true)
        : baseLayout;
}

// 计算当前机型下 widget 的可用内容宽度。
function getWidgetContentWidth(familyOrLargeMode, screenOrDevice, maybeDevice) {
    const { screenSize, deviceInfo } = resolveScreenAndDevice(screenOrDevice, maybeDevice);
    const widgetWidth = getWidgetWidthByDevice(familyOrLargeMode, screenSize, deviceInfo);
    return Math.max(220, widgetWidth - WIDGET_PADDING.left - WIDGET_PADDING.right);
}

// 根据实时设备平台与屏幕尺寸计算组件宽度（零静态表查表）。
function getWidgetWidthByDevice(familyOrLargeMode, screenOrDevice, maybeDevice) {
    const { screenSize, deviceInfo } = resolveScreenAndDevice(screenOrDevice, maybeDevice);
    const family = resolveFamilyArg(familyOrLargeMode);
    const platform = detectDevicePlatform(screenSize, deviceInfo);
    return computeDynamicWidgetSize(family, platform, screenSize, deviceInfo).w;
}

// 保留兼容导出：与纯实时动态宽度计算保持一致。
function getAdaptiveTimelineWidthFallback(familyOrLargeMode, screenOrDevice, maybeDevice) {
    return getWidgetContentWidth(familyOrLargeMode, screenOrDevice, maybeDevice);
}

// 渲染 large 底部预报区或 medium 一周预报模式（large 模式完整保留 41cf85b 排版结构）。
function buildDaily(container, weather, layout, theme = THEME, options = {}) {
    const activeTheme = theme || THEME;
    const isMediumDaily = Boolean(options && options.mediumDailyMode);
    const source = Array.isArray(weather.daily) ? weather.daily.slice(0, isMediumDaily ? 7 : 8) : [];
    if (source.length === 0) return;
    const contentWidth = Math.max(1, layout.renderedBarWidth);
    const widgetWidth = layout && Number.isFinite(layout.effectiveWidgetWidth)
        ? layout.effectiveWidgetWidth
        : (layout && Number.isFinite(layout.widgetWidth)
            ? layout.widgetWidth
            : contentWidth + TARGET_OUTER_SIDE_MARGIN * 2);
    const narrowScale = widgetWidth < 338 ? clamp(widgetWidth / 338, 0.72, 1) : 1;

    const align = container.addStack();
    align.layoutHorizontally();
    align.addSpacer();

    const row = align.addStack();
    row.layoutHorizontally();
    row.spacing = 0;
    row.size = new Size(layout.renderedBarWidth, 0);

    const count = source.length;
    const designColWidth = isMediumDaily ? contentWidth / 7.5 : contentWidth / 8;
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

    let scale;
    let dayFont;
    let hiFont;
    let lowFont;
    let iconW;
    let iconH;
    let colHeight;
    let topGap;
    let hiLowGap = 0;
    const rowW = Math.max(1, colWidth);
    let dayRowH;
    let iconRowH;
    let hiRowH;
    let lowRowH;

    if (isMediumDaily) {
        const padV = layout && layout.widgetHeight <= 144 ? 10 : 12;
        const cardH = layout && Number.isFinite(layout.widgetHeight) && layout.widgetHeight > 0
            ? layout.widgetHeight
            : 158;
        const availableHeight = Number.isFinite(options.availableHeight)
            ? Math.max(80, Math.floor(options.availableHeight))
            : Math.max(80, Math.floor(cardH - padV * 2));
        const widthScale = clamp(widgetWidth / 338, 0.78, 1.12);
        const heightScale = clamp(cardH / 159, 0.82, 1.14);
        scale = clamp(Math.min(widthScale * 1.04, heightScale), 0.78, 1.12);
        dayFont = Math.max(10, Math.round(11 * scale));
        hiFont = Math.max(18, Math.round(23 * scale));
        lowFont = Math.max(16, Math.round(21 * scale));
        iconW = Math.min(colWidth, Math.round(31 * scale));
        iconH = Math.round(iconW * (TUNE.daily.iconHBase / TUNE.daily.iconWBase));
        topGap = Math.max(7, Math.round(8 * scale));
        hiLowGap = Math.max(1, Math.round(2 * scale));
        dayRowH = dayFont + 2;
        iconRowH = Math.max(iconH, Math.round(26 * scale));
        hiRowH = Math.ceil(hiFont * 0.78) + 1;
        lowRowH = Math.ceil(lowFont * 0.78) + 1;
        let totalH = dayRowH + topGap * 2 + iconRowH + hiRowH + hiLowGap + lowRowH;
        if (totalH > availableHeight) {
            const shrink = availableHeight / totalH;
            topGap = Math.max(2, Math.floor(topGap * shrink));
            hiLowGap = Math.max(1, Math.floor(hiLowGap * shrink));
            dayRowH = Math.max(12, Math.floor(dayRowH * shrink));
            iconRowH = Math.max(18, Math.floor(iconRowH * shrink));
            hiRowH = Math.max(14, Math.floor(hiRowH * shrink));
            lowRowH = Math.max(13, Math.floor(lowRowH * shrink));
            if (iconH > iconRowH) {
                iconH = iconRowH;
                iconW = Math.min(colWidth, Math.round(iconH * (TUNE.daily.iconWBase / TUNE.daily.iconHBase)));
            }
            totalH = dayRowH + topGap * 2 + iconRowH + hiRowH + hiLowGap + lowRowH;
            while (totalH > availableHeight && hiRowH > 14) { hiRowH -= 1; totalH -= 1; }
            while (totalH > availableHeight && lowRowH > 13) { lowRowH -= 1; totalH -= 1; }
        }
        colHeight = totalH;
    } else {
        scale = clamp((Math.min(...colWidths) / designColWidth) * narrowScale, 0.70, 1.18);
        dayFont = Math.round(TUNE.daily.dayFontBase * scale);
        hiFont = Math.round(TUNE.daily.hiFontBase * scale * 1.12);
        lowFont = Math.round(TUNE.daily.lowFontBase * scale);
        iconW = Math.min(colWidth, Math.round(TUNE.daily.iconWBase * scale));
        iconH = Math.round(TUNE.daily.iconHBase * (iconW / TUNE.daily.iconWBase));
        colHeight = Math.round(130 * scale);
        topGap = Math.max(1, Math.round(2 * scale));
        dayRowH = Math.max(16, Math.round(22 * scale));
        iconRowH = Math.max(iconH, Math.round(26 * scale));
        hiRowH = Math.max(20, Math.round(38 * scale));
        lowRowH = Math.max(18, Math.round(34 * scale));
    }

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
            {
                fontSize: dayFont,
                widthFactor: 0.98,
                baseChars: 0.18,
                padX: 1,
                padTop: isMediumDaily ? 1 : 0,
                padBottom: isMediumDaily ? 1 : 2,
            }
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
                padBottom: isMediumDaily ? 1 : 4,
                ...(isMediumDaily ? { heightFactor: 0.78 } : {}),
                scaleX: 0.92,
            }
        );
        const hiView = hiRow.addImage(hiImage);
        hiView.imageSize = fitImageSize(hiImage.size, rowW, hiRowH);
        hiRow.addSpacer();

        if (isMediumDaily && hiLowGap > 0) {
            inner.addSpacer(hiLowGap);
        }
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
                padBottom: isMediumDaily ? 1 : 4,
                ...(isMediumDaily ? { heightFactor: 0.78 } : {}),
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

    const edgePad = Math.max(6, Math.round(capInset * 0.6));
    const minX = capInset + edgePad;
    const maxX = Math.max(minX, barWidth - capInset - edgePad);

    if (maxT === minT) {
        const rawX = capInset + (hiIdx + 0.5) * sectionWidth;
        return [{ idx: hiIdx, temp: maxT, x: clamp(rawX, minX, maxX), isMax: true }];
    }

    const hiItem = { idx: hiIdx, temp: maxT, x: capInset + (hiIdx + 0.5) * sectionWidth, isMax: true };
    const loItem = { idx: loIdx, temp: minT, x: capInset + (loIdx + 0.5) * sectionWidth, isMax: false };
    const [left, right] = hiItem.x <= loItem.x ? [hiItem, loItem] : [loItem, hiItem];
    const minGap = Math.max(12, Math.round(capInset * 1.5));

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

// 绘制 24 小时温度条（1x 逻辑画布 + respectScreenScale 原生倍率 + 真实日出日落昼夜 + 极值防重叠）。
function makeTimelineBar(width, height, hourly, hourlyTemps, hourlyTimes, dailyList, theme = THEME) {
    const activeTheme = theme || THEME;
    const w = Math.max(20, Math.round(width));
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

    const scale = getScreenScale();
    const segOverlap = Math.min(sectionWidth, Math.max(0.5, scale > 0 ? 1 / scale : 1));
    for (let i = 0; i < n; i++) {
        const x = capInset + i * sectionWidth;
        const segW = i === n - 1 ? sectionWidth : sectionWidth + segOverlap;
        ctx.setFillColor(colors[i]);
        ctx.fillRect(new Rect(x, 0, segW, h));
    }

    const extremes = computeExtremeLabelPositions(temps, capInset, sectionWidth, w);
    const numberFontSize = Math.max(10, Math.round(h >= 24 ? TUNE.timeline.numberFont : TUNE.timeline.numberFont * 0.5));
    const numberY = alignToScreenPixel(
        Math.max(0, (h - numberFontSize * TUNE.timeline.numberYFactor) / 2 + TUNE.timeline.numberYOffset),
        scale
    );
    const boxW = Math.max(16, Math.round(numberFontSize * 1.6));
    const textRectHeight = Math.max(h, Math.ceil(numberFontSize * 1.25));

    ctx.setFont(new Font("DINCondensed-Bold", numberFontSize));
    ctx.setTextAlignedCenter();
    for (const item of extremes) {
        const isPrecip = isPrecipCondition(conds[item.idx]);
        const isDay = daylightFlags[item.idx];
        const textColor = !isPrecip && !isDay ? activeTheme.timelineNightText : activeTheme.textPrimary;
        ctx.setTextColor(textColor);
        const rectX = alignToScreenPixel(item.x - boxW / 2, scale);
        ctx.drawTextInRect(String(item.temp), new Rect(rectX, numberY, boxW, textRectHeight));
    }

    return ctx.getImage();
}

// 绘制温度条下方时间标签（1x 逻辑画布 + respectScreenScale 原生倍率 + 真实起始整点对齐）。
function makeTimelineLabels(width, totalSections, barHeight, largeMode, startHour, theme = THEME) {
    const activeTheme = theme || THEME;
    const w = Math.max(20, Math.round(width));
    const height = TUNE.timeline.labelsImageHeight;
    const baseHour = Number.isFinite(Number(startHour))
        ? ((Number(startHour) % 24) + 24) % 24
        : new Date().getHours();

    const ctx = new DrawContext();
    ctx.size = new Size(w, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    const labelAlpha = Number.isFinite(TUNE.timeline.labelsAlpha) ? clamp(TUNE.timeline.labelsAlpha, 0, 1) : 1;
    const rawSecondaryHex = activeTheme.textSecondaryHex || (activeTheme.textSecondary && activeTheme.textSecondary.hex);
    const labelHex = normalizeHexColor(rawSecondaryHex) || rawSecondaryHex;
    const labelColor = labelAlpha < 1 && labelHex
        ? makeColor(labelHex, labelAlpha)
        : activeTheme.textSecondary;
    ctx.setTextColor(labelColor);
    ctx.setTextAlignedCenter();
    const labelFontSize = largeMode ? TUNE.timeline.labelsFontLarge : TUNE.timeline.labelsFontMedium;
    const labelFont = typeof Font.semiboldSystemFont === "function"
        ? Font.semiboldSystemFont(labelFontSize)
        : Font.boldSystemFont(labelFontSize);
    ctx.setFont(labelFont);

    const capInset = barHeight / 2;
    const usableWidth = Math.max(1, w - capInset * 2);
    const marks = TUNE.timeline.labelsMarks; // "现在" + 7 个刻度 = 8 个等距对称时间标签
    const slotCount = marks.length + 1;
    const step = usableWidth / Math.max(1, slotCount - 1);
    const rectWidth = TUNE.timeline.labelsRectWidth;
    const scale = getScreenScale();
    const rectY = alignToScreenPixel(1, scale);

    for (let i = 0; i < slotCount; i++) {
        const offset = i === 0 ? 0 : marks[i - 1];
        const label = i === 0 ? "现在" : String((baseHour + offset) % 24);
        const x = capInset + step * i;
        const rectX = alignToScreenPixel(x - rectWidth / 2, scale);
        ctx.drawTextInRect(label, new Rect(rectX, rectY, rectWidth, height));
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
    const d = Math.max(1, thick);
    const r = d / 2;
    const segLen = Math.max(0.25, len - d);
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
    const rIn = Math.max(0.25, curlR - r);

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

// 双层厚重乌云（后景副云 + bgHex 抠底分离 + 前景主云；用于 heavy_rain / heavy_snow）
function drawDoubleStormCloud(ctx, px, py, s, cloudHex, cloudSecHex, bgHex) {
    drawCloud(ctx, px(0.315), py(0.095), 0.560 * s, 0.350 * s, cloudSecHex);
    const pad = 0.026;
    drawCloud(ctx, px(0.125 - pad), py(0.200 - pad), (0.680 + pad * 2) * s, (0.400 + pad * 2) * s, bgHex);
    drawCloud(ctx, px(0.125), py(0.200), 0.680 * s, 0.400 * s, cloudHex);
}

// 16 种天气矢量图标统一渲染器。
// 兼容 drawWeatherIcon(ctx, cond, size, theme) 与 drawWeatherIcon(ctx, cond, w, h, theme, bounds)。
function drawWeatherIcon(ctx, cond, w, hOrTheme, maybeTheme, boxOverride) {
    let h = w;
    let theme = THEME;
    let bounds = null;
    if (typeof hOrTheme === "number") {
        h = hOrTheme;
        if (maybeTheme) theme = maybeTheme;
        if (boxOverride && typeof boxOverride === "object") bounds = boxOverride;
    } else if (hOrTheme && typeof hOrTheme === "object") {
        theme = hOrTheme;
    }

    const bgHex = theme.bgHex || "#FCB200";
    const cloudHex = theme.iconCloudHex || "#1D0B00";
    const cloudSecHex = theme.iconCloudSecondaryHex || "#5A3306";
    const sunHex = theme.iconSunHex || "#FEFFF8";
    const rainHex = theme.iconRainHex || "#3FC4FF";

    const s = bounds && Number.isFinite(bounds.size) && bounds.size > 0 ? bounds.size : Math.min(w, h);
    const ox = bounds && Number.isFinite(bounds.x) ? bounds.x : (w - s) / 2;
    const oy = bounds && Number.isFinite(bounds.y) ? bounds.y : (h - s) / 2;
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
        case "light_rain": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.180 * s;
            const thick = Math.max(1, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.350), py(0.715), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.500), py(0.755), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.680), py(0.715), len, thick, 20, rainHex);
            break;
        }
        case "rain": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.185 * s;
            const thick = Math.max(1, 0.064 * s);
            drawCapsuleDropCentered(ctx, px(0.275), py(0.720), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.425), py(0.760), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.575), py(0.720), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.725), py(0.760), len, thick, 20, rainHex);
            break;
        }
        case "heavy_rain": {
            drawDoubleStormCloud(ctx, px, py, s, cloudHex, cloudSecHex, bgHex);
            const len = 0.220 * s;
            const thick = Math.max(1, 0.070 * s);
            drawCapsuleDropCentered(ctx, px(0.275), py(0.765), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.425), py(0.810), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.575), py(0.765), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.725), py(0.810), len, thick, 20, rainHex);
            break;
        }
        case "thunder": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            drawLightning(ctx, ox, oy, s, sunHex, bgHex);
            break;
        }
        case "thunder_hail": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            drawLightning(ctx, ox, oy, s, sunHex, bgHex);
            fillCircle(ctx, px(0.265), py(0.735), 0.076 * s, bgHex);
            fillCircle(ctx, px(0.735), py(0.735), 0.076 * s, bgHex);
            fillCircle(ctx, px(0.265), py(0.735), 0.056 * s, rainHex);
            fillCircle(ctx, px(0.735), py(0.735), 0.056 * s, rainHex);
            break;
        }
        case "sleet": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.175 * s;
            const thick = Math.max(1, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.335), py(0.725), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.665), py(0.725), len, thick, 20, rainHex);
            fillCircle(ctx, px(0.500), py(0.725), 0.050 * s, sunHex);
            break;
        }
        case "light_snow": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            fillCircle(ctx, px(0.330), py(0.700), 0.052 * s, sunHex);
            fillCircle(ctx, px(0.500), py(0.780), 0.052 * s, sunHex);
            fillCircle(ctx, px(0.670), py(0.700), 0.052 * s, sunHex);
            break;
        }
        case "snow": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            fillCircle(ctx, px(0.275), py(0.705), 0.050 * s, sunHex);
            fillCircle(ctx, px(0.425), py(0.780), 0.050 * s, sunHex);
            fillCircle(ctx, px(0.575), py(0.705), 0.050 * s, sunHex);
            fillCircle(ctx, px(0.725), py(0.780), 0.050 * s, sunHex);
            break;
        }
        case "heavy_snow": {
            drawDoubleStormCloud(ctx, px, py, s, cloudHex, cloudSecHex, bgHex);
            fillCircle(ctx, px(0.270), py(0.735), 0.055 * s, sunHex);
            fillCircle(ctx, px(0.423), py(0.820), 0.055 * s, sunHex);
            fillCircle(ctx, px(0.577), py(0.735), 0.055 * s, sunHex);
            fillCircle(ctx, px(0.730), py(0.820), 0.055 * s, sunHex);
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

// 绘制正方形高精度矢量天气图标（1x 逻辑画布 + respectScreenScale 原生倍率）。
function makeWeatherIcon(condition, size, theme = THEME) {
    const dim = Math.max(8, Math.round(size));
    const ctx = new DrawContext();
    ctx.size = new Size(dim, dim);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    drawWeatherIcon(ctx, condition, dim, dim, theme || THEME);
    return ctx.getImage();
}

// 获取右上主天气图标的逻辑边长（pt）。
function getMainHeaderIconSize(largeMode) {
    return largeMode
        ? (TUNE.header.iconSideLarge || Math.min(TUNE.header.iconWLarge, TUNE.header.iconHLarge))
        : (TUNE.header.iconSideMedium || Math.min(TUNE.header.iconWMedium, TUNE.header.iconHMedium));
}

// 生成右上主天气图标（保持 1:1 不变形，单次原生矢量光栅化 + 全局包围盒光学居中放大）。
function makeMainConditionIcon(condition, largeMode, theme = THEME) {
    const side = getMainHeaderIconSize(largeMode);
    const outDim = Math.max(8, Math.round(side));
    const zoom = Number.isFinite(TUNE.header.iconZoom) && TUNE.header.iconZoom > 0 ? TUNE.header.iconZoom : 1;
    const drawSize = outDim * zoom;
    const drawX = zoom === 1 ? 0 : outDim * 0.5 - drawSize * 0.481;
    const drawY = zoom === 1 ? 0 : outDim * 0.5 - drawSize * 0.5125;

    const ctx = new DrawContext();
    ctx.size = new Size(outDim, outDim);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    drawWeatherIcon(ctx, condition, outDim, outDim, theme || THEME, {
        x: drawX,
        y: drawY,
        size: drawSize,
    });
    return ctx.getImage();
}

// 生成 daily 区域小天气图标（单次原生矢量光栅化 + 按比例留白与光学居中放大，保持 1:1 不变形）。
function makeDailyConditionIcon(condition, targetW, targetH, theme = THEME) {
    const outW = Math.max(2, Math.round(targetW));
    const outH = Math.max(2, Math.round(targetH));
    const padScale = TUNE.daily.iconHBase > 0 ? clamp(targetH / TUNE.daily.iconHBase, 0.5, 1.5) : 1;
    const padTop = Math.max(0, TUNE.daily.iconPadTop * padScale);
    const padBottom = Math.max(0, TUNE.daily.iconPadBottom * padScale);
    const padSide = 1;
    const availW = Math.max(1, outW - padSide * 2);
    const availH = Math.max(1, outH - padTop - padBottom);
    const fitSide = Math.max(1, Math.min(availW, availH));
    const zoom = Number.isFinite(TUNE.daily.iconZoom) && TUNE.daily.iconZoom > 0 ? TUNE.daily.iconZoom : 1;
    const drawSide = Math.max(1, fitSide * zoom);
    const drawX = zoom === 1
        ? (outW - drawSide) / 2
        : outW * 0.5 - drawSide * 0.481;
    const drawY = zoom === 1
        ? padTop + (availH - drawSide) / 2
        : padTop + availH * 0.5 - drawSide * 0.5125;

    const ctx = new DrawContext();
    ctx.size = new Size(outW, outH);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    drawWeatherIcon(ctx, condition, outW, outH, theme || THEME, {
        x: drawX,
        y: drawY,
        size: drawSide,
    });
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

function isMunicipalityName(name) {
    return /^(北京|上海|重庆|天津)市?$/.test(String(name || "").trim());
}

function isGreaterChinaGeoItem(geoItem) {
    if (!geoItem || typeof geoItem !== "object") return false;
    const country = String(geoItem.country || "").trim();
    const countryLower = country.toLowerCase();
    if (countryLower) {
        return (
            country === "中国" ||
            country === "中国香港" ||
            country === "中国澳门" ||
            country === "中国台湾" ||
            country === "香港" ||
            country === "澳门" ||
            country === "台湾" ||
            countryLower === "china" ||
            countryLower === "cn" ||
            countryLower === "prc" ||
            countryLower === "hong kong" ||
            countryLower === "hongkong" ||
            countryLower === "hk" ||
            countryLower === "macao" ||
            countryLower === "macau" ||
            countryLower === "mo" ||
            countryLower === "taiwan" ||
            countryLower === "tw"
        );
    }
    const adm1 = String(geoItem.adm1 || "").trim();
    return isMunicipalityName(adm1) || /(省|自治区|特别行政区)$/.test(adm1);
}

// 从和风 GeoAPI 返回对象中按粒度提取地名（兼顾直辖市与海外城市）。
function pickGeoLocationName(geoItem, granularity = DEFAULT_USER_SETTINGS.locationGranularity) {
    if (!geoItem || typeof geoItem !== "object") return "";
    const mode = normalizeLocationGranularity(granularity);
    const name = String(geoItem.name || "").trim();
    const adm2 = String(geoItem.adm2 || "").trim();
    const adm1 = String(geoItem.adm1 || "").trim();
    if (mode === "city") {
        if (isGreaterChinaGeoItem(geoItem)) {
            if (isMunicipalityName(adm1)) return adm1;
            if (adm2) return adm2;
            return name || adm1;
        }
        return name || adm2 || adm1;
    }
    return name || adm2 || adm1;
}

// 从苹果 reverseGeocode 返回对象中按粒度提取地名（兼顾直辖市）。
function pickReverseGeocodeName(placemark, granularity = DEFAULT_USER_SETTINGS.locationGranularity) {
    if (!placemark || typeof placemark !== "object") return "";
    const mode = normalizeLocationGranularity(granularity);
    const locality = String(placemark.locality || "").trim();
    const subLocality = String(placemark.subLocality || "").trim();
    const administrativeArea = String(placemark.administrativeArea || "").trim();
    if (mode === "city") {
        return locality || administrativeArea || subLocality;
    }
    return subLocality || locality || administrativeArea;
}

// 去除地名末尾的特别行政区/市/区/县后缀（保留“浦东新区”等新区名及“沙县”等两字地名）。
function stripLocationSuffix(name) {
    const s = String(name || "").trim();
    if (!s) return "";
    if (s.length > 5 && /特别行政区$/.test(s)) {
        return s.replace(/特别行政区$/, "");
    }
    if (/新区$/.test(s)) {
        return s;
    }
    if (s.length > 2 && /[市区县]$/.test(s)) {
        return s.slice(0, -1);
    }
    return s;
}

// 判断苹果 reverseGeocode 地名与和风 GeoAPI 地名是否一致或包含。
function isReverseNameMatchingGeoName(revName, geoName) {
    const rev = String(revName || "").trim();
    const geo = String(geoName || "").trim();
    if (!rev || !geo) return false;
    if (rev === geo) return true;
    if (rev.startsWith(geo)) return true;
    const revBase = stripLocationSuffix(rev);
    if (revBase.length >= 2 && geo.startsWith(revBase)) return true;
    return false;
}

// 根据 showLocationSuffix 开关与定位粒度拼接/选取最终展示地名。
function resolveDisplayLocationName({
    geoItem = null,
    geoName = "",
    reverseName = "",
    fallbackName = "",
    granularity = DEFAULT_USER_SETTINGS.locationGranularity,
    showLocationSuffix = DEFAULT_USER_SETTINGS.showLocationSuffix,
} = {}) {
    const mode = normalizeLocationGranularity(granularity);
    const withSuffix = Boolean(showLocationSuffix);
    const geo = String(geoName || (geoItem ? pickGeoLocationName(geoItem, mode) : "") || "").trim();
    const rev = String(reverseName || "").trim();
    const fb = String(fallbackName || "").trim();

    if (withSuffix) {
        if (rev && geo) {
            const revHasSuffix = /(市|区|县|州|盟|地区|特别行政区)$/.test(rev);
            if (revHasSuffix && isReverseNameMatchingGeoName(rev, geo)) {
                return rev;
            }
        }
        if (geo) {
            const isSar = /^(香港|澳门)$/.test(geo) ||
                Boolean(geoItem && /特别行政区$/.test(String(geoItem.adm1 || "").trim()));
            if (
                mode === "city" &&
                isGreaterChinaGeoItem(geoItem) &&
                !isSar &&
                geo.length >= 2 &&
                !/(市|自治州|盟|地区|特别行政区)$/.test(geo)
            ) {
                return `${geo}市`;
            }
            return geo;
        }
        if (rev) return rev;
        return fb || "当前位置";
    }

    if (geo) return stripLocationSuffix(geo);
    if (rev) return stripLocationSuffix(rev);
    if (fb) return stripLocationSuffix(fb);
    return "当前位置";
}

// 获取天气数据：实时并发接口 + 按位置/定位粒度/地名后缀隔离缓存 + 弱网降级回退。
async function getWeatherData(options = {}) {
    if (!CONFIG.useLiveData) return prepareWeatherData(SAMPLE_DATA, "sample:no_live_data");

    const opts = options && typeof options === "object" ? options : {};
    const forceRefresh = Boolean(opts.forceRefresh);
    const cacheMode = opts.cacheMode === "hourly" ? "hourly" : "minutes";
    const userSettings = readUserSettings();
    const locationGranularity = normalizeLocationGranularity(
        opts.locationGranularity !== undefined
            ? opts.locationGranularity
            : userSettings.locationGranularity
    );
    const showLocationSuffix = typeof opts.showLocationSuffix === "boolean"
        ? opts.showLocationSuffix
        : userSettings.showLocationSuffix;

    const loc = await resolveLocation({ locationGranularity, showLocationSuffix });
    const locationKey = `${Number(loc.longitude).toFixed(2)},${Number(loc.latitude).toFixed(2)}`;
    const cache = readCache();
    const currentHourKey = getHourKey(new Date());
    const cacheHourKey = cache && typeof cache.hourKey === "string" ? cache.hourKey : null;
    const cacheLocMatch = !cache || !cache.locationKey || cache.locationKey === locationKey;
    const cacheGranularityMatch = Boolean(
        cache &&
        cache.locationGranularity &&
        cache.locationGranularity === locationGranularity
    );
    const cacheSuffixMatch = Boolean(
        cache &&
        typeof cache.showLocationSuffix === "boolean" &&
        cache.showLocationSuffix === showLocationSuffix
    );

    const maxAgeMs = Math.max(0, Number(CONFIG.cacheMinutes) || 20) * 60 * 1000;
    const ageMs = cache && Number.isFinite(cache.timestamp) && cache.timestamp > 0
        ? Date.now() - cache.timestamp
        : Infinity;
    const isCacheFresh = cacheMode === "hourly"
        ? cacheHourKey === currentHourKey
        : (ageMs >= 0 && ageMs < maxAgeMs);

    if (
        !forceRefresh &&
        cache &&
        cache.data &&
        isCacheFresh &&
        cacheLocMatch &&
        cacheGranularityMatch &&
        cacheSuffixMatch &&
        isReliableLocationData(cache.data)
    ) {
        return prepareWeatherData(cache.data, "cache:fresh");
    }

    try {
        const live = await fetchQWeatherData(loc, { locationGranularity, showLocationSuffix });
        if (isReliableLocationData(live) && live.locationGranularityMatched !== false) {
            writeCache(live, locationKey, locationGranularity, showLocationSuffix);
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

function extractFiniteNumber(raw) {
    if (raw === null || raw === undefined || typeof raw === "boolean") return NaN;
    if (typeof raw === "string" && raw.trim() === "") return NaN;
    const num = Number(raw);
    return Number.isFinite(num) ? num : NaN;
}

function extractTempValue(obj) {
    if (obj === null || obj === undefined) return NaN;
    const raw = typeof obj === "object" ? obj.value : obj;
    return extractFiniteNumber(raw);
}

// Weather API v1 风速默认返回 m/s（对象 { value, unit } 或无单位标量均按 m/s 处理），统一换算为 km/h 以兼容强风阈值（29 km/h ≈ 5 级风）。
function convertQWeatherWindSpeedToKmh(speedObj) {
    if (speedObj === null || speedObj === undefined) return NaN;
    if (typeof speedObj === "object") {
        const val = extractFiniteNumber(speedObj.value);
        if (!Number.isFinite(val)) return NaN;
        const unit = String(speedObj.unit || "m/s").trim().toLowerCase();
        if (unit === "km/h" || unit === "kmh" || unit === "kph") return val;
        if (unit === "mph") return val * 1.60934;
        if (unit === "kt" || unit === "knot" || unit === "knots") return val * 1.852;
        return val * 3.6;
    }
    const val = extractFiniteNumber(speedObj);
    return Number.isFinite(val) ? val * 3.6 : NaN;
}

function formatCoordParam(val, min, max) {
    const num = extractFiniteNumber(val);
    if (!Number.isFinite(num) || num < min || num > max) return "";
    const formatted = num.toFixed(2);
    return formatted === "-0.00" ? "0.00" : formatted;
}

function resolveQWeatherV1Condition(entry) {
    const src = entry && typeof entry === "object" ? entry : {};
    const condObj = src.condition && typeof src.condition === "object" ? src.condition : {};
    const windObj = src.wind && typeof src.wind === "object" ? src.wind : {};
    return qweatherToCondition(
        condObj.code,
        condObj.text,
        convertQWeatherWindSpeedToKmh(windObj.speed),
        windObj.scale
    );
}

function extractIsoLocalDate(str) {
    if (typeof str !== "string") return "";
    const trimmed = str.trim();
    if (!trimmed) return "";
    const parsed = parseIsoLocalTime(trimmed);
    if (parsed) return parsed.date;
    const m = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
    return m ? m[1] : "";
}

function extractIsoLocalHHMM(str) {
    if (typeof str !== "string") return "";
    const trimmed = str.trim();
    if (!trimmed) return "";
    const parsed = parseIsoLocalTime(trimmed);
    if (parsed) {
        return `${String(parsed.hour).padStart(2, "0")}:${String(parsed.minute).padStart(2, "0")}`;
    }
    const hhmm = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (hhmm) {
        const h = parseInt(hhmm[1], 10);
        const m = parseInt(hhmm[2], 10);
        if (h >= 0 && h <= 23 && m >= 0 && m <= 59) {
            return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
        }
    }
    return "";
}

// 并发调用和风天气 API v1（current + hourly 24h + daily 7d + 可选 GeoAPI）并转换为组件数据结构。
async function fetchQWeatherData(resolvedLoc, options = {}) {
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

    const opts = options && typeof options === "object" ? options : {};
    const userSettings = readUserSettings();
    const locationGranularity = normalizeLocationGranularity(
        opts.locationGranularity !== undefined
            ? opts.locationGranularity
            : userSettings.locationGranularity
    );
    const showLocationSuffix = typeof opts.showLocationSuffix === "boolean"
        ? opts.showLocationSuffix
        : userSettings.showLocationSuffix;

    const location = resolvedLoc || await resolveLocation({ locationGranularity, showLocationSuffix });
    const { latitude, longitude, name } = location;
    const latParam = formatCoordParam(latitude, -90, 90);
    const lonParam = formatCoordParam(longitude, -180, 180);
    if (!latParam || !lonParam) {
        throw new Error("定位坐标无效");
    }
    // 注意坐标顺序差异：Weather API v1 路径为 /{latitude}/{longitude}，GeoAPI 查询仍为 location=longitude,latitude。
    const geoLocationParam = `${lonParam},${latParam}`;
    const weatherBase = `https://${host}/weather/v1`;
    const coordPath = `${encodeURIComponent(latParam)}/${encodeURIComponent(lonParam)}`;
    const commonQuery = "lang=zh-hans&localTime=true";
    const geoEndpoint = resolveGeoEndpoint(host);
    const geoUrl = `https://${geoEndpoint.host}${geoEndpoint.path}?location=${encodeURIComponent(geoLocationParam)}&lang=zh-hans`;

    const rawName = String(name || "").trim();
    const isFixedNamedLocation = !location.fromGPS && !location.fromLastLocation && Boolean(rawName) && rawName !== "当前位置";
    const cachedGeoItem = isFixedNamedLocation ? null : readGeoCache(geoLocationParam);
    const shouldFetchGeo = !isFixedNamedLocation && !cachedGeoItem;

    const legacyHost = isLegacyPublicHost(host);
    const reqToken = hasToken ? token : "";
    const reqKey = hasToken ? "" : (hasKey ? key : "");
    const nowReq = createQWeatherRequest(`${weatherBase}/current/${coordPath}?${commonQuery}`, reqToken, reqKey);
    const hourlyReq = createQWeatherRequest(`${weatherBase}/hourly/${coordPath}?hours=24&${commonQuery}`, reqToken, reqKey);
    const dailyReq = createQWeatherRequest(`${weatherBase}/daily/${coordPath}?days=7&${commonQuery}`, reqToken, reqKey);

    // 若 401/403 或旧域名 404 返回空体/HTML 导致 JSON 解析抛错，仍交由 checkApiResponse 统一升级为 fatalConfigError。
    const loadWeatherJson = (req) => req.loadJSON().catch((err) => {
        const status = req && req.response && typeof req.response.statusCode === "number"
            ? String(req.response.statusCode)
            : "";
        if (status === "401" || status === "403" || (legacyHost && status === "404")) {
            return { __loadError: err };
        }
        throw err;
    });

    const [nowRaw, hourlyRaw, dailyRaw, geoRaw] = await Promise.all([
        loadWeatherJson(nowReq),
        loadWeatherJson(hourlyReq),
        loadWeatherJson(dailyReq),
        shouldFetchGeo
            ? createQWeatherRequest(geoUrl, reqToken, reqKey).loadJSON().catch(() => null)
            : Promise.resolve(null),
    ]);

    const checkApiResponse = (raw, req, label, checkField) => {
        const errInfo = extractQWeatherErrorInfo(raw, req);
        const httpStatus = errInfo.httpStatus;
        const code = errInfo.status || (httpStatus && httpStatus !== "200" ? httpStatus : "");
        const isHttpError = Boolean(httpStatus && httpStatus !== "200");
        const hasErrorPayload = Boolean(raw && (raw.error || raw.__loadError));
        const isAuthCode = code === "401" || code === "403" || httpStatus === "401" || httpStatus === "403";
        const isLegacyNotFound = legacyHost && (code === "404" || httpStatus === "404");

        if (isAuthCode || isLegacyNotFound) {
            const authCode = isAuthCode
                ? ((code === "401" || code === "403") ? code : httpStatus)
                : "404";
            const err = fatalConfigError(`和风 ${label} 接口鉴权失败(code=${authCode})`);
            err.qweatherError = {
                status: authCode,
                type: errInfo.type,
                title: errInfo.title,
                detail: errInfo.detail,
            };
            throw err;
        }
        if (!raw || isHttpError || hasErrorPayload || !checkField(raw)) {
            throw new Error(`和风 ${label} 接口不可用(code=${code || "unknown"})`);
        }
    };

    checkApiResponse(nowRaw, nowReq, "current", r => Number.isFinite(extractTempValue(r.temperature)));
    checkApiResponse(hourlyRaw, hourlyReq, "hourly", r => Array.isArray(r.hours) && r.hours.length > 0);
    checkApiResponse(dailyRaw, dailyReq, "daily", r => Array.isArray(r.days) && r.days.length > 0);

    let geoItem = cachedGeoItem;
    let geoName = "";
    if (
        !geoItem &&
        geoRaw &&
        String(geoRaw.code) === "200" &&
        Array.isArray(geoRaw.location) &&
        geoRaw.location.length > 0
    ) {
        geoItem = geoRaw.location[0];
        writeGeoCache(geoLocationParam, geoItem);
    }
    if (geoItem) {
        geoName = pickGeoLocationName(geoItem, locationGranularity);
    }
    const reverseName = String(location.reverseName || rawName || "").trim();
    const fallbackName = String(location.fallbackName || "").trim();
    let finalName = rawName;
    if (location.fromGPS || location.fromLastLocation) {
        finalName = resolveDisplayLocationName({
            geoItem,
            geoName,
            reverseName,
            fallbackName,
            granularity: locationGranularity,
            showLocationSuffix,
        });
    } else if (!finalName || finalName === "当前位置") {
        finalName = resolveDisplayLocationName({
            geoItem,
            geoName,
            reverseName: "",
            fallbackName: fallbackName || finalName,
            granularity: locationGranularity,
            showLocationSuffix,
        });
    }

    const locationMatchesSuffix = typeof location.showLocationSuffix === "boolean"
        ? location.showLocationSuffix === showLocationSuffix
        : !showLocationSuffix;
    const locationMatchesGranularity = (
        location.nameMatchesGranularity === true ||
        Boolean(location.granularity && location.granularity === locationGranularity)
    ) && locationMatchesSuffix;
    const nameMatchesCurrentGranularity = Boolean(
        finalName &&
        finalName !== "当前位置" &&
        (
            geoName ||
            location.hasFreshName ||
            locationMatchesGranularity ||
            (!location.fromGPS && !location.fromLastLocation)
        )
    );

    if ((location.fromGPS || location.fromLastLocation) && nameMatchesCurrentGranularity) {
        writeJsonFile(LAST_LOCATION_FILENAME, {
            latitude: location.latitude,
            longitude: location.longitude,
            name: String(finalName),
            granularity: locationGranularity,
            showLocationSuffix,
            timestamp: Date.now(),
        });
    }

    const hourlyList = hourlyRaw.hours.slice(0, 24);
    const dailyList = dailyRaw.days.slice(0, 8);

    const currentTemp = Math.round(extractTempValue(nowRaw.temperature));
    const nowCondObj = nowRaw.condition && typeof nowRaw.condition === "object" ? nowRaw.condition : {};
    const currentCondition = resolveQWeatherV1Condition(nowRaw);

    const hourlyTemps = hourlyList.map(item => {
        const val = extractTempValue(item && item.temperature);
        return Number.isFinite(val) ? Math.round(val) : currentTemp;
    });
    const hourlyConds = hourlyList.map(item => resolveQWeatherV1Condition(item));
    const hourlyTimes = hourlyList.map(item => (item && typeof item.forecastTime === "string" ? item.forecastTime : ""));
    const firstParsed = parseIsoLocalTime(hourlyTimes[0]);
    const startHour = firstParsed ? firstParsed.hour : new Date().getHours();

    const dailyData = dailyList.map((item, i) => {
        const src = item && typeof item === "object" ? item : {};
        const dayPart = (src.daytime && src.daytime.condition)
            ? src.daytime
            : ((src.nighttime && src.nighttime.condition) ? src.nighttime : (src.daytime || src.nighttime || {}));
        const astroObj = src.astro && typeof src.astro === "object" ? src.astro : {};
        const fxDate = extractIsoLocalDate(
            src.forecastStartTime ||
            (src.daytime && src.daytime.forecastStartTime) ||
            (src.nighttime && src.nighttime.forecastStartTime) ||
            astroObj.sunrise ||
            astroObj.sunset
        );
        const topHigh = extractTempValue(src.temperatureMax);
        const fallbackDayHigh = extractTempValue(dayPart && dayPart.temperatureMax);
        const highVal = Number.isFinite(topHigh) ? topHigh : fallbackDayHigh;

        const topLow = extractTempValue(src.temperatureMin);
        const nightLow = extractTempValue(src.nighttime && src.nighttime.temperatureMin);
        const dayLow = extractTempValue(dayPart && dayPart.temperatureMin);
        const lowVal = Number.isFinite(topLow)
            ? topLow
            : (Number.isFinite(nightLow) ? nightLow : dayLow);

        return {
            day: i === 0 ? "今天" : formatWeekday(fxDate),
            fxDate,
            sunrise: extractIsoLocalHHMM(astroObj.sunrise),
            sunset: extractIsoLocalHHMM(astroObj.sunset),
            cond: resolveQWeatherV1Condition(dayPart),
            high: Number.isFinite(highVal) ? Math.round(highVal) : NaN,
            low: Number.isFinite(lowVal) ? Math.round(lowVal) : NaN,
        };
    });

    const fallbackHigh = hourlyTemps.length ? Math.max(...hourlyTemps) : currentTemp;
    const fallbackLow = hourlyTemps.length ? Math.min(...hourlyTemps) : currentTemp;
    const todayHigh = dailyData.length && Number.isFinite(dailyData[0].high) ? dailyData[0].high : fallbackHigh;
    const todayLow = dailyData.length && Number.isFinite(dailyData[0].low) ? dailyData[0].low : fallbackLow;

    return {
        location: String(finalName || CONFIG.location.name),
        conditionText: (typeof nowCondObj.text === "string" && nowCondObj.text.trim())
            ? nowCondObj.text.trim()
            : conditionToZhByCond(currentCondition),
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
        locationGranularityMatched: nameMatchesCurrentGranularity,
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
            scriptTimer = Timer.schedule(Math.max(1, Math.round((Number(timeoutSeconds) || 0) * 1000)), false, onTimeout);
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
async function resolveLocation(options = {}) {
    const opts = options && typeof options === "object" ? options : {};
    const userSettings = readUserSettings();
    const locationGranularity = normalizeLocationGranularity(
        opts.locationGranularity !== undefined
            ? opts.locationGranularity
            : userSettings.locationGranularity
    );
    const showLocationSuffix = typeof opts.showLocationSuffix === "boolean"
        ? opts.showLocationSuffix
        : userSettings.showLocationSuffix;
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
            if (locationGranularity === "district" && typeof Location.setAccuracyToKilometer === "function") {
                Location.setAccuracyToKilometer();
            } else if (typeof Location.setAccuracyToThreeKilometers === "function") {
                Location.setAccuracyToThreeKilometers();
            }
            const loc = await getCurrentLocationWithTimeout(LOCATION_TIMEOUT_SECONDS);
            if (loc && Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) {
                let rawReverseName = "";
                if (typeof Location.reverseGeocode === "function") {
                    try {
                        const geocode = await Location.reverseGeocode(loc.latitude, loc.longitude, "zh_cn");
                        if (geocode && geocode.length > 0) {
                            rawReverseName = pickReverseGeocodeName(geocode[0], locationGranularity);
                        }
                    } catch (_) {}
                }

                const prev = readJsonFile(LAST_LOCATION_FILENAME);
                const prevGranularity = prev && typeof prev.granularity === "string" ? prev.granularity : "";
                const prevSuffixMatched = Boolean(
                    prev &&
                    typeof prev.showLocationSuffix === "boolean" &&
                    prev.showLocationSuffix === showLocationSuffix
                );
                const prevMatchesGranularity = Boolean(
                    prev &&
                    prevGranularity &&
                    prevGranularity === locationGranularity &&
                    prevSuffixMatched
                );
                const prevName = prev && prevMatchesGranularity && prev.name ? String(prev.name).trim() : "";
                const reverseName = String(rawReverseName || "").trim();
                const freshName = reverseName
                    ? (showLocationSuffix ? reverseName : stripLocationSuffix(reverseName))
                    : "";
                const hasFreshName = Boolean(freshName);
                const nameMatchesGranularity = hasFreshName || Boolean(prevName && prevMatchesGranularity);
                if (hasFreshName) {
                    writeJsonFile(LAST_LOCATION_FILENAME, {
                        name: freshName,
                        granularity: locationGranularity,
                        showLocationSuffix,
                        latitude: loc.latitude,
                        longitude: loc.longitude,
                        timestamp: Date.now(),
                    });
                }

                return {
                    name: freshName,
                    reverseName,
                    fallbackName: prevName,
                    hasFreshName,
                    granularity: hasFreshName ? locationGranularity : (prevMatchesGranularity ? prevGranularity : ""),
                    showLocationSuffix: hasFreshName ? showLocationSuffix : (prevMatchesGranularity ? prev.showLocationSuffix : null),
                    nameMatchesGranularity,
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
        const lastGranularity = typeof lastLoc.granularity === "string" ? lastLoc.granularity : "";
        const lastSuffixMatched = typeof lastLoc.showLocationSuffix === "boolean" &&
            lastLoc.showLocationSuffix === showLocationSuffix;
        const lastName = String(lastLoc.name || "").trim();
        const nameMatchesGranularity = Boolean(
            lastName &&
            lastGranularity &&
            lastGranularity === locationGranularity &&
            lastSuffixMatched
        );
        return {
            name: nameMatchesGranularity ? lastName : "",
            reverseName: nameMatchesGranularity ? lastName : "",
            fallbackName: lastName || String(fallback.name),
            granularity: lastGranularity,
            showLocationSuffix: typeof lastLoc.showLocationSuffix === "boolean" ? lastLoc.showLocationSuffix : null,
            nameMatchesGranularity,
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

// 写入本地天气缓存文件（含位置隔离键 locationKey、定位粒度 locationGranularity 与地名后缀开关 showLocationSuffix）。
function writeCache(data, locationKey = "", locationGranularity = "", showLocationSuffix = undefined) {
    const payload = {
        timestamp: Date.now(),
        hourKey: getHourKey(new Date()),
        locationKey: String(locationKey || ""),
        locationGranularity: locationGranularity ? normalizeLocationGranularity(locationGranularity) : "",
        showLocationSuffix: typeof showLocationSuffix === "boolean" ? showLocationSuffix : null,
        data,
    };
    writeJsonFile(CACHE_FILENAME, payload);
}

// 读取 GeoAPI 24h 同坐标单条缓存。
function readGeoCache(locationKey) {
    const key = String(locationKey || "").trim();
    if (!key) return null;
    const cached = readJsonFile(GEO_CACHE_FILENAME);
    if (!cached || typeof cached !== "object") return null;
    if (String(cached.locationKey || "").trim() !== key) return null;
    const ts = Number(cached.timestamp);
    if (!Number.isFinite(ts) || ts <= 0) return null;
    const ageMs = Date.now() - ts;
    if (ageMs < 0 || ageMs >= GEO_CACHE_TTL_MS) return null;
    const item = cached.geoItem;
    if (!item || typeof item !== "object") return null;
    if (!item.name && !item.adm2 && !item.adm1) return null;
    return {
        name: String(item.name || ""),
        adm2: String(item.adm2 || ""),
        adm1: String(item.adm1 || ""),
        country: String(item.country || ""),
    };
}

// 写入 GeoAPI 单条缓存（坐标变化直接覆盖）。
function writeGeoCache(locationKey, geoItem) {
    const key = String(locationKey || "").trim();
    if (!key || !geoItem || typeof geoItem !== "object") return;
    writeJsonFile(GEO_CACHE_FILENAME, {
        locationKey: key,
        geoItem: {
            name: String(geoItem.name || ""),
            adm2: String(geoItem.adm2 || ""),
            adm1: String(geoItem.adm1 || ""),
            country: String(geoItem.country || ""),
        },
        timestamp: Date.now(),
    });
}

// 仅清除天气数据缓存（保留背景纹理、用户设置、历史定位坐标与 Keychain 凭据）。
function clearWeatherCache() {
    if (typeof FileManager === "undefined") return false;
    try {
        const fm = FileManager.local();
        const fullPath = fm.joinPath(fm.documentsDirectory(), CACHE_FILENAME);
        if (fm.fileExists(fullPath) && typeof fm.remove === "function") {
            fm.remove(fullPath);
            return true;
        }
    } catch (_) {}
    return false;
}

// 清除天气数据缓存、GeoAPI 缓存与全部纸纹背景缓存（保留用户设置、历史定位与 Keychain 凭据）。
function clearWidgetCaches() {
    const removedFiles = [];
    const errors = [];
    if (typeof FileManager === "undefined") {
        return { removedCount: 0, removedFiles, errors };
    }
    try {
        const fm = FileManager.local();
        const dir = fm.documentsDirectory();
        const tryRemove = (name) => {
            const fullPath = fm.joinPath(dir, name);
            try {
                if (fm.fileExists(fullPath) && typeof fm.remove === "function") {
                    fm.remove(fullPath);
                    removedFiles.push(name);
                }
            } catch (err) {
                errors.push({ file: name, error: String((err && err.message) || err) });
            }
        };

        tryRemove(CACHE_FILENAME);
        tryRemove(GEO_CACHE_FILENAME);

        if (typeof fm.listContents === "function") {
            const entries = fm.listContents(dir);
            if (Array.isArray(entries)) {
                // 仅清理 weather-widget-bg-v*.png 背景图缓存，设置与定位等 .json 文件天然不受影响
                for (const entry of entries) {
                    const name = String(entry || "");
                    if (name.startsWith("weather-widget-bg-v") && name.endsWith(".png")) {
                        tryRemove(name);
                    }
                }
            }
        }
    } catch (err) {
        errors.push({ file: "*", error: String((err && err.message) || err) });
    }
    return {
        removedCount: removedFiles.length,
        removedFiles,
        errors,
    };
}

// 计算下一次 WidgetKit 建议刷新时间（用于 widget.refreshAfterDate）。
function computeNextRefreshDate(cacheMode, nowMs = Date.now()) {
    const baseMs = Number.isFinite(Number(nowMs)) ? Number(nowMs) : Date.now();
    if (cacheMode === "hourly") {
        const nextHour = new Date(baseMs);
        nextHour.setMinutes(0, 0, 0);
        return new Date(nextHour.getTime() + 60 * 60 * 1000 + 60 * 1000);
    }
    const mins = Math.max(1, Number.isFinite(Number(CONFIG.cacheMinutes)) ? Number(CONFIG.cacheMinutes) : 20);
    return new Date(baseMs + mins * 60 * 1000);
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
    const trimmed = hhmm.trim();
    const m = trimmed.match(/^(\d{1,2}):(\d{2})$/);
    if (m) {
        const hour = parseInt(m[1], 10);
        const minute = parseInt(m[2], 10);
        if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
        return hour * 60 + minute;
    }
    const parsedIso = parseIsoLocalTime(trimmed);
    return parsedIso ? parsedIso.totalMinutes : null;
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
    return (
        cond === "light_rain" ||
        cond === "rain" ||
        cond === "heavy_rain" ||
        cond === "thunder" ||
        cond === "thunder_hail" ||
        cond === "sleet" ||
        cond === "light_snow" ||
        cond === "snow" ||
        cond === "heavy_snow"
    );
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

// 内部天气类型 -> 中文文案（16 类全覆盖）。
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
        case "light_rain":
            return "小雨";
        case "rain":
            return "雨";
        case "heavy_rain":
            return "大雨";
        case "thunder":
            return "雷阵雨";
        case "thunder_hail":
            return "雷雨冰雹";
        case "sleet":
            return "雨夹雪";
        case "light_snow":
            return "小雪";
        case "snow":
            return "雪";
        case "heavy_snow":
            return "大雪";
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

// 和风天气码/文案/风速映射到组件 16 类内部天气类型（涵盖 100-999 全编码段、雨雪分级与强风升级）。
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
    } else if (numCode === 304) {
        base = "thunder_hail";
    } else if (numCode === 302 || numCode === 303) {
        base = "thunder";
    } else if (numCode === 313 || numCode === 404 || numCode === 405 || numCode === 406 || numCode === 456) {
        base = "sleet";
    } else if (
        numCode === 301 ||
        numCode === 307 ||
        numCode === 308 ||
        numCode === 310 ||
        numCode === 311 ||
        numCode === 312 ||
        numCode === 315 ||
        numCode === 316 ||
        numCode === 317 ||
        numCode === 318
    ) {
        base = "heavy_rain";
    } else if (numCode === 300 || numCode === 305 || numCode === 309) {
        base = "light_rain";
    } else if (numCode >= 300 && numCode <= 399) {
        base = "rain";
    } else if (numCode === 402 || numCode === 403 || numCode === 409 || numCode === 410) {
        base = "heavy_snow";
    } else if (numCode === 400 || numCode === 407) {
        base = "light_snow";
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
        if (/雷/.test(desc) && /冰雹/.test(desc)) base = "thunder_hail";
        else if (/雷/.test(desc)) base = "thunder";
        else if (/(雨夹雪|冻雨)/.test(desc)) base = "sleet";
        else if (/(大到暴雨|大暴雨|特大暴雨|极端降雨|强阵雨|暴雨|大雨|中到大雨)/.test(desc)) base = "heavy_rain";
        else if (/(毛毛雨|细雨|小雨|阵雨)/.test(desc) && !/小到中雨/.test(desc)) base = "light_rain";
        else if (/雨/.test(desc)) base = "rain";
        else if (/(大到暴雪|暴雪|大雪|中到大雪)/.test(desc)) base = "heavy_snow";
        else if (/(小雪|阵雪)/.test(desc) && !/小到中雪/.test(desc)) base = "light_snow";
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

// 规范化小时温度数组长度与数值格式（防止 null/非数值污染导致 NaN）。
function normalizeHourlyTemps(hourlyTemps, length, fallbackTemp) {
    const isValidNumeric = (val) => {
        if (val === null || val === undefined || typeof val === "boolean") return false;
        if (typeof val === "string" && val.trim() === "") return false;
        return Number.isFinite(Number(val));
    };
    const fill = isValidNumeric(fallbackTemp) ? Math.round(Number(fallbackTemp)) : SAMPLE_DATA.currentTemp;
    if (!Array.isArray(hourlyTemps) || hourlyTemps.length < length) {
        return Array.from({ length }, () => fill);
    }
    return hourlyTemps.slice(0, length).map(v => (isValidNumeric(v) ? Math.round(Number(v)) : fill));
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

// ===== 温度单位换算（不修改缓存中的摄氏度原始对象） =====
function convertTempValue(value, unit = "C") {
    if (value === null || value === undefined || typeof value === "boolean") return value;
    if (typeof value === "string" && value.trim() === "") return value;
    const num = Number(value);
    if (!Number.isFinite(num)) return value;
    if (String(unit || "C").toUpperCase() === "F") {
        return Math.round((num * 9) / 5 + 32);
    }
    return Math.round(num);
}

function applyTempUnitToWeatherData(weather, unit = "C") {
    if (!weather || typeof weather !== "object") return weather;
    const targetUnit = String(unit || "C").toUpperCase() === "F" ? "F" : "C";
    if (targetUnit === "C") {
        return weather;
    }

    const cloned = { ...weather };
    cloned.currentTemp = convertTempValue(weather.currentTemp, "F");
    if (Object.prototype.hasOwnProperty.call(weather, "high")) {
        cloned.high = convertTempValue(weather.high, "F");
    }
    if (Object.prototype.hasOwnProperty.call(weather, "low")) {
        cloned.low = convertTempValue(weather.low, "F");
    }
    if (Array.isArray(weather.hourlyTemps)) {
        cloned.hourlyTemps = weather.hourlyTemps.map(v => convertTempValue(v, "F"));
    }
    if (Array.isArray(weather.daily)) {
        cloned.daily = weather.daily.map(item => {
            if (!item || typeof item !== "object") return item;
            const next = { ...item };
            for (const field of ["high", "low", "tempMax", "tempMin"]) {
                if (!Object.prototype.hasOwnProperty.call(item, field)) continue;
                const conv = convertTempValue(item[field], "F");
                if (Number.isFinite(conv)) {
                    next[field] = typeof item[field] === "string" ? String(conv) : conv;
                } else {
                    next[field] = item[field];
                }
            }
            return next;
        });
    }
    return cloned;
}

// ===== 渲染入口、预览与原生设置菜单 =====
function renderWeatherWidget(family, data, theme = THEME, enableTexture = CONFIG.enableSpeckleTexture, options = {}) {
    const activeTheme = theme || THEME;
    const opts = options && typeof options === "object" ? options : {};
    const fam = normalizeWidgetFamily(family);
    const displayData = opts.tempUnit ? applyTempUnitToWeatherData(data, opts.tempUnit) : data;
    const widget = new ListWidget();

    if (fam === "small") {
        const smallSize = getWidgetSize("small");
        if (opts.logMetrics) {
            console.log(
                `[weather-widget-qweather] platform=${smallSize.platform} family=${fam} size=${smallSize.w}x${smallSize.h}`
            );
        }
        buildSmallWidget(widget, displayData, activeTheme, enableTexture);
    } else {
        const isLarge = fam === "large" || fam === "extraLarge";
        const layout = applyMacContinuityLayout(
            getLayoutMetrics(fam),
            fam,
            Boolean(opts.macContinuityMode)
        );
        if (opts.logMetrics) {
            console.log(
                `[weather-widget-qweather] platform=${layout.platform} family=${fam} size=${layout.widgetWidth}x${layout.widgetHeight}`
            );
        }
        const effectiveWidth = Number.isFinite(layout.effectiveWidgetWidth) ? layout.effectiveWidgetWidth : layout.widgetWidth;
        const narrowScale = effectiveWidth < 338 ? clamp(effectiveWidth / 338, 0.72, 1) : 1;
        const effectiveMediumMode = normalizeMediumMode(opts.mediumMode, DEFAULT_USER_SETTINGS.mediumMode);
        applyWidgetBackground(widget, fam, layout, activeTheme, enableTexture);

        if (fam === "medium" && effectiveMediumMode === "daily") {
            const padV = layout.widgetHeight <= 144 ? 10 : 12;
            widget.setPadding(padV, 0, padV, 0);
            widget.spacing = 0;
            widget.addSpacer();
            const mainStack = widget.addStack();
            mainStack.layoutVertically();
            buildDaily(mainStack, displayData, layout, activeTheme, {
                mediumDailyMode: true,
                availableHeight: Math.max(80, layout.widgetHeight - padV * 2),
            });
            widget.addSpacer();
        } else {
            const effectivePadding = layout && layout.padding ? layout.padding : WIDGET_PADDING;
            widget.setPadding(
                effectivePadding.top,
                effectivePadding.left,
                effectivePadding.bottom,
                effectivePadding.right
            );

            const mainStack = widget.addStack();
            mainStack.layoutVertically();

            buildHeader(mainStack, displayData, isLarge, layout, activeTheme);
            mainStack.addSpacer(narrowScale < 1 ? Math.round((isLarge ? 16 : 10) * narrowScale) : (isLarge ? 16 : 10));
            buildTimeline(mainStack, displayData, isLarge, layout, activeTheme);

            if (isLarge) {
                mainStack.addSpacer(narrowScale < 1 ? Math.round(18 * narrowScale) : 18);
                buildDaily(mainStack, displayData, layout, activeTheme);
            }
        }
    }

    return widget;
}

async function presentWidgetPreview(widget, family) {
    if (!widget) return;
    const fam = normalizeWidgetFamily(family);
    if (fam === "small" && typeof widget.presentSmall === "function") {
        await widget.presentSmall();
    } else if (fam === "extraLarge" && typeof widget.presentExtraLarge === "function") {
        await widget.presentExtraLarge();
    } else if (fam === "large" && typeof widget.presentLarge === "function") {
        await widget.presentLarge();
    } else if (typeof widget.presentMedium === "function") {
        await widget.presentMedium();
    }
}

// ===== 设置模块按需加载器（桌面小组件模式零触碰） =====
const SETTINGS_MODULE_FILENAME = "WeatherWidgetSettings.js";
const SETTINGS_MODULE_API_VERSION = 1;
const SETTINGS_GITEE_REPO = "https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public";
const SETTINGS_GITHUB_RAW_BASE = "https://raw.githubusercontent.com/Kelvin-Link/interesting-weather-widget";
const SETTINGS_MIN_SCRIPT_LENGTH = 200;
const SETTINGS_REMOTE_TIMEOUT_SEC = 12;

let SETTINGS_REMOTE_REFRESH_ATTEMPTED = false;
let LAST_SETTINGS_LOAD_ERROR = null;

function getLocalSettingsModuleFilename() {
    const injected = typeof globalThis.__WEATHER_SETTINGS_FILENAME__ === "string"
        ? globalThis.__WEATHER_SETTINGS_FILENAME__.trim()
        : "";
    if (
        injected &&
        !injected.includes("/") &&
        !injected.includes("\\") &&
        !injected.includes("..") &&
        /\.js$/i.test(injected)
    ) {
        return injected;
    }
    return resolveBranchScopedFilename(SETTINGS_MODULE_FILENAME);
}

function createSettingsModuleDeps() {
    return {
        CONFIG,
        DEFAULT_USER_SETTINGS,
        THEME_PRESETS,
        TUNE,
        SAMPLE_DATA,
        QWEATHER_GUIDE_URL,
        QWEATHER_CONSOLE_URL,
        QWEATHER_DOCS_URL,
        makeColor,
        normalizeHexColor,
        hexToRgb,
        normalizeLocationGranularity,
        normalizeMediumMode,
        sanitizeUserSettings,
        readUserSettings,
        writeUserSettings,
        buildTheme,
        resolveActiveTheme,
        looksLikeJwtToken,
        buildCredentialState,
        resolveEffectiveCredentials,
        copyTextToPasteboard,
        probeQWeatherCredentials,
        applyRuntimeSecrets,
        persistAndApplyCredentials,
        clearStoredCredentials,
        clearWeatherCache,
        clearWidgetCaches,
        computeNextRefreshDate,
        isReliableLocationData,
        normalizeWidgetFamily,
        applyTempUnitToWeatherData,
        makeTempNumberImage,
        renderWeatherWidget,
        presentWidgetPreview,
    };
}

function evaluateCommonJsModule(code) {
    const mod = { exports: {} };
    const fn = new Function("module", "exports", code);
    fn(mod, mod.exports);
    return mod.exports;
}

function isCompatibleSettingsModule(rawMod) {
    return Boolean(
        rawMod &&
        typeof rawMod === "object" &&
        rawMod.SETTINGS_MODULE_API_VERSION === SETTINGS_MODULE_API_VERSION &&
        typeof rawMod.createSettingsModule === "function"
    );
}

// 远端设置模块校验：与 QWeatherLauncher.js 的 validateRemoteScript 保持双侧同步。
function validateRemoteSettingsCode(code, response) {
    if (response && typeof response.statusCode === "number" && response.statusCode !== 200) {
        throw new Error(`设置模块远端拉取失败（HTTP ${response.statusCode}）`);
    }
    if (response && response.headers && typeof response.headers === "object") {
        for (const [k, v] of Object.entries(response.headers)) {
            if (String(k).toLowerCase() === "content-type" && /text\/html/i.test(String(v || ""))) {
                throw new Error("设置模块远端返回了 HTML 页面而非脚本");
            }
        }
    }
    const trimmed = String(code || "").trim();
    if (!trimmed || trimmed.length < SETTINGS_MIN_SCRIPT_LENGTH) {
        throw new Error("设置模块远端脚本内容异常或过短");
    }
    if (trimmed.startsWith("<")) {
        throw new Error("设置模块远端返回内容疑似 HTML/XML，拒绝覆盖");
    }
    try {
        new Function(code);
    } catch (syntaxErr) {
        throw new Error(`设置模块语法预检失败：${String(syntaxErr && syntaxErr.message ? syntaxErr.message : syntaxErr)}`);
    }
    let rawMod;
    try {
        rawMod = evaluateCommonJsModule(code);
    } catch (evalErr) {
        throw new Error(`设置模块沙箱预检失败：${String(evalErr && evalErr.message ? evalErr.message : evalErr)}`);
    }
    if (!isCompatibleSettingsModule(rawMod)) {
        const gotVer = rawMod && typeof rawMod === "object" ? rawMod.SETTINGS_MODULE_API_VERSION : "unknown";
        throw new Error(`设置模块 API 版本不兼容（期望 v${SETTINGS_MODULE_API_VERSION}，实际 ${String(gotVer)}）`);
    }
    return rawMod;
}

function resolveSettingsModulePaths() {
    if (typeof FileManager === "undefined") return null;
    try {
        const fm = FileManager.local();
        const dir = fm.documentsDirectory();
        const localFilename = getLocalSettingsModuleFilename();
        return {
            fm,
            settingsPath: fm.joinPath(dir, localFilename),
            backupPath: fm.joinPath(dir, `${localFilename}.bak`),
        };
    } catch (_) {
        return null;
    }
}

function loadSettingsModuleFromLocalFile(filePath, fm) {
    if (!fm || !filePath || !fm.fileExists(filePath)) {
        return { status: "missing", rawMod: null, error: null };
    }
    try {
        const code = fm.readString(filePath);
        if (!code || !String(code).trim()) {
            return { status: "incompatible", rawMod: null, error: new Error("本地设置模块内容为空") };
        }
        const rawMod = evaluateCommonJsModule(code);
        if (!isCompatibleSettingsModule(rawMod)) {
            const gotVer = rawMod && typeof rawMod === "object" ? rawMod.SETTINGS_MODULE_API_VERSION : "unknown";
            return {
                status: "incompatible",
                rawMod: null,
                error: new Error(`本地设置模块版本不匹配（期望 v${SETTINGS_MODULE_API_VERSION}，实际 ${String(gotVer)}）`),
            };
        }
        return { status: "ok", rawMod, error: null };
    } catch (err) {
        return { status: "incompatible", rawMod: null, error: err };
    }
}

function loadSettingsModuleSync({ allowNodeRequire = true, allowImportModule = true } = {}) {
    // Tier 1: 本地 FileManager.local() CJS 沙箱加载（无缓存，解决 Local/iCloud 割裂）
    const paths = resolveSettingsModulePaths();
    if (paths) {
        const localRes = loadSettingsModuleFromLocalFile(paths.settingsPath, paths.fm);
        if (localRes.status === "ok") {
            return { status: "ok", rawMod: localRes.rawMod, source: "local_cjs", error: null };
        }
        if (localRes.status === "incompatible") {
            return { status: "incompatible", rawMod: null, source: "local_cjs", error: localRes.error };
        }
    }

    // Tier 2a: Node.js 同目录兄弟文件（仅在单测 / Node 环境且本地 Mock 未落盘时触发）
    if (allowNodeRequire && typeof process !== "undefined" && typeof require === "function") {
        try {
            const nodeMod = require("./" + SETTINGS_MODULE_FILENAME);
            if (isCompatibleSettingsModule(nodeMod)) {
                return { status: "ok", rawMod: nodeMod, source: "node_require", error: null };
            }
            return {
                status: "incompatible",
                rawMod: null,
                source: "node_require",
                error: new Error("Node 设置模块版本不匹配"),
            };
        } catch (_) {}
    }

    // Tier 2b: Scriptable importModule 兼容兜底（用户手工导入双文件至 iCloud 目录）
    if (allowImportModule && typeof importModule === "function") {
        const localModName = getLocalSettingsModuleFilename().replace(/\.js$/i, "");
        const candidates = localModName && localModName !== "WeatherWidgetSettings"
            ? [localModName, "WeatherWidgetSettings"]
            : ["WeatherWidgetSettings"];
        let incompatibleErr = null;
        for (const modName of candidates) {
            try {
                const imported = importModule(modName);
                if (isCompatibleSettingsModule(imported)) {
                    return { status: "ok", rawMod: imported, source: "import_module", error: null };
                }
                incompatibleErr = new Error("importModule 设置模块版本不匹配");
            } catch (_) {}
        }
        if (incompatibleErr) {
            return {
                status: "incompatible",
                rawMod: null,
                source: "import_module",
                error: incompatibleErr,
            };
        }
    }

    return { status: "missing", rawMod: null, source: "none", error: new Error("未找到本地设置模块") };
}

function encodeSettingsBranchPath(branchName) {
    return String(branchName || "main")
        .split("/")
        .filter(Boolean)
        .map(seg => encodeURIComponent(seg))
        .join("/");
}

function buildSettingsRawUrlFromBase(rawBase, branch, filename = SETTINGS_MODULE_FILENAME) {
    const base = String(rawBase || "").trim().replace(/\/+$/, "");
    if (!base) return "";
    const encodedBranch = encodeSettingsBranchPath(branch);
    if (/^https?:\/\/raw\.githubusercontent\.com\//i.test(base)) {
        return `${base}/${encodedBranch}/${filename}`;
    }
    const ghMatch = base.match(/^https?:\/\/(?:www\.)?github\.com\/([^/]+)\/([^/?#]+?)(?:\.git)?$/i);
    if (ghMatch) {
        return `https://raw.githubusercontent.com/${ghMatch[1]}/${ghMatch[2]}/${encodedBranch}/${filename}`;
    }
    if (/\/raw$/i.test(base)) {
        return `${base}/${encodedBranch}/${filename}`;
    }
    return `${base}/raw/${encodedBranch}/${filename}`;
}

function resolveSettingsRemoteUrls() {
    const branch = getRuntimeBranchName() || "main";
    const injectedRepo = typeof globalThis.__WEATHER_LAUNCH_REPO__ === "string"
        ? globalThis.__WEATHER_LAUNCH_REPO__.trim().replace(/\/+$/, "")
        : "";
    const injectedFallbackBase = typeof globalThis.__WEATHER_LAUNCH_FALLBACK_RAW_BASE__ === "string"
        ? globalThis.__WEATHER_LAUNCH_FALLBACK_RAW_BASE__.trim().replace(/\/+$/, "")
        : "";

    const candidates = [];
    const pushUnique = (url) => {
        if (url && !candidates.includes(url)) {
            candidates.push(url);
        }
    };

    if (injectedRepo) {
        pushUnique(buildSettingsRawUrlFromBase(injectedRepo, branch, SETTINGS_MODULE_FILENAME));
    }
    pushUnique(buildSettingsRawUrlFromBase(SETTINGS_GITEE_REPO, branch, SETTINGS_MODULE_FILENAME));
    if (injectedFallbackBase) {
        pushUnique(buildSettingsRawUrlFromBase(injectedFallbackBase, branch, SETTINGS_MODULE_FILENAME));
    }
    pushUnique(buildSettingsRawUrlFromBase(SETTINGS_GITHUB_RAW_BASE, branch, SETTINGS_MODULE_FILENAME));

    return candidates;
}

function resolveSettingsRemoteUrl() {
    const urls = resolveSettingsRemoteUrls();
    return urls[0] || "";
}

function appendCacheBuster(url) {
    const sep = String(url || "").includes("?") ? "&" : "?";
    return `${url}${sep}_t=${Date.now()}`;
}

async function downloadSettingsModuleFallback() {
    if (typeof Request === "undefined") {
        throw new Error("当前环境不支持网络下载设置模块");
    }
    const urls = resolveSettingsRemoteUrls();
    if (urls.length === 0) {
        throw new Error("未配置可用的设置模块远端地址");
    }
    const errors = [];
    let remoteCode = null;
    let validatedMod = null;

    for (const url of urls) {
        try {
            const req = new Request(appendCacheBuster(url));
            req.headers = { "Cache-Control": "no-cache" };
            req.timeoutInterval = SETTINGS_REMOTE_TIMEOUT_SEC;
            const code = await req.loadString();
            const mod = validateRemoteSettingsCode(code, req.response);
            remoteCode = code;
            validatedMod = mod;
            break;
        } catch (err) {
            const reason = String((err && err.message) || err);
            errors.push(`[${url}] ${reason}`);
        }
    }

    if (!validatedMod || remoteCode === null) {
        throw new Error(`设置模块所有远端源均下载失败：${errors.join("；")}`);
    }

    const paths = resolveSettingsModulePaths();
    if (paths) {
        const { fm, settingsPath, backupPath } = paths;
        const hasLocal = fm.fileExists(settingsPath);
        const localCode = hasLocal ? fm.readString(settingsPath) : "";
        if (hasLocal && localCode && localCode !== remoteCode) {
            fm.writeString(backupPath, localCode);
        }
        fm.writeString(settingsPath, remoteCode);
        // 重新从磁盘 CJS 沙箱加载，确保落盘内容完全可读且无缓存
        const reloaded = loadSettingsModuleFromLocalFile(settingsPath, fm);
        if (reloaded.status === "ok") {
            return reloaded.rawMod;
        }
    }
    return validatedMod;
}

function tryRollbackSettingsBackup() {
    const paths = resolveSettingsModulePaths();
    if (!paths) return null;
    const { fm, settingsPath, backupPath } = paths;
    const bakRes = loadSettingsModuleFromLocalFile(backupPath, fm);
    if (bakRes.status !== "ok") return null;
    try {
        const bakCode = fm.readString(backupPath);
        fm.writeString(settingsPath, bakCode);
    } catch (_) {}
    return bakRes.rawMod;
}

async function ensureSettingsModule({ allowRemoteFallback = true, forceRetry = false } = {}) {
    LAST_SETTINGS_LOAD_ERROR = null;
    const syncRes = loadSettingsModuleSync();
    if (syncRes.status === "ok" && syncRes.rawMod) {
        return syncRes.rawMod.createSettingsModule(createSettingsModuleDeps());
    }

    let lastError = syncRes.error;

    // Tier 3: 远端自愈下载（老启动器缺失或版本错配热刷新，单次运行最多尝试 1 次，除非显式 forceRetry）
    if (allowRemoteFallback && typeof Request !== "undefined" && (forceRetry || !SETTINGS_REMOTE_REFRESH_ATTEMPTED)) {
        SETTINGS_REMOTE_REFRESH_ATTEMPTED = true;
        try {
            const downloadedMod = await downloadSettingsModuleFallback();
            if (isCompatibleSettingsModule(downloadedMod)) {
                LAST_SETTINGS_LOAD_ERROR = null;
                return downloadedMod.createSettingsModule(createSettingsModuleDeps());
            }
        } catch (err) {
            lastError = err;
        }
    }

    // Tier 4: 尝试 .bak 回滚（仅当 .bak 合法且版本匹配）
    const bakMod = tryRollbackSettingsBackup();
    if (isCompatibleSettingsModule(bakMod)) {
        LAST_SETTINGS_LOAD_ERROR = null;
        return bakMod.createSettingsModule(createSettingsModuleDeps());
    }

    LAST_SETTINGS_LOAD_ERROR = lastError || null;
    if (lastError) {
        console.warn(`[weather-widget-qweather] 设置模块不可用：${String((lastError && lastError.message) || lastError)}`);
    }
    return null;
}

async function presentSettingsUnavailableFallback(opts = {}, loadError = LAST_SETTINGS_LOAD_ERROR) {
    const currentSettings = sanitizeUserSettings(opts.settings || readUserSettings());
    const currentData = opts.rawData || SAMPLE_DATA;
    const systemIsDark = Boolean(opts.systemIsDark);
    const fam = normalizeWidgetFamily(opts.family || "medium");

    if (typeof Alert === "undefined") {
        return { settings: currentSettings, data: currentData, cancelled: true, fallbackUsed: true };
    }

    const alert = new Alert();
    alert.title = "设置页暂不可用";
    const reason = loadError ? `\n原因：${String((loadError && loadError.message) || loadError)}` : "";
    alert.message = `设置模块尚未下载或版本不匹配，需要联网获取最新设置页。${reason}`;
    alert.addAction("重试下载设置页");
    alert.addAction("预览当前小组件");
    alert.addCancelAction("关闭");
    const idx = await alert.presentAlert();

    if (idx === 0) {
        const api = await ensureSettingsModule({ allowRemoteFallback: true, forceRetry: true });
        if (api) {
            return await api.presentSettingsMenu(opts);
        }
        return { settings: currentSettings, data: currentData, cancelled: true, fallbackUsed: true };
    }
    if (idx === 1) {
        const activeTheme = resolveActiveTheme(currentSettings, systemIsDark);
        const displayData = applyTempUnitToWeatherData(currentData, currentSettings.tempUnit);
        const widget = renderWeatherWidget(
            fam,
            displayData,
            activeTheme,
            currentSettings.enableSpeckleTexture,
            {
                macContinuityMode: currentSettings.macContinuityMode,
                mediumMode: resolveEffectiveMediumMode(currentSettings, opts.rawParam),
            }
        );
        widget.refreshAfterDate = computeNextRefreshDate(currentSettings.cacheMode);
        await presentWidgetPreview(widget, fam);
        return { settings: currentSettings, data: currentData, cancelled: false, fallbackUsed: true };
    }
    return { settings: currentSettings, data: currentData, cancelled: true, fallbackUsed: true };
}

function getSettingsApiSync() {
    const syncRes = loadSettingsModuleSync();
    if (syncRes.status !== "ok" || !syncRes.rawMod) {
        throw syncRes.error || new Error("WeatherWidgetSettings module is unavailable or incompatible");
    }
    return syncRes.rawMod.createSettingsModule(createSettingsModuleDeps());
}

// 搬迁设置 API 的惰性代理（桌面模式零触碰，Node 单测兼容）
function buildSettingsWebViewHtml(...callArgs) {
    return getSettingsApiSync().buildSettingsWebViewHtml(...callArgs);
}

async function presentSettingsMenuLegacyUITable(opts = {}) {
    const api = await ensureSettingsModule();
    if (!api) {
        return await presentSettingsUnavailableFallback(opts, LAST_SETTINGS_LOAD_ERROR);
    }
    return await api.presentSettingsMenuLegacyUITable(opts);
}

async function presentSettingsMenuWebView(opts = {}) {
    const api = await ensureSettingsModule();
    if (!api) {
        return await presentSettingsUnavailableFallback(opts, LAST_SETTINGS_LOAD_ERROR);
    }
    return await api.presentSettingsMenuWebView(opts);
}

async function presentSettingsMenu(opts = {}) {
    const api = await ensureSettingsModule();
    if (!api) {
        return await presentSettingsUnavailableFallback(opts, LAST_SETTINGS_LOAD_ERROR);
    }
    return await api.presentSettingsMenu(opts);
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
    const systemIsDark = detectDarkMode();
    IS_DARK_MODE = systemIsDark;
    let userSettings = readUserSettings();
    let activeTheme = resolveActiveTheme(userSettings, systemIsDark);
    THEME = activeTheme;

    const runsInWidget = typeof config !== "undefined" ? Boolean(config.runsInWidget) : false;
    const isNonInteractive = typeof config !== "undefined" && Boolean(config.runsInNotification || config.runsWithSiri);
    const rawParam = typeof args !== "undefined" ? args.widgetParameter : "";
    const rawFamily = (typeof config !== "undefined" && config.widgetFamily) || "medium";
    const family = normalizeWidgetFamily(rawFamily);

    let authStatus = "valid";
    let authErrorMessage = "";
    let onboardingMode = false;
    let rawData = null;

    try {
        try {
            applyRuntimeSecrets(CONFIG, rawParam);
        } catch (error) {
            if (runsInWidget || isNonInteractive) {
                const hintWidget = await presentCredentialSetup(error, {
                    family,
                    theme: activeTheme,
                    authStatus: "missing",
                });
                if (typeof Script !== "undefined") {
                    Script.complete();
                }
                return hintWidget;
            }
            authStatus = "missing";
            onboardingMode = true;
            rawData = prepareWeatherData(SAMPLE_DATA, "sample:onboarding_missing");
        }

        if (!onboardingMode) {
            try {
                rawData = await getWeatherData({
                    cacheMode: userSettings.cacheMode,
                    locationGranularity: userSettings.locationGranularity,
                    showLocationSuffix: userSettings.showLocationSuffix,
                });
            } catch (error) {
                if (isCredentialConfigError(error)) {
                    if (runsInWidget || isNonInteractive) {
                        const hintWidget = await presentCredentialSetup(error, {
                            family,
                            theme: activeTheme,
                            authStatus: "invalid",
                        });
                        if (typeof Script !== "undefined") {
                            Script.complete();
                        }
                        return hintWidget;
                    }
                    const codeMatch = String((error && error.message) || "").match(/code=(\d{3})/);
                    const qwErr = error && error.qweatherError && typeof error.qweatherError === "object"
                        ? error.qweatherError
                        : {};
                    authStatus = "invalid";
                    authErrorMessage = translateQWeatherCredentialError({
                        apiCode: qwErr.status || (codeMatch ? codeMatch[1] : ""),
                        host: CONFIG.qweatherApiHost,
                        error,
                        errorType: qwErr.type || "",
                        errorTitle: qwErr.title || "",
                        errorDetail: qwErr.detail || "",
                    });
                    onboardingMode = true;
                    rawData = prepareWeatherData(SAMPLE_DATA, "sample:onboarding_invalid");
                } else {
                    throw error;
                }
            }
        }

        const credentialState = buildCredentialState({
            configObj: CONFIG,
            authStatus,
            authErrorMessage,
            rawParam,
        });

        const canOpenSettingsMenu =
            !runsInWidget &&
            !isNonInteractive &&
            (typeof WebView !== "undefined" ||
                (typeof UITable !== "undefined" &&
                    typeof UITableRow !== "undefined" &&
                    typeof Alert !== "undefined"));

        if (canOpenSettingsMenu) {
            const menuResult = await presentSettingsMenu({
                family,
                rawData,
                systemIsDark,
                settings: userSettings,
                loadData: (opts) => getWeatherData(opts),
                credentialState,
                onboardingMode,
                rawParam,
            });
            if (menuResult && menuResult.settings) {
                userSettings = sanitizeUserSettings(menuResult.settings);
            } else {
                userSettings = readUserSettings();
            }
            if (menuResult && menuResult.data) {
                rawData = menuResult.data;
            }
            activeTheme = resolveActiveTheme(userSettings, systemIsDark);
            THEME = activeTheme;

            const effectiveMediumMode = resolveEffectiveMediumMode(userSettings, rawParam);
            const displayData = applyTempUnitToWeatherData(rawData, userSettings.tempUnit);
            const widget = renderWeatherWidget(
                family,
                displayData,
                activeTheme,
                userSettings.enableSpeckleTexture,
                {
                    logMetrics: isDevBranch(),
                    macContinuityMode: userSettings.macContinuityMode,
                    mediumMode: effectiveMediumMode,
                }
            );
            widget.refreshAfterDate = computeNextRefreshDate(userSettings.cacheMode);
            if (typeof Script !== "undefined") {
                Script.setWidget(widget);
                Script.complete();
            }
            return widget;
        }

        const effectiveMediumMode = resolveEffectiveMediumMode(userSettings, rawParam);
        const displayData = applyTempUnitToWeatherData(rawData, userSettings.tempUnit);
        const widget = renderWeatherWidget(
            family,
            displayData,
            activeTheme,
            userSettings.enableSpeckleTexture,
            {
                logMetrics: !runsInWidget || isDevBranch(),
                macContinuityMode: userSettings.macContinuityMode,
                mediumMode: effectiveMediumMode,
            }
        );
        widget.refreshAfterDate = computeNextRefreshDate(userSettings.cacheMode);

        if (!runsInWidget) {
            await presentWidgetPreview(widget, family);
        }

        if (typeof Script !== "undefined") {
            Script.setWidget(widget);
            Script.complete();
        }
        return widget;
    } catch (err) {
        const fallback = buildFatalFallbackWidget(err, activeTheme);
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
    QWEATHER_GUIDE_URL,
    QWEATHER_CONSOLE_URL,
    QWEATHER_DOCS_URL,
    CREDENTIALS_KEYCHAIN_KEY,
    GEO_CACHE_FILENAME,
    GEO_CACHE_TTL_MS,
    WIDGET_PADDING,
    TARGET_OUTER_SIDE_MARGIN,
    CACHE_FILENAME,
    LAST_LOCATION_FILENAME,
    SETTINGS_FILENAME,
    DEFAULT_USER_SETTINGS,
    THEME_PRESETS,
    LOCATION_TIMEOUT_SECONDS,
    BG_SPECKLE_VERSION,
    BG_PAPER_GRAIN_LIGHT,
    BG_PAPER_GRAIN_DARK,
    ENABLE_STATIC_SIZE_MAP,
    MAC_WIDGET_SIZE,
    TUNE,
    VALID_CONDITIONS,
    CONFIG,
    SAMPLE_DATA,
    IS_DEV_BRANCH,
    DEV_VERSION_TAG,
    normalizeHexColor,
    getSelectableThemeIds,
    normalizeLocationGranularity,
    sanitizeUserSettings,
    resolveBranchScopedFilename,
    getLocalSettingsFilename,
    readUserSettings,
    writeUserSettings,
    relativeLuminance,
    contrastRatio,
    rgbDistance,
    ensureHexMinContrast,
    resolveCustomRainColor,
    buildCustomTheme,
    buildTheme,
    resolveActiveTheme,
    detectDarkMode,
    normalizeWidgetFamily,
    detectDevicePlatform,
    computeDynamicWidgetSize,
    getWidgetSize,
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
    readStoredCredentials,
    writeStoredCredentials,
    clearStoredCredentials,
    maskHostForDisplay,
    maskSecretForDisplay,
    buildCredentialState,
    resolveEffectiveCredentials,
    extractQWeatherErrorInfo,
    translateQWeatherCredentialError,
    probeQWeatherCredentials,
    applyRuntimeSecrets,
    getRuntimeBranchName,
    isDevBranch,
    isCredentialConfigError,
    presentCredentialSetup,
    buildHeader,
    buildSmallWidget,
    makeTempNumberImage,
    makeTextImage,
    fitImageSize,
    getScreenScale,
    alignToScreenPixel,
    buildTimeline,
    applyMacContinuityLayout,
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
    drawDoubleStormCloud,
    drawCapsuleDropCentered,
    drawLightning,
    drawWindStream,
    drawWeatherIcon,
    makeWeatherIcon,
    getMainHeaderIconSize,
    makeMainConditionIcon,
    makeDailyConditionIcon,
    isLegacyPublicHost,
    resolveGeoEndpoint,
    pickGeoLocationName,
    pickReverseGeocodeName,
    stripLocationSuffix,
    isReverseNameMatchingGeoName,
    persistAndApplyCredentials,
    resolveDisplayLocationName,
    extractFiniteNumber,
    extractTempValue,
    convertQWeatherWindSpeedToKmh,
    formatCoordParam,
    resolveQWeatherV1Condition,
    extractIsoLocalDate,
    extractIsoLocalHHMM,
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
    readGeoCache,
    writeGeoCache,
    clearWeatherCache,
    clearWidgetCaches,
    computeNextRefreshDate,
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
    convertTempValue,
    applyTempUnitToWeatherData,
    normalizeMediumMode,
    isMediumModeToken,
    resolveEffectiveMediumMode,
    renderWeatherWidget,
    presentWidgetPreview,
    presentSettingsMenu,
    presentSettingsMenuLegacyUITable,
    presentSettingsMenuWebView,
    buildSettingsWebViewHtml,
    SETTINGS_MODULE_API_VERSION,
    SETTINGS_MODULE_FILENAME,
    SETTINGS_GITEE_REPO,
    SETTINGS_GITHUB_RAW_BASE,
    getLocalSettingsModuleFilename,
    resolveSettingsRemoteUrl,
    resolveSettingsRemoteUrls,
    downloadSettingsModuleFallback,
    ensureSettingsModule,
    presentSettingsUnavailableFallback,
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
    globalThis.__WEATHER_MAIN_PROMISE__ = main().catch((err) => {
        console.error("[WeatherWidgetQWeather] Unhandled error:", err);
        try {
            Script.setWidget(buildFatalFallbackWidget(err, THEME));
        } catch (_) {}
        try {
            Script.complete();
        } catch (_) {}
    });
}
