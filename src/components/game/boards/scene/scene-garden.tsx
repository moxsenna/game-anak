import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { PIPE_CHANNELS, turned, type PipeKind, type Side, type Stream, type WaterColor } from "@/lib/garden-rules";
import styles from "./scene-garden.module.css";

/**
 * Artwork of Kebun Air. Every tile is drawn on 100 × 100 and touches its neighbours at the middle of its sides.
 * Water colours live in scene-garden.module.css. Blue also has a drop and dashes, pink a heart and dots, purple a star and both.
 */
type TileArt = Omit<ComponentProps<"svg">, "viewBox" | "children">;

function Tile({ className = "", children, ...props }: TileArt & { children: ReactNode }) {
  return <svg viewBox="0 0 100 100" aria-hidden="true" strokeLinejoin="round" {...props} className={`${styles.tile} ${className}`}>{children}</svg>;
}

const ENDS = [[50, 0], [100, 50], [50, 100], [0, 50]] as const;
/** A point on the way from the middle to a side: 0 is the middle, 1 the edge. */
const towards = (side: Side, part: number) => ENDS[side].map((value) => 50 + (value - 50) * part).join(" ");

/** Runs through a pipe from one opening to another. */
function pipePath(kind: PipeKind, from: Side, to: Side, reach = 1) {
  return kind === "bend"
    ? `M${towards(from, reach)}L${towards(from, .5)}Q50 50 ${towards(to, .5)}L${towards(to, reach)}`
    : `M${towards(from, reach)}L50 50L${towards(to, reach)}`;
}

const pipeBody = (kind: PipeKind, sides: readonly Side[]) => sides.slice(1).map((side) => pipePath(kind, sides[0], side, 1.02)).join("");

function Water({ kind, stream, sides, turns, delay }: { kind: PipeKind; stream: Stream; sides: readonly Side[]; turns: number; delay: number }) {
  const inlet = turned(stream.inlet, -turns);
  return (
    // The key restarts the filling whenever the water comes in from somewhere else.
    <g key={`${stream.color}-${inlet}`} data-water={stream.color} style={{ "--fill-delay": `${delay}ms` } as CSSProperties} fill="none">
      {sides.filter((side) => side !== inlet).map((side) => (
        <g key={side}>
          <path d={pipePath(kind, inlet, side)} pathLength="1" className={styles.water} />
          <path d={pipePath(kind, inlet, side)} pathLength="1" className={styles.foam} />
        </g>
      ))}
    </g>
  );
}

