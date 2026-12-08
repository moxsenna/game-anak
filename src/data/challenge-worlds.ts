import { CHALLENGE_WORLD_IDS, type ChallengeWorldId, type GameModuleMeta } from "../lib/game-types";
import type { ChallengePuzzle } from "@/lib/challenge-rules";
import { DETECTIVE_LEVELS } from "./challenges/detective";
import { SHAPES_LEVELS } from "./challenges/shapes";
import { MACHINE_LEVELS } from "./challenges/machine";
import { TRAINS_LEVELS } from "./challenges/trains";
import { RAINBOW_LEVELS } from "./challenges/rainbow";
import { STARS_LEVELS } from "./challenges/stars";

type ChallengeWorld = Pick<GameModuleMeta, "title" | "subtitle" | "tone" | "icon"> & { levels: readonly ChallengePuzzle[] };

export const CHALLENGE_WORLDS = {
  detective: { title: "Detektif Kiko", subtitle: "Pecahkan petunjuk dan temukan pemilik tiap hadiah.", tone: "indigo", icon: "🔎", levels: DETECTIVE_LEVELS },
  shapes: { title: "Bengkel Bentuk", subtitle: "Putar dan pasang keping sampai cetakannya penuh.", tone: "emerald", icon: "🧩", levels: SHAPES_LEVELS },
  machine: { title: "Mesin Kalau–Maka", subtitle: "Baca aturan mesin dan tebak reaksinya.", tone: "amber", icon: "⚙️", levels: MACHINE_LEVELS },
  trains: { title: "Tukar Gerbong", subtitle: "Tukar gerbong yang berdampingan sampai urutannya pas.", tone: "indigo", icon: "🚃", levels: TRAINS_LEVELS },
  rainbow: { title: "Peta Pelangi", subtitle: "Warnai peta agar wilayah yang berbagi sisi punya warna berbeda.", tone: "emerald", icon: "🗺️", levels: RAINBOW_LEVELS },
  stars: { title: "Rebut Bintang", subtitle: "Pikirkan langkah berikutnya dan menangkan giliran melawan Kiko.", tone: "amber", icon: "⭐", levels: STARS_LEVELS },
} as const satisfies Record<ChallengeWorldId, ChallengeWorld>;

export function isChallengeWorld(id: string): id is ChallengeWorldId {
  return (CHALLENGE_WORLD_IDS as readonly string[]).includes(id);
}
