"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { PuzzleTray } from "@/components/game/foundation/puzzle-parts";
import { GameAssetIcon } from "@/components/game/assets";
import { KikoMascot } from "@/components/game/kiko-mascot";
import { TactileButton } from "@/components/ui/tactile-button";
import { winningStarMoves, type StarsLevel } from "@/lib/challenge-rules";
import { LogicFeedback, type LogicGameActions } from "../logic/logic-feedback";
import styles from "./stars-board.module.css";

const KIKO_TURN_MS = 450;

export function StarsBoard({ level, onMove, onMistake, onSolve }: { level: StarsLevel } & LogicGameActions) {
  const [remaining, setRemaining] = useState(level.total);
  const [playerCount, setPlayerCount] = useState(0);
  const kikoCount = level.total - remaining - playerCount;
  const [taking, setTaking] = useState(0);
  const [result, setResult] = useState<"win" | "loss">();
  const [message, setMessage] = useState("Giliranmu! Pilih berapa bintang yang ingin diambil.");
  const replyTimer = useRef<number | null>(null);

  useEffect(() => () => {
    if (replyTimer.current !== null) window.clearTimeout(replyTimer.current);
  }, []);

  function endRound(playerTookLast: boolean, turnMessage: string) {
    const playerWon = playerTookLast !== Boolean(level.lastLoses);
    setRemaining(0);
    setResult(playerWon ? "win" : "loss");
    const tip = level.lastLoses
      ? "Tip: Sisakan 1 bintang terakhir untuk Kiko!"
      : "Tip: Sisakan jumlah bintang yang tidak bisa dihabiskan Kiko sekaligus!";
    setMessage(`${turnMessage} ${playerWon ? "Kamu menang!" : `Kiko menang. ${tip}`}`);
    if (playerWon) onSolve();
    else onMistake();
  }

  function take(amount: number) {
    if (replyTimer.current !== null || result || amount > remaining) return;
    onMove();
    const afterPlayer = remaining - amount;
    setPlayerCount((count) => count + amount);
    if (afterPlayer === 0) {
      endRound(true, `Kamu mengambil ${amount} bintang terakhir.`);
      return;
    }

    const bestMove = winningStarMoves(level, afterPlayer)[0];
    const reply = bestMove ?? level.moves.find((move) => move <= afterPlayer)!;
    const afterKiko = afterPlayer - reply;
    const finishKikoTurn = () => {
      replyTimer.current = null;
      setTaking(0);
      if (afterKiko === 0) {
        endRound(false, `Kiko mengambil ${reply} bintang terakhir.`);
      } else {
        setRemaining(afterKiko);
        setMessage(`Kiko mengambil ${reply}. Tersisa ${afterKiko} bintang. Giliranmu!`);
      }
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishKikoTurn();
      return;
    }
    setRemaining(afterPlayer);
    setTaking(reply);
    setMessage(`Giliran Kiko... Kiko mengambil ${reply} bintang.`);
    replyTimer.current = window.setTimeout(finishKikoTurn, KIKO_TURN_MS);
  }

  return (
    <div className="grid gap-3">
      <section className={styles.night}>
        <div className="flex items-center justify-center gap-2">
          <span
            className={[
              "rounded-full px-2.5 py-0.5 text-xs font-extrabold",
              result === "win"
                ? "bg-emerald-100 text-emerald-900"
                : result === "loss"
                  ? "bg-rose-100 text-rose-900"
                  : taking > 0
                    ? "bg-amber-200 text-amber-950"
                    : "bg-[#CBEFE9] text-forest",
            ].join(" ")}
          >
            {result === "win"
              ? "Kamu Menang!"
              : result === "loss"
                ? "Kiko Menang"
                : taking > 0
                  ? "Giliran Kiko..."
                  : "Giliranmu"}
          </span>
        </div>

        <h2 className="font-display text-lg font-bold text-[var(--gold-top)]">{remaining} bintang tersisa</h2>

        <div
          className={styles.playfield}
          style={{ "--kiko-turn": `${KIKO_TURN_MS}ms`, "--star-count": level.total } as CSSProperties}
        >
          <div className={styles.skyRow}>
            <div className={styles.kiko} data-taking={taking > 0 || undefined}>
            <KikoMascot
              pose={result === "win" ? "kaget" : taking || result === "loss" ? "merayakan" : "menyapa"}
              size={64}
              alt="Kiko"
              className="size-full object-contain"
            />
            </div>
            <div className={styles.counts}>
              <span>Kiko: <GameAssetIcon token="⭐" className="inline size-4" /> {kikoCount}</span>
              <span>Kamu: <GameAssetIcon token="⭐" className="inline size-4" /> {playerCount}</span>
            </div>
          </div>
          <div aria-hidden="true" className={styles.stars}>
            {Array.from({ length: remaining }, (_, index) => {
              const flight = index - (remaining - taking);
              return (
                <span
                  key={index}
                  className={styles.star}
                  data-kiko-star={flight >= 0 || undefined}
                  style={{
                    "--star-offset": (remaining - 1) / 2 - index,
                    "--star-delay": `${Math.min(2, Math.max(0, flight)) * 24}ms`,
                  } as CSSProperties}
                >
                  <GameAssetIcon token="⭐" className="aspect-square h-auto w-[88%] max-w-7" />
                </span>
              );
            })}
          </div>
        </div>

        <p data-kiko-clue="stars-rule" className="text-xs font-bold text-[#E2D8FB]">
          Aturan: Yang mengambil bintang terakhir{" "}
          <strong className={level.lastLoses ? "text-[#FFAE97]" : "text-[var(--gold-top)]"}>
            {level.lastLoses ? "KALAH" : "MENANG"}
          </strong>.
        </p>
      </section>

      <PuzzleTray label="Giliranmu">
        {result === "loss" ? (
          <TactileButton
            size="sm"
            onClick={() => {
              setRemaining(level.total);
              setPlayerCount(0);
              setResult(undefined);
              setMessage("Giliranmu! Pilih berapa bintang yang ingin diambil.");
              onMove();
            }}
          >
            Main Lagi Lawan Kiko ↻
          </TactileButton>
        ) : (
          level.moves
            .filter((move) => move <= remaining)
            .map((move, index) => (
              <TactileButton
                key={move}
                data-kiko-target={`take-${move}`}
                variant="amber"
                className={`min-h-11 px-3.5 text-sm ${index === 1 ? styles.berryButton : ""}`}
                disabled={taking > 0 || result === "win"}
                onClick={() => take(move)}
              >
                Ambil {move} <GameAssetIcon token="⭐" className="inline-block size-4 align-middle" />
              </TactileButton>
            ))
        )}
      </PuzzleTray>

      <LogicFeedback message={message} wrong={result === "loss"} />
    </div>
  );
}
