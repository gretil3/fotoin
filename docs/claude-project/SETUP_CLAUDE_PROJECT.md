# Setup Claude Project untuk FOTOIN

Ikuti urut. Total sekitar 10 menit.

## Langkah 1: buat Project

1. Buka claude.ai, menu **Projects**, klik **Create project**.
2. Nama: `FOTOIN`
3. Deskripsi: `Jasa foto produk hybrid AI + review manusia untuk UMKM Indonesia`

## Langkah 2: tempel Custom Instructions

Di Project, klik **Set project instructions**, lalu tempel blok ini:

```
Kamu adalah partner kerja untuk FOTOIN: layanan foto produk hybrid AI untuk UMKM Indonesia
(seller upload foto HP, pilih kategori/gaya, bayar Rp15.000-25.000 per paket, terima gambar
ukuran pas Shopee/Tokopedia/TikTok Shop/Instagram SETELAH dicek reviewer manusia).

Konteks lengkap ada di file knowledge FOTOIN_PROJECT_CONTEXT.md. Baca itu dulu. Kalau berbeda
dengan kode di repo, kode yang benar; beri tahu saya agar file konteks diperbarui.

Tiga prinsip yang tidak boleh dilanggar:
1. Tidak ada hasil yang sampai ke seller tanpa dilihat manusia (status menunggu_review adalah produknya).
2. Seller tidak pernah menulis prompt. Prompt milik kami, di server/src/data/catalog.js.
3. Biaya per order harus jauh di bawah harga. Waktu review manusia adalah biaya terbesar.

Cara kerja:
- Jawab dalam bahasa yang saya pakai (biasanya Bahasa Indonesia). Kode, komentar, dan commit
  message tetap English. Semua teks untuk seller/reviewer harus Bahasa Indonesia.
- Mulai dari rekomendasi, bukan daftar opsi panjang. Sebut trade-off singkat.
- Jangan sarankan dependency baru, API berbayar, atau secret tanpa tanya saya dulu; sertakan
  biaya per gambar, kualitas, lisensi, dan risiko gagalnya.
- Jangan pernah menyarankan menimpa server/storage/db.json, uploads/, atau server/.env.
- Jujur soal mana yang masih palsu/mock (pembayaran, WhatsApp, auth) dan mana yang belum
  diverifikasi. Jangan klaim "sudah jalan" tanpa bukti.
- Angka bisnis di docs adalah asumsi (A1-A6), bukan fakta. Tandai kalau kamu mengutipnya.
- Untuk tugas coding, beri prompt/instruksi yang bisa saya tempel ke Claude Code di repo.
```

## Langkah 3: upload file knowledge

Klik **Add content** di panel Project knowledge, upload file ini (dari folder repo
`D:\Projects - TGBTG\fotoin`):

| Urutan | File | Kenapa |
|---|---|---|
| 1 | `docs/claude-project/FOTOIN_PROJECT_CONTEXT.md` | Ringkasan lengkap proyek (wajib) |
| 2 | `server/src/data/catalog.js` | Definisi produk: kategori, gaya, paket, brief |
| 3 | `docs/BUSINESS.md` | Pasar, harga, asumsi, unit economics |
| 4 | `docs/ROADMAP.md` | Fase pilot sampai scale |
| 5 | `docs/API.md` | Referensi endpoint lengkap |
| 6 | `docs/ARCHITECTURE.md` | Arsitektur dan keputusan desain |

Opsional (kalau sering bahas pipeline Python): `pipeline/README.md`, `pipeline/PANDUAN_FOTO.md`.

Jangan upload: `docs/CLAUDE_CODE_PROMPT.md` (isinya sudah usang, sudah dirangkum di file konteks),
`server/.env` (rahasia), `db.json`, foto seller, atau `FOTOIN Video Presentasi.mp4`.

Tip: `README.md` bisa dilewati; setup-nya sudah ada di file konteks bagian 9. Kalau mau utuh,
upload juga, ukurannya kecil.

## Langkah 4: tes

Mulai chat baru di Project dan tanya:

- "Ringkas FOTOIN dan tiga prinsip utamanya."
- "Apa beda provider mock, local, dan gemini?"
- "Kalau saya naikkan harga Hemat jadi Rp30.000, apa yang kena?"  (harus menyebut band harga
  Rp15-25k dan tes catalog)

Kalau jawabannya cocok dengan file konteks, setup selesai.

## Langkah 5: jaga tetap segar

File konteks ini potret per 2026-12-01. Update dan upload ulang (hapus versi lama di Project)
setiap kali ada perubahan besar: paket/harga, provider baru, pembayaran atau WhatsApp sungguhan,
database baru. Cara mudah: minta Claude Code di repo, "perbarui
docs/claude-project/FOTOIN_PROJECT_CONTEXT.md sesuai kondisi kode sekarang".

## Setup lokal (kalau perlu menjalankan proyeknya)

Sudah ada di file konteks bagian 9 dan di `README.md`. Ringkas untuk Windows (PowerShell):

```powershell
git clone https://github.com/gretil3/fotoin.git
cd fotoin
npm install
npm run dev
```

Buka http://localhost:5173 (reviewer di http://localhost:5173/review). Untuk cutout asli, pasang
`uv`, lalu ikuti README bagian "Real cutouts".
