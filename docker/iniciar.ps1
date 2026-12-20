# Arranca la tienda en local: Docker (MySQL + API) y el frontend Vite.
# Uso, en PowerShell desde la raíz del proyecto:  .\docker\iniciar.ps1
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

function Test-Puerto([int]$puerto) {
    foreach ($h in @("127.0.0.1", "::1")) {
        try { $c = New-Object System.Net.Sockets.TcpClient; $c.Connect($h, $puerto); $c.Close(); return $true } catch {}
    }
    return $false
}

Write-Host "1/4 Comprobando Docker Desktop..." -ForegroundColor Cyan
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    $ok = $false
    for ($i = 0; $i -lt 60; $i++) {
        Start-Sleep -Seconds 3
        docker info *> $null
        if ($LASTEXITCODE -eq 0) { $ok = $true; break }
    }
    if (-not $ok) { throw "Docker Desktop no arrancó. Ábrelo a mano y vuelve a ejecutar este script." }
}

Write-Host "2/4 Levantando MySQL y la API (Docker)..." -ForegroundColor Cyan
docker compose -f docker/docker-compose.yml --env-file .env up -d
if ($LASTEXITCODE -ne 0) { throw "Falló docker compose." }
docker compose -f docker/docker-compose.yml --env-file .env restart api
if ($LASTEXITCODE -ne 0) { throw "No se pudo reiniciar la API." }

Write-Host "3/4 Esperando a la API en http://localhost:4000 ..." -ForegroundColor Cyan
$ok = $false
for ($i = 0; $i -lt 60; $i++) {
    try {
        $r = Invoke-WebRequest -UseBasicParsing -TimeoutSec 3 "http://127.0.0.1:4000/api/ping"
        if ($r.StatusCode -eq 200) { $ok = $true; break }
    } catch {}
    Start-Sleep -Seconds 2
}
if (-not $ok) { throw "La API no responde. Mira: docker logs tienda-api" }

Write-Host "4/4 Arrancando el frontend en una ventana nueva..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$root\client'; npm run dev -- --port 5173 --strictPort"
for ($i = 0; $i -lt 30; $i++) {
    Start-Sleep -Seconds 1
    if (Test-Puerto 5173) { break }
}
# Primera vez (base de datos vacía): carga los datos de ejemplo.
$n = docker exec tienda-mysql sh -c 'MYSQL_PWD=$MYSQL_ROOT_PASSWORD mysql -uroot -N -D tienda-db -e ''SELECT (SELECT COUNT(*) FROM productos) + (SELECT COUNT(*) FROM usuarios) + (SELECT COUNT(*) FROM ventas)'''
if ($LASTEXITCODE -ne 0) { throw "No se pudo comprobar el contenido de MySQL." }
if ("$n".Trim() -eq "0") {
    Write-Host "Base de datos vacía: cargando datos de ejemplo..." -ForegroundColor Cyan
    node docker/seed.mjs --docker
    if ($LASTEXITCODE -ne 0) { throw "No se pudieron cargar los datos de ejemplo." }
}
Start-Process "http://localhost:5173/tienda/catalogo"
Write-Host "Listo: http://localhost:5173" -ForegroundColor Green
