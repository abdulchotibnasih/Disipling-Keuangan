# Catat Uang

Aplikasi pencatat keuangan pribadi untuk HP: catat lewat chat ("kopi 25k"), banyak dompet, statistik, budget, target tabungan, tagihan rutin, utang-piutang, dan streak.

## Privasi

- Semua data tersimpan **hanya di browser perangkatmu** (localStorage). Tidak ada server, akun, atau database.
- Aplikasi tidak mengirim data ke mana pun dan tidak memuat apa pun dari luar (tanpa Google Fonts, analitik, atau CDN). Ini dikunci dengan Content Security Policy `connect-src 'self'`.
- Repo ini hanya berisi kode. Data keuanganmu tidak pernah masuk ke GitHub.
- Konsekuensinya: kalau data browser dihapus atau HP hilang, data ikut hilang. Unduh cadangan rutin lewat **Dompet → Unduh cadangan**.

## Pasang di GitHub Pages

1. Buat repo baru di github.com, misalnya `catat-uang`.
2. Upload semua file di folder ini (Add file → Upload files) lalu Commit.
3. Buka Settings → Pages → Source: **Deploy from a branch**, Branch: `main`, folder `/ (root)` → Save.
4. Tunggu 1–2 menit. Aplikasi bisa dibuka di `https://<username>.github.io/catat-uang/`.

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
| `manifest.json`, `icon*` | Supaya bisa dipasang seperti aplikasi |
