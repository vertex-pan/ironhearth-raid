# Panduan Deploy Onyx Testnet, GitHub Pages & Video Demo (90 Detik)

Ikuti langkah berurutan di bawah ini agar proyek **Ironhearth Raid** milikmu live di jaringan **Gno.land Onyx Testnet (`onyx-1`)**, punya link **Web Arena** publik gratis di GitHub Pages, dan siap disubmit ke **DoraHacks** sebelum **18 Desember 2026**.

---

## Langkah 1 — Deploy Smart Contract ke Onyx Testnet

Buka PowerShell di folder proyek `c:\Users\Administrator\Documents\ironhearth-raid`, lalu jalankan:

```powershell
.\scripts\deploy-onyx.ps1
```

Ikuti petunjuk wizard di layar:
1. **Buat / Pilih Wallet `gnokey`:** Jika belum punya, ketik nama key baru (misal `ironhearth`), buat password, dan **simpan 24 kata *seed phrase*-mu baik-baik**.
2. **Klaim Faucet GNOT Testnet:** Wizard akan menampilkan alamat `g1...` milikmu. Buka `https://faucet.gno.land` di browser, pilih jaringan **Onyx (`onyx-1`)**, masukkan alamat `g1...` kamu, lalu tekan **Enter** di PowerShell setelah saldo masuk.
3. **Namespace Realm:** Tekan **Enter** untuk memakai `gno.land/r/<alamat-g1-kamu>/ironhearth` (paling aman dan langsung lolos aturan namespace Onyx tanpa perlu daftar username dulu).
4. **Seed Transaksi Pembuka:** Ketik `Y` saat ditanya agar kontrak langsung punya 1 pemain (`IronFounder`) dan riwayat serangan pertama di `gnoweb`.
5. Catat **Realm Path** dan **gnoweb URL** yang muncul di akhir skrip.

---

## Langkah 2 — Upload ke GitHub & Aktifkan GitHub Pages

1. Buat repositori publik baru di GitHub dengan nama `ironhearth-raid` (jangan centang *Initialize with README* karena sudah ada di lokal).
2. Di PowerShell folder `c:\Users\Administrator\Documents\ironhearth-raid`, jalankan:

```powershell
git add .
git commit -m "feat: Ironhearth Raid on-chain co-op boss arena for Gno.land Onyx"
git branch -M main
git remote add origin https://github.com/<USERNAME_GITHUB_KAMU>/ironhearth-raid.git
git push -u origin main
```

3. Buka repositori GitHub kamu di browser:
   - Masuk ke **Settings -> Pages**.
   - Pada bagian **Build and deployment -> Source**, ubah dari *Deploy from a branch* menjadi **GitHub Actions**.
4. Tunggu ~1 menit hingga tab **Actions** selesai hijau. Link Web Arena publikmu akan aktif di:
   `https://<USERNAME_GITHUB_KAMU>.github.io/ironhearth-raid/`

---

## Langkah 3 — Rekam Video Demo 90 Detik (Tanpa Ribet)

Gunakan perekam layar bawaan Windows (`Win + G` atau OBS) dengan resolusi 1080p dan unggah ke YouTube (*Unlisted* atau *Public*). Pakai alur 4 adegan ini:

- **0:00 - 0:20 (Hook & Masalah):**
  - Tampilkan Web Arena **Ironhearth Raid**.
  - Jelaskan singkat (suara atau teks layar): *"Hi, I'm building Ironhearth Raid for the Gnome Tavern Hackathon. Most on-chain games are solo loops. Ironhearth Raid is a cooperative 3-class Boss Raid on Gno.land Onyx where players chain class synergies and split GNOT bounty chests."*
- **0:20 - 0:45 (Demo 3-Class Synergy di Web Arena):**
  - Enlist karakter, klik **Simulate Ally Synergy** (Vanguard Sunder +35%, lalu Arcanist Resonance +25%), lalu tekan **Shadow Flurry** (Rogue) hingga damage 2x meledak dengan animasi tebasan & suara.
  - Tunjukkan **Tavern Bounty Vault** (aturan pembagian 85% kontribusi damage + 15% Killing Blow).
- **0:45 - 1:10 (Bukti Live On-Chain di `gnoweb` & Onyx):**
  - Switch ke tab **Live Onyx Testnet**, klik **Open in gnoweb** hingga terbuka halaman `https://onyx.testnets.gno.land/r/.../ironhearth`.
  - Tunjukkan bahwa halaman `gnoweb` juga menampilkan **SVG Boss Arena asli** dan tombol **`txlink`** langsung di blockchain tanpa backend luar.
- **1:10 - 1:30 (Verifikasi Kode & Test):**
  - Tampilkan terminal menjalankan `gno test -v ./realm` yang lulus 100% (5/5 test PASS) dan akhiri dengan link GitHub + DoraHacks.

---

## Langkah 4 — Submit ke DoraHacks

1. Buka `https://dorahacks.io/hackathon/gnome-tavern/detail` dan login dengan akunmu.
2. Klik **Submit BUIDL** → isi semua kolom menggunakan teks siap-salin dari [SUBMISSION_DORAHACKS.md](file:///c:/Users/Administrator/Documents/ironhearth-raid/SUBMISSION_DORAHACKS.md).
3. Pastikan link **GitHub**, link **GitHub Pages**, link **gnoweb Onyx**, dan link **YouTube demo** semuanya bisa dibuka secara publik (*Incognito check*).
4. Jangan lupa: mampir sebentar ke kanvas *Hearthstitch* milik temanmu di `https://onyx.testnets.gno.land/r/g1ehtav8lrn8aw8fg2dcwr93ey4ulawvd5akf4mk/hearthstitch` pakai wallet `gnokey` / Adena barumu untuk menaruh 1 piksel dukungan!