/** A glass pipe with brass ends. `turns` may keep growing, so that every tap turns it on in the same direction. */
export function GardenPipe({ kind, turns = 0, rusty = false, streams = [], delays = [], className = "" }: {
  kind: PipeKind;
  turns?: number;
  rusty?: boolean;
  /** Water for each channel of the pipe. */
  streams?: readonly (Stream | undefined)[];
  /** Milliseconds until the water arrives, for each channel. */
  delays?: readonly number[];
  className?: string;
}) {
  return (
    <span className={`${styles.pipe} ${className}`} data-rusty={rusty ? "" : undefined}>
      <Tile style={{ rotate: `${turns * 90}deg` }}>
        {PIPE_CHANNELS[kind].map((sides, channel) => {
          const body = pipeBody(kind, sides);
          const stream = streams[channel];
          return (
            <g key={channel}>
              <g fill="none">
                <path d={body} className={styles.outline} />
                <path d={body} className={styles.metal} />
                <path d={body} className={styles.shine} />
                <path d={body} className={styles.rim} />
                <path d={body} className={styles.empty} />
              </g>
              {stream ? <Water kind={kind} stream={stream} sides={sides} turns={turns} delay={delays[channel] ?? 0} /> : null}
              <path d={body} className={styles.gloss} fill="none" />
              {sides.map((side) => (
                <g key={side} transform={`rotate(${side * 90} 50 50)`}>
                  <rect x="19" y="-1.5" width="62" height="15" rx="5" className={styles.collar} />
                  <path d="M27 4H60" className={styles.collarShine} />
                </g>
              ))}
            </g>
          );
        })}
        {kind === "valve" ? (
          <g className={styles.arrow}>
            <circle cx="50" cy="50" r="25" />
            <path d="M50 31 66 50H57V68H43V50H34Z" />
          </g>
        ) : null}
        {rusty && kind !== "bridge" && kind !== "valve" ? (
          <g className={styles.plate}>
            <rect x="29" y="29" width="42" height="42" rx="9" />
            {[[37, 37], [63, 37], [37, 63], [63, 63]].map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" />)}
            <path d="M43 50H57M50 43V57" />
          </g>
        ) : null}
      </Tile>
    </span>
  );
}

/** The sign of a water colour, readable without seeing the colour. */
function WaterMark({ color, ...props }: { color: WaterColor } & Omit<ComponentProps<"path">, "color" | "d">) {
  return <path {...props} data-water={color} className={styles.mark} d={MARKS[color]} />;
}

const around = (count: number, radius: number, shift = 0) => Array.from({ length: count }, (_, index) => {
  const angle = (index + shift) / count * Math.PI * 2;
  return [Number((50 + Math.cos(angle) * radius).toFixed(1)), Number((50 + Math.sin(angle) * radius).toFixed(1))] as const;
});

/** A round well of stones. Water bubbles up in the middle. */
export function GardenSpring({ color, ...props }: TileArt & { color: WaterColor }) {
  return (
    <Tile {...props}>
      <circle cx="50" cy="54" r="48" fill="#3B2412" opacity=".35" />
      <circle cx="50" cy="50" r="46" fill="#6D7787" stroke="#2F3947" strokeWidth="4" />
      {around(10, 38).map(([x, y], index) => <circle key={index} cx={x} cy={y} r={index % 2 ? 10.5 : 12} fill={index % 3 ? "#B8C2CE" : "#D3DAE2"} stroke="#4A5564" strokeWidth="3" />)}
      {around(10, 38).map(([x, y], index) => <ellipse key={index} cx={x - 3} cy={y - 4} rx="4" ry="2.4" fill="#fff" opacity=".7" />)}
      <g data-water={color}>
        <circle cx="50" cy="50" r="28" className={styles.pool} />
        <circle cx="50" cy="50" r="20" className={styles.ripple} />
        <circle cx="50" cy="50" r="20" className={styles.ripple} style={{ animationDelay: "-1.1s" }} />
      </g>
      <circle cx="50" cy="50" r="15" fill="#fff" opacity=".92" />
      <WaterMark color={color} transform="translate(50 50)" />
    </Tile>
  );
}

const MARKS: Record<WaterColor, string> = {
  blue: "M0-11C5-4 9 0 9 5A9 9 0 0 1-9 5C-9 0-5-4 0-11Z",
  pink: "M0 11C-14 1-11-9-5-9-2-9 0-7 0-4 0-7 2-9 5-9 11-9 14 1 0 11Z",
  purple: "M0-11 3-3.5 11-3.5 4.5 1.5 7 9.5 0 5-7 9.5-4.5 1.5-11-3.5-3-3.5Z",
};

const PETALS: Record<WaterColor, { count: number; d: string }> = {
  blue: { count: 7, d: "M0-8C-12-12-13-31 0-33 13-31 12-12 0-8Z" },
  pink: { count: 5, d: "M0-7C-19-15-17-34-6-34-3-34-1-32 0-29 1-32 3-34 6-34 17-34 19-15 0-7Z" },
  purple: { count: 6, d: "M0-7C-15-13-14-24 0-35 14-24 15-13 0-7Z" },
};

/** Sleeps with closed petals until the water it wants arrives. */
export function GardenFlower({ color, mood = "thirsty", delay = 0, ...props }: TileArt & { color: WaterColor; mood?: "thirsty" | "happy" | "upset"; delay?: number }) {
  const { count, d } = PETALS[color];
  return (
    <Tile {...props} data-mood={mood} data-water={color} style={{ "--fill-delay": `${delay}ms`, ...props.style } as CSSProperties} className={`${styles.flower} ${props.className ?? ""}`}>
      <circle cx="50" cy="55" r="46" fill="#3B2412" opacity=".35" />
      <circle cx="50" cy="50" r="45" fill="#D9774A" stroke="#6B2C12" strokeWidth="4" />
      <path d="M12 38A40 40 0 0 1 50 10" fill="none" stroke="#FFC09B" strokeWidth="5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="33" className={styles.basin} />
      <ellipse cx="50" cy="62" rx="22" ry="13" fill="#5B3417" />
      <g className={styles.plant}>
        <path d="M50 66V40" fill="none" stroke="#2C6B2B" strokeWidth="9" strokeLinecap="round" />
        <path d="M50 66V40" fill="none" stroke="#63C04B" strokeWidth="4" strokeLinecap="round" />
        <path d="M50 62C36 64 28 56 27 49 38 48 47 52 50 62ZM50 62C64 64 72 56 73 49 62 48 53 52 50 62Z" fill="#63C04B" stroke="#2C6B2B" strokeWidth="3" />
        <g transform="translate(50 30)">
          <g className={styles.head}>
            <g className={styles.petals}>
              {Array.from({ length: count }, (_, index) => <path key={index} d={d} transform={`rotate(${index * 360 / count})`} />)}
            </g>
            <circle r="13" className={styles.face} />
            <g className={styles.asleep}><path d="M-8-1Q-5 2-2-1M2-1Q5 2 8-1M-2 6H2" /></g>
            <g className={styles.awake}><circle cx="-4.5" cy="-2" r="2" /><circle cx="4.5" cy="-2" r="2" /><path d="M-5 3Q0 9 5 3" /></g>
          </g>
        </g>
      </g>
      <g className={styles.wish}>
        <circle cx="70" cy="33" r="4" />
        <circle cx="80" cy="17" r="17" />
        <WaterMark color={color} transform="translate(80 17)" />
      </g>
    </Tile>
  );
}

/** Water running out of an open end. The drawing is turned to the side that leaks. */
export function GardenLeak({ side, color, burst = false, style, className = "", ...props }: Omit<TileArt, "color"> & { side: Side; color: Stream["color"]; burst?: boolean }) {
  return (
    <Tile {...props} data-water={color} data-burst={burst ? "" : undefined} className={`${styles.leak} ${className}`} style={{ rotate: `${side * 90}deg`, ...style }}>
      <ellipse cx="50" cy="-7" rx="24" ry="10" className={styles.puddle} />
      {[[38, -9, 5], [51, -14, 6.5], [63, -7, 4.5]].map(([x, y, r], index) => <circle key={x} cx={x} cy={y} r={r} className={styles.drop} style={{ animationDelay: `${index * 170}ms` }} />)}
    </Tile>
  );
}

const STONE = "M12 62C8 42 24 22 48 20 74 18 92 38 90 60 88 80 70 86 48 86 26 86 15 80 12 62Z";

/** What grows between the pipes. `variant` picks one of four plants. */
export function GardenGrowth({ variant = 0, rock = false, ...props }: TileArt & { variant?: number; rock?: boolean }) {
  if (rock) {
    return (
      <Tile {...props}>
        <ellipse cx="52" cy="78" rx="42" ry="13" fill="#3B2412" opacity=".3" />
        <path d={STONE} fill="#8E99A6" stroke="#3D4652" strokeWidth="4" />
        <path d="M20 52C24 34 38 28 52 28 66 28 76 36 80 48 62 42 44 42 34 60 28 62 22 60 20 52Z" fill="#C3CCD5" />
        <path d="M60 85C56 72 66 62 76 66 88 62 94 76 86 82 80 88 68 88 60 85Z" fill="#7BC657" stroke="#2F6B2A" strokeWidth="3.5" />
      </Tile>
    );
  }
  const kind = variant % 4;
  return (
    <Tile {...props} className={`${styles.growth} ${props.className ?? ""}`}>
      {kind === 0 ? <><path d="M30 70C28 54 22 48 18 44 30 46 35 54 36 60 36 46 40 36 46 30 48 42 46 54 46 60 50 50 58 46 64 46 56 52 54 62 54 70Z" className={styles.leaf} /><circle cx="70" cy="66" r="7" fill="#FFF7E0" stroke="#5B8B34" strokeWidth="2.5" /><circle cx="70" cy="66" r="2.6" fill="#F6B73C" /></> : null}
      {kind === 1 ? <><ellipse cx="50" cy="76" rx="22" ry="6" fill="#000" opacity=".14" /><path d="M42 74V56H58V74Q50 79 42 74Z" fill="#FFF1D6" stroke="#6B3A1A" strokeWidth="3.5" /><path d="M24 58C22 38 36 28 50 28S78 38 76 58Q50 66 24 58Z" fill="#F0564A" stroke="#6B1E14" strokeWidth="3.5" /><g fill="#FFF7E8"><circle cx="40" cy="46" r="5" /><circle cx="59" cy="40" r="4" /><circle cx="63" cy="53" r="4.5" /></g></> : null}
      {kind === 2 ? <><ellipse cx="50" cy="76" rx="32" ry="7" fill="#000" opacity=".14" /><path d="M18 70C10 56 22 46 32 48 32 32 54 26 62 38 78 34 88 50 80 58 88 66 80 76 70 75H28Q20 76 18 70Z" className={styles.leaf} /><g fill="#FFD9E8" stroke="#A33D6B" strokeWidth="2"><circle cx="36" cy="58" r="4.5" /><circle cx="54" cy="46" r="4.5" /><circle cx="66" cy="62" r="4.5" /></g></> : null}
      {kind === 3 ? <><path d="M24 74C24 60 18 54 14 50 26 52 32 62 32 74ZM40 78C38 58 34 50 30 42 46 50 50 66 48 78ZM60 74C62 60 70 54 78 50 72 60 70 66 70 74Z" className={styles.leaf} /><ellipse cx="58" cy="82" rx="11" ry="6" fill="#B8C2CE" stroke="#4A5564" strokeWidth="3" /></> : null}
    </Tile>
  );
}

/** The lawn and the dug-up earth under the pipes. `soil` holds the tiles without grass, `lush` runs from 0 (dry) to 1. */
export function GardenBed({ columns, rows, soil, lush = 0, className = "" }: { columns: number; rows: number; soil: readonly { x: number; y: number }[]; lush?: number; className?: string }) {
  const [width, height] = [columns * 100, rows * 100];
  const patches = (grow: number, drop: number) => soil.map(({ x, y }) => (
    <rect key={`${x}-${y}`} x={x * 100 - grow} y={y * 100 - grow + drop} width={100 + grow * 2} height={100 + grow * 2} rx={26 + grow / 2} />
  ));
  return (
    <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" preserveAspectRatio="none" className={`${styles.bed} ${className}`} style={{ "--lush": lush } as CSSProperties}>
      <rect x="-23" y="-12" width={width + 46} height={height + 50} rx="42" className={styles.lawnSide} />
      <rect x="-23" y="-23" width={width + 46} height={height + 46} rx="42" className={styles.lawn} />
      <rect x="-15" y="-15" width={width + 30} height={height + 30} rx="34" className={styles.lawnLight} />
      <g fill="#4C2D14">{patches(9, -2)}</g>
      <g fill="#7A4C27">{patches(5, 3)}</g>
      <g fill="#94613A">{patches(-3, 5)}</g>
      {soil.map(({ x, y }) => {
        const shift = (x * 37 + y * 53) % 40;
        return <g key={`${x}-${y}`} transform={`translate(${x * 100} ${y * 100})`} fill="#6A3F1E"><ellipse cx={14 + shift / 4} cy={16 + shift / 5} rx="5" ry="3.5" /><ellipse cx={86 - shift / 5} cy={24 + shift / 6} rx="3.5" ry="2.6" fill="#C08A58" /><ellipse cx={18 + shift / 6} cy={84 - shift / 5} rx="4" ry="3" fill="#C08A58" /><ellipse cx={84 - shift / 4} cy={86 - shift / 6} rx="5.5" ry="3.5" /></g>;
      })}
    </svg>
  );
}

export function Butterfly({ color = "blue", className = "", ...props }: Omit<TileArt, "color"> & { color?: WaterColor }) {
  const fill = color === "blue" ? "#FFB23F" : "#A97BF0";
  return (
    <Tile {...props} className={`${styles.butterfly} ${className}`}>
      <g stroke="#4A2A12" strokeWidth="4">
        {["scale(1 1)", "translate(100 0) scale(-1 1)"].map((transform) => <g key={transform} transform={transform}><g className={styles.wing}><path d="M48 50C40 18 8 12 8 36 8 52 30 56 48 52Z" fill={fill} /><path d="M48 52C28 52 16 66 24 78 34 90 48 70 48 56Z" fill="#FFE08A" /><circle cx="24" cy="34" r="6" fill="#fff" stroke="none" /></g></g>)}
        <path d="M50 38V72" strokeWidth="9" strokeLinecap="round" /><path d="M50 36 40 22M50 36 60 22" fill="none" strokeLinecap="round" />
      </g>
    </Tile>
  );
}

export function Frog({ className = "", ...props }: TileArt) {
  return (
    <Tile {...props} className={className}>
      <g fill="#6CCB4F" stroke="#23571F" strokeWidth="4">
        <path d="M18 88C6 88 6 70 20 68M82 88C94 88 94 70 80 68" />
        <path d="M16 74C14 44 30 32 50 32S86 44 84 74C82 90 18 90 16 74Z" />
        <circle cx="32" cy="28" r="14" /><circle cx="68" cy="28" r="14" />
      </g>
      <ellipse cx="50" cy="74" rx="24" ry="12" fill="#D9F5B8" />
      <g fill="#fff"><circle cx="32" cy="27" r="8.5" /><circle cx="68" cy="27" r="8.5" /></g>
      <g fill="#1D2B18"><circle cx="34" cy="28" r="4.5" /><circle cx="66" cy="28" r="4.5" /></g>
      <path d="M32 52Q50 68 68 52" fill="none" stroke="#23571F" strokeWidth="4.5" strokeLinecap="round" />
      <g fill="#FF9FB0"><circle cx="26" cy="54" r="5" /><circle cx="74" cy="54" r="5" /></g>
    </Tile>
  );
}

/** The red wheel of the main tap. */
export function ValveWheel({ className = "", ...props }: TileArt) {
  return (
    <Tile {...props} className={className}>
      <circle cx="50" cy="50" r="38" fill="none" stroke="#6B1410" strokeWidth="19" />
      <path d="M50 14V86M19 32 81 68M81 32 19 68" stroke="#6B1410" strokeWidth="17" />
      <circle cx="50" cy="50" r="38" fill="none" stroke="#F0564A" strokeWidth="11" />
      <path d="M50 14V86M19 32 81 68M81 32 19 68" stroke="#F0564A" strokeWidth="9" />
      <path d="M21 40A31 31 0 0 1 44 16" fill="none" stroke="#FFC2B5" strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="50" cy="50" r="13" fill="#FFD24A" stroke="#6B1410" strokeWidth="4.5" />
    </Tile>
  );
}

