"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import { parentButton } from "@/components/marketing/parent-page";

export function PasswordResetForm({ token, expired, orderId }: { token?: string; expired: boolean; orderId?: string }) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const returnHref = orderId ? "/payment/return?external_order_id=" + encodeURIComponent(orderId) : "/checkout";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const redirectTo = new URL("/reset-password", window.location.origin);
    if (orderId) redirectTo.searchParams.set("pesanan", orderId);
    setBusy(true);
    setError("");
    try {
      const result = token
        ? await authClient.resetPassword({ token, newPassword: String(form.get("password")) })
        : await authClient.requestPasswordReset({ email: String(form.get("email")).trim(), redirectTo: redirectTo.href });
      if (result.error) {
        setError(token ? "Kata sandi belum diperbarui. Periksa tautan atau minta tautan baru." : "Tautan belum bisa diminta. Coba lagi sebentar.");
      } else {
        setDone(true);
      }
    } catch {
      setError("Koneksi terputus. Coba lagi setelah tersambung.");
    } finally {
      setBusy(false);
    }
  }

  const requestHref = orderId ? "/reset-password?pesanan=" + encodeURIComponent(orderId) : "/reset-password";
  if (done) return (
    <div className="space-y-4">
      <p role="status">{token ? "Kata sandi berhasil diperbarui." : "Jika alamat email itu terdaftar, kami akan mengirim tautan. Periksa juga folder spam."}</p>
      {token ? <a className={parentButton} href={returnHref}>Kembali untuk masuk</a> : null}
    </div>
  );

  return (
    <form className="space-y-4" onSubmit={submit}>
      {expired ? <p role="status">Tautan sudah kedaluwarsa. Minta tautan baru.</p> : null}
      <label className="block space-y-1 font-bold">
        <span>{token ? "Kata sandi baru" : "Email akun orang tua"}</span>
        {token ? (
          <input className="block min-h-11 w-full rounded-lg border p-2" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={128} required />
        ) : (
          <input className="block min-h-11 w-full rounded-lg border p-2" name="email" type="email" autoComplete="email" spellCheck={false} required />
        )}
      </label>
      {error ? <p role="alert">{error}</p> : null}
      <button className={parentButton} type="submit" disabled={busy}>{busy ? "Memproses…" : token ? "Simpan kata sandi" : "Kirim tautan"}</button>
      {token && error ? <a className="ml-3 underline" href={requestHref}>Minta tautan baru</a> : null}
    </form>
  );
}
