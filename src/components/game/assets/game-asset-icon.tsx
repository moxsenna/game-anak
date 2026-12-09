import { lookupGameAsset } from "./game-asset-registry";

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
      <use href={entry.href} width="64" height="64" />
    </svg>
  );
}
