# Vaiving - one-time setup for Windows.
# Run it through setup-vaiving.bat (double-click). Safe to run again at any time.
#
# What it does:
#   1. Downloads a private copy of Node.js 24 into %LOCALAPPDATA%\vaiving\node.
#      It is used only by Vaiving, so any older Node.js on this PC does not matter and is not touched.
#   2. Puts the code in C:\Users\<you>\vaiving (git clone if Git is installed, otherwise a zip from GitHub).
#      Not in Documents: OneDrive would try to sync thousands of package files.
#   3. Creates your private .env file (asks for the admin password).
#   4. Installs packages and puts a "Start Vaiving" icon on your Desktop.

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'   # makes downloads much faster in Windows PowerShell
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$Repo    = 'https://github.com/pyorck/vaiving'
$Branch  = 'upgrade'
$Dest    = Join-Path $env:USERPROFILE 'vaiving'
$NodeDir = Join-Path $env:LOCALAPPDATA 'vaiving\node'
$Desktop = [Environment]::GetFolderPath('Desktop')

function Step($text) { Write-Host "`n== $text" -ForegroundColor Yellow }
function Ok($text)   { Write-Host "   $text" -ForegroundColor Green }

# ---------- 1. Node.js 24 (private copy) ----------
Step 'Node.js'
if (-not (Test-Path (Join-Path $NodeDir 'node.exe'))) {
  Write-Host '   Downloading Node.js 24 for Vaiving (about 30 MB)...'
  # Note: Windows PowerShell 5.1 returns the JSON list as ONE object, so loop over it explicitly.
  $releases = Invoke-RestMethod 'https://nodejs.org/dist/index.json'
  $version = $null
  foreach ($r in $releases) {
    if ([string]$r.version -match '^v24\.\d+\.\d+$') { $version = [string]$r.version; break }
  }
  if (-not $version) { throw 'Could not find a Node.js 24 download on nodejs.org.' }
  Write-Host "   Version: $version"
  $name = "node-$version-win-x64"
  $zip  = Join-Path $env:TEMP "$name.zip"
  $tmp  = Join-Path $env:TEMP "vaiving-$name"
  Invoke-WebRequest "https://nodejs.org/dist/$version/$name.zip" -OutFile $zip
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  Expand-Archive $zip $tmp
  New-Item -ItemType Directory -Force (Split-Path $NodeDir) | Out-Null
  if (Test-Path $NodeDir) { Remove-Item $NodeDir -Recurse -Force }
  Move-Item (Join-Path $tmp $name) $NodeDir
  Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
}
$env:Path = "$NodeDir;$env:Path"
Ok "Using Node.js $(& (Join-Path $NodeDir 'node.exe') -v) from $NodeDir"

# ---------- 2. Code ----------
Step 'Code'
$ErrorActionPreference = 'Continue'   # Git prints normal progress on stderr; don't treat it as an error
$git = Get-Command git -ErrorAction SilentlyContinue
if (Test-Path (Join-Path $Dest '.git')) {
  if ($git) {
    Push-Location $Dest
    git fetch origin --quiet
    git checkout $Branch --quiet
    if ($LASTEXITCODE -ne 0) { git checkout -b $Branch "origin/$Branch" --quiet }
    Pop-Location
  }
  Ok "Code already in $Dest"
} elseif (Test-Path (Join-Path $Dest 'package.json')) {
  Ok "Code already in $Dest"
} elseif ($git) {
  git clone --branch $Branch $Repo $Dest
  if ($LASTEXITCODE -ne 0) { throw 'git clone failed.' }
  Ok "Downloaded with Git into $Dest"
} else {
  $zip = Join-Path $env:TEMP 'vaiving.zip'
  $tmp = Join-Path $env:TEMP 'vaiving-src'
  Invoke-WebRequest "$Repo/archive/refs/heads/$Branch.zip" -OutFile $zip
  if (Test-Path $tmp) { Remove-Item $tmp -Recurse -Force }
  Expand-Archive $zip $tmp
  Move-Item (Get-ChildItem $tmp | Select-Object -First 1).FullName $Dest
  Remove-Item $zip, $tmp -Recurse -Force -ErrorAction SilentlyContinue
  Ok "Downloaded (zip) into $Dest"
}
$ErrorActionPreference = 'Stop'
Set-Location $Dest

# ---------- 3. Private settings (.env) ----------
Step 'Private settings (.env)'
if (-not (Test-Path '.env')) {
  $secret = -join ((1..32) | ForEach-Object { '{0:x2}' -f (Get-Random -Maximum 256) })
  $pass = Read-Host '   Choose an admin password (for http://localhost:5174/admin/)'
  if (-not $pass) { $pass = 'vaiving-local' ; Write-Host "   Using 'vaiving-local'" }
  $geo  = Read-Host '   GeoNames username (press Enter to skip for now)'
  $env_ = ((Get-Content '.env.example' -Raw) -replace "`r`n", "`n") `
    -replace '(?m)^ADMIN_PASSWORD=.*$', ("ADMIN_PASSWORD=" + $pass.Replace('$', '$$')) `
    -replace '(?m)^SESSION_SECRET=.*$', "SESSION_SECRET=$secret" `
    -replace '(?m)^GEONAMES_USERNAME=.*$', ("GEONAMES_USERNAME=" + $geo.Replace('$', '$$'))
  [IO.File]::WriteAllText((Join-Path $Dest '.env'), $env_)
  Ok '.env created (it never leaves this PC)'
} else {
  Ok '.env already exists, kept as is'
}

# ---------- 4. Packages + Desktop icon ----------
Step 'Installing packages (first time: 1-2 minutes)'
& npm.cmd install --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }

$starter = Join-Path $Desktop 'Start Vaiving.bat'
Set-Content -Path $starter -Encoding ASCII -Value @(
  '@echo off',
  "call `"$Dest\tools\windows\start-vaiving.bat`""
)
Ok "Desktop icon created: Start Vaiving.bat"

Step 'Done. Starting Vaiving...'
& cmd.exe /c "`"$Dest\tools\windows\start-vaiving.bat`""
