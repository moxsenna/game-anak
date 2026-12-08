"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

export interface ModalDialogProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  bannerText?: string;
  bannerTone?: "indigo" | "emerald" | "amber";
  maxWidthClass?: string;
  align?: "center" | "left";
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

const BANNER_CLASSES: Record<
  NonNullable<ModalDialogProps["bannerTone"]>,
  string
> = {
  indigo:
    "bg-gradient-to-b from-indigo-500 to-[var(--primary)] border-[var(--primary-dark)] text-white shadow-[0_4px_0_var(--primary-dark)]",
  emerald:
    "bg-gradient-to-b from-emerald-500 to-[var(--success)] border-[var(--success-dark)] text-white shadow-[0_4px_0_var(--success-dark)]",
  amber:
    "bg-gradient-to-b from-amber-300 to-amber-500 border-[var(--accent-deep)] text-[var(--accent-ink)] shadow-[0_4px_0_var(--accent-deep)]",
};

/**
 * Mobile-game styled modal with optional ribbon header banner and hanging 3D close button.
 */
export function ModalDialog({
  open,
  onClose,
  title,
  subtitle,
  icon,
  bannerText,
  bannerTone = "indigo",
  maxWidthClass = "max-w-[400px]",
  align = "center",
  showCloseButton = true,
  closeOnBackdrop = true,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const subtitleId = useId();
  const compactHeader = align === "left" && !bannerText;
  const hasCloseButton = showCloseButton && !!onClose;

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-modal="true"
      aria-label={title ?? bannerText}
      aria-describedby={subtitle ? subtitleId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) onClose?.();
      }}
      className={`fixed inset-0 m-auto max-h-[calc(100dvh_-_2rem)] w-[calc(100%_-_2rem)] ${maxWidthClass} overflow-y-auto overscroll-contain rounded-3xl bg-transparent text-[var(--text)] backdrop:bg-slate-950/65`}
    >
      <div className={`relative rounded-3xl border border-[#d0dec2] bg-[#fffaf0] px-4 py-4 sm:px-6 ${align === "left" ? "text-left" : "text-center"}`}>
        {bannerText ? (
          <div
            className={`font-display mx-auto mb-2 w-fit rounded-full border px-3 py-1 text-xs font-semibold ${BANNER_CLASSES[bannerTone]}`}
          >
            <span className="relative z-10">{bannerText}</span>
          </div>
        ) : null}

        {hasCloseButton ? (
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className={`font-display flex size-11 cursor-pointer items-center justify-center rounded-full border border-emerald-800/25 bg-white text-base font-bold text-emerald-900 hover:bg-emerald-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800 ${compactHeader ? "absolute top-4 right-4 sm:right-6" : "ml-auto"}`}
          >
            <span className="relative z-10 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6 L18 18 M18 6 L6 18" />
              </svg>
            </span>
          </button>
        ) : null}

        {icon ? (
          <div
            aria-hidden="true"
            className="mb-2 text-4xl leading-none"
          >
            {icon}
          </div>
        ) : null}

        {title || subtitle ? (
          <div className={compactHeader && hasCloseButton ? "min-h-11 pr-13" : undefined}>
            {title ? <h2 className="font-display text-2xl font-bold text-[var(--text)]">{title}</h2> : null}
            {subtitle ? (
              <p id={subtitleId} className="mt-1.5 text-sm font-bold leading-relaxed text-[var(--muted)]">{subtitle}</p>
            ) : null}
          </div>
        ) : null}

        <div className={title || subtitle ? "mt-4" : ""}>{children}</div>
      </div>
    </dialog>
  );
}
