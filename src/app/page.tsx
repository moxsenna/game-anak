import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { WorldLandmark } from "@/components/game/home/world-landmarks";
import { HomeBalanceDemo } from "@/components/marketing/home-balance-demo";
import { HomeWorlds } from "@/components/marketing/home-worlds";
import { MetaConsent } from "@/components/marketing/meta-consent";
import { ParentFooter } from "@/components/marketing/parent-page";
import { getGameCatalog } from "@/lib/game-catalog";
import { formatRupiah, NEW_GAME_CONTENT_BENEFIT, PRICING_PLANS, SATISFACTION_GUARANTEE } from "@/lib/pricing-plans";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "Logiko: Game Logika & Matematika untuk Anak 5–10 Tahun, Tanpa Iklan" },
};

const { lifetime_49k: lifetime, monthly_40k: monthly } = PRICING_PLANS;
const lifetimePrice = formatRupiah(lifetime.amount);
const monthlyPrice = formatRupiah(monthly.amount);

/** The same level of Timbangan Ajaib as each age group gets it. */
const ages = [
  { id: "5", age: "5–6 tahun", sum: "2 + 6 + ? = 10", help: "Ada titik untuk dihitung. Kiko membantu setelah satu kali salah, dan salah pertama tidak mengurangi bintang." },
  { id: "7", age: "7–8 tahun", sum: "19 + ? = 28", help: "Angkanya lebih besar dan titiknya hilang. Kiko membantu setelah dua kali salah." },
  { id: "9", age: "9 tahun ke atas", sum: "57 = 42 + ?", help: "Lebih banyak yang harus dijumlahkan. Kiko memberi waktu berpikir sampai tiga kali salah." },
];

const absent = [
  ["Iklan", "Tidak ada banner atau video di sela permainan."],
  ["Obrolan", "Tidak ada orang asing yang bisa menghubungi anak."],
  ["Kotak undian", "Stiker didapat dari menyelesaikan soal, bukan dari keberuntungan."],
  ["Tagihan otomatis", "Kedua paket dibayar sekali. Tidak ada yang diperpanjang diam-diam."],
];

const parentFacts = [
  ["1f4ca", "Tahu yang sudah bisa dan yang belum", "Laporan menunjukkan level selesai, bintang, dunia terkuat, dan dunia yang perlu dilatih."],
  ["1f43b", "Kakak dan adik tidak berebut", "Satu akun untuk tiga anak. Umur, bintang, dan stikernya terpisah."],
  ["1f512", "Tidak ada yang terbeli tanpa Anda", "Pembayaran hanya bisa dibuat dari akun orang tua, dengan kata sandi atau PIN Anda."],
  ["1f4f2", "Tetap jalan tanpa internet", "Simpan ke layar utama dan siapkan selagi online. Setelah itu bisa dimainkan di mobil atau pesawat."],
];

function PlayLink({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  // Use a new document so the marketing pixel does not carry over to the play area.
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a href="/play" className={`${styles.toyBtn} ${styles.toyGold} ${className}`}>{children}</a>;
}

function Phone({ name, alt, className = "", eager }: { name: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <div className={`${styles.phone} ${className}`}>
      <Image src={`/images/sales/layar-${name}.webp`} alt={alt} width={520} height={1067} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} unoptimized />
    </div>
  );
}

