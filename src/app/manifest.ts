import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Logiko - Game Logika & Matematika Anak",
    short_name: "Logiko",
    description:
      "Game petualangan logika dan matematika interaktif untuk anak usia 5–12 tahun. 100% bebas iklan dan ramah anak.",
    id: "/",
    start_url: "/play",
    display: "standalone",
    background_color: "#FFFBEB",
    theme_color: "#4F46E5",
    orientation: "portrait",
    lang: "id",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
