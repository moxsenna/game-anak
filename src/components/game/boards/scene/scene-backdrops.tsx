import type { ReactNode } from "react";
import type { GameModuleId } from "@/lib/game-types";
import styles from "./scene-backdrops.module.css";

function Tree({ x, y, scale = 1, fill = "#4FAF63", children }: { x: number; y: number; scale?: number; fill?: string; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <path d="M-4 0H4V34H-4Z" fill="#8C531E" />
      <ellipse cy="-14" rx="25" ry="26" fill={fill} />
      {children}
    </g>
  );
}

const pines = (points: readonly (readonly [number, number, number])[], fill: string) => (
  <path fill={fill} d={points.map(([x, y, s]) => `M${x - 18 * s} ${y}L${x} ${y - 54 * s}L${x + 18 * s} ${y}Z`).join("")} />
);

/**
 * The far background of every world, drawn on 390 × 330 and stretched to fit.
 * The top stays open so the sky of the page shows through. To restyle a world, change its drawing here.
 */
const BACKDROPS: Record<GameModuleId, ReactNode> = {
  balance: (
    <>
      <path d="M0 150Q80 60 170 134T390 100V330H0Z" fill="#9AD8A4" opacity=".65" />
      <path d="M0 220Q110 150 220 206T390 190V330H0Z" fill="#7ED08B" />
      {[[34, 180], [96, 206], [300, 180], [356, 202]].map(([x, y]) => (
        <Tree key={x} x={x} y={y}>
          <g fill="#F0564A"><circle cx="-10" cy="-20" r="3.5" /><circle cx="8" cy="-26" r="3.5" /><circle cx="3" cy="-6" r="3.5" /><circle cx="-12" cy="-3" r="3.5" /></g>
        </Tree>
      ))}
      <path d="M0 262Q100 234 210 258T390 250V330H0Z" fill="#62BF72" />
    </>
  ),
  pattern: (
    <>
      <path d="M0 190Q60 51 128 150 176 38 236 132 300 28 390 162V330H0Z" fill="#8FCDB4" opacity=".55" />
      <path d="M0 249Q70 150 150 226T300 203T390 223V330H0Z" fill="#7ED08B" />
      {pines([[58, 259, 1.2], [84, 269, 1], [338, 249, 1.3], [306, 261, 1], [208, 261, .8]], "#4FAF63")}
      <path d="M0 282Q100 241 200 277T390 264V330H0Z" fill="#62BF72" />
    </>
  ),
  target: (
    <>
      <circle cx="78" cy="96" r="40" fill="#FFF1B8" opacity=".9" />
      <path d="M0 150 36 92 78 96 98 146 150 132 176 74 236 70 262 138 318 120 342 60 390 64V330H0Z" fill="#F6C49A" opacity=".75" />
      <path d="M0 214 52 178 96 186 130 226 210 206 250 168 306 172 336 210 390 196V330H0Z" fill="#E99E6E" opacity=".85" />
      <path d="M0 286Q96 262 200 280T390 270V330H0Z" fill="#C9713F" />
    </>
  ),
  // The islands of this world bring their own sea, clouds or stars: TerrainSurroundings in scene-terrain.tsx.
  maze: <path d="M0 70Q195 50 390 70V330H0Z" fill="#38B3C2" />,
  sorting: (
    <>
      <path d="M0 110 195 22 390 110V330H0Z" fill="#E8C594" />
      <path d="M-6 116 195 24 396 116" fill="none" stroke="#A0662F" strokeWidth="12" />
      <path d="M0 150H390M0 200H390M0 250H390" stroke="#C99E66" strokeWidth="3" opacity=".6" />
      <circle cx="195" cy="80" r="19" fill="#BFE8FF" stroke="#A0662F" strokeWidth="6" />
      <path d="M24 330V190H98V330M292 330V190H366V330" fill="#C08F57" stroke="#8A5A2B" strokeWidth="4" />
      <path d="M24 236H98M24 284H98M292 236H366M292 284H366" stroke="#8A5A2B" strokeWidth="5" />
      <g fill="#F3D7A2" stroke="#8A5A2B" strokeWidth="3"><path d="M32 208H58V234H32ZM64 216H88V234H64ZM40 258H70V282H40ZM300 212H330V234H300ZM336 254H360V282H336ZM304 260H328V282H304Z" /></g>
    </>
  ),
  story: (
    <>
      <circle cx="318" cy="66" r="32" fill="#FFF6D0" />
      <path d="M0 140Q80 70 170 124T390 92V330H0Z" fill="#CDB7EE" opacity=".8" />
      <path d="M52 146V96H64V82H74V96H98V82H108V96H120V146ZM76 146V122Q86 110 96 122V146Z" fill="#A98AD6" fillRule="evenodd" />
      <path d="M0 196Q110 140 220 186T390 170V330H0Z" fill="#AF93DD" />
      {[[34, 198], [354, 186]].map(([x, y]) => <Tree key={x} x={x} y={y} fill="#8867BF" />)}
      <path d="M0 262Q100 236 210 256T390 246V330H0Z" fill="#9273C6" />
    </>
  ),
  detective: (
    <>
      <path d="M0 130Q90 92 190 120T390 100V330H0Z" fill="#FBE0B0" opacity=".75" />
      {[[14, 116, "#F2A477"], [92, 96, "#EBC16B"], [246, 104, "#D98C8C"], [320, 88, "#8FBF9F"]].map(([x, y, fill]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <path d="M0 34H60V200H0Z" fill={String(fill)} />
          <path d="M-7 38 30 0 67 38Z" fill="#8A4A33" />
          <path d="M12 54H26V72H12ZM36 54H50V72H36ZM12 86H26V104H12ZM36 86H50V104H36Z" fill="#FFF3C4" />
        </g>
      ))}
      <path d="M0 242Q100 222 200 238T390 230V330H0Z" fill="#B9D08A" />
      <path d="M0 284H390V330H0Z" fill="#D9A15F" />
    </>
  ),
  shapes: (
    <>
      <path d="M0 96H390V330H0Z" fill="#CDEFE8" />
      <path d="M0 96H390" stroke="#5FAFA2" strokeWidth="8" />
      <path d="M0 98 24 62 48 98 72 62 96 98 120 62 144 98 168 62 192 98 216 62 240 98 264 62 288 98 312 62 336 98 360 62 390 98Z" fill="#8FD3C7" />
      <path d="M0 150H390M0 204H390M0 258H390" stroke="#A9DDD3" strokeWidth="3" />
      <g fill="none" stroke="#6FB8AC" strokeWidth="6" strokeLinecap="round"><path d="M26 128V176M16 128H36M360 130 344 176M352 128 372 136" /></g>
    </>
  ),
  machine: (
    <>
      <path d="M0 146H40V70H70V146H112L150 112V146L190 112V146H282V54H312V146H390V330H0Z" fill="#AFC3D6" opacity=".85" />
      <g fill="#EEF5FB"><circle cx="58" cy="50" r="13" /><circle cx="76" cy="34" r="17" /><circle cx="300" cy="34" r="13" /><circle cx="318" cy="16" r="16" /></g>
      <path d="M0 176H390V330H0Z" fill="#8FA8BF" />
      <path d="M0 216H390M0 266H390M60 176V216M180 176V216M310 176V216M120 216V266M250 216V266M350 216V266" stroke="#7B95AD" strokeWidth="3" />
    </>
  ),
  trains: (
    <>
      <path d="M0 140 70 60 126 116 190 40 268 124 324 72 390 128V330H0Z" fill="#B7CDE8" opacity=".8" />
      <path d="M52 80 70 60 88 78 76 84 66 78ZM170 64 190 40 212 64 196 72 184 64Z" fill="#fff" />
      <path d="M0 190Q90 140 200 182T390 164V330H0Z" fill="#A8D98B" />
      {[[40, 196], [350, 184]].map(([x, y]) => <Tree key={x} x={x} y={y} fill="#5DA866" />)}
      <path d="M0 246Q100 226 210 242T390 236V330H0Z" fill="#83C46B" />
    </>
  ),
  garden: (
    <>
      <path d="M0 150Q90 82 200 138T390 112V330H0Z" fill="#B9E8B2" opacity=".85" />
      <g stroke="#5E3A1C" strokeWidth="3" strokeLinejoin="round">
        <path d="M304 176V126L334 100 364 126V176Z" fill="#F2B56B" /><path d="M296 130 334 96 372 130 364 138 334 111 304 138Z" fill="#D9573F" /><path d="M325 176V146H343V176Z" fill="#8C531E" />
      </g>
      <Tree x={34} y={152} fill="#4FAF63"><g fill="#FFD9E8"><circle cx="-9" cy="-22" r="4" /><circle cx="9" cy="-14" r="4" /><circle cx="-4" cy="-4" r="4" /></g></Tree>
      <Tree x={82} y={166} scale={.7} fill="#6CC26B" />
      <path d="M0 196Q110 164 220 186T390 172V330H0Z" fill="#9BDD7F" />
      <g fill="#FFFDF5" stroke="#8FA58B" strokeWidth="2">
        <path d="M-4 194H394V201H-4ZM-4 212H394V219H-4Z" />
        {Array.from({ length: 14 }, (_, index) => <path key={index} d={`M${index * 30 - 6} 226V188L${index * 30 + 2} 179 ${index * 30 + 10} 188V226Z`} />)}
      </g>
      <path d="M0 224H390V330H0Z" fill="#7CCB63" />
      <g fill="#5FB44B"><path d="M8 262q4-14 8 0q4-12 8 0zM352 252q4-14 8 0q4-12 8 0zM14 306q4-14 8 0q4-12 8 0zM360 300q4-14 8 0q4-12 8 0z" /></g>
    </>
  ),
  stars: (
    <>
      <defs><linearGradient id="scene-night" x2="0" y2="1"><stop stopColor="#3A2C6B" stopOpacity="0" /><stop offset=".16" stopColor="#3A2C6B" /><stop offset="1" stopColor="#1B1336" /></linearGradient></defs>
      <path d="M0 0H390V330H0Z" fill="url(#scene-night)" />
      <g fill="#FFF3C4">{[[24, 84, 1.8], [70, 150, 1.4], [118, 74, 1.4], [196, 60, 1.8], [262, 96, 1.4], [330, 70, 2], [364, 140, 1.5], [44, 206, 1.6], [348, 206, 1.8], [160, 220, 1.2], [246, 214, 1.4]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} />)}</g>
      <path d="M0 268Q90 236 200 262T390 246V330H0Z" fill="#3E3170" />
      {pines([[24, 270, .8], [48, 264, .6], [346, 258, .9], [372, 262, .7]], "#2B2154")}
      <path d="M0 296Q110 274 220 292T390 282V330H0Z" fill="#57458F" />
    </>
  ),
};

export function SceneBackdrop({ world, className = "" }: { world: GameModuleId; className?: string }) {
  return (
    <svg className={`${styles.backdrop} ${world === "stars" ? styles.full : ""} ${className}`} viewBox="0 0 390 330" preserveAspectRatio="none" aria-hidden="true" data-scene-backdrop={world}>
      {BACKDROPS[world]}
    </svg>
  );
}
