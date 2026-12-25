"use client";

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { cellKey } from "@/lib/challenge-rules";
import { beside, gardenTiles, pipeChannels, pipeTurns, runWater, type GardenFlow, type GardenLevel, type GardenTaps, type GardenTile, type PipeTile, type Side } from "@/lib/garden-rules";
import {
  Butterfly, Frog, GardenBed, GardenFlower, GardenGrowth, GardenLeak, GardenPipe, GardenSpring, SceneChip, SceneFit, SceneFrame, SceneKiko, SceneTile, SceneTray,
  ValveWheel, type SceneProps,
} from "../scene";
import styles from "./garden-scene.module.css";

const WRONG_MS = 1400;
const SOLVED_MS = 1900;
/** The water needs this long for one pipe, after the pipe has turned. */
const PIPE_MS = 110;
const TURN_MS = 130;

const SIDE_NAMES = ["atas", "kanan", "bawah", "kiri"];
const PIPE_NAMES = { straight: "Pipa lurus", bend: "Pipa siku", tee: "Pipa bercabang tiga", cross: "Pipa bercabang empat", bridge: "Jembatan pipa", valve: "Pipa satu arah" };
const COLOR_NAMES = { blue: "biru", pink: "merah muda", purple: "ungu", mixed: "tercampur" };
const ARROWS: Partial<Record<string, Side>> = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3 };

const place = ({ x, y }: { x: number; y: number }) => `baris ${y + 1}, kolom ${x + 1}`;

/** One short sentence on how far the water has come. */
function progress(flow: GardenFlow, flowers: number) {
  if (flow.mixed) return "Awas, dua warna air tercampur!";
  if (flow.upset.size) return "Bunga itu minta warna air yang lain.";
  if (flow.isSolved) return "Semua tersambung. Buka kerannya!";
  if (flow.half.size) return "Bunga ungu butuh air biru dan merah muda.";
  if (flow.happy.size === flowers) return "Bunganya segar, tapi masih ada yang bocor.";
  if (flow.happy.size) return `${flow.happy.size} dari ${flowers} bunga sudah segar.`;
  return flow.streams.size ? "Airnya mengalir. Sambungkan lagi!" : "Sambungkan pipa ke mata air dulu.";
}

function problem(flow: GardenFlow, flowers: number) {
  if (flow.mixed) return "Airnya tercampur. Pisahkan dua warnanya.";
  if (flow.upset.size) return "Ada bunga yang mendapat warna air yang salah.";
  if (flow.half.size) return "Bunga ungu baru mendapat satu warna air.";
  if (flow.leaks.length) return `Bocor di ${flow.leaks.length} tempat! Cari yang menetes.`;
  return `Masih ada ${flowers - flow.happy.size} bunga yang haus.`;
}

