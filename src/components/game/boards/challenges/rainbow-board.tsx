"use client";

import { useState } from "react";
import { nextRainbowTurn, type MapColor, type MapRegion, type RainbowLevel } from "@/lib/challenge-rules";
import type { LogicGameActions } from "../logic/logic-feedback";
import styles from "./rainbow-board.module.css";

const COLOR_NAMES: Record<MapColor, string> = { red: "Merah", yellow: "Kuning", blue: "Biru" };
const list = new Intl.ListFormat("id");

function SharedSide({ region, neighbor }: { region: MapRegion; neighbor: MapRegion }) {
  const x = Math.max(region.x, neighbor.x);
  const y = Math.max(region.y, neighbor.y);
  const width = Math.min(region.x + region.width, neighbor.x + neighbor.width) - x;
  const height = Math.min(region.y + region.height, neighbor.y + neighbor.height) - y;
  const vertical = width === 0;
  return (
    <span
      className={styles.sharedSide}
      data-axis={vertical ? "vertical" : "horizontal"}
      style={{
        gridColumn: vertical ? x : `${x + 1} / span ${width}`,
        gridRow: vertical ? `${y + 1} / span ${height}` : y,
      }}
    />
  );
}

export function RainbowBoard({ level, onMove, onMistake, onSolve }: { level: RainbowLevel } & LogicGameActions) {
  const [painting, setPainting] = useState<Partial<Record<string, MapColor>>>(() =>
    Object.fromEntries(level.regions.map(({ id, fixed }) => [id, fixed]))
  );
  const [wrongColor, setWrongColor] = useState<MapColor>();
  const turn = nextRainbowTurn(level, painting);
  const remaining = level.regions.filter(({ id }) => !painting[id]).length;
  const target = turn?.region.id;
  const neighbors = turn?.neighbors ?? [];
  const neighborIds = list.format(neighbors.map(({ region }) => region.id));
  const conflictingIds = list.format(neighbors.filter(({ color }) => color === wrongColor).map(({ region }) => region.id));
  const mapLabel = level.regions.map(({ id }) => {
    const color = painting[id];
    return `Petak ${id} ${color ? COLOR_NAMES[color].toLowerCase() : id === target ? "sedang disorot" : "masih kosong"}`;
  }).join(". ");

  let clue = "Pilih warna yang berbeda dari petak yang berbagi sisi.";
  if (target === "D" && level.id === 2) {
    clue = "Warna D harus beda dari B dan C. A boleh sama dengan D karena hanya bertemu di pojok.";
  } else if (neighbors.length === 1) {
    const neighbor = neighbors[0];
    clue = `${target} berbagi sisi dengan ${neighbor.region.id} yang ${COLOR_NAMES[neighbor.color].toLowerCase()}. Pilih warna lain.`;
  } else if (neighbors.length > 1) {
    clue = `Pilih warna yang berbeda dari petak ${neighborIds}.`;
  }

  function chooseColor(color: MapColor) {
    if (!turn || color === wrongColor) return;
    if (turn.usedColors.has(color)) {
      setWrongColor(color);
      onMistake();
      return;
    }

    setPainting((previous) => ({ ...previous, [turn.region.id]: color }));
    setWrongColor(undefined);
    if (remaining === 1) onSolve();
    else onMove();
  }

  return (
    <div className={styles.board}>
      <div className={styles.mapStage}>
        <div className={styles.mapHeader}>
          <span>Warnai semua petak</span>
          <span>{remaining ? `Sisa ${remaining} petak` : "Peta penuh"}</span>
        </div>
        <div role="img" aria-label={`Peta. ${mapLabel}.`} className={styles.map}>
          {level.regions.map((region) => {
            const color = painting[region.id];
            const active = region.id === target;
            return (
              <div
                key={region.id}
                aria-hidden="true"
                className={styles.tile}
                data-color={color}
                data-active={active || undefined}
                style={{ gridColumn: `${region.x + 1} / span ${region.width}`, gridRow: `${region.y + 1} / span ${region.height}` }}
              >
                <span className={styles.tileId}>{region.id}</span>
                {color ? <span className={styles.mark} /> : active ? <span className={styles.questionMark}>?</span> : null}
              </div>
            );
          })}
          {turn && neighbors.map(({ region }) => <SharedSide key={region.id} region={turn.region} neighbor={region} />)}
        </div>
      </div>

      <div className={styles.message} role="status" aria-atomic="true">
        <h2>{target ? `Warna apa untuk petak ${target}?` : "Peta selesai!"}</h2>
        {target ? (
          <p className={wrongColor ? styles.correction : undefined}>
            {wrongColor ? `${COLOR_NAMES[wrongColor]} sudah dipakai petak ${conflictingIds}. Coba warna lain.` : clue}
          </p>
        ) : null}
      </div>

      {target ? (
        <div className={styles.choices} role="group" aria-label={`Pilihan warna untuk petak ${target}`}>
          {level.colors.map((color) => (
            <button
              key={color}
              type="button"
              className={styles.choice}
              data-kiko-target={`color-${color}`}
              data-color={color}
              data-wrong={color === wrongColor || undefined}
              onClick={() => chooseColor(color)}
            >
              <span aria-hidden="true" className={styles.mark} />
              {COLOR_NAMES[color]}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
