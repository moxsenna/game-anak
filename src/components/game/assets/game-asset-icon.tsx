import type { ReactNode } from "react";
import { ANIMAL_ICONS } from "./animal-icons";
import { FOOD_FRUIT_ICONS } from "./food-fruit-icons";
import { NATURE_WEATHER_ICONS } from "./nature-weather-icons";
import { OBJECT_VEHICLE_ICONS } from "./object-vehicle-icons";
import { UI_ICONS } from "./ui-icons";

export interface GameAssetEntry {
  label: string;
  svg: () => ReactNode;
}

const ALL_ASSETS: Record<string, GameAssetEntry> = {
  ...UI_ICONS,
  ...NATURE_WEATHER_ICONS,
  ...ANIMAL_ICONS,
  ...FOOD_FRUIT_ICONS,
  ...OBJECT_VEHICLE_ICONS,
};

export function lookupGameAsset(token: string | number): GameAssetEntry | undefined {
  if (typeof token === "number") return undefined;
  const direct = ALL_ASSETS[token];
  if (direct) return direct;
  const withVs = ALL_ASSETS[`${token}\uFE0F`];
  if (withVs) return withVs;
  const withoutVs = ALL_ASSETS[token.replace(/\uFE0F/g, "")];
  return withoutVs;
}

export function getGameAssetLabel(token: string | number): string {
  return lookupGameAsset(token)?.label ?? String(token);
}

export interface GameAssetIconProps {
  token: string | number;
  className?: string;
  size?: number;
  title?: string;
}

/**
 * Renders any game emoji/pictograph token as a custom-coded SVG illustration.
 */
export function GameAssetIcon({
  token,
  className = "inline-block size-[1.15em] shrink-0 align-middle",
  size,
  title,
}: GameAssetIconProps) {
  const entry = lookupGameAsset(token);
  if (!entry) {
    return <span>{token}</span>;
  }

  return (
    <svg
      viewBox="0 0 64 64"
      width={size}
      height={size}
      aria-hidden={title ? undefined : "true"}
      aria-label={title}
      role={title ? "img" : undefined}
      className={className}
    >
      {entry.svg()}
    </svg>
  );
}
