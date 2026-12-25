import { memo, type CSSProperties, type ReactNode } from "react";
import styles from "./scene-terrain.module.css";

/**
 * Islands seen from above at an angle: ways that run into each other, raised hedges and rocks, ponds and trees.
 * A map is a list of strings in which `X` is land without a way and everything else is a way.
 * Everything is drawn in one coordinate system, in which a tile measures TILE.w × TILE.h.
 */
export const TILE = { w: 64, h: 56 } as const;
/** Room around the tiles for tree tops and the cliff. */
export const TERRAIN_PAD = { x: 14, top: 40, bottom: 40 } as const;

type Rows = readonly string[];
type Decor = "tree" | "fruitTree" | "pine" | "snowPine" | "palm" | "crystal" | "topiary" | "lamp" | "rock" | "snowRock" | "bush" | "flowers" | "mushroom" | "reeds" | "shell" | "star" | "tuft";

export interface TerrainTheme {
  water: string;
  foam: string;
  land: string;
  landDark: string;
  cliff: string;
  cliffDark: string;
  way: string;
  wayLight: string;
  wayEdge: string;
  wallTop: string;
  wallLight: string;
  wallSide: string;
  ink: string;
  /** Leafy walls get a scalloped edge, the others look like stone. */
  leafy: boolean;
  /** How many of the separate pieces of land without a way are ponds, from 0 to 1. */
  ponds: number;
  pond: string;
  tall: readonly Decor[];
  low: readonly Decor[];
  sky: "sun" | "clouds" | "night";
}

/** One look for every chapter, in the order of the story in data/chapter-stories.ts. */
export const TERRAINS = {
  hutan: {
    water: "#38B3C2", foam: "#C9F5F0", land: "#8BD063", landDark: "#6DB84C", cliff: "#C58A50", cliffDark: "#80502B",
    way: "#F3D69C", wayLight: "#FCE9BE", wayEdge: "#C6945A", wallTop: "#4CA64B", wallLight: "#78CB5E", wallSide: "#2E7A3F", ink: "#1D4B2B",
    leafy: true, ponds: .3, pond: "#4CC3DB", tall: ["tree", "tree", "tree", "bush"], low: ["bush", "mushroom", "flowers", "tuft"], sky: "sun",
  },
  sungai: {
    water: "#2E9BD0", foam: "#D3F3FF", land: "#93D47E", landDark: "#6FBA66", cliff: "#A98A63", cliffDark: "#6B5338",
    way: "#EBD8AE", wayLight: "#F8EBCB", wayEdge: "#B79A69", wallTop: "#58AE74", wallLight: "#86D391", wallSide: "#33785A", ink: "#1C4A3C",
    leafy: true, ponds: .75, pond: "#45B4EA", tall: ["tree", "bush", "pine"], low: ["reeds", "rock", "flowers"], sky: "sun",
  },
  kebun: {
    water: "#4DB8B0", foam: "#D8F7E8", land: "#B9D868", landDark: "#99BF4B", cliff: "#C98849", cliffDark: "#844F25",
    way: "#F2CD90", wayLight: "#FCE4B6", wayEdge: "#BF8547", wallTop: "#6FA83C", wallLight: "#9CCB55", wallSide: "#457530", ink: "#2C4A1D",
    leafy: true, ponds: .15, pond: "#57C6D9", tall: ["fruitTree", "fruitTree", "tree"], low: ["flowers", "bush", "tuft", "mushroom"], sky: "sun",
  },
  pantai: {
    water: "#22B8CF", foam: "#E4FFFA", land: "#FBE6AC", landDark: "#EBCB82", cliff: "#E0AE69", cliffDark: "#A8743A",
    way: "#E9B574", wayLight: "#F5CC94", wayEdge: "#BC8347", wallTop: "#69B65A", wallLight: "#97D672", wallSide: "#3B8149", ink: "#1F5237",
    leafy: true, ponds: .35, pond: "#4FD3DE", tall: ["palm", "palm", "bush"], low: ["shell", "rock", "flowers", "bush"], sky: "sun",
  },
  gunung: {
    water: "#A9CDE8", foam: "#FFFFFF", land: "#B4CD8D", landDark: "#97B472", cliff: "#A08E80", cliffDark: "#615349",
    way: "#EAD9B6", wayLight: "#F8EDD3", wayEdge: "#AD9470", wallTop: "#B7ADA2", wallLight: "#D9D1C7", wallSide: "#776C63", ink: "#40382F",
    leafy: false, ponds: .1, pond: "#6CC2E2", tall: ["pine", "pine", "rock"], low: ["rock", "tuft", "flowers"], sky: "clouds",
  },
  kota: {
    water: "#27437A", foam: "#7FA6DC", land: "#E3EDF9", landDark: "#C5D5EC", cliff: "#8194BC", cliffDark: "#49598A",
    way: "#C3A98E", wayLight: "#D8C2A9", wayEdge: "#8B7364", wallTop: "#F9FCFF", wallLight: "#FFFFFF", wallSide: "#8FA6D0", ink: "#3A4B7C",
    leafy: false, ponds: .15, pond: "#9ED8F3", tall: ["snowPine", "snowPine", "lamp"], low: ["snowRock", "lamp", "snowRock"], sky: "night",
  },
  langit: {
    water: "#2B2263", foam: "#8C7BE0", land: "#9F8CE8", landDark: "#8470D2", cliff: "#6A54B4", cliffDark: "#3E2E7E",
    way: "#F6DC93", wayLight: "#FFEFC0", wayEdge: "#B98F48", wallTop: "#7058C6", wallLight: "#9680E6", wallSide: "#432F92", ink: "#281A61",
    leafy: true, ponds: .2, pond: "#57C9EE", tall: ["crystal", "crystal", "bush"], low: ["star", "crystal", "flowers"], sky: "night",
  },
  istana: {
    water: "#5AB2E2", foam: "#FFFFFF", land: "#A5D77C", landDark: "#87BF60", cliff: "#D9C4A6", cliffDark: "#947A5A",
    way: "#F4E5CF", wayLight: "#FFF7E8", wayEdge: "#BFA27C", wallTop: "#459A58", wallLight: "#6BBF73", wallSide: "#286843", ink: "#17432C",
    leafy: false, ponds: .2, pond: "#62CBEA", tall: ["topiary", "topiary", "fruitTree"], low: ["flowers", "flowers", "topiary"], sky: "clouds",
  },
} as const satisfies Record<string, TerrainTheme>;

