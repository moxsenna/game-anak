"use client";

import { useProgressSaveStatus } from "@/hooks/use-local-progress";

export function ProgressSaveNotice({ className = "" }: { className?: string }) {
  const { hasUnsavedProgress, retryProgressSave } = useProgressSaveStatus();
  if (!hasUnsavedProgress) return null;

  return (
    <div className={`rounded-xl border border-amber-800/25 bg-amber-50 p-3 text-sm font-bold text-amber-950 ${className}`}>
      <p role="alert">Progres belum tersimpan di perangkat. Coba simpan lagi sebelum menutup permainan.</p>
      <button
        type="button"
        onClick={retryProgressSave}
        className="mt-1 inline-flex min-h-11 cursor-pointer items-center rounded-lg px-2 underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Coba simpan lagi
      </button>
    </div>
  );
}
