import { cache } from "react";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { gameSettings } from "@/db/schema";
import { GAME_MODULE_IDS, type GameModuleId } from "./game-types";
import { WORLD_TITLES } from "./world-info";
import { WORLD_ORDER, WORLD_PRESENTATION } from "./world-presentation";
import { logServerFailure } from "./production-log";
import { isFreeLevel, LEVELS_PER_WORLD } from "./level-access";

const LEVEL_IDS = Array.from({ length: LEVELS_PER_WORLD }, (_, index) => index + 1);

export type CatalogGame = {
  id: GameModuleId;
  href: string;
  title: string;
  subtitle: string;
  published: boolean;
  levelIds: readonly number[];
  freeLevelIds: readonly number[];
};

// The level files are checked against LEVELS_PER_WORLD in tests, so the server does not have to load them here.
const defaultGames = WORLD_ORDER.map((id) => ({
  id,
  href: `/play/${id}`,
  title: WORLD_TITLES[id],
  subtitle: WORLD_PRESENTATION[id].subtitle,
  levelIds: LEVEL_IDS,
  freeLevelIds: LEVEL_IDS.filter((level) => isFreeLevel({ id: level })),
}));

export const GAME_LEVEL_IDS: Record<GameModuleId, readonly number[]> = Object.fromEntries(GAME_MODULE_IDS.map((id) => [id, LEVEL_IDS])) as Record<GameModuleId, number[]>;

/** Also filters out results of worlds that were taken out of the game. */
export function isGameLevel(module: string, levelNumber: number): module is GameModuleId {
  return GAME_LEVEL_IDS[module as GameModuleId]?.includes(levelNumber) ?? false;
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
