import Image from "next/image";
import { connection } from "next/server";
import { WorldIcon } from "@/components/game/world-icon";
import { HomePattern } from "@/components/marketing/home-pattern";
import { LifetimeOfferContent } from "@/components/marketing/lifetime-offer";
import { MetaConsent } from "@/components/marketing/meta-consent";
import { ParentFooter } from "@/components/marketing/parent-page";
import { getGameCatalog } from "@/lib/game-catalog";
import { FREE_LEVELS_PER_WORLD } from "@/lib/level-access";
import { formatRupiah, PAID_PLAN_BENEFITS, PRICING_PLANS } from "@/lib/pricing-plans";
import styles from "./home.module.css";

const worldColors = ["yellow", "lilac", "peach", "mint", "blue", "pink"] as const;

const questions = (freeLevelTotal: number) => [
  ["LoGiko cocok untuk usia berapa?", "LoGiko dirancang untuk anak usia 6–9 tahun. Anak bisa mulai dari tantangan dasar dan maju sesuai ritmenya."],
  ["Bagaimana cara mencoba tanpa akun?", `Buka menu permainan dan pilih dunia yang disukai. Kamu bisa mencoba ${FREE_LEVELS_PER_WORLD} level pertama di setiap dunia, total ${freeLevelTotal} level gratis.`],
  ["Bagaimana cara mendampingi anak saat main?", "Coba satu teka-teki bersama. Minta anak memilih jawabannya, lalu dengarkan bagaimana ia sampai pada pilihan itu."],
  ["Apa yang terjadi setelah akses 30 hari habis?", "Akses berakhir otomatis. Ayah dan Bunda bisa membeli akses 30 hari lagi atau memilih akses selamanya dengan sekali bayar."],
];

const { lifetime_49k, monthly_40k } = PRICING_PLANS;

function Arrow() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}

