"use client";

import { useId } from "react";
import { setAgeGroup } from "@/hooks/use-age-group";
import { AGE_GROUP_LABELS, AGE_GROUPS, type AgeGroup } from "@/lib/age-group";
import { AGE_SUPPORT } from "@/lib/age-support";
import { AGE_QUESTION_NARRATION } from "@/lib/narration";
import { NarrationButton } from "./narration";

export function AgePicker({ value, onPick }: { value: AgeGroup | null; onPick?: () => void }) {
  const id = useId();
  return (
    <div role="group" aria-labelledby={`${id}-question`} className="rounded-2xl border-2 border-sand bg-cream p-3 text-left text-ink">
      <div className="flex items-center justify-between gap-2">
        <p id={`${id}-question`} className="font-display text-[15px] leading-tight font-bold text-forest">Umurmu berapa tahun?</p>
        <NarrationButton clip={AGE_QUESTION_NARRATION} label="Dengar pertanyaan umur" />
      </div>
      <div className="mt-2 grid gap-2">
        {AGE_GROUPS.map((group) => (
          <button
            key={group}
            type="button"
            aria-label={`Umur ${AGE_GROUP_LABELS[group]} tahun`}
            aria-describedby={`${id}-${group}`}
            aria-pressed={value === group}
            onClick={() => {
              setAgeGroup(group);
              onPick?.();
            }}
            className="toy-face toy-cream toy-press grid min-h-16 cursor-pointer grid-cols-[3.75rem_1fr] items-center gap-2 rounded-2xl px-2 py-1.5 text-left aria-pressed:ring-3 aria-pressed:ring-[var(--gold-mid)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            <span className="font-display text-center text-[22px] leading-none font-bold text-forest">{AGE_GROUP_LABELS[group]}</span>
            <span id={`${id}-${group}`} className="text-xs leading-snug font-semibold">
              <b className="font-display block text-[15px] leading-tight text-forest">{AGE_SUPPORT[group].name}</b>
              {AGE_SUPPORT[group].about}
            </span>
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs leading-snug font-semibold">Umur bisa diganti kapan saja. Level dan bintangmu tetap tersimpan.</p>
    </div>
  );
}
