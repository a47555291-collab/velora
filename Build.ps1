$ErrorActionPreference='Stop'
Set-Location "$PSScriptRoot\src"
New-Item -Force -ItemType Directory dist|Out-Null
$pkg=Join-Path $pwd 'dist\WebView2.zip'
Invoke-WebRequest https://api.nuget.org/v3-flatcontainer/microsoft.web.webview2/1.0.2365.46/microsoft.web.webview2.1.0.2365.46.nupkg -OutFile $pkg
Expand-Archive $pkg dist\sdk -Force
Copy-Item dist\sdk\lib\net462\Microsoft.Web.WebView2.Core.dll,dist\sdk\lib\net462\Microsoft.Web.WebView2.WinForms.dll,dist\sdk\runtimes\win-x64\native\WebView2Loader.dll dist
Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile MicrosoftEdgeWebview2Setup.exe
$signature=Get-AuthenticodeSignature .\MicrosoftEdgeWebview2Setup.exe
if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'Microsoft Corporation'){throw 'Check Microsoft bootstrapper signature'}
& .\Build-Setup.ps1
if($LASTEXITCODE){throw 'Installer build failed'}
