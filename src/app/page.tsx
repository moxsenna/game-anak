import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import { HomeBalanceDemo } from "@/components/marketing/home-balance-demo";
import { HomeLifetimeOffer, HomeOfferHint } from "@/components/marketing/home-lifetime-offer";
import { HomeWorlds } from "@/components/marketing/home-worlds";
import { MetaConsent } from "@/components/marketing/meta-consent";
import { ParentFooter } from "@/components/marketing/parent-page";
import { getGameCatalog } from "@/lib/game-catalog";
import { formatRupiah, PRICING_PLANS } from "@/lib/pricing-plans";
import styles from "./home.module.css";

export const metadata: Metadata = {
  title: { absolute: "Logiko — Ubah Screen Time Anak 5–10 Tahun Jadi Latihan Logika & Matematika Seru" },
};

const { lifetime_49k: lifetime, monthly_40k: monthly } = PRICING_PLANS;
const lifetimePrice = formatRupiah(lifetime.amount);
const lifetimeDiscount = lifetime.referenceAmount && Math.floor(100 * (1 - lifetime.amount / lifetime.referenceAmount));

const concerns = [
  ["😵‍💫", "Video Pendek Bikin Fokus Buyar", "Saat anak terbiasa berpindah dari satu video pendek ke video lain, mengajaknya duduk dan memecahkan satu soal bisa terasa sulit."],
  ["🚫", "Game Gratis Penuh Iklan Aneh", "Baru mulai main, sudah muncul iklan pop-up, tombol palsu, atau tautan luar yang bisa tidak sengaja diklik anak."],
  ["😩", 'Anak Menolak Kalau Bentuknya "Belajar"', "Begitu melihat buku latihan berhitung atau soal polos, anak langsung mengeluh capek padahal sebenarnya mampu."],
  ["🤷", "Orang Tua Tidak Tahu Progresnya", "Anak main HP berjam-jam tapi Ayah & Bunda tidak tahu kemampuan logika mana yang sudah kuat dan mana yang perlu dilatih."],
];

const parentFeatures = [
  ["📊", "Dasbor Perkembangan Belajar", "Lihat total bintang, level selesai per dunia, dunia terkuat anak, serta saran latihan untuk tiap profil anak."],
  ["🔒", "Dilindungi Gerbang Orang Tua (Parental Gate)", "Verifikasi orang tua membantu menjaga akses ke pembelian dan data anak."],
  ["🏆", "Motivasi Sehat Tanpa Lootbox", "Anak mengumpulkan bintang dan membuka Album Stiker Kiko dari usaha berpikirnya sendiri."],
  ["📲", "Bisa Dimainkan Offline di HP", "Buka Logiko di browser lalu simpan ke layar utama HP. Siapkan akses saat online sebelum bermain tanpa Wi-Fi."],
];

function PlayLink({ children, className }: { children: React.ReactNode; className: string }) {
  // Use a new document so the marketing pixel does not carry over to the play area.
  // eslint-disable-next-line @next/next/no-html-link-for-pages
  return <a href="/play" className={`${styles.toyBtn} ${styles.toyGold} ${className}`}><span aria-hidden="true">▶</span> {children}</a>;
}

