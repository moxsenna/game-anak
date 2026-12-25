import type { ReactNode } from "react";
import { FloorButton, Gear, Locomotive, OpenCrate, ShapeGlyph, TreasureChest } from "@/components/game/boards/scene/scene-props";
import { TERRAINS, TerrainDecor } from "@/components/game/boards/scene/scene-terrain";
import type { GameModuleId } from "@/lib/game-types";
import styles from "./world-landmarks.module.css";

type Decor = Parameters<typeof TerrainDecor>[0]["kind"];
const INK = "#3B2412";

/** A tree, rock or lamp with its foot at x, y. */
export function Plant({ kind, x, y, scale = 1, ink = "#1D4B2B" }: { kind: Decor; x: number; y: number; scale?: number; ink?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <ellipse cx="3" cy="1" rx="16" ry="5" fill="#13241D" opacity=".22" />
      <TerrainDecor kind={kind} ink={ink} />
    </g>
  );
}

const token = (code: string) => `/icons/game/storybook/${code}.webp`;
const Token = ({ code, x, y, size }: { code: string; x: number; y: number; size: number }) => <image href={token(code)} x={x - size / 2} y={y - size} width={size} height={size} />;

const SHORE = "M10 104C8 84 42 76 100 76S192 84 190 104C190 124 152 134 100 134S10 124 10 104Z";

/** The raised piece of land every landmark stands on. */
function Isle({ terrain, children }: { terrain: keyof typeof TERRAINS; children: ReactNode }) {
  const { land, cliff, cliffDark, ink } = TERRAINS[terrain];
  return (
    <>
      <path d={SHORE} transform="translate(0 22)" fill="#0D1E1A" opacity=".18" />
      <path d={SHORE} transform="translate(0 15)" fill={cliffDark} stroke={ink} strokeWidth="4" />
      <path d={SHORE} transform="translate(0 7)" fill={cliff} />
      <path d={SHORE} fill={land} stroke={ink} strokeWidth="3" />
      <path d="M20 96C30 84 62 80 100 80" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".45" />
      {children}
    </>
  );
}

const Smoke = ({ x, y, fill = "#fff" }: { x: number; y: number; fill?: string }) => (
  <g transform={`translate(${x} ${y})`} fill={fill} opacity=".92">
    {[0, 1, 2].map((puff) => <circle key={puff} cx={puff * 7} cy={-puff * 11} r={5 + puff * 2.5} className={styles.puff} style={{ animationDelay: `${puff * -.9}s` }} />)}
  </g>
);

