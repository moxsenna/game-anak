import { PolicyPage } from "@/components/marketing/parent-page";

export const metadata = { title: "Ketentuan Penggunaan" };

export default function TermsPage() {
  return (
    <PolicyPage title="Ketentuan Penggunaan">
      <p>Logiko menyediakan permainan logika dan matematika untuk anak dengan pendampingan orang tua atau wali. Orang tua atau wali mengelola akun dan melakukan pembelian.</p>
      <h2>Paket dan pembayaran</h2>
      <p>Lima level pertama di setiap dunia tersedia gratis. Paket berbayar membuka level berikutnya pada akun orang tua sesuai paket yang dipilih. Paket bulanan berlaku 30 hari setelah pembayaran dikonfirmasi dan tidak diperpanjang otomatis. Paket akses selamanya dibayar sekali.</p>
      <p>Harga ditampilkan dalam rupiah sebelum pembayaran QRIS. Akses diaktifkan setelah pembayaran terkonfirmasi. Jika sudah membayar dan akses belum terbuka, hubungi <a href="/support">Bantuan</a> dengan referensi pesanan.</p>
      <p>Pembelian pertama tiap akun orang tua dilindungi garansi 7 hari. Syarat dan caranya ada di <a href="/refund">Pengembalian Dana</a>.</p>
      <p>Ketentuan ini berlaku bersama <a href="/privacy">Kebijakan Privasi</a> dan <a href="/refund">Kebijakan Pengembalian Dana</a>. Hak konsumen mengikuti ketentuan yang berlaku.</p>
    </PolicyPage>
  );
}
