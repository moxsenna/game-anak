# Panduan adegan permainan

Untuk siapa pun (orang atau agen AI) yang akan menambah level, mengubah aturan, atau merombak tampilan dunia di Logiko. Baca ini sebelum menyentuh `src/components/game/boards/`.

Ke-12 dunia tampil sebagai **adegan satu layar penuh**: ada latar, Kiko yang bereaksi, benda yang bergerak, dan bintang yang muncul langsung di adegan. Semuanya memakai kotak alat yang sama di `boards/scene/`. Untuk melihat semua asetnya sekaligus, jalankan `next dev` lalu buka `/preview/komponen` → **Aset adegan bersama** (halaman ini ditutup di produksi).

## Mau mengubah apa?

| Tujuan | Berkas |
| --- | --- |
| Menambah atau mengubah level | `src/data/levels/<dunia>.ts` atau `src/data/challenges/<dunia>.ts` |
| Mengubah soal untuk umur 5–6 atau 9+ | `src/lib/tuning/<dunia>.ts` |
| Mengubah bantuan, bintang, atau suara per umur | `src/lib/age-support.ts` |
| Mengubah aturan main | berkas aturan di `src/lib/` (lihat tabel dunia) |
| Mengubah tampilan satu dunia | `boards/<dunia>-scene/` |
| Mengubah latar satu dunia | `boards/scene/scene-backdrops.tsx` |
| Mengubah warna tanah satu dunia | `boards/scene/scene-frame.module.css` (`[data-world]`) |
| Mengubah atau menambah benda (peti, batu, lokomotif, …) | `boards/scene/scene-props.tsx` |
| Mengubah warna kartu di semua dunia | `boards/scene/scene-tones.module.css` |
| Mengubah kecepatan pindah level atau alur menang | `src/hooks/use-scene-phase.ts` |
| Mengubah petunjuk bertahap Kiko | `src/lib/coach-hints.ts` |
| Mengubah peta di beranda (`/play`) | `src/components/game/home/` (lihat Beranda) |

## Peta dunia

| Dunia | Adegan | Aturan | Runner |
| --- | --- | --- | --- |
| `balance` Timbangan Ajaib | `balance-scene` | `balance-rules.ts` | `balance-game-runner` |
| `pattern` Jembatan Pola | `pattern-bridge/bridge-scene` | `pattern-rules.ts` | `pattern-game-runner` |
| `target` Target Angka | `target-scene` | `target-tower.ts`, `target-selection.ts` | `target-game-runner` |
| `maze` Jejak Kiko | `maze-scene` | `maze-rules.ts` | `logic-game-runner` |
| `sorting` Gudang Bentuk | `sorting-scene` | `sorting-rules.ts` | `logic-game-runner` |
| `story` Urutan Cerita | `story-scene` | `story-rules.ts` | `logic-game-runner` |
| `detective` Detektif Kiko | `detective-scene`, `detective-pictures` | `detective-rules.ts` | `logic-game-runner` |
| `shapes`, `machine`, `trains`, `stars` | `<dunia>-scene` | `challenge-rules.ts` | `logic-game-runner` |
| `garden` Kebun Air | `garden-scene` | `garden-rules.ts` | `logic-game-runner` |

Tiga dunia angka punya runner sendiri karena keadaan papannya disimpan di runner. Dunia lain punya berkas masuk `src/components/game/worlds/<dunia>-world.tsx` yang memberikan level, adegan, penyesuaian umur, dan petunjuknya kepada `logic-game-runner`. Semua runner memakai `useWorldLevels` untuk memilih level, level berikutnya, dan batas berbayar.

**Satu halaman hanya memuat levelnya sendiri.** Jangan mengimpor `all-levels.ts`, `levels-for-age.ts`, `levels.ts`, `logic-levels.ts` (kecuali tipenya), `challenge-worlds.ts`, atau `boards/level-scene.tsx` dari halaman permainan atau beranda: berkas itu menarik ribuan level sekaligus dan hanya untuk skrip, tes, serta galeri. Judul dan ikon dunia ada di `src/lib/world-info.ts`; jumlah level ada di `LEVELS_PER_WORLD`.

## Beranda

`/play` adalah satu peta panjang; tiap dunia adalah satu tautan di tepi jalan. Berkasnya di `src/components/game/home/`:

