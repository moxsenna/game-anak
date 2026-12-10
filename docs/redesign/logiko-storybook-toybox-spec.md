# Logiko UI/UX Redesign Blueprint — "Storybook Toybox"

Dokumen ini adalah acuan visual dan teknis resmi untuk merombak antarmuka **Logiko** dari gaya *web app* datar menjadi game mobile anak yang taktil, hangat, dan kohesif di seluruh **12 dunia** tanpa merusak logika game, aksesibilitas, maupun cakupan tes.

---

## 1. Prinsip Desain & Palet Warna Terpadu

**Aturan Utama:** Hapus seluruh warna abu-abu/ungu bawaan SaaS (`slate-*`, `indigo-*`, `#CBD5E1`, `#4F46E5`, `#1E293B`) dari antarmuka permainan (`/play`, `/play/[world]`, HUD, modal game). Ganti seluruhnya dengan palet hangat **Storybook Toybox**:

```css
:root {
  /* Tinta & Permukaan Hangat */
  --ink: #2B1F16;
  --ink-forest: #163E35;
  --ink-muted: #6A5847;
  --cream: #FFFDF5;
  --cream-warm: #FFF6E0;
  --sand-border: #D9BE91;
  --sand-shadow: #B7945E;

  /* Tombol & Aksen 2.5D */
  --gold-top: #FFE266;
  --gold-mid: #FFB824;
  --gold-deep: #D97706;
  --gold-outline: #8A4504;

  --emerald-top: #4AE290;
  --emerald-mid: #16B869;
  --emerald-deep: #0E7C47;
  --emerald-outline: #0A5230;

  --coral-top: #FF8E6E;
  --coral-mid: #F25C3B;
  --coral-deep: #8A220C;

  --sky-top: #64C8FF;
  --sky-mid: #2B9BF0;
  --sky-deep: #1567B2;

  --berry-top: #B88CFF;
  --berry-mid: #8A54F5;
  --berry-deep: #5C2DC2;
}
```

### Materialitas Mainan 2.5D (Wajib Konsisten di Semua Komponen)
- **Outline tegas:** `2.5px`–`3px` warna gelap hangat (`#B5925B`, `#8A4504`, `#0A5230`, `#1567B2`, `#5C2DC2`).
- **Bevel bawah solid:** `box-shadow: 0 5px 0 <outline-color>, 0 8px 16px rgba(...)` yang memendek ke `0 1px 0` + `transform: translateY(3.5px) scale(0.98)` saat `:active`.
- **Kilau atas (`.game-gloss::after`):** Pil gradien putih lembut (`rgba(255,255,255,0.52)` → `0.04`) di 36% bagian atas tombol.
- **Tipografi:** `Fredoka` (`--font-display`) untuk judul, angka, tombol, dan badge; `Nunito` (`--font-sans`) untuk instruksi & teks tubuh.
- **Aksesibilitas & Reduced Motion:** Seluruh animasi (`sunburst`, `confetti`, `float`, `starBurst`, `fly-to-kiko`) wajib dibungkus `motion-safe:` atau `@media (prefers-reduced-motion: reduce)` agar aman untuk anak sensitif gerak.

---

## 2. Tahap 1 — Fondasi Visual, HUD, Peta Dunia (`/play`), & `WinModal`

### 2.1 `src/app/globals.css` & `src/components/ui/*`
- Perbarui variabel `:root` di `src/app/globals.css` sesuai palet di Bagian 1.
- Tambahkan keyframe animasi ringan (tanpa library eksternal):
  - `spinSlow` (rotasi sunburst 14s linear infinite)
  - `bounceCelebrate` (Kiko melompat gembira di `WinModal`)
  - `starBurst` (pop bintang berurutan dengan overshoot `cubic-bezier(0.34, 1.56, 0.64, 1)`)
  - `confettiFall` (konfeti CSS murni jatuh + berputar)
- **`src/components/ui/tactile-button.tsx`**:
  - Ganti warna varian `primary` (dari indigo ke `--sky-*` atau `--emerald-*` hangat), `amber` (ke `--gold-*`), `success` (ke `--emerald-*`), `danger` (ke `--coral-*`), `surface` (ke krem `#FFFDF5 → #FFF4DB` dengan border `#B5925B` & shadow `#9D7943`).
- **`src/components/ui/modal-dialog.tsx`**:
  - Bingkai modal hangat: `border-[3px] border-[#9D7943] bg-[#FFFDF5] rounded-[28px] shadow-[0_7px_0_#7E5E2F,0_20px_40px_rgba(0,0,0,0.32)]`.

