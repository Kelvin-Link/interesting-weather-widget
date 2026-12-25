<div align="center">

<h1>Interesting Weather</h1>

<p><a href="./README.md">简体中文</a> · <strong>English</strong></p>

<p>A free, open-source minimalist iOS weather widget for Scriptable — matte paper-grain texture, 13 curated themes, and 16 pure-code vector icons.</p>

<p>
  <a href="./LICENSE"><kbd>License · CC BY-NC-SA 4.0</kbd></a>
  <kbd>Free &amp; Open Source · No Resale</kbd>
  <kbd>Platform · iOS / iPadOS / macOS</kbd>
  <kbd>Engine · Scriptable + QWeather</kbd>
  <kbd>Source · Gitee + GitHub Dual-Source</kbd>
</p>

<p>
  <a href="#quickstart">Quick Start</a> ·
  <a href="https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud">Feishu Visual Guide (ZH) ↗</a> ·
  <a href="#modes">Modes &amp; Themes</a> ·
  <a href="#recipes">Setup Recipes</a> ·
  <a href="https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public">Gitee Mirror</a>
</p>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/hero-dark.webp">
  <source media="(prefers-color-scheme: light)" srcset="./assets/readme/hero-light.webp">
  <img alt="Interesting Weather minimalist iOS weather widget preview" src="./assets/readme/hero-light.webp" width="100%">
</picture>

<p><em>💡 Try switching GitHub between Light and Dark mode — your iPhone Home Screen widget transitions just as quietly at sunset.</em></p>

</div>

<p align="center"><img src="./assets/readme/timeline-divider.svg" alt="" width="100%" height="8"></p>

## 🧱 What It Depends On: 3 Free Building Blocks

Zero backend servers, zero subscription fees, no jailbreak or sideloading — your credentials stay encrypted locally in the iOS Keychain.

![Three free building blocks dependency diagram](./assets/readme/dependencies.webp)

