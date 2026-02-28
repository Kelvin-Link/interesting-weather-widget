const QWEATHER_TOKEN = "";
const QWEATHER_KEY = "";
const QWEATHER_API_HOST = "";
const QWEATHER_SIGNUP_URL = "https://dev.qweather.com/docs/start/";
const WIDGET_PADDING = { top: 30, left: 0, bottom: 16, right: 0 };
const EXTRA_WIDGET_PADDING = { top: 0, left: 16, bottom: 0, right: 16 }; // 参数最后一位为 true 时追加
const TARGET_OUTER_SIDE_MARGIN = 18; // 从 widget 外边缘到长条的总边距（pt）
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

const IS_DARK_MODE = Device.isUsingDarkAppearance();
const THEME = buildTheme(IS_DARK_MODE);

function buildTheme(isDark) {
    if (!isDark) {
        return {
            bg: new Color("#FCB200"),
            tempAccent: new Color("#1C130C"),
            textPrimary: new Color("#1C130C"),
            textSecondary: new Color("#AF7A10"),
            timelineBase: new Color("#AB6201"),
            timelineRain: new Color("#39AEE8"),
            timelineNight: new Color("#393939"),
            timelineNightText: new Color("#FEFFF8"),
            iconCloud: new Color("#1D0B00"),
            iconSun: new Color("#FEFFF8"),
        };
    }

    // 夜间仅换配色，不改字体与图标结构。
    return {
        bg: new Color("#2E3238"),
        tempAccent: new Color("#FFC21A"),
        textPrimary: new Color("#F4F6F8"),
        textSecondary: new Color("#8B9098"),
        timelineBase: new Color("#945400"),
        timelineRain: new Color("#39AEE8"),
        timelineNight: new Color("#3A3F47"),
        timelineNightText: new Color("#FEFFF8"),
        iconCloud: new Color("#FCB200"),
        iconSun: new Color("#FEFFF8"),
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
        numberXOffsetFactor: 0.35,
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
    icons: {
        cloud: {
            bodyColor: "#1D0B00",
            widthRatio: 0.90,
            heightRatio: 0.88,
            topOffsetRatio: 0.08,
            dailyScale: 0.94,
            dailyRatio: 0.714,
            mainRatio: 0.62,
            rectXRatio: 0.18,
            rectYRatio: 0.54,
            rectWRatio: 0.64,
            rectHRatio: 0.30,
            leftBottomFactor: 1.00,
            leftBottomAdd: 4,
            rightBottomFactor: 1.84,
            upperLeftFactor: 1.52,
            upperLeftAdd: 2,
            upperMidFactor: 2.28,
            upperMidAdd: 6,
            upperLeftCXRatio: 0.23,
            upperLeftCYFactor: 0.10,
            upperLeftCYAdd: 5,
            upperMidCXRatio: 0.62,
            upperMidCYFactor: 0.60,
            upperMidCYAdd: 3,
        },
        rain: {
            ratio: 0.78,
            color: "#3FC4FF",
            baseGapDaily: 2,
            baseGapMain: 4,
            middleGapTimes: 2,
            lenDailyRatio: 0.13,
            lenMainRatio: 0.16,
            thickDailyRatio: 0.032,
            thickMainRatio: 0.036,
            thickMin: 3,
            angleDeg: -18,
            centerXRatio: 0.53,
            sideOffsetRatio: 0.10,
            sideOffsetAdd: 3,
            capsulePlusPx: 1,
        },
        sun: {
            dailyRatio: 0.72,
            mainRatio: 0.76,
            diskRatio: 0.86,
            color: "#FEFFF8",
        },
        partly: {
            ratio: 0.68,
            sunDailyRatio: 0.34,
            sunMainRatio: 0.30,
            sunXRatio: 0.58,
            sunYRatio: 0.04,
            cloudYOffsetRatio: 0.10,
        },
    },
};

const CONFIG = {
    useLiveData: true,
    cacheMinutes: 20,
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

let shouldStopRender = false;
let RUNTIME_ENABLE_EXTRA_PADDING = false;
let RUNTIME_MAC_MODE_HINT = false;
let RUNTIME_KV_PARAMS = {};
try {
    applyRuntimeSecrets(CONFIG, args.widgetParameter);
} catch (error) {
    await presentCredentialSetup(error);
    shouldStopRender = true;
}

function getRuntimeBranchName() {
    return String(globalThis.__WEATHER_LAUNCH_BRANCH__ || "").trim().toLowerCase();
}

function getRuntimeDeviceLine() {
    const system = String(Device.systemName ? Device.systemName() : "UnknownOS");
    const model = String(Device.model ? Device.model() : "UnknownModel");
    return `${system}/${model}`;
}

function getRuntimeSizeLine() {
    const screen = Device.screenSize();
    const w = Math.min(screen.width, screen.height);
    const h = Math.max(screen.width, screen.height);
    return `${w}x${h}`;
}

function getRuntimeMacModeLine() {
    return `mac mode: ${RUNTIME_MAC_MODE_HINT ? "true" : "false"}`;
}

// 分支级调试开关：仅当启动器分支为 dev 时生效。
const IS_DEV_BRANCH = getRuntimeBranchName() === "dev";
const DEV_FORCE_CONDITION = null; // 可填 clear/partly_cloudy/cloudy/rain/thunder/snow/fog
const DEV_APPLY_TO_TIMELINE = false;
const DEV_APPLY_TO_DAILY = false;
const DEV_LOG_DAILY_COUNT = true;
const DEBUG_FORCE_CONDITION = IS_DEV_BRANCH ? DEV_FORCE_CONDITION : null;
const DEBUG_APPLY_TO_TIMELINE = IS_DEV_BRANCH && DEV_APPLY_TO_TIMELINE;
const DEBUG_APPLY_TO_DAILY = IS_DEV_BRANCH && DEV_APPLY_TO_DAILY;
const DEBUG_LOG_DAILY_COUNT = IS_DEV_BRANCH && DEV_LOG_DAILY_COUNT;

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
        "cloudy", "cloudy", "cloudy", "cloudy", "cloudy", "cloudy"
    ],
    hourlyTemps: [
        24, 23, 23, 22, 22, 21, 21, 20, 19, 18, 17, 16,
        15, 14, 13, 12, 11, 12, 13, 14, 16, 18, 20, 22
    ],
    daily: [
        { day: "今天", cond: "partly_cloudy", high: 25, low: 10 },
        { day: "周五", cond: "rain", high: 30, low: 14 },
        { day: "周六", cond: "partly_cloudy", high: 24, low: 11 },
        { day: "周日", cond: "rain", high: 27, low: 10 },
        { day: "周一", cond: "rain", high: 27, low: 14 },
        { day: "周二", cond: "partly_cloudy", high: 29, low: 14 },
        { day: "周三", cond: "partly_cloudy", high: 29, low: 15 },
        { day: "周四", cond: "rain", high: 30, low: 12 }
    ]
};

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
        widget.backgroundColor = THEME.bg;
        const runtimePadding = getRuntimeWidgetPadding();
        widget.setPadding(runtimePadding.top, runtimePadding.left, runtimePadding.bottom, runtimePadding.right);

        const family = config.widgetFamily || "medium";
        const isLarge = family === "large";
        const layout = getLayoutMetrics(isLarge);

        const main = widget.addStack();
        main.layoutVertically();

        buildHeader(main, data, isLarge, layout);
        main.addSpacer(isLarge ? 16 : 10);
        buildTimeline(main, data, isLarge, layout);

        if (isLarge) {
            main.addSpacer(18);
            buildDaily(main, data, layout);
        }

        if (!config.runsInWidget) {
            if (family === "large") {
                widget.presentLarge();
            } else {
                widget.presentMedium();
            }
        }

        Script.setWidget(widget);
    }
}
Script.complete();

