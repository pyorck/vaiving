@echo off
title Vaiving - setup
rem Runs setup-vaiving.ps1 (same folder). Double-click this file.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0setup-vaiving.ps1"
if errorlevel 1 (
  echo.
  echo Setup stopped with an error ^(see the red text above^). Send a screenshot to Claude.
)
pause