### 2.2 `src/components/game/game-hud.tsx`
- **Kapsul Bintang:** Ganti latar `slate-800/900` menjadi cokelat kayu hangat `linear-gradient(180deg, #4B2E19 0%, #2F1A0D 100%)` dengan border `#D97706`, shadow `#7C3C04`, koin bintang emas, dan angka `#FFE266`.
- **Pil Profil Anak:** Latar `#FFFDF5`, border `2.5px solid #9D7943`, shadow `0 3.5px 0 #9D7943`, avatar lingkaran emas.
- **Tombol Utilitas Kanan:** Ikon 2.5D berbentuk kotak membulat (`rounded-[15px]`, `size-11`):
  - Tombol **Album Stiker** (`🏆` + badge jumlah stiker merah-koral `#F25C3B` di sudut kanan atas)
  - Tombol **Suara** (`🔊`/`🔇`)
  - Tombol **Pojok Orang Tua** (`⚙️`) — membuka modal bersih menggantikan `<details>` HTML polos di bawah halaman.

### 2.3 `src/components/game/home-hub.tsx` & `src/components/game/module-card.tsx`
- **Hero Card:** Kartu hijau hutan ber-bevel (`linear-gradient(155deg, #1E6B56 0%, #134A3D 100%)`, `border-[3px] border-[#0B3027]`, `shadow-[0_6px_0_#0B3027]`), logo `/images/logiko-logo.svg`, Kiko mengapung halus, dan tombol CTA emas 3D lebar penuh.
- **Segmented Tabs:** 2 tab rapi di atas grid (`Dunia Utama (6)` dan `Tantangan (6)`) agar anak tidak perlu menggulir daftar 12 baris panjang. *(Catatan: pertahankan `<section aria-labelledby="worlds-heading">` dengan heading `Pilih Dunia` agar landmark E2E tetap utuh.)*
- **Grid 2 Kolom Kartu Kaset/Pulau (`ModuleCard`):**
  - `grid-cols-2 gap-3` dengan tiap kartu memiliki area ilustrasi berwarna tema sendiri di atas (`h-22`), badge status di pojok kanan atas (*Lanjut!*, *X Gratis*, *★ Penuh*), judul Fredoka, subjudul ringkas, **progress bar visual** (`#EADCC2` track + `#10B981` fill), serta label teks progres (pertahankan teks seperti `"5 level gratis tersisa"` / `"Ulangi level gratis"` secara visual atau `sr-only` demi kompatibilitas tes E2E).
  - Tema warna per dunia:
    - `balance`: bg `#FBE5C4`, border `#C48A3B`
    - `pattern`: bg `#CBEFE9`, border `#2F8E82`
    - `target`: bg `#E3F2BA`, border `#6A9429`
    - `maze`: bg `#D7F3C8`, border `#3B8B46`
    - `sorting`: bg `#FCE7B8`, border `#C2871E`
    - `story`: bg `#EBE0FA`, border `#7C52B8`
    - `detective`: bg `#EBE0FA`, border `#7C52B8`
    - `shapes`: bg `#CBEFE9`, border `#2F8E82`
    - `machine`: bg `#FBE5C4`, border `#C48A3B`
    - `trains`: bg `#FFE1D6`, border `#C45433`
    - `rainbow`: bg `#D7F3C8`, border `#3B8B46`
    - `stars`: bg `#FCE7B8`, border `#C2871E`

### 2.4 `src/components/game/win-modal.tsx`
- Sinar emas berputar (`repeating-conic-gradient`) di belakang `<KikoMascot pose="merayakan" />`.
- 14–18 potongan konfeti CSS murni (`aria-hidden="true"`, `motion-safe:`) yang jatuh dari atas kartu.
- Pita hijau `✨ LEVEL SELESAI!` + 3 bintang besar (`size-10` / tengah `size-12`) dengan animasi `starBurst` berurutan (`0ms`, `160ms`, `320ms`).
- Tombol utama hijau 3D **"Lanjut Level Berikutnya"** + tombol sekunder krem **"Mainkan Ulang Level Ini"**.

---

## 3. Tahap 2 — Panggung Game, HUD Level Pill + Peta Level 5×5, & 6 Dunia Utama

