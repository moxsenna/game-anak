"use client";

import { useState, type FormEvent } from "react";
import { authClient } from "@/lib/auth-client";
import styles from "./admin.module.css";

export function LoginForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      const result = await authClient.signIn.email({
        email: String(fields.get("email")).trim(),
        password: String(fields.get("password")),
      });
      if (result.error) {
        setError(result.error.status === 429
          ? "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi."
          : "Gagal masuk. Periksa email dan kata sandi Anda.");
        return;
      }
      window.location.replace("/admin");
    } catch {
      setError("Terjadi gangguan jaringan. Coba lagi.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form method="post" onSubmit={signIn} className={styles.form}>
      <fieldset disabled={pending} className={styles.formFields}>
        <label className={styles.field}>
          Email
          <input name="email" type="email" autoComplete="username" required />
        </label>
        <label className={styles.field}>
          Kata sandi
          <input name="password" type="password" autoComplete="current-password" required />
        </label>
        <button className={styles.primaryButton} type="submit">{pending ? "Sedang masuk…" : "Masuk"}</button>
      </fieldset>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
    </form>
  );
}

export function SignOutButton({ label = "Keluar" }: { label?: string }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function signOut() {
    setPending(true);
    setError("");
    try {
      const result = await authClient.signOut();
      if (result.error) throw new Error("Sign out failed");
      window.location.replace("/admin/login");
    } catch {
      setError("Gagal keluar. Coba lagi.");
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" className={styles.secondaryButton} disabled={pending} onClick={signOut}>
        {pending ? "Sedang keluar…" : label}
      </button>
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
    </div>
  );
}