- `world-landmarks.tsx`: gambar tiap dunia, memakai benda dari `boards/scene/`.
- `world-landscape.tsx`: warna tanah dan tanaman tiap dunia.
- `world-map.tsx`: jalan, papan nama, dan Kiko di dunia berikutnya. Semua ukuran dihitung dari `--u` (1/390 lebar peta), jadi tinggi peta sudah pasti sebelum gambar dimuat.
- `home-chrome.tsx`: bilah atas dan tombol main di bawah.

Dunia baru perlu satu gambar dan satu wilayah; TypeScript akan mengingatkan. Urutannya mengikuti `WORLD_ORDER`. Gambar di luar layar tidak digambar (`content-visibility`), jadi animasinya tidak menghabiskan baterai. Jangan memberi animasi pada tombol main.

## Umur anak

Anak memilih 5–6, 7–8, atau 9+ di beranda. Semua umur memakai nomor level, judul, progres, dan bintang yang sama, dan semuanya mulai dari Level 1. Yang berbeda:

| | 5–6 Santai | 7–8 Sedang | 9+ Menantang |
| --- | --- | --- | --- |
| Soal | `forAge` membuatnya lebih mudah | isi berkas level | `forAge` membuatnya lebih sulit |
| Kiko mulai membantu | setelah 1 salah | setelah 2 salah | setelah 3 salah |
| Salah yang masih dapat 3 / 2 bintang | 1 / 3 | 0 / 1 | 0 / 1 |
| Petunjuk dibacakan sendiri | ya | ya | hanya kalau tombol suara diketuk |
| Panduan Level 1 | lengkap | lengkap | sampai langkah pertama yang diketuk |

- **Soal:** `src/lib/tuning/<dunia>.ts` berisi `forAge(level, umur)` dan `difficulty(level)`; aturannya di `src/lib/level-tuning.ts`. Runner sudah memberikan level hasil `forAge` ke adegan dan petunjuk, jadi adegan tidak perlu tahu umur anak. `tests/unit/difficulty-curve.test.ts` memeriksa bahwa soal makin sulit di tiap level dan tiap umur.
- **Pendampingan:** semua angkanya di tabel `AGE_SUPPORT`. Jangan menulis `if` umur di komponen; tambahkan kolom di tabel itu.
- **Panduan Level 1:** kalau Level 1 suatu umur berbeda dari panduan bersama, tulis panduannya di `AGE_WALKTHROUGHS`.
- **Suara:** umur berbagi klip selama kata-katanya sama. Kalau berbeda, klipnya berakhiran `-usia5` atau `-usia9`. `npm run generate:narration` membuat klip dan daftar `src/data/narration-age-clips.json`; jangan mengubah daftar itu dengan tangan.
- **Umur yang dipakai** (`src/hooks/use-age-group.ts`): pilihan anak di profil itu, lalu umur di profilnya, lalu 7–8. Umur pada profil bawaan akun diabaikan karena tidak pernah diisi siapa pun. Mengganti umur memulai ulang papan yang sedang terbuka, tanpa mengubah progres.

## Kotak alat (`boards/scene/`)

Impor dari `"../scene"`, bukan dari berkas di dalamnya.

| Komponen | Kegunaan |
| --- | --- |
| `SceneFrame` | Kerangka: info → panggung berlatar → tanah berisi pilihan, status, dan tombol bawah. Menampilkan bintang sendiri |
| `SceneFit` | Membuat papan kotak-kotak sebesar mungkin menurut lebar **dan** tinggi yang tersisa |
| `SceneKiko` | Kiko dengan kostum pilihan anak. Berpikir, kaget, atau melompat sesuai `phase` |
| `SceneTile` | Tombol kartu timbul. `tone` untuk warna; `state`, `dim`, `aria-pressed` untuk keadaan |
| `SceneSign`, `SceneChip`, `SceneStatus`, `SceneTextButton`, `SceneTray` | Papan berbingkai, info kecil, kalimat status, tombol teks, baris kartu |
| `SceneDragArea` | Seret dan lepas. Dipasang otomatis lewat prop `drag` di `SceneFrame` |
| `SceneBackdrop` | Latar tiap dunia, digambar pada kanvas 390 × 330 |
| `TreasureChest`, `Boulder`, `GoalFlag`, `DoorKey`, `WoodenDoor`, `FloorButton`, `PlankBridge`, `Locomotive`, `Gear`, `OpenCrate`, `ShapeGlyph` | Benda SVG |
| `GardenBed`, `GardenPipe`, `GardenSpring`, `GardenFlower`, `GardenLeak`, `GardenGrowth`, `Butterfly`, `Frog`, `ValveWheel` | Gambar Kebun Air (`scene-garden.tsx`) |
| `toneClass`, `toneAt` | Memberi `--light`, `--fill`, `--edge` pada bagian yang menggambar dirinya sendiri |

