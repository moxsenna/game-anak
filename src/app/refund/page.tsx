import { PolicyPage } from "@/components/marketing/parent-page";

export const metadata = { title: "Pengembalian Dana" };

export default function RefundPage() {
  return (
    <PolicyPage title="Pengembalian Dana">
      <p>Ajukan permintaan melalui <a href="/support">Bantuan</a> jika terjadi pembayaran ganda, akses tidak aktif setelah pembayaran berhasil, atau layanan berbeda dari paket yang ditawarkan.</p>
      <p>Sertakan email akun orang tua, referensi pesanan, tanggal transaksi, dan kendala yang dialami. Tim Logiko menggunakan informasi ini untuk memeriksa status pembayaran, memperbaiki akses jika memungkinkan, dan menindaklanjuti pengembalian dana sesuai hasil pemeriksaan dan hak konsumen yang berlaku.</p>
    </PolicyPage>
  );
}
