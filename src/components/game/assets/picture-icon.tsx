import { GameAssetIcon } from "./game-asset-icon";

/** Draws an id from story-pictures: plain ids live in the story sprite, emoji tokens in the storybook artwork. */
export function PictureIcon({ id, className }: { id: string; className?: string }) {
  if (!/^[a-z]/.test(id)) return <GameAssetIcon token={id} className={className} />;
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className}>
      <use href={`/icons/game/story.svg#${id}`} />
    </svg>
  );
}
