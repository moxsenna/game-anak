"use client";

import { ModalDialog } from "@/components/ui/modal-dialog";
import { GameLink } from "./game-link";

interface ParentHandoffModalProps {
  open: boolean;
  levelLabel?: string;
  onClose: () => void;
  onContinue: () => void;
}

export function ParentHandoffModal({ open, levelLabel, onClose, onContinue }: ParentHandoffModalProps) {
  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      align="left"
      title={levelLabel ? `${levelLabel} terkunci` : "Minta bantuan Ayah/Bunda"}
      subtitle="Masih bisa main level gratis di dunia lain. Panggil Ayah atau Bunda untuk membuka akses penuh."
    >
      <div className="grid gap-2">
        <GameLink href="/play#worlds-heading" className="flex min-h-12 items-center justify-center rounded-xl bg-amber-300 px-4 font-bold text-emerald-950 hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
          Pilih dunia lain
        </GameLink>
        <button type="button" onClick={onContinue} className="min-h-11 cursor-pointer rounded-xl border border-emerald-900/20 px-4 font-bold text-emerald-950 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800">
          Untuk orang tua
        </button>
      </div>
    </ModalDialog>
  );
}
