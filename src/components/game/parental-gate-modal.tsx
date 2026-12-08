"use client";

import { useRef, useState } from "react";
import { ModalDialog } from "@/components/ui/modal-dialog";

interface GateChallenge {
  prompt: string;
  answer: number;
  choices: number[];
}

const GATE_CHALLENGES: GateChallenge[] = [
  { prompt: "7 × 8 = ?", answer: 56, choices: [48, 54, 56, 63] },
  { prompt: "9 × 6 = ?", answer: 54, choices: [45, 52, 54, 56] },
  { prompt: "8 × 9 = ?", answer: 72, choices: [64, 72, 74, 81] },
  { prompt: "7 × 6 = ?", answer: 42, choices: [36, 42, 48, 49] },
  { prompt: "8 × 6 = ?", answer: 48, choices: [42, 46, 48, 54] },
];

function pickChallenge(previousPrompt?: string): GateChallenge {
  const available = GATE_CHALLENGES.filter(({ prompt }) => prompt !== previousPrompt);
  const challenge = available[Math.floor(Math.random() * available.length)];
  const choices = [...challenge.choices];
  for (let index = choices.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [choices[index], choices[swap]] = [choices[swap], choices[index]];
  }

  return { ...challenge, choices };
}

export interface ParentalGateModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
  onWrongAnswer?: () => void;
  description?: string;
}

export function ParentalGateModal({ open, ...props }: ParentalGateModalProps) {
  return open ? <ParentalGateChallenge {...props} /> : null;
}

function ParentalGateChallenge({
  onClose,
  onVerified,
  onWrongAnswer,
  description = "Pilih jawaban untuk melanjutkan ke pengaturan orang tua.",
}: Omit<ParentalGateModalProps, "open">) {
  const [challenge, setChallenge] = useState(pickChallenge);
  const [showFeedback, setShowFeedback] = useState(false);
  const question = useRef<HTMLLegendElement>(null);

  function handleSelect(choice: number) {
    if (choice === challenge.answer) {
      onVerified();
      return;
    }

    onWrongAnswer?.();
    setShowFeedback(true);
    setChallenge(pickChallenge(challenge.prompt));
    requestAnimationFrame(() => question.current?.focus({ preventScroll: true }));
  }

  return (
    <ModalDialog
      open
      onClose={onClose}
      align="left"
      maxWidthClass="max-w-[380px]"
      title="Khusus Ayah & Bunda"
      subtitle={description}
    >
      <fieldset className="min-w-0">
        <legend
          ref={question}
          tabIndex={-1}
          className="font-display w-full rounded-xl bg-[#eaf0d9] px-3 py-3 text-center text-3xl font-semibold text-emerald-950 tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
        >
          {challenge.prompt}
        </legend>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {challenge.choices.map((choice) => (
            <button
              key={choice}
              type="button"
              onClick={() => handleSelect(choice)}
              className="font-display min-h-13 cursor-pointer rounded-xl border-2 border-[#d5dcc9] bg-white text-xl font-semibold text-emerald-950 tabular-nums hover:border-emerald-700 hover:bg-[#eaf0d9] active:bg-[#dce8c7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
            >
              {choice}
            </button>
          ))}
        </div>
      </fieldset>

      <p role="status" className="rounded-lg bg-rose-50 text-sm font-bold text-rose-900 not-empty:mt-3 not-empty:px-3 not-empty:py-2">
        {showFeedback ? "Belum tepat. Coba jawab soal yang baru." : ""}
      </p>
    </ModalDialog>
  );
}
