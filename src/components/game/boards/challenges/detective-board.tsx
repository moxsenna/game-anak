"use client";

import { useRef, useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { TactileButton } from "@/components/ui/tactile-button";
import { checkAssignments, type DetectiveLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

const FEEDBACK = {
  choose: "Pilih hadiah di bawah dulu, lalu ketuk hewan tujuannya.",
  incomplete: "Bagikan hadiah ke semua hewan dulu ya.",
  duplicate: "Satu hadiah hanya boleh diberikan ke satu hewan.",
  incorrect: "Hmm, masih ada yang belum cocok dengan petunjuk. Coba cek lagi!",
  correct: "Semua hadiah sampai ke pemiliknya!",
};

export function DetectiveBoard({ level, onMove, onMistake, onSolve }: { level: DetectiveLevel } & LogicGameActions) {
  const touch = useRef<{ id: number; x: number; y: number } | null>(null);
  const handledTouch = useRef(false);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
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
    setResult(undefined);
    onMove();
  }

  function unassign(animalId: string) {
    if (solved || !assignments[animalId]) return;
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
      <PuzzleSurface className="p-3">
        <h2 className="font-display mb-1.5 flex items-center gap-1.5 text-base font-bold">
          <GameAssetIcon token="🔎" className="size-5" /> Petunjuk Detektif
        </h2>
        <ul className="grid gap-1.5 text-sm font-bold">
          {level.clues.map(({ animal, gift, excludes }) => {
            const who = level.animals.find(({ id }) => id === animal)!;
            const what = gifts.get(gift)!;
            return (
              <li
                key={`${animal}-${gift}`}
                className="flex items-center gap-1.5 rounded-xl bg-white/80 px-2.5 py-1.5"
              >
                <GameAssetIcon token={who.icon} className="size-5" />
                <span>
                  <strong>{who.label}</strong>{" "}
                  <span className={excludes ? "text-rose-700 underline decoration-wavy" : "text-emerald-800"}>
                    {excludes ? "BUKAN" : "mendapat"}
                  </span>{" "}
                  {what.label.toLowerCase()} <GameAssetIcon token={what.icon} className="size-5" />
                </span>
              </li>
            );
          })}
        </ul>
      </PuzzleSurface>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        Seret hadiah ke hewan, atau ketuk hadiah lalu ketuk hewannya. Ketuk slot terisi untuk melepas.
      </p>

      <PuzzleTray label="Pilihan hadiah">
        {level.gifts.map((gift) => {
          const isUsed = assignedGiftIds.has(gift.id);
          const isSelected = selectedGift === gift.id;
          return (
            <PuzzleChoice
              key={gift.id}
              tutorialTarget={`gift-${gift.id}`}
              label={`Hadiah ${gift.label}${isUsed ? ", sudah dibagikan" : ""}`}
              dragId={solved ? undefined : gift.id}
              state={isSelected ? "selected" : isUsed ? "correct" : "default"}
              className={isUsed && !isSelected ? "opacity-75" : ""}
              onPick={solved ? undefined : () => {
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
                <span aria-hidden="true" className="ml-1 inline-flex items-center text-emerald-700">
                  <GameAssetIcon token="✓" className="size-3.5" />
                </span>
              ) : null}
            </PuzzleChoice>
          );
        })}
      </PuzzleTray>

      <div role="group" aria-label="Tempat hadiah" className="grid grid-cols-2 gap-2.5">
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
              className={[
                styles.control,
                "grid content-center gap-1.5 p-2.5 text-sm font-bold",
                hasGift
                  ? "!border-emerald-600 !bg-emerald-50"
                  : selectedGift
                    ? "!border-dashed !border-indigo-500 !bg-indigo-50/60"
                    : "!border-dashed",
              ].join(" ")}
              aria-label={`${animal.label}, ${gift ? `hadiah ${gift.label}, ketuk untuk melepas` : "belum mendapat hadiah"}`}
              onClick={() => {
                if (selectedGift) {
                  assign(selectedGift, animal.id);
                } else if (hasGift) {
                  unassign(animal.id);
                } else {
                  setResult("choose");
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
                  hasGift ? "bg-white text-emerald-900 shadow-xs" : "text-[var(--muted)]",
                ].join(" ")}
              >
                <GameAssetIcon token={gift ? gift.icon : "🎁"} className="size-4" />
                <span>{gift?.label ?? "Kosong"}</span>
              </span>
            </button>
          );
        })}
      </div>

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
      <LogicFeedback message={result ? FEEDBACK[result] : ""} wrong={Boolean(result && result !== "choose" && !solved)} />
    </PuzzleDragArea>
  );
}
