This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Mengubah level atau tampilan permainan

Baca [docs/panduan-adegan.md](docs/panduan-adegan.md). Isinya peta berkas tiap dunia, komponen dan aset bersama, cara menambah level, serta hal yang tidak boleh rusak.

## Aset pemasaran

Git LFS menyimpan media sumber dan hasil render dalam `design/`, `homepage-teaser/`, `promo-video/`, dan `promo-video-9x16/`. Jalankan `git lfs install` lalu `git lfs pull` jika Anda perlu mengerjakan materi pemasaran. CI aplikasi dapat memakai `GIT_LFS_SKIP_SMUDGE=1` karena semua aset runtime ada di `public/`.

## Metadata publik

Setel `NEXT_PUBLIC_SITE_URL` atau `BETTER_AUTH_URL` ke URL publik Logiko di environment build/CI. `metadataBase` memakai nilai tersebut saat build untuk menghasilkan `og:image` dan `twitter:image` pada halaman statis. Jika keduanya disetel, `BETTER_AUTH_URL` diprioritaskan, jadi gunakan domain produksi yang sama pada kedua variabel.

Di Cloudflare Workers, `robots.txt` dan `sitemap.xml` membaca environment pada setiap request dan memakai origin dari header request jika kedua variabel kosong atau tidak valid. Setel URL publik juga di runtime jika semua request harus memakai domain kanonis yang sama.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Main offline untuk akses berbayar

- Halaman, skrip, dan aset inti disimpan oleh [public/sw.js](public/sw.js) untuk semua pemain. Suara dan gambar lainnya diunduh oleh [src/lib/offline-pack.ts](src/lib/offline-pack.ts) setelah orang tua memilih "Unduh semua".
- `public/offline-pack.json` berisi daftar berkas beserta sidik isinya. `pnpm build` memperbaruinya. Setelah mengubah suara atau gambar cerita, jalankan `pnpm generate:offline` dan simpan hasilnya di Git. Perangkat hanya mengunduh berkas yang berubah.
- Perangkat dengan akses penuh membuka halaman permainan dari penyimpanannya dan memeriksa versi baru paling sering sekali sehari. Naikkan `CACHE_NAME` di `public/sw.js` pada rilis yang harus segera sampai ke semua pemain.
- Akses selamanya tidak kedaluwarsa selama perangkat offline. Pencabutan akses, perubahan publikasi, dan perubahan judul bisa baru terlihat setelah 24 jam di perangkat yang online.

## Panel admin Logiko

1. Terapkan migrasi Drizzle hingga `0005_garden_world` pada basis data lingkungan tujuan. Jika konfigurasi lokal tersimpan di `.env`, jalankan `node --env-file=.env node_modules/drizzle-kit/bin.cjs migrate`.
2. Masuk atau buat akun Logiko yang akan Anda gunakan sebagai admin. Ambil ID akun dari tabel `"user"` dengan `SELECT id FROM "user" WHERE email = 'email-akun-anda';`.
3. Isi `ADMIN_USER_IDS` pada lingkungan server dengan ID akun tersebut. Pisahkan beberapa ID dengan koma. Setelah server memuat konfigurasi baru, buka `/admin` dan masuk dengan akun Logiko tersebut.

Panel menyediakan pencarian akun, pengubahan nama, pencabutan sesi pemain, serta pengaturan judul, deskripsi, dan publikasi game bawaan. Perubahan publikasi berlaku pada katalog dan tautan bermain saat online. Perangkat yang sedang offline masih dapat memakai salinan game yang disimpan sebelumnya.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
