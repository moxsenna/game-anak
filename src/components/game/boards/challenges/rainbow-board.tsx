"use client";

import { useState } from "react";
import { nextRainbowTurn, type MapColor, type MapRegion, type RainbowLevel } from "@/lib/challenge-rules";
import { KikoMascot } from "@/components/game/kiko-mascot";
import { TactileButton, type TactileButtonVariant } from "@/components/ui/tactile-button";
import type { LogicGameActions } from "../logic/logic-feedback";
import { GameAssetIcon } from "../../assets";
import styles from "./rainbow-board.module.css";

const COLOR_NAMES: Record<MapColor, string> = { red: "Merah", yellow: "Kuning", blue: "Biru" };
const list = new Intl.ListFormat("id");

const POT_VARIANTS: Record<MapColor, TactileButtonVariant> = { red: "danger", yellow: "amber", blue: "primary" };
const MAP_UNIT = 56;
const MAP_INSET = 5;

function mapX(x: number, y: number) {
  return MAP_INSET + x * MAP_UNIT + 5 * y;
}

function mapY(y: number) {
  return MAP_INSET + y * MAP_UNIT;
}

function SharedSide({ region, neighbor, conflict }: { region: MapRegion; neighbor: MapRegion; conflict: boolean }) {
  const x = Math.max(region.x, neighbor.x);
  const y = Math.max(region.y, neighbor.y);
  const endX = Math.min(region.x + region.width, neighbor.x + neighbor.width);
  const endY = Math.min(region.y + region.height, neighbor.y + neighbor.height);
  return <line x1={mapX(x, y)} y1={mapY(y)} x2={mapX(endX, endY)} y2={mapY(endY)} className={styles.sharedSide} data-conflict={conflict || undefined} />;
}

export function RainbowBoard({ level, onMove, onMistake, onSolve }: { level: RainbowLevel } & LogicGameActions) {
  const [painting, setPainting] = useState<Partial<Record<string, MapColor>>>(() =>
    Object.fromEntries(level.regions.map(({ id, fixed }) => [id, fixed]))
  );
  const [wrongColor, setWrongColor] = useState<MapColor>();
  const turn = nextRainbowTurn(level, painting);
  const width = Math.max(...level.regions.map(({ x, width }) => x + width));
  const height = Math.max(...level.regions.map(({ y, height }) => y + height));
  const remaining = level.regions.filter(({ id }) => !painting[id]).length;
  const target = turn?.region.id;
  const neighbors = turn?.neighbors ?? [];
  const neighborIds = list.format(neighbors.map(({ region }) => region.id));
  const conflicts = neighbors.filter(({ color }) => color === wrongColor).map(({ region }) => region.id);
  const conflictingIds = list.format(conflicts);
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
          <span className={styles.mapBadge} data-conflict={Boolean(wrongColor) || undefined}>
            {wrongColor ? <><GameAssetIcon token="⚠" className="inline-block size-4 align-middle" /> Konflik warna</> : remaining ? `Sisa ${remaining} petak` : "Peta penuh"}
          </span>
        </div>
        <svg
          data-kiko-clue="rainbow-map"
          role="img"
          aria-label={`Peta. ${mapLabel}.`}
          className={styles.map}
          viewBox={`0 0 ${mapX(width, height) + MAP_INSET} ${mapY(height) + MAP_INSET}`}
        >
          {level.regions.map((region) => {
            const { id, x, y, width, height } = region;
            const color = painting[id];
            const active = id === target;
            const points = [[x, y], [x + width, y], [x + width, y + height], [x, y + height]]
              .map(([column, row]) => `${mapX(column, row)},${mapY(row)}`).join(" ");
            const cx = mapX(x + width / 2, y + height / 2);
            const cy = mapY(y + height / 2);
            return (
              <g key={id} className={styles.tile} data-color={color} data-active={active || undefined} data-conflict={conflicts.includes(id) || (active && Boolean(wrongColor)) || undefined}>
                <polygon className={styles.region} points={points} strokeWidth={3} />
                <text className={styles.tileId} x={mapX(x, y) + 13} y={mapY(y) + 16}>{id}</text>
                {color === "red" ? <circle className={styles.mapMark} cx={cx} cy={cy + 5} r={8} /> : null}
                {color === "blue" ? <rect className={styles.mapMark} x={cx - 7} y={cy - 2} width={14} height={14} rx={2} /> : null}
                {color === "yellow" ? <path className={styles.mapMark} d={`M${cx} ${cy - 4}l9 16h-18z`} /> : null}
                {active ? <text className={styles.questionMark} x={cx} y={cy + 10}>?</text> : null}
              </g>
            );
          })}
          {turn && neighbors.map(({ region }) => <SharedSide key={region.id} region={turn.region} neighbor={region} conflict={conflicts.includes(region.id)} />)}
        </svg>
      </div>

      <div className={styles.message} role="status" aria-atomic="true">
        {wrongColor ? <KikoMascot pose="kaget" size={48} className="mx-auto" /> : null}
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
            <TactileButton
              key={color}
              variant={POT_VARIANTS[color]}
              className={styles.choice}
              data-kiko-target={`color-${color}`}
              data-color={color}
              data-wrong={color === wrongColor || undefined}
              onClick={() => chooseColor(color)}
            >
              <span aria-hidden="true" className={styles.pot}><span className={styles.mark} /></span>
              {COLOR_NAMES[color]}
            </TactileButton>
          ))}
        </div>
      ) : null}
    </div>
  );
}
