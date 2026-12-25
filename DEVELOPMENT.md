# Catatan Pengembangan Disipling Arto

Dokumen ini berisi semua hal yang perlu diketahui untuk melanjutkan pengembangan aplikasi, oleh kamu sendiri atau oleh asisten AI di akun pribadimu. Untuk melanjutkan bersama Claude, unggah file ini beserta `index.html`, lalu tulis permintaanmu.

## Ringkasan

- **Apa:** aplikasi pencatat keuangan pribadi (PWA) bergaya Ollo, berbahasa Indonesia, untuk HP.
- **Di mana:** repo `abdulchotibnasih/Disipling-Keuangan`, di-hosting dengan GitHub Pages di `https://abdulchotibnasih.github.io/Disipling-Keuangan/`.
- **Prinsip:** data hanya di perangkat pengguna. Tidak ada server milik aplikasi, tidak ada analitik, dan tidak ada aset dari luar. Sinkron opsional dan terenkripsi end-to-end ke GitHub milik pengguna sendiri.
- **Teknologi:** satu file `index.html` (HTML + CSS + JavaScript murni, tanpa framework dan tanpa build step), `sw.js` (service worker), `manifest.json`, font lokal, dan Tesseract.js lokal di `ocr/`.

## Struktur file

| File | Isi |
|---|---|
| `index.html` | Seluruh aplikasi. Script utama dibungkus satu blok `{ ... }`. |
| `sw.js` | Cache offline (network-first), cache OCR terpisah (`ocr-v1`), penerima share target (POST `share-target` → cache `share-inbox` → redirect `./?share=1`). Naikkan `CACHE = 'catat-uang-vN'` setiap rilis. |
| `manifest.json` | PWA + `share_target` (teks dan gambar). |
| `font.woff2` | Plus Jakarta Sans (OFL). |
| `ocr/` | `tesseract.min.js`, `worker.min.js`, core wasm LSTM (simd dan biasa), `lang/ind` + `lang/eng` (best_int, gzip). Dimuat hanya saat scan. |

## Urutan bagian di `index.html`

1. `<head>`: CSP (`connect-src` hanya `self`, `api.github.com`, dan `gist.githubusercontent.com`; `script-src` mengizinkan `wasm-unsafe-eval` untuk OCR), token warna CSS (`--acc`, `--bg`, `--card`, …), tema gelap lewat `:root[data-theme=dark]`.
2. Section tampilan: `#v-home`, `#v-stats`, `#v-wallets`, `#v-sub` (semua sub-halaman), `#v-profile`. Masing-masing punya `<style>` sendiri di atasnya.
3. `<nav>`: bar ketik cepat (`#qform`, `#qi`, chip `#qc`) dan navigasi bawah dengan FAB `+`.
4. Layar kunci `#lock`, lalu sheet bawah `#ov`/`#sh`, lalu `#toast`.
5. Script, berurutan:
   - util, ikon `I{}` + `ico()`, kategori `CATS`
   - penyimpanan: `S`, `put`/`putMany`/`del`, tombstone
   - blok sinkron gist
   - perhitungan: `bal`, `sumR`, `safe`, `streak`, `badges`, `level`, `runRecurring`
   - parser chat `parse()`
   - UI dasar: `openSheet`, `form()`, `pick()`, `ask()`, `toast()`, `liveAmt()`
   - tema, router hash
   - render tiap halaman
   - sheet catat transaksi (`openAdd`, keypad, kalkulator, suara)
   - bar ketik cepat
   - form-form (dompet, budget, target, tagihan, rutin, utang)
   - data (cadangan, CSV, contoh)
   - modul lanjutan: mata uang, dompet bersama, parser notifikasi bank, OCR, kalender, langganan, investasi, alat, tantangan, rapor, kunci PIN, share inbox
   - tabel aksi `ACT` (dipicu atribut `data-a`)
   - boot

## Navigasi

