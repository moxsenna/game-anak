"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import { lookupGameAsset } from "@/components/game/assets/game-asset-registry";
import { DIRECTIONS } from "@/components/game/foundation/direction-pad";
import type { MazeLevel } from "@/data/logic-levels";
import {
  findSpot, findSpots, goalNeeds, isGoalLocked, isMazeStuck, mazeBlockage, ONE_WAY, postCount, shortWalk, snakesAt, spotKey, startMaze, stepMaze,
  type MazeSpot, type MazeState, type MazeStep,
} from "@/lib/maze-rules";
import {
  DoorKey, SceneFit, SceneFrame, SceneKiko, TERRAIN_PAD, TerrainArrow, terrainBox, TerrainBridge, TerrainButton, TerrainChest, TerrainGate, TerrainGround,
  TerrainKey, TerrainLantern, TerrainLayer, terrainOfChapter, TerrainPickup, TERRAINS, TerrainSnake, TerrainSurroundings, TerrainWalls, TILE, type SceneProps, type TerrainName,
} from "../scene";
import styles from "./maze-scene.module.css";

const HOP_MS = 210;
const BITE_MS = 1100;
const RESTART_MS = 1600;
const TREASURE_MS = 2100;
/** How far Kiko walks after one tap. Further away the child has to find the way. */
const TAP_REACH = 4;
const KEYS: Partial<Record<string, (typeof DIRECTIONS)[number]["key"]>> = { w: "ArrowUp", a: "ArrowLeft", s: "ArrowDown", d: "ArrowRight" };
const MOVE_HINT = "Ketuk petak, atau gambar jalan dengan jari";

const FRUITS: Record<TerrainName, readonly string[]> = {
  hutan: ["🍌", "🍓", "🥭"], sungai: ["🍐", "🍇", "🍌"], kebun: ["🍎", "🍊", "🍐"], pantai: ["🍍", "🍉", "🥭"],
  gunung: ["🍒", "🍎", "🍇"], kota: ["🍊", "🍓", "🍒"], langit: ["🍇", "🍍", "🍓"], istana: ["🍎", "🍒", "🍉"],
};

const place = ({ x, y }: MazeSpot) => `baris ${y + 1}, kolom ${x + 1}`;
const at = ({ x, y }: MazeSpot) => `translate(${x * TILE.w + TILE.w / 2}px, ${y * TILE.h + TILE.h / 2}px)`;

/** A walk that is planned but not started. */
interface Route {
  steps: MazeStep[];
  states: MazeState[];
  trails: (readonly MazeSpot[])[];
}

function routeOf(rows: MazeLevel["rows"], from: MazeState, steps: readonly MazeStep[]): Route {
  const route: Route = { steps: [], states: [from], trails: [[from]] };
  for (const step of steps) {
    const move = stepMaze(rows, route.states.at(-1)!, step);
    if (move.blocked !== undefined) break;
    route.steps.push(step);
    route.states.push(move.state);
    route.trails.push(move.trail);
  }
  return route;
}