Gambar yang sudah punya token emoji (hewan, buah, hadiah) diambil lewat `GameAssetIcon`. Gambar cerita ada di `src/lib/story-pictures.ts`.

**Aturan kepemilikan:** aset yang dipakai atau mungkin dipakai lebih dari satu dunia masuk ke `boards/scene/`. Folder dunia hanya berisi tata letak dan gerak khas dunia itu. Jangan menyalin warna, Kiko, atau gambar ke folder dunia.

Pengecualian: `bridge-scene` tidak memakai `SceneFrame`, karena jembatannya melintang di atas langit dan tanah. Latar, Kiko, dan area seretnya tetap dari kotak alat.

## Alur satu level

`useScenePhase` mengatur empat fase:

1. `playing`: anak boleh memilih.
2. `wrong`: kesalahan diputar, papan terkunci, lalu `recover` mengembalikan papan. Satu bintang berkurang.
3. `solved`: keberhasilan diputar.
4. `arrived`: bintang tampil, lalu level berikutnya mulai sendiri setelah 1,9 detik. Kalau ada hadiah, stiker, bab tamat, atau level terkunci, dialog menang yang muncul.

Adegan di `logic-game-runner` menerima `SceneProps<Level>` dan hanya melapor:

- `onMove()`: ada yang diketuk atau dipasang.
- `onMistake(durasi, recover)`: salah. Isi `durasi` selama animasi salahnya.
- `onSolve(durasi)`: selesai. Isi `durasi` selama animasi berhasilnya.

Bintang, suara, penyimpanan, dialog, dan perpindahan level adalah urusan runner. Jangan dibuat ulang di adegan. Adegan dipasang ulang (`key`) pada setiap level dan setiap percobaan, jadi keadaan awal cukup di `useState`.

## Menambah level

1. Tambahkan data di berkas level. `id` harus berurutan, 25 level per bab. Keterangan kolomnya ada di `src/data/logic-levels.ts`, `src/lib/challenge-rules.ts`, dan `src/lib/game-types.ts`. Arah kesulitan ada di [desain-progresi-level.md](desain-progresi-level.md).
2. Jalankan `npm run validate:levels` dan `npm test`. (Kalau muncul "Cannot find package 'jiti'", paketnya belum terpasang; jalankan `pnpm install` dulu.) Tes membuktikan setiap level bisa diselesaikan. Jumlah level ada di `LEVELS_PER_WORLD` (`src/lib/level-access.ts`) dan `MAX_PROGRESS_SYNC_ENTRIES` (`src/lib/game-types.ts`); ubah keduanya kalau jumlahnya bertambah.
3. Lihat levelnya untuk ketiga umur di 390 × 844 dan 360 × 640. Batas yang sudah diuji:

| Dunia | Batas isi adegan saat ini |
| --- | --- |
| balance | 6 benda per piringan termasuk tempat kosong, angka 2 digit, 4 pilihan, 3 benda di petunjuk |
| target | 7 kartu, 4 isi kartu kosong, 3 cara, target 2 digit |
| pattern | 8 keping, angka 3 digit, 3 celah, 4 pilihan, 3 jalur |
| maze | peta 7 × 8, 4 buah dan 1 kunci |
| sorting | 12 kartu, 3 kotak, 8 contoh (4 per sisi), 5 kartu per rak |
| story | 6 halaman, 7 kartu di tangan, 3 pasang sebab–akibat |
| detective | 5 hewan dan hadiah, 8 petunjuk (lebih dari 4 tampil sebagai gambar saja), 4 topi |
| shapes | cetakan 6 × 6 atau dua cetakan berjajar (7 kolom), 30 petak, 8 keping |
| machine | 4 aturan, 6 pilihan, 4 mesin berderet, 6 kartu percobaan dengan 5 dugaan, 5 blok program, 14 gambar per mainan |
| trains | 7 gerbong, 5 petunjuk, 2 rel simpan |
| garden | 7 kolom × 7 baris (petak tetap ≥ 44 px), 6 bunga, 2 warna air + ungu |
| stars | 23 bintang atau langkah, 3 awan berisi 8, barisan 14 |

Kalau melewati batas ini, sesuaikan tata letaknya lebih dulu.

