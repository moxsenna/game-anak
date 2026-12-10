import { GameAssetIcon } from "@/components/game/assets";
import { ModalDialog } from "@/components/ui/modal-dialog";
import type { getProgressBadges } from "@/lib/progress-badges";

export function ProgressAlbum({ open, onClose, badges, playerLabel }: {
  open: boolean;
  onClose: () => void;
  playerLabel?: string;
  badges: ReturnType<typeof getProgressBadges>;
}) {
  const unlockedCount = badges.filter(({ unlocked }) => unlocked).length;
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Album Stiker Kiko"
      titleDecoration={<GameAssetIcon token="🏆" />}
      subtitle={`${unlockedCount} dari ${badges.length} stiker sudah terbuka${playerLabel ? ` untuk ${playerLabel}` : ""}.`}
      appearance="sheet"
      maxWidthClass="max-w-[332px]"
      align="left"
    >
      <ul className="grid grid-cols-3 gap-2">
        {badges.map(({ id, name, token, requirement, unlocked }) => (
          <li
            key={id}
            className={`grid min-w-0 content-start justify-items-center gap-1 rounded-2xl border-2 px-1.5 py-2.5 text-center ${unlocked
              ? "border-sand bg-cream-warm"
              : "border-dashed border-sand-shadow bg-[#F4EFE4]"}`}
          >
            <GameAssetIcon token={unlocked ? token : "🔒"} className="size-7" />
            <h3 className="font-display text-[11px] leading-tight font-bold">{name}</h3>
            <p className="text-[10px] leading-[1.05] font-bold text-muted">
              {unlocked ? "Sudah didapat" : requirement}
            </p>
          </li>
        ))}
      </ul>
    </ModalDialog>
  );
}
