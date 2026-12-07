import type { Metadata, Viewport } from "next";
import { Fredoka, Nunito } from "next/font/google";
import { PwaRegister } from "@/components/pwa-register";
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
    default: "Petualangan Logika — Game Matematika Anak",
    template: "%s | Petualangan Logika",
  },
  description:
    "Petualangan logika dan matematika seru untuk anak usia 6–9 tahun. 100% bebas iklan, aman, dan bisa dimainkan offline.",
  applicationName: "Petualangan Logika",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "LogikaAnak",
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
      <body className="min-h-full flex flex-col font-sans text-[var(--text)]">
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
