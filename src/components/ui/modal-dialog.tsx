"use client";

import styles from "./modal-dialog.module.css";
import { TactileButton } from "./tactile-button";
import { useEffect, useId, useRef, type ReactNode } from "react";

export interface ModalDialogProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  titleDecoration?: ReactNode;
  subtitle?: string;
  icon?: ReactNode;
  bannerText?: string;
  bannerTone?: "sky" | "emerald" | "amber";
  maxWidthClass?: string;
  align?: "center" | "left";
  appearance?: "default" | "sheet" | "win";
  showCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  children: ReactNode;
}

const BANNER_CLASSES: Record<NonNullable<ModalDialogProps["bannerTone"]>, string> = {
  sky: "toy-sky",
  emerald: "toy-green",
  amber: "toy-gold",
};

/**
 * Mobile-game styled modal with optional ribbon header banner and hanging 3D close button.
 */
export function ModalDialog({
  open,
  onClose,
  title,
  titleDecoration,
  subtitle,
  icon,
  bannerText,
  bannerTone = "sky",
  maxWidthClass = "max-w-[400px]",
  align = "center",
  appearance = "default",
  showCloseButton = true,
  closeOnBackdrop = true,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const subtitleId = useId();
  const compactHeader = align === "left" && !bannerText;
  const hasCloseButton = showCloseButton && !!onClose;
  const isSheet = appearance === "sheet";
  const isWin = appearance === "win";
  const frame = isWin ? styles.win : isSheet ? styles.sheet : "";

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={title ?? bannerText}
      aria-describedby={subtitle ? subtitleId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose?.();
      }}
      onClick={(event) => {
        if (!closeOnBackdrop || event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
          onClose?.();
        }
      }}
      className={`${styles.dialog} ${maxWidthClass} ${frame}`}
    >
      <div className={`${styles.content} ${align === "left" ? "text-left" : "text-center"}`}>
        {bannerText ? (
          <div
            className={`toy-face font-display relative z-10 mx-auto w-fit rounded-full px-3 py-1 text-[13px] font-bold ${BANNER_CLASSES[bannerTone]}`}
          >
            <span className="relative z-10">{bannerText}</span>
          </div>
        ) : null}

        {hasCloseButton ? (
          <TactileButton
            variant="surface"
            size="icon"
            onClick={onClose}
            aria-label="Tutup dialog"
            className={`z-10 ${compactHeader ? styles.compactClose : "ml-auto"}`}
          >
            <span className="relative z-10 flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6 L18 18 M18 6 L6 18" />
              </svg>
            </span>
          </TactileButton>
        ) : null}

        {icon ? (
          <div
            aria-hidden="true"
            className="text-4xl leading-none"
          >
            {icon}
          </div>
        ) : null}

        {title || subtitle ? (
          <div className={`${styles.heading} ${compactHeader && hasCloseButton ? styles.headingWithClose : ""}`}>
            {title ? <h2 className={styles.title}>{titleDecoration ? <span aria-hidden="true" className="mr-1.5">{titleDecoration}</span> : null}{title}</h2> : null}
            {subtitle ? (
              <p id={subtitleId} className={styles.subtitle}>{subtitle}</p>
            ) : null}
          </div>
        ) : null}

        <div className={styles.body}>{children}</div>
      </div>
    </dialog>
  );
}
