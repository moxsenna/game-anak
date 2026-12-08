import { ParentPage } from "@/components/marketing/parent-page";
import { PasswordResetForm } from "./reset-form";

export const metadata = { title: "Atur ulang kata sandi", referrer: "no-referrer" as const };

export default async function ResetPasswordPage({ searchParams }: {
  searchParams: Promise<{ token?: string; error?: string; pesanan?: string }>;
}) {
  const { token, error, pesanan } = await searchParams;
  const available = Boolean(process.env.RESEND_API_KEY && process.env.LOGIKO_RESET_FROM);
  return (
    <ParentPage>
      <section className="mx-auto max-w-md space-y-4 rounded-3xl bg-white p-6">
        <h1 className="font-display text-3xl font-bold">Atur ulang kata sandi</h1>
        {available || typeof token === "string" ? (
          <PasswordResetForm token={typeof token === "string" ? token : undefined} expired={Boolean(error)} orderId={typeof pesanan === "string" ? pesanan : undefined} />
        ) : (
          <p>Layanan email pemulihan belum tersedia. Buka <a className="font-bold underline" href="/support">Bantuan Orang Tua</a> untuk melihat pilihan yang tersedia.</p>
        )}
      </section>
    </ParentPage>
  );
}
