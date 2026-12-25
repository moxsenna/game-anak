"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import { kikoStarsMoves, starsLeft, starsMoves, startStars, type StarsLevel, type StarsMove, type StarsState } from "@/lib/stars-rules";
import { SceneChip, SceneFrame, SceneKiko, SceneSign, SceneTile, SceneTray, toneAt, type SceneProps } from "../scene";
import styles from "./stars-scene.module.css";

/** Kiko waits until the stars of the child have landed. */
const KIKO_TURN_MS = 850;
const LOSS_MS = 1200;
const DONE_MS = 1200;

type Player = "kamu" | "kiko";

const EXTRA_RULES = {
  piles: "Satu giliran, ambil dari satu awan saja.",
  row: "bintang yang bersebelahan.",
  path: "Roket tidak boleh mendarat di awan badai.",
  magic: "Berhenti di bintang ajaib? Main lagi!",
};
const STARTS = {
  heap: "Giliranmu! Mau ambil berapa bintang?",
  piles: "Giliranmu! Pilih awan, lalu ambil bintangnya.",
  row: "Giliranmu! Ketuk bintang yang mau diambil.",
  path: "Giliranmu! Mau terbang berapa langkah?",
  magic: "Giliranmu! Mau ambil berapa bintang?",
};
const LOSS_TIPS = {
  heap: "Pikirkan sisa bintang untuk Kiko!",
  piles: "Coba buat isi awannya seimbang!",
  row: "Coba buat dua sisi yang sama!",
  path: "Cari pijakan yang aman untukmu!",
  magic: "Manfaatkan bintang ajaibnya!",
};

/** Steps of the sky path from left to right, then back from right to left. */
const TRACK_COLUMNS = 6;
const trackPlace = (step: number) => {
  const row = Math.floor(step / TRACK_COLUMNS);
  const column = step % TRACK_COLUMNS;
  return { row, column: row % 2 ? TRACK_COLUMNS - 1 - column : column };
};

const trackArea = (step: number) => `${trackPlace(step).row + 1} / ${trackPlace(step).column + 1}`;
const trackRows = (steps: number) => Math.ceil(steps / TRACK_COLUMNS);

function TrackLine({ steps, solid }: { steps: number; solid?: boolean }) {
  const points = Array.from({ length: steps }, (_, step) => trackPlace(step)).map(({ row, column }) => `${column * 10 + 5},${row * 10 + 5}`).join(" ");
  return <svg viewBox={`0 0 ${TRACK_COLUMNS * 10} ${trackRows(steps) * 10}`} preserveAspectRatio="none" aria-hidden="true" data-solid={solid ? "" : undefined}><polyline points={points} /></svg>;
}

function Star({ owner, index = 0, magic }: { owner?: Player; index?: number; magic?: boolean }) {
  return (
    <span className={styles.star} data-owner={owner} data-magic={magic ? "" : undefined} style={{ "--index": index } as CSSProperties}>
      <GameAssetIcon token={magic ? "🌟" : "⭐"} className="size-full" />
    </span>
  );
}

