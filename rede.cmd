@echo off
title HeraFit - servidor da rede (plateia)
cd /d "%~dp0"
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve-rede.ps1" %*
echo.
echo Servidor encerrado.
pause
