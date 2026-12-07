# NUSANIMATOUR v2.0 — Pindai Cerita, Jelajahi Pesona

Platform eksplorasi pariwisata digital Indonesia berbasis web yang menggabungkan **Peta 3D Indonesia** berlabel 30 destinasi langsung di peta, **QR Code unik** per destinasi, pengalaman **Video-First** pada halaman detail, serta gamifikasi **NUSANIMATOUR QUEST**, **Event Discovery**, dan **Explorer Profile**.

> **Catatan Prototipe:** Daftar 30 destinasi, koordinat indikatif, media ilustrasi, serta katalog event merupakan data contoh prototipe dan wajib divalidasi sebelum peluncuran publik.

## Cakupan Fitur PRD v2.0

1. **Enam Menu Utama (`Home`, `Explore`, `Destinasi`, `Quest`, `Events`, `Profile`)** + akses **QR Code**, **Pengaturan**, dan **Bantuan**.
2. **Peta 3D Indonesia (`/explore`)**:
   - Menampilkan **30 marker dan label nama destinasi langsung di atas Globe 3D** tanpa mewajibkan pengguna membuka kategori pulau terlebih dahulu, lengkap dengan penghindaran tabrakan label, garis penghubung (*leader lines*), kontrol zoom `+`/`-`, *Kembali ke Globe*, daftar destinasi alternatif, pencarian, filter 6 wilayah, serta fallback Peta 2D otomatis/manual.
   - Mengeklik marker maupun label nama destinasi mengarah ke halaman tujuan yang sama (`/destinasi/{slug}`).
3. **30 Destinasi Slug v2.0, Slot Video & Carousel Foto Kosong (`/destinasi/{slug}`)**:
   - Urutan wajib: **1. Video Pembuka** (saat ini slot `video_url` & `thumbnail_url` dikosongkan untuk diisi media Anda sendiri, lengkap dengan *muted autoplay*, kontrol suara, dan *poster fallback*) → **2. Informasi Destinasi** + QR Code unik → **3. Galeri Foto Carousel** (10 format slot kosong siap isi pada `image_gallery`) → **4. Lokasi & Navigasi** → **5. Eksplorasi Lanjutan** (3 destinasi terdekat).
4. **Maskot Interaktif Pemandu Pengguna (`Nusa`)**:
   - Maskot asisten mengambang (*Cenderawasih Penjelajah*) yang otomatis menyesuaikan panduan tiap halaman (*Halaman Ini*), menjawab pertanyaan cepat (*Tanya Nusa* + narasi suara opsional), dan memandu *Tur Web* 4 langkah.
4. **Sistem QR Code Destinasi (`/qr` & `/destinasi/{slug}?source=qr`)**:
   - Generator QR Code ECC Level M dengan *quiet zone* berisi URL permanen `/destinasi/{slug}` untuk ke-30 destinasi, pemindai kamera/simulator QR, penanganan slug tidak dikenal, serta fallback kondisi luring.
5. **NUSANIMATOUR QUEST (`/quest`) & Explorer Profile (`/profile`)**:
   - 5 tantangan eksplorasi (*Jelajah Nusantara*, *Pesona Sumatera*, *Penjelajah Budaya*, *Pecinta Alam*, *Digital Explorer*), pencegahan duplikasi penghitungan destinasi yang sama, XP, level, 6 Achievement Badge, dan riwayat eksplorasi (`map`, `qr`, `search`, `recommendation`).
6. **Event Discovery (`/events`, `/events/:id`) & Aksesibilitas (`/pengaturan`)**:
   - Pencarian & filter event, status dinamis/eksplisit, simpan item, pengingat lokal, serta pengaturan ukuran teks, mode kontras tinggi, *reduced motion*, dan penyimpanan `localStorage`.

## Menjalankan & Menguji

```bash
npm install
npm run typecheck
npm test
npm run build
npm run dev
```
