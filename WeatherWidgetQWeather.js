// WeatherWidget.js - Scriptable iOS 天气小组件（和风天气 v7 + 11 种矢量图标 + 哑光纸纹背景）
// 单文件自包含，无外部依赖。支持 Small / Medium / Large 三种尺寸，无需修改代码即可分享与配置。
//
// ================================ 使用与配置说明 ================================
// 1. 获取和风天气 Key 与 API Host：
//    前往和风天气控制台 -> 项目管理 / 应用管理，创建凭据获取 API Key；
//    API Host 可填公共免费域名 devapi.qweather.com，或个人专属域名（*.qweatherapi.com）。
// 2. 方式一（推荐，零改代码）：
//    导入 Scriptable 后直接在 App 内点击运行，按弹窗填入 API Key 与 API Host，
//    配置将自动保存到系统 Keychain；若填写错误，再次在 App 内运行即可重新配置或清空。
// 3. 方式二（桌面小组件 Parameter 传参，支持 3 种格式，优先级高于 Keychain）：
//    - 纯 Key：YOUR_KEY
//    - 指定 Host：YOUR_KEY|your-host.qweatherapi.com
//    - JSON（支持固定城市坐标）：
//      {"key":"YOUR_KEY","host":"your-host.qweatherapi.com","lat":31.23,"lon":121.47,"name":"上海"}
// ================================================================================

// ============================================================================
// Section 1: 常量、配色 PALETTE、设备尺寸表、默认配置、调试开关
// ============================================================================

const DEFAULT_API_HOST = "devapi.qweather.com";
const KEYCHAIN_CONFIG_KEY = "weather_widget_qweather_config_v1";
const CACHE_FILENAME = "weather-widget-cache.json";
const LAST_LOCATION_FILENAME = "weather-widget-last-location.json";
const LOCATION_TIMEOUT_SECONDS = 5.5;
const BG_SPECKLE_VERSION = "v5";

const PALETTE = {
    bg: "#FCB200",
    cloud: "#1D0B00",
    cloudSecondary: "#5A3306",
    sunBoltSnow: "#FEFFF8",
    rain: "#3FC4FF",
    textPrimary: "#1C130C",
    textSecondary: "#AF7A10",
    timelineRain: "#39AEE8",
    timelineNightText: "#FEFFF8",
    timelineNightDark: "#1E160E",
    timelineNightLight: "#4A423B",
    timelineDayDark: "#8E4E00",
    timelineDayLight: "#B77712",
};

const BG_PAPER_GRAIN = {
    tilePx: 128,
    tilePt: 64,
    sigmaFinePx: 0.8,
    sigmaCoarsePx: 2.0,
    seed: 20261219,
    baseRgb: [252, 178, 0],
    highlightDelta: [2.1, 3.2, 2.3],
    shadowDelta: [-2.7, -3.4, 0.0],
};

// iPhone 小组件逻辑尺寸映射（pt）。key 为 "短边x长边"，涵盖 Small / Medium / Large。
const IOS_WIDGET_SIZE_MAP = {
    "320x568": {
        small: { w: 141, h: 141 },
        medium: { w: 292, h: 141 },
        large: { w: 292, h: 311 },
    },
    "375x667": {
        small: { w: 148, h: 148 },
        medium: { w: 321, h: 148 },
        large: { w: 321, h: 324 },
    },
    "375x812": {
        small: { w: 155, h: 155 },
        medium: { w: 329, h: 155 },
        large: { w: 329, h: 345 },
    },
    "390x844": {
        small: { w: 158, h: 158 },
        medium: { w: 338, h: 158 },
        large: { w: 338, h: 354 },
    },
    "393x852": {
        small: { w: 158, h: 158 },
        medium: { w: 338, h: 158 },
        large: { w: 354, h: 368 },
    },
    "402x874": {
        small: { w: 162, h: 162 },
        medium: { w: 352, h: 162 },
        large: { w: 370, h: 376 },
    },
    "414x736": {
        small: { w: 159, h: 159 },
        medium: { w: 348, h: 159 },
        large: { w: 348, h: 357 },
    },
    "414x896": {
        small: { w: 169, h: 169 },
        medium: { w: 360, h: 169 },
        large: { w: 360, h: 379 },
    },
    "428x926": {
        small: { w: 170, h: 170 },
        medium: { w: 364, h: 170 },
        large: { w: 364, h: 382 },
    },
    "430x932": {
        small: { w: 170, h: 170 },
        medium: { w: 364, h: 170 },
        large: { w: 364, h: 382 },
    },
    "440x956": {
        small: { w: 176, h: 176 },
        medium: { w: 376, h: 176 },
        large: { w: 376, h: 394 },
    },
};

const DEFAULT_CONFIG = {
    apiKey: "",
    apiHost: DEFAULT_API_HOST,
    cacheMinutes: 20,
    useCurrentLocation: true,
    enableSpeckleTexture: true,
    bgSpeckleVersion: BG_SPECKLE_VERSION,
    fallbackLocation: { name: "SHANGHAI", latitude: 31.23, longitude: 121.47 },
};

