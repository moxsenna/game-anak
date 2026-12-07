"use client";

import { useState, type FormEvent } from "react";
import { ModalDialog, TactileButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";

export interface ParentAuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthenticated: () => void;
  subtitle?: string;
}

export function ParentAuthModal({
  open,
  onClose,
  onAuthenticated,
  subtitle = "Masuk atau daftar akun orang tua untuk menyimpan progres & membuka akses penuh.",
}: ParentAuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === "register") {
        const result = await authClient.signUp.email({
          name: name.trim() || "Orang Tua",
          email: email.trim(),
          password,
        });
        if (result.error) {
          setError(result.error.message || "Gagal mendaftar akun.");
          return;
        }
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
        });
        if (result.error) {
          setError(result.error.message || "Email atau kata sandi salah.");
          return;
        }
      }

      onAuthenticated();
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
      bannerText="AKUN ORANG TUA"
      bannerTone="indigo"
      title={mode === "login" ? "Masuk Akun Orang Tua" : "Daftar Akun Baru"}
      subtitle={subtitle}
    >
      <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-200 bg-slate-100 p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={[
            "font-display cursor-pointer rounded-xl py-1.5 text-xs font-bold transition-colors",
            mode === "login"
              ? "bg-white text-[var(--primary-dark)] shadow-xs"
              : "text-[var(--muted)]",
          ].join(" ")}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={[
            "font-display cursor-pointer rounded-xl py-1.5 text-xs font-bold transition-colors",
            mode === "register"
              ? "bg-white text-[var(--primary-dark)] shadow-xs"
              : "text-[var(--muted)]",
          ].join(" ")}
        >
          Daftar Baru
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 text-left">
        {mode === "register" ? (
          <div>
            <label
              htmlFor="parent-name"
              className="mb-1 block text-xs font-extrabold text-[var(--text)]"
            >
              Nama Orang Tua
            </label>
            <input
              id="parent-name"
              type="text"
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
            id="parent-email"
            type="email"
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
            id="parent-password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimal 8 karakter"
            className="w-full rounded-xl border-2 border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[var(--text)] focus:border-[var(--primary)] focus:outline-none"
          />
        </div>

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
            ? "Memproses..."
            : mode === "login"
              ? "Masuk & Lanjutkan"
              : "Daftar & Lanjutkan"}
        </TactileButton>
      </form>
    </ModalDialog>
  );
}
