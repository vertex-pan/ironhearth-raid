# Implementation Plan - Ironhearth Raid v4.0 (#2 Asymmetric Boss Maker Escrow)

## 1. Tujuan & Design Read (`antislop` Mode: `DURING`)

- **Design Read:** *Asymmetric on-chain Boss Maker escrow mode (`1 Architect vs Community Raiders`) built directly atop Ironhearth Raid's Forest Emerald & Tactical Gold zero-scroll arena (`ENERGY 3 / RHYTHM 2 / MOTION 2`), backed by deterministic `chain/banker` escrow solvency and full preservation of the 100-Wave NPC campaign.*
- **Target:** Mengubah pemain dari sekadar *raider* menjadi **Boss Architect**: penakluk Act Boss maupun sponsor berlisensi *Patron Charter* dapat merancang Boss kustom, mengunci taruhan `GNOT` (*Defender Stake*), memungut *Siege Tribute* dari penyerang, dan memenangkan seluruh escrow jika Boss buatannya bertahan melewati jendela blok — tanpa merusak tata letak 0-scroll di HP (`360x720`, `390x720`) maupun Laptop pendek (`1366x630`).

---

## 2. Desain Ekonomi & Keamanan Smart Contract (`chain/banker` 100% Solvency)

### A. Lisensi Architect & Akses Uji Coba Juri
1. **Act Boss Conquest (`ArchitectToken`):** Setiap kali **Act Boss** (`Wave 10, 20, ..., 100`) tumbang, pemberi *Killing Blow* mendapat **`+1 ArchitectToken`** di `RaiderProfile`, memungkinkan pembuatan Custom Boss dengan *Defender Stake* minimal **`1.00 GNOT` (`1_000_000 ugnot`)**.
2. **Patron Charter (Tanpa Perlu Menunggu Wave 10):** Siapa pun (termasuk juri hackathon) tetap dapat langsung membuat Custom Boss kapan saja lewat jalur Patron Charter dengan mengunci *Defender Stake* minimal **`2.00 GNOT` (`2_000_000 ugnot`)**.

### B. Parameter & Keseimbangan Fair-Play (`ForgeCustomBoss`)
Architect menentukan:
- **Nama Boss:** Disanitasi dan dibatasi maksimal 26 karakter (`ForgeCustomBoss`).
- **Siluet Archetype:** `drake`, `golem`, `lich`, atau `wyrm`.
- **1 Class Carapace (`ironplate` / `nullward` / `shadowscale`):** Wajib mengaktifkan segitiga `-35%` Resist sekaligus `+35%` Counter-Weakness agar Architect tidak bisa menciptakan Boss yang kebal mutlak terhadap semua class.
- **1 Behavioral Trait (`runic_dampener` / `hardened_hide` / `apex_frenzy`):** Memakai mekanik DNA v3.0 secara penuh (`3` Shield Stack / Piercing / Enrage `45%`).
- **Skala HP Proporsional:** `MaxHP = 1600 + ((stakeUgnot / 1_000_000) * 400)` dengan batas atas keras **`5.200 HP`** agar pemain bermodal besar tidak bisa membuat Boss mustahil dibunuh.
- **Pelestarian State NPC:** Sebelum Custom Boss naik ke panggung, state NPC campaign (`savedNpcBoss`, `hasSavedNpcBoss`, beserta `BountyPoolUgnot`) disimpan aman lalu otomatis dipulihkan saat siege berakhir. Selama masih ada Custom Boss aktif, Custom Boss baru ditolak.

### C. Mekanik Siege & Pembagian Escrow (`SurvivalWindowBlocks = 40` blok)
- **Anti Self-Dealing:** Pada jaringan on-chain, `caller != boss.Creator` (pembuat Boss dilarang menyerang atau melumpuhkan Boss miliknya sendiri). Di mode *Practice Arena*, tersedia tombol **`Simulate Raider Siege`** dan **`Advance +40 Blk`** agar pemain solo bisa menguji kedua skenario.
- **Siege Tribute (`0.10 GNOT` / `100_000 ugnot` per serangan Custom Boss):** Selama `boss.IsCustom == true`, setiap `Strike` / `SpecialStrike` menyertakan `100_000 ugnot` yang masuk ke `ChallengerFeePoolUgnot` (campaign NPC 100-Wave tetap gratis `0 ugnot`).
- **Skenario A — Raider Menang (`boss.CurrentHP == 0` di `height <= DeadlineHeight`):**
  Seluruh **`DefenderStake + ChallengerFeePool + SponsoredBounty`** dibagi **`85%` proporsional wave damage + `15%` Killing Blow** ke saldo `ClaimableUgnot` para raider via `ClaimBounty()`.
- **Skenario B — Architect Menang (`height > DeadlineHeight` saat Boss masih hidup):**
  Memanggil `ClaimBossVictory(cur realm)` (atau otomatis terselesaikan ketika aksi arena berikutnya masuk setelah `DeadlineHeight`) mengembalikan **`100% DefenderStake + 100% ChallengerFeePool`** ke saldo `ClaimableUgnot` milik Architect (plus `ArchitectWins++`, gelar `"Master Architect"`, dan memulihkan sponsored bounty yang tersisa ke wave NPC asal).

---

## 3. Integrasi UI/UX Zero-Scroll (`Vault | Boss Maker`)

1. **Sub-Toggle `Bounty Vault` | `Boss Maker` di `BountyVault.tsx`:**
   - Memakai panel `Bounty` yang sudah ada (baik di kolom kanan Laptop/Tablet maupun tab `Bounty` `MobileNav`) tanpa menambah tab bar utama sehingga Desktop tabs tetap 1 baris.
   - Menampilkan sisa `Architect Tokens` & `Architect Wins`, form ringkas (`Boss Name`, `Archetype`, `Carapace`, `Trait`, `Defender Stake GNOT`), tombol **`Forge Boss & Lock Stake` (`>= 44px`)**, serta kartu aksi saat Custom Boss aktif (tombol **`Claim Survival Victory`** jika deadline lewat, atau kontrol *Practice* `Simulate Raider Attack` & `Advance +40 Blk`).
