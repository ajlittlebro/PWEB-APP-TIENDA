# Vuelve a cargar los datos de ejemplo (vacía carrito, wishlist y cambios hechos a mano).
# MySQL debe estar en marcha (docker\iniciar.ps1).
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
node docker/seed.mjs
