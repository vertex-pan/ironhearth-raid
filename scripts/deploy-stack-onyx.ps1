$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$Gnokey = Join-Path $Root ".tools\bin\gnokey.exe"
$WebEnvProd = Join-Path $Root "web\.env.production"

$Remote = "https://rpc.onyx.testnets.gno.land:443"
$ChainId = "onyx-1"
$SourceNamespace = "g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd"

if (-not (Test-Path $Gnokey)) {
  Write-Host "gnokey.exe not found. Running setup-gno-tools.ps1 first..." -ForegroundColor Yellow
  & (Join-Path $PSScriptRoot "setup-gno-tools.ps1")
}

Write-Host "=== Ironhearth Raid v5.0: Full 7-Module Onyx Deployment Wizard ===" -ForegroundColor Cyan
Write-Host ""
Write-Host "Existing local gnokey wallets:" -ForegroundColor Yellow
& $Gnokey list

$KeyName = Read-Host "Enter gnokey key name to use (default 'ironhearth')"
if ([string]::IsNullOrWhiteSpace($KeyName)) {
  $KeyName = "ironhearth"
}

$existing = (& $Gnokey list 2>&1) -join "`n"
if ($existing -notmatch "(?m)^\d+\.\s+$([regex]::Escape($KeyName))\s") {
  Write-Host "Creating new gnokey wallet '$KeyName'..." -ForegroundColor Cyan
  & $Gnokey add $KeyName
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}

$keyListOut = (& $Gnokey list) -join "`n"
$addrMatch = [regex]::Match($keyListOut, "$([regex]::Escape($KeyName))\s.*?addr:\s*(g1[a-z0-9]+)")
if (-not $addrMatch.Success) {
  Write-Host "Could not parse g1 address from 'gnokey list'." -ForegroundColor Red
  exit 1
}
$Address = $addrMatch.Groups[1].Value
Write-Host "Deployer address: $Address" -ForegroundColor Green

$balOut = (& $Gnokey query -remote $Remote "bank/balances/$Address" 2>&1) -join "`n"
Write-Host $balOut
if ($balOut -notmatch "ugnot" -or $balOut -match "^0ugnot") {
  Write-Host "Fund wallet via https://faucet.gno.land (onyx-1) for $Address" -ForegroundColor Yellow
  Read-Host "Press Enter AFTER claiming faucet tokens to continue"
}

$NsInput = Read-Host "Press Enter to deploy under 'g1' address ($Address), or enter registered r/sys/names namespace"
$TargetNs = if ([string]::IsNullOrWhiteSpace($NsInput)) { $Address } else { $NsInput.Trim() }

$PkgSuffix = Read-Host "Optional version suffix (e.g. '_v5' for clean immutable redeploy; Enter for none)"
$Suffix = if ([string]::IsNullOrWhiteSpace($PkgSuffix)) { "" } else { $PkgSuffix.Trim() }

$Modules = @(
  @{ Src = "packages\raidmath";     PkgPath = "gno.land/p/$TargetNs/raidmath$Suffix/v1";           GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "packages\bossdna";      PkgPath = "gno.land/p/$TargetNs/bossdna$Suffix/v1";            GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "packages\commitreveal"; PkgPath = "gno.land/p/$TargetNs/commitreveal$Suffix/v1";       GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "packages\leaderboard";  PkgPath = "gno.land/p/$TargetNs/leaderboard$Suffix/v1";        GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "realm";                 PkgPath = "gno.land/r/$TargetNs/ironhearth$Suffix";            GasWanted = "220000000"; GasFee = "6000000ugnot" },
  @{ Src = "realms\guildhall";      PkgPath = "gno.land/r/$TargetNs/ironhearth_guild$Suffix";      GasWanted = "140000000"; GasFee = "4000000ugnot" },
  @{ Src = "realms\chronicle_plugin"; PkgPath = "gno.land/r/$TargetNs/ironhearth_bosses$Suffix";   GasWanted = "140000000"; GasFee = "4000000ugnot" }
)

$StageRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("ironhearth_stage_" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $StageRoot | Out-Null

function Rewrite-StageFile([string]$Path, [string]$OldNs, [string]$NewNs, [string]$Suf) {
  $text = Get-Content -Path $Path -Raw
  if ($OldNs -ne $NewNs) {
    $text = $text.Replace("gno.land/p/$OldNs/", "gno.land/p/$NewNs/")
    $text = $text.Replace("gno.land/r/$OldNs/", "gno.land/r/$NewNs/")
  }
  if ($Suf -ne "") {
    $text = $text.Replace("/raidmath/v1", "/raidmath$Suf/v1")
    $text = $text.Replace("/bossdna/v1", "/bossdna$Suf/v1")
    $text = $text.Replace("/commitreveal/v1", "/commitreveal$Suf/v1")
    $text = $text.Replace("/leaderboard/v1", "/leaderboard$Suf/v1")
    $text = $text.Replace("/ironhearth_guild`"", "/ironhearth_guild$Suf`"")
    $text = $text.Replace("/ironhearth_bosses`"", "/ironhearth_bosses$Suf`"")
    $text = $text.Replace("/ironhearth`"", "/ironhearth$Suf`"")
    # Update package names if suffix added to realms so gno lint pkg mismatch passes.
    if ($Path.EndsWith(".gno")) {
      $text = $text -replace "(?m)^package ironhearth$", "package ironhearth$Suf"
      $text = $text -replace "(?m)^package ironhearth_guild$", "package ironhearth_guild$Suf"
      $text = $text -replace "(?m)^package ironhearth_bosses$", "package ironhearth_bosses$Suf"
    }
  }
  Set-Content -Path $Path -Value $text -NoNewline
}

try {
  foreach ($mod in $Modules) {
    $srcDir = Join-Path $Root $mod.Src
    $stageDir = Join-Path $StageRoot ($mod.Src -replace "[\\/]", "_")
    Copy-Item -Path $srcDir -Destination $stageDir -Recurse

    Get-ChildItem -Path $stageDir -File | Where-Object {
      $_.Extension -eq ".gno" -or $_.Name -eq "gnomod.toml"
    } | ForEach-Object {
      Rewrite-StageFile $_.FullName $SourceNamespace $TargetNs $Suffix
    }

    Write-Host ""
    Write-Host "Deploying $($mod.PkgPath) from $($mod.Src)..." -ForegroundColor Cyan
    & $Gnokey maketx addpkg `
      -pkgpath $mod.PkgPath `
      -pkgdir $stageDir `
      -gas-fee $mod.GasFee `
      -gas-wanted $mod.GasWanted `
      -broadcast `
      -chainid $ChainId `
      -remote $Remote `
      $KeyName
    if ($LASTEXITCODE -ne 0) {
      throw "Failed deploying $($mod.PkgPath)"
    }
  }

  $CoreRealmPath = "gno.land/r/$TargetNs/ironhearth$Suffix"
  $PluginsRealmPath = "gno.land/r/$TargetNs/ironhearth_bosses$Suffix"

  Write-Host ""
  Write-Host "Registering official BossPlugins via $PluginsRealmPath.RegisterAll()..." -ForegroundColor Cyan
  & $Gnokey maketx call `
    -pkgpath $PluginsRealmPath `
    -func "RegisterAll" `
    -gas-fee "2000000ugnot" `
    -gas-wanted "40000000" `
    -broadcast `
    -chainid $ChainId `
    -remote $Remote `
    $KeyName

  $SeedChoice = Read-Host "Send an opening Enlist + SpecialStrike tx to $CoreRealmPath? (Y/n)"
  if ($SeedChoice -ne "n" -and $SeedChoice -ne "N") {
    & $Gnokey maketx call `
      -pkgpath $CoreRealmPath `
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
      -pkgpath $CoreRealmPath `
      -func "SpecialStrike" `
      -gas-fee "1000000ugnot" `
      -gas-wanted "20000000" `
      -broadcast `
      -chainid $ChainId `
      -remote $Remote `
      $KeyName
  }

  Write-Host "Updating web/.env.production -> VITE_REALM_PATH=$CoreRealmPath" -ForegroundColor Green
  Set-Content -Path $WebEnvProd -Value "VITE_REALM_PATH=$CoreRealmPath`nVITE_GNO_RPC_URL=$Remote`n"

  Write-Host ""
  Write-Host "=== ALL 7 MODULES DEPLOYED TO ONYX ($ChainId) ===" -ForegroundColor Green
  Write-Host "Core Realm : $CoreRealmPath"
  Write-Host "Guild Hall : gno.land/r/$TargetNs/ironhearth_guild$Suffix"
  Write-Host "Plugins    : $PluginsRealmPath"
  Write-Host "Next step  : Rebuild and redeploy web/ (npm run build) so the companion UI points to $CoreRealmPath."
} finally {
  if (Test-Path $StageRoot) {
    Remove-Item -Path $StageRoot -Recurse -Force -ErrorAction SilentlyContinue
  }
}
