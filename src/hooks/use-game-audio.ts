"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ProgressAchievement } from "@/lib/progress-badges";

type OscillatorShape = OscillatorType;

export const BGM_TRACKS = {
  main: "/audio/bgm/main.mp3",
  pattern: "/audio/bgm/pattern.mp3",
  balance: "/audio/bgm/balance.mp3",
} as const;

export type BgmTrackId = keyof typeof BGM_TRACKS;

const MUTE_STORAGE_KEY = "logika_audio_muted_v1";
const BGM_NORMAL_GAIN = 0.22;
const BGM_DUCKED_GAIN = 0.06;

const WIN_VOICE_CLIPS = [
  "/audio/win/kamu-hebat.mp3",
  "/audio/win/luar-biasa.mp3",
] as const;

const ACHIEVEMENT_VOICE_CLIPS: Record<ProgressAchievement, string> = {
  sticker: "/audio/win/stiker-baru.mp3",
  chapter: "/audio/win/bab-selesai.mp3",
};

interface VoicePlayback {
  narration: boolean;
  controller: AbortController;
  source: AudioBufferSourceNode | null;
}

interface VoiceOptions {
  narration?: boolean;
  onStart?: () => void;
  onError?: () => void;
}

interface BgmPlayback {
  url: string;
  source: AudioBufferSourceNode;
}

export interface GameAudioControls {
  isMuted: boolean;
  toggleMute: () => void;
  unlockAudio: () => void;
  setBgmTrack: (track: BgmTrackId | null) => void;
  playTone: (
    freq: number,
    duration?: number,
    type?: OscillatorShape,
    delay?: number
  ) => void;
  playTap: () => void;
  playPlace: () => void;
  playRemove: () => void;
  playWin: () => void;
  playWelcome: () => void;
  playCorrectAnswer: (achievement?: ProgressAchievement) => void;
  playWrongAnswer: (attempt: number) => void;
  /** Reads an instruction. It waits for Kiko's current reaction unless `interrupt` is set. */
  playNarration: (clip: string, interrupt?: boolean) => void;
  stopNarration: () => void;
  /** Gets a clip ready and tells how many milliseconds it takes, or 0 when it cannot be heard. */
  loadNarration: (clip: string) => Promise<number>;
  playError: () => void;
}

export function resolveBgmTrack(pathname: string): BgmTrackId | null {
  if (pathname !== "/play" && !pathname.startsWith("/play/")) return null;
  if (pathname.startsWith("/play/balance")) return "balance";
  if (pathname.startsWith("/play/pattern")) return "pattern";
  return "main";
}

/**
 * Web Audio API engine for BGM loops, Kiko voice lines (with BGM auto-ducking),
 * and kid-friendly tactile synth SFX. Handles iOS Safari unlock and tab visibility.
 */