- Router memakai hash: `#home`, `#stats`, `#wallets`, `#profile`, dan sub-halaman `#budget`, `#recurring`, `#goals`, `#bills`, `#debts`, `#log`, `#report`, `#subs`, `#invest`, `#tools`, `#chal`, `#sim`.
- Tombol memakai `data-a="nama-aksi"` dan `data-id`, ditangani oleh `ACT`. Di dalam sheet, tombol memakai handler sendiri (`data-x`, `data-k`).
- Menambah halaman baru:
  1. Tambahkan ke objek `SUB`.
  2. Tambahkan fungsi render ke peta di `render()`.
  3. Pasang tombol `data-a="go" data-id="namahalaman"`.

## Model data

Semua data ada di `localStorage['cu_data']` dalam bentuk `{koleksi: [objek...]}`. Setiap objek punya `id` (string) dan `u` (waktu ubah, ms). `u` diisi otomatis oleh `put()`.

| Koleksi | Field penting |
|---|---|
| `wallet` | `name, kind (cash/bank/ewallet/credit/invest), init, cur (IDR/USD/…), rate (rupiah per 1 unit), sh (1 = dompet bersama), ts` |
| `tx` | `type (out/in/tr), amount (dalam mata uang dompet), amt2 (jumlah masuk untuk transfer beda mata uang), cat, wallet, to, date (YYYY-MM-DD), ts (waktu), note (judul), memo, tags[], sh` |
| `budget` | `id = kategori, cat, limit` (per bulan) |
| `goal` | `name, icon, target, saved, deadline` |
| `bill` | `name, amount, day, cat, wallet, paid{ 'YYYY-MM': txId }` |
| `debt` | `dir (utang/piutang), who, amount, paid, due, note` |
| `recur` | `name, type, amount, cat, wallet, day, start, last ('YYYY-MM' terakhir dicatat), off`. Transaksi yang dibuat ber-id `rec_<id>_<YYYY-MM>` supaya tidak dobel antar perangkat. |
| `sub` | `name, amount, cycle (m/y), next, wallet, cat` |
| `asset` | `type (saham/reksa/emas/obligasi/deposito/kripto/lain), name, code, qty, buy, price, updated`. Saham: `qty` dalam lot (×100 lembar). |
| `arisan` | `name, fee, members, start (YYYY-MM), day, turn, wallet, paid{}, got` |
| `chal` | `type (w52/nospend/cut)` + `base, start, marks{}` atau `month, target` atau `cat, pct, month` |
| `misc` | dokumen bebas, misalnya `{id:'thr', amount, alloc{}}` |
| `plan` | rencana simulasi saham: `code, fb, fs (fee %), mode (lot/modal), modal, buys[{p,lot}], sells[{p,lot}], sl, note, cap, risk, win, trail, ref` |
| `trade` | jurnal trading (lihat bagian Simulasi saham) |

Kunci lain di `localStorage`:

| Kunci | Isi |
|---|---|
| `cu_tomb` | Tombstone penghapusan `{koleksi:{id:waktuHapus}}` |
| `cu_sync` | Konfigurasi sinkron gist (token, id gist, salt, kunci turunan) |
| `cu_share` | Konfigurasi dompet bersama (repo, token, salt, kunci) |
| `cu_shids` | id yang pernah dibagikan |
| `cu_lock` | Hash PIN, salt, id kredensial biometrik, waktu kunci otomatis |
| `cu_prefs` | Nama, tema, warna aksen, harga emas |
| `cu_hide` | Mode sembunyikan nominal |
| `cu_bak` | Waktu cadangan terakhir |

Di `sessionStorage`, `cu_active` mencatat waktu aktif terakhir, supaya refresh tidak memicu kunci.

**Kompatibilitas:** jangan mengganti nama kunci `cu_*` atau id kategori. Data pengguna lama bergantung pada keduanya.

## Sinkron

