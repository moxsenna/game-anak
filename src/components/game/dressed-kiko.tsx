"use client";

import type { ReactNode } from "react";
import { useCostume } from "@/hooks/use-costume";
import type { CostumeId } from "@/lib/kiko-rewards";
import { KikoMascot, type KikoPose } from "./kiko-mascot";

const INK = "#4B2E19";

/** Drawn around 0,0: hats rest on it, glasses are centred on it with the eyes 82 units apart. */
const COSTUME_ART: Record<CostumeId, { on: "head" | "eyes"; art: ReactNode }> = {
  bunga: {
    on: "head",
    art: (
      <g transform="translate(-34 14)">
        {[0, 72, 144, 216, 288].map((turn) => <circle key={turn} cx="0" cy="-17" r="13" fill="#FF8FB1" transform={`rotate(${turn})`} />)}
        <circle r="10" fill="#FFD447" />
      </g>
    ),
  },
  petualang: {
    on: "head",
    art: (
      <>
        <path d="M-40 4C-46-52-22-66 0-52 22-66 46-52 40 4Z" fill="#C98D4C" />
        <path d="M-42-8Q0 6 42-8L42 8Q0 20-42 8Z" fill="#62B445" />
        <path d="M-74 6Q0 34 74 6 62 28 0 28-62 28-74 6Z" fill="#A9713C" />
      </>
    ),
  },
  pesta: {
    on: "head",
    art: (
      <>
        <path d="M-34 14L0-78 34 14Q0 28-34 14Z" fill="#3F95DC" />
        <path d="M-24-12L20-24M-12-46L28-2" stroke="#FFD447" strokeWidth="9" />
        <circle cy="-80" r="13" fill="#F0564A" />
      </>
    ),
  },
  koki: {
    on: "head",
    art: (
      <>
        <path d="M-36 0C-78-14-62-66-30-58-20-88 20-88 30-58 62-66 78-14 36 0Z" fill="#FFFAF0" />
        <path d="M-38-6Q0 6 38-6L36 16Q0 28-36 16Z" fill="#fff" />
      </>
    ),
  },
  mahkota: {
    on: "head",
    art: (
      <>
        <path d="M-42 14L-52-44-24-20 0-60 24-20 52-44 42 14Q0 28-42 14Z" fill="#FFD447" />
        <circle cy="4" r="8" fill="#E2483D" /><circle cx="-26" cy="0" r="6" fill="#3F95DC" /><circle cx="26" cy="0" r="6" fill="#3F95DC" />
      </>
    ),
  },
  penyihir: {
    on: "head",
    art: (
      <>
        <path d="M-38 10L-6-70 34-92 20-52 38 10Q0 24-38 10Z" fill="#7C52B8" />
        <path d="M-76 6Q0 36 76 6 62 32 0 32-62 32-76 6Z" fill="#5C3A96" />
        <path d="M0-34l5 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 11-1z" fill="#FFD447" strokeWidth="3" />
      </>
    ),
  },
  kacamata: {
    on: "eyes",
    art: (
      <g fill="#BEE9FF" fillOpacity=".35" strokeWidth="8">
        <circle cx="-41" r="33" /><circle cx="41" r="33" /><path d="M-8-4Q0-12 8-4" fill="none" />
      </g>
    ),
  },
  keren: {
    on: "eyes",
    art: (
      <>
        <path d="M-82-24H-6L-10 14Q-40 38-72 14ZM82-24H6L10 14Q40 38 72 14Z" fill="#26323B" />
        <path d="M-82-24H82" strokeWidth="11" />
        <path d="M-66-10L-46 12M20-10L40 12" stroke="#fff" strokeOpacity=".6" strokeWidth="7" />
      </>
    ),
  },
  pahlawan: {
    on: "eyes",
    art: (
      <path
        d="M-92-22Q-40-48 0-26 40-48 92-22 84 34 36 34 14 34 0 12-14 34-36 34-84 34-92-22ZM-41-20a22 24 0 1 0 .1 0ZM41-20a22 24 0 1 0 .1 0Z"
        fill="#E2483D" fillRule="evenodd"
      />
    ),
  },
};

/** Where the head and eyes sit in each 448-unit picture: x, y, tilt, scale. */
const ANCHORS: Record<KikoPose, Record<"head" | "eyes", readonly [number, number, number, number]>> = {
  menyapa: { head: [252, 62, -10, 1], eyes: [278, 138, -14, 1] },
  berpikir: { head: [282, 170, -18, 0.95], eyes: [314, 230, -20, 1] },
  kaget: { head: [160, 70, -18, 0.8], eyes: [208, 118, -26, 0.72] },
  merayakan: { head: [272, 68, -14, 0.85], eyes: [296, 110, -23, 0.76] },
};

function CostumeArt({ costume }: { costume: CostumeId }) {
  return <g stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">{COSTUME_ART[costume].art}</g>;
}

export function CostumeIcon({ costume, className }: { costume: CostumeId; className?: string }) {
  return (
    <svg viewBox={COSTUME_ART[costume].on === "head" ? "-90 -104 180 150" : "-100 -75 200 150"} aria-hidden="true" className={className}>
      <CostumeArt costume={costume} />
    </svg>
  );
}

/** Kiko in the costume the child picked. */
export function DressedKiko({ pose, size, alt, className = "" }: { pose: KikoPose; size: number; alt?: string; className?: string }) {
  const costume = useCostume();
  const [x, y, tilt, scale] = costume ? ANCHORS[pose][COSTUME_ART[costume].on] : [0, 0, 0, 1];
  return (
    <span className={`relative inline-block shrink-0 ${className}`} style={{ width: size, height: size }}>
      <KikoMascot pose={pose} size={size} alt={alt} className="size-full object-contain" />
      {costume ? (
        <svg viewBox="0 0 448 448" aria-hidden="true" data-costume={costume} className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${scale})`}><CostumeArt costume={costume} /></g>
        </svg>
      ) : null}
    </span>
  );
}
