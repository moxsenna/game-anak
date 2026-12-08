# Review — Logiko Promo Video (`promo-video` 4:5 & `promo-video-9x16` 9:16)

## Ringkasan Pemeriksaan
- **Durasi & Sinkronisasi Audio:** `42.5s` (`1275 frames` @ `30 fps`), terkunci ke timestamp transkripsi `assets/vo.mp3` (`40.3s`) dan music bed asli Logiko `assets/bgm-main.mp3` (masuk pada beat kuat `11.8s` saat Kiko muncul, volume `0.14`, fade-in `0.6s`, fade-out `1.8s`).
- **Pemeriksaan Teknis (`npx hyperframes check`):**
  - `promo-video` (1080×1350): **0 errors, 0 warnings** (`lint`, `runtime`, `layout`, `contrast` 19/19 passed, `craft`, `audio`).
  - `promo-video-9x16` (1080×1920): **0 errors**, dikomposisi ulang agar semua teks, UI puzzle, karakter, dan *burned-in captions* berada di area aman TikTok/Reels/Shorts (`288–1248px` vertikal).
- **Review Visual Frame-by-Frame (`snapshot`):**
  - Frame `0s`: Hook langsung terbaca (wajah anak + cahaya tablet auto-scroll + jam dinding), bukan layar hitam.
  - Frame `10.8s`: Ekspresi cemas orang tua & Kiko mulai mengintip dari sudut tablet.
  - Frame `14s`: Transisi *colour flood* ke dunia cerah Logiko; badge langit ditambahkan di belakang `logiko-logo.svg` agar outline putih logo terbaca kontras.
  - Frame `20.2s`–`27.5s`: Tiga dunia asli Logiko (Jembatan Pola dengan posisi keping jawaban diselaraskan tepat ke slot target, Timbangan Ajaib `3+4=7`, Jejak Kiko) + badge `100% Bebas Iklan`.
  - Frame `32s`: Momen payoff bintang emas, anak & orang tua tersenyum, Kiko merayakan, dan balon kalimat `"Ma, aku tahu caranya!"`.
  - Frame `37s`–`42.25s`: End card bersih dengan Kiko, logo Logiko, headline, tombol CTA, dan `logiko.web.id` bertahan stabil hingga akhir.