// 生产默认全部关闭；需要本地调试单个天气图标时可临时修改。
const DEBUG_CONFIG = {
    forceCondition: null,
    applyToTimeline: false,
    applyToDaily: false,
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

const SAMPLE_DATA = {
    location: "SHANGHAI",
    conditionText: "中雨",
    currentTemp: 17,
    high: 23,
    low: 13,
    currentCondition: "rain",
    hourly: [
        "rain", "rain", "rain", "rain", "cloudy", "cloudy",
        "cloudy", "cloudy", "cloudy", "cloudy", "cloudy", "cloudy",
        "cloudy", "cloudy", "cloudy", "cloudy", "cloudy", "cloudy",
        "rain", "rain", "rain", "rain", "cloudy", "cloudy",
    ],
    hourlyTemps: [
        21, 22, 22, 21, 20, 19, 18, 17, 16, 15, 14, 13,
        13, 14, 15, 16, 18, 20, 21, 22, 23, 22, 21, 20,
    ],
    hourlyTimes: Array.from({ length: 24 }, (_, i) => {
        const hour = (14 + i) % 24;
        const day = 14 + i >= 24 ? "2026-12-19" : "2026-12-18";
        return `${day}T${String(hour).padStart(2, "0")}:00+08:00`;
    }),
    startHour: 14,
    daily: [
        { day: "今天", fxDate: "2026-12-18", sunrise: "06:48", sunset: "16:55", cond: "rain", high: 25, low: 14 },
        { day: "周六", fxDate: "2026-12-19", sunrise: "06:49", sunset: "16:55", cond: "thunder", high: 22, low: 13 },
        { day: "周日", fxDate: "2026-12-20", sunrise: "06:49", sunset: "16:56", cond: "partly_cloudy", high: 24, low: 12 },
        { day: "周一", fxDate: "2026-12-21", sunrise: "06:50", sunset: "16:56", cond: "cloudy", high: 26, low: 15 },
        { day: "周二", fxDate: "2026-12-22", sunrise: "06:50", sunset: "16:57", cond: "clear", high: 27, low: 16 },
        { day: "周三", fxDate: "2026-12-23", sunrise: "06:51", sunset: "16:57", cond: "overcast", high: 21, low: 11 },
        { day: "周四", fxDate: "2026-12-24", sunrise: "06:51", sunset: "16:58", cond: "snow", high: 4, low: -3 },
    ],
};

// ============================================================================
// Section 2: 参数与配置解析（Keychain / widgetParameter / Alert）
// ============================================================================

function normalizeApiHost(rawHost) {
    if (typeof rawHost !== "string") return DEFAULT_API_HOST;
    let cleaned = rawHost.trim();
    if (!cleaned) return DEFAULT_API_HOST;
    cleaned = cleaned.replace(/^https?:\/\//i, "");
    const slashIdx = cleaned.indexOf("/");
    if (slashIdx >= 0) {
        cleaned = cleaned.slice(0, slashIdx);
    }
    cleaned = cleaned.trim().replace(/\/+$/, "");
    return cleaned || DEFAULT_API_HOST;
}

function parseWidgetParam(rawParam) {
    const empty = { apiKey: "", apiHost: DEFAULT_API_HOST, manualLocation: null };
    if (rawParam === null || rawParam === undefined) return empty;
    const text = String(rawParam).trim();
    if (!text) return empty;

    // 1. JSON 字符串格式
    if (text.startsWith("{")) {
        try {
            const obj = JSON.parse(text);
            if (obj && typeof obj === "object") {
                const apiKey = String(obj.apiKey || obj.key || "").trim();
                const apiHost = normalizeApiHost(obj.apiHost || obj.host || DEFAULT_API_HOST);
                let manualLocation = null;
                const rawLat = obj.lat !== undefined ? obj.lat : obj.latitude;
                const rawLon = obj.lon !== undefined ? obj.lon : obj.longitude;
                const hasLat =
                    typeof rawLat === "number" ||
                    (typeof rawLat === "string" && rawLat.trim() !== "");
                const hasLon =
                    typeof rawLon === "number" ||
                    (typeof rawLon === "string" && rawLon.trim() !== "");
                if (hasLat && hasLon) {
                    const lat = Number(rawLat);
                    const lon = Number(rawLon);
                    if (
                        Number.isFinite(lat) &&
                        Number.isFinite(lon) &&
                        Math.abs(lat) <= 90 &&
                        Math.abs(lon) <= 180
                    ) {
                        manualLocation = {
                            name: String(obj.name || obj.city || "CUSTOM").trim().toUpperCase(),
                            latitude: lat,
                            longitude: lon,
                            isFallback: false,
                            fromGPS: false,
                        };
                    }
                }
                return { apiKey, apiHost, manualLocation };
            }
        } catch (_) {
            return empty;
        }
    }

    // 2. 管道分隔格式：key|host
    if (text.includes("|")) {
        const parts = text.split("|");
        const apiKey = String(parts[0] || "").trim();
        const apiHost = normalizeApiHost(parts.slice(1).join("|"));
        return { apiKey, apiHost, manualLocation: null };
    }

    // 3. 纯 API Key
    return { apiKey: text, apiHost: DEFAULT_API_HOST, manualLocation: null };
}

function loadStoredConfig() {
    if (typeof Keychain === "undefined") return null;
    try {
        if (!Keychain.contains(KEYCHAIN_CONFIG_KEY)) return null;
        const raw = Keychain.get(KEYCHAIN_CONFIG_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== "object") return null;
        return {
            apiKey: String(parsed.apiKey || "").trim(),
            apiHost: normalizeApiHost(parsed.apiHost || DEFAULT_API_HOST),
        };
    } catch (_) {
        return null;
    }
}

function saveStoredConfig(cfg) {
    if (typeof Keychain === "undefined" || !cfg) return;
    try {
        const payload = {
            apiKey: String(cfg.apiKey || "").trim(),
            apiHost: normalizeApiHost(cfg.apiHost || DEFAULT_API_HOST),
        };
        Keychain.set(KEYCHAIN_CONFIG_KEY, JSON.stringify(payload));
    } catch (_) {}
}

function clearStoredConfig() {
    if (typeof Keychain === "undefined") return;
    try {
        if (Keychain.contains(KEYCHAIN_CONFIG_KEY) && typeof Keychain.remove === "function") {
            Keychain.remove(KEYCHAIN_CONFIG_KEY);
        }
    } catch (_) {}
}

function resolveAuthConfig(rawParam) {
    const fromParam = parseWidgetParam(rawParam);
    const fromKeychain = loadStoredConfig();

    if (fromParam.apiKey) {
        return {
            apiKey: fromParam.apiKey,
            apiHost: fromParam.apiHost,
            manualLocation: fromParam.manualLocation,
            source: "parameter",
        };
    }

    if (fromKeychain && fromKeychain.apiKey) {
        return {
            apiKey: fromKeychain.apiKey,
            apiHost: fromKeychain.apiHost || DEFAULT_API_HOST,
            manualLocation: fromParam.manualLocation,
            source: "keychain",
        };
    }

    if (DEFAULT_CONFIG.apiKey) {
        return {
            apiKey: DEFAULT_CONFIG.apiKey,
            apiHost: normalizeApiHost(DEFAULT_CONFIG.apiHost),
            manualLocation: fromParam.manualLocation,
            source: "default",
        };
    }

    return {
        apiKey: "",
        apiHost: fromParam.apiHost || DEFAULT_API_HOST,
        manualLocation: fromParam.manualLocation,
        source: "none",
    };
}

async function promptInteractiveConfig(currentCfg) {
    if (typeof Alert === "undefined") return null;
    const alert = new Alert();
    alert.title = "配置和风天气 API";
    alert.message = "请输入和风天气 API Key 与 Host（默认 devapi.qweather.com，或填写专属 API Host；留空保存可清除已存配置）。";
    alert.addTextField("API Key", (currentCfg && currentCfg.apiKey) || "");
    alert.addTextField("API Host", (currentCfg && currentCfg.apiHost) || DEFAULT_API_HOST);
    alert.addAction("保存并预览");
    alert.addAction("仅预览示例效果");
    alert.addCancelAction("取消");

    const choice = await alert.presentAlert();
    if (choice === 0) {
        const apiKey = String(alert.textFieldValue(0) || "").trim();
        const apiHost = normalizeApiHost(alert.textFieldValue(1) || DEFAULT_API_HOST);
        if (apiKey) {
            saveStoredConfig({ apiKey, apiHost });
            return { apiKey, apiHost, useSample: false, cleared: false };
        }
        clearStoredConfig();
        return { apiKey: "", apiHost, useSample: false, cleared: true };
    }
    if (choice === 1) {
        return { apiKey: "", apiHost: DEFAULT_API_HOST, useSample: true, cleared: false };
    }
    return null;
}

async function promptErrorRecovery(reasonText) {
    if (typeof Alert === "undefined") return "error";
    const alert = new Alert();
    alert.title = "请求失败";
    alert.message = reasonText || "天气数据加载失败，请检查 Key、API Host 或网络连接。";
    alert.addAction("重新配置 Key / Host");
    alert.addAction("预览示例效果");
    alert.addCancelAction("仅查看错误卡片");

    const choice = await alert.presentAlert();
    if (choice === 0) return "reconfigure";
    if (choice === 1) return "sample";
    return "error";
}

// ============================================================================
// Section 3: 和风天气 v7 API 请求、GeoAPI 与定位/缓存管理
// ============================================================================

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

function buildQWeatherRequest(host, path, params, apiKey, forceQueryKey = false) {
    const normalizedHost = normalizeApiHost(host);
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const queryEntries = [];
    const safeParams = params || {};
    for (const key of Object.keys(safeParams)) {
        const val = safeParams[key];
        if (val !== undefined && val !== null && val !== "") {
            queryEntries.push(`${encodeURIComponent(key)}=${encodeURIComponent(String(val))}`);
        }
    }
    if ((forceQueryKey || isLegacyPublicHost(normalizedHost)) && apiKey) {
        queryEntries.push(`key=${encodeURIComponent(apiKey)}`);
    }
    const qs = queryEntries.length > 0 ? `?${queryEntries.join("&")}` : "";
    const url = `https://${normalizedHost}${normalizedPath}${qs}`;
    const headers = {};
    if (apiKey) {
        headers["X-QW-Api-Key"] = apiKey;
    }
    return { url, headers };
}

async function fetchJsonWithAuthFallback(host, path, params, apiKey) {
    const primary = buildQWeatherRequest(host, path, params, apiKey, false);
    const req = new Request(primary.url);
    req.headers = primary.headers;
    req.timeoutInterval = 10;

    let res = null;
    let loadErr = null;
    try {
        res = await req.loadJSON();
    } catch (err) {
        loadErr = err;
    }

    const statusCode = req.response && req.response.statusCode ? Number(req.response.statusCode) : 200;
    const bodyCode = res && res.code ? String(res.code) : "";

    const isAuthFailure =
        statusCode === 401 ||
        statusCode === 403 ||
        bodyCode === "401" ||
        bodyCode === "403";

    if (isAuthFailure && !isLegacyPublicHost(host) && apiKey) {
        const fallback = buildQWeatherRequest(host, path, params, apiKey, true);
        const retryReq = new Request(fallback.url);
        retryReq.headers = fallback.headers;
        retryReq.timeoutInterval = 10;
        return await retryReq.loadJSON();
    }

    if (loadErr) {
        throw loadErr;
    }
    return res;
}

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

async function resolveLocation(manualLocation) {
    if (manualLocation && Number.isFinite(manualLocation.latitude) && Number.isFinite(manualLocation.longitude)) {
        return {
            name: String(manualLocation.name || "CUSTOM").toUpperCase(),
            latitude: manualLocation.latitude,
            longitude: manualLocation.longitude,
            isFallback: false,
            fromGPS: false,
        };
    }

    if (DEFAULT_CONFIG.useCurrentLocation && typeof Location !== "undefined") {
        try {
            if (typeof Location.setAccuracyToThreeKilometers === "function") {
                Location.setAccuracyToThreeKilometers();
            }
            const gps = await getCurrentLocationWithTimeout(LOCATION_TIMEOUT_SECONDS);
            if (gps && Number.isFinite(gps.latitude) && Number.isFinite(gps.longitude)) {
                const prev = readJsonFile(LAST_LOCATION_FILENAME);
                const loc = {
                    name: (prev && prev.name) || DEFAULT_CONFIG.fallbackLocation.name,
                    latitude: gps.latitude,
                    longitude: gps.longitude,
                    isFallback: false,
                    fromGPS: true,
                };
                writeJsonFile(LAST_LOCATION_FILENAME, {
                    latitude: loc.latitude,
                    longitude: loc.longitude,
                    name: loc.name,
                    timestamp: Date.now(),
                });
                return loc;
            }
        } catch (_) {}
    }

    const lastLoc = readJsonFile(LAST_LOCATION_FILENAME);
    if (lastLoc && Number.isFinite(lastLoc.latitude) && Number.isFinite(lastLoc.longitude)) {
        return {
            name: String(lastLoc.name || DEFAULT_CONFIG.fallbackLocation.name).toUpperCase(),
            latitude: lastLoc.latitude,
            longitude: lastLoc.longitude,
            isFallback: false,
            fromGPS: false,
        };
    }

    return {
        name: DEFAULT_CONFIG.fallbackLocation.name,
        latitude: DEFAULT_CONFIG.fallbackLocation.latitude,
        longitude: DEFAULT_CONFIG.fallbackLocation.longitude,
        isFallback: true,
        fromGPS: false,
    };
}

async function fetchQWeatherData(authCfg, loc) {
    const locationParam = `${Number(loc.longitude).toFixed(2)},${Number(loc.latitude).toFixed(2)}`;
    const geoEndpoint = resolveGeoEndpoint(authCfg.apiHost);

    const [nowRes, hourlyRes, dailyRes, geoRes] = await Promise.all([
        fetchJsonWithAuthFallback(authCfg.apiHost, "/v7/weather/now", { location: locationParam, lang: "zh" }, authCfg.apiKey),
        fetchJsonWithAuthFallback(authCfg.apiHost, "/v7/weather/24h", { location: locationParam, lang: "zh" }, authCfg.apiKey),
        fetchJsonWithAuthFallback(authCfg.apiHost, "/v7/weather/7d", { location: locationParam, lang: "zh" }, authCfg.apiKey),
        fetchJsonWithAuthFallback(geoEndpoint.host, geoEndpoint.path, { location: locationParam, lang: "zh" }, authCfg.apiKey).catch(() => null),
    ]);

    if (!nowRes || String(nowRes.code) !== "200" || !nowRes.now) {
        throw new Error(`和风实况接口异常: ${nowRes ? nowRes.code : "empty"}`);
    }
    if (!hourlyRes || String(hourlyRes.code) !== "200" || !Array.isArray(hourlyRes.hourly)) {
        throw new Error(`和风逐小时接口异常: ${hourlyRes ? hourlyRes.code : "empty"}`);
    }
    if (!dailyRes || String(dailyRes.code) !== "200" || !Array.isArray(dailyRes.daily)) {
        throw new Error(`和风逐日接口异常: ${dailyRes ? dailyRes.code : "empty"}`);
    }

    let resolvedCity = "";
    if (geoRes && String(geoRes.code) === "200" && Array.isArray(geoRes.location) && geoRes.location.length > 0) {
        const g = geoRes.location[0];
        resolvedCity = g.name || g.adm2 || g.adm1 || "";
    }

    if (!resolvedCity && typeof Location !== "undefined" && typeof Location.reverseGeocode === "function") {
        try {
            const geocode = await Location.reverseGeocode(loc.latitude, loc.longitude, "zh_CN");
            if (Array.isArray(geocode) && geocode.length > 0) {
                const first = geocode[0];
                resolvedCity = first.locality || first.subLocality || first.administrativeArea || "";
            }
        } catch (_) {}
    }

    const finalName = String(resolvedCity || loc.name || DEFAULT_CONFIG.fallbackLocation.name).toUpperCase();
    if (loc.fromGPS && resolvedCity) {
        writeJsonFile(LAST_LOCATION_FILENAME, {
            latitude: loc.latitude,
            longitude: loc.longitude,
            name: finalName,
            timestamp: Date.now(),
        });
    }

    return normalizeQWeatherPayload(nowRes, hourlyRes, dailyRes, finalName);
}

async function getWeatherState(authCfg) {
    if (!authCfg || !authCfg.apiKey) {
        return {
            status: "setup",
            data: null,
            message: "未配置和风天气 API Key",
        };
    }

    const loc = await resolveLocation(authCfg.manualLocation);
    const locationKey = `${Number(loc.longitude).toFixed(2)},${Number(loc.latitude).toFixed(2)}`;
    const cache = readJsonFile(CACHE_FILENAME);
    const maxAgeMs = DEFAULT_CONFIG.cacheMinutes * 60 * 1000;

    if (
        cache &&
        cache.data &&
        cache.locationKey === locationKey &&
        Date.now() - Number(cache.timestamp || 0) < maxAgeMs
    ) {
        return {
            status: "ok",
            data: applyDebugOverrides(cache.data),
            message: "cache",
        };
    }

    try {
        const live = await fetchQWeatherData(authCfg, loc);
        if (!loc.isFallback) {
            writeJsonFile(CACHE_FILENAME, {
                timestamp: Date.now(),
                locationKey,
                data: live,
            });
        }
        return {
            status: "ok",
            data: applyDebugOverrides(live),
            message: "live",
        };
    } catch (err) {
        if (cache && cache.data) {
            return {
                status: "stale",
                data: applyDebugOverrides(cache.data),
                message: err ? String(err.message || err) : "stale_cache",
            };
        }
        return {
            status: "error",
            data: null,
            message: err ? String(err.message || err) : "fetch_failed",
        };
    }
}

// ============================================================================
// Section 4: 数据规范化、天气代码映射与昼夜判定（纯函数）
// ============================================================================

function parseWindScaleMax(windScale) {
    if (windScale === null || windScale === undefined) return 0;
    const str = String(windScale);
    const matches = str.match(/\d+/g);
    if (!matches || matches.length === 0) return 0;
    return Math.max(...matches.map((n) => parseInt(n, 10)).filter(Number.isFinite));
}

function mapQWeatherCode(iconCode, text, windSpeed, windScale) {
    const code = parseInt(String(iconCode || "").trim(), 10);
    const desc = String(text || "");

    let base = null;
    if (code === 100 || code === 150) {
        base = "clear";
    } else if (code === 102 || code === 103 || code === 152 || code === 153) {
        base = "partly_cloudy";
    } else if (code === 101 || code === 151) {
        base = "cloudy";
    } else if (code === 104 || code === 154) {
        base = "overcast";
    } else if (code === 302 || code === 303 || code === 304) {
        base = "thunder";
    } else if (code === 313 || code === 404 || code === 405 || code === 406 || code === 456) {
        base = "sleet";
    } else if (code >= 300 && code <= 399) {
        base = "rain";
    } else if (code >= 400 && code <= 499) {
        base = "snow";
    } else if (code === 500 || code === 501 || code === 509 || code === 510 || code === 514 || code === 515) {
        base = "fog";
    } else if (
        code === 502 ||
        code === 503 ||
        code === 504 ||
        code === 507 ||
        code === 508 ||
        code === 511 ||
        code === 512 ||
        code === 513
    ) {
        base = "haze";
    } else {
        // 未知或 900/901/999 兜底：先尝试文本关键词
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

    // 大风提升规则：仅对非降水/非能见度基础天气提升
    const canPromoteWind =
        base === "clear" ||
        base === "partly_cloudy" ||
        base === "cloudy" ||
        base === "overcast";

    if (canPromoteWind) {
        const speedVal = Number(windSpeed);
        const scaleMax = parseWindScaleMax(windScale);
        if (
            (Number.isFinite(speedVal) && speedVal >= 39) ||
            scaleMax >= 6 ||
            /(大风|狂风|烈风|暴风|台风|飓风)/.test(desc)
        ) {
            return "wind";
        }
    }

    return base;
}

function conditionToZh(condition) {
    switch (condition) {
        case "clear": return "晴";
        case "partly_cloudy": return "晴间多云";
        case "cloudy": return "多云";
        case "overcast": return "阴";
        case "rain": return "雨";
        case "thunder": return "雷阵雨";
        case "sleet": return "雨夹雪";
        case "snow": return "雪";
        case "fog": return "雾";
        case "haze": return "霾";
        case "wind": return "大风";
        default: return "多云";
    }
}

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

function isDaylightSlot(fxTime, dailyList) {
    const parsed = parseIsoLocalTime(fxTime);
    if (!parsed) return true;

    let sunriseMin = null;
    let sunsetMin = null;

    if (Array.isArray(dailyList) && dailyList.length > 0) {
        const matched = dailyList.find((d) => d && d.fxDate === parsed.date) || dailyList[0];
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

function formatWeekday(fxDateStr, index) {
    if (index === 0) return "今天";
    const days = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    if (typeof fxDateStr === "string") {
        const m = fxDateStr.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (m) {
            const d = new Date(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10));
            return days[d.getDay()];
        }
    }
    const fallback = new Date(fxDateStr);
    if (!Number.isNaN(fallback.getTime())) {
        return days[fallback.getDay()];
    }
    return "";
}

function normalizeHourlySeries(hourlyItems, fallbackTemp, fallbackCond) {
    const safeTemp = Number.isFinite(Number(fallbackTemp)) ? Math.round(Number(fallbackTemp)) : 20;
    const safeCond = VALID_CONDITIONS.includes(fallbackCond) ? fallbackCond : "cloudy";

    const conds = [];
    const temps = [];
    const times = [];

    if (Array.isArray(hourlyItems)) {
        const slice = hourlyItems.slice(0, 24);
        for (const item of slice) {
            if (!item || typeof item !== "object") continue;
            const tVal = Number(item.temp);
            temps.push(Number.isFinite(tVal) ? Math.round(tVal) : safeTemp);
            conds.push(mapQWeatherCode(item.icon, item.text, item.windSpeed, item.windScale));
            times.push(typeof item.fxTime === "string" ? item.fxTime : "");
        }
    }

    if (conds.length === 0) {
        conds.push(safeCond);
        temps.push(safeTemp);
        times.push("");
    }

    const firstParsed = parseIsoLocalTime(times[0]);
    const startHour = firstParsed ? firstParsed.hour : new Date().getHours();

    return { conds, temps, times, startHour };
}

function normalizeQWeatherPayload(nowRes, hourlyRes, dailyRes, locationName) {
    const now = (nowRes && nowRes.now) || {};
    const currentTemp = Number.isFinite(Number(now.temp)) ? Math.round(Number(now.temp)) : 20;
    const currentCondition = mapQWeatherCode(now.icon, now.text, now.windSpeed, now.windScale);
    const conditionText = String(now.text || conditionToZh(currentCondition));

    const hourlySeries = normalizeHourlySeries(
        hourlyRes && hourlyRes.hourly,
        currentTemp,
        currentCondition
    );

    const rawDaily = Array.isArray(dailyRes && dailyRes.daily) ? dailyRes.daily.slice(0, 8) : [];
    const daily = [];
    for (const d of rawDaily) {
        if (!d || typeof d !== "object") continue;
        daily.push({
            day: formatWeekday(d.fxDate, daily.length),
            fxDate: String(d.fxDate || ""),
            sunrise: String(d.sunrise || ""),
            sunset: String(d.sunset || ""),
            cond: mapQWeatherCode(d.iconDay, d.textDay, d.windSpeedDay, d.windScaleDay),
            high: Number.isFinite(Number(d.tempMax)) ? Math.round(Number(d.tempMax)) : currentTemp,
            low: Number.isFinite(Number(d.tempMin)) ? Math.round(Number(d.tempMin)) : currentTemp,
        });
    }

    const high = daily.length > 0 ? daily[0].high : Math.max(...hourlySeries.temps);
    const low = daily.length > 0 ? daily[0].low : Math.min(...hourlySeries.temps);

    return {
        location: String(locationName || DEFAULT_CONFIG.fallbackLocation.name).toUpperCase(),
        conditionText,
        currentTemp,
        high,
        low,
        currentCondition,
        hourly: hourlySeries.conds,
        hourlyTemps: hourlySeries.temps,
        hourlyTimes: hourlySeries.times,
        startHour: hourlySeries.startHour,
        daily,
    };
}

function applyDebugOverrides(weather) {
    if (!weather || !DEBUG_CONFIG.forceCondition) return weather;
    if (!VALID_CONDITIONS.includes(DEBUG_CONFIG.forceCondition)) return weather;

    const forced = { ...weather };
    forced.currentCondition = DEBUG_CONFIG.forceCondition;
    forced.conditionText = conditionToZh(DEBUG_CONFIG.forceCondition);

    if (DEBUG_CONFIG.applyToTimeline && Array.isArray(forced.hourly)) {
        forced.hourly = forced.hourly.map(() => DEBUG_CONFIG.forceCondition);
    }
    if (DEBUG_CONFIG.applyToDaily && Array.isArray(forced.daily)) {
        forced.daily = forced.daily.map((item) => ({ ...item, cond: DEBUG_CONFIG.forceCondition }));
    }
    return forced;
}

// ============================================================================
// Section 5: 布局指标计算（Small / Medium / Large）与细腻哑光纸纹背景（Matte Paper-Grain）
// ============================================================================

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function computeLayoutMetrics(family, screenSize) {
    const fam = family === "small" || family === "large" ? family : "medium";
    const screen =
        screenSize ||
        (typeof Device !== "undefined" && typeof Device.screenSize === "function"
            ? Device.screenSize()
            : { width: 393, height: 852 });

    const shortSide = Math.min(screen.width, screen.height);
    const longSide = Math.max(screen.width, screen.height);
    const key = `${Math.round(shortSide)}x${Math.round(longSide)}`;
    const entry = IOS_WIDGET_SIZE_MAP[key];

    let widgetWidth;
    let widgetHeight;
    if (entry && entry[fam]) {
        widgetWidth = entry[fam].w;
        widgetHeight = entry[fam].h;
    } else {
        const scale = clamp(shortSide / 393, 0.85, 1.15);
        const base = IOS_WIDGET_SIZE_MAP["393x852"][fam];
        widgetWidth = Math.round(base.w * scale);
        widgetHeight = Math.round(base.h * scale);
    }

    const padding =
        fam === "small"
            ? { top: 14, left: 14, bottom: 14, right: 14 }
            : fam === "large"
                ? { top: 18, left: 18, bottom: 16, right: 18 }
                : { top: 14, left: 18, bottom: 12, right: 18 };

    const contentWidth = Math.max(80, widgetWidth - padding.left - padding.right);
    const barWidth = contentWidth;
    const barHeight = fam === "large" ? 30 : 28;
    const labelsHeight = 16;

    return {
        family: fam,
        widgetWidth,
        widgetHeight,
        padding,
        contentWidth,
        barWidth,
        barHeight,
        labelsHeight,
        tempFontSize: fam === "small" ? 56 : fam === "large" ? 84 : 74,
        tempScaleX: fam === "small" ? 0.86 : 0.84,
        cityFontSize: fam === "large" ? 11 : 10,
        condFontSize: fam === "small" ? 16 : fam === "large" ? 23 : 20,
        mainIconSize: fam === "small" ? 46 : fam === "large" ? 88 : 74,
        dailyIconSize: 32,
        dailyColWidth(dayCount) {
            const count = Math.max(1, Math.min(8, Number(dayCount) || 7));
            return Math.floor(contentWidth / count);
        },
    };
}

function getSpeckleCacheFilename(width, height) {
    return `weather-widget-bg-${BG_SPECKLE_VERSION}-${Math.round(width)}x${Math.round(height)}.png`;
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

function buildPaperGrainTileRgb(cfg = BG_PAPER_GRAIN) {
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

function makePaperGrainTileImage(cfg = BG_PAPER_GRAIN) {
    if (typeof Data === "undefined" || typeof Image === "undefined" || typeof Image.fromData !== "function") {
        return null;
    }
    try {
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

function makeSpeckledBackgroundImage(width, height) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    const filename = getSpeckleCacheFilename(w, h);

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

    const ctx = new DrawContext();
    ctx.size = new Size(w, h);
    ctx.opaque = true;
    ctx.respectScreenScale = true;

    ctx.setFillColor(new Color(PALETTE.bg));
    ctx.fillRect(new Rect(0, 0, w, h));

    const tileImg = makePaperGrainTileImage(BG_PAPER_GRAIN);
    if (tileImg) {
        const step = BG_PAPER_GRAIN.tilePt;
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
            if (typeof fm.writeImage === "function") {
                fm.writeImage(cachePath, img);
            }
        } catch (_) {}
    }

    return img;
}

function applyWidgetBackground(widget, layout) {
    widget.backgroundColor = new Color(PALETTE.bg);
    if (!DEFAULT_CONFIG.enableSpeckleTexture) return;
    try {
        const bgImg = makeSpeckledBackgroundImage(layout.widgetWidth, layout.widgetHeight);
        if (bgImg) {
            widget.backgroundImage = bgImg;
        }
    } catch (_) {}
}

// ============================================================================
// Section 6: 11 种已批准矢量图标绘制（DrawContext 1:1 移植）
// ============================================================================

function toColor(color) {
    return typeof color === "string" ? new Color(color) : color;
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

// 11 种天气矢量图标统一渲染器
function drawWeatherIcon(ctx, type, w, h) {
    const s = Math.min(w, h);
    const ox = (w - s) / 2;
    const oy = (h - s) / 2;
    const px = (u) => ox + u * s;
    const py = (v) => oy + v * s;

    switch (type) {
        case "clear": {
            fillCircle(ctx, px(0.50), py(0.44), 0.32 * s, PALETTE.sunBoltSnow);
            break;
        }
        case "partly_cloudy": {
            fillCircle(ctx, px(0.56), py(0.43), 0.31 * s, PALETTE.sunBoltSnow);
            const pad = 0.040;
            drawPill(ctx, px(0.30 - pad), py(0.43 - pad), (0.35 + pad * 2) * s, (0.130 + pad * 2) * s, PALETTE.bg);
            drawPill(ctx, px(0.11 - pad), py(0.525 - pad), (0.43 + pad * 2) * s, (0.130 + pad * 2) * s, PALETTE.bg);
            drawPill(ctx, px(0.30), py(0.43), 0.35 * s, 0.130 * s, PALETTE.cloud);
            drawPill(ctx, px(0.11), py(0.525), 0.43 * s, 0.130 * s, PALETTE.cloud);
            break;
        }
        case "cloudy": {
            drawCloud(ctx, px(0.12), py(0.17), 0.76 * s, 0.48 * s, PALETTE.cloud);
            break;
        }
        case "overcast": {
            drawCloud(ctx, px(0.28), py(0.09), 0.60 * s, 0.38 * s, PALETTE.cloudSecondary);
            const pad = 0.028;
            drawCloud(ctx, px(0.10 - pad), py(0.24 - pad), (0.72 + pad * 2) * s, (0.44 + pad * 2) * s, PALETTE.bg);
            drawCloud(ctx, px(0.10), py(0.24), 0.72 * s, 0.44 * s, PALETTE.cloud);
            break;
        }
        case "rain": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, PALETTE.cloud);
            const len = 0.180 * s;
            const thick = Math.max(2, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.350), py(0.715), len, thick, 20, PALETTE.rain);
            drawCapsuleDropCentered(ctx, px(0.500), py(0.755), len, thick, 20, PALETTE.rain);
            drawCapsuleDropCentered(ctx, px(0.680), py(0.715), len, thick, 20, PALETTE.rain);
            break;
        }
        case "thunder": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, PALETTE.cloud);
            drawLightning(ctx, ox, oy, s, PALETTE.sunBoltSnow, PALETTE.bg);
            break;
        }
        case "sleet": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, PALETTE.cloud);
            const len = 0.175 * s;
            const thick = Math.max(2, 0.068 * s);
            drawCapsuleDropCentered(ctx, px(0.335), py(0.725), len, thick, 20, PALETTE.rain);
            drawCapsuleDropCentered(ctx, px(0.665), py(0.725), len, thick, 20, PALETTE.rain);
            fillCircle(ctx, px(0.500), py(0.725), 0.050 * s, PALETTE.sunBoltSnow);
            break;
        }
        case "snow": {
            drawCloud(ctx, px(0.14), py(0.12), 0.72 * s, 0.45 * s, PALETTE.cloud);
            fillCircle(ctx, px(0.330), py(0.700), 0.052 * s, PALETTE.sunBoltSnow);
            fillCircle(ctx, px(0.500), py(0.780), 0.052 * s, PALETTE.sunBoltSnow);
            fillCircle(ctx, px(0.670), py(0.700), 0.052 * s, PALETTE.sunBoltSnow);
            break;
        }
        case "fog": {
            drawCloud(ctx, px(0.14), py(0.09), 0.72 * s, 0.44 * s, PALETTE.cloud);
            drawPill(ctx, px(0.16), py(0.60), 0.68 * s, 0.08 * s, PALETTE.cloudSecondary);
            drawPill(ctx, px(0.24), py(0.74), 0.52 * s, 0.08 * s, PALETTE.cloudSecondary);
            break;
        }
        case "haze": {
            fillCircle(ctx, px(0.50), py(0.29), 0.19 * s, PALETTE.sunBoltSnow);
            drawPill(ctx, px(0.11), py(0.38), 0.78 * s, 0.14 * s, PALETTE.bg);
            drawPill(ctx, px(0.14), py(0.41), 0.72 * s, 0.08 * s, PALETTE.cloudSecondary);
            drawPill(ctx, px(0.22), py(0.55), 0.60 * s, 0.08 * s, PALETTE.cloud);
            drawPill(ctx, px(0.18), py(0.69), 0.52 * s, 0.08 * s, PALETTE.cloudSecondary);
            break;
        }
        case "wind": {
            const thick = 0.080 * s;
            drawWindStream(ctx, px(0.12), py(0.326), px(0.67), thick, 0.095 * s, -1, 250, PALETTE.cloud);
            drawPill(ctx, px(0.16), py(0.463 - 0.040), 0.70 * s, thick, PALETTE.cloud);
            drawWindStream(ctx, px(0.14), py(0.600), px(0.61), thick, 0.087 * s, +1, 250, PALETTE.cloudSecondary);
            break;
        }
        default: {
            drawCloud(ctx, px(0.12), py(0.17), 0.76 * s, 0.48 * s, PALETTE.cloud);
            break;
        }
    }
}

