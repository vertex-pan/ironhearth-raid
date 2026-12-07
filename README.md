# Ironhearth Raid

**An on-chain cooperative RPG boss raid realm built for Gno.land (`onyx-1`) for the Gnome Tavern Hackathon.**

Ironhearth Raid v5.0 combines two synced interfaces backed by a **7-module modular Gno smart-contract stack**:
1. **100% Native `gnoweb` UI:** Renders Forest Emerald vector Boss & Raider Dossier SVG illustrations (`data:image/svg+xml;base64`), live HP bars, Enrage Overcharge badges, top-raider charts, one-click `txlink` actions, and dedicated routes (`:cursed`, `:plugins`, `:audit`, `:leaderboard`, `:chronicle`, `:raider/<addr>`) directly inside `https://onyx.testnets.gno.land`.
2. **Forest Emerald Dual-Theme 2D Web Arena (`web/`):** A React + TypeScript + Vite companion UI with Dark & Light modes, 3-breakpoint responsive mobile/tablet/desktop layout, HP Ghost-Drain bar, live Onyx RPC sync (`vm/qeval` & `vm/qrender`), Adena Wallet signing, browser WebCrypto SHA-256 commit-reveal (`ironhearth:cr:v1`), Cross-Realm `BossPlugin` spawner, real-time `VaultAudit` solvency monitor, WebAudio SFX, slash VFX, and an instant zero-wallet Practice Arena.

### Live Deployment (Gno.land Onyx Testnet `onyx-1`)
- **2D Web Arena:** https://game.woundcare.fun
- **Demo Video (3-Min Walkthrough):** https://youtu.be/WhwAldN5s1o *(recorded on the initial `ironhearth` v1 package; live deployment & Web Arena have since upgraded to `ironhearth_v5` v5.0)*
- **Core v5.0 `gnoweb` Realm:** https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5 (`gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5`, Block `#1692792`, TX `+Y1P4nGF4Axsd+NsZxTHSz6s0FXH0ryx3X5VWvp75iU=`)
- **Companion Guild Hall (`gnoweb`):** https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_guild_v5
- **Official BossPlugins (`gnoweb`):** https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_bosses_v5
- **Source Repository:** https://github.com/vertex-pan/ironhearth-raid
- **Earlier v1 Archive:** `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth` (Block `#1688134`)

### Preview Screenshots

| Web Arena — Onyx Live (`ironhearth_v5`) | Native `gnoweb` Render (`Render("")` + SVG) |
| --- | --- |
| ![Ironhearth Raid Onyx Live v5.0](docs/screenshots/onyx-live-v5.png) | ![Ironhearth Raid Native gnoweb SVG](docs/screenshots/native-gnoweb-svg.png) |

<details>
<summary>All 7 Deployed Onyx (onyx-1) Module Records</summary>

| # | Module Path | Block | Gas Used | TX Hash |
|---|---|---:|---:|---|
| 1 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/raidmath_v5/v1` | `#1692779` | `8,599,404` | `awXrtMZ1w/z4Ydv/nQwZxANk0F8YqrCym4v0kx/fqZ0=` |
| 2 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/bossdna_v5/v1` | `#1692782` | `15,627,931` | `IlpgSJhYKSi36kJ+QT6FvouhNi59Fp+zZsyJtLLFpHc=` |
| 3 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/commitreveal_v5/v1` | `#1692785` | `10,736,149` | `nJnabEj3CWy81FxSFRH09PiUJOk+EgZvzAi6vfIvbdw=` |
| 4 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/leaderboard_v5/v1` | `#1692788` | `6,642,006` | `CX0wZ7KllTmODMIzy5WSqyv7+EhhAlYCON5HNNQ/Omk=` |
| 5 | `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5` | `#1692792` | `165,762,546` | `+Y1P4nGF4Axsd+NsZxTHSz6s0FXH0ryx3X5VWvp75iU=` |
| 6 | `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_guild_v5` | `#1692795` | `13,839,323` | `kUblqfyAciKu4Y+MhsPIQLgqgpV9Z2xhzmmATV72tt0=` |
| 7 | `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_bosses_v5` | `#1692798` | `6,644,678` | `hZerUShah9c5qFNHkvHy2tLLcoH40ld3Eqohh437SJ8=` |

