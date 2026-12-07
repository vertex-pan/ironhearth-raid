$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$GnoExe = Join-Path $Root ".tools\bin\gno.exe"
$WebDir = Join-Path $Root "web"

if (-not (Test-Path $GnoExe)) {
  & (Join-Path $PSScriptRoot "setup-gno-tools.ps1")
}

$env:GNOROOT = Join-Path $Root ".tools\gno-src"
Push-Location $Root
Write-Host "[1/2] Verifying realm unit tests..." -ForegroundColor Cyan
& $GnoExe test -v ./realm
if ($LASTEXITCODE -ne 0) {
  Pop-Location
  exit $LASTEXITCODE
}
Pop-Location

Write-Host "[2/2] Starting Ironhearth Raid Web Arena (Vite dev server)..." -ForegroundColor Cyan
Push-Location $WebDir
if (-not (Test-Path (Join-Path $WebDir "node_modules"))) {
  npm install --no-audit --no-fund
}
npm run dev
Pop-Location
