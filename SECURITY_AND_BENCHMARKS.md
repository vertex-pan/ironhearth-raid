# Ironhearth Raid v5.0 — Security, Conservation Proofs & Benchmarks

This document records the modular Gno architecture, security threat model, vault conservation invariants, commit-reveal cryptographic specification, and measured GnoVM gas benchmarks verified across all **7 packages and realms**.

---

## 1. Modular 7-Package Architecture

Ironhearth Raid separates reusable primitives into pure stateless `/p/` libraries, isolates game state inside the core `ironhearth` realm, and demonstrates live cross-realm composability through two external consumer realms (`ironhearth_guild` and `ironhearth_bosses`):

```text
  packages/raidmath/v1 ──┬──► packages/bossdna/v1 ──┐
                         ├──► realm (ironhearth) ◄──┼── packages/commitreveal/v1
  packages/leaderboard/v1┘         ▲       ▲        └── packages/bossdna/v1
                                   │       │
          ┌────────────────────────┘       └────────────────────────┐
          │ (imports + reads relic/genome)                         │ (implements BossPlugin)
  realms/guildhall                                       realms/chronicle_plugin
  (ironhearth_guild)                                     (ironhearth_bosses)
```

| Module | Type | Path | Responsibility |
|---|---|---|---|
| `raidmath` | Pure `/p/` | `.../p/.../raidmath/v1` | Overflow-safe 128-bit `MulDiv`, proportional/BPS remainder splits, GNOT formatting |
| `bossdna` | Pure `/p/` | `.../p/.../bossdna/v1` | Deterministic dual-gene Boss evolution, SHA-256 lineage chain, modifier math |
| `commitreveal` | Pure `/p/` | `.../p/.../commitreveal/v1` | Length-prefixed `ironhearth:cr:v1` preimage, constant-time hex compare, round state machine |
| `leaderboard` | Pure `/p/` | `.../p/.../leaderboard/v1` | Bounded O(K) Top-64 sorted ranking cache with O(1) rank lookup |
| `ironhearth` | Core `/r/` | `.../r/.../ironhearth` | 3-class raid, Boss DNA, Boss Maker escrow, `BossPlugin` registry, Cursed Raid, Vault Audit |
| `guildhall` | Consumer `/r/` | `.../r/.../ironhearth_guild` | Relic-gated guild membership, Boss DNA war orders, damage-weighted guild treasury |
| `chronicle_plugin` | Plugin `/r/` | `.../r/.../ironhearth_bosses` | External `BossPlugin` implementations (`OnyxTaxCollector`, `EpochClockwarden`) |

---

## 2. Verified Test Suite & GnoVM Gas Benchmarks

All tests and linters executed cleanly against GnoVM (`gno.exe test -v` + `gno.exe lint`, exit code `0`):

| Package / Realm | Tests Passed | Lint Errors | Elapsed | Key Measured Benchmarks (`GAS`) |
|---|---|---|---|---|
| `packages/raidmath` | **6 / 6** | 0 | 1.20s | `TestSplitProportionalConservation`: `117,389,094` gas |
| `packages/bossdna` | **7 / 7** | 0 | 1.02s | `TestEvolveCarapaceTriangleAndSymmetricTieBreaks`: `12,109,835` gas |
| `packages/commitreveal` | **6 / 6** | 0 | 0.91s | `TestRoundLifecycleCommitRevealAndSlashDetection`: `6,666,626` gas |
| `packages/leaderboard` | **5 / 5** | 0 | 0.95s | `TestScale1000RaidersTop32MatchesExactReferenceSort`: `150,749,688` gas |
| `realm` (`ironhearth`) | **29 / 29** | 0 | 3.71s | See detailed breakdown below |
| `realms/guildhall` | **3 / 3** | 0 | 1.18s | `TestGuildWarOrdersAndNonMutatingCrossRealmRead`: `17,281,136` gas |
| `realms/chronicle_plugin` | **2 / 2** | 0 | 1.32s | `TestRegisterAllAndSpawnPluginBossCrossRealm`: `59,052,049` gas |
| **Total (7 Modules)** | **58 / 58** | **0** | **10.29s** | **100% deterministic pass** |

### Core Realm (`realm/`) Notable Gas Profiles

