import { PictureIcon } from "@/components/game/assets";
import { storyPictures } from "@/lib/story-pictures";

/** Card text with its pictures. Pictures stay silent for screen readers because the text already says it. */
export function StoryPictureText({ text, className = "size-10", inline = false }: {
  text: string;
  className?: string;
  inline?: boolean;
}) {
  return (
    <span className={`flex min-w-0 items-center justify-center ${inline ? "gap-2 text-left" : "flex-col gap-1"}`}>
      <span aria-hidden="true" data-story-picture className="flex shrink-0 items-center gap-1">
        {storyPictures(text).map((picture) => <PictureIcon key={picture} id={picture} className={className} />)}
      </span>
      <span>{text}</span>
    </span>
  );
}
