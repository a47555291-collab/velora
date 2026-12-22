# Velora 1.8 · Windows x64

[فارسی](README.fa.md) · [Measurements](TESTS.md) · [4K comparison](compare.html) · [Build](#build)

![Velora home in Persian](screenshots/home.png)

Velora is a Persian and English desktop browser by **alirezarezaei**. It uses a C# host, Microsoft WebView2, an HTML/CSS/JS interface and a Rust idle-tab policy.

## ⚡ What changed
The interface and web content now use a shared WebView2 environment with separate profiles. The host requests process reuse for pages of the same site. The interface reuses tab controls and date formatters and avoids rewriting unchanged-size images and fonts. The first upgrade copies the old interface settings and custom wallpaper locally. Previous data stays on disk.

| Local test | Velora 1.7 | Velora 1.8 | Chrome 159 |
|---|---:|---:|---:|
| Home or blank tab | 478 MiB | 302 MiB | 381 MiB |
| Blank plus nine small local files | 662 MiB | 360 MiB | 565 MiB |
| Host start to first tab ready | 804 ms | 672 ms | — |

First runs, private committed memory across processes. Velora 1.8 used **36% less than Chrome** in this ten-tab test. It did not reach half. The workload favors renderer reuse and does not represent ten independent websites. See [the limitations and repeat run](TESTS.md).

## 📦 Install or update
Close all Velora windows. Run Velora-Setup-Update-1.8-x64.exe under the same Windows account. The unsigned installer uses LocalAppData/Programs/Velora on Windows 10 or 11 x64 and downloads the Microsoft runtime if missing. Uninstall keeps profiles in LocalAppData/VeloraPreview. Do not publish this data folder.

## 🧭 Browser guide
- **Navigation** · Tabs, vertical rail, saved groups, bookmarks, recently closed pages, local history, keyboard shortcuts and pinned shortcuts. Right-click a shortcut to edit it.
- **Search** · Address bar and home search, Google by default, Bing and DuckDuckGo choices. Set suggestions to all local entries, typed searches only, or off. Use arrows, Enter and Escape.
- **Glass interface** · Light and dark modes, personal wallpaper, desktop transparency, home-only transparency, Vazir, clock styles and motion controls. Light studio combines 20 palettes with 20 compositions.
- **Dock** · Labels, two-line wrapping, icon lift, neighbor motion, spacing, blur and preset layouts. Reduced motion respects system preferences.
- **Widgets** · 90 widget cards including 30 world clocks. Calendar views, timer, notes, counters and shortcuts.
- **Tools** · Extension panel, pins, built-in utilities, ZIP or manifest.json installation for trusted extensions. Chrome Web Store installation and full API compatibility are unavailable.
- **Offline** · Open HTML, HTM and PDF using Files & tools or Windows Open with. Save visible pages and combine steps in Offline HTML. Each captured step includes a screenshot and a downloadable MHTML snapshot. Add steps before navigating.
- **Profiles** · Separate site sessions. History, bookmarks and interface settings are shared. Google email labels do not sign you in. Browser import covers bookmark and history URLs, excluding passwords and active sessions.
- **Controls** · Downloads, site data, DNS tools, idle tab suspension, configurable delay and optional activity reports. Review exports for personal information before sharing.

![Light studio](screenshots/studio.png)

## Build
On Windows x64 install PowerShell 7, Rust stable MSVC x64 with rust-lld, .NET Framework 4.x and NSIS 3. Put makensis.exe on PATH. Run from the repository root.

    pwsh -File ./Build.ps1

The script downloads the WebView2 SDK and signed Microsoft bootstrapper. It compiles the Rust DLL and host, then writes the installer to outputs. For an existing SDK layout see src/Build-Setup.ps1. The comparison slider runs locally by opening compare.html after extraction. The repository includes no browser profile, credentials or installer binary.

## Release
Push this directory's contents to the repository root. Attach the installer from the release folder and its SHA-256 separately under GitHub Releases. Verify the build and review redistribution terms before public distribution. The installer has no code signing certificate. No license for the application code has been chosen. See [font terms](src/OFL.txt). WebView2 is provided under Microsoft terms.

[Telegram · @ALIREZA123Aa8](https://t.me/ALIREZA123Aa8)
