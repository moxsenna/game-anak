"use client";

import { useEffect, useRef, useState } from "react";
import type { useLevelAttempt } from "@/hooks/use-level-attempt";

/** `wrong`: the mistake plays out. `solved`: the success plays out. `arrived`: the stars are shown. */
export type ScenePhase = "playing" | "wrong" | "solved" | "arrived";

/** The stars stay this long before the next level starts by itself. */
const CELEBRATE_MS = 1900;
const REWARD_DIALOG_MS = 900;

/** Runs a full-screen level: mistake, success, stars, then straight on unless there is something to show. */
export function useScenePhase(attempt: ReturnType<typeof useLevelAttempt>) {
  const [phase, setPhase] = useState<ScenePhase>("playing");
  const [movesOn, setMovesOn] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return {
    phase,
    /** The next level starts by itself, so a button to go there sooner makes sense. */
    movesOn,
    reset() {
      clearTimeout(timer.current);
      setPhase("playing");
      setMovesOn(false);
    },
    /** Nothing can be placed until `recover` has run, so guessing is slower than thinking. */
    fail(duration: number, recover: () => void) {
      attempt.recordMistake();
      setPhase("wrong");
      timer.current = setTimeout(() => {
        recover();
        setPhase("playing");
      }, duration);
    },
    /** `onNext` is left out when the child has to decide something first, such as at a locked level. */
    win(duration: number, level: number, onNext?: () => void) {
      setPhase("solved");
      attempt.finish(duration, level, (rewards) => {
        const hasNews = Boolean(rewards && (rewards.stickers.length || rewards.presents.length || rewards.finishedChapter));
        const advance = hasNews ? undefined : onNext;
        setPhase("arrived");
        setMovesOn(Boolean(advance));
        timer.current = setTimeout(advance ?? attempt.openWin, advance ? CELEBRATE_MS : REWARD_DIALOG_MS);
      });
    },
  };
}
