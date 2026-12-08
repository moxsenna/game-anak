"use client";

import { useActionState, type ReactNode } from "react";
import styles from "./admin.module.css";

type FormResult = { error?: string; message?: string };

export function AdminForm({ action, children, submit, secondary }: {
  action: (previous: FormResult, data: FormData) => Promise<FormResult>;
  children?: ReactNode;
  submit: string;
  secondary?: boolean;
}) {
  const [result, formAction, pending] = useActionState(action, {});

  return (
    <form action={formAction} className={styles.form}>
      <fieldset disabled={pending} className={styles.formFields}>
        {children}
        <button type="submit" className={secondary ? styles.secondaryButton : styles.primaryButton}>
          {pending ? "Memproses…" : submit}
        </button>
      </fieldset>
      <div role={result.error ? "alert" : "status"} aria-atomic="true">
        {result.error ? <p className={styles.error}>{result.error}</p> : null}
        {result.message ? <p className={styles.success}>{result.message}</p> : null}
      </div>
    </form>
  );
}