export type TerrainName = keyof typeof TERRAINS;
export const TERRAIN_NAMES = Object.keys(TERRAINS) as TerrainName[];
/** `chapter` counts from 1. */
export const terrainOfChapter = (chapter: number): TerrainName => TERRAIN_NAMES[(chapter - 1) % TERRAIN_NAMES.length];

const WALL = { width: 50, height: 15 };
const centre = (x: number, y: number) => [x * TILE.w + TILE.w / 2, y * TILE.h + TILE.h / 2] as const;
const isWay = (rows: Rows, x: number, y: number) => (rows[y]?.[x] ?? "X") !== "X";
const isWall = (rows: Rows, x: number, y: number) => rows[y]?.[x] === "X";
/** The same number between 0 and 1 for the same place every time. */
function chance(x: number, y: number, salt: number) {
  const value = Math.sin(x * 127.1 + y * 311.7 + salt * 74.7) * 43758.5453;
  // Rounded, so that the server and every browser write the same drawing.
  return Math.round((value - Math.floor(value)) * 100) / 100;
}
const choose = <T,>(items: readonly T[], value: number) => items[Math.floor(value * items.length)];

export function terrainBox(columns: number, height: number) {
  return { width: columns * TILE.w + 2 * TERRAIN_PAD.x, height: height * TILE.h + TERRAIN_PAD.top + TERRAIN_PAD.bottom };
}
const viewBox = (columns: number, height: number) => {
  const box = terrainBox(columns, height);
  return `${-TERRAIN_PAD.x} ${-TERRAIN_PAD.top} ${box.width} ${box.height}`;
};

