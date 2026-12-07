import { connection } from "next/server";
import { PolicyPage } from "@/components/marketing/parent-page";

export const metadata = { title: "Kebijakan Privasi" };

export default async function PrivacyPage() {
  await connection();
  const operator = process.env.LOGIKO_OPERATOR_NAME?.trim();
  return (
    <PolicyPage title="Kebijakan Privasi">
      <p>{operator || "Pengelola Logiko"} mengelola data layanan Logiko. Orang tua atau wali dapat menyampaikan permintaan terkait data pribadi melalui <a href="/support">Bantuan</a>.</p>
      <h2>Data akun, progres, dan pembayaran</h2>
      <p>Logiko menggunakan nama, email, dan kredensial akun orang tua untuk masuk dan mengelola akses. Progres bermain disimpan di perangkat. Sinkronisasi akun menyimpan progres dan dapat mencakup nama panggilan, usia, serta avatar profil anak. Sinkronisasi memerlukan persetujuan orang tua atau wali. Persetujuan dapat diberikan atau ditarik melalui <a href="/checkout">pengaturan orang tua</a>. Gunakan nama panggilan yang tidak mengungkap identitas lengkap anak.</p>
      <p>Cloudflare menyediakan infrastruktur, Neon menyimpan data akun dan progres, dan AppVibe PayCore menerima data kontak akun yang diperlukan untuk memproses pembayaran QRIS. Logiko menyimpan referensi pesanan, paket, nominal, dan status untuk mengaktifkan akses dan menangani keluhan.</p>
      <h2>Pengukuran iklan opsional</h2>
      <p>Dengan persetujuan orang tua atau wali, halaman penawaran dan pembelian dapat memuat Meta Pixel. Pembelian dengan persetujuan dapat mengirim hash email akun orang tua, informasi peramban, referensi acara, waktu, nominal, dan mata uang ke Meta. Halaman bermain bebas pelacakan iklan. Pengukuran ini tidak memakai profil atau progres anak. Hapus centang untuk menghentikan pengukuran di halaman tersebut.</p>
      <h2>Penyimpanan dan hak Anda</h2>
      <p>Data akun dan progres disimpan untuk menyediakan layanan. Catatan transaksi dapat dipertahankan sesuai kewajiban yang berlaku. Hubungi <a href="/support">Bantuan</a> untuk meminta akses, koreksi, penghapusan, atau penarikan persetujuan.</p>
    </PolicyPage>
  );
}
