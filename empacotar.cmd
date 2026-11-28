@echo off
title HeraFit - empacotar para apresentar em outro PC
cd /d "%~dp0"
echo.
echo  Gerando herafit-site.zip (site pronto para pendrive ou hospedagem)...
echo.
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0empacotar.ps1"
echo.
echo  Use assim:
echo    - Pendrive: copie o ZIP, extraia no outro PC e rode rede.cmd
echo    - Hospedagem: arraste o ZIP extraido para netlify.com/drop
echo.
pause