/** A drawing that covers the map exactly. Put several on top of each other to stand things behind others. */
export function TerrainLayer({ columns, rows, className = "", style, children }: { columns: number; rows: number; className?: string; style?: CSSProperties; children: ReactNode }) {
  return <svg viewBox={viewBox(columns, rows)} aria-hidden="true" className={`${styles.layer} ${className}`} style={style}>{children}</svg>;
}

/** Which pieces of land without a way are ponds, as "x,y". */
function pondTiles(rows: Rows, share: number): Set<string> {
  const ponds = new Set<string>();
  const seen = new Set<string>();
  rows.forEach((row, y) => [...row].forEach((_, x) => {
    if (!isWall(rows, x, y) || seen.has(`${x},${y}`)) return;
    const piece = [[x, y]];
    seen.add(`${x},${y}`);
    for (const [px, py] of piece) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const key = `${px + dx},${py + dy}`;
      if (!isWall(rows, px + dx, py + dy) || seen.has(key)) continue;
      seen.add(key);
      piece.push([px + dx, py + dy]);
    }
    if (piece.length <= 7 && chance(x, y, rows.length) < share) for (const [px, py] of piece) ponds.add(`${px},${py}`);
  }));
  return ponds;
}

/** Lines through the middle of the tiles that belong together. A thick round stroke makes them one smooth shape. */
function spine(tiles: readonly (readonly [number, number])[], joins: (x: number, y: number) => boolean) {
  return tiles.map(([x, y]) => {
    const [cx, cy] = centre(x, y);
    const square = joins(x + 1, y) && joins(x, y + 1) && joins(x + 1, y + 1);
    return `M${cx} ${cy}h.01${joins(x + 1, y) ? `M${cx} ${cy}h${TILE.w}` : ""}${joins(x, y + 1) ? `M${cx} ${cy}v${TILE.h}` : ""}${square ? `M${cx} ${cy}l${TILE.w} ${TILE.h}` : ""}`;
  }).join("");
}

