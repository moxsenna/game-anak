import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto my-auto w-full max-w-md p-5 text-center">
      <section className="space-y-4 rounded-3xl bg-white p-6">
        <h1 className="font-display text-3xl font-bold">Halaman ini tidak tersedia</h1>
        <p>Yuk, pilih dunia lain untuk bermain bersama Kiko.</p>
        <Link href="/play" className="inline-flex min-h-12 items-center rounded-xl bg-amber-300 px-5 font-bold text-amber-950">Kembali ke menu bermain</Link>
      </section>
    </main>
  );
}
