"use client";

import type { ReactNode } from "react";
import { GameLink } from "./game-link";
import { TactileButton } from "@/components/ui";
import { GameAssetIcon } from "./assets";

export interface GameHudProps {
  stars: number;
  levelControl?: ReactNode;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenInstallGuide?: () => void;
  backHref?: string;
  backLabel?: string;
}

/**
 * The bar above a level: back home, level map, stars and sound. The home screen has its own (home/home-chrome.tsx).
 */
export function GameHud({
  stars,
  levelControl,
  isMuted,
  onToggleMute,
  onOpenInstallGuide,
  backHref = "/play",
  backLabel = "Menu",
}: GameHudProps) {
  const starCapsule = (
    <div
      aria-label={`${stars} Bintang`}
      className={`storybook-hud-stars inline-flex shrink-0 items-center gap-[6px] rounded-full border-[2.5px] border-[var(--gold-deep)] bg-linear-to-b from-[#4B2E19] to-[#2F1A0D] pl-1 shadow-[0_3.5px_0_#7C3C04] ${levelControl ? "py-0.5 pr-2 max-[350px]:gap-1 max-[350px]:pr-1.5" : "py-[3px] pr-3"}`}
    >
      <span aria-hidden="true" className={`grid place-items-center rounded-full border-[1.5px] border-[#92400E] bg-linear-to-b from-[#FFF08A] to-[#F59E0B] ${levelControl ? "size-[22px]" : "size-[26px]"}`}>
        <GameAssetIcon token="⭐" className={levelControl ? "size-3.5" : "size-4"} />
      </span>
      <span className={`font-display font-bold tabular-nums text-[var(--gold-top)] ${levelControl ? "text-[13.5px]" : "text-[15px]"}`}>{stars}</span>
    </div>
  );

  return (
    <header className="storybook-hud flex items-center justify-between gap-2 max-[350px]:gap-1.5">
      <div className="flex min-w-0 items-center gap-[7px] max-[350px]:gap-1.5">
        <GameLink
          href={backHref}
          aria-label={`Kembali ke ${backLabel}`}
          title={`Kembali ke ${backLabel}`}
          className="toy-face toy-cream toy-press game-gloss grid size-11 shrink-0 place-items-center rounded-[15px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
        >
          <span className="relative z-10 flex items-center justify-center" aria-hidden="true">
            <GameAssetIcon token="🏠" className="size-5" />
          </span>
        </GameLink>

        {levelControl ?? starCapsule}
      </div>

      <div className="flex shrink-0 items-center gap-[7px] max-[350px]:gap-1.5">
        {levelControl ? starCapsule : null}
        {onOpenInstallGuide ? (
          <TactileButton
            variant="surface"
            size="icon"
            onClick={onOpenInstallGuide}
            aria-label="Panduan Simpan ke HP"
            title="Panduan Simpan ke HP"
          >
            <GameAssetIcon token="📲" className="size-5" />
          </TactileButton>
        ) : null}

        <TactileButton
          variant={isMuted ? "surface" : "amber"}
          size="icon"
          onClick={onToggleMute}
          aria-label={isMuted ? "Aktifkan suara" : "Matikan suara"}
          title={isMuted ? "Aktifkan suara" : "Matikan suara"}
        >
          <GameAssetIcon token={isMuted ? "🔇" : "🔊"} className="size-5" />
        </TactileButton>
      </div>
    </header>
  );
}
