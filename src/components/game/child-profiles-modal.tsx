"use client";

import { useState, type FormEvent } from "react";
import { ModalDialog, TactileButton } from "@/components/ui";
import { GameAssetIcon } from "./assets";
import {
  CHILD_AVATARS,
  getChildAvatarIcon,
  type ChildProfile,
} from "@/hooks/use-child-profiles";

export interface ChildProfilesModalProps {
  open: boolean;
  onClose: () => void;
  profiles: ChildProfile[];
  activeProfile: ChildProfile | null;
  isLoading: boolean;
  unauthenticated: boolean;
  consentRequired: boolean;
  error: string | null;
  onSelect: (profile: ChildProfile) => void;
  onCreate: (input: {
    nickname: string;
    avatarId: string;
    age: number;
  }) => Promise<{ ok: boolean; error?: string }>;
  onDelete: (profileId: string) => Promise<{ ok: boolean; error?: string }>;
  onOpenAuth?: () => void;
}

const MAX_PROFILES = 3;

export function ChildProfilesModal({
  open,
  onClose,
  profiles,
  activeProfile,
  isLoading,
  unauthenticated,
  consentRequired,
  error,
  onSelect,
  onCreate,
  onDelete,
  onOpenAuth,
}: ChildProfilesModalProps) {
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState(7);
  const [avatarId, setAvatarId] = useState<string>("kiko");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleCreate(event: FormEvent) {
    event.preventDefault();
    const trimmed = nickname.trim();
    if (trimmed.length < 2 || trimmed.length > 24) {
      setFormError("Nama panggilan anak harus 2–24 karakter.");
      return;
    }
    setFormError(null);
    setSubmitting(true);
    try {
      const result = await onCreate({ nickname: trimmed, avatarId, age });
      if (result.ok) {
        setNickname("");
        setAge(7);
        setAvatarId("kiko");
      } else if (result.error) {
        setFormError(result.error);
      }
    } catch {
      setFormError("Koneksi terputus. Profil belum bisa ditambahkan.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(profileId: string) {
    setBusyId(profileId);
    setFormError(null);
    try {
      await onDelete(profileId);
    } catch {
      setFormError("Koneksi terputus. Profil belum bisa dihapus.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      align="left"
      maxWidthClass="max-w-[440px]"
      title="Profil Anak"
      subtitle="Buat hingga 3 profil agar progres bintang tiap anak tersimpan terpisah."
    >
      {isLoading ? (
        <p className="py-4 text-center text-sm font-bold text-[var(--muted)]">
          Memuat profil anak...
        </p>
      ) : unauthenticated ? (
        <div className="space-y-3 rounded-2xl border border-emerald-900/15 bg-white p-4 text-sm">
          <p className="font-bold text-[var(--text)]">
            Masuk akun orang tua untuk menyimpan hingga 3 profil anak lintas perangkat.
          </p>
          {onOpenAuth ? (
            <TactileButton fullWidth onClick={onOpenAuth}>
              Masuk / Daftar Akun Orang Tua
            </TactileButton>
          ) : (
            <a
              href="/checkout"
              className="flex min-h-11 items-center justify-center rounded-xl bg-emerald-700 px-4 font-bold text-white"
            >
              Masuk di Pengaturan Orang Tua
            </a>
          )}
        </div>
      ) : consentRequired ? (
        <div className="space-y-3 rounded-2xl border border-amber-700/20 bg-amber-50 p-4 text-sm">
          <p className="font-bold text-amber-950">
            Aktifkan izin sinkronisasi progres anak terlebih dahulu untuk mengelola multi-profil.
          </p>
          <a
            href="/checkout"
            className="flex min-h-11 items-center justify-center rounded-xl bg-amber-300 px-4 font-bold text-amber-950 hover:bg-amber-200"
          >
            Buka Pengaturan Sinkronisasi
          </a>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="space-y-2">
            {profiles.map((profile) => {
              const isActive = activeProfile?.id === profile.id;
              return (
                <li
                  key={profile.id}
                  className={[
                    "flex items-center gap-3 rounded-2xl border-2 p-2.5 transition",
                    isActive
                      ? "border-emerald-600 bg-emerald-50"
                      : "border-slate-200 bg-white",
                  ].join(" ")}
                >
                  <span
                    aria-hidden="true"
                    className="flex size-11 shrink-0 items-center justify-center rounded-full bg-amber-100 text-2xl"
                  >
                    {getChildAvatarIcon(profile.avatarId) ? (
                      <GameAssetIcon token={getChildAvatarIcon(profile.avatarId)} className="size-7" />
                    ) : null}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-base font-bold text-[var(--text)]">
                      {profile.nickname}
                    </p>
                    <p className="text-xs font-bold text-[var(--muted)]">
                      Usia {profile.age} tahun
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {isActive ? (
                      <span className="rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-extrabold text-white">
                        Aktif
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onSelect(profile);
                          onClose();
                        }}
                        className="min-h-11 cursor-pointer rounded-xl border border-emerald-700 bg-white px-3 text-xs font-extrabold text-emerald-900 hover:bg-emerald-50"
                      >
                        Pilih
                      </button>
                    )}
                    {profiles.length > 1 ? (
                      <button
                        type="button"
                        disabled={busyId !== null || submitting}
                        aria-label={`Hapus profil ${profile.nickname}`}
                        onClick={() => void handleDelete(profile.id)}
                        className="min-h-11 min-w-11 cursor-pointer rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                      >
                        {busyId === profile.id ? "..." : "Hapus"}
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>

          {profiles.length < MAX_PROFILES ? (
            <form
              onSubmit={(event) => void handleCreate(event)}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5"
            >
              <h3 className="font-display text-sm font-bold text-[var(--text)]">
                Tambah Profil ({profiles.length}/{MAX_PROFILES})
              </h3>
              <div className="grid grid-cols-[1fr_auto] gap-2">
                <label className="block text-xs font-bold text-[var(--muted)]">
                  Nama Panggilan
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={24}
                    placeholder="Contoh: Bima"
                    value={nickname}
                    onChange={(event) => setNickname(event.currentTarget.value)}
                    className="mt-1 min-h-11 w-full rounded-xl border border-slate-300 px-3 text-sm font-bold text-[var(--text)]"
                  />
                </label>
                <label className="block text-xs font-bold text-[var(--muted)]">
                  Usia
                  <select
                    value={age}
                    onChange={(event) => setAge(Number(event.currentTarget.value))}
                    className="mt-1 min-h-11 rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-bold text-[var(--text)]"
                  >
                    {Array.from({ length: 9 }, (_, i) => i + 4).map((val) => (
                      <option key={val} value={val}>
                        {val} th
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div>
                <p className="mb-1.5 text-xs font-bold text-[var(--muted)]">Pilih Avatar</p>
                <div className="grid grid-cols-6 gap-1.5">
                  {CHILD_AVATARS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      aria-label={item.label}
                      aria-pressed={avatarId === item.id}
                      onClick={() => setAvatarId(item.id)}
                      className={[
                        "flex min-h-11 cursor-pointer items-center justify-center rounded-xl border-2 text-xl transition",
                        avatarId === item.id
                          ? "border-emerald-700 bg-emerald-100"
                          : "border-slate-200 bg-slate-50 hover:border-slate-300",
                      ].join(" ")}
                    >
                      <span aria-hidden="true" className="flex items-center justify-center">
                        <GameAssetIcon token={item.icon} className="size-6" />
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <TactileButton type="submit" fullWidth disabled={submitting || busyId !== null}>
                {submitting ? "Menyimpan..." : "Tambah Profil"}
              </TactileButton>
            </form>
          ) : (
            <p className="text-center text-xs font-bold text-[var(--muted)]">
              Maksimal {MAX_PROFILES} profil anak per akun sudah tercapai.
            </p>
          )}
        </div>
      )}

      {(formError || error) ? (
        <p role="alert" className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-800">
          {formError ?? error}
        </p>
      ) : null}
    </ModalDialog>
  );
}
