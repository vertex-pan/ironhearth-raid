# DoraHacks BUIDL Submission Copy — Ironhearth Raid

Copy and paste the fields below when submitting on DoraHacks (`https://dorahacks.io/hackathon/gnome-tavern/detail`). All links and fields are ready to submit.

---

### Project Name
`Ironhearth Raid`

### Tagline (Short Description)
`Co-op 3-class on-chain Boss Raid on Gno.land Onyx featuring Adaptive Boss DNA, staked "Boss Maker" escrow, SHA-256 Cursed Raid commit-reveal, open cross-realm BossPlugins, and 58/58 passing tests.`

### GitHub Repository URL
`https://github.com/vertex-pan/ironhearth-raid`

### Live Demo / Website URL
`https://game.woundcare.fun`

### Deployed Realm Link (`gnoweb`)
`https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5`

### Demo Video URL
`https://youtu.be/WhwAldN5s1o` *(recorded on the initial `ironhearth` v1 package; live deployment & Web Arena have since upgraded to `ironhearth_v5` v5.0)*

---

### Full Project Description (Markdown)

```markdown
## Ironhearth Raid — Cooperative On-Chain Boss Arena on Gno.land

**Ironhearth Raid** turns the Gnome Tavern into an endless cooperative boss-hunting realm deployed on the **Gno.land Onyx (`onyx-1`)** testnet. Instead of isolated single-player transactions, raiders enlist into tactical roles, chain cross-wallet class synergies on-chain, and split sponsored `GNOT` bounty chests proportionally by combat contribution.

### Key Highlights
- **Dual-Interface Architecture:**
  - **100% Native `gnoweb` Experience:** Generates a Forest Emerald 820x360 vector Boss banner and 680x210 Raider Dossier SVG cards (`data:image/svg+xml;base64`), live HP progress, Enrage state, top-raider bar chart, and one-click `txlink` transaction buttons directly inside `Render(path)`.
  - **Forest Emerald Dual-Theme Web Arena:** Built with React, TypeScript, and Vite featuring Dark & Light modes, 3-breakpoint responsive layout (mobile bottom bar + auto-collapsing Raider Hero Pill, tablet 2-column, desktop 3:2 split), HP Ghost-Drain animations, `GetArenaState()` / `GetRaiderState()` / `vm/qrender` sync from `https://rpc.onyx.testnets.gno.land:443`, **Adena Wallet** signing, and an instant zero-wallet **Practice Arena**.
- **3-Class Cooperative Synergy Chain + Boss Enrage:**
  - **Vanguard (`Sunder Slam`)**: Deals 75 damage and applies **Armor Sundered (+35% incoming damage)** for the next 3 hits.
  - **Arcanist (`Arcane Ignition`)**: Deals 70 damage and applies **Arcane Resonance (+25% critical damage)** for the next 2 hits.
  - **Rogue (`Shadow Flurry`)**: Deals 65 base damage and **2x Finisher Damage** when attacking a debuffed Boss or a Boss at or below its Enrage threshold (`<= 30% HP`, or `<= 45% HP` under `Apex Frenzy`).
  - **Enrage Overcharge (`<= 30% HP`, or `<= 45% HP` under `Apex Frenzy`)**: Grants `+20%` bonus damage to all raiders while awarding XP, Raider Levels, and permanent Relic Badges (*Drake Scale*, *Forge Core*, *Lich Crown*, *Wyrm Fang*), indexed via 8 `chain.Emit()` events (`RaiderEnlisted`, `BossStruck`, `BossDefeated`, `BossMutated`, `CustomBossForged`, `CustomBossSurvived`, `BountyFunded`, `BountyClaimed`).