/** The island with its ways and ponds. Nothing on it stands up. */
export const TerrainGround = memo(function TerrainGround({ rows, terrain }: { rows: Rows; terrain: TerrainName }) {
  const theme: TerrainTheme = TERRAINS[terrain];
  const [width, height] = [rows[0].length * TILE.w, rows.length * TILE.h];
  const tiles = rows.flatMap((row, y) => [...row].map((_, x) => [x, y] as const));
  const ponds = pondTiles(rows, theme.ponds);
  const ways = spine(tiles.filter(([x, y]) => isWay(rows, x, y)), (x, y) => isWay(rows, x, y));
  const isPond = (x: number, y: number) => ponds.has(`${x},${y}`);
  const pools = spine(tiles.filter(([x, y]) => isPond(x, y)), isPond);
  const ice = spine(tiles.filter(([x, y]) => rows[y][x] === "I"), (x, y) => rows[y]?.[x] === "I");
  const shore = `M${width / 2}-9C${width * .8}-13 ${width + 9}-12 ${width + 9} 18V${height - 12}Q${width + 8} ${height + 9} ${width * .82} ${height + 8}T${width * .3} ${height + 9}T-9 ${height - 16}V20Q-9-12 ${width * .2}-9Z`;
  return (
    <TerrainLayer columns={rows[0].length} rows={rows.length} className={styles.ground}>
      <path d={shore} transform="translate(0 25)" fill="none" stroke={theme.foam} strokeWidth="14" strokeLinejoin="round" opacity=".55" className={styles.foam} />
      <path d={shore} transform="translate(0 22)" fill={theme.cliffDark} stroke={theme.ink} strokeWidth="5" strokeLinejoin="round" />
      <path d={shore} transform="translate(0 11)" fill={theme.cliff} />
      <path d={`M${width * .12} ${height + 14}v12M${width * .33} ${height + 18}v9M${width * .56} ${height + 14}v13M${width * .78} ${height + 17}v9`} stroke={theme.cliffDark} strokeWidth="4" strokeLinecap="round" opacity=".6" />
      <path d={shore} fill={theme.land} stroke={theme.ink} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={shore} fill="none" stroke="#fff" strokeWidth="4" opacity=".28" transform={`translate(${width * .012} ${height * .015}) scale(.976 .97)`} />
      <g fill={theme.landDark}>
        {tiles.filter(([x, y]) => chance(x, y, 1) > .35).map(([x, y]) => {
          const [left, top] = [x * TILE.w + 2 + chance(x, y, 2) * 8, y * TILE.h + 3 + chance(x, y, 3) * 6];
          return <path key={`${x},${y}`} d={`M${left} ${top + 6}q1-7 3-7 1 3 1.500 5 2-7 4-7 0 5 0 9z`} />;
        })}
      </g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {pools ? (
          <>
            <path d={pools} stroke={theme.ink} strokeWidth={WALL.width + 5} opacity=".85" />
            <path d={pools} stroke={theme.cliff} strokeWidth={WALL.width} />
            <path d={pools} stroke={theme.pond} strokeWidth={WALL.width - 9} transform="translate(0 4)" />
          </>
        ) : null}
        <path d={ways} stroke={theme.wayEdge} strokeWidth="50" transform="translate(0 2)" />
        <path d={ways} stroke={theme.way} strokeWidth="43" />
        <path d={ways} stroke={theme.wayLight} strokeWidth="24" opacity=".75" transform="translate(0 -3)" />
        {ice ? (
          <>
            <path d={ice} stroke="#5FAFD8" strokeWidth="48" transform="translate(0 2)" />
            <path d={ice} stroke="#BDEBFC" strokeWidth="42" />
            <path d={ice} stroke="#E9FBFF" strokeWidth="22" transform="translate(0 -4)" />
          </>
        ) : null}
      </g>
      {tiles.map(([x, y]) => {
        const [cx, cy] = centre(x, y);
        const tile = rows[y][x];
        if (tile === "I") return <path key={`${x},${y}`} d={`M${cx - 14} ${cy + 6}l12-14M${cx - 2} ${cy + 9}l14-16M${cx + 11} ${cy + 9}l5-6`} stroke="#fff" strokeWidth="3.500" strokeLinecap="round" />;
        if (isPond(x, y)) {
          return (
            <g key={`${x},${y}`}>
              <path d={`M${cx - 13} ${cy - 1}q5-4 10 0t10 0`} fill="none" stroke="#fff" strokeWidth="2.500" strokeLinecap="round" opacity=".7" className={styles.ripple} />
              {chance(x, y, 5) > .45 ? <path d={`M${cx + 8} ${cy + 11}l9-5a10 6.500 0 1 1-4-2z`} fill="#6BC05A" stroke={theme.ink} strokeWidth="2" strokeLinejoin="round" /> : null}
              {chance(x, y, 6) > .7 ? <path d={`M${cx - 6} ${cy + 12}q-6-7 0-10 6 3 0 10zM${cx - 6} ${cy + 12}q-9 0-9-6 6-1 9 6zM${cx - 6} ${cy + 12}q9 0 9-6-6-1-9 6z`} fill="#FF9CC0" stroke="#A83A6B" strokeWidth="1.500" strokeLinejoin="round" /> : null}
            </g>
          );
        }
        if (tile === "X" || tile !== "." || chance(x, y, 7) < .4) return null;
        const [px, py] = [cx - 12 + chance(x, y, 8) * 22, cy - 9 + chance(x, y, 9) * 18];
        return <g key={`${x},${y}`} fill={theme.wayEdge} opacity=".55"><ellipse cx={px} cy={py} rx="3.500" ry="2.300" /><ellipse cx={px + 7} cy={py + 4} rx="2" ry="1.400" /></g>;
      })}
    </TerrainLayer>
  );
});

const LEAF = [-17, 0, 17];

