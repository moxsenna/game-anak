# Audit Kesiapan Produksi & Siap Jual — Petualangan Logika

Tanggal audit: 7 Desember 2026  
Cakupan: Evaluasi kode aktif pada repositori `d:\Coding\Game Anak` terhadap target rilis produksi PWA di Cloudflare Workers dan komersialisasi untuk orang tua Indonesia.

---

## 1. Ringkasan Kondisi Saat Ini

Fondasi teknis inti dan pengalaman bermain dasar sudah terbentuk:

- **Framework & Deploy Target:** Next.js `16.5.0`, React `19.3.1`, `@opennextjs/cloudflare` (`^1.20.20`), `wrangler` (`^4.171.0`), [next.config.ts](../next.config.ts), [open-next.config.ts](../open-next.config.ts), dan [wrangler.jsonc](../wrangler.jsonc).
- **Database & Skema Awal:** Drizzle ORM (`^0.45.4`) + `@neondatabase/serverless` (`^1.2.2`) dengan [schema.ts](../src/db/schema.ts) (`user`, `session`, `account`, `verification`, `child_profiles`, `entitlements`, `level_progress`) yang sudah di-push ke Neon.
- **Autentikasi Dasar:** Better Auth (`^1.7.29`) di [auth.ts](../src/lib/auth.ts) dan handler [route.ts](../src/app/api/auth/%5B...all%5D/route.ts) dengan `emailAndPassword` serta header IP `cf-connecting-ip`.
- **Konten Permainan Saat Ini:** **30 level demo gratis** (`free: true`) di 6 dunia:
  - `Timbangan Ajaib` (`/play/balance`): 5 level ([levels.ts](../src/data/levels.ts))
  - `Jembatan Pola` (`/play/pattern`): 5 level ([levels.ts](../src/data/levels.ts))
  - `Target Angka` (`/play/target`): 5 level ([levels.ts](../src/data/levels.ts))
  - `Jejak Kiko` (`/play/maze`): 5 level ([logic-levels.ts](../src/data/logic-levels.ts))
  - `Gudang Bentuk` (`/play/sorting`): 5 level ([logic-levels.ts](../src/data/logic-levels.ts))
  - `Urutan Cerita` (`/play/story`): 5 level ([logic-levels.ts](../src/data/logic-levels.ts))
- **PWA, Audio, & UI:** Manifest di [manifest.ts](../src/app/manifest.ts), Service Worker offline di [sw.js](../public/sw.js), audio BGM terkompres (~610 KB/track) + suara Kiko + *auto-ducking* di [use-game-audio.ts](../src/hooks/use-game-audio.ts), serta galeri komponen di `/preview` dan `/preview/komponen`.

**Kesimpulan Status:** Proyek saat ini berada pada tahap **prototipe fungsional / demo interaktif**, **belum siap jual dan belum siap rilis produksi**.

---

## 2. Temuan Gap Kritis (Prioritas P0 — Blocker Rilis & Penjualan)

### 2.1 Monetisasi, Paywall, & Payment Gateway (Terpasang — Menunggu Kredensial Staging PayCore)
- **Status Terbaru:**
  - Backend integrasi **AppVibe PayCore QRIS** sudah terpasang di [paycore.ts](../src/lib/paycore.ts), `/api/checkout`, `/api/webhooks/paycore`, `/api/payments/orders/[orderId]`, `/api/entitlements/me`, dan `/payment/return` (lihat [integrasi-paycore.md](./integrasi-paycore.md)).
  - Seluruh runner permainan (`balance-game-runner.tsx`, `pattern-game-runner.tsx`, `target-game-runner.tsx`, `logic-game-runner.tsx`) dan [home-hub.tsx](../src/components/game/home-hub.tsx) sudah terhubung ke [use-entitlements.ts](../src/hooks/use-entitlements.ts) dan [paid-unlock-flow.tsx](../src/components/game/paid-unlock-flow.tsx) (`ParentalGateModal` → `ParentAuthModal` → `PaywallModal`).
- **Yang Masih Tersisa:**
  - Daftarkan kredensial onboarding PayCore (`PAYCORE_KEY_ID`, `PAYCORE_APP_SECRET`, `PAYCORE_WEBHOOK_SECRET`) dan uji transaksi E2E di staging PayCore (`https://pay-staging.appvibe.biz.id`).

### 2.2 Autentikasi Orang Tua & Manajemen Profil Anak (Terpasang Dasar)
- **Status Terbaru:**
  - [auth.ts](../src/lib/auth.ts) sudah dikonfigurasi dengan `baseURL`, `secret`, dan `trustedOrigins`.
  - [parent-auth-modal.tsx](../src/components/game/parent-auth-modal.tsx) menghubungkan UI daftar/masuk Better Auth (`authClient`) di balik `ParentalGateModal`.
  - Endpoint `/api/profiles` ([route.ts](../src/app/api/profiles/route.ts)) sudah tersedia untuk manajemen `child_profiles` (maks 3 profil/akun).
