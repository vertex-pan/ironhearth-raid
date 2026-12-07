param(
  [switch]$DryRun,
  [string]$Suffix = "",
  [string]$Namespace = ""
)

$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
$Gnokey = Join-Path $Root ".tools\bin\gnokey.exe"
$GnoExe = Join-Path $Root ".tools\bin\gno.exe"
$GnoSrc = Join-Path $Root ".tools\gno-src"
$WebEnvProd = Join-Path $Root "web\.env.production"

$Remote = "https://rpc.onyx.testnets.gno.land:443"
$ChainId = "onyx-1"
$SourceNamespace = "g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd"

function Rewrite-StageFile([string]$Path, [string]$OldNs, [string]$NewNs, [string]$Suf) {
  $text = Get-Content -Path $Path -Raw
  if ($OldNs -ne $NewNs) {
    $text = $text.Replace("gno.land/p/$OldNs/", "gno.land/p/$NewNs/")
    $text = $text.Replace("gno.land/r/$OldNs/", "gno.land/r/$NewNs/")
  }
  if ($Suf -ne "") {
    $fileName = [System.IO.Path]::GetFileName($Path)
    if ($fileName -eq "gnomod.toml") {
      $text = $text.Replace("/raidmath/v1", "/raidmath$Suf/v1")
      $text = $text.Replace("/bossdna/v1", "/bossdna$Suf/v1")
      $text = $text.Replace("/commitreveal/v1", "/commitreveal$Suf/v1")
      $text = $text.Replace("/leaderboard/v1", "/leaderboard$Suf/v1")
      $text = $text.Replace("/ironhearth_guild`"", "/ironhearth_guild$Suf`"")
      $text = $text.Replace("/ironhearth_bosses`"", "/ironhearth_bosses$Suf`"")
      $text = $text.Replace("/ironhearth`"", "/ironhearth$Suf`"")
    } elseif ($Path.EndsWith(".gno")) {
      $text = $text.Replace("`"gno.land/p/$NewNs/raidmath/v1`"", "raidmath `"gno.land/p/$NewNs/raidmath$Suf/v1`"")
      $text = $text.Replace("`"gno.land/p/$NewNs/bossdna/v1`"", "bossdna `"gno.land/p/$NewNs/bossdna$Suf/v1`"")
      $text = $text.Replace("`"gno.land/p/$NewNs/commitreveal/v1`"", "commitreveal `"gno.land/p/$NewNs/commitreveal$Suf/v1`"")
      $text = $text.Replace("`"gno.land/p/$NewNs/leaderboard/v1`"", "leaderboard `"gno.land/p/$NewNs/leaderboard$Suf/v1`"")
      $text = $text.Replace("`"gno.land/r/$NewNs/ironhearth`"", "ironhearth `"gno.land/r/$NewNs/ironhearth$Suf`"")

      $pkgRepl = 'package ${1}' + $Suf + '${2}'
      $text = $text -replace "(?m)^package (raidmath|bossdna|commitreveal|leaderboard|ironhearth|ironhearth_guild|ironhearth_bosses)(\r?)$", $pkgRepl
    }
  }
  Set-Content -Path $Path -Value $text -NoNewline
}

function Test-PackageDeployed([string]$PkgPath) {
  $prevPref = $ErrorActionPreference
  $ErrorActionPreference = "Continue"
  try {
    $null = & $Gnokey query -remote $Remote "vm/qfile" -data $PkgPath 2>&1
    return ($LASTEXITCODE -eq 0)
  } finally {
    $ErrorActionPreference = $prevPref
  }
}

if (-not $DryRun) {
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
  if ($balOut -notmatch "ugnot" -or $balOut -match "^0ugnot" -or $balOut -match '"0ugnot"') {
    Write-Host "Fund wallet via https://faucet.gno.land (onyx-1) for $Address" -ForegroundColor Yellow
    Read-Host "Press Enter AFTER claiming faucet tokens to continue"
  }

  if ([string]::IsNullOrWhiteSpace($Namespace)) {
    $NsInput = Read-Host "Press Enter to deploy under 'g1' address ($Address), or enter registered r/sys/names namespace"
    $TargetNs = if ([string]::IsNullOrWhiteSpace($NsInput)) { $Address } else { $NsInput.Trim() }
  } else {
    $TargetNs = $Namespace.Trim()
  }

  if ([string]::IsNullOrWhiteSpace($Suffix)) {
    $PkgSuffix = Read-Host "Optional version suffix (e.g. '_v5' for clean immutable redeploy; Enter for none)"
    $Suffix = if ([string]::IsNullOrWhiteSpace($PkgSuffix)) { "" } else { $PkgSuffix.Trim() }
  } else {
    $Suffix = $Suffix.Trim()
  }
} else {
  $TargetNs = if ([string]::IsNullOrWhiteSpace($Namespace)) { $SourceNamespace } else { $Namespace.Trim() }
  $Suffix = $Suffix.Trim()
}

if ($Suffix -ne "" -and $Suffix -notmatch "^[a-z0-9_]+$") {
  throw "Invalid suffix '$Suffix': use lowercase letters, digits, or '_' only (e.g. '_v5')."
}

$Modules = @(
  @{ Src = "packages\raidmath";         PkgPath = "gno.land/p/$TargetNs/raidmath$Suffix/v1";           GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "packages\bossdna";          PkgPath = "gno.land/p/$TargetNs/bossdna$Suffix/v1";            GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "packages\commitreveal";     PkgPath = "gno.land/p/$TargetNs/commitreveal$Suffix/v1";       GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "packages\leaderboard";      PkgPath = "gno.land/p/$TargetNs/leaderboard$Suffix/v1";        GasWanted = "100000000"; GasFee = "3000000ugnot" },
  @{ Src = "realm";                     PkgPath = "gno.land/r/$TargetNs/ironhearth$Suffix";            GasWanted = "250000000"; GasFee = "8000000ugnot" },
  @{ Src = "realms\guildhall";          PkgPath = "gno.land/r/$TargetNs/ironhearth_guild$Suffix";      GasWanted = "140000000"; GasFee = "4000000ugnot" },
  @{ Src = "realms\chronicle_plugin";   PkgPath = "gno.land/r/$TargetNs/ironhearth_bosses$Suffix";   GasWanted = "140000000"; GasFee = "4000000ugnot" }
)

$StageRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("ironhearth_stage_" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $StageRoot | Out-Null

try {
  # Stage all 7 modules preserving workspace directory layout (packages/*, realm, realms/*)
  foreach ($mod in $Modules) {
    $srcDir = Join-Path $Root $mod.Src
    $stageDir = Join-Path $StageRoot $mod.Src
    $stageParent = Split-Path -Parent $stageDir
    if (-not (Test-Path $stageParent)) {
      New-Item -ItemType Directory -Path $stageParent -Force | Out-Null
    }
    Copy-Item -Path $srcDir -Destination $stageDir -Recurse

    if (-not $DryRun) {
      Get-ChildItem -Path $stageDir -Filter "*_test.gno" -File | Remove-Item -Force
    }

    Get-ChildItem -Path $stageDir -File | Where-Object {
      $_.Extension -eq ".gno" -or $_.Name -eq "gnomod.toml"
    } | ForEach-Object {
      Rewrite-StageFile $_.FullName $SourceNamespace $TargetNs $Suffix
    }
  }

  if ($DryRun) {
    if (-not (Test-Path $GnoExe)) {
      throw "gno.exe not found at $GnoExe. Run .\scripts\setup-gno-tools.ps1 first."
    }
    $localDeps = Join-Path $Root ".tools\deps"
    if (Test-Path $localDeps) {
      $stageTools = Join-Path $StageRoot ".tools"
      New-Item -ItemType Directory -Path $stageTools -Force | Out-Null
      Copy-Item -Path $localDeps -Destination (Join-Path $stageTools "deps") -Recurse
    }
    Set-Content -Path (Join-Path $StageRoot "gnowork.toml") -Value "" -NoNewline
    $env:GNOROOT = $GnoSrc
    Push-Location $StageRoot
    try {
      Write-Host "=== DryRun Verification (TargetNs=$TargetNs, Suffix='$Suffix') ===" -ForegroundColor Cyan
      foreach ($mod in $Modules) {
        $rel = "./" + ($mod.Src -replace "\\", "/")
        Write-Host "-> testing $rel ($($mod.PkgPath))" -ForegroundColor Yellow
        & $GnoExe test $rel
        if ($LASTEXITCODE -ne 0) {
          throw "gno test failed for $rel ($($mod.PkgPath))"
        }
        & $GnoExe lint $rel
        if ($LASTEXITCODE -ne 0) {
          throw "gno lint failed for $rel ($($mod.PkgPath))"
        }
      }
      Write-Host "=== DryRun PASS: 7/7 modules verified cleanly ===" -ForegroundColor Green
    } finally {
      Pop-Location
    }
    return
  }

  $total = $Modules.Count
  $idx = 0
  foreach ($mod in $Modules) {
    $idx++
    $stageDir = Join-Path $StageRoot $mod.Src
    if (Test-PackageDeployed $mod.PkgPath) {
      Write-Host "[$idx/$total] [SKIP] $($mod.PkgPath) already deployed on Onyx." -ForegroundColor DarkYellow
      continue
    }

    Write-Host ""
    Write-Host "[$idx/$total] Deploying $($mod.PkgPath) (masukkan password gnokey jika diminta)..." -ForegroundColor Cyan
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
  $GuildRealmPath = "gno.land/r/$TargetNs/ironhearth_guild$Suffix"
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
  if ($LASTEXITCODE -ne 0) {
    throw "Failed calling RegisterAll() on $PluginsRealmPath"
  }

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
    if ($LASTEXITCODE -ne 0) {
      throw "Failed calling Enlist on $CoreRealmPath"
    }

    & $Gnokey maketx call `
      -pkgpath $CoreRealmPath `
      -func "SpecialStrike" `
      -gas-fee "1000000ugnot" `
      -gas-wanted "20000000" `
      -broadcast `
      -chainid $ChainId `
      -remote $Remote `
      $KeyName
    if ($LASTEXITCODE -ne 0) {
      throw "Failed calling SpecialStrike on $CoreRealmPath"
    }
  }

  Write-Host "Updating web/.env.production -> VITE_REALM_PATH=$CoreRealmPath" -ForegroundColor Green
  Set-Content -Path $WebEnvProd -Value "VITE_REALM_PATH=$CoreRealmPath`nVITE_GNO_RPC_URL=$Remote`n"

  Write-Host ""
  Write-Host "=== ALL 7 MODULES DEPLOYED TO ONYX ($ChainId) ===" -ForegroundColor Green
  Write-Host "Core Realm : $CoreRealmPath"
  Write-Host "Guild Hall : $GuildRealmPath"
  Write-Host "Plugins    : $PluginsRealmPath"
  Write-Host "gnoweb Core: https://onyx.testnets.gno.land$($CoreRealmPath -replace '^gno\.land','')"
  Write-Host "gnoweb Gld : https://onyx.testnets.gno.land$($GuildRealmPath -replace '^gno\.land','')"
  Write-Host "gnoweb Plg : https://onyx.testnets.gno.land$($PluginsRealmPath -replace '^gno\.land','')"
  Write-Host "Next step  : cd web; npm run build (agar frontend terhubung ke $CoreRealmPath)"
} finally {
  if (Test-Path $StageRoot) {
    Remove-Item -Path $StageRoot -Recurse -Force -ErrorAction SilentlyContinue
  }
}