/** The raised land of one row, with what grows on it. */
export const TerrainWalls = memo(function TerrainWalls({ rows, y, terrain }: { rows: Rows; y: number; terrain: TerrainName }) {
  const theme: TerrainTheme = TERRAINS[terrain];
  const ponds = pondTiles(rows, theme.ponds);
  const raised = (x: number, at: number) => isWall(rows, x, at) && !ponds.has(`${x},${at}`);
  const columns = [...rows[y]].flatMap((_, x) => raised(x, y) ? [x] : []);
  if (!columns.length) return null;

  const lines = columns.map((x) => {
    const [cx, cy] = centre(x, y);
    const right = raised(x + 1, y);
    return `M${cx} ${cy}h.01${right ? `h${TILE.w}` : ""}${raised(x, y - 1) ? `M${cx} ${cy}v${-TILE.h / 2}` : ""}${raised(x, y + 1) ? `M${cx} ${cy}v${TILE.h / 2}` : ""}${right && raised(x, y - 1) && raised(x + 1, y - 1) ? `M${cx + TILE.w / 2} ${cy}v${-TILE.h / 2}` : ""}${right && raised(x, y + 1) && raised(x + 1, y + 1) ? `M${cx + TILE.w / 2} ${cy}v${TILE.h / 2}` : ""}`;
  }).join("");
  const leaves = theme.leafy ? columns.flatMap((x) => {
    const [cx, cy] = centre(x, y);
    return [
      ...(raised(x, y + 1) ? [] : LEAF.map((at) => [cx + at, cy + 20])),
      ...(raised(x, y - 1) ? [] : LEAF.map((at) => [cx + at, cy - 20])),
      ...(raised(x - 1, y) ? [] : LEAF.slice(1).map((at) => [cx - 21, cy + at - 8])),
      ...(raised(x + 1, y) ? [] : LEAF.slice(1).map((at) => [cx + 21, cy + at - 8])),
    ];
  }).map(([x, top]) => `M${x} ${top}h.01`).join("") : "";
  const shape = (colour: string, up: number, grow = 0) => (
    <g key={`${colour}${up}`} stroke={colour} transform={`translate(0 ${-up})`}>
      <path d={lines} strokeWidth={WALL.width + grow} />
      {leaves ? <path d={leaves} strokeWidth={17 + grow} /> : null}
    </g>
  );

  return (
    <g>
      <g opacity=".2" transform="translate(5 7)" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={lines} stroke="#1A2433" strokeWidth={WALL.width + 6} /></g>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {shape(theme.ink, 0, 5)}
        {shape(theme.ink, WALL.height, 5)}
        {shape(theme.wallSide, 0)}
        {shape(theme.wallSide, WALL.height / 2)}
        {shape(theme.wallTop, WALL.height)}
        <path d={lines} stroke={theme.wallLight} strokeWidth={WALL.width - 18} transform={`translate(-2 ${-WALL.height - 3})`} opacity={theme.leafy ? .75 : .9} />
      </g>
      {columns.map((x) => {
        const [cx, cy] = centre(x, y);
        const base = cy - WALL.height;
        // Something tall may only hide more land, never a way.
        const isTall = !isWay(rows, x, y - 1) && chance(x, y, 11) > .22;
        const decor = choose(isTall ? theme.tall : theme.low, chance(x, y, 12));
        if (!isTall && chance(x, y, 13) < .22) return null;
        return (
          <g key={x} transform={`translate(${cx - 3 + chance(x, y, 14) * 6} ${base + (isTall ? 11 : 7)}) scale(${(isTall ? .95 : .85) + chance(x, y, 15) * .16})`}>
            <ellipse cx="3" cy="1" rx={isTall ? 17 : 12} ry="5" fill="#13241D" opacity=".28" />
            <TerrainDecor kind={decor} ink={theme.ink} />
          </g>
        );
      })}
    </g>
  );
});

const Blobs = ({ at, grow, fill }: { at: readonly (readonly [number, number, number])[]; grow: number; fill: string }) => <g fill={fill}>{at.map(([x, y, r]) => <circle key={`${x},${y}`} cx={x} cy={y} r={r + grow} />)}</g>;
const CROWN = [[-12, -29, 13], [12, -29, 13], [0, -43, 14], [0, -27, 14]] as const;

