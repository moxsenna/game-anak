/** Presents that open as a child collects stars. The free levels hold 180 stars, so most are reachable without paying. */
export const COSTUMES = [
  { id: "bunga", name: "Bunga Telinga", goal: 10 },
  { id: "petualang", name: "Topi Petualang", goal: 20 },
  { id: "kacamata", name: "Kacamata Bulat", goal: 35 },
  { id: "pesta", name: "Topi Pesta", goal: 50 },
  { id: "koki", name: "Topi Koki", goal: 75 },
  { id: "keren", name: "Kacamata Keren", goal: 100 },
  { id: "mahkota", name: "Mahkota Emas", goal: 130 },
  { id: "penyihir", name: "Topi Penyihir", goal: 170 },
  { id: "pahlawan", name: "Topeng Pahlawan", goal: 300 },
] as const;

/** `picture` is an id from story-pictures; x and y are the item's centre in percent of the room. */
export const ROOM_ITEMS = [
  { id: "tanaman", name: "Tanaman", goal: 5, picture: "tanaman", x: 10, y: 70, size: 17 },
  { id: "lampu", name: "Lentera", goal: 15, picture: "lentera", x: 88, y: 17, size: 14 },
  { id: "boneka", name: "Boneka Beruang", goal: 25, picture: "🧸", x: 27, y: 84, size: 15 },
  { id: "rak", name: "Rak Buku", goal: 40, picture: "rak", x: 84, y: 54, size: 25 },
  { id: "balon", name: "Balon", goal: 60, picture: "🎈", x: 67, y: 26, size: 15 },
  { id: "akuarium", name: "Akuarium", goal: 80, picture: "akuarium", x: 88, y: 84, size: 18 },
  { id: "gitar", name: "Gitar", goal: 110, picture: "🎸", x: 70, y: 86, size: 16 },
  { id: "teropong", name: "Teropong", goal: 150, picture: "🔭", x: 24, y: 58, size: 15 },
  { id: "robot", name: "Robot", goal: 250, picture: "robot", x: 9, y: 89, size: 15 },
  { id: "roket", name: "Roket", goal: 400, picture: "🚀", x: 47, y: 15, size: 15 },
] as const;

export type CostumeId = (typeof COSTUMES)[number]["id"];

export function isCostumeId(value: string | null): value is CostumeId {
  return COSTUMES.some(({ id }) => id === value);
}

const PRESENTS = [...COSTUMES, ...ROOM_ITEMS].toSorted((a, b) => a.goal - b.goal);

export function getNextPresent(totalStars: number) {
  return PRESENTS.find(({ goal }) => goal > totalStars);
}

/** Presents opened by going from `before` to `after` stars. */
export function getNewPresents(before: number, after: number) {
  return PRESENTS.filter(({ goal }) => before < goal && after >= goal);
}
