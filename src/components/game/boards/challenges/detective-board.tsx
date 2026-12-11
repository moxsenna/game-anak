"use client";

import { useRef, useState } from "react";
import { PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { TactileButton } from "@/components/ui/tactile-button";
import { checkAssignments, type DetectiveLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

const FEEDBACK = {
  incomplete: "Bagikan hadiah ke semua hewan dulu ya.",
  duplicate: "Satu hadiah hanya boleh diberikan ke satu hewan.",
  incorrect: "Hmm, masih ada yang belum cocok dengan petunjuk. Coba cek lagi!",
  correct: "Semua hadiah sampai ke pemiliknya!",
};

export function DetectiveBoard({ level, onMove, onMistake, onSolve }: { level: DetectiveLevel } & LogicGameActions) {
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const handledTouch = useRef(false);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [activeAnimal, setActiveAnimal] = useState<string>();
  const [selectedGift, setSelectedGift] = useState<string>();
  const [result, setResult] = useState<keyof typeof FEEDBACK>();
  const solved = result === "correct";
  const gifts = new Map(level.gifts.map((gift) => [gift.id, gift]));
  const assignedGiftIds = new Set(Object.values(assignments));

  function assign(giftId: string, animalId: string) {
    setAssignments((previous) => ({
      ...Object.fromEntries(Object.entries(previous).filter(([, gift]) => gift !== giftId)),
      [animalId]: giftId,
    }));
    setSelectedGift(undefined);
    setActiveAnimal(undefined);
    setResult(undefined);
    onMove();
  }

  function unassign(animalId: string) {
    if (solved || !assignments[animalId]) return;
    setActiveAnimal(undefined);
    setAssignments((previous) => {
      const next = { ...previous };
      delete next[animalId];
      return next;
    });
    setResult(undefined);
    onMove();
  }

  function check() {
    const outcome = checkAssignments(level, assignments);
    setResult(outcome);
    if (outcome === "correct") onSolve();
    else if (outcome !== "incomplete") onMistake();
  }

  return (
    <PuzzleDragArea
      onDrop={assign}
      preview={(id) => {
        const icon = gifts.get(id)?.icon;
        return icon ? <GameAssetIcon token={icon} className="size-7" /> : undefined;
      }}
    >
      <section aria-labelledby="detective-clues" data-kiko-clue="detective-clues">
        <h2 id="detective-clues" className="font-display mb-1.5 flex items-center gap-1.5 text-base font-bold">
          <GameAssetIcon token="🔎" className="size-5" /> Petunjuk Detektif
        </h2>
        <ul className="grid gap-1.5 text-sm font-bold">
          {level.clues.map(({ animal, gift, excludes }) => {
            const who = level.animals.find(({ id }) => id === animal)!;
            const what = gifts.get(gift)!;
            return (
              <li
                key={`${animal}-${gift}`}
                className={styles.clueStrip}
              >
                <GameAssetIcon token={who.icon} className="size-5" />
                <span>
                  <strong>{who.label}</strong>{" "}
                  <span className={excludes ? "text-rose-700 underline decoration-wavy" : "text-emerald-800"}>
                    {excludes ? "BUKAN" : "mendapat"}
                  </span>{" "}
                  {what.label.toLowerCase()} <GameAssetIcon token={what.icon} className="inline-block size-5 align-middle" />
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        Seret hadiah ke tokoh, atau ketuk hadiah dan tokohnya. Ketuk hadiah yang terpasang untuk melepas.
      </p>

      <div role="group" aria-label="Tempat hadiah" className="grid grid-cols-2 gap-2.5 min-[380px]:grid-cols-3">
        {level.animals.map((animal) => {
          const gift = gifts.get(assignments[animal.id]);
          const hasGift = Boolean(gift);
          return (
            <button
              key={animal.id}
              data-kiko-target={`animal-${animal.id}`}
              type="button"
              disabled={solved}
              data-puzzle-drop={solved ? undefined : animal.id}
              data-active={activeAnimal === animal.id || undefined}
              aria-pressed={activeAnimal === animal.id}
              className={`${styles.control} ${styles.detectiveCard} grid content-center gap-1.5 p-2.5 text-sm font-bold`}
              aria-label={`${animal.label}, ${gift ? `hadiah ${gift.label}, ketuk untuk melepas` : "belum mendapat hadiah"}`}
              onClick={() => {
                if (selectedGift) {
                  assign(selectedGift, animal.id);
                } else if (hasGift) {
                  unassign(animal.id);
                } else {
                  setActiveAnimal(activeAnimal === animal.id ? undefined : animal.id);
                  setResult(undefined);
                }
              }}
            >
              <span className="flex items-center justify-center gap-1 text-base">
                <GameAssetIcon token={animal.icon} className="size-6" />
                <span>{animal.label}</span>
              </span>
              <span
                className={[
                  "inline-flex items-center justify-center gap-1 rounded-lg px-2 py-1 text-xs",
                  hasGift ? "border border-sand bg-cream-warm text-ink shadow-[0_2px_0_#B7945E]" : "border border-dashed border-sand-shadow text-muted",
                ].join(" ")}
              >
                <GameAssetIcon token={gift ? gift.icon : "🎁"} className="size-4" />
                <span>{gift?.label ?? "Kosong"}</span>
                {hasGift && !solved ? <span aria-hidden="true" className="text-[10px] text-muted">· Lepas</span> : null}
              </span>
            </button>
          );
        })}
      </div>

      <PuzzleTray label="Pilihan hadiah">
        {level.gifts.map((gift) => {
          const isUsed = assignedGiftIds.has(gift.id);
          const isSelected = selectedGift === gift.id;
          return (
            <TactileButton
              key={gift.id}
              data-kiko-target={`gift-${gift.id}`}
              aria-label={`Hadiah ${gift.label}${isUsed ? ", sudah dibagikan" : ""}`}
              data-puzzle-drag={solved ? undefined : gift.id}
              variant={isSelected ? "amber" : "surface"}
              aria-pressed={isSelected}
              disabled={solved}
              className={`min-h-12 px-2.5! py-2! ${isSelected ? "" : styles.gift}`}
              onClick={() => {
                if (activeAnimal) {
                  assign(gift.id, activeAnimal);
                  return;
                }
                setSelectedGift(isSelected ? undefined : gift.id);
                setResult(undefined);
                onMove();
              }}
            >
              <span aria-hidden="true" className="mr-1 inline-flex items-center">
                <GameAssetIcon token={gift.icon} className="size-5" />
              </span>
              <span>{gift.label}</span>
              {isUsed ? (
                <span aria-hidden="true" className="inline-flex items-center rounded-full border border-[#5C2DC2]/40 bg-cream px-1 text-[10px] font-bold text-forest">
                  <GameAssetIcon token="✓" className="size-3.5" />
                </span>
              ) : null}
            </TactileButton>
          );
        })}
      </PuzzleTray>

      <TactileButton
        variant="success"
        disabled={solved}
        className="touch-manipulation"
        data-kiko-target="check-gifts"
        onPointerDown={(event) => {
          handledTouch.current = false;
          touch.current = event.pointerType === "touch" && event.isPrimary
            ? { id: event.pointerId, x: event.clientX, y: event.clientY }
            : null;
        }}
        onPointerCancel={() => { touch.current = null; }}
        onPointerUp={(event) => {
          const start = touch.current;
          touch.current = null;
          if (!start || start.id !== event.pointerId || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 10) return;
          handledTouch.current = true;
          check();
        }}
        onClick={(event) => {
          if (event.detail === 0 || !handledTouch.current) check();
        }}
      >
        Periksa Hadiah
      </TactileButton>
      <LogicFeedback message={result ? FEEDBACK[result] : ""} wrong={Boolean(result && !solved)} />
    </PuzzleDragArea>
  );
}
