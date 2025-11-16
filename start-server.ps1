# Script para iniciar el servidor
Set-Location $PSScriptRoot
Write-Host "Iniciando servidor..." -ForegroundColor Green
node dist/server.js

