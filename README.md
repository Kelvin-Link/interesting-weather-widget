<div align="center">

<h1>Interesting Weather</h1>

<p><strong>简体中文</strong> · <a href="./README.en.md">English</a></p>

<p>免费开源的 iOS Scriptable 极简天气小组件 · 温润纸纹 · 13 套主题 · 16 种自绘矢量图标</p>

<p>
  <a href="./LICENSE"><kbd>License · CC BY-NC-SA 4.0</kbd></a>
  <kbd>免费开源 · 严禁倒卖</kbd>
  <kbd>Platform · iOS / iPadOS / macOS</kbd>
  <kbd>Engine · Scriptable + QWeather</kbd>
  <kbd>Source · Gitee + GitHub 双源</kbd>
</p>

<p>
  <a href="#quickstart">快速开始</a> ·
  <a href="https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud">飞书图文教程 ↗</a> ·
  <a href="#modes">模式与主题</a> ·
  <a href="#recipes">桌搭抄作业</a> ·
  <a href="https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public">Gitee 镜像</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/hero-dark.webp">
  <source media="(prefers-color-scheme: light)" srcset="./assets/readme/hero-light.webp">
  <img alt="Interesting Weather 极简天气小组件预览" src="./assets/readme/hero-light.webp" width="100%">
</picture>

<p><em>💡 试试切换 GitHub 的浅色 / 深色外观——装上后，你的 iPhone 桌面每天日落时也会这样安静换装。</em></p>

</div>

<p align="center"><img src="./assets/readme/timeline-divider.svg" alt="" width="100%" height="8"></p>

## 🧱 依赖于什么：3 件免费装备即可开玩

零服务器、零订阅费、无需越狱自签，本机 iOS Keychain 加密保存凭据。

![3 件免费装备依赖图](./assets/readme/dependencies.webp)