- **Yang Masih Tersisa:**
  - Tambah UI pemilih/ganti profil anak di beranda serta alur lupa kata sandi.

### 2.3 Sinkronisasi Progres Lintas Perangkat (Terpasang)
- **Status Terbaru:**
  - `gameModuleEnum` di [schema.ts](../src/db/schema.ts) mencakup seluruh 6 modul (`balance`, `pattern`, `target`, `maze`, `sorting`, `story`) beserta `payment_orders` dan `processed_payment_events`, dengan migrasi [0000_ordinary_riptide.sql](../drizzle/0000_ordinary_riptide.sql) yang sudah diterapkan ke Neon.
  - Endpoint `/api/progress/sync` ([route.ts](../src/app/api/progress/sync/route.ts)) dan [use-local-progress.ts](../src/hooks/use-local-progress.ts) melakukan penyimpanan *offline-first* di `localStorage` dan sinkronisasi otomatis ke Neon Postgres saat login & online.

### 2.4 Cakupan Konten Level & Navigasi Bab (Terpasang — 1.200 Level)
- **Status Terbaru:**
  - Tersedia **1.200 level** (200 level × 6 modul di `src/data/levels/*.ts`, Level 1–5 gratis, Level 6–200 terkunci paywall) beserta pengelompokan bab di [level-stepper.tsx](../src/components/game/level-stepper.tsx).
  - Skrip validator `pnpm run validate:levels` ([validate-levels.ts](../scripts/validate-levels.ts)) memvalidasi seluruh 1.200 level.

### 2.5 Build & Deploy Cloudflare Workers (`@opennextjs/cloudflare`)
- **Status Terbaru:**
  - Skrip `build:cf`, `preview:cf`, dan `deploy:cf` sudah ditambahkan di [package.json](../package.json).
  - `cacheComponents` & `partialPrefetching` sudah dihapus dari [next.config.ts](../next.config.ts) agar kompatibel dengan OpenNext Cloudflare.
- **Catatan Lingkungan Windows:**
  - Saat diuji di Windows tanpa Developer Mode, `opennextjs-cloudflare build` berhenti pada tahap *symlink* `.open-next` (`EPERM: operation not permitted, symlink`). Jalankan `pnpm run build:cf` dan `deploy:cf` di **WSL2 / Linux CI (GitHub Actions)** atau aktifkan **Windows Developer Mode**, serta set secret produksi via `wrangler secret put`.

---

## 3. Gap Penting Sebelum Iklan & Komersialisasi (Prioritas P1)

### 3.1 Kepatuhan Hukum, Privasi Anak, & Dokumen Legal