- **Pribadi (gist):** seluruh `snap()` dienkripsi AES-256-GCM. Kuncinya diturunkan dengan PBKDF2-SHA256 (310.000 putaran) dari kata sandi, dengan salt yang disimpan di file. Hasilnya disimpan di secret gist `catat-uang-sync.json`. Penggabungan per item: `u` terbesar menang, dan tombstone menghapus item yang `u`-nya ≤ waktu hapus. Sinkron dipicu 2 detik setelah ada perubahan, saat aplikasi dibuka, dan setiap 2 menit.
- **Dompet bersama:** formatnya sama, tetapi file `disipling-arto-bersama.json` disimpan di repo privat lewat Contents API (PUT memakai `sha`, dicoba ulang saat terjadi 409/422). Isinya hanya dompet dengan `sh=1` dan transaksinya.

## Parser

- `parse(teks)` membaca teks gaya chat. Nominal: `25k`, `25rb`, `1,5jt`, `25.000`. Tanggal: kemarin, `N hari lalu`, `tgl N`. Dompet dicocokkan lewat nama. Transfer dikenali dari `tf/transfer/topup … ke …`. Kategori dari kata kunci `CATS`, plus "belajar" dari catatan sebelumnya yang judulnya sama.
- `bankParse(teks)` membaca notifikasi atau SMS bank: Rp/IDR dengan format `150.000,00` atau `150,000.00`, mengabaikan saldo, menentukan masuk atau keluar, mencocokkan bank dengan nama dompet, mengambil merchant setelah `di/ke/merchant`, dan membaca tanggal.
- `smartParse()` memilih salah satu dari keduanya secara otomatis.
- `receiptParse(teksOCR)` membaca struk: mengambil total dengan prioritas grand total → total bayar → total, sambil melewati subtotal, diskon, tunai, dan kembalian. Juga membaca merchant dan tanggal (`findDate` mengecek semua kandidat tanggal).

## Simulasi saham (`#sim`)

Masuk dari tombol kalkulator di halaman Investasi, kartu "Simulasi buy/sell saham", atau dari Alat. Ada tiga tab: **Rencana**, **Jurnal**, **Bandingkan**.

- **Rumus inti** (`simCalc`):
  - Modal = Σ(harga × lot × 100) + fee beli (dibulatkan per order).
  - Titik impas = (modal ÷ lembar) ÷ (1 − fee jual), dibulatkan naik ke fraksi.
  - Laba tiap target = nilai jual − fee jual − porsi modal.
  - R:R = laba per lot di TP1 ÷ rugi per lot di SL.
- **Manajemen risiko:**
  - Lot maksimal = floor(modal × risiko% ÷ (entry×100×(1+fee beli) − SL×100×(1−fee jual))).
  - Peringatan: tanpa SL, SL di atas rata-rata, TP1 di bawah titik impas, R:R < 1,5, jarak SL >10% atau <1,5%, porsi >25%, risiko melebihi batas, ARA/ARB.
  - Expected value = win% × laba semua target + (1−win%) × rugi SL. Win rate impas = rugi ÷ (laba + rugi).
- **Tombol R:R 1:2:** TP = (modal per lembar + 2 × risiko per lembar) ÷ (1 − fee jual).
- **Kalkulator averaging:** lot tambahan = L × (A − T) ÷ (T − N) (L lot dimiliki, A rata-rata, N harga baru, T target), tanpa fee pada harga rata-rata.
- **Setelah TP1** (`trail`: none/avg/bep): laba terkunci = laba TP1 + sisa lot dijual di level SL baru.
- **ARA/ARB** (`arLimits`): aturan BEI per Desember 2026.
  - Rp1–10: ±Rp1.
  - Rp11–14: ARA 35%, ARB Rp1.
  - Rp15–200: ARA 35%.
  - Rp200–5.000: ARA 25%.
  - Di atas Rp5.000: ARA 20%.
  - ARB 7% (bisa diubah di `cu_prefs.arb`) berlaku s.d. 30 Juni 2027 menurut Kep-00186/BEI/12-2026.
  - ARA dibulatkan turun ke fraksi, ARB dibulatkan naik.