/** Kiko and the child take turns picking stars out of the night sky, or flying one rocket to the moon. */
export function StarsScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<StarsLevel>) {
  const game = level.game ?? "heap";
  const isPath = game === "path";
  const [state, setState] = useState<StarsState>(() => startStars(level));
  /** Who took each star, by cloud and number. Star 1 of a cloud is taken last. */
  const [owners, setOwners] = useState<Readonly<Record<string, Player>>>({});
  const [turn, setTurn] = useState<Player | null>(level.choosesFirst ? null : "kamu");
  const [result, setResult] = useState<"win" | "loss" | null>(null);
  const [message, setMessage] = useState(level.choosesFirst ? "Siapa yang mulai? Pikirkan dulu!" : STARTS[game]);
  const [cloud, setCloud] = useState(0);
  const [picked, setPicked] = useState<readonly number[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const remaining = starsLeft(state);
  const thinking = turn === "kiko" && result === null;
  const canPick = phase === "playing" && turn === "kamu" && result === null;
  const count = (player: Player) => Object.values(owners).filter((owner) => owner === player).length;
  const moves = starsMoves(level, state);
  const unit = isPath ? "langkah" : "bintang";

  function restart() {
    clearTimeout(timer.current);
    setState(startStars(level));
    setOwners({});
    setTurn(level.choosesFirst ? null : "kamu");
    setResult(null);
    setPicked([]);
    setCloud(0);
    setMessage(level.choosesFirst ? "Siapa yang mulai? Pikirkan dulu!" : STARTS[game]);
  }

  function endRound(last: Player, sentence: string) {
    const hasWon = (last === "kamu") !== Boolean(level.lastLoses);
    setResult(hasWon ? "win" : "loss");
    if (hasWon) {
      setMessage(`${sentence} Kamu menang!`);
      onSolve(DONE_MS);
      return;
    }
    setMessage(`${sentence} Kiko menang. Tip: ${level.lastLoses ? "Sisakan 1 bintang terakhir untuk Kiko!" : LOSS_TIPS[game]}`);
    onMistake(LOSS_MS);
  }

  function ownersAfter(before: typeof owners, from: StarsState, { amount, at }: StarsMove, player: Player) {
    const keys = Array.from({ length: amount }, (_, index) => game === "row" ? `0-${at + index}` : `${at}-${from[at] - index}`);
    return { ...before, ...Object.fromEntries(keys.map((key) => [key, player])) };
  }

  /** Plays one move, and lets Kiko answer until it is the child's turn again. */
  function play(move: StarsMove, player: Player, from: StarsState, taken: typeof owners) {
    const nextOwners = ownersAfter(taken, from, move, player);
    const left = starsLeft(move.next);
    setOwners(nextOwners);
    setState(move.next);
    setPicked([]);
    if (move.next[cloud] === 0) setCloud(Math.max(0, move.next.findIndex(Boolean)));
    const isKiko = player === "kiko";
    const did = isPath ? `${isKiko ? "Kiko" : "Kamu"} terbang ${move.amount} langkah` : `${isKiko ? "Kiko" : "Kamu"} mengambil ${move.amount}`;
    if (left === 0) {
      endRound(player, isPath ? `${did} dan sampai di bulan.` : `${did} bintang terakhir.`);
      return;
    }
    if (move.again) {
      setMessage(isKiko ? `${did} dan kena bintang ajaib! Kiko main lagi.` : "Bintang ajaib! Kamu main lagi.");
      if (!isKiko) return;
    }
    if (isKiko && !move.again) {
      setTurn("kamu");
      setMessage(`${did}. ${isPath ? "Kurang" : "Tersisa"} ${left} ${unit}. Giliranmu!`);
      return;
    }
    setTurn("kiko");
    if (!isKiko) setMessage("Giliran Kiko...");
    letKikoPlay(move.next, nextOwners);
  }

  function letKikoPlay(from: StarsState, taken: typeof owners) {
    const choices = kikoStarsMoves(level, from);
    const answer = () => play(choices[Math.floor(Math.random() * choices.length)], "kiko", from, taken);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) answer();
    else timer.current = setTimeout(answer, KIKO_TURN_MS);
  }

  function take(amount: number, at: number) {
    if (!canPick) return;
    const move = moves.find((option) => option.amount === amount && option.at === at);
    if (!move) {
      if (isPath && amount <= remaining) setMessage(`${amount} langkah lagi ada awan badai. Pilih yang lain!`);
      return;
    }
    onMove();
    play(move, "kamu", state, owners);
  }

  function pickStar(index: number) {
    if (!canPick || !state[index]) return;
    if (picked.includes(index)) {
      // Taking out a star in the middle would leave a gap.
      setPicked(index === picked[0] || index === picked.at(-1) ? picked.filter((star) => star !== index) : [index]);
      return;
    }
    const next = [...picked, index].toSorted((a, b) => a - b);
    const isTogether = next.at(-1)! - next[0] === next.length - 1 && next.length <= Math.max(...level.moves);
    setPicked(isTogether ? next : [index]);
  }

  function begin(first: Player) {
    if (phase !== "playing" || turn !== null) return;
    onMove();
    setTurn(first);
    setMessage(first === "kamu" ? STARTS[game] : "Giliran Kiko...");
    if (first === "kiko") letKikoPlay(state, owners);
  }

  const strength = (level.kikoSees ?? Infinity) / level.total;
  const canTakePicked = level.moves.includes(picked.length);

  function sky() {
    if (game === "piles") {
      return (
        <div role="group" aria-label="Awan bintang" className={styles.clouds}>
          {level.piles!.map((size, at) => (
            <button
              key={at}
              type="button"
              className={styles.cloud}
              aria-pressed={cloud === at}
              aria-label={`Awan ${at + 1}, ${state[at]} bintang`}
              aria-disabled={!canPick || state[at] === 0}
              onClick={() => { if (canPick && state[at] > 0) setCloud(at); }}
            >
              <span className={styles.puff} aria-hidden="true">
                {Array.from({ length: size }, (_, index) => <Star key={index} index={index} owner={owners[`${at}-${size - index}`]} />)}
              </span>
              <b aria-hidden="true">{state[at]}</b>
            </button>
          ))}
        </div>
      );
    }
    if (game === "row") {
      return (
        <div role="group" aria-label="Barisan bintang" className={styles.track} data-tall={trackRows(level.total + Number(isPath)) > 3 ? "" : undefined} style={{ "--rows": trackRows(level.total) } as CSSProperties}>
          <TrackLine steps={level.total} solid />
          {state.map((star, index) => (
            <button
              key={index}
              type="button"
              className={styles.pick}
              data-gone={star ? undefined : ""}
              aria-pressed={picked.includes(index)}
              aria-label={star ? `Bintang ${index + 1}` : `Tempat ${index + 1} kosong`}
              aria-disabled={!canPick || !star}
              style={{ gridArea: trackArea(index) }}
              onClick={() => pickStar(index)}
            >
              {star || owners[`0-${index}`] ? <Star index={index} owner={owners[`0-${index}`]} /> : null}
            </button>
          ))}
        </div>
      );
    }
    if (game === "path" || game === "magic") {
      const cells = level.total + (isPath ? 1 : 0);
      const special = level.special!;
      return (
        <div className={styles.track} data-tall={trackRows(level.total + Number(isPath)) > 3 ? "" : undefined} style={{ "--rows": trackRows(cells) } as CSSProperties}>
          <p className="sr-only">
            {isPath
              ? `Awan badai ada ${special.map((step) => `${step} langkah`).join(" dan ")} sebelum bulan. Roket ${remaining} langkah sebelum bulan.`
              : `Bintang ajaib adalah nomor ${special.join(" dan ")} dihitung dari ujung akhir.`}
          </p>
          <TrackLine steps={cells} />
          {Array.from({ length: cells }, (_, step) => {
            const left = level.total - step;
            const isStorm = isPath && special.includes(left);
            return (
              <span key={step} aria-hidden="true" className={styles.step} data-storm={isStorm ? "" : undefined} data-magic={!isPath && special.includes(left) ? "" : undefined} style={{ gridArea: trackArea(step) }}>
                {isPath ? (
                  <>
                    <i data-owner={owners[`0-${left + 1}`]}>{left || ""}</i>
                    {left === 0 ? <GameAssetIcon token="🌙" className={styles.moon} /> : null}
                    {isStorm ? <GameAssetIcon token="☁️" className={styles.storm} /> : null}
                    {isStorm ? <svg viewBox="0 0 20 24" className={styles.bolt}><path d="M12 1 3 13H9L7 23 17 10H11Z" /></svg> : null}
                  </>
                ) : <Star index={step} owner={owners[`0-${left}`]} magic={special.includes(left)} />}
              </span>
            );
          })}
          {isPath ? (() => {
            const { row, column } = trackPlace(level.total - remaining);
            return <span aria-hidden="true" className={styles.rocket} style={{ "--row": row, "--column": column } as CSSProperties}><GameAssetIcon token="🚀" className="size-full" /></span>;
          })() : null}
        </div>
      );
    }
    return (
      <div className={styles.sky} aria-hidden="true" data-many={level.total > 16 ? "" : undefined}>
        {Array.from({ length: level.total }, (_, index) => <Star key={index} index={index} owner={owners[`0-${level.total - index}`]} />)}
      </div>
    );
  }

  function controls() {
    if (result === "loss") {
      return (
        <SceneTile
          tone="green"
          className={styles.choice}
          aria-disabled={phase !== "playing"}
          onClick={() => {
            if (phase !== "playing") return;
            restart();
            onMove();
          }}
        >
          Main Lagi Lawan Kiko ↻
        </SceneTile>
      );
    }
    if (turn === null) {
      return (
        <>
          <SceneTile tone="green" className={styles.choice} aria-disabled={phase !== "playing"} onClick={() => begin("kamu")}>Aku dulu</SceneTile>
          <SceneTile tone="orange" className={styles.choice} aria-disabled={phase !== "playing"} onClick={() => begin("kiko")}>Kiko dulu</SceneTile>
        </>
      );
    }
    if (game === "row") {
      const canTake = canPick && canTakePicked;
      return (
        <SceneTile
          tone="gold"
          className={styles.choice}
          dim={result === null && !canTakePicked}
          aria-disabled={!canTake}
          onClick={() => take(picked.length, picked[0])}
        >
          {picked.length === 0 ? "Pilih bintang dulu" : canTakePicked ? `Ambil ${picked.length}` : `Belum bisa ambil ${picked.length}`}
        </SceneTile>
      );
    }
    return level.moves.map((amount, index) => {
      const isPossible = moves.some((move) => move.amount === amount && move.at === cloud);
      return (
        <SceneTile
          key={amount}
          tone={toneAt(index)}
          className={styles.choice}
          dim={!isPossible && result === null}
          data-kiko-target={`take-${amount}`}
          aria-disabled={!canPick || amount > state[cloud]}
          onClick={() => take(amount, cloud)}
        >
          {isPath ? "Terbang" : "Ambil"} {amount}
          {isPath ? null : <span aria-hidden="true" className={styles.amount}>{Array.from({ length: Math.min(amount, 5) }, (_, star) => <GameAssetIcon key={star} token="⭐" className="size-6" />)}</span>}
        </SceneTile>
      );
    });
  }

  return (
    <SceneFrame
      world="stars"
      state={{ phase, starsEarned, onNext }}
      info={<SceneChip icon="🐾">{strength < .4 ? "Kiko masih belajar" : strength < .85 ? "Kiko makin pintar" : "Kiko jago sekali"}</SceneChip>}
      stage={{ className: `${styles.stage} ${game === "heap" ? "" : styles.busy}` }}
      controls={<SceneTray>{controls()}</SceneTray>}
      status={message}
      wrong={result === "loss"}
    >
      <SceneSign data-kiko-clue="stars-rule" aria-label="Aturan" className={styles.rule}>
        <p>{game === "heap" ? "Aturan: " : ""}{isPath
          ? <>Yang sampai di bulan duluan <strong>MENANG</strong>.</>
          : <>Yang mengambil bintang terakhir <strong data-loses={level.lastLoses ? "" : undefined}>{level.lastLoses ? "KALAH" : "MENANG"}</strong>.</>}</p>
        {game === "heap" ? null : <p className={styles.extra}>{game === "row" ? `Ambil ${level.moves.join(" atau ")} ` : ""}{EXTRA_RULES[game]}</p>}
      </SceneSign>
      <h2 className={styles.left}>{isPath ? `${remaining} langkah ke bulan` : `${remaining} bintang tersisa`}</h2>
      {sky()}
      <div className={styles.players}>
        <div className={styles.player}>
          <SceneKiko phase={phase} pose={result === "loss" || thinking ? "merayakan" : phase === "playing" ? "menyapa" : undefined} size={96} className={styles.kiko} />
          <span data-turn={thinking ? "" : undefined}>Kiko: {isPath ? null : <GameAssetIcon token="⭐" className="inline size-5" />} {count("kiko")}</span>
        </div>
        <p className={styles.turn} data-result={result ?? undefined}>
          {result === "win" ? "Kamu Menang!" : result === "loss" ? "Kiko Menang" : turn === null ? "Siapa dulu?" : thinking ? "Giliran Kiko..." : "Giliranmu"}
        </p>
        <div className={styles.player}>
          <span className={styles.basket} aria-hidden="true"><GameAssetIcon token={isPath ? "🚀" : "🧺"} className="size-full" /></span>
          <span data-turn={canPick ? "" : undefined}>Kamu: {isPath ? null : <GameAssetIcon token="⭐" className="inline size-5" />} {count("kamu")}</span>
        </div>
      </div>
    </SceneFrame>
  );
}
