# Requires x64 WebView2 SDK redistributable DLLs in dist, NSIS 3 and the official MicrosoftEdgeWebview2Setup.exe bootstrapper.
$ErrorActionPreference='Stop'
Set-Location -LiteralPath $PSScriptRoot
New-Item -ItemType Directory -Force ..\outputs | Out-Null
& C:\Windows\Microsoft.NET\Framework64\v4.0.30319\csc.exe /nologo /target:winexe /platform:x64 /out:dist\Velora.exe /r:dist\Microsoft.Web.WebView2.Core.dll /r:dist\Microsoft.Web.WebView2.WinForms.dll /r:System.Web.Extensions.dll /win32icon:Velora.ico /resource:logo.png /resource:tide.png /resource:dusk.png /resource:lake.png /resource:Vazir-Regular.woff2 /resource:Vazir-Light.woff2 /resource:Vazir-Bold.woff2 /resource:OFL.txt /resource:home.html /resource:studio.js /resource:studio.css /r:System.Security.dll /r:System.IO.Compression.dll /r:System.IO.Compression.FileSystem.dll Archive.cs Addons.cs Velora.cs Native.cs Activity.cs Export.cs
if ($LASTEXITCODE -ne 0) {throw 'Build failed'}
& makensis.exe Setup.nsi
