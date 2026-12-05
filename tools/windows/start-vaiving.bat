@echo off
title Vaiving - local preview (close this window to stop)
cd /d "%~dp0..\.."
echo Getting the latest version from GitHub...
git pull --ff-only
call npm install --no-audit --no-fund
echo.
echo  Public site : http://localhost:5173
echo  Admin       : http://localhost:5174/admin/
echo  API         : http://localhost:3001/api/health
echo.
start "" cmd /c "timeout /t 6 >nul & start http://localhost:5173 & start http://localhost:5174/admin/"
call npm run dev
pause