function Broadleaf({ ink, dark, mid, light, children }: { ink: string; dark: string; mid: string; light: string; children?: ReactNode }) {
  return (
    <>
      <path d="M-6 1Q-3-8-4-20H4Q3-8 7 1Q0 4-6 1Z" fill="#95602F" stroke={ink} strokeWidth="2.500" />
      <Blobs at={CROWN} grow={2.500} fill={ink} />
      <Blobs at={CROWN} grow={0} fill={dark} />
      <Blobs at={[[-11, -32, 10], [10, -33, 10], [-1, -45, 11.500], [0, -32, 11]]} grow={0} fill={mid} />
      <g fill={light}><ellipse cx="-6" cy="-49" rx="6" ry="4" transform="rotate(-24 -6 -49)" /><ellipse cx="-15" cy="-35" rx="4" ry="3" transform="rotate(-24 -15 -35)" /><circle cx="8" cy="-38" r="2.500" /></g>
      {children}
    </>
  );
}

function Conifer({ snow }: { snow: boolean }) {
  const [dark, mid] = snow ? ["#3D7285", "#5594A3"] : ["#2F7351", "#4A9A67"];
  return (
    <>
      <path d="M-4 2V-9H4V2Z" fill="#7E5230" stroke="#24382F" strokeWidth="2.500" strokeLinejoin="round" />
      {[[-8, 19, 20], [-23, 16, 18], [-37, 12, 18]].map(([base, half, rise]) => (
        <g key={base} strokeLinejoin="round">
          <path d={`M${-half} ${base}Q0 ${base + 6} ${half} ${base}L0 ${base - rise - 5}Z`} fill={dark} stroke="#1F3A33" strokeWidth="2.500" />
          <path d={`M${-half + 4} ${base - 1}Q${-half / 3} ${base + 2} 1 ${base + 1}L0 ${base - rise}Z`} fill={mid} />
          {snow ? <path d={`M0 ${base - rise - 4}L${half * .62} ${base - rise * .35}Q${half * .3} ${base - rise * .5} ${half * .12} ${base - rise * .2} ${-half * .2} ${base - rise * .5} ${-half * .62} ${base - rise * .35}Z`} fill="#fff" /> : null}
        </g>
      ))}
    </>
  );
}

