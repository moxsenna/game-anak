import type { ChallengeWorldId, GameModuleId } from "./game-types";

/** Facts about the worlds without their levels, so the hub and the catalogue never download 2,400 puzzles. */
export const WORLD_TITLES: Record<GameModuleId, string> = {
  balance: "Timbangan Ajaib",
  pattern: "Jembatan Pola",
  target: "Target Angka",
  maze: "Jejak Kiko",
  sorting: "Gudang Bentuk",
  story: "Urutan Cerita",
  detective: "Detektif Kiko",
  shapes: "Bengkel Bentuk",
  machine: "Mesin Kalau–Maka",
  trains: "Tukar Gerbong",
  garden: "Kebun Air",
  stars: "Rebut Bintang",
};

export const CHALLENGE_ICONS: Record<ChallengeWorldId, string> = {
  detective: "🔎", shapes: "🧩", machine: "⚙️", trains: "🚃", garden: "🌻", stars: "⭐",
};
