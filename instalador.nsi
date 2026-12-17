; TRANSMITINDO V1.0.10 - instalador proprio, sem console, sem reiniciar
Unicode True
Name "TRANSMITINDO"
OutFile "dist-instalador\TRANSMITINDO-V1.0.10-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\TRANSMITINDO"
RequestExecutionLevel user
SetCompressor lzma
SetCompressorDictSize 8
Icon "src-tauri\icons\icon.ico"
UninstallIcon "src-tauri\icons\icon.ico"
VIProductVersion "1.0.10.0"
VIAddVersionKey "ProductName" "TRANSMITINDO"
VIAddVersionKey "CompanyName" "André Lima"
VIAddVersionKey "LegalCopyright" "Criado por: André Lima - Salvador - BA - Brasil"
VIAddVersionKey "FileDescription" "TRANSMITINDO V1.0.10"
VIAddVersionKey "FileVersion" "1.0.10.0"
!define MUI_FORCECLASSICCONTROLS
!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"
BrandingText "Criado por: André Lima - Salvador - BA - Brasil"
ShowInstDetails nevershow
ShowUnInstDetails nevershow
!define MUI_BGCOLOR "000000"
!define MUI_TEXTCOLOR "FFFFFF"
!define MUI_WELCOMEFINISHPAGE_BITMAP "..\transmitindo\build\instalador-lado.bmp"
!define MUI_UNWELCOMEFINISHPAGE_BITMAP "..\transmitindo\build\desinstalador-lado.bmp"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_BITMAP "..\transmitindo\build\instalador-cabecalho.bmp"
!define MUI_HEADERIMAGE_RIGHT
!define MUI_ABORTWARNING
!define MUI_ABORTWARNING_TEXT "Cancelar agora? Nada foi alterado ainda."
!define MUI_FINISHPAGE_TITLE "Pronto! O TRANSMITINDO está instalado."
!define MUI_FINISHPAGE_TEXT "Seu celular na tela do computador, por cabo USB ou Wi-Fi, com som, gravação, câmera e segunda tela. O motor de transmissão já vem dentro do programa, pronto para usar. Sem mensalidade.$\r$\n$\r$\nCriado por: André Lima - Salvador - BA - Brasil"
!define MUI_FINISHPAGE_BUTTON "Concluir"
!define MUI_FINISHPAGE_RUN "$INSTDIR\TRANSMITINDO.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Abrir o TRANSMITINDO agora"
!define MUI_UNFINISHPAGE_TITLE "TRANSMITINDO desinstalado."
!define MUI_UNFINISHPAGE_TEXT "Programa removido sem reiniciar o computador. Suas escolhas e gravações continuam guardadas.$\r$\n$\r$\nCriado por: André Lima - Salvador - BA - Brasil"

Var Dialogo
Var RadioContinuar
Var RadioLimpa
Var ModoLimpa

