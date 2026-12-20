# Disipling Arto

Aplikasi pencatat keuangan pribadi untuk HP, bergaya Ollo, dengan data yang tetap di perangkatmu.

## Fitur

- Catat lewat keypad + kalkulator, ketik cepat seperti chat (`kopi 25k`), atau suara
- **Catat dari notifikasi/SMS bank**: Bagikan teks notifikasi ke Disipling Arto, atau tempel di kolom ketik cepat
- **Scan struk** dengan OCR yang berjalan di HP (tidak dikirim ke server)
- Banyak dompet, **multi mata uang** dengan kurs sendiri, transfer antar dompet
- Statistik, kalender pengeluaran, budget dengan gauge, target tabungan, tagihan, transaksi rutin, utang-piutang
- **Rapor keuangan bulanan**: skor kesehatan, aturan 50/30/20, dana darurat, rasio cicilan, saran, simpan PDF
- **Pelacak langganan**, **portofolio investasi** (saham, reksa dana, emas, SBN, deposito, kripto)
- **Alat**: kalkulator zakat, perencana THR, arisan, patungan
- **Tantangan menabung**: 52 minggu, hari tanpa belanja, hemat kategori
- **Kunci PIN & sidik jari**, **pengingat ke Google Calendar / .ics**
- **Sinkron antar perangkat** (gist terenkripsi) dan **dompet bersama pasangan** (repo privat terenkripsi)
- Level, lencana, streak, mode gelap/terang, 6 warna aksen



## Privasi

- Data tersimpan di browser perangkatmu (localStorage). Tidak ada server atau database milik aplikasi.
- Aplikasi tidak memuat apa pun dari luar (font disertakan di repo, tanpa analitik atau CDN). Koneksi keluar dikunci dengan Content Security Policy hanya ke `api.github.com`, dan itu pun hanya untuk sinkron. Scan struk dan pengenalan teks notifikasi berjalan di perangkat. Tombol mikrofon memakai pengenal suara bawaan HP, dan tombol Kalender membuka Google Calendar hanya saat kamu menekannya.
- Repo ini hanya berisi kode. Data keuanganmu tidak pernah masuk ke repo.

## Sinkron antar perangkat (opsional)

Menu **Dompet → Aktifkan sinkron lewat GitHub**.

1. Buat token di https://github.com/settings/tokens/new?scopes=gist&description=Disipling%20Arto dengan izin **gist** saja.
2. Tempel token, lalu buat kata sandi sinkron.
3. Di perangkat lain, lakukan hal yang sama dengan **kata sandi yang sama**.

Cara kerjanya: data dienkripsi di perangkat (AES-256-GCM, kunci dari kata sandi lewat PBKDF2 310.000 putaran), lalu disimpan di satu secret gist `catat-uang-sync.json` milikmu. GitHub hanya melihat teks acak. Catatan dari beberapa perangkat digabung per transaksi, termasuk yang dihapus.

- Kata sandi tidak bisa dipulihkan. Kalau lupa, data di gist tidak bisa dibuka, tapi data di tiap perangkat tetap aman.
- Token dan kunci tersimpan di perangkat. Kalau HP hilang, hapus token di GitHub (Settings → Developer settings → Personal access tokens).

## Pasang di GitHub Pages

1. Buat repo baru di github.com, misalnya `Disipling-Keuangan`.
2. Upload semua file di folder ini (Add file → Upload files) lalu Commit.
3. Buka Settings → Pages → Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)` → Save.
4. Tunggu 1–2 menit. Aplikasi bisa dibuka di `https://<username>.github.io/Disipling-Keuangan/`.

GitHub Pages gratis untuk repo **publik**. Itu aman karena isinya hanya kode, bukan data.

## Pasang di HP

- **Android (Chrome):** buka link → menu ⋮ → **Instal aplikasi** / Tambahkan ke layar utama.
- **iPhone (Safari):** buka link → tombol Bagikan → **Tambah ke Layar Utama**.

Sebaiknya selalu dibuka dari ikon di layar utama. Di iPhone, Safari bisa menghapus data situs yang lama tidak dibuka, tapi aplikasi yang dipasang di layar utama tidak kena aturan itu.

## Pindah HP

Di HP lama: Dompet → Unduh cadangan. Di HP baru: buka aplikasinya → Dompet → Pulihkan dari file cadangan.

## File

| File | Isi |
|---|---|
| `index.html` | Seluruh aplikasi (HTML, CSS, JS) |
| `sw.js` | Supaya bisa dibuka offline |
| `font.woff2`, `font-LICENSE.txt` | Font Plus Jakarta Sans (lisensi SIL OFL) |
| `ocr/` | Tesseract.js untuk scan struk, dimuat hanya saat dipakai (lisensi Apache 2.0) |
| `manifest.json`, `icon*` | Supaya bisa dipasang seperti aplikasi |