2. **Indikator `CUSTOM SIEGE` di `BossStage.tsx` & `ClassDeck.tsx`:**
   - Badge atas menjadi **`CUSTOM SIEGE | {blocksLeft} BLK LEFT`** (Tactical Gold), subtitle menampilkan pembuat Boss & total `DefenderStake` + `ChallengerFees`, dan tombol serang menampilkan tag `0.10 GNOT Siege Tribute` saat melawan Custom Boss.
   - Sekaligus memangkas tinggi margin/kanvas mobile `~12px` agar di `360x720` dan `390x720` tinggi dokumen `<= 720px` tanpa micro-scrollbar `11.5px`.

---

## 4. Rencana Perubahan File (Setelah Persetujuan)

1. `[MODIFY]` `realm/types.gno` — konstanta `SurvivalWindowBlocks = 40`, `MinArchitectStakeUgnot = 1_000_000`, `MinCharterStakeUgnot = 2_000_000`, `SiegeTributeUgnot = 100_000`, field Custom Boss pada `BossState`, `ArchitectTokens` & `ArchitectWins` pada `RaiderProfile`, serta `buildCustomBoss`.
2. `[MODIFY]` `realm/engine.gno` — state `savedNpcBoss` / `hasSavedNpcBoss`, reward `+1 ArchitectToken` saat Act Boss kalah, `forgeCustomBoss`, cek anti-self-attack, `settleSurvivingCustomBoss`, event `CustomBossForged` & `CustomBossSurvived`, serta perluasan JSON `GetArenaState` & `GetRaiderState`.
3. `[MODIFY]` `realm/ironhearth.gno` — fungsi `ForgeCustomBoss(cur realm, name, archetype, carapace, trait string)`, penagihan `SiegeTributeUgnot` di `Strike` / `SpecialStrike` saat `boss.IsCustom`, serta `ClaimBossVictory(cur realm)`.
4. `[MODIFY]` `realm/svg.gno` & `[MODIFY]` `realm/render.gno` — label `CUSTOM SIEGE` di SVG `820x360`, `txlink` untuk `ForgeCustomBoss` / `ClaimBossVictory` / `Strike` (`100000ugnot` saat siege), dan status Architect di `gnoweb`.
5. `[MODIFY]` `realm/ironhearth_test.gno` — tambah `TestAsymmetricBossMakerEscrow` (reward `ArchitectToken` Wave 10, `ForgeCustomBoss`, larangan self-attack, skenario Raider menang `85%/15%`, dan skenario Architect menang setelah `+40` blok dengan pemulihan wave NPC).
6. `[MODIFY]` `web/src/types/arena.ts`, `[MODIFY]` `web/src/lib/adena.ts`, `[MODIFY]` `web/src/lib/practiceEngine.ts` — sinkronisasi field `isCustom` / `architectTokens` / `architectWins`, transaksi Adena `txForgeCustomBoss` & `txClaimBossVictory` + `sendUgnot` di `txStrike` / `txSpecialStrike`, serta simulator `practiceForgeCustomBoss`, `practiceSimulateRaiderSiege`, dan `practiceAdvanceSiegeTimeout`.
7. `[MODIFY]` `web/src/components/BountyVault.tsx`, `[MODIFY]` `web/src/components/RaidFeed.tsx`, `[MODIFY]` `web/src/components/BossStage.tsx`, `[MODIFY]` `web/src/components/ClassDeck.tsx`, `[MODIFY]` `web/src/App.tsx` — sub-tab `Vault | Boss Maker`, tampilan `CUSTOM SIEGE`, dan pemangkasan `~12px` tinggi kartu di mobile agar `<= 720px`.
8. `[MODIFY]` `README.md`, `[MODIFY]` `SUBMISSION_DORAHACKS.md`, `[MODIFY]` `web/DESIGN.md`, `[MODIFY]` `task.md` — dokumentasi v4.0 *Asymmetric Boss Maker Escrow*.

---

## 5. Rencana Verifikasi (`antislop` R-35 Delivery Gate)

1. **Smart Contract Gno & Build Web:**
   - `gno.exe test -v ./realm` (**9/9** test PASS termasuk `TestAsymmetricBossMakerEscrow`) & `gno.exe lint ./realm` bersih.
   - `tsc -b && vite build` sukses exit code `0`, paritas 100 boss `100/100`, `0` em-dash, `0` emoji dekoratif.
2. **Browser Live QA di `https://game.woundcare.fun` (`1366x630`, `390x720`, `360x720` Dark & Light):**
   - Buka tab `Bounty -> Boss Maker` -> buat Custom Boss (misal *"Chronos Bastion"*, `golem`, `Ironplate`, `Runic Dampener`, `3.00 GNOT` stake) -> verifikasi header beralih ke `CUSTOM SIEGE | 40 BLK LEFT` & layer SVG `ironplate` aktif.
   - Uji skenario 1: klik `Simulate Raider Siege` hingga Custom Boss tumbang dan cek `Slayers` / `Claimable GNOT`.
   - Uji skenario 2: buat Custom Boss kedua lalu klik `Advance +40 Blk (Defender Win)` -> verifikasi `Claimable Reward` bertambah penuh untuk Architect (`DefenderStake + ChallengerFees`), wave NPC pulih kembali, dan `0` scroll / `>= 44x44px` terjaga di seluruh layar.
