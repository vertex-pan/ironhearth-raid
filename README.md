# Ironhearth Raid

**An on-chain cooperative RPG boss raid realm built for Gno.land (`onyx-1`) for the Gnome Tavern Hackathon.**

Ironhearth Raid combines two synced interfaces backed by a single deterministic Gno smart contract:
1. **100% Native `gnoweb` UI:** Renders Forest Emerald vector Boss & Raider Dossier SVG illustrations (`data:image/svg+xml;base64`), live HP bars, Enrage Overcharge badges, top-raider charts, and one-click `txlink` actions directly inside `https://onyx.testnets.gno.land`.
2. **Forest Emerald Dual-Theme 2D Web Arena (`web/`):** A React + TypeScript + Vite companion UI with Dark & Light modes, 3-breakpoint responsive mobile/tablet/desktop layout, HP Ghost-Drain bar, live Onyx RPC sync (`vm/qeval` & `vm/qrender`), Adena Wallet signing, WebAudio SFX, slash VFX, and an instant zero-wallet Practice Arena.

### Live Deployment (Gno.land Onyx Testnet `onyx-1`)
- **2D Web Arena:** https://game.woundcare.fun
- **GitHub Pages Mirror:** https://vertex-pan.github.io/ironhearth-raid/
- **Native `gnoweb` Realm:** https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth
- **Source Repository:** https://github.com/vertex-pan/ironhearth-raid
- **Realm Package Path:** `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth` (Block `#1688134`, TX `uNgHl6ppU93JPK1vLSpmtyna6xMrDUxgyloc7QtHZs0=`)

---

## Core Mechanics

### 1. Three-Class On-Chain Synergy Chain & Enrage Overcharge
Players enlist via `Enlist(cur realm, classID, callsign)` and coordinate across wallets:
- **Vanguard (`Sunder Slam`)**: Deals 75 damage and applies **Armor Sundered (+35% incoming damage)** for the next 3 hits.
- **Arcanist (`Arcane Ignition`)**: Deals 70 damage and applies **Arcane Resonance (+25% critical damage)** for the next 2 hits.
- **Rogue (`Shadow Flurry`)**: Deals **2x Finisher Damage** when the Boss has an active debuff or is at or below 30% HP.
- **Boss Enrage Phase (`<= 30% HP`)**: Activates `+20% Overcharge` bonus damage across all raiders to heighten the race for the Killing Blow.
- **XP, Leveling & Relic Badges + `chain.Emit()` Events**: Raiders gain deterministic XP/Levels, unlock permanent wave Relic Badges (*Drake Scale*, *Forge Core*, *Lich Crown*, *Wyrm Fang*) displayed on their SVG Raider Dossier card (`:raider/<address>`), and every action emits structured `chain.Emit` events (`RaiderEnlisted`, `BossStruck`, `BossDefeated`, `BountyFunded`, `BountyClaimed`) for GnoScan.

### 2. Adaptive Boss DNA (Dual-Gene On-Chain Evolution Across 100 Waves)
Each wave's attack telemetry (`VanguardDamage`, `ArcanistDamage`, `RogueDamage`, `BasicDamage`, `SpecialDamage`, `StrikesToKill`) deterministically mutates the next Boss when slain, emits `BossMutated`, and adds an SVG mutation armor layer + 3-bar wound spectrum:
- **Gene A (Class Carapace Triangle):** Dominant `Vanguard` -> **Ironplate** (`Vanguard -35% / Arcanist +35%`); dominant `Arcanist` -> **Nullward** (`Arcanist -35% / Rogue +35%`); dominant `Rogue` -> **Shadowscale** (`Rogue -35% / Vanguard +35%`). Wave 1 starts as `Genesis Strain`.
- **Gene B (Behavioral Combat Trait):** Fast kills (`<= 5` hits) evolve **Apex Frenzy** (Enrage threshold rises to `<= 45% HP`, `+50 XP` bonus); heavy Special spam (`>= 60%`) evolves **Runic Dampener** (`3` shield stacks reducing Special `-25%` until broken by `Basic Strike` with `+30% Armor Crack`); heavy Basic attacks evolve **Hardened Hide** (`Basic -20% / Special +25% Piercing`).
- **Composable Gno API:** Exposes `GetBossGenome()`, `HasRelic(addr, relicName)`, and `GetRaiderSummary(addr)` for cross-realm queries.