**Narasi suara:** level 1–25, panduan Level 1 (`src/data/kiko-walkthroughs.ts`), dan cerita bab sudah direkam. Semuanya direkam untuk ketiga umur. Mengubah teksnya berarti merekam ulang dengan `npm run generate:narration`, dan tes akan gagal sampai itu dilakukan. Petunjuk level di atas 25 tidak punya suara; kartu Urutan Cerita punya suara di semua level.

### Timbangan Ajaib, Target Angka, dan Jembatan Pola: level dibuat generator

`src/data/levels/{balance,target,pattern}.ts` ditulis oleh `scripts/generate-{balance,target,pattern}-levels.ts` (`node scripts/run-ts.mjs scripts/generate-balance-levels.ts`). Jangan mengedit datanya dengan tangan. Hasilnya selalu sama untuk benih yang sama.

- Isi level adalah versi 7–8. Versi 5–6 dan 9+ ada di `ages`, lengkap dengan petunjuknya. Judul dipakai bersama, jadi jangan menyebut angka atau umur di judul.
- `CURVE` di tiap generator berisi nilai kesulitan awal dan akhir setiap bab per umur. `scripts/age-level-builder.ts` membuat banyak teka-teki dan mengambil yang paling pas dengan kurva itu, sambil menghindari bentuk yang baru saja muncul.
- `PROBE=1` menampilkan sesulit apa teka-teki tiap bab; `SHOW=1` menampilkan pilihan tiap level. Kalau muncul "nothing fits", kurvanya di luar jangkauan teka-teki di bab itu.
- Nilai kesulitan dihitung di `src/lib/tuning/<dunia>.ts` dari langkah berpikirnya (menjumlah, mencari selisih, menguji pilihan), bukan dari nomor level.
- Level 1 setiap umur ditulis tangan (`fixed`), karena panduan Kiko menunjuk baloknya satu per satu.
- Tes browser mencari level lewat sifatnya, bukan nomornya, supaya level boleh dibuat ulang.

### Jejak Kiko dan Gudang Bentuk

- Jejak Kiko: Level 1–5 digambar tangan di `HAND_MADE`. Level 6–200, masing-masing untuk tiga umur, dibuat oleh `scripts/generate-maze-levels.ts` (beberapa menit), yang **menimpa** `src/data/levels/maze.ts`. Ubah pembuatnya, bukan hasilnya, kecuali untuk level 1–5.
- Gudang Bentuk: semua level dibuat oleh `scripts/generate-sorting-levels.ts`, yang **menimpa** `src/data/levels/sorting.ts`. Kode kartu dan aturan dijelaskan di `src/lib/sorting-codes.ts`. Ide tiap bab ada di `planFor`, batas kesulitan di `CLIMB`.
- Kedua pembuat memilih level menurut `difficulty` di `src/lib/tuning/`. Jadi setelah rumusnya diubah, buat ulang levelnya.
- Arti tiap huruf petak dan `energy` (batas langkah) dijelaskan di atas `MazeLevel` dalam `src/data/logic-levels.ts`; aturannya di `src/lib/maze-rules.ts`.
- Medan (pagar tanaman, jalan, kolam, delapan suasana bab) ada di `boards/scene/scene-terrain.tsx`; bendanya di `scene-terrain-props.tsx`.

### Bengkel Bentuk dan Tukar Gerbong

- `src/data/challenges/shapes-molds.ts` dan `trains-routes.ts` ditulis oleh `scripts/generate-shapes-levels.ts` (sekitar 4 menit) dan `scripts/generate-trains-levels.ts` (sekitar 20 detik). Jangan mengedit hasilnya dengan tangan. Kode satu level dijelaskan di `readMold` (`shapes.ts`) dan `readRoute` (`trains.ts`). Level 1–5 versi 7–8 ditulis tangan di generatornya.
- Aturan, pemecah, dan nilai kesulitan ada di `src/lib/shapes-rules.ts` dan `src/lib/trains-rules.ts`. Adegan, petunjuk Kiko, dan generator memakai fungsi yang sama.
- `CHAPTERS` berisi aturan tiap bab serta nilai awal (`from`) dan akhir (`to`) per umur. `scripts/level-chain.ts` memilih 25 level yang selalu naik. `POOL=1` (gerbong: bab 1–8, bentuk: 0–7) menampilkan sebaran nilai satu bab. Kalau muncul "No row of … levels", nilainya di luar jangkauan.
- Tukar Gerbong punya dua adegan: `order-scene.tsx` (tukar, derek, meja putar, rantai) dan `yard-scene.tsx` (rel simpan). Pada level berpetunjuk, warna gerbong tidak boleh mengikuti urutan jawaban.
- Level 1 kedua dunia harus tetap cocok dengan panduan Kiko untuk semua umur.

