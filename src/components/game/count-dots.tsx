/** Dots a child can count when the numeral is still new. */
export function CountDots({ value }: { value: number }) {
  return (
    <span aria-hidden="true" className="flex max-w-9 flex-wrap justify-center gap-[3px]">
      {Array.from({ length: value }, (_, index) => (
        <span key={index} className="size-[5px] rounded-full bg-current" />
      ))}
    </span>
  );
}
