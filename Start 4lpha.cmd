@echo off
setlocal
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 22.12 or newer from https://nodejs.org/ and open this file again.
  pause
  exit /b 1
)
set "launcher=%~dp0launch-preview.mjs"
if not exist "%launcher%" set "launcher=%~dp0web\launch-preview.mjs"
if not exist "%launcher%" (
  echo Place this file in the project root or its web folder.
  pause
  exit /b 1
)
node.exe "%launcher%"
if errorlevel 1 (
  pause
  exit /b 1
)
