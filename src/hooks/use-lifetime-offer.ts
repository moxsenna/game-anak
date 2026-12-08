"use client";

import { useSyncExternalStore } from "react";
import { LIFETIME_OFFER_MS, parseOfferDeadline } from "@/lib/lifetime-offer";

const STORAGE_KEY = "logiko_lifetime_offer_deadline_v1";
type OfferStatus = "loading" | "active" | "expired" | "unavailable";

const initial = { status: "loading" as OfferStatus, remaining: 0 };
let snapshot = initial;
let expiresAt: number | null = null;
let offset = 0;
let syncing = false;
let timer: number | undefined;
const listeners = new Set<() => void>();

function browserDeadline() {
  try { return parseOfferDeadline(Number(localStorage.getItem(STORAGE_KEY))); }
  catch { return null; }
}

function publish(status: OfferStatus, remaining = 0) {
  if (status === snapshot.status && remaining === snapshot.remaining) return;
  snapshot = { status, remaining };
  listeners.forEach((listener) => listener());
}

function tick() {
  if (expiresAt === null) return;
  const remaining = Math.min(LIFETIME_OFFER_MS, Math.max(0, expiresAt - (Date.now() + offset)));
  publish(remaining ? "active" : "expired", remaining);
}

async function syncOffer() {
  if (syncing) return;
  syncing = true;
  try {
    const response = await fetch("/api/offer/lifetime", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ expiresAt: browserDeadline() }),
      cache: "no-store",
    });
    if (!response.ok) throw new Error("Offer unavailable");
    const data = await response.json();
    const deadline = parseOfferDeadline(data.expiresAt);
    const serverNow = parseOfferDeadline(data.serverNow);
    if (deadline === null || serverNow === null) throw new Error("Invalid offer deadline");

    expiresAt = Math.min(deadline, browserDeadline() ?? Infinity);
    offset = serverNow - Date.now();
    try { localStorage.setItem(STORAGE_KEY, String(expiresAt)); } catch { /* The signed cookie still persists. */ }
    tick();
  } catch {
    if (expiresAt === null) publish("unavailable");
  } finally {
    syncing = false;
  }
}

function refresh() {
  tick();
  if (snapshot.status === "unavailable") void syncOffer();
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY) return;
  const deadline = parseOfferDeadline(Number(event.newValue));
  if (deadline !== null && (expiresAt === null || deadline < expiresAt)) void syncOffer();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (listeners.size === 1) {
    void syncOffer();
    timer = window.setInterval(tick, 1000);
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", onStorage);
    document.addEventListener("visibilitychange", refresh);
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size) return;
    window.clearInterval(timer);
    window.removeEventListener("focus", refresh);
    window.removeEventListener("storage", onStorage);
    document.removeEventListener("visibilitychange", refresh);
  };
}

export function isLifetimeOfferActive() {
  return expiresAt !== null && expiresAt > Date.now() + offset;
}

export function useLifetimeOffer(enabled = true) {
  return useSyncExternalStore(enabled ? subscribe : noSubscription, getSnapshot, getServerSnapshot);
}

const noSubscription = () => () => {};
const getSnapshot = () => snapshot;
const getServerSnapshot = () => initial;
