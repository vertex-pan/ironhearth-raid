$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$Gnokey = Join-Path $Root ".tools\bin\gnokey.exe"
$RealmDir = Join-Path $Root "realm"
$GnomodPath = Join-Path $RealmDir "gnomod.toml"
$WebEnvProd = Join-Path $Root "web\.env.production"

$Remote = "https://rpc.onyx.testnets.gno.land:443"
$ChainId = "onyx-1"

if (-not (Test-Path $Gnokey)) {
  Write-Host "gnokey.exe not found. Running setup-gno-tools.ps1 first..." -ForegroundColor Yellow
  & (Join-Path $PSScriptRoot "setup-gno-tools.ps1")
}

Write-Host "=== Ironhearth Raid: Gno.land Onyx Testnet Deployment Wizard ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Existing local gnokey wallets:" -ForegroundColor Yellow
& $Gnokey list

$KeyName = Read-Host "Enter gnokey key name to use (or type a new name to create one)"
if ([string]::IsNullOrWhiteSpace($KeyName)) {
  $KeyName = "ironhearth"
}

$existing = (& $Gnokey list 2>&1) -join "`n"
if ($existing -notmatch "(?m)^\d+\.\s+$([regex]::Escape($KeyName))\s") {
  Write-Host "Creating new gnokey wallet '$KeyName' (save your 24-word mnemonic safely!)..." -ForegroundColor Cyan
  & $Gnokey add $KeyName
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

$keyListOut = (& $Gnokey list) -join "`n"
$addrMatch = [regex]::Match($keyListOut, "$([regex]::Escape($KeyName))\s.*?addr:\s*(g1[a-z0-9]+)")
if (-not $addrMatch.Success) {
  Write-Host "Could not parse g1 address from 'gnokey list'. Check your key name and retry." -ForegroundColor Red
  exit 1
}
$Address = $addrMatch.Groups[1].Value
Write-Host "Using address: $Address" -ForegroundColor Green

Write-Host "Checking Onyx Testnet balance..." -ForegroundColor Cyan
$balOut = (& $Gnokey query -remote $Remote "bank/balances/$Address" 2>&1) -join "`n"
Write-Host $balOut

if ($balOut -notmatch "ugnot" -or $balOut -match "0ugnot") {
  Write-Host ""
  Write-Host "Your wallet needs testnet GNOT before deploying." -ForegroundColor Yellow
  Write-Host "1. Open https://faucet.gno.land in your browser" -ForegroundColor Yellow
  Write-Host "2. Select Onyx (onyx-1) and request faucet tokens for: $Address" -ForegroundColor Yellow
  Read-Host "Press Enter AFTER claiming faucet tokens to continue"
}

$PkgName = Read-Host "Press Enter for package name 'ironhearth', or type a new name (e.g. 'ironhearth_v2') when redeploying"
if ([string]::IsNullOrWhiteSpace($PkgName)) {
  $PkgName = "ironhearth"
} else {
  $PkgName = $PkgName.Trim()
}

$CustomNamespace = Read-Host "Press Enter to deploy under default namespace 'gno.land/r/$Address/$PkgName', or type your registered r/sys/names username"
if ([string]::IsNullOrWhiteSpace($CustomNamespace)) {
  $PkgPath = "gno.land/r/$Address/$PkgName"
} else {
  $PkgPath = "gno.land/r/$($CustomNamespace.Trim())/$PkgName"
}

Write-Host "Updating realm/gnomod.toml -> $PkgPath" -ForegroundColor Cyan
Set-Content -Path $GnomodPath -Value "module = `"$PkgPath`"`ngno = `"0.9`"`n"

Write-Host "Updating web/.env.production -> VITE_REALM_PATH=$PkgPath" -ForegroundColor Cyan
Set-Content -Path $WebEnvProd -Value "VITE_REALM_PATH=$PkgPath`nVITE_GNO_RPC_URL=$Remote`n"

Write-Host "Deploying Ironhearth Raid realm to Onyx ($ChainId)..." -ForegroundColor Cyan
& $Gnokey maketx addpkg `
  -pkgpath $PkgPath `
  -pkgdir $RealmDir `
  -gas-fee "5000000ugnot" `
  -gas-wanted "160000000" `
  -broadcast `
  -chainid $ChainId `
  -remote $Remote `
  $KeyName

if ($LASTEXITCODE -ne 0) {
  Write-Host "Deployment failed. Ensure your wallet has enough ugnot and retry." -ForegroundColor Red
  exit $LASTEXITCODE
}

$SeedChoice = Read-Host "Deployment succeeded! Send an opening Enlist + SpecialStrike transaction so gnoweb immediately shows live combat? (Y/n)"
if ($SeedChoice -ne "n" -and $SeedChoice -ne "N") {
  & $Gnokey maketx call `
    -pkgpath $PkgPath `
    -func "Enlist" `
    -args "vanguard" `
    -args "IronFounder" `
    -gas-fee "1000000ugnot" `
    -gas-wanted "20000000" `
    -broadcast `
    -chainid $ChainId `
    -remote $Remote `
    $KeyName

  & $Gnokey maketx call `
    -pkgpath $PkgPath `
    -func "SpecialStrike" `
    -gas-fee "1000000ugnot" `
    -gas-wanted "20000000" `
    -broadcast `
    -chainid $ChainId `
    -remote $Remote `
    $KeyName
}

$GnowebPath = $PkgPath -replace "^gno\.land", ""
Write-Host ""
Write-Host "=== LIVE ON ONYX TESTNET ===" -ForegroundColor Green
Write-Host "Realm Path : $PkgPath"
Write-Host "gnoweb URL : https://onyx.testnets.gno.land$GnowebPath"
Write-Host "Next step  : Commit web/.env.production & realm/gnomod.toml and push to GitHub so GitHub Pages updates automatically."
