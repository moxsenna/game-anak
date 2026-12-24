import { cache } from "react";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { gameSettings } from "@/db/schema";
import { CHALLENGE_WORLDS } from "@/data/challenge-worlds";
import { BALANCE_LEVELS, PATTERN_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { LOGIC_WORLD_IDS, LOGIC_WORLDS } from "@/data/logic-levels";
import { CHALLENGE_WORLD_IDS, type GameModuleId } from "./game-types";
import { WORLD_PRESENTATION } from "./world-presentation";
import { logServerFailure } from "./production-log";
import { isFreeLevel } from "./level-access";

const worlds = [
  {
    id: "target",
    title: "Target Angka",
    levels: TARGET_LEVELS,
  },
  {
    id: "pattern",
    title: "Jembatan Pola",
    levels: PATTERN_LEVELS,
  },
  {
    id: "balance",
    title: "Timbangan Ajaib",
    levels: BALANCE_LEVELS,
  },
  ...LOGIC_WORLD_IDS.map((id) => ({ id, ...LOGIC_WORLDS[id] })),
  ...CHALLENGE_WORLD_IDS.map((id) => ({ id, ...CHALLENGE_WORLDS[id] })),
] as const;

export type CatalogGame = {
  id: GameModuleId;
  href: string;
  title: string;
  subtitle: string;
  published: boolean;
  levelIds: readonly number[];
  freeLevelIds: readonly number[];
};

const defaultGames = worlds.map(({ id, title, levels }) => ({
  id,
  href: `/play/${id}`,
  title,
  subtitle: WORLD_PRESENTATION[id].subtitle,
  levelIds: levels.map((level) => level.id),
  freeLevelIds: levels.filter(isFreeLevel).map((level) => level.id),
}));
export const GAME_LEVEL_IDS: Partial<Record<GameModuleId, readonly number[]>> = Object.fromEntries(
  defaultGames.map(({ id, levelIds }) => [id, levelIds]),
);

export function isGameLevel(module: GameModuleId, levelNumber: number): boolean {
  return GAME_LEVEL_IDS[module]?.includes(levelNumber) ?? false;
}

type GameSettings = typeof gameSettings.$inferSelect;
let lastKnownSettings: GameSettings[] = [];

async function readGameSettings(): Promise<GameSettings[]> {
  if (!process.env.DATABASE_URL) return [];
  lastKnownSettings = await getDb().select().from(gameSettings);
  return lastKnownSettings;
}

function buildCatalog(rows: GameSettings[]): CatalogGame[] {
  const settingsByModule = new Map(rows.map((setting) => [setting.module, setting]));

  return defaultGames.map((world) => {
    const settings = settingsByModule.get(world.id);
    return {
      ...world,
      title: settings?.title ?? world.title,
      subtitle: settings?.description ?? world.subtitle,
      published: settings?.published ?? true,
    };
  });
}

/** A slow database must not keep a child staring at a blank page. */
const CATALOG_WAIT_MS = 2_000;

async function withinTimeLimit<T>(work: Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error("Catalog lookup timed out")), CATALOG_WAIT_MS);
  });
  try {
    return await Promise.race([work, limit]);
  } finally {
    clearTimeout(timer);
  }
}

/** Children can keep playing during a database outage: fall back to the last known settings, then the built-in worlds. */
export const getGameCatalog = cache(async (): Promise<CatalogGame[]> => {
  try {
    return buildCatalog(await withinTimeLimit(readGameSettings()));
  } catch {
    logServerFailure("game_catalog_unavailable", { route: "/play" });
    return buildCatalog(lastKnownSettings);
  }
});

/** Admin forms save what they show, so they must never be filled with fallback values. */
export const getAdminGameCatalog = cache(async (): Promise<CatalogGame[]> => {
  try {
    return buildCatalog(await readGameSettings());
  } catch {
    logServerFailure("game_catalog_unavailable", { route: "/admin/games" });
    throw new Error("Katalog permainan belum bisa dimuat.");
  }
});

export async function getPublishedGame(id: GameModuleId) {
  const game = (await getGameCatalog()).find((item) => item.id === id);
  if (!game?.published) notFound();
  return game;
}

export async function getPublishedGameMetadata(id: GameModuleId) {
  const game = await getPublishedGame(id);
  return { title: game.title, description: game.subtitle };
}