Runtime: [Scriptable (Free on App Store)](https://apps.apple.com/app/scriptable/id1405459188) · Weather Data: [QWeather Console (Free Tier)](https://console.qweather.com) · Dual-Source Mirrors: [GitHub](https://github.com/Kelvin-Link/interesting-weather-widget) / [Gitee](https://gitee.com/cestlavie_lkr/scriptable_weather_widget_public)

- **Scriptable (App Store Runtime)**: Free iOS / iPadOS / macOS app that renders JavaScript directly as native Home Screen widgets — no developer certificate or sideloading required.
- **QWeather Console (Free Personal API)**: Supplies real-time conditions, 24-hour timelines, 7-day forecasts, and `GeoAPI` location lookup over your dedicated `*.qweatherapi.com` host, with keys saved in local iOS Keychain.
- **GitHub + Gitee Dual-Source Sync**: Fetches and updates the core rendering and settings modules automatically with dual-mirror fallback, pre-run syntax checks, and `.bak` rollback safety.

<p align="center"><img src="./assets/readme/timeline-divider.svg" alt="" width="100%" height="8"></p>

<a id="modes"></a>

## 🎨 Modes, Themes & Visual Settings

Fully tailored for `Small`, `Medium`, `Large`, iPad `ExtraLarge`, and macOS Continuity widgets — with `Medium` freely switching between **Today Overview** (`overview`) and **7-Day Forecast** (`daily`).

![All widget sizes, dual Medium modes, paper-grain close-up, and 16 vector weather icons](./assets/readme/modes-bento.webp)

![13 Pantone-inspired theme presets and offline WebView visual settings panel](./assets/readme/themes-static.webp)

- **All Sizes & Dual Medium Modes**: Clean layouts across `Small`, `Medium` (`overview` for current weather + 24-hour timeline, or `daily` for a 7-day forecast), `Large`, iPad `ExtraLarge`, and macOS Continuity (with optional **Mac Safe Width** adaptation).
- **13 Curated Themes & Paper Texture**: Separate light/dark slots across 13 presets plus custom `#RRGGBB` colors with contrast adjustment, optional **v5 matte paper grain**, and **16 pure-code vector icons**.
- **Offline Visual Settings**: Built-in offline WebView configuration UI with live theme preview and connection testing, falling back automatically to a native `UITable` menu if WebView is unavailable.

<a id="recipes"></a>

### ✨ Home Screen Setup Recipes

| Setup Style | Light / Dark Theme Pair | Size & Mode Combo | Key Setting / Parameter |
| :--- | :--- | :--- | :--- |
| **☀️ Dual-Medium Productivity** | Warm Sun Yellow / Deep Slate Night | Top `Medium` Today Overview + Bottom `Medium` 7-Day Forecast | Set bottom widget `Parameter` to `daily` |
| **📜 Japanese Paper Minimalist** | Rice Paper Ink / Hojicha Mocha | `Large` full-week single view | Enable **v5 paper grain** + hide location suffixes |
| **💻 Mac Desktop Continuity** | Celadon Matcha / Pine Ink Green | iPhone widget via macOS Continuity | Enable **Mac Safe Width** adaptation |

<p align="center"><img src="./assets/readme/timeline-divider.svg" alt="" width="100%" height="8"></p>

<a id="quickstart"></a>

## 🚀 Quick Start (3 Minutes)

> [!TIP]
> First time configuring QWeather or Scriptable? Follow the step-by-step screenshot walkthrough:
> **[📖 Open the Feishu Visual Guide: QWeather API Setup & Widget Configuration (Chinese visual walkthrough) ↗](https://ecnrbvyercf4.feishu.cn/wiki/QslZwUUe9iYkqDkHnrJcPuJBnud)**

![4-step quick start workflow](./assets/readme/quickstart.webp)

1. **Get Your Dedicated QWeather Credentials**: Sign in to the [QWeather Console](https://console.qweather.com), copy your dedicated **`*.qweatherapi.com`** API Host (do **not** use deprecated legacy public domains), and create an **API KEY** in your project (enable Weather Forecast and `GeoAPI`).
2. **Install the Lightweight Launcher**: Download the free [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) app from the App Store, create a new script, and paste the full contents of [`QWeatherLauncher.js`](./QWeatherLauncher.js). The first run automatically downloads the rendering and settings modules.
3. **Test & Save Visually**: Run the script to open the offline settings page, enter your API Host and API Key (pasting an `eyJ...` token auto-detects JWT mode), and tap **"Test & Save"** to store credentials securely in your local iOS Keychain.
4. **Add to Your Home Screen**: Add a Scriptable widget of any size and edit it — select your new script under `Script`, set **`When Interacting = Run Script`** (tapping the widget opens Settings), and leave **`Parameter`** empty.

<details>
<summary>🎛️ Advanced: Per-Widget Parameter Reference (click to expand)</summary>

Long-press any Home Screen widget → **Edit Widget** → **`Parameter`** to override behavior for that individual widget:

| `Parameter` Example | Effect |
| :--- | :--- |
| *(empty)* | **Recommended default.** Uses the `main` branch and reads your local Keychain credentials and global settings. |
| `daily` | Applies to this `Medium` widget only, switching it to **7-Day Forecast mode** (pair two `Medium` widgets on one screen for Today + Week). |
| `overview` | Applies to this `Medium` widget only, switching it to **Today Overview mode** (current conditions + 24-hour timeline). |
| `dev` or `branch=dev` | Switches to a specific branch (e.g., testing branch `dev`), isolating its local script and config files from `main`. |
| `branch=dev;mode=daily` | Key-value combo syntax (supports `;`, `&`, or `,` separators) to set both the target branch and `Medium` display mode. |
| `host,key` / `host,key,token` / `branch\|\|payload` | **Legacy credential-parameter compatibility mode** (also supports `host=...;key=...` and JSON). Explicit parameters take precedence over Keychain; clear after migrating. |

</details>

<details>
<summary>🏗️ For Developers: Three-File Decoupled &amp; Anti-Brick Architecture (click to expand)</summary>

This project uses a decoupled **"Lightweight Launcher + Core Render Engine + On-Demand Settings Module"** architecture so background widget refreshes execute only the core render path without ever loading the settings UI:

```text
.
├── QWeatherLauncher.js        # Lightweight launcher (the only file users install in Scriptable)
├── WeatherWidgetQWeather.js   # Core render engine (runs exclusively on Home Screen, 24h throttled sync)
├── WeatherWidgetSettings.js   # Standalone settings module (loaded on demand in-app; UITable fallback)
├── LICENSE                    # CC BY-NC-SA 4.0 open-source license
├── README.md                  # Chinese documentation
└── README.en.md               # English documentation
```

- **`QWeatherLauncher.js`**: Parses `Parameter`, enforces 24h sync throttling in widget mode, runs parallel dual-file updates in-app (Gitee primary + GitHub Raw fallback), performs remote syntax pre-checks, maintains `.bak` auto-rollback, and isolates local files per branch.
- **`WeatherWidgetQWeather.js`**: Executes concurrent QWeather real-time/hourly/7-day and `GeoAPI` requests, multi-layer caching with weak-network fallback, Keychain credential management, 13 themes + custom contrast tuning, v5 paper grain, 16 vector icons, and all widget sizes.
- **`WeatherWidgetSettings.js`**: One-way dependency-injected settings module delivering the offline WebView live-preview configurator, credential connectivity wizard, cache cleanup, and automatic native `UITable` fallback on error.

</details>

<details>
<summary>📜 Full Disclaimer (click to expand)</summary>

1. This project is provided free of charge **"AS IS"** for personal learning and everyday use, with no express or implied warranties of fitness, continuous availability, or accuracy.
2. Weather and location data come from a third-party service (QWeather). The author is not responsible for data anomalies, widget refresh failures, or any direct or indirect losses caused by third-party API policy changes, quota limits, network fluctuations, location inaccuracies, or OS environment differences; by using this project, you acknowledge and assume these risks.
3. Keep your personal QWeather API Host and API Key / JWT Token private — never expose personal credentials in public screenshots or public repositories.
4. For copyright or compliance concerns, please open an Issue in the repository; the author reserves the right to modify or discontinue maintenance at any time.

</details>

> [!CAUTION]
> This project is free and open source under **[CC BY-NC-SA 4.0](./LICENSE)**. Personal learning, daily use, and free ShareAlike redistribution are welcome; **any commercial use, paid repackaging, reselling, or redistribution for profit is strictly prohibited**.