; Fecha sozinho o TRANSMITINDO que estiver aberto (mesmo escondido),
; para instalar/atualizar/desinstalar nunca esbarrar em "Error opening
; file for writing" no TRANSMITINDO.exe. Primeiro pede para fechar de
; forma suave (CloseMainWindow); se nao fechar, forca so os processos
; do TRANSMITINDO e o motor (scrcpy/adb) que mora dentro da pasta dele
; -- nunca o adb de outros programas. Sem tela de console: nsExec
; esconde a janela e o PowerShell roda oculto.
!macro FECHAR_TRANSMITINDO_ABERTO
  DetailPrint "Fechando o TRANSMITINDO que estiver aberto..."
  System::Call 'kernel32::SetEnvironmentVariable(t "TRANSMITINDO_INSTDIR", t "$INSTDIR")'
  nsExec::ExecToStack `"$SYSDIR\WindowsPowerShell\v1.0\powershell.exe" -NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -Command "$$ErrorActionPreference='SilentlyContinue'; $$abertos=@(Get-Process -Name TRANSMITINDO,ScrcpyGUI); foreach($$p in $$abertos){ [void]$$p.CloseMainWindow() }; if($$abertos.Count -gt 0){ Start-Sleep -Milliseconds 1800 }; Get-Process -Name TRANSMITINDO,ScrcpyGUI | Stop-Process -Force; $$raiz=$$env:TRANSMITINDO_INSTDIR+'\'; Get-Process -Name scrcpy,adb | Where-Object { $$_.Path -and $$_.Path.StartsWith($$raiz,[System.StringComparison]::OrdinalIgnoreCase) } | Stop-Process -Force; Start-Sleep -Milliseconds 700; if(Get-Process -Name TRANSMITINDO,ScrcpyGUI){ exit 1 }; exit 0"`
  Pop $0
  Pop $1
  ${If} $0 != 0
    ; Reserva, se o PowerShell nao estiver disponivel ou algo resistir:
    ; encerra a arvore do TRANSMITINDO (ele e os filhos dele).
    nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /IM TRANSMITINDO.exe /F /T'
    Pop $0
    Pop $1
    nsExec::ExecToStack '"$SYSDIR\taskkill.exe" /IM ScrcpyGUI.exe /F /T'
    Pop $0
    Pop $1
    Sleep 1000
  ${EndIf}
!macroend

Function FecharTransmitindoAberto
  !insertmacro FECHAR_TRANSMITINDO_ABERTO
FunctionEnd

Function un.FecharTransmitindoAberto
  !insertmacro FECHAR_TRANSMITINDO_ABERTO
FunctionEnd

!macro LETRA_BRANCA HWND
  System::Call 'uxtheme::SetWindowTheme(p ${HWND}, w " ", w " ")'
  SetCtlColors ${HWND} 0xFFFFFF 0x000000
!macroend

Function PaginaBoasVindas
  !insertmacro MUI_HEADER_TEXT "Bem-vindo ao TRANSMITINDO" "Seu celular na tela do computador."
  nsDialogs::Create 1018
  Pop $Dialogo
  SetCtlColors $Dialogo 0xFFFFFF 0x000000
  IfFileExists "$INSTDIR\TRANSMITINDO.exe" tem_anterior sem_anterior
  tem_anterior:
    ${NSD_CreateLabel} 0u 2u 300u 38u "Encontrei uma versão anterior. Como quer fazer? Se o TRANSMITINDO estiver aberto, o instalador fecha ele sozinho antes de instalar."
    Pop $0
    SetCtlColors $0 0xFFFFFF 0x000000
    ${NSD_CreateRadioButton} 0u 46u 300u 16u "Continuar de onde está (mantém gravações e escolhas)"
    Pop $RadioContinuar
    !insertmacro LETRA_BRANCA $RadioContinuar
    ${NSD_Check} $RadioContinuar
    ${NSD_CreateRadioButton} 0u 68u 300u 16u "Instalação limpa (trabalho pronto é preservado)"
    Pop $RadioLimpa
    !insertmacro LETRA_BRANCA $RadioLimpa
    Goto fim
  sem_anterior:
    ${NSD_CreateLabel} 0u 2u 300u 44u "Espelhar e controlar o celular pelo computador, por USB ou Wi-Fi, com som e gravação. Clique em Instalar e relaxe, sem telas estranhas e sem reiniciar. Suas escolhas e gravações ficam guardadas."
    Pop $0
    SetCtlColors $0 0xFFFFFF 0x000000
  fim:
  nsDialogs::Show
FunctionEnd

Function PaginaBoasVindasSair
  StrCpy $ModoLimpa "nao"
  ${If} $RadioLimpa != ""
    ${NSD_GetState} $RadioLimpa $0
    ${If} $0 == 1
      StrCpy $ModoLimpa "sim"
    ${EndIf}
  ${EndIf}
FunctionEnd