### 3.1 `src/components/game/level-stepper.tsx` (Pola HUD Pill + Modal Peta Petualangan 5×5)
- **Di layar gameplay:** Ganti deretan horizontal 25 bulatan + `<select>` bab di atas papan dengan:
  1. Satu tombol pill ringkas di HUD/bar atas: **`🗺️ Bab X · Lv Y ▾`** (`aria-haspopup="dialog"`, `aria-label="Buka Peta Level"`).
  2. Satu *progress bar* tipis (`h-2`) di bawah HUD yang menunjukkan kemajuan bab aktif.
- **Saat pill diketuk:** Buka `ModalDialog` **"Peta Petualangan"** berisi:
  - Tab Bab (`Bab 1` .. `Bab 8` untuk dunia 200 level; disembunyikan jika ≤ 25 level).
  - **Grid 5×5 batu loncatan 3D** (`grid-cols-5 gap-2`):
    - Selesai: hijau 3D + `⭐⭐⭐` mini sesuai jumlah bintang yang didapat.
    - Aktif: emas 3D + ring bercahaya.
    - Terbuka berikutnya: krem 3D.
    - Berbayar/terkunci: ungu-lembut/pasir + ikon gembok `🔒` (`aria-label="Buka akses Level N"`).
  - Pertahankan `aria-label="Pilih Level N"` pada tombol level terbuka dan `aria-label="Buka akses Level N"` pada level berbayar.

### 3.2 `src/components/game/game-stage-card.tsx`
- Pisahkan header instruksi menjadi **Balon Bicara Kiko** di atas papan:
  - `<KikoMascot pose={mascotPose} size={60} />` di kiri.
  - Gelembung komik `#FFFDF5` dengan border `2.5px solid #B5925B`, ekor segitiga mengarah ke Kiko, tag level kecil (`levelTag`), dan teks petunjuk (`hint`).
- Papan permainan dibungkus bingkai **Storybook Frame**: `rounded-[26px] border-[3px] bg-gradient-to-b from-[#FFFDF5] to-[#FFF7E4] shadow-[0_7px_0_#9D7943,0_14px_26px_rgba(43,31,22,0.16)]`.

### 3.3 Redesign 6 Dunia Utama
1. **Timbangan Ajaib (`balance-scale-board.tsx`):** Arena padang rumput cerah, palang kayu miring sesuai berat, piringan emas, token buah/beban 2.5D dengan tag angka besar.
2. **Jembatan Pola (`pattern-bridge/*`):** Wajib menampilkan **jembatan kayu gantung beneran di atas sungai** — tambahkan SVG pemandangan sungai beriak, tepi rumput kiri-kanan, 2 tiang penyangga di air, 2 tiang atas + tali tambang melengkung (`<path d="M21 36 Q160 66 299 36" ... />`), dan dek papan kayu (`#A46224 → #7C4312`, border `#4E2707`) tempat slot pola terpasang.
3. **Target Angka (`target-number/*`):** Arena brankas hijau-gelap petualangan (`#274C43 → #17332C`), dial target emas (`🔐 TARGET X`), slot persamaan putus-putus emas, dan batu angka 3D emas.
4. **Jejak Kiko (`boards/logic/maze-board.tsx` & `direction-pad.tsx`):**
   - **Wajib memakai aset gambar Kiko asli** (`<KikoMascot pose="menyapa" />` atau `/mascots/kiko/kiko-menyapa.webp`) sebagai pion di dalam grid labirin—jangan pakai emoji.
   - Petak rumput 3D (`#E3F9C8 → #C4EE9A`, bevel `#5B9B4E`), rintangan semak hijau gelap, petak tujuan emas, dan D-Pad arah 2.5D biru langit.
5. **Gudang Bentuk (`boards/logic/sorting-board.tsx`):**
   - **Wajib menggambar bentuk geometri asli memakai SVG** (lingkaran, segitiga, persegi, bintang, dll. dengan stroke tebal `4.5px` + kilau highlight putih)—jangan gunakan emoji untuk bentuk geometri.
   - Kartu bentuk utama besar di tengah atas + kotak keranjang sortir warna kontras di bawahnya.
6. **Urutan Cerita (`boards/logic/story-board.tsx`):** Panel buku cerita bernomor `1 → 2 → 3` ber-bevel ungu-lembut + kartu adegan krem 2.5D yang jelas mana yang sudah dipilih.

---

## 4. Tahap 3 — Redesign 6 Dunia Tantangan Tambahan

Perbarui `src/components/game/boards/challenges/challenge-board.module.css` dan masing-masing papan:

