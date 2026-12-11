"use client";

import Image from "next/image";
import { useState, type CSSProperties } from "react";
import type { CatalogGame } from "@/lib/game-catalog";
import { CHALLENGE_WORLD_IDS, type GameModuleId } from "@/lib/game-types";
import { WORLD_ORDER, WORLD_PRESENTATION } from "@/lib/world-presentation";
import styles from "@/app/home.module.css";

const format = new Intl.NumberFormat("id-ID");
const worldCopy: Record<GameModuleId, [description: string, skill: string]> = {
  balance: ["Seimbangkan berat buah di kedua sisi.", "Penjumlahan & Logika"],
  pattern: ["Lengkapi papan jembatan sesuai urutan.", "Pola & Prediksi"],
  target: ["Gabungkan angka tepat untuk buka brankas.", "Kombinasi Angka"],
  maze: ["Bantu Kiko mencari jalur terbaik.", "Navigasi Spasial"],
  sorting: ["Kelompokkan bentuk geometri secara tepat.", "Klasifikasi Visual"],
  story: ["Susun adegan cerita dari awal ke akhir.", "Sebab-Akibat"],
  detective: ["Cocokkan petunjuk untuk temukan pemilik kado.", "Deduksi Logika"],
  shapes: ["Pasang keping puzzle mengisi papan kayu.", "Geometri Spasial"],
  machine: ["Tebak keluaran mesin dari aturan visual.", "Berpikir Algoritmik"],
  trains: ["Urutkan gerbong kereta dengan langkah minimal.", "Pengurutan Efisien"],
  rainbow: ["Warnai wilayah bertetangga agar tidak sama.", "Pemecahan Kendala"],
  stars: ["Susun strategi bergantian melawan Kiko.", "Strategi & Prediksi"],
};

type HomeWorld = Pick<CatalogGame, "id" | "href" | "title" | "subtitle"> & { levelCount: number };

export function HomeWorlds({ worlds }: { worlds: HomeWorld[] }) {
  const [category, setCategory] = useState("main");
  const byId = new Map(worlds.map((world) => [world.id, world]));
  const groups = [
    { id: "main", icon: "🌟", label: "Dunia Utama", ids: WORLD_ORDER.filter((id) => !CHALLENGE_WORLD_IDS.some((challenge) => challenge === id)) },
    { id: "challenge", icon: "⚡", label: "Tantangan Logika", ids: CHALLENGE_WORLD_IDS },
  ].map(({ ids, ...group }) => ({
    ...group,
    worlds: ids.flatMap((id) => byId.get(id) ?? []),
  })).filter((group) => group.worlds.length > 0);
  const selected = groups.find((group) => group.id === category) ?? groups[0];

  if (!selected) return null;

  return (
    <>
      <div className={styles.worldFilters}>
        <div className={styles.worldTabs} role="group" aria-label="Jenis dunia permainan">
          {groups.map((group) => (
            <button key={group.id} type="button" className={styles.wtabBtn} aria-pressed={selected.id === group.id} onClick={() => setCategory(group.id)}>
              <span aria-hidden="true">{group.icon}</span> {group.worlds.length} {group.label} ({format.format(group.worlds.reduce((count, world) => count + world.levelCount, 0))} Level)
            </button>
          ))}
        </div>
      </div>
      <ul className={styles.worldsGrid} aria-label={selected.label}>
        {selected.worlds.map(({ id, href, title, subtitle }) => {
          const { art, border, icon, subtitle: defaultSubtitle } = WORLD_PRESENTATION[id];
          const [description, skill] = worldCopy[id];
          return (
            <li key={id} className={styles.worldCard} style={{ "--wbg": art, "--wb": border } as CSSProperties}>
              <a href={href}>
                <div className={styles.worldCardTop}>
                  {selected.id === "main"
                    ? <Image src={`/icons/worlds/${id}.webp`} alt="" width={68} height={68} unoptimized />
                    : <span className={styles.em} aria-hidden="true">{icon}</span>}
                </div>
                <div className={styles.worldCardBody}>
                  <h3>{title}</h3>
                  <p>{subtitle === defaultSubtitle ? description : subtitle}</p>
                  <span className={styles.skillPill}>{skill}</span>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}
