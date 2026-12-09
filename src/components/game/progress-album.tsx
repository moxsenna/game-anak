import { GameAssetIcon } from "@/components/game/assets";
import { ModalDialog } from "@/components/ui/modal-dialog";
import type { getProgressBadges } from "@/lib/progress-badges";

export function ProgressAlbum({ open, onClose, badges }: {
  open: boolean;
  onClose: () => void;
  badges: ReturnType<typeof getProgressBadges>;
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Album Stiker Kiko"
      subtitle="Kumpulkan bintang dan selesaikan satu bab untuk membuka stiker."
      align="left"
    >
      <ul className="grid grid-cols-2 gap-2.5">
        {badges.map(({ id, name, token, requirement, unlocked }) => (
          <li
            key={id}
            className={`grid min-w-0 content-start justify-items-center gap-1.5 rounded-2xl border p-2.5 text-center ${unlocked
              ? "border-emerald-300 bg-emerald-50"
              : "border-dashed border-slate-400 bg-white"}`}
          >
            <div className={`grid size-14 place-items-center rounded-[35%] ${unlocked
              ? "-rotate-6 border-2 border-amber-400 bg-amber-100 shadow-[0_2px_0_#d1a553]"
              : "bg-slate-100"}`}>
              <GameAssetIcon token={unlocked ? token : "🔒"} className={unlocked ? "size-9" : "size-6"} />
            </div>
            <h3 className="font-display text-base leading-tight font-semibold">{name}</h3>
            <p className="text-xs font-bold text-[var(--muted)]">
              {unlocked ? "Sudah didapat" : requirement}
            </p>
          </li>
        ))}
      </ul>
    </ModalDialog>
  );
}
