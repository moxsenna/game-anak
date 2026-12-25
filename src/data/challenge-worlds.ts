import type { ChallengeWorldId, GameModuleMeta } from "../lib/game-types";
import { CHALLENGE_ICONS, WORLD_TITLES } from "../lib/world-info";
import type { ChallengePuzzle } from "@/lib/challenge-rules";
import { DETECTIVE_LEVELS } from "./challenges/detective";
import { SHAPES_LEVELS } from "./challenges/shapes";
import { MACHINE_LEVELS } from "./challenges/machine";
import { TRAINS_LEVELS } from "./challenges/trains";
import { GARDEN_LEVELS } from "./challenges/garden";
import { STARS_LEVELS } from "./challenges/stars";

type ChallengeWorld = Pick<GameModuleMeta, "title" | "subtitle" | "tone" | "icon"> & { levels: readonly ChallengePuzzle[] };

export const CHALLENGE_WORLDS = {
  detective: { title: WORLD_TITLES.detective, subtitle: "Pecahkan petunjuk dan temukan pemilik tiap hadiah.", tone: "indigo", icon: CHALLENGE_ICONS.detective, levels: DETECTIVE_LEVELS },
  shapes: { title: WORLD_TITLES.shapes, subtitle: "Putar dan pasang keping sampai cetakannya penuh.", tone: "emerald", icon: CHALLENGE_ICONS.shapes, levels: SHAPES_LEVELS },
  machine: { title: WORLD_TITLES.machine, subtitle: "Baca aturan mesin dan tebak reaksinya.", tone: "amber", icon: CHALLENGE_ICONS.machine, levels: MACHINE_LEVELS },
  trains: { title: WORLD_TITLES.trains, subtitle: "Tukar gerbong yang berdampingan sampai urutannya pas.", tone: "indigo", icon: CHALLENGE_ICONS.trains, levels: TRAINS_LEVELS },
  garden: { title: WORLD_TITLES.garden, subtitle: "Putar pipa sampai air mengalir ke semua bunga.", tone: "emerald", icon: CHALLENGE_ICONS.garden, levels: GARDEN_LEVELS },
  stars: { title: WORLD_TITLES.stars, subtitle: "Pikirkan langkah berikutnya dan menangkan giliran melawan Kiko.", tone: "amber", icon: CHALLENGE_ICONS.stars, levels: STARS_LEVELS },
} as const satisfies Record<ChallengeWorldId, ChallengeWorld>;

export { isChallengeWorld } from "../lib/game-types";
