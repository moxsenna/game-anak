import { cellKey } from "../src/lib/challenge-rules";
import { beside, gardenTiles, opposite, pipeChannels, runWater, SIDES, type GardenPuzzle, type GardenTaps, type PipeTile, type Side } from "../src/lib/garden-rules";

/**
 * The fewest taps that solve a level, found without looking at the drawn solution. Null when there is no solution.
 * It follows the water: only a pipe the water runs into, or one next to a spring, has to be decided.
 */
export function fewestTaps(level: GardenPuzzle): number | null {
  const tiles = gardenTiles(level);
  const byKey = new Map(tiles.map((tile) => [tile.key, tile]));
  const isOpen = (key: string, taps: GardenTaps) => {
    const tile = byKey.get(key);
    return tile?.type === "pipe" && !tile.fixed && taps[key] === undefined ? tile : undefined;
  };
  const besideSprings = tiles.flatMap((spring) => spring.type === "spring" ? SIDES.map((side) => cellKey(beside(spring, side))) : []);
  let best = Infinity;

  function decide(taps: GardenTaps, cost: number) {
    if (cost >= best) return;
    const turn = (tile: PipeTile, inlet?: Side) => {
      const seen = new Set<string | number>();
      for (let count = 0; count < 4; count++) {
        const channels = pipeChannels(tile, tile.start + count);
        const shape = tile.pipe === "valve" ? count : channels.map((sides) => sides.toSorted().join("")).toSorted().join("/");
        if (seen.has(shape)) continue;
        seen.add(shape);
        if (inlet === undefined || channels.some((sides) => sides.includes(inlet))) decide({ ...taps, [tile.key]: count }, cost + count);
      }
    };
    const undecided = besideSprings.map((key) => isOpen(key, taps)).find(Boolean);
    if (undecided) return turn(undecided);

    // Pipes that are not decided yet hold no water, so everything that is wrong here stays wrong.
    const flow = runWater(tiles.map((tile) => isOpen(tile.key, taps) ? { x: tile.x, y: tile.y, key: tile.key, type: "grass" } : tile), taps);
    if (flow.mixed || flow.upset.size) return;
    if (flow.isSolved) {
      best = cost;
      return;
    }
    const ends = flow.leaks.map((leak) => ({ tile: isOpen(cellKey(beside(leak, leak.side)), taps), inlet: opposite(leak.side) }));
    if (!ends.length || ends.some(({ tile }) => !tile)) return;
    turn(ends[0].tile!, ends[0].inlet);
  }

  decide({}, 0);
  return best === Infinity ? null : best;
}
