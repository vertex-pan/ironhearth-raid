# Ironhearth Raid - Roadmap Jalur 1 (Twist Orisinal On-Chain)

1. **[DONE - v3.0] #1 Adaptive Boss DNA ("Boss yang Belajar dari Sejarah Blockchain")**
   - Setiap kali 1 Boss kalah, kontrak mencatat komposisi serangan komunitas (Vanguard / Arcanist / Rogue, rasio Basic vs Special, jumlah pukulan) lalu memutasikan genetik Boss berikutnya secara deterministik (`Dual-Gene`):
     - **Gene A (Segitiga Class Carapace):** Resist `-35%` terhadap class paling dominan + Weakness `+35%` untuk class penangkal (`Vanguard -> Arcanist -> Rogue -> Vanguard`).
     - **Gene B (Behavioral Combat Trait):** *Apex Frenzy* (Enrage naik ke `<= 45% HP` jika tumbang `<= 5` pukulan), *Runic Dampener* (`3` lapis shield peredam Special `-25%` yang dipecah `Basic Strike +30% Armor Crack`), atau *Hardened Hide* (Basic `-20%`, Special `+25% Piercing`).
   - Dilengkapi mutasi visual SVG Boss (Web & `gnoweb`), grafik 3-batang "DNA Luka", simulasi mutasi saat lompat wave di Practice Mode, dan Composable API (`GetBossGenome`, `HasRelic`, `GetRaiderSummary`).

2. **[DONE - v4.0] #2 Asymmetric "Boss Maker" dengan Taruhan Escrow (*Super Mario Maker* + *Raid*)**
   - Pemain yang menumbangkan Act Boss (Wave 10, 20, ...) berhak merancang Boss kustom (nama, 1 shield/kelemahan) dengan mengunci *Defender Stake* `GNOT`.
   - Jika Boss bertahan melewati batas blok dari keroyokan pemain lain, pembuat Boss memenangkan fee; jika tumbang, *stake* terbagi `85% / 15%` ke para *raider*.

3. **[DONE - v5.0] #3 Cursed Raid: Dark Pact — Co-op Boss + Hidden Betrayal (`packages/commitreveal/v1` + `realm/cursed.gno`)**
   - 3–5 wallet masuk 1 ruangan raid ber-stake `GNOT` (`>= 0.50 GNOT`), mengikat aksi rahasia (`strike`, `ward`, `betray`) lewat SHA-256 domain-separated & length-prefixed (`ironhearth:cr:v1`) via WebCrypto & GnoVM.
   - `Ward` menggagalkan penyembuhan Boss dan memotong stake Betrayer (`50%` masuk Slash Pool); Betrayer tak terdeteksi menguras `15%` stake Striker per ronde dan memulihkan `+100 HP` Boss, lalu seluruh pemain melakukan voting eksil mayoritas atau menyelesaikan timeout via keeper permissionless.

4. **[DONE - v5.0] #4 Arsitektur Modular `/p/` & Cross-Realm Ecosystem**
   - 4 pustaka `/p/` murni & dapat dipakai ulang: `raidmath/v1`, `bossdna/v1`, `commitreveal/v1`, `leaderboard/v1` (bounded Top-64 cache).
   - Open interface `BossPlugin` (modifier diklem aman `[-35%, +35%]`) + 2 realm ekosistem pendamping: `realms/guildhall` (`ironhearth_guild`) dan `realms/chronicle_plugin` (`ironhearth_bosses`: *Onyx Tax Collector* & *Epoch Clockwarden*).

5. **[DONE - v5.0] #5 Vault Solvency Audit, Fuzzing & Gas Benchmarks (`realm/audit.gno`)**
   - Akuntansi konservasi GNOT real-time (`GetVaultAuditJSON()`, rute `:audit`) membuktikan `DriftUgnot == 0` melalui fuzzing state 150-langkah (`TestStateful150StepVaultConservationFuzz`), total **58/58** test PASS across 7 modul & **0 lint errors** (`SECURITY_AND_BENCHMARKS.md`).
