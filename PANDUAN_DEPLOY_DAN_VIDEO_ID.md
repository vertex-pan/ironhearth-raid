# Panduan Deploy Onyx Testnet, GitHub Pages & Video Demo (90 Detik)

Ikuti langkah berurutan di bawah ini agar proyek **Ironhearth Raid** milikmu live di jaringan **Gno.land Onyx Testnet (`onyx-1`)**, punya link **Web Arena** publik gratis di GitHub Pages, dan siap disubmit ke **DoraHacks** sebelum **18 Desember 2026**.

---

## Langkah 1 — Deploy Smart Contract ke Onyx Testnet

Buka PowerShell di folder proyek `c:\Users\Administrator\Documents\ironhearth-raid`, lalu jalankan:

```powershell
# Untuk deploy full v5.0 stack (4 pustaka /p/ + core realm + guildhall + chronicle_plugin sekaligus):
.\scripts\deploy-stack-onyx.ps1

# Atau single-realm wizard versi awal:
.\scripts\deploy-onyx.ps1
```

Ikuti petunjuk wizard di layar:
1. **Buat / Pilih Wallet `gnokey`:** Jika belum punya, ketik nama key baru (misal `ironhearth`), buat password, dan **simpan 24 kata *seed phrase*-mu baik-baik**.
2. **Klaim Faucet GNOT Testnet:** Wizard akan menampilkan alamat `g1...` milikmu. Buka `https://faucet.gno.land` di browser, pilih jaringan **Onyx (`onyx-1`)**, masukkan alamat `g1...` kamu, lalu tekan **Enter** di PowerShell setelah saldo masuk.
3. **Namespace & Package Name Realm:** Masukkan nama package (`ironhearth` untuk deploy awal, atau mis. `ironhearth_v2` saat redeploy pembaruan karena realm Onyx bersifat *immutable*), lalu tekan **Enter** untuk memakai `gno.land/r/<alamat-g1-kamu>/<package>` (paling aman dan langsung lolos aturan namespace Onyx tanpa perlu daftar username dulu).
4. **Seed Transaksi Pembuka:** Ketik `Y` saat ditanya agar kontrak langsung punya 1 pemain (`IronFounder`) dan riwayat serangan pertama di `gnoweb`.
5. Catat **Realm Path** dan **gnoweb URL** yang muncul di akhir skrip.

---

## Langkah 2 — Upload ke GitHub & Aktifkan GitHub Pages

1. Repositori publik GitHub proyek ini: `https://github.com/vertex-pan/ironhearth-raid` (sudah terhubung ke workflow GitHub Pages & domain `https://game.woundcare.fun`).
2. Di PowerShell folder `c:\Users\Administrator\Documents\ironhearth-raid`, push pembaruan dengan:

```powershell
git add .
git commit -m "feat: Ironhearth Raid realm hardening and sync"
git push -u origin main
```

3. Pastikan di GitHub **Settings -> Pages -> Build and deployment -> Source** aktif sebagai **GitHub Actions**.
4. Tunggu ~1 menit hingga tab **Actions** selesai hijau. Web Arena publik aktif di:
   `https://game.woundcare.fun` (atau URL GitHub Pages `https://vertex-pan.github.io/ironhearth-raid/`).

---

## Langkah 3 — Rekam Video Demo 90 Detik (Tanpa Ribet)

Gunakan perekam layar bawaan Windows (`Win + G` atau OBS) dengan resolusi 1080p dan unggah ke YouTube (*Unlisted* atau *Public*). Pakai alur 4 adegan ini:

- **0:00 - 0:20 (Hook & Masalah):**
  - Tampilkan Web Arena **Ironhearth Raid** (`https://game.woundcare.fun`).
  - Jelaskan singkat (suara atau teks layar): *"Hi, I'm building Ironhearth Raid for the Gnome Tavern Hackathon. Most on-chain games are solo loops. Ironhearth Raid is a cooperative 3-class Boss Raid on Gno.land Onyx featuring Adaptive Boss DNA and staked Boss Maker sieges."*
- **0:20 - 0:45 (3-Class Synergy, Adaptive Boss DNA & Boss Maker):**
  - Enlist karakter, klik **Simulate Ally Synergy** (Vanguard Sunder +35%, lalu Arcanist Resonance +25%), lalu tekan **Shadow Flurry** (Rogue) hingga damage 2x meledak dengan animasi tebasan & suara.
  - Tunjukkan **Adaptive Boss DNA** (mutasi Carapace + Trait + bar spektrum luka 3-class setelah boss tumbang) serta **Asymmetric Boss Maker** (Architect mengunci GNOT stake untuk menahan keroyokan raider selama 40 blok) dan **Tavern Bounty Vault** (`85%` kontribusi damage + `15%` Killing Blow).
- **0:45 - 1:10 (Bukti Live On-Chain di `gnoweb` & Onyx):**
  - Switch ke tab **Live Onyx Testnet**, klik **Open in gnoweb** hingga terbuka halaman `https://onyx.testnets.gno.land/r/.../ironhearth` (atau path redeploy terbaru).
  - Tunjukkan bahwa halaman `gnoweb` juga menampilkan **SVG Boss Arena asli** dan tombol **`txlink`** langsung di blockchain tanpa backend luar.
- **1:10 - 1:30 (Verifikasi Kode & Test):**
  - Tampilkan terminal menjalankan `gno test -v` + `gno lint` pada seluruh **7 modul** (`packages/*`, `realm`, `realms/*`) yang lulus 100% (**58/58** test PASS, 0 lint) serta tab **Audit/Chain** & **Pact (Cursed Raid)** di Web Arena, dan akhiri dengan link GitHub + DoraHacks.

---

## Langkah 4 — Submit ke DoraHacks

1. Buka `https://dorahacks.io/hackathon/gnome-tavern/detail` dan login dengan akunmu.
2. Klik **Submit BUIDL** → isi semua kolom menggunakan teks siap-salin dari [SUBMISSION_DORAHACKS.md](file:///c:/Users/Administrator/Documents/ironhearth-raid/SUBMISSION_DORAHACKS.md).
3. Pastikan link **GitHub** (`https://github.com/vertex-pan/ironhearth-raid`), link **Web Arena** (`https://game.woundcare.fun`), link **gnoweb Onyx**, dan link **YouTube demo** semuanya bisa dibuka secara publik (*Incognito check*).
4. Jangan lupa: mampir sebentar ke kanvas *Hearthstitch* milik temanmu di `https://onyx.testnets.gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch` pakai wallet `gnokey` / Adena barumu untuk menaruh 1 piksel dukungan!