const line = { stroke: INK, strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** One small scene per world, drawn on 200 × 160. */
const LANDMARKS: Record<GameModuleId, ReactNode> = {
  balance: (
    <Isle terrain="kebun">
      <Plant kind="fruitTree" x={27} y={100} scale={.95} /><Plant kind="fruitTree" x={174} y={100} scale={.95} />
      <g {...line}>
        <path d="M74 122Q74 112 100 112T126 122Z" fill="#D9573F" />
        <path d="M94 114 96 34H104L106 114Z" fill="#F0B43A" />
        <g className={styles.sway}>
          <path d="M44 38Q100 22 156 38" fill="none" stroke={INK} strokeWidth="11" /><path d="M44 38Q100 22 156 38" fill="none" stroke="#FFD447" strokeWidth="5.500" />
          <path d="M46 38 30 78M46 38 62 78M154 38 138 78M154 38 170 78" fill="none" strokeWidth="2" />
          <path d="M31 58H45V78H31ZM47 64H60V78H47Z" fill="#3F95DC" /><path d="M141 52H166V78H141Z" fill="#F0564A" />
          <path d="M22 78H70Q66 94 46 94T22 78ZM130 78H178Q174 94 154 94T130 78Z" fill="#F0B43A" />
        </g>
        <circle cx="100" cy="29" r="9" fill="#FFD447" />
      </g>
      <Plant kind="flowers" x={60} y={122} scale={.8} /><Plant kind="flowers" x={146} y={122} scale={.8} />
    </Isle>
  ),
  pattern: (
    <Isle terrain="sungai">
      <Plant kind="pine" x={24} y={98} scale={1.1} /><Plant kind="tree" x={176} y={96} scale={1.05} />
      <path d="M74 78Q88 104 62 133L140 132Q116 104 128 78Z" fill="#45B4EA" stroke="#1C4A3C" strokeWidth="3" />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" className={styles.ripple}><path d="M86 116q6-4 12 0t12 0M92 126q5-4 10 0t10 0" /></g>
      <g {...line}>
        <path d="M18 112V84Q100 28 182 84V112H158Q146 82 100 82T42 112Z" fill="#B9763A" />
        <path d="M18 88Q100 32 182 88" fill="none" stroke="#7A4417" strokeWidth="4" />
        <path d="M20 80V56M56 58V34M144 58V34M180 80V56" strokeWidth="7" /><path d="M20 62Q56 38 100 34T180 62" fill="none" strokeWidth="8" /><path d="M20 62Q56 38 100 34T180 62" fill="none" stroke="#E2A45C" strokeWidth="3.500" />
      </g>
      {[["lingkaran", "merah", 34, 70], ["segitiga", "biru", 64, 55], ["lingkaran", "merah", 98, 49], ["segitiga", "biru", 132, 55]].map(([shape, color, x, y]) => (
        <ShapeGlyph key={x} card={{ shape, color } as never} x={Number(x) - 14} y={Number(y) - 4} width="30" height="30" />
      ))}
      <Plant kind="reeds" x={52} y={126} scale={.8} />
    </Isle>
  ),
  target: (
    <Isle terrain="pantai">
      <Plant kind="palm" x={28} y={104} scale={1.05} /><Plant kind="rock" x={166} y={114} scale={1.1} ink="#4A4238" />
      <g {...line}>
        <path d="M64 120 70 86H134L140 120Z" fill="#C9713F" /><path d="M70 86 75 56H129L134 86Z" fill="#E99E6E" /><path d="M75 56 79 38H125L129 56Z" fill="#F6C49A" />
        <path d="M70 86H134M75 56H129" strokeWidth="5" />
        <path d="M72 38V28H82V34H92V28H112V34H122V28H132V38Z" fill="#F6C49A" />
        <path d="M150 120V44" stroke="#8C531E" strokeWidth="5" /><path d="M150 46 178 55 150 66Z" fill="#F0493C" className={styles.wave} />
      </g>
      <TreasureChest x="82" y="-3" width="40" height="36" />
      <g fill="#FFFDF5" stroke={INK} strokeWidth="2.500" fontFamily="var(--font-display)" fontWeight="700" fontSize="19" textAnchor="middle" paintOrder="stroke" strokeLinejoin="round"><text x="102" y="110">4</text><text x="102" y="78">6</text></g>
      <Plant kind="shell" x={48} y={124} scale={.9} />
    </Isle>
  ),
  maze: (
    <Isle terrain="hutan">
      <path d="M100 134V116H56V98H150V88" fill="none" stroke="#C6945A" strokeWidth="17" strokeLinejoin="round" strokeLinecap="round" /><path d="M100 132V116H56V98H150V88" fill="none" stroke="#FCE9BE" strokeWidth="11" strokeLinejoin="round" strokeLinecap="round" />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {[["#1D4B2B", 27, 0], ["#2E7A3F", 21, 0], ["#4CA64B", 21, -10], ["#78CB5E", 9, -13]].map(([stroke, width, up]) => <path key={width + String(up)} d="M30 84V118M30 80H118M74 107H150M174 82V118" stroke={String(stroke)} strokeWidth={width} transform={`translate(0 ${up})`} />)}
      </g>
      <Plant kind="tree" x={38} y={72} scale={1.05} /><Plant kind="tree" x={92} y={70} scale={.9} /><Plant kind="tree" x={176} y={76} scale={.95} />
      <TreasureChest x="128" y="48" width="44" height="41" />
      <Token code="1f353" x={62} y={104} size={24} /><Token code="1f34c" x={112} y={128} size={24} />
      <Plant kind="flowers" x={122} y={98} scale={.8} />
    </Isle>
  ),
  sorting: (
    <Isle terrain="kota">
      <g {...line}>
        <path d="M30 108V52H170V108Z" fill="#DD9A55" /><path d="M18 56 100 10 182 56 172 64 100 26 28 64Z" fill="#C4483A" />
        <path d="M58 108V62H142V108Z" fill="#6E4320" /><path d="M58 70H142M58 78H142" stroke="#8F5A2E" />
        <circle cx="100" cy="42" r="8" fill="#BFE8FF" />
        <path d="M36 74H52V90H36ZM148 74H164V90H148Z" fill="#FFF3C4" />
      </g>
      {[["merah", "lingkaran", 26], ["biru", "persegi", 78], ["hijau", "segitiga", 130]].map(([color, shape, x], index) => (
        <g key={x}>
          <ShapeGlyph card={{ shape, color } as never} x={Number(x) + 8} y="80" width="28" height="28" />
          <OpenCrate x={x} y="100" width="44" height="28" fill={["#FF9B84", "#9ED2FF", "#A5E8B7"][index]} />
        </g>
      ))}
    </Isle>
  ),
  story: (
    <Isle terrain="langit">
      <Plant kind="crystal" x={24} y={104} ink="#281A61" /><Plant kind="crystal" x={178} y={102} scale={.9} ink="#281A61" />
      <g {...line} stroke="#3B2468">
        <path d="M64 92V44L76 26 88 44V54H112V44L124 26 136 44V92Z" fill="#C9AEF5" /><path d="M58 46 76 20 94 46ZM106 46 124 20 142 46Z" fill="#F0719B" />
        <path d="M84 56V40L100 16 116 40V56Z" fill="#E3D2FF" /><path d="M78 42 100 8 122 42Z" fill="#F0719B" /><path d="M90 92V76Q100 64 110 76V92Z" fill="#7C52B8" />
        <path d="M71 56H81V68H71ZM119 56H129V68H119Z" fill="#FFF3A8" />
        <path d="M12 118V84Q56 70 100 90 144 70 188 84V118Q144 106 100 126 56 106 12 118Z" fill="#7E3119" strokeWidth="4" />
        <path d="M20 108V80Q60 68 100 88V118Q60 98 20 108Z" fill="#FFFBEC" /><path d="M180 108V80Q140 68 100 88V118Q140 98 180 108Z" fill="#F8E7C0" />
        <path d="M34 86Q60 80 84 92M34 95Q60 89 84 101M116 92Q140 80 166 86M116 101Q140 89 166 95" fill="none" stroke="#B99BDD" />
      </g>
      <Twinkles at={[[40, 40, 6], [160, 34, 7], [150, 64, 4], [48, 66, 4]]} />
    </Isle>
  ),
  detective: (
    <Isle terrain="kebun">
      <Plant kind="topiary" x={24} y={102} /><Plant kind="bush" x={170} y={106} scale={1.1} />
      <g {...line}>
        <path d="M48 110V52H128V110Z" fill="#F2A477" /><path d="M38 56 88 14 138 56Z" fill="#8A4A33" /><path d="M110 24V12H122V36Z" fill="#B96A4A" />
        <path d="M76 110V80Q88 66 100 80V110Z" fill="#6E4320" /><path d="M54 66H72V84H54ZM104 66H122V84H104Z" fill="#FFF3A8" /><path d="M63 66V84M54 75H72M113 66V84M104 75H122" strokeWidth="2" />
        <circle cx="88" cy="42" r="8" fill="#FFF3A8" />
      </g>
      <Token code="1f381" x={56} y={128} size={34} />
      <g transform="rotate(-18 150 92)" {...line}><path d="M146 106H156V134H146Z" fill="#B9763A" /><circle cx="151" cy="84" r="24" fill="#FFD447" strokeWidth="3.500" /><circle cx="151" cy="84" r="17" fill="#CFF1FF" /><path d="M141 80Q144 72 152 71" fill="none" stroke="#fff" strokeWidth="5" /></g>
    </Isle>
  ),
  shapes: (
    <Isle terrain="sungai">
      <g {...line}>
        <path d="M158 118V20H168V118Z" fill="#F0B43A" /><path d="M84 14H186V24H84Z" fill="#F0B43A" /><path d="M158 34 140 24M168 34 182 24" /><path d="M104 24V40" strokeWidth="2.500" />
        <path d="M150 118H176V126H150Z" fill="#5B5F6B" />
      </g>
      {([["#F0564A", [[0, 3], [0, 2], [0, 1], [1, 3]]], ["#3F95DC", [[1, 2], [2, 2], [2, 3], [3, 3]]], ["#FFD447", [[1, 1], [2, 1], [3, 1], [3, 2]]]] as const).map(([fill, cells]) => <Blocks key={fill} fill={fill} cells={cells} x={34} y={42} />)}
      <g className={styles.sway}><Blocks fill="#4ACB70" cells={[[0, 0], [1, 0], [2, 0], [1, 1]]} x={74} y={40} size={18} /></g>
      <Plant kind="bush" x={24} y={112} scale={.9} /><Plant kind="flowers" x={138} y={122} scale={.8} />
    </Isle>
  ),
  machine: (
    <Isle terrain="gunung">
      <Smoke x={56} y={20} />
      <g {...line} stroke="#223041">
        <path d="M46 60 49 26H65L68 60Z" fill="#E2483D" /><path d="M44 24H70V32H44Z" fill="#FFD447" />
        <path d="M28 112V58H98L122 40V58L146 40V58H172V112Z" fill="#8FB4D8" /><path d="M28 98H172V112H28Z" fill="#5E7F9F" />
        <path d="M112 72H160V96H112Z" fill="#23384E" />
        <path d="M150 40V26" /><circle cx="150" cy="20" r="9" fill="#FFE266" className={styles.blink} />
      </g>
      <Gear x="34" y="56" width="46" height="46" className={styles.spin} /><Gear x="72" y="74" width="32" height="32" className={styles.spinBack} />
      <Token code="1f343" x={127} y={95} size={21} /><Token code="1f31f" x={147} y={95} size={21} />
      <g {...line} stroke="#223041"><path d="M24 114H176V124H24Z" fill="#5B5F6B" />{[36, 62, 88, 114, 140, 164].map((x) => <circle key={x} cx={x} cy="119" r="4" fill="#C5D0DB" strokeWidth="2" />)}</g>
      <FloorButton x="134" y="100" width="24" height="18" />
    </Isle>
  ),
  trains: (
    <Isle terrain="hutan">
      <Plant kind="pine" x={30} y={78} scale={1.05} /><Plant kind="pine" x={168} y={78} scale={1.1} /><Plant kind="tree" x={140} y={74} scale={.85} />
      <Smoke x={36} y={44} />
      <g stroke="#6B4423" strokeWidth="6" strokeLinecap="round">{[20, 42, 64, 86, 108, 130, 152, 174].map((x) => <path key={x} d={`M${x} 114l-3 11`} />)}</g><path d="M8 116H192M6 123H194" stroke="#5B5F6B" strokeWidth="3.500" />
      {[["#3F95DC", 84, "1f430"], ["#F0B43A", 136, "1f43b"]].map(([fill, x, animal]) => (
        <g key={x}>
          <Token code={String(animal)} x={Number(x) + 24} y={96} size={34} />
          <g {...line}><path d={`M${x} 86H${Number(x) + 48}L${Number(x) + 45} 112H${Number(x) + 3}Z`} fill={String(fill)} /><path d={`M${Number(x) - 7} 106H${x}`} strokeWidth="5" /><circle cx={Number(x) + 12} cy="114" r="6.500" fill="#FFD447" /><circle cx={Number(x) + 36} cy="114" r="6.500" fill="#FFD447" /></g>
        </g>
      ))}
      <Locomotive x="8" y="57" width="76" height="64" />
    </Isle>
  ),
  garden: (
    <Isle terrain="kebun">
      <Token code="1f33b" x={42} y={106} size={56} /><Token code="1f337" x={166} y={106} size={46} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 118H74V66H124V112H172" stroke="#173B47" strokeWidth="21" /><path d="M22 118H74V66H124V112H172" stroke="#4FA3B5" strokeWidth="15" /><path d="M22 118H74V66H124V112H172" stroke="#45C2FF" strokeWidth="7" /><path d="M22 118H74V66H124V112H172" stroke="#fff" strokeWidth="3" strokeDasharray="7 13" className={styles.flow} />
        <path d="M74 86V96M94 66H104M124 88V96" stroke="#173B47" strokeWidth="26" strokeLinecap="butt" /><path d="M74 87V95M95 66H103M124 89V95" stroke="#FFC94D" strokeWidth="21" strokeLinecap="butt" />
      </g>
      <g {...line}><path d="M99 54V38" strokeWidth="6" /><circle cx="99" cy="30" r="15" fill="#F0564A" /><path d="M99 17V43M86 30H112" strokeWidth="4" /><circle cx="99" cy="30" r="4.500" fill="#FFD447" /></g>
      <Token code="1f98b" x={142} y={48} size={26} />
      <Plant kind="flowers" x={100} y={122} /><Plant kind="flowers" x={148} y={130} scale={.7} />
    </Isle>
  ),
  stars: (
    <Isle terrain="langit">
      <circle cx="162" cy="30" r="21" fill="#FFF1B8" /><circle cx="153" cy="24" r="18" fill="#1F1744" />
      <Plant kind="pine" x={26} y={104} scale={.95} /><Plant kind="crystal" x={172} y={108} ink="#281A61" />
      <g {...line} stroke="#1F1744">
        <path d="M58 116V78H142V116Z" fill="#E3D8FF" /><path d="M54 80Q56 34 100 34T146 80Z" fill="#7C6BE0" /><path d="M88 78 96 36H116L124 78Z" fill="#241A4F" />
        <g transform="rotate(32 104 60)"><path d="M94 18H114V66H94Z" fill="#FFD447" /><path d="M91 10H117V22H91Z" fill="#F0B43A" /></g>
        <path d="M50 78H150V88H50Z" fill="#B7A6F2" /><path d="M90 116V100Q100 90 110 100V116Z" fill="#4B3A91" /><path d="M66 96H80V108H66ZM120 96H134V108H120Z" fill="#FFF3A8" />
      </g>
      <Twinkles at={[[30, 26, 8], [62, 16, 5], [118, 10, 6], [22, 58, 4], [184, 66, 5]]} />
    </Isle>
  ),
};

function Blocks({ fill, cells, x, y, size = 20 }: { fill: string; cells: readonly (readonly [number, number])[]; x: number; y: number; size?: number }) {
  return <g fill={fill} stroke={INK} strokeWidth="2.500" strokeLinejoin="round">{cells.map(([cx, cy]) => <g key={`${cx},${cy}`} transform={`translate(${x + cx * size} ${y + cy * size})`}><rect width={size} height={size} rx="4" /><path d={`M5 6H${size - 8}`} stroke="#fff" opacity=".6" strokeLinecap="round" /></g>)}</g>;
}

function Twinkles({ at }: { at: readonly (readonly [number, number, number])[] }) {
  return <g fill="#FFE98A">{at.map(([x, y, r], index) => <path key={x} transform={`translate(${x} ${y}) scale(${r})`} d="M0-1Q.15-.15 1 0 .15.15 0 1-.15.15-1 0-.15-.15 0-1Z" className={styles.twinkle} style={{ animationDelay: `${index * -.7}s` }} />)}</g>;
}

export function WorldLandmark({ world, className = "" }: { world: GameModuleId; className?: string }) {
  return <svg viewBox="0 0 200 160" aria-hidden="true" strokeLinejoin="round" className={`${styles.landmark} ${className}`}>{LANDMARKS[world]}</svg>;
}
