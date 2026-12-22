# 💎 Velora Browser

**Windows x64 · Linux preview for Debian/Ubuntu amd64 · Persian and English**

[🇮🇷 فارسی](README.fa.md)  |  [📊 Test report](TESTS.md)  |  [🐧 Linux guide](linux/README.md)  |  [📸 Screenshots](screenshots/)  |  [🧩 Changes](CHANGELOG.md)

![Velora home with a Persian clock, search and pinned sites](screenshots/home.png)

Velora is a desktop browser by **alirezarezaei**. The same HTML, CSS, JavaScript, Vazir fonts and visual assets power both editions. Each platform uses its own native host. Windows 1.8 has local benchmark results. Linux is a preview with separate validation requirements.

## 📦 Choose an edition

| System | Package in the release bundle | Engine | Status |
|:--|:--|:--|:--|
| 🪟 Windows 10/11 x64 | Velora-Setup-Update-1.8-x64.exe | Microsoft WebView2 | Upgrade from 1.7 tested in isolation |
| 🐧 Linux amd64 | velora_1.8.0-1_amd64.deb | Electron 45.8.2 / Chromium | Cross-built preview, native execution pending |
| 🧰 Source | Root of this repository | Both hosts | Build scripts and test notes included |

**Windows** · Close all Velora windows and run the installer under the same Windows account. Existing users can upgrade in place. The installer is unsigned. It downloads WebView2 if needed. Local profiles remain in LocalAppData/VeloraPreview after removal.

**Linux** · From the directory containing the Debian package, run the following commands.

    sudo apt install ./velora_1.8.0-1_amd64.deb
    velora

Install on a recent x86-64 Debian or Ubuntu desktop with a working Chromium sandbox. Do not run the browser as root. No Wine or Windows installation is required. Read the [Linux compatibility notes](linux/README.md) before using the preview.

## 📊 Velora vs Google Chrome · Windows only

| Measurement | Velora 1.7 | Velora 1.8 | Google Chrome 159.0.8154.60 |
|:--|--:|--:|--:|
| Home or blank tab | 478 MiB | **302 MiB** | 381 MiB |
| One initial tab plus 9 local HTML files | 662 MiB | **360 MiB** | 565 MiB |
| Host initialization to first tab | 804 ms | **672 ms** | Not timed |

| Change in the first run | Result |
|:--|--:|
| Ten-tab private memory vs Chrome | **36.3% lower** |
| Ten-tab private memory vs Velora 1.7 | **45.6% lower** |
| First tab ready vs Velora 1.7 | **132 ms earlier** |
| Second 1.8 run | 305 MiB home · 355 MiB ten tabs · 583 ms startup |

The results measure private committed bytes across processes on one Windows PC. Nine small local files favor process reuse. Chrome was given the same files but its tab count was not independently verified. This is not a ten-domain benchmark or a physical RAM guarantee. Velora did not reach half of Chrome’s memory use. **No Linux speed or memory numbers have been measured.** [Method, raw observations and limitations](TESTS.md)

### How the Windows build limits work
- The interface and web content share a WebView2 environment with separate browser profiles.
- Chromium is asked to reuse processes within a site. Tabs sharing a renderer can be affected together by a crash.
- Tab elements and date formatters are reused. Bundled image and font files of unchanged size are left in place.
- Rust determines idle-tab eligibility. WebView2 performs suspension. The default is five minutes, capped at two minutes at ten tabs. Audio playback prevents automatic suspension.

## 🧭 Feature guide

| Area | Controls and behavior |
|:--|:--|
| 🔍 Search | Two search fields, Google by default, Bing and DuckDuckGo, local suggestions, search history only or off, arrow navigation and Enter |
| 📌 Navigation | Horizontal tabs, vertical rail, saved sessions, groups, recently closed tabs, bookmarks, history and editable shortcuts |
| 🌈 Appearance | Light and dark themes, user wallpapers, 20 palettes × 20 compositions, colors, glass controls, typography, Vazir and RTL |
| 🫧 Dock | Pin and edit sites, one or two lines of text, spacing, curves, bounce height, neighbor motion and reduced motion |
| 🕓 Widgets | 90 cards including 30 world clocks, calendar views, focus tools, timers, notes and counters |
| 🧩 Tools | 51 built-in entries in the shared UI, quick access panel, extension pins and trusted ZIP or manifest.json installation |
| 👤 Profiles | Separate website sessions, profile names, photos and colors. Settings, history and bookmarks are shared. Email labels do not authenticate users |
| 📄 Documents | Local HTML and PDF, printing, screenshots, bookmarks export, tab groups and multi-step HTML archives |
| 🔐 Privacy | Cookie controls, cache clearing, optional local activity reports, profile separation and optional history |
| ⚙️ System | Download controls, DNS tools, site preferences and platform-specific background tab management |

