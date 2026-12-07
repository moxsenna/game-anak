import { connection } from "next/server";
import { PolicyPage } from "@/components/marketing/parent-page";

export const metadata = { title: "Bantuan Orang Tua" };

export default async function SupportPage() {
  await connection();
  const email = process.env.LOGIKO_SUPPORT_EMAIL?.trim();
  const whatsapp = process.env.LOGIKO_SUPPORT_WHATSAPP?.trim();
  const emailLink = email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "mailto:" + email : null;
  const whatsappLink = whatsapp && /^62\d{7,13}$/.test(whatsapp) ? "https://wa.me/" + whatsapp : null;

  return (
    <PolicyPage title="Bantuan Orang Tua">
      {emailLink && <p>Email <a href={emailLink}>{email}</a></p>}
      {whatsappLink && <p><a href={whatsappLink}>Hubungi melalui WhatsApp</a></p>}
      {!emailLink && !whatsappLink && <p>Kanal bantuan Logiko sedang disiapkan.</p>}
      <p>Untuk kendala pembayaran, sebutkan email akun orang tua dan referensi pesanan. Hindari menyertakan kata sandi, PIN, kode OTP, atau data anak.</p>
    </PolicyPage>
  );
}
