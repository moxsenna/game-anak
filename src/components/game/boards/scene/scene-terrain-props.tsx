import type { ReactNode } from "react";
import styles from "./scene-terrain-props.module.css";

/** Things that stand on a terrain. They are parts of an SVG, and the middle of their tile is at 0,0. */
const INK = "#4B2A12";

function Thing({ children, shadow = 18, at = 13 }: { children: ReactNode; shadow?: number; at?: number }) {
  return <g strokeLinejoin="round" strokeLinecap="round"><ellipse cy={at} rx={shadow} ry={shadow * .34} fill="#1C1408" opacity=".25" />{children}</g>;
}

/** The goal. `ready` makes it glow, `open` lets the treasure fly out. */
export function TerrainChest({ ready, open, locked }: { ready: boolean; open: boolean; /** Shows the padlock. */ locked: boolean }) {
  return (
    <Thing shadow={30} at={14}>
      {ready || open ? (
        <g className={styles.glow} data-open={open ? "" : undefined}>
          <g fill="#FFE98A" opacity=".75">{Array.from({ length: 10 }, (_, ray) => <path key={ray} d="M-5-22 0-66 5-22Z" transform={`rotate(${ray * 36} 0 -14)`} />)}</g>
          <circle cy="-14" r="33" fill="#FFF4B8" opacity=".8" />
        </g>
      ) : null}
      <path d="M-31 8Q-31 1 0 1T31 8V14Q31 21 0 21T-31 14Z" fill="#A9A096" stroke={INK} strokeWidth="2.500" /><ellipse cy="7" rx="30" ry="7" fill="#D3CBC0" />
      {open ? (
        <>
          <path d="M-25-21-21-46Q0-54 21-46L25-21Z" fill="#8A4A1C" stroke={INK} strokeWidth="3" /><path d="M-19-24-16-42Q0-48 16-42L19-24Z" fill="#5B2D10" />
          <path d="M-24-14Q-18-30-8-24-2-34 6-26 16-32 24-14Z" fill="#FFD23F" stroke="#B7791A" strokeWidth="2" /><g fill="#FFF0A6"><circle cx="-9" cy="-20" r="3.500" /><circle cx="5" cy="-22" r="3.500" /><circle cx="14" cy="-18" r="3" /></g>
        </>
      ) : (
        <>
          <path d="M-25-15V-22Q-25-37-10-37H10Q25-37 25-22V-15Z" fill="#C8752F" stroke={INK} strokeWidth="3" /><path d="M-21-22Q-20-33-9-33H9" fill="none" stroke="#EDA960" strokeWidth="4" />
          <path d="M-15-34V-15M15-34V-15" stroke="#FFC93C" strokeWidth="6" />
        </>
      )}
      <path d="M-25-16H25V6Q25 10 21 10H-21Q-25 10-25 6Z" fill="#AD5F24" stroke={INK} strokeWidth="3" /><path d="M-22-5H22" stroke="#8A4819" strokeWidth="2.500" /><path d="M-15-15V9M15-15V9" stroke="#F0B02E" strokeWidth="6" />
      <path d="M-26-16H26" stroke={INK} strokeWidth="3" />
      {open ? null : locked
        ? <g className={styles.lock}><path d="M-5-13V-18Q-5-24 0-24T5-18V-13" fill="none" stroke="#5F6B78" strokeWidth="3.500" /><rect x="-9" y="-14" width="18" height="15" rx="4" fill="#C9D3DD" stroke="#3D4752" strokeWidth="2.500" /><path d="M0-9V-4" stroke="#3D4752" strokeWidth="3.500" /></g>
        : <g><rect x="-7" y="-19" width="14" height="15" rx="4" fill="#FFD84F" stroke={INK} strokeWidth="2.500" /><path d="M0-14V-9" stroke={INK} strokeWidth="3" /></g>}
      {open ? (
        <g className={styles.loot}>
          {Array.from({ length: 14 }, (_, coin) => {
            const angle = Math.PI * (1.08 + coin / 13 * .84);
            return <g key={coin} style={{ "--fly-x": `${Math.cos(angle) * (46 + coin % 3 * 18)}px`, "--fly-y": `${Math.sin(angle) * (52 + coin % 4 * 14)}px`, "--late": `${coin % 5 * 60}ms` } as React.CSSProperties}>
              {coin % 3 === 1 ? <path d="M0-28 3-22 9-21 4.500-17 6-11 0-14-6-11-4.500-17-9-21-3-22Z" fill="#FFE27A" stroke="#B7791A" strokeWidth="1.500" /> : <><circle cy="-20" r="5.500" fill="#FFCB2E" stroke="#A86810" strokeWidth="2" /><path d="M-1.500-22V-18" stroke="#FFF3B5" strokeWidth="2" /></>}
            </g>;
          })}
        </g>
      ) : null}
    </Thing>
  );
}