export default async function HomePage() {
  await connection();
  const worlds = (await getGameCatalog()).filter((world) => world.published);
  const freeLevelTotal = worlds.reduce((count, world) => count + world.freeLevelIds.length, 0);
  const levelTotal = new Intl.NumberFormat("id-ID").format(worlds.reduce((count, world) => count + world.levelIds.length, 0));

  return (
    <div className={styles.home}>
      <header className={`${styles.wrap} ${styles.header}`}>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={styles.brand} aria-label="LoGiko">
          <Image src="/images/logiko-logo.svg" alt="" width={152} height={42} loading="eager" unoptimized />
        </a>
        <nav className={styles.nav} aria-label="Navigasi utama">
          <a className={styles.navWorlds} href="#permainan">Dunia Kiko</a>
          <a href="#paket">Paket</a>
          {/* Mulai dokumen baru agar Pixel pemasaran tidak ikut ke area bermain. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className={styles.navTrial} href="/play">Main gratis <Arrow /></a>
        </nav>
      </header>

      <main>
        <section className={`${styles.wrap} ${styles.hero}`} aria-labelledby="judul-home">
          <div className={styles.heroCopy}>
            <h1 id="judul-home">Main teka-teki. <em>Temukan caramu.</em></h1>
            <p>
              Di LoGiko, anak usia 6–9 tahun main angka, menyusun pola, dan mencari jalan keluar bersama Kiko.
            </p>
            <div className={styles.actions}>
              {/* Mulai dokumen baru agar Pixel pemasaran tidak ikut ke area bermain. */}
              {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
              <a className={styles.primary} href="/play">Coba {freeLevelTotal} level gratis <Arrow /></a>
              <a className={styles.textLink} href="#coba-teka-teki">Coba satu teka-teki</a>
            </div>
            <p className={styles.heroNote}>Tanpa akun <span aria-hidden="true">·</span> Bebas iklan</p>
          </div>

          <figure className={styles.heroTeaser}>
            <video
              className={styles.heroVideo}
              aria-labelledby="judul-teaser"
              src="/media/logiko-teaser.mp4"
              poster="/media/logiko-teaser-poster.webp"
              width={960}
              height={540}
              preload="none"
              controls
              playsInline
            >
              <a href="/media/logiko-teaser.mp4">Unduh teaser LoGiko</a>
            </video>
            <figcaption>
              <span id="judul-teaser">Lihat Kiko beraksi di enam dunia</span>
              <span>25 detik</span>
            </figcaption>
          </figure>
        </section>

        <section id="permainan" className={styles.worlds} aria-labelledby="judul-dunia">
          <div className={styles.wrap}>
            <div className={`${styles.sectionTitle} ${styles.splitTitle}`}>
              <h2 id="judul-dunia">Jelajahi {worlds.length} dunia Kiko</h2>
              <p>Pilih yang paling bikin penasaran. {FREE_LEVELS_PER_WORLD} level pertama di tiap dunia bisa langsung dimainkan gratis.</p>
            </div>
            <ul className={styles.worldGrid}>
              {worlds.map(({ id, title, href, subtitle }, index) => (
                <li key={id}>
                  <a href={href} className={styles.worldCard} data-color={worldColors[index % worldColors.length]}>
                    <WorldIcon world={id} className={styles.worldMark} />
                    <span><strong>{title}</strong>{" "}<small>{subtitle}</small></span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="coba-teka-teki" className={`${styles.wrap} ${styles.demo}`} aria-labelledby="judul-demo">
          <div className={styles.demoCopy}>
            <h2 id="judul-demo">Keping apa yang hilang?</h2>
            <p>Ini satu tantangan dari Jembatan Pola. Amati bentuk yang berulang, lalu pilih keping untuk mengisi kotak kosong.</p>
          </div>
          <HomePattern playHref={worlds.some((world) => world.id === "pattern") ? "/play/pattern" : "/play"} />
        </section>

        <section id="riset" className={styles.parents} aria-labelledby="judul-momen">
          <div className={styles.wrap}>
            <div className={styles.momentInner}>
              <picture>
                <source media="(max-width: 680px)" srcSet="/images/logiko-keluarga-hijab-640.webp" />
                <img src="/images/logiko-keluarga-hijab-1200.webp" alt="Ibu dan anak tersenyum sambil melihat tablet bersama." width={1200} height={800} loading="lazy" />
              </picture>
              <div>
                <h2 id="judul-momen">Dengarkan cara anak menemukan jawabannya.</h2>
                <p>Saat si kecil bilang “Ketemu!”, coba tanya <strong>“Apa yang bikin kamu pilih itu?”</strong> Beri waktu ia menunjukkan caranya.</p>
              </div>
            </div>

            <ol className={styles.practiceSteps} aria-label="Cara anak memecahkan teka-teki">
              <li>
                <h3>Perhatikan petunjuk</h3>
                <p>Di Jembatan Pola, anak mencari bentuk yang berulang sebelum mengisi keping yang kosong.</p>
              </li>
              <li>
                <h3>Uji pilihan</h3>
                <p>Di Target Angka, 2 dan 4 baru berjumlah 6. Untuk mencapai 10, anak bisa mencoba kartu 4 dan 6.</p>
              </li>
              <li>
                <h3>Cari jalan lain</h3>
                <p>Di Jejak Kiko, jalan buntu mengajak anak mundur, membaca peta, dan mencari rute baru.</p>
              </li>
            </ol>

            <details className={styles.research}>
              <summary>Baca konteks dan sumber riset</summary>
              <div className={styles.researchBody}>
                <p>
                  Kajian UNICEF Indonesia dan KemenPPPA tahun 2023 mewawancarai 510 anak usia 8–18 tahun
                  di tiga provinsi. Di antara pengguna internet harian, rata-rata waktu online mencapai 5,4 jam per hari.
                </p>
                <div className={styles.researchStudies}>
                  <figure>
                    <Image src="/images/research/unicef-2023-headline.webp" alt="Online Knowledge and Practice of Parents and Children in Indonesia — A Baseline Study 2023" width={760} height={220} unoptimized />
                    <figcaption>UNICEF Indonesia dan KemenPPPA, Kajian Dasar 2023</figcaption>
                  </figure>
                  <figure>
                    <Image src="/images/research/science-2015-headline.webp" alt="Math at home adds up to achievement in school" width={760} height={220} unoptimized />
                    <figcaption>Berkowitz dan rekan, <cite>Science</cite>, 2015 · DOI 10.1126/science.aac7427</figcaption>
                  </figure>
                </div>
                <p>
                  Studi <cite>Science</cite> meneliti latihan matematika bersama orang tua lewat aplikasi lain.
                  Dampak LoGiko terhadap hasil belajar masih perlu diuji langsung.
                </p>
              </div>
            </details>
          </div>
        </section>

        <section id="paket" className={styles.pricing} aria-labelledby="judul-paket">
          <div className={styles.wrap}>
            <div className={`${styles.sectionTitle} ${styles.splitTitle}`}>
              <h2 id="judul-paket">Mulai gratis. Lanjut saat siap.</h2>
              <p>Coba {freeLevelTotal} level gratis. Saat siap, buka semua {levelTotal} level dengan akses 30 hari atau sekali bayar untuk akses selamanya.</p>
            </div>
            <div className={styles.plans}>
              <article className={styles.plan}>
                <h3>Coba Gratis</h3>
                <p className={styles.price}>Rp0</p>
                <p className={styles.planTerm}>{freeLevelTotal} level awal</p>
                <ul>
                  <li>{FREE_LEVELS_PER_WORLD} level pertama di setiap dunia</li>
                  <li>Langsung main tanpa akun</li>
                  <li>Main bebas iklan</li>
                  <li>Progres tersimpan di perangkat</li>
                </ul>
                {/* Mulai dokumen baru agar Pixel pemasaran tidak ikut ke area bermain. */}
                {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
                <a className={styles.planButton} href="/play">Main {freeLevelTotal} level gratis <Arrow /></a>
              </article>
              <article className={styles.plan}>
                <h3>Akses 30 Hari</h3>
                <p className={styles.price}>{formatRupiah(monthly_40k.amount)}</p>
                <p className={styles.planTerm}>Berlaku 30 hari</p>
                <ul>
                  <li>Seluruh {levelTotal} level di {worlds.length} dunia</li>
                  {[...monthly_40k.benefits, ...PAID_PLAN_BENEFITS].map((benefit) => <li key={benefit}>{benefit}</li>)}
                </ul>
                <a className={styles.planButton} href="/checkout?paket=30-hari">Pilih 30 hari <Arrow /></a>
              </article>
              <article className={`${styles.plan} ${styles.featured}`}>
                <h3>Akses Selamanya</h3>
                <LifetimeOfferContent countdownAfterDetails>
                  <p className={styles.price}>
                    {lifetime_49k.referenceAmount && <s className={styles.referencePrice}><span className="sr-only">Harga acuan </span>{formatRupiah(lifetime_49k.referenceAmount)}</s>}
                    <span>{formatRupiah(lifetime_49k.amount)}</span>
                  </p>
                  <p className={styles.planTerm}>Sekali bayar, berlaku selamanya</p>
                  <ul>
                    <li>Seluruh {levelTotal} level tanpa batas waktu</li>
                    {[...lifetime_49k.benefits, ...PAID_PLAN_BENEFITS].map((benefit) => <li key={benefit}>{benefit}</li>)}
                  </ul>
                  <a className={styles.primary} href="/checkout?paket=selamanya">Pilih akses selamanya <Arrow /></a>
                </LifetimeOfferContent>
              </article>
            </div>
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.faq}`} aria-labelledby="judul-faq">
          <h2 id="judul-faq">Yang sering ditanyakan orang tua</h2>
          <div>
            {questions(freeLevelTotal).map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className={`${styles.wrap} ${styles.closing}`} aria-labelledby="judul-mulai">
          <Image src="/mascots/kiko/kiko-merayakan.webp" alt="" width={160} height={160} unoptimized />
          <div>
            <h2 id="judul-mulai">Siap main bareng Kiko?</h2>
            <p>Pilih satu dunia dan coba level pertamamu.</p>
          </div>
          {/* Mulai dokumen baru agar Pixel pemasaran tidak ikut ke area bermain. */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a className={styles.primary} href="/play">Mulai main sekarang <Arrow /></a>
        </section>
        <div className={styles.wrap}><MetaConsent pixelId={process.env.META_PIXEL_ID} /></div>
      </main>
      <ParentFooter className={`${styles.wrap} ${styles.footer}`} />
    </div>
  );
}
