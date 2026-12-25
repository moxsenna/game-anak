"use client";

import type { TrainsLevel } from "@/lib/challenge-rules";
import type { SceneProps } from "../scene";
import { OrderScene } from "./order-scene";
import { YardScene } from "./yard-scene";

/** Carriages have to leave in the right order. How they move depends on the level: see `move` in challenge-rules.ts. */
export function TrainsScene(props: SceneProps<TrainsLevel>) {
  return props.level.move === "siding" ? <YardScene {...props} /> : <OrderScene {...props} />;
}