/** A fruit, or anything else with an icon, on its way to the basket once it is `taken`. */
export function TerrainPickup({ href, taken }: { href: string; taken: boolean }) {
  return (
    <g>
      <g className={styles.pickupGlow} data-taken={taken ? "" : undefined}><ellipse cy="13" rx="15" ry="5.500" fill="#1C1408" opacity=".25" /><ellipse cy="12" rx="19" ry="8" fill="none" stroke="#fff" strokeWidth="2.500" opacity=".75" /></g>
      <image href={href} x="-21" y="-28" width="42" height="42" className={styles.pickup} data-taken={taken ? "" : undefined} />
    </g>
  );
}

export function TerrainKey({ taken }: { taken: boolean }) {
  return (
    <g strokeLinejoin="round">
      <ellipse cy="13" rx="15" ry="5" fill="#1C1408" opacity={taken ? 0 : .25} />
      <g className={styles.pickup} data-taken={taken ? "" : undefined}>
        <circle cy="-6" r="21" fill="#FFF3B0" opacity=".65" />
        <g transform="rotate(-38 0 -6)"><path d="M-3-10H19V-2H15V4H9V-2H-3A9.500 9.500 0 1 1-3-10ZM-11-10a4 4 0 1 0 .1 0Z" fill="#FFCB2E" stroke="#8A5208" strokeWidth="2.500" fillRule="evenodd" /><path d="M-15-11Q-13-14-9-14" fill="none" stroke="#FFF6CF" strokeWidth="2.500" strokeLinecap="round" /></g>
      </g>
    </g>
  );
}

export function TerrainButton({ pressed }: { pressed: boolean }) {
  return (
    <Thing shadow={22} at={8}>
      <path d="M-21 2V8Q-21 16 0 16T21 8V2Z" fill="#7C8794" stroke="#333B45" strokeWidth="2.500" /><ellipse cy="2" rx="21" ry="9" fill="#B9C3CE" stroke="#333B45" strokeWidth="2.500" />
      {pressed
        ? <ellipse cy="1" rx="13" ry="5.500" fill="#4FCB7B" stroke="#17623A" strokeWidth="2.500" />
        : <><path d="M-13 1V-6Q-13-14 0-14T13-6V1Q13 7 0 7T-13 1Z" fill="#D93227" stroke="#6E130C" strokeWidth="2.500" /><ellipse cy="-6.500" rx="12" ry="6" fill="#FF6B5C" /><path d="M-7-8Q-4-10.500 0-10.500" stroke="#FFD0C9" strokeWidth="2.500" fill="none" /></>}
    </Thing>
  );
}

/** Lies across the way: `across` when the way runs up and down. */
export function TerrainGate({ open, across }: { open: boolean; across: boolean }) {
  return (
    <Thing shadow={24} at={12}>
      <g transform={across ? undefined : "translate(0 2)"}>
        <g className={styles.gate} data-open={open ? "" : undefined}>
          {(across ? [-15, -5, 5, 15] : [-9, 0, 9]).map((x) => <path key={x} d={`M${x - 4.500} 12V-16L${x}-23 ${x + 4.500}-16V12Z`} fill="#D9934A" stroke={INK} strokeWidth="2.500" />)}
          <path d={across ? "M-20-9H20M-20 4H20" : "M-14-9H14M-14 4H14"} stroke={INK} strokeWidth="7.500" /><path d={across ? "M-20-9H20M-20 4H20" : "M-14-9H14M-14 4H14"} stroke="#F0B76A" strokeWidth="3.500" />
        </g>
        {(across ? [-25, 25] : [-18, 18]).map((x) => <g key={x}><path d={`M${x - 6} 14V-22H${x + 6}V14Z`} fill="#8D8378" stroke={INK} strokeWidth="2.500" /><circle cx={x} cy="-25" r="6" fill={open ? "#4FCB7B" : "#F0564A"} stroke={INK} strokeWidth="2.500" /></g>)}
      </g>
    </Thing>
  );
}

