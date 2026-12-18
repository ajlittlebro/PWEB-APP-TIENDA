# Detiene MySQL y la API. Los datos se conservan en el volumen de Docker.
# El frontend se cierra en su propia ventana de PowerShell (Ctrl + C).
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
docker compose -f docker/docker-compose.yml --env-file .env stop
Write-Host "Tienda detenida." -ForegroundColor Green
