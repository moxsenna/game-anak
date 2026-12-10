import Link from "next/link";

export default function GameUnavailable() {
  return (
    <main id="game-content" tabIndex={-1} className="mx-auto mt-8 w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-6">
      <h1 className="text-2xl font-semibold">Game tidak tersedia</h1>
      <p className="mt-2">Pilih dunia lain untuk lanjut bermain bersama Kiko.</p>
      <Link href="/play" className="mt-4 inline-flex min-h-11 items-center font-extrabold text-emerald-900 underline">
        Kembali ke daftar game
      </Link>
    </main>
  );
}
