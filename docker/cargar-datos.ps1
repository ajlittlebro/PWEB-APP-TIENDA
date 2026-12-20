# Solo admite una tienda sin datos.
$ErrorActionPreference = "Stop"
Push-Location (Split-Path -Parent $PSScriptRoot)
try {
    node docker/seed.mjs --docker
    if ($LASTEXITCODE -ne 0) { throw "No se pudo inicializar la tienda." }
} finally { Pop-Location }
