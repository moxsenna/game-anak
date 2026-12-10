import type { GameModuleId } from "./game-types";

export const WORLD_PRESENTATION = {
  balance: { art: "#FBE5C4", border: "#C48A3B", icon: "⚖️", subtitle: "Seimbangkan berat buah" },
  pattern: { art: "#CBEFE9", border: "#2F8E82", icon: "🌉", subtitle: "Lengkapi urutan pola" },
  target: { art: "#E3F2BA", border: "#6A9429", icon: "🎯", subtitle: "Gabungkan angka tepat" },
  maze: { art: "#D7F3C8", border: "#3B8B46", icon: "🧭", subtitle: "Arahkan langkah Kiko" },
  sorting: { art: "#FCE7B8", border: "#C2871E", icon: "📦", subtitle: "Kelompokkan benda" },
  story: { art: "#EBE0FA", border: "#7C52B8", icon: "📖", subtitle: "Susun kisah jadi utuh" },
  detective: { art: "#EBE0FA", border: "#7C52B8", icon: "🔍", subtitle: "Cocokkan petunjuk kado" },
  shapes: { art: "#CBEFE9", border: "#2F8E82", icon: "🧩", subtitle: "Pasang keping puzzle" },
  machine: { art: "#FBE5C4", border: "#C48A3B", icon: "⚙️", subtitle: "Tebak aturan mesin" },
  trains: { art: "#FFE1D6", border: "#C45433", icon: "🚂", subtitle: "Urutkan gerbong kereta" },
  rainbow: { art: "#D7F3C8", border: "#3B8B46", icon: "🌈", subtitle: "Warnai wilayah beda" },
  stars: { art: "#FCE7B8", border: "#C2871E", icon: "✨", subtitle: "Strategi lawan Kiko" },
} as const satisfies Record<GameModuleId, { art: string; border: string; icon: string; subtitle: string }>;

export const WORLD_ORDER = Object.keys(WORLD_PRESENTATION) as GameModuleId[];