- **Fraksi harga BEI:** <200 → 1, 200–<500 → 2, 500–<2.000 → 5, 2.000–<5.000 → 10, ≥5.000 → 25.
- **Preferensi** di `cu_prefs`: `fb`, `fs`, `cap`, `risk`, `arb`, dan `feeProfiles` [{name,fb,fs}].
- **Jurnal** (koleksi `trade`): `code, planId, fb, fs, buys[{p,lot,date}], sells[{p,lot,date}], plan{tp[],sl,rr,avg}, note`.
  - `tradeCalc`: laba terealisasi = hasil jual bersih − (rata-rata modal per lembar × lembar terjual).
  - R = laba ÷ risiko rencana.
  - "Melewati SL" bila ada harga jual di bawah SL rencana dikurangi 1 fraksi.
  - Statistik: win rate, profit factor, rata-rata untung/rugi, R rata-rata, disiplin SL.
- **Bandingkan:** 2–3 rencana tersimpan. Nilai terbaik per baris diberi warna hijau.
- **Kartu gambar** (`simCard`): PNG 1080×1350 dari canvas, dibagikan lewat Web Share atau diunduh. Tanpa watermark, dengan penafian "bukan rekomendasi".

## Cara menguji

1. Jalankan server lokal di folder repo: `python3 -m http.server 8765`, lalu buka `http://localhost:8765/`.
2. Di Profil, tekan **Isi data contoh**.
3. Service worker hanya aktif di https, jadi share target hanya bisa dites di GitHub Pages pada Chrome Android setelah aplikasi diinstal.
4. Untuk tes otomatis bisa memakai Playwright (Python). Pola yang sudah dipakai:
   - Isi `#qi` lalu baca chip di `#qc`.
   - Untuk OCR, `set_input_files('#ascan', 'struk.jpg')`.
   - Tiru GitHub API dengan `context.route('https://api.github.com/**', handler)` untuk menguji sinkron dua perangkat.

## Ide pengembangan berikutnya

- Impor data dari Ollo, Money Lover, atau CSV bank.
- Ikon status sinkron di Beranda.
- Versi Android native (misalnya dibungkus TWA/Capacitor) untuk membaca notifikasi bank otomatis, notifikasi pengingat, dan widget.
- Kalau ingin dijual: sinkron dengan login sendiri (tetap end-to-end encrypted), Google Play Billing, kebijakan privasi.
- Kategori kustom, anggaran per periode gaji (tanggal gajian), ekspor rapor bulanan otomatis.

## Riwayat versi

- v1: catatan dasar + ketik cepat, statistik, budget, target, tagihan, utang, streak.
- v2: privasi (tanpa CDN), sinkron gist terenkripsi, ganti nama menjadi Disipling Arto.
- v3: UI gaya Ollo, keypad, kalkulator, suara, transaksi rutin, level, tema, dan warna aksen.
- v4: bar ketik cepat permanen, titik ribuan otomatis.
- v5: notifikasi bank, scan struk, rapor, langganan, investasi, zakat/THR/arisan/patungan, tantangan, PIN dan sidik jari, kalender, dompet bersama, multi mata uang.
- v5.1: refresh tidak memicu kunci.
- v5.3: simulasi saham lanjutan (lot dari risiko, peringatan, expected value, kalkulator averaging, SL pindah setelah TP1, ARA/ARB, jurnal trading, profil fee, grafik, bandingkan, kartu gambar).
- v5.2: simulasi saham (plan buy-sell bertahap, mode modal, fee, titik impas, TP/SL, R:R, skenario harga, fraksi BEI, simpan rencana, eksekusi ke portofolio).
