# Integrasi Pembayaran QRIS via AppVibe PayCore

Dokumen ini mencatat integrasi server-to-server antara **Petualangan Logika** dan **AppVibe PayCore** (`D:\Coding\paycore`).

---

## 1. Alur Pembayaran QRIS

1. Setelah orang tua masuk, klien mengirim `planType` (`lifetime_49k` atau `monthly_40k`) ke `POST /api/checkout` bersama salah satu konfirmasi berikut.
   - `parentProof` dari `POST /api/checkout/authorization`. Endpoint tersebut memeriksa kata sandi akun dan menerbitkan konfirmasi yang terikat ke sesi selama 5 menit.
   - `parentPin` untuk akun yang masih masuk. `GET /api/checkout/authorization` mengembalikan status PIN. Untuk membuat atau mengatur ulang PIN, kirim `newPin` bersama kata sandi. Lima percobaan PIN yang salah mengunci percobaan selama 15 menit.
2. Server membuat baris `payment_orders` berstatus `pending` dengan `external_order_id` (`logika-<uuid>`) dan harga resmi dari katalog server ([paycore.ts](../src/lib/paycore.ts)):
   - `lifetime_49k` → `49000` IDR (`logika_lifetime_49k`)
   - `monthly_40k` → `40000` IDR (`logika_monthly_40k`)
3. Server menandatangani permintaan `POST /v1/orders` ke PayCore menggunakan Web Crypto HMAC-SHA256 dan `PAYCORE_QRIS_METHOD` (default `NQ` — QRIS Nobu), lalu mengembalikan `checkoutUrl` ke klien.
4. Setelah user membayar QRIS di halaman checkout, Duitku mengirim callback ke PayCore, lalu PayCore mengirim event bertanda tangan `payment.succeeded` ke `POST /api/webhooks/paycore`.
5. [route.ts](../src/app/api/webhooks/paycore/route.ts) memverifikasi `X-PayCore-Event-Timestamp` (±5 menit) dan `X-PayCore-Event-Signature` dengan `PAYCORE_WEBHOOK_SECRET`, melakukan deduplikasi atomik di tabel `processed_payment_events` (`event_id` & `order_id`), memperbarui `payment_orders.status = "paid"`, dan mengaktifkan `entitlements` (`paymentProviderRef = "paycore:<order_id>"`).
6. Halaman [/payment/return](../src/app/payment/return/page.tsx) memeriksa `GET /api/payments/orders/[orderId]` dengan sesi akun orang tua. Jika pesanan PayCore masih menunggu selama 15 detik, server dapat meminta status PayCore secara langsung. Pemeriksaan lanjutan dibatasi satu kali per pesanan setiap 15 detik. Server memverifikasi ID PayCore, ID pesanan lokal, nominal, mata uang, dan waktu pelunasan sebelum memperbarui status dan akses dalam satu operasi database. Pesanan manual tetap dikelola dari admin. Jika PayCore belum merespons, halaman tetap menampilkan status lokal.

Terapkan migrasi [`0003_parent_purchase_pin.sql`](../drizzle/0003_parent_purchase_pin.sql) sebelum menerapkan versi yang menggunakan PIN.

---

## 2. Data Onboarding untuk Didaftarkan di PayCore

| Field | Nilai Staging / Lokal | Nilai Produksi |
| --- | --- | --- |
| **App ID** (`X-PayCore-App`) | `logika-anak` | `logika-anak` |
| **PayCore Base URL** | `https://pay-staging.appvibe.biz.id` | `https://pay.appvibe.biz.id` |
| **Webhook URL** | `<STAGING_URL>/api/webhooks/paycore` | `<PROD_URL>/api/webhooks/paycore` |
| **Return URL** | `<STAGING_URL>/payment/return` | `<PROD_URL>/payment/return` |
| **Default QRIS Method (V2)** | `NQ` (atau `SQ` / `SP` / `GQ` sesuai aktivasi merchant) | Sesuai aktivasi merchant |
| **Product Keys** | `logika_lifetime_49k` (Rp49.000), `logika_monthly_40k` (Rp40.000) | Sama |

---

## 3. Environment Variables yang Harus Diisi

Lihat [.env.example](../.env.example). Secret berikut **wajib hanya berada di server** (`.env`, `.dev.vars`, dan `wrangler secret put`):

- `PAYCORE_BASE_URL`
- `PAYCORE_APP_ID`
- `PAYCORE_KEY_ID`
- `PAYCORE_APP_SECRET`
- `PAYCORE_WEBHOOK_SECRET`
- `PAYCORE_MERCHANT_PROFILE_ID`
- `PAYCORE_QRIS_METHOD`
