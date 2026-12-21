const QWEATHER_TOKEN = "";
const QWEATHER_KEY = "";
const QWEATHER_API_HOST = "";
const QWEATHER_SIGNUP_URL = "https://dev.qweather.com/docs/start/";
const QWEATHER_CONSOLE_URL = "https://console.qweather.com";
const QWEATHER_DOCS_URL = QWEATHER_SIGNUP_URL;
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

/* 静态机型尺寸对照表已屏蔽停用（保留作历史参考，运行期绝不查表）：
const IOS_WIDGET_SIZE_MAP = {
    "320x568": { small: 141, medium: 292, large: 311 },
    "375x667": { small: 148, medium: 321, large: 337 },
    "375x812": { small: 155, medium: 329, large: 345 },
    "390x844": { small: 158, medium: 338, large: 354 },
    "393x852": { small: 158, medium: 338, large: 354 },
    "402x874": { small: 162, medium: 352, large: 370 },
    "414x736": { small: 157, medium: 321, large: 337 },
    "414x896": { small: 169, medium: 360, large: 379 },
    "428x926": { small: 170, medium: 364, large: 382 },
    "430x932": { small: 170, medium: 364, large: 382 },
    "440x956": { small: 176, medium: 376, large: 394 },
    "744x1133": { small: 120, medium: 260, large: 260 },
    "768x1024": { small: 120, medium: 260, large: 260 },
    "810x1080": { small: 124, medium: 272, large: 272 },
    "820x1180": { small: 136, medium: 300, large: 300 },
    "834x1112": { small: 132, medium: 288, large: 288 },
    "834x1194": { small: 136, medium: 300, large: 300 },
    "834x1210": { small: 136, medium: 300, large: 300 },
    "954x1373": { small: 160, medium: 350, large: 350 },
    "970x1389": { small: 160, medium: 350, large: 350 },
    "1024x1366": { small: 160, medium: 356, large: 356 },
    "1032x1376": { small: 160, medium: 356, large: 356 },
    "1192x1590": { small: 188, medium: 412, large: 412 },
};
*/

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
        cacheMode,
        tempUnit,
        locationGranularity,
        showLocationSuffix,
    };
}

function readUserSettings() {
    return sanitizeUserSettings(readJsonFile(SETTINGS_FILENAME));
}

