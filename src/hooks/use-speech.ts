"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

function subscribe(listener: () => void) {
  if (!("speechSynthesis" in window)) return () => {};
  // Browsers load their voice list after the page opens.
  window.speechSynthesis.addEventListener("voiceschanged", listener);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", listener);
}

function findIndonesianVoice(): SpeechSynthesisVoice | null {
  if (!("speechSynthesis" in window)) return null;
  return window.speechSynthesis.getVoices().find(({ lang }) => /^(id|in)([-_]|$)/i.test(lang)) ?? null;
}

const speakable = (text: string) => text
  .replace(/[“”]/g, "")
  .replace(/ \+ /g, " ditambah ")
  .replace(/ − /g, " dikurangi ")
  .replace(/ = /g, " sama dengan ");

/** Reads text with the device's own Indonesian voice. `speak` is undefined on devices without one. */
export function useSpeech() {
  const voice = useSyncExternalStore(subscribe, findIndonesianVoice, () => null);
  const speak = useCallback((text: string) => {
    if (!voice) return;
    window.speechSynthesis.cancel();
    const line = new SpeechSynthesisUtterance(speakable(text));
    line.voice = voice;
    line.lang = voice.lang;
    line.rate = 0.9;
    window.speechSynthesis.speak(line);
  }, [voice]);
  useEffect(() => () => {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);
  return voice ? speak : undefined;
}
