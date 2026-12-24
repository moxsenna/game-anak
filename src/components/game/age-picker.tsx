"use client";

import { setAgeGroup } from "@/hooks/use-age-group";
import { AGE_GROUP_LABELS, AGE_GROUPS, type AgeGroup } from "@/lib/age-group";
import { AGE_QUESTION_NARRATION } from "@/lib/narration";
import { NarrationButton } from "./narration";

export function AgePicker({ value, onPick }: { value: AgeGroup | null; onPick?: () => void }) {
  return (
    <div role="group" aria-labelledby="age-question" className="rounded-2xl border-2 border-sand bg-cream p-3 text-ink">
      <div className="flex items-center justify-between gap-2">
        <p id="age-question" className="font-display text-[15px] leading-tight font-bold text-forest">Umurmu berapa tahun?</p>
        <NarrationButton clip={AGE_QUESTION_NARRATION} label="Dengar pertanyaan umur" />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {AGE_GROUPS.map((group) => (
          <button
            key={group}
            type="button"
            aria-label={`Umur ${AGE_GROUP_LABELS[group]} tahun`}
            aria-pressed={value === group}
            onClick={() => {
              setAgeGroup(group);
              onPick?.();
            }}
            className="toy-face toy-cream toy-press font-display min-h-14 cursor-pointer rounded-2xl text-xl font-bold text-forest aria-pressed:ring-3 aria-pressed:ring-[var(--gold-mid)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
          >
            {AGE_GROUP_LABELS[group]}
          </button>
        ))}
      </div>
    </div>
  );
}
