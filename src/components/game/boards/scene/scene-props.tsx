import { useId, type SVGProps } from "react";
import type { ShapeCard } from "@/data/logic-levels";

/**
 * Things that stand in a scene. Each is one drawing without text or logic, sized by `className`.
 * Pictures that already exist as an emoji token belong in `GameAssetIcon`; draw a prop here only
 * when it needs states, or when no token fits.
 */
type PropArt = Omit<SVGProps<SVGSVGElement>, "viewBox" | "children">;

function Art({ box, ...props }: PropArt & { box: string; children: React.ReactNode }) {
  return <svg viewBox={box} aria-hidden="true" stroke="#4E2707" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" {...props} />;
}

export function TreasureChest({ open = false, ...props }: PropArt & { open?: boolean }) {
  return (
    <Art box="0 0 100 92" {...props}>
      {open ? (
        <>
          <path d="M14 48V26Q14 6 34 6H66Q86 6 86 26V48Z" fill="#7C4312" />
          <path d="M12 50Q26 28 40 40 50 24 62 38 78 28 88 50Z" fill="#FFD447" />
        </>
      ) : <path d="M10 48V38Q10 16 32 16H68Q90 16 90 38V48Z" fill="#C67A35" />}
      <path d="M10 48H90V82Q90 88 84 88H16Q10 88 10 82Z" fill="#B0652A" />
      <path d="M24 48V88M76 48V88" stroke="#F0B43A" strokeWidth="7" />
      <path d="M10 48H90" />
      <path d="M41 42H59V58Q59 66 50 66 41 66 41 58Z" fill="#FFD447" />
      {open ? null : <path d="M50 50V57" />}
    </Art>
  );
}

export function Boulder(props: PropArt) {
  return (
    <Art box="0 0 64 56" stroke="#4A4238" {...props}>
      <path d="M6 48Q2 30 16 18 26 4 42 10 60 18 59 38 59 50 48 52H14Q8 52 6 48Z" fill="#A79B8B" />
      <path d="M18 22Q26 12 37 15" fill="none" stroke="#DAD1C4" />
      <path d="M40 30 34 38 41 46" fill="none" stroke="#7D7264" />
    </Art>
  );
}

export function GoalFlag({ locked = false, ...props }: PropArt & { locked?: boolean }) {
  return (
    <Art box="0 0 64 64" {...props}>
      <path d="M12 58H34" strokeWidth="6" />
      <path d="M22 58V6" strokeWidth="5" />
      <path d="M24 8 56 19 24 32Z" fill={locked ? "#B9B0A4" : "#F0493C"} />
      {locked ? <path d="M36 44H56V60H36ZM40 44V38Q46 30 52 38V44" fill="#FFD447" strokeWidth="3" /> : null}
    </Art>
  );
}

export function DoorKey(props: PropArt) {
  return (
    <Art box="0 0 64 40" stroke="#7A4B04" {...props}>
      <path d="M30 16H58V24H52V31H45V24H30A14 14 0 1 1 30 16ZM18 14a6 6 0 1 0 .1 0Z" fill="#FFD447" fillRule="evenodd" />
    </Art>
  );
}

export function WoodenDoor(props: PropArt) {
  return (
    <Art box="0 0 64 64" {...props}>
      <path d="M8 60V22Q32-6 56 22V60Z" fill="#C67A35" />
      <path d="M24 9V60M40 9V60" strokeWidth="3" />
      <path d="M8 28H56M8 48H56" stroke="#7A6E60" strokeWidth="5" />
    </Art>
  );
}

export function FloorButton({ pressed = false, ...props }: PropArt & { pressed?: boolean }) {
  return (
    <Art box="0 0 64 48" {...props}>
      <path d={pressed ? "M16 28Q16 20 32 20T48 28V34H16Z" : "M14 18Q14 6 32 6T50 18V34H14Z"} fill={pressed ? "#6EDB97" : "#F0564A"} />
      <path d="M4 34H60V44H4Z" fill="#8C97A3" />
    </Art>
  );
}

export function PlankBridge(props: PropArt) {
  return (
    <Art box="0 0 64 56" {...props}>
      <path d="M4 10H60V18H4ZM4 24H60V32H4ZM4 38H60V46H4Z" fill="#DEA35B" strokeWidth="3" />
      <path d="M12 4V52M52 4V52" stroke="#8C531E" strokeWidth="5" />
    </Art>
  );
}

