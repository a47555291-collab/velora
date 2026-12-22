Unicode true
!include "MUI2.nsh"
!include "x64.nsh"
!include "LogicLib.nsh"
!include "WinVer.nsh"
!define APP "Velora"
!define WEB "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"
!ifdef QA
!define ARP "Software\VeloraInstallerTest_1_1_0"
OutFile "Velora-Test.exe"
InstallDir "$EXEDIR\InstallTest\Velora"
!else
!define ARP "Software\Microsoft\Windows\CurrentVersion\Uninstall\VeloraBrowser"
OutFile "..\outputs\Velora-Setup-Update-1.4-x64.exe"
InstallDir "$LOCALAPPDATA\Programs\Velora"
!endif
Name "Velora"
Caption "Velora 1.4"
RequestExecutionLevel user
SetCompressor /SOLID lzma
ShowInstDetails nevershow
ShowUninstDetails nevershow
BrandingText "Velora  •  Windows x64"
VIProductVersion "1.4.0.0"
VIAddVersionKey "ProductName" "Velora"
VIAddVersionKey "FileDescription" "Velora Browser Setup"
VIAddVersionKey "FileVersion" "1.4.0"
VIAddVersionKey "ProductVersion" "1.4.0"
VIAddVersionKey "LegalCopyright" "Velora"
!define MUI_ICON "Velora.ico"
!define MUI_UNICON "Velora.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "نصب یا به‌روزرسانی ولورا"
!define MUI_WELCOMEPAGE_TEXT "اگر ولورا را قبلاً نصب کرده‌اید، نسخهٔ فعلی بدون نیاز به حذف به‌روز می‌شود.$\r$\n$\r$\nمسیر نصب$\r$\n$INSTDIR$\r$\n$\r$\nپیش از ادامه، پنجره‌های ولورا را ببندید. پروفایل‌ها و نشانک‌های شما حفظ می‌شوند.$\r$\n$\r$\nاگر WebView2 موجود نباشد، راه‌انداز مایکروسافت آن را از اینترنت دریافت می‌کند."
!define MUI_WELCOMEPAGE_TITLE_3LINES
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!define MUI_FINISHPAGE_TITLE "ولورا آماده است"
!define MUI_FINISHPAGE_TEXT "نصب با موفقیت انجام شد. از منوی شروع یا میان‌بر دسکتاپ می‌توانید ولورا را باز کنید."
!define MUI_FINISHPAGE_RUN "$INSTDIR\Velora.exe"
!define MUI_FINISHPAGE_RUN_TEXT "اجرای مرورگر ولورا"
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "Farsi"
Function .onInit
 SetShellVarContext current
 ${IfNot} ${RunningX64}
 MessageBox MB_ICONSTOP "نیاز به ویندوز ۶۴ بیتی است." /SD IDOK
 Abort
 ${EndIf}
 ${IfNot} ${AtLeastWin10}
 MessageBox MB_ICONSTOP "ویندوز ۱۰ یا بالاتر لازم است." /SD IDOK
 Abort
 ${EndIf}
 SetRegView 64
 ReadRegDWORD $0 HKLM "SOFTWARE\Microsoft\NET Framework Setup\NDP\v4\Full" "Release"
 ${If} $0 < 461808
 MessageBox MB_ICONSTOP "ابتدا .NET Framework 4.7.2 یا بالاتر را نصب کنید." /SD IDOK
 Abort
 ${EndIf}
FunctionEnd
Function CheckRuntime
 SetRegView 32
 ReadRegStr $0 HKLM "${WEB}" "pv"
 ${If} $0 == ""
 ${OrIf} $0 == "0.0.0.0"
 ReadRegStr $0 HKCU "${WEB}" "pv"
 ${EndIf}
 SetRegView 64
