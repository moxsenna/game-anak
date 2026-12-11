"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "@/app/home.module.css";

const fruits = [
  { name: "Apel", icon: "🍎", weight: 2 },
  { name: "Pisang", icon: "🍌", weight: 3 },
  { name: "Semangka", icon: "🍉", weight: 4 },
  { name: "Stroberi", icon: "🍓", weight: 5 },
];
const target = 7;

export function HomeBalanceDemo() {
  const [picked, setPicked] = useState<number[]>([]);
  const sum = picked.reduce((total, weight) => total + weight, 0);
  const balanced = sum === target;
  const angle = Math.max(-10, Math.min(10, (sum - target) * 2.8));
  let message = "Ayo Ayah & Bunda, coba pilih 2 buah yang jumlahnya 7!";
  if (balanced) {
    message = "Hore! Pas 7 = 7! Begini serunya anak belajar berhitung sambil bermain!";
  } else if (picked.length === 2) {
    message = `Sekarang jumlahnya ${sum}. Lepas salah satu buah di timbangan, lalu coba lagi!`;
  } else if (sum > 0) {
    message = `Baru ${sum} nih, tambah ${target - sum} lagi biar seimbang!`;
  }

  return (
    <section className={styles.demoBox} id="coba-teka-teki" aria-labelledby="judul-demo">
      <div>
        <p className={styles.sectionKicker}>Coba Sendiri 10 Detik!</p>
        <h3 className={styles.demoTitle} id="judul-demo">Rasakan Kenapa Anak Suka Belajar di Logiko</h3>
        <p className={styles.demoPrompt}>Sisi kiri timbangan beratnya <strong>7</strong>. Ketuk 2 buah di kanan agar timbangan pas seimbang!</p>
        <div className={styles.demoGuide}>
          <Image src={`/mascots/kiko/kiko-${balanced ? "merayakan" : "menyapa"}.webp`} alt="" width={64} height={64} unoptimized />
          <p className={styles.demoBubble} role="status">“{message}”</p>
        </div>
      </div>

      <div className={styles.demoScale}>
        <div className={styles.scaleStage}>
          <div className={styles.beamWrap} style={{ transform: `rotate(${angle}deg)` }}>
            <div className={`${styles.pan} ${styles.left}`} aria-hidden="true">
              <div className={styles.panRow}><div className={styles.fruitTile}>🍍<span>{target}</span></div></div>
              <div className={styles.panPlate} />
              <div className={styles.panStem} />
            </div>
            <div className={styles.beamBar} aria-hidden="true" />
            <div className={`${styles.pan} ${styles.right}`}>
              <div className={styles.panRow}>
                {[0, 1].map((slot) => {
                  const fruit = fruits.find(({ weight }) => weight === picked[slot]);
                  return fruit ? (
                    <button key={slot} type="button" className={styles.miniFruit} aria-label={`Lepas ${fruit.name}, berat ${fruit.weight}`} onClick={() => setPicked((current) => current.filter((weight) => weight !== fruit.weight))}>
                      <span aria-hidden="true">{fruit.icon}</span><span>{fruit.weight}</span>
                    </button>
                  ) : <span key={slot} className={styles.miniSlot} aria-hidden="true">?</span>;
                })}
              </div>
              <div className={styles.panPlate} aria-hidden="true" />
              <div className={styles.panStem} aria-hidden="true" />
            </div>
          </div>
          <div className={styles.scaleStand} aria-hidden="true">
            <div className={styles.pivotPin} />
            <div className={styles.fulcrum} />
            <div className={styles.scaleBase} />
          </div>
        </div>
        <div className={styles.scaleReadoutRow}>
          <span className={styles.panBadge}>Kiri: {target}</span>
          <span className={styles.panBadge} data-balanced={balanced}>Kanan: {sum}</span>
        </div>
        <div className={styles.demoChoices} role="group" aria-label="Buah untuk ditimbang">
          {fruits.map(({ name, icon, weight }) => (
            <button key={weight} type="button" className={`${styles.toyBtn} ${styles.toyCream} ${styles.fruitChoice}`} aria-label={`Pilih ${name}, berat ${weight}`} disabled={picked.includes(weight) || picked.length >= 2} onClick={() => setPicked((current) => [...current, weight])}>
              <span aria-hidden="true">{icon}</span><span>{weight}</span>
            </button>
          ))}
        </div>
        <button type="button" className={`${styles.toyBtn} ${styles.toyCream} ${styles.demoReset}`} onClick={() => setPicked([])}>
          <span aria-hidden="true">↺</span> Ulangi Demo
        </button>
      </div>
    </section>
  );
}
