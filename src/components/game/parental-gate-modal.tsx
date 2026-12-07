"use client";

import { useState } from "react";
import { ModalDialog, TactileButton } from "@/components/ui";

interface GateChallenge {
  prompt: string;
  answer: number;
  choices: number[];
}

const GATE_CHALLENGES: GateChallenge[] = [
  { prompt: "12 + 7 = ?", answer: 19, choices: [17, 19, 21] },
  { prompt: "15 + 8 = ?", answer: 23, choices: [21, 23, 25] },
  { prompt: "14 + 9 = ?", answer: 23, choices: [22, 23, 24] },
  { prompt: "18 + 6 = ?", answer: 24, choices: [22, 24, 26] },
];

export interface ParentalGateModalProps {
  open: boolean;
  onClose: () => void;
  onVerified: () => void;
  onWrongAnswer?: () => void;
  description?: string;
}

/**
 * Simple arithmetic verification gate to keep children out of parent/checkout screens.
 */
export function ParentalGateModal({
  open,
  onClose,
  onVerified,
  onWrongAnswer,
  description = "Untuk melanjutkan ke pengaturan orang tua, jawab soal berikut.",
}: ParentalGateModalProps) {
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [errorMessage, setErrorMessage] = useState("");

  const challenge = GATE_CHALLENGES[challengeIndex % GATE_CHALLENGES.length];

  const handleClose = () => {
    setErrorMessage("");
    setChallengeIndex((prev) => (prev + 1) % GATE_CHALLENGES.length);
    onClose();
  };

  const handleSelect = (choice: number) => {
    if (choice === challenge.answer) {
      setErrorMessage("");
      setChallengeIndex((prev) => (prev + 1) % GATE_CHALLENGES.length);
      onVerified();
    } else {
      setErrorMessage("Jawaban belum tepat. Coba lagi ya, Ayah/Bunda!");
      onWrongAnswer?.();
    }
  };

  return (
    <ModalDialog
      open={open}
      onClose={handleClose}
      bannerText="VERIFIKASI ORANG TUA"
      bannerTone="amber"
      icon="🔒"
      title="Khusus Ayah & Bunda"
      subtitle={description}
    >
      <div className="mb-3.5 rounded-2xl bg-slate-100 px-4 py-3 font-display text-2xl font-bold text-[var(--text)]">
        {challenge.prompt}
      </div>

      <div className="flex flex-wrap justify-center gap-3">
        {challenge.choices.map((choice) => (
          <TactileButton
            key={choice}
            variant="amber"
            size="tile"
            onClick={() => handleSelect(choice)}
          >
            {choice}
          </TactileButton>
        ))}
      </div>

      <p
        role="status"
        className="mt-2.5 min-h-[20px] text-xs font-extrabold text-[var(--danger)]"
      >
        {errorMessage}
      </p>
    </ModalDialog>
  );
}