Opening seed `SpecialStrike` TX: `QAiTwf0x8PI+Lx380LqDiwJq2XvwadyBJu5kD7+SwFY=` (`onyx-tax-collector` & `epoch-clockwarden` live registered).

</details>

---

## Core Mechanics

### 1. Three-Class On-Chain Synergy Chain & Enrage Overcharge
Players enlist via `Enlist(cur realm, classID, callsign)` and coordinate across wallets:
- **Vanguard (`Sunder Slam`)**: Deals 75 damage and applies **Armor Sundered (+35% incoming damage)** for the next 3 hits.
- **Arcanist (`Arcane Ignition`)**: Deals 70 damage and applies **Arcane Resonance (+25% critical damage)** for the next 2 hits.
- **Rogue (`Shadow Flurry`)**: Deals 65 base damage and **2x Finisher Damage** when the Boss has an active debuff or is at or below its Enrage threshold (`<= 30% HP`, or `<= 45% HP` under `Apex Frenzy`).
- **Boss Enrage Phase (`<= 30% HP`, or `<= 45% HP` under `Apex Frenzy`)**: Activates `+20% Overcharge` bonus damage across all raiders to heighten the race for the Killing Blow.
- **XP, Leveling & Relic Badges + `chain.Emit()` Events**: Raiders gain deterministic XP/Levels, unlock permanent wave Relic Badges (*Drake Scale*, *Forge Core*, *Lich Crown*, *Wyrm Fang*) displayed on their SVG Raider Dossier card (`:raider/<address>`), and every action emits structured `chain.Emit` events (`RaiderEnlisted`, `BossStruck`, `BossDefeated`, `BossMutated`, `CustomBossForged`, `CustomBossSurvived`, `BountyFunded`, `BountyClaimed`) for GnoScan.

### 2. Adaptive Boss DNA (Dual-Gene On-Chain Evolution Across 100 Waves)
Each wave's attack telemetry (`VanguardDamage`, `ArcanistDamage`, `RogueDamage`, `BasicDamage`, `SpecialDamage`, `StrikesToKill`) deterministically mutates the next Boss when slain, emits `BossMutated`, and adds an SVG mutation armor layer + 3-bar wound spectrum:
- **Gene A (Class Carapace Triangle):** Dominant `Vanguard` -> **Ironplate** (`Vanguard -35% / Arcanist +35%`); dominant `Arcanist` -> **Nullward** (`Arcanist -35% / Rogue +35%`); dominant `Rogue` -> **Shadowscale** (`Rogue -35% / Vanguard +35%`). Wave 1 starts as `Genesis Strain`.
- **Gene B (Behavioral Combat Trait):** Fast kills (`<= 5` hits) evolve **Apex Frenzy** (Enrage threshold rises to `<= 45% HP`, `+50 XP` bonus); heavy Special spam (`>= 60%`) evolves **Runic Dampener** (`3` shield stacks reducing Special `-25%` until broken by `Basic Strike` with `+30% Armor Crack`); heavy Basic attacks evolve **Hardened Hide** (`Basic -20% / Special +25% Piercing`).
- **Composable Gno API:** Exposes typed structs and read helpers (`GetBossGenome()`, `GetBossGenomeStruct()`, `HasRelic(addr, relicName)`, `GetRaiderSummary(addr)`, `GetRaiderInfo(addr)`, `GetVaultAudit()`) with cryptographic SHA-256 `LineageHash` chaining across generations.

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

