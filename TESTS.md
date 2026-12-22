# Velora 1.8 · Test notes

## Private committed memory and startup
| App | Home / blank (MiB) | 10 tabs (MiB) | Ready (ms) |
|---|---:|---:|---:|
| 1.7 timed baseline | 478 | 662 | 804 |
| 1.8 first | 302 | 360 | 672 |
| 1.8 second | 305 | 355 | 583 |
| Google Chrome 159.0.8154.60 | 381 | 565 | — |

One Windows machine, separate test profiles, sequential runs. The first row used a 1.7 build with a startup stopwatch. Time covers managed host initialization to first tab creation, not page load or the end of an animation. 1.8 saved 132 ms on the first run. This is not a distribution of launch times.

Run Velora.exe --bench from a writable isolated copy of the built distribution. The Benchmark directory receives memory.txt, ready.txt and sample files. The test counts the host and distinct WebView2 process IDs, waiting 8.5 seconds before each sample. The first tab is the home screen. Nine separate HTML files each contain one title and heading. All nine document titles were verified. Test files are generated and can be replaced on each run. The idle timer had not elapsed.

Chrome used a new local profile, first-run and default-browser checks suppressed, one about:blank and the same nine fixture files. It received the nine file URLs together. Velora added them at 460 ms intervals. Process tree counts were 12 and 22. Chrome tab count was not independently verified. Private bytes differ from physical RAM. The same-site renderer policy is especially favorable for local files. Pages sharing a renderer may affect one another during a hang or crash. No ten-domain, battery, or heavy application result is claimed.

The first 1.8 test was 36.3% below Chrome at 10 tabs. The requested half would be 282.5 MiB. At one tab the 1.8 result was 20.7% below Chrome.

## Visual and upgrade checks
The QA installer upgraded 1.7 to 1.8 in a separate test directory. The targeted --test --dock-test run checked the dock with 16 long labels plus Add. No horizontal overflow at 1319 CSS pixels. The settings fixture and its checks are in tests/ui.json. The two 3840 × 2160 home captures differed in 41 RGB pixels out of 8,294,400. Open compare.html locally to inspect them. Other settings screenshots illustrate features carried over from earlier builds.

A separate instrumented test transferred a local storage sentinel and a four-byte IndexedDB blob and verified both after migration. This was a storage test, not a rendering test for every wallpaper. Full regression, fresh SDK download, production registry integration and all third-party extensions have not been validated. The installer used cached Microsoft dependencies.

## گزارش فارسی
آزمون با پروفایل جدا انجام شد و دادهٔ شخصی وارد مخزن نشد. معیار، مجموع حافظهٔ خصوصی تعهدشده است. زمان شروع از راه‌اندازی میزبان تا ایجاد تب اول اندازه‌گیری شد و سرعت اینترنت را نشان نمی‌دهد. ۹ فایل محلی سبک به تب اول اضافه شد. تعداد صفحه‌های کروم جداگانه بررسی نشد. نتیجه برای ۱۰ دامنهٔ جدا تضمین نمی‌شود. تب‌های هم‌سایت در صورت توقف فرایند مشترک ممکن است هم‌زمان تحت تأثیر قرار بگیرند.

ارتقا از ۱.۷ به ۱.۸ و بررسی هدفمند داک انجام شد. از ۸٬۲۹۴٬۴۰۰ پیکسل صفحهٔ خانه، ۴۱ پیکسل اختلاف رنگ داشتند. آزمون انتقال داده شامل یک مقدار تنظیمات و یک دادهٔ باینری چهار بایتی در محل ذخیرهٔ تصویر بود. همهٔ افزونه‌ها، نصب روی ویندوز تازه و تمام عملکردها جداگانه آزمایش نشده‌اند.
## Linux preview validation

The Electron smoke check ran on Windows with a local 43.4.0 test runtime. It loaded the shared shell, opened an HTML fixture, verified its title and checked that two profile sessions were distinct. See tests/electron-windows.json. The distributed Linux runtime is Electron 45.8.2. Linux execution and performance have not been measured. The Ubuntu CI definition is provided for testing on Linux.

نسخهٔ جدید میزبان در ویندوز با Electron نسخهٔ ۴۳ آزمایش شد. بستهٔ لینوکس از نسخهٔ ۴۵ استفاده می‌کند. اجرای لینوکس و مقایسهٔ حافظهٔ آن با کروم تأیید نشده است.

### Debian package inspection

The verified Linux runtime ZIP matched SHA-256 fac4e412c83c71d4fe78c098aba46486db84e76e7511bce28dfe914ee2c737a3. The cross-built Debian package contained 89 payload entries. The archive headers, amd64 metadata, x86-64 ELF header, launch permissions, host, fonts and interface files passed linux/verify.py. This is a structural check. The Linux installer has not been executed on a Debian host.
