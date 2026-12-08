# SPEC — Logiko Promo Video ("Layar yang Mengajak Berpikir")

GOAL:    Orang tua merasa lega dan terdorong mencoba 18 level gratis Logiko di logiko.web.id karena melihat waktu layar pasif bisa berubah menjadi momen anak berpikir aktif.
OUTPUT:  HyperFrames, Primary 1080 x 1350 (Meta Ads Feed 4:5) + Variant 1080 x 1920 (Reels/Shorts 9:16), 30 fps
TIME:    38.0 s x 30 fps = 1140 frames (disesuaikan ulang tepat ke durasi akhir file VO user); music bed 112 BPM (16.07 frames/beat, 64.29 frames/bar)
LOOK:    
  - Ground: Transisi dari ruang malam redup (#0F172A -> #1E293B) pada 0–10.5s ke langit-ke-padang-rumput Logiko (linear-gradient #7DD3FC -> #BAE6FD -> #DCFCE7) pada 10.5–38s.
  - Ink: #1E293B (utama), #FFFFFF (di atas latar gelap/indigo), #475569 (sekunder).
  - Accent: #4F46E5 (indigo utama Logiko) dan #F59E0B (emas bintang/payoff, dijatah hanya pada highlight kata kunci, bintang skor, dan CTA).
  - Type: Display 'Fredoka' weight 700, 64–84 px, tracking -0.02em; Body 'Nunito' weight 700/800, 32–42 px, tracking 0em.
  - Medium: Karakter vektor 2D berlapis CSS 3D perspective/parallax + aset asli Kiko (`kiko-menyapa.webp`, `kiko-berpikir.webp`, `kiko-merayakan.webp`) + logo resmi (`logiko-logo.svg`) + komponen puzzle nyata (Jembatan Pola, Timbangan Ajaib, Jejak Kiko).
  - Light & Depth: Drop shadow lembut (0 18px 40px rgba(30, 41, 59, 0.16)), 0% neon glow di dunia Logiko, 6% vignette hanya pada scene awal redup.
OBJECTS:
  - Karakter Anak (vektor SVG ber-rig: kepala, mata berkedip, tangan, tablet di genggaman)
  - Karakter Orang Tua (siluet/sosok hangat di latar belakang dengan ekspresi cemas -> tersenyum bangga)
  - Tablet/Layar (berubah dari feed video auto-scroll abu-abu menjadi papan permainan Logiko interaktif)
  - Kiko si Kancil (aset resmi `kiko-*.webp` dengan squash & stretch, overshoot, dan follow-through)
  - Keping Puzzle Pola, Timbangan Ajaib, dan Ubin Jejak Kiko (elemen UI asli Logiko)
  - Bintang Skor (#F59E0B) & Lockup Logo `logiko-logo.svg`
MOTION:
  - Enter: cubic-bezier(0.22, 1, 0.36, 1), 14–18 frames
  - Move / Camera: cubic-bezier(0.33, 1, 0.68, 1), 16–24 frames
  - Playful / Kiko Spring: damping 0.50 (overshoot 12–18%), 18–22 frames
  - Exit: cubic-bezier(0.4, 0, 1, 1), 10–12 frames
SHOTS:
  1. Hook (0–150f / 0–5.0s): Close-up anak menatap tablet redup auto-scroll cepat; teks minimal ("Masih terus scroll?"). SFX: detak jam pelan + swipe feed. Handoff: kamera mundur mengungkap ruang tamu.
  2. Tension (150–315f / 5.0–10.5s): Orang tua di belakang melihat dengan cemas; jam berputar cepat di dinding. Handoff: sudut tablet bergetar saat Kiko mengintip.
  3. Reveal (315–465f / 10.5–15.5s): Kiko melompat keluar, menyentuh tablet; gelombang warna #7DD3FC -> #DCFCE7 menyapu ruangan gelap menjadi dunia Logiko cerah. SFX: riser -> pop cerah, music bed 112 BPM masuk.
  4. Proof (465–795f / 15.5–26.5s): Tiga aksi cepat di dunia Logiko: (a) Jembatan Pola melengkapi keping, (b) Timbangan Ajaib seimbang, (c) Jejak Kiko menuju bendera; badge "100% Bebas Iklan · Usia 6–9 Tahun" muncul singkat. SFX: click & pop presisi per jawaban benar.
  5. Payoff (795–960f / 26.5–32.0s): Bintang emas berjatuhan, anak berseru gembira ("Ma, aku tahu caranya!"), orang tua tersenyum hangat di sampingnya.
  6. Claim & End Card (960–1140f / 32.0–38.0s): Kiko membawa masuk `logiko-logo.svg` ke tengah layar; headline "Ubah waktu layar jadi waktu berpikir" + CTA "Coba 18 Level Gratis · logiko.web.id" bertahan 2.5s.
BANNED:
  - Latar gelap kosong dengan kartu melayang; efek glow/neon/partikel acak; gradien ungu generik; kartu 3 kolom; logo kecil terparkir di sudut sepanjang film; animasi fade-slide-up seragam pada semua teks; UI palsu yang tidak ada di Logiko.
QA:
  - Frame 0 (thumbnail hook jelas, wajah anak + cahaya tablet, tidak hitam)
  - Frame 200 (ekspresi cemas orang tua terbaca jelas)
  - Frame 340 (transisi dunia gelap -> dunia cerah Logiko mulus)
  - Frame 600 (elemen UI Logiko terbaca >28px dan berada dalam safe-zone 4:5 & 9:16)
  - Frame 850 (momen payoff bintang & ekspresi bahagia anak/orang tua)
  - Frame 1080 (End card logo + CTA bersih di safe-zone, hold stabil)