/** Planks over a gap. After `fallen` only the gap is left. */
export function TerrainBridge({ water, across, fallen }: { water: string; /** The way runs up and down. */ across: boolean; fallen: boolean }) {
  return (
    <g strokeLinejoin="round" transform={across ? undefined : "rotate(90) scale(.88 1.140)"}>
      <path d="M-34-13Q0-18 34-13V14Q0 19-34 14Z" fill="#5B4027" /><path d="M-34-6Q0-11 34-6V15Q0 20-34 15Z" fill={water} /><path d="M-24 4q5-4 10 0t10 0M8 9q5-4 10 0" fill="none" stroke="#fff" strokeWidth="2.500" opacity=".7" strokeLinecap="round" />
      <g className={styles.bridge} data-fallen={fallen ? "" : undefined}>
        {[-22, -12, -2, 8, 18].map((y) => <path key={y} d={`M-18 ${y}H18V${y + 8}H-18Z`} fill={y % 4 ? "#E2A65E" : "#D2924B"} stroke={INK} strokeWidth="2.200" />)}
        <path d="M-15-25V29M15-25V29" stroke="#7E4B1E" strokeWidth="4" strokeLinecap="round" /><path d="M-7-12 1-5-4 3" fill="none" stroke={INK} strokeWidth="2" />
      </g>
    </g>
  );
}

/** Arrows laid in stone on the ground, pointing to `angle` in degrees. */
export function TerrainArrow({ angle }: { angle: number }) {
  return (
    <g strokeLinejoin="round">
      <ellipse cy="3" rx="24" ry="19" fill="#7A4A1D" opacity=".55" /><ellipse rx="24" ry="19" fill="#FF9F43" stroke="#7A3E0C" strokeWidth="2.500" /><ellipse cy="-2" rx="20" ry="14.500" fill="#FFBE6B" />
      <g transform={`scale(1 .84) rotate(${angle})`} className={styles.arrow}><path d="M-15-5H0V-13L16 0 0 13V5H-15Z" fill="#fff" stroke="#7A3E0C" strokeWidth="3" /></g>
    </g>
  );
}

export function TerrainLantern({ number, lit }: { number: string; lit: boolean }) {
  return (
    <Thing shadow={18} at={13}>
      {lit ? <circle cy="-14" r="29" fill="#FFE07A" opacity=".5" className={styles.halo} /> : null}
      <path d="M-15 14-11 4H11L15 14Z" fill="#8F9AA8" stroke="#333B45" strokeWidth="2.500" /><rect x="-14" y="-25" width="28" height="30" rx="6" fill={lit ? "#FFD95A" : "#5E6B7C"} stroke="#333B45" strokeWidth="3" />
      <path d="M-19-24Q0-42 19-24Z" fill="#B9C3CE" stroke="#333B45" strokeWidth="2.500" /><circle cy="-36" r="3.500" fill={lit ? "#FFB52E" : "#8F9AA8"} stroke="#333B45" strokeWidth="2" />
      <text y="-3" textAnchor="middle" fill={lit ? "#6B3405" : "#fff"} className={styles.number}>{number}</text>
    </Thing>
  );
}

/** Looks to the right. */
export function TerrainSnake() {
  return (
    <Thing shadow={24} at={13}>
      <g transform="translate(-1 1) scale(1.180)"><g fill="none"><path d="M-23 9Q-26-3-15-3T-5 6 6 5 7-8" stroke="#2F1C4D" strokeWidth="16" /><path d="M-23 9Q-26-3-15-3T-5 6 6 5 7-8" stroke="#9A5BD6" strokeWidth="11" /><path d="M-23 8Q-25-2-15-3T-5 6 6 5 7-6" stroke="#FFD84F" strokeWidth="4" strokeDasharray="4 8" /></g>
      <path d="M-6-17Q-4-31 10-31T27-17Q26-5 11-5T-6-17Z" fill="#AE70E6" stroke="#2F1C4D" strokeWidth="2.800" /><path d="M-1-22Q3-28 9-28" fill="none" stroke="#D9B4F7" strokeWidth="3.500" />
      <path d="M2-18q4 4 8 0M15-18q4 4 8 0" fill="none" stroke="#2F1C4D" strokeWidth="2.600" /><g fill="#FF9CC0" opacity=".9"><ellipse cx="2" cy="-12" rx="3" ry="2" /><ellipse cx="23" cy="-12" rx="3" ry="2" /></g>
      <path d="M11-11q2 2 4 0M13-9V-4M13-4l-2.500 3M13-4l2.500 3" fill="none" stroke="#C22E45" strokeWidth="2" /></g>
    </Thing>
  );
}
