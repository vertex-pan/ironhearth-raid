# Ironhearth Raid - Roadmap Jalur 1 (Twist Orisinal On-Chain)

1. **[DONE - v3.0] #1 Adaptive Boss DNA ("Boss yang Belajar dari Sejarah Blockchain")**
   - Setiap kali 1 Boss kalah, kontrak mencatat komposisi serangan komunitas (Vanguard / Arcanist / Rogue, rasio Basic vs Special, jumlah pukulan) lalu memutasikan genetik Boss berikutnya secara deterministik (`Dual-Gene`):
     - **Gene A (Segitiga Class Carapace):** Resist `-35%` terhadap class paling dominan + Weakness `+35%` untuk class penangkal (`Vanguard -> Arcanist -> Rogue -> Vanguard`).
     - **Gene B (Behavioral Combat Trait):** *Apex Frenzy* (Enrage naik ke `<= 45% HP` jika tumbang `<= 6` pukulan), *Runic Dampener* (`3` lapis shield peredam Special `-25%` yang dipecah `Basic Strike +30% Armor Crack`), atau *Hardened Hide* (Basic `-20%`, Special `+25% Piercing`).
   - Dilengkapi mutasi visual SVG Boss (Web & `gnoweb`), grafik 3-batang "DNA Luka", simulasi mutasi saat lompat wave di Practice Mode, dan Composable API (`GetBossGenome`, `HasRelic`, `GetRaiderSummary`).

2. **[DONE - v4.0] #2 Asymmetric "Boss Maker" dengan Taruhan Escrow (*Super Mario Maker* + *Raid*)**
   - Pemain yang menumbangkan Act Boss (Wave 10, 20, ...) berhak merancang Boss kustom (nama, 1 shield/kelemahan) dengan mengunci *Defender Stake* `GNOT`.
   - Jika Boss bertahan melewati batas blok dari keroyokan pemain lain, pembuat Boss memenangkan fee; jika tumbang, *stake* terbagi `85% / 15%` ke para *raider*.

3. **[BACKLOG - Phase Next] #3 Cursed Raid: Co-op Boss + 1 Pengkhianat (*Among Us* x *Boss Raid*)**
   - 5 wallet masuk 1 ruangan raid di mana 1 orang diam-diam menjadi *Saboteur* via skema *commit-reveal* on-chain.
   - Setiap ronde mengirim aksi rahasia (*Serang/Buff* vs *Sembuhkan Boss/Hapus Sunder*) lalu *reveal* dan voting eliminasi; taruhan *Saboteur* terbagi ke tim jika terungkap, atau *Saboteur* menyapu pot `GNOT` jika Boss selamat hingga ronde selesai.