// ===== 运行时参数 =====
// 运行时注入密钥；缺失则直接报错退出。
function applyRuntimeSecrets(config, rawParam) {
    const text = String(rawParam || "").trim();
    const kv = parseRuntimeKv(text);
    RUNTIME_KV_PARAMS = kv;

    let host = "";
    let key = "";
    let token = "";

    if (Object.keys(kv).length > 0) {
        // 键值模式：host=...;key=...;token=...;mac=true
        RUNTIME_MAC_MODE_HINT = parseBooleanLike(kv.mac || kv.m || "");
        if (hasOwnValue(kv, "padding") || hasOwnValue(kv, "pad") || hasOwnValue(kv, "p")) {
            const padValue = kv.padding || kv.pad || kv.p;
            RUNTIME_ENABLE_EXTRA_PADDING = parseBooleanLike(padValue);
        } else {
            RUNTIME_ENABLE_EXTRA_PADDING = false;
        }
        host = String(kv.host || config.qweatherApiHost || "").trim();
        key = String(kv.key || config.qweatherKey || "").trim();
        token = String(kv.token || config.qweatherToken || "").trim();
    } else {
        // 旧格式：host,key[,token][,true]
        RUNTIME_MAC_MODE_HINT = parseThirdParamBoolean(text);
        const parts = splitRuntimeParams(text);
        if (parts.length > 0 && isBooleanString(parts[parts.length - 1])) {
            RUNTIME_ENABLE_EXTRA_PADDING = parseBooleanString(parts.pop());
        } else {
            RUNTIME_ENABLE_EXTRA_PADDING = false;
        }
        host = String(parts[0] || config.qweatherApiHost || "").trim();
        key = String(parts[1] || config.qweatherKey || "").trim();
        token = String(parts[2] || config.qweatherToken || "").trim();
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

    config.qweatherApiHost = host;
    config.qweatherKey = key;
    config.qweatherToken = token;
}

// 统一读取运行时键值参数（仅当使用 key=value 传参时有值）。
function getRuntimeParam(key, fallback = "") {
    const k = String(key || "").trim().toLowerCase();
    if (!k) return fallback;
    if (!Object.prototype.hasOwnProperty.call(RUNTIME_KV_PARAMS, k)) return fallback;
    const v = RUNTIME_KV_PARAMS[k];
    return v == null ? fallback : String(v);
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
    if (!config.runsInWidget) {
        console.log(`[weather-widget-qweather] ${message}`);
        const shouldOpen = await confirmOpenSignup(message);
        if (shouldOpen) {
            await Safari.open(QWEATHER_SIGNUP_URL);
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
    Script.setWidget(hintWidget);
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

// ===== 布局渲染 =====
// 渲染顶部信息区（温度、地点、天气名、主图标）。
function buildHeader(container, weather, largeMode, layout) {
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
    const tempImage = makeTempNumberImage(String(weather.currentTemp), tempFontSize, largeMode);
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
    city.textColor = THEME.textSecondary;

    const cond = meta.addText(weather.conditionText);
    cond.font = Font.mediumSystemFont(
        largeMode ? TUNE.header.condFontLarge : TUNE.header.condFontMedium
    );
    cond.textColor = THEME.textPrimary;
    cond.minimumScaleFactor = TUNE.header.condScale;
    cond.lineLimit = 1;

    if (IS_DEV_BRANCH) {
        const debugDevice = meta.addText(getRuntimeDeviceLine());
        debugDevice.font = Font.mediumSystemFont(
            largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
        );
        debugDevice.textColor = THEME.textSecondary;
        debugDevice.lineLimit = 1;

        const debugSize = meta.addText(getRuntimeSizeLine());
        debugSize.font = Font.mediumSystemFont(
            largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
        );
        debugSize.textColor = THEME.textSecondary;
        debugSize.lineLimit = 1;

        const debugMacMode = meta.addText(getRuntimeMacModeLine());
        debugMacMode.font = Font.mediumSystemFont(
            largeMode ? TUNE.header.cityFontLarge : TUNE.header.cityFontMedium
        );
        debugMacMode.textColor = THEME.textSecondary;
        debugMacMode.lineLimit = 1;
    }

    row.addSpacer();

    const iconWrap = row.addStack();
    iconWrap.layoutVertically();
    iconWrap.addSpacer(TUNE.header.iconTopSpacer);
    const icon = iconWrap.addImage(makeMainConditionIcon(weather.currentCondition, largeMode));
    icon.imageSize = new Size(
        largeMode ? TUNE.header.iconWLarge : TUNE.header.iconWMedium,
        largeMode ? TUNE.header.iconHLarge : TUNE.header.iconHMedium
    );
    iconWrap.addSpacer();

    alignRow.addSpacer();
}

// 以图片绘制温度数字，规避系统文本在大字号时的顶部裁切。
// 并在绘制阶段做横向压缩，保证“只压宽不压高”。
function makeTempNumberImage(text, fontSize, largeMode) {
    const baseWidth = Math.ceil(
        fontSize * (text.length * TUNE.header.tempImageWidthFactor + TUNE.header.tempImageWidthBaseChars)
    );
    const height = Math.ceil(fontSize + TUNE.header.tempImageTopInset - 14);

    const baseCtx = new DrawContext();
    baseCtx.size = new Size(baseWidth, height);
    baseCtx.opaque = false;
    baseCtx.respectScreenScale = true;
    baseCtx.setFont(new Font("DINCondensed-Bold", fontSize));
    baseCtx.setTextColor(THEME.tempAccent);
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

// 渲染中部温度条与底部时间标签。
function buildTimeline(container, weather, largeMode, layout) {
    const renderedBarWidth = layout.renderedBarWidth;
    const barHeight = layout.barHeight;
    const barRenderHeight = barHeight / 2;

    const barAlign = container.addStack();
    barAlign.layoutHorizontally();
    barAlign.addSpacer();

    const barRow = barAlign.addStack();
    barRow.size = new Size(renderedBarWidth, 0);
    barRow.layoutHorizontally();
    const bar = barRow.addImage(
        makeTimelineBar(renderedBarWidth, barRenderHeight, weather.hourly, weather.hourlyTemps)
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
        makeTimelineLabels(renderedBarWidth, weather.hourly.length, barRenderHeight, largeMode)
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
    const screen = Device.screenSize();
    const w = Math.min(screen.width, screen.height);
    const h = Math.max(screen.width, screen.height);
    const key = `${w}x${h}`;
    const entry = IOS_WIDGET_SIZE_MAP[key];
    if (!entry) return 0;
    return largeMode ? entry.large : entry.medium;
}

// 映射缺失时的兜底宽度估算。
function getAdaptiveTimelineWidthFallback(largeMode) {
    const screen = Device.screenSize();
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

// 渲染 large 组件底部 8 日预报区。
function buildDaily(container, weather, layout) {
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
            THEME.textPrimary,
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
        const icon = iconRow.addImage(makeDailyConditionIcon(item.cond, iconW, iconH));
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
            THEME.textPrimary,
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
            THEME.textSecondary,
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

// 绘制 24 小时温度条（分段颜色 + 极值温度数字）。
function makeTimelineBar(width, height, hourly, hourlyTemps) {
    const ctx = new DrawContext();
    ctx.size = new Size(width, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const bg = new Path();
    bg.addRoundedRect(new Rect(0, 0, width, height), height / 2, height / 2);
    ctx.setFillColor(THEME.timelineBase);
    ctx.addPath(bg);
    ctx.fillPath();

    const temps = normalizeHourlyTemps(hourlyTemps, hourly.length);
    const capInset = height / 2;
    const usableWidth = width - capInset * 2;
    const sectionWidth = usableWidth / hourly.length;
    const minTemp = Math.min(...temps);
    const maxTemp = Math.max(...temps);
    const hiIndex = findExtremeIndex(temps, "max");
    const loIndex = findExtremeIndex(temps, "min");
    const nowHour = new Date().getHours();
    const firstColor = timelineColor(hourly[0], temps[0], minTemp, maxTemp, nowHour % 24);
    const lastHour = (nowHour + hourly.length - 1) % 24;
    const lastColor = timelineColor(
        hourly[hourly.length - 1],
        temps[hourly.length - 1],
        minTemp,
        maxTemp,
        lastHour
    );

    // 先绘制两端颜色端帽，再由中间分段覆盖内侧，避免视觉上变成完整圆。
    fillEllipse(ctx, firstColor, 0, 0, height, height);
    fillEllipse(ctx, lastColor, width - height, 0, height, height);

    for (let i = 0; i < hourly.length; i++) {
        const x = capInset + i * sectionWidth;
        const w = sectionWidth + 1;
        const cond = hourly[i];
        const hour = (nowHour + i) % 24;
        const color = timelineColor(cond, temps[i], minTemp, maxTemp, hour);
        const path = new Path();
        path.addRect(new Rect(x, 0, w, height));
        ctx.setFillColor(color);
        ctx.addPath(path);
        ctx.fillPath();
    }

    const hi = String(temps[hiIndex]);
    const lo = String(temps[loIndex]);
    // 条形图改为按最终尺寸绘制后，字号也按同倍率缩放，保持与旧版接近的视觉大小。
    const numberFontSize = Math.max(12, Math.round(TUNE.timeline.numberFont * 0.5));
    const numberY =
        (height - numberFontSize * TUNE.timeline.numberYFactor) / 2 +
        TUNE.timeline.numberYOffset;
    const hiX = capInset + (hiIndex + 0.5) * sectionWidth - sectionWidth * TUNE.timeline.numberXOffsetFactor;
    const loX = capInset + (loIndex + 0.5) * sectionWidth - sectionWidth * TUNE.timeline.numberXOffsetFactor;
    const hiHour = (nowHour + hiIndex) % 24;
    const loHour = (nowHour + loIndex) % 24;
    const hiColor = isNightHour(hiHour) ? THEME.timelineNightText : THEME.textPrimary;
    const loColor = isNightHour(loHour) ? THEME.timelineNightText : THEME.textPrimary;
    ctx.setFont(new Font("DINCondensed-Bold", numberFontSize));
    ctx.setTextColor(hiColor);
    ctx.drawText(hi, new Point(hiX, numberY));
    ctx.setTextColor(loColor);
    ctx.drawText(lo, new Point(loX, numberY));

    return ctx.getImage();
}

// 绘制温度条下方时间标签（动态小时）。
function makeTimelineLabels(width, totalSections, barHeight, largeMode) {
    const ctx = new DrawContext();
    const height = TUNE.timeline.labelsImageHeight;
    ctx.size = new Size(width, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    ctx.setTextColor(THEME.textSecondary);
    ctx.setTextAlignedCenter();
    const labelFontBase = largeMode ? TUNE.timeline.labelsFontLarge : TUNE.timeline.labelsFontMedium;
    // 历史版本曾以 2x 画布后缩小显示，当前改为 1:1 绘制后需要把字号按视觉比例缩回。
    const labelFontSize = Math.max(8, Math.round(labelFontBase * 0.47));
    ctx.setFont(Font.mediumSystemFont(labelFontSize));

    const nowHour = new Date().getHours();
    const capInset = barHeight / 2;
    const usableWidth = width - capInset * 2;
    const marks = TUNE.timeline.labelsMarks; // "现在" + 7 个数字 = 8 个时间标签
    const slotCount = marks.length + 1;
    const step = usableWidth / (slotCount - 1);

    for (let i = 0; i < slotCount; i++) {
        let label = "";
        let x = 0;
        if (i === 0) {
            label = "现在";
            x = capInset;
        } else {
            const offset = marks[i - 1];
            label = String((nowHour + offset) % 24);
            x = capInset + step * i;
        }
        const rectWidth = TUNE.timeline.labelsRectWidth;
        ctx.drawTextInRect(label, new Rect(x - rectWidth / 2, 0, rectWidth, height));
    }

    return ctx.getImage();
}

// ===== 图标绘制 =====
// 生成右上主天气图标。
function makeMainConditionIcon(condition, largeMode) {
    const width = largeMode ? TUNE.header.iconWLarge : TUNE.header.iconWMedium;
    return makeWeatherIcon(condition, width, "main");
}

// 生成 daily 区域小天气图标。
function makeDailyConditionIcon(condition, targetW, targetH) {
    // 先在“最终展示比例”的安全画布里合成，再缩放显示，避免顶端被裁切。
    const outW = Math.max(2, Math.round(targetW * 2));
    const outH = Math.max(2, Math.round(targetH * 2));
    const padTop = Math.max(0, Math.round(TUNE.daily.iconPadTop * 2));
    const padBottom = Math.max(0, Math.round(TUNE.daily.iconPadBottom * 2));
    const padSide = 2;
    const availW = Math.max(1, outW - padSide * 2);
    const availH = Math.max(1, outH - padTop - padBottom);

    const base = makeWeatherIcon(condition, 42 * 2, "main");
    const src = base.size;
    const fit = Math.min(availW / src.width, availH / src.height);
    const drawW = Math.max(1, Math.round(src.width * fit));
    const drawH = Math.max(1, Math.round(src.height * fit));
    const drawX = Math.round((outW - drawW) / 2);
    const drawY = Math.round(padTop + (availH - drawH) / 2);

    const ctx = new DrawContext();
    ctx.size = new Size(outW, outH);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    ctx.drawImageInRect(base, new Rect(drawX, drawY, drawW, drawH));
    return ctx.getImage();
}

// 给图标增加上下留白，避免 daily 区域显示时被裁切（尤其雨滴）。
function addImageVerticalPadding(image, top, bottom) {
    const padTop = Math.max(0, Math.round(top));
    const padBottom = Math.max(0, Math.round(bottom));
    if (padTop === 0 && padBottom === 0) return image;

    const src = image.size;
    const ctx = new DrawContext();
    ctx.size = new Size(src.width, src.height + padTop + padBottom);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    ctx.drawImageAtPoint(image, new Point(0, padTop));
    return ctx.getImage();
}

// 根据天气类型分发到具体图标绘制函数。
function makeWeatherIcon(condition, width, mode) {
    if (condition === "rain" || condition === "thunder") return makeRainIcon(width, mode);
    if (condition === "clear") return makeSunIcon(width, mode);
    if (condition === "partly_cloudy") return makePartlyCloudyIcon(width, mode);
    return makeCloudIcon(width, mode);
}

// 绘制云朵图标（统一几何云形）。
function makeCloudIcon(width, mode) {
    const ratio = mode === "daily" ? TUNE.icons.cloud.dailyRatio : TUNE.icons.cloud.mainRatio;
    const height = Math.round(width * ratio);
    const ctx = new DrawContext();
    ctx.size = new Size(width, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const body = THEME.iconCloud;
    const scale = mode === "daily" ? TUNE.icons.cloud.dailyScale : 1;
    const cloudW = width * TUNE.icons.cloud.widthRatio * scale;
    const cloudH = height * TUNE.icons.cloud.heightRatio * scale;
    const x = (width - cloudW) / 2;
    const y = height * TUNE.icons.cloud.topOffsetRatio;

    // 严格几何云：只画一层，避免阴影偏移导致轮廓不规则。
    drawCloudSilhouette(ctx, x, y, cloudW, cloudH, body);

    return ctx.getImage();
}

// 绘制雨天图标（云 + 三条倾斜雨滴）。
function makeRainIcon(width, mode) {
    const height = Math.round(width * TUNE.icons.rain.ratio);
    const ctx = new DrawContext();
    ctx.size = new Size(width, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const cloud = makeCloudIcon(width, mode);
    ctx.drawImageAtPoint(cloud, new Point(0, 0));

    const dropColor = new Color(TUNE.icons.rain.color);
    const cloudIconHeight = Math.round(
        width * (mode === "daily" ? TUNE.icons.cloud.dailyRatio : TUNE.icons.cloud.mainRatio)
    );
    const cloudBottom = cloudIconHeight * 0.84;
    const baseGap = mode === "daily" ? TUNE.icons.rain.baseGapDaily : TUNE.icons.rain.baseGapMain;
    const middleGap = baseGap * TUNE.icons.rain.middleGapTimes;
    const len = mode === "daily" ? height * TUNE.icons.rain.lenDailyRatio : height * TUNE.icons.rain.lenMainRatio;
    const thick = Math.max(
        TUNE.icons.rain.thickMin,
        Math.round(width * (mode === "daily" ? TUNE.icons.rain.thickDailyRatio : TUNE.icons.rain.thickMainRatio))
    );
    const angle = TUNE.icons.rain.angleDeg;
    const centerX = width * TUNE.icons.rain.centerXRatio;
    const sideOffset = width * TUNE.icons.rain.sideOffsetRatio + TUNE.icons.rain.sideOffsetAdd;
    const xs = [centerX - sideOffset, centerX, centerX + sideOffset];
    const ys = [cloudBottom + baseGap, cloudBottom + middleGap, cloudBottom + baseGap];

    for (let i = 0; i < 3; i++) {
        drawTiltedDrop(ctx, xs[i], ys[i], len, thick, angle, dropColor);
    }

    return ctx.getImage();
}

// 绘制晴天图标。
function makeSunIcon(width, mode) {
    const size = mode === "daily"
        ? Math.round(width * TUNE.icons.sun.dailyRatio)
        : Math.round(width * TUNE.icons.sun.mainRatio);
    const ctx = new DrawContext();
    ctx.size = new Size(width, size);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const p = new Path();
    const d = Math.min(width, size) * TUNE.icons.sun.diskRatio;
    p.addEllipse(new Rect((width - d) / 2, (size - d) / 2, d, d));
    ctx.setFillColor(THEME.iconSun);
    ctx.addPath(p);
    ctx.fillPath();
    return ctx.getImage();
}

// 绘制多云图标（太阳 + 云）。
function makePartlyCloudyIcon(width, mode) {
    const height = Math.round(width * TUNE.icons.partly.ratio);
    const ctx = new DrawContext();
    ctx.size = new Size(width, height);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const sunD = mode === "daily" ? width * TUNE.icons.partly.sunDailyRatio : width * TUNE.icons.partly.sunMainRatio;
    const sunPath = new Path();
    sunPath.addEllipse(
        new Rect(width * TUNE.icons.partly.sunXRatio, height * TUNE.icons.partly.sunYRatio, sunD, sunD)
    );
    ctx.setFillColor(THEME.iconSun);
    ctx.addPath(sunPath);
    ctx.fillPath();

    const cloud = makeCloudIcon(width, mode);
    ctx.drawImageAtPoint(cloud, new Point(0, height * TUNE.icons.partly.cloudYOffsetRatio));
    return ctx.getImage();
}

// 按“1 矩形 + 4 圆”几何规则绘制云轮廓。
function drawCloudSilhouette(ctx, x, y, w, h, color) {
    // 严格按“1 矩形 + 4 正圆”绘制：
    // 左下圆、左上圆、中上圆、右下圆；其中左右下圆与矩形上下边相切。
    const rectX = x + w * TUNE.icons.cloud.rectXRatio;
    const rectY = y + h * TUNE.icons.cloud.rectYRatio;
    const rectW = w * TUNE.icons.cloud.rectWRatio;
    const rectH = h * TUNE.icons.cloud.rectHRatio;

    ctx.setFillColor(color);

    const base = new Path();
    base.addRect(new Rect(Math.round(rectX), Math.round(rectY), Math.round(rectW), Math.round(rectH)));
    ctx.addPath(base);
    ctx.fillPath();

    // 规则：底部两圆与矩形底边保持相切；右侧圆更大（大于左上圆，小于顶部圆）。
    const leftBottomD = rectH * TUNE.icons.cloud.leftBottomFactor + TUNE.icons.cloud.leftBottomAdd;
    const rightBottomD = rectH * TUNE.icons.cloud.rightBottomFactor; // > upperLeftD 且 < upperMidD
    const leftBottomR = leftBottomD / 2;
    const rightBottomR = rightBottomD / 2;
    const leftBottomCX = rectX; // 圆心落在矩形左边线，保证与矩形融合
    const rightBottomCX = rectX + rectW; // 圆心落在矩形右边线
    const leftBottomCY = rectY + rectH - leftBottomR; // 与矩形底边相切
    const rightBottomCY = rectY + rectH - rightBottomR; // 与矩形底边相切
    fillCircleByCenter(ctx, color, leftBottomCX, leftBottomCY, leftBottomD);
    fillCircleByCenter(ctx, color, rightBottomCX, rightBottomCY, rightBottomD);

    // 上方两圆（不要求相切）
    const upperLeftD = rectH * TUNE.icons.cloud.upperLeftFactor + TUNE.icons.cloud.upperLeftAdd;
    const upperMidD = rectH * TUNE.icons.cloud.upperMidFactor + TUNE.icons.cloud.upperMidAdd;
    fillCircleByCenter(
        ctx,
        color,
        rectX + rectW * TUNE.icons.cloud.upperLeftCXRatio,
        rectY - rectH * TUNE.icons.cloud.upperLeftCYFactor - TUNE.icons.cloud.upperLeftCYAdd,
        upperLeftD
    );
    fillCircleByCenter(
        ctx,
        color,
        rectX + rectW * TUNE.icons.cloud.upperMidCXRatio,
        rectY - rectH * TUNE.icons.cloud.upperMidCYFactor - TUNE.icons.cloud.upperMidCYAdd,
        upperMidD
    );
}

// 以圆心坐标绘制正圆。
function fillCircleByCenter(ctx, color, cx, cy, d) {
    const diameter = Math.max(2, Math.round(d));
    const x = Math.round(cx - diameter / 2);
    const y = Math.round(cy - diameter / 2);
    fillEllipse(ctx, color, x, y, diameter, diameter);
}

// 绘制倾斜胶囊雨滴（矩形 + 两端圆）。
function drawTiltedDrop(ctx, x, y, length, thickness, angleDeg, color) {
    const diameter = Math.max(2, Math.round(thickness + TUNE.icons.rain.capsulePlusPx)); // 比当前粗度再粗 1px
    const bodyLen = Math.max(diameter + 1, Math.round(length));
    const rad = angleDeg * Math.PI / 180;
    const dirX = Math.sin(rad);
    const dirY = Math.cos(rad);
    const segLen = Math.max(1, bodyLen - diameter);

    const c1x = x;
    const c1y = y;
    const c2x = x + dirX * segLen;
    const c2y = y + dirY * segLen;

    const nx = -dirY;
    const ny = dirX;
    const half = diameter / 2;

    const p1 = new Point(c1x + nx * half, c1y + ny * half);
    const p2 = new Point(c1x - nx * half, c1y - ny * half);
    const p3 = new Point(c2x - nx * half, c2y - ny * half);
    const p4 = new Point(c2x + nx * half, c2y + ny * half);

    const body = new Path();
    body.move(p1);
    body.addLine(p2);
    body.addLine(p3);
    body.addLine(p4);
    body.addLine(p1);
    ctx.setFillColor(color);
    ctx.addPath(body);
    ctx.fillPath();

    fillCircleByCenter(ctx, color, c1x, c1y, diameter);
    fillCircleByCenter(ctx, color, c2x, c2y, diameter);
}

// 基础椭圆填充。
function fillEllipse(ctx, color, x, y, w, h) {
    const p = new Path();
    p.addEllipse(new Rect(x, y, w, h));
    ctx.setFillColor(color);
    ctx.addPath(p);
    ctx.fillPath();
}

// ===== 数据获取 =====
// 获取天气数据：实时接口 + 缓存 + 示例回退。
async function getWeatherData() {
    if (!CONFIG.useLiveData) return prepareWeatherData(SAMPLE_DATA, "sample:no_live_data");

    const cache = readCache();
    const currentHourKey = getHourKey(new Date());
    const cacheHourKey = cache && typeof cache.hourKey === "string" ? cache.hourKey : null;
    if (
        cache &&
        cache.data &&
        cacheHourKey === currentHourKey &&
        isReliableLocationData(cache.data)
    ) {
        return prepareWeatherData(cache.data, "cache:fresh");
    }

    try {
        const live = await fetchQWeatherData();
        if (isReliableLocationData(live)) {
            writeCache(live);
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

// 调用和风天气接口并转换为组件数据结构（now + 24h + 7d）。
async function fetchQWeatherData() {
    const token = CONFIG.qweatherToken;
    const key = CONFIG.qweatherKey;
    const host = CONFIG.qweatherApiHost;
    const hasToken = !!(token && token !== "YOUR_QWEATHER_TOKEN");
    const hasKey = !!(key && key !== "YOUR_QWEATHER_KEY");
    if (!hasToken && !hasKey) {
        throw fatalConfigError("请先在小组件参数中填写可用的和风 key 或 token");
    }
    if (!host) {
        throw fatalConfigError("请先在小组件参数中填写可用的和风 API Host");
    }

    const location = await resolveLocation();
    const { latitude, longitude, name } = location;
    const locationParam = `${Number(longitude).toFixed(2)},${Number(latitude).toFixed(2)}`;
    const base = `https://${host}/v7/weather`;
    const common = `location=${encodeURIComponent(locationParam)}&lang=zh-hans&unit=m`;
    const suffix = hasToken ? "" : `&key=${encodeURIComponent(key)}`;

    const nowReq = new Request(`${base}/now?${common}${suffix}`);
    if (hasToken) nowReq.headers = { Authorization: `Bearer ${token}` };
    nowReq.timeoutInterval = 10;
    const nowRaw = await nowReq.loadJSON();
    if (nowRaw.code !== "200" || !nowRaw.now) {
        throw fatalConfigError(`和风 now 接口不可用(code=${nowRaw.code || "unknown"})`);
    }

    const hourlyReq = new Request(`${base}/24h?${common}${suffix}`);
    if (hasToken) hourlyReq.headers = { Authorization: `Bearer ${token}` };
    hourlyReq.timeoutInterval = 10;
    const hourlyRaw = await hourlyReq.loadJSON();
    if (hourlyRaw.code !== "200" || !Array.isArray(hourlyRaw.hourly)) {
        throw fatalConfigError(`和风 24h 接口不可用(code=${hourlyRaw.code || "unknown"})`);
    }

    const dailyReq = new Request(`${base}/7d?${common}${suffix}`);
    if (hasToken) dailyReq.headers = { Authorization: `Bearer ${token}` };
    dailyReq.timeoutInterval = 10;
    const dailyRaw = await dailyReq.loadJSON();
    if (dailyRaw.code !== "200" || !Array.isArray(dailyRaw.daily)) {
        throw fatalConfigError(`和风 7d 接口不可用(code=${dailyRaw.code || "unknown"})`);
    }

    const now = nowRaw.now;
    const hourlyList = hourlyRaw.hourly.slice(0, 24);
    const dailyList = dailyRaw.daily.slice(0, 8);

    const currentTemp = Math.round(Number(now.temp));
    const currentCondition = qweatherToCondition(now.icon, now.text);
    const hourlyTemps = hourlyList.map(item => Math.round(Number(item.temp)));
    const hourlyConds = hourlyList.map(item => qweatherToCondition(item.icon, item.text));

    const dailyData = dailyList.map((item, i) => ({
        day: i === 0 ? "今天" : formatWeekday(item.fxDate),
        cond: qweatherToCondition(item.iconDay, item.textDay),
        high: Math.round(Number(item.tempMax)),
        low: Math.round(Number(item.tempMin)),
    }));

    const fallbackHigh = hourlyTemps.length ? Math.max(...hourlyTemps) : currentTemp;
    const fallbackLow = hourlyTemps.length ? Math.min(...hourlyTemps) : currentTemp;
    const todayHigh = dailyData.length ? dailyData[0].high : fallbackHigh;
    const todayLow = dailyData.length ? dailyData[0].low : fallbackLow;

    return {
        location: name,
        conditionText: now.text || conditionToZhByCond(currentCondition),
        currentTemp,
        high: todayHigh,
        low: todayLow,
        currentCondition,
        hourly: hourlyConds,
        hourlyTemps,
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

// 将日期字符串转为中文星期。
function formatWeekday(dateStr) {
    const date = new Date(dateStr);
    const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return days[date.getDay()];
}

// 解析当前位置（失败则回退到配置坐标）。
async function resolveLocation() {
    const fallback = CONFIG.location;
    if (!CONFIG.useCurrentLocation) return fallback;

    try {
        Location.setAccuracyToThreeKilometers();
        const loc = await Location.current();
        const geocode = await Location.reverseGeocode(loc.latitude, loc.longitude, "zh_cn");

        let displayName = "当前位置";
        if (geocode && geocode.length > 0) {
            const first = geocode[0];
            displayName =
                first.locality ||
                first.subLocality ||
                first.administrativeArea ||
                "当前位置";
        }

        return {
            name: String(displayName),
            latitude: loc.latitude,
            longitude: loc.longitude,
            locationReliable: true,
        };
    } catch (_) {
        throw new Error("定位失败");
    }
}

// ===== 映射与业务规则 =====
// 彩云 skycon -> 组件内部天气类型。
function skyconToCondition(skycon) {
    switch (skycon) {
        case "CLEAR_DAY":
        case "CLEAR_NIGHT":
            return "clear";
        case "PARTLY_CLOUDY_DAY":
        case "PARTLY_CLOUDY_NIGHT":
            return "partly_cloudy";
        case "CLOUDY":
        case "LIGHT_HAZE":
        case "MODERATE_HAZE":
        case "HEAVY_HAZE":
            return "cloudy";
        case "LIGHT_RAIN":
        case "MODERATE_RAIN":
        case "HEAVY_RAIN":
        case "STORM_RAIN":
            return "rain";
        case "LIGHT_SNOW":
        case "MODERATE_SNOW":
        case "HEAVY_SNOW":
        case "STORM_SNOW":
            return "snow";
        case "FOG":
            return "fog";
        case "WIND":
            return "cloudy";
        case "DUST":
        case "SAND":
            return "fog";
        default:
            return "cloudy";
    }
}

// 彩云 skycon -> 中文天气文案。
function skyconToZh(skycon) {
    switch (skycon) {
        case "CLEAR_DAY":
        case "CLEAR_NIGHT":
            return "晴";
        case "PARTLY_CLOUDY_DAY":
        case "PARTLY_CLOUDY_NIGHT":
            return "多云";
        case "CLOUDY":
            return "阴";
        case "LIGHT_RAIN":
        case "MODERATE_RAIN":
        case "HEAVY_RAIN":
        case "STORM_RAIN":
            return "雨";
        case "LIGHT_SNOW":
        case "MODERATE_SNOW":
        case "HEAVY_SNOW":
        case "STORM_SNOW":
            return "雪";
        case "FOG":
            return "雾";
        case "WIND":
            return "大风";
        case "LIGHT_HAZE":
        case "MODERATE_HAZE":
        case "HEAVY_HAZE":
            return "霾";
        case "DUST":
            return "浮尘";
        case "SAND":
            return "沙尘";
        default:
            return "多云";
    }
}

// 读取本地缓存文件。
function readCache() {
    const fm = FileManager.local();
    const path = fm.joinPath(fm.documentsDirectory(), "weather-widget-cache-qweather.json");
    if (!fm.fileExists(path)) return null;
    try {
        return JSON.parse(fm.readString(path));
    } catch (_) {
        return null;
    }
}

// 写入本地缓存文件。
function writeCache(data) {
    const fm = FileManager.local();
    const path = fm.joinPath(fm.documentsDirectory(), "weather-widget-cache-qweather.json");
    const payload = { timestamp: Date.now(), hourKey: getHourKey(new Date()), data };
    fm.writeString(path, JSON.stringify(payload));
}

// 本地小时槽位键（按设备本地时区），格式 YYYYMMDDHH。
function getHourKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const h = String(date.getHours()).padStart(2, "0");
    return `${y}${m}${d}${h}`;
}

// 判断天气数据是否来自可靠定位（避免 Seattle 默认地点污染缓存）。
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

// 计算温度条分段颜色（夜间/白天/降雨逻辑）。
function timelineColor(condition, temp, minTemp, maxTemp, hour) {
    const t = maxTemp === minTemp ? 0 : Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));

    if (isNightHour(hour)) {
        const nightDark = IS_DARK_MODE ? "#2A2E35" : "#1F1F1F";
        const nightLight = IS_DARK_MODE ? "#666D78" : "#8A8A8A";
        const nightT = Math.pow(t, 0.75);
        return new Color(blendHex(nightDark, nightLight, nightT));
    }

    if (condition === "rain" || condition === "thunder") return THEME.timelineRain;

    const dayDark = IS_DARK_MODE ? "#7A4500" : "#8E4E00";
    const dayLight = IS_DARK_MODE ? "#A8670E" : "#B77712";
    return new Color(blendHex(dayLight, dayDark, t));
}

// 判断是否为夜间时段（19:00-07:00）。
function isNightHour(hour) {
    return hour >= 19 || hour < 7;
}

// 开发模式覆盖：强制天气类型，便于图标调试。
function applyDebugOverrides(weather) {
    if (!DEBUG_FORCE_CONDITION) return weather;

    const allowed = ["clear", "partly_cloudy", "cloudy", "rain", "thunder", "snow", "fog"];
    if (!allowed.includes(DEBUG_FORCE_CONDITION)) return weather;

    const forced = { ...weather };
    forced.currentCondition = DEBUG_FORCE_CONDITION;
    forced.conditionText = conditionToZhByCond(DEBUG_FORCE_CONDITION);

    if (DEBUG_APPLY_TO_TIMELINE && Array.isArray(forced.hourly)) {
        forced.hourly = forced.hourly.map(() => DEBUG_FORCE_CONDITION);
    }

    if (DEBUG_APPLY_TO_DAILY && Array.isArray(forced.daily)) {
        forced.daily = forced.daily.map(item => ({ ...item, cond: DEBUG_FORCE_CONDITION }));
    }

    return forced;
}

// 统一收口：标准化 + 调试覆盖 +（开发模式）打印 daily 天数。
function prepareWeatherData(weather, sourceTag) {
    const normalized = normalizeWeatherData(weather);
    const prepared = applyDebugOverrides(normalized);
    if (!config.runsInWidget && DEBUG_LOG_DAILY_COUNT) {
        const dailyLen = Array.isArray(prepared.daily) ? prepared.daily.length : 0;
        console.log(`[weather-widget-qweather] source=${sourceTag} dailyCount=${dailyLen}`);
    }
    return prepared;
}

// 内部天气类型 -> 中文文案。
function conditionToZhByCond(condition) {
    switch (condition) {
        case "clear":
            return "晴";
        case "partly_cloudy":
            return "多云";
        case "cloudy":
            return "阴";
        case "rain":
            return "雨";
        case "thunder":
            return "雷雨";
        case "snow":
            return "雪";
        case "fog":
            return "雾";
        default:
            return "多云";
    }
}

// 和风 icon/text 映射到组件内部天气类型。
function qweatherToCondition(icon, text) {
    const code = Number(icon);
    if (Number.isFinite(code)) {
        if (code === 100 || code === 150) return "clear";
        if ([101, 102, 103, 151, 152, 153].includes(code)) return "partly_cloudy";
        if ([104, 154].includes(code)) return "cloudy";
        if (code >= 300 && code <= 399) return (code >= 302 && code <= 304) ? "thunder" : "rain";
        if (code >= 400 && code <= 499) return "snow";
        if (code >= 500 && code <= 515) return "fog";
    }

    const t = String(text || "");
    if (t.includes("雷")) return "thunder";
    if (t.includes("雨")) return "rain";
    if (t.includes("雪")) return "snow";
    if (t.includes("雾") || t.includes("霾") || t.includes("沙") || t.includes("尘")) return "fog";
    if (t.includes("多云")) return "partly_cloudy";
    if (t.includes("云") || t.includes("阴")) return "cloudy";
    if (t.includes("晴")) return "clear";
    return "cloudy";
}

// ===== 通用工具 =====
// 规范化天气数据结构，保证绘制阶段字段完整。
function normalizeWeatherData(weather) {
    const allowedConds = ["clear", "partly_cloudy", "cloudy", "rain", "thunder", "snow", "fog"];
    const safe = { ...SAMPLE_DATA, ...(weather || {}) };

    const cond = String(safe.currentCondition || "").toLowerCase();
    safe.currentCondition = allowedConds.includes(cond) ? cond : SAMPLE_DATA.currentCondition;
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
        return allowedConds.includes(v) ? v : safe.currentCondition;
    });
    if (safe.hourly.length === 0) safe.hourly = SAMPLE_DATA.hourly.slice(0, 24);

    safe.hourlyTemps = normalizeHourlyTemps(safe.hourlyTemps, safe.hourly.length, safe.currentTemp);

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

// 规范化日预报数组，缺失字段使用默认值补齐。
function normalizeDailyData(daily, fallbackCond, fallbackTemp) {
    const targetDays = 7;
    const allowedConds = ["clear", "partly_cloudy", "cloudy", "rain", "thunder", "snow", "fog"];
    const source = Array.isArray(daily) ? daily.slice(0, targetDays) : [];
    const normalized = source.map((item, i) => {
        const raw = item || {};
        const cond = String(raw.cond || "").toLowerCase();
        return {
            day: String(raw.day || "").trim() || (i === 0 ? "今天" : `第${i + 1}天`),
            cond: allowedConds.includes(cond) ? cond : "clear",
            high: Number.isFinite(Number(raw.high)) ? String(Math.round(Number(raw.high))) : "--",
            low: Number.isFinite(Number(raw.low)) ? String(Math.round(Number(raw.low))) : "--",
        };
    });

    while (normalized.length < targetDays) {
        const i = normalized.length;
        const sample = SAMPLE_DATA.daily[i] || {};
        normalized.push({
            day: i === 0 ? "今天" : String(sample.day || `第${i + 1}天`),
            cond: "clear",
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
    const r = Math.round(ca.r + (cb.r - ca.r) * t);
    const g = Math.round(ca.g + (cb.g - ca.g) * t);
    const bl = Math.round(ca.b + (cb.b - ca.b) * t);
    return `#${toHex(r)}${toHex(g)}${toHex(bl)}`;
}

// 十六进制颜色转 RGB。
function hexToRgb(hex) {
    const s = hex.replace("#", "");
    return {
        r: parseInt(s.slice(0, 2), 16),
        g: parseInt(s.slice(2, 4), 16),
        b: parseInt(s.slice(4, 6), 16),
    };
}

// 数值转两位十六进制字符串。
function toHex(n) {
    return n.toString(16).padStart(2, "0");
}

// 数值限制在 [min, max] 区间。
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}
