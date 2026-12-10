import { GameAssetIcon } from "@/components/game/assets";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { SignOutButton } from "./auth-controls";
import styles from "./admin.module.css";

const sections = [
  { id: "overview", label: "Ringkasan", href: "/admin" },
  { id: "users", label: "Pengguna", href: "/admin/users" },
  { id: "games", label: "Game", href: "/admin/games" },
  { id: "payments", label: "Pembayaran", href: "/admin/payments" },
] as const;

export function Panel({ active, admin, title, description, back, children }: {
  active: (typeof sections)[number]["id"];
  admin: { name: string; email: string };
  title: string;
  description: string;
  back?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href="#admin-main">Ke konten utama</a>
      <aside className={styles.sidebar}>
        <Link href="/admin" className={styles.brand} aria-label="Ringkasan Admin Logiko">
          <Image src="/images/logiko-logo.svg" alt="" width={106} height={45} className={styles.brandLogo} />
          <span>Admin</span>
        </Link>
        <nav className={styles.nav} aria-label="Panel admin">
          {sections.map((section) => (
            <Link href={section.href} key={section.id} aria-current={section.id === active ? "page" : undefined}>
              {section.label}
            </Link>
          ))}
        </nav>
        <Link className={styles.publicLink} href="/play">Buka Logiko <GameAssetIcon token="↗" /></Link>
      </aside>
      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <div className={styles.identity}>
            <span className={styles.avatar} aria-hidden="true">{initial(admin.name)}</span>
            <strong>{admin.name}</strong>
          </div>
          <SignOutButton />
        </header>
        <main className={styles.content} id="admin-main">
          {back ? <Link className={styles.backLink} href={back.href}><span aria-hidden="true">← </span>{back.label}</Link> : null}
          <header className={styles.pageHeading}>
            <h1>{title}</h1>
            <p>{description}</p>
          </header>
          {children}
        </main>
      </div>
    </div>
  );
}

export function Status({ positive, children }: { positive?: boolean; children: ReactNode }) {
  return <span className={positive ? styles.positiveStatus : styles.neutralStatus}>{children}</span>;
}

export function initial(name: string) {
  return (Array.from(name.trim())[0] ?? "?").toLocaleUpperCase("id-ID");
}