/** A dry garden seen from above. Every tap turns a pipe, and the water runs as far as the pipes reach. */
export function GardenScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<GardenLevel>) {
  const board = useRef<HTMLDivElement>(null);
  const [tiles] = useState(() => gardenTiles(level));
  const [taps, setTaps] = useState<GardenTaps>({});
  const [flow, setFlow] = useState(() => runWater(tiles, {}));
  /** Water that is already in the pipes stays; only what is behind this pipe has to fill up. */
  const [filledUpTo, setFilledUpTo] = useState(0);
  const [message, setMessage] = useState("Ketuk pipa untuk memutarnya.");
  const [stuck, setStuck] = useState<string | null>(null);

  const playing = phase === "playing";
  const isDone = phase === "solved" || phase === "arrived";
  const [columns, rows] = [level.map[0].length, level.map.length];
  const flowers = tiles.filter((tile) => tile.type === "flower");
  const total = Object.values(taps).reduce<number>((sum, count) => sum + (count ?? 0), 0);
  const tapsLeft = level.tapLimit === undefined ? Infinity : level.tapLimit - total;
  const delay = (order: number) => TURN_MS + Math.max(0, order - filledUpTo) * PIPE_MS;

  /** How many pipes the water has passed when it gets to a flower. */
  function flowerOrder(flower: GardenTile) {
    const orders = ([0, 1, 2, 3] as const).flatMap((side) => {
      const key = cellKey(beside(flower, side));
      return [0, 1].flatMap((channel) => flow.streams.get(`${key}/${channel}`)?.order ?? []);
    });
    return Math.max(0, ...orders) + 1;
  }

  function show(next: GardenTaps, changed?: string) {
    const water = runWater(tiles, next);
    const orders = [...water.streams].flatMap(([id, { order, inlet, color }]) => {
      const before = flow.streams.get(id);
      return id.startsWith(`${changed}/`) || before?.inlet !== inlet || before.color !== color ? [order] : [];
    });
    setFilledUpTo(orders.length ? Math.min(...orders) : 0);
    setTaps(next);
    setFlow(water);
    setStuck(null);
    return water;
  }

  function turn(tile: PipeTile) {
    if (!playing) return;
    if (tile.fixed) {
      setStuck(tile.key);
      setMessage(tile.pipe === "bridge" ? "Jembatan pipa tidak perlu diputar." : "Pipa ini berkarat, tidak bisa diputar.");
      return;
    }
    if (tapsLeft === 0) {
      setMessage("Putarannya habis. Ketuk panah untuk mengulang.");
      return;
    }
    onMove();
    setMessage(progress(show({ ...taps, [tile.key]: (taps[tile.key] ?? 0) + 1 }, tile.key), flowers.length));
  }

  function openValve() {
    if (!playing) return;
    if (!flow.isSolved) {
      setMessage(problem(flow, flowers.length));
      onMistake(WRONG_MS, () => setMessage(progress(flow, flowers.length)));
      return;
    }
    setMessage(level.tapLimit === undefined && level.tapTarget !== undefined && total <= level.tapTarget ? `Hebat, hanya ${total} putaran! Kebunnya segar!` : "Kebunnya segar kembali!");
    onSolve(SOLVED_MS);
  }

  /** The arrow keys walk from pipe to pipe, over anything in between. */
  function walk(event: KeyboardEvent<HTMLDivElement>) {
    const side = ARROWS[event.key];
    const from = tiles.find(({ key }) => key === (event.target as HTMLElement).dataset.pipe);
    if (side === undefined || !from) return;
    event.preventDefault();
    for (let spot = beside(from, side); spot.x >= 0 && spot.y >= 0 && spot.x < columns && spot.y < rows; spot = beside(spot, side)) {
      const button = board.current?.querySelector<HTMLButtonElement>(`[data-pipe="${cellKey(spot)}"]`);
      if (button) return button.focus();
    }
  }

  function pipe(tile: PipeTile) {
    const turns = pipeTurns(tile, taps);
    const channels = pipeChannels(tile, turns);
    const streams = channels.map((_, channel) => flow.streams.get(`${tile.key}/${channel}`));
    const colors = [...new Set(streams.flatMap((stream) => stream ? [COLOR_NAMES[stream.color]] : []))];
    const openings = tile.pipe === "valve" ? `, mengalir ke ${SIDE_NAMES[turns % 4]}` : tile.pipe === "cross" || tile.pipe === "bridge" ? "" : `, terbuka ke ${channels[0].toSorted().map((side) => SIDE_NAMES[side]).join(" dan ")}`;
    return (
      <button
        type="button"
        data-pipe={tile.key}
        data-kiko-target={`pipe-${tile.key}`}
        className={styles.pipe}
        data-stuck={stuck === tile.key ? "" : undefined}
        aria-disabled={!playing}
        aria-label={`${PIPE_NAMES[tile.pipe]}${tile.fixed && tile.pipe !== "bridge" ? " berkarat" : ""}, ${place(tile)}${openings}, ${colors.length ? `berisi air ${colors.join(" dan ")}` : "kering"}`}
        onClick={() => turn(tile)}
      >
        <GardenPipe kind={tile.pipe} turns={turns} rusty={tile.fixed} streams={streams} delays={streams.map((stream) => delay(stream?.order ?? 0))} />
      </button>
    );
  }

  function content(tile: GardenTile) {
    if (tile.type === "pipe") return pipe(tile);
    if (tile.type === "spring") return <><GardenSpring color={tile.color} /><span className="sr-only">Mata air {COLOR_NAMES[tile.color]}, {place(tile)}</span></>;
    if (tile.type === "flower") {
      const mood = flow.happy.has(tile.key) && !flow.mixed ? "happy" : flow.upset.has(tile.key) ? "upset" : "thirsty";
      return (
        <div className={styles.flower} data-shake={phase === "wrong" && mood !== "happy" ? "" : undefined} style={{ "--sway": `${(tile.x * 3 + tile.y) % 5 * 90}ms` } as CSSProperties}>
          <GardenFlower color={tile.color} mood={mood} delay={delay(flowerOrder(tile))} />
          {mood === "happy" ? <Butterfly color={tile.color} className={styles.butterfly} style={{ animationDelay: `${delay(flowerOrder(tile)) + 300}ms` }} /> : null}
          <span className="sr-only">Bunga {COLOR_NAMES[tile.color]}, {place(tile)}, {mood === "happy" ? "segar" : mood === "upset" ? "mendapat air yang salah" : "haus"}</span>
        </div>
      );
    }
    return <GardenGrowth rock={tile.type === "rock"} variant={tile.x * 3 + tile.y * 2 + level.id} />;
  }

  return (
    <SceneFrame
      world="garden"
      state={{ phase, starsEarned, onNext }}
      className={`${styles.scene} ${Math.max(columns, rows) > 6 ? styles.large : ""}`}
      stage={{ className: styles.stage, style: { "--garden-rows": rows } as CSSProperties }}
      info={(
        <div className={styles.goals}>
          <SceneChip icon="🌻">Bunga: {flow.mixed ? 0 : flow.happy.size}/{flowers.length}</SceneChip>
          {level.tapLimit !== undefined ? <SceneChip icon="🎯">Sisa putaran: {tapsLeft}</SceneChip>
            : level.tapTarget === undefined ? null : <SceneChip icon="🎯">Putaran: {total}/{level.tapTarget}</SceneChip>}
        </div>
      )}
      controls={(
        <SceneTray>
          <SceneTile
            className={styles.reset}
            data-needed={tapsLeft === 0 && !flow.isSolved ? "" : undefined}
            aria-label="Susun Ulang"
            aria-disabled={total === 0 || !playing}
            dim={total === 0}
            onClick={() => {
              if (total === 0 || !playing) return;
              onMove();
              show({});
              setMessage("Pipanya kembali seperti awal.");
            }}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12a7.5 7.5 0 1 0 2.6-5.7M7 2v5h5" /></svg>
          </SceneTile>
          <SceneTile tone="gold" className={styles.valve} data-kiko-target="valve" data-open={isDone ? "" : undefined} data-ready={flow.isSolved && playing ? "" : undefined} aria-disabled={!playing} onClick={openValve}>
            <ValveWheel className={styles.wheel} />Buka Keran
          </SceneTile>
        </SceneTray>
      )}
      status={message}
    >
      <SceneFit columns={columns} rows={rows} cell={92} frame={44}>
        <div ref={board} role="group" aria-label="Kebun" data-kiko-clue="garden-map" className={styles.board} data-done={isDone ? "" : undefined} style={{ "--columns": columns } as CSSProperties} onKeyDown={walk}>
          <GardenBed columns={columns} rows={rows} soil={tiles.filter(({ type }) => type !== "grass")} lush={flow.mixed ? 0 : flow.happy.size / flowers.length} />
          {tiles.map((tile) => (
            <div key={tile.key} className={styles.tile} data-type={tile.type}>
              {content(tile)}
              {flow.leaks.filter(({ key }) => key === tile.key).map(({ side, order }) => {
                const channel = tile.type === "pipe" ? pipeChannels(tile, pipeTurns(tile, taps)).findIndex((sides) => sides.includes(side)) : 0;
                return <GardenLeak key={side} side={side} color={flow.streams.get(`${tile.key}/${channel}`)!.color} burst={phase === "wrong"} className={styles.leak} style={{ animationDelay: `${delay(order)}ms` }} />;
              })}
            </div>
          ))}
        </div>
      </SceneFit>
      <SceneKiko phase={phase} size={96} className={styles.kiko} />
      {isDone ? <Frog className={styles.frog} /> : null}
    </SceneFrame>
  );
}