Page custom PaginaBoasVindas PaginaBoasVindasSair
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_UNPAGE_FINISH
!insertmacro MUI_LANGUAGE "PortugueseBR"

Section "Instalar"
  Call FecharTransmitindoAberto
  SetOutPath "$INSTDIR"
  ; Remove restos da versao antiga diferente, sem tocar em escolhas/gravacoes
  RMDir /r "$INSTDIR\resources\app.asar.unpacked"
  RMDir /r "$INSTDIR\resources\motor"
  RMDir /r "$INSTDIR\locales"
  Delete "$INSTDIR\resources\app.asar"
  Delete "$INSTDIR\resources\logo-transparente.png"
  Delete "$INSTDIR\*.pak"
  Delete "$INSTDIR\*.dat"
  Delete "$INSTDIR\ffmpeg.dll"
  Delete "$INSTDIR\libEGL.dll"
  Delete "$INSTDIR\libGLESv2.dll"
  Delete "$INSTDIR\vk_swiftshader.dll"
  Delete "$INSTDIR\vulkan-1.dll"
  ${If} $ModoLimpa == "sim"
    Delete "$INSTDIR\TRANSMITINDO.exe"
    RMDir /r "$INSTDIR\resources"
  ${EndIf}
  File "payload\TRANSMITINDO.exe"
  SetOutPath "$INSTDIR\resources"
  File "src-tauri\resources\ffmpeg.exe"
  File "src-tauri\resources\FFMPEG-LICENSE.txt"
  SetOutPath "$INSTDIR"
  File "LICENSE"
  File "LEIA-ME-V1.0.10.txt"
  SetOutPath "$INSTDIR\scrcpy-bin"
  File /r "payload\motor\*.*"
  SetOutPath "$INSTDIR"
  ; WebView2: instala em silencio so se ainda nao existir no Windows
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${If} $0 == ""
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}" "pv"
  ${EndIf}
  ${If} $0 == ""
    DetailPrint "Preparando o componente de tela do Windows..."
    InitPluginsDir
    SetOutPath "$PLUGINSDIR"
    File "payload\MicrosoftEdgeWebview2Setup.exe"
    nsExec::ExecToStack '"$PLUGINSDIR\MicrosoftEdgeWebview2Setup.exe" /silent /install'
    Pop $0
    Pop $1
    SetOutPath "$INSTDIR"
  ${EndIf}
  CreateShortcut "$DESKTOP\TRANSMITINDO.lnk" "$INSTDIR\TRANSMITINDO.exe" "" "$INSTDIR\TRANSMITINDO.exe" 0
  CreateDirectory "$SMPROGRAMS\TRANSMITINDO"
  CreateShortcut "$SMPROGRAMS\TRANSMITINDO\TRANSMITINDO.lnk" "$INSTDIR\TRANSMITINDO.exe" "" "$INSTDIR\TRANSMITINDO.exe" 0
  CreateShortcut "$SMPROGRAMS\TRANSMITINDO\Desinstalar TRANSMITINDO.lnk" "$INSTDIR\Desinstalar.exe"
  WriteUninstaller "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TRANSMITINDO" "DisplayName" "TRANSMITINDO V1.0.10"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TRANSMITINDO" "DisplayVersion" "1.0.10"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TRANSMITINDO" "Publisher" "André Lima"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TRANSMITINDO" "UninstallString" "$INSTDIR\Desinstalar.exe"
  WriteRegStr HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TRANSMITINDO" "DisplayIcon" "$INSTDIR\TRANSMITINDO.exe"
SectionEnd

Section "Uninstall"
  Call un.FecharTransmitindoAberto
  RMDir /r "$INSTDIR"
  Delete "$DESKTOP\TRANSMITINDO.lnk"
  RMDir /r "$SMPROGRAMS\TRANSMITINDO"
  DeleteRegKey HKCU "Software\Microsoft\Windows\CurrentVersion\Uninstall\TRANSMITINDO"
SectionEnd
