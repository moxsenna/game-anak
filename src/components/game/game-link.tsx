"use client";

import type { ComponentProps } from "react";
import Link from "next/link";

type GameLinkProps = Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
  onNavigate?: () => void;
};

export function GameLink({ href, onNavigate, ...props }: GameLinkProps) {
  return (
    <Link
      {...props}
      href={href}
      onNavigate={(event) => {
        if (!navigator.onLine) {
          event.preventDefault();
          window.location.assign(href);
          return;
        }
        onNavigate?.();
      }}
    />
  );
}