export default async function HomePage() {
  await connection();
  const worlds = (await getGameCatalog()).filter((world) => world.published);
  const number = new Intl.NumberFormat("id-ID");
  const freeLevelTotal = number.format(worlds.reduce((count, world) => count + world.freeLevelIds.length, 0));
  const levelTotal = number.format(worlds.reduce((count, world) => count + world.levelIds.length, 0));
  const questions: [question: string, answer: React.ReactNode][] = [
    ["Apakah Logiko benar-benar 100% bebas iklan?", "Ya, 100% bebas iklan pihak ketiga, bebas banner, dan bebas video pop-up. Logiko didukung langsung oleh pembelian akses orang tua sehingga pengalaman bermain anak tetap bersih dan fokus."],
    [
      "Cocok untuk anak usia berapa?",
      <>
        <strong>Ideal untuk usia 5–10 tahun</strong> (TK B hingga SD kelas 4), dengan tantangan hingga <strong>usia 12 tahun</strong>. Level awal (Bab 1–2) ramah pemula dengan panduan visual dan suara Kiko. Bab 5–8 dan Dunia Tantangan mengajak anak SD kelas atas mencoba logika <em>AND/OR/NOT</em>, aljabar ringan, strategi graf, dan teori permainan.
      </>,
    ],
    ["Apakah harus download di Play Store atau App Store?", "Tidak perlu. Logiko langsung bisa dimainkan dari browser HP dan bisa disimpan ke layar utama sebagai aplikasi web (PWA). Setelah akses offline siap, anak bisa bermain tanpa internet."],
    ["Kalau anak saya 2 atau 3 orang, apakah harus bayar dobel?", "Tidak. Satu akun orang tua mendukung hingga 3 profil anak dengan progres level, bintang, album stiker, dan laporan belajar yang terpisah untuk masing-masing anak."],
    ["Apakah Akses Selamanya punya biaya bulanan?", `Tidak ada. Paket Akses Selamanya cukup dibayar sekali lewat QRIS dan aktif selamanya tanpa perpanjangan otomatis. Ayah & Bunda bisa mencoba ${freeLevelTotal} level gratis terlebih dahulu.`],
  ];

  return (
    <div className={styles.home}>
      <nav className={styles.navbar} aria-label="Navigasi utama">
        <div className={`${styles.container} ${styles.navInner}`}>
          <a href="#top" aria-label="Beranda Logiko" className={styles.navLogoWrap}>
            <Image src="/images/logiko-logo.svg" alt="" width={110} height={30} className={styles.navLogo} loading="eager" unoptimized />
          </a>
          <div className={styles.navLinks}>
            <a href="#keresahan">Keresahan Orang Tua</a>
            <a href="#dunia">{worlds.length} Dunia &amp; Demo</a>
            <a href="#harga">Harga</a>
            <a href="#faq">FAQ</a>
          </div>
          <PlayLink className={styles.navCta}>Coba Gratis</PlayLink>
        </div>
      </nav>

      <main id="top">
        <header className={styles.heroSection}>
          <div className={`${styles.container} ${styles.heroGrid}`}>
            <div>
              <p className={styles.eyebrowPill}>🛡️ Ideal untuk Usia 5–10 Tahun (Tantangan s.d. 12 Thn) · 100% Bebas Iklan · Offline</p>
              <h1 className={styles.heroH1}>
                Ubah Waktu Main HP Anak Jadi <span className={styles.highlight}>Latihan Logika &amp; Matematika</span> yang Mereka Minta Sendiri.
              </h1>
              <p className={styles.heroLead}>
                Waktu main di HP juga bisa jadi kesempatan untuk berlatih logika. Bersama <strong>Kiko si Kancil</strong>, anak bermain <strong>{levelTotal} teka-teki bertahap</strong>, dari pengenalan pola TK B hingga tantangan logika SD kelas atas. Tersedia hingga <strong>3 profil kakak-adik</strong> dan laporan perkembangan untuk Ayah &amp; Bunda.
              </p>
              <div className={styles.heroActions}>
                <PlayLink className={styles.heroCtaMain}>Coba {freeLevelTotal} Level Gratis Sekarang</PlayLink>
                <a href="#harga" className={`${styles.toyBtn} ${styles.toyCream} ${styles.heroCtaSec}`}>
                  <HomeOfferHint available={`Lihat Paket ${lifetimePrice} ↓`} fallback="Lihat Paket ↓" />
                </a>
              </div>
              <ul className={styles.trustStrip}>
                {["Langsung main di browser HP", "Tanpa kartu kredit", "Tanpa iklan pop-up"].map((item) => (
                  <li key={item} className={styles.trustItem}><span aria-hidden="true">✅</span> {item}</li>
                ))}
              </ul>
            </div>

            <div className={styles.heroVisual}>
              <div className={`${styles.floatBadge} ${styles.topLeft}`}>🧩 {levelTotal} Level · {worlds.length} Dunia</div>
              <div className={styles.photoFrame}>
                <Image src="/images/logiko-keluarga-hijab-640.webp" alt="Ibu dan anak bermain Logiko bersama di tablet" width={640} height={427} loading="eager" fetchPriority="high" unoptimized />
              </div>
              <div className={`${styles.floatBadge} ${styles.bottomRight}`}>⭐ {freeLevelTotal} Level Pertama Gratis!</div>
            </div>
          </div>
        </header>

        <section className={styles.section} id="keresahan" aria-labelledby="judul-keresahan">
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <p className={styles.sectionKicker}>Keresahan yang Sering Dirasakan</p>
              <h2 className={styles.sectionTitle} id="judul-keresahan">Memberi HP ke Anak Sering Bikin Was-was, tapi Melarang Total Juga Sulit?</h2>
              <p className={styles.sectionDesc}>Ayah &amp; Bunda ingin waktu main HP anak terasa aman dan punya manfaat.</p>
            </div>
            <div className={styles.painGrid}>
              {concerns.map(([icon, title, description]) => (
                <article className={styles.painCard} key={title}>
                  <div className={styles.painIcon} aria-hidden="true">{icon}</div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </article>
              ))}
            </div>
            <div className={styles.compareGrid}>
              <div className={`${styles.compareCard} ${styles.bad}`}>
                <h3>❌ Yang Sering Ditemui di Game HP Gratis</h3>
                <ul className={styles.compareList}>
                  <li><span aria-hidden="true">•</span> Iklan video di sela ronde dan tautan keluar yang mudah terklik.</li>
                  <li><span aria-hidden="true">•</span> Permainan yang hanya meminta anak mengetuk layar berulang kali.</li>
                  <li><span aria-hidden="true">•</span> Koneksi internet yang harus aktif selama bermain.</li>
                  <li><span aria-hidden="true">•</span> Progres kakak-adik tercampur tanpa laporan belajar.</li>
                </ul>
              </div>
              <div className={`${styles.compareCard} ${styles.good}`}>
                <h3>✅ Pengalaman Bermain di Logiko</h3>
                <ul className={styles.compareList}>
                  <li><span aria-hidden="true">✔</span><span><strong>100% bebas iklan</strong>, dengan gerbang orang tua untuk pembelian.</span></li>
                  <li><span aria-hidden="true">✔</span><span><strong>{levelTotal} teka-teki terstruktur</strong> melatih berhitung, pola, kemampuan spasial, &amp; strategi.</span></li>
                  <li><span aria-hidden="true">✔</span><span><strong>Bisa dimainkan offline (PWA)</strong> setelah disiapkan saat online.</span></li>
                  <li><span aria-hidden="true">✔</span><span><strong>Hingga 3 profil anak</strong> + dasbor bintang, dunia terkuat, &amp; saran latihan.</span></li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionWarm}`} id="dunia" aria-labelledby="judul-dunia">
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <p className={styles.sectionKicker}>Kurikulum Bermain Bertahap · Usia 5–12 Tahun</p>
              <h2 className={styles.sectionTitle} id="judul-dunia">{worlds.length} Dunia Petualangan, {levelTotal} Level Bertahap dari Mudah ke Menantang</h2>
              <p className={styles.sectionDesc}>Setiap dunia melatih kemampuan logika yang berbeda, mulai dari level pemula untuk anak 5 tahun (TK B) hingga tantangan logika dan strategi untuk usia 10–12 tahun (SD kelas atas).</p>
            </div>
            {worlds.length > 0 && <HomeWorlds worlds={worlds.map(({ id, href, title, subtitle, levelIds }) => ({ id, href, title, subtitle, levelCount: levelIds.length }))} />}
            <HomeBalanceDemo />
          </div>
        </section>

        <section className={styles.section} aria-labelledby="judul-orang-tua">
          <div className={`${styles.container} ${styles.splitGrid}`}>
            <div>
              <div className={styles.photoFrame}>
                <Image src="/images/logiko-keluarga-640.webp" alt="Orang tua mendampingi anak belajar logika di Logiko" width={640} height={427} unoptimized />
              </div>
              <div className={styles.parentStats}>
                <div><strong>3 Profil</strong><span>Adik (5 thn) &amp; kakak (s.d. 12 thn) punya progres terpisah</span></div>
                <div><strong>Offline</strong><span>Simpan ke layar HP tanpa Play Store</span></div>
              </div>
            </div>
            <div>
              <p className={styles.sectionKicker}>Dirancang untuk Ketenangan Orang Tua</p>
              <h2 className={styles.sectionTitle} id="judul-orang-tua">Anak Senang Mainnya, Ayah &amp; Bunda Tenang Melihat Progresnya</h2>
              <div className={styles.pillarList}>
                {parentFeatures.map(([icon, title, description]) => (
                  <article className={styles.pillarItem} key={title}>
                    <div className={styles.pillarIco} aria-hidden="true">{icon}</div>
                    <div><h3>{title}</h3><p>{description}</p></div>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionWarm}`} id="harga" aria-labelledby="judul-harga">
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <p className={styles.sectionKicker}>Harga Jujur &amp; Transparan</p>
              <h2 className={styles.sectionTitle} id="judul-harga">Coba {freeLevelTotal} Level Gratis Dulu. Bayar Sekali Hanya Jika Anak Suka.</h2>
              <p className={styles.sectionDesc}>Kedua paket dibayar satu kali, tanpa perpanjangan otomatis.</p>
            </div>
            <HomeLifetimeOffer
              lifetimeCard={
                <>
                  <p className={styles.bestBadge}>⭐ PALING HEMAT{lifetimeDiscount ? ` · HEMAT ${lifetimeDiscount}%` : ""}</p>
                  <h3>Akses Selamanya (Lifetime)</h3>
                  {lifetime.referenceAmount && <p className={styles.priceStrike}><s>Harga normal {formatRupiah(lifetime.referenceAmount)}</s></p>}
                  <p className={styles.priceMain}>{lifetimePrice}</p>
                  <p className={styles.priceNote}>Bayar 1× saja · Aktif selamanya tanpa biaya bulanan</p>
                  <PriceFeatures>
                    <span>Buka seluruh <strong>{levelTotal} level</strong> di semua {worlds.length} dunia permainan</span>
                    <span>Hingga <strong>3 profil anak (kakak &amp; adik)</strong> dalam 1 akun orang tua</span>
                    <span>Dasbor perkembangan belajar &amp; saran latihan tiap profil</span>
                    <span>100% bebas iklan + bisa dimainkan offline di HP</span>
                    <span>Termasuk pembaruan level dan dunia Logiko</span>
                  </PriceFeatures>
                  <a className={`${styles.toyBtn} ${styles.toyGold} ${styles.priceCta}`} href="/checkout?paket=selamanya">
                    <span aria-hidden="true">🔓</span> Pilih Akses Selamanya — {lifetimePrice}
                  </a>
                </>
              }
            >
              <article className={styles.priceCard}>
                <h3>Akses 30 Hari</h3>
                <p className={styles.priceMain}>{formatRupiah(monthly.amount)}</p>
                <p className={styles.priceNote}>Aktif 30 hari · Berakhir otomatis, tanpa auto-debit</p>
                <PriceFeatures>
                  <span>Buka seluruh <strong>{levelTotal} level</strong> selama 30 hari</span>
                  <span>Hingga <strong>3 profil anak</strong> + dasbor perkembangan</span>
                  <span>100% bebas iklan &amp; mode offline</span>
                  <span>Bisa diperpanjang kapan saja</span>
                </PriceFeatures>
                <a className={`${styles.toyBtn} ${styles.toyCream} ${styles.priceCta}`} href="/checkout?paket=30-hari">
                  Pilih Paket 30 Hari — {formatRupiah(monthly.amount)}
                </a>
              </article>
            </HomeLifetimeOffer>
            <p className={styles.qrisStrip}>💳 Pembayaran via <strong>QRIS</strong> dari aplikasi bank atau dompet digital yang mendukung.</p>
          </div>
        </section>

        <section className={styles.section} id="faq" aria-labelledby="judul-faq">
          <div className={styles.container}>
            <div className={styles.sectionHead}>
              <p className={styles.sectionKicker}>Pertanyaan Orang Tua</p>
              <h2 className={styles.sectionTitle} id="judul-faq">Hal yang Paling Sering Ditanyakan Ayah &amp; Bunda</h2>
            </div>
            <div className={styles.faqList}>
              {questions.map(([question, answer], index) => (
                <details className={styles.faqItem} key={question} open={index === 0}>
                  <summary className={styles.faqQ}>{question}<span className={styles.faqPlus} aria-hidden="true">+</span></summary>
                  <p className={styles.faqA}>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className={`${styles.section} ${styles.sectionForest}`} aria-labelledby="judul-mulai">
          <div className={`${styles.container} ${styles.finalCtaCard}`}>
            <div className={styles.finalCopy}>
              <h2 className={styles.sectionTitle} id="judul-mulai">Berikan Screen Time yang Bisa Ayah &amp; Bunda Banggakan Hari Ini.</h2>
              <p className={styles.sectionDesc}>Mulai dari {freeLevelTotal} level gratis di {worlds.length} dunia petualangan, langsung dari HP Ayah &amp; Bunda.</p>
              <PlayLink className={styles.heroCtaMain}>Mulai {freeLevelTotal} Level Gratis Sekarang</PlayLink>
            </div>
            <Image src="/mascots/kiko/kiko-merayakan.webp" alt="" width={136} height={136} className={styles.finalKiko} unoptimized />
          </div>
        </section>
        <div className={styles.container}><MetaConsent pixelId={process.env.META_PIXEL_ID} /></div>
      </main>

      <div className={styles.footer}>
        <div className={styles.container}>
          <p>Logiko — Petualangan Logika &amp; Matematika Anak (Ideal 5–10 Thn, Tantangan s.d. 12 Thn) · 100% Bebas Iklan &amp; Ramah Offline</p>
          <ParentFooter className={styles.footerLinks} />
        </div>
      </div>
      <div className={styles.mobileStickyBar}>
        <div>
          <p className={styles.mobileFree}>{freeLevelTotal} Level Gratis</p>
          <p className={styles.mobileOffer}><HomeOfferHint available={`Atau ${lifetimePrice} selamanya`} fallback="Langsung main tanpa akun" /></p>
        </div>
        <PlayLink className={styles.navCta}>Coba Gratis</PlayLink>
      </div>
    </div>
  );
}

function PriceFeatures({ children }: { children: React.ReactNode[] }) {
  return (
    <ul className={styles.priceFeatures}>
      {children.map((feature, index) => <li key={index}><span aria-hidden="true">✅</span>{feature}</li>)}
    </ul>
  );
}