| Benchmark / Invariant Test | Observed Gas | Duration | What It Proves |
|---|---|---|---|
| `TestBenchmark100RaidersRenderAndQueryGas` | `679,903,910` | 0.67s | 100 active raiders enlisted & attacking + full SVG `Render("")`, `Render("leaderboard")`, `Render("cursed")`, `Render("plugins")`, `Render("audit")`, `GetArenaState()`, `GetVaultAuditJSON()` with Top-64 cache bounded at `64` |
| `TestStateful150StepVaultConservationFuzz` | `255,420,571` | 0.30s | 150 randomized interleaved operations (`FundBounty`, `Strike`, `SpecialStrike`, `ForgeCustomBoss`, `ClaimBounty`, `CreateCursedRoom`, `CommitCursedAction`, `RevealCursedAction`, `VoteExile`, `ResolveCursedTimeout`) asserting zero drift after **every single step** |
| `TestHundredUniqueBossWaves` | `1,471,542,126` | 0.65s | Full Wave 1 -> Wave 100 traversal verifying unique boss definitions, scaling HP, chronicle minting, and clean cycle wrap |
| `TestRenderRoutes` | `181,719,163` | 0.07s | All `Render` subpaths and embedded SVG output generation |
| `TestCursedRaidBetraySuccessHealsBossAndDrainsLoyalists` | `41,837,811` | 0.04s | Multi-round Dark Pact reveal, unwarded heal, 15% striker drain, majority exile, and exact settlement split |
| `TestTypedCrossRealmGettersAndRenderNewRoutes` | `29,628,594` | 0.01s | Non-mutating typed cross-realm reads (`GetBossGenomeStruct`, `GetRaiderInfo`, `GetVaultAudit`) + `:cursed`, `:plugins`, `:audit` |

---

## 3. Vault Conservation Invariant (`VaultAuditSnapshot`)

At all times across every realm mutation, `realm/audit.gno` enforces and exposes via `GetVaultAuditJSON()` and `Render("audit")`:

```text
netVaultUgnot       = totalDepositedUgnot - totalWithdrawnUgnot
totalAccountedUgnot = claimableUgnot + activeBossPoolUgnot + savedNpcPoolUgnot + cursedEscrowUgnot
driftUgnot          = netVaultUgnot - totalAccountedUgnot
```

Verified by `TestStateful150StepVaultConservationFuzz` across 150 randomized steps:
1. `audit.Solvent == true` and `audit.DriftUgnot == 0` after every step.
2. `banker.NewReadonlyBanker().GetCoin(pkgAddr, "ugnot") == audit.NetVaultUgnot` after every step (exact physical bank parity).
3. `sum(raiders[i].ClaimableUgnot) == audit.ClaimableUgnot` with no negative balances possible.

---

## 4. Commit-Reveal Cryptographic Specification (`ironhearth:cr:v1`)

Used by Cursed Raid: Dark Pact (`realm/cursed.gno`) and mirrored in the frontend (`web/src/lib/cursedCrypto.ts`):

- **Canonical Length-Prefixed Preimage:**
  ```text
  ironhearth:cr:v1|<byteLen(domain)>:<domain>|<byteLen(actor)>:<actor>|<byteLen(payload)>:<payload>|<byteLen(salt)>:<salt>
  ```
- **Why Length Prefixing Matters:** Prevents delimiter injection / field-boundary ambiguity (verified in `TestLengthPrefixPreventsDelimiterCollision`: `("a|b","c","d","e123")` != `("a","b|c","d","e123")`).
- **Domain Separation:** `cursed:<roomID>:r<round>` plus caller `actor` address prevents cross-room, cross-round, and cross-wallet commitment replay (`TestCrossDomainAndCrossActorReplayBlocked`).
- **Minimum Salt:** `MinSaltLength = 4` prevents low-entropy precomputation.
- **Constant-Time Verification:** `commitreveal.ConstantTimeEqualBytes` uses bitwise XOR accumulation rather than early-exit equality.
- **Verified Cross-Language Test Vector (Gno `sha256` <-> Browser/Node WebCrypto SHA-256):**
  - Preimage (`domain="cursed_raid"`, `actor="g1alice"`, `payload="strike:vanguard"`, `salt="my-secret-99"`):
    `ironhearth:cr:v1|11:cursed_raid|7:g1alice|15:strike:vanguard|12:my-secret-99`
  - SHA-256 Digest:
    `018aaf6d68c10a3a017a364dfe6763fd086cd3242ecfbc06fc65988a87e84a7e`

---

