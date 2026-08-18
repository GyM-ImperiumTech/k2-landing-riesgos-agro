# Publica el sitio compilado en el repo PUBLICO GyM-ImperiumTech/k2-reportes-mineria,
# que es el que sirve GitHub Pages. El codigo fuente NO se publica: vive en el
# repo privado k2-landing-riesgos, en la misma organizacion.
#
#   powershell -ExecutionPolicy Bypass -File scripts\publicar-pages.ps1
#
# Ojo: lanzarlo desde PowerShell, no desde Git Bash. Bash convierte los valores
# que empiezan con "/" en rutas de Windows (VITE_BASE=/k2-reportes-mineria/ se
# transforma en C:/Program Files/Git/k2-reportes-mineria/) y el sitio sale roto.
$ErrorActionPreference = "Stop"

$REPO = "https://github.com/GyM-ImperiumTech/k2-reportes-mineria.git"
$BASE = "/k2-reportes-mineria/"
$raiz = Split-Path -Parent $PSScriptRoot
$trabajo = Join-Path $env:TEMP "k2-pages-deploy"

# Rutas de la app que deben existir como carpeta con su propio index.html.
# GitHub Pages no reescribe rutas: sin esto, /reporte/zona/norte responderia
# HTTP 404 (aunque el 404.html renderice la app igual), y eso en un enlace
# enviado por correo se ve mal y lo penalizan algunos clientes.
$rutas = @(
  "reporte/zona/norte", "reporte/zona/centro", "reporte/zona/sur",
  "reporte/noticia/norte", "reporte/noticia/centro", "reporte/noticia/sur",
  "reporte/casos-exito/norte", "reporte/casos-exito/centro", "reporte/casos-exito/sur",
  "suscribirse-mineria"
)

Set-Location $raiz
$env:VITE_BASE = $BASE
$env:VITE_PREVIEW_RUTA = $null   # el build de Pages usa BrowserRouter, no MemoryRouter
npm run build
if ($LASTEXITCODE -ne 0) { throw "el build fallo" }

if (Test-Path $trabajo) { Remove-Item -Recurse -Force $trabajo }
New-Item -ItemType Directory -Force $trabajo | Out-Null
Copy-Item -Recurse -Force "$raiz\dist\*" $trabajo
Copy-Item "$trabajo\index.html" "$trabajo\404.html"       # red de seguridad
New-Item -ItemType File "$trabajo\.nojekyll" | Out-Null   # que Pages no ignore _*
foreach ($r in $rutas) {
  $d = Join-Path $trabajo ($r -replace "/", "\")
  New-Item -ItemType Directory -Force $d | Out-Null
  Copy-Item "$trabajo\index.html" (Join-Path $d "index.html")
}

Set-Location $trabajo
git init -q
git checkout -q -b main
git add -A
git commit -q -m "deploy: sitio compilado $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
git remote add origin $REPO
# El repo publico solo guarda la ultima salida de build: su historial no aporta
# nada y cada despliegue arrastraria los assets viejos.
git push -q --force origin main

Write-Output ""
Write-Output "Publicado. Tarda ~1 minuto en propagarse:"
Write-Output "  https://gym-imperiumtech.github.io/k2-reportes-mineria/reporte/zona/norte"
Write-Output "  https://gym-imperiumtech.github.io/k2-reportes-mineria/reporte/zona/centro"
Write-Output "  https://gym-imperiumtech.github.io/k2-reportes-mineria/reporte/zona/sur"
