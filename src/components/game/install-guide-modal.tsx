"use client";

import { ModalDialog, TactileButton } from "@/components/ui";
import { usePwaInstall } from "@/components/pwa-register";
import { GameAssetIcon } from "./assets";

export interface InstallGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallGuideModal({ open, onClose }: InstallGuideModalProps) {
  const install = usePwaInstall();

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      bannerText="MODE APLIKASI HP"
      bannerTone="indigo"
      icon={<GameAssetIcon token="📲" className="mx-auto size-11" />}
      title="Simpan Game ke Layar HP"
      subtitle="Tambahkan game ke layar utama supaya anak mudah membukanya lagi."
    >
      <div className="space-y-2.5 border-t-2 border-dashed border-[var(--border)] pt-3 text-left text-xs font-semibold leading-relaxed text-slate-700">
        <div>
          <p className="font-extrabold text-[var(--text)]">
            iPhone / iPad (Safari):
          </p>
          <p>1. Ketuk ikon Share (kotak panah ke atas) di bawah layar.</p>
          <p>
            2. Pilih <strong>&ldquo;Add to Home Screen&rdquo;</strong> /{" "}
            <strong>&ldquo;Tambah ke Layar Utama&rdquo;</strong>.
          </p>
        </div>
        <div>
          <p className="font-extrabold text-[var(--text)]">
            Android (Chrome):
          </p>
          <p>
            Ketuk menu titik tiga ⋮ lalu pilih{" "}
            <strong>&ldquo;Instal Aplikasi&rdquo;</strong>.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2.5">
        {install ? <TactileButton variant="success" fullWidth onClick={install}>Pasang Aplikasi</TactileButton> : null}
        <TactileButton variant="primary" fullWidth onClick={onClose}>
          Mengerti!
        </TactileButton>
      </div>
    </ModalDialog>
  );
}