function makeWeatherIconImage(type, size) {
    const dim = Math.max(8, Math.round(size));
    const ctx = new DrawContext();
    ctx.size = new Size(dim, dim);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    drawWeatherIcon(ctx, type, dim, dim);
    return ctx.getImage();
}

// ============================================================================
// Section 7: 温度数字图、24h 胶囊时间轴与刻度标签绘制
// ============================================================================

function hexToRgb(hex) {
    const s = String(hex).replace("#", "");
    return {
        r: parseInt(s.slice(0, 2), 16),
        g: parseInt(s.slice(2, 4), 16),
        b: parseInt(s.slice(4, 6), 16),
    };
}

function toHex(n) {
    return clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
}

function blendHex(a, b, t) {
    const ca = hexToRgb(a);
    const cb = hexToRgb(b);
    const k = clamp(t, 0, 1);
    return `#${toHex(ca.r + (cb.r - ca.r) * k)}${toHex(ca.g + (cb.g - ca.g) * k)}${toHex(ca.b + (cb.b - ca.b) * k)}`;
}

function estimateTempTextWidth(text, fontSize) {
    let units = 0;
    for (const ch of String(text)) {
        if (ch === "-") units += 0.30;
        else if (ch === "1") units += 0.34;
        else units += 0.44;
    }
    return Math.ceil(fontSize * (units + 0.28));
}

