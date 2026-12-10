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

export function GameAssetIcon({
  token,
  className = "inline-block size-[1.15em] shrink-0 align-middle",
  size,
  title,
}: GameAssetIconProps) {
  const entry = lookupGameAsset(token);
  if (!entry) return <span>{token}</span>;

  if (entry.href.endsWith(".webp")) {
    return (
      // Offline-friendly, pre-sized artwork served directly by the game cache.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={entry.href}
        width={size ?? 128}
        height={size ?? 128}
        alt={title ?? ""}
        className={`object-contain ${className}`}
        decoding="async"
        draggable={false}
      />
    );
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

const PICTOGRAPH = /(\p{Extended_Pictographic}\uFE0F?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*)/u;

/** Illustrates pictographs embedded in level hints while preserving the surrounding text. */
export function GameAssetText({ text }: { text: string }) {
  return text.split(PICTOGRAPH).map((part, index) =>
    index % 2 === 1 && lookupGameAsset(part) ? (
      <GameAssetIcon key={index} token={part} title={getGameAssetLabel(part)} />
    ) : part,
  );
}
