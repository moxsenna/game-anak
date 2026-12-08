import type { MapRegion, RainbowLevel } from "@/lib/challenge-rules";

function region(id: string, x: number, y: number, width = 1, height = 1, fixed?: MapRegion["fixed"]): MapRegion {
  return { id, x, y, width, height, fixed };
}

export const RAINBOW_LEVELS: readonly RainbowLevel[] = [
  { kind: "rainbow", id: 1, title: "Dua Tetangga", hint: "Beri warna berbeda pada wilayah yang berbagi sisi.", colors: ["red", "blue"], regions: [region("A", 0, 0), region("B", 1, 0)] },
  { kind: "rainbow", id: 2, title: "Empat Petak", hint: "Wilayah yang hanya bertemu di pojok boleh memakai warna yang sama.", colors: ["red", "blue"], regions: [region("A", 0, 0), region("B", 1, 0), region("C", 0, 1), region("D", 1, 1)] },
  { kind: "rainbow", id: 3, title: "Jalur Tiga Warna", hint: "Tiga wilayah ini saling berbagi sisi. Pilih warna untuk masing-masing.", colors: ["red", "yellow", "blue"], regions: [region("A", 0, 0, 2), region("B", 0, 1), region("C", 1, 1)] },
  { kind: "rainbow", id: 4, title: "Wilayah yang Sudah Diwarnai", hint: "Warna wilayah A dan D terkunci. Pakai keduanya sebagai petunjuk.", colors: ["red", "blue"], regions: [region("A", 0, 0, 1, 1, "red"), region("B", 1, 0), region("C", 0, 1), region("D", 1, 1, 1, 1, "red")] },
  { kind: "rainbow", id: 5, title: "Peta Lima Wilayah", hint: "Warnai peta sambil memperhatikan sisi pendek dan sisi panjang.", colors: ["red", "yellow", "blue"], regions: [
    region("A", 0, 0, 2, 1, "red"), region("B", 2, 0, 1, 2, "blue"), region("C", 0, 1), region("D", 1, 1), region("E", 0, 2, 3),
  ] },
];
