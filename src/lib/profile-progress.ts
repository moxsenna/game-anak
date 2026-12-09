import type { LocalProgressSnapshot } from "@/hooks/use-local-progress";
import type { GameModuleId } from "@/lib/game-types";

export interface ProfileProgressReport {
  worlds: { id: GameModuleId; title: string; levelIds: readonly number[] }[];
  profiles: {
    id: string;
    nickname: string;
    entries: { module: GameModuleId; levelNumber: number; stars: number }[];
  }[];
}

export function summarizeProfileProgress(
  worlds: ProfileProgressReport["worlds"],
  entries: ProfileProgressReport["profiles"][number]["entries"],
  local: LocalProgressSnapshot,
) {
  const remoteStars = new Map(entries.map((entry) => [`${entry.module}:${entry.levelNumber}`, entry.stars]));
  const summaries = worlds.map(({ id, title, levelIds }) => {
    const localCompleted = new Set(local.completed[id]);
    let completed = 0;
    let stars = 0;
    for (const levelId of levelIds) {
      const cloud = remoteStars.get(`${id}:${levelId}`);
      const device = localCompleted.has(levelId) ? local.starsByModule[id][levelId] ?? 3 : undefined;
      if (cloud === undefined && device === undefined) continue;
      completed += 1;
      const best = Math.max(cloud ?? 0, device ?? 0);
      if (Number.isInteger(best) && best >= 1 && best <= 3) stars += best;
    }
    return { id, title, completed, stars, total: levelIds.length };
  });
  const played = summaries.filter((world) => world.completed > 0)
    .sort((a, b) => b.stars / b.completed - a.stars / a.completed || b.completed - a.completed);

  return {
    worlds: summaries,
    totalStars: summaries.reduce((total, world) => total + world.stars, 0),
    totalCompleted: summaries.reduce((total, world) => total + world.completed, 0),
    strongest: played[0],
    practice: played.findLast((world) => world.stars < world.completed * 3),
  };
}
