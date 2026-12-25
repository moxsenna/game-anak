import { GameAssetIcon } from "@/components/game/assets";
import type { MachineChange, MachineRule, MachineSignal, MachineToy, MachineTrait } from "@/lib/machine-rules";
import { describeChange, describeTest, describeToy } from "@/lib/machine-words";
import styles from "./machine-scene.module.css";

export const TRAITS: Record<MachineTrait, { icon: string; label: string }> = {
  daun: { icon: "🍃", label: "Daun" },
  bintang: { icon: "⭐", label: "Bintang" },
  bulan: { icon: "🌙", label: "Bulan" },
  bunga: { icon: "🌸", label: "Bunga" },
  garis: { icon: "▤", label: "Garis" },
  titik: { icon: "⠿", label: "Titik" },
};
export const SIGNALS: Record<MachineSignal, { icon: string; label: string }> = {
  lampu: { icon: "💡", label: "Lampu menyala" },
  bel: { icon: "🔔", label: "Bel berbunyi" },
  balon: { icon: "🎈", label: "Balon terbang" },
};

export function Traits({ traits }: { traits: readonly MachineTrait[] }) {
  return (
    <span className={styles.traits}>
      {traits.map((trait) => <span key={trait}><GameAssetIcon token={TRAITS[trait].icon} className="size-6" />{TRAITS[trait].label}</span>)}
    </span>
  );
}

export function Signals({ signals }: { signals: readonly MachineSignal[] }) {
  return (
    <span className={styles.signals}>
      {signals.length === 0 ? <span><GameAssetIcon token="🔕" className="size-7" />Tidak ada reaksi</span> : null}
      {signals.map((signal) => <span key={signal}><GameAssetIcon token={SIGNALS[signal].icon} className="size-7" />{signals.length > 2 ? SIGNALS[signal].label.split(" ")[0] : SIGNALS[signal].label}</span>)}
    </span>
  );
}

/** A few equal pictures. The number is written too, so nobody has to count tiny ones. */
export function Toy({ toy, label = true, sized }: { toy: MachineToy; /** Off when the words around it already say what it is. */ label?: boolean; /** Writes "besar" or "kecil", for toys that may differ in size only. */ sized?: boolean }) {
  return (
    <span className={styles.toy} data-big={toy.big ? "" : undefined} data-many={toy.count > 6 ? "" : undefined} data-sized={sized ? "" : undefined}>
      {label ? <span className="sr-only">{describeToy(toy)}</span> : null}
      <b aria-hidden="true">{toy.count}</b>
      <span aria-hidden="true">{Array.from({ length: toy.count }, (_, index) => <GameAssetIcon key={index} token={TRAITS[toy.shape].icon} />)}</span>
      {sized ? <small aria-hidden="true">{toy.big ? "besar" : "kecil"}</small> : null}
    </span>
  );
}

/** "kalau daun dan bukan garis". */
export function RuleWhen({ rule }: { rule: MachineRule }) {
  return (
    <span className={styles.when}>
      <span>Kalau</span>
      {rule.traits.map((trait, position) => (
        <span key={trait}>
          {position > 0 ? <em>{rule.match === "any" ? "atau" : "dan"}</em> : null}
          <b><GameAssetIcon token={TRAITS[trait].icon} className="size-5" /> {TRAITS[trait].label.toLowerCase()}</b>
        </span>
      ))}
      {rule.without ? (
        <span>
          {rule.traits.length ? <em>dan</em> : null}
          <em className={styles.not}>bukan</em>
          <b className={styles.crossed}><GameAssetIcon token={TRAITS[rule.without].icon} className="size-5" /> {TRAITS[rule.without].label.toLowerCase()}</b>
        </span>
      ) : null}
    </span>
  );
}

/** What a changing machine does, as a sign. */
export function Change({ change }: { change: MachineChange }) {
  const { only } = change;
  return (
    <span className={styles.change}>
      <span className="sr-only">{describeChange(change)}</span>
      {only ? (
        <span aria-hidden="true" className={styles.only}>
          Kalau {"shape" in only ? <GameAssetIcon token={TRAITS[only.shape].icon} className="size-5" /> : describeTest(only)}
        </span>
      ) : null}
      <span aria-hidden="true" className={styles.act}>
        {change.kind === "add" ? `${change.by > 0 ? "+" : "−"}${Math.abs(change.by)}` : null}
        {change.kind === "double" ? "×2" : null}
        {change.kind === "size" ? <svg viewBox="0 0 48 24"><circle cx="8" cy="15" r="5" /><circle cx="36" cy="12" r="10" /><path d="M15 12H24M18 8 14 12 18 16M21 8 25 12 21 16" /></svg> : null}
        {change.kind === "shape" ? <>→ <GameAssetIcon token={TRAITS[change.to].icon} className="size-7" /></> : null}
      </span>
    </span>
  );
}