function writeUserSettings(settings) {
    const clean = sanitizeUserSettings(settings);
    writeJsonFile(SETTINGS_FILENAME, clean);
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

// ===== Keychain 凭据持久化、脱敏、剪贴板识别与连通性探测 =====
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

function maskHostForDisplay(host) {
    const norm = normalizeApiHost(String(host || ""));
    if (!norm) return "";
    const parts = norm.split(".");
    if (parts.length < 2) {
        if (norm.length <= 4) return "****";
        return `${norm.slice(0, 2)}***${norm.slice(-2)}`;
    }
    const head = parts[0];
    const tail = parts.slice(1).join(".");
    let maskedHead = "";
    if (head.length <= 3) {
        maskedHead = `${head.slice(0, 1)}***`;
    } else if (head.length <= 6) {
        maskedHead = `${head.slice(0, 2)}***${head.slice(-1)}`;
    } else {
        maskedHead = `${head.slice(0, 3)}***${head.slice(-3)}`;
    }
    return `${maskedHead}.${tail}`;
}

function maskSecretForDisplay(secret) {
    const s = String(secret || "").trim();
    if (!s) return "";
    if (s.length < 8) return "****";
    if (looksLikeJwtToken(s)) {
        return `${s.slice(0, 4)}****...****${s.slice(-4)}`;
    }
    return `${s.slice(0, 4)}****${s.slice(-4)}`;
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
        const parts = text.split("|").map(s => s.trim()).filter(s => s && !isBooleanString(s));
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
            const parts = rawParts.filter(p => !isBooleanString(p));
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

function parseCredentialsFromClipboardText(rawText) {
    const text = String(rawText || "").trim();
    const empty = {
        found: false,
        apiHost: "",
        apiKey: "",
        jwtToken: "",
        authType: "key",
        isLegacyHost: false,
    };
    if (!text) return empty;

    let apiHost = "";
    let apiKey = "";
    let jwtToken = "";

    // 1. JSON 对象优先
    if (text.startsWith("{") && text.endsWith("}")) {
        try {
            const parsed = JSON.parse(text);
            if (parsed && typeof parsed === "object") {
                apiHost = normalizeApiHost(String(parsed.apiHost || parsed.host || ""));
                apiKey = String(parsed.apiKey || parsed.key || "").trim();
                jwtToken = String(parsed.jwtToken || parsed.token || parsed.apiToken || "").trim();
            }
        } catch (_) {}
    }

    // 2. 单行结构化格式：host,key / host|key / host;key / KV
    const isSingleLine = !/[\r\n]/.test(text);
    if (!apiHost && !apiKey && !jwtToken && isSingleLine) {
        if (looksLikeRuntimeKv(text) || text.includes("|") || text.includes(",") || text.includes("，") || text.includes(";")) {
            const normalizedSep = looksLikeRuntimeKv(text) ? text : text.replace(/;/g, "|");
            const extracted = extractParamCredentials(normalizedSep);
            if (extracted.host || extracted.key || extracted.token) {
                apiHost = extracted.host;
                apiKey = extracted.key;
                jwtToken = extracted.token;
            }
        } else if (looksLikeJwtToken(text)) {
            jwtToken = text;
        } else if (looksLikeApiHost(text)) {
            apiHost = normalizeApiHost(text);
        } else if (/^[a-f0-9]{32}$/i.test(text) || (/^[A-Za-z0-9]{32}$/.test(text) && /[A-Za-z]/.test(text) && /\d/.test(text))) {
            apiKey = text;
        }
    }

    // 3. 大段网页/控制台杂乱文本正则提取
    if (!jwtToken) {
        const jwtMatch = text.match(/\beyJ[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\b/);
        if (jwtMatch) {
            jwtToken = jwtMatch[0];
        }
    }

    const httpPrefixRe = "https?:" + "\\/\\/";
    if (!apiHost) {
        const qweatherUrlRe = new RegExp(httpPrefixRe + "([a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.qweather(?:api)?\\.com)(?:\\/[^\\s\"'<>]*)?", "i");
        const qweatherUrlMatch = text.match(qweatherUrlRe);
        if (qweatherUrlMatch) {
            apiHost = normalizeApiHost(qweatherUrlMatch[1]);
        } else {
            const qweatherHostMatch = text.match(/\b([a-z0-9-]+(?:\.[a-z0-9-]+)*\.qweatherapi\.com|(?:dev)?api\.qweather\.com)\b/i);
            if (qweatherHostMatch) {
                apiHost = normalizeApiHost(qweatherHostMatch[1]);
            } else {
                const labeledHostRe = new RegExp("(?:API\\s*Host|Host|域名)\\s*[:：=]\\s*(" + httpPrefixRe + "[^\\s,;\"'<>]+|[a-z0-9.-]+\\.[a-z]{2,}(?:\\/[^\\s,;\"'<>]*)?)", "i");
                const labeledHostMatch = text.match(labeledHostRe);
                if (labeledHostMatch && looksLikeApiHost(labeledHostMatch[1])) {
                    apiHost = normalizeApiHost(labeledHostMatch[1]);
                }
            }
        }
    }

    if (!apiKey) {
        const stripUrlRe = new RegExp(httpPrefixRe + "[^\\s\"'<>]+", "gi");
        const stripped = text
            .replace(/\beyJ[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\.[A-Za-z0-9_-]{4,}\b/g, " ")
            .replace(stripUrlRe, " ");
        const labeledKeyMatch = stripped.match(/(?:API\s*Key|Key|密钥|凭据)\s*[:：=]\s*([A-Za-z0-9]{32})\b/i);
        if (labeledKeyMatch) {
            apiKey = labeledKeyMatch[1];
        } else {
            const hex32Match = stripped.match(/\b([a-f0-9]{32})\b/i);
            if (hex32Match) {
                apiKey = hex32Match[1];
            } else {
                const alnumMatches = stripped.match(/\b[A-Za-z0-9]{32}\b/g) || [];
                const candidate = alnumMatches.find(tokenCandidate => /[A-Za-z]/.test(tokenCandidate) && /\d/.test(tokenCandidate));
                if (candidate) {
                    apiKey = candidate;
                }
            }
        }
    }

    if (apiKey && looksLikeJwtToken(apiKey)) {
        if (!jwtToken) jwtToken = apiKey;
        apiKey = "";
    }

    const authType = (!apiKey && Boolean(jwtToken)) ? "token" : "key";
    return {
        found: Boolean(apiHost || apiKey || jwtToken),
        apiHost,
        apiKey,
        jwtToken,
        authType,
        isLegacyHost: isLegacyPublicHost(apiHost),
    };
}

function translateQWeatherCredentialError({ statusCode, apiCode, host, error } = {}) {
    const codeStr = String(apiCode || statusCode || "").trim();
    const errMsg = String((error && error.message) || error || "");
    const normHost = normalizeApiHost(String(host || ""));
    const legacy = isLegacyPublicHost(normHost);

    if (legacy && (codeStr === "401" || codeStr === "403" || codeStr === "404" || /timeout|timed out|network|connect|cannot find host/i.test(errMsg))) {
        return "检测到旧公共域名（devapi.qweather.com / api.qweather.com）不可用，和风已停用旧公共域名，请改用控制台专属 *.qweatherapi.com 域名。";
    }
    if (codeStr === "401") {
        return "认证失败（401）：API Key 或 JWT Token 无效，或认证模式不匹配（请检查是否误将 JWT 填到 API Key）。";
    }
    if (codeStr === "403") {
        return "无权限访问（403）：项目可能未启用免费天气 API，或 API Host 与 Key 不属于同一项目。";
    }
    if (codeStr === "402") {
        return "额度已耗尽或账户欠费（402）：当日免费调用额度已用完，请前往和风控制台查看额度。";
    }
    if (codeStr === "429") {
        return "请求过于频繁（429）：触发限流保护，请稍后再试。";
    }
    if (codeStr === "404") {
        return "接口地址不存在（404）：通常是 API Host 填写有误或残留多余路径，请核对控制台专属域名。";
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

    const suffix = mode === "token" ? "" : `&key=${encodeURIComponent(key)}`;
    const probeUrl = "https:" + "//" + host + `/v7/weather/now?location=101010100&lang=zh-hans&unit=m${suffix}`;
    const req = createQWeatherRequest(probeUrl, mode === "token" ? token : "", mode === "token" ? "" : key);
    req.timeoutInterval = 10;

    try {
        const raw = await req.loadJSON();
        const statusCode = req.response && typeof req.response.statusCode === "number"
            ? req.response.statusCode
            : null;
        const apiCode = raw && raw.code ? String(raw.code) : "";
        if (raw && apiCode === "200" && raw.now) {
            return {
                ok: true,
                apiHost: host,
                apiKey: mode === "token" ? "" : key,
                jwtToken: mode === "token" ? token : "",
                authType: mode,
                isLegacyHost: isLegacyPublicHost(host),
            };
        }
        const errorCode = apiCode || (statusCode ? String(statusCode) : "INVALID_RESPONSE");
        return {
            ok: false,
            errorCode,
            message: translateQWeatherCredentialError({ statusCode, apiCode, host }),
            detail: raw && raw.error && raw.error.detail ? String(raw.error.detail) : "",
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
        kvParams: { ...RUNTIME_KV_PARAMS },
        isDarkMode: IS_DARK_MODE,
        platform: detectDevicePlatform(),
    };
}

const KNOWN_RUNTIME_KV_RE = /(?:^|[;&,，])\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken|padding|pad)\s*=/i;
const RUNTIME_KV_COMMA_SPLIT_RE = /[,，](?=\s*(?:branch|b|host|key|token|mac|m|payload|apihost|apikey|apitoken|padding|pad)\s*=)/i;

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
                ? "1. 当前 API Key / Token 或 Host 鉴权失败（401/403）"
                : "1. 点击本卡片进入 Scriptable 设置页"
        );
        step1.textColor = activeTheme.textSecondary;
        step1.font = Font.mediumSystemFont(fam === "large" ? 14 : 12.5);
        step1.lineLimit = 2;

        hintWidget.addSpacer(4);

        const step2 = hintWidget.addText(
            isInvalid
                ? "2. 点击本卡片打开设置页，更新并测试新凭据即可恢复"
                : "2. 填入和风专属 API Host 与 API Key（支持剪贴板一键识别）"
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

// [已废弃] 保留向后兼容导出，主流程不再弹阻塞 Alert。
async function confirmOpenSignup(message) {
    if (typeof Alert === "undefined") return false;
    const alert = new Alert();
    alert.title = "未配置和风天气凭据";
    alert.message = String(message || "请先配置和风天气凭据");
    alert.addAction("去查看文档");
    alert.addCancelAction("取消");
    const idx = await alert.presentAlert();
    return idx === 0;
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
        debugDevice.lineLimit = 1;

        const debugSize = meta.addText(getRuntimeSizeLine());
        debugSize.font = Font.mediumSystemFont(cityFontSize);
        debugSize.textColor = activeTheme.textSecondary;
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
        barWidth: safeRenderedBarWidth * 2,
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
        barWidth: renderedBarWidth * 2,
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

// 渲染 large 组件底部 7 日居中预报区（完整保留 41cf85b 排版结构）。
function buildDaily(container, weather, layout, theme = THEME) {
    const activeTheme = theme || THEME;
    const source = Array.isArray(weather.daily) ? weather.daily.slice(0, 8) : [];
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

    const scale = clamp((Math.min(...colWidths) / designColWidth) * narrowScale, 0.70, 1.18);
    const dayFont = Math.round(TUNE.daily.dayFontBase * scale);
    const hiFont = Math.round(TUNE.daily.hiFontBase * scale * 1.12);
    const lowFont = Math.round(TUNE.daily.lowFontBase * scale);
    const iconW = Math.min(colWidth, Math.round(TUNE.daily.iconWBase * scale));
    const iconH = Math.round(TUNE.daily.iconHBase * (iconW / TUNE.daily.iconWBase));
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
    // 画布已按 2x 像素尺寸建立，关闭 respectScreenScale 避免 3x 屏 6x 双重光栅化
    ctx.respectScreenScale = false;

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
    const baseHour = Number.isFinite(Number(startHour))
        ? ((Number(startHour) % 24) + 24) % 24
        : new Date().getHours();

    const ctx = new DrawContext();
    ctx.size = new Size(w, height);
    ctx.opaque = false;
    // 画布已按 2x 像素尺寸建立，关闭 respectScreenScale 避免 3x 屏 6x 双重光栅化
    ctx.respectScreenScale = false;
    ctx.setTextColor(activeTheme.textSecondary);
    ctx.setTextAlignedCenter();
    const labelFontSize = largeMode ? TUNE.timeline.labelsFontLarge : TUNE.timeline.labelsFontMedium;
    ctx.setFont(Font.mediumSystemFont(labelFontSize));

    const capInset = barHeight / 2;
    const usableWidth = Math.max(1, w - capInset * 2);
    const marks = TUNE.timeline.labelsMarks; // "现在" + 7 个刻度 = 8 个等距对称时间标签
    const slotCount = marks.length + 1;
    const step = usableWidth / Math.max(1, slotCount - 1);
    const rectWidth = TUNE.timeline.labelsRectWidth * 2;

    for (let i = 0; i < slotCount; i++) {
        const offset = i === 0 ? 0 : marks[i - 1];
        const label = i === 0 ? "现在" : String((baseHour + offset) % 24);
        const x = capInset + step * i;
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

// 双层厚重乌云（后景副云 + bgHex 抠底分离 + 前景主云；用于 heavy_rain / heavy_snow）
function drawDoubleStormCloud(ctx, px, py, s, cloudHex, cloudSecHex, bgHex) {
    drawCloud(ctx, px(0.315), py(0.095), 0.560 * s, 0.350 * s, cloudSecHex);
    const pad = 0.026;
    drawCloud(ctx, px(0.125 - pad), py(0.200 - pad), (0.680 + pad * 2) * s, (0.400 + pad * 2) * s, bgHex);
    drawCloud(ctx, px(0.125), py(0.200), 0.680 * s, 0.400 * s, cloudHex);
}

// 16 种天气矢量图标统一渲染器。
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
        case "light_rain": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.180 * s;
            const thick = Math.max(2, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.350), py(0.715), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.500), py(0.755), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.680), py(0.715), len, thick, 20, rainHex);
            break;
        }
        case "rain": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, cloudHex);
            const len = 0.185 * s;
            const thick = Math.max(2, 0.064 * s);
            drawCapsuleDropCentered(ctx, px(0.275), py(0.720), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.425), py(0.760), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.575), py(0.720), len, thick, 20, rainHex);
            drawCapsuleDropCentered(ctx, px(0.725), py(0.760), len, thick, 20, rainHex);
            break;
        }
        case "heavy_rain": {
            drawDoubleStormCloud(ctx, px, py, s, cloudHex, cloudSecHex, bgHex);
            const len = 0.220 * s;
            const thick = Math.max(2, 0.070 * s);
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
            const thick = Math.max(2, 0.068 * s);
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

// 绘制正方形高精度矢量天气图标。
function makeWeatherIcon(condition, size, theme = THEME) {
    const dim = Math.max(8, Math.round(size));
    const ctx = new DrawContext();
    ctx.size = new Size(dim, dim);
    ctx.opaque = false;
    // 调用方均传入 2x 像素边长，关闭 respectScreenScale 避免 3x 屏 6x 双重光栅化
    ctx.respectScreenScale = false;
    drawWeatherIcon(ctx, condition, dim, dim, theme || THEME);
    return ctx.getImage();
}

// 获取右上主天气图标的逻辑边长（pt）。
function getMainHeaderIconSize(largeMode) {
    return largeMode
        ? (TUNE.header.iconSideLarge || Math.min(TUNE.header.iconWLarge, TUNE.header.iconHLarge))
        : (TUNE.header.iconSideMedium || Math.min(TUNE.header.iconWMedium, TUNE.header.iconHMedium));
}

// 生成右上主天气图标（保持 1:1 不变形，并按全局包围盒光学居中放大）。
function makeMainConditionIcon(condition, largeMode, theme = THEME) {
    const side = getMainHeaderIconSize(largeMode);
    const outDim = Math.max(8, Math.round(side * 2));
    const zoom = Number.isFinite(TUNE.header.iconZoom) && TUNE.header.iconZoom > 0 ? TUNE.header.iconZoom : 1;
    const base = makeWeatherIcon(condition, outDim, theme || THEME);
    if (zoom === 1) return base;

    const ctx = new DrawContext();
    ctx.size = new Size(outDim, outDim);
    ctx.opaque = false;
    ctx.respectScreenScale = false;
    const drawSize = outDim * zoom;
    const drawX = outDim * 0.5 - drawSize * 0.481;
    const drawY = outDim * 0.5 - drawSize * 0.5125;
    ctx.drawImageInRect(base, new Rect(drawX, drawY, drawSize, drawSize));
    return ctx.getImage();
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
    ctx.respectScreenScale = false;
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

// 并发调用和风天气接口（now + 24h + 7d + 可选 GeoAPI）并转换为组件数据结构。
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
    const locationParam = `${Number(longitude).toFixed(2)},${Number(latitude).toFixed(2)}`;
    const base = `https://${host}/v7/weather`;
    const common = `location=${encodeURIComponent(locationParam)}&lang=zh-hans&unit=m`;
    const suffix = hasToken ? "" : `&key=${encodeURIComponent(key)}`;
    const geoEndpoint = resolveGeoEndpoint(host);
    const geoUrl = `https://${geoEndpoint.host}${geoEndpoint.path}?location=${encodeURIComponent(locationParam)}&lang=zh-hans${suffix}`;

    const rawName = String(name || "").trim();
    const isFixedNamedLocation = !location.fromGPS && !location.fromLastLocation && Boolean(rawName) && rawName !== "当前位置";
    const cachedGeoItem = isFixedNamedLocation ? null : readGeoCache(locationParam);
    const shouldFetchGeo = !isFixedNamedLocation && !cachedGeoItem;

    const nowReq = createQWeatherRequest(`${base}/now?${common}${suffix}`, hasToken ? token : "", hasKey ? key : "");
    const hourlyReq = createQWeatherRequest(`${base}/24h?${common}${suffix}`, hasToken ? token : "", hasKey ? key : "");
    const dailyReq = createQWeatherRequest(`${base}/7d?${common}${suffix}`, hasToken ? token : "", hasKey ? key : "");

    const [nowRaw, hourlyRaw, dailyRaw, geoRaw] = await Promise.all([
        nowReq.loadJSON(),
        hourlyReq.loadJSON(),
        dailyReq.loadJSON(),
        shouldFetchGeo
            ? createQWeatherRequest(geoUrl, hasToken ? token : "", hasKey ? key : "").loadJSON().catch(() => null)
            : Promise.resolve(null),
    ]);

    const checkApiResponse = (raw, req, label, checkField) => {
        const httpStatus = req && req.response && typeof req.response.statusCode === "number"
            ? String(req.response.statusCode)
            : "";
        const errStatus = raw && raw.error && raw.error.status != null
            ? String(raw.error.status)
            : "";
        const code = raw && raw.code
            ? String(raw.code)
            : (errStatus || (httpStatus && httpStatus !== "200" ? httpStatus : "unknown"));
        if (code === "401" || code === "403" || httpStatus === "401" || httpStatus === "403") {
            const authCode = (code === "401" || code === "403") ? code : httpStatus;
            throw fatalConfigError(`和风 ${label} 接口鉴权失败(code=${authCode})`);
        }
        if (!raw || code !== "200" || !checkField(raw)) {
            throw new Error(`和风 ${label} 接口不可用(code=${code})`);
        }
    };

    checkApiResponse(nowRaw, nowReq, "now", r => !!r.now);
    checkApiResponse(hourlyRaw, hourlyReq, "24h", r => Array.isArray(r.hourly));
    checkApiResponse(dailyRaw, dailyReq, "7d", r => Array.isArray(r.daily));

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
        writeGeoCache(locationParam, geoItem);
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
                for (const entry of entries) {
                    const name = String(entry || "");
                    if (
                        name !== SETTINGS_FILENAME &&
                        name !== LAST_LOCATION_FILENAME &&
                        name.startsWith("weather-widget-bg-v") &&
                        name.endsWith(".png")
                    ) {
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
        applyWidgetBackground(widget, fam, layout, activeTheme, enableTexture);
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

function makeColorSwatchImage(hex, sizePt = 28) {
    if (
        typeof DrawContext === "undefined" ||
        typeof Size === "undefined" ||
        typeof Rect === "undefined" ||
        typeof Path === "undefined"
    ) {
        return null;
    }
    try {
        const norm = normalizeHexColor(hex) || "#FCB200";
        const { r, g, b } = hexToRgb(norm);
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        const dim = Math.max(16, Math.round(Number(sizePt || 28) * 2));
        const radius = Math.round(dim * 0.24);
        const borderWidth = Math.max(2, Math.round(dim * 0.05));

        const ctx = new DrawContext();
        ctx.size = new Size(dim, dim);
        ctx.opaque = false;
        ctx.respectScreenScale = true;

        const borderColor = luminance > 0.65 ? "#8C8C8C" : "#D6DCE5";
        const outer = new Path();
        outer.addRoundedRect(new Rect(0, 0, dim, dim), radius, radius);
        ctx.setFillColor(makeColor(borderColor));
        ctx.addPath(outer);
        ctx.fillPath();

        const inner = new Path();
        inner.addRoundedRect(
            new Rect(borderWidth, borderWidth, dim - borderWidth * 2, dim - borderWidth * 2),
            Math.max(2, radius - borderWidth),
            Math.max(2, radius - borderWidth)
        );
        ctx.setFillColor(makeColor(norm));
        ctx.addPath(inner);
        ctx.fillPath();

        return ctx.getImage();
    } catch (_) {
        return null;
    }
}

async function presentSettingsMenuLegacyUITable({ family, rawData, systemIsDark = false, settings, loadData } = {}) {
    let currentSettings = sanitizeUserSettings(settings);
    let currentData = rawData;
    let locationDisplayDirty = false;

    if (typeof UITable === "undefined" || typeof UITableRow === "undefined" || typeof Alert === "undefined") {
        return { settings: currentSettings, data: currentData, cancelled: false };
    }

    const fam = normalizeWidgetFamily(family);
    const getAppearanceLabel = (mode) => {
        if (mode === "light") return "始终浅色";
        if (mode === "dark") return "始终深色";
        return "跟随系统";
    };
    const getSlotThemePreview = (s, isDarkSlot) => (isDarkSlot
        ? buildTheme(true, {
            themeId: s.darkThemeId,
            customBgHex: s.customDarkBgHex,
        })
        : buildTheme(false, {
            themeId: s.lightThemeId,
            customBgHex: s.customBgHex,
        }));
    const getSlotThemeLabel = (s, isDarkSlot) => {
        const preview = getSlotThemePreview(s, isDarkSlot);
        return `${preview.label} (${preview.bgHex})`;
    };
    const getCacheModeLabel = (mode) => (mode === "hourly" ? "整点小时缓存" : `${CONFIG.cacheMinutes} 分钟智能缓存`);
    const getLocationGranularityLabel = (granularity) => (
        normalizeLocationGranularity(granularity) === "city"
            ? "定位显示：市（市级地名）"
            : "定位显示：区/县（区/县级地名）"
    );
    const getLocationSuffixLabel = (showSuffix) => (
        showSuffix
            ? "地名后缀：显示（如 西湖区）"
            : "地名后缀：隐藏（如 西湖）"
    );
    const isDarkSlotActive = (s) => s.appearanceMode === "dark" || (s.appearanceMode === "system" && systemIsDark);
    const applyCurrentWidget = () => {
        const activeTheme = resolveActiveTheme(currentSettings, systemIsDark);
        const displayData = applyTempUnitToWeatherData(currentData, currentSettings.tempUnit);
        const widget = renderWeatherWidget(
            fam,
            displayData,
            activeTheme,
            currentSettings.enableSpeckleTexture,
            { macContinuityMode: currentSettings.macContinuityMode }
        );
        widget.refreshAfterDate = computeNextRefreshDate(currentSettings.cacheMode);
        if (typeof Script !== "undefined" && typeof Script.setWidget === "function") {
            Script.setWidget(widget);
        }
        return widget;
    };

    const pickAppearanceMode = async () => {
        const alert = new Alert();
        alert.title = "外观模式";
        alert.addAction("跟随系统");
        alert.addAction("始终浅色");
        alert.addAction("始终深色");
        alert.addCancelAction("取消");
        const idx = await alert.presentAlert();
        if (idx === 0) return "system";
        if (idx === 1) return "light";
        if (idx === 2) return "dark";
        return null;
    };

    const pickSlotTheme = async (isDarkSlot) => {
        const presetList = Object.values(THEME_PRESETS);
        const currentId = isDarkSlot ? currentSettings.darkThemeId : currentSettings.lightThemeId;
        const currentCustomHex = isDarkSlot ? currentSettings.customDarkBgHex : currentSettings.customBgHex;

        const alert = new Alert();
        alert.title = isDarkSlot ? "选择深色主题" : "选择浅色主题";
        for (const preset of presetList) {
            const prefix = currentId === preset.id ? "✓ " : "";
            alert.addAction(`${prefix}${preset.label} (${preset.bgHex})`);
        }
        const customPrefix = currentId === "custom" ? "✓ " : "";
        alert.addAction(`${customPrefix}自定义背景色 (#RRGGBB)...`);
        alert.addCancelAction("取消");

        const idx = await alert.presentAlert();
        if (idx >= 0 && idx < presetList.length) {
            const pickedId = presetList[idx].id;
            return isDarkSlot ? { darkThemeId: pickedId } : { lightThemeId: pickedId };
        }
        if (idx === presetList.length) {
            const hexAlert = new Alert();
            hexAlert.title = "自定义背景色";
            hexAlert.message = "请输入十六进制颜色值，如 #204680 或 #E3E3E3";
            if (typeof hexAlert.addTextField === "function") {
                hexAlert.addTextField("#RRGGBB", currentCustomHex || (isDarkSlot ? "#2E3238" : "#FCB200"));
            }
            hexAlert.addAction("确定");
            hexAlert.addCancelAction("取消");
            const hexIdx = await hexAlert.presentAlert();
            if (hexIdx !== 0) return null;
            const rawHex = typeof hexAlert.textFieldValue === "function" ? hexAlert.textFieldValue(0) : "";
            const norm = normalizeHexColor(rawHex);
            if (!norm) {
                const errAlert = new Alert();
                errAlert.title = "颜色格式无效";
                errAlert.message = "请输入有效的 #RGB / #RRGGBB 十六进制颜色值。";
                errAlert.addCancelAction("知道了");
                await errAlert.presentAlert();
                return null;
            }
            return isDarkSlot
                ? { darkThemeId: "custom", customDarkBgHex: norm }
                : { lightThemeId: "custom", customBgHex: norm };
        }
        return null;
    };

    const pickCacheMode = async () => {
        const alert = new Alert();
        alert.title = "缓存策略";
        alert.addAction(`${CONFIG.cacheMinutes} 分钟智能缓存`);
        alert.addAction("整点小时缓存");
        alert.addCancelAction("取消");
        const idx = await alert.presentAlert();
        if (idx === 0) return "minutes";
        if (idx === 1) return "hourly";
        return null;
    };

    const pickLocationGranularity = async () => {
        const current = normalizeLocationGranularity(currentSettings.locationGranularity);
        const alert = new Alert();
        alert.title = "定位显示粒度";
        alert.message = "切换后将自动清除旧的天气地名缓存，下次刷新立即生效。";
        alert.addAction(`${current === "district" ? "✓ " : ""}定位显示：区/县`);
        alert.addAction(`${current === "city" ? "✓ " : ""}定位显示：市`);
        alert.addCancelAction("取消");
        const idx = await alert.presentAlert();
        if (idx === 0) return "district";
        if (idx === 1) return "city";
        return null;
    };

    const createRow = (title, subtitle, options = {}) => {
        const row = new UITableRow();
        row.dismissOnSelect = Boolean(options.dismissOnSelect);
        if (options.isHeader) row.isHeader = true;
        if (Number.isFinite(options.height)) row.height = options.height;

        if (options.swatchHex) {
            const swatch = makeColorSwatchImage(options.swatchHex, 28);
            if (swatch && typeof UITableCell !== "undefined" && typeof UITableCell.image === "function") {
                const imgCell = UITableCell.image(swatch);
                imgCell.widthWeight = 14;
                if (typeof imgCell.centerAligned === "function") imgCell.centerAligned();
                row.addCell(imgCell);
            }
        }

        if (typeof UITableCell !== "undefined" && typeof UITableCell.text === "function") {
            const textCell = UITableCell.text(title, subtitle);
            if (options.swatchHex) textCell.widthWeight = 86;
            if (typeof textCell.leftAligned === "function") textCell.leftAligned();
            if (options.titleColor && typeof textCell === "object") {
                textCell.titleColor = makeColor(options.titleColor);
            }
            row.addCell(textCell);
        } else if (typeof row.addText === "function") {
            row.addText(title, subtitle);
        }

        if (typeof options.onSelect === "function") {
            row.onSelect = options.onSelect;
        }
        return row;
    };

    while (true) {
        const table = new UITable();
        table.showSeparators = true;
        let pendingAction = null;

        const rebuildRows = () => {
            if (typeof table.removeAllRows === "function") {
                table.removeAllRows();
            }
            const activeTheme = resolveActiveTheme(currentSettings, systemIsDark);
            const darkActive = isDarkSlotActive(currentSettings);
            const lightInactiveSuffix = darkActive ? "（当前使用深色主题）" : "";
            const darkInactiveSuffix = !darkActive ? "（当前使用浅色主题）" : "";

            // 1. Header row
            table.addRow(
                createRow(
                    "天气组件设置",
                    `当前生效：${activeTheme.label} ${activeTheme.bgHex} · ${fam}`,
                    { isHeader: true, height: 64 }
                )
            );

            // 1.5 和风天气凭据（回退兜底入口）
            const effectiveRawParam = typeof args !== "undefined" && args && typeof args.widgetParameter === "string"
                ? args.widgetParameter
                : "";
            const credState = buildCredentialState({ configObj: CONFIG, rawParam: effectiveRawParam });
            const credSubtitle = credState.configured
                ? `已连接 · ${credState.hostMasked} · ${credState.authType === "token" ? "JWT" : "API Key"}`
                : "未配置 · 点击从剪贴板识别或手动输入";
            table.addRow(
                createRow(
                    "和风天气凭据",
                    credSubtitle,
                    {
                        height: 54,
                        onSelect: async () => {
                            const actionAlert = new Alert();
                            actionAlert.title = "和风天气凭据";
                            actionAlert.message = credState.configured
                                ? `当前：${credState.hostMasked} (${credState.credentialMasked})\n凭据保存在本机 Keychain。`
                                : "尚未配置和风 API Host 与 Key/Token。";
                            const actionKinds = [];
                            actionAlert.addAction("从剪贴板识别并测试保存");
                            actionKinds.push("clipboard");
                            actionAlert.addAction("手动输入 Host 与 Key");
                            actionKinds.push("manual");
                            if (credState.configured) {
                                actionAlert.addAction("复制完整 API Host");
                                actionKinds.push("copy_host");
                                actionAlert.addAction(credState.authType === "token" ? "复制完整 JWT Token" : "复制完整密钥");
                                actionKinds.push("copy_secret");
                            }
                            if (credState.hasSavedInKeychain) {
                                if (typeof actionAlert.addDestructiveAction === "function") {
                                    actionAlert.addDestructiveAction("清除已保存凭据");
                                } else {
                                    actionAlert.addAction("清除已保存凭据");
                                }
                                actionKinds.push("clear");
                            }
                            actionAlert.addCancelAction("取消");
                            const choice = await actionAlert.presentAlert();
                            const selectedKind = choice >= 0 ? actionKinds[choice] : "";
                            if (selectedKind === "clipboard") {
                                const clip = typeof Pasteboard !== "undefined" && typeof Pasteboard.pasteString === "function"
                                    ? Pasteboard.pasteString()
                                    : "";
                                const parsed = parseCredentialsFromClipboardText(clip);
                                if (!parsed.apiHost || (!parsed.apiKey && !parsed.jwtToken)) {
                                    const tip = new Alert();
                                    tip.title = "未识别完整凭据";
                                    tip.message = "剪贴板中未同时识别到 API Host 与 API Key/Token，请先复制后重试或选择手动输入。";
                                    tip.addCancelAction("知道了");
                                    await tip.presentAlert();
                                    return;
                                }
                                const probe = await probeQWeatherCredentials(parsed);
                                if (!probe.ok) {
                                    const fail = new Alert();
                                    fail.title = "连接测试失败";
                                    fail.message = probe.message;
                                    fail.addCancelAction("知道了");
                                    await fail.presentAlert();
                                    return;
                                }
                                const persisted = await persistAndApplyCredentials({
                                    apiHost: probe.apiHost,
                                    apiKey: probe.apiKey,
                                    jwtToken: probe.jwtToken,
                                    authType: probe.authType,
                                    rawParam: effectiveRawParam,
                                    configObj: CONFIG,
                                    loadData,
                                    loadDataOptions: {
                                        cacheMode: currentSettings.cacheMode,
                                        locationGranularity: currentSettings.locationGranularity,
                                        showLocationSuffix: currentSettings.showLocationSuffix,
                                    },
                                });
                                if (!persisted.ok) {
                                    const fail = new Alert();
                                    fail.title = "保存失败";
                                    fail.message = persisted.message;
                                    fail.addCancelAction("知道了");
                                    await fail.presentAlert();
                                    return;
                                }
                                if (persisted.data) currentData = persisted.data;
                                if (persisted.overriddenByWidgetParam) {
                                    const warn = new Alert();
                                    warn.title = "已保存（存在参数覆盖）";
                                    warn.message = persisted.message;
                                    warn.addCancelAction("知道了");
                                    await warn.presentAlert();
                                }
                                rebuildRows();
                                if (typeof table.reload === "function") table.reload();
                            } else if (selectedKind === "manual") {
                                const inputAlert = new Alert();
                                inputAlert.title = "输入和风天气凭据";
                                inputAlert.message = credState.configured
                                    ? "可只填写需要修改的项，留空项将保持原有已保存凭据。"
                                    : "请分别填写专属 API Host 与 API Key（或 JWT Token）";
                                if (typeof inputAlert.addSecureTextField === "function") {
                                    inputAlert.addSecureTextField(credState.hostMasked ? `专属 API Host（留空保持 ${credState.hostMasked}）` : "专属 API Host", "");
                                    inputAlert.addSecureTextField(credState.credentialMasked ? `API Key 或 JWT Token（留空保持 ${credState.credentialMasked}）` : "API Key 或 JWT Token", "");
                                } else if (typeof inputAlert.addTextField === "function") {
                                    inputAlert.addTextField(credState.hostMasked ? `专属 API Host（留空保持 ${credState.hostMasked}）` : "专属 API Host", "");
                                    inputAlert.addTextField(credState.credentialMasked ? `API Key 或 JWT Token（留空保持 ${credState.credentialMasked}）` : "API Key 或 JWT Token", "");
                                }
                                inputAlert.addAction("测试并保存");
                                inputAlert.addCancelAction("取消");
                                const okIdx = await inputAlert.presentAlert();
                                if (okIdx !== 0) return;
                                const h = String(typeof inputAlert.textFieldValue === "function" ? inputAlert.textFieldValue(0) : "").trim();
                                const k = String(typeof inputAlert.textFieldValue === "function" ? inputAlert.textFieldValue(1) : "").trim();
                                const eff = resolveEffectiveCredentials(CONFIG);
                                const mergedHost = h || (k ? eff.apiHost : "");
                                const mergedIsJwt = k ? looksLikeJwtToken(k) : (h ? eff.authType === "token" : false);
                                const mergedKey = k ? (mergedIsJwt ? "" : k) : (h && !mergedIsJwt ? eff.apiKey : "");
                                const mergedToken = k ? (mergedIsJwt ? k : "") : (h && mergedIsJwt ? eff.jwtToken : "");
                                const probe = await probeQWeatherCredentials({
                                    apiHost: mergedHost,
                                    apiKey: mergedKey,
                                    jwtToken: mergedToken,
                                    authType: mergedIsJwt ? "token" : "key",
                                });
                                if (!probe.ok) {
                                    const fail = new Alert();
                                    fail.title = "连接测试失败";
                                    fail.message = probe.message;
                                    fail.addCancelAction("知道了");
                                    await fail.presentAlert();
                                    return;
                                }
                                const persisted = await persistAndApplyCredentials({
                                    apiHost: probe.apiHost,
                                    apiKey: probe.apiKey,
                                    jwtToken: probe.jwtToken,
                                    authType: probe.authType,
                                    rawParam: effectiveRawParam,
                                    configObj: CONFIG,
                                    loadData,
                                    loadDataOptions: {
                                        cacheMode: currentSettings.cacheMode,
                                        locationGranularity: currentSettings.locationGranularity,
                                        showLocationSuffix: currentSettings.showLocationSuffix,
                                    },
                                });
                                if (!persisted.ok) {
                                    const fail = new Alert();
                                    fail.title = "保存失败";
                                    fail.message = persisted.message;
                                    fail.addCancelAction("知道了");
                                    await fail.presentAlert();
                                    return;
                                }
                                if (persisted.data) currentData = persisted.data;
                                if (persisted.overriddenByWidgetParam) {
                                    const warn = new Alert();
                                    warn.title = "已保存（存在参数覆盖）";
                                    warn.message = persisted.message;
                                    warn.addCancelAction("知道了");
                                    await warn.presentAlert();
                                }
                                rebuildRows();
                                if (typeof table.reload === "function") table.reload();
                            } else if (selectedKind === "copy_host" || selectedKind === "copy_secret") {
                                const eff = resolveEffectiveCredentials(CONFIG);
                                const val = selectedKind === "copy_host" ? eff.apiHost : eff.activeSecret;
                                const tip = new Alert();
                                if (!val) {
                                    tip.title = "无可复制凭据";
                                    tip.message = selectedKind === "copy_host" ? "尚未配置 API Host。" : "尚未配置 API Key 或 JWT Token。";
                                } else if (copyTextToPasteboard(val)) {
                                    tip.title = "已复制到剪贴板";
                                    tip.message = selectedKind === "copy_host"
                                        ? "已复制完整 API Host，可前往其他应用粘贴查看。"
                                        : (eff.authType === "token" ? "已复制完整 JWT Token，可前往其他应用粘贴查看。" : "已复制完整 API Key，可前往其他应用粘贴查看。");
                                } else {
                                    tip.title = "复制失败";
                                    tip.message = "当前环境不支持原生剪贴板。";
                                }
                                tip.addCancelAction("知道了");
                                await tip.presentAlert();
                            } else if (selectedKind === "clear") {
                                const confirmAlert = new Alert();
                                confirmAlert.title = "确认清除已保存凭据？";
                                confirmAlert.message = "将从本机 Keychain 移除已保存的和风 API Host 与 Key/Token，并清理天气缓存。";
                                if (typeof confirmAlert.addDestructiveAction === "function") {
                                    confirmAlert.addDestructiveAction("确认清除");
                                } else {
                                    confirmAlert.addAction("确认清除");
                                }
                                confirmAlert.addCancelAction("取消");
                                const confirmIdx = await confirmAlert.presentAlert();
                                if (confirmIdx !== 0) return;
                                clearStoredCredentials();
                                clearWeatherCache();
                                try {
                                    applyRuntimeSecrets(CONFIG, effectiveRawParam);
                                } catch (_) {
                                    currentData = SAMPLE_DATA;
                                }
                                rebuildRows();
                                if (typeof table.reload === "function") table.reload();
                            }
                        },
                    }
                )
            );

            // 2. 外观模式
            table.addRow(
                createRow(
                    "外观模式",
                    getAppearanceLabel(currentSettings.appearanceMode),
                    {
                        height: 54,
                        onSelect: async () => {
                            const nextMode = await pickAppearanceMode();
                            if (!nextMode) return;
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                appearanceMode: nextMode,
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 3. 浅色主题（带色块预览，支持全部 13 套主题 + 自定义）
            const lightPreviewTheme = getSlotThemePreview(currentSettings, false);
            table.addRow(
                createRow(
                    "浅色主题",
                    `${getSlotThemeLabel(currentSettings, false)}${lightInactiveSuffix}`,
                    {
                        height: 58,
                        swatchHex: lightPreviewTheme.bgHex,
                        onSelect: async () => {
                            const patch = await pickSlotTheme(false);
                            if (!patch) return;
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                ...patch,
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 4. 深色主题（带色块预览，支持全部 13 套主题 + 自定义）
            const darkPreviewTheme = getSlotThemePreview(currentSettings, true);
            table.addRow(
                createRow(
                    "深色主题",
                    `${getSlotThemeLabel(currentSettings, true)}${darkInactiveSuffix}`,
                    {
                        height: 58,
                        swatchHex: darkPreviewTheme.bgHex,
                        onSelect: async () => {
                            const patch = await pickSlotTheme(true);
                            if (!patch) return;
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                ...patch,
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 5. 纸感斑点纹理
            table.addRow(
                createRow(
                    "纸感斑点纹理",
                    currentSettings.enableSpeckleTexture ? "已开启" : "已关闭",
                    {
                        height: 54,
                        onSelect: async () => {
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                enableSpeckleTexture: !currentSettings.enableSpeckleTexture,
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 6. Mac 桌面适配（iPhone 连续互通小组件安全宽度）
            table.addRow(
                createRow(
                    "Mac 桌面适配",
                    currentSettings.macContinuityMode
                        ? "已开启 · 开启后收紧内容宽度，防止 Mac 连续互通切边"
                        : "已关闭 · 默认关闭，保持 iPhone 原生满幅布局",
                    {
                        height: 54,
                        onSelect: async () => {
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                macContinuityMode: !currentSettings.macContinuityMode,
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 7. 温度单位
            table.addRow(
                createRow(
                    "温度单位",
                    currentSettings.tempUnit === "F" ? "℉ 华氏度" : "℃ 摄氏度",
                    {
                        height: 54,
                        onSelect: async () => {
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                tempUnit: currentSettings.tempUnit === "F" ? "C" : "F",
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 8. 定位显示粒度（市 / 区县）
            table.addRow(
                createRow(
                    "定位显示",
                    getLocationGranularityLabel(currentSettings.locationGranularity),
                    {
                        height: 54,
                        onSelect: async () => {
                            const nextGranularity = await pickLocationGranularity();
                            if (!nextGranularity) return;
                            const changed = nextGranularity !== currentSettings.locationGranularity;
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                locationGranularity: nextGranularity,
                            });
                            if (changed) {
                                clearWeatherCache();
                                locationDisplayDirty = true;
                            }
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 8.5 地名后缀（市 / 区 / 县）开关
            table.addRow(
                createRow(
                    "地名后缀",
                    getLocationSuffixLabel(currentSettings.showLocationSuffix),
                    {
                        height: 54,
                        onSelect: async () => {
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                showLocationSuffix: !currentSettings.showLocationSuffix,
                            });
                            clearWeatherCache();
                            locationDisplayDirty = true;
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 9. 缓存策略
            table.addRow(
                createRow(
                    "缓存策略",
                    getCacheModeLabel(currentSettings.cacheMode),
                    {
                        height: 54,
                        onSelect: async () => {
                            const nextCacheMode = await pickCacheMode();
                            if (!nextCacheMode) return;
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                cacheMode: nextCacheMode,
                            });
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 10. 立即刷新并预览
            table.addRow(
                createRow(
                    "立即刷新并预览",
                    "跳过缓存重新拉取天气数据",
                    {
                        height: 54,
                        dismissOnSelect: true,
                        onSelect: () => {
                            pendingAction = "refresh_preview";
                        },
                    }
                )
            );

            // 11. 清除缓存并强制刷新
            table.addRow(
                createRow(
                    "清除缓存并强制刷新",
                    "清除天气与背景纹理缓存，重新拉取并预览（保留设置与定位）",
                    {
                        height: 54,
                        dismissOnSelect: true,
                        onSelect: () => {
                            pendingAction = "clear_cache_refresh";
                        },
                    }
                )
            );

            // 12. 预览当前效果
            table.addRow(
                createRow(
                    "预览当前效果",
                    "使用当前缓存与主题即时预览",
                    {
                        height: 54,
                        dismissOnSelect: true,
                        onSelect: () => {
                            pendingAction = "preview";
                        },
                    }
                )
            );

            // 13. 恢复默认设置
            table.addRow(
                createRow(
                    "恢复默认设置",
                    "重置为暖阳黄 / 深灰夜色 / 跟随系统 / 摄氏度 / 区/县",
                    {
                        height: 54,
                        titleColor: "#C0392B",
                        onSelect: async () => {
                            const confirm = new Alert();
                            confirm.title = "恢复默认设置";
                            confirm.message = "确定将主题、纹理、Mac 桌面适配、温度单位、定位显示和缓存策略恢复为默认值吗？";
                            if (typeof confirm.addDestructiveAction === "function") {
                                confirm.addDestructiveAction("恢复默认");
                            } else {
                                confirm.addAction("恢复默认");
                            }
                            confirm.addCancelAction("取消");
                            const idx = await confirm.presentAlert();
                            if (idx !== 0) return;
                            const locationDisplayChanged =
                                currentSettings.locationGranularity !== DEFAULT_USER_SETTINGS.locationGranularity ||
                                currentSettings.showLocationSuffix !== DEFAULT_USER_SETTINGS.showLocationSuffix;
                            currentSettings = writeUserSettings(DEFAULT_USER_SETTINGS);
                            if (locationDisplayChanged) {
                                clearWeatherCache();
                                locationDisplayDirty = true;
                            }
                            rebuildRows();
                            if (typeof table.reload === "function") table.reload();
                        },
                    }
                )
            );

            // 14. 完成并保存
            table.addRow(
                createRow(
                    "完成并保存",
                    "应用设置并退出菜单",
                    {
                        height: 54,
                        dismissOnSelect: true,
                        onSelect: () => {
                            pendingAction = "done";
                        },
                    }
                )
            );
        };

        rebuildRows();
        await table.present();

        if (pendingAction === "refresh_preview") {
            let refreshedOk = true;
            if (typeof loadData === "function") {
                try {
                    const freshData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                    if (freshData) {
                        currentData = freshData;
                        locationDisplayDirty = false;
                    }
                } catch (err) {
                    refreshedOk = false;
                    const errAlert = new Alert();
                    errAlert.title = "刷新失败";
                    errAlert.message = String((err && err.message) || err || "请检查网络或和风凭据后重试。");
                    errAlert.addCancelAction("知道了");
                    await errAlert.presentAlert();
                }
            }
            if (refreshedOk) {
                const widget = applyCurrentWidget();
                await presentWidgetPreview(widget, fam);
            }
            continue;
        }

        if (pendingAction === "clear_cache_refresh") {
            const cleared = clearWidgetCaches();
            currentSettings = writeUserSettings(currentSettings);
            currentSettings = readUserSettings();

            let fetchFailed = false;
            let fetchErrorMsg = "";
            if (typeof loadData === "function") {
                try {
                    const freshData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                    if (freshData) {
                        currentData = freshData;
                        locationDisplayDirty = false;
                    }
                } catch (err) {
                    fetchFailed = true;
                    fetchErrorMsg = String((err && err.message) || err || "请检查网络或和风凭据后重试。");
                }
            }

            const widget = applyCurrentWidget();
            const activeTheme = resolveActiveTheme(currentSettings, systemIsDark);
            const diagAlert = new Alert();
            diagAlert.title = fetchFailed ? "缓存已清除（拉取失败）" : "缓存已清除并刷新";
            const lines = [
                `已清除缓存文件：${cleared.removedCount} 个`,
                `当前生效主题：${activeTheme.label} (${activeTheme.bgHex})`,
                `外观模式：${getAppearanceLabel(currentSettings.appearanceMode)}`,
                getLocationGranularityLabel(currentSettings.locationGranularity),
                getLocationSuffixLabel(currentSettings.showLocationSuffix),
            ];
            if (fetchFailed && fetchErrorMsg) {
                lines.push(`拉取错误：${fetchErrorMsg}`);
            }
            lines.push("提示：返回桌面后若系统尚未重绘，可稍等片刻或重新进入桌面触发刷新。");
            diagAlert.message = lines.join("\n");
            diagAlert.addCancelAction("知道了");
            await diagAlert.presentAlert();

            await presentWidgetPreview(widget, fam);
            continue;
        }

        if (pendingAction === "preview") {
            if (locationDisplayDirty && typeof loadData === "function") {
                try {
                    const freshData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                    if (freshData && isReliableLocationData(freshData)) {
                        currentData = freshData;
                        locationDisplayDirty = false;
                    }
                } catch (_) {}
            }
            const widget = applyCurrentWidget();
            await presentWidgetPreview(widget, fam);
            continue;
        }

        // pendingAction === "done" 或用户下拉关闭菜单
        if (locationDisplayDirty && typeof loadData === "function") {
            try {
                const freshData = await loadData({
                    forceRefresh: true,
                    cacheMode: currentSettings.cacheMode,
                    locationGranularity: currentSettings.locationGranularity,
                    showLocationSuffix: currentSettings.showLocationSuffix,
                });
                if (freshData && isReliableLocationData(freshData)) {
                    currentData = freshData;
                    locationDisplayDirty = false;
                }
            } catch (_) {}
        }
        return {
            settings: currentSettings,
            data: currentData,
            cancelled: pendingAction !== "done",
        };
    }
}


// ===== Route B: WebView 现代卡片式设置菜单 =====
const SETTINGS_WEBVIEW_STATE_PLACEHOLDER = "/*__WEATHER_INITIAL_STATE__*/";
const SETTINGS_WEBVIEW_HTML_TEMPLATE = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, viewport-fit=cover, maximum-scale=1.0, user-scalable=no\" />\n  <meta name=\"color-scheme\" content=\"light dark\" />\n  <title>天气组件设置 · WeatherWidget Route B</title>\n  <style>\n    :root {\n      --bg-canvas: #F4F2ED;\n      --bg-card: #FFFFFF;\n      --bg-subtle: #ECE9E1;\n      --bg-stage: #EAE6DC;\n      --text-primary: #1C130C;\n      --text-secondary: #756E66;\n      --text-tertiary: #9E978E;\n      --border-hairline: rgba(28, 19, 12, 0.085);\n      --border-strong: rgba(28, 19, 12, 0.16);\n      --accent: #D98A00;\n      --accent-soft: rgba(217, 138, 0, 0.14);\n      --btn-primary-bg: #1C130C;\n      --btn-primary-text: #FFFFFF;\n      --btn-dirty-bg: #D98A00;\n      --btn-dirty-text: #1C130C;\n      --danger: #C92A2A;\n      --danger-soft: rgba(201, 42, 42, 0.10);\n      --switch-off: #D6D2C8;\n      --switch-on: #1C130C;\n      --shadow-card: 0 1px 2px rgba(28, 19, 12, 0.04), 0 6px 20px rgba(28, 19, 12, 0.035);\n      --shadow-widget: 0 14px 32px rgba(28, 19, 12, 0.16), 0 2px 6px rgba(28, 19, 12, 0.08);\n      --shadow-bar: 0 -8px 24px rgba(28, 19, 12, 0.07);\n      --radius-card: 18px;\n      --radius-pill: 12px;\n      --safe-top: env(safe-area-inset-top, 0px);\n      --safe-bottom: env(safe-area-inset-bottom, 0px);\n    }\n\n    @media (prefers-color-scheme: dark) {\n      :root:not([data-ui-theme=\"light\"]) {\n        --bg-canvas: #141517;\n        --bg-card: #1E2024;\n        --bg-subtle: #2A2D33;\n        --bg-stage: #191B1F;\n        --text-primary: #F4F3EF;\n        --text-secondary: #9A9892;\n        --text-tertiary: #6C6B66;\n        --border-hairline: rgba(255, 255, 255, 0.085);\n        --border-strong: rgba(255, 255, 255, 0.17);\n        --accent: #FCB200;\n        --accent-soft: rgba(252, 178, 0, 0.16);\n        --btn-primary-bg: #F4F3EF;\n        --btn-primary-text: #141517;\n        --btn-dirty-bg: #FCB200;\n        --btn-dirty-text: #1C130C;\n        --danger: #FF6B6B;\n        --danger-soft: rgba(255, 107, 107, 0.14);\n        --switch-off: #3A3D45;\n        --switch-on: #FCB200;\n        --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.28), 0 8px 24px rgba(0, 0, 0, 0.22);\n        --shadow-widget: 0 16px 36px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.30);\n        --shadow-bar: 0 -8px 24px rgba(0, 0, 0, 0.38);\n      }\n    }\n\n    :root[data-ui-theme=\"dark\"] {\n      --bg-canvas: #141517;\n      --bg-card: #1E2024;\n      --bg-subtle: #2A2D33;\n      --bg-stage: #191B1F;\n      --text-primary: #F4F3EF;\n      --text-secondary: #9A9892;\n      --text-tertiary: #6C6B66;\n      --border-hairline: rgba(255, 255, 255, 0.085);\n      --border-strong: rgba(255, 255, 255, 0.17);\n      --accent: #FCB200;\n      --accent-soft: rgba(252, 178, 0, 0.16);\n      --btn-primary-bg: #F4F3EF;\n      --btn-primary-text: #141517;\n      --btn-dirty-bg: #FCB200;\n      --btn-dirty-text: #1C130C;\n      --danger: #FF6B6B;\n      --danger-soft: rgba(255, 107, 107, 0.14);\n      --switch-off: #3A3D45;\n      --switch-on: #FCB200;\n      --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.28), 0 8px 24px rgba(0, 0, 0, 0.22);\n      --shadow-widget: 0 16px 36px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.30);\n      --shadow-bar: 0 -8px 24px rgba(0, 0, 0, 0.38);\n    }\n\n    * {\n      box-sizing: border-box;\n      -webkit-tap-highlight-color: transparent;\n    }\n\n    html, body {\n      margin: 0;\n      padding: 0;\n      background: var(--bg-canvas);\n      color: var(--text-primary);\n      font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"PingFang SC\", \"Hiragino Sans GB\", \"Helvetica Neue\", sans-serif;\n      -webkit-font-smoothing: antialiased;\n      line-height: 1.4;\n      min-height: 100%;\n    }\n\n    .app-shell {\n      width: 100%;\n      max-width: 440px;\n      margin: 0 auto;\n      min-height: 100vh;\n      display: flex;\n      flex-direction: column;\n      background: var(--bg-canvas);\n      position: relative;\n    }\n\n    @media (min-width: 520px) {\n      body {\n        padding: 20px 16px;\n        background: radial-gradient(circle at 50% 0%, rgba(217, 138, 0, 0.08), transparent 55%), var(--bg-canvas);\n      }\n      .app-shell {\n        min-height: calc(100vh - 40px);\n        border-radius: 28px;\n        border: 1px solid var(--border-strong);\n        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.14);\n        overflow: clip;\n      }\n    }\n\n    /* Sticky Top Preview Stage */\n    .stage-wrapper {\n      position: sticky;\n      top: 0;\n      z-index: 30;\n      background: var(--bg-stage);\n      background: color-mix(in srgb, var(--bg-stage) 92%, transparent);\n      backdrop-filter: blur(18px);\n      -webkit-backdrop-filter: blur(18px);\n      border-bottom: 1px solid var(--border-hairline);\n      padding: calc(10px + var(--safe-top)) 16px 12px;\n      transition: padding 0.22s ease;\n    }\n\n    .stage-topbar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      margin-bottom: 10px;\n    }\n\n    .stage-title-group {\n      display: flex;\n      flex-direction: column;\n      min-width: 0;\n    }\n\n    .stage-title {\n      font-size: 16px;\n      font-weight: 700;\n      letter-spacing: -0.02em;\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n\n\n\n    .stage-controls {\n      display: flex;\n      align-items: center;\n      gap: 6px;\n      flex-shrink: 0;\n    }\n\n    .icon-pill-btn {\n      height: 30px;\n      padding: 0 10px;\n      border-radius: 999px;\n      border: 1px solid var(--border-hairline);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      font-size: 11.5px;\n      font-weight: 600;\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n      cursor: pointer;\n      transition: transform 0.12s ease, background 0.15s ease;\n    }\n\n    .icon-pill-btn:active {\n      transform: scale(0.95);\n    }\n\n    .stage-body {\n      overflow: hidden;\n      transition: max-height 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease, margin 0.22s ease;\n      max-height: 520px;\n      opacity: 1;\n    }\n\n    .stage-wrapper.collapsed .stage-body {\n      max-height: 0;\n      opacity: 0;\n      margin-top: 0;\n      pointer-events: none;\n    }\n\n    .stage-wrapper.collapsed .stage-topbar {\n      margin-bottom: 0;\n    }\n\n    .stage-canvas-row {\n      display: flex;\n      justify-content: center;\n      align-items: center;\n      padding: 4px 0 10px;\n    }\n\n    .size-switcher-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n    }\n\n    .mini-seg {\n      display: inline-flex;\n      background: var(--bg-subtle);\n      padding: 2.5px;\n      border-radius: 10px;\n      gap: 2px;\n    }\n\n    .mini-seg button {\n      border: none;\n      background: transparent;\n      color: var(--text-secondary);\n      font-size: 11.5px;\n      font-weight: 600;\n      padding: 4px 10px;\n      border-radius: 7.5px;\n      cursor: pointer;\n      transition: background 0.15s ease, color 0.15s ease;\n    }\n\n    .mini-seg button.active {\n      background: var(--bg-card);\n      color: var(--text-primary);\n      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.10);\n    }\n\n    .sim-env-btn {\n      border: 1px solid var(--border-hairline);\n      background: var(--bg-card);\n      color: var(--text-secondary);\n      font-size: 11px;\n      font-weight: 600;\n      padding: 4px 9px;\n      border-radius: 8px;\n      cursor: pointer;\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n    }\n\n    .sim-env-btn strong {\n      color: var(--text-primary);\n    }\n\n    /* Live Weather Widget Renderer (1:1 aligned to TUNE & iOS Scriptable) */\n    .widget-frame {\n      position: relative;\n      border-radius: 22px;\n      overflow: hidden;\n      box-shadow: var(--shadow-widget);\n      transition: width 0.25s cubic-bezier(0.22, 1, 0.36, 1), height 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.22s ease;\n      user-select: none;\n      flex-shrink: 0;\n    }\n\n    .widget-frame.size-small {\n      width: 160px;\n      height: 160px;\n    }\n\n    .widget-frame.size-medium {\n      width: 340px;\n      height: 160px;\n    }\n\n    .widget-frame.size-large {\n      width: 340px;\n      height: 354px;\n    }\n\n    @media (max-width: 359px) {\n      .widget-frame.size-medium,\n      .widget-frame.size-large {\n        zoom: calc((100vw - 32px) / 340);\n      }\n    }\n\n    .widget-grain {\n      position: absolute;\n      inset: 0;\n      pointer-events: none;\n      opacity: 0;\n      transition: opacity 0.2s ease;\n      mix-blend-mode: overlay;\n      z-index: 2;\n    }\n\n    .widget-grain.enabled {\n      opacity: 0.42;\n    }\n\n    .widget-mac-guide {\n      position: absolute;\n      inset: 6px 14px;\n      border: 1px dashed currentColor;\n      border-radius: 14px;\n      opacity: 0;\n      pointer-events: none;\n      transition: opacity 0.2s ease;\n      z-index: 3;\n    }\n\n    .widget-frame.mac-mode .widget-mac-guide {\n      opacity: 0.32;\n    }\n\n    .widget-inner {\n      position: relative;\n      z-index: 4;\n      width: 100%;\n      height: 100%;\n      display: flex;\n      flex-direction: column;\n      justify-content: space-between;\n      padding: 16px 21px 12px;\n      transition: padding 0.2s ease;\n    }\n\n    .widget-frame.size-large .widget-inner {\n      padding: 16px 21px 14px;\n    }\n\n    .widget-frame.mac-mode .widget-inner {\n      padding: 16px 26px 12px;\n    }\n\n    .widget-frame.size-large.mac-mode .widget-inner {\n      padding: 16px 26px 14px;\n    }\n\n    .widget-frame.size-small .widget-inner {\n      padding: 14px 14px 12px;\n    }\n\n    .widget-frame.size-small.mac-mode .widget-inner {\n      padding: 14px 18px 12px;\n    }\n\n    .w-header {\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 6px;\n    }\n\n    .w-temp-group {\n      display: flex;\n      align-items: flex-start;\n      gap: 7px;\n      min-width: 0;\n    }\n\n    .w-temp-num {\n      position: relative;\n      flex-shrink: 0;\n      display: inline-flex;\n      align-items: flex-start;\n      justify-content: flex-start;\n    }\n\n    .w-temp-num.is-fallback {\n      overflow: hidden;\n    }\n\n    .w-temp-mask {\n      display: block;\n      flex-shrink: 0;\n      -webkit-mask-size: contain;\n      mask-size: contain;\n      -webkit-mask-repeat: no-repeat;\n      mask-repeat: no-repeat;\n      -webkit-mask-position: left top;\n      mask-position: left top;\n    }\n\n    .w-temp-fallback {\n      display: inline-block;\n      font-family: \"DINCondensed-Bold\", \"DIN Condensed\", \"Arial Narrow\", sans-serif;\n      font-weight: 700;\n      font-size: 97px;\n      line-height: 0.86;\n      letter-spacing: -0.02em;\n      transform: scaleX(0.78);\n      transform-origin: left top;\n      padding-top: 2px;\n      white-space: nowrap;\n    }\n\n    .widget-frame.size-large .w-temp-fallback {\n      font-size: 117px;\n    }\n\n    .widget-frame.size-small .w-temp-fallback {\n      font-size: 56px;\n      line-height: 0.86;\n    }\n\n    .w-meta-col {\n      display: flex;\n      flex-direction: column;\n      justify-content: flex-start;\n      gap: 1px;\n      padding-top: 1px;\n      min-width: 0;\n    }\n\n    .w-city {\n      font-size: 10px;\n      font-weight: 500;\n      letter-spacing: 0.02em;\n      line-height: 1.2;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .widget-frame.size-large .w-city {\n      font-size: 12px;\n    }\n\n    .w-cond {\n      font-size: 24px;\n      font-weight: 600;\n      line-height: 1.15;\n      letter-spacing: -0.01em;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .widget-frame.size-large .w-cond {\n      font-size: 28px;\n    }\n\n    .w-icon-box {\n      width: 84px;\n      height: 84px;\n      flex-shrink: 0;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n    }\n\n    .widget-frame.size-large .w-icon-box {\n      width: 100px;\n      height: 100px;\n    }\n\n    .widget-frame.size-small .w-icon-box {\n      width: 46px;\n      height: 46px;\n    }\n\n    .w-small-top {\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 6px;\n    }\n\n    .w-small-meta {\n      display: flex;\n      flex-direction: column;\n      gap: 2px;\n      min-width: 0;\n    }\n\n    .widget-frame.size-small .w-city {\n      font-size: 10px;\n    }\n\n    .widget-frame.size-small .w-cond {\n      font-size: 16px;\n    }\n\n    .w-small-footer {\n      display: flex;\n      align-items: flex-end;\n      justify-content: space-between;\n      gap: 6px;\n    }\n\n    .w-range-text {\n      font-size: 11.5px;\n      font-weight: 600;\n      letter-spacing: -0.01em;\n      line-height: 1.1;\n      padding-bottom: 3px;\n      white-space: nowrap;\n    }\n\n    /* 24h Timeline Bar */\n    .w-timeline-block {\n      display: flex;\n      flex-direction: column;\n      gap: 4px;\n    }\n\n    .w-timeline-bar {\n      position: relative;\n      height: 30px;\n      border-radius: 999px;\n      overflow: hidden;\n      display: flex;\n      width: 100%;\n    }\n\n    .widget-frame.size-large .w-timeline-bar {\n      height: 32px;\n    }\n\n    .w-tl-seg {\n      flex: 1;\n      height: 100%;\n    }\n\n    .w-tl-extremes {\n      position: absolute;\n      inset: 0;\n      pointer-events: none;\n    }\n\n    .w-tl-extreme-val {\n      position: absolute;\n      top: 50%;\n      transform: translate(-50%, -48%) scaleX(0.84);\n      font-family: \"DINCondensed-Bold\", \"DIN Condensed\", \"Arial Narrow\", sans-serif;\n      font-size: 22px;\n      font-weight: 700;\n      line-height: 1;\n      letter-spacing: -0.01em;\n      white-space: nowrap;\n    }\n\n    .w-tl-labels {\n      display: grid;\n      grid-template-columns: repeat(8, 1fr);\n      font-size: 9.5px;\n      font-weight: 600;\n      line-height: 1.15;\n      text-align: center;\n      letter-spacing: -0.01em;\n    }\n\n    /* 7-8 Day Large Forecast */\n    .w-daily-grid {\n      display: grid;\n      grid-template-columns: repeat(8, 1fr);\n      gap: 2px;\n      padding-top: 8px;\n    }\n\n    .w-day-col {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 5px;\n      min-width: 0;\n    }\n\n    .w-day-name {\n      font-size: 11px;\n      font-weight: 600;\n      line-height: 1.1;\n      white-space: nowrap;\n    }\n\n    .w-day-icon {\n      width: 26px;\n      height: 24px;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n    }\n\n    .w-day-temps {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      font-family: \"DINCondensed-Bold\", \"DIN Condensed\", \"Arial Narrow\", sans-serif;\n      font-size: 16px;\n      line-height: 1.12;\n      font-weight: 700;\n      transform: scaleX(0.86);\n    }\n\n    .w-day-low {\n      font-weight: 700;\n    }\n\n    /* Main Scrollable Content */\n    .content-scroll {\n      flex: 1;\n      padding: 14px 16px calc(94px + var(--safe-bottom));\n      display: flex;\n      flex-direction: column;\n      gap: 18px;\n    }\n\n    .section-group {\n      display: flex;\n      flex-direction: column;\n      gap: 8px;\n    }\n\n    .section-header {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      padding: 0 4px;\n    }\n\n    .section-label {\n      font-size: 12px;\n      font-weight: 700;\n      letter-spacing: 0.04em;\n      text-transform: uppercase;\n      color: var(--text-secondary);\n    }\n\n    .inspector-status {\n      font-size: 11.5px;\n      color: var(--text-tertiary);\n    }\n\n    .card {\n      background: var(--bg-card);\n      border-radius: var(--radius-card);\n      border: 1px solid var(--border-hairline);\n      box-shadow: var(--shadow-card);\n      overflow: hidden;\n    }\n\n    .card-pad {\n      padding: 14px;\n    }\n\n    .row-item {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 13px 14px;\n      min-height: 52px;\n    }\n\n    .row-item + .row-item {\n      border-top: 1px solid var(--border-hairline);\n    }\n\n    .row-col {\n      display: flex;\n      flex-direction: column;\n      gap: 10px;\n      padding: 13px 14px;\n    }\n\n    .row-col + .row-item,\n    .row-item + .row-col,\n    .row-col + .row-col {\n      border-top: 1px solid var(--border-hairline);\n    }\n\n    .row-text {\n      display: flex;\n      flex-direction: column;\n      gap: 2px;\n      min-width: 0;\n    }\n\n    .row-title {\n      font-size: 14.5px;\n      font-weight: 600;\n      color: var(--text-primary);\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n\n\n\n    /* Full-width Segmented Control */\n    .seg-control {\n      display: grid;\n      background: var(--bg-subtle);\n      padding: 3px;\n      border-radius: var(--radius-pill);\n      gap: 3px;\n    }\n\n    .seg-control.cols-2 { grid-template-columns: repeat(2, 1fr); }\n    .seg-control.cols-3 { grid-template-columns: repeat(3, 1fr); }\n\n    .seg-btn {\n      border: none;\n      background: transparent;\n      color: var(--text-secondary);\n      font-size: 13px;\n      font-weight: 600;\n      min-height: 36px;\n      padding: 6px 8px;\n      border-radius: 9.5px;\n      cursor: pointer;\n      transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;\n    }\n\n    .seg-btn.active {\n      background: var(--bg-card);\n      color: var(--text-primary);\n      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10);\n    }\n\n    /* Slot Tabs */\n    .slot-tabs {\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      gap: 8px;\n      margin-bottom: 12px;\n    }\n\n    .slot-tab {\n      border: 1.5px solid var(--border-hairline);\n      background: var(--bg-subtle);\n      border-radius: 13px;\n      padding: 9px 11px;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      cursor: pointer;\n      text-align: left;\n      transition: border-color 0.16s ease, background 0.16s ease;\n    }\n\n    .slot-tab.active {\n      border-color: var(--accent);\n      background: var(--bg-card);\n    }\n\n    .slot-tab-left {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      min-width: 0;\n    }\n\n    .slot-dot {\n      width: 22px;\n      height: 22px;\n      border-radius: 7px;\n      border: 1px solid rgba(128, 128, 128, 0.25);\n      flex-shrink: 0;\n    }\n\n    .slot-info {\n      display: flex;\n      flex-direction: column;\n      min-width: 0;\n    }\n\n    .slot-name {\n      font-size: 12.5px;\n      font-weight: 700;\n      color: var(--text-primary);\n    }\n\n    .slot-val {\n      font-size: 11px;\n      color: var(--text-secondary);\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .live-dot {\n      font-size: 10px;\n      font-weight: 700;\n      padding: 2px 6px;\n      border-radius: 999px;\n      background: var(--accent-soft);\n      color: var(--accent);\n      flex-shrink: 0;\n    }\n\n    /* Swatch Header Meta Bar */\n    .swatch-meta-bar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      margin-bottom: 8px;\n      padding: 0 2px;\n    }\n\n    .swatch-meta-slot {\n      font-size: 11.5px;\n      font-weight: 600;\n      color: var(--text-secondary);\n    }\n\n\n\n    /* 13-Theme Minimalist Horizontal Swatch Grid (2 Columns) */\n    .swatch-grid {\n      display: grid;\n      grid-template-columns: repeat(2, 1fr);\n      gap: 7px;\n    }\n\n    .swatch-card {\n      position: relative;\n      border-radius: 12px;\n      padding: 6px 11px;\n      height: 48px;\n      border: 1px solid rgba(128, 128, 128, 0.26);\n      box-shadow: inset 0 0 0 0.5px rgba(128, 128, 128, 0.12);\n      cursor: pointer;\n      display: flex;\n      flex-direction: row;\n      align-items: center;\n      justify-content: space-between;\n      gap: 9px;\n      text-align: left;\n      transition: transform 0.12s ease, box-shadow 0.16s ease, border-color 0.16s ease;\n    }\n\n    .swatch-card:active {\n      transform: scale(0.97);\n    }\n\n    .swatch-card.selected {\n      border-color: var(--accent);\n      box-shadow: 0 0 0 2px var(--accent);\n      z-index: 2;\n    }\n\n    .swatch-temp {\n      font-family: \"DIN Condensed\", \"Helvetica Neue\", \"Arial Narrow\", Impact, sans-serif;\n      font-size: 31px;\n      font-weight: 800;\n      line-height: 0.86;\n      letter-spacing: -0.03em;\n      transform: scaleX(0.84);\n      transform-origin: left center;\n      margin-right: -4px;\n      flex-shrink: 0;\n      display: inline-block;\n    }\n\n    .swatch-timeline {\n      flex: 1;\n      min-width: 0;\n      height: 12px;\n      border-radius: 999px;\n      overflow: hidden;\n      display: flex;\n      align-items: stretch;\n      box-shadow: inset 0 0 0 0.5px rgba(128, 128, 128, 0.22);\n    }\n\n    .swatch-tl-seg {\n      height: 100%;\n    }\n\n    .swatch-custom-badge {\n      font-family: ui-monospace, \"SF Mono\", Menlo, monospace;\n      font-size: 9px;\n      font-weight: 800;\n      letter-spacing: 0.03em;\n      line-height: 1;\n      padding: 3px 5px;\n      border-radius: 999px;\n      flex-shrink: 0;\n      border: 1px solid currentColor;\n      opacity: 0.86;\n    }\n\n    .swatch-check {\n      position: absolute;\n      top: -5px;\n      right: -5px;\n      width: 15px;\n      height: 15px;\n      border-radius: 999px;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      background: var(--accent);\n      color: #1C130C;\n      border: 1.5px solid var(--bg-card);\n      font-size: 9px;\n      font-weight: 900;\n      line-height: 1;\n      opacity: 0;\n      transform: scale(0.65);\n      pointer-events: none;\n      transition: opacity 0.15s ease, transform 0.15s ease;\n    }\n\n    .swatch-card.selected .swatch-check {\n      opacity: 1;\n      transform: scale(1);\n    }\n\n    /* Custom Color Panel */\n    .custom-panel {\n      margin-top: 8px;\n      padding: 9px 10px;\n      border-radius: 12px;\n      background: var(--bg-subtle);\n      display: flex;\n      flex-direction: column;\n      gap: 7px;\n    }\n\n    .custom-row {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n    }\n\n    .color-picker-wrap {\n      position: relative;\n      width: 38px;\n      height: 38px;\n      border-radius: 10px;\n      overflow: hidden;\n      border: 1.5px solid var(--border-strong);\n      flex-shrink: 0;\n    }\n\n    .color-picker-wrap input[type=\"color\"] {\n      position: absolute;\n      inset: -6px;\n      width: calc(100% + 12px);\n      height: calc(100% + 12px);\n      border: none;\n      padding: 0;\n      cursor: pointer;\n      background: transparent;\n    }\n\n    .hex-input {\n      flex: 1;\n      height: 38px;\n      border-radius: 10px;\n      border: 1.5px solid var(--border-hairline);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      padding: 0 11px;\n      font-family: ui-monospace, \"SF Mono\", Menlo, monospace;\n      font-size: 13.5px;\n      font-weight: 600;\n      text-transform: uppercase;\n      outline: none;\n    }\n\n    .hex-input:focus {\n      border-color: var(--accent);\n    }\n\n    .hex-input.invalid {\n      border-color: var(--danger);\n    }\n\n    .apply-hex-btn {\n      height: 38px;\n      padding: 0 12px;\n      border-radius: 10px;\n      border: none;\n      background: var(--btn-primary-bg);\n      color: var(--btn-primary-text);\n      font-size: 12.5px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n\n    .custom-quick-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      flex-wrap: wrap;\n    }\n\n    .quick-dots {\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n\n    .quick-dot {\n      width: 22px;\n      height: 22px;\n      border-radius: 999px;\n      border: 1.5px solid rgba(128, 128, 128, 0.3);\n      cursor: pointer;\n    }\n\n\n\n    /* iOS Toggle Switch */\n    .ios-switch {\n      position: relative;\n      width: 50px;\n      height: 30px;\n      flex-shrink: 0;\n      display: inline-block;\n    }\n\n    .ios-switch input {\n      opacity: 0;\n      width: 0;\n      height: 0;\n    }\n\n    .ios-slider {\n      position: absolute;\n      inset: 0;\n      background: var(--switch-off);\n      border-radius: 999px;\n      cursor: pointer;\n      transition: background 0.2s ease;\n    }\n\n    .ios-slider::before {\n      content: \"\";\n      position: absolute;\n      width: 24px;\n      height: 24px;\n      left: 3px;\n      top: 3px;\n      background: #FFFFFF;\n      border-radius: 999px;\n      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.18);\n      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);\n    }\n\n    .ios-switch input:checked + .ios-slider {\n      background: var(--switch-on);\n    }\n\n    .ios-switch input:checked + .ios-slider::before {\n      transform: translateX(20px);\n    }\n\n    /* Action Rows */\n    .action-row-btn {\n      width: 100%;\n      border: none;\n      background: transparent;\n      color: var(--text-primary);\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 13px 14px;\n      min-height: 52px;\n      text-align: left;\n      cursor: pointer;\n      transition: background 0.15s ease;\n    }\n\n    .action-row-btn + .action-row-btn {\n      border-top: 1px solid var(--border-hairline);\n    }\n\n    .action-row-btn:active {\n      background: var(--bg-subtle);\n    }\n\n    .action-row-btn.danger .row-title {\n      color: var(--danger);\n    }\n\n    .chevron {\n      color: var(--text-tertiary);\n      font-size: 16px;\n      font-weight: 700;\n      flex-shrink: 0;\n    }\n\n    /* Inspector Drawer */\n    .inspector-body {\n      display: none;\n      border-top: 1px solid var(--border-hairline);\n      padding: 12px 14px;\n      background: var(--bg-subtle);\n    }\n\n    .inspector-body.open {\n      display: block;\n    }\n\n    .code-pre {\n      margin: 0;\n      padding: 10px;\n      border-radius: 10px;\n      background: var(--bg-card);\n      border: 1px solid var(--border-hairline);\n      font-family: ui-monospace, \"SF Mono\", Menlo, monospace;\n      font-size: 11px;\n      line-height: 1.45;\n      color: var(--text-primary);\n      overflow-x: auto;\n      max-height: 220px;\n    }\n\n    .inspector-actions {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      margin-bottom: 8px;\n      gap: 8px;\n    }\n\n    .small-btn {\n      border: 1px solid var(--border-strong);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      font-size: 11.5px;\n      font-weight: 600;\n      padding: 5px 10px;\n      border-radius: 8px;\n      cursor: pointer;\n    }\n\n    /* Persistent Bottom Bar */\n    .bottom-bar {\n      position: fixed;\n      bottom: 0;\n      left: 50%;\n      transform: translateX(-50%);\n      width: 100%;\n      max-width: 440px;\n      z-index: 40;\n      background: var(--bg-card);\n      background: color-mix(in srgb, var(--bg-card) 92%, transparent);\n      backdrop-filter: blur(18px);\n      -webkit-backdrop-filter: blur(18px);\n      border-top: 1px solid var(--border-hairline);\n      box-shadow: var(--shadow-bar);\n      padding: 10px 16px calc(10px + var(--safe-bottom));\n      display: grid;\n      grid-template-columns: 1fr 1.15fr;\n      gap: 10px;\n    }\n\n    @media (min-width: 520px) {\n      .bottom-bar {\n        position: sticky;\n        left: auto;\n        transform: none;\n        max-width: none;\n      }\n    }\n\n    .bar-btn {\n      height: 46px;\n      border-radius: 14px;\n      font-size: 14px;\n      font-weight: 700;\n      cursor: pointer;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      transition: transform 0.12s ease, background 0.18s ease, color 0.18s ease;\n    }\n\n    .bar-btn:active {\n      transform: scale(0.97);\n    }\n\n    .bar-btn.secondary {\n      border: 1px solid var(--border-strong);\n      background: var(--bg-subtle);\n      color: var(--text-primary);\n    }\n\n    .bar-btn.primary {\n      border: none;\n      background: var(--btn-primary-bg);\n      color: var(--btn-primary-text);\n    }\n\n    .bar-btn.primary.dirty {\n      background: var(--btn-dirty-bg);\n      color: var(--btn-dirty-text);\n    }\n\n    /* Toast */\n    .toast {\n      position: fixed;\n      top: calc(16px + var(--safe-top));\n      left: 50%;\n      transform: translate(-50%, -20px);\n      z-index: 100;\n      background: var(--text-primary);\n      color: var(--bg-card);\n      padding: 9px 15px;\n      border-radius: 999px;\n      font-size: 12.5px;\n      font-weight: 600;\n      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24);\n      opacity: 0;\n      pointer-events: none;\n      transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);\n      max-width: 90vw;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .toast.show {\n      opacity: 1;\n      transform: translate(-50%, 0);\n    }\n\n    /* Modals */\n    .modal-backdrop {\n      position: fixed;\n      inset: 0;\n      z-index: 90;\n      background: rgba(0, 0, 0, 0.52);\n      backdrop-filter: blur(8px);\n      -webkit-backdrop-filter: blur(8px);\n      display: none;\n      align-items: center;\n      justify-content: center;\n      padding: 20px;\n    }\n\n    .modal-backdrop.open {\n      display: flex;\n    }\n\n    .modal-card {\n      width: 100%;\n      max-width: 340px;\n      background: var(--bg-card);\n      border-radius: 22px;\n      border: 1px solid var(--border-strong);\n      padding: 18px;\n      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.36);\n      display: flex;\n      flex-direction: column;\n      gap: 14px;\n    }\n\n    .modal-title {\n      font-size: 16px;\n      font-weight: 700;\n      margin: 0;\n    }\n\n    .modal-desc {\n      font-size: 13px;\n      color: var(--text-secondary);\n      margin: 0;\n      line-height: 1.45;\n    }\n\n    .modal-actions {\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      gap: 8px;\n    }\n\n    .native-preview-stage {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 14px;\n      width: 100%;\n      max-width: 380px;\n    }\n\n    .native-preview-caption {\n      color: #FFFFFF;\n      font-size: 12.5px;\n      font-weight: 600;\n      opacity: 0.9;\n      text-align: center;\n    }\n\n    /* Route C: Onboarding Badge & QWeather Credentials Card */\n    .onboarding-sample-badge {\n      margin-top: 8px;\n      padding: 5px 10px;\n      border-radius: 999px;\n      background: rgba(245, 158, 11, 0.14);\n      border: 1px solid rgba(245, 158, 11, 0.32);\n      color: var(--text-primary);\n      font-size: 11.5px;\n      font-weight: 500;\n      text-align: center;\n      line-height: 1.35;\n    }\n    .cred-card.needs-attention {\n      border: 1.5px solid var(--accent, #D97706);\n      box-shadow: 0 4px 16px rgba(217, 119, 6, 0.12);\n    }\n    .cred-summary-row {\n      width: 100%;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n      padding: 13px 14px;\n      background: transparent;\n      border: none;\n      color: var(--text-primary);\n      cursor: pointer;\n      text-align: left;\n      font: inherit;\n    }\n    .cred-summary-left {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      min-width: 0;\n      flex: 1;\n    }\n    .cred-status-dot {\n      width: 8px;\n      height: 8px;\n      border-radius: 50%;\n      flex-shrink: 0;\n      background: #10B981;\n    }\n    .cred-status-dot.missing { background: #F59E0B; }\n    .cred-status-dot.invalid { background: #EF4444; }\n    .cred-summary-text {\n      font-size: 13px;\n      font-weight: 600;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n    .cred-summary-action {\n      font-size: 12px;\n      font-weight: 600;\n      color: var(--accent, #D97706);\n      flex-shrink: 0;\n    }\n    .cred-override-badge {\n      display: inline-block;\n      margin-left: 8px;\n      padding: 2px 7px;\n      border-radius: 999px;\n      background: rgba(59, 130, 246, 0.14);\n      color: #2563EB;\n      font-size: 10.5px;\n      font-weight: 600;\n      vertical-align: middle;\n    }\n    .cred-body {\n      display: none;\n      padding: 0 14px 14px;\n      border-top: 1px solid var(--border, rgba(128,128,128,0.16));\n    }\n    .cred-body.open { display: block; }\n    .cred-banner {\n      margin-top: 10px;\n      padding: 9px 11px;\n      border-radius: 10px;\n      font-size: 12px;\n      line-height: 1.45;\n    }\n    .cred-banner.error {\n      background: rgba(239, 68, 68, 0.12);\n      border: 1px solid rgba(239, 68, 68, 0.3);\n      color: #DC2626;\n    }\n    .cred-banner.info {\n      background: rgba(245, 158, 11, 0.12);\n      border: 1px solid rgba(245, 158, 11, 0.3);\n      color: var(--text-primary);\n    }\n    .cred-guide {\n      margin-top: 10px;\n      padding: 9px 11px;\n      border-radius: 10px;\n      background: var(--surface-alt, rgba(128,128,128,0.08));\n      font-size: 12px;\n      line-height: 1.5;\n    }\n    .cred-guide summary {\n      cursor: pointer;\n      font-weight: 600;\n      color: var(--text-primary);\n      outline: none;\n    }\n    .cred-guide-steps {\n      margin: 8px 0 8px 16px;\n      padding: 0;\n      color: var(--text-secondary);\n    }\n    .cred-guide-steps li { margin-bottom: 4px; }\n    .cred-guide-actions {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 8px;\n      margin-top: 6px;\n    }\n    .cred-guide-notice {\n      margin-top: 8px;\n      font-size: 11px;\n      color: var(--text-secondary);\n      opacity: 0.85;\n    }\n    .cred-saved-box {\n      margin-top: 10px;\n      padding: 8px 10px;\n      border-radius: 10px;\n      border: 1px solid var(--border, rgba(128,128,128,0.2));\n      background: var(--surface-alt, rgba(128,128,128,0.06));\n    }\n    .cred-saved-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      padding: 4px 0;\n    }\n    .cred-saved-row + .cred-saved-row {\n      border-top: 1px solid var(--border, rgba(128,128,128,0.14));\n      margin-top: 4px;\n      padding-top: 8px;\n    }\n    .cred-saved-meta {\n      min-width: 0;\n      flex: 1;\n    }\n    .cred-saved-label {\n      display: block;\n      font-size: 11px;\n      color: var(--text-secondary);\n      margin-bottom: 2px;\n    }\n    .cred-saved-value {\n      display: block;\n      font-size: 12.5px;\n      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n      color: var(--text-primary);\n      overflow: hidden;\n      text-overflow: ellipsis;\n      white-space: nowrap;\n    }\n    .cred-copy-btn {\n      flex: 0 0 auto;\n      height: 28px;\n      padding: 0 10px;\n      border-radius: 8px;\n      border: 1px solid var(--border, rgba(128,128,128,0.28));\n      background: var(--card, transparent);\n      color: var(--text-primary);\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    .cred-copy-btn:active {\n      opacity: 0.75;\n    }\n    .cred-field {\n      margin-top: 10px;\n    }\n    .cred-field-label {\n      display: block;\n      font-size: 12px;\n      font-weight: 600;\n      color: var(--text-secondary);\n      margin-bottom: 5px;\n    }\n    .cred-input {\n      width: 100%;\n      box-sizing: border-box;\n      height: 38px;\n      padding: 0 11px;\n      border-radius: 10px;\n      border: 1px solid var(--border, rgba(128,128,128,0.25));\n      background: var(--input-bg, var(--bg, transparent));\n      color: var(--text-primary);\n      font-size: 13px;\n      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n      outline: none;\n    }\n    .cred-input:focus {\n      border-color: var(--accent, #D97706);\n    }\n    .cred-actions-row {\n      display: flex;\n      gap: 8px;\n      margin-top: 12px;\n      flex-wrap: wrap;\n    }\n    .cred-btn {\n      flex: 1;\n      min-width: 120px;\n      height: 38px;\n      border-radius: 10px;\n      border: 1px solid var(--border, rgba(128,128,128,0.25));\n      background: var(--surface-alt, rgba(128,128,128,0.08));\n      color: var(--text-primary);\n      font-size: 13px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    .cred-btn.primary {\n      background: var(--accent, #D97706);\n      border-color: transparent;\n      color: #FFFFFF;\n    }\n    .cred-btn.danger {\n      flex: 0 0 auto;\n      min-width: auto;\n      padding: 0 12px;\n      color: #DC2626;\n      border-color: rgba(239, 68, 68, 0.3);\n      background: rgba(239, 68, 68, 0.08);\n    }\n    .cred-btn:disabled {\n      opacity: 0.6;\n      cursor: not-allowed;\n    }\n    .oss-footer-notice {\n      text-align: center;\n      font-size: 11px;\n      color: var(--text-secondary);\n      opacity: 0.72;\n      padding: 8px 0 18px;\n    }\n\n  </style>\n</head>\n<body>\n  <!-- Hidden SVG Filter for Paper Speckle Texture -->\n  <svg width=\"0\" height=\"0\" style=\"position:absolute;pointer-events:none;\" aria-hidden=\"true\">\n    <defs>\n      <filter id=\"paperGrainFilter\">\n        <feTurbulence type=\"fractalNoise\" baseFrequency=\"0.85\" numOctaves=\"3\" stitchTiles=\"stitch\" />\n        <feColorMatrix type=\"saturate\" values=\"0\" />\n      </filter>\n    </defs>\n  </svg>\n\n  <div class=\"app-shell\">\n    <!-- L0: Sticky & Collapsible Live Widget Preview Stage -->\n    <header class=\"stage-wrapper\" id=\"stageWrapper\">\n      <div class=\"stage-topbar\">\n        <div class=\"stage-title-group\">\n          <div class=\"stage-title\">\n            <span>天气设置</span>\n          </div>\n        </div>\n        <div class=\"stage-controls\">\n          <button class=\"icon-pill-btn\" id=\"toggleUiThemeBtn\" type=\"button\" title=\"切换设置页明暗\">\n            <span id=\"uiThemeLabel\">自动</span>\n          </button>\n          <button class=\"icon-pill-btn\" id=\"collapseStageBtn\" type=\"button\">收起</button>\n        </div>\n      </div>\n\n      <div class=\"stage-body\">\n        <div class=\"stage-canvas-row\">\n          <div class=\"widget-frame size-medium\" id=\"liveWidget\">\n            <svg class=\"widget-grain enabled\" id=\"widgetGrain\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"none\">\n              <rect width=\"100%\" height=\"100%\" filter=\"url(#paperGrainFilter)\" />\n            </svg>\n            <div class=\"widget-mac-guide\" id=\"widgetMacGuide\"></div>\n            <div class=\"widget-inner\" id=\"widgetInner\"></div>\n          </div>\n        </div>\n\n        <div class=\"size-switcher-row\">\n          <div class=\"mini-seg\" role=\"tablist\" aria-label=\"小组件尺寸\">\n            <button type=\"button\" data-size=\"small\">小号</button>\n            <button type=\"button\" data-size=\"medium\" class=\"active\">中号</button>\n            <button type=\"button\" data-size=\"large\">大号</button>\n          </div>\n          <button type=\"button\" class=\"sim-env-btn\" id=\"simSystemBtn\">\n            <span>模拟系统:</span>\n            <strong id=\"simSystemLabel\">浅色</strong>\n          </button>\n        </div>\n        <div class=\"onboarding-sample-badge\" id=\"onboardingSampleBadge\" style=\"display:none;\">当前为示例天气 · 完成下方配置后自动切换真实数据</div>\n      </div>\n    </header>\n\n    <!-- Main Settings Scroll Area -->\n    <main class=\"content-scroll\">\n      <!-- L0.5: QWeather Credentials Onboarding & Management -->\n      <section class=\"section-group\" id=\"credSection\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">和风天气配置<span class=\"cred-override-badge\" id=\"credOverrideBadge\" style=\"display:none;\">当前由小组件参数覆盖</span></span>\n        </div>\n\n        <div class=\"card cred-card\" id=\"credCard\">\n          <button type=\"button\" class=\"cred-summary-row\" id=\"credSummaryBtn\" aria-expanded=\"false\">\n            <div class=\"cred-summary-left\">\n              <span class=\"cred-status-dot\" id=\"credStatusDot\"></span>\n              <span class=\"cred-summary-text\" id=\"credSummaryText\">未配置和风凭据</span>\n            </div>\n            <span class=\"cred-summary-action\" id=\"credSummaryAction\">展开 ▾</span>\n          </button>\n\n          <div class=\"cred-body\" id=\"credBody\">\n            <div class=\"cred-banner error\" id=\"credErrorBanner\" style=\"display:none;\"></div>\n            <div class=\"cred-banner info\" id=\"credInfoBanner\" style=\"display:none;\"></div>\n\n            <details class=\"cred-guide\" id=\"credGuide\">\n              <summary>如何免费获取？3 步搞定</summary>\n              <ol class=\"cred-guide-steps\">\n                <li>打开和风天气控制台，免费创建项目与凭据。</li>\n                <li>复制项目的专属 API Host（如 <code>*.qweatherapi.com</code>）与 API Key。</li>\n                <li>回到本页点击「从剪贴板自动识别」，再点「测试并保存」。</li>\n              </ol>\n              <div class=\"cred-guide-actions\">\n                <button type=\"button\" class=\"small-btn\" id=\"btnOpenConsole\">打开和风控制台 ↗</button>\n                <button type=\"button\" class=\"small-btn\" id=\"btnOpenDocs\">查看官方文档</button>\n              </div>\n              <div class=\"cred-guide-notice\">免费开源项目 · 严禁倒卖商用</div>\n            </details>\n\n            <div class=\"cred-field\">\n              <span class=\"cred-field-label\">认证方式</span>\n              <div class=\"seg-control cols-2\" id=\"credAuthTypeSeg\">\n                <button type=\"button\" class=\"seg-btn active\" data-val=\"key\">API Key</button>\n                <button type=\"button\" class=\"seg-btn\" data-val=\"token\">JWT Token</button>\n              </div>\n            </div>\n\n            <div class=\"cred-saved-box\" id=\"credSavedBox\" style=\"display:none;\">\n              <div class=\"cred-saved-row\">\n                <div class=\"cred-saved-meta\">\n                  <span class=\"cred-saved-label\">当前已保存 API Host</span>\n                  <span class=\"cred-saved-value\" id=\"credSavedHostMask\">****</span>\n                </div>\n                <button type=\"button\" class=\"cred-copy-btn\" id=\"btnCopyCredHost\">复制 Host</button>\n              </div>\n              <div class=\"cred-saved-row\">\n                <div class=\"cred-saved-meta\">\n                  <span class=\"cred-saved-label\" id=\"credSavedSecretLabel\">当前已保存 API Key</span>\n                  <span class=\"cred-saved-value\" id=\"credSavedSecretMask\">****</span>\n                </div>\n                <button type=\"button\" class=\"cred-copy-btn\" id=\"btnCopyCredSecret\">复制 Key</button>\n              </div>\n            </div>\n\n            <div class=\"cred-field\">\n              <label class=\"cred-field-label\" for=\"credHostInput\">API Host（专属域名）</label>\n              <input type=\"password\" class=\"cred-input\" id=\"credHostInput\" autocomplete=\"off\" autocorrect=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\"粘贴专属 API Host（*.qweatherapi.com）\" />\n            </div>\n\n            <div class=\"cred-field\">\n              <label class=\"cred-field-label\" for=\"credSecretInput\" id=\"credSecretLabel\">API Key</label>\n              <input type=\"password\" class=\"cred-input\" id=\"credSecretInput\" autocomplete=\"off\" autocorrect=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\"粘贴 32 位 API Key\" />\n            </div>\n\n            <div class=\"cred-actions-row\">\n              <button type=\"button\" class=\"cred-btn\" id=\"btnReadClipboard\">📋 从剪贴板自动识别</button>\n              <button type=\"button\" class=\"cred-btn primary\" id=\"btnTestSaveCred\">测试并保存</button>\n              <button type=\"button\" class=\"cred-btn danger\" id=\"btnClearCred\" style=\"display:none;\">清除</button>\n            </div>\n          </div>\n        </div>\n      </section>\n\n      <!-- L1: Appearance & Palette -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">主题</span>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">外观模式</div>\n            </div>\n            <div class=\"seg-control cols-3\" id=\"appearanceSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"system\">跟随系统</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"light\">始终浅色</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"dark\">始终深色</button>\n            </div>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"slot-tabs\">\n              <button type=\"button\" class=\"slot-tab active\" data-slot=\"light\" id=\"slotTabLight\">\n                <div class=\"slot-tab-left\">\n                  <span class=\"slot-dot\" id=\"slotDotLight\"></span>\n                  <div class=\"slot-info\">\n                    <span class=\"slot-name\">浅色槽位</span>\n                    <span class=\"slot-val\" id=\"slotValLight\">暖阳黄</span>\n                  </div>\n                </div>\n                <span class=\"live-dot\" id=\"liveDotLight\">生效</span>\n              </button>\n              <button type=\"button\" class=\"slot-tab\" data-slot=\"dark\" id=\"slotTabDark\">\n                <div class=\"slot-tab-left\">\n                  <span class=\"slot-dot\" id=\"slotDotDark\"></span>\n                  <div class=\"slot-info\">\n                    <span class=\"slot-name\">深色槽位</span>\n                    <span class=\"slot-val\" id=\"slotValDark\">深灰夜色</span>\n                  </div>\n                </div>\n                <span class=\"live-dot\" id=\"liveDotDark\" style=\"display:none;\">生效</span>\n              </button>\n            </div>\n\n            <div class=\"swatch-meta-bar\">\n              <span class=\"swatch-meta-slot\" id=\"swatchMetaSlot\">浅色 · 暖阳黄</span>\n            </div>\n\n            <div class=\"swatch-grid\" id=\"swatchGrid\"></div>\n\n            <div class=\"custom-panel\" id=\"customPanel\">\n              <div class=\"custom-row\">\n                <label class=\"color-picker-wrap\" title=\"选择自定义背景色\">\n                  <input type=\"color\" id=\"customColorPicker\" value=\"#3A5A40\" />\n                </label>\n                <input type=\"text\" class=\"hex-input\" id=\"customHexInput\" value=\"#3A5A40\" maxlength=\"7\" placeholder=\"#RRGGBB\" aria-label=\"自定义 HEX 色值\" />\n                <button type=\"button\" class=\"apply-hex-btn\" id=\"applyCustomBtn\">应用</button>\n              </div>\n              <div class=\"custom-quick-row\">\n                <div class=\"quick-dots\" id=\"quickDots\"></div>\n              </div>\n            </div>\n          </div>\n\n          <div class=\"row-item\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">纸感斑点纹理</div>\n            </div>\n            <label class=\"ios-switch\">\n              <input type=\"checkbox\" id=\"toggleSpeckle\" />\n              <span class=\"ios-slider\"></span>\n            </label>\n          </div>\n\n          <div class=\"row-item\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">Mac 桌面适配</div>\n            </div>\n            <label class=\"ios-switch\">\n              <input type=\"checkbox\" id=\"toggleMac\" />\n              <span class=\"ios-slider\"></span>\n            </label>\n          </div>\n        </div>\n      </section>\n\n      <!-- L2: Display & Data Preferences -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">显示</span>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">温度单位</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"tempUnitSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"C\">℃</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"F\">℉</button>\n            </div>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">定位</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"granularitySeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"district\">区县</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"city\">市</button>\n            </div>\n          </div>\n\n          <div class=\"row-item\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">地名后缀</div>\n            </div>\n            <label class=\"ios-switch\">\n              <input type=\"checkbox\" id=\"toggleSuffix\" />\n              <span class=\"ios-slider\"></span>\n            </label>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">缓存策略</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"cacheModeSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"minutes\">20 分钟</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"hourly\">整点</button>\n            </div>\n          </div>\n        </div>\n      </section>\n\n      <!-- L3: Maintenance & Diagnostics -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">操作</span>\n        </div>\n\n        <div class=\"card\">\n          <button type=\"button\" class=\"action-row-btn\" id=\"btnRefreshPreview\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">立即刷新并预览</div>\n            </div>\n            <span class=\"chevron\">›</span>\n          </button>\n\n          <button type=\"button\" class=\"action-row-btn\" id=\"btnClearCache\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">清除缓存并强制刷新</div>\n            </div>\n            <span class=\"chevron\">›</span>\n          </button>\n\n          <button type=\"button\" class=\"action-row-btn danger\" id=\"btnResetDefaults\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">恢复默认设置</div>\n            </div>\n            <span class=\"chevron\">›</span>\n          </button>\n\n          <button type=\"button\" class=\"action-row-btn\" id=\"btnToggleInspector\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">JSON 状态与 Bridge 调试器</div>\n            </div>\n            <span class=\"chevron\" id=\"inspectorChevron\">▾</span>\n          </button>\n\n          <div class=\"inspector-body\" id=\"inspectorBody\">\n            <div class=\"inspector-actions\">\n              <span class=\"inspector-status\" id=\"dirtyStatusMeta\">未修改</span>\n              <button type=\"button\" class=\"small-btn\" id=\"btnCopyJson\">复制 JSON</button>\n            </div>\n            <pre class=\"code-pre\" id=\"jsonPreview\"></pre>\n          </div>\n        </div>\n      </section>\n      <div class=\"oss-footer-notice\">免费开源项目 · 严禁倒卖商用</div>\n    </main>\n\n    <!-- L4: Persistent Bottom Action Bar -->\n    <footer class=\"bottom-bar\">\n      <button type=\"button\" class=\"bar-btn secondary\" id=\"btnNativePreview\">全尺寸原生预览</button>\n      <button type=\"button\" class=\"bar-btn primary\" id=\"btnSaveDone\">完成</button>\n    </footer>\n  </div>\n\n  <!-- Toast Notification -->\n  <div class=\"toast\" id=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n\n  <!-- Reset Confirmation Modal -->\n  <div class=\"modal-backdrop\" id=\"resetModal\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"modal-card\">\n      <h3 class=\"modal-title\">恢复默认设置？</h3>\n      <p class=\"modal-desc\">将把外观模式、浅/深色主题、纸感纹理、Mac 适配、温度单位、定位格式与缓存策略全部重置为默认值。</p>\n      <div class=\"modal-actions\">\n        <button type=\"button\" class=\"bar-btn secondary\" id=\"cancelResetBtn\" style=\"height:40px;font-size:13.5px;\">取消</button>\n        <button type=\"button\" class=\"bar-btn primary\" id=\"confirmResetBtn\" style=\"height:40px;font-size:13.5px;background:var(--danger);color:#FFF;\">确认重置</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Clear Credentials Confirmation Modal -->\n  <div class=\"modal-backdrop\" id=\"clearCredModal\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"modal-card\">\n      <h3 class=\"modal-title\">清除本地保存的和风凭据？</h3>\n      <p class=\"modal-desc\">将从本机 Keychain 移除已保存的 API Host 与密钥；不会影响你的主题、单位与外观偏好设置。</p>\n      <div class=\"modal-actions\">\n        <button type=\"button\" class=\"bar-btn secondary\" id=\"cancelClearCredBtn\" style=\"height:40px;font-size:13.5px;\">取消</button>\n        <button type=\"button\" class=\"bar-btn primary\" id=\"confirmClearCredBtn\" style=\"height:40px;font-size:13.5px;background:var(--danger);color:#FFF;\">确认清除</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Full-Size Native Preview Simulation Modal -->\n  <div class=\"modal-backdrop\" id=\"nativePreviewModal\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"native-preview-stage\">\n      <div class=\"native-preview-caption\" id=\"nativePreviewCaption\">模拟 Scriptable 原生全尺寸预览</div>\n      <div id=\"nativePreviewMount\"></div>\n      <button type=\"button\" class=\"bar-btn primary\" id=\"closeNativePreviewBtn\" style=\"width:180px;height:42px;\">关闭预览</button>\n    </div>\n  </div>\n\n  <script>window.__INITIAL_STATE__ = [/*__WEATHER_INITIAL_STATE__*/][0] || {};</script>\n  <script>\n    (function () {\n      \"use strict\";\n\n      /* 1. Initial State from Native Bridge */\n      var INIT = (window.__INITIAL_STATE__ && typeof window.__INITIAL_STATE__ === \"object\")\n        ? window.__INITIAL_STATE__\n        : {};\n      var META = (INIT.meta && typeof INIT.meta === \"object\") ? INIT.meta : {};\n      var credentialState = Object.assign({\n        configured: false,\n        authStatus: \"missing\",\n        authErrorMessage: \"\",\n        source: \"none\",\n        overriddenByWidgetParam: false,\n        hasSavedInKeychain: false,\n        authType: \"key\",\n        hostMasked: \"\",\n        credentialMasked: \"\",\n        isLegacyHost: false,\n        updatedAt: \"\"\n      }, (INIT.credentialState && typeof INIT.credentialState === \"object\") ? INIT.credentialState : {});\n      var onboardingMode = Boolean(INIT.onboardingMode);\n      var credUi = {\n        expanded: onboardingMode || !credentialState.configured || credentialState.authStatus === \"invalid\",\n        authType: credentialState.authType === \"token\" ? \"token\" : \"key\",\n        testing: false,\n        infoMessage: \"\",\n        errorMessage: credentialState.authStatus === \"invalid\" ? (credentialState.authErrorMessage || \"\") : \"\"\n      };\n      window.__SCRIPTABLE_BRIDGE_ENABLED__ = Boolean(INIT.bridgeEnabled);\n\n      /* 2. Default Settings (1:1 parity with WeatherWidgetQWeather.js) */\n      var DEFAULT_USER_SETTINGS = {\n        appearanceMode: \"system\",\n        lightThemeId: \"amber\",\n        customBgHex: \"\",\n        darkThemeId: \"dark\",\n        customDarkBgHex: \"\",\n        enableSpeckleTexture: true,\n        macContinuityMode: false,\n        cacheMode: \"minutes\",\n        tempUnit: \"C\",\n        locationGranularity: \"district\",\n        showLocationSuffix: false\n      };\n\n      /* 3. Fallback 13 THEME_PRESETS (overridden by INIT.themePresets single source of truth) */\n      var FALLBACK_PRESETS = [\n        {\n          id: \"amber\", label: \"暖阳黄\", isDark: false,\n          bgHex: \"#FCB200\", tempAccent: \"#1C130C\", textPrimary: \"#1C130C\", textSecondary: \"#AF7A10\",\n          timelineBase: \"#AB6201\", timelineRain: \"#39AEE8\", timelineNight: \"#393939\", timelineNightText: \"#FEFFF8\",\n          timelineNightDark: \"#1E160E\", timelineNightLight: \"#4A423B\", timelineDayDark: \"#8E4E00\", timelineDayLight: \"#B77712\",\n          iconCloudHex: \"#1D0B00\", iconCloudSecondaryHex: \"#5A3306\", iconSunHex: \"#FEFFF8\", iconRainHex: \"#3FC4FF\"\n        },\n        {\n          id: \"crane\", label: \"丹顶鹤\", isDark: false,\n          bgHex: \"#FFFFFF\", tempAccent: \"#C92A2A\", textPrimary: \"#18181A\", textSecondary: \"#686C73\",\n          timelineBase: \"#D9DDE3\", timelineRain: \"#3A8EBF\", timelineNight: \"#1C1D21\", timelineNightText: \"#FFFFFF\",\n          timelineNightDark: \"#111215\", timelineNightLight: \"#34363D\", timelineDayDark: \"#C4C9D2\", timelineDayLight: \"#D2D8E0\",\n          iconCloudHex: \"#18181A\", iconCloudSecondaryHex: \"#80858E\", iconSunHex: \"#C92A2A\", iconRainHex: \"#2E7DAE\"\n        },\n        {\n          id: \"washi\", label: \"宣纸墨韵\", isDark: false,\n          bgHex: \"#F2ECE1\", tempAccent: \"#B83B28\", textPrimary: \"#24211E\", textSecondary: \"#736B60\",\n          timelineBase: \"#DDD4C3\", timelineRain: \"#6BA2C7\", timelineNight: \"#2C2926\", timelineNightText: \"#F5F0E6\",\n          timelineNightDark: \"#1D1B19\", timelineNightLight: \"#4C4742\", timelineDayDark: \"#C5B9A4\", timelineDayLight: \"#CFC3AE\",\n          iconCloudHex: \"#2B2723\", iconCloudSecondaryHex: \"#877E72\", iconSunHex: \"#D4522E\", iconRainHex: \"#357CA5\"\n        },\n        {\n          id: \"gray\", label: \"极简雾灰\", isDark: false,\n          bgHex: \"#E3E3E3\", tempAccent: \"#3D3D3D\", textPrimary: \"#3D3D3D\", textSecondary: \"#8C8C8C\",\n          timelineBase: \"#C9C9C9\", timelineRain: \"#6DA9D6\", timelineNight: \"#4A4A4A\", timelineNightText: \"#F5F5F5\",\n          timelineNightDark: \"#2E2E2E\", timelineNightLight: \"#727272\", timelineDayDark: \"#6E6E6E\", timelineDayLight: \"#B3B3B3\",\n          iconCloudHex: \"#3D3D3D\", iconCloudSecondaryHex: \"#7A7A7A\", iconSunHex: \"#A5A5A5\", iconRainHex: \"#949494\"\n        },\n        {\n          id: \"matcha\", label: \"青岚抹茶\", isDark: false,\n          bgHex: \"#C7D3BE\", tempAccent: \"#1D2C1F\", textPrimary: \"#1D2C1F\", textSecondary: \"#4D614F\",\n          timelineBase: \"#A4B599\", timelineRain: \"#58A4C8\", timelineNight: \"#2C3B30\", timelineNightText: \"#F4F7F0\",\n          timelineNightDark: \"#1E2B22\", timelineNightLight: \"#435648\", timelineDayDark: \"#889C7C\", timelineDayLight: \"#9BB08D\",\n          iconCloudHex: \"#223325\", iconCloudSecondaryHex: \"#607562\", iconSunHex: \"#D47E16\", iconRainHex: \"#267BA8\"\n        },\n        {\n          id: \"glacier\", label: \"北欧冰雾\", isDark: false,\n          bgHex: \"#CBDCE6\", tempAccent: \"#152A3B\", textPrimary: \"#152A3B\", textSecondary: \"#496578\",\n          timelineBase: \"#A4C0D1\", timelineRain: \"#55A5D6\", timelineNight: \"#1F3648\", timelineNightText: \"#F0F6FA\",\n          timelineNightDark: \"#132433\", timelineNightLight: \"#35536B\", timelineDayDark: \"#83A7BE\", timelineDayLight: \"#9AB8CB\",\n          iconCloudHex: \"#1B3447\", iconCloudSecondaryHex: \"#628299\", iconSunHex: \"#D47C15\", iconRainHex: \"#1D77B0\"\n        },\n        {\n          id: \"sakura\", label: \"暮樱烟粉\", isDark: false,\n          bgHex: \"#E5CDD0\", tempAccent: \"#3A1E28\", textPrimary: \"#3A1E28\", textSecondary: \"#78535E\",\n          timelineBase: \"#CCAAB0\", timelineRain: \"#689EC7\", timelineNight: \"#3D242E\", timelineNightText: \"#FBF2F4\",\n          timelineNightDark: \"#29161E\", timelineNightLight: \"#5B3B48\", timelineDayDark: \"#B38B93\", timelineDayLight: \"#C6A4AA\",\n          iconCloudHex: \"#42232F\", iconCloudSecondaryHex: \"#8F6A76\", iconSunHex: \"#C8661B\", iconRainHex: \"#3176A3\"\n        },\n        {\n          id: \"terracotta\", label: \"落日陶土\", isDark: true,\n          bgHex: \"#9C3F29\", tempAccent: \"#FDE3A0\", textPrimary: \"#FFF8EE\", textSecondary: \"#F0C8B6\",\n          timelineBase: \"#7B2F1D\", timelineRain: \"#2A78A0\", timelineNight: \"#381D17\", timelineNightText: \"#FFF8EE\",\n          timelineNightDark: \"#24110D\", timelineNightLight: \"#542E25\", timelineDayDark: \"#561E11\", timelineDayLight: \"#732B1A\",\n          iconCloudHex: \"#FFF6EA\", iconCloudSecondaryHex: \"#DDA894\", iconSunHex: \"#FAD85E\", iconRainHex: \"#72D2F7\"\n        },\n        {\n          id: \"burgundy\", label: \"微醺酒红\", isDark: true,\n          bgHex: \"#52202B\", tempAccent: \"#F5C97B\", textPrimary: \"#FAF2EE\", textSecondary: \"#BE929B\",\n          timelineBase: \"#6E2C3B\", timelineRain: \"#2C759E\", timelineNight: \"#301219\", timelineNightText: \"#FAF2EE\",\n          timelineNightDark: \"#0E0306\", timelineNightLight: \"#1B070C\", timelineDayDark: \"#7D3546\", timelineDayLight: \"#A85266\",\n          iconCloudHex: \"#F7ECE8\", iconCloudSecondaryHex: \"#C497A0\", iconSunHex: \"#F7CC6B\", iconRainHex: \"#64C6F2\"\n        },\n        {\n          id: \"espresso\", label: \"焙茶摩卡\", isDark: true,\n          bgHex: \"#3B312B\", tempAccent: \"#F4A950\", textPrimary: \"#F7F1E8\", textSecondary: \"#AB9C90\",\n          timelineBase: \"#574437\", timelineRain: \"#2D7FA8\", timelineNight: \"#241D19\", timelineNightText: \"#F7F1E8\",\n          timelineNightDark: \"#0B0806\", timelineNightLight: \"#181310\", timelineDayDark: \"#634C3E\", timelineDayLight: \"#8F705C\",\n          iconCloudHex: \"#F4ECE2\", iconCloudSecondaryHex: \"#B5A395\", iconSunHex: \"#F5B749\", iconRainHex: \"#5EC2EE\"\n        },\n        {\n          id: \"pine\", label: \"松烟黛绿\", isDark: true,\n          bgHex: \"#1E3A30\", tempAccent: \"#EBD078\", textPrimary: \"#F2F5F0\", textSecondary: \"#8AA89B\",\n          timelineBase: \"#284F41\", timelineRain: \"#287BA3\", timelineNight: \"#13261F\", timelineNightText: \"#EBF2EC\",\n          timelineNightDark: \"#050D0A\", timelineNightLight: \"#0C1A15\", timelineDayDark: \"#305E4E\", timelineDayLight: \"#4D8572\",\n          iconCloudHex: \"#EEF4EE\", iconCloudSecondaryHex: \"#90AFA1\", iconSunHex: \"#F2CE5B\", iconRainHex: \"#5CC4F0\"\n        },\n        {\n          id: \"blue\", label: \"深海藏青\", isDark: true,\n          bgHex: \"#204680\", tempAccent: \"#F8E060\", textPrimary: \"#FCFCFC\", textSecondary: \"#889DBB\",\n          timelineBase: \"#1A3C70\", timelineRain: \"#39AEE8\", timelineNight: \"#143060\", timelineNightText: \"#FCFCFC\",\n          timelineNightDark: \"#0B1C3A\", timelineNightLight: \"#122B54\", timelineDayDark: \"#3B65A6\", timelineDayLight: \"#658FD1\",\n          iconCloudHex: \"#FCFCFC\", iconCloudSecondaryHex: \"#B8C9E1\", iconSunHex: \"#F8E060\", iconRainHex: \"#3FC4FF\"\n        },\n        {\n          id: \"dark\", label: \"深灰夜色\", isDark: true,\n          bgHex: \"#2E3238\", tempAccent: \"#FFC21A\", textPrimary: \"#F4F6F8\", textSecondary: \"#8B9098\",\n          timelineBase: \"#945400\", timelineRain: \"#39AEE8\", timelineNight: \"#3A3F47\", timelineNightText: \"#FEFFF8\",\n          timelineNightDark: \"#4B515B\", timelineNightLight: \"#767F8D\", timelineDayDark: \"#7A4500\", timelineDayLight: \"#A8670E\",\n          iconCloudHex: \"#FCB200\", iconCloudSecondaryHex: \"#9C6A00\", iconSunHex: \"#FEFFF8\", iconRainHex: \"#39AEE8\"\n        }\n      ];\n\n      function normalizePreset(p) {\n        var bg = p.bgHex || p.bg || \"#FCB200\";\n        var label = p.label || p.name || p.id || \"\";\n        return {\n          id: p.id,\n          label: label,\n          name: label,\n          isDark: Boolean(p.isDark),\n          bgHex: bg,\n          bg: bg,\n          tempAccent: p.tempAccent,\n          textPrimary: p.textPrimary,\n          textSecondary: p.textSecondary,\n          timelineBase: p.timelineBase,\n          timelineRain: p.timelineRain,\n          timelineNight: p.timelineNight,\n          timelineNightText: p.timelineNightText,\n          timelineNightDark: p.timelineNightDark,\n          timelineNightLight: p.timelineNightLight,\n          timelineDayDark: p.timelineDayDark,\n          timelineDayLight: p.timelineDayLight,\n          iconCloudHex: p.iconCloudHex || p.iconCloud,\n          iconCloudSecondaryHex: p.iconCloudSecondaryHex || p.iconCloudSec,\n          iconSunHex: p.iconSunHex || p.iconSun,\n          iconRainHex: p.iconRainHex || p.iconRain,\n          iconCloud: p.iconCloudHex || p.iconCloud,\n          iconCloudSec: p.iconCloudSecondaryHex || p.iconCloudSec,\n          iconSun: p.iconSunHex || p.iconSun,\n          iconRain: p.iconRainHex || p.iconRain\n        };\n      }\n\n      var THEME_PRESETS = {};\n      var PRESET_ORDER = [];\n      var rawPresets = (Array.isArray(INIT.themePresets) && INIT.themePresets.length > 0)\n        ? INIT.themePresets\n        : FALLBACK_PRESETS;\n      for (var pi = 0; pi < rawPresets.length; pi++) {\n        var normP = normalizePreset(rawPresets[pi]);\n        if (normP && normP.id) {\n          THEME_PRESETS[normP.id] = normP;\n          PRESET_ORDER.push(normP.id);\n        }\n      }\n\n      var QUICK_CUSTOM_HEX = [\"#3A5A40\", \"#1D3557\", \"#B56576\", \"#D4A373\", \"#2B2D42\", \"#E9D8A6\"];\n\n      /* 4. HTML Escape & String Utilities */\n      function escapeHtml(str) {\n        return String(str === undefined || str === null ? \"\" : str)\n          .replace(/&/g, \"&amp;\")\n          .replace(/</g, \"&lt;\")\n          .replace(/>/g, \"&gt;\")\n          .replace(/\"/g, \"&quot;\")\n          .replace(/'/g, \"&#39;\");\n      }\n\n      function stripLocationSuffix(name) {\n        var s = String(name || \"\").trim();\n        if (!s) return \"\";\n        if (s.length > 5 && /特别行政区$/.test(s)) {\n          return s.replace(/特别行政区$/, \"\");\n        }\n        if (/新区$/.test(s)) {\n          return s;\n        }\n        if (s.length > 2 && /[市区县]$/.test(s)) {\n          return s.slice(0, -1);\n        }\n        return s;\n      }\n\n      /* 5. Color Math & buildCustomTheme (1:1 parity with WeatherWidgetQWeather.js) */\n      function normalizeHex(raw) {\n        if (typeof raw !== \"string\") return \"\";\n        var trimmed = raw.trim();\n        if (!trimmed) return \"\";\n        var match = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);\n        if (!match) return \"\";\n        var hex = match[1].toUpperCase();\n        if (hex.length === 3) {\n          hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];\n        }\n        return \"#\" + hex;\n      }\n\n      function hexToRgb(hex) {\n        var clean = normalizeHex(hex).slice(1);\n        var intVal = parseInt(clean, 16);\n        return {\n          r: (intVal >> 16) & 255,\n          g: (intVal >> 8) & 255,\n          b: intVal & 255\n        };\n      }\n\n      function rgbToHex(r, g, b) {\n        function ch(v) {\n          var n = Math.max(0, Math.min(255, Math.round(v)));\n          return (n < 16 ? \"0\" : \"\") + n.toString(16).toUpperCase();\n        }\n        return \"#\" + ch(r) + ch(g) + ch(b);\n      }\n\n      function blendHex(hexA, hexB, t) {\n        var a = hexToRgb(hexA);\n        var b = hexToRgb(hexB);\n        var ratio = Math.max(0, Math.min(1, Number(t) || 0));\n        return rgbToHex(\n          a.r + (b.r - a.r) * ratio,\n          a.g + (b.g - a.g) * ratio,\n          a.b + (b.b - a.b) * ratio\n        );\n      }\n\n      function relativeLuminance(hex) {\n        var norm = normalizeHex(hex);\n        if (!norm) return 0;\n        var rgb = hexToRgb(norm);\n        function toLinear(c) {\n          var s = c / 255;\n          return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);\n        }\n        return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);\n      }\n\n      function contrastRatio(hexA, hexB) {\n        var ya = relativeLuminance(hexA);\n        var yb = relativeLuminance(hexB);\n        var lighter = Math.max(ya, yb);\n        var darker = Math.min(ya, yb);\n        return (lighter + 0.05) / (darker + 0.05);\n      }\n\n      function rgbDistance(hexA, hexB) {\n        var normA = normalizeHex(hexA);\n        var normB = normalizeHex(hexB);\n        if (!normA || !normB) return 0;\n        var a = hexToRgb(normA);\n        var b = hexToRgb(normB);\n        var dr = a.r - b.r;\n        var dg = a.g - b.g;\n        var db = a.b - b.b;\n        return Math.sqrt(dr * dr + dg * dg + db * db);\n      }\n\n      function ensureHexMinContrast(hex, bgHex, targetHex, minCR) {\n        var minVal = typeof minCR === \"number\" ? minCR : 1.45;\n        var candidate = normalizeHex(hex) || hex;\n        var normBg = normalizeHex(bgHex) || bgHex;\n        var normTarget = normalizeHex(targetHex) || targetHex;\n        if (contrastRatio(candidate, normBg) >= minVal) return candidate;\n        for (var step = 1; step <= 24; step++) {\n          var mixed = blendHex(candidate, normTarget, step / 24);\n          if (contrastRatio(mixed, normBg) >= minVal) return mixed;\n        }\n        return normTarget;\n      }\n\n      function resolveCustomRainColor(bgHex, isBgDark) {\n        var defaultRain = \"#39AEE8\";\n        if (contrastRatio(defaultRain, bgHex) >= 1.50 && rgbDistance(defaultRain, bgHex) >= 75) {\n          return defaultRain;\n        }\n        if (isBgDark) {\n          var iceBlue = \"#7ED4FF\";\n          if (contrastRatio(iceBlue, bgHex) >= 1.55 && rgbDistance(iceBlue, bgHex) >= 75) {\n            return iceBlue;\n          }\n          return ensureHexMinContrast(\"#145A8A\", bgHex, \"#FFFFFF\", 1.55);\n        }\n        return ensureHexMinContrast(\"#145A8A\", bgHex, \"#0B2E4A\", 1.55);\n      }\n\n      function buildCustomTheme(rawHex, fallbackIsDark) {\n        var norm = normalizeHex(rawHex);\n        if (!norm) {\n          return THEME_PRESETS[fallbackIsDark ? \"dark\" : \"amber\"] || THEME_PRESETS[PRESET_ORDER[0]];\n        }\n\n        var rgb = hexToRgb(norm);\n        var luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;\n        var relY = relativeLuminance(norm);\n        var isBgDark = luminance < 0.52;\n        var timelineRain = resolveCustomRainColor(norm, isBgDark);\n\n        if (isBgDark) {\n          var timelineDayDark = ensureHexMinContrast(blendHex(norm, \"#FFFFFF\", 0.24), norm, \"#FFFFFF\", 1.50);\n          var timelineDayLight = ensureHexMinContrast(blendHex(norm, \"#FFFFFF\", 0.48), norm, \"#FFFFFF\", 2.40);\n          var timelineNightDark;\n          var timelineNightLight;\n          if (relY >= 0.08) {\n            timelineNightLight = ensureHexMinContrast(blendHex(norm, \"#000000\", 0.36), norm, \"#000000\", 1.50);\n            timelineNightDark = ensureHexMinContrast(blendHex(norm, \"#000000\", 0.62), norm, \"#000000\", 2.10);\n          } else {\n            timelineNightDark = ensureHexMinContrast(blendHex(norm, \"#8C9CB2\", 0.42), norm, \"#A8B8CE\", 1.50);\n            timelineNightLight = ensureHexMinContrast(blendHex(norm, \"#C4D2E4\", 0.58), norm, \"#DCE6F2\", 2.60);\n          }\n          var darkCloudSec = blendHex(norm, \"#FFFFFF\", 0.64);\n          return {\n            id: \"custom\",\n            cacheKey: \"custom-\" + norm.slice(1).toLowerCase(),\n            isDark: true,\n            isLightThemeOption: true,\n            label: \"自定义颜色\",\n            name: \"自定义 \" + norm,\n            bgHex: norm,\n            bg: norm,\n            tempAccent: \"#F8E060\",\n            textPrimary: \"#FFFFFF\",\n            textSecondary: blendHex(norm, \"#FFFFFF\", 0.55),\n            timelineBase: timelineDayDark,\n            timelineRain: timelineRain,\n            timelineNight: timelineNightDark,\n            timelineNightText: \"#FFFFFF\",\n            timelineNightDark: timelineNightDark,\n            timelineNightLight: timelineNightLight,\n            timelineDayDark: timelineDayDark,\n            timelineDayLight: timelineDayLight,\n            iconCloudHex: \"#FFFFFF\",\n            iconCloudSecondaryHex: darkCloudSec,\n            iconSunHex: \"#F8E060\",\n            iconRainHex: timelineRain,\n            iconCloud: \"#FFFFFF\",\n            iconCloudSec: darkCloudSec,\n            iconSun: \"#F8E060\",\n            iconRain: timelineRain\n          };\n        }\n\n        var lDayLight = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.26), norm, \"#1C130C\", 1.48);\n        var lDayDark = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.52), norm, \"#1C130C\", 2.20);\n        var lNightLight = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.58), norm, \"#1C130C\", 2.60);\n        var lNightDark = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.85), norm, \"#1C130C\", 4.00);\n        var lightCloudSec = blendHex(norm, \"#1C130C\", 0.64);\n        var lightSun = luminance > 0.82 ? \"#9E9E9E\" : \"#FEFFF8\";\n        return {\n          id: \"custom\",\n          cacheKey: \"custom-\" + norm.slice(1).toLowerCase(),\n          isDark: false,\n          isLightThemeOption: true,\n          label: \"自定义颜色\",\n          name: \"自定义 \" + norm,\n          bgHex: norm,\n          bg: norm,\n          tempAccent: \"#1C130C\",\n          textPrimary: \"#1C130C\",\n          textSecondary: blendHex(norm, \"#1C130C\", 0.48),\n          timelineBase: blendHex(norm, \"#1C130C\", 0.22),\n          timelineRain: timelineRain,\n          timelineNight: blendHex(norm, \"#1C130C\", 0.72),\n          timelineNightText: \"#FEFFF8\",\n          timelineNightDark: lNightDark,\n          timelineNightLight: lNightLight,\n          timelineDayDark: lDayDark,\n          timelineDayLight: lDayLight,\n          iconCloudHex: \"#1C130C\",\n          iconCloudSecondaryHex: lightCloudSec,\n          iconSunHex: lightSun,\n          iconRainHex: timelineRain,\n          iconCloud: \"#1C130C\",\n          iconCloudSec: lightCloudSec,\n          iconSun: lightSun,\n          iconRain: timelineRain\n        };\n      }\n\n      /* 6. Sample Weather Snapshot Fallback */\n      var SAMPLE_SNAPSHOT = {\n        location: \"西湖区\",\n        cityRaw: \"杭州市\",\n        districtRaw: \"西湖区\",\n        currentTemp: 22,\n        high: 26,\n        low: 14,\n        currentCondition: \"partly_cloudy\",\n        conditionText: \"多云\",\n        startHour: 12,\n        hourly: [\n          \"partly_cloudy\", \"partly_cloudy\", \"cloudy\", \"cloudy\", \"light_rain\", \"rain\",\n          \"rain\", \"cloudy\", \"partly_cloudy\", \"clear\", \"clear\", \"clear\",\n          \"clear\", \"clear\", \"partly_cloudy\", \"partly_cloudy\", \"cloudy\", \"clear\",\n          \"clear\", \"clear\", \"clear\", \"partly_cloudy\", \"partly_cloudy\", \"clear\"\n        ],\n        hourlyTemps: [22, 24, 25, 26, 24, 22, 20, 19, 18, 17, 16, 15, 14, 14, 15, 16, 17, 19, 21, 23, 24, 25, 24, 22],\n        hourlyTimes: [],\n        daily: [\n          { label: \"今\", cond: \"partly_cloudy\", max: 26, min: 14, sunrise: \"06:30\", sunset: \"18:45\" },\n          { label: \"明\", cond: \"rain\", max: 21, min: 13, sunrise: \"06:31\", sunset: \"18:44\" },\n          { label: \"周日\", cond: \"clear\", max: 24, min: 12, sunrise: \"06:32\", sunset: \"18:43\" },\n          { label: \"周一\", cond: \"clear\", max: 25, min: 14, sunrise: \"06:32\", sunset: \"18:42\" },\n          { label: \"周二\", cond: \"cloudy\", max: 22, min: 15, sunrise: \"06:33\", sunset: \"18:41\" },\n          { label: \"周三\", cond: \"rain\", max: 19, min: 12, sunrise: \"06:34\", sunset: \"18:40\" },\n          { label: \"周四\", cond: \"partly_cloudy\", max: 23, min: 13, sunrise: \"06:35\", sunset: \"18:39\" },\n          { label: \"周五\", cond: \"cloudy\", max: 22, min: 14, sunrise: \"06:36\", sunset: \"18:38\" }\n        ]\n      };\n\n      /* 7. Timeline Helpers (1:1 parity with WeatherWidgetQWeather.js) */\n      function parseIsoLocalTime(fxTime) {\n        if (typeof fxTime !== \"string\") return null;\n        var m = fxTime.match(/^(\\d{4}-\\d{2}-\\d{2})T(\\d{2}):(\\d{2})/);\n        if (!m) return null;\n        var hh = parseInt(m[2], 10);\n        var mm = parseInt(m[3], 10);\n        if (isNaN(hh) || isNaN(mm)) return null;\n        return { date: m[1], hour: hh, minute: mm, totalMinutes: hh * 60 + mm };\n      }\n\n      function parseHHMM(str) {\n        if (typeof str !== \"string\") return null;\n        var m = str.trim().match(/^(\\d{1,2}):(\\d{2})$/);\n        if (!m) return null;\n        var h = parseInt(m[1], 10);\n        var mi = parseInt(m[2], 10);\n        if (h < 0 || h > 23 || mi < 0 || mi > 59) return null;\n        return h * 60 + mi;\n      }\n\n      function isDaylightSlot(fxTime, dailyList, fallbackHour) {\n        var parsed = parseIsoLocalTime(fxTime);\n        if (!parsed) {\n          var h = Number(fallbackHour);\n          if (isNaN(h)) return true;\n          return h >= 7 && h < 19;\n        }\n        var sunriseMin = null;\n        var sunsetMin = null;\n        if (Array.isArray(dailyList) && dailyList.length > 0) {\n          var matched = null;\n          for (var i = 0; i < dailyList.length; i++) {\n            if (dailyList[i] && dailyList[i].fxDate === parsed.date) {\n              matched = dailyList[i];\n              break;\n            }\n          }\n          if (!matched) matched = dailyList[0];\n          if (matched) {\n            sunriseMin = parseHHMM(matched.sunrise);\n            sunsetMin = parseHHMM(matched.sunset);\n          }\n        }\n        if (sunriseMin === null || sunsetMin === null || sunsetMin <= sunriseMin) {\n          sunriseMin = 7 * 60;\n          sunsetMin = 19 * 60;\n        }\n        return parsed.totalMinutes >= sunriseMin && parsed.totalMinutes < sunsetMin;\n      }\n\n      function isPrecipCondition(cond) {\n        return cond === \"light_rain\" || cond === \"rain\" || cond === \"heavy_rain\" ||\n          cond === \"thunder\" || cond === \"thunder_hail\" || cond === \"sleet\" ||\n          cond === \"light_snow\" || cond === \"snow\" || cond === \"heavy_snow\";\n      }\n\n      function timelineSegmentHex(condition, temp, minTemp, maxTemp, isDay, theme) {\n        if (isPrecipCondition(condition)) return theme.timelineRain;\n        var t = maxTemp === minTemp ? 0 : Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));\n        if (!isDay) {\n          var nightT = Math.pow(t, 0.75);\n          return blendHex(theme.timelineNightDark, theme.timelineNightLight, nightT);\n        }\n        return blendHex(theme.timelineDayLight, theme.timelineDayDark, t);\n      }\n\n      /* 8. Application State */\n      var baselineSettings = Object.assign({}, DEFAULT_USER_SETTINGS, INIT.settings || {});\n      var settings = Object.assign({}, baselineSettings);\n      var weatherSnapshot = (INIT.weatherSnapshot && typeof INIT.weatherSnapshot === \"object\")\n        ? INIT.weatherSnapshot\n        : null;\n\n      var initialFamily = (META.family === \"small\" || META.family === \"large\") ? META.family : \"medium\";\n      var initialSystemDark = typeof META.systemDark === \"boolean\"\n        ? META.systemDark\n        : (typeof window.matchMedia === \"function\" && window.matchMedia(\"(prefers-color-scheme: dark)\").matches);\n\n      var uiState = {\n        editingSlot: \"light\",\n        previewSize: initialFamily,\n        simulatedSystemDark: initialSystemDark,\n        stageCollapsed: false,\n        inspectorOpen: false,\n        uiThemeOverride: \"auto\",\n        bridgeLog: []\n      };\n\n      function getActiveSlot() {\n        if (settings.appearanceMode === \"light\") return \"light\";\n        if (settings.appearanceMode === \"dark\") return \"dark\";\n        return uiState.simulatedSystemDark ? \"dark\" : \"light\";\n      }\n      uiState.editingSlot = getActiveSlot();\n\n      /* 9. 40ms Serial Micro-Queue Bridge (Compatible with Scriptable WebView) */\n      var bridgeSeq = 1;\n      var bridgeQueue = [];\n      var bridgeDraining = false;\n      var bridgePending = {};\n\n      function drainBridgeQueue() {\n        if (bridgeDraining) return;\n        if (bridgeQueue.length === 0) return;\n        bridgeDraining = true;\n        var item = bridgeQueue.shift();\n        if (window.__SCRIPTABLE_BRIDGE_ENABLED__) {\n          try {\n            window.location.href = item.url;\n          } catch (_) {}\n        }\n        setTimeout(function () {\n          bridgeDraining = false;\n          drainBridgeQueue();\n        }, 40);\n      }\n\n      function sendToNative(action, payload) {\n        var reqId = \"req_\" + (bridgeSeq++);\n        var safeLogPayload = {};\n        if (payload && typeof payload === \"object\") {\n          Object.keys(payload).forEach(function (k) {\n            if (/host|key|token|secret|credential/i.test(k)) {\n              safeLogPayload[k] = payload[k] ? \"[REDACTED]\" : \"\";\n            } else {\n              safeLogPayload[k] = payload[k];\n            }\n          });\n        }\n        var entry = {\n          ts: new Date().toLocaleTimeString(\"zh-CN\", { hour12: false }),\n          reqId: reqId,\n          action: action,\n          payload: safeLogPayload\n        };\n        uiState.bridgeLog.unshift(entry);\n        if (uiState.bridgeLog.length > 6) uiState.bridgeLog.pop();\n        renderInspector();\n\n        if (!window.__SCRIPTABLE_BRIDGE_ENABLED__) {\n          return Promise.resolve({ ok: true, simulated: true, reqId: reqId });\n        }\n\n        var url = \"scriptable-weather://\" + encodeURIComponent(action) +\n          \"?reqId=\" + encodeURIComponent(reqId) +\n          \"&payload=\" + encodeURIComponent(JSON.stringify(payload || {}));\n\n        return new Promise(function (resolve) {\n          var timer = setTimeout(function () {\n            if (bridgePending[reqId]) {\n              delete bridgePending[reqId];\n              resolve({ ok: false, timeout: true, message: \"原生操作响应超时\" });\n            }\n          }, 15000);\n          bridgePending[reqId] = { resolve: resolve, timer: timer };\n          bridgeQueue.push({ reqId: reqId, url: url });\n          drainBridgeQueue();\n        });\n      }\n\n      window.__WEATHER_BRIDGE_RESOLVE__ = function (reqId, result) {\n        var pending = bridgePending[reqId];\n        if (pending) {\n          clearTimeout(pending.timer);\n          delete bridgePending[reqId];\n          pending.resolve(result || { ok: true });\n        }\n      };\n      window.__onNativeResult = window.__WEATHER_BRIDGE_RESOLVE__;\n\n      /* 10. Helpers */\n      function getActiveSnapshot() {\n        return weatherSnapshot || SAMPLE_SNAPSHOT;\n      }\n\n      function formatTemp(tempC) {\n        var n = Number(tempC);\n        if (!isFinite(n)) return \"--\";\n        if (settings.tempUnit === \"F\") {\n          return Math.round(n * 9 / 5 + 32);\n        }\n        return Math.round(n);\n      }\n\n      function getLocationText() {\n        var snap = getActiveSnapshot();\n        var raw = \"\";\n        if (weatherSnapshot && typeof weatherSnapshot.location === \"string\" && weatherSnapshot.location.trim()) {\n          raw = weatherSnapshot.location.trim();\n        } else {\n          raw = settings.locationGranularity === \"city\"\n            ? (snap.cityRaw || \"杭州市\")\n            : (snap.districtRaw || \"西湖区\");\n        }\n        return settings.showLocationSuffix ? raw : stripLocationSuffix(raw);\n      }\n\n      function getSlotTheme(slot) {\n        var id = slot === \"dark\" ? settings.darkThemeId : settings.lightThemeId;\n        var customHex = slot === \"dark\" ? settings.customDarkBgHex : settings.customBgHex;\n        if (id === \"custom\") {\n          return buildCustomTheme(customHex || (slot === \"dark\" ? \"#2B2D42\" : \"#3A5A40\"), slot === \"dark\");\n        }\n        return THEME_PRESETS[id] || THEME_PRESETS[slot === \"dark\" ? \"dark\" : \"amber\"] || THEME_PRESETS[PRESET_ORDER[0]];\n      }\n\n      function getDirtyFields() {\n        var changed = [];\n        var keys = Object.keys(DEFAULT_USER_SETTINGS);\n        for (var i = 0; i < keys.length; i++) {\n          var k = keys[i];\n          if (settings[k] !== baselineSettings[k]) {\n            changed.push(k);\n          }\n        }\n        return changed;\n      }\n\n      function isLocationDisplayDirty() {\n        return settings.locationGranularity !== baselineSettings.locationGranularity ||\n          settings.showLocationSuffix !== baselineSettings.showLocationSuffix;\n      }\n\n      /* 11. Geometric Vector Weather Icons (1:1 port of drawWeatherIcon for all 16 VALID_CONDITIONS) */\n      function renderWeatherSvg(rawCond, theme, size, isMainHeader) {\n        var s = size || 48;\n        var cond = String(rawCond || \"partly_cloudy\");\n        if (cond === \"sun\") cond = \"clear\";\n        if (cond === \"partly\") cond = \"partly_cloudy\";\n        if (cond === \"cloud\") cond = \"cloudy\";\n\n        var bgHex = theme.bgHex || theme.bg || \"#FCB200\";\n        var cSun = theme.iconSunHex || theme.iconSun || \"#FEFFF8\";\n        var cCloud = theme.iconCloudHex || theme.iconCloud || \"#1D0B00\";\n        var cCloudSec = theme.iconCloudSecondaryHex || theme.iconCloudSec || cCloud;\n        var cRain = theme.iconRainHex || theme.iconRain || \"#3FC4FF\";\n\n        function f(v) { return (Math.round(v * 100) / 100); }\n        function svgCircle(cx, cy, r, fill) {\n          return '<circle cx=\"' + f(cx) + '\" cy=\"' + f(cy) + '\" r=\"' + f(r) + '\" fill=\"' + fill + '\"/>';\n        }\n        function svgPill(x, y, w, h, fill) {\n          var rx = Math.min(w, h) / 2;\n          return '<rect x=\"' + f(x) + '\" y=\"' + f(y) + '\" width=\"' + f(w) + '\" height=\"' + f(h) + '\" rx=\"' + f(rx) + '\" ry=\"' + f(rx) + '\" fill=\"' + fill + '\"/>';\n        }\n        function svgPolygon(pts, fill) {\n          var pStr = pts.map(function (pt) { return f(pt[0]) + \",\" + f(pt[1]); }).join(\" \");\n          return '<polygon points=\"' + pStr + '\" fill=\"' + fill + '\"/>';\n        }\n        function svgCloud(x, y, w, h, fill) {\n          var yB = y + h;\n          var r1 = 0.25 * h;\n          var cx1 = x + r1;\n          var cy1 = yB - r1;\n          var r2 = 0.29 * h;\n          var cx2 = x + w - r2;\n          var cy2 = yB - r2;\n          var rh = 0.44 * h;\n          return '<rect x=\"' + f(cx1) + '\" y=\"' + f(yB - rh) + '\" width=\"' + f(cx2 - cx1) + '\" height=\"' + f(rh) + '\" fill=\"' + fill + '\"/>' +\n            svgCircle(cx1, cy1, r1, fill) +\n            svgCircle(cx2, cy2, r2, fill) +\n            svgCircle(x + 0.32 * w, y + 0.60 * h, 0.28 * h, fill) +\n            svgCircle(x + 0.56 * w, y + 0.42 * h, 0.42 * h, fill);\n        }\n        function svgDoubleStormCloud() {\n          var pad = 2.6;\n          return svgCloud(31.5, 9.5, 56, 35, cCloudSec) +\n            svgCloud(12.5 - pad, 20 - pad, 68 + pad * 2, 40 + pad * 2, bgHex) +\n            svgCloud(12.5, 20, 68, 40, cCloud);\n        }\n        function svgDrop(mx, my, len, thick, angleDeg, fill) {\n          var d = Math.max(4, thick);\n          var r = d / 2;\n          var segLen = Math.max(1, len - d);\n          var rad = (angleDeg * Math.PI) / 180;\n          var ux = -Math.sin(rad);\n          var uy = Math.cos(rad);\n          var nx = -uy;\n          var ny = ux;\n          var half = segLen / 2;\n          var c1x = mx - ux * half;\n          var c1y = my - uy * half;\n          var c2x = mx + ux * half;\n          var c2y = my + uy * half;\n          return svgPolygon([\n            [c1x + nx * r, c1y + ny * r],\n            [c1x - nx * r, c1y - ny * r],\n            [c2x - nx * r, c2y - ny * r],\n            [c2x + nx * r, c2y + ny * r]\n          ], fill) + svgCircle(c1x, c1y, r, fill) + svgCircle(c2x, c2y, r, fill);\n        }\n        function svgLightning() {\n          var cutout = [\n            [45.5, 46], [63.5, 46], [57.5, 62.5], [66.5, 62.5],\n            [43, 93.5], [44.5, 74.5], [35.5, 74.5]\n          ];\n          var bolt = [\n            [48.5, 49], [59.5, 49], [52.5, 65.5], [62, 65.5],\n            [44, 90.5], [48.5, 71.5], [39.5, 71.5]\n          ];\n          return svgPolygon(cutout, bgHex) + svgPolygon(bolt, cSun);\n        }\n        function svgWindStream(x0, yBar, xJoin, thick, curlR, curlDir, sweepDeg, fill) {\n          var r = thick / 2;\n          var out = svgPill(x0, yBar - r, xJoin - x0 + r, thick, fill);\n          var cx = xJoin;\n          var cy = yBar + curlDir * curlR;\n          var aStart = curlDir > 0 ? -Math.PI / 2 : Math.PI / 2;\n          var aEnd = aStart + curlDir * ((sweepDeg * Math.PI) / 180);\n          var rOut = curlR + r;\n          var rIn = Math.max(0.5, curlR - r);\n          var outerPts = [];\n          var innerPts = [];\n          var steps = 24;\n          for (var i = 0; i <= steps; i++) {\n            var a = aStart + (aEnd - aStart) * (i / steps);\n            var ca = Math.cos(a);\n            var sa = Math.sin(a);\n            outerPts.push([cx + rOut * ca, cy + rOut * sa]);\n            innerPts.push([cx + rIn * ca, cy + rIn * sa]);\n          }\n          out += svgPolygon(outerPts.concat(innerPts.reverse()), fill);\n          out += svgCircle(cx + curlR * Math.cos(aEnd), cy + curlR * Math.sin(aEnd), r, fill);\n          return out;\n        }\n\n        var body = \"\";\n        if (cond === \"clear\") {\n          body = svgCircle(50, 44, 32, cSun);\n        } else if (cond === \"partly_cloudy\") {\n          var pcPad = 4;\n          body = svgCircle(56, 43, 31, cSun) +\n            svgPill(30 - pcPad, 43 - pcPad, 35 + pcPad * 2, 13 + pcPad * 2, bgHex) +\n            svgPill(11 - pcPad, 52.5 - pcPad, 43 + pcPad * 2, 13 + pcPad * 2, bgHex) +\n            svgPill(30, 43, 35, 13, cCloud) +\n            svgPill(11, 52.5, 43, 13, cCloud);\n        } else if (cond === \"cloudy\") {\n          body = svgCloud(12, 17, 76, 48, cCloud);\n        } else if (cond === \"overcast\") {\n          var ovPad = 2.8;\n          body = svgCloud(28, 9, 60, 38, cCloudSec) +\n            svgCloud(10 - ovPad, 24 - ovPad, 72 + ovPad * 2, 44 + ovPad * 2, bgHex) +\n            svgCloud(10, 24, 72, 44, cCloud);\n        } else if (cond === \"light_rain\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgDrop(35, 71.5, 18, 6.8, 20, cRain) +\n            svgDrop(50, 75.5, 18, 6.8, 20, cRain) +\n            svgDrop(68, 71.5, 18, 6.8, 20, cRain);\n        } else if (cond === \"rain\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgDrop(27.5, 72, 18.5, 6.4, 20, cRain) +\n            svgDrop(42.5, 76, 18.5, 6.4, 20, cRain) +\n            svgDrop(57.5, 72, 18.5, 6.4, 20, cRain) +\n            svgDrop(72.5, 76, 18.5, 6.4, 20, cRain);\n        } else if (cond === \"heavy_rain\") {\n          body = svgDoubleStormCloud() +\n            svgDrop(27.5, 76.5, 22, 7, 20, cRain) +\n            svgDrop(42.5, 81, 22, 7, 20, cRain) +\n            svgDrop(57.5, 76.5, 22, 7, 20, cRain) +\n            svgDrop(72.5, 81, 22, 7, 20, cRain);\n        } else if (cond === \"thunder\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) + svgLightning();\n        } else if (cond === \"thunder_hail\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgLightning() +\n            svgCircle(26.5, 73.5, 7.6, bgHex) +\n            svgCircle(73.5, 73.5, 7.6, bgHex) +\n            svgCircle(26.5, 73.5, 5.6, cRain) +\n            svgCircle(73.5, 73.5, 5.6, cRain);\n        } else if (cond === \"sleet\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgDrop(33.5, 72.5, 17.5, 6.8, 20, cRain) +\n            svgDrop(66.5, 72.5, 17.5, 6.8, 20, cRain) +\n            svgCircle(50, 72.5, 5, cSun);\n        } else if (cond === \"light_snow\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgCircle(33, 70, 5.2, cSun) +\n            svgCircle(50, 78, 5.2, cSun) +\n            svgCircle(67, 70, 5.2, cSun);\n        } else if (cond === \"snow\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgCircle(27.5, 70.5, 5, cSun) +\n            svgCircle(42.5, 78, 5, cSun) +\n            svgCircle(57.5, 70.5, 5, cSun) +\n            svgCircle(72.5, 78, 5, cSun);\n        } else if (cond === \"heavy_snow\") {\n          body = svgDoubleStormCloud() +\n            svgCircle(27, 73.5, 5.5, cSun) +\n            svgCircle(42.3, 82, 5.5, cSun) +\n            svgCircle(57.7, 73.5, 5.5, cSun) +\n            svgCircle(73, 82, 5.5, cSun);\n        } else if (cond === \"fog\") {\n          body = svgCloud(14, 9, 72, 44, cCloud) +\n            svgPill(16, 60, 68, 8, cCloudSec) +\n            svgPill(24, 74, 52, 8, cCloudSec);\n        } else if (cond === \"haze\") {\n          body = svgCircle(50, 29, 19, cSun) +\n            svgPill(11, 38, 78, 14, bgHex) +\n            svgPill(14, 41, 72, 8, cCloudSec) +\n            svgPill(22, 55, 60, 8, cCloud) +\n            svgPill(18, 69, 52, 8, cCloudSec);\n        } else if (cond === \"wind\") {\n          body = svgWindStream(12, 32.6, 67, 8, 9.5, -1, 250, cCloud) +\n            svgPill(16, 42.3, 70, 8, cCloud) +\n            svgWindStream(14, 60, 61, 8, 8.7, 1, 250, cCloudSec);\n        } else {\n          body = svgCloud(12, 17, 76, 48, cCloud);\n        }\n\n        var content = isMainHeader\n          ? ('<g transform=\"translate(-3.87,-7.4) scale(1.12)\">' + body + '</g>')\n          : body;\n        return '<svg width=\"' + s + '\" height=\"' + s + '\" viewBox=\"0 0 100 100\" fill=\"none\">' + content + '</svg>';\n      }\n\n      /* 12. Real-Device 1:1 Widget Content Renderer */\n      function findExtremeIndex(temps, mode) {\n        if (!Array.isArray(temps) || temps.length === 0) return 0;\n        var bestIdx = 0;\n        for (var i = 1; i < temps.length; i++) {\n          if (mode === \"min\") {\n            if (temps[i] < temps[bestIdx]) bestIdx = i;\n          } else {\n            if (temps[i] > temps[bestIdx]) bestIdx = i;\n          }\n        }\n        return bestIdx;\n      }\n\n      function computeExtremeLabelPositions(temps, capInset, sectionWidth, barWidth) {\n        if (!Array.isArray(temps) || temps.length === 0) return [];\n        var maxT = Math.max.apply(null, temps);\n        var minT = Math.min.apply(null, temps);\n        var hiIdx = findExtremeIndex(temps, \"max\");\n        var loIdx = findExtremeIndex(temps, \"min\");\n\n        var edgePad = Math.max(12, Math.round(capInset * 0.6));\n        var minX = capInset + edgePad;\n        var maxX = Math.max(minX, barWidth - capInset - edgePad);\n\n        function clampVal(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }\n\n        if (maxT === minT) {\n          var rawX = capInset + (hiIdx + 0.5) * sectionWidth;\n          return [{ idx: hiIdx, temp: maxT, x: clampVal(rawX, minX, maxX), isMax: true }];\n        }\n\n        var hiItem = { idx: hiIdx, temp: maxT, x: capInset + (hiIdx + 0.5) * sectionWidth, isMax: true };\n        var loItem = { idx: loIdx, temp: minT, x: capInset + (loIdx + 0.5) * sectionWidth, isMax: false };\n        var left = hiItem.x <= loItem.x ? hiItem : loItem;\n        var right = hiItem.x <= loItem.x ? loItem : hiItem;\n        var minGap = Math.max(24, Math.round(capInset * 1.5));\n\n        var gap = right.x - left.x;\n        if (gap < minGap) {\n          var push = (minGap - gap) / 2;\n          left.x -= push;\n          right.x += push;\n        }\n\n        left.x = clampVal(left.x, minX, maxX);\n        right.x = clampVal(right.x, minX, maxX);\n\n        if (right.x - left.x < minGap && maxX - minX >= minGap) {\n          if (left.x === minX) {\n            right.x = Math.min(maxX, left.x + minGap);\n          } else if (right.x === maxX) {\n            left.x = Math.max(minX, right.x - minGap);\n          } else {\n            var mid = (left.x + right.x) / 2;\n            left.x = clampVal(mid - minGap / 2, minX, maxX - minGap);\n            right.x = left.x + minGap;\n          }\n        }\n\n        return [hiItem, loItem];\n      }\n\n      function computeTempDisplayDimensions(tempText, size) {\n        var str = String(tempText === undefined || tempText === null ? \"\" : tempText);\n        var fontSize = size === \"large\" ? 117 : (size === \"small\" ? 56 : 97);\n        var baseWidth = Math.ceil(fontSize * (str.length * 0.40 + 0.14));\n        var height = Math.max(12, Math.ceil(fontSize * 0.86) + 2);\n        var width = Math.max(2, Math.round(baseWidth * 0.78));\n        return { width: width, height: height };\n      }\n\n      function resolveTempMaskEntry(snap, size, unit, expectedText) {\n        if (!snap || typeof snap !== \"object\") return null;\n        var u = unit === \"F\" ? \"F\" : \"C\";\n        var entry = snap.tempMasks && snap.tempMasks[size] && snap.tempMasks[size][u];\n        if (entry && typeof entry.url === \"string\" && entry.url) {\n          if (!entry.text || String(entry.text) === String(expectedText)) {\n            return {\n              url: entry.url,\n              width: Number(entry.width) || 0,\n              height: Number(entry.height) || 0\n            };\n          }\n        }\n        var capSize = size === \"large\" ? \"Large\" : (size === \"small\" ? \"Small\" : \"Medium\");\n        var flatKey = \"tempMask\" + capSize + u;\n        var flatUrl = snap[flatKey];\n        if (typeof flatUrl === \"string\" && flatUrl) {\n          return {\n            url: flatUrl,\n            width: Number(snap[flatKey + \"Width\"]) || 0,\n            height: Number(snap[flatKey + \"Height\"]) || 0\n          };\n        }\n        return null;\n      }\n\n      function renderTempNumberHtml(tempText, size, unit, theme, snap) {\n        var str = String(tempText === undefined || tempText === null ? \"--\" : tempText);\n        var dims = computeTempDisplayDimensions(str, size);\n        var mask = resolveTempMaskEntry(snap, size, unit, str);\n        var w = (mask && mask.width > 0) ? mask.width : dims.width;\n        var h = (mask && mask.height > 0) ? mask.height : dims.height;\n        if (mask && mask.url) {\n          var safeUrl = mask.url.replace(/['\"\\\\()]/g, \"\");\n          return '<div class=\"w-temp-num has-mask\" style=\"width:' + w + 'px;height:' + h + 'px;\">' +\n            '<span class=\"w-temp-mask\" style=\"width:' + w + 'px;height:' + h + 'px;background-color:' + theme.tempAccent + ';-webkit-mask-image:url(\\'' + safeUrl + '\\');mask-image:url(\\'' + safeUrl + '\\');\"></span>' +\n          '</div>';\n        }\n        return '<div class=\"w-temp-num is-fallback\" style=\"width:' + w + 'px;height:' + h + 'px;color:' + theme.tempAccent + ';\">' +\n          '<span class=\"w-temp-fallback\">' + escapeHtml(str) + '</span>' +\n        '</div>';\n      }\n\n      function buildWidgetHtml(theme, size) {\n        var snap = getActiveSnapshot();\n        var nowTemp = formatTemp(snap.currentTemp !== undefined ? snap.currentTemp : 22);\n        var hourlyConds = (Array.isArray(snap.hourly) && snap.hourly.length > 0) ? snap.hourly : SAMPLE_SNAPSHOT.hourly;\n        var hourlyTemps = (Array.isArray(snap.hourlyTemps) && snap.hourlyTemps.length > 0) ? snap.hourlyTemps : SAMPLE_SNAPSHOT.hourlyTemps;\n        var hourlyTimes = Array.isArray(snap.hourlyTimes) ? snap.hourlyTimes : [];\n        var dailyList = (Array.isArray(snap.daily) && snap.daily.length > 0) ? snap.daily : SAMPLE_SNAPSHOT.daily;\n\n        var d0 = dailyList[0] || {};\n        var rawHigh = snap.high !== undefined ? snap.high : (d0.high !== undefined ? d0.high : (d0.max !== undefined ? d0.max : d0.hi));\n        var rawLow = snap.low !== undefined ? snap.low : (d0.low !== undefined ? d0.low : (d0.min !== undefined ? d0.min : d0.lo));\n        if (rawHigh === undefined && hourlyTemps.length > 0) rawHigh = Math.max.apply(null, hourlyTemps);\n        if (rawLow === undefined && hourlyTemps.length > 0) rawLow = Math.min.apply(null, hourlyTemps);\n        var hiTemp = formatTemp(rawHigh !== undefined ? rawHigh : 26);\n        var loTemp = formatTemp(rawLow !== undefined ? rawLow : 14);\n\n        var locEsc = escapeHtml(getLocationText());\n        var condTextEsc = escapeHtml(snap.conditionText || \"多云\");\n        var currentCond = snap.currentCondition || \"partly_cloudy\";\n\n        if (size === \"small\") {\n          return '' +\n            '<div class=\"w-small-top\">' +\n              '<div class=\"w-small-meta\">' +\n                '<div class=\"w-city\" style=\"color:' + theme.textSecondary + ';\">' + locEsc + '</div>' +\n                '<div class=\"w-cond\" style=\"color:' + theme.textPrimary + ';\">' + condTextEsc + '</div>' +\n              '</div>' +\n              '<div class=\"w-icon-box\">' + renderWeatherSvg(currentCond, theme, 46, true) + '</div>' +\n            '</div>' +\n            '<div class=\"w-small-footer\">' +\n              renderTempNumberHtml(nowTemp, \"small\", settings.tempUnit, theme, snap) +\n              '<span class=\"w-range-text\" style=\"color:' + theme.textSecondary + ';\">' + hiTemp + '° / ' + loTemp + '°</span>' +\n            '</div>';\n        }\n\n        var segCount = Math.min(24, Math.max(hourlyConds.length, hourlyTemps.length, 24));\n        var normTemps = [];\n        for (var ti = 0; ti < segCount; ti++) {\n          var tv = Number(hourlyTemps[ti]);\n          normTemps.push(isFinite(tv) ? tv : (normTemps.length > 0 ? normTemps[normTemps.length - 1] : 20));\n        }\n        var minT = normTemps.length > 0 ? Math.min.apply(null, normTemps) : 14;\n        var maxT = normTemps.length > 0 ? Math.max.apply(null, normTemps) : 26;\n\n        var startHour = typeof snap.startHour === \"number\" && isFinite(snap.startHour)\n          ? snap.startHour\n          : (hourlyTimes[0] && parseIsoLocalTime(hourlyTimes[0]) ? parseIsoLocalTime(hourlyTimes[0]).hour : new Date().getHours());\n\n        var segsHtml = \"\";\n        var slotDayFlags = [];\n        var slotConds = [];\n        for (var si = 0; si < segCount; si++) {\n          var sCond = hourlyConds[si] || currentCond;\n          var sTemp = normTemps[si];\n          var sHour = (startHour + si) % 24;\n          var isDay = isDaylightSlot(hourlyTimes[si], dailyList, sHour);\n          slotDayFlags.push(isDay);\n          slotConds.push(sCond);\n          var segHex = timelineSegmentHex(sCond, sTemp, minT, maxT, isDay, theme);\n          segsHtml += '<span class=\"w-tl-seg\" style=\"background:' + segHex + ';\"></span>';\n        }\n\n        var barRefW = 298;\n        var capInset = size === \"large\" ? 16 : 15;\n        var sectionW = (barRefW - capInset * 2) / segCount;\n        var extremes = computeExtremeLabelPositions(normTemps, capInset, sectionW, barRefW);\n        var extremesHtml = \"\";\n        for (var ei = 0; ei < extremes.length; ei++) {\n          var ex = extremes[ei];\n          var exCond = slotConds[ex.idx] || currentCond;\n          var exIsDay = slotDayFlags[ex.idx];\n          var exColor = (!isPrecipCondition(exCond) && !exIsDay)\n            ? theme.timelineNightText\n            : theme.textPrimary;\n          var leftPct = (ex.x / barRefW * 100).toFixed(2);\n          extremesHtml += '<span class=\"w-tl-extreme-val\" style=\"left:' + leftPct + '%;color:' + exColor + ';\">' + formatTemp(ex.temp) + '</span>';\n        }\n\n        var marks = [3, 6, 9, 12, 15, 18, 21];\n        var labelsHtml = \"\";\n        for (var li = 0; li < 8; li++) {\n          var lbl = li === 0 ? \"现在\" : String((startHour + marks[li - 1]) % 24);\n          labelsHtml += '<span>' + escapeHtml(lbl) + '</span>';\n        }\n\n        var headerIconSize = size === \"large\" ? 100 : 84;\n        var baseHtml = '' +\n          '<div class=\"w-header\">' +\n            '<div class=\"w-temp-group\">' +\n              renderTempNumberHtml(nowTemp, size, settings.tempUnit, theme, snap) +\n              '<div class=\"w-meta-col\">' +\n                '<div class=\"w-city\" style=\"color:' + theme.textSecondary + ';\">' + locEsc + '</div>' +\n                '<div class=\"w-cond\" style=\"color:' + theme.textPrimary + ';\">' + condTextEsc + '</div>' +\n              '</div>' +\n            '</div>' +\n            '<div class=\"w-icon-box\">' + renderWeatherSvg(currentCond, theme, headerIconSize, true) + '</div>' +\n          '</div>' +\n          '<div class=\"w-timeline-block\">' +\n            '<div class=\"w-timeline-bar\" style=\"background:' + theme.timelineBase + ';\">' +\n              segsHtml +\n              '<div class=\"w-tl-extremes\">' + extremesHtml + '</div>' +\n            '</div>' +\n            '<div class=\"w-tl-labels\" style=\"color:' + theme.textSecondary + ';\">' + labelsHtml + '</div>' +\n          '</div>';\n\n        if (size === \"large\") {\n          var days = dailyList.slice(0, 8);\n          var dailyHtml = days.map(function (d) {\n            var dName = escapeHtml(d.day || d.label || \"\");\n            var dCond = d.cond || d.icon || \"partly_cloudy\";\n            var dHi = d.high !== undefined ? d.high : (d.max !== undefined ? d.max : d.hi);\n            var dLo = d.low !== undefined ? d.low : (d.min !== undefined ? d.min : d.lo);\n            return '<div class=\"w-day-col\">' +\n              '<span class=\"w-day-name\" style=\"color:' + theme.textPrimary + ';\">' + dName + '</span>' +\n              '<span class=\"w-day-icon\">' + renderWeatherSvg(dCond, theme, 24) + '</span>' +\n              '<div class=\"w-day-temps\" style=\"color:' + theme.textPrimary + ';\">' +\n                '<span>' + formatTemp(dHi) + '</span>' +\n                '<span class=\"w-day-low\" style=\"color:' + theme.textSecondary + ';\">' + formatTemp(dLo) + '</span>' +\n              '</div>' +\n            '</div>';\n          }).join(\"\");\n          return baseHtml + '<div class=\"w-daily-grid\" style=\"grid-template-columns:repeat(' + days.length + ',1fr);\">' + dailyHtml + '</div>';\n        }\n\n        return baseHtml;\n      }\n\n      /* 13. DOM References */\n      var el = {\n        stageWrapper: document.getElementById(\"stageWrapper\"),\n        collapseStageBtn: document.getElementById(\"collapseStageBtn\"),\n        toggleUiThemeBtn: document.getElementById(\"toggleUiThemeBtn\"),\n        uiThemeLabel: document.getElementById(\"uiThemeLabel\"),\n\n        liveWidget: document.getElementById(\"liveWidget\"),\n        widgetGrain: document.getElementById(\"widgetGrain\"),\n        widgetMacGuide: document.getElementById(\"widgetMacGuide\"),\n        widgetInner: document.getElementById(\"widgetInner\"),\n        simSystemBtn: document.getElementById(\"simSystemBtn\"),\n        simSystemLabel: document.getElementById(\"simSystemLabel\"),\n        appearanceSeg: document.getElementById(\"appearanceSeg\"),\n        slotTabLight: document.getElementById(\"slotTabLight\"),\n        slotTabDark: document.getElementById(\"slotTabDark\"),\n        slotDotLight: document.getElementById(\"slotDotLight\"),\n        slotDotDark: document.getElementById(\"slotDotDark\"),\n        slotValLight: document.getElementById(\"slotValLight\"),\n        slotValDark: document.getElementById(\"slotValDark\"),\n        liveDotLight: document.getElementById(\"liveDotLight\"),\n        liveDotDark: document.getElementById(\"liveDotDark\"),\n        swatchMetaSlot: document.getElementById(\"swatchMetaSlot\"),\n        swatchGrid: document.getElementById(\"swatchGrid\"),\n        customColorPicker: document.getElementById(\"customColorPicker\"),\n        customHexInput: document.getElementById(\"customHexInput\"),\n        applyCustomBtn: document.getElementById(\"applyCustomBtn\"),\n        quickDots: document.getElementById(\"quickDots\"),\n        toggleSpeckle: document.getElementById(\"toggleSpeckle\"),\n        toggleMac: document.getElementById(\"toggleMac\"),\n        tempUnitSeg: document.getElementById(\"tempUnitSeg\"),\n        granularitySeg: document.getElementById(\"granularitySeg\"),\n        toggleSuffix: document.getElementById(\"toggleSuffix\"),\n        cacheModeSeg: document.getElementById(\"cacheModeSeg\"),\n        btnRefreshPreview: document.getElementById(\"btnRefreshPreview\"),\n        btnClearCache: document.getElementById(\"btnClearCache\"),\n        btnResetDefaults: document.getElementById(\"btnResetDefaults\"),\n        btnToggleInspector: document.getElementById(\"btnToggleInspector\"),\n        inspectorChevron: document.getElementById(\"inspectorChevron\"),\n        inspectorBody: document.getElementById(\"inspectorBody\"),\n        dirtyStatusMeta: document.getElementById(\"dirtyStatusMeta\"),\n        jsonPreview: document.getElementById(\"jsonPreview\"),\n        btnCopyJson: document.getElementById(\"btnCopyJson\"),\n        btnNativePreview: document.getElementById(\"btnNativePreview\"),\n        btnSaveDone: document.getElementById(\"btnSaveDone\"),\n        toast: document.getElementById(\"toast\"),\n        resetModal: document.getElementById(\"resetModal\"),\n        cancelResetBtn: document.getElementById(\"cancelResetBtn\"),\n        confirmResetBtn: document.getElementById(\"confirmResetBtn\"),\n        nativePreviewModal: document.getElementById(\"nativePreviewModal\"),\n        nativePreviewCaption: document.getElementById(\"nativePreviewCaption\"),\n        nativePreviewMount: document.getElementById(\"nativePreviewMount\"),\n        closeNativePreviewBtn: document.getElementById(\"closeNativePreviewBtn\")\n      };\n\n      /* 14. Toast */\n      var toastTimer = null;\n      function showToast(msg) {\n        if (!el.toast) return;\n        el.toast.textContent = String(msg || \"\");\n        el.toast.classList.add(\"show\");\n        if (toastTimer) clearTimeout(toastTimer);\n        toastTimer = setTimeout(function () {\n          el.toast.classList.remove(\"show\");\n        }, 2400);\n      }\n\n      /* 15. Render Functions */\n      function renderSeg(container, activeVal) {\n        if (!container) return;\n        var btns = container.querySelectorAll(\"button[data-val]\");\n        for (var i = 0; i < btns.length; i++) {\n          btns[i].classList.toggle(\"active\", btns[i].getAttribute(\"data-val\") === activeVal);\n        }\n      }\n\n      function renderLiveStage() {\n        var activeSlot = getActiveSlot();\n        var theme = getSlotTheme(activeSlot);\n\n        el.liveWidget.className = \"widget-frame size-\" + uiState.previewSize +\n          (settings.macContinuityMode ? \" mac-mode\" : \"\");\n        el.liveWidget.style.backgroundColor = theme.bgHex || theme.bg;\n        el.widgetMacGuide.style.color = theme.textPrimary;\n        el.widgetGrain.classList.toggle(\"enabled\", !!settings.enableSpeckleTexture);\n        el.widgetInner.innerHTML = buildWidgetHtml(theme, uiState.previewSize);\n\n        el.simSystemLabel.textContent = uiState.simulatedSystemDark ? \"深色\" : \"浅色\";\n        el.simSystemBtn.style.opacity = settings.appearanceMode === \"system\" ? \"1\" : \"0.55\";\n\n        var sizeBtns = document.querySelectorAll(\".mini-seg button[data-size]\");\n        for (var i = 0; i < sizeBtns.length; i++) {\n          sizeBtns[i].classList.toggle(\"active\", sizeBtns[i].getAttribute(\"data-size\") === uiState.previewSize);\n        }\n\n        el.stageWrapper.classList.toggle(\"collapsed\", uiState.stageCollapsed);\n        el.collapseStageBtn.textContent = uiState.stageCollapsed ? \"展开\" : \"收起\";\n      }\n\n      function renderThemeControls() {\n        var activeSlot = getActiveSlot();\n        var lightTheme = getSlotTheme(\"light\");\n        var darkTheme = getSlotTheme(\"dark\");\n\n        el.slotTabLight.classList.toggle(\"active\", uiState.editingSlot === \"light\");\n        el.slotTabDark.classList.toggle(\"active\", uiState.editingSlot === \"dark\");\n\n        el.slotDotLight.style.backgroundColor = lightTheme.bgHex || lightTheme.bg;\n        el.slotDotDark.style.backgroundColor = darkTheme.bgHex || darkTheme.bg;\n        el.slotValLight.textContent = lightTheme.name || lightTheme.label;\n        el.slotValDark.textContent = darkTheme.name || darkTheme.label;\n\n        el.liveDotLight.style.display = activeSlot === \"light\" ? \"inline-flex\" : \"none\";\n        el.liveDotDark.style.display = activeSlot === \"dark\" ? \"inline-flex\" : \"none\";\n\n        var currentSlotThemeId = uiState.editingSlot === \"dark\" ? settings.darkThemeId : settings.lightThemeId;\n        var currentCustomHex = uiState.editingSlot === \"dark\"\n          ? (settings.customDarkBgHex || \"#2B2D42\")\n          : (settings.customBgHex || \"#3A5A40\");\n        var editingTheme = getSlotTheme(uiState.editingSlot);\n        var editingDisplayName = currentSlotThemeId === \"custom\" ? \"自定义\" : (editingTheme.name || editingTheme.label);\n\n        el.swatchMetaSlot.textContent = (uiState.editingSlot === \"dark\" ? \"深色\" : \"浅色\") + \" · \" + editingDisplayName;\n\n        var cardsHtml = PRESET_ORDER.map(function (id) {\n          var t = THEME_PRESETS[id];\n          var isSelected = currentSlotThemeId === id;\n          var label = escapeHtml((t.name || t.label) + \" · \" + (t.bgHex || t.bg));\n          var bg = t.bgHex || t.bg;\n          return '<button type=\"button\" class=\"swatch-card' + (isSelected ? \" selected\" : \"\") + '\" data-theme-id=\"' + escapeHtml(id) + '\" title=\"' + label + '\" aria-label=\"' + label + '\" aria-pressed=\"' + (isSelected ? \"true\" : \"false\") + '\" style=\"background:' + bg + ';\">' +\n            '<span class=\"swatch-temp\" style=\"color:' + t.tempAccent + ';\" aria-hidden=\"true\">22</span>' +\n            '<span class=\"swatch-timeline\" aria-hidden=\"true\">' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + t.timelineDayLight + ';\"></span>' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + t.timelineDayDark + ';\"></span>' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:0.85;background:' + t.timelineRain + ';\"></span>' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:1.35;background:' + t.timelineNightDark + ';\"></span>' +\n            '</span>' +\n            '<span class=\"swatch-check\" aria-hidden=\"true\">✓</span>' +\n          '</button>';\n        }).join(\"\");\n\n        var customPreview = buildCustomTheme(currentCustomHex, uiState.editingSlot === \"dark\");\n        var isCustomSelected = currentSlotThemeId === \"custom\";\n        var customBg = customPreview.bgHex || customPreview.bg;\n        var customLabel = escapeHtml(\"自定义 · \" + customBg);\n        cardsHtml += '<button type=\"button\" class=\"swatch-card' + (isCustomSelected ? \" selected\" : \"\") + '\" data-theme-id=\"custom\" title=\"' + customLabel + '\" aria-label=\"' + customLabel + '\" aria-pressed=\"' + (isCustomSelected ? \"true\" : \"false\") + '\" style=\"background:' + customBg + ';\">' +\n          '<span class=\"swatch-temp\" style=\"color:' + customPreview.tempAccent + ';\" aria-hidden=\"true\">22</span>' +\n          '<span class=\"swatch-timeline\" aria-hidden=\"true\">' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + customPreview.timelineDayLight + ';\"></span>' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + customPreview.timelineDayDark + ';\"></span>' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:0.85;background:' + customPreview.timelineRain + ';\"></span>' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:1.35;background:' + customPreview.timelineNightDark + ';\"></span>' +\n          '</span>' +\n          '<span class=\"swatch-custom-badge\" style=\"color:' + customPreview.textPrimary + ';\" aria-hidden=\"true\">HEX</span>' +\n          '<span class=\"swatch-check\" aria-hidden=\"true\">✓</span>' +\n        '</button>';\n\n        el.swatchGrid.innerHTML = cardsHtml;\n\n        var normHex = normalizeHex(currentCustomHex) || \"#3A5A40\";\n        el.customColorPicker.value = normHex;\n        if (document.activeElement !== el.customHexInput) {\n          el.customHexInput.value = normHex;\n          el.customHexInput.classList.remove(\"invalid\");\n        }\n\n      }\n\n      function renderQuickDots() {\n        el.quickDots.innerHTML = QUICK_CUSTOM_HEX.map(function (hex) {\n          return '<button type=\"button\" class=\"quick-dot\" data-quick-hex=\"' + hex + '\" style=\"background:' + hex + ';\" title=\"' + hex + '\"></button>';\n        }).join(\"\");\n      }\n\n      function renderControls() {\n        renderSeg(el.appearanceSeg, settings.appearanceMode);\n        renderSeg(el.tempUnitSeg, settings.tempUnit);\n        renderSeg(el.granularitySeg, settings.locationGranularity);\n        renderSeg(el.cacheModeSeg, settings.cacheMode);\n\n        var minutesBtn = el.cacheModeSeg && el.cacheModeSeg.querySelector('button[data-val=\"minutes\"]');\n        if (minutesBtn) {\n          var mins = (typeof META.cacheMinutes === \"number\" && META.cacheMinutes > 0) ? META.cacheMinutes : 20;\n          minutesBtn.textContent = mins + \" 分钟\";\n        }\n\n        el.toggleSpeckle.checked = !!settings.enableSpeckleTexture;\n        el.toggleMac.checked = !!settings.macContinuityMode;\n        el.toggleSuffix.checked = !!settings.showLocationSuffix;\n      }\n\n      function renderBottomBar() {\n        var dirty = getDirtyFields();\n        if (dirty.length > 0) {\n          el.btnSaveDone.classList.add(\"dirty\");\n          el.btnSaveDone.textContent = \"保存更改 (\" + dirty.length + \")\";\n        } else {\n          el.btnSaveDone.classList.remove(\"dirty\");\n          el.btnSaveDone.textContent = \"完成\";\n        }\n      }\n\n      function renderInspector() {\n        var dirty = getDirtyFields();\n        el.dirtyStatusMeta.textContent = dirty.length > 0\n          ? (\"已修改 \" + dirty.length + \" 项\" + (isLocationDisplayDirty() ? \"（将清天气缓存）\" : \"\"))\n          : \"与已保存状态一致\";\n\n        el.inspectorBody.classList.toggle(\"open\", uiState.inspectorOpen);\n        el.inspectorChevron.textContent = uiState.inspectorOpen ? \"▴\" : \"▾\";\n\n        var snapshot = {\n          settings: settings,\n          dirtyFields: dirty,\n          locationDisplayDirty: isLocationDisplayDirty(),\n          bridgeEnabled: Boolean(window.__SCRIPTABLE_BRIDGE_ENABLED__),\n          recentBridgeCalls: uiState.bridgeLog\n        };\n        el.jsonPreview.textContent = JSON.stringify(snapshot, null, 2);\n      }\n\n      function renderAll() {\n        renderLiveStage();\n        if (typeof renderCredentialCard === \"function\") renderCredentialCard();\n        renderThemeControls();\n        renderControls();\n        renderBottomBar();\n        renderInspector();\n      }\n\n      function syncFromNativeResult(res, markSaved) {\n        if (!res || typeof res !== \"object\") return;\n        if (res.settings && typeof res.settings === \"object\") {\n          settings = Object.assign({}, DEFAULT_USER_SETTINGS, res.settings);\n          if (markSaved || res.saved) {\n            baselineSettings = Object.assign({}, settings);\n          }\n        } else if (markSaved || res.saved) {\n          baselineSettings = Object.assign({}, settings);\n        }\n        if (res.weatherSnapshot && typeof res.weatherSnapshot === \"object\") {\n          weatherSnapshot = res.weatherSnapshot;\n        }\n        if (res.lastUpdatedText) {\n          META.lastUpdatedText = res.lastUpdatedText;\n        }\n        if (res.credentialState && typeof res.credentialState === \"object\") {\n          credentialState = Object.assign({}, credentialState, res.credentialState);\n          credUi.authType = credentialState.authType === \"token\" ? \"token\" : \"key\";\n          if (credentialState.authStatus === \"invalid\" && credentialState.authErrorMessage) {\n            credUi.errorMessage = credentialState.authErrorMessage;\n          } else if (credentialState.authStatus === \"valid\") {\n            credUi.errorMessage = \"\";\n          }\n        }\n        if (typeof res.onboardingMode === \"boolean\") {\n          onboardingMode = res.onboardingMode;\n        } else if (res.credentialState) {\n          onboardingMode = !credentialState.configured || credentialState.authStatus === \"invalid\";\n        }\n        renderAll();\n      }\n\n      /* 16. Apply Custom Color Helper */\n      function applyCustomHex(hex, notify) {\n        var norm = normalizeHex(hex);\n        if (!norm) {\n          el.customHexInput.classList.add(\"invalid\");\n          if (notify) showToast(\"请输入有效的 6 位十六进制色值，如 #3A5A40\");\n          return;\n        }\n        el.customHexInput.classList.remove(\"invalid\");\n        if (uiState.editingSlot === \"dark\") {\n          settings.darkThemeId = \"custom\";\n          settings.customDarkBgHex = norm;\n        } else {\n          settings.lightThemeId = \"custom\";\n          settings.customBgHex = norm;\n        }\n        renderAll();\n        if (notify) showToast(\"已应用自定义色 \" + norm);\n      }\n\n      /* 17. Event Bindings */\n      el.collapseStageBtn.addEventListener(\"click\", function () {\n        uiState.stageCollapsed = !uiState.stageCollapsed;\n        renderLiveStage();\n      });\n\n      el.toggleUiThemeBtn.addEventListener(\"click\", function () {\n        var order = [\"auto\", \"light\", \"dark\"];\n        var next = order[(order.indexOf(uiState.uiThemeOverride) + 1) % order.length];\n        uiState.uiThemeOverride = next;\n        var root = document.documentElement;\n        if (next === \"auto\") {\n          root.removeAttribute(\"data-ui-theme\");\n          el.uiThemeLabel.textContent = \"自动\";\n        } else if (next === \"light\") {\n          root.setAttribute(\"data-ui-theme\", \"light\");\n          el.uiThemeLabel.textContent = \"浅色UI\";\n        } else {\n          root.setAttribute(\"data-ui-theme\", \"dark\");\n          el.uiThemeLabel.textContent = \"深色UI\";\n        }\n      });\n\n      var miniSeg = document.querySelector(\".mini-seg\");\n      if (miniSeg) {\n        miniSeg.addEventListener(\"click\", function (e) {\n          var btn = e.target.closest(\"button[data-size]\");\n          if (!btn) return;\n          uiState.previewSize = btn.getAttribute(\"data-size\");\n          renderLiveStage();\n        });\n      }\n\n      el.simSystemBtn.addEventListener(\"click\", function () {\n        uiState.simulatedSystemDark = !uiState.simulatedSystemDark;\n        if (settings.appearanceMode === \"system\") {\n          uiState.editingSlot = uiState.simulatedSystemDark ? \"dark\" : \"light\";\n        }\n        renderAll();\n        showToast(\"已切换模拟系统外观为\" + (uiState.simulatedSystemDark ? \"深色\" : \"浅色\"));\n      });\n\n      el.appearanceSeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.appearanceMode = btn.getAttribute(\"data-val\");\n        uiState.editingSlot = getActiveSlot();\n        renderAll();\n      });\n\n      el.slotTabLight.addEventListener(\"click\", function () {\n        uiState.editingSlot = \"light\";\n        if (settings.appearanceMode === \"system\" && uiState.simulatedSystemDark) {\n          uiState.simulatedSystemDark = false;\n        }\n        renderAll();\n      });\n\n      el.slotTabDark.addEventListener(\"click\", function () {\n        uiState.editingSlot = \"dark\";\n        if (settings.appearanceMode === \"system\" && !uiState.simulatedSystemDark) {\n          uiState.simulatedSystemDark = true;\n        }\n        renderAll();\n      });\n\n      el.swatchGrid.addEventListener(\"click\", function (e) {\n        var card = e.target.closest(\".swatch-card\");\n        if (!card) return;\n        var id = card.getAttribute(\"data-theme-id\");\n        if (uiState.editingSlot === \"dark\") {\n          settings.darkThemeId = id;\n          if (id === \"custom\" && !settings.customDarkBgHex) {\n            settings.customDarkBgHex = \"#2B2D42\";\n          }\n        } else {\n          settings.lightThemeId = id;\n          if (id === \"custom\" && !settings.customBgHex) {\n            settings.customBgHex = \"#3A5A40\";\n          }\n        }\n        renderAll();\n      });\n\n      el.customColorPicker.addEventListener(\"input\", function (e) {\n        el.customHexInput.value = e.target.value.toUpperCase();\n        applyCustomHex(e.target.value, false);\n      });\n\n      el.customHexInput.addEventListener(\"input\", function (e) {\n        var val = e.target.value.trim();\n        if (val && val[0] !== \"#\") val = \"#\" + val;\n        if (normalizeHex(val)) {\n          applyCustomHex(val, false);\n        }\n      });\n\n      el.applyCustomBtn.addEventListener(\"click\", function () {\n        applyCustomHex(el.customHexInput.value, true);\n      });\n\n      el.quickDots.addEventListener(\"click\", function (e) {\n        var dot = e.target.closest(\".quick-dot\");\n        if (!dot) return;\n        var hex = dot.getAttribute(\"data-quick-hex\");\n        el.customHexInput.value = hex;\n        applyCustomHex(hex, true);\n      });\n\n      el.toggleSpeckle.addEventListener(\"change\", function () {\n        settings.enableSpeckleTexture = el.toggleSpeckle.checked;\n        renderAll();\n      });\n\n      el.toggleMac.addEventListener(\"change\", function () {\n        settings.macContinuityMode = el.toggleMac.checked;\n        renderAll();\n      });\n\n      el.tempUnitSeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.tempUnit = btn.getAttribute(\"data-val\");\n        renderAll();\n      });\n\n      el.granularitySeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.locationGranularity = btn.getAttribute(\"data-val\");\n        renderAll();\n      });\n\n      el.toggleSuffix.addEventListener(\"change\", function () {\n        settings.showLocationSuffix = el.toggleSuffix.checked;\n        renderAll();\n      });\n\n      el.cacheModeSeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.cacheMode = btn.getAttribute(\"data-val\");\n        renderAll();\n      });\n\n      el.btnRefreshPreview.addEventListener(\"click\", function () {\n        showToast(\"正在刷新最新天气数据...\");\n        sendToNative(\"refresh_preview\", { settings: Object.assign({}, settings) }).then(function (res) {\n          syncFromNativeResult(res, false);\n          showToast((res && res.message) || \"已刷新最新天气数据\");\n        });\n      });\n\n      el.btnClearCache.addEventListener(\"click\", function () {\n        showToast(\"正在清除缓存并强制刷新...\");\n        sendToNative(\"clear_cache_refresh\", { settings: Object.assign({}, settings) }).then(function (res) {\n          syncFromNativeResult(res, true);\n          showToast((res && res.message) || \"已清除缓存并强制刷新\");\n        });\n      });\n\n      el.btnResetDefaults.addEventListener(\"click\", function () {\n        el.resetModal.classList.add(\"open\");\n      });\n\n      el.cancelResetBtn.addEventListener(\"click\", function () {\n        el.resetModal.classList.remove(\"open\");\n      });\n\n      el.confirmResetBtn.addEventListener(\"click\", function () {\n        settings = Object.assign({}, DEFAULT_USER_SETTINGS);\n        uiState.editingSlot = getActiveSlot();\n        el.resetModal.classList.remove(\"open\");\n        renderAll();\n        sendToNative(\"reset_defaults\", { settings: Object.assign({}, settings) }).then(function (res) {\n          syncFromNativeResult(res, true);\n          showToast((res && res.message) || \"已恢复默认设置\");\n        });\n      });\n\n      el.btnToggleInspector.addEventListener(\"click\", function () {\n        uiState.inspectorOpen = !uiState.inspectorOpen;\n        renderInspector();\n      });\n\n      el.btnCopyJson.addEventListener(\"click\", function () {\n        var text = JSON.stringify(settings, null, 2);\n        if (window.__SCRIPTABLE_BRIDGE_ENABLED__) {\n          sendToNative(\"copy_json\", { text: text }).then(function (res) {\n            showToast((res && res.message) || \"配置 JSON 已复制到剪贴板\");\n          });\n          return;\n        }\n        if (navigator.clipboard && navigator.clipboard.writeText) {\n          navigator.clipboard.writeText(text).then(function () {\n            showToast(\"配置 JSON 已复制到剪贴板\");\n          }).catch(function () {\n            showToast(\"复制失败，请手动选中复制\");\n          });\n        } else {\n          showToast(\"当前环境不支持自动剪贴板，请手动选中复制\");\n        }\n      });\n\n      el.btnNativePreview.addEventListener(\"click\", function () {\n        var activeSlot = getActiveSlot();\n        var theme = getSlotTheme(activeSlot);\n        var sizeName = { small: \"小号 Small\", medium: \"中号 Medium\", large: \"大号 Large\" }[uiState.previewSize];\n        var themeName = theme.name || theme.label || \"\";\n        el.nativePreviewCaption.textContent = \"原生预览 · \" + sizeName + \" · \" + themeName;\n        el.nativePreviewMount.innerHTML = '' +\n          '<div class=\"widget-frame size-' + uiState.previewSize + (settings.macContinuityMode ? \" mac-mode\" : \"\") + '\" style=\"background:' + (theme.bgHex || theme.bg) + ';\">' +\n            '<svg class=\"widget-grain' + (settings.enableSpeckleTexture ? \" enabled\" : \"\") + '\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"none\"><rect width=\"100%\" height=\"100%\" filter=\"url(#paperGrainFilter)\" /></svg>' +\n            '<div class=\"widget-inner\">' + buildWidgetHtml(theme, uiState.previewSize) + '</div>' +\n          '</div>';\n        el.nativePreviewModal.classList.add(\"open\");\n        sendToNative(\"native_preview\", {\n          settings: Object.assign({}, settings),\n          previewFamily: uiState.previewSize,\n          locationDisplayDirty: isLocationDisplayDirty()\n        }).then(function (res) {\n          syncFromNativeResult(res, true);\n          if (res && res.message) showToast(res.message);\n        });\n      });\n\n      el.closeNativePreviewBtn.addEventListener(\"click\", function () {\n        el.nativePreviewModal.classList.remove(\"open\");\n      });\n\n      el.btnSaveDone.addEventListener(\"click\", function () {\n        var dirty = getDirtyFields();\n        var locDirty = isLocationDisplayDirty();\n        sendToNative(\"save_settings\", {\n          settings: Object.assign({}, settings),\n          locationDisplayDirty: locDirty\n        }).then(function (res) {\n          syncFromNativeResult(res, true);\n          if (res && res.message) {\n            showToast(res.message);\n          } else if (dirty.length > 0) {\n            showToast(locDirty ? \"设置已保存（已标记刷新天气缓存）\" : \"设置已保存（共 \" + dirty.length + \" 项更改）\");\n          } else {\n            showToast(\"配置无变动，已完成\");\n          }\n        });\n      });\n\n      [el.resetModal, el.nativePreviewModal].forEach(function (modal) {\n        modal.addEventListener(\"click\", function (e) {\n          if (e.target === modal) modal.classList.remove(\"open\");\n        });\n      });\n\n      /* 18. Expose Helpers for Automated Verification & Boot */\n      window.__WEATHER_MENU_API__ = {\n        buildCustomTheme: buildCustomTheme,\n        stripLocationSuffix: stripLocationSuffix,\n        renderWeatherSvg: renderWeatherSvg,\n        computeTempDisplayDimensions: computeTempDisplayDimensions,\n        renderTempNumberHtml: renderTempNumberHtml,\n        buildWidgetHtml: buildWidgetHtml,\n        renderThemeControls: renderThemeControls,\n        renderLiveStage: renderLiveStage\n      };\n\n      /* 17.5 QWeather Credentials Card Logic */\n      var credEl = {\n        sampleBadge: document.getElementById(\"onboardingSampleBadge\"),\n        overrideBadge: document.getElementById(\"credOverrideBadge\"),\n        card: document.getElementById(\"credCard\"),\n        summaryBtn: document.getElementById(\"credSummaryBtn\"),\n        statusDot: document.getElementById(\"credStatusDot\"),\n        summaryText: document.getElementById(\"credSummaryText\"),\n        summaryAction: document.getElementById(\"credSummaryAction\"),\n        body: document.getElementById(\"credBody\"),\n        errorBanner: document.getElementById(\"credErrorBanner\"),\n        infoBanner: document.getElementById(\"credInfoBanner\"),\n        guide: document.getElementById(\"credGuide\"),\n        authTypeSeg: document.getElementById(\"credAuthTypeSeg\"),\n        savedBox: document.getElementById(\"credSavedBox\"),\n        savedHostMask: document.getElementById(\"credSavedHostMask\"),\n        savedSecretLabel: document.getElementById(\"credSavedSecretLabel\"),\n        savedSecretMask: document.getElementById(\"credSavedSecretMask\"),\n        btnCopyCredHost: document.getElementById(\"btnCopyCredHost\"),\n        btnCopyCredSecret: document.getElementById(\"btnCopyCredSecret\"),\n        hostInput: document.getElementById(\"credHostInput\"),\n        secretLabel: document.getElementById(\"credSecretLabel\"),\n        secretInput: document.getElementById(\"credSecretInput\"),\n        btnOpenConsole: document.getElementById(\"btnOpenConsole\"),\n        btnOpenDocs: document.getElementById(\"btnOpenDocs\"),\n        btnReadClipboard: document.getElementById(\"btnReadClipboard\"),\n        btnTestSaveCred: document.getElementById(\"btnTestSaveCred\"),\n        btnClearCred: document.getElementById(\"btnClearCred\"),\n        clearCredModal: document.getElementById(\"clearCredModal\"),\n        cancelClearCredBtn: document.getElementById(\"cancelClearCredBtn\"),\n        confirmClearCredBtn: document.getElementById(\"confirmClearCredBtn\")\n      };\n\n      var PROTO_RE = new RegExp(\"^ht\" + \"tps?://\", \"i\");\n      function cleanHostClient(raw) {\n        var s = String(raw || \"\").trim();\n        if (!s) return \"\";\n        s = s.replace(PROTO_RE, \"\");\n        var slashIdx = s.indexOf(\"/\");\n        if (slashIdx >= 0) s = s.slice(0, slashIdx);\n        var qIdx = s.indexOf(\"?\");\n        if (qIdx >= 0) s = s.slice(0, qIdx);\n        return s.replace(/\\s+/g, \"\").toLowerCase();\n      }\n\n      function isLegacyHostClient(host) {\n        var h = cleanHostClient(host);\n        return h === \"devapi.qweather.com\" || h === \"api.qweather.com\";\n      }\n\n      function looksLikeJwtClient(val) {\n        return /^eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$/.test(String(val || \"\").trim());\n      }\n\n      function renderCredentialCard() {\n        if (!credEl.card) return;\n        var needsAttention = !credentialState.configured || credentialState.authStatus === \"invalid\";\n        if (credEl.sampleBadge) {\n          credEl.sampleBadge.style.display = (onboardingMode || needsAttention) ? \"block\" : \"none\";\n        }\n        if (credEl.overrideBadge) {\n          credEl.overrideBadge.style.display = credentialState.overriddenByWidgetParam ? \"inline-block\" : \"none\";\n        }\n        credEl.card.classList.toggle(\"needs-attention\", needsAttention);\n        credEl.statusDot.className = \"cred-status-dot\" +\n          (credentialState.authStatus === \"invalid\" ? \" invalid\" : (!credentialState.configured ? \" missing\" : \"\"));\n\n        var authLabel = credentialState.authType === \"token\" ? \"JWT Token\" : \"API Key\";\n        if (credentialState.authStatus === \"invalid\") {\n          credEl.summaryText.textContent = \"凭据已失效 · \" + (credentialState.hostMasked || \"请重新配置\");\n        } else if (credentialState.configured) {\n          credEl.summaryText.textContent = \"已连接 · \" + (credentialState.hostMasked || \"已配置\") + \" · \" + authLabel;\n        } else {\n          credEl.summaryText.textContent = \"未配置和风天气凭据 · 请完成下方 2 项填写\";\n        }\n        credEl.summaryAction.textContent = credUi.expanded ? \"收起 ▴\" : (credentialState.configured ? \"修改 ▾\" : \"展开 ▾\");\n        credEl.summaryBtn.setAttribute(\"aria-expanded\", credUi.expanded ? \"true\" : \"false\");\n        credEl.body.classList.toggle(\"open\", credUi.expanded);\n\n        if (credEl.guide && needsAttention && !credEl.guide.dataset.userToggled) {\n          credEl.guide.open = true;\n        }\n\n        if (credUi.errorMessage) {\n          credEl.errorBanner.textContent = credUi.errorMessage;\n          credEl.errorBanner.style.display = \"block\";\n        } else {\n          credEl.errorBanner.style.display = \"none\";\n        }\n\n        if (credUi.infoMessage) {\n          credEl.infoBanner.textContent = credUi.infoMessage;\n          credEl.infoBanner.style.display = \"block\";\n        } else if (credentialState.isLegacyHost) {\n          credEl.infoBanner.textContent = \"检测到旧公共域名，和风天气已逐步停用旧域名，建议改用控制台专属 *.qweatherapi.com 域名。\";\n          credEl.infoBanner.style.display = \"block\";\n        } else {\n          credEl.infoBanner.style.display = \"none\";\n        }\n\n        var segBtns = credEl.authTypeSeg.querySelectorAll(\".seg-btn\");\n        for (var i = 0; i < segBtns.length; i++) {\n          segBtns[i].classList.toggle(\"active\", segBtns[i].getAttribute(\"data-val\") === credUi.authType);\n        }\n        credEl.secretLabel.textContent = credUi.authType === \"token\" ? \"JWT Token\" : \"API Key\";\n        credEl.hostInput.placeholder = credentialState.configured && credentialState.hostMasked\n          ? (\"已保存：\" + credentialState.hostMasked + \"（留空保持不变）\")\n          : \"粘贴专属 API Host（*.qweatherapi.com）\";\n        credEl.secretInput.placeholder = (credentialState.configured && credentialState.credentialMasked && credentialState.authType === credUi.authType)\n          ? (\"已保存：\" + credentialState.credentialMasked + \"（留空保持不变）\")\n          : (credUi.authType === \"token\" ? \"粘贴 eyJ... 开头的 JWT Token\" : \"粘贴 32 位 API Key\");\n\n        if (credEl.savedBox) {\n          credEl.savedBox.style.display = credentialState.configured ? \"block\" : \"none\";\n          if (credentialState.configured) {\n            if (credEl.savedHostMask) credEl.savedHostMask.textContent = credentialState.hostMasked || \"****\";\n            if (credEl.savedSecretLabel) credEl.savedSecretLabel.textContent = credentialState.authType === \"token\" ? \"当前已保存 JWT Token\" : \"当前已保存 API Key\";\n            if (credEl.savedSecretMask) credEl.savedSecretMask.textContent = credentialState.credentialMasked || \"****\";\n            if (credEl.btnCopyCredSecret) credEl.btnCopyCredSecret.textContent = credentialState.authType === \"token\" ? \"复制 Token\" : \"复制 Key\";\n          }\n        }\n\n        credEl.btnClearCred.style.display = credentialState.hasSavedInKeychain ? \"inline-flex\" : \"none\";\n        credEl.btnTestSaveCred.disabled = credUi.testing;\n        credEl.btnTestSaveCred.textContent = credUi.testing ? \"测试连接中...\" : \"测试并保存\";\n      }\n\n      if (credEl.summaryBtn) {\n        credEl.summaryBtn.addEventListener(\"click\", function () {\n          credUi.expanded = !credUi.expanded;\n          renderCredentialCard();\n        });\n      }\n      if (credEl.guide) {\n        credEl.guide.addEventListener(\"toggle\", function () {\n          credEl.guide.dataset.userToggled = \"1\";\n        });\n      }\n      if (credEl.authTypeSeg) {\n        credEl.authTypeSeg.addEventListener(\"click\", function (e) {\n          var btn = e.target.closest(\".seg-btn\");\n          if (!btn) return;\n          var val = btn.getAttribute(\"data-val\");\n          if (val === \"key\" || val === \"token\") {\n            credUi.authType = val;\n            renderCredentialCard();\n          }\n        });\n      }\n      if (credEl.hostInput) {\n        credEl.hostInput.addEventListener(\"blur\", function () {\n          var cleaned = cleanHostClient(credEl.hostInput.value);\n          if (cleaned) credEl.hostInput.value = cleaned;\n          if (isLegacyHostClient(cleaned)) {\n            credUi.infoMessage = \"检测到旧公共域名，建议使用和风控制台提供的专属 *.qweatherapi.com 域名。\";\n          } else if (credUi.infoMessage && credUi.infoMessage.indexOf(\"旧公共域名\") >= 0) {\n            credUi.infoMessage = \"\";\n          }\n          renderCredentialCard();\n        });\n      }\n      if (credEl.secretInput) {\n        credEl.secretInput.addEventListener(\"input\", function () {\n          var v = String(credEl.secretInput.value || \"\").trim();\n          if (credUi.authType === \"key\" && looksLikeJwtClient(v)) {\n            credUi.authType = \"token\";\n            credUi.infoMessage = \"已识别到 JWT Token 格式（eyJ...），已自动切换认证方式为 JWT Token。\";\n            renderCredentialCard();\n            showToast(\"已自动切换为 JWT Token 模式\");\n          }\n        });\n      }\n      if (credEl.btnOpenConsole) {\n        credEl.btnOpenConsole.addEventListener(\"click\", function () {\n          sendToNative(\"open_url\", { target: \"console\" }).then(function (res) {\n            if (res && res.ok === false && res.message) showToast(res.message);\n          });\n        });\n      }\n      if (credEl.btnOpenDocs) {\n        credEl.btnOpenDocs.addEventListener(\"click\", function () {\n          sendToNative(\"open_url\", { target: \"docs\" }).then(function (res) {\n            if (res && res.ok === false && res.message) showToast(res.message);\n          });\n        });\n      }\n      if (credEl.btnCopyCredHost) {\n        credEl.btnCopyCredHost.addEventListener(\"click\", function () {\n          sendToNative(\"copy_credential\", { field: \"host\" }).then(function (res) {\n            showToast((res && res.message) || (res && res.ok ? \"已复制完整 API Host\" : \"复制失败\"));\n          });\n        });\n      }\n      if (credEl.btnCopyCredSecret) {\n        credEl.btnCopyCredSecret.addEventListener(\"click\", function () {\n          sendToNative(\"copy_credential\", { field: \"secret\" }).then(function (res) {\n            showToast((res && res.message) || (res && res.ok ? \"已复制完整密钥\" : \"复制失败\"));\n          });\n        });\n      }\n      if (credEl.btnReadClipboard) {\n        credEl.btnReadClipboard.addEventListener(\"click\", function () {\n          sendToNative(\"read_clipboard\", {\n            currentHost: credEl.hostInput.value ? \"[PRESENT]\" : \"\",\n            currentCredential: credEl.secretInput.value ? \"[PRESENT]\" : \"\"\n          }).then(function (res) {\n            if (!res || !res.ok) {\n              showToast((res && res.message) || \"无法读取剪贴板\");\n              return;\n            }\n            if (!res.found || !res.detected) {\n              showToast(res.message || \"剪贴板中未识别到和风 API Host 或密钥\");\n              return;\n            }\n            var d = res.detected;\n            var filled = [];\n            if (!cleanHostClient(credEl.hostInput.value) && d.apiHost) {\n              credEl.hostInput.value = d.apiHost;\n              filled.push(\"API Host\");\n            }\n            if (!String(credEl.secretInput.value || \"\").trim()) {\n              if (d.jwtToken) {\n                credUi.authType = \"token\";\n                credEl.secretInput.value = d.jwtToken;\n                filled.push(\"JWT Token\");\n              } else if (d.apiKey) {\n                credUi.authType = \"key\";\n                credEl.secretInput.value = d.apiKey;\n                filled.push(\"API Key\");\n              }\n            }\n            if (d.isLegacyHost) {\n              credUi.infoMessage = \"剪贴板中的域名为旧公共域名，建议在控制台改用专属 *.qweatherapi.com 域名。\";\n            } else if (filled.length > 0) {\n              credUi.infoMessage = \"已从剪贴板自动填充：\" + filled.join(\"、\") + \"，请点击「测试并保存」。\";\n            }\n            credUi.errorMessage = \"\";\n            renderCredentialCard();\n            showToast(filled.length > 0 ? (\"已填充 \" + filled.join(\"、\")) : \"目标输入框已有内容，未覆盖\");\n          });\n        });\n      }\n      if (credEl.btnTestSaveCred) {\n        credEl.btnTestSaveCred.addEventListener(\"click\", function () {\n          var host = cleanHostClient(credEl.hostInput.value);\n          var secret = String(credEl.secretInput.value || \"\").trim();\n          if (host) credEl.hostInput.value = host;\n          var canReuseHost = Boolean(credentialState.configured && credentialState.hostMasked);\n          var canReuseSecret = Boolean(credentialState.configured && credentialState.credentialMasked && credentialState.authType === credUi.authType);\n          if (!host && !secret) {\n            credUi.errorMessage = credentialState.configured\n              ? \"请填写需要更新的 API Host 或\" + (credUi.authType === \"token\" ? \" JWT Token\" : \" API Key\") + \"。\"\n              : \"请先填写和风专属 API Host（*.qweatherapi.com）。\";\n            renderCredentialCard();\n            return;\n          }\n          if (!host && !canReuseHost) {\n            credUi.errorMessage = \"请先填写和风专属 API Host（*.qweatherapi.com）。\";\n            renderCredentialCard();\n            return;\n          }\n          if (!secret && !canReuseSecret) {\n            credUi.errorMessage = \"请填写 \" + (credUi.authType === \"token\" ? \"JWT Token\" : \"API Key\") + \"。\";\n            renderCredentialCard();\n            return;\n          }\n          var authType = secret && looksLikeJwtClient(secret) ? \"token\" : credUi.authType;\n          credUi.authType = authType;\n          credUi.testing = true;\n          credUi.errorMessage = \"\";\n          credUi.infoMessage = \"\";\n          renderCredentialCard();\n\n          var payload = {\n            apiHost: host,\n            authType: authType,\n            apiKey: authType === \"key\" ? secret : \"\",\n            jwtToken: authType === \"token\" ? secret : \"\"\n          };\n          sendToNative(\"test_and_save_credentials\", payload).then(function (res) {\n            credUi.testing = false;\n            if (res && res.ok) {\n              credEl.hostInput.value = \"\";\n              credEl.secretInput.value = \"\";\n              credUi.expanded = false;\n              credUi.errorMessage = \"\";\n              credUi.infoMessage = res.isLegacyHost\n                ? \"连接成功，但当前为旧公共域名，建议尽快切换至专属 *.qweatherapi.com 域名。\"\n                : \"\";\n              syncFromNativeResult(res, false);\n              showToast(res.message || \"连接成功，已保存并刷新真实天气\");\n            } else {\n              credUi.errorMessage = (res && res.message) || \"连接测试失败，请检查 API Host 与密钥。\";\n              renderCredentialCard();\n              showToast(\"连接测试失败\");\n            }\n          });\n        });\n      }\n      if (credEl.btnClearCred && credEl.clearCredModal) {\n        credEl.btnClearCred.addEventListener(\"click\", function () {\n          credEl.clearCredModal.classList.add(\"open\");\n        });\n        credEl.cancelClearCredBtn.addEventListener(\"click\", function () {\n          credEl.clearCredModal.classList.remove(\"open\");\n        });\n        credEl.clearCredModal.addEventListener(\"click\", function (e) {\n          if (e.target === credEl.clearCredModal) credEl.clearCredModal.classList.remove(\"open\");\n        });\n        credEl.confirmClearCredBtn.addEventListener(\"click\", function () {\n          credEl.clearCredModal.classList.remove(\"open\");\n          sendToNative(\"clear_credentials\", { confirmed: true }).then(function (res) {\n            if (res && res.ok) {\n              credEl.hostInput.value = \"\";\n              credEl.secretInput.value = \"\";\n              credUi.expanded = true;\n              credUi.errorMessage = \"\";\n              credUi.infoMessage = \"\";\n              syncFromNativeResult(res, false);\n              showToast(res.message || \"已清除本地保存的和风凭据\");\n            } else {\n              showToast((res && res.message) || \"清除失败\");\n            }\n          });\n        });\n      }\n\n      renderQuickDots();\n      renderAll();\n      window.__WEATHER_MENU_READY__ = true;\n    })();\n  </script>\n</body>\n</html>\n";

function serializeStateForHtmlScript(value) {
    return JSON.stringify(value === undefined ? {} : value)
        .replace(/</g, "\\u003C")
        .replace(/>/g, "\\u003E")
        .replace(/&/g, "\\u0026")
        .replace(/\u2028/g, "\\u2028")
        .replace(/\u2029/g, "\\u2029");
}

function buildWebViewThemePresets() {
    return Object.values(THEME_PRESETS).map(p => ({
        id: p.id,
        label: p.label,
        isDark: Boolean(p.isDark),
        bgHex: p.bgHex,
        tempAccent: p.tempAccent,
        textPrimary: p.textPrimary,
        textSecondary: p.textSecondary,
        timelineBase: p.timelineBase,
        timelineRain: p.timelineRain,
        timelineNight: p.timelineNight,
        timelineNightText: p.timelineNightText,
        timelineNightDark: p.timelineNightDark,
        timelineNightLight: p.timelineNightLight,
        timelineDayDark: p.timelineDayDark,
        timelineDayLight: p.timelineDayLight,
        iconCloudHex: p.iconCloudHex,
        iconCloudSecondaryHex: p.iconCloudSecondaryHex,
        iconSunHex: p.iconSunHex,
        iconRainHex: p.iconRainHex,
    }));
}

function buildSettingsWebViewHtml(initialState) {
    const stateJson = serializeStateForHtmlScript(initialState || {});
    return SETTINGS_WEBVIEW_HTML_TEMPLATE.replace(
        SETTINGS_WEBVIEW_STATE_PLACEHOLDER,
        () => stateJson
    );
}

function withTimeout(promise, ms, label = "operation") {
    const task = Promise.resolve(promise);
    if (!Number.isFinite(ms) || ms <= 0) return task;
    return new Promise((resolve, reject) => {
        let settled = false;
        let timerId = null;
        const finish = (fn, val) => {
            if (settled) return;
            settled = true;
            if (timerId !== null && typeof clearTimeout === "function") {
                clearTimeout(timerId);
            }
            fn(val);
        };
        if (typeof setTimeout === "function") {
            timerId = setTimeout(() => {
                finish(reject, new Error(`${label} timed out after ${ms}ms`));
            }, ms);
        } else if (typeof Timer !== "undefined" && typeof Timer.schedule === "function") {
            Timer.schedule(ms, false, () => {
                finish(reject, new Error(`${label} timed out after ${ms}ms`));
            });
        }
        task.then(
            val => finish(resolve, val),
            err => finish(reject, err)
        );
    });
}

function formatSettingsUpdatedText(rawData) {
    const ts = rawData && (rawData.updatedAt || rawData.fetchedAt || rawData.updateTime);
    if (ts) {
        const d = new Date(ts);
        if (Number.isFinite(d.getTime())) {
            const hh = String(d.getHours()).padStart(2, "0");
            const mm = String(d.getMinutes()).padStart(2, "0");
            return `${hh}:${mm}`;
        }
    }
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    return `${hh}:${mm}`;
}

function parseBridgeQuery(url) {
    const raw = String(url || "");
    const withoutScheme = raw.slice("scriptable-weather://".length);
    const qIdx = withoutScheme.indexOf("?");
    const actionRaw = qIdx >= 0 ? withoutScheme.slice(0, qIdx) : withoutScheme;
    const action = decodeURIComponent(actionRaw.replace(/^\/+|\/+$/g, ""));
    const queryStr = qIdx >= 0 ? withoutScheme.slice(qIdx + 1) : "";
    const params = {};
    if (queryStr) {
        for (const pair of queryStr.split("&")) {
            if (!pair) continue;
            const eqIdx = pair.indexOf("=");
            const k = eqIdx >= 0 ? decodeURIComponent(pair.slice(0, eqIdx)) : decodeURIComponent(pair);
            const v = eqIdx >= 0 ? decodeURIComponent(pair.slice(eqIdx + 1)) : "";
            params[k] = v;
        }
    }
    let payload = {};
    if (params.payload) {
        try {
            const parsed = JSON.parse(params.payload);
            if (parsed && typeof parsed === "object") payload = parsed;
        } catch (_) {}
    }
    return {
        action,
        reqId: params.reqId || "",
        payload,
    };
}

function computeTempNumberDimensions(tempText, fontSize, largeMode) {
    const str = String(tempText === undefined || tempText === null ? "" : tempText);
    const widthFactor = Math.max(TUNE.header.tempImageWidthFactor, 0.40);
    const widthBaseChars = Math.max(TUNE.header.tempImageWidthBaseChars, 0.14);
    const baseWidth = Math.ceil(fontSize * (str.length * widthFactor + widthBaseChars));
    const height = Math.max(12, Math.ceil(fontSize * 0.86) + TUNE.header.tempImageTopInset);
    const glyphScaleX = largeMode ? TUNE.header.tempGlyphScaleXLarge : TUNE.header.tempGlyphScaleXMedium;
    const width = Math.max(2, Math.round(baseWidth * glyphScaleX));
    return { width, height };
}

function renderTempMaskDataUrl(tempText, fontSize, largeMode) {
    const str = String(tempText === undefined || tempText === null ? "" : tempText).trim();
    if (!str) return "";
    if (
        typeof makeTempNumberImage !== "function" ||
        typeof Data === "undefined" ||
        typeof Data.fromPNG !== "function" ||
        typeof Color === "undefined"
    ) {
        return "";
    }
    try {
        const whiteColor = typeof Color.white === "function" ? Color.white() : new Color("#FFFFFF");
        const img = makeTempNumberImage(str, fontSize, Boolean(largeMode), { tempAccent: whiteColor });
        if (!img) return "";
        const pngData = Data.fromPNG(img);
        if (!pngData || typeof pngData.toBase64String !== "function") return "";
        const b64 = pngData.toBase64String();
        if (!b64) return "";
        return `data:image/png;base64,${b64}`;
    } catch (_) {
        return "";
    }
}

function buildTempMasksForWeather(rawData) {
    if (!rawData || typeof rawData !== "object") return null;
    const rawTemp = Number(rawData.currentTemp);
    if (!Number.isFinite(rawTemp)) return null;
    const textC = String(Math.round(rawTemp));
    const textF = String(Math.round((rawTemp * 9) / 5 + 32));
    const specs = [
        { key: "MediumC", size: "medium", unit: "C", text: textC, fontSize: TUNE.header.tempFontMedium, largeMode: false },
        { key: "MediumF", size: "medium", unit: "F", text: textF, fontSize: TUNE.header.tempFontMedium, largeMode: false },
        { key: "LargeC", size: "large", unit: "C", text: textC, fontSize: TUNE.header.tempFontLarge, largeMode: true },
        { key: "LargeF", size: "large", unit: "F", text: textF, fontSize: TUNE.header.tempFontLarge, largeMode: true },
        { key: "SmallC", size: "small", unit: "C", text: textC, fontSize: 56, largeMode: false },
        { key: "SmallF", size: "small", unit: "F", text: textF, fontSize: 56, largeMode: false },
    ];
    const flat = {};
    const structured = { medium: {}, large: {}, small: {} };
    for (const sp of specs) {
        const dims = computeTempNumberDimensions(sp.text, sp.fontSize, sp.largeMode);
        const url = renderTempMaskDataUrl(sp.text, sp.fontSize, sp.largeMode);
        const entry = { url, width: dims.width, height: dims.height, text: sp.text };
        flat[`tempMask${sp.key}`] = url;
        flat[`tempMask${sp.key}Width`] = dims.width;
        flat[`tempMask${sp.key}Height`] = dims.height;
        structured[sp.size][sp.unit] = entry;
    }
    return { flat, structured };
}

function buildWebViewWeatherSnapshot(rawData) {
    if (!rawData || typeof rawData !== "object") return rawData;
    const masks = buildTempMasksForWeather(rawData);
    if (!masks) return rawData;
    return {
        ...rawData,
        ...masks.flat,
        tempMasks: masks.structured,
    };
}

async function presentSettingsMenuWebView({
    family,
    rawData,
    systemIsDark = false,
    settings,
    loadData,
    credentialState,
    onboardingMode = false,
    rawParam,
} = {}) {
    if (typeof WebView === "undefined") {
        throw new Error("WebView is unavailable");
    }

    let currentSettings = sanitizeUserSettings(settings);
    let currentData = rawData || SAMPLE_DATA;
    const fam = normalizeWidgetFamily(family);
    let pendingPostClosePreview = null;
    let currentCredentialState = credentialState && typeof credentialState === "object"
        ? credentialState
        : buildCredentialState({ configObj: CONFIG, rawParam });
    let currentOnboardingMode = Boolean(onboardingMode || currentCredentialState.authStatus !== "valid");
    const effectiveRawParam = rawParam !== undefined
        ? rawParam
        : (typeof args !== "undefined" ? args.widgetParameter : "");

    const canFetchLiveWeather = () => Boolean(currentCredentialState && currentCredentialState.configured && currentCredentialState.authStatus === "valid");

    const applyCurrentWidget = (targetFamily = fam) => {
        const activeTheme = resolveActiveTheme(currentSettings, systemIsDark);
        const displayData = applyTempUnitToWeatherData(currentData, currentSettings.tempUnit);
        const widget = renderWeatherWidget(
            targetFamily,
            displayData,
            activeTheme,
            currentSettings.enableSpeckleTexture,
            { macContinuityMode: currentSettings.macContinuityMode }
        );
        widget.refreshAfterDate = computeNextRefreshDate(currentSettings.cacheMode);
        if (typeof Script !== "undefined" && typeof Script.setWidget === "function") {
            Script.setWidget(widget);
        }
        return widget;
    };

    const wv = new WebView();

    const resolveBridgeResponse = (reqId, result) => {
        if (!reqId || typeof wv.evaluateJavaScript !== "function") return;
        const js = `window.__WEATHER_BRIDGE_RESOLVE__ && window.__WEATHER_BRIDGE_RESOLVE__(${serializeStateForHtmlScript(reqId)}, ${serializeStateForHtmlScript(result || { ok: false })})`;
        try {
            Promise.resolve(wv.evaluateJavaScript(js, false)).catch(() => {});
        } catch (_) {}
    };

    const handleBridgeRequest = async (reqId, action, payload) => {
        try {
            if (action === "read_clipboard") {
                if (typeof Pasteboard === "undefined" || typeof Pasteboard.pasteString !== "function") {
                    return {
                        ok: false,
                        found: false,
                        detected: { apiHost: "", apiKey: "", jwtToken: "", authType: "key", isLegacyHost: false },
                        message: "当前环境不支持原生剪贴板读取",
                    };
                }
                const clipText = Pasteboard.pasteString();
                const detected = parseCredentialsFromClipboardText(clipText);
                let msg = "剪贴板中未识别到和风 API Host 或凭据，请复制后再试";
                if (detected.apiHost && (detected.apiKey || detected.jwtToken)) {
                    msg = "已从剪贴板识别 API Host 与凭据";
                } else if (detected.apiHost) {
                    msg = "已识别 API Host，请继续复制 API Key 或 Token";
                } else if (detected.apiKey || detected.jwtToken) {
                    msg = "已识别凭据，请继续复制专属 API Host";
                }
                return {
                    ok: true,
                    found: detected.found,
                    detected: {
                        apiHost: detected.apiHost,
                        apiKey: detected.apiKey,
                        jwtToken: detected.jwtToken,
                        authType: detected.authType,
                        isLegacyHost: detected.isLegacyHost,
                    },
                    message: msg,
                };
            }

            if (action === "copy_credential") {
                const field = payload && typeof payload.field === "string" ? payload.field.trim() : "";
                if (field !== "host" && field !== "secret") {
                    return { ok: false, message: "不支持的凭据复制字段" };
                }
                const eff = resolveEffectiveCredentials(CONFIG);
                if (field === "host") {
                    if (!eff.apiHost) {
                        return { ok: false, field, message: "尚未配置 API Host" };
                    }
                    if (!copyTextToPasteboard(eff.apiHost)) {
                        return { ok: false, field, message: "当前环境不支持原生剪贴板" };
                    }
                    return { ok: true, field, message: "已复制完整 API Host，可前往其他应用粘贴查看" };
                }
                if (!eff.activeSecret) {
                    return { ok: false, field, message: "尚未配置 API Key 或 JWT Token" };
                }
                if (!copyTextToPasteboard(eff.activeSecret)) {
                    return { ok: false, field, message: "当前环境不支持原生剪贴板" };
                }
                const secretLabel = eff.authType === "token" ? "JWT Token" : "API Key";
                return { ok: true, field, message: `已复制完整 ${secretLabel}，可前往其他应用粘贴查看` };
            }

            if (action === "test_and_save_credentials") {
                const p = payload && typeof payload === "object" ? payload : {};
                const eff = resolveEffectiveCredentials(CONFIG);
                const rawInputHost = String(p.apiHost || "").trim();
                const rawInputKey = String(p.apiKey || "").trim();
                const rawInputToken = String(p.jwtToken || "").trim();
                const hasInputSecret = Boolean(rawInputKey || rawInputToken);
                const requestedAuthType = p.authType === "token" || looksLikeJwtToken(rawInputToken) || looksLikeJwtToken(rawInputKey)
                    ? "token"
                    : (p.authType === "key" ? "key" : eff.authType);
                const effectiveHost = rawInputHost || (hasInputSecret ? eff.apiHost : "");
                const effectiveKey = rawInputKey || (!hasInputSecret && rawInputHost && requestedAuthType === "key" ? eff.apiKey : "");
                const effectiveToken = rawInputToken || (!hasInputSecret && rawInputHost && requestedAuthType === "token" ? eff.jwtToken : "");
                const probe = await probeQWeatherCredentials({
                    apiHost: effectiveHost,
                    apiKey: effectiveKey,
                    jwtToken: effectiveToken,
                    authType: requestedAuthType,
                });
                if (!probe.ok) {
                    return {
                        ok: false,
                        errorCode: probe.errorCode || "PROBE_FAILED",
                        message: probe.message || "连接测试失败，未修改本地已保存凭据",
                        detail: probe.detail || "",
                    };
                }

                const persisted = await persistAndApplyCredentials({
                    apiHost: probe.apiHost,
                    apiKey: probe.apiKey,
                    jwtToken: probe.jwtToken,
                    authType: probe.authType,
                    rawParam: effectiveRawParam,
                    configObj: CONFIG,
                    loadData,
                    loadDataOptions: {
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    },
                });
                if (!persisted.ok) {
                    return {
                        ok: false,
                        errorCode: persisted.errorCode || "KEYCHAIN_WRITE_FAILED",
                        message: persisted.message || "连接成功，但写入本机 Keychain 失败，请重试",
                    };
                }

                if (persisted.data) {
                    currentData = persisted.data;
                }
                currentCredentialState = persisted.credentialState;
                currentOnboardingMode = false;
                applyCurrentWidget(fam);

                return {
                    ok: true,
                    saved: true,
                    credentialState: currentCredentialState,
                    onboardingMode: false,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    isLegacyHost: probe.isLegacyHost,
                    message: persisted.message,
                };
            }

            if (action === "clear_credentials") {
                if (!payload || payload.confirmed !== true) {
                    return {
                        ok: false,
                        message: "请先二次确认后再清除已保存凭据",
                    };
                }
                clearStoredCredentials();
                clearWeatherCache();
                let authStatusAfter = "valid";
                try {
                    applyRuntimeSecrets(CONFIG, effectiveRawParam);
                } catch (_) {
                    authStatusAfter = "missing";
                    currentData = SAMPLE_DATA;
                }
                currentCredentialState = buildCredentialState({
                    configObj: CONFIG,
                    authStatus: authStatusAfter,
                    authErrorMessage: "",
                    rawParam: effectiveRawParam,
                });
                currentOnboardingMode = authStatusAfter !== "valid";
                applyCurrentWidget(fam);
                return {
                    ok: true,
                    cleared: true,
                    credentialState: currentCredentialState,
                    onboardingMode: currentOnboardingMode,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    message: "已清除本地保存的和风凭据",
                };
            }

            if (action === "open_url") {
                const target = payload && typeof payload.target === "string" ? payload.target.trim() : "";
                const allowlist = {
                    console: QWEATHER_CONSOLE_URL,
                    docs: QWEATHER_DOCS_URL,
                };
                if (!Object.prototype.hasOwnProperty.call(allowlist, target)) {
                    return { ok: false, message: "不支持的目标链接" };
                }
                if (typeof Safari !== "undefined" && typeof Safari.open === "function") {
                    await Safari.open(allowlist[target]);
                }
                return { ok: true, opened: target };
            }

            if (action === "save_settings" || action === "save_and_close") {
                const nextSettings = sanitizeUserSettings(
                    payload && payload.settings ? payload.settings : currentSettings
                );
                const locationDisplayDirty =
                    Boolean(payload && payload.locationDisplayDirty) ||
                    nextSettings.locationGranularity !== currentSettings.locationGranularity ||
                    nextSettings.showLocationSuffix !== currentSettings.showLocationSuffix;
                currentSettings = nextSettings;
                writeUserSettings(currentSettings);
                if (locationDisplayDirty && typeof loadData === "function" && canFetchLiveWeather()) {
                    clearWeatherCache();
                    currentData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                }
                applyCurrentWidget(fam);
                return {
                    ok: true,
                    saved: true,
                    settings: currentSettings,
                    credentialState: currentCredentialState,
                    onboardingMode: currentOnboardingMode,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    message: canFetchLiveWeather()
                        ? "已保存并更新桌面组件，下拉或点关闭退出"
                        : "外观设置已保存（完成上方和风配置后将自动切换真实天气）",
                };
            }

            if (action === "refresh_preview") {
                if (payload && payload.settings) {
                    currentSettings = sanitizeUserSettings(payload.settings);
                }
                if (!canFetchLiveWeather()) {
                    return {
                        ok: true,
                        settings: currentSettings,
                        credentialState: currentCredentialState,
                        onboardingMode: currentOnboardingMode,
                        weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                        lastUpdatedText: formatSettingsUpdatedText(currentData),
                        message: "尚未配置和风凭据，当前展示示例天气",
                    };
                }
                if (typeof loadData === "function") {
                    currentData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                }
                applyCurrentWidget(fam);
                return {
                    ok: true,
                    settings: currentSettings,
                    credentialState: currentCredentialState,
                    onboardingMode: currentOnboardingMode,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    message: "已刷新最新天气数据",
                };
            }

            if (action === "clear_cache_refresh") {
                if (payload && payload.settings) {
                    currentSettings = sanitizeUserSettings(payload.settings);
                }
                const cleared = clearWidgetCaches();
                writeUserSettings(currentSettings);
                if (typeof loadData === "function" && canFetchLiveWeather()) {
                    currentData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                }
                applyCurrentWidget(fam);
                return {
                    ok: true,
                    saved: true,
                    removedCount: cleared.removedCount,
                    settings: currentSettings,
                    credentialState: currentCredentialState,
                    onboardingMode: currentOnboardingMode,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    message: canFetchLiveWeather()
                        ? `已清理 ${cleared.removedCount} 个缓存文件并刷新`
                        : `已清理 ${cleared.removedCount} 个缓存文件（凭据未受影响）`,
                };
            }

            if (action === "native_preview") {
                const nextSettings = sanitizeUserSettings(
                    payload && payload.settings ? payload.settings : currentSettings
                );
                const locationDisplayDirty =
                    Boolean(payload && payload.locationDisplayDirty) ||
                    nextSettings.locationGranularity !== currentSettings.locationGranularity ||
                    nextSettings.showLocationSuffix !== currentSettings.showLocationSuffix;
                currentSettings = nextSettings;
                writeUserSettings(currentSettings);
                if (locationDisplayDirty && typeof loadData === "function" && canFetchLiveWeather()) {
                    clearWeatherCache();
                    currentData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                }
                applyCurrentWidget(fam);
                const targetFamily = normalizeWidgetFamily((payload && payload.previewFamily) || fam);
                pendingPostClosePreview = { family: targetFamily };
                return {
                    ok: true,
                    saved: true,
                    settings: currentSettings,
                    credentialState: currentCredentialState,
                    onboardingMode: currentOnboardingMode,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    previewFamily: targetFamily,
                    message: "已保存，关闭设置页后将自动弹出原生全尺寸预览",
                };
            }

            if (action === "reset_defaults") {
                const prevGranularity = currentSettings.locationGranularity;
                const prevSuffix = currentSettings.showLocationSuffix;
                currentSettings = sanitizeUserSettings(DEFAULT_USER_SETTINGS);
                writeUserSettings(currentSettings);
                if (
                    (currentSettings.locationGranularity !== prevGranularity ||
                        currentSettings.showLocationSuffix !== prevSuffix) &&
                    typeof loadData === "function" &&
                    canFetchLiveWeather()
                ) {
                    clearWeatherCache();
                    currentData = await loadData({
                        forceRefresh: true,
                        cacheMode: currentSettings.cacheMode,
                        locationGranularity: currentSettings.locationGranularity,
                        showLocationSuffix: currentSettings.showLocationSuffix,
                    });
                }
                applyCurrentWidget(fam);
                return {
                    ok: true,
                    saved: true,
                    settings: currentSettings,
                    credentialState: currentCredentialState,
                    onboardingMode: currentOnboardingMode,
                    weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
                    lastUpdatedText: formatSettingsUpdatedText(currentData),
                    message: "已恢复默认设置并保存（已保存的和风凭据不受影响）",
                };
            }

            if (action === "copy_json") {
                const safeJsonText = JSON.stringify(sanitizeUserSettings(currentSettings), null, 2);
                if (typeof Pasteboard !== "undefined" && typeof Pasteboard.copyString === "function") {
                    Pasteboard.copyString(safeJsonText);
                    return { ok: true, message: "已复制配置 JSON 到剪贴板（不含凭据）" };
                }
                return { ok: false, message: "当前环境不支持原生剪贴板" };
            }

            return { ok: false, message: `未知操作: ${action || ""}` };
        } catch (err) {
            return { ok: false, message: String((err && err.message) || err) };
        }
    };

    // P0-2: shouldAllowRequest MUST be synchronous, returning false for bridge URLs
    wv.shouldAllowRequest = (request) => {
        const url = String((request && request.url) || "");
        if (!url.startsWith("scriptable-weather://")) {
            return true;
        }
        const parsed = parseBridgeQuery(url);
        Promise.resolve()
            .then(() => handleBridgeRequest(parsed.reqId, parsed.action, parsed.payload))
            .then(
                result => resolveBridgeResponse(parsed.reqId, result),
                err => resolveBridgeResponse(parsed.reqId, { ok: false, message: String((err && err.message) || err) })
            );
        return false;
    };

    const html = buildSettingsWebViewHtml({
        bridgeEnabled: true,
        settings: currentSettings,
        credentialState: currentCredentialState,
        onboardingMode: currentOnboardingMode,
        themePresets: buildWebViewThemePresets(),
        meta: {
            systemDark: Boolean(systemIsDark),
            cacheMinutes: CONFIG.cacheMinutes,
            lastUpdatedText: formatSettingsUpdatedText(currentData),
            family: fam,
        },
        weatherSnapshot: buildWebViewWeatherSnapshot(currentData),
    });

    // P0-5: Pre-present loadHTML + sync ready probe with timeout
    await withTimeout(wv.loadHTML(html), 2500, "WebView.loadHTML");
    const isReady = await withTimeout(
        wv.evaluateJavaScript("Boolean(window.__WEATHER_MENU_READY__)", false),
        1500,
        "WebView.readyProbe"
    );
    if (isReady !== true) {
        throw new Error("WebView settings menu failed ready probe");
    }

    await wv.present(false);

    if (pendingPostClosePreview) {
        const previewFamily = normalizeWidgetFamily(pendingPostClosePreview.family || fam);
        const previewWidget = applyCurrentWidget(previewFamily);
        await presentWidgetPreview(previewWidget, previewFamily);
    }

    return {
        settings: currentSettings,
        data: currentData,
        credentialState: currentCredentialState,
        onboardingMode: currentOnboardingMode,
        cancelled: false,
    };
}

async function presentSettingsMenu(opts = {}) {
    if (typeof WebView !== "undefined") {
        try {
            return await presentSettingsMenuWebView(opts);
        } catch (err) {
            console.warn(`[weather-widget-qweather] WebView 设置菜单不可用，已回退到 UITable: ${(err && err.message) || err}`);
        }
    }
    return await presentSettingsMenuLegacyUITable(opts);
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
                    authStatus = "invalid";
                    authErrorMessage = translateQWeatherCredentialError({
                        apiCode: codeMatch ? codeMatch[1] : "",
                        host: CONFIG.qweatherApiHost,
                        error,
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

            const displayData = applyTempUnitToWeatherData(rawData, userSettings.tempUnit);
            const widget = renderWeatherWidget(
                family,
                displayData,
                activeTheme,
                userSettings.enableSpeckleTexture,
                { logMetrics: isDevBranch(), macContinuityMode: userSettings.macContinuityMode }
            );
            widget.refreshAfterDate = computeNextRefreshDate(userSettings.cacheMode);
            if (typeof Script !== "undefined") {
                Script.setWidget(widget);
                Script.complete();
            }
            return widget;
        }

        const displayData = applyTempUnitToWeatherData(rawData, userSettings.tempUnit);
        const widget = renderWeatherWidget(
            family,
            displayData,
            activeTheme,
            userSettings.enableSpeckleTexture,
            { logMetrics: !runsInWidget || isDevBranch(), macContinuityMode: userSettings.macContinuityMode }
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
    QWEATHER_SIGNUP_URL,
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
    normalizeHexColor,
    getSelectableThemeIds,
    normalizeLocationGranularity,
    sanitizeUserSettings,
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
    parseCredentialsFromClipboardText,
    translateQWeatherCredentialError,
    probeQWeatherCredentials,
    applyRuntimeSecrets,
    getRuntimeParam,
    getRuntimeState,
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
    makeColorSwatchImage,
    renderWeatherWidget,
    presentWidgetPreview,
    presentSettingsMenu,
    presentSettingsMenuLegacyUITable,
    presentSettingsMenuWebView,
    buildSettingsWebViewHtml,
    renderTempMaskDataUrl,
    buildWebViewWeatherSnapshot,
    serializeStateForHtmlScript,
    buildWebViewThemePresets,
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
