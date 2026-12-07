import type { ShapeSpec } from "./puzzle-types";

const COLORS: Record<ShapeSpec["color"], string> = {
  merah: "bg-[#b44738]",
  biru: "bg-[#2e5b9b]",
  hijau: "bg-[#317450]",
  emas: "bg-[#946118]",
};

const SHAPES: Record<ShapeSpec["shape"], string> = {
  lingkaran: "rounded-full",
  persegi: "rounded-sm",
  segitiga: "[clip-path:polygon(50%_0,100%_100%,0_100%)]",
  bintang: "[clip-path:polygon(50%_0,66%_33%,100%_38%,75%_63%,83%_100%,50%_83%,17%_100%,25%_63%,0_38%,34%_33%)]",
};

const SIZES: Record<NonNullable<ShapeSpec["size"]>, string> = {
  kecil: "size-3",
  sedang: "size-5",
  besar: "size-7",
};

export function shapeName({ shape, color, size }: ShapeSpec) {
  return [shape, color, size].filter(Boolean).join(" ");
}

export function ShapeMark({ spec }: { spec: ShapeSpec }) {
  return (
    <>
      <span aria-hidden="true" className={`inline-block shrink-0 ${COLORS[spec.color]} ${SHAPES[spec.shape]} ${SIZES[spec.size ?? "sedang"]}`} />
      <span className="sr-only">{shapeName(spec)}</span>
    </>
  );
}
