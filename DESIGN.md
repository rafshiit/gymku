# DESIGN.md

## Mobile

- Frame 393x852. Margin layar 16, gap antar elemen 12.
- Satu layar = satu pertanyaan utama.
- Angka utama paling atas, sisanya pendukung.
- Maksimal 1 chart besar per layar.
- Tombol utama ada di area jempol.
- Tab bar 4 item, pakai ikon + label.
- Status bar jangan dihilangin.

## Rasa visual

- Hindari kesan dashboard: kaku dan card di mana-mana.
- Tiap layar punya 1 hero gradien di atas, sekitar 55% tinggi layar, nyatu mulus ke putih.
- Tambah glow putih di pojok hero + grain halus.
- Angka dan chart utama duduk langsung di atas gradien, tanpa card.
- Bawah hero jadi list biasa. Maksimal 1 card per layar.
- Elemen melayang boleh miring, maksimal 3 derajat.

## Teks

Hanya 6 token (size/line-height). Tidak boleh ada ukuran lain. Kontras diambil dari ketebalan.

| Token | Ukuran | Dipakai untuk |
|---|---|---|
| display | 40/44 | 1 angka utama per layar, termasuk satuannya |
| headline | 26/30 | Judul layar |
| title | 18/24 | Judul section |
| body | 16/22 | Isi list dan tombol |
| sub | 14/20 | Info sekunder |
| caption | 12/16 | Tab bar dan label chart |

- Ketebalan cuma 3: 400 (teks biasa, satuan), 600 (judul, nilai, tombol, yang aktif), 700 (angka display).
- Satuan di angka utama ukurannya sama dengan angkanya, bedanya di ketebalan: **80** kg.
- Chart digambar 1:1 piksel. SVG yang di-scale bikin label chart keluar dari 12/16.

## Kit komponen

Layar disusun cuma dari 8 komponen ini. Di app: `src/components/kit.tsx`, token di `src/app/globals.css`. Versi mockup: `design/kit.css` dan `design/kit.js`, contoh di `design/kit.html`. Kalau butuh yang baru, tambah ke kit dulu, jangan bikin langsung di layar.

| Komponen | Isi | Aturan |
|---|---|---|
| Header | Judul, sub, 1 tombol ikon opsional | Selalu paling atas |
| Hero angka | Angka display, 1 kalimat, chart opsional | 1 per layar, langsung di atas gradien |
| Baris aksi | Tombol utama atau stepper | 1 tombol utama per layar, di area jempol |
| Insight card | Kesimpulan + buktinya dari data | Dihitung sebagai card |
| Chip filter | Pilihan yang mengubah isi layar | 1 aktif, maksimal 1 baris |
| Baris list | Label, sub, nilai, tag; judul section opsional | Tanpa card, dipisah garis tipis |
| Tab bar | 4 item, ikon + label | Selalu ada |
| Kartu melayang | Strip minggu atau timer | Dihitung sebagai card, miring maksimal 3 derajat |

- Maksimal 1 card per layar, jadi pilih salah satu: insight card atau kartu melayang.
- Area sentuh minimal 44x44.

## Font

- Judul dan angka (display, headline, title): **Bricolage Grotesque**, 400/600/700.
- Teks (body, sub, caption): **Instrument Sans**, 400/600.
- Tidak ada font lain. Di app diatur di `src/app/layout.tsx`, di mockup lewat `--judul` dan `--teks` di `design/kit.css`.

## Ikon

- 1 keluarga: **Phosphor**. Jangan campur dengan keluarga lain.
- Versi garis (regular) buat navigasi dan tombol.
- Versi solid (fill) buat tile dan tab aktif.

## Bar chart

- 1 warna, dari muda ke tua. Makin baru datanya, makin tua warnanya.
- Urutan biru: `#3b82f6` `#2f6fe4` `#265dcb` `#1f4bad` `#193b8c` `#142b66`.
- Batang selalu mulai dari 0.
