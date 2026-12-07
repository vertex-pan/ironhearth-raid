$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$ToolsSrc = Join-Path $Root ".tools\gno-src"
$ToolsBin = Join-Path $Root ".tools\bin"
$DepsDir = Join-Path $Root ".tools\deps\p"

New-Item -ItemType Directory -Force -Path $ToolsBin | Out-Null
New-Item -ItemType Directory -Force -Path $DepsDir | Out-Null

if (-not (Test-Path $ToolsSrc)) {
  Write-Host "Cloning gnolang/gno (shallow)..." -ForegroundColor Cyan
  git -c http.sslBackend=openssl clone --depth 1 https://github.com/gnolang/gno.git $ToolsSrc
}

# Create empty gnowork.toml markers so local workspace discovery resolves .tools/deps/p cleanly
Set-Content -Path (Join-Path $Root "gnowork.toml") -Value "" -NoNewline
Set-Content -Path (Join-Path $ToolsSrc "gnowork.toml") -Value "" -NoNewline

foreach ($pkg in @("nt", "moul", "onbloc")) {
  $srcPkg = Join-Path $ToolsSrc "examples\gno.land\p\$pkg"
  $dstPkg = Join-Path $DepsDir $pkg
  if (Test-Path $srcPkg) {
    Copy-Item $srcPkg $dstPkg -Recurse -Force
  }
}

$env:CGO_ENABLED = "0"

if (-not (Test-Path (Join-Path $ToolsBin "gno.exe"))) {
  Write-Host "Building gno.exe..." -ForegroundColor Cyan
  Push-Location (Join-Path $ToolsSrc "gnovm")
  go build -o (Join-Path $ToolsBin "gno.exe") ./cmd/gno
  Pop-Location
}

if (-not (Test-Path (Join-Path $ToolsBin "gnokey.exe"))) {
  Write-Host "Building gnokey.exe..." -ForegroundColor Cyan
  Push-Location (Join-Path $ToolsSrc "gno.land")
  go build -o (Join-Path $ToolsBin "gnokey.exe") ./cmd/gnokey
  Pop-Location
}

if (-not (Test-Path (Join-Path $ToolsBin "gnodev.exe"))) {
  Write-Host "Building gnodev.exe..." -ForegroundColor Cyan
  Push-Location (Join-Path $ToolsSrc "contribs\gnodev")
  go build -o (Join-Path $ToolsBin "gnodev.exe") .
  Pop-Location
}

$env:GNOROOT = $ToolsSrc
Push-Location $Root
Write-Host "Running Gno realm unit tests..." -ForegroundColor Cyan
& (Join-Path $ToolsBin "gno.exe") test -v ./realm
Pop-Location