## 5. Security Threat Model & Mitigations

| Attack Vector | Mitigation in `ironhearth` v5.0 | Verified By |
|---|---|---|
| Integer overflow / dust loss in payouts | 128-bit `raidmath.MulDiv` + remainder attribution in `SplitProportional` | `TestMulDivExactAndExtreme128Bit`, `TestOverflowSafeBountySplitAndTitlePrecedence` |
| Reentrancy / failed send DoS in payouts | Pull-payment ledger (`ClaimableUgnot`); `ClaimBounty()` zeros balance before `banker.SendCoins` (CEI) | `TestBountyDistributionAndPullClaim`, `TestStateful150StepVaultConservationFuzz` |
| Trapped coins on free or expired calls | `rejectAttachedCoins()` on free functions; `requireSingleUgnotSend()` on paid entrypoints; abort before spend on expired Custom Boss sieges | `TestCoinSafetyAndExpiredCustomSiegeProtection` |
| Indirect realm / fake plugin registration | `cur.Previous().IsUserCall()` on staked user entrypoints; `cur.Previous().IsCode() && !cur.Previous().IsEphemeral()` on `RegisterBossPlugin` | `TestPluginRegistrationRequiresCodeRealmAndRejectsInvalid` |
| Malicious external plugin balance abuse | `evalActivePluginBonus()` clamps plugin modifier output strictly to `[-35%, +35%]` via `raidmath.ClampInt64` | `TestPluginClampsMaliciousCounterBonus` |
| Commit-reveal stalling / griefing | Permissionless `ResolveCursedTimeout()` slashes non-committing/non-revealing players or safely refunds when all stall | `TestCursedRaidTimeoutAntiGriefingSlashesNonRevealer`, `TestCursedRaidAllTimedOutRefundsZeroDrift` |
| State mutation on cross-realm `Render`/query | `effectiveBossView()` evaluates expiry/enrage purely in-memory without mutating realm globals | `TestReadOnlyViewsDoNotMutateBossState` |
| Unbounded gas growth in leaderboard sorting | Incremental bounded `leaderboard.New(64)` Top-K cache avoids full AVL resort on every render/query | `TestScale1000RaidersTop32MatchesExactReferenceSort`, `TestBenchmark100RaidersRenderAndQueryGas` |

---

## 6. Live Onyx Testnet (`onyx-1`) Deployment Records

| # | Deployed Module Path | Block Height | Gas Used | TX Hash |
|---|---|---:|---:|---|
| 1 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/raidmath_v5/v1` | `#1692779` | `8,599,404` | `awXrtMZ1w/z4Ydv/nQwZxANk0F8YqrCym4v0kx/fqZ0=` |
| 2 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/bossdna_v5/v1` | `#1692782` | `15,627,931` | `IlpgSJhYKSi36kJ+QT6FvouhNi59Fp+zZsyJtLLFpHc=` |
| 3 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/commitreveal_v5/v1` | `#1692785` | `10,736,149` | `nJnabEj3CWy81FxSFRH09PiUJOk+EgZvzAi6vfIvbdw=` |
| 4 | `gno.land/p/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/leaderboard_v5/v1` | `#1692788` | `6,642,006` | `CX0wZ7KllTmODMIzy5WSqyv7+EhhAlYCON5HNNQ/Omk=` |
| 5 | `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_v5` | `#1692792` | `165,762,546` | `+Y1P4nGF4Axsd+NsZxTHSz6s0FXH0ryx3X5VWvp75iU=` |
| 6 | `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_guild_v5` | `#1692795` | `13,839,323` | `kUblqfyAciKu4Y+MhsPIQLgqgpV9Z2xhzmmATV72tt0=` |
| 7 | `gno.land/r/g1ukmz5gwej35m3cc0xmek7y477gz8u8kwu93ezd/ironhearth_bosses_v5` | `#1692798` | `6,644,678` | `hZerUShah9c5qFNHkvHy2tLLcoH40ld3Eqohh437SJ8=` |

- **Post-Deploy `RegisterAll()` (`ironhearth_bosses_v5`):** Registered `onyx-tax-collector` & `epoch-clockwarden` at block `#1692849`.
- **Opening Seed (`SpecialStrike`):** TX `QAiTwf0x8PI+Lx380LqDiwJq2XvwadyBJu5kD7+SwFY=` (`IronFounder`, 75 dmg, block `#1692858`).
