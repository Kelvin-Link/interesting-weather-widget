// WeatherWidget 设置模块（按需加载，桌面小组件模式零触碰）
// 严格单向依赖：通过 createSettingsModule(deps) 显式注入核心符号，不反向引用主脚本。

const SETTINGS_MODULE_API_VERSION = 1;

function createSettingsModule(deps) {
    if (!deps || typeof deps !== "object") {
        throw new Error("WeatherWidgetSettings requires deps object");
    }
    const {
        CONFIG,
        DEFAULT_USER_SETTINGS,
        THEME_PRESETS,
        TUNE,
        SAMPLE_DATA,
        QWEATHER_GUIDE_URL = "https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud",
        QWEATHER_CONSOLE_URL,
        QWEATHER_DOCS_URL,
        makeColor,
        normalizeHexColor,
        hexToRgb,
        normalizeLocationGranularity,
        normalizeMediumMode = (v) => (String(v || "").trim().toLowerCase() === "daily" ? "daily" : "overview"),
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
    } = deps;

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
        const dim = Math.max(12, Math.round(Number(sizePt || 28)));
        const radius = Math.round(dim * 0.24);
        const borderWidth = Math.max(1, Math.round(dim * 0.05));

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
            Math.max(1, radius - borderWidth),
            Math.max(1, radius - borderWidth)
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
            {
                macContinuityMode: currentSettings.macContinuityMode,
                mediumMode: normalizeMediumMode(currentSettings.mediumMode),
            }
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
                : "未配置 · 点击输入 API Host 与密钥";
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
                            if (selectedKind === "manual") {
                                const inputAlert = new Alert();
                                inputAlert.title = "输入和风天气凭据";
                                inputAlert.message = credState.configured
                                    ? "可只填写需要修改的项，留空项将保持原有已保存凭据。"
                                    : "请分别填写专属 API Host 与 API Key（或 JWT Token）";
                                if (typeof inputAlert.addTextField === "function") {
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

            // 6b. 中尺寸显示模式（今日概览 / 一周预报）
            table.addRow(
                createRow(
                    "中尺寸显示模式",
                    normalizeMediumMode(currentSettings.mediumMode) === "daily"
                        ? "一周预报 · 仅显示未来 7 天天气预报"
                        : "今日概览 · 显示当前天气与 24 小时时间轴",
                    {
                        height: 54,
                        onSelect: async () => {
                            currentSettings = writeUserSettings({
                                ...currentSettings,
                                mediumMode: normalizeMediumMode(currentSettings.mediumMode) === "daily" ? "overview" : "daily",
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
                            confirm.message = "确定将主题、纹理、Mac 桌面适配、中尺寸显示模式、温度单位、定位显示和缓存策略恢复为默认值吗？";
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
const SETTINGS_WEBVIEW_HTML_TEMPLATE = "<!DOCTYPE html>\n<html lang=\"zh-CN\">\n<head>\n  <meta charset=\"UTF-8\" />\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0, viewport-fit=cover, maximum-scale=1.0, user-scalable=no\" />\n  <meta name=\"color-scheme\" content=\"light dark\" />\n  <title>Interesting Weather · 天气设置</title>\n  <style>\n    :root {\n      --bg-canvas: #F4F2ED;\n      --bg-card: #FFFFFF;\n      --bg-subtle: #ECE9E1;\n      --bg-stage: #EAE6DC;\n      --text-primary: #1C130C;\n      --text-secondary: #756E66;\n      --text-tertiary: #9E978E;\n      --border-hairline: rgba(28, 19, 12, 0.085);\n      --border-strong: rgba(28, 19, 12, 0.16);\n      --accent: #D98A00;\n      --accent-soft: rgba(217, 138, 0, 0.14);\n      --btn-primary-bg: #1C130C;\n      --btn-primary-text: #FFFFFF;\n      --btn-dirty-bg: #D98A00;\n      --btn-dirty-text: #1C130C;\n      --danger: #C92A2A;\n      --danger-soft: rgba(201, 42, 42, 0.10);\n      --switch-off: #D6D2C8;\n      --switch-on: #1C130C;\n      --shadow-card: 0 1px 2px rgba(28, 19, 12, 0.04), 0 6px 20px rgba(28, 19, 12, 0.035);\n      --shadow-widget: 0 14px 32px rgba(28, 19, 12, 0.16), 0 2px 6px rgba(28, 19, 12, 0.08);\n      --shadow-bar: 0 -8px 24px rgba(28, 19, 12, 0.07);\n      --radius-card: 18px;\n      --radius-pill: 12px;\n      --safe-top: env(safe-area-inset-top, 0px);\n      --safe-bottom: env(safe-area-inset-bottom, 0px);\n    }\n\n    @media (prefers-color-scheme: dark) {\n      :root:not([data-ui-theme=\"light\"]) {\n        --bg-canvas: #141517;\n        --bg-card: #1E2024;\n        --bg-subtle: #2A2D33;\n        --bg-stage: #191B1F;\n        --text-primary: #F4F3EF;\n        --text-secondary: #9A9892;\n        --text-tertiary: #6C6B66;\n        --border-hairline: rgba(255, 255, 255, 0.085);\n        --border-strong: rgba(255, 255, 255, 0.17);\n        --accent: #FCB200;\n        --accent-soft: rgba(252, 178, 0, 0.16);\n        --btn-primary-bg: #F4F3EF;\n        --btn-primary-text: #141517;\n        --btn-dirty-bg: #FCB200;\n        --btn-dirty-text: #1C130C;\n        --danger: #FF6B6B;\n        --danger-soft: rgba(255, 107, 107, 0.14);\n        --switch-off: #3A3D45;\n        --switch-on: #FCB200;\n        --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.28), 0 8px 24px rgba(0, 0, 0, 0.22);\n        --shadow-widget: 0 16px 36px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.30);\n        --shadow-bar: 0 -8px 24px rgba(0, 0, 0, 0.38);\n      }\n    }\n\n    :root[data-ui-theme=\"dark\"] {\n      --bg-canvas: #141517;\n      --bg-card: #1E2024;\n      --bg-subtle: #2A2D33;\n      --bg-stage: #191B1F;\n      --text-primary: #F4F3EF;\n      --text-secondary: #9A9892;\n      --text-tertiary: #6C6B66;\n      --border-hairline: rgba(255, 255, 255, 0.085);\n      --border-strong: rgba(255, 255, 255, 0.17);\n      --accent: #FCB200;\n      --accent-soft: rgba(252, 178, 0, 0.16);\n      --btn-primary-bg: #F4F3EF;\n      --btn-primary-text: #141517;\n      --btn-dirty-bg: #FCB200;\n      --btn-dirty-text: #1C130C;\n      --danger: #FF6B6B;\n      --danger-soft: rgba(255, 107, 107, 0.14);\n      --switch-off: #3A3D45;\n      --switch-on: #FCB200;\n      --shadow-card: 0 1px 2px rgba(0, 0, 0, 0.28), 0 8px 24px rgba(0, 0, 0, 0.22);\n      --shadow-widget: 0 16px 36px rgba(0, 0, 0, 0.48), 0 2px 8px rgba(0, 0, 0, 0.30);\n      --shadow-bar: 0 -8px 24px rgba(0, 0, 0, 0.38);\n    }\n\n    * {\n      box-sizing: border-box;\n      -webkit-tap-highlight-color: transparent;\n    }\n\n    html, body {\n      margin: 0;\n      padding: 0;\n      background: var(--bg-canvas);\n      color: var(--text-primary);\n      font-family: -apple-system, BlinkMacSystemFont, \"SF Pro Text\", \"PingFang SC\", \"Hiragino Sans GB\", \"Helvetica Neue\", sans-serif;\n      -webkit-font-smoothing: antialiased;\n      line-height: 1.4;\n      min-height: 100%;\n    }\n\n    .app-shell {\n      width: 100%;\n      max-width: 440px;\n      margin: 0 auto;\n      min-height: 100vh;\n      display: flex;\n      flex-direction: column;\n      background: var(--bg-canvas);\n      position: relative;\n    }\n\n    @media (min-width: 520px) {\n      body {\n        padding: 20px 16px;\n        background: radial-gradient(circle at 50% 0%, rgba(217, 138, 0, 0.08), transparent 55%), var(--bg-canvas);\n      }\n      .app-shell {\n        min-height: calc(100vh - 40px);\n        border-radius: 28px;\n        border: 1px solid var(--border-strong);\n        box-shadow: 0 24px 64px rgba(0, 0, 0, 0.14);\n        overflow: clip;\n      }\n    }\n\n    /* Sticky Top Preview Stage */\n    .stage-wrapper {\n      position: sticky;\n      top: 0;\n      z-index: 30;\n      background: var(--bg-stage);\n      background: color-mix(in srgb, var(--bg-stage) 92%, transparent);\n      backdrop-filter: blur(18px);\n      -webkit-backdrop-filter: blur(18px);\n      border-bottom: 1px solid var(--border-hairline);\n      padding: calc(10px + var(--safe-top)) 16px 12px;\n      transition: padding 0.22s ease;\n    }\n\n    .stage-topbar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      margin-bottom: 10px;\n    }\n\n    .stage-title-group {\n      display: flex;\n      flex-direction: column;\n      min-width: 0;\n    }\n\n    .stage-title {\n      font-size: 16px;\n      font-weight: 700;\n      letter-spacing: -0.02em;\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n\n\n\n    .stage-controls {\n      display: flex;\n      align-items: center;\n      gap: 6px;\n      flex-shrink: 0;\n    }\n\n    .icon-pill-btn {\n      height: 30px;\n      padding: 0 10px;\n      border-radius: 999px;\n      border: 1px solid var(--border-hairline);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      font-size: 11.5px;\n      font-weight: 600;\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n      cursor: pointer;\n      transition: transform 0.12s ease, background 0.15s ease;\n    }\n\n    .icon-pill-btn:active {\n      transform: scale(0.95);\n    }\n\n    .stage-body {\n      overflow: hidden;\n      transition: max-height 0.28s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease, margin 0.22s ease;\n      max-height: 520px;\n      opacity: 1;\n    }\n\n    .stage-wrapper.collapsed .stage-body {\n      max-height: 0;\n      opacity: 0;\n      margin-top: 0;\n      pointer-events: none;\n    }\n\n    .stage-wrapper.collapsed .stage-topbar {\n      margin-bottom: 0;\n    }\n\n    .stage-canvas-row {\n      display: flex;\n      justify-content: center;\n      align-items: center;\n      padding: 4px 0 10px;\n    }\n\n    .size-switcher-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n    }\n\n    .mini-seg {\n      display: inline-flex;\n      background: var(--bg-subtle);\n      padding: 2.5px;\n      border-radius: 10px;\n      gap: 2px;\n    }\n\n    .mini-seg button {\n      border: none;\n      background: transparent;\n      color: var(--text-secondary);\n      font-size: 11.5px;\n      font-weight: 600;\n      padding: 4px 10px;\n      border-radius: 7.5px;\n      cursor: pointer;\n      transition: background 0.15s ease, color 0.15s ease;\n    }\n\n    .mini-seg button.active {\n      background: var(--bg-card);\n      color: var(--text-primary);\n      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.10);\n    }\n\n    .sim-env-btn {\n      border: 1px solid var(--border-hairline);\n      background: var(--bg-card);\n      color: var(--text-secondary);\n      font-size: 11px;\n      font-weight: 600;\n      padding: 4px 9px;\n      border-radius: 8px;\n      cursor: pointer;\n      display: inline-flex;\n      align-items: center;\n      gap: 4px;\n    }\n\n    .sim-env-btn strong {\n      color: var(--text-primary);\n    }\n\n    /* Live Weather Widget Renderer (1:1 aligned to TUNE & iOS Scriptable) */\n    .widget-frame {\n      position: relative;\n      border-radius: 22px;\n      overflow: hidden;\n      box-shadow: var(--shadow-widget);\n      transition: width 0.25s cubic-bezier(0.22, 1, 0.36, 1), height 0.25s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.22s ease;\n      user-select: none;\n      flex-shrink: 0;\n    }\n\n    .widget-frame.size-small {\n      width: 160px;\n      height: 160px;\n    }\n\n    .widget-frame.size-medium {\n      width: 340px;\n      height: 160px;\n    }\n\n    .widget-frame.size-large {\n      width: 340px;\n      height: 354px;\n    }\n\n    @media (max-width: 359px) {\n      .widget-frame.size-medium,\n      .widget-frame.size-large {\n        zoom: calc((100vw - 32px) / 340);\n      }\n    }\n\n    .widget-grain {\n      position: absolute;\n      inset: 0;\n      pointer-events: none;\n      opacity: 0;\n      transition: opacity 0.2s ease;\n      mix-blend-mode: overlay;\n      z-index: 2;\n    }\n\n    .widget-grain.enabled {\n      opacity: 0.42;\n    }\n\n    .widget-mac-guide {\n      position: absolute;\n      inset: 6px 14px;\n      border: 1px dashed currentColor;\n      border-radius: 14px;\n      opacity: 0;\n      pointer-events: none;\n      transition: opacity 0.2s ease;\n      z-index: 3;\n    }\n\n    .widget-frame.mac-mode .widget-mac-guide {\n      opacity: 0.32;\n    }\n\n    .widget-inner {\n      position: relative;\n      z-index: 4;\n      width: 100%;\n      height: 100%;\n      display: flex;\n      flex-direction: column;\n      justify-content: space-between;\n      padding: 16px 21px 12px;\n      transition: padding 0.2s ease;\n    }\n\n    .widget-frame.size-large .widget-inner {\n      padding: 16px 21px 14px;\n    }\n\n    .widget-frame.mac-mode .widget-inner {\n      padding: 16px 26px 12px;\n    }\n\n    .widget-frame.size-large.mac-mode .widget-inner {\n      padding: 16px 26px 14px;\n    }\n\n    .widget-frame.size-small .widget-inner {\n      padding: 14px 14px 12px;\n    }\n\n    .widget-frame.size-small.mac-mode .widget-inner {\n      padding: 14px 18px 12px;\n    }\n\n    .w-header {\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 6px;\n    }\n\n    .w-temp-group {\n      display: flex;\n      align-items: flex-start;\n      gap: 7px;\n      min-width: 0;\n    }\n\n    .w-temp-num {\n      position: relative;\n      flex-shrink: 0;\n      display: inline-flex;\n      align-items: flex-start;\n      justify-content: flex-start;\n    }\n\n    .w-temp-num.is-fallback {\n      overflow: hidden;\n    }\n\n    .w-temp-mask {\n      display: block;\n      flex-shrink: 0;\n      -webkit-mask-size: contain;\n      mask-size: contain;\n      -webkit-mask-repeat: no-repeat;\n      mask-repeat: no-repeat;\n      -webkit-mask-position: left top;\n      mask-position: left top;\n    }\n\n    .w-temp-fallback {\n      display: inline-block;\n      font-family: \"DINCondensed-Bold\", \"DIN Condensed\", \"Arial Narrow\", sans-serif;\n      font-weight: 700;\n      font-size: 97px;\n      line-height: 0.86;\n      letter-spacing: -0.02em;\n      transform: scaleX(0.78);\n      transform-origin: left top;\n      padding-top: 2px;\n      white-space: nowrap;\n    }\n\n    .widget-frame.size-large .w-temp-fallback {\n      font-size: 117px;\n    }\n\n    .widget-frame.size-small .w-temp-fallback {\n      font-size: 56px;\n      line-height: 0.86;\n    }\n\n    .w-meta-col {\n      display: flex;\n      flex-direction: column;\n      justify-content: flex-start;\n      gap: 1px;\n      padding-top: 1px;\n      min-width: 0;\n    }\n\n    .w-city {\n      font-size: 10px;\n      font-weight: 500;\n      letter-spacing: 0.02em;\n      line-height: 1.2;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .widget-frame.size-large .w-city {\n      font-size: 12px;\n    }\n\n    .w-cond {\n      font-size: 24px;\n      font-weight: 600;\n      line-height: 1.15;\n      letter-spacing: -0.01em;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .widget-frame.size-large .w-cond {\n      font-size: 28px;\n    }\n\n    .w-icon-box {\n      width: 84px;\n      height: 84px;\n      flex-shrink: 0;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n    }\n\n    .widget-frame.size-large .w-icon-box {\n      width: 100px;\n      height: 100px;\n    }\n\n    .widget-frame.size-small .w-icon-box {\n      width: 46px;\n      height: 46px;\n    }\n\n    .w-small-top {\n      display: flex;\n      align-items: flex-start;\n      justify-content: space-between;\n      gap: 6px;\n    }\n\n    .w-small-meta {\n      display: flex;\n      flex-direction: column;\n      gap: 2px;\n      min-width: 0;\n    }\n\n    .widget-frame.size-small .w-city {\n      font-size: 10px;\n    }\n\n    .widget-frame.size-small .w-cond {\n      font-size: 16px;\n    }\n\n    .w-small-footer {\n      display: flex;\n      align-items: flex-end;\n      justify-content: space-between;\n      gap: 6px;\n    }\n\n    .w-range-text {\n      font-size: 11.5px;\n      font-weight: 600;\n      letter-spacing: -0.01em;\n      line-height: 1.1;\n      padding-bottom: 3px;\n      white-space: nowrap;\n    }\n\n    /* 24h Timeline Bar */\n    .w-timeline-block {\n      display: flex;\n      flex-direction: column;\n      gap: 4px;\n    }\n\n    .w-timeline-bar {\n      position: relative;\n      height: 30px;\n      border-radius: 999px;\n      overflow: hidden;\n      display: flex;\n      width: 100%;\n    }\n\n    .widget-frame.size-large .w-timeline-bar {\n      height: 32px;\n    }\n\n    .w-tl-seg {\n      flex: 1;\n      height: 100%;\n    }\n\n    .w-tl-extremes {\n      position: absolute;\n      inset: 0;\n      pointer-events: none;\n    }\n\n    .w-tl-extreme-val {\n      position: absolute;\n      top: 50%;\n      transform: translate(-50%, -48%) scaleX(0.84);\n      font-family: \"DINCondensed-Bold\", \"DIN Condensed\", \"Arial Narrow\", sans-serif;\n      font-size: 22px;\n      font-weight: 700;\n      line-height: 1;\n      letter-spacing: -0.01em;\n      white-space: nowrap;\n    }\n\n    .w-tl-labels {\n      display: grid;\n      grid-template-columns: repeat(8, 1fr);\n      font-size: 9.5px;\n      font-weight: 600;\n      line-height: 1.15;\n      text-align: center;\n      letter-spacing: -0.01em;\n      opacity: 0.8;\n    }\n\n    /* 7-8 Day Large Forecast */\n    .w-daily-grid {\n      display: grid;\n      grid-template-columns: repeat(8, 1fr);\n      gap: 2px;\n      padding-top: 8px;\n    }\n\n    .w-day-col {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 5px;\n      min-width: 0;\n    }\n\n    .w-day-name {\n      font-size: 11px;\n      font-weight: 600;\n      line-height: 1.1;\n      white-space: nowrap;\n    }\n\n    .w-day-icon {\n      width: 26px;\n      height: 24px;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n    }\n\n    .w-day-temps {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      font-family: \"DINCondensed-Bold\", \"DIN Condensed\", \"Arial Narrow\", sans-serif;\n      font-size: 16px;\n      line-height: 1.12;\n      font-weight: 700;\n      transform: scaleX(0.86);\n    }\n\n    .w-day-low {\n      font-weight: 700;\n    }\n\n    /* Medium 7-Day Daily Mode */\n    .widget-frame.size-medium.mode-daily .widget-inner {\n      justify-content: center;\n      padding-top: 12px;\n      padding-bottom: 12px;\n    }\n\n    .w-daily-grid.w-daily-medium {\n      padding-top: 3px;\n      gap: 4px;\n      align-items: center;\n    }\n\n    .w-daily-grid.w-daily-medium .w-day-col {\n      gap: 7px;\n    }\n\n    .w-daily-grid.w-daily-medium .w-day-name {\n      font-size: 11px;\n      line-height: 1.15;\n    }\n\n    .w-daily-grid.w-daily-medium .w-day-icon {\n      width: 31px;\n      height: 26px;\n    }\n\n    .w-daily-grid.w-daily-medium .w-day-temps {\n      font-size: 22px;\n      line-height: 0.82;\n      gap: 3px;\n      transform: scaleX(0.92);\n    }\n\n    .w-daily-grid.w-daily-medium .w-day-low {\n      font-size: 20px;\n      line-height: 0.82;\n      margin-bottom: -2px;\n    }\n\n    /* Main Scrollable Content */\n    .content-scroll {\n      flex: 1;\n      padding: 14px 16px calc(94px + var(--safe-bottom));\n      display: flex;\n      flex-direction: column;\n      gap: 18px;\n    }\n\n    .section-group {\n      display: flex;\n      flex-direction: column;\n      gap: 8px;\n    }\n\n    .section-header {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      padding: 0 4px;\n    }\n\n    .section-label {\n      font-size: 12px;\n      font-weight: 700;\n      letter-spacing: 0.04em;\n      text-transform: uppercase;\n      color: var(--text-secondary);\n    }\n\n    .inspector-status {\n      font-size: 11.5px;\n      color: var(--text-tertiary);\n    }\n\n    .card {\n      background: var(--bg-card);\n      border-radius: var(--radius-card);\n      border: 1px solid var(--border-hairline);\n      box-shadow: var(--shadow-card);\n      overflow: hidden;\n    }\n\n    .row-item {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 13px 14px;\n      min-height: 52px;\n    }\n\n    .row-item + .row-item {\n      border-top: 1px solid var(--border-hairline);\n    }\n\n    .row-col {\n      display: flex;\n      flex-direction: column;\n      gap: 10px;\n      padding: 13px 14px;\n    }\n\n    .row-col + .row-item,\n    .row-item + .row-col,\n    .row-col + .row-col {\n      border-top: 1px solid var(--border-hairline);\n    }\n\n    .row-text {\n      display: flex;\n      flex-direction: column;\n      gap: 2px;\n      min-width: 0;\n    }\n\n    .row-title {\n      font-size: 14.5px;\n      font-weight: 600;\n      color: var(--text-primary);\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n\n    .row-sub {\n      font-size: 12px;\n      color: var(--text-secondary);\n      line-height: 1.4;\n      margin-top: 2px;\n    }\n\n    /* Full-width Segmented Control */\n    .seg-control {\n      display: grid;\n      background: var(--bg-subtle);\n      padding: 3px;\n      border-radius: var(--radius-pill);\n      gap: 3px;\n    }\n\n    .seg-control.cols-2 { grid-template-columns: repeat(2, 1fr); }\n    .seg-control.cols-3 { grid-template-columns: repeat(3, 1fr); }\n\n    .seg-btn {\n      border: none;\n      background: transparent;\n      color: var(--text-secondary);\n      font-size: 13px;\n      font-weight: 600;\n      min-height: 36px;\n      padding: 6px 8px;\n      border-radius: 9.5px;\n      cursor: pointer;\n      transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;\n    }\n\n    .seg-btn.active {\n      background: var(--bg-card);\n      color: var(--text-primary);\n      box-shadow: 0 1px 4px rgba(0, 0, 0, 0.10);\n    }\n\n    /* Slot Tabs */\n    .slot-tabs {\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      gap: 8px;\n      margin-bottom: 12px;\n    }\n\n    .slot-tab {\n      border: 1.5px solid var(--border-hairline);\n      background: var(--bg-subtle);\n      border-radius: 13px;\n      padding: 9px 11px;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      cursor: pointer;\n      text-align: left;\n      transition: border-color 0.16s ease, background 0.16s ease;\n    }\n\n    .slot-tab.active {\n      border-color: var(--accent);\n      background: var(--bg-card);\n    }\n\n    .slot-tab-left {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      min-width: 0;\n    }\n\n    .slot-dot {\n      width: 22px;\n      height: 22px;\n      border-radius: 7px;\n      border: 1px solid rgba(128, 128, 128, 0.25);\n      flex-shrink: 0;\n    }\n\n    .slot-info {\n      display: flex;\n      flex-direction: column;\n      min-width: 0;\n    }\n\n    .slot-name {\n      font-size: 12.5px;\n      font-weight: 700;\n      color: var(--text-primary);\n    }\n\n    .slot-val {\n      font-size: 11px;\n      color: var(--text-secondary);\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .live-dot {\n      font-size: 10px;\n      font-weight: 700;\n      padding: 2px 6px;\n      border-radius: 999px;\n      background: var(--accent-soft);\n      color: var(--accent);\n      flex-shrink: 0;\n    }\n\n    /* Swatch Header Meta Bar */\n    .swatch-meta-bar {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      margin-bottom: 8px;\n      padding: 0 2px;\n    }\n\n    .swatch-meta-slot {\n      font-size: 11.5px;\n      font-weight: 600;\n      color: var(--text-secondary);\n    }\n\n\n\n    /* 13-Theme Minimalist Horizontal Swatch Grid (2 Columns) */\n    .swatch-grid {\n      display: grid;\n      grid-template-columns: repeat(2, 1fr);\n      gap: 7px;\n    }\n\n    .swatch-card {\n      position: relative;\n      border-radius: 12px;\n      padding: 6px 11px;\n      height: 48px;\n      border: 1px solid rgba(128, 128, 128, 0.26);\n      box-shadow: inset 0 0 0 0.5px rgba(128, 128, 128, 0.12);\n      cursor: pointer;\n      display: flex;\n      flex-direction: row;\n      align-items: center;\n      justify-content: space-between;\n      gap: 9px;\n      text-align: left;\n      transition: transform 0.12s ease, box-shadow 0.16s ease, border-color 0.16s ease;\n    }\n\n    .swatch-card:active {\n      transform: scale(0.97);\n    }\n\n    .swatch-card.selected {\n      border-color: var(--accent);\n      box-shadow: 0 0 0 2px var(--accent);\n      z-index: 2;\n    }\n\n    .swatch-temp {\n      font-family: \"DIN Condensed\", \"Helvetica Neue\", \"Arial Narrow\", Impact, sans-serif;\n      font-size: 31px;\n      font-weight: 800;\n      line-height: 0.86;\n      letter-spacing: -0.03em;\n      transform: scaleX(0.84);\n      transform-origin: left center;\n      margin-right: -4px;\n      flex-shrink: 0;\n      display: inline-block;\n    }\n\n    .swatch-timeline {\n      flex: 1;\n      min-width: 0;\n      height: 12px;\n      border-radius: 999px;\n      overflow: hidden;\n      display: flex;\n      align-items: stretch;\n      box-shadow: inset 0 0 0 0.5px rgba(128, 128, 128, 0.22);\n    }\n\n    .swatch-tl-seg {\n      height: 100%;\n    }\n\n    .swatch-custom-badge {\n      font-family: ui-monospace, \"SF Mono\", Menlo, monospace;\n      font-size: 9px;\n      font-weight: 800;\n      letter-spacing: 0.03em;\n      line-height: 1;\n      padding: 3px 5px;\n      border-radius: 999px;\n      flex-shrink: 0;\n      border: 1px solid currentColor;\n      opacity: 0.86;\n    }\n\n    .swatch-check {\n      position: absolute;\n      top: -5px;\n      right: -5px;\n      width: 15px;\n      height: 15px;\n      border-radius: 999px;\n      display: flex;\n      align-items: center;\n      justify-content: center;\n      background: var(--accent);\n      color: #1C130C;\n      border: 1.5px solid var(--bg-card);\n      font-size: 9px;\n      font-weight: 900;\n      line-height: 1;\n      opacity: 0;\n      transform: scale(0.65);\n      pointer-events: none;\n      transition: opacity 0.15s ease, transform 0.15s ease;\n    }\n\n    .swatch-card.selected .swatch-check {\n      opacity: 1;\n      transform: scale(1);\n    }\n\n    /* Custom Color Panel */\n    .custom-panel {\n      margin-top: 8px;\n      padding: 9px 10px;\n      border-radius: 12px;\n      background: var(--bg-subtle);\n      display: flex;\n      flex-direction: column;\n      gap: 7px;\n    }\n\n    .custom-row {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n    }\n\n    .color-picker-wrap {\n      position: relative;\n      width: 38px;\n      height: 38px;\n      border-radius: 10px;\n      overflow: hidden;\n      border: 1.5px solid var(--border-strong);\n      flex-shrink: 0;\n    }\n\n    .color-picker-wrap input[type=\"color\"] {\n      position: absolute;\n      inset: -6px;\n      width: calc(100% + 12px);\n      height: calc(100% + 12px);\n      border: none;\n      padding: 0;\n      cursor: pointer;\n      background: transparent;\n    }\n\n    .hex-input {\n      flex: 1;\n      height: 38px;\n      border-radius: 10px;\n      border: 1.5px solid var(--border-hairline);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      padding: 0 11px;\n      font-family: ui-monospace, \"SF Mono\", Menlo, monospace;\n      font-size: 13.5px;\n      font-weight: 600;\n      text-transform: uppercase;\n      outline: none;\n    }\n\n    .hex-input:focus {\n      border-color: var(--accent);\n    }\n\n    .hex-input.invalid {\n      border-color: var(--danger);\n    }\n\n    .apply-hex-btn {\n      height: 38px;\n      padding: 0 12px;\n      border-radius: 10px;\n      border: none;\n      background: var(--btn-primary-bg);\n      color: var(--btn-primary-text);\n      font-size: 12.5px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n\n    .custom-quick-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      flex-wrap: wrap;\n    }\n\n    .quick-dots {\n      display: flex;\n      align-items: center;\n      gap: 6px;\n    }\n\n    .quick-dot {\n      width: 22px;\n      height: 22px;\n      border-radius: 999px;\n      border: 1.5px solid rgba(128, 128, 128, 0.3);\n      cursor: pointer;\n    }\n\n\n\n    /* iOS Toggle Switch */\n    .ios-switch {\n      position: relative;\n      width: 50px;\n      height: 30px;\n      flex-shrink: 0;\n      display: inline-block;\n    }\n\n    .ios-switch input {\n      opacity: 0;\n      width: 0;\n      height: 0;\n    }\n\n    .ios-slider {\n      position: absolute;\n      inset: 0;\n      background: var(--switch-off);\n      border-radius: 999px;\n      cursor: pointer;\n      transition: background 0.2s ease;\n    }\n\n    .ios-slider::before {\n      content: \"\";\n      position: absolute;\n      width: 24px;\n      height: 24px;\n      left: 3px;\n      top: 3px;\n      background: #FFFFFF;\n      border-radius: 999px;\n      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.18);\n      transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);\n    }\n\n    .ios-switch input:checked + .ios-slider {\n      background: var(--switch-on);\n    }\n\n    .ios-switch input:checked + .ios-slider::before {\n      transform: translateX(20px);\n    }\n\n    /* Action Rows */\n    .action-row-btn {\n      width: 100%;\n      border: none;\n      background: transparent;\n      color: var(--text-primary);\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 12px;\n      padding: 13px 14px;\n      min-height: 52px;\n      text-align: left;\n      cursor: pointer;\n      transition: background 0.15s ease;\n    }\n\n    .action-row-btn + .action-row-btn {\n      border-top: 1px solid var(--border-hairline);\n    }\n\n    .action-row-btn:active {\n      background: var(--bg-subtle);\n    }\n\n    .action-row-btn.danger .row-title {\n      color: var(--danger);\n    }\n\n    .chevron {\n      color: var(--text-tertiary);\n      font-size: 16px;\n      font-weight: 700;\n      flex-shrink: 0;\n    }\n\n    /* Inspector Drawer */\n    .inspector-body {\n      display: none;\n      border-top: 1px solid var(--border-hairline);\n      padding: 12px 14px;\n      background: var(--bg-subtle);\n    }\n\n    .inspector-body.open {\n      display: block;\n    }\n\n    .code-pre {\n      margin: 0;\n      padding: 10px;\n      border-radius: 10px;\n      background: var(--bg-card);\n      border: 1px solid var(--border-hairline);\n      font-family: ui-monospace, \"SF Mono\", Menlo, monospace;\n      font-size: 11px;\n      line-height: 1.45;\n      color: var(--text-primary);\n      overflow-x: auto;\n      max-height: 220px;\n    }\n\n    .inspector-actions {\n      display: flex;\n      justify-content: space-between;\n      align-items: center;\n      margin-bottom: 8px;\n      gap: 8px;\n    }\n\n    .small-btn {\n      border: 1px solid var(--border-strong);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      font-size: 11.5px;\n      font-weight: 600;\n      padding: 5px 10px;\n      border-radius: 8px;\n      cursor: pointer;\n    }\n    .small-btn.accent-btn {\n      background: var(--btn-dirty-bg);\n      color: var(--btn-dirty-text);\n      border-color: transparent;\n    }\n\n    /* Persistent Bottom Bar */\n    .bottom-bar {\n      position: fixed;\n      bottom: 0;\n      left: 50%;\n      transform: translateX(-50%);\n      width: 100%;\n      max-width: 440px;\n      z-index: 40;\n      background: var(--bg-card);\n      background: color-mix(in srgb, var(--bg-card) 92%, transparent);\n      backdrop-filter: blur(18px);\n      -webkit-backdrop-filter: blur(18px);\n      border-top: 1px solid var(--border-hairline);\n      box-shadow: var(--shadow-bar);\n      padding: 10px 16px calc(10px + var(--safe-bottom));\n      display: grid;\n      grid-template-columns: 1fr 1.15fr;\n      gap: 10px;\n    }\n\n    @media (min-width: 520px) {\n      .bottom-bar {\n        position: sticky;\n        left: auto;\n        transform: none;\n        max-width: none;\n      }\n    }\n\n    .bar-btn {\n      height: 46px;\n      border-radius: 14px;\n      font-size: 14px;\n      font-weight: 700;\n      cursor: pointer;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      transition: transform 0.12s ease, background 0.18s ease, color 0.18s ease;\n    }\n\n    .bar-btn:active {\n      transform: scale(0.97);\n    }\n\n    .bar-btn.secondary {\n      border: 1px solid var(--border-strong);\n      background: var(--bg-subtle);\n      color: var(--text-primary);\n    }\n\n    .bar-btn.primary {\n      border: none;\n      background: var(--btn-primary-bg);\n      color: var(--btn-primary-text);\n    }\n\n    .bar-btn.primary.dirty {\n      background: var(--btn-dirty-bg);\n      color: var(--btn-dirty-text);\n    }\n\n    /* Toast */\n    .toast {\n      position: fixed;\n      top: calc(16px + var(--safe-top));\n      left: 50%;\n      transform: translate(-50%, -20px);\n      z-index: 100;\n      background: var(--text-primary);\n      color: var(--bg-card);\n      padding: 9px 15px;\n      border-radius: 999px;\n      font-size: 12.5px;\n      font-weight: 600;\n      box-shadow: 0 10px 28px rgba(0, 0, 0, 0.24);\n      opacity: 0;\n      pointer-events: none;\n      transition: opacity 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);\n      max-width: 90vw;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n\n    .toast.show {\n      opacity: 1;\n      transform: translate(-50%, 0);\n    }\n\n    /* Modals */\n    .modal-backdrop {\n      position: fixed;\n      inset: 0;\n      z-index: 90;\n      background: rgba(0, 0, 0, 0.52);\n      backdrop-filter: blur(8px);\n      -webkit-backdrop-filter: blur(8px);\n      display: none;\n      align-items: center;\n      justify-content: center;\n      padding: 20px;\n    }\n\n    .modal-backdrop.open {\n      display: flex;\n    }\n\n    .modal-card {\n      width: 100%;\n      max-width: 340px;\n      background: var(--bg-card);\n      border-radius: 22px;\n      border: 1px solid var(--border-strong);\n      padding: 18px;\n      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.36);\n      display: flex;\n      flex-direction: column;\n      gap: 14px;\n    }\n\n    .modal-title {\n      font-size: 16px;\n      font-weight: 700;\n      margin: 0;\n    }\n\n    .modal-desc {\n      font-size: 13px;\n      color: var(--text-secondary);\n      margin: 0;\n      line-height: 1.45;\n    }\n\n    .modal-actions {\n      display: grid;\n      grid-template-columns: 1fr 1fr;\n      gap: 8px;\n    }\n\n    .native-preview-stage {\n      display: flex;\n      flex-direction: column;\n      align-items: center;\n      gap: 14px;\n      width: 100%;\n      max-width: 380px;\n    }\n\n    .native-preview-caption {\n      color: #FFFFFF;\n      font-size: 12.5px;\n      font-weight: 600;\n      opacity: 0.9;\n      text-align: center;\n    }\n\n    /* Route C: Onboarding Badge & QWeather Credentials Card */\n    .onboarding-sample-badge {\n      margin-top: 8px;\n      padding: 5px 10px;\n      border-radius: 999px;\n      background: rgba(245, 158, 11, 0.14);\n      border: 1px solid rgba(245, 158, 11, 0.32);\n      color: var(--text-primary);\n      font-size: 11.5px;\n      font-weight: 500;\n      text-align: center;\n      line-height: 1.35;\n    }\n    .cred-card.needs-attention {\n      border: 1.5px solid var(--accent, #D97706);\n      box-shadow: 0 4px 16px rgba(217, 119, 6, 0.12);\n    }\n    .cred-summary-row {\n      width: 100%;\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 10px;\n      padding: 13px 14px;\n      background: transparent;\n      border: none;\n      color: var(--text-primary);\n      cursor: pointer;\n      text-align: left;\n      font: inherit;\n    }\n    .cred-summary-left {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      min-width: 0;\n      flex: 1;\n    }\n    .cred-status-dot {\n      width: 8px;\n      height: 8px;\n      border-radius: 50%;\n      flex-shrink: 0;\n      background: #10B981;\n    }\n    .cred-status-dot.missing { background: #F59E0B; }\n    .cred-status-dot.invalid { background: #EF4444; }\n    .cred-summary-text {\n      font-size: 13px;\n      font-weight: 600;\n      white-space: nowrap;\n      overflow: hidden;\n      text-overflow: ellipsis;\n    }\n    .cred-summary-action {\n      font-size: 12px;\n      font-weight: 600;\n      color: var(--accent, #D97706);\n      flex-shrink: 0;\n    }\n    .cred-override-badge {\n      display: inline-block;\n      margin-left: 8px;\n      padding: 2px 7px;\n      border-radius: 999px;\n      background: rgba(59, 130, 246, 0.14);\n      color: #2563EB;\n      font-size: 10.5px;\n      font-weight: 600;\n      vertical-align: middle;\n    }\n    .cred-body {\n      display: none;\n      padding: 0 14px 14px;\n      border-top: 1px solid var(--border-hairline);\n    }\n    .cred-body.open { display: block; }\n    .cred-banner {\n      margin-top: 10px;\n      padding: 9px 11px;\n      border-radius: 10px;\n      font-size: 12px;\n      line-height: 1.45;\n    }\n    .cred-banner.error {\n      background: rgba(239, 68, 68, 0.12);\n      border: 1px solid rgba(239, 68, 68, 0.3);\n      color: #DC2626;\n    }\n    .cred-banner.info {\n      background: rgba(245, 158, 11, 0.12);\n      border: 1px solid rgba(245, 158, 11, 0.3);\n      color: var(--text-primary);\n    }\n    .cred-guide {\n      margin-top: 10px;\n      padding: 9px 11px;\n      border-radius: 10px;\n      background: var(--accent-soft);\n      border: 1px solid var(--accent);\n      font-size: 12px;\n      line-height: 1.5;\n    }\n    .cred-guide-title {\n      color: var(--accent);\n      font-weight: 700;\n      font-size: 12.5px;\n    }\n    .cred-guide-steps {\n      margin: 8px 0 8px 16px;\n      padding: 0;\n      color: var(--text-secondary);\n    }\n    .cred-guide-steps li { margin-bottom: 4px; }\n    .cred-guide-actions {\n      display: flex;\n      flex-wrap: wrap;\n      gap: 8px;\n      margin-top: 6px;\n    }\n    .cred-guide-notice {\n      margin-top: 8px;\n      font-size: 11px;\n      color: var(--text-secondary);\n      opacity: 0.85;\n    }\n    .cred-saved-box {\n      margin-top: 10px;\n      padding: 8px 10px;\n      border-radius: 10px;\n      border: 1px solid var(--border-hairline);\n      background: var(--bg-subtle);\n    }\n    .cred-saved-row {\n      display: flex;\n      align-items: center;\n      justify-content: space-between;\n      gap: 8px;\n      padding: 4px 0;\n    }\n    .cred-saved-row + .cred-saved-row {\n      border-top: 1px solid var(--border-hairline);\n      margin-top: 4px;\n      padding-top: 8px;\n    }\n    .cred-saved-meta {\n      min-width: 0;\n      flex: 1;\n    }\n    .cred-saved-label {\n      display: block;\n      font-size: 11px;\n      color: var(--text-secondary);\n      margin-bottom: 2px;\n    }\n    .cred-saved-value {\n      display: block;\n      font-size: 12.5px;\n      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n      color: var(--text-primary);\n      overflow: hidden;\n      text-overflow: ellipsis;\n      white-space: nowrap;\n    }\n    .cred-copy-btn {\n      flex: 0 0 auto;\n      height: 28px;\n      padding: 0 10px;\n      border-radius: 8px;\n      border: 1px solid var(--border-strong);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      font-size: 12px;\n      font-weight: 600;\n      cursor: pointer;\n    }\n    .cred-copy-btn:active {\n      opacity: 0.75;\n    }\n    .cred-field {\n      margin-top: 10px;\n    }\n    .cred-field-label {\n      display: block;\n      font-size: 12px;\n      font-weight: 600;\n      color: var(--text-secondary);\n      margin-bottom: 5px;\n    }\n    .cred-input {\n      width: 100%;\n      box-sizing: border-box;\n      height: 38px;\n      padding: 0 11px;\n      border-radius: 10px;\n      border: 1px solid var(--border-strong);\n      background: var(--bg-card);\n      color: var(--text-primary);\n      font-size: 13px;\n      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;\n      outline: none;\n    }\n    .cred-input:focus {\n      border-color: var(--accent);\n    }\n    .cred-actions-row {\n      display: flex;\n      align-items: center;\n      gap: 8px;\n      margin-top: 12px;\n    }\n    .cred-btn {\n      flex: 1;\n      display: inline-flex;\n      align-items: center;\n      justify-content: center;\n      gap: 6px;\n      height: 40px;\n      padding: 0 14px;\n      border-radius: 10px;\n      border: 1px solid var(--border-strong);\n      background: var(--bg-subtle);\n      color: var(--text-primary);\n      font-family: inherit;\n      font-size: 13.5px;\n      font-weight: 600;\n      line-height: 1;\n      white-space: nowrap;\n      cursor: pointer;\n    }\n    .cred-btn.primary {\n      background: var(--accent);\n      border-color: transparent;\n      color: #FFFFFF;\n    }\n    .cred-btn.danger {\n      flex: 0 0 auto;\n      min-width: 76px;\n      padding: 0 16px;\n      color: var(--danger);\n      border: 1px solid color-mix(in srgb, var(--danger) 32%, transparent);\n      background: var(--danger-soft);\n    }\n    .cred-btn.is-hidden {\n      display: none;\n    }\n    .cred-btn:disabled {\n      opacity: 0.6;\n      cursor: not-allowed;\n    }\n    .oss-footer-notice {\n      text-align: center;\n      font-size: 11px;\n      color: var(--text-secondary);\n      opacity: 0.72;\n      padding: 8px 0 18px;\n    }\n\n  </style>\n</head>\n<body>\n  <!-- Hidden SVG Filter for Paper Speckle Texture -->\n  <svg width=\"0\" height=\"0\" style=\"position:absolute;pointer-events:none;\" aria-hidden=\"true\">\n    <defs>\n      <filter id=\"paperGrainFilter\">\n        <feTurbulence type=\"fractalNoise\" baseFrequency=\"0.85\" numOctaves=\"3\" stitchTiles=\"stitch\" />\n        <feColorMatrix type=\"saturate\" values=\"0\" />\n      </filter>\n    </defs>\n  </svg>\n\n  <div class=\"app-shell\">\n    <!-- L0: Sticky & Collapsible Live Widget Preview Stage -->\n    <header class=\"stage-wrapper\" id=\"stageWrapper\">\n      <div class=\"stage-topbar\">\n        <div class=\"stage-title-group\">\n          <div class=\"stage-title\">\n            <span>天气设置</span>\n          </div>\n        </div>\n        <div class=\"stage-controls\">\n          <button class=\"icon-pill-btn\" id=\"toggleUiThemeBtn\" type=\"button\" title=\"切换设置页明暗\">\n            <span id=\"uiThemeLabel\">自动</span>\n          </button>\n          <button class=\"icon-pill-btn\" id=\"collapseStageBtn\" type=\"button\">收起</button>\n        </div>\n      </div>\n\n      <div class=\"stage-body\">\n        <div class=\"stage-canvas-row\">\n          <div class=\"widget-frame size-medium\" id=\"liveWidget\">\n            <svg class=\"widget-grain enabled\" id=\"widgetGrain\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"none\">\n              <rect width=\"100%\" height=\"100%\" filter=\"url(#paperGrainFilter)\" />\n            </svg>\n            <div class=\"widget-mac-guide\" id=\"widgetMacGuide\"></div>\n            <div class=\"widget-inner\" id=\"widgetInner\"></div>\n          </div>\n        </div>\n\n        <div class=\"size-switcher-row\">\n          <div class=\"mini-seg\" role=\"tablist\" aria-label=\"小组件尺寸\">\n            <button type=\"button\" data-size=\"small\">小号</button>\n            <button type=\"button\" data-size=\"medium\" class=\"active\">中号</button>\n            <button type=\"button\" data-size=\"large\">大号</button>\n          </div>\n          <button type=\"button\" class=\"sim-env-btn\" id=\"simSystemBtn\">\n            <span>模拟系统:</span>\n            <strong id=\"simSystemLabel\">浅色</strong>\n          </button>\n        </div>\n        <div class=\"onboarding-sample-badge\" id=\"onboardingSampleBadge\" style=\"display:none;\">当前为示例天气 · 完成下方配置后自动切换真实数据</div>\n      </div>\n    </header>\n\n    <!-- Main Settings Scroll Area -->\n    <main class=\"content-scroll\">\n      <!-- L0.5: QWeather Credentials Onboarding & Management -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">和风天气配置<span class=\"cred-override-badge\" id=\"credOverrideBadge\" style=\"display:none;\">当前由小组件参数覆盖</span></span>\n        </div>\n\n        <div class=\"card cred-card\" id=\"credCard\">\n          <button type=\"button\" class=\"cred-summary-row\" id=\"credSummaryBtn\" aria-expanded=\"false\">\n            <div class=\"cred-summary-left\">\n              <span class=\"cred-status-dot\" id=\"credStatusDot\"></span>\n              <span class=\"cred-summary-text\" id=\"credSummaryText\">未配置和风凭据</span>\n            </div>\n            <span class=\"cred-summary-action\" id=\"credSummaryAction\">展开 ▾</span>\n          </button>\n\n          <div class=\"cred-body\" id=\"credBody\">\n            <div class=\"cred-banner error\" id=\"credErrorBanner\" style=\"display:none;\"></div>\n            <div class=\"cred-banner info\" id=\"credInfoBanner\" style=\"display:none;\"></div>\n\n            <div class=\"cred-guide\" id=\"credGuide\">\n              <div class=\"cred-guide-title\">如何免费获取 Host 与 Key？（3 步搞定）</div>\n              <ol class=\"cred-guide-steps\">\n                <li>打开和风控制台，在「设置 → 开发者信息」复制专属 API Host（<code>*.qweatherapi.com</code>）。</li>\n                <li>在「项目管理 → 创建凭据」选择 API KEY，复制密钥并保存。</li>\n                <li>回到本页粘贴测试并保存即可（首次配置可先看下方操作步骤）。</li>\n              </ol>\n              <div class=\"cred-guide-actions\">\n                <button type=\"button\" class=\"small-btn accent-btn\" id=\"btnOpenGuide\">获取操作步骤 ↗</button>\n                <button type=\"button\" class=\"small-btn\" id=\"btnOpenConsole\">打开和风控制台 ↗</button>\n                <button type=\"button\" class=\"small-btn\" id=\"btnOpenDocs\">查看官方文档</button>\n              </div>\n              <div class=\"cred-guide-notice\">Interesting Weather · 免费开源 iOS 桌面天气小组件 · 严禁倒卖（小红书：佚名农夫）</div>\n            </div>\n\n            <div class=\"cred-field\">\n              <span class=\"cred-field-label\">认证方式</span>\n              <div class=\"seg-control cols-2\" id=\"credAuthTypeSeg\">\n                <button type=\"button\" class=\"seg-btn active\" data-val=\"key\">API Key</button>\n                <button type=\"button\" class=\"seg-btn\" data-val=\"token\">JWT Token</button>\n              </div>\n            </div>\n\n            <div class=\"cred-saved-box\" id=\"credSavedBox\" style=\"display:none;\">\n              <div class=\"cred-saved-row\">\n                <div class=\"cred-saved-meta\">\n                  <span class=\"cred-saved-label\">当前已保存 API Host</span>\n                  <span class=\"cred-saved-value\" id=\"credSavedHostMask\">****************</span>\n                </div>\n                <button type=\"button\" class=\"cred-copy-btn\" id=\"btnCopyCredHost\">复制 Host</button>\n              </div>\n              <div class=\"cred-saved-row\">\n                <div class=\"cred-saved-meta\">\n                  <span class=\"cred-saved-label\" id=\"credSavedSecretLabel\">当前已保存 API Key</span>\n                  <span class=\"cred-saved-value\" id=\"credSavedSecretMask\">****************</span>\n                </div>\n                <button type=\"button\" class=\"cred-copy-btn\" id=\"btnCopyCredSecret\">复制 Key</button>\n              </div>\n            </div>\n\n            <div class=\"cred-field\">\n              <label class=\"cred-field-label\" for=\"credHostInput\">API Host（专属域名）</label>\n              <input type=\"text\" class=\"cred-input\" id=\"credHostInput\" autocomplete=\"off\" autocorrect=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\"粘贴专属 API Host（*.qweatherapi.com）\" />\n            </div>\n\n            <div class=\"cred-field\">\n              <label class=\"cred-field-label\" for=\"credSecretInput\" id=\"credSecretLabel\">API Key</label>\n              <input type=\"text\" class=\"cred-input\" id=\"credSecretInput\" autocomplete=\"off\" autocorrect=\"off\" autocapitalize=\"off\" spellcheck=\"false\" placeholder=\"粘贴 32 位 API Key\" />\n            </div>\n\n            <div class=\"cred-actions-row\">\n              <button type=\"button\" class=\"cred-btn primary\" id=\"btnTestSaveCred\">测试并保存</button>\n              <button type=\"button\" class=\"cred-btn danger is-hidden\" id=\"btnClearCred\">清除</button>\n            </div>\n          </div>\n        </div>\n      </section>\n\n      <!-- L1: Appearance & Palette -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">主题</span>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">外观模式</div>\n            </div>\n            <div class=\"seg-control cols-3\" id=\"appearanceSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"system\">跟随系统</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"light\">始终浅色</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"dark\">始终深色</button>\n            </div>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"slot-tabs\">\n              <button type=\"button\" class=\"slot-tab active\" data-slot=\"light\" id=\"slotTabLight\">\n                <div class=\"slot-tab-left\">\n                  <span class=\"slot-dot\" id=\"slotDotLight\"></span>\n                  <div class=\"slot-info\">\n                    <span class=\"slot-name\">浅色槽位</span>\n                    <span class=\"slot-val\" id=\"slotValLight\">暖阳黄</span>\n                  </div>\n                </div>\n                <span class=\"live-dot\" id=\"liveDotLight\">生效</span>\n              </button>\n              <button type=\"button\" class=\"slot-tab\" data-slot=\"dark\" id=\"slotTabDark\">\n                <div class=\"slot-tab-left\">\n                  <span class=\"slot-dot\" id=\"slotDotDark\"></span>\n                  <div class=\"slot-info\">\n                    <span class=\"slot-name\">深色槽位</span>\n                    <span class=\"slot-val\" id=\"slotValDark\">深灰夜色</span>\n                  </div>\n                </div>\n                <span class=\"live-dot\" id=\"liveDotDark\" style=\"display:none;\">生效</span>\n              </button>\n            </div>\n\n            <div class=\"swatch-meta-bar\">\n              <span class=\"swatch-meta-slot\" id=\"swatchMetaSlot\">浅色 · 暖阳黄</span>\n            </div>\n\n            <div class=\"swatch-grid\" id=\"swatchGrid\"></div>\n\n            <div class=\"custom-panel\">\n              <div class=\"custom-row\">\n                <label class=\"color-picker-wrap\" title=\"选择自定义背景色\">\n                  <input type=\"color\" id=\"customColorPicker\" value=\"#3A5A40\" />\n                </label>\n                <input type=\"text\" class=\"hex-input\" id=\"customHexInput\" value=\"#3A5A40\" maxlength=\"7\" placeholder=\"#RRGGBB\" aria-label=\"自定义 HEX 色值\" />\n                <button type=\"button\" class=\"apply-hex-btn\" id=\"applyCustomBtn\">应用</button>\n              </div>\n              <div class=\"custom-quick-row\">\n                <div class=\"quick-dots\" id=\"quickDots\"></div>\n              </div>\n            </div>\n          </div>\n\n          <div class=\"row-item\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">纸感斑点纹理</div>\n            </div>\n            <label class=\"ios-switch\">\n              <input type=\"checkbox\" id=\"toggleSpeckle\" />\n              <span class=\"ios-slider\"></span>\n            </label>\n          </div>\n\n          <div class=\"row-item\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">Mac 桌面适配</div>\n            </div>\n            <label class=\"ios-switch\">\n              <input type=\"checkbox\" id=\"toggleMac\" />\n              <span class=\"ios-slider\"></span>\n            </label>\n          </div>\n        </div>\n      </section>\n\n      <!-- L2: Display & Data Preferences -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">显示</span>\n        </div>\n\n        <div class=\"card\">\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">中尺寸显示模式</div>\n              <div class=\"row-sub\">桌面参数填写 daily / overview 可单独覆盖此设置</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"mediumModeSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"overview\">今日概览</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"daily\">一周预报</button>\n            </div>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">温度单位</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"tempUnitSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"C\">℃</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"F\">℉</button>\n            </div>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">定位</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"granularitySeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"district\">区县</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"city\">市</button>\n            </div>\n          </div>\n\n          <div class=\"row-item\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">地名后缀</div>\n            </div>\n            <label class=\"ios-switch\">\n              <input type=\"checkbox\" id=\"toggleSuffix\" />\n              <span class=\"ios-slider\"></span>\n            </label>\n          </div>\n\n          <div class=\"row-col\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">缓存策略</div>\n            </div>\n            <div class=\"seg-control cols-2\" id=\"cacheModeSeg\">\n              <button type=\"button\" class=\"seg-btn\" data-val=\"minutes\">20 分钟</button>\n              <button type=\"button\" class=\"seg-btn\" data-val=\"hourly\">整点</button>\n            </div>\n          </div>\n        </div>\n      </section>\n\n      <!-- L3: Maintenance & Diagnostics -->\n      <section class=\"section-group\">\n        <div class=\"section-header\">\n          <span class=\"section-label\">操作</span>\n        </div>\n\n        <div class=\"card\">\n          <button type=\"button\" class=\"action-row-btn\" id=\"btnRefreshPreview\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">立即刷新并预览</div>\n            </div>\n            <span class=\"chevron\">›</span>\n          </button>\n\n          <button type=\"button\" class=\"action-row-btn\" id=\"btnClearCache\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">清除缓存并强制刷新</div>\n            </div>\n            <span class=\"chevron\">›</span>\n          </button>\n\n          <button type=\"button\" class=\"action-row-btn danger\" id=\"btnResetDefaults\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">恢复默认设置</div>\n            </div>\n            <span class=\"chevron\">›</span>\n          </button>\n\n          <button type=\"button\" class=\"action-row-btn\" id=\"btnToggleInspector\">\n            <div class=\"row-text\">\n              <div class=\"row-title\">JSON 状态与 Bridge 调试器</div>\n            </div>\n            <span class=\"chevron\" id=\"inspectorChevron\">▾</span>\n          </button>\n\n          <div class=\"inspector-body\" id=\"inspectorBody\">\n            <div class=\"inspector-actions\">\n              <span class=\"inspector-status\" id=\"dirtyStatusMeta\">未修改</span>\n              <button type=\"button\" class=\"small-btn\" id=\"btnCopyJson\">复制 JSON</button>\n            </div>\n            <pre class=\"code-pre\" id=\"jsonPreview\"></pre>\n          </div>\n        </div>\n      </section>\n      <div class=\"oss-footer-notice\">免费开源项目 · 严禁倒卖商用</div>\n    </main>\n\n    <!-- L4: Persistent Bottom Action Bar -->\n    <footer class=\"bottom-bar\">\n      <button type=\"button\" class=\"bar-btn secondary\" id=\"btnNativePreview\">全尺寸原生预览</button>\n      <button type=\"button\" class=\"bar-btn primary\" id=\"btnSaveDone\">完成</button>\n    </footer>\n  </div>\n\n  <!-- Toast Notification -->\n  <div class=\"toast\" id=\"toast\" role=\"status\" aria-live=\"polite\"></div>\n\n  <!-- Reset Confirmation Modal -->\n  <div class=\"modal-backdrop\" id=\"resetModal\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"modal-card\">\n      <h3 class=\"modal-title\">恢复默认设置？</h3>\n      <p class=\"modal-desc\">将把外观模式、浅/深色主题、纸感纹理、Mac 适配、中尺寸显示模式、温度单位、定位格式与缓存策略全部重置为默认值。</p>\n      <div class=\"modal-actions\">\n        <button type=\"button\" class=\"bar-btn secondary\" id=\"cancelResetBtn\" style=\"height:40px;font-size:13.5px;\">取消</button>\n        <button type=\"button\" class=\"bar-btn primary\" id=\"confirmResetBtn\" style=\"height:40px;font-size:13.5px;background:var(--danger);color:#FFF;\">确认重置</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Clear Credentials Confirmation Modal -->\n  <div class=\"modal-backdrop\" id=\"clearCredModal\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"modal-card\">\n      <h3 class=\"modal-title\">清除本地保存的和风凭据？</h3>\n      <p class=\"modal-desc\">将从本机 Keychain 移除已保存的 API Host 与密钥；不会影响你的主题、单位与外观偏好设置。</p>\n      <div class=\"modal-actions\">\n        <button type=\"button\" class=\"bar-btn secondary\" id=\"cancelClearCredBtn\" style=\"height:40px;font-size:13.5px;\">取消</button>\n        <button type=\"button\" class=\"bar-btn primary\" id=\"confirmClearCredBtn\" style=\"height:40px;font-size:13.5px;background:var(--danger);color:#FFF;\">确认清除</button>\n      </div>\n    </div>\n  </div>\n\n  <!-- Full-Size Native Preview Simulation Modal -->\n  <div class=\"modal-backdrop\" id=\"nativePreviewModal\" role=\"dialog\" aria-modal=\"true\">\n    <div class=\"native-preview-stage\">\n      <div class=\"native-preview-caption\" id=\"nativePreviewCaption\">模拟 Scriptable 原生全尺寸预览</div>\n      <div id=\"nativePreviewMount\"></div>\n      <button type=\"button\" class=\"bar-btn primary\" id=\"closeNativePreviewBtn\" style=\"width:180px;height:42px;\">关闭预览</button>\n    </div>\n  </div>\n\n  <script>window.__INITIAL_STATE__ = [/*__WEATHER_INITIAL_STATE__*/][0] || {};</script>\n  <script>\n    (function () {\n      \"use strict\";\n\n      /* 1. Initial State from Native Bridge */\n      var INIT = (window.__INITIAL_STATE__ && typeof window.__INITIAL_STATE__ === \"object\")\n        ? window.__INITIAL_STATE__\n        : {};\n      var META = (INIT.meta && typeof INIT.meta === \"object\") ? INIT.meta : {};\n      var credentialState = Object.assign({\n        configured: false,\n        authStatus: \"missing\",\n        authErrorMessage: \"\",\n        source: \"none\",\n        overriddenByWidgetParam: false,\n        hasSavedInKeychain: false,\n        authType: \"key\",\n        hostMasked: \"\",\n        credentialMasked: \"\",\n        isLegacyHost: false,\n        updatedAt: \"\"\n      }, (INIT.credentialState && typeof INIT.credentialState === \"object\") ? INIT.credentialState : {});\n      var onboardingMode = Boolean(INIT.onboardingMode);\n      var credUi = {\n        expanded: onboardingMode || !credentialState.configured || credentialState.authStatus === \"invalid\",\n        authType: credentialState.authType === \"token\" ? \"token\" : \"key\",\n        testing: false,\n        infoMessage: \"\",\n        errorMessage: credentialState.authStatus === \"invalid\" ? (credentialState.authErrorMessage || \"\") : \"\"\n      };\n      window.__SCRIPTABLE_BRIDGE_ENABLED__ = Boolean(INIT.bridgeEnabled);\n\n      /* 2. Default Settings (1:1 parity with core widget) */\n      var DEFAULT_USER_SETTINGS = {\n        appearanceMode: \"system\",\n        lightThemeId: \"amber\",\n        customBgHex: \"\",\n        darkThemeId: \"dark\",\n        customDarkBgHex: \"\",\n        enableSpeckleTexture: true,\n        macContinuityMode: false,\n        mediumMode: \"overview\",\n        cacheMode: \"minutes\",\n        tempUnit: \"C\",\n        locationGranularity: \"district\",\n        showLocationSuffix: false\n      };\n\n      /* 3. Fallback 13 THEME_PRESETS (overridden by INIT.themePresets single source of truth) */\n      var FALLBACK_PRESETS = [\n        {\n          id: \"amber\", label: \"暖阳黄\", isDark: false,\n          bgHex: \"#FCB200\", tempAccent: \"#1C130C\", textPrimary: \"#1C130C\", textSecondary: \"#AF7A10\",\n          timelineBase: \"#AB6201\", timelineRain: \"#39AEE8\", timelineNight: \"#393939\", timelineNightText: \"#FEFFF8\",\n          timelineNightDark: \"#1E160E\", timelineNightLight: \"#4A423B\", timelineDayDark: \"#8E4E00\", timelineDayLight: \"#B77712\",\n          iconCloudHex: \"#1D0B00\", iconCloudSecondaryHex: \"#5A3306\", iconSunHex: \"#FEFFF8\", iconRainHex: \"#3FC4FF\"\n        },\n        {\n          id: \"crane\", label: \"丹顶鹤\", isDark: false,\n          bgHex: \"#FFFFFF\", tempAccent: \"#C92A2A\", textPrimary: \"#18181A\", textSecondary: \"#686C73\",\n          timelineBase: \"#D9DDE3\", timelineRain: \"#3A8EBF\", timelineNight: \"#1C1D21\", timelineNightText: \"#FFFFFF\",\n          timelineNightDark: \"#111215\", timelineNightLight: \"#34363D\", timelineDayDark: \"#C4C9D2\", timelineDayLight: \"#D2D8E0\",\n          iconCloudHex: \"#18181A\", iconCloudSecondaryHex: \"#80858E\", iconSunHex: \"#C92A2A\", iconRainHex: \"#2E7DAE\"\n        },\n        {\n          id: \"washi\", label: \"宣纸墨韵\", isDark: false,\n          bgHex: \"#F2ECE1\", tempAccent: \"#B83B28\", textPrimary: \"#24211E\", textSecondary: \"#736B60\",\n          timelineBase: \"#DDD4C3\", timelineRain: \"#6BA2C7\", timelineNight: \"#2C2926\", timelineNightText: \"#F5F0E6\",\n          timelineNightDark: \"#1D1B19\", timelineNightLight: \"#4C4742\", timelineDayDark: \"#C5B9A4\", timelineDayLight: \"#CFC3AE\",\n          iconCloudHex: \"#2B2723\", iconCloudSecondaryHex: \"#877E72\", iconSunHex: \"#D4522E\", iconRainHex: \"#357CA5\"\n        },\n        {\n          id: \"gray\", label: \"极简雾灰\", isDark: false,\n          bgHex: \"#E3E3E3\", tempAccent: \"#3D3D3D\", textPrimary: \"#3D3D3D\", textSecondary: \"#8C8C8C\",\n          timelineBase: \"#C9C9C9\", timelineRain: \"#6DA9D6\", timelineNight: \"#4A4A4A\", timelineNightText: \"#F5F5F5\",\n          timelineNightDark: \"#2E2E2E\", timelineNightLight: \"#727272\", timelineDayDark: \"#6E6E6E\", timelineDayLight: \"#B3B3B3\",\n          iconCloudHex: \"#3D3D3D\", iconCloudSecondaryHex: \"#7A7A7A\", iconSunHex: \"#A5A5A5\", iconRainHex: \"#949494\"\n        },\n        {\n          id: \"matcha\", label: \"青岚抹茶\", isDark: false,\n          bgHex: \"#C7D3BE\", tempAccent: \"#1D2C1F\", textPrimary: \"#1D2C1F\", textSecondary: \"#4D614F\",\n          timelineBase: \"#A4B599\", timelineRain: \"#58A4C8\", timelineNight: \"#2C3B30\", timelineNightText: \"#F4F7F0\",\n          timelineNightDark: \"#1E2B22\", timelineNightLight: \"#435648\", timelineDayDark: \"#889C7C\", timelineDayLight: \"#9BB08D\",\n          iconCloudHex: \"#223325\", iconCloudSecondaryHex: \"#607562\", iconSunHex: \"#D47E16\", iconRainHex: \"#267BA8\"\n        },\n        {\n          id: \"glacier\", label: \"北欧冰雾\", isDark: false,\n          bgHex: \"#CBDCE6\", tempAccent: \"#152A3B\", textPrimary: \"#152A3B\", textSecondary: \"#496578\",\n          timelineBase: \"#A4C0D1\", timelineRain: \"#55A5D6\", timelineNight: \"#1F3648\", timelineNightText: \"#F0F6FA\",\n          timelineNightDark: \"#132433\", timelineNightLight: \"#35536B\", timelineDayDark: \"#83A7BE\", timelineDayLight: \"#9AB8CB\",\n          iconCloudHex: \"#1B3447\", iconCloudSecondaryHex: \"#628299\", iconSunHex: \"#D47C15\", iconRainHex: \"#1D77B0\"\n        },\n        {\n          id: \"sakura\", label: \"暮樱烟粉\", isDark: false,\n          bgHex: \"#E5CDD0\", tempAccent: \"#3A1E28\", textPrimary: \"#3A1E28\", textSecondary: \"#78535E\",\n          timelineBase: \"#CCAAB0\", timelineRain: \"#689EC7\", timelineNight: \"#3D242E\", timelineNightText: \"#FBF2F4\",\n          timelineNightDark: \"#29161E\", timelineNightLight: \"#5B3B48\", timelineDayDark: \"#B38B93\", timelineDayLight: \"#C6A4AA\",\n          iconCloudHex: \"#42232F\", iconCloudSecondaryHex: \"#8F6A76\", iconSunHex: \"#C8661B\", iconRainHex: \"#3176A3\"\n        },\n        {\n          id: \"terracotta\", label: \"落日陶土\", isDark: true,\n          bgHex: \"#9C3F29\", tempAccent: \"#FDE3A0\", textPrimary: \"#FFF8EE\", textSecondary: \"#F0C8B6\",\n          timelineBase: \"#7B2F1D\", timelineRain: \"#2A78A0\", timelineNight: \"#381D17\", timelineNightText: \"#FFF8EE\",\n          timelineNightDark: \"#24110D\", timelineNightLight: \"#542E25\", timelineDayDark: \"#561E11\", timelineDayLight: \"#732B1A\",\n          iconCloudHex: \"#FFF6EA\", iconCloudSecondaryHex: \"#DDA894\", iconSunHex: \"#FAD85E\", iconRainHex: \"#72D2F7\"\n        },\n        {\n          id: \"burgundy\", label: \"微醺酒红\", isDark: true,\n          bgHex: \"#52202B\", tempAccent: \"#F5C97B\", textPrimary: \"#FAF2EE\", textSecondary: \"#BE929B\",\n          timelineBase: \"#6E2C3B\", timelineRain: \"#2C759E\", timelineNight: \"#301219\", timelineNightText: \"#FAF2EE\",\n          timelineNightDark: \"#0E0306\", timelineNightLight: \"#1B070C\", timelineDayDark: \"#7D3546\", timelineDayLight: \"#A85266\",\n          iconCloudHex: \"#F7ECE8\", iconCloudSecondaryHex: \"#C497A0\", iconSunHex: \"#F7CC6B\", iconRainHex: \"#64C6F2\"\n        },\n        {\n          id: \"espresso\", label: \"焙茶摩卡\", isDark: true,\n          bgHex: \"#3B312B\", tempAccent: \"#F4A950\", textPrimary: \"#F7F1E8\", textSecondary: \"#AB9C90\",\n          timelineBase: \"#574437\", timelineRain: \"#2D7FA8\", timelineNight: \"#241D19\", timelineNightText: \"#F7F1E8\",\n          timelineNightDark: \"#0B0806\", timelineNightLight: \"#181310\", timelineDayDark: \"#634C3E\", timelineDayLight: \"#8F705C\",\n          iconCloudHex: \"#F4ECE2\", iconCloudSecondaryHex: \"#B5A395\", iconSunHex: \"#F5B749\", iconRainHex: \"#5EC2EE\"\n        },\n        {\n          id: \"pine\", label: \"松烟黛绿\", isDark: true,\n          bgHex: \"#1E3A30\", tempAccent: \"#EBD078\", textPrimary: \"#F2F5F0\", textSecondary: \"#8AA89B\",\n          timelineBase: \"#284F41\", timelineRain: \"#287BA3\", timelineNight: \"#13261F\", timelineNightText: \"#EBF2EC\",\n          timelineNightDark: \"#050D0A\", timelineNightLight: \"#0C1A15\", timelineDayDark: \"#305E4E\", timelineDayLight: \"#4D8572\",\n          iconCloudHex: \"#EEF4EE\", iconCloudSecondaryHex: \"#90AFA1\", iconSunHex: \"#F2CE5B\", iconRainHex: \"#5CC4F0\"\n        },\n        {\n          id: \"blue\", label: \"深海藏青\", isDark: true,\n          bgHex: \"#204680\", tempAccent: \"#F8E060\", textPrimary: \"#FCFCFC\", textSecondary: \"#889DBB\",\n          timelineBase: \"#1A3C70\", timelineRain: \"#39AEE8\", timelineNight: \"#143060\", timelineNightText: \"#FCFCFC\",\n          timelineNightDark: \"#0B1C3A\", timelineNightLight: \"#122B54\", timelineDayDark: \"#3B65A6\", timelineDayLight: \"#658FD1\",\n          iconCloudHex: \"#FCFCFC\", iconCloudSecondaryHex: \"#B8C9E1\", iconSunHex: \"#F8E060\", iconRainHex: \"#3FC4FF\"\n        },\n        {\n          id: \"dark\", label: \"深灰夜色\", isDark: true,\n          bgHex: \"#2E3238\", tempAccent: \"#FFC21A\", textPrimary: \"#F4F6F8\", textSecondary: \"#8B9098\",\n          timelineBase: \"#945400\", timelineRain: \"#39AEE8\", timelineNight: \"#3A3F47\", timelineNightText: \"#FEFFF8\",\n          timelineNightDark: \"#4B515B\", timelineNightLight: \"#767F8D\", timelineDayDark: \"#7A4500\", timelineDayLight: \"#A8670E\",\n          iconCloudHex: \"#FCB200\", iconCloudSecondaryHex: \"#9C6A00\", iconSunHex: \"#FEFFF8\", iconRainHex: \"#39AEE8\"\n        }\n      ];\n\n      function normalizePreset(p) {\n        var bg = p.bgHex || p.bg || \"#FCB200\";\n        var label = p.label || p.name || p.id || \"\";\n        return {\n          id: p.id,\n          label: label,\n          name: label,\n          isDark: Boolean(p.isDark),\n          bgHex: bg,\n          bg: bg,\n          tempAccent: p.tempAccent,\n          textPrimary: p.textPrimary,\n          textSecondary: p.textSecondary,\n          timelineBase: p.timelineBase,\n          timelineRain: p.timelineRain,\n          timelineNight: p.timelineNight,\n          timelineNightText: p.timelineNightText,\n          timelineNightDark: p.timelineNightDark,\n          timelineNightLight: p.timelineNightLight,\n          timelineDayDark: p.timelineDayDark,\n          timelineDayLight: p.timelineDayLight,\n          iconCloudHex: p.iconCloudHex || p.iconCloud,\n          iconCloudSecondaryHex: p.iconCloudSecondaryHex || p.iconCloudSec,\n          iconSunHex: p.iconSunHex || p.iconSun,\n          iconRainHex: p.iconRainHex || p.iconRain,\n          iconCloud: p.iconCloudHex || p.iconCloud,\n          iconCloudSec: p.iconCloudSecondaryHex || p.iconCloudSec,\n          iconSun: p.iconSunHex || p.iconSun,\n          iconRain: p.iconRainHex || p.iconRain\n        };\n      }\n\n      var THEME_PRESETS = {};\n      var PRESET_ORDER = [];\n      var rawPresets = (Array.isArray(INIT.themePresets) && INIT.themePresets.length > 0)\n        ? INIT.themePresets\n        : FALLBACK_PRESETS;\n      for (var pi = 0; pi < rawPresets.length; pi++) {\n        var normP = normalizePreset(rawPresets[pi]);\n        if (normP && normP.id) {\n          THEME_PRESETS[normP.id] = normP;\n          PRESET_ORDER.push(normP.id);\n        }\n      }\n\n      var QUICK_CUSTOM_HEX = [\"#3A5A40\", \"#1D3557\", \"#B56576\", \"#D4A373\", \"#2B2D42\", \"#E9D8A6\"];\n\n      /* 4. HTML Escape & String Utilities */\n      function escapeHtml(str) {\n        return String(str === undefined || str === null ? \"\" : str)\n          .replace(/&/g, \"&amp;\")\n          .replace(/</g, \"&lt;\")\n          .replace(/>/g, \"&gt;\")\n          .replace(/\"/g, \"&quot;\")\n          .replace(/'/g, \"&#39;\");\n      }\n\n      function stripLocationSuffix(name) {\n        var s = String(name || \"\").trim();\n        if (!s) return \"\";\n        if (s.length > 5 && /特别行政区$/.test(s)) {\n          return s.replace(/特别行政区$/, \"\");\n        }\n        if (/新区$/.test(s)) {\n          return s;\n        }\n        if (s.length > 2 && /[市区县]$/.test(s)) {\n          return s.slice(0, -1);\n        }\n        return s;\n      }\n\n      /* 5. Color Math & buildCustomTheme (1:1 parity with core widget) */\n      function normalizeHex(raw) {\n        if (typeof raw !== \"string\") return \"\";\n        var trimmed = raw.trim();\n        if (!trimmed) return \"\";\n        var match = trimmed.match(/^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/);\n        if (!match) return \"\";\n        var hex = match[1].toUpperCase();\n        if (hex.length === 3) {\n          hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];\n        }\n        return \"#\" + hex;\n      }\n\n      function hexToRgb(hex) {\n        var clean = normalizeHex(hex).slice(1);\n        var intVal = parseInt(clean, 16);\n        return {\n          r: (intVal >> 16) & 255,\n          g: (intVal >> 8) & 255,\n          b: intVal & 255\n        };\n      }\n\n      function rgbToHex(r, g, b) {\n        function ch(v) {\n          var n = Math.max(0, Math.min(255, Math.round(v)));\n          return (n < 16 ? \"0\" : \"\") + n.toString(16).toUpperCase();\n        }\n        return \"#\" + ch(r) + ch(g) + ch(b);\n      }\n\n      function blendHex(hexA, hexB, t) {\n        var a = hexToRgb(hexA);\n        var b = hexToRgb(hexB);\n        var ratio = Math.max(0, Math.min(1, Number(t) || 0));\n        return rgbToHex(\n          a.r + (b.r - a.r) * ratio,\n          a.g + (b.g - a.g) * ratio,\n          a.b + (b.b - a.b) * ratio\n        );\n      }\n\n      function relativeLuminance(hex) {\n        var norm = normalizeHex(hex);\n        if (!norm) return 0;\n        var rgb = hexToRgb(norm);\n        function toLinear(c) {\n          var s = c / 255;\n          return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);\n        }\n        return 0.2126 * toLinear(rgb.r) + 0.7152 * toLinear(rgb.g) + 0.0722 * toLinear(rgb.b);\n      }\n\n      function contrastRatio(hexA, hexB) {\n        var ya = relativeLuminance(hexA);\n        var yb = relativeLuminance(hexB);\n        var lighter = Math.max(ya, yb);\n        var darker = Math.min(ya, yb);\n        return (lighter + 0.05) / (darker + 0.05);\n      }\n\n      function rgbDistance(hexA, hexB) {\n        var normA = normalizeHex(hexA);\n        var normB = normalizeHex(hexB);\n        if (!normA || !normB) return 0;\n        var a = hexToRgb(normA);\n        var b = hexToRgb(normB);\n        var dr = a.r - b.r;\n        var dg = a.g - b.g;\n        var db = a.b - b.b;\n        return Math.sqrt(dr * dr + dg * dg + db * db);\n      }\n\n      function ensureHexMinContrast(hex, bgHex, targetHex, minCR) {\n        var minVal = typeof minCR === \"number\" ? minCR : 1.45;\n        var candidate = normalizeHex(hex) || hex;\n        var normBg = normalizeHex(bgHex) || bgHex;\n        var normTarget = normalizeHex(targetHex) || targetHex;\n        if (contrastRatio(candidate, normBg) >= minVal) return candidate;\n        for (var step = 1; step <= 24; step++) {\n          var mixed = blendHex(candidate, normTarget, step / 24);\n          if (contrastRatio(mixed, normBg) >= minVal) return mixed;\n        }\n        return normTarget;\n      }\n\n      function resolveCustomRainColor(bgHex, isBgDark) {\n        var defaultRain = \"#39AEE8\";\n        if (contrastRatio(defaultRain, bgHex) >= 1.50 && rgbDistance(defaultRain, bgHex) >= 75) {\n          return defaultRain;\n        }\n        if (isBgDark) {\n          var iceBlue = \"#7ED4FF\";\n          if (contrastRatio(iceBlue, bgHex) >= 1.55 && rgbDistance(iceBlue, bgHex) >= 75) {\n            return iceBlue;\n          }\n          return ensureHexMinContrast(\"#145A8A\", bgHex, \"#FFFFFF\", 1.55);\n        }\n        return ensureHexMinContrast(\"#145A8A\", bgHex, \"#0B2E4A\", 1.55);\n      }\n\n      function buildCustomTheme(rawHex, fallbackIsDark) {\n        var norm = normalizeHex(rawHex);\n        if (!norm) {\n          return THEME_PRESETS[fallbackIsDark ? \"dark\" : \"amber\"] || THEME_PRESETS[PRESET_ORDER[0]];\n        }\n\n        var rgb = hexToRgb(norm);\n        var luminance = (0.2126 * rgb.r + 0.7152 * rgb.g + 0.0722 * rgb.b) / 255;\n        var relY = relativeLuminance(norm);\n        var isBgDark = luminance < 0.52;\n        var timelineRain = resolveCustomRainColor(norm, isBgDark);\n\n        if (isBgDark) {\n          var timelineDayDark = ensureHexMinContrast(blendHex(norm, \"#FFFFFF\", 0.24), norm, \"#FFFFFF\", 1.50);\n          var timelineDayLight = ensureHexMinContrast(blendHex(norm, \"#FFFFFF\", 0.48), norm, \"#FFFFFF\", 2.40);\n          var timelineNightDark;\n          var timelineNightLight;\n          if (relY >= 0.08) {\n            timelineNightLight = ensureHexMinContrast(blendHex(norm, \"#000000\", 0.36), norm, \"#000000\", 1.50);\n            timelineNightDark = ensureHexMinContrast(blendHex(norm, \"#000000\", 0.62), norm, \"#000000\", 2.10);\n          } else {\n            timelineNightDark = ensureHexMinContrast(blendHex(norm, \"#8C9CB2\", 0.42), norm, \"#A8B8CE\", 1.50);\n            timelineNightLight = ensureHexMinContrast(blendHex(norm, \"#C4D2E4\", 0.58), norm, \"#DCE6F2\", 2.60);\n          }\n          var darkCloudSec = blendHex(norm, \"#FFFFFF\", 0.64);\n          return {\n            id: \"custom\",\n            cacheKey: \"custom-\" + norm.slice(1).toLowerCase(),\n            isDark: true,\n            isLightThemeOption: true,\n            label: \"自定义颜色\",\n            name: \"自定义 \" + norm,\n            bgHex: norm,\n            bg: norm,\n            tempAccent: \"#F8E060\",\n            textPrimary: \"#FFFFFF\",\n            textSecondary: blendHex(norm, \"#FFFFFF\", 0.55),\n            timelineBase: timelineDayDark,\n            timelineRain: timelineRain,\n            timelineNight: timelineNightDark,\n            timelineNightText: \"#FFFFFF\",\n            timelineNightDark: timelineNightDark,\n            timelineNightLight: timelineNightLight,\n            timelineDayDark: timelineDayDark,\n            timelineDayLight: timelineDayLight,\n            iconCloudHex: \"#FFFFFF\",\n            iconCloudSecondaryHex: darkCloudSec,\n            iconSunHex: \"#F8E060\",\n            iconRainHex: timelineRain,\n            iconCloud: \"#FFFFFF\",\n            iconCloudSec: darkCloudSec,\n            iconSun: \"#F8E060\",\n            iconRain: timelineRain\n          };\n        }\n\n        var lDayLight = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.26), norm, \"#1C130C\", 1.48);\n        var lDayDark = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.52), norm, \"#1C130C\", 2.20);\n        var lNightLight = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.58), norm, \"#1C130C\", 2.60);\n        var lNightDark = ensureHexMinContrast(blendHex(norm, \"#1C130C\", 0.85), norm, \"#1C130C\", 4.00);\n        var lightCloudSec = blendHex(norm, \"#1C130C\", 0.64);\n        var lightSun = luminance > 0.82 ? \"#9E9E9E\" : \"#FEFFF8\";\n        return {\n          id: \"custom\",\n          cacheKey: \"custom-\" + norm.slice(1).toLowerCase(),\n          isDark: false,\n          isLightThemeOption: true,\n          label: \"自定义颜色\",\n          name: \"自定义 \" + norm,\n          bgHex: norm,\n          bg: norm,\n          tempAccent: \"#1C130C\",\n          textPrimary: \"#1C130C\",\n          textSecondary: blendHex(norm, \"#1C130C\", 0.48),\n          timelineBase: blendHex(norm, \"#1C130C\", 0.22),\n          timelineRain: timelineRain,\n          timelineNight: blendHex(norm, \"#1C130C\", 0.72),\n          timelineNightText: \"#FEFFF8\",\n          timelineNightDark: lNightDark,\n          timelineNightLight: lNightLight,\n          timelineDayDark: lDayDark,\n          timelineDayLight: lDayLight,\n          iconCloudHex: \"#1C130C\",\n          iconCloudSecondaryHex: lightCloudSec,\n          iconSunHex: lightSun,\n          iconRainHex: timelineRain,\n          iconCloud: \"#1C130C\",\n          iconCloudSec: lightCloudSec,\n          iconSun: lightSun,\n          iconRain: timelineRain\n        };\n      }\n\n      /* 6. Sample Weather Snapshot Fallback */\n      var SAMPLE_SNAPSHOT = {\n        location: \"西湖区\",\n        cityRaw: \"杭州市\",\n        districtRaw: \"西湖区\",\n        currentTemp: 22,\n        high: 26,\n        low: 14,\n        currentCondition: \"partly_cloudy\",\n        conditionText: \"多云\",\n        startHour: 12,\n        hourly: [\n          \"partly_cloudy\", \"partly_cloudy\", \"cloudy\", \"cloudy\", \"light_rain\", \"rain\",\n          \"rain\", \"cloudy\", \"partly_cloudy\", \"clear\", \"clear\", \"clear\",\n          \"clear\", \"clear\", \"partly_cloudy\", \"partly_cloudy\", \"cloudy\", \"clear\",\n          \"clear\", \"clear\", \"clear\", \"partly_cloudy\", \"partly_cloudy\", \"clear\"\n        ],\n        hourlyTemps: [22, 24, 25, 26, 24, 22, 20, 19, 18, 17, 16, 15, 14, 14, 15, 16, 17, 19, 21, 23, 24, 25, 24, 22],\n        hourlyTimes: [],\n        daily: [\n          { label: \"今\", cond: \"partly_cloudy\", max: 26, min: 14, sunrise: \"06:30\", sunset: \"18:45\" },\n          { label: \"明\", cond: \"rain\", max: 21, min: 13, sunrise: \"06:31\", sunset: \"18:44\" },\n          { label: \"周日\", cond: \"clear\", max: 24, min: 12, sunrise: \"06:32\", sunset: \"18:43\" },\n          { label: \"周一\", cond: \"clear\", max: 25, min: 14, sunrise: \"06:32\", sunset: \"18:42\" },\n          { label: \"周二\", cond: \"cloudy\", max: 22, min: 15, sunrise: \"06:33\", sunset: \"18:41\" },\n          { label: \"周三\", cond: \"rain\", max: 19, min: 12, sunrise: \"06:34\", sunset: \"18:40\" },\n          { label: \"周四\", cond: \"partly_cloudy\", max: 23, min: 13, sunrise: \"06:35\", sunset: \"18:39\" },\n          { label: \"周五\", cond: \"cloudy\", max: 22, min: 14, sunrise: \"06:36\", sunset: \"18:38\" }\n        ]\n      };\n\n      /* 7. Timeline Helpers (1:1 parity with core widget) */\n      function parseIsoLocalTime(fxTime) {\n        if (typeof fxTime !== \"string\") return null;\n        var m = fxTime.match(/^(\\d{4}-\\d{2}-\\d{2})T(\\d{2}):(\\d{2})/);\n        if (!m) return null;\n        var hh = parseInt(m[2], 10);\n        var mm = parseInt(m[3], 10);\n        if (isNaN(hh) || isNaN(mm)) return null;\n        return { date: m[1], hour: hh, minute: mm, totalMinutes: hh * 60 + mm };\n      }\n\n      function parseHHMM(str) {\n        if (typeof str !== \"string\") return null;\n        var m = str.trim().match(/^(\\d{1,2}):(\\d{2})$/);\n        if (!m) return null;\n        var h = parseInt(m[1], 10);\n        var mi = parseInt(m[2], 10);\n        if (h < 0 || h > 23 || mi < 0 || mi > 59) return null;\n        return h * 60 + mi;\n      }\n\n      function isDaylightSlot(fxTime, dailyList, fallbackHour) {\n        var parsed = parseIsoLocalTime(fxTime);\n        if (!parsed) {\n          var h = Number(fallbackHour);\n          if (isNaN(h)) return true;\n          return h >= 7 && h < 19;\n        }\n        var sunriseMin = null;\n        var sunsetMin = null;\n        if (Array.isArray(dailyList) && dailyList.length > 0) {\n          var matched = null;\n          for (var i = 0; i < dailyList.length; i++) {\n            if (dailyList[i] && dailyList[i].fxDate === parsed.date) {\n              matched = dailyList[i];\n              break;\n            }\n          }\n          if (!matched) matched = dailyList[0];\n          if (matched) {\n            sunriseMin = parseHHMM(matched.sunrise);\n            sunsetMin = parseHHMM(matched.sunset);\n          }\n        }\n        if (sunriseMin === null || sunsetMin === null || sunsetMin <= sunriseMin) {\n          sunriseMin = 7 * 60;\n          sunsetMin = 19 * 60;\n        }\n        return parsed.totalMinutes >= sunriseMin && parsed.totalMinutes < sunsetMin;\n      }\n\n      function isPrecipCondition(cond) {\n        return cond === \"light_rain\" || cond === \"rain\" || cond === \"heavy_rain\" ||\n          cond === \"thunder\" || cond === \"thunder_hail\" || cond === \"sleet\" ||\n          cond === \"light_snow\" || cond === \"snow\" || cond === \"heavy_snow\";\n      }\n\n      function timelineSegmentHex(condition, temp, minTemp, maxTemp, isDay, theme) {\n        if (isPrecipCondition(condition)) return theme.timelineRain;\n        var t = maxTemp === minTemp ? 0 : Math.max(0, Math.min(1, (temp - minTemp) / (maxTemp - minTemp)));\n        if (!isDay) {\n          var nightT = Math.pow(t, 0.75);\n          return blendHex(theme.timelineNightDark, theme.timelineNightLight, nightT);\n        }\n        return blendHex(theme.timelineDayLight, theme.timelineDayDark, t);\n      }\n\n      /* 8. Application State */\n      var baselineSettings = Object.assign({}, DEFAULT_USER_SETTINGS, INIT.settings || {});\n      var settings = Object.assign({}, baselineSettings);\n      var weatherSnapshot = (INIT.weatherSnapshot && typeof INIT.weatherSnapshot === \"object\")\n        ? INIT.weatherSnapshot\n        : null;\n\n      var initialFamily = (META.family === \"small\" || META.family === \"large\") ? META.family : \"medium\";\n      var initialSystemDark = typeof META.systemDark === \"boolean\"\n        ? META.systemDark\n        : (typeof window.matchMedia === \"function\" && window.matchMedia(\"(prefers-color-scheme: dark)\").matches);\n\n      var uiState = {\n        editingSlot: \"light\",\n        previewSize: initialFamily,\n        simulatedSystemDark: initialSystemDark,\n        stageCollapsed: false,\n        inspectorOpen: false,\n        uiThemeOverride: \"auto\",\n        bridgeLog: []\n      };\n\n      function getActiveSlot() {\n        if (settings.appearanceMode === \"light\") return \"light\";\n        if (settings.appearanceMode === \"dark\") return \"dark\";\n        return uiState.simulatedSystemDark ? \"dark\" : \"light\";\n      }\n      uiState.editingSlot = getActiveSlot();\n\n      /* 9. 40ms Serial Micro-Queue Bridge (Compatible with Scriptable WebView) */\n      var bridgeSeq = 1;\n      var bridgeQueue = [];\n      var bridgeDraining = false;\n      var bridgePending = {};\n\n      function drainBridgeQueue() {\n        if (bridgeDraining) return;\n        if (bridgeQueue.length === 0) return;\n        bridgeDraining = true;\n        var item = bridgeQueue.shift();\n        if (window.__SCRIPTABLE_BRIDGE_ENABLED__) {\n          try {\n            window.location.href = item.url;\n          } catch (_) {}\n        }\n        setTimeout(function () {\n          bridgeDraining = false;\n          drainBridgeQueue();\n        }, 40);\n      }\n\n      function sendToNative(action, payload) {\n        var reqId = \"req_\" + (bridgeSeq++);\n        var safeLogPayload = {};\n        if (payload && typeof payload === \"object\") {\n          Object.keys(payload).forEach(function (k) {\n            if (/host|key|token|secret|credential/i.test(k)) {\n              safeLogPayload[k] = payload[k] ? \"[REDACTED]\" : \"\";\n            } else {\n              safeLogPayload[k] = payload[k];\n            }\n          });\n        }\n        var entry = {\n          ts: new Date().toLocaleTimeString(\"zh-CN\", { hour12: false }),\n          reqId: reqId,\n          action: action,\n          payload: safeLogPayload\n        };\n        uiState.bridgeLog.unshift(entry);\n        if (uiState.bridgeLog.length > 6) uiState.bridgeLog.pop();\n        renderInspector();\n\n        if (!window.__SCRIPTABLE_BRIDGE_ENABLED__) {\n          return Promise.resolve({ ok: true, simulated: true, reqId: reqId });\n        }\n\n        var url = \"scriptable-weather://\" + encodeURIComponent(action) +\n          \"?reqId=\" + encodeURIComponent(reqId) +\n          \"&payload=\" + encodeURIComponent(JSON.stringify(payload || {}));\n\n        return new Promise(function (resolve) {\n          var timer = setTimeout(function () {\n            if (bridgePending[reqId]) {\n              delete bridgePending[reqId];\n              resolve({ ok: false, timeout: true, message: \"原生操作响应超时\" });\n            }\n          }, 15000);\n          bridgePending[reqId] = { resolve: resolve, timer: timer };\n          bridgeQueue.push({ reqId: reqId, url: url });\n          drainBridgeQueue();\n        });\n      }\n\n      window.__WEATHER_BRIDGE_RESOLVE__ = function (reqId, result) {\n        var pending = bridgePending[reqId];\n        if (pending) {\n          clearTimeout(pending.timer);\n          delete bridgePending[reqId];\n          pending.resolve(result || { ok: true });\n        }\n      };\n\n      /* 10. Helpers */\n      function getActiveSnapshot() {\n        return weatherSnapshot || SAMPLE_SNAPSHOT;\n      }\n\n      function formatTemp(tempC) {\n        var n = Number(tempC);\n        if (!isFinite(n)) return \"--\";\n        if (settings.tempUnit === \"F\") {\n          return Math.round(n * 9 / 5 + 32);\n        }\n        return Math.round(n);\n      }\n\n      function getLocationText() {\n        var snap = getActiveSnapshot();\n        var raw = \"\";\n        if (weatherSnapshot && typeof weatherSnapshot.location === \"string\" && weatherSnapshot.location.trim()) {\n          raw = weatherSnapshot.location.trim();\n        } else {\n          raw = settings.locationGranularity === \"city\"\n            ? (snap.cityRaw || \"杭州市\")\n            : (snap.districtRaw || \"西湖区\");\n        }\n        return settings.showLocationSuffix ? raw : stripLocationSuffix(raw);\n      }\n\n      function getSlotTheme(slot) {\n        var id = slot === \"dark\" ? settings.darkThemeId : settings.lightThemeId;\n        var customHex = slot === \"dark\" ? settings.customDarkBgHex : settings.customBgHex;\n        if (id === \"custom\") {\n          return buildCustomTheme(customHex || (slot === \"dark\" ? \"#2B2D42\" : \"#3A5A40\"), slot === \"dark\");\n        }\n        return THEME_PRESETS[id] || THEME_PRESETS[slot === \"dark\" ? \"dark\" : \"amber\"] || THEME_PRESETS[PRESET_ORDER[0]];\n      }\n\n      function getDirtyFields() {\n        var changed = [];\n        var keys = Object.keys(DEFAULT_USER_SETTINGS);\n        for (var i = 0; i < keys.length; i++) {\n          var k = keys[i];\n          if (settings[k] !== baselineSettings[k]) {\n            changed.push(k);\n          }\n        }\n        return changed;\n      }\n\n      function isLocationDisplayDirty() {\n        return settings.locationGranularity !== baselineSettings.locationGranularity ||\n          settings.showLocationSuffix !== baselineSettings.showLocationSuffix;\n      }\n\n      /* 11. Geometric Vector Weather Icons (1:1 port of drawWeatherIcon for all 16 VALID_CONDITIONS) */\n      function renderWeatherSvg(rawCond, theme, size, isMainHeader) {\n        var s = size || 48;\n        var cond = String(rawCond || \"partly_cloudy\");\n        if (cond === \"sun\") cond = \"clear\";\n        if (cond === \"partly\") cond = \"partly_cloudy\";\n        if (cond === \"cloud\") cond = \"cloudy\";\n\n        var bgHex = theme.bgHex || theme.bg || \"#FCB200\";\n        var cSun = theme.iconSunHex || theme.iconSun || \"#FEFFF8\";\n        var cCloud = theme.iconCloudHex || theme.iconCloud || \"#1D0B00\";\n        var cCloudSec = theme.iconCloudSecondaryHex || theme.iconCloudSec || cCloud;\n        var cRain = theme.iconRainHex || theme.iconRain || \"#3FC4FF\";\n\n        function f(v) { return (Math.round(v * 100) / 100); }\n        function svgCircle(cx, cy, r, fill) {\n          return '<circle cx=\"' + f(cx) + '\" cy=\"' + f(cy) + '\" r=\"' + f(r) + '\" fill=\"' + fill + '\"/>';\n        }\n        function svgPill(x, y, w, h, fill) {\n          var rx = Math.min(w, h) / 2;\n          return '<rect x=\"' + f(x) + '\" y=\"' + f(y) + '\" width=\"' + f(w) + '\" height=\"' + f(h) + '\" rx=\"' + f(rx) + '\" ry=\"' + f(rx) + '\" fill=\"' + fill + '\"/>';\n        }\n        function svgPolygon(pts, fill) {\n          var pStr = pts.map(function (pt) { return f(pt[0]) + \",\" + f(pt[1]); }).join(\" \");\n          return '<polygon points=\"' + pStr + '\" fill=\"' + fill + '\"/>';\n        }\n        function svgCloud(x, y, w, h, fill) {\n          var yB = y + h;\n          var r1 = 0.25 * h;\n          var cx1 = x + r1;\n          var cy1 = yB - r1;\n          var r2 = 0.29 * h;\n          var cx2 = x + w - r2;\n          var cy2 = yB - r2;\n          var rh = 0.44 * h;\n          return '<rect x=\"' + f(cx1) + '\" y=\"' + f(yB - rh) + '\" width=\"' + f(cx2 - cx1) + '\" height=\"' + f(rh) + '\" fill=\"' + fill + '\"/>' +\n            svgCircle(cx1, cy1, r1, fill) +\n            svgCircle(cx2, cy2, r2, fill) +\n            svgCircle(x + 0.32 * w, y + 0.60 * h, 0.28 * h, fill) +\n            svgCircle(x + 0.56 * w, y + 0.42 * h, 0.42 * h, fill);\n        }\n        function svgDoubleStormCloud() {\n          var pad = 2.6;\n          return svgCloud(31.5, 9.5, 56, 35, cCloudSec) +\n            svgCloud(12.5 - pad, 20 - pad, 68 + pad * 2, 40 + pad * 2, bgHex) +\n            svgCloud(12.5, 20, 68, 40, cCloud);\n        }\n        function svgDrop(mx, my, len, thick, angleDeg, fill) {\n          var d = Math.max(4, thick);\n          var r = d / 2;\n          var segLen = Math.max(1, len - d);\n          var rad = (angleDeg * Math.PI) / 180;\n          var ux = -Math.sin(rad);\n          var uy = Math.cos(rad);\n          var nx = -uy;\n          var ny = ux;\n          var half = segLen / 2;\n          var c1x = mx - ux * half;\n          var c1y = my - uy * half;\n          var c2x = mx + ux * half;\n          var c2y = my + uy * half;\n          return svgPolygon([\n            [c1x + nx * r, c1y + ny * r],\n            [c1x - nx * r, c1y - ny * r],\n            [c2x - nx * r, c2y - ny * r],\n            [c2x + nx * r, c2y + ny * r]\n          ], fill) + svgCircle(c1x, c1y, r, fill) + svgCircle(c2x, c2y, r, fill);\n        }\n        function svgLightning() {\n          var cutout = [\n            [45.5, 46], [63.5, 46], [57.5, 62.5], [66.5, 62.5],\n            [43, 93.5], [44.5, 74.5], [35.5, 74.5]\n          ];\n          var bolt = [\n            [48.5, 49], [59.5, 49], [52.5, 65.5], [62, 65.5],\n            [44, 90.5], [48.5, 71.5], [39.5, 71.5]\n          ];\n          return svgPolygon(cutout, bgHex) + svgPolygon(bolt, cSun);\n        }\n        function svgWindStream(x0, yBar, xJoin, thick, curlR, curlDir, sweepDeg, fill) {\n          var r = thick / 2;\n          var out = svgPill(x0, yBar - r, xJoin - x0 + r, thick, fill);\n          var cx = xJoin;\n          var cy = yBar + curlDir * curlR;\n          var aStart = curlDir > 0 ? -Math.PI / 2 : Math.PI / 2;\n          var aEnd = aStart + curlDir * ((sweepDeg * Math.PI) / 180);\n          var rOut = curlR + r;\n          var rIn = Math.max(0.5, curlR - r);\n          var outerPts = [];\n          var innerPts = [];\n          var steps = 24;\n          for (var i = 0; i <= steps; i++) {\n            var a = aStart + (aEnd - aStart) * (i / steps);\n            var ca = Math.cos(a);\n            var sa = Math.sin(a);\n            outerPts.push([cx + rOut * ca, cy + rOut * sa]);\n            innerPts.push([cx + rIn * ca, cy + rIn * sa]);\n          }\n          out += svgPolygon(outerPts.concat(innerPts.reverse()), fill);\n          out += svgCircle(cx + curlR * Math.cos(aEnd), cy + curlR * Math.sin(aEnd), r, fill);\n          return out;\n        }\n\n        var body = \"\";\n        if (cond === \"clear\") {\n          body = svgCircle(50, 44, 32, cSun);\n        } else if (cond === \"partly_cloudy\") {\n          var pcPad = 4;\n          body = svgCircle(56, 43, 31, cSun) +\n            svgPill(30 - pcPad, 43 - pcPad, 35 + pcPad * 2, 13 + pcPad * 2, bgHex) +\n            svgPill(11 - pcPad, 52.5 - pcPad, 43 + pcPad * 2, 13 + pcPad * 2, bgHex) +\n            svgPill(30, 43, 35, 13, cCloud) +\n            svgPill(11, 52.5, 43, 13, cCloud);\n        } else if (cond === \"cloudy\") {\n          body = svgCloud(12, 17, 76, 48, cCloud);\n        } else if (cond === \"overcast\") {\n          var ovPad = 2.8;\n          body = svgCloud(28, 9, 60, 38, cCloudSec) +\n            svgCloud(10 - ovPad, 24 - ovPad, 72 + ovPad * 2, 44 + ovPad * 2, bgHex) +\n            svgCloud(10, 24, 72, 44, cCloud);\n        } else if (cond === \"light_rain\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgDrop(35, 71.5, 18, 6.8, 20, cRain) +\n            svgDrop(50, 75.5, 18, 6.8, 20, cRain) +\n            svgDrop(68, 71.5, 18, 6.8, 20, cRain);\n        } else if (cond === \"rain\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgDrop(27.5, 72, 18.5, 6.4, 20, cRain) +\n            svgDrop(42.5, 76, 18.5, 6.4, 20, cRain) +\n            svgDrop(57.5, 72, 18.5, 6.4, 20, cRain) +\n            svgDrop(72.5, 76, 18.5, 6.4, 20, cRain);\n        } else if (cond === \"heavy_rain\") {\n          body = svgDoubleStormCloud() +\n            svgDrop(27.5, 76.5, 22, 7, 20, cRain) +\n            svgDrop(42.5, 81, 22, 7, 20, cRain) +\n            svgDrop(57.5, 76.5, 22, 7, 20, cRain) +\n            svgDrop(72.5, 81, 22, 7, 20, cRain);\n        } else if (cond === \"thunder\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) + svgLightning();\n        } else if (cond === \"thunder_hail\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgLightning() +\n            svgCircle(26.5, 73.5, 7.6, bgHex) +\n            svgCircle(73.5, 73.5, 7.6, bgHex) +\n            svgCircle(26.5, 73.5, 5.6, cRain) +\n            svgCircle(73.5, 73.5, 5.6, cRain);\n        } else if (cond === \"sleet\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgDrop(33.5, 72.5, 17.5, 6.8, 20, cRain) +\n            svgDrop(66.5, 72.5, 17.5, 6.8, 20, cRain) +\n            svgCircle(50, 72.5, 5, cSun);\n        } else if (cond === \"light_snow\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgCircle(33, 70, 5.2, cSun) +\n            svgCircle(50, 78, 5.2, cSun) +\n            svgCircle(67, 70, 5.2, cSun);\n        } else if (cond === \"snow\") {\n          body = svgCloud(14, 12, 72, 45, cCloud) +\n            svgCircle(27.5, 70.5, 5, cSun) +\n            svgCircle(42.5, 78, 5, cSun) +\n            svgCircle(57.5, 70.5, 5, cSun) +\n            svgCircle(72.5, 78, 5, cSun);\n        } else if (cond === \"heavy_snow\") {\n          body = svgDoubleStormCloud() +\n            svgCircle(27, 73.5, 5.5, cSun) +\n            svgCircle(42.3, 82, 5.5, cSun) +\n            svgCircle(57.7, 73.5, 5.5, cSun) +\n            svgCircle(73, 82, 5.5, cSun);\n        } else if (cond === \"fog\") {\n          body = svgCloud(14, 9, 72, 44, cCloud) +\n            svgPill(16, 60, 68, 8, cCloudSec) +\n            svgPill(24, 74, 52, 8, cCloudSec);\n        } else if (cond === \"haze\") {\n          body = svgCircle(50, 29, 19, cSun) +\n            svgPill(11, 38, 78, 14, bgHex) +\n            svgPill(14, 41, 72, 8, cCloudSec) +\n            svgPill(22, 55, 60, 8, cCloud) +\n            svgPill(18, 69, 52, 8, cCloudSec);\n        } else if (cond === \"wind\") {\n          body = svgWindStream(12, 32.6, 67, 8, 9.5, -1, 250, cCloud) +\n            svgPill(16, 42.3, 70, 8, cCloud) +\n            svgWindStream(14, 60, 61, 8, 8.7, 1, 250, cCloudSec);\n        } else {\n          body = svgCloud(12, 17, 76, 48, cCloud);\n        }\n\n        var content = isMainHeader\n          ? ('<g transform=\"translate(-3.87,-7.4) scale(1.12)\">' + body + '</g>')\n          : body;\n        return '<svg width=\"' + s + '\" height=\"' + s + '\" viewBox=\"0 0 100 100\" fill=\"none\">' + content + '</svg>';\n      }\n\n      /* 12. Real-Device 1:1 Widget Content Renderer */\n      function findExtremeIndex(temps, mode) {\n        if (!Array.isArray(temps) || temps.length === 0) return 0;\n        var bestIdx = 0;\n        for (var i = 1; i < temps.length; i++) {\n          if (mode === \"min\") {\n            if (temps[i] < temps[bestIdx]) bestIdx = i;\n          } else {\n            if (temps[i] > temps[bestIdx]) bestIdx = i;\n          }\n        }\n        return bestIdx;\n      }\n\n      function computeExtremeLabelPositions(temps, capInset, sectionWidth, barWidth) {\n        if (!Array.isArray(temps) || temps.length === 0) return [];\n        var maxT = Math.max.apply(null, temps);\n        var minT = Math.min.apply(null, temps);\n        var hiIdx = findExtremeIndex(temps, \"max\");\n        var loIdx = findExtremeIndex(temps, \"min\");\n\n        var edgePad = Math.max(12, Math.round(capInset * 0.6));\n        var minX = capInset + edgePad;\n        var maxX = Math.max(minX, barWidth - capInset - edgePad);\n\n        function clampVal(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }\n\n        if (maxT === minT) {\n          var rawX = capInset + (hiIdx + 0.5) * sectionWidth;\n          return [{ idx: hiIdx, temp: maxT, x: clampVal(rawX, minX, maxX), isMax: true }];\n        }\n\n        var hiItem = { idx: hiIdx, temp: maxT, x: capInset + (hiIdx + 0.5) * sectionWidth, isMax: true };\n        var loItem = { idx: loIdx, temp: minT, x: capInset + (loIdx + 0.5) * sectionWidth, isMax: false };\n        var left = hiItem.x <= loItem.x ? hiItem : loItem;\n        var right = hiItem.x <= loItem.x ? loItem : hiItem;\n        var minGap = Math.max(24, Math.round(capInset * 1.5));\n\n        var gap = right.x - left.x;\n        if (gap < minGap) {\n          var push = (minGap - gap) / 2;\n          left.x -= push;\n          right.x += push;\n        }\n\n        left.x = clampVal(left.x, minX, maxX);\n        right.x = clampVal(right.x, minX, maxX);\n\n        if (right.x - left.x < minGap && maxX - minX >= minGap) {\n          if (left.x === minX) {\n            right.x = Math.min(maxX, left.x + minGap);\n          } else if (right.x === maxX) {\n            left.x = Math.max(minX, right.x - minGap);\n          } else {\n            var mid = (left.x + right.x) / 2;\n            left.x = clampVal(mid - minGap / 2, minX, maxX - minGap);\n            right.x = left.x + minGap;\n          }\n        }\n\n        return [hiItem, loItem];\n      }\n\n      function computeTempDisplayDimensions(tempText, size) {\n        var str = String(tempText === undefined || tempText === null ? \"\" : tempText);\n        var fontSize = size === \"large\" ? 117 : (size === \"small\" ? 56 : 97);\n        var baseWidth = Math.ceil(fontSize * (str.length * 0.40 + 0.14));\n        var height = Math.max(12, Math.ceil(fontSize * 0.86) + 2);\n        var width = Math.max(2, Math.round(baseWidth * 0.78));\n        return { width: width, height: height };\n      }\n\n      function resolveTempMaskEntry(snap, size, unit, expectedText) {\n        if (!snap || typeof snap !== \"object\") return null;\n        var u = unit === \"F\" ? \"F\" : \"C\";\n        var entry = snap.tempMasks && snap.tempMasks[size] && snap.tempMasks[size][u];\n        if (entry && typeof entry.url === \"string\" && entry.url) {\n          if (!entry.text || String(entry.text) === String(expectedText)) {\n            return {\n              url: entry.url,\n              width: Number(entry.width) || 0,\n              height: Number(entry.height) || 0\n            };\n          }\n        }\n        var capSize = size === \"large\" ? \"Large\" : (size === \"small\" ? \"Small\" : \"Medium\");\n        var flatKey = \"tempMask\" + capSize + u;\n        var flatUrl = snap[flatKey];\n        if (typeof flatUrl === \"string\" && flatUrl) {\n          return {\n            url: flatUrl,\n            width: Number(snap[flatKey + \"Width\"]) || 0,\n            height: Number(snap[flatKey + \"Height\"]) || 0\n          };\n        }\n        return null;\n      }\n\n      function renderTempNumberHtml(tempText, size, unit, theme, snap) {\n        var str = String(tempText === undefined || tempText === null ? \"--\" : tempText);\n        var dims = computeTempDisplayDimensions(str, size);\n        var mask = resolveTempMaskEntry(snap, size, unit, str);\n        var w = (mask && mask.width > 0) ? mask.width : dims.width;\n        var h = (mask && mask.height > 0) ? mask.height : dims.height;\n        if (mask && mask.url) {\n          var safeUrl = mask.url.replace(/['\"\\\\()]/g, \"\");\n          return '<div class=\"w-temp-num has-mask\" style=\"width:' + w + 'px;height:' + h + 'px;\">' +\n            '<span class=\"w-temp-mask\" style=\"width:' + w + 'px;height:' + h + 'px;background-color:' + theme.tempAccent + ';-webkit-mask-image:url(\\'' + safeUrl + '\\');mask-image:url(\\'' + safeUrl + '\\');\"></span>' +\n          '</div>';\n        }\n        return '<div class=\"w-temp-num is-fallback\" style=\"width:' + w + 'px;height:' + h + 'px;color:' + theme.tempAccent + ';\">' +\n          '<span class=\"w-temp-fallback\">' + escapeHtml(str) + '</span>' +\n        '</div>';\n      }\n\n      function buildWidgetHtml(theme, size) {\n        var snap = getActiveSnapshot();\n        var nowTemp = formatTemp(snap.currentTemp !== undefined ? snap.currentTemp : 22);\n        var hourlyConds = (Array.isArray(snap.hourly) && snap.hourly.length > 0) ? snap.hourly : SAMPLE_SNAPSHOT.hourly;\n        var hourlyTemps = (Array.isArray(snap.hourlyTemps) && snap.hourlyTemps.length > 0) ? snap.hourlyTemps : SAMPLE_SNAPSHOT.hourlyTemps;\n        var hourlyTimes = Array.isArray(snap.hourlyTimes) ? snap.hourlyTimes : [];\n        var dailyList = (Array.isArray(snap.daily) && snap.daily.length > 0) ? snap.daily : SAMPLE_SNAPSHOT.daily;\n\n        var d0 = dailyList[0] || {};\n        var rawHigh = snap.high !== undefined ? snap.high : (d0.high !== undefined ? d0.high : (d0.max !== undefined ? d0.max : d0.hi));\n        var rawLow = snap.low !== undefined ? snap.low : (d0.low !== undefined ? d0.low : (d0.min !== undefined ? d0.min : d0.lo));\n        if (rawHigh === undefined && hourlyTemps.length > 0) rawHigh = Math.max.apply(null, hourlyTemps);\n        if (rawLow === undefined && hourlyTemps.length > 0) rawLow = Math.min.apply(null, hourlyTemps);\n        var hiTemp = formatTemp(rawHigh !== undefined ? rawHigh : 26);\n        var loTemp = formatTemp(rawLow !== undefined ? rawLow : 14);\n\n        var locEsc = escapeHtml(getLocationText());\n        var condTextEsc = escapeHtml(snap.conditionText || \"多云\");\n        var currentCond = snap.currentCondition || \"partly_cloudy\";\n\n        if (size === \"small\") {\n          return '' +\n            '<div class=\"w-small-top\">' +\n              '<div class=\"w-small-meta\">' +\n                '<div class=\"w-city\" style=\"color:' + theme.textSecondary + ';\">' + locEsc + '</div>' +\n                '<div class=\"w-cond\" style=\"color:' + theme.textPrimary + ';\">' + condTextEsc + '</div>' +\n              '</div>' +\n              '<div class=\"w-icon-box\">' + renderWeatherSvg(currentCond, theme, 46, true) + '</div>' +\n            '</div>' +\n            '<div class=\"w-small-footer\">' +\n              renderTempNumberHtml(nowTemp, \"small\", settings.tempUnit, theme, snap) +\n              '<span class=\"w-range-text\" style=\"color:' + theme.textSecondary + ';\">' + hiTemp + '° / ' + loTemp + '°</span>' +\n            '</div>';\n        }\n\n        if (size === \"medium\" && settings.mediumMode === \"daily\") {\n          var mDays = dailyList.slice(0, 7);\n          var mDailyHtml = mDays.map(function (d) {\n            var dName = escapeHtml(d.day || d.label || \"\");\n            var dCond = d.cond || d.icon || \"partly_cloudy\";\n            var dHi = d.high !== undefined ? d.high : (d.max !== undefined ? d.max : d.hi);\n            var dLo = d.low !== undefined ? d.low : (d.min !== undefined ? d.min : d.lo);\n            return '<div class=\"w-day-col\">' +\n              '<span class=\"w-day-name\" style=\"color:' + theme.textPrimary + ';\">' + dName + '</span>' +\n              '<span class=\"w-day-icon\">' + renderWeatherSvg(dCond, theme, 26) + '</span>' +\n              '<div class=\"w-day-temps\" style=\"color:' + theme.textPrimary + ';\">' +\n                '<span>' + formatTemp(dHi) + '</span>' +\n                '<span class=\"w-day-low\" style=\"color:' + theme.textSecondary + ';\">' + formatTemp(dLo) + '</span>' +\n              '</div>' +\n            '</div>';\n          }).join(\"\");\n          return '<div class=\"w-daily-grid w-daily-medium\" style=\"grid-template-columns:repeat(' + mDays.length + ',1fr);\">' + mDailyHtml + '</div>';\n        }\n\n        var segCount = Math.min(24, Math.max(hourlyConds.length, hourlyTemps.length, 24));\n        var normTemps = [];\n        for (var ti = 0; ti < segCount; ti++) {\n          var tv = Number(hourlyTemps[ti]);\n          normTemps.push(isFinite(tv) ? tv : (normTemps.length > 0 ? normTemps[normTemps.length - 1] : 20));\n        }\n        var minT = normTemps.length > 0 ? Math.min.apply(null, normTemps) : 14;\n        var maxT = normTemps.length > 0 ? Math.max.apply(null, normTemps) : 26;\n\n        var startHour = typeof snap.startHour === \"number\" && isFinite(snap.startHour)\n          ? snap.startHour\n          : (hourlyTimes[0] && parseIsoLocalTime(hourlyTimes[0]) ? parseIsoLocalTime(hourlyTimes[0]).hour : new Date().getHours());\n\n        var segsHtml = \"\";\n        var slotDayFlags = [];\n        var slotConds = [];\n        for (var si = 0; si < segCount; si++) {\n          var sCond = hourlyConds[si] || currentCond;\n          var sTemp = normTemps[si];\n          var sHour = (startHour + si) % 24;\n          var isDay = isDaylightSlot(hourlyTimes[si], dailyList, sHour);\n          slotDayFlags.push(isDay);\n          slotConds.push(sCond);\n          var segHex = timelineSegmentHex(sCond, sTemp, minT, maxT, isDay, theme);\n          segsHtml += '<span class=\"w-tl-seg\" style=\"background:' + segHex + ';\"></span>';\n        }\n\n        var barRefW = 298;\n        var capInset = size === \"large\" ? 16 : 15;\n        var sectionW = (barRefW - capInset * 2) / segCount;\n        var extremes = computeExtremeLabelPositions(normTemps, capInset, sectionW, barRefW);\n        var extremesHtml = \"\";\n        for (var ei = 0; ei < extremes.length; ei++) {\n          var ex = extremes[ei];\n          var exCond = slotConds[ex.idx] || currentCond;\n          var exIsDay = slotDayFlags[ex.idx];\n          var exColor = (!isPrecipCondition(exCond) && !exIsDay)\n            ? theme.timelineNightText\n            : theme.textPrimary;\n          var leftPct = (ex.x / barRefW * 100).toFixed(2);\n          extremesHtml += '<span class=\"w-tl-extreme-val\" style=\"left:' + leftPct + '%;color:' + exColor + ';\">' + formatTemp(ex.temp) + '</span>';\n        }\n\n        var marks = [3, 6, 9, 12, 15, 18, 21];\n        var labelsHtml = \"\";\n        for (var li = 0; li < 8; li++) {\n          var lbl = li === 0 ? \"现在\" : String((startHour + marks[li - 1]) % 24);\n          labelsHtml += '<span>' + escapeHtml(lbl) + '</span>';\n        }\n\n        var headerIconSize = size === \"large\" ? 100 : 84;\n        var baseHtml = '' +\n          '<div class=\"w-header\">' +\n            '<div class=\"w-temp-group\">' +\n              renderTempNumberHtml(nowTemp, size, settings.tempUnit, theme, snap) +\n              '<div class=\"w-meta-col\">' +\n                '<div class=\"w-city\" style=\"color:' + theme.textSecondary + ';\">' + locEsc + '</div>' +\n                '<div class=\"w-cond\" style=\"color:' + theme.textPrimary + ';\">' + condTextEsc + '</div>' +\n              '</div>' +\n            '</div>' +\n            '<div class=\"w-icon-box\">' + renderWeatherSvg(currentCond, theme, headerIconSize, true) + '</div>' +\n          '</div>' +\n          '<div class=\"w-timeline-block\">' +\n            '<div class=\"w-timeline-bar\" style=\"background:' + theme.timelineBase + ';\">' +\n              segsHtml +\n              '<div class=\"w-tl-extremes\">' + extremesHtml + '</div>' +\n            '</div>' +\n            '<div class=\"w-tl-labels\" style=\"color:' + theme.textSecondary + ';\">' + labelsHtml + '</div>' +\n          '</div>';\n\n        if (size === \"large\") {\n          var days = dailyList.slice(0, 8);\n          var dailyHtml = days.map(function (d) {\n            var dName = escapeHtml(d.day || d.label || \"\");\n            var dCond = d.cond || d.icon || \"partly_cloudy\";\n            var dHi = d.high !== undefined ? d.high : (d.max !== undefined ? d.max : d.hi);\n            var dLo = d.low !== undefined ? d.low : (d.min !== undefined ? d.min : d.lo);\n            return '<div class=\"w-day-col\">' +\n              '<span class=\"w-day-name\" style=\"color:' + theme.textPrimary + ';\">' + dName + '</span>' +\n              '<span class=\"w-day-icon\">' + renderWeatherSvg(dCond, theme, 24) + '</span>' +\n              '<div class=\"w-day-temps\" style=\"color:' + theme.textPrimary + ';\">' +\n                '<span>' + formatTemp(dHi) + '</span>' +\n                '<span class=\"w-day-low\" style=\"color:' + theme.textSecondary + ';\">' + formatTemp(dLo) + '</span>' +\n              '</div>' +\n            '</div>';\n          }).join(\"\");\n          return baseHtml + '<div class=\"w-daily-grid\" style=\"grid-template-columns:repeat(' + days.length + ',1fr);\">' + dailyHtml + '</div>';\n        }\n\n        return baseHtml;\n      }\n\n      /* 13. DOM References */\n      var el = {\n        stageWrapper: document.getElementById(\"stageWrapper\"),\n        collapseStageBtn: document.getElementById(\"collapseStageBtn\"),\n        toggleUiThemeBtn: document.getElementById(\"toggleUiThemeBtn\"),\n        uiThemeLabel: document.getElementById(\"uiThemeLabel\"),\n\n        liveWidget: document.getElementById(\"liveWidget\"),\n        widgetGrain: document.getElementById(\"widgetGrain\"),\n        widgetMacGuide: document.getElementById(\"widgetMacGuide\"),\n        widgetInner: document.getElementById(\"widgetInner\"),\n        simSystemBtn: document.getElementById(\"simSystemBtn\"),\n        simSystemLabel: document.getElementById(\"simSystemLabel\"),\n        appearanceSeg: document.getElementById(\"appearanceSeg\"),\n        slotTabLight: document.getElementById(\"slotTabLight\"),\n        slotTabDark: document.getElementById(\"slotTabDark\"),\n        slotDotLight: document.getElementById(\"slotDotLight\"),\n        slotDotDark: document.getElementById(\"slotDotDark\"),\n        slotValLight: document.getElementById(\"slotValLight\"),\n        slotValDark: document.getElementById(\"slotValDark\"),\n        liveDotLight: document.getElementById(\"liveDotLight\"),\n        liveDotDark: document.getElementById(\"liveDotDark\"),\n        swatchMetaSlot: document.getElementById(\"swatchMetaSlot\"),\n        swatchGrid: document.getElementById(\"swatchGrid\"),\n        customColorPicker: document.getElementById(\"customColorPicker\"),\n        customHexInput: document.getElementById(\"customHexInput\"),\n        applyCustomBtn: document.getElementById(\"applyCustomBtn\"),\n        quickDots: document.getElementById(\"quickDots\"),\n        toggleSpeckle: document.getElementById(\"toggleSpeckle\"),\n        toggleMac: document.getElementById(\"toggleMac\"),\n        mediumModeSeg: document.getElementById(\"mediumModeSeg\"),\n        tempUnitSeg: document.getElementById(\"tempUnitSeg\"),\n        granularitySeg: document.getElementById(\"granularitySeg\"),\n        toggleSuffix: document.getElementById(\"toggleSuffix\"),\n        cacheModeSeg: document.getElementById(\"cacheModeSeg\"),\n        btnRefreshPreview: document.getElementById(\"btnRefreshPreview\"),\n        btnClearCache: document.getElementById(\"btnClearCache\"),\n        btnResetDefaults: document.getElementById(\"btnResetDefaults\"),\n        btnToggleInspector: document.getElementById(\"btnToggleInspector\"),\n        inspectorChevron: document.getElementById(\"inspectorChevron\"),\n        inspectorBody: document.getElementById(\"inspectorBody\"),\n        dirtyStatusMeta: document.getElementById(\"dirtyStatusMeta\"),\n        jsonPreview: document.getElementById(\"jsonPreview\"),\n        btnCopyJson: document.getElementById(\"btnCopyJson\"),\n        btnNativePreview: document.getElementById(\"btnNativePreview\"),\n        btnSaveDone: document.getElementById(\"btnSaveDone\"),\n        toast: document.getElementById(\"toast\"),\n        resetModal: document.getElementById(\"resetModal\"),\n        cancelResetBtn: document.getElementById(\"cancelResetBtn\"),\n        confirmResetBtn: document.getElementById(\"confirmResetBtn\"),\n        nativePreviewModal: document.getElementById(\"nativePreviewModal\"),\n        nativePreviewCaption: document.getElementById(\"nativePreviewCaption\"),\n        nativePreviewMount: document.getElementById(\"nativePreviewMount\"),\n        closeNativePreviewBtn: document.getElementById(\"closeNativePreviewBtn\")\n      };\n\n      /* 14. Toast */\n      var toastTimer = null;\n      function showToast(msg) {\n        if (!el.toast) return;\n        el.toast.textContent = String(msg || \"\");\n        el.toast.classList.add(\"show\");\n        if (toastTimer) clearTimeout(toastTimer);\n        toastTimer = setTimeout(function () {\n          el.toast.classList.remove(\"show\");\n        }, 2400);\n      }\n\n      /* 15. Render Functions */\n      function renderSeg(container, activeVal) {\n        if (!container) return;\n        var btns = container.querySelectorAll(\"button[data-val]\");\n        for (var i = 0; i < btns.length; i++) {\n          btns[i].classList.toggle(\"active\", btns[i].getAttribute(\"data-val\") === activeVal);\n        }\n      }\n\n      function renderLiveStage() {\n        var activeSlot = getActiveSlot();\n        var theme = getSlotTheme(activeSlot);\n\n        el.liveWidget.className = \"widget-frame size-\" + uiState.previewSize +\n          (uiState.previewSize === \"medium\" && settings.mediumMode === \"daily\" ? \" mode-daily\" : \"\") +\n          (settings.macContinuityMode ? \" mac-mode\" : \"\");\n        el.liveWidget.style.backgroundColor = theme.bgHex || theme.bg;\n        el.widgetMacGuide.style.color = theme.textPrimary;\n        el.widgetGrain.classList.toggle(\"enabled\", !!settings.enableSpeckleTexture);\n        el.widgetInner.innerHTML = buildWidgetHtml(theme, uiState.previewSize);\n\n        el.simSystemLabel.textContent = uiState.simulatedSystemDark ? \"深色\" : \"浅色\";\n        el.simSystemBtn.style.opacity = settings.appearanceMode === \"system\" ? \"1\" : \"0.55\";\n\n        var sizeBtns = document.querySelectorAll(\".mini-seg button[data-size]\");\n        for (var i = 0; i < sizeBtns.length; i++) {\n          sizeBtns[i].classList.toggle(\"active\", sizeBtns[i].getAttribute(\"data-size\") === uiState.previewSize);\n        }\n\n        el.stageWrapper.classList.toggle(\"collapsed\", uiState.stageCollapsed);\n        el.collapseStageBtn.textContent = uiState.stageCollapsed ? \"展开\" : \"收起\";\n      }\n\n      function renderThemeControls() {\n        var activeSlot = getActiveSlot();\n        var lightTheme = getSlotTheme(\"light\");\n        var darkTheme = getSlotTheme(\"dark\");\n\n        el.slotTabLight.classList.toggle(\"active\", uiState.editingSlot === \"light\");\n        el.slotTabDark.classList.toggle(\"active\", uiState.editingSlot === \"dark\");\n\n        el.slotDotLight.style.backgroundColor = lightTheme.bgHex || lightTheme.bg;\n        el.slotDotDark.style.backgroundColor = darkTheme.bgHex || darkTheme.bg;\n        el.slotValLight.textContent = lightTheme.name || lightTheme.label;\n        el.slotValDark.textContent = darkTheme.name || darkTheme.label;\n\n        el.liveDotLight.style.display = activeSlot === \"light\" ? \"inline-flex\" : \"none\";\n        el.liveDotDark.style.display = activeSlot === \"dark\" ? \"inline-flex\" : \"none\";\n\n        var currentSlotThemeId = uiState.editingSlot === \"dark\" ? settings.darkThemeId : settings.lightThemeId;\n        var currentCustomHex = uiState.editingSlot === \"dark\"\n          ? (settings.customDarkBgHex || \"#2B2D42\")\n          : (settings.customBgHex || \"#3A5A40\");\n        var editingTheme = getSlotTheme(uiState.editingSlot);\n        var editingDisplayName = currentSlotThemeId === \"custom\" ? \"自定义\" : (editingTheme.name || editingTheme.label);\n\n        el.swatchMetaSlot.textContent = (uiState.editingSlot === \"dark\" ? \"深色\" : \"浅色\") + \" · \" + editingDisplayName;\n\n        var cardsHtml = PRESET_ORDER.map(function (id) {\n          var t = THEME_PRESETS[id];\n          var isSelected = currentSlotThemeId === id;\n          var label = escapeHtml((t.name || t.label) + \" · \" + (t.bgHex || t.bg));\n          var bg = t.bgHex || t.bg;\n          return '<button type=\"button\" class=\"swatch-card' + (isSelected ? \" selected\" : \"\") + '\" data-theme-id=\"' + escapeHtml(id) + '\" title=\"' + label + '\" aria-label=\"' + label + '\" aria-pressed=\"' + (isSelected ? \"true\" : \"false\") + '\" style=\"background:' + bg + ';\">' +\n            '<span class=\"swatch-temp\" style=\"color:' + t.tempAccent + ';\" aria-hidden=\"true\">22</span>' +\n            '<span class=\"swatch-timeline\" aria-hidden=\"true\">' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + t.timelineDayLight + ';\"></span>' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + t.timelineDayDark + ';\"></span>' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:0.85;background:' + t.timelineRain + ';\"></span>' +\n              '<span class=\"swatch-tl-seg\" style=\"flex:1.35;background:' + t.timelineNightDark + ';\"></span>' +\n            '</span>' +\n            '<span class=\"swatch-check\" aria-hidden=\"true\">✓</span>' +\n          '</button>';\n        }).join(\"\");\n\n        var customPreview = buildCustomTheme(currentCustomHex, uiState.editingSlot === \"dark\");\n        var isCustomSelected = currentSlotThemeId === \"custom\";\n        var customBg = customPreview.bgHex || customPreview.bg;\n        var customLabel = escapeHtml(\"自定义 · \" + customBg);\n        cardsHtml += '<button type=\"button\" class=\"swatch-card' + (isCustomSelected ? \" selected\" : \"\") + '\" data-theme-id=\"custom\" title=\"' + customLabel + '\" aria-label=\"' + customLabel + '\" aria-pressed=\"' + (isCustomSelected ? \"true\" : \"false\") + '\" style=\"background:' + customBg + ';\">' +\n          '<span class=\"swatch-temp\" style=\"color:' + customPreview.tempAccent + ';\" aria-hidden=\"true\">22</span>' +\n          '<span class=\"swatch-timeline\" aria-hidden=\"true\">' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + customPreview.timelineDayLight + ';\"></span>' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:1.1;background:' + customPreview.timelineDayDark + ';\"></span>' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:0.85;background:' + customPreview.timelineRain + ';\"></span>' +\n            '<span class=\"swatch-tl-seg\" style=\"flex:1.35;background:' + customPreview.timelineNightDark + ';\"></span>' +\n          '</span>' +\n          '<span class=\"swatch-custom-badge\" style=\"color:' + customPreview.textPrimary + ';\" aria-hidden=\"true\">HEX</span>' +\n          '<span class=\"swatch-check\" aria-hidden=\"true\">✓</span>' +\n        '</button>';\n\n        el.swatchGrid.innerHTML = cardsHtml;\n\n        var normHex = normalizeHex(currentCustomHex) || \"#3A5A40\";\n        el.customColorPicker.value = normHex;\n        if (document.activeElement !== el.customHexInput) {\n          el.customHexInput.value = normHex;\n          el.customHexInput.classList.remove(\"invalid\");\n        }\n\n      }\n\n      function renderQuickDots() {\n        el.quickDots.innerHTML = QUICK_CUSTOM_HEX.map(function (hex) {\n          return '<button type=\"button\" class=\"quick-dot\" data-quick-hex=\"' + hex + '\" style=\"background:' + hex + ';\" title=\"' + hex + '\"></button>';\n        }).join(\"\");\n      }\n\n      function renderControls() {\n        renderSeg(el.appearanceSeg, settings.appearanceMode);\n        renderSeg(el.mediumModeSeg, settings.mediumMode || \"overview\");\n        renderSeg(el.tempUnitSeg, settings.tempUnit);\n        renderSeg(el.granularitySeg, settings.locationGranularity);\n        renderSeg(el.cacheModeSeg, settings.cacheMode);\n\n        var minutesBtn = el.cacheModeSeg && el.cacheModeSeg.querySelector('button[data-val=\"minutes\"]');\n        if (minutesBtn) {\n          var mins = (typeof META.cacheMinutes === \"number\" && META.cacheMinutes > 0) ? META.cacheMinutes : 20;\n          minutesBtn.textContent = mins + \" 分钟\";\n        }\n\n        el.toggleSpeckle.checked = !!settings.enableSpeckleTexture;\n        el.toggleMac.checked = !!settings.macContinuityMode;\n        el.toggleSuffix.checked = !!settings.showLocationSuffix;\n      }\n\n      function renderBottomBar() {\n        var dirty = getDirtyFields();\n        if (dirty.length > 0) {\n          el.btnSaveDone.classList.add(\"dirty\");\n          el.btnSaveDone.textContent = \"保存更改 (\" + dirty.length + \")\";\n        } else {\n          el.btnSaveDone.classList.remove(\"dirty\");\n          el.btnSaveDone.textContent = \"完成\";\n        }\n      }\n\n      function renderInspector() {\n        var dirty = getDirtyFields();\n        el.dirtyStatusMeta.textContent = dirty.length > 0\n          ? (\"已修改 \" + dirty.length + \" 项\" + (isLocationDisplayDirty() ? \"（将清天气缓存）\" : \"\"))\n          : \"与已保存状态一致\";\n\n        el.inspectorBody.classList.toggle(\"open\", uiState.inspectorOpen);\n        el.inspectorChevron.textContent = uiState.inspectorOpen ? \"▴\" : \"▾\";\n\n        var snapshot = {\n          settings: settings,\n          dirtyFields: dirty,\n          locationDisplayDirty: isLocationDisplayDirty(),\n          bridgeEnabled: Boolean(window.__SCRIPTABLE_BRIDGE_ENABLED__),\n          recentBridgeCalls: uiState.bridgeLog\n        };\n        el.jsonPreview.textContent = JSON.stringify(snapshot, null, 2);\n      }\n\n      function renderAll() {\n        renderLiveStage();\n        if (typeof renderCredentialCard === \"function\") renderCredentialCard();\n        renderThemeControls();\n        renderControls();\n        renderBottomBar();\n        renderInspector();\n      }\n\n      function syncFromNativeResult(res, markSaved) {\n        if (!res || typeof res !== \"object\") return;\n        if (res.settings && typeof res.settings === \"object\") {\n          settings = Object.assign({}, DEFAULT_USER_SETTINGS, res.settings);\n          if (markSaved || res.saved) {\n            baselineSettings = Object.assign({}, settings);\n          }\n        } else if (markSaved || res.saved) {\n          baselineSettings = Object.assign({}, settings);\n        }\n        if (res.weatherSnapshot && typeof res.weatherSnapshot === \"object\") {\n          weatherSnapshot = res.weatherSnapshot;\n        }\n        if (res.credentialState && typeof res.credentialState === \"object\") {\n          credentialState = Object.assign({}, credentialState, res.credentialState);\n          credUi.authType = credentialState.authType === \"token\" ? \"token\" : \"key\";\n          if (credentialState.authStatus === \"invalid\" && credentialState.authErrorMessage) {\n            credUi.errorMessage = credentialState.authErrorMessage;\n          } else if (credentialState.authStatus === \"valid\") {\n            credUi.errorMessage = \"\";\n          }\n        }\n        if (typeof res.onboardingMode === \"boolean\") {\n          onboardingMode = res.onboardingMode;\n        } else if (res.credentialState) {\n          onboardingMode = !credentialState.configured || credentialState.authStatus === \"invalid\";\n        }\n        renderAll();\n      }\n\n      /* 16. Apply Custom Color Helper */\n      function applyCustomHex(hex, notify) {\n        var norm = normalizeHex(hex);\n        if (!norm) {\n          el.customHexInput.classList.add(\"invalid\");\n          if (notify) showToast(\"请输入有效的 6 位十六进制色值，如 #3A5A40\");\n          return;\n        }\n        el.customHexInput.classList.remove(\"invalid\");\n        if (uiState.editingSlot === \"dark\") {\n          settings.darkThemeId = \"custom\";\n          settings.customDarkBgHex = norm;\n        } else {\n          settings.lightThemeId = \"custom\";\n          settings.customBgHex = norm;\n        }\n        renderAll();\n        if (notify) showToast(\"已应用自定义色 \" + norm);\n      }\n\n      /* 17. Event Bindings */\n      el.collapseStageBtn.addEventListener(\"click\", function () {\n        uiState.stageCollapsed = !uiState.stageCollapsed;\n        renderLiveStage();\n      });\n\n      el.toggleUiThemeBtn.addEventListener(\"click\", function () {\n        var order = [\"auto\", \"light\", \"dark\"];\n        var next = order[(order.indexOf(uiState.uiThemeOverride) + 1) % order.length];\n        uiState.uiThemeOverride = next;\n        var root = document.documentElement;\n        if (next === \"auto\") {\n          root.removeAttribute(\"data-ui-theme\");\n          el.uiThemeLabel.textContent = \"自动\";\n        } else if (next === \"light\") {\n          root.setAttribute(\"data-ui-theme\", \"light\");\n          el.uiThemeLabel.textContent = \"浅色UI\";\n        } else {\n          root.setAttribute(\"data-ui-theme\", \"dark\");\n          el.uiThemeLabel.textContent = \"深色UI\";\n        }\n      });\n\n      var miniSeg = document.querySelector(\".mini-seg\");\n      if (miniSeg) {\n        miniSeg.addEventListener(\"click\", function (e) {\n          var btn = e.target.closest(\"button[data-size]\");\n          if (!btn) return;\n          uiState.previewSize = btn.getAttribute(\"data-size\");\n          renderLiveStage();\n        });\n      }\n\n      el.simSystemBtn.addEventListener(\"click\", function () {\n        uiState.simulatedSystemDark = !uiState.simulatedSystemDark;\n        if (settings.appearanceMode === \"system\") {\n          uiState.editingSlot = uiState.simulatedSystemDark ? \"dark\" : \"light\";\n        }\n        renderAll();\n        showToast(\"已切换模拟系统外观为\" + (uiState.simulatedSystemDark ? \"深色\" : \"浅色\"));\n      });\n\n      el.appearanceSeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.appearanceMode = btn.getAttribute(\"data-val\");\n        uiState.editingSlot = getActiveSlot();\n        renderAll();\n      });\n\n      el.slotTabLight.addEventListener(\"click\", function () {\n        uiState.editingSlot = \"light\";\n        if (settings.appearanceMode === \"system\" && uiState.simulatedSystemDark) {\n          uiState.simulatedSystemDark = false;\n        }\n        renderAll();\n      });\n\n      el.slotTabDark.addEventListener(\"click\", function () {\n        uiState.editingSlot = \"dark\";\n        if (settings.appearanceMode === \"system\" && !uiState.simulatedSystemDark) {\n          uiState.simulatedSystemDark = true;\n        }\n        renderAll();\n      });\n\n      el.swatchGrid.addEventListener(\"click\", function (e) {\n        var card = e.target.closest(\".swatch-card\");\n        if (!card) return;\n        var id = card.getAttribute(\"data-theme-id\");\n        if (uiState.editingSlot === \"dark\") {\n          settings.darkThemeId = id;\n          if (id === \"custom\" && !settings.customDarkBgHex) {\n            settings.customDarkBgHex = \"#2B2D42\";\n          }\n        } else {\n          settings.lightThemeId = id;\n          if (id === \"custom\" && !settings.customBgHex) {\n            settings.customBgHex = \"#3A5A40\";\n          }\n        }\n        renderAll();\n      });\n\n      el.customColorPicker.addEventListener(\"input\", function (e) {\n        el.customHexInput.value = e.target.value.toUpperCase();\n        applyCustomHex(e.target.value, false);\n      });\n\n      el.customHexInput.addEventListener(\"input\", function (e) {\n        var val = e.target.value.trim();\n        if (val && val[0] !== \"#\") val = \"#\" + val;\n        if (normalizeHex(val)) {\n          applyCustomHex(val, false);\n        }\n      });\n\n      el.applyCustomBtn.addEventListener(\"click\", function () {\n        applyCustomHex(el.customHexInput.value, true);\n      });\n\n      el.quickDots.addEventListener(\"click\", function (e) {\n        var dot = e.target.closest(\".quick-dot\");\n        if (!dot) return;\n        var hex = dot.getAttribute(\"data-quick-hex\");\n        el.customHexInput.value = hex;\n        applyCustomHex(hex, true);\n      });\n\n      el.toggleSpeckle.addEventListener(\"change\", function () {\n        settings.enableSpeckleTexture = el.toggleSpeckle.checked;\n        renderAll();\n      });\n\n      el.toggleMac.addEventListener(\"change\", function () {\n        settings.macContinuityMode = el.toggleMac.checked;\n        renderAll();\n      });\n\n      if (el.mediumModeSeg) {\n        el.mediumModeSeg.addEventListener(\"click\", function (e) {\n          var btn = e.target.closest(\"button[data-val]\");\n          if (!btn) return;\n          settings.mediumMode = btn.getAttribute(\"data-val\");\n          renderAll();\n        });\n      }\n\n      el.tempUnitSeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.tempUnit = btn.getAttribute(\"data-val\");\n        renderAll();\n      });\n\n      el.granularitySeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.locationGranularity = btn.getAttribute(\"data-val\");\n        renderAll();\n      });\n\n      el.toggleSuffix.addEventListener(\"change\", function () {\n        settings.showLocationSuffix = el.toggleSuffix.checked;\n        renderAll();\n      });\n\n      el.cacheModeSeg.addEventListener(\"click\", function (e) {\n        var btn = e.target.closest(\"button[data-val]\");\n        if (!btn) return;\n        settings.cacheMode = btn.getAttribute(\"data-val\");\n        renderAll();\n      });\n\n      el.btnRefreshPreview.addEventListener(\"click\", function () {\n        showToast(\"正在刷新最新天气数据...\");\n        sendToNative(\"refresh_preview\", { settings: Object.assign({}, settings) }).then(function (res) {\n          syncFromNativeResult(res, false);\n          showToast((res && res.message) || \"已刷新最新天气数据\");\n        });\n      });\n\n      el.btnClearCache.addEventListener(\"click\", function () {\n        showToast(\"正在清除缓存并强制刷新...\");\n        sendToNative(\"clear_cache_refresh\", { settings: Object.assign({}, settings) }).then(function (res) {\n          syncFromNativeResult(res, true);\n          showToast((res && res.message) || \"已清除缓存并强制刷新\");\n        });\n      });\n\n      el.btnResetDefaults.addEventListener(\"click\", function () {\n        el.resetModal.classList.add(\"open\");\n      });\n\n      el.cancelResetBtn.addEventListener(\"click\", function () {\n        el.resetModal.classList.remove(\"open\");\n      });\n\n      el.confirmResetBtn.addEventListener(\"click\", function () {\n        settings = Object.assign({}, DEFAULT_USER_SETTINGS);\n        uiState.editingSlot = getActiveSlot();\n        el.resetModal.classList.remove(\"open\");\n        renderAll();\n        sendToNative(\"reset_defaults\", { settings: Object.assign({}, settings) }).then(function (res) {\n          syncFromNativeResult(res, true);\n          showToast((res && res.message) || \"已恢复默认设置\");\n        });\n      });\n\n      el.btnToggleInspector.addEventListener(\"click\", function () {\n        uiState.inspectorOpen = !uiState.inspectorOpen;\n        renderInspector();\n      });\n\n      el.btnCopyJson.addEventListener(\"click\", function () {\n        var text = JSON.stringify(settings, null, 2);\n        if (window.__SCRIPTABLE_BRIDGE_ENABLED__) {\n          sendToNative(\"copy_json\", { text: text }).then(function (res) {\n            showToast((res && res.message) || \"配置 JSON 已复制到剪贴板\");\n          });\n          return;\n        }\n        if (navigator.clipboard && navigator.clipboard.writeText) {\n          navigator.clipboard.writeText(text).then(function () {\n            showToast(\"配置 JSON 已复制到剪贴板\");\n          }).catch(function () {\n            showToast(\"复制失败，请手动选中复制\");\n          });\n        } else {\n          showToast(\"当前环境不支持自动剪贴板，请手动选中复制\");\n        }\n      });\n\n      el.btnNativePreview.addEventListener(\"click\", function () {\n        var activeSlot = getActiveSlot();\n        var theme = getSlotTheme(activeSlot);\n        var sizeName = { small: \"小号 Small\", medium: \"中号 Medium\", large: \"大号 Large\" }[uiState.previewSize];\n        var themeName = theme.name || theme.label || \"\";\n        el.nativePreviewCaption.textContent = \"原生预览 · \" + sizeName + \" · \" + themeName;\n        el.nativePreviewMount.innerHTML = '' +\n          '<div class=\"widget-frame size-' + uiState.previewSize + (uiState.previewSize === \"medium\" && settings.mediumMode === \"daily\" ? \" mode-daily\" : \"\") + (settings.macContinuityMode ? \" mac-mode\" : \"\") + '\" style=\"background:' + (theme.bgHex || theme.bg) + ';\">' +\n            '<svg class=\"widget-grain' + (settings.enableSpeckleTexture ? \" enabled\" : \"\") + '\" width=\"100%\" height=\"100%\" preserveAspectRatio=\"none\"><rect width=\"100%\" height=\"100%\" filter=\"url(#paperGrainFilter)\" /></svg>' +\n            '<div class=\"widget-inner\">' + buildWidgetHtml(theme, uiState.previewSize) + '</div>' +\n          '</div>';\n        el.nativePreviewModal.classList.add(\"open\");\n        sendToNative(\"native_preview\", {\n          settings: Object.assign({}, settings),\n          previewFamily: uiState.previewSize,\n          locationDisplayDirty: isLocationDisplayDirty()\n        }).then(function (res) {\n          syncFromNativeResult(res, true);\n          if (res && res.message) showToast(res.message);\n        });\n      });\n\n      el.closeNativePreviewBtn.addEventListener(\"click\", function () {\n        el.nativePreviewModal.classList.remove(\"open\");\n      });\n\n      el.btnSaveDone.addEventListener(\"click\", function () {\n        var dirty = getDirtyFields();\n        var locDirty = isLocationDisplayDirty();\n        sendToNative(\"save_settings\", {\n          settings: Object.assign({}, settings),\n          locationDisplayDirty: locDirty\n        }).then(function (res) {\n          syncFromNativeResult(res, true);\n          if (res && res.message) {\n            showToast(res.message);\n          } else if (dirty.length > 0) {\n            showToast(locDirty ? \"设置已保存（已标记刷新天气缓存）\" : \"设置已保存（共 \" + dirty.length + \" 项更改）\");\n          } else {\n            showToast(\"配置无变动，已完成\");\n          }\n        });\n      });\n\n      [el.resetModal, el.nativePreviewModal].forEach(function (modal) {\n        modal.addEventListener(\"click\", function (e) {\n          if (e.target === modal) modal.classList.remove(\"open\");\n        });\n      });\n\n      /* 18. Expose Helpers for Automated Verification & Boot */\n      window.__WEATHER_MENU_API__ = {\n        buildCustomTheme: buildCustomTheme,\n        stripLocationSuffix: stripLocationSuffix,\n        renderWeatherSvg: renderWeatherSvg,\n        computeTempDisplayDimensions: computeTempDisplayDimensions,\n        renderTempNumberHtml: renderTempNumberHtml,\n        buildWidgetHtml: buildWidgetHtml,\n        renderThemeControls: renderThemeControls,\n        renderLiveStage: renderLiveStage\n      };\n\n      /* 17.5 QWeather Credentials Card Logic */\n      var credEl = {\n        sampleBadge: document.getElementById(\"onboardingSampleBadge\"),\n        overrideBadge: document.getElementById(\"credOverrideBadge\"),\n        card: document.getElementById(\"credCard\"),\n        summaryBtn: document.getElementById(\"credSummaryBtn\"),\n        statusDot: document.getElementById(\"credStatusDot\"),\n        summaryText: document.getElementById(\"credSummaryText\"),\n        summaryAction: document.getElementById(\"credSummaryAction\"),\n        body: document.getElementById(\"credBody\"),\n        errorBanner: document.getElementById(\"credErrorBanner\"),\n        infoBanner: document.getElementById(\"credInfoBanner\"),\n        guide: document.getElementById(\"credGuide\"),\n        authTypeSeg: document.getElementById(\"credAuthTypeSeg\"),\n        savedBox: document.getElementById(\"credSavedBox\"),\n        savedHostMask: document.getElementById(\"credSavedHostMask\"),\n        savedSecretLabel: document.getElementById(\"credSavedSecretLabel\"),\n        savedSecretMask: document.getElementById(\"credSavedSecretMask\"),\n        btnCopyCredHost: document.getElementById(\"btnCopyCredHost\"),\n        btnCopyCredSecret: document.getElementById(\"btnCopyCredSecret\"),\n        hostInput: document.getElementById(\"credHostInput\"),\n        secretLabel: document.getElementById(\"credSecretLabel\"),\n        secretInput: document.getElementById(\"credSecretInput\"),\n        btnOpenGuide: document.getElementById(\"btnOpenGuide\"),\n        btnOpenConsole: document.getElementById(\"btnOpenConsole\"),\n        btnOpenDocs: document.getElementById(\"btnOpenDocs\"),\n        btnTestSaveCred: document.getElementById(\"btnTestSaveCred\"),\n        btnClearCred: document.getElementById(\"btnClearCred\"),\n        clearCredModal: document.getElementById(\"clearCredModal\"),\n        cancelClearCredBtn: document.getElementById(\"cancelClearCredBtn\"),\n        confirmClearCredBtn: document.getElementById(\"confirmClearCredBtn\")\n      };\n\n      var PROTO_RE = new RegExp(\"^ht\" + \"tps?://\", \"i\");\n      function cleanHostClient(raw) {\n        var s = String(raw || \"\").trim();\n        if (!s) return \"\";\n        s = s.replace(PROTO_RE, \"\");\n        var slashIdx = s.indexOf(\"/\");\n        if (slashIdx >= 0) s = s.slice(0, slashIdx);\n        var qIdx = s.indexOf(\"?\");\n        if (qIdx >= 0) s = s.slice(0, qIdx);\n        return s.replace(/\\s+/g, \"\").toLowerCase();\n      }\n\n      function isLegacyHostClient(host) {\n        var h = cleanHostClient(host);\n        return h === \"devapi.qweather.com\" || h === \"api.qweather.com\" || h === \"geoapi.qweather.com\";\n      }\n\n      function looksLikeJwtClient(val) {\n        return /^eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+$/.test(String(val || \"\").trim());\n      }\n\n      function renderCredentialCard() {\n        if (!credEl.card) return;\n        var needsAttention = !credentialState.configured || credentialState.authStatus === \"invalid\";\n        if (credEl.sampleBadge) {\n          credEl.sampleBadge.style.display = (onboardingMode || needsAttention) ? \"block\" : \"none\";\n        }\n        if (credEl.overrideBadge) {\n          credEl.overrideBadge.style.display = credentialState.overriddenByWidgetParam ? \"inline-block\" : \"none\";\n        }\n        credEl.card.classList.toggle(\"needs-attention\", needsAttention);\n        credEl.statusDot.className = \"cred-status-dot\" +\n          (credentialState.authStatus === \"invalid\" ? \" invalid\" : (!credentialState.configured ? \" missing\" : \"\"));\n\n        var authLabel = credentialState.authType === \"token\" ? \"JWT Token\" : \"API Key\";\n        if (credentialState.authStatus === \"invalid\") {\n          credEl.summaryText.textContent = \"凭据已失效 · 请重新配置\";\n        } else if (credentialState.configured) {\n          credEl.summaryText.textContent = \"已连接 · 凭据已隐藏 · \" + authLabel;\n        } else {\n          credEl.summaryText.textContent = \"未配置和风天气凭据 · 请完成下方 2 项填写\";\n        }\n        credEl.summaryAction.textContent = credUi.expanded ? \"收起 ▴\" : (credentialState.configured ? \"修改 ▾\" : \"展开 ▾\");\n        credEl.summaryBtn.setAttribute(\"aria-expanded\", credUi.expanded ? \"true\" : \"false\");\n        credEl.body.classList.toggle(\"open\", credUi.expanded);\n\n\n        if (credUi.errorMessage) {\n          credEl.errorBanner.textContent = credUi.errorMessage;\n          credEl.errorBanner.style.display = \"block\";\n        } else {\n          credEl.errorBanner.style.display = \"none\";\n        }\n\n        if (credUi.infoMessage) {\n          credEl.infoBanner.textContent = credUi.infoMessage;\n          credEl.infoBanner.style.display = \"block\";\n        } else if (credentialState.isLegacyHost) {\n          credEl.infoBanner.textContent = \"检测到旧公共域名，和风天气已逐步停用旧域名，建议改用控制台专属 *.qweatherapi.com 域名。\";\n          credEl.infoBanner.style.display = \"block\";\n        } else {\n          credEl.infoBanner.style.display = \"none\";\n        }\n\n        var segBtns = credEl.authTypeSeg.querySelectorAll(\".seg-btn\");\n        for (var i = 0; i < segBtns.length; i++) {\n          segBtns[i].classList.toggle(\"active\", segBtns[i].getAttribute(\"data-val\") === credUi.authType);\n        }\n        credEl.secretLabel.textContent = credUi.authType === \"token\" ? \"JWT Token\" : \"API Key\";\n        credEl.hostInput.placeholder = credentialState.configured && credentialState.hostMasked\n          ? \"已保存（****************，留空保持不变）\"\n          : \"粘贴专属 API Host（*.qweatherapi.com）\";\n        credEl.secretInput.placeholder = (credentialState.configured && credentialState.credentialMasked && credentialState.authType === credUi.authType)\n          ? \"已保存（****************，留空保持不变）\"\n          : (credUi.authType === \"token\" ? \"粘贴 eyJ... 开头的 JWT Token\" : \"粘贴 32 位 API Key\");\n\n        if (credEl.savedBox) {\n          credEl.savedBox.style.display = credentialState.configured ? \"block\" : \"none\";\n          if (credentialState.configured) {\n            if (credEl.savedHostMask) credEl.savedHostMask.textContent = credentialState.hostMasked || \"****************\";\n            if (credEl.savedSecretLabel) credEl.savedSecretLabel.textContent = credentialState.authType === \"token\" ? \"当前已保存 JWT Token\" : \"当前已保存 API Key\";\n            if (credEl.savedSecretMask) credEl.savedSecretMask.textContent = credentialState.credentialMasked || \"****************\";\n            if (credEl.btnCopyCredSecret) credEl.btnCopyCredSecret.textContent = credentialState.authType === \"token\" ? \"复制 Token\" : \"复制 Key\";\n          }\n        }\n\n        credEl.btnClearCred.classList.toggle(\"is-hidden\", !credentialState.hasSavedInKeychain);\n        credEl.btnTestSaveCred.disabled = credUi.testing;\n        credEl.btnTestSaveCred.textContent = credUi.testing ? \"测试连接中...\" : \"测试并保存\";\n      }\n\n      if (credEl.summaryBtn) {\n        credEl.summaryBtn.addEventListener(\"click\", function () {\n          credUi.expanded = !credUi.expanded;\n          renderCredentialCard();\n        });\n      }\n      if (credEl.authTypeSeg) {\n        credEl.authTypeSeg.addEventListener(\"click\", function (e) {\n          var btn = e.target.closest(\".seg-btn\");\n          if (!btn) return;\n          var val = btn.getAttribute(\"data-val\");\n          if (val === \"key\" || val === \"token\") {\n            credUi.authType = val;\n            renderCredentialCard();\n          }\n        });\n      }\n      if (credEl.hostInput) {\n        credEl.hostInput.addEventListener(\"blur\", function () {\n          var cleaned = cleanHostClient(credEl.hostInput.value);\n          if (cleaned) credEl.hostInput.value = cleaned;\n          if (isLegacyHostClient(cleaned)) {\n            credUi.infoMessage = \"检测到旧公共域名，建议使用和风控制台提供的专属 *.qweatherapi.com 域名。\";\n          } else if (credUi.infoMessage && credUi.infoMessage.indexOf(\"旧公共域名\") >= 0) {\n            credUi.infoMessage = \"\";\n          }\n          renderCredentialCard();\n        });\n      }\n      if (credEl.secretInput) {\n        credEl.secretInput.addEventListener(\"input\", function () {\n          var v = String(credEl.secretInput.value || \"\").trim();\n          if (credUi.authType === \"key\" && looksLikeJwtClient(v)) {\n            credUi.authType = \"token\";\n            credUi.infoMessage = \"已识别到 JWT Token 格式（eyJ...），已自动切换认证方式为 JWT Token。\";\n            renderCredentialCard();\n            showToast(\"已自动切换为 JWT Token 模式\");\n          }\n        });\n      }\n      if (credEl.btnOpenGuide) {\n        credEl.btnOpenGuide.addEventListener(\"click\", function () {\n          sendToNative(\"open_url\", { target: \"guide\" }).then(function (res) {\n            if (res && res.ok === false && res.message) showToast(res.message);\n          });\n        });\n      }\n      if (credEl.btnOpenConsole) {\n        credEl.btnOpenConsole.addEventListener(\"click\", function () {\n          sendToNative(\"open_url\", { target: \"console\" }).then(function (res) {\n            if (res && res.ok === false && res.message) showToast(res.message);\n          });\n        });\n      }\n      if (credEl.btnOpenDocs) {\n        credEl.btnOpenDocs.addEventListener(\"click\", function () {\n          sendToNative(\"open_url\", { target: \"docs\" }).then(function (res) {\n            if (res && res.ok === false && res.message) showToast(res.message);\n          });\n        });\n      }\n      if (credEl.btnCopyCredHost) {\n        credEl.btnCopyCredHost.addEventListener(\"click\", function () {\n          sendToNative(\"copy_credential\", { field: \"host\" }).then(function (res) {\n            showToast((res && res.message) || (res && res.ok ? \"已复制完整 API Host\" : \"复制失败\"));\n          });\n        });\n      }\n      if (credEl.btnCopyCredSecret) {\n        credEl.btnCopyCredSecret.addEventListener(\"click\", function () {\n          sendToNative(\"copy_credential\", { field: \"secret\" }).then(function (res) {\n            showToast((res && res.message) || (res && res.ok ? \"已复制完整密钥\" : \"复制失败\"));\n          });\n        });\n      }\n      if (credEl.btnTestSaveCred) {\n        credEl.btnTestSaveCred.addEventListener(\"click\", function () {\n          var host = cleanHostClient(credEl.hostInput.value);\n          var secret = String(credEl.secretInput.value || \"\").trim();\n          if (host) credEl.hostInput.value = host;\n          var canReuseHost = Boolean(credentialState.configured && credentialState.hostMasked);\n          var canReuseSecret = Boolean(credentialState.configured && credentialState.credentialMasked && credentialState.authType === credUi.authType);\n          if (!host && !secret) {\n            credUi.errorMessage = credentialState.configured\n              ? \"请填写需要更新的 API Host 或\" + (credUi.authType === \"token\" ? \" JWT Token\" : \" API Key\") + \"。\"\n              : \"请先填写和风专属 API Host（*.qweatherapi.com）。\";\n            renderCredentialCard();\n            return;\n          }\n          if (!host && !canReuseHost) {\n            credUi.errorMessage = \"请先填写和风专属 API Host（*.qweatherapi.com）。\";\n            renderCredentialCard();\n            return;\n          }\n          if (!secret && !canReuseSecret) {\n            credUi.errorMessage = \"请填写 \" + (credUi.authType === \"token\" ? \"JWT Token\" : \"API Key\") + \"。\";\n            renderCredentialCard();\n            return;\n          }\n          var authType = secret && looksLikeJwtClient(secret) ? \"token\" : credUi.authType;\n          credUi.authType = authType;\n          credUi.testing = true;\n          credUi.errorMessage = \"\";\n          credUi.infoMessage = \"\";\n          renderCredentialCard();\n\n          var payload = {\n            apiHost: host,\n            authType: authType,\n            apiKey: authType === \"key\" ? secret : \"\",\n            jwtToken: authType === \"token\" ? secret : \"\"\n          };\n          sendToNative(\"test_and_save_credentials\", payload).then(function (res) {\n            credUi.testing = false;\n            if (res && res.ok) {\n              credEl.hostInput.value = \"\";\n              credEl.secretInput.value = \"\";\n              credUi.expanded = false;\n              credUi.errorMessage = \"\";\n              credUi.infoMessage = res.isLegacyHost\n                ? \"连接成功，但当前为旧公共域名，建议尽快切换至专属 *.qweatherapi.com 域名。\"\n                : \"\";\n              syncFromNativeResult(res, false);\n              showToast(res.message || \"连接成功，已保存并刷新真实天气\");\n            } else {\n              credUi.errorMessage = (res && res.message) || \"连接测试失败，请检查 API Host 与密钥。\";\n              renderCredentialCard();\n              showToast(\"连接测试失败\");\n            }\n          });\n        });\n      }\n      if (credEl.btnClearCred && credEl.clearCredModal) {\n        credEl.btnClearCred.addEventListener(\"click\", function () {\n          credEl.clearCredModal.classList.add(\"open\");\n        });\n        credEl.cancelClearCredBtn.addEventListener(\"click\", function () {\n          credEl.clearCredModal.classList.remove(\"open\");\n        });\n        credEl.clearCredModal.addEventListener(\"click\", function (e) {\n          if (e.target === credEl.clearCredModal) credEl.clearCredModal.classList.remove(\"open\");\n        });\n        credEl.confirmClearCredBtn.addEventListener(\"click\", function () {\n          credEl.clearCredModal.classList.remove(\"open\");\n          sendToNative(\"clear_credentials\", { confirmed: true }).then(function (res) {\n            if (res && res.ok) {\n              credEl.hostInput.value = \"\";\n              credEl.secretInput.value = \"\";\n              credUi.expanded = true;\n              credUi.errorMessage = \"\";\n              credUi.infoMessage = \"\";\n              syncFromNativeResult(res, false);\n              showToast(res.message || \"已清除本地保存的和风凭据\");\n            } else {\n              showToast((res && res.message) || \"清除失败\");\n            }\n          });\n        });\n      }\n\n      renderQuickDots();\n      renderAll();\n      window.__WEATHER_MENU_READY__ = true;\n    })();\n  </script>\n</body>\n</html>\n";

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
        let scriptTimer = null;
        const finish = (fn, val) => {
            if (settled) return;
            settled = true;
            if (timerId !== null && typeof clearTimeout === "function") {
                clearTimeout(timerId);
            }
            if (scriptTimer && typeof scriptTimer.invalidate === "function") {
                try {
                    scriptTimer.invalidate();
                } catch (_) {}
                scriptTimer = null;
            }
            fn(val);
        };
        if (typeof setTimeout === "function") {
            timerId = setTimeout(() => {
                finish(reject, new Error(`${label} timed out after ${ms}ms`));
            }, ms);
        } else if (typeof Timer !== "undefined" && typeof Timer.schedule === "function") {
            const intervalMs = Math.max(1, Math.round(Number(ms) || 0));
            scriptTimer = Timer.schedule(intervalMs, false, () => {
                finish(reject, new Error(`${label} timed out after ${ms}ms`));
            });
        }
        task.then(
            val => finish(resolve, val),
            err => finish(reject, err)
        );
    });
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
            {
                macContinuityMode: currentSettings.macContinuityMode,
                mediumMode: normalizeMediumMode(currentSettings.mediumMode),
            }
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
                    message: "已清除本地保存的和风凭据",
                };
            }

            if (action === "open_url") {
                const target = payload && typeof payload.target === "string" ? payload.target.trim() : "";
                const allowlist = {
                    guide: QWEATHER_GUIDE_URL || "https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud",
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

            if (action === "save_settings") {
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
                    message: "已恢复默认设置并保存（已保存的和风凭据不受影响）",
                };
            }

            if (action === "copy_json") {
                const safeJsonText = JSON.stringify(sanitizeUserSettings(currentSettings), null, 2);
                if (copyTextToPasteboard(safeJsonText)) {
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

    return {
        SETTINGS_MODULE_API_VERSION,
        makeColorSwatchImage,
        serializeStateForHtmlScript,
        buildWebViewThemePresets,
        buildSettingsWebViewHtml,
        withTimeout,
        renderTempMaskDataUrl,
        buildWebViewWeatherSnapshot,
        presentSettingsMenuLegacyUITable,
        presentSettingsMenuWebView,
        presentSettingsMenu,
    };
}

if (typeof module !== "undefined" && module.exports) {
    module.exports = {
        SETTINGS_MODULE_API_VERSION,
        createSettingsModule,
    };
}
