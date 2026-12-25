import { memo } from "react";
import type { GameModuleId } from "@/lib/game-types";
import { Plant } from "./world-landmarks";
import styles from "./world-map.module.css";

type PlantKind = Parameters<typeof Plant>[0]["kind"];

interface Region {
  ground: string;
  /** Soft hills and patches on the ground. */
  shade: string;
  plants: readonly [PlantKind, PlantKind, PlantKind];
  /** A picture from the storybook set that fits the place. */
  extra: string;
  ink?: string;
}

/** The land around every world. The regions flow into each other from a sunny morning to a starry night. */
const REGIONS: Record<GameModuleId, Region> = {
  balance: { ground: "#A9DE78", shade: "#93CF62", plants: ["fruitTree", "tree", "flowers"], extra: "1f9fa" },
  pattern: { ground: "#86D08C", shade: "#6FC07B", plants: ["pine", "tree", "reeds"], extra: "1f438" },
  target: { ground: "#F8DFA0", shade: "#EFCB82", plants: ["palm", "rock", "shell"], extra: "1f981" },
  maze: { ground: "#4FC3D6", shade: "#39B1C8", plants: ["palm", "rock", "shell"], extra: "1f433", ink: "#1F5237" },
  sorting: { ground: "#F5D6A0", shade: "#E8C283", plants: ["tree", "bush", "flowers"], extra: "1f4e6" },
  story: { ground: "#CDB4F0", shade: "#BB9EE6", plants: ["crystal", "crystal", "flowers"], extra: "1f989", ink: "#3E2C80" },
  detective: { ground: "#F4E2BE", shade: "#E7CE9E", plants: ["topiary", "lamp", "flowers"], extra: "1f98a" },
  shapes: { ground: "#A5E0D2", shade: "#8DD1C1", plants: ["tree", "topiary", "flowers"], extra: "1f9e9" },
  machine: { ground: "#B5CADF", shade: "#9FB8D1", plants: ["lamp", "rock", "bush"], extra: "1f4a1", ink: "#2F4258" },
  trains: { ground: "#9FD67F", shade: "#89C669", plants: ["pine", "pine", "tuft"], extra: "1f689" },
  garden: { ground: "#C3E681", shade: "#AFD96A", plants: ["fruitTree", "bush", "flowers"], extra: "1f41d" },
  stars: { ground: "#3A2D7C", shade: "#2D2266", plants: ["pine", "crystal", "star"], extra: "1f680", ink: "#17103A" },
};

const picture = (code: string) => `/icons/game/storybook/${code}.webp`;

/** Only drawn next to the map on wide screens. */
function Outskirts({ region, side }: { region: Region; side: "left" | "right" }) {
  const [tall, second, low] = region.plants;
  return (
    <svg viewBox="0 0 400 212" aria-hidden="true" className={styles.outskirts} data-side={side}>
      <Plant kind={tall} x={300} y={78} scale={1.25} ink={region.ink} /><Plant kind={low} x={212} y={60} ink={region.ink} />
      <Plant kind={second} x={120} y={112} scale={1.35} ink={region.ink} /><Plant kind={tall} x={48} y={176} scale={1.4} ink={region.ink} />
      <Plant kind={low} x={330} y={170} scale={1.1} ink={region.ink} /><Plant kind={second} x={232} y={186} scale={1.1} ink={region.ink} />
    </svg>
  );
}

/** The ground of one world. It fills the whole width and overlaps the land above it with a wavy edge. */
export const WorldRegion = memo(function WorldRegion({ world, index }: { world: GameModuleId; index: number }) {
  const region = REGIONS[world];
  const wave = index % 2
    ? "M0 20Q70-6 150 16T290 10 390 22V270H0Z"
    : "M0 10Q60 28 140 10T270 18 390 6V270H0Z";
  const [tall, second, low] = region.plants;
  const isLeft = index % 2 === 0;
  // The free corner lies across from the landmark.
  const x = (value: number) => isLeft ? value : 390 - value;
  return (
    <div className={styles.region} style={{ "--row": index, "--ground": region.ground } as React.CSSProperties}>
      <svg viewBox="0 0 390 262" preserveAspectRatio="none" aria-hidden="true" className={styles.ground}>
        <path d={wave} fill="#2B1F16" opacity=".12" transform="translate(0 -5)" />
        <path d={wave} fill={region.ground} />
        <path d="M0 120Q80 84 170 118T390 104V160Q290 136 190 158T0 152Z" fill={region.shade} opacity=".55" />
      </svg>
      <Outskirts region={region} side="left" /><Outskirts region={region} side="right" />
      <svg viewBox="0 0 390 212" aria-hidden="true" className={styles.nature}>
        <Plant kind={tall} x={x(362)} y={106} scale={1.15} ink={region.ink} />
        <Plant kind={low} x={x(306)} y={112} ink={region.ink} />
        <image href={picture(region.extra)} x={x(330) - 20} y={118} width="40" height="40" />
        <Plant kind={second} x={x(372)} y={186} scale={1.05} ink={region.ink} />
        <Plant kind={low} x={x(14)} y={24} scale={.9} ink={region.ink} />
      </svg>
    </div>
  );
});
