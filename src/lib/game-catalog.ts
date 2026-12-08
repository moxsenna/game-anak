import { cache } from "react";
import { notFound } from "next/navigation";
import { getDb } from "@/db";
import { gameSettings } from "@/db/schema";
import { CHALLENGE_WORLDS } from "@/data/challenge-worlds";
import { BALANCE_LEVELS, PATTERN_LEVELS, TARGET_LEVELS } from "@/data/levels";
import { LOGIC_WORLD_IDS, LOGIC_WORLDS } from "@/data/logic-levels";
import { CHALLENGE_WORLD_IDS, type GameModuleId } from "./game-types";
import { logServerFailure } from "./production-log";
import { isFreeLevel } from "./level-access";

const worlds = [
  {
    id: "target",
    title: "Target Angka",
    subtitle: "Gabungkan kartu untuk mencapai angka tujuan.",
    levels: TARGET_LEVELS,
  },
  {
    id: "pattern",
    title: "Jembatan Pola",
    subtitle: "Isi keping yang hilang agar Kiko bisa menyeberang.",
    levels: PATTERN_LEVELS,
  },
  {
    id: "balance",
    title: "Timbangan Ajaib",
    subtitle: "Samakan jumlah di kedua sisi timbangan.",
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

let lastKnownSettings: (typeof gameSettings.$inferSelect)[] = [];
let settingsRead: Promise<void> | undefined;
let retrySettingsAfter = 0;

export const getGameCatalog = cache(async (): Promise<CatalogGame[]> => {
  if (process.env.DATABASE_URL && Date.now() >= retrySettingsAfter) {
    settingsRead ??= (async () => {
      try {
        lastKnownSettings = await getDb().select().from(gameSettings);
      } catch {
        retrySettingsAfter = Date.now() + 15_000;
        logServerFailure("game_catalog_unavailable", { route: "/play" });
      }
    })().finally(() => { settingsRead = undefined; });
    await settingsRead;
  }
  const settingsByModule = new Map(lastKnownSettings.map((setting) => [setting.module, setting]));

  return worlds.map((world) => {
    const settings = settingsByModule.get(world.id);
    return {
      id: world.id,
      href: `/play/${world.id}`,
      title: settings?.title ?? world.title,
      subtitle: settings?.description ?? world.subtitle,
      published: settings?.published ?? true,
      levelIds: world.levels.map((level) => level.id),
      freeLevelIds: world.levels.filter(isFreeLevel).map((level) => level.id),
    };
  });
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
