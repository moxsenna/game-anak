"use client";

import { useState } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { TactileButton } from "@/components/ui/tactile-button";
import { colorConflicts, type MapColor, type MapRegion, type RainbowLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import styles from "./challenge-board.module.css";

const COLORS: Record<MapColor, { label: string; mark: string }> = {
  red: { label: "Merah", mark: "●" },
  yellow: { label: "Kuning", mark: "▲" },
  blue: { label: "Biru", mark: "■" },
};

export function RainbowBoard({ level, onMove, onMistake, onSolve }: { level: RainbowLevel } & LogicGameActions) {
  const [activeColor, setActiveColor] = useState<MapColor>(level.colors[0]);
  const [colors, setColors] = useState<Partial<Record<string, MapColor>>>(() =>
    Object.fromEntries(level.regions.map(({ id, fixed }) => [id, fixed]))
  );
  const [feedback, setFeedback] = useState<{ message: string; wrong: boolean }>();
  const [solved, setSolved] = useState(false);

  // Live visual check so kids immediately see neighboring conflicts while experimenting (without penalizing stars yet).
  const liveConflicts = colorConflicts(level.regions, colors);

  function paint(region: MapRegion) {
    setColors((previous) => ({ ...previous, [region.id]: activeColor }));
    setFeedback(undefined);
    onMove();
  }

  function check() {
    if (level.regions.some(({ id }) => !colors[id])) {
      setFeedback({ message: "Warnai semua wilayah yang masih putih dulu ya.", wrong: true });
      return;
    }

    const matching = colorConflicts(level.regions, colors);
    if (matching.size) {
      setFeedback({
        message: `Wilayah bertanda seru (${[...matching].join(", ")}) berbagi sisi dengan warna sama. Ganti salah satunya!`,
        wrong: true,
      });
      onMistake();
    } else {
      setSolved(true);
      setFeedback({ message: "Semua wilayah sudah diwarnai dengan tepat!", wrong: false });
      onSolve();
    }
  }

  return (
    <div className="grid gap-3">
      <PuzzleSurface className="p-3.5">
        <div role="group" aria-label="Peta wilayah" className={styles.map}>
          {level.regions.map((region) => {
            const color = colors[region.id];
            const hasConflict = liveConflicts.has(region.id);
            const label = color ? COLORS[color].label : "belum diwarnai";
            return (
              <button
                key={region.id}
                type="button"
                disabled={Boolean(region.fixed) || solved}
                aria-label={`Wilayah ${region.id}, ${label}${region.fixed ? ", terkunci" : ""}${hasConflict ? ", warna perlu diperiksa" : ""}`}
                className={`${styles.control} ${color ? styles[color] : ""} ${hasConflict ? styles.conflict : ""} flex flex-col items-center justify-center gap-0.5 font-bold`}
                style={{ gridColumn: `${region.x + 1} / span ${region.width}`, gridRow: `${region.y + 1} / span ${region.height}` }}
                onClick={() => paint(region)}
              >
                <span className="inline-flex items-center gap-1 text-sm leading-none">
                  <span>{region.id}</span>
                  {region.fixed ? <GameAssetIcon token="🔒" className="size-3.5" /> : null}
                </span>
                <span aria-hidden="true" className="inline-flex items-center gap-0.5 text-xs leading-none">
                  <GameAssetIcon token={color ? COLORS[color].mark : "○"} className="size-3" />
                  {hasConflict ? " !" : ""}
                </span>
              </button>
            );
          })}
        </div>
      </PuzzleSurface>

      <p className="text-center text-xs font-bold text-[var(--muted)]">
        Pilih warna kuas, lalu ketuk wilayah. Wilayah yang menempel sisinya harus beda warna.
      </p>

      <PuzzleTray label="Palet warna">
        {level.colors.map((color) => (
          <PuzzleChoice
            key={color}
            state={activeColor === color ? "selected" : "default"}
            className="px-3"
            onPick={solved ? undefined : () => { setActiveColor(color); onMove(); }}
          >
            <span aria-hidden="true" className={`${styles.swatch} ${styles[color]} mr-1.5 inline-flex items-center justify-center`}>
              <GameAssetIcon token={COLORS[color].mark} className="size-2.5" />
            </span>
            {COLORS[color].label}
          </PuzzleChoice>
        ))}
      </PuzzleTray>

      <TactileButton variant="success" disabled={solved} onClick={check}>
        Periksa Warna
      </TactileButton>
      <LogicFeedback message={feedback?.message ?? ""} wrong={feedback?.wrong} />
    </div>
  );
}