Some controls depend on the host. The counts refer to entries in the interface. They are not a claim of native parity.

## 🖥️ Platform compatibility

| Capability | Windows | Linux preview |
|:--|:--|:--|
| Shared interface and visual assets | ✅ | ✅ |
| Tabs, bookmarks, profiles, search and downloads | WebView2 host | Electron host |
| Idle pages | Rust policy + WebView2 | Electron throttling |
| Desktop transparency | Window opacity | Interface styling only |
| Google results styling | WebView2 injection | Electron CSS |
| Extension support | WebView2 subset | Electron subset |
| Passwords / autofill | WebView2 settings | No equivalent integration |
| Activity | Optional local reports | Basic events, no public IP or detailed click classification |
| Offline archive | Full-page image plus MHTML | Visible area plus MHTML |
| Linux installation / hardware testing | — | Pending native verification |

Neither build provides full Chrome Web Store compatibility. Add extensions only from trusted sources. Import transfers supported URLs, not passwords, cookies or signed-in sessions. Review saved archives and reports before sharing them.

## 📸 Screenshots

**Shared shell running in the Electron test host on Windows**

![Electron host screenshot](screenshots/electron.png)

| 🎨 Light studio | 👤 Profiles |
|:--:|:--:|
| ![Palette selector](screenshots/studio.png) | ![Profile editor](screenshots/profiles.png) |

![Local activity charts using test data](screenshots/insights.png)

[Windows 1.7 before](screenshots/before.png) · [Windows 1.8 after](screenshots/home.png) · [Downloadable comparison slider](compare.html)

Open compare.html locally after extraction to use the slider. The PNG files are stored directly in screenshots. No external image service or private computer path is required.

## 🧪 Validation

| Check | Evidence |
|:--|:--|
| Windows upgrade and dock | [Windows report](TESTS.md) and [UI checks](tests/ui.json) |
| Home capture comparison | 41 RGB pixels differed out of 8,294,400 pixels in two 4K captures |
| Electron host on Windows | [Smoke results](tests/electron-windows.json) · local document, two tabs and separate sessions |
| Linux CI definition | [Ubuntu package and smoke workflow](.github/workflows/linux.yml) · supplied, not run here |

## 🛠️ Build from source

| Target | Requirements | Command |
|:--|:--|:--|
| Windows | PowerShell 7, Rust stable MSVC x64, .NET Framework 4.x, NSIS 3 with makensis on PATH | pwsh -File ./Build.ps1 |
| Linux | Python 3.10+ and access to the official Electron runtime ZIP | python3 linux/build.py |
| Stage Electron UI only | Python 3.10+ | python3 linux/build.py --stage |

The Windows build downloads the SDK and validates the Microsoft bootstrapper signature. The Linux builder verifies the Electron ZIP using its pinned SHA-256. Both write to outputs/. The Windows release was built with cached dependencies.

| Path | Contents |
|:--|:--|
| [src](src/) | Shared UI, C# Windows host, Rust policy, assets and NSIS setup |
| [linux](linux/) | Electron host, isolated preload bridge, extension helper and Debian builder |
| [screenshots](screenshots/) | Local PNG files used by the documentation |
| [tests](tests/) | Captured test results |
| [.github/workflows](.github/workflows/) | Linux packaging and UI checks |

## 🚀 Publishing and attribution

Extract the source ZIP and commit the **contents at the repository root**, including screenshots and .github. Attach installers and checksums to GitHub Releases separately. Avoid uploading user profiles, generated runtime folders or personal browser data.

Creator · **alirezarezaei** · [Telegram @ALIREZA123Aa8](https://t.me/ALIREZA123Aa8)

No application license has been selected. Review redistribution terms before publishing. [Vazir font terms](src/OFL.txt) · [Electron](https://github.com/electron/electron) · [Microsoft WebView2](https://developer.microsoft.com/microsoft-edge/webview2/)
