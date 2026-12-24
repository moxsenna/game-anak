import { PolicyPage } from "@/components/marketing/parent-page";

export const metadata = { title: "Pengembalian Dana" };

export default function RefundPage() {
  return (
    <PolicyPage title="Pengembalian Dana">
      <h2>Garansi 7 hari: anak tidak suka, uang kembali</h2>
      <p>Kalau anak ternyata tidak suka Logiko, ajukan pengembalian dana melalui <a href="/support">Bantuan</a> paling lambat 7 hari setelah pembayaran dikonfirmasi. Anda tidak perlu menjelaskan alasannya. Garansi berlaku untuk pembelian pertama tiap akun orang tua, baik paket 30 hari maupun akses selamanya. Dana dikembalikan penuh dan akses berbayar pada akun itu ditutup. Level gratis tetap bisa dimainkan.</p>
      <h2>Kendala pembayaran atau akses</h2>
      <p>Ajukan permintaan melalui <a href="/support">Bantuan</a> kapan saja jika terjadi pembayaran ganda, akses tidak aktif setelah pembayaran berhasil, atau layanan berbeda dari paket yang ditawarkan.</p>
      <p>Sertakan email akun orang tua, referensi pesanan, tanggal transaksi, dan kendala yang dialami. Tim Logiko menggunakan informasi ini untuk memeriksa status pembayaran, memperbaiki akses jika memungkinkan, dan menindaklanjuti pengembalian dana sesuai hasil pemeriksaan dan hak konsumen yang berlaku.</p>
    </PolicyPage>
  );
}
