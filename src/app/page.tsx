import { connection } from "next/server";
import { MetaConsent } from "@/components/marketing/meta-consent";
import { ParentPage, parentButton } from "@/components/marketing/parent-page";

export default async function HomePage() {
  await connection();
  return (
    <ParentPage>
      <section className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-[#194a36] px-6 py-10 text-white sm:px-10 md:grid-cols-[minmax(0,1fr)_260px] md:p-12">
        <div>
          <p className="mb-3 font-bold text-[#d8efbe]">Untuk anak usia 6–9 tahun</p>
          <h1 className="font-display max-w-2xl text-4xl leading-none font-semibold sm:text-6xl">Petualangan logika bersama Kiko</h1>
          <p className="mt-5 max-w-xl leading-relaxed text-[#edf6df]">Ajak anak berlatih pola, berhitung, dan memecahkan masalah melalui enam dunia permainan bebas iklan.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="/play" className={parentButton}>Coba 18 level gratis</a>
            <a href="/checkout" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-current px-6 font-extrabold">Lihat paket</a>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/mascots/kiko/kiko-menyapa.webp" alt="Kiko si Kancil" width={260} height={260} className="mx-auto w-40 drop-shadow-[0_12px_16px_#0e3326] md:w-full" />
      </section>
      <section aria-labelledby="worlds" className="mt-8 rounded-3xl border border-emerald-900/15 bg-[#fffaf0] p-6 text-emerald-950 sm:p-8">
        <h2 id="worlds" className="font-display text-2xl font-semibold">Enam dunia untuk dijelajahi</h2>
        <ul className="mt-4 grid gap-2 text-sm font-bold sm:grid-cols-2 lg:grid-cols-3">
          {["Timbangan Ajaib", "Jembatan Pola", "Target Angka", "Jejak Kiko", "Gudang Bentuk", "Urutan Cerita"].map((world) => (
            <li key={world} className="rounded-lg bg-[#eaf0d9] px-4 py-2">{world}</li>
          ))}
        </ul>
      </section>
      <MetaConsent pixelId={process.env.META_PIXEL_ID} />
    </ParentPage>
  );
}