### 6. Cursed Raid: Dark Pact (SHA-256 Commit-Reveal Social Deduction)
- **3–5 Raider Staked Lobbies (`CreateCursedRoom`, `JoinCursedRoom`):** Players stake equal `ugnot` (`>= 0.50 GNOT` minimum) into an escrowed Cursed Raid room for up to 3 rounds.
- **Hidden Cryptographic Moves (`ironhearth:cr:v1`):** Each round, alive players seal either **`strike`** (140 loyal DMG), **`ward`** (80 DMG, traps betrayers & slashes `50%` of their stake into the Slash Pool), or **`betray`** (if unwarded, heals the Boss `+100 HP` and drains `15%` of each Striker's stake). Digests use domain-separated length-prefixed SHA-256 (`packages/commitreveal/v1`) verified cleanly across both GnoVM and browser WebCrypto (`web/src/lib/cursedCrypto.ts`).
- **Majority Exile & Timeout Keeper (`VoteExile`, `ResolveCursedTimeout`):** After reveals settle, raiders vote to exile suspects (`>50%` strict majority confiscates stake). Permissionless `ResolveCursedTimeout` slashes non-committers/non-revealers or refunds fairly so funds can never stall.

### 7. Open `BossPlugin` Cross-Realm Ecosystem & Companion Realms
- **`BossPlugin` Interface (`realm/plugins.gno`):** Any deployed `/r/` code realm can register custom bosses via `RegisterBossPlugin()` (`IsCode() && !IsEphemeral()` enforced), with `ComputeCounterBonus()` clamped strictly to `[-35%, +35%]`. Players summon them with `SpawnPluginBoss(pluginID)`.
- **Companion Guild Hall (`realms/guildhall`):** Demonstrates cross-realm composability via relic-gated guilds, Boss DNA-aware war orders, and damage-weighted guild treasuries.
- **Official Plugin Pack (`realms/chronicle_plugin`):** Ships **`Onyx Tax Collector`** and **`Epoch Clockwarden`**, batch-registered via `RegisterAll()`.

---

## Repository Layout (7 Gno Modules + Companion Web UI)

> **Note on local vs. live module paths:** Local `gnomod.toml` files intentionally use canonical unsuffixed paths (`.../ironhearth`, `.../raidmath/v1`) for deterministic local `gno test` and `gno lint` runs. When deploying immutable upgrades to Onyx (`onyx-1`), `scripts/deploy-stack-onyx.ps1` appends the version suffix (`_v5`, e.g., `ironhearth_v5`, `raidmath_v5/v1`).

- `packages/raidmath/` — Pure `/p/` 128-bit `MulDiv`, integer conservation splits, and GNOT formatting (`6/6` tests PASS)
- `packages/bossdna/` — Pure `/p/` Boss DNA evolution, symmetric tie-breaks, and SHA-256 lineage chain (`7/7` tests PASS)
- `packages/commitreveal/` — Pure `/p/` domain-separated `ironhearth:cr:v1` commit-reveal state machine (`6/6` tests PASS)
- `packages/leaderboard/` — Pure `/p/` bounded O(K) Top-64 ranking cache (`5/5` tests PASS)
- `realm/` — Core Ironhearth Raid Gno contract (`types.gno`, `bosses.gno`, `engine.gno`, `cursed.gno`, `plugins.gno`, `audit.gno`, `svg.gno`, `render.gno`, `ironhearth.gno`, tests + 150-step fuzz + 100-raider benchmark, `29/29` tests PASS)
- `realms/guildhall/` — Cross-realm Guild Hall consumer contract (`3/3` tests PASS)
- `realms/chronicle_plugin/` — External `BossPlugin` realm (`OnyxTaxCollector`, `EpochClockwarden`, `2/2` tests PASS)
- `web/` — 2D Forest Emerald Web Arena (React 19 + TypeScript + Tailwind v4 + Vite + WebCrypto parity)
- `scripts/` — PowerShell helpers (`setup-gno-tools.ps1`, `deploy-onyx.ps1`, `deploy-stack-onyx.ps1`, `run-local-node.ps1`)
- [`SECURITY_AND_BENCHMARKS.md`](SECURITY_AND_BENCHMARKS.md) — Threat model, 150-step vault conservation invariant proof, commit-reveal vector parity, and measured GnoVM gas table

---

## Security & Gno Design Notes

- **Zero-Drift Vault Accounting (`GetVaultAuditJSON()`, `:audit`):** Continuously reconciles `totalDeposited - totalWithdrawn == claimable + activeBossPool + savedNpcPool + cursedEscrow`, verified across 150 randomized fuzz steps against `banker.NewReadonlyBanker()`.
- **Non-Mutating Read & Composable Views:** `Render()`, `GetArenaState()`, `GetBossGenome()`, and `GetRaiderState()` evaluate aura expiry and Enrage via `effectiveBossView()` without mutating global realm state.
- **Direct EOA Coin Safety & Plugin Sandboxing:** Paid entrypoints enforce `cur.Previous().IsUserCall()`, `RegisterBossPlugin` enforces `IsCode() && !IsEphemeral()`, plugin bonuses clamp inside `[-35%, +35%]`, and expired Custom Boss sieges abort before accepting tributes.
- **Bounded Top-64 Cache & Pull Payments:** Leaderboard renders read an incremental `leaderboard.Board(64)` cache, while proportional bounty & Cursed Raid payouts settle via 128-bit `raidmath` and CEI `ClaimBounty()`.

---

## Local Testing & Verification

### Full 7-Module Gno Test & Lint Suite (**58/58 PASS, 0 lint**)
Run the included setup helper once to compile `gno.exe` and `gnokey.exe`:

```powershell
.\scripts\setup-gno-tools.ps1
```

Then run all 7 modules (`packages/*`, `realm`, `realms/*`):

```powershell
$env:GNOROOT = "$PWD\.tools\gno-src"
foreach ($m in @("packages/raidmath","packages/bossdna","packages/commitreveal","packages/leaderboard","realm","realms/guildhall","realms/chronicle_plugin")) {
  .\.tools\bin\gno.exe test -v "./$m"
  .\.tools\bin\gno.exe lint "./$m"
}
```

### Web Arena Build
```powershell
cd web
npm install
npm run build
```

### Deploy v5.0 Stack to Onyx Testnet (`onyx-1`)
```powershell
.\scripts\deploy-stack-onyx.ps1
```

Or deploy only the core realm with `.\scripts\deploy-onyx.ps1`.

The wizard guides wallet creation/selection via `gnokey`, verifies `ugnot` balance from `https://faucet.gno.land`, lets you keep `ironhearth` or enter a new package name (such as `ironhearth_v2`) when redeploying immutable updates, updates `realm/gnomod.toml` & `web/.env.production`, broadcasts `maketx addpkg`, and optionally seeds an opening `Enlist` + `SpecialStrike`.

---

## Open-Source Credits & License

- **License:** Released under the [MIT License](LICENSE). All Gno realm/package source code, procedural inline boss SVGs, Web Audio synthesizer cues, and web UI in this repository are original work built for the Gno.land Onyx Builders Hackathon.
- **Core Runtime & Tooling Credits:**
  - [Gno.land / `gnoland/gno`](https://github.com/gnolang/gno) — GnoVM smart contract runtime, `chain/runtime`, `chain/banker`, `gno` CLI, `gnokey`, `gnoweb`, and Onyx Testnet (`onyx-1`) ABCI JSON-RPC.
  - [Adena Wallet](https://adena.app) — `window.adena` browser extension provider & `DoContract` signing flow.
  - [React 19](https://react.dev), [Vite 6](https://vite.dev), [Tailwind CSS v4](https://tailwindcss.com), & [TypeScript](https://www.typescriptlang.org) — 2D Web Arena frontend stack.
  - [Google Fonts](https://fonts.google.com) — `Outfit`, `Chakra Petch`, and `JetBrains Mono` typefaces loaded in `web/index.html`.
