/**
 * Fixed cartoon sky, sun, drifting clouds, and rolling green hills
 * creating an illustrated mobile-game world behind every screen.
 */
export function GameWorldBackdrop() {
  return (
    <div
      data-global-game-backdrop
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden select-none"
    >
      {/* Warm Cartoon Sun */}
      <div className="absolute -top-10 right-6 h-32 w-32 rounded-full bg-amber-300/70 blur-[2px] sm:right-16">
        <div className="m-4 h-24 w-24 rounded-full bg-amber-200/90" />
      </div>

      {/* Drifting Clouds */}
      <svg
        viewBox="0 0 180 70"
        className="absolute top-8 left-4 w-36 opacity-85 motion-safe:animate-[driftCloud_9s_ease-in-out_infinite] sm:left-16"
        fill="none"
      >
        <path
          d="M32 58H146C160 58 170 48 170 36C170 25 161 16 149 15C143 6 132 0 119 0C104 0 91 9 86 21C81 18 75 16 68 16C52 16 39 27 37 42C24 43 14 50 14 58H32Z"
          fill="#FFFFFF"
        />
      </svg>

      <svg
        viewBox="0 0 180 70"
        className="absolute top-24 right-2 w-28 opacity-75 motion-safe:animate-[driftCloud_12s_ease-in-out_infinite_reverse] sm:right-24"
        fill="none"
      >
        <path
          d="M28 58H146C160 58 170 48 170 36C170 25 161 16 149 15C143 6 132 0 119 0C104 0 91 9 86 21C81 18 75 16 68 16C52 16 39 27 37 42C24 43 14 50 14 58H28Z"
          fill="#FFFFFF"
        />
      </svg>

      {/* Rolling Meadow Hills at bottom */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-32 w-full sm:h-44"
      >
        <path
          d="M0,120 C240,30 480,180 760,110 C1020,45 1240,150 1440,85 L1440,220 L0,220 Z"
          fill="#86EFAC"
          fillOpacity="0.65"
        />
        <path
          d="M0,155 C320,85 560,210 920,140 C1160,95 1320,170 1440,140 L1440,220 L0,220 Z"
          fill="#4ADE80"
          fillOpacity="0.5"
        />
      </svg>
    </div>
  );
}