function makeTempNumberImage(text, fontSize, scaleX = 0.84) {
    const str = String(text);
    const baseWidth = Math.max(8, estimateTempTextWidth(str, fontSize));
    const height = Math.ceil(fontSize * 1.06);

    const baseCtx = new DrawContext();
    baseCtx.size = new Size(baseWidth, height);
    baseCtx.opaque = false;
    baseCtx.respectScreenScale = true;
    baseCtx.setFont(new Font("DINCondensed-Bold", fontSize));
    baseCtx.setTextColor(new Color(PALETTE.textPrimary));
    baseCtx.drawText(str, new Point(Math.ceil(fontSize * 0.04), 2));
    const baseImage = baseCtx.getImage();

    const outputWidth = Math.max(2, Math.round(baseWidth * scaleX));
    const outCtx = new DrawContext();
    outCtx.size = new Size(outputWidth, height);
    outCtx.opaque = false;
    outCtx.respectScreenScale = true;
    outCtx.drawImageInRect(baseImage, new Rect(0, 0, outputWidth, height));
    return outCtx.getImage();
}

function isPrecipCondition(cond) {
    return cond === "rain" || cond === "thunder" || cond === "sleet";
}

function timelineSlotColor(cond, temp, minT, maxT, isDaylight) {
    if (isPrecipCondition(cond)) {
        return new Color(PALETTE.timelineRain);
    }
    const t = maxT === minT ? 0 : clamp((temp - minT) / (maxT - minT), 0, 1);
    if (!isDaylight) {
        return new Color(blendHex(PALETTE.timelineNightDark, PALETTE.timelineNightLight, Math.pow(t, 0.75)));
    }
    return new Color(blendHex(PALETTE.timelineDayDark, PALETTE.timelineDayLight, t));
}