### 3. 100 Unique Boss Waves (10 Acts)
Defeating a Boss prints a permanent entry (including its 3-class DNA wound spectrum and spawned mutation) into `Slayer Chronicles`, awards veteran/slayer titles, and advances across **100 unique bosses in 10 Acts**:
- **Act I (1-10):** *The Tavern Cellar* — *Cindermaw Drake* (1,200 HP) through *Valkor the Cellar Lord*
- **Acts II-IX (11-90):** 80 Act-themed bosses with unique titles, bespoke wave SVG artwork, and `+25%` milestone Act Bosses every 10th wave
- **Act X Wave 100:** **Ironhearth Prime, Eternal Wyrm** (750,000 HP, `Wave 100 Grand Slayer` title), cycling cleanly back to Wave 1 on victory

### 4. Asymmetric "Boss Maker" Escrow (`ForgeCustomBoss` & `ClaimBossVictory`)
- **Earn Architect Tokens or Patron Charter:** Defeating any Act Boss (`Wave 10, 20, ...`) awards `+1 ArchitectToken` (1.00 GNOT min stake), or any player can forge immediately via Patron Charter (`2.00 GNOT` min stake).
- **Zero-Salt Balance Rules:** Creator selects name, archetype, mandatory Carapace (`-35%` Resist / `+35%` Counter-Weakness), and Trait (`Runic Dampener` / `Hardened Hide` / `Apex Frenzy`), with Max HP capped at `5,200` and saved NPC wave state restored cleanly after the siege.
- **40-Block Siege Escrow:** Challengers pay `0.10 GNOT` Siege Tribute per strike against the Custom Boss (`caller != boss.Creator`). If raiders slay the Boss before `DeadlineHeight`, `DefenderStake + ChallengerFees` split `85% / 15%`. If it survives past 40 blocks, `ClaimBossVictory()` awards `100%` of the stake + tributes to the Architect.

### 5. Tavern Bounty Pot (`chain/banker` Pull-Payment)
- Playing (`Enlist`, `Strike`, `SpecialStrike`) is free (standard testnet gas only, 3-block strike / 6-block special cooldown).
- Anyone can sponsor the active Boss via `FundBounty(cur realm)` by attaching `ugnot`.
- When the Boss falls:
  - **85%** of the bounty pot is allocated proportionally by wave damage contribution.
  - **15%** plus any integer division dust goes to the **Killing Blow** finisher.
- Winners withdraw safely anytime via `ClaimBounty(cur realm)` using the checks-effects-interactions pull-payment pattern (`banker.BankerTypeRealmSend`).

---

## Repository Layout

- `realm/` — Gno smart contract (`types.gno`, `bosses.gno`, `engine.gno`, `svg.gno`, `render.gno`, `ironhearth.gno`, `ironhearth_test.gno`, `gnomod.toml`)
- `web/` — 2D Dark-Fantasy Web Arena (React + TypeScript + Tailwind CSS + Vite)
- `scripts/` — PowerShell helpers to compile local Gno tools, preview locally, and deploy to `onyx-1`
- `.github/workflows/deploy-pages.yml` — Automated GitHub Pages build and deploy pipeline

---

## Local Testing & Verification

### Gno Smart Contract Tests
Run the included setup helper (clones `gnolang/gno`, builds `gno.exe` & `gnokey.exe`, and executes the full test suite):

```powershell
.\scripts\setup-gno-tools.ps1
```

Or run directly once tools are built:

```powershell
$env:GNOROOT = "$PWD\.tools\gno-src"
.\.tools\bin\gno.exe test -v ./realm
.\.tools\bin\gno.exe lint ./realm
```

### Web Arena Build
```powershell
cd web
npm install
npm run build
```

### Deploy to Onyx Testnet (`onyx-1`)
```powershell
.\scripts\deploy-onyx.ps1
```

The wizard guides wallet creation/selection via `gnokey`, verifies `ugnot` balance from `https://faucet.gno.land`, updates `realm/gnomod.toml` & `web/.env.production`, broadcasts `maketx addpkg`, and optionally seeds an opening `Enlist` + `SpecialStrike`.
