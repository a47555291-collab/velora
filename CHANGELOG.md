# 1.8
- Shared WebView2 environment with separate UI and content profiles.
- Transfer previous local settings and custom wallpaper on first upgrade.
- Request Chromium process reuse within a site.
- Reuse tab elements and bounded date/time formatters.
- Skip repeated writes of same-sized bundled fonts and images.
- No intentional UI or feature removals. See TESTS.md for scope.
## Linux preview
- Added an Electron host with a sandboxed website view and separate UI preload.
- Added a Python Debian package builder, pinned Electron checksum and an Ubuntu CI smoke-test definition.
- Shared UI files are staged from src. See linux/README.md for differences.
