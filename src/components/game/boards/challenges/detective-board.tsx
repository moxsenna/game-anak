"use client";

import { useRef, useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { TactileButton } from "@/components/ui/tactile-button";
import { checkAssignments, type DetectiveLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import { PuzzleDragArea } from "./puzzle-drag-area";
import styles from "./challenge-board.module.css";

const FEEDBACK = {
  choose: "Pilih hadiah yang ingin kamu berikan dulu.",
  incomplete: "Pilih hadiah untuk semua hewan dulu.",
  duplicate: "Satu hadiah hanya boleh diberikan ke satu hewan.",
  incorrect: "Coba cocokkan lagi hadiah dengan petunjuk di atas.",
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

  function assign(giftId: string, animalId: string) {
    setAssignments((previous) => ({
      ...Object.fromEntries(Object.entries(previous).filter(([, gift]) => gift !== giftId)),
      [animalId]: giftId,
    }));
    setSelectedGift(undefined);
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
    <PuzzleDragArea onDrop={assign} preview={(id) => gifts.get(id)?.icon}>
      <PuzzleSurface className="p-3">
        <h2 className="font-display text-base font-bold">Petunjuk</h2>
        <ul className="grid gap-1 text-sm font-semibold">
          {level.clues.map(({ animal, gift, excludes }) => {
            const who = level.animals.find(({ id }) => id === animal)!;
            const what = gifts.get(gift)!;
            return <li key={`${animal}-${gift}`}><span aria-hidden="true">{who.icon} </span>{who.label} {excludes ? "tidak mendapat" : "mendapat"} {what.label.toLowerCase()} <span aria-hidden="true">{what.icon}</span>.</li>;
          })}
        </ul>
      </PuzzleSurface>
      <p className="text-center text-sm font-semibold">Seret hadiah ke hewannya, atau pilih hadiah lalu ketuk hewannya.</p>
      <PuzzleTray label="Pilihan hadiah">
        {level.gifts.map((gift) => (
          <PuzzleChoice
            key={gift.id} label={`Hadiah ${gift.label}`} dragId={gift.id} state={selectedGift === gift.id ? "selected" : "default"}
            onPick={solved ? undefined : () => {
              setSelectedGift(selectedGift === gift.id ? undefined : gift.id);
              setResult(undefined);
              onMove();
            }}
          >
            <span aria-hidden="true" className="mr-1">{gift.icon}</span>{gift.label}
          </PuzzleChoice>
        ))}
      </PuzzleTray>
      <div role="group" aria-label="Tempat hadiah" className="grid grid-cols-2 gap-2">
        {level.animals.map((animal) => {
          const gift = gifts.get(assignments[animal.id]);
          return (
            <button
              key={animal.id} type="button" disabled={solved} data-puzzle-drop={solved ? undefined : animal.id}
              className={`${styles.control} grid content-center gap-1 border-dashed p-2 text-sm font-bold`}
              aria-label={`${animal.label}, ${gift ? `hadiah ${gift.label}` : "belum mendapat hadiah"}`}
              onClick={() => selectedGift ? assign(selectedGift, animal.id) : setResult("choose")}
            >
              <span><span aria-hidden="true">{animal.icon} </span>{animal.label}</span>
              <span><span aria-hidden="true">{gift?.icon} </span>{gift?.label ?? "Tempat hadiah"}</span>
            </button>
          );
        })}
      </div>
      <TactileButton
        variant="success"
        disabled={solved}
        className="touch-manipulation"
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
        Periksa hadiah
      </TactileButton>
      <LogicFeedback message={result ? FEEDBACK[result] : ""} wrong={Boolean(result && result !== "choose" && !solved)} />
    </PuzzleDragArea>
  );
}