/** An island seen from above. Kiko collects the fruit on it and opens the treasure chest. */
export function MazeScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<MazeLevel>) {
  const { id, rows, energy } = level;
  const terrain = terrainOfChapter(Math.ceil(id / 25));
  const root = useRef<HTMLDivElement>(null);
  const kiko = useRef<HTMLDivElement>(null);
  const lastHop = useRef(0);
  const [state, setState] = useState(() => startMaze(rows));
  const [footprints, setFootprints] = useState<readonly MazeSpot[]>([]);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [message, setMessage] = useState(MOVE_HINT);
  const [walk, setWalk] = useState<readonly MazeStep[]>([]);
  const [drawn, setDrawn] = useState<Route | null>(null);

  const columns = rows[0].length;
  const box = terrainBox(columns, rows.length);
  const goal = findSpot(rows, "G")!;
  const fruits = findSpots(rows, "F");
  const hasKeyTile = findSpot(rows, "K") !== undefined;
  const locked = isGoalLocked(rows, state);
  const playing = phase === "playing";
  const isOpen = phase === "solved" || phase === "arrived";
  const snakes = snakesAt(rows, state.steps);
  const nextSnakes = snakesAt(rows, state.steps + 1);
  const energyLeft = energy === undefined ? undefined : Math.max(0, energy - state.steps);
  const fruitArt = (index: number) => FRUITS[terrain][index % 3];

  function animate(frames: Keyframe[], duration: number) {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) kiko.current?.animate(frames, { duration, easing: "ease-out" });
  }

  function restart() {
    setState(startMaze(rows));
    setFootprints([]);
    setWalk([]);
    setMessage(MOVE_HINT);
  }

  /** Bumping into something only wobbles. It costs nothing, because looking around is part of the game. */
  function bump({ dx, dy }: MazeStep, why: string) {
    setMessage(why);
    setWalk([]);
    if (dx) setFacing(dx > 0 ? 1 : -1);
    animate([{ transform: "none" }, { transform: `translate(${dx * 16}%, ${dy * 14}%)` }, { transform: "none" }], 240);
  }

  /** One hop. Returns whether Kiko can go on. */
  function move(step: MazeStep): boolean {
    if (!playing) return false;
    const result = stepMaze(rows, state, step);
    if (result.blocked !== undefined) {
      bump(step, result.blocked);
      return false;
    }
    lastHop.current = performance.now();
    if (step.dx) setFacing(step.dx > 0 ? 1 : -1);
    if (result.trail.length > 1) animate([{ transform: "rotate(0)" }, { transform: `rotate(${step.dx * -9}deg)` }, { transform: "rotate(0)" }], 380);
    else animate([{ transform: "scale(1.080, .9)" }, { transform: "translateY(-30%) scale(.95, 1.060)", offset: .45 }, { transform: "scale(1.070, .92)", offset: .88 }, { transform: "none" }], HOP_MS + 40);
    setState(result.state);
    setFootprints((previous) => [...previous.slice(-5), { x: state.x, y: state.y }]);

    if (result.bitten) {
      setMessage("Aduh, bertemu ular! Kiko mundur selangkah.");
      onMistake(BITE_MS, () => {
        setState(state);
        setMessage("Tunggu ularnya menjauh, baru lewat.");
      });
      return false;
    }
    if (result.atGoal) {
      setMessage("Hore, peti hartanya terbuka!");
      onSolve(TREASURE_MS);
      return false;
    }
    if (energy !== undefined && result.state.steps >= energy) {
      setMessage("Kiko kehabisan tenaga. Coba jalan yang lebih pendek!");
      onMistake(RESTART_MS, restart);
      return false;
    }
    if (isMazeStuck(rows, result.state)) {
      setMessage("Dari sini jalannya habis. Ayo coba lagi dari awal!");
      onMistake(RESTART_MS, restart);
      return false;
    }
    setMessage(result.note ?? (energyLeft === undefined ? MOVE_HINT : `Sisa ${energyLeft - 1} langkah`));
    onMove();
    return true;
  }

  const hopOn = useEffectEvent(() => {
    const [step, ...rest] = walk;
    if (step) setWalk(move(step) ? rest : []);
  });
  useEffect(() => {
    if (!walk.length) return;
    const timer = setTimeout(hopOn, Math.max(0, lastHop.current + HOP_MS - performance.now()));
    return () => clearTimeout(timer);
  }, [walk]);

  const isGuided = () => Boolean(root.current?.closest("[data-kiko-walkthrough-active]"));

  const handleKey = useEffectEvent((event: KeyboardEvent) => {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && (target.matches("input, textarea, select") || target.isContentEditable || target.closest("dialog[open]"))) return;
    const direction = DIRECTIONS.find((item) => item.key === (KEYS[event.key.toLowerCase()] ?? event.key));
    if (!direction) return;
    event.preventDefault();
    // The guide listens for clicks on the tile it points at.
    if (isGuided()) root.current?.querySelector<HTMLButtonElement>(`[data-kiko-target="${direction.key}"]`)?.click();
    else {
      setWalk([]);
      move(direction);
    }
  });

  useEffect(() => {
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  function spotUnder(event: PointerEvent<HTMLDivElement>): MazeSpot {
    const map = event.currentTarget.getBoundingClientRect();
    const scale = box.width / map.width;
    return {
      x: Math.floor(((event.clientX - map.left) * scale - TERRAIN_PAD.x) / TILE.w),
      y: Math.floor(((event.clientY - map.top) * scale - TERRAIN_PAD.top) / TILE.h),
    };
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || !playing || isGuided()) return;
    setWalk([]);
    const spot = spotUnder(event);
    setDrawn(routeOf(rows, state, spotKey(spot) === spotKey(state) ? [] : shortWalk(rows, state, spot, TAP_REACH) ?? []));
  }

  /** The finger draws the way on. Going back over the last tile wipes it out again. */
  function draw(event: PointerEvent<HTMLDivElement>) {
    if (!drawn) return;
    const spot = spotUnder(event);
    const isOn = (trail: readonly MazeSpot[] | undefined) => trail?.some((item) => spotKey(item) === spotKey(spot)) ?? false;
    if (isOn(drawn.trails.at(-1))) return;
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.setPointerCapture(event.pointerId);
    if (isOn(drawn.trails.at(-2))) {
      setDrawn({ steps: drawn.steps.slice(0, -1), states: drawn.states.slice(0, -1), trails: drawn.trails.slice(0, -1) });
      return;
    }
    const end = drawn.states.at(-1)!;
    if (rows[end.y][end.x] === "G") return;
    const more = shortWalk(rows, end, spot, 2);
    if (more) setDrawn(routeOf(rows, state, [...drawn.steps, ...more]));
  }

  function release(event: PointerEvent<HTMLDivElement>) {
    if (!drawn) return;
    setDrawn(null);
    if (!playing) return;
    if (drawn.steps.length) {
      setWalk(drawn.steps);
      return;
    }
    const spot = spotUnder(event);
    const [dx, dy] = [spot.x - state.x, spot.y - state.y];
    if (!dx && !dy) {
      setMessage(goalNeeds(rows, state) ?? "Petinya sudah terbuka. Ayo ke sana!");
      animate([{ transform: "none" }, { transform: "translateY(-18%)" }, { transform: "none" }], 260);
    } else if (Math.abs(dx) + Math.abs(dy) === 1) bump({ dx, dy }, mazeBlockage(rows, state, { dx, dy }) ?? MOVE_HINT);
    else if (spot.x === goal.x && spot.y === goal.y && locked) setMessage(goalNeeds(rows, state)!);
    else setMessage((rows[spot.y]?.[spot.x] ?? "X") === "X" ? "Di situ tidak ada jalan. Ketuk jalan tanahnya." : "Itu masih jauh. Ketuk petak yang lebih dekat.");
  }

  /** Pointers are handled by the map. This is for the guide, the keyboard and screen readers. */
  function choose(event: MouseEvent, direction: MazeStep) {
    if (event.detail !== 0 && !isGuided()) return;
    setWalk([]);
    move(direction);
  }

  function thing(tile: string, spot: MazeSpot) {
    const { x, y } = spot;
    const isWay = (dx: number, dy: number) => (rows[y + dy]?.[x + dx] ?? "X") !== "X";
    const across = (isWay(0, -1) || isWay(0, 1)) && !(isWay(-1, 0) && isWay(1, 0));
    if (tile === "G") return <TerrainChest ready={!locked} open={isOpen} locked={hasKeyTile && !state.hasKey} />;
    if (tile === "F") return <TerrainPickup href={lookupGameAsset(fruitArt(fruits.findIndex((fruit) => fruit.x === x && fruit.y === y)))!.href} taken={state.fruits.includes(spotKey(spot))} />;
    if (tile === "K") return <TerrainKey taken={state.hasKey} />;
    if (tile === "B") return <TerrainButton pressed={state.doorOpen} />;
    if (tile === "D") return <TerrainGate open={state.doorOpen} across={across} />;
    if (tile === "1" || tile === "2") return <TerrainLantern number={tile} lit={state.post >= Number(tile)} />;
    return null;
  }

  const spots = rows.flatMap((row, y) => [...row].map((tile, x) => ({ tile, x, y })));
  // While the chest opens, Kiko steps aside so that the treasure can be seen.
  const aside = isOpen ? { x: goal.x === columns - 1 || rows[goal.y][goal.x - 1] !== "X" ? -.62 : .62, y: .16 } : { x: 0, y: 0 };
  const line = drawn && drawn.steps.length ? [state, ...drawn.trails.slice(1).flat()] : null;

  return (
    <SceneFrame
      ref={root}
      world="maze"
      state={{ phase, starsEarned, onNext }}
      className={styles.scene}
      stage={{ className: styles.stage }}
      info={
        <div className={styles.hud}>
          <span role="img" aria-label={`Buah terkumpul: ${state.fruits.length} dari ${fruits.length}`} className={styles.basket}>
            {fruits.map((fruit, index) => <span key={spotKey(fruit)} data-got={state.fruits.includes(spotKey(fruit)) ? "" : undefined}><GameAssetIcon token={fruitArt(index)} className="size-full" /></span>)}
            {hasKeyTile ? <span data-got={state.hasKey ? "" : undefined}><DoorKey className="size-full" /></span> : null}
          </span>
          {energyLeft === undefined ? null : (
            <span className={styles.energy} data-low={energyLeft <= 5 ? "" : undefined}>
              <span className={styles.meter}><i style={{ width: `${energyLeft / energy! * 100}%` }} /></span>
              <span className="sr-only">Sisa langkah: </span>{energyLeft}
            </span>
          )}
        </div>
      }
      controls={
        <button
          type="button"
          className={styles.restart}
          aria-disabled={state.steps === 0 || !playing}
          onClick={() => {
            if (state.steps === 0 || !playing) return;
            onMove();
            restart();
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7.500 7.500 0 1 0 2.600-5.700M8 2.500V7H3.500" /></svg>
          Ulangi
        </button>
      }
      status={message}
    >
      <TerrainSurroundings terrain={terrain} />
      <SceneFit columns={box.width} rows={box.height} cell={1.35}>
        <div
          className={styles.map}
          data-kiko-clue="maze-map"
          style={{ aspectRatio: `${box.width} / ${box.height}` }}
          onPointerDown={press}
          onPointerMove={draw}
          onPointerUp={release}
          onPointerCancel={() => setDrawn(null)}
        >
          <div role="img" aria-label={`Peta ${rows.length} baris dan ${columns} kolom. Peti di ${place(goal)}. Buah di ${fruits.map(place).join("; ")}.`} className="absolute inset-0">
            <TerrainGround rows={rows} terrain={terrain} />
            <TerrainLayer columns={columns} rows={rows.length} style={{ zIndex: 1 }}>
              {spots.map((spot) => {
                const oneWay = ONE_WAY[spot.tile];
                if (!oneWay && spot.tile !== "=") return null;
                const across = rows[spot.y - 1]?.[spot.x] !== undefined && rows[spot.y - 1][spot.x] !== "X" && rows[spot.y + 1]?.[spot.x] !== undefined && rows[spot.y + 1][spot.x] !== "X";
                return (
                  <g key={spotKey(spot)} style={{ transform: at(spot) }}>
                    {oneWay
                      ? <TerrainArrow angle={Math.atan2(oneWay.dy, oneWay.dx) * 180 / Math.PI} />
                      : <TerrainBridge water={TERRAINS[terrain].water} across={across} fallen={state.collapsed.includes(spotKey(spot))} />}
                  </g>
                );
              })}
              {footprints.map((spot, index) => (
                <g key={`${state.steps - footprints.length + index}`} style={{ transform: at(spot) }} fill={TERRAINS[terrain].cliffDark} opacity={(index + 1) / footprints.length * .5}>
                  <ellipse cx="-6" cy="5" rx="3" ry="4" /><ellipse cx="5" cy="-1" rx="3" ry="4" />
                </g>
              ))}
              {playing && nextSnakes.map((spot, index) => (
                <g key={index} style={{ transform: at(spot) }} className={styles.nextSnake}><ellipse cy="6" rx="22" ry="13" /><path d="M-9 8q4-6 9 0t9 0" /></g>
              ))}
              {playing && !drawn && !walk.length ? DIRECTIONS.map((direction) => mazeBlockage(rows, state, direction) ? null : (
                <ellipse key={direction.key} cx={(state.x + direction.dx) * TILE.w + TILE.w / 2} cy={(state.y + direction.dy) * TILE.h + TILE.h / 2 + 4} rx="17" ry="11" className={styles.open} />
              )) : null}
              {line ? (
                <g className={styles.route}>
                  <polyline points={line.map(({ x, y }) => `${x * TILE.w + TILE.w / 2},${y * TILE.h + TILE.h / 2 + 4}`).join(" ")} />
                  <circle cx={line.at(-1)!.x * TILE.w + TILE.w / 2} cy={line.at(-1)!.y * TILE.h + TILE.h / 2 + 4} r="12" />
                </g>
              ) : null}
            </TerrainLayer>
            {rows.map((row, y) => (
              <TerrainLayer key={y} columns={columns} rows={rows.length} style={{ zIndex: 2 * y + 2 }}>
                <TerrainWalls rows={rows} y={y} terrain={terrain} />
                {[...row].map((tile, x) => {
                  const art = thing(tile, { x, y });
                  return art ? <g key={x} style={{ transform: at({ x, y }) }}>{art}</g> : null;
                })}
              </TerrainLayer>
            ))}
            {snakes.map((snake, index) => (
              <TerrainLayer key={index} columns={columns} rows={rows.length} style={{ zIndex: 2 * snake.y + 3 }}>
                <g className={styles.snake} style={{ transform: at(snake) }}>
                  <g transform={nextSnakes[index].x < snake.x ? "scale(-1 1)" : undefined}><TerrainSnake /></g>
                </g>
              </TerrainLayer>
            ))}
          </div>
          <div
            className={styles.walker}
            style={{
              left: `${((state.x + .5 + aside.x) * TILE.w + TERRAIN_PAD.x) / box.width * 100}%`,
              top: `${((state.y + .5 + aside.y) * TILE.h + TERRAIN_PAD.top + 14) / box.height * 100}%`,
              width: `${TILE.w * 1.12 / box.width * 100}%`,
              zIndex: 2 * state.y + 3,
              "--jump-delay": "200ms",
            } as CSSProperties}
          >
            <span className={styles.shadow} />
            <div ref={kiko} className={styles.hopper}>
              <SceneKiko phase={phase} pose={playing ? "menyapa" : undefined} size={96} className={styles.kiko} style={{ scale: `${facing} 1` }} />
            </div>
          </div>
          <div role="group" aria-label="Arah gerak Kiko">
            {DIRECTIONS.map((direction) => (
              <button
                key={direction.key}
                type="button"
                data-kiko-target={direction.key}
                aria-label={direction.label}
                aria-disabled={!playing || mazeBlockage(rows, state, direction) !== null}
                className={styles.step}
                style={{
                  left: `${((state.x + direction.dx) * TILE.w + TERRAIN_PAD.x) / box.width * 100}%`,
                  top: `${((state.y + direction.dy) * TILE.h + TERRAIN_PAD.top) / box.height * 100}%`,
                  width: `${TILE.w / box.width * 100}%`,
                  height: `${TILE.h / box.height * 100}%`,
                }}
                onClick={(event) => choose(event, direction)}
              />
            ))}
          </div>
        </div>
      </SceneFit>
      <span role="status" className="sr-only">
        Kiko di {place(state)}. {DIRECTIONS.map((direction) => `${direction.label}: ${mazeBlockage(rows, state, direction)?.split(/[.!]/)[0] ?? "bisa lewat"}`).join(". ")}.
        {snakes.length ? ` Ular di ${snakes.map(place).join(" dan ")}, akan ke ${nextSnakes.map(place).join(" dan ")}.` : ""}
        {postCount(rows) > 0 ? ` Lentera menyala: ${state.post} dari ${postCount(rows)}.` : ""}
      </span>
    </SceneFrame>
  );
}
