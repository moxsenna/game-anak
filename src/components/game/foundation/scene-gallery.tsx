"use client";

import { useEffect, useRef, useState } from "react";
import { LevelScene } from "@/components/game/boards/level-scene";
import {
  Boulder, Butterfly, Frog, GardenFlower, GardenGrowth, GardenPipe, GardenSpring, ValveWheel, DoorKey, FloorButton, Gear, GoalFlag, Locomotive, OpenCrate, PlankBridge, SCENE_TONES,
  SceneBackdrop, SceneChip, SceneSign, SceneStatus, SceneTile, ShapeGlyph, TERRAIN_NAMES, TerrainArrow, terrainBox, TerrainBridge, TerrainButton, TerrainChest, TerrainGate, TerrainGround, TerrainKey, TerrainLantern, TerrainLayer, TerrainSnake, TerrainWalls, TreasureChest, WoodenDoor,
} from "@/components/game/boards/scene";
import type { ScenePhase } from "@/hooks/use-scene-phase";
import type { ChallengePuzzle } from "@/lib/challenge-rules";
import { GAME_MODULE_IDS } from "@/lib/game-types";

/** A scene without stars, sound or saved progress, so that a level can be tried while it is being made. */
export function ScenePreview({ level, onSolved }: { level: ChallengePuzzle; onSolved: () => void }) {
  const [phase, setPhase] = useState<ScenePhase>("playing");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <LevelScene
      level={level}
      phase={phase}
      starsEarned={null}
      onMove={() => {}}
      onMistake={(duration = 900, recover) => {
        setPhase("wrong");
        timer.current = setTimeout(() => {
          recover?.();
          setPhase("playing");
        }, duration);
      }}
      onSolve={(duration = 900) => {
        setPhase("solved");
        timer.current = setTimeout(onSolved, duration);
      }}
    />
  );
}

const PROPS = {
  TreasureChest: <TreasureChest />, "TreasureChest open": <TreasureChest open />, Boulder: <Boulder />, GoalFlag: <GoalFlag />, "GoalFlag locked": <GoalFlag locked />,
  DoorKey: <DoorKey />, WoodenDoor: <WoodenDoor />, FloorButton: <FloorButton />, "FloorButton pressed": <FloorButton pressed />, PlankBridge: <PlankBridge />,
  Locomotive: <Locomotive />, Gear: <Gear />, OpenCrate: <OpenCrate />,
  GardenPipe: <GardenPipe kind="tee" streams={[{ color: "blue", inlet: 0, order: 0 }]} />, "GardenPipe rusty": <GardenPipe kind="bend" rusty />, "GardenPipe bridge": <GardenPipe kind="bridge" rusty />,
  GardenSpring: <GardenSpring color="pink" />, GardenFlower: <GardenFlower color="blue" />, "GardenFlower happy": <GardenFlower color="pink" mood="happy" />,
  GardenGrowth: <GardenGrowth variant={1} />, "GardenGrowth rock": <GardenGrowth rock />, Butterfly: <Butterfly />, Frog: <Frog />, ValveWheel: <ValveWheel />,
  ShapeGlyph: <ShapeGlyph card={{ shape: "segitiga", color: "biru", size: "besar" }} />,
};

const ISLAND = ["XX.X", "X..X", "....", "X.XX"];
const TERRAIN_THINGS = {
  TerrainChest: <TerrainChest ready={false} open={false} locked />, "TerrainChest ready": <TerrainChest ready open={false} locked={false} />, "TerrainChest open": <TerrainChest ready open locked={false} />,
  TerrainKey: <TerrainKey taken={false} />, TerrainButton: <TerrainButton pressed={false} />, TerrainGate: <TerrainGate open={false} across />, TerrainBridge: <TerrainBridge water="#38B3C2" across fallen={false} />,
  TerrainArrow: <TerrainArrow angle={0} />, TerrainLantern: <TerrainLantern number="1" lit />, TerrainSnake: <TerrainSnake />,
};

/** Every shared drawing in one place. See docs/panduan-adegan.md. */
export function SceneAssets() {
  return (
    <div className="grid gap-4 py-3">
      <h2 className="font-bold">Benda (scene-props.tsx)</h2>
      <ul className="grid grid-cols-4 gap-3 text-center text-xs">
        {Object.entries(PROPS).map(([name, art]) => <li key={name}><div className="grid h-16 place-items-center [&>svg]:max-h-full [&>svg]:w-full">{art}</div>{name}</li>)}
      </ul>
      <h2 className="font-bold">Kartu dan warna (scene-tile.tsx)</h2>
      <div className="flex flex-wrap gap-3">
        {([...SCENE_TONES, "coral", "cream", "stone"] as const).map((tone) => <SceneTile key={tone} tone={tone}>{tone}</SceneTile>)}
        <SceneTile aria-pressed="true">terpilih</SceneTile><SceneTile state="right">benar</SceneTile><SceneTile state="wrong">salah</SceneTile><SceneTile dim>terpakai</SceneTile>
      </div>
      <h2 className="font-bold">Teks (scene-parts.tsx)</h2>
      <div className="grid justify-items-start gap-3"><SceneChip icon="🎯">SceneChip</SceneChip><SceneSign>SceneSign</SceneSign><SceneStatus wrong={false}>SceneStatus</SceneStatus></div>
      <h2 className="font-bold">Pulau (scene-terrain.tsx)</h2>
      <ul className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
        {TERRAIN_NAMES.map((terrain) => (
          <li key={terrain}>
            <div className="relative" style={{ aspectRatio: terrainBox(4, 4).width / terrainBox(4, 4).height }}>
              <TerrainGround rows={ISLAND} terrain={terrain} />
              <TerrainLayer columns={4} rows={4}>{ISLAND.map((_, y) => <TerrainWalls key={y} rows={ISLAND} y={y} terrain={terrain} />)}</TerrainLayer>
            </div>
            {terrain}
          </li>
        ))}
      </ul>
      <h2 className="font-bold">Benda di pulau (scene-terrain-props.tsx)</h2>
      <ul className="grid grid-cols-4 gap-3 text-center text-xs">
        {Object.entries(TERRAIN_THINGS).map(([name, art]) => <li key={name}><svg viewBox="-36 -56 72 80" className="h-20 w-full">{art}</svg>{name}</li>)}
      </ul>
      <h2 className="font-bold">Latar (scene-backdrops.tsx)</h2>
      <ul className="grid grid-cols-2 gap-3 text-xs sm:grid-cols-3">
        {GAME_MODULE_IDS.map((world) => <li key={world}><div className="relative isolate h-36 overflow-hidden rounded-xl bg-[#A5E3FF]"><SceneBackdrop world={world} /></div>{world}</li>)}
      </ul>
    </div>
  );
}
