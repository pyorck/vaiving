@echo off
title Vaiving - local preview (close this window to stop)
rem Uses Vaiving's private Node.js 24 (installed by setup-vaiving), not any other Node on this PC.
set "PATH=%LOCALAPPDATA%\vaiving\node;%PATH%"
cd /d "%~dp0..\.."
if not exist "%LOCALAPPDATA%\vaiving\node\node.exe" (
  echo Node.js for Vaiving is missing. Run setup-vaiving.bat first.
  pause
  exit /b 1
)
call npm.cmd install --no-audit --no-fund --loglevel=error
echo.
echo  Public site : http://localhost:5173
echo  Admin       : http://localhost:5174/admin/
echo  Close this window to stop.
echo.
start "" cmd /c "timeout /t 6 >nul & start http://localhost:5173"
call npm.cmd run dev
pause
