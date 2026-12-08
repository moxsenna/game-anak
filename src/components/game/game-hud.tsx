"use client";

import { GameLink } from "./game-link";
import { TactileButton } from "@/components/ui";
import { GameAssetIcon } from "./assets";
import { KikoMascot } from "./kiko-mascot";

export interface GameHudProps {
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenInstallGuide?: () => void;
  backHref?: string;
  backLabel?: string;
  showBackButton?: boolean;
  playerLabel?: string;
  playerAvatar?: string;
  onPlayerClick?: () => void;
}

/**
 * Mobile-game top HUD with player/star capsule and circular 3D utility buttons.
 */
export function GameHud({
  stars,
  isMuted,
  onToggleMute,
  onOpenInstallGuide,
  backHref = "/play",
  backLabel = "Menu",
  showBackButton = true,
  playerLabel,
  playerAvatar,
  onPlayerClick,
}: GameHudProps) {
  const playerContent = (
    <>
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-100 text-lg"
      >
        {playerAvatar ? <GameAssetIcon token={playerAvatar} className="size-6" /> : <KikoMascot pose="menyapa" size={26} />}
      </span>
      <span className="font-display max-w-28 truncate text-sm font-bold text-[var(--text)]">
        {playerLabel}
      </span>
    </>
  );

  return (
    <header className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {showBackButton ? (
          <GameLink
            href={backHref}
            aria-label={`Kembali ke ${backLabel}`}
            title={`Kembali ke ${backLabel}`}
            className="game-gloss font-display inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-slate-300 bg-gradient-to-b from-white to-slate-100 text-lg font-bold text-[var(--text)] shadow-[0_4px_0_#94A3B8] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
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
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-white bg-white/95 py-1 pr-3 pl-1.5 shadow-[0_4px_0_rgba(148,163,184,0.65)] transition-transform hover:-translate-y-0.5 active:translate-y-0.5"
            >
              {playerContent}
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full border-2 border-white bg-white/90 py-1 pr-3 pl-1.5 shadow-[0_4px_0_rgba(148,163,184,0.65)]">
              {playerContent}
            </div>
          )
        ) : null}

        {/* Glossy Star Counter Capsule */}
        <div
          aria-label={`${stars} Bintang`}
          className="relative inline-flex items-center gap-2 rounded-full border-2 border-amber-700 bg-gradient-to-b from-slate-800 to-slate-900 py-1.5 pr-4 pl-2 text-white shadow-[0_4px_0_#1E293B]"
        >
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 text-sm shadow-[0_2px_0_#B45309]"
          >
            <GameAssetIcon token="⭐" className="size-4" />
          </span>
          <span className="font-display text-base font-bold tracking-wide text-amber-300">
            {stars}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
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