### Urutan Cerita

Isinya ada di dua berkas:

- `src/data/levels/story-library.ts`: ceritanya (teks kartu, petunjuk, urutan yang sah). `id` cerita tidak pernah berubah, karena gambar dinamai menurut `id` itu (`artId`). Nomor cerita **bukan** nomor level.
- `src/data/levels/story-plan.ts`: urutan level, halaman yang sudah terisi, dan kartu lebih tiap umur. Berkas ini ditulis oleh `node scripts/run-ts.mjs scripts/generate-story-plan.ts`; jangan diedit dengan tangan. Pengaturan tiap bab ada di `CHAPTERS`.

Jangan menukar level dengan mengubah `id` cerita. Ubah pengaturannya lalu jalankan pembuatnya. Kalau satu kartu saja belum bergambar, seluruh level memakai ikon.

Setiap kartu punya gambar dan suara sendiri. Setelah menambah cerita atau mengubah teks kartu:

1. `python scripts/generate-story-art.py 201-225` menggambar cerita dengan `id` itu lewat 9Router (satu lembar per level, lalu dipotong). Key dibaca dari variabel lingkungan `NINEROUTER_KEY`; jangan menuliskannya di berkas mana pun. Lihat hasilnya: panel harus sesuai teks dan tidak bertulisan.
2. `npm run generate:narration` merekam kartu yang berubah.

Cerita yang sudah bergambar tercatat di `src/data/story-art.json` (ditulis skrip); level lain memakai ikon. Jalankan skrip tanpa nomor untuk melanjutkan level yang belum digambar. Kalau kuota habis, skrip menunggu sendiri. Setelah itu build ulang. Nomor berkas gambar mengikuti posisi kartu di `steps` lalu `distractors`, jadi mengubah urutan `steps` berarti menggambar ulang level itu. Lembar aslinya ada di `build/art/story/` (tidak masuk git).

### Detektif Kiko: level dibuat generator

`src/data/challenges/detective.ts` ditulis oleh `node scripts/run-ts.mjs scripts/generate-detective-levels.ts` (sekitar 45 detik). Jangan diedit dengan tangan.

- Satu kasus ditulis sebagai kode pendek, misalnya `crb BAW 123 c=B,r!A`. Artinya dijelaskan di atas `decodeCase` dalam `src/lib/detective-rules.ts`.
- `allAnswers` membuktikan jawabannya tunggal. `deduce` menyelesaikan kasus tanpa menebak dan menghitung biaya tiap langkah berpikir; biaya itu menjadi nilai kesulitan di `src/lib/tuning/detective.ts`.
- `RECIPES` di generator menentukan jenis petunjuk tiap bab dan umur, `CURVE` menentukan kenaikannya. `EXPLORE=1` menampilkan sesulit apa kasus tiap bab bisa dibuat.
- Jenis petunjuk baru perlu ditambahkan di `DetectiveClue`, `isClueTrue`, `deduce`, `clueText`, dan gambarnya di `detective-pictures.tsx`, supaya anak yang belum bisa membaca tetap mengerti.

### Mesin, Kebun Air, dan Rebut Bintang: level dibuat generator

Data ketiga dunia ini ditulis oleh `scripts/generate-<dunia>-levels.ts` (`pnpm generate:machine`, `generate:garden`, `generate:stars`). Jangan mengedit file datanya dengan tangan. Judul, petunjuk, dan rentang kesulitan (`ranges`) tiap bab dan umur ada di generator. `scripts/level-curve.ts` memilih teka-teki supaya nilainya naik di setiap level dan selalu 5–6 < 7–8 < 9+. Jalankan dengan `EXPLORE=1` untuk melihat sesulit apa teka-teki tiap bab bisa dibuat, lalu sesuaikan `ranges`.

Versi 5–6 dan 9+ tersimpan di `ages`. `scripts/world-checks.ts` membuktikan setiap versi punya jawaban, dan dipakai oleh `validate:levels` serta tes unit. Aturan mesin ada di `machine-rules.ts`, kata-katanya di `machine-words.ts`, dan permainan bintang beserta cara Kiko memilih di `stars-rules.ts`.

### Kebun Air

Aturan ada di `src/lib/garden-rules.ts`, gambarnya di `boards/scene/scene-garden.tsx`. `scripts/garden-solver.ts` membuktikan setiap level bisa diselesaikan.

