import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { lookupGameAsset } from "@/components/game/assets/game-asset-registry";
import { STORY_LEVELS } from "@/data/levels/story";
import { STORY_PICTURE_IDS, storyPictures } from "@/lib/story-pictures";

describe("gambar kartu Urutan Cerita", () => {
  it("memberi setiap kartu gambar yang berbeda dari kartu lain di level yang sama", () => {
    for (const level of STORY_LEVELS) {
      const cards = [...new Set([...level.steps, ...(level.distractors ?? [])])];
      const pictures = cards.map((card) => storyPictures(card).join("+"));
      expect(pictures.every(Boolean), `Level ${level.id}: ${cards[pictures.indexOf("")]}`).toBe(true);
      expect(new Set(pictures).size, `Level ${level.id}: ${pictures.join(", ")}`).toBe(cards.length);
    }
  });

  it("hanya memakai gambar yang benar-benar tersedia", () => {
    const sprite = readFileSync("public/icons/game/story.svg", "utf8");
    for (const id of STORY_PICTURE_IDS) {
      if (/^[a-z]/.test(id)) expect(sprite, id).toContain(`<symbol id="${id}"`);
      else expect(lookupGameAsset(id), id).toBeDefined();
    }
  });

  it("mendahulukan frasa panjang", () => {
    expect(storyPictures("Pakai kaus kaki dulu")).toEqual(["kauskaki"]);
    expect(storyPictures("Tuang air ke gelas")).toEqual(["teko", "air"]);
    expect(storyPictures("Kiko memakai topi biru")).toEqual(["🦌", "topi"]);
  });
});