- **Adaptive Boss DNA (`GetBossGenome`, `HasRelic`, `GetRaiderSummary`):** Every defeated wave's combat telemetry (Vanguard/Arcanist/Rogue damage share, Basic vs Special ratio, hits to kill) deterministically mutates the next wave's Boss across two genes — a **Class Carapace** (`Ironplate` / `Nullward` / `Shadowscale`: `-35%` resist vs dominant class, `+35%` counter-weakness) and a **Behavioral Trait** (`Apex Frenzy` `45%` early Enrage, `Runic Dampener` 3-stack shield broken by `Basic Strike` `+30% Armor Crack`, or `Hardened Hide` `+25% Piercing Special`), rendered with mutated armor SVG layers and a 3-bar Wound DNA spectrum on both Web & `gnoweb`.
- **Asymmetric "Boss Maker" Escrow (`ForgeCustomBoss`, `ClaimBossVictory`):** Act Boss slayers earn `ArchitectToken`s (1.00 GNOT min stake, or 2.00 GNOT Patron Charter) to design their own Boss (name, archetype, balanced `-35%/+35%` Carapace, Trait, capped `5,200 HP`) while preserving the active NPC wave. Raiders pay `0.10 GNOT` Siege Tribute per hit for 40 blocks: if Raiders win, `Stake + Tributes` split `85% / 15%`; if the Boss survives 40 blocks, the Architect claims `100%` of the stake and challenge fees.
- **100 Unique Boss Waves Across 10 Acts:** Every wave from Wave 1 (*Cindermaw Drake*, 1,200 HP) through Wave 50 (*Aurexion the Mint Emperor*, 231,900 HP) to Wave 100 (*Ironhearth Prime, Eternal Wyrm*, 750,000 HP) has a distinct name, title, bespoke SVG portrait, and milestone Act Boss progression, cycling cleanly back to Wave 1.
- **Trustless `chain/banker` Pull-Payment Bounty Vault:**
  - Free to play (`Enlist`, `Strike`, `SpecialStrike` require only testnet gas with anti-spam block cooldowns).
  - Anyone can sponsor the active Boss via `FundBounty()` using `ugnot`.
  - On Boss defeat, **85%** of the bounty pool is credited proportionally by wave damage and **15%** goes to the **Killing Blow** finisher, withdrawable anytime via `ClaimBounty()`.
- **Cursed Raid: Dark Pact (SHA-256 Commit-Reveal Social Deduction):** 3–5 staked players lock `GNOT` into a room (`CreateCursedRoom` / `JoinCursedRoom`) and seal hidden per-round moves (`strike`, `ward`, `betray`) using length-prefixed domain-separated SHA-256 (`packages/commitreveal/v1`, prefix `ironhearth:cr:v1`) mirrored in browser WebCrypto. `Ward` catches and slashes Betrayers (`50%` stake confiscated), unwarded `Betray` drains `15%` stake & heals the Boss, majority `VoteExile` confiscates saboteurs, and permissionless `ResolveCursedTimeout` guarantees zero locked funds.
- **Modular `/p/` Libraries & Open Cross-Realm `BossPlugin` Ecosystem:** Built on 4 pure reusable `/p/` packages (`raidmath_v5/v1`, `bossdna_v5/v1`, `commitreveal_v5/v1`, bounded Top-64 `leaderboard_v5/v1`) and accompanied by two live deployed companion realms — `ironhearth_guild_v5` (`https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_guild_v5`, relic-gated guilds & Boss DNA war orders) and `ironhearth_bosses_v5` (`https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_bosses_v5`, registering `OnyxTaxCollector` & `EpochClockwarden` with counter bonuses strictly clamped to `[-35%, +35%]`).
- **Security, 150-Step Vault Fuzzing & Verification:**
  - **58/58** Gno tests passing across all **7 modules** (`packages/*`, `realm`, `realms/*`) and **0 `gno lint` warnings**, documented with measured gas benchmarks in `SECURITY_AND_BENCHMARKS.md`.
  - Stateful **150-step vault conservation fuzz** (`TestStateful150StepVaultConservationFuzz`) + real-time `GetVaultAuditJSON()` (`:audit` route) verifying `driftUgnot == 0` and exact `chain/banker` parity at every step, non-mutating `effectiveBossView` reads, 128-bit overflow-safe `raidmath.MulDiv` splits, and CEI `ClaimBounty()` pull-payments.

### How to Test
1. **Quick Play (No Wallet Required):** Open `https://game.woundcare.fun` in **Practice Arena** mode, enlist a class, click **Simulate Ally Synergy**, and chain a 2x Rogue finisher; explore **Pact** (SHA-256 Cursed Raid), **Bounty -> Plugins**, and **Audit/Chain** right inside the app.
2. **On-Chain on Onyx (`onyx-1`):** Open `https://onyx.testnets.gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5` (and companion realms `ironhearth_guild_v5` / `ironhearth_bosses_v5`) in `gnoweb` or switch the Web Arena to **Onyx Live**.
3. **Run Local 7-Module Test Suite:** Clone `https://github.com/vertex-pan/ironhearth-raid` and run `gno test -v` & `gno lint` across `packages/*`, `realm`, and `realms/*` (58/58 PASS).
```
