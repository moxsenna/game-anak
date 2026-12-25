"use client";

import type { ReactNode } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import { GameLink } from "@/components/game/game-link";
import { KikoMascot } from "@/components/game/kiko-mascot";
import { TactileButton } from "@/components/ui/tactile-button";
import styles from "./home-chrome.module.css";

export function HomeTopBar({ playerLabel, playerAvatar, stars, isMuted, ageLabel, onOpenProfiles, onToggleMute, onOpenParent, onChangeAge }: {
  playerLabel: string;
  playerAvatar?: string;
  stars: number;
  isMuted: boolean;
  /** Undefined while there is nothing to change yet. */
  ageLabel?: string;
  onOpenProfiles: () => void;
  onToggleMute: () => void;
  onOpenParent: () => void;
  onChangeAge: () => void;
}) {
  const soundLabel = isMuted ? "Aktifkan suara" : "Matikan suara";
  return (
    <header className={styles.top}>
      <div className={styles.row}>
        <button type="button" onClick={onOpenProfiles} aria-label={`Ganti profil (${playerLabel})`} className={styles.player}>
          <span aria-hidden="true" className={styles.avatar}>
            {playerAvatar ? <GameAssetIcon token={playerAvatar} className="size-[26px]" /> : <KikoMascot pose="menyapa" size={28} />}
          </span>
          <span className={styles.playerName}>{playerLabel}</span>
        </button>
        <div aria-label={`${stars} Bintang`} className={styles.stars}><GameAssetIcon token="⭐" className="size-5" /><span aria-hidden="true">{stars}</span></div>
        <div className={styles.tools}>
          <TactileButton variant={isMuted ? "surface" : "amber"} size="icon" onClick={onToggleMute} aria-label={soundLabel} title={soundLabel}>
            <GameAssetIcon token={isMuted ? "🔇" : "🔊"} className="size-5" />
          </TactileButton>
          <TactileButton variant="surface" size="icon" onClick={onOpenParent} aria-label="Pojok Orang Tua" aria-haspopup="dialog" title="Pojok Orang Tua">
            <GameAssetIcon token="⚙️" className="size-5" />
          </TactileButton>
        </div>
      </div>
      {ageLabel ? (
        <button type="button" aria-haspopup="dialog" onClick={onChangeAge} className={styles.age}><span>{ageLabel}</span></button>
      ) : null}
    </header>
  );
}

function DockButton({ token, text, badge, ...props }: { token: string; text: string; badge?: number; "aria-label": string; "aria-description"?: string; onClick: () => void }) {
  return (
    <button type="button" aria-haspopup="dialog" {...props} className={`toy-face toy-cream toy-press ${styles.dockButton}`}>
      <GameAssetIcon token={token} className={styles.dockIcon} />
      <span aria-hidden="true">{text}</span>
      {badge ? <span aria-hidden="true" className={styles.badge}>{badge}</span> : null}
    </button>
  );
}

/** Always under the thumb: the sticker album, the big play button and Kiko's house. */
export function HomeDock({ action, href, detail, stickerCount, onPlay, onOpenAlbum, onOpenHouse }: {
  action: string;
  href: string;
  detail?: ReactNode;
  stickerCount: number;
  onPlay?: () => void;
  onOpenAlbum: () => void;
  onOpenHouse: () => void;
}) {
  return (
    <div className={styles.dock}>
      <DockButton token="🏆" text="Album" badge={stickerCount} aria-label="Album Stiker Kiko" aria-description={`${stickerCount} stiker terkumpul`} onClick={onOpenAlbum} />
      <GameLink href={href} aria-label={action} onNavigate={onPlay} className={`toy-face toy-gold toy-press game-gloss ${styles.play}`}>
        <span aria-hidden="true" className={styles.playIcon}><svg viewBox="0 0 24 24"><path d="M7 4.500V19.500L20 12Z" /></svg></span>
        <span className={styles.playText}>
          <span className={styles.playAction}>{action}</span>
          {detail ? <span className={styles.playDetail}>{detail}</span> : null}
        </span>
      </GameLink>
      <DockButton token="🏡" text="Rumah" aria-label="Buka Rumah Kiko" onClick={onOpenHouse} />
    </div>
  );
}
