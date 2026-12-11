import type { ReactNode } from "react";
import "./storybook.css";
import { GameInputBoundary } from "@/components/game/game-input-boundary";
import { ProgressSaveNotice } from "@/components/game/progress-save-notice";

export const dynamic = "force-dynamic";

export default function PlayLayout({ children }: { children: ReactNode }) {
  return (
    <div className="storybook-screen">
      <div className="storybook-backdrop" aria-hidden="true">
        <span className="storybook-sun" />
        <svg className="storybook-cloud storybook-cloud-left" viewBox="0 0 180 70" fill="none">
          <path d="M32 58H146C160 58 170 48 170 36C170 25 161 16 149 15C143 6 132 0 119 0C104 0 91 9 86 21C81 18 75 16 68 16C52 16 39 27 37 42C24 43 14 50 14 58H32Z" fill="#FFFFFF" />
        </svg>
        <svg className="storybook-cloud storybook-cloud-right" viewBox="0 0 180 70" fill="none">
          <path d="M28 58H146C160 58 170 48 170 36C170 25 161 16 149 15C143 6 132 0 119 0C104 0 91 9 86 21C81 18 75 16 68 16C52 16 39 27 37 42C24 43 14 50 14 58H28Z" fill="#FFFFFF" />
        </svg>
        <svg className="storybook-hills" viewBox="0 0 400 150" preserveAspectRatio="none">
          <path d="M0,78 C95,28 190,110 295,62 C345,40 375,65 400,52 L400,150 L0,150 Z" fill="#82E89B" fillOpacity="0.72" />
          <path d="M0,108 C110,65 220,135 330,90 C365,75 385,92 400,85 L400,150 L0,150 Z" fill="#4DD174" fillOpacity="0.62" />
        </svg>
      </div>
      <GameInputBoundary>
        <a href="#game-content" className="sr-only focus:not-sr-only focus:relative focus:z-10 focus:mx-3.5 focus:mt-3 focus:rounded-xl focus:bg-cream focus:px-4 focus:py-3 focus:font-bold focus:text-forest">Langsung ke permainan</a>
        <ProgressSaveNotice className="mx-3.5 mt-3.5" />
        {children}
      </GameInputBoundary>
    </div>
  );
}
