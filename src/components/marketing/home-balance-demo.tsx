"use client";

import Image from "next/image";
import { useState } from "react";
import styles from "@/app/home.module.css";

const fruits = [
  { name: "Apel", icon: "1f34e", weight: 2 },
  { name: "Pisang", icon: "1f34c", weight: 3 },
  { name: "Semangka", icon: "1f349", weight: 4 },
  { name: "Stroberi", icon: "1f353", weight: 5 },
];
const target = 7;

const Fruit = ({ icon, size }: { icon: string; size: number }) => <Image src={`/icons/game/storybook/${icon}.webp`} alt="" width={size} height={size} unoptimized />;

export function HomeBalanceDemo() {
  const [picked, setPicked] = useState<number[]>([]);
  const sum = picked.reduce((total, weight) => total + weight, 0);
  const balanced = sum === target;
  const angle = Math.max(-10, Math.min(10, (sum - target) * 2.8));
  let message = "Pilih dua buah yang jumlahnya 7.";
  if (balanced) {
    message = "Rata! Barusan Anda menghitung tanpa merasa mengerjakan soal.";
  } else if (picked.length === 2) {
    message = `Jadinya ${sum}. Ketuk satu buah di timbangan untuk melepasnya.`;
  } else if (sum > 0) {
    message = `Baru ${sum}. Kurang ${target - sum} lagi.`;
  }

  return (
    <section className={styles.demoBox} id="coba-teka-teki" aria-labelledby="judul-demo">
      <div>
        <h2 className={styles.title} id="judul-demo">Coba satu soal. Sepuluh detik saja.</h2>
        <p className={styles.lead}>Nanas beratnya 7. Buat sisi kanan sama berat.</p>
        <div className={styles.demoGuide}>
          <Image src={`/mascots/kiko/kiko-${balanced ? "merayakan" : "menyapa"}.webp`} alt="" width={92} height={92} unoptimized />
          <p className={styles.demoBubble} role="status">{message}</p>
        </div>
      </div>

      <div className={styles.demoScale}>
        <div className={styles.scaleStage}>
          <div className={styles.beamWrap} style={{ transform: `rotate(${angle}deg)` }}>
            <div className={`${styles.pan} ${styles.left}`} aria-hidden="true">
              <div className={styles.panRow}><div className={styles.fruitTile}><Fruit icon="1f34d" size={28} /><span>{target}</span></div></div>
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
                      <Fruit icon={fruit.icon} size={24} /><span>{fruit.weight}</span>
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
        <div className={styles.demoChoices} role="group" aria-label="Buah untuk ditimbang">
          {fruits.map(({ name, icon, weight }) => (
            <button key={weight} type="button" className={`${styles.toyBtn} ${styles.toyCream} ${styles.fruitChoice}`} aria-label={`Pilih ${name}, berat ${weight}`} disabled={picked.includes(weight) || picked.length >= 2} onClick={() => setPicked((current) => [...current, weight])}>
              <Fruit icon={icon} size={40} /><span>{weight}</span>
            </button>
          ))}
        </div>
        <button type="button" className={`${styles.toyBtn} ${styles.toyCream} ${styles.demoReset}`} disabled={picked.length === 0} onClick={() => setPicked([])}>
          Ulangi
        </button>
      </div>
    </section>
  );
}
