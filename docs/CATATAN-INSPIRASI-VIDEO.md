# Catatan inspirasi pembuatan video Shorts (dari repo publik)

Dipelajari 18 Des 2026. Semua repo berlisensi MIT dan hanya dibaca sebagai referensi, tidak ada kode yang disalin.

Sumber:
- doorlessai/explainer-video (gaya visual explainer lewat kode, ada gerbang QA visual)
- iart-ai/motion-skills (prinsip gerak, arahan kreatif, Remotion)
- mutonby/openshorts (alur kerja Shorts: hook, caption, reframing 9:16)

## 1. Tentukan "bahasa gerak" sebelum menganimasikan
Pilih satu per proyek dan pakai konsisten:
- Satu kurva easing utama (sekitar 90% gerakan).
- Satu satuan waktu dasar (misalnya 0,4 detik; gerakan besar 0,8 detik; mikro 0,2 detik).
- Satu jenis transisi, satu ritme stagger, satu batas intensitas gerak.
- Jeda diam minimal 0,3 detik setelah tiap momen penting.
Mencampur gaya (tenang + agresif) adalah penyebab paling umum video terasa "tidak konsisten".

Preset personalitas: Playful (150-300 ms, overshoot 10-20%), Premium (350-600 ms, tanpa overshoot), Corporate (200-400 ms), Energetic (100-250 ms, overshoot 15-30%). Untuk video engineering PLTS: Corporate atau Premium.

## 2. Aturan gerak yang bikin terasa natural
- Easing adalah faktor terbesar. Jangan pakai linear kecuali untuk putaran terus-menerus.
- Muncul: ease-out. Keluar: ease-in. Pindah posisi: ease-in-out.
- Durasi menurut ukuran: ikon kecil 100-200 ms, panel 200-400 ms, elemen besar 400-800 ms.
- Stagger 40-80 ms antar item; total reveal sebuah grup maksimal sekitar 600-800 ms.
- Aturan 1/3: tidak ada elemen yang bergerak lebih dari 1/3 layar tanpa keyframe perantara, dan paling banyak 1/3 elemen bergerak bersamaan.
- Antisipasi (gerak balik kecil 60-120 ms sebelum aksi) dan follow-through (bayangan/label berhenti sedikit terlambat).
- Tiga lapis gerak: utama (hero), pendukung, dan ambient (latar yang bergerak pelan).
- Sinkronkan momen penting dengan beat musik (96 bpm = 625 ms per beat).

## 3. Gerbang QA visual otomatis (ide dari explainer-video)
Sebelum render akhir, cek otomatis:
1. Teks tidak keluar dari layar, di rasio 16:9 dan 9:16.
2. Tidak ada teks yang saling menimpa.
3. Frame tidak kosong/hitam dan gerakan tidak membeku (varians antar-frame).
Ini persis jenis masalah yang kutemui manual di video PLTS (label tumpang tindih, teks terpotong).

## 4. Struktur narasi
- Hook di 2 detik pertama: katakan apa yang akan dilihat atau ajukan pertanyaan ("What happens in the half second after you press Enter?").
- Pola skrip: hook, masalah, solusi, ajakan (CTA).
- Satu ide per adegan; satu kalimat narasi per perubahan visual.
- Jangan mengarang angka; tandai nilai ilustrasi ("Illustrative values").
- Caption besar dan di area aman, jauh dari wajah/objek utama.

## 5. Gaya visual untuk topik engineering
- Diagram gaya "Efficient Engineer": pandangan ortografis terkunci, satu warna per besaran (misalnya cyan = kecepatan, emas = tekanan, koral = ketinggian), garis ukur tipis, rumus italic.
- Untuk Shorts vertikal, komposisikan terpisah dari 16:9: rumus di bawah, area grafik/kesimpulan di pita bawah.
- Penjelasan 24 detik: 4-5 segmen, tiap segmen satu klaim.

## 6. Alur produksi Shorts
- Render deterministik per frame (Remotion) lebih andal daripada rekam layar.
- Caption berbasis timestamp tiap kata, lalu dibakar ke video.
- Pemotongan hening otomatis (auto-editor) untuk narasi rekaman sendiri.
- Dubbing bahasa lain untuk menjangkau penonton luar (lihat panduan YouTube auto-dubbing).

## 7. Yang harus dicek sebelum memakai repo luar
Bintang, tanggal commit terakhir, lisensi, `pip-audit`/`npm audit`, dan apakah butuh API key layanan luar.