- Halaman [privasi](../src/app/privacy/page.tsx), [ketentuan](../src/app/terms/page.tsx), [pengembalian dana](../src/app/refund/page.tsx), dan [bantuan](../src/app/support/page.tsx) tersedia dan ditautkan dari halaman penawaran serta checkout. Atur `LOGIKO_OPERATOR_NAME` dan minimal satu kanal aktif melalui `LOGIKO_SUPPORT_EMAIL` atau `LOGIKO_SUPPORT_WHATSAPP`.
- Persetujuan orang tua untuk sinkronisasi disimpan di akun dan dapat ditarik di `/checkout`. Pembuatan profil dan sinkronisasi server memerlukan persetujuan. Progres lokal tetap tersedia. Akun lama dapat mengaktifkan kembali sinkronisasi melalui pengaturan orang tua.
- Sebelum rilis, finalisasi naskah legal dan proses operasional bersama penanggung jawab, termasuk verifikasi orang tua, penanganan hak data, retensi data, pengaduan, dan pengembalian dana. Verifikasi ketentuan yang berlaku untuk jenis layanan ini. [UU Pelindungan Data Pribadi](https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/undangundang%2Bnomor%2B27%2Btahun%2B2022) · [PP 17/2025](https://peraturan.bpk.go.id/Details/316698/pp-no-17-tahun-2025) · [PP 80/2019](https://peraturan.bpk.go.id/Download/117172/PP%20Nomor%2080%20Tahun%202019.pdf)

### 3.2 Pemisahan Halaman Penjualan, Meta Pixel, & Meta CAPI

- Halaman `/` dan `/checkout` ditujukan kepada orang tua. Hub anak dan titik mulai PWA berada di `/play`. Alur unlock dari permainan tetap tersedia bagi orang tua.
- Meta Pixel hanya bisa dimuat di `/` dan `/checkout` setelah pengguna memilih ikut serta. Navigasi dari halaman tersebut membuka dokumen baru agar skrip Pixel tidak terbawa ke permainan. Persetujuan pengukuran bersifat opsional dan berlaku untuk halaman saat ini.
- Event `Purchase` menggunakan nominal dan mata uang pesanan lokal setelah webhook PayCore bertanda tangan cocok dengan pesanan dan fulfillment selesai. CAPI menggunakan ID pesanan sebagai `event_id`. Jika pengiriman gagal, Worker mencatat kegagalan dan pengiriman dapat dicoba lagi saat webhook dikirim ulang. Status pembayaran dan akses tetap mengikuti hasil fulfillment.
- Atur `META_PIXEL_ID`, `META_CAPI_ACCESS_TOKEN`, `META_GRAPH_API_VERSION`, dan `BETTER_AUTH_URL` HTTPS. Gunakan dataset uji atau `META_TEST_EVENT_CODE` di staging dan verifikasi `Purchase` melalui Meta Test Events. [Parameter Meta CAPI](https://developers.facebook.com/docs/marketing-api/conversions-api/parameters/)

### 3.3 Kelengkapan Offline PWA & Kebersihan Aset Produksi

- Service worker memuat hub `/play`, enam halaman dunia, serta JS dan CSS yang dirujuk HTML. Cache navigasi dibatasi ke area permainan dan fallback offline. Level demo tersedia setelah pemasangan cache selesai. Pembelian dan pemeriksaan akses berbayar memerlukan koneksi.
- PNG sumber dipindahkan ke [direktori desain](../design/mascots). Aset WebP dan GIF yang digunakan aplikasi tetap berada di `public/mascots`.
- `/preview` dan `/preview/komponen` mengembalikan 404 pada build produksi. Kedua rute tersedia saat pengembangan.

### 3.4 Pengujian Otomatis, Validasi API, & Observability

- Gunakan `pnpm test` untuk unit test, `pnpm run validate:levels` untuk validator 1.200 level, dan `pnpm run test:e2e` untuk Playwright di build produksi. Pasang Chromium dengan `pnpm exec playwright install chromium` atau set `PLAYWRIGHT_CHANNEL=chrome` jika Chrome sudah terpasang. Playwright mensimulasikan login, checkout, dan status transaksi.
- `GET /api/health` memeriksa konektivitas database serta mengembalikan 503 saat database tidak tersedia. Workers Observability mengumpulkan log terstruktur. Binding Cloudflare membatasi POST autentikasi (15/menit per IP) dan checkout (5/menit per akun) di setiap lokasi Cloudflare.
- [Migrasi P1](../drizzle/0001_p1_production_readiness.sql) menambah kolom persetujuan dan status CAPI. Periksa riwayat migrasi staging dan terapkan migrasi ini sebelum menguji alur lengkap. Verifikasi batas permintaan, kesehatan database, pengiriman Meta, transaksi QRIS sandbox, dan PWA di perangkat target sebelum rilis.
- Build produksi Next.js, lint, pemeriksaan migrasi Drizzle, validator 1.200 level, 15 unit test, dan enam skenario Playwright lulus. Build OpenNext berhasil di Ubuntu 24.04 melalui WSL dan menghasilkan `.open-next/worker.js`. Build native Windows berhenti saat membuat symlink (`EPERM`).

---

## 4. Peningkatan Jangka Panjang (Prioritas P2 — Pasca Rilis Awal)

1. **Dasbor Perkembangan Anak untuk Orang Tua:** Ringkasan bintang, akurasi percobaan pertama, dan modul favorit per profil anak.
2. **Audio & Voice Line Lengkap:** Tambahkan voice feedback yang spesifik untuk `Jejak Kiko`, `Gudang Bentuk`, dan `Urutan Cerita`.
3. **Pemulihan Pembelian & Multi-Perangkat:** Halaman *Restore Purchase* berbasis akun Better Auth orang tua.
4. **Ekspansi Konten 200 Level/Mode:** Lanjutkan bertahap dari MVP berbayar menuju target penuh 1.200 level pada [desain-progresi-level.md](./desain-progresi-level.md).

---

## 5. Urutan Eksekusi yang Disarankan Menuju Rilis Siap Jual

| Fase | Fokus Utama | Kriteria Selesai |
| --- | --- | --- |
| **Fase 1: Infrastruktur & Skema** | Perbaiki `gameModuleEnum`, generate migrasi Drizzle, uji `opennextjs-cloudflare build` & `wrangler dev`. | Worker berjalan di `workerd` lokal tanpa error koneksi Neon & Better Auth. |
| **Fase 2: Akun, Sync & Paywall** | Bangun UI Auth Orang Tua, profil anak, `/api/progress/sync`, integrasi Midtrans/Xendit/Mayar + webhook, dan kunci Level 6+. | Pembayaran uji (QRIS sandbox) mengubah status `entitlements` di Neon dan membuka level terkunci lintas perangkat. |
| **Fase 3: Konten MVP Berbayar** | Tambah level terkurasi (minimal 15–25 level/modul), pemilih bab/level, dan validator soal otomatis. | Minimal 90–150 level tervalidasi dapat dimainkan mulus di HP. |
| **Fase 4: Kepatuhan, PWA & Launch** | Tambah `/privacy`, `/terms`, halaman support, Meta Pixel/CAPI di funnel orang tua, bersihkan `.png` duplikat, precache `/play/*`, jalankan E2E + Lighthouse PWA. | Siap deploy ke Cloudflare Workers produksi & siap dijalankan iklan akuisisi. |
