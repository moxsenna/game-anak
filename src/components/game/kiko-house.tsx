"use client";

import { ModalDialog } from "@/components/ui/modal-dialog";
import { useCostume, wearCostume } from "@/hooks/use-costume";
import { COSTUMES, getNextPresent, ROOM_ITEMS } from "@/lib/kiko-rewards";
import { GameAssetIcon, PictureIcon } from "./assets";
import { CostumeIcon, DressedKiko } from "./dressed-kiko";
import { useGameAudio } from "./game-audio-provider";

const CHOICE = "grid min-h-[92px] min-w-0 cursor-pointer content-center justify-items-center gap-1 rounded-2xl border-2 border-sand bg-cream-warm px-1 py-1.5 text-center text-[11px] leading-tight font-bold aria-pressed:border-[var(--gold-outline)] aria-pressed:bg-linear-to-b aria-pressed:from-[var(--gold-top)] aria-pressed:to-[var(--gold-mid)] aria-pressed:shadow-[0_3px_0_var(--gold-outline)] disabled:cursor-not-allowed disabled:border-dashed disabled:border-sand-shadow disabled:bg-[#F4EFE4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest";

/** Kiko's room fills up and his wardrobe opens as the child collects stars. */
export function KikoHouse({ totalStars, onClose }: { totalStars: number; onClose: () => void }) {
  const audio = useGameAudio();
  const worn = useCostume();
  const items = ROOM_ITEMS.filter(({ goal }) => totalStars >= goal);
  const next = getNextPresent(totalStars);

  return (
    <ModalDialog
      open
      onClose={onClose}
      title="Rumah Kiko"
      titleDecoration={<GameAssetIcon token="🏡" />}
      appearance="sheet"
      maxWidthClass="max-w-[344px]"
      align="left"
    >
      <div
        role="img"
        aria-label={items.length ? `Kamar Kiko berisi ${items.map(({ name }) => name).join(", ")}` : "Kamar Kiko masih kosong"}
        className="relative aspect-[4/3] overflow-hidden rounded-[20px] border-[3px] border-[#9D7943] bg-[linear-gradient(#FBE8BE_0_66%,#C98D4C_66%_67.5%,#E5B77C_67.5%)]"
      >
        <span className="absolute top-[10%] left-[14%] h-[34%] w-[26%] rounded-xl border-[3px] border-[#8A5630] bg-linear-to-b from-[#8FD3F5] from-60% to-[#8FCB6B] to-60% before:absolute before:inset-y-0 before:left-1/2 before:w-[3px] before:-translate-x-1/2 before:bg-[#8A5630]" />
        <span className="absolute bottom-[3%] left-1/2 h-[22%] w-[52%] -translate-x-1/2 rounded-[50%] border-[3px] border-[#C45433] bg-[#F7A58B]" />
        {items.map(({ id, picture, x, y, size }) => (
          <span key={id} style={{ left: `${x}%`, top: `${y}%`, width: `${size}%` }} className="absolute aspect-square -translate-1/2">
            <PictureIcon id={picture} className="size-full" />
          </span>
        ))}
        <span className="absolute bottom-[9%] left-1/2 -translate-x-1/2"><DressedKiko pose="menyapa" size={136} /></span>
      </div>

      <p className="mt-3 flex items-center gap-2 rounded-2xl border-2 border-dashed border-[#C2871E] bg-[#FFF8E4] px-3 py-2 text-[13px] leading-snug font-bold">
        <GameAssetIcon token="🎁" className="size-6 shrink-0" />
        {next
          ? <span>Kumpulkan <b>{next.goal - totalStars} bintang lagi</b> untuk membuka {next.name}.</span>
          : <span>Semua hadiah sudah terbuka. Hebat!</span>}
      </p>

      <h3 id="costume-heading" className="font-display mt-4 mb-1.5 text-sm font-bold text-forest">Kostum Kiko</h3>
      <div role="group" aria-labelledby="costume-heading" className="grid grid-cols-3 gap-2 pb-1">
        <button type="button" aria-pressed={worn === null} className={CHOICE} onClick={() => {
          audio.playTap();
          wearCostume(null);
        }}>
          <span className="grid size-11 place-items-center"><GameAssetIcon token="🦌" className="size-9" /></span>
          Tanpa Kostum
        </button>
        {COSTUMES.map(({ id, name, goal }) => {
          const locked = totalStars < goal;
          return (
            <button key={id} type="button" disabled={locked} aria-pressed={worn === id} className={CHOICE} onClick={() => {
              audio.playTap();
              wearCostume(id);
            }}>
              <CostumeIcon costume={id} className={`h-11 w-14 ${locked ? "opacity-35 grayscale" : ""}`} />
              {name}
              {locked ? <span className="inline-flex items-center gap-0.5 text-muted"><GameAssetIcon token="🔒" className="size-3" /> {goal} bintang</span> : null}
            </button>
          );
        })}
      </div>
    </ModalDialog>
  );
}
