import Image from "next/image";
import { PictureIcon } from "@/components/game/assets";
import { storyArt } from "@/lib/story-art";
import { storyPictures } from "@/lib/story-pictures";
import styles from "./story-picture.module.css";

/**
 * The picture of one story event. It fills the square it is put in.
 * It stays silent for screen readers because the card text already says it.
 * `story` is the level's artId. Without it, or when nothing is drawn yet (see scripts/generate-story-art.py), it shows icons.
 */
export function StoryPicture({ story, text }: { story?: number; text: string }) {
  const art = story === undefined ? undefined : storyArt(story, text);
  if (art) {
    return (
      <span aria-hidden="true" data-story-picture="" data-drawn="" className={styles.picture}>
        <Image src={art} alt="" fill unoptimized loading="eager" draggable={false} className={styles.drawing} />
      </span>
    );
  }
  const pictures = storyPictures(text);
  return (
    <span aria-hidden="true" data-story-picture="" data-count={pictures.length} className={styles.picture}>
      {pictures.map((picture) => <PictureIcon key={picture} id={picture} className={styles.icon} />)}
    </span>
  );
}