## Mode atau dunia baru

- **Mode baru di dunia yang ada:** tambahkan di tipe level, di berkas aturan, dan di `coach-hints.ts`. Untuk cerita, cukup tambahkan cabang di `storyPuzzle()`; adegannya tidak perlu diubah.
- **Dunia baru:** tambahkan id di `src/lib/game-types.ts`. TypeScript lalu menunjukkan semua tabel yang belum lengkap, seperti latar, warna, dan panduan. Buat `<dunia>-scene`, `worlds/<dunia>-world.tsx`, `src/app/play/<dunia>/page.tsx`, dan `src/lib/tuning/<dunia>.ts`; daftarkan di `level-scene.tsx` (galeri), `all-levels.ts`, `levels-for-age.ts`, dan `GAME_WORLDS` di `public/sw.js`; lalu tambahkan warna tanah di `scene-frame.module.css` (bagian ini tidak diperiksa TypeScript).

Kerangka adegan baru:

```tsx
export function ContohScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<ContohLevel>) {
  const [wrong, setWrong] = useState<string | null>(null);
  const playing = phase === "playing";

  function pick(id: string) {
    if (!playing) return;
    if (id === level.answer) onSolve(1200);
    else {
      setWrong(id);
      onMistake(1000, () => setWrong(null));
    }
  }

  return (
    <SceneFrame
      world="maze"
      state={{ phase, starsEarned, onNext }}
      controls={<SceneTray>{level.choices.map((id) => (
        <SceneTile key={id} state={wrong === id ? "wrong" : undefined} aria-disabled={!playing} onClick={() => pick(id)}>{id}</SceneTile>
      ))}</SceneTray>}
      status="Pilih satu kartu."
    >
      <SceneKiko phase={phase} />
    </SceneFrame>
  );
}
```

## Yang tidak boleh rusak

- **`data-kiko-clue` dan `data-kiko-target`:** dipakai panduan Level 1. Targetnya harus berupa `<button>`, dan namanya harus sama dengan di `kiko-walkthroughs.ts`.
- **Seret selalu tambahan.** Setiap langkah juga harus bisa dengan ketukan dan keyboard. Sumber memakai `data-puzzle-drag`, tujuan memakai `data-puzzle-drop`. Selama panduan Level 1, seretan dimatikan.
- **Kunci dengan `aria-disabled`, bukan `disabled`,** supaya fokus keyboard tidak hilang. Periksa `playing` di dalam `onClick`.
- **Animasi** ditulis di dalam `@media (prefers-reduced-motion: no-preference)`. Tanpa animasi, permainan harus tetap jelas.
- **Tombol tidak bergoyang terus-menerus.** Itu mengganggu anak dan membuat tes gagal mengetuk.
- **Arti tidak boleh hanya lewat warna.** Tambahkan bentuk, angka, atau tanda.
- **Status cukup satu kalimat pendek** yang muat satu baris di layar 360 px, supaya adegan tidak bergeser.
- **HP pendek** (tinggi ≤ 700 px) diatur di `@media (max-height: 700px)` pada tiap berkas CSS.
- Satuan `cqh` tidak bekerja langsung di dalam panggung yang fleksibel. Pakai `SceneFit`.

## Memeriksa hasil

```bash
npm test                # aturan, level, narasi
npx tsc --noEmit
npx eslint src tests
npm run validate:levels
npx playwright test     # semua dunia di browser
```

Tes browser per dunia ada di `tests/e2e/worlds-scene.spec.ts`, `balance-scene.spec.ts`, `bridge-scene.spec.ts`, dan `target-scene.spec.ts`. `kiko-walkthrough.spec.ts` memainkan panduan Level 1 di semua dunia. Playwright menganggap `aria-disabled` sebagai terkunci: `click()` menunggu sampai terbuka, tetapi `press()` tidak.

Tes tidak menilai keindahan. Setelah mengubah tampilan, lihat sendiri fase biasa, salah, berhasil, dan bintang pada 390 × 844, 360 × 640, 320 × 568, dan layar lebar. Untuk membuka level mana pun secara lokal, isi `localStorage` `logika_anak_progress_v1` dengan `{"completed":{"maze":[1,2,3]}}` dan `logika_age_group_v1` dengan `5-6`, `7-8`, atau `9+`; level di atas 5 terkunci tanpa akun berbayar, jadi tes memalsukan jawaban `/api/entitlements/me`.