function computeExtremeLabelPositions(temps, r, segW, barWidth) {
    if (!Array.isArray(temps) || temps.length === 0) return [];
    const maxT = Math.max(...temps);
    const minT = Math.min(...temps);
    const hiIdx = temps.indexOf(maxT);
    const loIdx = temps.indexOf(minT);

    const minX = r + 12;
    const maxX = Math.max(minX, barWidth - r - 12);

    if (maxT === minT) {
        const rawX = r + (hiIdx + 0.5) * segW;
        return [{ idx: hiIdx, temp: maxT, x: clamp(rawX, minX, maxX), isMax: true }];
    }

    const hiItem = { idx: hiIdx, temp: maxT, x: r + (hiIdx + 0.5) * segW, isMax: true };
    const loItem = { idx: loIdx, temp: minT, x: r + (loIdx + 0.5) * segW, isMax: false };
    const [left, right] = hiItem.x <= loItem.x ? [hiItem, loItem] : [loItem, hiItem];
    const minGap = 24;

    const gap = right.x - left.x;
    if (gap < minGap) {
        const push = (minGap - gap) / 2;
        left.x -= push;
        right.x += push;
    }

    left.x = clamp(left.x, minX, maxX);
    right.x = clamp(right.x, minX, maxX);

    // 若贴边钳位导致间距不足，将靠内侧的标签顺移补足 minGap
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

function makeTimelineBar(width, height, hourlyConds, hourlyTemps, hourlyTimes, dailyList) {
    const w = Math.max(40, Math.round(width));
    const h = Math.max(12, Math.round(height));
    const ctx = new DrawContext();
    ctx.size = new Size(w, h);
    ctx.opaque = false;
    ctx.respectScreenScale = true;

    const conds = Array.isArray(hourlyConds) && hourlyConds.length > 0 ? hourlyConds : ["cloudy"];
    const n = conds.length;
    const temps = Array.from({ length: n }, (_, i) => {
        const val = Array.isArray(hourlyTemps) ? Number(hourlyTemps[i]) : NaN;
        return Number.isFinite(val) ? Math.round(val) : 20;
    });
    const times = Array.isArray(hourlyTimes) ? hourlyTimes : [];

    const r = h / 2;
    const usableW = Math.max(1, w - r * 2);
    const segW = usableW / n;
    const minT = Math.min(...temps);
    const maxT = Math.max(...temps);

    const daylightFlags = Array.from({ length: n }, (_, i) => {
        if (times[i]) return isDaylightSlot(times[i], dailyList);
        const fallbackHour = (new Date().getHours() + i) % 24;
        return fallbackHour >= 7 && fallbackHour < 19;
    });

    const colors = Array.from({ length: n }, (_, i) =>
        timelineSlotColor(conds[i], temps[i], minT, maxT, daylightFlags[i])
    );

    // 先绘制无缝左右端帽，再绘制中间 n 段矩形，彻底避免底色断层与抗锯齿缝隙
    fillCircle(ctx, r, r, r, colors[0]);
    fillCircle(ctx, w - r, r, r, colors[n - 1]);

    for (let i = 0; i < n; i++) {
        ctx.setFillColor(colors[i]);
        const drawW = i === n - 1 ? segW : segW + 0.6;
        ctx.fillRect(new Rect(r + i * segW, 0, drawW, h));
    }

    const extremes = computeExtremeLabelPositions(temps, r, segW, w);
    const fontSize = 20;
    const textY = Math.max(0, (h - fontSize) / 2 + 1);
    ctx.setFont(new Font("DINCondensed-Bold", fontSize));
    ctx.setTextAlignedCenter();

    for (const item of extremes) {
        const isPrecip = isPrecipCondition(conds[item.idx]);
        const isDay = daylightFlags[item.idx];
        const textColor = !isPrecip && !isDay ? PALETTE.timelineNightText : PALETTE.textPrimary;
        ctx.setTextColor(new Color(textColor));
        ctx.drawTextInRect(String(item.temp), new Rect(item.x - 16, textY, 32, h));
    }

    return ctx.getImage();
}

function makeTimelineLabels(width, height, barHeight, hourlyLength, startHour) {
    const w = Math.max(40, Math.round(width));
    const h = Math.max(12, Math.round(height || 16));
    const n = Math.max(1, Number(hourlyLength) || 24);
    const baseHour = Number.isFinite(Number(startHour)) ? ((Number(startHour) % 24) + 24) % 24 : new Date().getHours();

    const ctx = new DrawContext();
    ctx.size = new Size(w, h);
    ctx.opaque = false;
    ctx.respectScreenScale = true;
    ctx.setTextColor(new Color(PALETTE.textSecondary));
    ctx.setTextAlignedCenter();
    ctx.setFont(Font.mediumSystemFont(10));

    const r = barHeight / 2;
    const usableW = Math.max(1, w - r * 2);
    const segW = usableW / n;
    const offsets = [0, 3, 6, 9, 12, 15, 18, 21].filter((o) => o < n);

    for (const offset of offsets) {
        const x = r + (offset + 0.5) * segW;
        const label = offset === 0 ? "现在" : String((baseHour + offset) % 24);
        ctx.drawTextInRect(label, new Rect(x - 18, 1, 36, h));
    }

    return ctx.getImage();
}

// ============================================================================
// Section 8: Widget 组装（Small / Medium / Large / Setup 卡片）与入口 main()
// ============================================================================

function addLocationAndConditionText(parent, weather, layout) {
    const city = parent.addText(String(weather.location || ""));
    city.font = Font.mediumSystemFont(layout.cityFontSize);
    city.textColor = new Color(PALETTE.textSecondary);
    city.lineLimit = 1;

    const cond = parent.addText(String(weather.conditionText || ""));
    cond.font = Font.mediumSystemFont(layout.condFontSize);
    cond.textColor = new Color(PALETTE.textPrimary);
    cond.minimumScaleFactor = 0.75;
    cond.lineLimit = 1;
}

function buildHeader(container, weather, layout) {
    const row = container.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    row.size = new Size(layout.contentWidth, 0);

    const left = row.addStack();
    left.layoutHorizontally();
    left.topAlignContent();

    const tempImg = makeTempNumberImage(String(weather.currentTemp), layout.tempFontSize, layout.tempScaleX);
    const tempView = left.addImage(tempImg);
    tempView.imageSize = tempImg.size;

    left.addSpacer(4);

    const meta = left.addStack();
    meta.layoutVertically();
    meta.addSpacer(2);
    addLocationAndConditionText(meta, weather, layout);

    row.addSpacer();

    const iconImg = makeWeatherIconImage(weather.currentCondition, layout.mainIconSize);
    const iconView = row.addImage(iconImg);
    iconView.imageSize = new Size(layout.mainIconSize, layout.mainIconSize);
}

function buildTimeline(container, weather, layout) {
    const barImg = makeTimelineBar(
        layout.barWidth,
        layout.barHeight,
        weather.hourly,
        weather.hourlyTemps,
        weather.hourlyTimes,
        weather.daily
    );
    const barView = container.addImage(barImg);
    barView.imageSize = new Size(layout.barWidth, layout.barHeight);

    container.addSpacer(3);

    const labelsImg = makeTimelineLabels(
        layout.barWidth,
        layout.labelsHeight,
        layout.barHeight,
        Array.isArray(weather.hourly) ? weather.hourly.length : 24,
        weather.startHour
    );
    const labelsView = container.addImage(labelsImg);
    labelsView.imageSize = new Size(layout.barWidth, layout.labelsHeight);
}

function buildDaily(container, weather, layout) {
    const dailyList = Array.isArray(weather.daily) ? weather.daily.slice(0, 8) : [];
    const dayCount = dailyList.length;
    if (dayCount === 0) return;

    const colWidth = layout.dailyColWidth(dayCount);
    const row = container.addStack();
    row.layoutHorizontally();
    row.spacing = 0;
    row.size = new Size(colWidth * dayCount, 0);

    for (let i = 0; i < dayCount; i++) {
        const item = dailyList[i];
        const col = row.addStack();
        col.layoutVertically();
        col.centerAlignContent();
        col.size = new Size(colWidth, 0);

        const day = col.addText(String(item.day || ""));
        day.font = Font.mediumSystemFont(11);
        day.textColor = new Color(PALETTE.textPrimary);
        day.lineLimit = 1;

        col.addSpacer(4);

        const iconImg = makeWeatherIconImage(item.cond, layout.dailyIconSize);
        const iconView = col.addImage(iconImg);
        iconView.imageSize = new Size(layout.dailyIconSize, layout.dailyIconSize);

        col.addSpacer(4);

        const hi = col.addText(String(item.high));
        hi.font = new Font("DINCondensed-Bold", 26);
        hi.textColor = new Color(PALETTE.textPrimary);
        hi.minimumScaleFactor = 0.75;
        hi.lineLimit = 1;

        const lo = col.addText(String(item.low));
        lo.font = new Font("DINCondensed-Bold", 22);
        lo.textColor = new Color(PALETTE.textSecondary);
        lo.minimumScaleFactor = 0.75;
        lo.lineLimit = 1;
    }
}

function buildSmallWidget(widget, weather, layout) {
    applyWidgetBackground(widget, layout);
    widget.setPadding(layout.padding.top, layout.padding.left, layout.padding.bottom, layout.padding.right);

    const root = widget.addStack();
    root.layoutVertically();

    const topRow = root.addStack();
    topRow.layoutHorizontally();
    topRow.centerAlignContent();

    const meta = topRow.addStack();
    meta.layoutVertically();
    addLocationAndConditionText(meta, weather, layout);

    topRow.addSpacer();

    const iconImg = makeWeatherIconImage(weather.currentCondition, layout.mainIconSize);
    const iconView = topRow.addImage(iconImg);
    iconView.imageSize = new Size(layout.mainIconSize, layout.mainIconSize);

    root.addSpacer();

    const bottomRow = root.addStack();
    bottomRow.layoutHorizontally();
    bottomRow.bottomAlignContent();

    const tempImg = makeTempNumberImage(String(weather.currentTemp), layout.tempFontSize, layout.tempScaleX);
    const tempView = bottomRow.addImage(tempImg);
    tempView.imageSize = tempImg.size;

    bottomRow.addSpacer();

    const range = bottomRow.addText(`${weather.high}° / ${weather.low}°`);
    range.font = Font.mediumSystemFont(12);
    range.textColor = new Color(PALETTE.textSecondary);
    range.minimumScaleFactor = 0.75;
    range.lineLimit = 1;

    return widget;
}

function buildMediumOrLargeWidget(widget, weather, layout) {
    applyWidgetBackground(widget, layout);
    widget.setPadding(layout.padding.top, layout.padding.left, layout.padding.bottom, layout.padding.right);

    const root = widget.addStack();
    root.layoutVertically();

    buildHeader(root, weather, layout);
    root.addSpacer(layout.family === "large" ? 14 : 8);
    buildTimeline(root, weather, layout);

    if (layout.family === "large") {
        root.addSpacer(14);
        buildDaily(root, weather, layout);
    }

    return widget;
}

function buildSetupWidget(widget, layout, reasonText, status = "setup") {
    const isError = status === "error";
    applyWidgetBackground(widget, layout);
    widget.setPadding(layout.padding.top, layout.padding.left, layout.padding.bottom, layout.padding.right);

    const root = widget.addStack();
    root.layoutVertically();

    const title = root.addText(isError ? "天气加载失败" : "需要配置和风天气 Key");
    title.font = Font.boldSystemFont(layout.family === "small" ? 13 : 16);
    title.textColor = new Color(PALETTE.textPrimary);

    root.addSpacer(6);

    const defaultDetail = isError
        ? "无法获取天气数据，请稍后重试。"
        : "长按小组件编辑 Parameter 填入 API_KEY 或 API_KEY|API_HOST，或在 Scriptable 内直接运行此脚本完成配置。";
    const detail = root.addText(reasonText || defaultDetail);
    detail.font = Font.mediumSystemFont(layout.family === "small" ? 10 : 12);
    detail.textColor = new Color(PALETTE.textPrimary);
    detail.minimumScaleFactor = 0.75;

    root.addSpacer();

    const hint = root.addText(
        isError ? "请检查网络、Key 额度或 API Host 配置" : "支持和风天气 v7 免费 / 专属 API Host"
    );
    hint.font = Font.mediumSystemFont(10);
    hint.textColor = new Color(PALETTE.textSecondary);

    return widget;
}

function buildFatalFallbackWidget(err) {
    const fallback = new ListWidget();
    fallback.backgroundColor = new Color(PALETTE.bg);
    fallback.setPadding(14, 14, 14, 14);

    const title = fallback.addText("天气加载失败");
    title.font = Font.boldSystemFont(15);
    title.textColor = new Color(PALETTE.textPrimary);

    fallback.addSpacer(6);

    const detail = fallback.addText(err ? String(err.message || err) : "发生未知错误，请稍后重试。");
    detail.font = Font.mediumSystemFont(11);
    detail.textColor = new Color(PALETTE.textPrimary);
    detail.minimumScaleFactor = 0.75;

    return fallback;
}

async function main() {
    const family = (typeof config !== "undefined" && config.widgetFamily) || "medium";
    const runsInWidget = typeof config !== "undefined" ? Boolean(config.runsInWidget) : false;
    const rawParam = typeof args !== "undefined" ? args.widgetParameter : "";

    try {
        const layout = computeLayoutMetrics(family);

        let authCfg = resolveAuthConfig(rawParam);
        let weatherData = null;
        let statusKind = "setup";
        let statusReason = "";

        if (!authCfg.apiKey && !runsInWidget) {
            const interactive = await promptInteractiveConfig(authCfg);
            if (interactive && interactive.useSample) {
                weatherData = applyDebugOverrides(SAMPLE_DATA);
            } else if (interactive && interactive.apiKey) {
                authCfg = {
                    apiKey: interactive.apiKey,
                    apiHost: interactive.apiHost,
                    manualLocation: authCfg.manualLocation,
                    source: "keychain",
                };
            }
        }

        if (!weatherData) {
            let state = await getWeatherState(authCfg);
            if (state.status === "ok" || state.status === "stale") {
                weatherData = state.data;
            } else if (state.status === "error" && !runsInWidget) {
                const recoveryAction = await promptErrorRecovery(state.message);
                if (recoveryAction === "sample") {
                    weatherData = applyDebugOverrides(SAMPLE_DATA);
                } else if (recoveryAction === "reconfigure") {
                    const interactive = await promptInteractiveConfig(authCfg);
                    if (interactive && interactive.useSample) {
                        weatherData = applyDebugOverrides(SAMPLE_DATA);
                    } else if (interactive && interactive.apiKey) {
                        authCfg = {
                            apiKey: interactive.apiKey,
                            apiHost: interactive.apiHost,
                            manualLocation: authCfg.manualLocation,
                            source: "keychain",
                        };
                        state = await getWeatherState(authCfg);
                        if (state.status === "ok" || state.status === "stale") {
                            weatherData = state.data;
                        } else {
                            statusKind = state.status === "setup" ? "setup" : "error";
                            statusReason = state.status === "setup" ? "" : `天气数据加载失败：${state.message}`;
                        }
                    } else if (interactive && interactive.cleared) {
                        statusKind = "setup";
                        statusReason = "";
                    } else {
                        statusKind = "error";
                        statusReason = `天气数据加载失败：${state.message}`;
                    }
                } else {
                    statusKind = "error";
                    statusReason = `天气数据加载失败：${state.message}`;
                }
            } else {
                statusKind = state.status === "setup" ? "setup" : "error";
                statusReason = state.status === "setup" ? "" : `天气数据加载失败：${state.message}`;
            }
        }

        const widget = new ListWidget();
        if (!weatherData) {
            buildSetupWidget(widget, layout, statusReason, statusKind);
        } else if (layout.family === "small") {
            buildSmallWidget(widget, weatherData, layout);
        } else {
            buildMediumOrLargeWidget(widget, weatherData, layout);
        }

        if (!runsInWidget) {
            if (layout.family === "small" && typeof widget.presentSmall === "function") {
                await widget.presentSmall();
            } else if (layout.family === "large" && typeof widget.presentLarge === "function") {
                await widget.presentLarge();
            } else if (typeof widget.presentMedium === "function") {
                await widget.presentMedium();
            }
        }

        if (typeof Script !== "undefined") {
            Script.setWidget(widget);
            Script.complete();
        }

        return widget;
    } catch (err) {
        const fallbackWidget = buildFatalFallbackWidget(err);
        if (typeof Script !== "undefined") {
            try {
                Script.setWidget(fallbackWidget);
            } catch (_) {}
            try {
                Script.complete();
            } catch (_) {}
        }
        return fallbackWidget;
    }
}

const EXPORTED_API = {
    DEFAULT_API_HOST,
    DEFAULT_CONFIG,
    LOCATION_TIMEOUT_SECONDS,
    BG_SPECKLE_VERSION,
    BG_PAPER_GRAIN,
    PALETTE,
    IOS_WIDGET_SIZE_MAP,
    DEBUG_CONFIG,
    SAMPLE_DATA,
    normalizeApiHost,
    parseWidgetParam,
    loadStoredConfig,
    saveStoredConfig,
    clearStoredConfig,
    resolveAuthConfig,
    promptInteractiveConfig,
    promptErrorRecovery,
    buildQWeatherRequest,
    resolveGeoEndpoint,
    fetchJsonWithAuthFallback,
    readJsonFile,
    writeJsonFile,
    getCurrentLocationWithTimeout,
    resolveLocation,
    fetchQWeatherData,
    getWeatherState,
    parseWindScaleMax,
    mapQWeatherCode,
    conditionToZh,
    parseIsoLocalTime,
    parseHHMM,
    isDaylightSlot,
    formatWeekday,
    normalizeHourlySeries,
    normalizeQWeatherPayload,
    applyDebugOverrides,
    computeLayoutMetrics,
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
    applyWidgetBackground,
    fillCircle,
    fillPolygon,
    drawPill,
    drawCloud,
    drawCapsuleDropCentered,
    drawLightning,
    drawWindStream,
    drawWeatherIcon,
    makeWeatherIconImage,
    estimateTempTextWidth,
    makeTempNumberImage,
    timelineSlotColor,
    computeExtremeLabelPositions,
    makeTimelineBar,
    makeTimelineLabels,
    addLocationAndConditionText,
    buildHeader,
    buildTimeline,
    buildDaily,
    buildSmallWidget,
    buildMediumOrLargeWidget,
    buildSetupWidget,
    buildFatalFallbackWidget,
    shouldAutoRunScript,
    main,
};

function shouldAutoRunScript({ isNodeProcess, hasScript, moduleFilename, scriptName } = {}) {
    if (isNodeProcess || !hasScript) return false;
    if (!moduleFilename || !scriptName) return true;
    const stem = String(moduleFilename).split("/").pop().replace(/\.js$/i, "");
    return stem === String(scriptName);
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = EXPORTED_API;
}

if (
    shouldAutoRunScript({
        isNodeProcess: typeof process !== "undefined",
        hasScript: typeof Script !== "undefined",
        moduleFilename: typeof module !== "undefined" && module ? module.filename : null,
        scriptName: typeof Script !== "undefined" && typeof Script.name === "function" ? Script.name() : "",
    })
) {
    main().catch((err) => {
        console.error("[WeatherWidget] Unhandled error:", err);
        try {
            Script.setWidget(buildFatalFallbackWidget(err));
        } catch (_) {}
        try {
            Script.complete();
        } catch (_) {}
    });
}