1. **Detektif Kiko (`detective-board.tsx`):** Strip petunjuk bergaya kertas perkamen (`#FFF6D6`, border `#D4A94E`), kartu tokoh dengan sorotan emas saat aktif, dan token kado 2.5D dengan penanda sudah terpakai & ketuk untuk melepas.
2. **Bengkel Bentuk (`shapes-board.tsx`):**
   - **Wajib mendukung Drag & Drop asli** menggunakan Pointer Events (`onPointerDown` / `pointermove` / `pointerup`) dengan *floating ghost piece* yang mengikuti jari/kursor dan *preview* petak hijau (muat) / merah (mentok) di atas papan pasak kayu (`#D7B889`, border `#8E6533`).
   - Tetap pertahankan **tap-to-select + tap-to-place** (dan keyboard) sebagai *fallback* aksesibilitas serta agar `KikoWalkthrough` dan E2E tetap berfungsi mulus.
   - Tiap keping ditampilkan dalam bentuk polyomino asli (`L`, `I`, `O`, dll.) dengan warna mainan kontras.
3. **Mesin Kalau–Maka (`machine-board.tsx`):** Bodi mesin kayu-besi gelap (`#2C3E50 → #1A2733`, border emas `#D97706`) dengan panel aturan visual `IF → THEN` terang dan tombol jawaban emas 2.5D.
4. **Tukar Gerbong (`trains-board.tsx`):** Arena langit + padang + rel kayu cokelat, lokomotif di kiri, gerbong warna-warni ber-outline tebal yang terangkat (`translateY(-6px)` + ring emas) saat dipilih untuk ditukar.
5. **Peta Pelangi (`rainbow-board.tsx` & `rainbow-board.module.css`):** Wilayah peta SVG bertepi gelap tebal (`strokeWidth={3}`), 3–4 pot cat 2.5D, dan indikator konflik warna langsung di header papan + reaksi Kiko `kaget`.
6. **Rebut Bintang (`stars-board.tsx` & `stars-board.module.css`):**
   - **Wajib menampilkan animasi Kiko mengambil bintang:** Tampilkan karakter `<KikoMascot />` di atas alas malam berbintang (`#3A2C6B → #1B1336`) bersama penghitung bintang Kiko vs Pemain.
   - Saat giliran Kiko, Kiko bergerak/melompat mendekat (`pose="merayakan"` + `translateY(12px) scale(1.15)`) dan bintang yang diambilnya beranimasi terbang ke arah Kiko (`translateY(-64px) scale(0.45) rotate(220deg)`, `opacity: 0`) selama ~450ms sebelum jumlah sisa berkurang (dengan *fallback* instan saat `prefers-reduced-motion: reduce`).

---

## 5. Penjaga Kompatibilitas Tes E2E & Aksesibilitas (Wajib Diperiksa)

Saat menerapkan perubahan di repo, agen wajib menjaga selector dan kontrak berikut (atau memperbarui tes terkait secara eksplisit jika UX berpindah ke modal):
- **Landmark `/play`:** Pertahankan `<section aria-labelledby="worlds-heading">` dengan teks heading `Pilih Dunia`.
- **Kartu Dunia (`ModuleCard`):** Pertahankan link dengan nama dunia (`/Target Angka/`, `/Jembatan Pola/`, dst.) serta teks status `"Ulangi level gratis"` / `"N level gratis tersisa"` agar assertion di `tests/e2e/production-readiness.spec.ts` tetap lulus.
- **Hero CTA:** Pertahankan accessible name tepat (`Mulai Main`, `Lanjut Main`, `Coba Dunia Lain`, `Pilih Dunia`).
- **Kiko Walkthrough:** Jangan menghapus atribut `data-kiko-target="..."` di papan mana pun (`tests/e2e/kiko-walkthrough.spec.ts`).
- **HUD Level Pill + Modal Peta Level:** Karena `tests/e2e/production-readiness.spec.ts` mengklik `"Pilih Level 1"`, `"Pilih Level 5"`, dan `"Buka akses Level 6"`, perbarui langkah di tes E2E tersebut untuk membuka tombol pill `"Buka Peta Level"` terlebih dahulu sebelum memilih level, dan tambahkan tes untuk memastikan modal Peta Level terbuka, bisa pindah Bab, dan memilih level dengan benar.
- **Verifikasi Wajib Tiap Tahap:**
  - `pnpm test`
  - `pnpm run validate:levels`
  - `pnpm run lint`
  - `pnpm run build`
  - `pnpm run test:e2e`
  - `git diff --check`
