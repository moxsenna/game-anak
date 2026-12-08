"use client";

import { useState, type FormEvent } from "react";
import { ModalDialog, TactileButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

function getAuthErrorMessage(error: { status: number; message?: string }, fallback: string) {
  if (error.status === 429) return "Terlalu banyak percobaan. Tunggu sebentar, lalu coba lagi.";
  if (error.status >= 500) return "Layanan akun sedang bermasalah. Coba lagi sebentar.";
  return error.message || fallback;
}

export interface ParentAuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: (password: string) => void | Promise<string | void>;
  onBack?: () => void;
  subtitle?: string;
  loginOnly?: boolean;
  resetHref?: string;
}

export function ParentAuthModal({
  open,
  onClose,
  onAuthenticated,
  onBack,
  loginOnly = false,
  resetHref = "/reset-password",
  subtitle = "Masuk atau daftar akun orang tua untuk menyimpan progres & membuka akses penuh.",
}: ParentAuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isSubmitting) return;
    setError(null);
    setIsSubmitting(true);

    try {
      if (!signedIn) {
        const credentials = { email: email.trim(), password };
        const result = mode === "register"
          ? await authClient.signUp.email({ ...credentials, name: name.trim() || "Orang Tua" })
          : await authClient.signIn.email(credentials);
        if (result.error) {
          setError(getAuthErrorMessage(result.error, mode === "register" ? "Gagal mendaftar akun." : "Email atau kata sandi salah."));
          return;
        }
        setSignedIn(true);
        window.dispatchEvent(new Event("logiko:progress-sync"));
      }
      const accessError = await onAuthenticated(password);
      if (accessError) setError(accessError);
    } catch {
      setError("Terjadi gangguan jaringan. Coba lagi ya.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      align="left"
      title={signedIn ? "Periksa akses akun" : mode === "login" ? "Masuk Akun Orang Tua" : "Daftar Akun Baru"}
      subtitle={signedIn ? "Kami memeriksa apakah akun ini sudah memiliki akses." : subtitle}
    >
      {!signedIn && !loginOnly && (
        <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1">
          <button
            type="button"
            disabled={isSubmitting}
            aria-pressed={mode === "login"}
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={[
              "min-h-10 cursor-pointer rounded-xl py-1.5 text-sm font-bold transition-colors",
              mode === "login"
                ? "bg-white text-[var(--primary-dark)] shadow-xs"
                : "text-[var(--muted)]",
            ].join(" ")}
          >
            Masuk
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            aria-pressed={mode === "register"}
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={[
              "min-h-10 cursor-pointer rounded-xl py-1.5 text-sm font-bold transition-colors",
              mode === "register"
                ? "bg-white text-[var(--primary-dark)] shadow-xs"
                : "text-[var(--muted)]",
            ].join(" ")}
          >
            Daftar Baru
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3 text-left">
        {!signedIn && (
          <fieldset disabled={isSubmitting} className="space-y-3">
            {mode === "register" ? (
              <div>
                <label
                  htmlFor="parent-name"
                  className="mb-1 block text-xs font-extrabold text-[var(--text)]"
                >
                  Nama Orang Tua
                </label>
                <input
                  id="parent-name" name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Bunda Rina"
                  className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
                />
              </div>
            ) : null}

            <div>
              <label
                htmlFor="parent-email"
                className="mb-1 block text-xs font-extrabold text-[var(--text)]"
              >
                Email
              </label>
              <input
                id="parent-email" name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@contoh.com"
                className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="parent-password"
                className="mb-1 block text-xs font-extrabold text-[var(--text)]"
              >
                Kata Sandi
              </label>
              <input
                id="parent-password" name="password"
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={mode === "register" ? 8 : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
              />
            </div>
          </fieldset>
        )}

        {error ? (
          <p role="alert" className="text-xs font-extrabold text-rose-700">
            {error}
          </p>
        ) : null}

        <TactileButton
          type="submit"
          variant="primary"
          fullWidth
          disabled={isSubmitting}
        >
          {isSubmitting
            ? signedIn ? "Memeriksa akses…" : "Memproses…"
            : signedIn ? "Periksa lagi"
              : mode === "login"
              ? "Masuk & Lanjutkan"
              : "Daftar & Lanjutkan"}
        </TactileButton>
      </form>
      {!signedIn && mode === "login" && (
        <a className="mt-2 inline-flex min-h-11 items-center text-sm font-bold underline" href={resetHref}>Lupa kata sandi?</a>
      )}
      {onBack && (
        <button type="button" onClick={onBack} disabled={isSubmitting} className="mt-2 min-h-11 w-full cursor-pointer rounded-lg text-center text-sm font-bold text-emerald-900 underline underline-offset-3 hover:bg-emerald-50 disabled:opacity-50">
          Kembali ke pilihan paket
        </button>
      )}
    </ModalDialog>
  );
}
