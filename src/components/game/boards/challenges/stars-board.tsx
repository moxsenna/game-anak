"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PuzzleChoice, PuzzleSurface, PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { KikoMascot } from "@/components/game/kiko-mascot";
import { winningStarMoves, type StarsLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import styles from "./stars-board.module.css";

const KIKO_TURN_MS = 560;
const REDUCED_TURN_MS = 180;

export function StarsBoard({ level, onMove, onMistake, onSolve }: { level: StarsLevel } & LogicGameActions) {
  const [remaining, setRemaining] = useState(level.total);
  const [taking, setTaking] = useState(0);
  const [result, setResult] = useState<"win" | "loss">();
  const [message, setMessage] = useState("Giliranmu.");
  const replyTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (replyTimer.current !== null) window.clearTimeout(replyTimer.current);
  }, []);

  function endRound(playerTookLast: boolean, turnMessage: string) {
    const playerWon = playerTookLast !== Boolean(level.lastLoses);
    setRemaining(0);
    setResult(playerWon ? "win" : "loss");
    setMessage(`${turnMessage} ${playerWon ? "Kamu menang!" : "Kiko menang. Coba atur langkahmu lagi!"}`);
    if (playerWon) onSolve();
    else onMistake();
  }

  function take(amount: number) {
    if (replyTimer.current !== null) return;
    onMove();
    const afterPlayer = remaining - amount;
    if (afterPlayer === 0) {
      endRound(true, `Kamu mengambil ${amount} bintang terakhir.`);
      return;
    }

    const bestMove = winningStarMoves(level, afterPlayer)[0];
    const reply = bestMove ?? level.moves.find((move) => move <= afterPlayer)!;
    const afterKiko = afterPlayer - reply;
    setRemaining(afterPlayer);
    setTaking(reply);
    setMessage(`Giliran Kiko. Kiko mengambil ${reply} bintang.`);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    replyTimer.current = window.setTimeout(() => {
      replyTimer.current = null;
      setTaking(0);
      if (afterKiko === 0) {
        endRound(false, `Kiko mengambil ${reply} bintang terakhir.`);
      } else {
        setRemaining(afterKiko);
        setMessage(`Kiko mengambil ${reply}. Tersisa ${afterKiko} bintang. Giliranmu.`);
      }
    }, reduceMotion ? REDUCED_TURN_MS : KIKO_TURN_MS);
  }

  return (
    <div className="grid gap-3">
      <PuzzleSurface className="grid min-h-25 place-content-center gap-1 p-3 text-center">
        <h2 className="font-display text-lg font-bold">{remaining} bintang tersisa</h2>
        <div className={styles.playfield} style={{ "--kiko-turn": `${KIKO_TURN_MS}ms` } as CSSProperties}>
          <div className={styles.kiko} data-taking={taking > 0 || undefined}>
            <KikoMascot pose={taking ? "merayakan" : "berpikir"} size={64} alt="Kiko" className="size-full object-contain" />
          </div>
          <div aria-hidden="true" className={styles.stars}>
            {Array.from({ length: remaining }, (_, index) => {
              const flight = index - (remaining - taking);
              return (
                <span
                  key={index} className={styles.star} data-kiko-star={flight >= 0 || undefined}
                  style={{ "--star-offset": (remaining - 1) / 2 - index, "--star-delay": `${Math.min(2, Math.max(0, flight)) * 55}ms` } as CSSProperties}
                >⭐</span>
              );
            })}
          </div>
        </div>
        <p className="text-sm font-semibold">Yang mengambil bintang terakhir {level.lastLoses ? "kalah" : "menang"}.</p>
      </PuzzleSurface>
      <PuzzleTray label="Giliranmu">
        {result === "loss" ? (
          <PuzzleChoice onPick={() => { setRemaining(level.total); setResult(undefined); setMessage("Giliranmu."); onMove(); }}>Main lagi</PuzzleChoice>
        ) : level.moves.filter((move) => move <= remaining).map((move) => (
          <PuzzleChoice key={move} className="disabled:cursor-wait disabled:opacity-60" disabled={taking > 0} onPick={() => take(move)}>Ambil {move}</PuzzleChoice>
        ))}
      </PuzzleTray>
      <LogicFeedback message={message} wrong={result === "loss"} />
    </div>
  );
}