export function useGameAudioEngine(
  initialTrack: BgmTrackId | null = "main"
): GameAudioControls {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const bgmGainRef = useRef<GainNode | null>(null);
  const bgmBufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const voiceBufferCacheRef = useRef<Map<string, AudioBuffer>>(new Map());
  const bgmPlaybackRef = useRef<BgmPlayback | null>(null);
  const bgmFetchAbortRef = useRef<AbortController | null>(null);
  const desiredTrackUrlRef = useRef<string | null>(
    initialTrack === null ? null : BGM_TRACKS[initialTrack]
  );

  const welcomedRef = useRef(false);
  const nextWinVoiceRef = useRef(0);
  const voiceRef = useRef<VoicePlayback | null>(null);
  const pendingNarrationRef = useRef<string | null>(null);

  const [isMuted, setIsMuted] = useState(false);
  const isMutedRef = useRef(false);

  // Restore saved mute preference on client mount without causing SSR hydration mismatch.
  useEffect(() => {
    queueMicrotask(() => {
      try {
        if (window.localStorage.getItem(MUTE_STORAGE_KEY) === "1") {
          isMutedRef.current = true;
          setIsMuted(true);
        }
      } catch {
        // Ignore storage errors in private mode.
      }
    });
  }, []);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    const ctx = audioCtxRef.current;
    if (!ctx) return null;
    if (!bgmGainRef.current) {
      const gainNode = ctx.createGain();
      gainNode.gain.setValueAtTime(BGM_NORMAL_GAIN, ctx.currentTime);
      gainNode.connect(ctx.destination);
      bgmGainRef.current = gainNode;
    }
    return ctx;
  }, []);

  const setBgmDucking = useCallback((ducked: boolean) => {
    const ctx = audioCtxRef.current;
    const gain = bgmGainRef.current;
    if (!ctx || !gain) return;
    const target = ducked ? BGM_DUCKED_GAIN : BGM_NORMAL_GAIN;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(gain.gain.value, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(target, ctx.currentTime + 0.18);
  }, []);

  const stopBgm = useCallback(() => {
    bgmFetchAbortRef.current?.abort();
    bgmFetchAbortRef.current = null;
    const current = bgmPlaybackRef.current;
    bgmPlaybackRef.current = null;
    if (current) {
      try {
        current.source.stop();
        current.source.disconnect();
      } catch {
        // Ignore already-stopped source.
      }
    }
  }, []);

  const startBgmForUrl = useCallback(
    (url: string) => {
      if (isMutedRef.current) return;
      if (typeof document !== "undefined" && document.visibilityState === "hidden") {
        return;
      }

      const ctx = ensureAudioContext();
      const gainNode = bgmGainRef.current;
      if (!ctx || !gainNode) return;

      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      if (bgmPlaybackRef.current?.url === url) {
        return;
      }

      stopBgm();

      const startBuffer = (buffer: AudioBuffer) => {
        if (isMutedRef.current || desiredTrackUrlRef.current !== url) return;
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        source.connect(gainNode);
        source.start(0);
        bgmPlaybackRef.current = { url, source };
      };

      const cached = bgmBufferCacheRef.current.get(url);
      if (cached) {
        startBuffer(cached);
        return;
      }

      const controller = new AbortController();
      bgmFetchAbortRef.current = controller;

      void (async () => {
        try {
          const response = await fetch(url, { signal: controller.signal });
          if (!response.ok) return;
          const decoded = await ctx.decodeAudioData(await response.arrayBuffer());
          bgmBufferCacheRef.current.set(url, decoded);
          if (bgmFetchAbortRef.current !== controller) return;
          bgmFetchAbortRef.current = null;
          startBuffer(decoded);
        } catch {
          // Ignore aborted fetches or offline misses before precache completes.
        }
      })();
    },
    [ensureAudioContext, stopBgm]
  );

  const unlockAudio = useCallback(() => {
    const ctx = ensureAudioContext();
    if (!ctx) return;
    if (ctx.state === "suspended" && !isMutedRef.current) {
      void ctx.resume();
    }
    const url = desiredTrackUrlRef.current;
    if (url && !isMutedRef.current && !bgmPlaybackRef.current) {
      startBgmForUrl(url);
    }
  }, [ensureAudioContext, startBgmForUrl]);

  const setBgmTrack = useCallback(
    (track: BgmTrackId | null) => {
      const nextUrl = track === null ? null : BGM_TRACKS[track];
      if (desiredTrackUrlRef.current === nextUrl) return;
      desiredTrackUrlRef.current = nextUrl;
      if (nextUrl === null) {
        stopBgm();
      } else if (audioCtxRef.current && !isMutedRef.current) {
        startBgmForUrl(nextUrl);
      }
    },
    [startBgmForUrl, stopBgm]
  );

  // Unlock background music on a gesture when the current route has a track.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const handleFirstGesture = () => {
      if (desiredTrackUrlRef.current) unlockAudio();
    };
    window.addEventListener("pointerdown", handleFirstGesture, {
      passive: true,
      capture: true,
    });
    window.addEventListener("keydown", handleFirstGesture, {
      passive: true,
      capture: true,
    });
    return () => {
      window.removeEventListener("pointerdown", handleFirstGesture, {
        capture: true,
      });
      window.removeEventListener("keydown", handleFirstGesture, {
        capture: true,
      });
    };
  }, [unlockAudio]);

  // Pause AudioContext when backgrounded; resume when visible again (if unmuted).
  useEffect(() => {
    if (typeof document === "undefined") return;
    const handleVisibility = () => {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      if (document.visibilityState === "hidden") {
        if (ctx.state === "running") {
          void ctx.suspend();
        }
      } else if (!isMutedRef.current && ctx.state === "suspended") {
        void ctx.resume();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, []);

  const playTone = useCallback(
    (
      freq: number,
      duration = 0.12,
      type: OscillatorShape = "sine",
      delay = 0
    ) => {
      if (isMutedRef.current) return;
      unlockAudio();
      const ctx = audioCtxRef.current;
      if (!ctx) return;

      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    },
    [unlockAudio]
  );

  const playTap = useCallback(() => playTone(440, 0.06, "sine"), [playTone]);
  const playPlace = useCallback(() => playTone(520, 0.08, "sine"), [playTone]);
  const playRemove = useCallback(
    () => playTone(300, 0.08, "sine"),
    [playTone]
  );
  const playError = useCallback(
    () => playTone(200, 0.15, "sawtooth"),
    [playTone]
  );

  const playWin = useCallback(() => {
    playTone(523.25, 0.14, "triangle", 0);
    playTone(659.25, 0.14, "triangle", 0.1);
    playTone(783.99, 0.14, "triangle", 0.2);
    playTone(1046.5, 0.35, "triangle", 0.3);
  }, [playTone]);

  const stopVoice = useCallback(() => {
    const voice = voiceRef.current;
    voiceRef.current = null;
    voice?.controller.abort();
    try {
      voice?.source?.stop();
    } catch {
      // Ignore already-stopped source.
    }
    setBgmDucking(false);
  }, [setBgmDucking]);

  useEffect(() => {
    return () => {
      stopVoice();
      stopBgm();
    };
  }, [stopBgm, stopVoice]);

  const playVoice = useCallback(
    (firstClip: string, firstOptions?: VoiceOptions) => {
      function playPendingNarration() {
        const next = pendingNarrationRef.current;
        if (next) play(next, { narration: true });
      }

      function play(clip: string, { narration = false, onStart, onError }: VoiceOptions = {}) {
        pendingNarrationRef.current = null;
        if (isMutedRef.current) return;
        unlockAudio();
        const ctx = audioCtxRef.current;
        if (!ctx) return;

        stopVoice();
        const voice: VoicePlayback = {
          narration,
          controller: new AbortController(),
          source: null,
        };
        voiceRef.current = voice;

        const startDecodedVoice = (buffer: AudioBuffer) => {
          if (voiceRef.current !== voice || isMutedRef.current) return;
          setBgmDucking(true);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.onended = () => {
            source.disconnect();
            if (voiceRef.current === voice) {
              voiceRef.current = null;
              setBgmDucking(false);
              playPendingNarration();
            }
          };
          source.start();
          voice.source = source;
          onStart?.();
        };

        const cached = voiceBufferCacheRef.current.get(clip);
        if (cached) {
          startDecodedVoice(cached);
          return;
        }

        void (async () => {
          try {
            const response = await fetch(clip, {
              signal: voice.controller.signal,
            });
            if (!response.ok) {
              throw new Error(`Could not load voice (${response.status})`);
            }

            const buffer = await ctx.decodeAudioData(await response.arrayBuffer());
            voiceBufferCacheRef.current.set(clip, buffer);
            startDecodedVoice(buffer);
          } catch {
            if (voiceRef.current !== voice) return;
            voiceRef.current = null;
            setBgmDucking(false);
            onError?.();
            playPendingNarration();
          }
        })();
      }

      play(firstClip, firstOptions);
    },
    [setBgmDucking, stopVoice, unlockAudio]
  );

  const playWelcome = useCallback(() => {
    if (isMutedRef.current || welcomedRef.current) return;
    playVoice("/audio/aku-kiko-yuk-kita-main.mp3", {
      onStart: () => {
        welcomedRef.current = true;
      },
    });
  }, [playVoice]);

  const playCorrectAnswer = useCallback((achievement?: ProgressAchievement) => {
    if (achievement) {
      playVoice(ACHIEVEMENT_VOICE_CLIPS[achievement], { onError: playWin });
      return;
    }
    playVoice(
      WIN_VOICE_CLIPS[nextWinVoiceRef.current],
      {
        onStart: () => {
          nextWinVoiceRef.current =
            (nextWinVoiceRef.current + 1) % WIN_VOICE_CLIPS.length;
        },
        onError: playWin,
      }
    );
  }, [playVoice, playWin]);

  const playWrongAnswer = useCallback(
    (attempt: number) => {
      if (attempt === 2) {
        playVoice("/audio/hampir-yuk-coba-lagi.mp3", { onError: playError });
      } else {
        playError();
      }
    },
    [playVoice, playError]
  );

  const playNarration = useCallback(
    (clip: string, interrupt = false) => {
      if (isMutedRef.current) return;
      if (!interrupt && voiceRef.current && !voiceRef.current.narration) {
        pendingNarrationRef.current = clip;
      } else {
        playVoice(clip, { narration: true });
      }
    },
    [playVoice]
  );

  const stopNarration = useCallback(() => {
    pendingNarrationRef.current = null;
    if (voiceRef.current?.narration) stopVoice();
  }, [stopVoice]);

  const loadNarration = useCallback(async (clip: string) => {
    const ctx = isMutedRef.current ? null : ensureAudioContext();
    if (!ctx) return 0;
    try {
      let buffer = voiceBufferCacheRef.current.get(clip);
      if (!buffer) {
        const response = await fetch(clip);
        if (!response.ok) return 0;
        buffer = await ctx.decodeAudioData(await response.arrayBuffer());
        voiceBufferCacheRef.current.set(clip, buffer);
      }
      return buffer.duration * 1000;
    } catch {
      return 0;
    }
  }, [ensureAudioContext]);

  const toggleMute = useCallback(() => {
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    try {
      if (nextMuted) {
        window.localStorage.setItem(MUTE_STORAGE_KEY, "1");
      } else {
        window.localStorage.removeItem(MUTE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors in private mode.
    }

    if (nextMuted) {
      pendingNarrationRef.current = null;
      stopVoice();
      stopBgm();
      if (audioCtxRef.current?.state === "running") {
        void audioCtxRef.current.suspend();
      }
    } else {
      unlockAudio();
    }
  }, [stopBgm, stopVoice, unlockAudio]);

  return {
    isMuted,
    toggleMute,
    unlockAudio,
    setBgmTrack,
    playTone,
    playTap,
    playPlace,
    playRemove,
    playWin,
    playWelcome,
    playCorrectAnswer,
    playWrongAnswer,
    playNarration,
    stopNarration,
    loadNarration,
    playError,
  };
}
