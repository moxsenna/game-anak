"use client";

import { useEffect, useId, useRef, useState } from "react";
import { getActiveChildProfile } from "@/hooks/use-child-profiles";
import { getLocalProgressForProfile, type LocalProgressSnapshot } from "@/hooks/use-local-progress";
import { summarizeProfileProgress, type ProfileProgressReport } from "@/lib/profile-progress";

type ReportProfile = ProfileProgressReport["profiles"][number] & { device: LocalProgressSnapshot };
type View =
  | { phase: "loading" }
  | { phase: "error"; message: string }
  | { phase: "ready"; worlds: ProfileProgressReport["worlds"]; profiles: ReportProfile[] };

const formatCount = new Intl.NumberFormat("id-ID");
const retryButton = "min-h-11 rounded-lg border border-current px-3 font-bold hover:bg-emerald-50";

export function ParentProgress({ id }: { id: string }) {
  const profileInput = useId();
  const heading = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<View>({ phase: "loading" });
  const [profileId, setProfileId] = useState("");

  useEffect(() => {
    const frame = requestAnimationFrame(() => headingRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function loadReport() {
      try {
        const response = await fetch("/api/profiles/progress", { cache: "no-store", signal: controller.signal });
        if (response.status === 401 || response.status === 403) {
          const { error } = await response.json() as { error: string };
          if (!controller.signal.aborted) setView({ phase: "error", message: error });
          return;
        }
        if (!response.ok) throw new Error("Progress report unavailable");
        const report = await response.json() as ProfileProgressReport;
        if (controller.signal.aborted) return;

        const profiles = report.profiles.map((profile) => ({
          ...profile,
          device: getLocalProgressForProfile(profile.id),
        }));
        const activeId = getActiveChildProfile()?.id ?? "";
        setProfileId((current) => profiles.some(({ id }) => id === current)
          ? current
          : activeId);
        setView({ phase: "ready", worlds: report.worlds, profiles });
      } catch {
        if (!controller.signal.aborted) {
          setView({ phase: "error", message: "Progres belum bisa dimuat. Periksa koneksi, lalu coba lagi." });
        }
      }
    }
    void loadReport();
    return () => controller.abort();
  }, [attempt]);

  function refresh() {
    setView({ phase: "loading" });
    setAttempt((current) => current + 1);
  }

  const profile = view.phase === "ready"
    ? view.profiles.find(({ id }) => id === profileId) ?? view.profiles[0]
    : undefined;
  const summary = view.phase === "ready" && profile
    ? summarizeProfileProgress(view.worlds, profile.entries, profile.device)
    : undefined;

  return (
    <section id={id} aria-labelledby={heading} className="mt-5 border-t border-emerald-900/15 pt-4">
      <h3 id={heading} ref={headingRef} tabIndex={-1} className="text-base font-extrabold">Perkembangan belajar</h3>
      {view.phase === "loading" && <p role="status" className="mt-2">Memuat progres anak…</p>}
      {view.phase === "error" && (
        <div className="mt-2 space-y-2">
          <p role="status">{view.message}</p>
          <button type="button" className={retryButton} onClick={refresh}>Coba lagi</button>
        </div>
      )}
      {view.phase === "ready" && !profile && (
        <p className="mt-2">Belum ada profil anak. Buka Kelola profil untuk memulai.</p>
      )}
      {view.phase === "ready" && profile && summary && (
        <>
          <div className="mt-3 flex flex-wrap items-end justify-between gap-2">
            <div className="grid min-w-0 gap-1">
              <label htmlFor={profileInput} className="font-extrabold">Profil anak</label>
              <select id={profileInput} className="min-h-11 max-w-full rounded-lg border border-emerald-900/30 bg-white px-3 font-bold"
                value={profile.id} onChange={(event) => setProfileId(event.target.value)}>
                {view.profiles.map((child) => <option key={child.id} value={child.id}>{child.nickname}</option>)}
              </select>
            </div>
            <button type="button" className={retryButton} onClick={refresh}>Perbarui progres</button>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-[#eaf0d9] px-4 py-3">
            <div><dt>Total bintang</dt><dd className="text-xl font-extrabold tabular-nums">{formatCount.format(summary.totalStars)}</dd></div>
            <div><dt>Level selesai</dt><dd className="text-xl font-extrabold tabular-nums">{formatCount.format(summary.totalCompleted)}</dd></div>
          </dl>
          {summary.strongest ? (
            <dl className="my-3 flex flex-wrap gap-x-6 gap-y-2">
              <div><dt className="font-extrabold">Dunia terkuat</dt><dd>{summary.strongest.title}</dd></div>
              {summary.practice ? <div><dt className="font-extrabold">Perlu latihan</dt><dd>{summary.practice.title}</dd></div> : null}
            </dl>
          ) : <p className="my-3">Selesaikan satu level untuk melihat dunia terkuat dan saran latihan.</p>}
          <table className="w-full table-fixed text-left">
            <thead className="bg-emerald-50">
              <tr>
                <th scope="col" className="w-1/2 px-2 py-2">Dunia</th>
                <th scope="col" className="px-2 py-2 text-right">Level selesai</th>
                <th scope="col" className="px-2 py-2 text-right">Bintang</th>
              </tr>
            </thead>
            <tbody>
              {summary.worlds.map((world) => (
                <tr key={world.id} className="border-b border-emerald-900/10">
                  <th scope="row" className="wrap-anywhere px-2 py-2 font-bold">{world.title}</th>
                  <td className="px-2 py-2 text-right tabular-nums">{world.completed}/{world.total}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{world.stars}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