/** Faces left, because carriage 1 is the one behind it. */
export function Locomotive(props: PropArt) {
  return (
    <Art box="0 0 110 92" stroke="#3B1D0B" {...props}>
      <path d="M22 34V14H16V8H40V14H34V34Z" fill="#5B5F6B" />
      <path d="M12 34H66V72H12Q4 54 12 34Z" fill="#E2483D" />
      <path d="M62 10H104V72H62Z" fill="#C1352B" />
      <path d="M56 4H110V14H56Z" fill="#FFD447" />
      <path d="M71 22H95V44H71Z" fill="#BEE9FF" />
      <path d="M24 34V72M44 34V72" stroke="#FFD447" />
      <path d="M2 72H108V78H2Z" fill="#5B5F6B" />
      <g fill="#FFD447"><circle cx="24" cy="78" r="11" /><circle cx="52" cy="78" r="11" /><circle cx="87" cy="75" r="14" /></g>
      <path d="M24 78H52" strokeWidth="5" />
    </Art>
  );
}

export function Gear(props: PropArt) {
  return (
    <Art box="-50 -50 100 100" stroke="#223041" {...props}>
      <path
        d={`${Array.from({ length: 8 }, (_, tooth) => [[-.24, 34], [-.16, 46], [.16, 46], [.24, 34]].map(([turn, radius], corner) => {
          const angle = tooth * Math.PI / 4 + turn;
          return `${tooth + corner ? "L" : "M"}${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
        }).join("")).join("")}ZM0-13A13 13 0 1 0 .1-13Z`}
        fill="#F0B43A" fillRule="evenodd"
      />
    </Art>
  );
}

/** A box seen from the front, open at the top. The things going into it are placed behind it. */
export function OpenCrate({ fill = "#E3AC5F", ...props }: PropArt) {
  return (
    <Art box="0 0 120 70" preserveAspectRatio="none" {...props}>
      <path d="M4 10H116L108 66H12Z" fill={fill} />
      <path d="M2 4H118V16H2Z" fill={fill} />
      <path d="M10 36H110" opacity=".45" strokeWidth="3" />
    </Art>
  );
}

const SHAPES = {
  lingkaran: { outline: "M32 5a27 27 0 1 0 0 54 27 27 0 1 0 0-54z", gloss: "M12 29c1-8 7-15 17-17" },
  segitiga: { outline: "M32 6 59 55H5Z", gloss: "M15 47 28 23" },
  persegi: { outline: "M14 6h36q8 0 8 8v36q0 8-8 8H14q-8 0-8-8V14q0-8 8-8Z", gloss: "M14 30V18q0-4 5-4h17" },
  bintang: { outline: "M32 4 40.5 22.3 60.5 24.8 45.7 38.5 49.6 58.3 32 48.5 14.4 58.3 18.3 38.5 3.5 24.8 23.5 22.3Z", gloss: "M20 28 28 26 32 17" },
};
const SHAPE_COLORS = { merah: "#F25C3B", biru: "#2B9BF0", hijau: "#4ACB70", kuning: "#FFD02E" };
const SHAPE_SCALE = { kecil: .5, sedang: .75, besar: 1 };
/** Drawn over the colour and cut off at the outline. "polos" is only drawn on a label, as an empty shape. */
const SHAPE_PATTERNS = {
  bergaris: <path d="M-2 26 26-2M-2 50 50-2M8 64 64 8M32 64 64 32" stroke="#fff" strokeWidth="8" strokeLinecap="butt" />,
  bertitik: <g fill="#fff" stroke="none">{[[20, 22], [38, 18], [30, 34], [14, 42], [46, 32], [40, 48], [24, 51], [54, 47]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.5" />)}</g>,
};

/** A shape, colour, size or pattern, or only some of them. The box stays the same size, so "kecil" looks small next to "besar". */
export function ShapeGlyph({ card, ...props }: PropArt & { card: Partial<ShapeCard> }) {
  const shape = SHAPES[card.shape ?? (card.size ? "persegi" : "lingkaran")];
  const scale = SHAPE_SCALE[card.size ?? "sedang"];
  const pattern = card.pattern && card.pattern !== "polos" ? SHAPE_PATTERNS[card.pattern] : null;
  const clip = useId();
  return (
    <Art box="0 0 64 64" stroke="#2B1F16" strokeWidth="4.5" {...props}>
      <g transform={`translate(32 32) scale(${scale}) translate(-32 -32)`}>
        <path d={shape.outline} fill={card.color ? SHAPE_COLORS[card.color] : "#E7C99B"} />
        {pattern ? (
          <>
            <clipPath id={clip}><path d={shape.outline} /></clipPath>
            <g clipPath={`url(#${clip})`}>{pattern}</g>
            <path d={shape.outline} fill="none" />
          </>
        ) : <path d={shape.gloss} fill="none" stroke="#fff" strokeWidth="4" opacity=".78" />}
      </g>
    </Art>
  );
}
