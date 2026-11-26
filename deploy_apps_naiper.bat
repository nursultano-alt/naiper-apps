@echo off
chcp 65001 >nul
pushd "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File ".\deploy.ps1" %*
if errorlevel 1 pause
popd
