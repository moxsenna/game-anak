import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { GameAudioProvider } from "@/components/game/game-audio-provider";
import { PwaRegister } from "@/components/pwa-register";
import { GameWorldBackdrop } from "@/components/ui/game-world-backdrop";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const fredoka = Fredoka({
  variable: "--font-fredoka",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

const title = "Logiko — Game Logika & Matematika Anak";
const description = "Logiko adalah game petualangan logika dan matematika untuk anak usia 5–10 tahun, dengan tantangan hingga usia 12 tahun. 100% bebas iklan dan bisa dimainkan offline.";
const socialImage = {
  url: "/images/logiko-social.jpg",
  width: 1200,
  height: 630,
  alt: "Keluarga bermain Logiko bersama",
};

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: title,
    template: "%s | Logiko",
  },
  description,
  openGraph: { title, description, siteName: "Logiko", locale: "id_ID", type: "website", images: [socialImage] },
  twitter: { card: "summary_large_image", title, description, images: [socialImage] },
  applicationName: "Logiko",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Logiko",
  },
};

export const viewport: Viewport = {
  themeColor: "#163E35",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

// Run before hydration so a previously installed PWA worker cannot keep serving old dev chunks.
const releaseDevelopmentWorker = `
  (async () => {
    const worker = navigator.serviceWorker;
    if (!worker) return;

    const registration = await worker.getRegistration();
    const appWorker = new URL("/sw.js", location.origin).href;
    const installed = registration?.active ?? registration?.waiting ?? registration?.installing;
    if (installed?.scriptURL !== appWorker) return;

    const controlsPage = worker.controller?.scriptURL === appWorker;
    if (await registration.unregister() && controlsPage) location.reload();
  })().catch(() => {});
`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      {process.env.NODE_ENV === "development" ? (
        <head>
          <script dangerouslySetInnerHTML={{ __html: releaseDevelopmentWorker }} />
        </head>
      ) : null}
      <body className="min-h-dvh flex flex-col font-sans text-[var(--text)] selection:bg-amber-200">
        <GameWorldBackdrop />
        <PwaRegister>
          <GameAudioProvider>{children}</GameAudioProvider>
        </PwaRegister>
      </body>
    </html>
  );
}