运行容器：[Scriptable（App Store 免费）](https://apps.apple.com/app/scriptable/id1405459188) · 天气数据：[和风天气控制台（免费额度）](https://console.qweather.com) · 双源镜像：[GitHub](https://github.com/Kelvin-Link/interesting-weather-widget) / [Gitee](https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public)

<p align="center"><img src="./assets/readme/timeline-divider.svg" alt="" width="100%" height="8"></p>

<a id="modes"></a>

## 🎨 有哪些模式与外观

完整适配小 / 中 / 大 / iPad 超大号与 Mac 连续互通，中号支持「今日概览」与「7 日预报」双模式自由组合。

![全尺寸布局、中号双模式、纸纹微距与 16 种矢量图标](./assets/readme/modes-bento.webp)

![13 套主题 Pantone 色票与离线 WebView 可视化设置页](./assets/readme/themes-static.webp)

<a id="recipes"></a>

### ✨ 桌搭抄作业

| 桌搭人格 | 浅色 / 深色槽位 | 尺寸与模式组合 | 关键设置 / 参数 |
| :--- | :--- | :--- | :--- |
| **☀️ 效率双屏党** | 暖阳黄 / 深灰夜色 | 上中号今日概览 + 下中号 7 日预报 | 下方小组件 `Parameter` 填 `daily` |
| **📜 日系纸感控** | 宣纸墨韵 / 焙茶摩卡 | 大号一屏看全周 | 开启 **v5 纸纹** + 隐藏地名后缀 |
| **💻 Mac 桌搭党** | 青岚抹茶 / 松烟黛绿 | iPhone 连续互通至 macOS 桌面 | 开启 **Mac 安全宽度适配** |

<p align="center"><img src="./assets/readme/timeline-divider.svg" alt="" width="100%" height="8"></p>

<a id="quickstart"></a>

## 🚀 怎么使用（3 分钟上手）

> [!TIP]
> 第一次配置和风天气或 Scriptable？直接对照保姆级图文教程一步步操作最省心：
> **[📖 打开飞书图文保姆级教程：和风天气 API 注册与小组件配置 ↗](https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud)**

![4 步快速上手流程](./assets/readme/quickstart.webp)

1. **获取和风专属凭据**：登录 [和风天气控制台](https://console.qweather.com) 复制专属 **`*.qweatherapi.com`** API Host（勿用已停用的旧公共域名），在项目中创建 **API KEY**（建议勾选天气预报与 `GeoAPI`）。
2. **安装轻量启动器**：在 App Store 安装免费应用 [Scriptable](https://apps.apple.com/app/scriptable/id1405459188)，新建脚本并粘贴 [`QWeatherLauncher.js`](./QWeatherLauncher.js) 全部代码，首次运行自动拉取渲染与设置模块。
3. **可视化测试并保存**：运行脚本打开离线设置页，填入 API Host 与 API Key（粘贴 `eyJ...` 自动识别为 JWT）后点击 **「测试并保存」**，自动写入本机 iOS Keychain。
4. **添加到主屏幕**：添加任意尺寸 Scriptable 小组件并编辑——`Script` 选新建脚本，**`When Interacting = Run Script`**（轻点即可唤出设置页），**`Parameter` 留空**。

<details>
<summary>🎛️ 进阶用法：单个小组件 Parameter 参数速查表（点击展开）</summary>

长按桌面小组件 → **编辑小组件** → **`Parameter`**，可对单个小组件进行独立覆盖：

| `Parameter` 示例 | 作用说明 |
| :--- | :--- |
| *(留空)* | **推荐默认**。使用 `main` 分支，读取本机 Keychain 凭据与设置页全局配置。 |
| `daily` | 仅对当前中号小组件生效，覆盖为 **7 日预报模式**（同屏可放两个中号组件分别看今日与全周）。 |
| `overview` | 仅对当前中号小组件生效，覆盖为 **今日概览模式**（当前天气 + 24 小时时间轴）。 |
| `dev` 或 `branch=dev` | 切换至指定分支（如测试分支 `dev`），自动与 `main` 分支隔离本地脚本与配置文件。 |
| `branch=dev;mode=daily` | 键值组合写法（支持 `;`、`&`、`,` 分隔），同时指定拉取分支与中号显示模式。 |
| `host,key` / `host,key,token` / `branch\|\|payload` | **老用户凭据参数兼容模式**（亦支持 `host=...;key=...` 与 JSON）。显式凭据优先级高于本机 Keychain，建议迁移后清空。 |

</details>

<details>
<summary>🏗️ 给开发者：三文件解耦与防变砖架构说明（点击展开）</summary>

本项目采用 **「轻量启动器 + 核心渲染引擎 + 按需加载设置模块」** 三文件解耦架构，桌面小组件刷新时仅执行核心渲染路径，全程零触碰设置模块：

```text
.
├── QWeatherLauncher.js        # 轻量启动器（用户只需在 Scriptable 中安装此文件）
├── WeatherWidgetQWeather.js   # 核心渲染引擎（桌面态仅运行此文件，24h 节流秒开）
├── WeatherWidgetSettings.js   # 独立设置模块（仅在 App 交互态按需加载，异常降级 UITable）
├── LICENSE                    # CC BY-NC-SA 4.0 开源许可协议
└── README.md                  # 项目说明文档
```

- **`QWeatherLauncher.js`**：解析 `Parameter`、桌面态 24h 节流与 App 态双文件并行同步（Gitee 主源 + GitHub Raw 兜底）、远端语法预检、`.bak` 自动回滚及分支级本地隔离。
- **`WeatherWidgetQWeather.js`**：和风实时/逐时/7 日与 GeoAPI 并发请求、多维缓存与弱网降级、Keychain 凭据管理、13 套主题与自定义对比度、v5 纸纹、16 种矢量图标与全尺寸绘制。
- **`WeatherWidgetSettings.js`**：单向依赖注入的独立设置模块，提供离线 WebView 实时预览设置页、凭据连通性向导、缓存清理与异常原生 `UITable` 降级。

</details>

<details>
<summary>📜 完整免责声明（点击展开）</summary>

1. 本项目按“现状”（AS IS）免费提供，仅供学习交流与个人日常使用，不提供任何明示或暗示的适用性、持续可用性或准确性保证。
2. 天气与地理数据来源于第三方服务（和风天气 QWeather），因第三方接口政策调整、额度限制、网络波动、定位偏差或系统环境差异导致的数据异常、组件无法刷新或其他直接/间接损失，作者不承担任何责任；使用本项目即表示你已知晓并自行承担相关风险。
3. 请妥善保管个人和风天气 API Host 与 API Key / JWT Token，切勿在公开截图或公开仓库中泄露个人凭据。
4. 如有侵权或合规问题，请通过仓库 Issue 联系处理；作者保留随时调整或终止项目维护的权利。

</details>

> [!CAUTION]
> 本项目采用 **[CC BY-NC-SA 4.0](./LICENSE)** 免费开源，允许个人学习、使用与相同方式免费分享，**严禁任何形式的商业用途、付费打包、二次出售或倒卖**。
