"use client";

import { useState } from "react";
import styles from "@/app/home.module.css";

const choices = [
  { id: "square", label: "Persegi" },
  { id: "circle", label: "Lingkaran" },
  { id: "triangle", label: "Segitiga" },
];

export function HomePattern({ playHref }: { playHref: string }) {
  const [guess, setGuess] = useState<string>();
  const solved = guess === "circle";

  return (
    <div className={styles.puzzle}>
      <div className={styles.sequence} role="img" aria-label={solved
        ? "Segitiga, lingkaran, segitiga, lingkaran"
        : "Segitiga, lingkaran, segitiga, lalu keping kosong"}>
        <span><i data-shape="triangle" /></span>
        <span><i data-shape="circle" /></span>
        <span><i data-shape="triangle" /></span>
        <span data-empty={!solved}>{solved ? <i data-shape="circle" /> : "?"}</span>
      </div>
      <div className={styles.choices} role="group" aria-label="Pilih bentuk untuk mengisi keping kosong">
        {choices.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={guess === id} onClick={() => setGuess(id)}>
            <i data-shape={id} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <p className={styles.feedback} role="status">
        {solved
          ? "Pas! Segitiga dan lingkaran muncul bergantian."
          : guess
            ? "Coba lagi. Bentuk apa yang muncul setelah segitiga?"
            : "Pilih bentuk yang cocok untuk keping kosong."}
      </p>
      <a href={playHref}>{playHref === "/play/pattern" ? "Main Jembatan Pola" : "Pilih dunia untuk bermain"}</a>
    </div>
  );
}
