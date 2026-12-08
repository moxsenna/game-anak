import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdminSession } from "@/lib/admin-auth";
import { LoginForm, SignOutButton } from "../auth-controls";
import styles from "../admin.module.css";

export default async function AdminLoginPage() {
  const { isAdmin, user, configured } = await getAdminSession();
  if (isAdmin) redirect("/admin");

  return (
    <main className={styles.login}>
      <section className={styles.loginPanel} aria-labelledby="admin-login-heading">
        <Image src="/images/logiko-logo.svg" alt="Logiko" width={128} height={52} className={styles.brandLogo} priority />
        <h1 id="admin-login-heading">{user ? "Akses admin diperlukan" : "Masuk ke panel admin"}</h1>
        {!configured ? (
          <p>Akses admin belum dikonfigurasi. Hubungi pengelola Logiko untuk mengaktifkannya.</p>
        ) : user ? (
          <>
            <p>Akun <strong>{user.email}</strong> belum memiliki akses ke panel ini.</p>
            <SignOutButton label="Ganti akun" />
          </>
        ) : (
          <>
            <p>Gunakan akun Logiko yang telah diberi akses admin.</p>
            <LoginForm />
          </>
        )}
        <Link href="/" className={styles.backLink}>Kembali ke Logiko</Link>
      </section>
    </main>
  );
}