export default async function HomePage() {
  await connection();
  const worlds = (await getGameCatalog()).filter((world) => world.published);
  const number = new Intl.NumberFormat("id-ID");
  const freeLevelTotal = number.format(worlds.reduce((count, world) => count + world.freeLevelIds.length, 0));
  const levelTotal = number.format(worlds.reduce((count, world) => count + world.levelIds.length, 0));
  const questions: [question: string, answer: React.ReactNode][] = [
    ["Anak saya belum lancar membaca. Bisa main?", "Bisa. Petunjuk Bab 1 di semua dunia dibacakan Kiko. Di umur 5–6, angkanya juga ditemani titik yang bisa dihitung."],
    ["Untuk umur berapa?", "Paling pas untuk 5–10 tahun, dari TK B sampai SD kelas 4. Bab-bab akhir cukup menantang untuk anak 12 tahun. Umur dipilih di awal dan bisa diganti kapan saja tanpa kehilangan bintang."],
    ["Perlu unduh dari Play Store?", "Tidak. Logiko dibuka di browser HP, lalu bisa disimpan ke layar utama seperti aplikasi biasa."],
    ["Anak saya tiga. Bayar tiga kali?", "Cukup sekali. Satu akun orang tua memuat sampai tiga profil anak, masing-masing dengan progres dan laporan sendiri."],
    ["Akses Selamanya benar-benar tanpa biaya bulanan?", `Benar. ${lifetimePrice} dibayar sekali lewat QRIS. ${NEW_GAME_CONTENT_BENEFIT}`],
    ["Kalau ternyata anak tidak suka?", <>Ajukan lewat halaman <a href="/support">Bantuan</a> dalam 7 hari setelah membayar. Uang kembali penuh, akses berbayar ditutup, dan Anda tidak perlu menjelaskan alasannya.</>],
  ];

  return (
    <div className={styles.home}>
      <nav className={styles.navbar} aria-label="Navigasi utama">
        <div className={`${styles.container} ${styles.navInner}`}>
          <a href="#top" aria-label="Beranda Logiko" className={styles.navLogoWrap}>
            <Image src="/images/logiko-logo.svg" alt="" width={110} height={30} className={styles.navLogo} loading="eager" unoptimized />
          </a>
          <div className={styles.navLinks}>
            <a href="#dunia">Permainan</a>
            <a href="#umur">Umur</a>
            <a href="#harga">Harga</a>
            <a href="#faq">Tanya jawab</a>
          </div>
          <PlayLink className={styles.navCta}>Main gratis</PlayLink>
        </div>
      </nav>

      <main id="top">
        <header className={styles.hero}>
          <Clouds />
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div className={styles.heroCopy}>
              <h1><span>Boleh main HP. </span><span>Asal mainnya mikir.</span></h1>
              <p className={styles.lead}>
                Logiko berisi {levelTotal} teka-teki logika dan berhitung untuk anak 5–10 tahun. Tanpa iklan, dan soalnya mengikuti umur anak.
              </p>
              <div className={styles.actions}>
                <PlayLink className={styles.big}>Coba {freeLevelTotal} level gratis</PlayLink>
                <a href="#harga" className={styles.textLink}>Lihat harga</a>
              </div>
              <p className={styles.small}>Langsung main di browser HP. Tidak perlu daftar atau unduh.</p>
            </div>
            <div className={styles.phones}>
              <Phone name="jejak" className={styles.phoneLeft} alt="Jejak Kiko: menggambar jalan di pulau untuk mengambil buah dan kunci" />
              <Phone name="timbangan" eager className={styles.phoneMain} alt="Timbangan Ajaib: mencari angka yang membuat 19 sama berat dengan 12, 12, dan 4" />
              <Phone name="kebun" className={styles.phoneRight} alt="Kebun Air: memutar pipa supaya air sampai ke bunga" />
            </div>
          </div>
          <Image src="/mascots/kiko/kiko-menyapa.webp" alt="" width={150} height={150} className={styles.heroKiko} loading="eager" unoptimized />
          <Hills />
          <svg viewBox="0 0 1200 46" preserveAspectRatio="none" aria-hidden="true" className={styles.grass}><path d="M0 20Q200 2 420 18T860 16 1200 12V46H0Z" fill="#A9DE78" /></svg>
        </header>

        <div className={styles.meadow}>
          <div className={styles.container}><HomeBalanceDemo /></div>
        </div>

        <section className={styles.map} id="dunia" aria-labelledby="judul-dunia">
          <div className={styles.container}>
            <div className={styles.head}>
              <h2 className={styles.title} id="judul-dunia">{worlds.length} dunia, {worlds.length} cara berpikir</h2>
              <p className={styles.lead}>Tiap dunia punya permainan sendiri dengan 200 level. Yang awal bisa selesai sekali coba, yang akhir bikin orang dewasa ikut berpikir. Lima level pertama di tiap dunia gratis.</p>
            </div>
            {worlds.length > 0 && <HomeWorlds worlds={worlds.map(({ id, href, title }) => ({ id, href, title }))} />}
          </div>
        </section>

        <section className={styles.ages} id="umur" aria-labelledby="judul-umur">
          <div className={styles.container}>
            <div className={styles.head}>
              <h2 className={styles.title} id="judul-umur">Level yang sama, soal yang berbeda</h2>
              <p className={styles.lead}>Adik tidak kewalahan, kakak tidak bosan. Ini level 40 Timbangan Ajaib untuk tiga umur.</p>
            </div>
            <ul className={styles.ageList}>
              {ages.map(({ id, age, sum, help }) => (
                <li key={id}>
                  <Image src={`/images/sales/umur-${id}.webp`} alt={`Timbangan untuk ${age}`} width={520} height={687} unoptimized />
                  <div>
                    <h3>{age}</h3>
                    <p className={styles.sum}>{sum}</p>
                    <p>{help}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={styles.absent} aria-labelledby="judul-tidak-ada">
          <div className={`${styles.container} ${styles.absentGrid}`}>
            <h2 className={styles.title} id="judul-tidak-ada">Yang tidak akan anak temukan di sini</h2>
            <dl>
              {absent.map(([thing, detail]) => <div key={thing}><dt>{thing}</dt><dd>{detail}</dd></div>)}
            </dl>
          </div>
        </section>

        <section className={styles.parents} aria-labelledby="judul-orang-tua">
          <div className={`${styles.container} ${styles.parentGrid}`}>
            <Image src="/images/logiko-keluarga-hijab-1200.webp" alt="Ibu dan anak bermain Logiko bersama di tablet" width={1200} height={800} className={styles.photo} unoptimized />
            <div>
              <h2 className={styles.title} id="judul-orang-tua">Anak yang main, Anda yang pegang kendali</h2>
              <ul className={styles.facts}>
                {parentFacts.map(([icon, title, detail]) => (
                  <li key={title}>
                    <Image src={`/icons/game/storybook/${icon}.webp`} alt="" width={44} height={44} unoptimized />
                    <div><h3>{title}</h3><p>{detail}</p></div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className={styles.pricing} id="harga" aria-labelledby="judul-harga">
          <div className={`${styles.container} ${styles.priceGrid}`}>
            <div>
              <h2 className={styles.title} id="judul-harga">{lifetimePrice}. Sekali saja, untuk selamanya.</h2>
              <p className={styles.lead}>Semua {levelTotal} level di {worlds.length} dunia, untuk tiga anak, termasuk level baru yang kami tambahkan nanti.</p>
              <a className={`${styles.toyBtn} ${styles.toyGreen} ${styles.big}`} href="/checkout?paket=selamanya">Pilih akses selamanya</a>
              <p className={styles.small}>Bayar pakai QRIS dari aplikasi bank atau dompet digital.</p>
              <p className={styles.guarantee}><strong>{SATISFACTION_GUARANTEE}</strong> <a href="/refund">Lihat caranya</a></p>
            </div>
            <div className={styles.monthly}>
              <h3>Belum yakin?</h3>
              <p>Mainkan dulu {freeLevelTotal} level gratis. Kalau hanya butuh untuk liburan sekolah, ada akses 30 hari seharga <strong>{monthlyPrice}</strong>. Isinya sama lengkap dan berhenti sendiri setelah 30 hari.</p>
              <a className={`${styles.toyBtn} ${styles.toyCream}`} href="/checkout?paket=30-hari">Ambil 30 hari</a>
            </div>
          </div>
        </section>

        <section className={styles.faq} id="faq" aria-labelledby="judul-faq">
          <div className={`${styles.container} ${styles.faqGrid}`}>
            <h2 className={styles.title} id="judul-faq">Yang sering ditanyakan orang tua</h2>
            <div>
              {questions.map(([question, answer], index) => (
                <details key={question} open={index === 0}>
                  <summary>{question}<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7.500 10 13.500 16 7.500" /></svg></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.night} aria-labelledby="judul-mulai">
          <div className={`${styles.container} ${styles.nightGrid}`}>
            <WorldLandmark world="stars" className={styles.observatory} />
            <div>
              <h2 className={styles.title} id="judul-mulai">Biar anak yang menilai</h2>
              <p className={styles.lead}>Buka Logiko, serahkan HP-nya, lihat sendiri lima menit pertama.</p>
              <PlayLink className={styles.big}>Mulai main sekarang</PlayLink>
            </div>
          </div>
          <div className={styles.container}>
            <MetaConsent pixelId={process.env.META_PIXEL_ID} />
            <ParentFooter className={styles.footerLinks} />
          </div>
        </section>
      </main>

      <div className={styles.mobileStickyBar}>
        <p><strong>{freeLevelTotal} level gratis</strong><span>Lalu {lifetimePrice} selamanya</span></p>
        <PlayLink className={styles.navCta}>Main gratis</PlayLink>
      </div>
    </div>
  );
}

function Clouds() {
  const cloud = "M32 58H146C160 58 170 48 170 36C170 25 161 16 149 15C143 6 132 0 119 0C104 0 91 9 86 21C81 18 75 16 68 16C52 16 39 27 37 42C24 43 14 50 14 58H32Z";
  return (
    <svg viewBox="0 0 1200 420" preserveAspectRatio="xMidYMin slice" aria-hidden="true" className={styles.clouds}>
      <circle cx="1090" cy="70" r="92" fill="#FFE27A" opacity=".55" /><circle cx="1090" cy="70" r="62" fill="#FFD447" />
      <g fill="#fff"><path d={cloud} transform="translate(40 34) scale(.8)" opacity=".9" /><path d={cloud} transform="translate(560 18) scale(1.1)" opacity=".75" /><path d={cloud} transform="translate(940 190)" opacity=".85" /></g>
    </svg>
  );
}

function Hills() {
  return (
    <svg viewBox="0 0 1200 240" preserveAspectRatio="none" aria-hidden="true" className={styles.hills}>
      <path d="M0 110Q180 10 400 90T820 70 1200 60V240H0Z" fill="#7FCF8A" />
      <path d="M0 160Q240 70 520 140T1200 110V240H0Z" fill="#A9DE78" />
    </svg>
  );
}
