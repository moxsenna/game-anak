"use client";

import { useSyncExternalStore, type ReactNode } from "react";

const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

export function useGameInputReady() {
  return useSyncExternalStore(subscribe, clientReady, serverReady);
}

export function GameInputBoundary({ children }: { children: ReactNode }) {
  return <div className="contents" inert={!useGameInputReady()}>{children}</div>;
}
