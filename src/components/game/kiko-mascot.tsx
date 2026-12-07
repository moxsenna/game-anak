import Image from "next/image";

export type KikoPose = "menyapa" | "berpikir" | "kaget" | "merayakan";

interface KikoMascotProps {
  pose: KikoPose;
  size: number;
  alt?: string;
  className?: string;
  animated?: boolean;
}

export function KikoMascot({ pose, size, alt = "", className, animated = false }: KikoMascotProps) {
  const showGreeting = animated && pose === "menyapa";
  const image = (
    <Image
      src={`/mascots/kiko/kiko-${pose}.webp`}
      alt={alt}
      width={size}
      height={size}
      unoptimized
      className={showGreeting ? "block size-full object-contain" : className}
    />
  );

  if (!showGreeting) return image;

  return (
    <picture className={className}>
      <source media="(prefers-reduced-motion: no-preference)" srcSet="/mascots/kiko/kiko-menyapa.gif" />
      {image}
    </picture>
  );
}
