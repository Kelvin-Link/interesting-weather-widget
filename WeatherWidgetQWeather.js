const QWEATHER_TOKEN = "";
const QWEATHER_KEY = "";
const QWEATHER_API_HOST = "";
const QWEATHER_SIGNUP_URL = "https://dev.qweather.com/docs/start/";
const WIDGET_PADDING = { top: 30, left: 0, bottom: 16, right: 0 };
const TARGET_OUTER_SIDE_MARGIN = 18; // 从 widget 外边缘到长条的总边距（pt）
const CACHE_FILENAME = "weather-widget-cache-qweather.json";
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
    const slashIdx = cleaned.indexOf("/");
    if (slashIdx >= 0) {
        cleaned = cleaned.slice(0, slashIdx);
    }
    return cleaned.trim().replace(/\/+$/, "");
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

// 运行时注入密钥；缺失则直接报错退出。
// 静默忽略旧版 mac/padding 开关参数，确保老用户参数不报错。
function applyRuntimeSecrets(targetConfig, rawParam) {
    const text = String(rawParam || "").trim();
    RUNTIME_KV_PARAMS = {};

    let host = "";
    let key = "";
    let token = "";

    if (text.startsWith("{")) {
        // 可选兼容：JSON 格式 {"host":"...","key":"...","token":"..."}
        let parsed = null;
        try {
            parsed = JSON.parse(text);
        } catch (_) {
            parsed = null;
        }
        if (parsed && typeof parsed === "object") {
            host = normalizeApiHost(String(parsed.host || parsed.apiHost || targetConfig.qweatherApiHost || ""));
            key = String(parsed.key || parsed.apiKey || targetConfig.qweatherKey || "").trim();
            token = String(parsed.token || parsed.apiToken || targetConfig.qweatherToken || "").trim();
        }
    } else if (text.includes("|") && !looksLikeRuntimeKv(text)) {
        // 可选兼容：host|key、key|host、token|host、host|key|token 格式（自动识别顺序）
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
                // 未显式识别出域名时，沿用历史 key|host / token|host 约定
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
        host = normalizeApiHost(host || String(targetConfig.qweatherApiHost || ""));
        key = String(key || targetConfig.qweatherKey || "").trim();
        token = String(token || targetConfig.qweatherToken || "").trim();
    } else {
        const kv = parseRuntimeKv(text);
        RUNTIME_KV_PARAMS = kv;

        if (Object.keys(kv).length > 0) {
            // 键值模式：host=...;key=...;token=...（支持 apihost/apikey/apitoken 别名，静默忽略旧版 mac/padding 开关）
            host = normalizeApiHost(String(kv.host || kv.apihost || targetConfig.qweatherApiHost || ""));
            key = String(kv.key || kv.apikey || targetConfig.qweatherKey || "").trim();
            token = String(kv.token || kv.apitoken || targetConfig.qweatherToken || "").trim();
        } else {
            // 逗号模式：兼容 host,key[,token][,true]、key,host、eyJ...,host 等写法，静默剥离布尔开关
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

            host = normalizeApiHost(host || String(targetConfig.qweatherApiHost || ""));
            key = String(key || targetConfig.qweatherKey || "").trim();
            token = String(token || targetConfig.qweatherToken || "").trim();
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
    const desc = hintWidget.addText("当前未填写密钥。点击前往和风开发文档注册，创建 API Host 与 API Key/Token 后，在小组件参数填写：host,key。⚠️【注意】和风天气有免费调用额度，请留意剩余额度。");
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
    alert.message = `${message}\n\n当前未填写密钥，需要先注册和风开发者账号，并创建 API Host 与 API Key/Token。\n创建后请在小组件参数按「host,key」填写。\n⚠️【注意】和风天气有免费调用额度，请留意剩余额度。\n\n是否现在前往注册页面？`;
    alert.addAction("去注册");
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

    let geoItem = null;
    let geoName = "";
    if (
        geoRaw &&
        String(geoRaw.code) === "200" &&
        Array.isArray(geoRaw.location) &&
        geoRaw.location.length > 0
    ) {
        geoItem = geoRaw.location[0];
        geoName = pickGeoLocationName(geoItem, locationGranularity);
    }

    const rawName = String(name || "").trim();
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

// 仅清除天气数据缓存（保留背景纹理、用户设置与历史定位坐标）。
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

// 清除天气数据缓存与全部纸纹背景缓存（保留用户设置与历史定位）。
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

async function presentSettingsMenu({ family, rawData, systemIsDark = false, settings, loadData } = {}) {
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

    let shouldStopRender = false;
    try {
        try {
            applyRuntimeSecrets(CONFIG, rawParam);
        } catch (error) {
            await presentCredentialSetup(error);
            shouldStopRender = true;
        }

        if (!shouldStopRender) {
            let rawData;
            try {
                rawData = await getWeatherData({
                    cacheMode: userSettings.cacheMode,
                    locationGranularity: userSettings.locationGranularity,
                    showLocationSuffix: userSettings.showLocationSuffix,
                });
            } catch (error) {
                if (isCredentialConfigError(error)) {
                    await presentCredentialSetup(error);
                    shouldStopRender = true;
                } else {
                    throw error;
                }
            }

            if (!shouldStopRender) {
                const rawFamily = (typeof config !== "undefined" && config.widgetFamily) || "medium";
                const family = normalizeWidgetFamily(rawFamily);
                const canOpenSettingsMenu =
                    !runsInWidget &&
                    !isNonInteractive &&
                    typeof UITable !== "undefined" &&
                    typeof UITableRow !== "undefined" &&
                    typeof Alert !== "undefined";

                if (canOpenSettingsMenu) {
                    const menuResult = await presentSettingsMenu({
                        family,
                        rawData,
                        systemIsDark,
                        settings: userSettings,
                        loadData: (opts) => getWeatherData(opts),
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
