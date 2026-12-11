"use client";

import type { ReactNode } from "react";
import { GameLink } from "./game-link";
import { TactileButton } from "@/components/ui";
import { GameAssetIcon } from "./assets";
import { KikoMascot } from "./kiko-mascot";

export interface GameHudProps {
  stars: number;
  levelControl?: ReactNode;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenAlbum?: () => void;
  stickerCount?: number;
  stickerTotal?: number;
  onOpenParent?: () => void;
  onOpenInstallGuide?: () => void;
  backHref?: string;
  backLabel?: string;
  showBackButton?: boolean;
  playerLabel?: string;
  playerAvatar?: string;
  onPlayerClick?: () => void;
}

/**
 * Player and star capsules with 2.5D utility controls.
 */
export function GameHud({
  stars,
  levelControl,
  isMuted,
  onToggleMute,
  onOpenAlbum,
  stickerCount = 0,
  stickerTotal,
  onOpenParent,
  onOpenInstallGuide,
  backHref = "/play",
  backLabel = "Menu",
  showBackButton = true,
  playerLabel,
  playerAvatar,
  onPlayerClick,
}: GameHudProps) {
  const playerClass = "inline-flex min-h-11 min-w-0 items-center gap-[7px] rounded-full border-[2.5px] border-[#9D7943] bg-cream py-[3px] pr-[11px] pl-1 shadow-[0_3.5px_0_#9D7943] max-[360px]:gap-1 max-[360px]:pr-1.5";
  const playerContent = (
    <>
      <span
        aria-hidden="true"
        className="grid size-[30px] shrink-0 place-items-center rounded-full border-2 border-[var(--gold-outline)] bg-linear-to-b from-[var(--gold-top)] to-[var(--gold-mid)] max-[360px]:size-6"
      >
        {playerAvatar ? <GameAssetIcon token={playerAvatar} className="size-6 max-[360px]:size-5" /> : <KikoMascot pose="menyapa" size={26} className="max-[360px]:size-5" />}
      </span>
      <span className="font-display min-w-0 max-w-24 truncate text-sm font-bold text-[var(--text)] max-[360px]:text-xs">
        {playerLabel}
      </span>
    </>
  );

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
        {showBackButton ? (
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
        ) : playerLabel ? (
          onPlayerClick ? (
            <button
              type="button"
              onClick={onPlayerClick}
              aria-label={`Ganti profil (${playerLabel})`}
              className={`${playerClass} cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest`}
            >
              {playerContent}
            </button>
          ) : (
            <div className={playerClass}>
              {playerContent}
            </div>
          )
        ) : null}

        {levelControl ?? starCapsule}
      </div>

      <div className="flex shrink-0 items-center gap-[7px] max-[350px]:gap-1.5">
        {levelControl ? starCapsule : null}
        {onOpenAlbum ? (
          <div className="relative">
            <TactileButton
              variant="surface"
              size="icon"
              onClick={onOpenAlbum}
              aria-label="Album Stiker Kiko"
              aria-description={`${stickerCount} stiker terkumpul`}
              aria-haspopup="dialog"
              title="Album Stiker Kiko"
            >
              <GameAssetIcon token="🏆" className="size-5" />
            </TactileButton>
            <span aria-hidden="true" className="pointer-events-none absolute -top-1 -right-1 rounded-full border-2 border-cream bg-[var(--coral-mid)] px-1 font-sans text-[10px] leading-tight font-black text-[#381408]">
              {stickerTotal === undefined ? stickerCount : `${stickerCount}/${stickerTotal}`}
            </span>
          </div>
        ) : null}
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

        {onOpenParent ? (
          <TactileButton
            variant="surface"
            size="icon"
            onClick={onOpenParent}
            aria-label="Pojok Orang Tua"
            aria-haspopup="dialog"
            title="Pojok Orang Tua"
          >
            <GameAssetIcon token="⚙️" className="size-5" />
          </TactileButton>
        ) : null}
      </div>
    </header>
  );
}
