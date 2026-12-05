@echo off
setlocal
title Vaiving - first-time setup
rem ------------------------------------------------------------------
rem  Double-click once. It installs Git + Node.js (if missing), downloads
rem  the Vaiving repo to Documents\vaiving and prepares it.
rem  After that, use Documents\vaiving\tools\windows\start-vaiving.bat
rem ------------------------------------------------------------------
set "REPO=https://github.com/pyorck/vaiving.git"
set "DEST=%USERPROFILE%\Documents\vaiving"
set "BRANCH=upgrade"

echo.
echo  == Vaiving setup ==
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo Installing Git...
  winget install --id Git.Git -e --source winget --accept-package-agreements --accept-source-agreements
  set "PATH=%PATH%;%ProgramFiles%\Git\cmd"
)

where node >nul 2>nul
if errorlevel 1 (
  echo Installing Node.js LTS...
  winget install --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
  set "PATH=%PATH%;%ProgramFiles%\nodejs"
)

where git >nul 2>nul || goto :reopen
where node >nul 2>nul || goto :reopen

node -e "const [a,b]=process.versions.node.split('.').map(Number);process.exit(a>22||(a===22&&b>=13)?0:1)"
if errorlevel 1 (
  echo Your Node.js is too old. Updating to the latest LTS...
  winget upgrade --id OpenJS.NodeJS.LTS -e --source winget --accept-package-agreements --accept-source-agreements
  goto :reopen
)

if not exist "%DEST%\.git" (
  echo Downloading the repo to %DEST% ...
  git clone "%REPO%" "%DEST%" || goto :fail
)
cd /d "%DEST%" || goto :fail
git fetch origin
git checkout %BRANCH% 2>nul || git checkout -b %BRANCH% origin/%BRANCH%
git pull --ff-only

if not exist ".env" (
  copy ".env.example" ".env" >nul
  node -e "const fs=require('fs');const c=require('crypto');let s=fs.readFileSync('.env','utf8');s=s.replace(/^SESSION_SECRET=.*$/m,'SESSION_SECRET='+c.randomBytes(32).toString('hex'));fs.writeFileSync('.env',s)"
  echo.
  echo Created your private .env file. Notepad will open: set ADMIN_PASSWORD and GEONAMES_USERNAME, save, close.
  notepad ".env"
)

echo Installing packages (first time takes a minute)...
call npm install --no-audit --no-fund || goto :fail

echo.
echo  All set. Starting Vaiving...
call "%DEST%\tools\windows\start-vaiving.bat"
exit /b 0

:reopen
echo.
echo Git/Node were just installed. Close this window and double-click setup-vaiving.bat again.
pause
exit /b 1

:fail
echo.
echo Something went wrong (see the message above). Copy it to Claude and we will fix it.
pause
exit /b 1
