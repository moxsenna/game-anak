import { WorldLandmark } from "@/components/game/home/world-landmarks";
import type { CatalogGame } from "@/lib/game-catalog";
import type { GameModuleId } from "@/lib/game-types";
import { WORLD_ORDER } from "@/lib/world-presentation";
import styles from "@/app/home.module.css";

/** What the child does, then what it trains. */
const worldCopy: Record<GameModuleId, [play: string, skill: string]> = {
  balance: ["Cari buah yang membuat timbangan rata.", "Penjumlahan"],
  pattern: ["Pasang papan yang hilang supaya Kiko bisa lewat.", "Pola"],
  target: ["Susun angka sampai Kiko mencapai peti.", "Kombinasi angka"],
  maze: ["Gambar jalan, ambil kunci, buka peti.", "Merencanakan rute"],
  sorting: ["Temukan aturan tiap kotak, lalu pilah isinya.", "Mengelompokkan"],
  story: ["Susun gambar acak jadi cerita yang masuk akal.", "Sebab dan akibat"],
  detective: ["Baca petunjuk, tebak hadiah milik siapa.", "Menyimpulkan"],
  shapes: ["Putar dan pasang keping sampai papan penuh.", "Ruang dan bentuk"],
  machine: ["Baca aturan mesin, tebak apa yang keluar.", "Logika kalau–maka"],
  trains: ["Tukar gerbong sampai urut, dengan langkah terbatas.", "Mengurutkan"],
  garden: ["Putar pipa sampai semua bunga kebagian air.", "Berpikir ke depan"],
  stars: ["Bergantian ambil bintang dan kalahkan Kiko.", "Strategi"],
};

type HomeWorld = Pick<CatalogGame, "id" | "href" | "title">;

/** The worlds along one winding road, in the same order as the map in the game. */
export function HomeWorlds({ worlds }: { worlds: HomeWorld[] }) {
  const sorted = [...worlds].sort((a, b) => WORLD_ORDER.indexOf(a.id) - WORLD_ORDER.indexOf(b.id));
  return (
    <ol className={styles.road}>
      {sorted.map(({ id, href, title }) => {
        const [play, skill] = worldCopy[id];
        return (
          <li key={id} className={styles.stop}>
            <a href={href}>
              <WorldLandmark world={id} className={styles.landmark} />
              <h3>{title}</h3>
              <p>{play}</p>
              <p className={styles.skill}>{skill}</p>
            </a>
          </li>
        );
      })}
    </ol>
  );
}