/** One thing that grows or lies on the land. Its foot is at 0,0. */
export function TerrainDecor({ kind, ink = "#1D4B2B" }: { kind: Decor; ink?: string }) {
  switch (kind) {
    case "tree": return <Broadleaf ink={ink} dark="#3B9447" mid="#5CB955" light="#A4E07C" />;
    case "fruitTree": return (
      <Broadleaf ink={ink} dark="#4C9540" mid="#73B84B" light="#B8E274">
        <g fill="#F0493C" stroke="#8E1F18" strokeWidth="1.800">{[[-13, -27], [3, -31], [13, -36], [-3, -45], [6, -20]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4" />)}</g>
      </Broadleaf>
    );
    case "pine": return <Conifer snow={false} />;
    case "snowPine": return <Conifer snow />;
    case "palm": return (
      <g strokeLinejoin="round">
        <path d="M-6 2Q-1-20 5-36L12-34Q4-16 5 2Z" fill="#C08A4E" stroke="#5E3917" strokeWidth="2.500" />
        <path d="M-3-6Q1-4 5-6M-1-15Q3-13 6-14M2-24Q5-22 9-23" fill="none" stroke="#7F5122" strokeWidth="2" />
        <g fill="#3F9F51" stroke={ink} strokeWidth="2.500">
          <path d="M8-36Q-10-52-25-32-10-38 8-36Z" /><path d="M8-36Q26-54 38-31 24-39 8-36Z" /><path d="M8-36Q-14-36-17-15-8-27 8-36Z" /><path d="M8-36Q29-36 29-14 21-27 8-36Z" />
        </g>
        <path d="M8-36Q-3-60-15-55 0-52 8-36ZM8-36Q17-62 30-54 16-52 8-36Z" fill="#6CC865" stroke={ink} strokeWidth="2.500" />
        <circle cx="4" cy="-32" r="4" fill="#7B4A23" /><circle cx="12" cy="-31" r="4" fill="#8E5A2E" />
      </g>
    );
    case "crystal": return (
      <g strokeLinejoin="round" stroke="#281A61" strokeWidth="2.500">
        <path d="M-14 0-18-14-11-24-4-14-6 1Z" fill="#7FE0F5" /><path d="M6 1 5-18 13-29 20-17 15 0Z" fill="#8AC8FF" /><path d="M-8 2-10-28 0-46 10-28 8 2Z" fill="#C9A7FF" />
        <path d="M0-46V2L8 2 10-28Z" fill="#A583F2" stroke="none" /><path d="M-5-27-1-37" stroke="#fff" strokeLinecap="round" />
      </g>
    );
    case "topiary": return (
      <g strokeLinejoin="round">
        <path d="M-10 2-12-10H12L10 2Z" fill="#D9784F" stroke="#6E2E17" strokeWidth="2.500" /><path d="M-2-10H2V-34H-2Z" fill="#7E5230" />
        <circle cy="-19" r="12" fill="#3F9655" stroke={ink} strokeWidth="2.500" /><circle cy="-37" r="9" fill="#54AE64" stroke={ink} strokeWidth="2.500" />
        <path d="M-7-22q3-5 7-5M-4-40q2-3 5-3" fill="none" stroke="#A9E39A" strokeWidth="3" strokeLinecap="round" />
      </g>
    );
    case "lamp": return (
      <g strokeLinejoin="round">
        <circle cy="-35" r="20" fill="#FFE07A" opacity=".3" /><path d="M-6 2H6L3-3V-26H-3V-3Z" fill="#46527E" stroke="#232B4D" strokeWidth="2" />
        <path d="M-7-27H7L9-41H-9Z" fill="#FFE58A" stroke="#232B4D" strokeWidth="2.500" /><path d="M-11-41 0-49 11-41Z" fill="#46527E" stroke="#232B4D" strokeWidth="2.500" />
      </g>
    );
    case "rock": case "snowRock": return (
      <g strokeLinejoin="round">
        <path d="M-16 1Q-20-12-8-19 4-26 13-14 20-4 14 2 0 6-16 1Z" fill="#9C948D" stroke="#48413B" strokeWidth="2.500" />
        <path d="M-12-6Q-12-14-4-17 5-20 9-12-2-13-12-6Z" fill={kind === "rock" ? "#CBC4BC" : "#fff"} /><path d="M4-8 1-3 5 1" fill="none" stroke="#6F675F" strokeWidth="2" strokeLinecap="round" />
      </g>
    );
    case "bush": return (
      <>
        <Blobs at={[[-10, -7, 8], [10, -7, 8], [0, -13, 10]]} grow={2.500} fill={ink} /><Blobs at={[[-10, -7, 8], [10, -7, 8], [0, -13, 10], [0, -5, 8]]} grow={0} fill="#4BA354" />
        <Blobs at={[[-10, -9, 5], [9, -9, 5], [-1, -16, 6.500]]} grow={0} fill="#7FCB69" /><g fill="#FF6F61"><circle cx="-6" cy="-6" r="2.500" /><circle cx="6" cy="-13" r="2.500" /><circle cx="12" cy="-4" r="2.500" /></g>
      </>
    );
    case "flowers": return (
      <>
        <path d="M-9 1V-7M1 2V-12M10 1V-6" stroke="#2F7A3E" strokeWidth="2.500" strokeLinecap="round" />
        {([[-9, -9, "#FF8FB1"], [1, -15, "#FFF6E0"], [10, -8, "#FFC83D"]] as const).map(([x, y, fill]) => (
          <g key={x} transform={`translate(${x} ${y})`}><g fill={fill} stroke="#7A3B2A" strokeWidth="1.200">{[0, 72, 144, 216, 288].map((turn) => <circle key={turn} cy="-3.500" r="3" transform={`rotate(${turn})`} />)}</g><circle r="2.200" fill="#F39A1F" /></g>
        ))}
      </>
    );
    case "mushroom": return (
      <g strokeLinejoin="round">
        <path d="M-4 1Q-3-5-4-9H4Q3-5 4 1Z" fill="#FFF1D8" stroke="#5E2C1C" strokeWidth="2" /><path d="M-13-8Q-11-22 0-22T13-8Q0-4-13-8Z" fill="#E5493C" stroke="#5E2C1C" strokeWidth="2.500" />
        <g fill="#FFF6E6"><circle cx="-5" cy="-13" r="2.500" /><circle cx="4" cy="-16" r="2.200" /><circle cx="7" cy="-10" r="1.800" /></g>
      </g>
    );
    case "reeds": return (
      <g strokeLinecap="round" fill="none"><path d="M-7 1Q-7-12-10-18M0 1V-20M7 1Q7-11 11-16" stroke="#3E8A4F" strokeWidth="3" /><path d="M-10-20V-25M0-22V-29M11-18V-23" stroke="#8A5526" strokeWidth="6" /></g>
    );
    case "shell": return (
      <g stroke="#9B4A54" strokeWidth="2" strokeLinejoin="round"><path d="M0 1-13-10Q-9-21 0-21T13-10Z" fill="#FFB9A8" /><path d="M0 1-6-18M0 1V-20M0 1 6-18" fill="none" /></g>
    );
    case "star": return <path d="M0-23 5-13 16-12 8-4 10 6 0 1-10 6-8-4-16-12-5-13Z" fill="#FFE27A" stroke="#B9761A" strokeWidth="2.500" strokeLinejoin="round" />;
    case "tuft": return <path d="M-9 1Q-9-9-13-12-3-11-3-2-3-14 1-17 5-9 3-1 6-10 13-11 9-6 9 1Z" fill="#86CC5B" stroke={ink} strokeWidth="2" strokeLinejoin="round" />;
  }
}

/** The sea, clouds or stars around an island, fading into the sky of the page. */
export function TerrainSurroundings({ terrain }: { terrain: TerrainName }) {
  const { water, foam, sky }: TerrainTheme = TERRAINS[terrain];
  return (
    <svg viewBox="0 0 390 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={styles.surroundings} style={{ background: water }}>
      {sky === "sun" ? (
        <g fill="none" stroke={foam} strokeWidth="4" strokeLinecap="round" opacity=".6">
          {[[22, 60], [320, 42], [352, 190], [6, 230], [340, 330], [30, 390], [180, 470], [300, 452], [90, 486]].map(([x, y]) => <path key={x} d={`M${x} ${y}q7-6 14 0t14 0`} className={styles.ripple} />)}
        </g>
      ) : sky === "clouds" ? (
        <g fill={foam} opacity=".72">
          {[[30, 90, 1], [350, 60, 1.2], [372, 260, 1], [8, 300, 1.3], [80, 460, 1.4], [230, 482, 1.6], [360, 440, 1.3]].map(([x, y, scale]) => (
            <path key={x} transform={`translate(${x} ${y}) scale(${scale})`} d="M-46 14Q-58-4-36-8-30-30-8-22 8-38 24-20 46-24 44-4 60 8 42 16Z" />
          ))}
        </g>
      ) : (
        <g fill="#FFF3B8">
          {Array.from({ length: 34 }, (_, index) => {
            const [x, y, size] = [chance(index, 1, 1) * 390, chance(index, 2, 2) * 500, 1.2 + chance(index, 3, 3) * 2.4];
            return <path key={index} d={`M${x} ${y - size * 2}L${x + size * .6} ${y - size * .6} ${x + size * 2} ${y} ${x + size * .6} ${y + size * .6} ${x} ${y + size * 2} ${x - size * .6} ${y + size * .6} ${x - size * 2} ${y} ${x - size * .6} ${y - size * .6}Z`} opacity={.4 + chance(index, 4, 4) * .6} />;
          })}
        </g>
      )}
    </svg>
  );
}
