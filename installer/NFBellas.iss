; Script Inno Setup para NF-e Bellas
; Compilar no Windows com Inno Setup (https://jrsoftware.org/isdl.php)

#define MyAppName "NF-e Bellas"
#define MyAppVersion "1.0.0"
#define MyAppPublisher "Empresa"
#define MyAppURL ""
#define MyAppExeName "iniciar.bat"

[Setup]
AppId={{A1B2C3D4-E5F6-7890-ABCD-EF1234567890}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\NFBellas
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
OutputDir=Output
OutputBaseFilename=NFBellas_Setup_{#MyAppVersion}
Compression=lzma
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=admin
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible

[Languages]
Name: "brazilianportuguese"; MessagesFile: "compiler:Languages\BrazilianPortuguese.isl"

[Tasks]
Name: "desktopicon"; Description: "Criar atalho na Área de Trabalho"; GroupDescription: "Atalhos:"
Name: "quicklaunchicon"; Description: "Criar atalho no Menu Iniciar"; GroupDescription: "Atalhos:"; Flags: unchecked

[Files]
; Copiar toda a pasta do aplicativo (backend + frontend buildado + script)
; Fonte: preencher com a pasta que contém backend\, iniciar.bat, etc.
Source: "app\*"; DestDir: "{app}"; Flags: ignoreversion recursesubdirs createallsubdirs

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}\iniciar.bat"; WorkingDir: "{app}"; Comment: "Abrir NF-e Bellas"
Name: "{group}\Desinstalar {#MyAppName}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}\iniciar.bat"; WorkingDir: "{app}"; Tasks: desktopicon; Comment: "Abrir NF-e Bellas"

[Run]
; Opcional: executar apos instalar
; Filename: "{app}\iniciar.bat"; Description: "Abrir {#MyAppName}"; Flags: nowait postinstall skipifsilent

[UninstallDelete]
; Manter dados: nao remover pasta data. Remover apenas se quiser limpar tudo:
; Type: filesandordirs; Name: "{app}\data"

[Code]
procedure CurStepChanged(CurStep: TSetupStep);
begin
  if CurStep = ssPostInstall then
  begin
    if not DirExists(ExpandConstant('{app}\data')) then
      CreateDir(ExpandConstant('{app}\data'));
  end;
end;