FunctionEnd
Section
 SetShellVarContext current
 SetRegView 64
 Call CheckRuntime
 ${If} $0 == ""
 ${OrIf} $0 == "0.0.0.0"
 InitPluginsDir
 SetOutPath "$PLUGINSDIR"
 File "MicrosoftEdgeWebview2Setup.exe"
 DetailPrint "Microsoft Edge WebView2 Runtime"
 ExecWait '"$PLUGINSDIR\MicrosoftEdgeWebview2Setup.exe" /silent /install' $1
 Call CheckRuntime
 ${If} $0 == ""
 ${OrIf} $0 == "0.0.0.0"
 MessageBox MB_ICONSTOP "نصب WebView2 انجام نشد. اتصال اینترنت را بررسی و دوباره تلاش کنید." /SD IDOK
 SetErrorLevel 12
 Abort
 ${EndIf}
 ${EndIf}
 IfFileExists "$INSTDIR\Velora.exe" checkBusy ready
 checkBusy:
 ClearErrors
 FileOpen $4 "$INSTDIR\Velora.exe" a
 IfErrors busy
 FileClose $4
 Goto ready
 busy:
 MessageBox MB_RETRYCANCEL|MB_ICONEXCLAMATION "ولورا را ببندید و دوباره تلاش کنید. اگر مشکل ادامه داشت، دسترسی به پوشهٔ نصب را بررسی کنید." /SD IDCANCEL IDRETRY checkBusy
 SetErrorLevel 13
 Abort
 ready:
 SetOutPath "$INSTDIR"
 SetOverwrite on
 File "dist\Velora.exe"
 File "dist\Microsoft.Web.WebView2.Core.dll"
 File "dist\Microsoft.Web.WebView2.WinForms.dll"
 File "dist\WebView2Loader.dll"
 File "OFL.txt"
 File "Readme-FA.txt"
 WriteUninstaller "$INSTDIR\Uninstall.exe"
 !ifdef QA
 StrCpy $2 "$INSTDIR\Desktop"
 StrCpy $3 "$INSTDIR\Programs"
 CreateDirectory "$2"
 CreateDirectory "$3"
 !else
 StrCpy $2 "$DESKTOP"
 StrCpy $3 "$SMPROGRAMS"
 !endif
 CreateShortCut "$2\Velora.lnk" "$INSTDIR\Velora.exe" "" "$INSTDIR\Velora.exe" 0
 CreateShortCut "$3\Velora.lnk" "$INSTDIR\Velora.exe" "" "$INSTDIR\Velora.exe" 0
 WriteRegStr HKCU "${ARP}" "DisplayName" "Velora Browser"
 WriteRegStr HKCU "${ARP}" "DisplayVersion" "1.4.0"
 WriteRegStr HKCU "${ARP}" "Publisher" "alirezarezaei"
 WriteRegStr HKCU "${ARP}" "DisplayIcon" "$INSTDIR\Velora.exe"
 WriteRegStr HKCU "${ARP}" "InstallLocation" "$INSTDIR"
 WriteRegStr HKCU "${ARP}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
 WriteRegStr HKCU "${ARP}" "QuietUninstallString" '"$INSTDIR\Uninstall.exe" /S'
 WriteRegDWORD HKCU "${ARP}" "NoModify" 1
 WriteRegDWORD HKCU "${ARP}" "NoRepair" 1
 WriteRegDWORD HKCU "${ARP}" "EstimatedSize" 8400
SectionEnd
Section "Uninstall"
 SetShellVarContext current
 SetRegView 64
 ReadRegStr $0 HKCU "${ARP}" "InstallLocation"
 StrCmp $0 "$INSTDIR" +2
 Abort
 ClearErrors
 Delete "$INSTDIR\Velora.exe"
 IfErrors 0 +3
 MessageBox MB_ICONSTOP "ابتدا مرورگر ولورا را ببندید." /SD IDOK
 Abort
 !ifdef QA
 Delete "$INSTDIR\Desktop\Velora.lnk"
 Delete "$INSTDIR\Programs\Velora.lnk"
 RMDir "$INSTDIR\Desktop"
 RMDir "$INSTDIR\Programs"
 !else
 Delete "$DESKTOP\Velora.lnk"
 Delete "$SMPROGRAMS\Velora.lnk"
 !endif
 Delete "$INSTDIR\Microsoft.Web.WebView2.Core.dll"
 Delete "$INSTDIR\Microsoft.Web.WebView2.WinForms.dll"
 Delete "$INSTDIR\WebView2Loader.dll"
 Delete "$INSTDIR\OFL.txt"
 Delete "$INSTDIR\Readme-FA.txt"
 Delete "$INSTDIR\Uninstall.exe"
 DeleteRegKey HKCU "${ARP}"
 RMDir "$INSTDIR"
SectionEnd
