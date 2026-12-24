import { GameAssetIcon } from "@/components/game/assets";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { CHAPTER_STORIES } from "@/data/chapter-stories";
import type { getStickerAlbum } from "@/lib/progress-badges";
import { WORLD_PRESENTATION } from "@/lib/world-presentation";

function Stamp({ label, token, unlocked }: { label: string; token: string; unlocked: boolean }) {
  return (
    <li
      aria-label={`${label}, ${unlocked ? "sudah didapat" : "belum didapat"}`}
      className={`grid size-[34px] place-items-center rounded-full border-2 ${unlocked
        ? "border-[var(--gold-outline)] bg-linear-to-b from-[var(--gold-top)] to-[var(--gold-mid)] shadow-[0_2px_0_var(--gold-outline)]"
        : "border-dashed border-sand-shadow bg-[#F4EFE4]"}`}
    >
      <GameAssetIcon token={token} className={`size-5 ${unlocked ? "" : "opacity-30 grayscale"}`} />
    </li>
  );
}

export function ProgressAlbum({ open, onClose, album, playerLabel }: {
  open: boolean;
  onClose: () => void;
  playerLabel?: string;
  album: ReturnType<typeof getStickerAlbum>;
}) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title="Album Stiker Kiko"
      titleDecoration={<GameAssetIcon token="🏆" />}
      subtitle={`${album.unlockedCount} dari ${album.total} stiker sudah terbuka${playerLabel ? ` untuk ${playerLabel}` : ""}.`}
      appearance="sheet"
      maxWidthClass="max-w-[344px]"
      align="left"
    >
      <h3 className="font-display mb-1.5 text-sm font-bold text-forest">Stiker Bintang</h3>
      <ul className="grid grid-cols-4 gap-1.5">
        {album.stars.map(({ id, name, token, requirement, unlocked }) => (
          <li
            key={id}
            className={`grid min-w-0 content-start justify-items-center gap-1 rounded-2xl border-2 px-1 py-2 text-center ${unlocked
              ? "border-sand bg-cream-warm"
              : "border-dashed border-sand-shadow bg-[#F4EFE4]"}`}
          >
            <GameAssetIcon token={token} className={`size-7 ${unlocked ? "" : "opacity-30 grayscale"}`} />
            <span className="font-display text-[11px] leading-tight font-bold">{name}</span>
            <span className="text-[10px] leading-[1.1] font-bold text-muted">{unlocked ? "Sudah didapat" : requirement}</span>
          </li>
        ))}
      </ul>

      <h3 className="font-display mt-4 text-sm font-bold text-forest">Stiker Dunia</h3>
      <p className="mb-2 text-xs font-bold text-muted">Stiker pertama terbuka setelah 5 level. Sisanya, satu untuk tiap bab yang tamat.</p>
      <ul className="grid gap-2 pb-1">
        {album.worlds.map(({ id, title, started, chapters }) => {
          const { art, border, icon } = WORLD_PRESENTATION[id];
          return (
            <li key={id} style={{ backgroundColor: art, borderColor: border }} className="rounded-2xl border-2 px-2.5 py-2">
              <h4 className="font-display mb-1.5 text-[13px] leading-tight font-bold">{title}</h4>
              <ul className="flex flex-wrap gap-1.5">
                <Stamp label={`Penjelajah ${title}`} token={icon} unlocked={started} />
                {chapters.map((unlocked, index) => (
                  <Stamp key={index} label={`Bab ${index + 1}, ${CHAPTER_STORIES[index].place}`} token={CHAPTER_STORIES[index].token} unlocked={unlocked} />
                ))}
              </ul>
            </li>
          );
        })}
      </ul>
    </ModalDialog>
  );
}
