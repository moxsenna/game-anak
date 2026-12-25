# Teaser gameplay LoGiko

Durasi 24,5 detik, rasio 16:9, 30 fps. Gameplay direkam langsung dari enam dunia LoGiko. Logo, maskot, ikon dunia, dan font berasal dari aset proyek. Musik dan efek suara dibuat untuk teaser ini.

## File untuk homepage

- `../video-ads/logiko-teaser-homepage.mp4` — 1280 × 720, tanpa audio, untuk pemutaran ringan.
- `../video-ads/logiko-teaser-1080p.mp4` — 1920 × 1080 dengan musik dan efek suara.
- `../video-ads/logiko-teaser-poster.webp` — gambar pembuka, 1200 × 675.

Ekspor video dan aset produksi disimpan secara lokal dan dikecualikan dari Git.

Setelah menyalin MP4 dan poster ke `public/`, gunakan pemutar dengan kontrol agar pengunjung bisa memulai dan menjeda video.

```html
<video
  controls
  playsinline
  preload="metadata"
  width="1280"
  height="720"
  poster="/logiko-teaser-poster.webp"
  aria-label="Teaser enam dunia permainan LoGiko"
  style="display:block;width:100%;height:auto"
>
  <source src="/logiko-teaser-homepage.mp4" type="video/mp4">
</video>
```

## Komposisi HyperFrames

`index.html` memuat adegan dari `compositions/`. Ubah teks per adegan di folder tersebut dan gaya bersama di `styles.css`. Gunakan HyperFrames dari folder ini untuk membuka pratinjau lokal dan mengekspor ulang.
