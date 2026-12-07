import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { GameAudioProvider } from "@/components/game/game-audio-provider";
import { PwaRegister } from "@/components/pwa-register";
import { GameWorldBackdrop } from "@/components/ui/game-world-backdrop";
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
  weight: ["600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Logiko — Game Logika & Matematika Anak",
    template: "%s | Logiko",
  },
  description:
    "Logiko adalah game petualangan logika dan matematika seru untuk anak usia 6–9 tahun. 100% bebas iklan, aman, dan bisa dimainkan offline.",
  applicationName: "Logiko",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Logiko",
  },
};

export const viewport: Viewport = {
  themeColor: "#4F46E5",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${fredoka.variable} ${nunito.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col font-sans text-[var(--text)] selection:bg-amber-200">
        <GameWorldBackdrop />
        <PwaRegister>
          <GameAudioProvider>{children}</GameAudioProvider>
        </PwaRegister>
      </body>
    </html>
  );
}
