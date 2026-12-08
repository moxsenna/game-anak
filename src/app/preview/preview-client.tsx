"use client";

import { useState } from "react";
import {
  GameHud,
  GameStageCard,
  InstallGuideModal,
  LevelStepper,
  PaywallModal,
  WinModal,
} from "@/components/game";
import {
  BalanceScaleBoard,
  PatternBridgeBoard,
  TargetNumberBoard,
} from "@/components/game/boards";
import { GameAssetIcon } from "@/components/game/assets";
import { useGameAudio } from "@/components/game/game-audio-provider";
import { ParentHandoffModal } from "@/components/game/parent-handoff-modal";
import { BadgePill, NumberTile, TactileButton } from "@/components/ui";
import { BALANCE_LEVELS } from "@/data/levels";
import { useLevelAttempt } from "@/hooks/use-level-attempt";
import { useLocalProgress } from "@/hooks/use-local-progress";
import type { CoreGameModuleId, LevelStepItem, PatternToken } from "@/lib/game-types";
import { evaluateTargetSelection } from "@/lib/target-selection";

const SAMPLE_STEPS: LevelStepItem[] = [
  { levelNumber: 1, isFree: true, isCompleted: true, stars: 3 },
  { levelNumber: 2, isFree: true, isCompleted: false },
  { levelNumber: 3, isFree: true, isCompleted: false },
  { levelNumber: 4, isFree: false },
  { levelNumber: 5, isFree: false },
];

const BALANCE_LEVEL = BALANCE_LEVELS[0];
const BALANCE_ANSWER = BALANCE_LEVEL.left.reduce((sum, value) => sum + value, 0)
  - BALANCE_LEVEL.rightFixed.reduce((sum, value) => sum + value, 0);

type TargetVariantId = "free" | "exact3";

interface TargetExample {
  id: TargetVariantId;
  label: string;
  title: string;
  hint: string;
  target: number;
  pool: number[];
  requiredCount?: number;
}

const TARGET_EXAMPLES: Record<TargetVariantId, TargetExample> = {
  free: {
    id: "free",
    label: "🎯 Bebas Kartu (12)",
    title: "Capai Angka 12!",
    hint: "Gabungkan kartu angka hingga jumlahnya tepat 12.",
    target: 12,
    pool: [3, 4, 5, 8],
  },
  exact3: {
    id: "exact3",
    label: "3️⃣ Tepat 3 Kartu (15)",
    title: "Capai 15 Pakai 3 Kartu!",
    hint: "Pilih tepat 3 kartu angka yang jumlahnya 15.",
    target: 15,
    pool: [2, 4, 5, 6, 8],
    requiredCount: 3,
  },
};

type PreviewTab = CoreGameModuleId | "modals";
type PatternVariantId = "number" | "shape";

interface PatternExample {
  id: PatternVariantId;
  label: string;
  title: string;
  hint: string;
  sequence: (PatternToken | null)[];
  answer: PatternToken;
  choices: PatternToken[];
  stepClue?: string;
  goalIcon?: string;
}

const PATTERN_EXAMPLES: Record<PatternVariantId, PatternExample> = {
  number: {
    id: "number",
    label: "🔢 Pola Angka",
    title: "Sambung Jembatan!",
    hint: "Amati selisih tiap batu: 2, 4, 6, ?, 10",
    sequence: [2, 4, 6, null, 10],
    answer: 8,
    choices: [7, 8, 9],
    stepClue: "+2",
    goalIcon: "🏁",
  },
  shape: {
    id: "shape",
    label: "🔺 Pola Bentuk",
    title: "Lengkapi Pola Bentuk!",
    hint: "Perhatikan urutannya: 🔺, 🔵, 🔺, ?, 🔺",
    sequence: ["🔺", "🔵", "🔺", null, "🔺"],
    answer: "🔵",
    choices: ["🔵", "🟩", "⭐"],
    goalIcon: "🏆",
  },
};

const TABS: { id: PreviewTab; label: string; icon: string }[] = [
  { id: "balance", label: "Timbangan", icon: "⚖️" },
  { id: "pattern", label: "Jembatan", icon: "🌉" },
  { id: "target", label: "Target", icon: "🎯" },
  { id: "modals", label: "UI & Modal", icon: "🎨" },
];

export default function ComponentsPreviewPage() {
  const audio = useGameAudio();
  const attempt = useLevelAttempt();
  const { totalStars } = useLocalProgress();

  const [activeTab, setActiveTab] = useState<PreviewTab>("balance");
  const [currentStep, setCurrentStep] = useState(2);
  const [isPaidUnlocked, setIsPaidUnlocked] = useState(false);

  // Interactive board preview states
  const [balanceChoice, setBalanceChoice] = useState<number | null>(null);
  const [patternVariant, setPatternVariant] =
    useState<PatternVariantId>("number");
  const [patternChoice, setPatternChoice] = useState<PatternToken | null>(null);
  const [targetVariant, setTargetVariant] = useState<TargetVariantId>("free");
  const [targetSelected, setTargetSelected] = useState<number[]>([]);

  const activePattern = PATTERN_EXAMPLES[patternVariant];
  const isPatternSolved = patternChoice === activePattern.answer;
  const isPatternWrong =
    patternChoice !== null && patternChoice !== activePattern.answer;

  const activeTarget = TARGET_EXAMPLES[targetVariant];
  const { isSolved: isTargetSolved, isWrong: isTargetWrong } =
    evaluateTargetSelection(activeTarget, targetSelected);

  // Modal preview states
  const [openModal, setOpenModal] = useState<
    "win" | "gate" | "paywall" | "install" | null
  >(null);

  const resetBoards = () => {
    attempt.reset();
    setBalanceChoice(null);
    setPatternChoice(null);
    setTargetSelected([]);
  };

  const replay = () => {
    audio.playTap();
    setOpenModal(null);
    resetBoards();
  };

  const starsEarned = openModal === "win" ? 3 : attempt.starsEarned;

  const toggleTargetIndex = (idx: number) => {
    if (isTargetSolved) return;
    const isRemoving = targetSelected.includes(idx);
    const next = isRemoving
      ? targetSelected.filter((item) => item !== idx)
      : [...targetSelected, idx];
    setTargetSelected(next);

    const result = evaluateTargetSelection(activeTarget, next);
    if (result.isSolved) {
      attempt.finish(300);
    } else if (!isRemoving && result.isWrong) {
      attempt.recordMistake();
    } else {
      audio.playTap();
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-5 sm:py-8">
      <main className="flex w-full max-w-md flex-col gap-4">
        <GameHud
          stars={totalStars}
          isMuted={audio.isMuted}
          onToggleMute={audio.toggleMute}
          onOpenInstallGuide={() => {
            audio.playTap();
            setOpenModal("install");
          }}
        />

        {/* Adventure Level Trail */}
        <LevelStepper
          levels={SAMPLE_STEPS}
          currentLevel={currentStep}
          isPaidUnlocked={isPaidUnlocked}
          onSelectLevel={(lvl, isLocked) => {
            audio.playTap();
            if (isLocked) {
              setOpenModal("gate");
            } else {
              if (lvl !== currentStep) resetBoards();
              setCurrentStep(lvl);
            }
          }}
        />

        {/* Mode Switcher Bar */}
        <div
          role="tablist"
          aria-label="Pilih mode pratinjau"
          className="grid grid-cols-4 gap-1.5 rounded-2xl border-2 border-white bg-white/80 p-1.5 shadow-xs backdrop-blur-xs"
        >
          {TABS.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  audio.playTap();
                  if (!isSelected) resetBoards();
                  setActiveTab(tab.id);
                }}
                className={[
                  "font-display flex cursor-pointer flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-bold transition-all",
                  isSelected
                    ? "bg-[var(--primary)] text-white shadow-[0_3px_0_var(--primary-dark)]"
                    : "text-[var(--muted)] hover:bg-slate-100",
                ].join(" ")}
              >
                <span aria-hidden="true" className="text-base leading-tight">
                  <GameAssetIcon token={tab.icon} className="size-4" />
                </span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Stage */}
        {activeTab === "balance" ? (
          <GameStageCard
            levelTag={`LEVEL ${currentStep} • TIMBANGAN AJAIB`}
            title="Seimbangkan Timbangan!"
            hint={BALANCE_LEVEL.hint}
            tagTone="indigo"
            mascotPose={
              balanceChoice === null
                ? "berpikir"
                : balanceChoice === BALANCE_ANSWER ? "merayakan" : "kaget"
            }
          >
            <BalanceScaleBoard
              leftBlocks={BALANCE_LEVEL.left}
              rightFixedBlocks={BALANCE_LEVEL.rightFixed}
              placedValue={balanceChoice}
              choices={BALANCE_LEVEL.choices}
              onPlaceChoice={(val) => {
                if (balanceChoice === BALANCE_ANSWER) return;
                setBalanceChoice(val);
                if (val === BALANCE_ANSWER) {
                  attempt.finish(420);
                } else {
                  attempt.recordMistake();
                }
              }}
              onRemovePlaced={() => {
                if (balanceChoice === BALANCE_ANSWER) return;
                audio.playRemove();
                setBalanceChoice(null);
              }}
            />
          </GameStageCard>
        ) : null}

        {activeTab === "pattern" ? (
          <GameStageCard
            levelTag={`LEVEL ${currentStep} • JEMBATAN POLA`}
            title={activePattern.title}
            hint={activePattern.hint}
            tagTone="amber"
          >
            <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-amber-200 bg-amber-50 p-1">
              {(["number", "shape"] as const).map((variantId) => {
                const example = PATTERN_EXAMPLES[variantId];
                const isSelected = patternVariant === variantId;
                return (
                  <button
                    key={variantId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      audio.playTap();
                      if (isSelected) return;
                      resetBoards();
                      setPatternVariant(variantId);
                    }}
                    className={[
                      "font-display cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all",
                      isSelected
                        ? "bg-amber-400 text-[var(--accent-ink)] shadow-[0_2px_0_var(--accent-deep)]"
                        : "text-[var(--muted)] hover:bg-white/80",
                    ].join(" ")}
                  >
                    {example.label}
                  </button>
                );
              })}
            </div>

            <PatternBridgeBoard
              sequence={activePattern.sequence}
              placedValue={patternChoice}
              choices={activePattern.choices}
              isSolved={isPatternSolved}
              isWrong={isPatternWrong}
              stepClue={activePattern.stepClue}
              goalIcon={activePattern.goalIcon}
              onPlaceChoice={(val) => {
                if (isPatternSolved) return;
                setPatternChoice(val);
                if (val === activePattern.answer) {
                  attempt.finish(320);
                } else {
                  attempt.recordMistake();
                }
              }}
              onRemovePlaced={() => {
                if (isPatternSolved) return;
                audio.playRemove();
                setPatternChoice(null);
              }}
            />
          </GameStageCard>
        ) : null}

        {activeTab === "target" ? (
          <GameStageCard
            levelTag={`LEVEL ${currentStep} • TARGET ANGKA`}
            title={activeTarget.title}
            hint={activeTarget.hint}
            tagTone="emerald"
            mascotPose={
              isTargetSolved
                ? "merayakan"
                : isTargetWrong
                  ? "kaget"
                  : "berpikir"
            }
          >
            <div className="mb-3 grid grid-cols-2 gap-1.5 rounded-2xl border-2 border-emerald-200 bg-emerald-50 p-1">
              {(["free", "exact3"] as const).map((variantId) => {
                const example = TARGET_EXAMPLES[variantId];
                const isSelected = targetVariant === variantId;
                return (
                  <button
                    key={variantId}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => {
                      audio.playTap();
                      if (isSelected) return;
                      resetBoards();
                      setTargetVariant(variantId);
                    }}
                    className={[
                      "font-display cursor-pointer rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all",
                      isSelected
                        ? "bg-emerald-600 text-white shadow-[0_2px_0_var(--success-dark)]"
                        : "text-[var(--muted)] hover:bg-white/80",
                    ].join(" ")}
                  >
                    {example.label}
                  </button>
                );
              })}
            </div>

            <TargetNumberBoard
              target={activeTarget.target}
              pool={activeTarget.pool}
              selectedIndices={targetSelected}
              requiredCount={activeTarget.requiredCount}
              onToggleIndex={toggleTargetIndex}
              onReset={() => {
                if (isTargetSolved) return;
                audio.playRemove();
                setTargetSelected([]);
              }}
            />
          </GameStageCard>
        ) : null}

        {activeTab === "modals" ? (
          <GameStageCard
            levelTag="DESIGN SYSTEM • PRIMITIF"
            title="Komponen UI & Modal"
            hint="Ketuk tombol di bawah untuk menguji animasi dan suara modal."
            tagTone="indigo"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap justify-center gap-2">
                <BadgePill tone="indigo">Indigo</BadgePill>
                <BadgePill tone="amber" icon={<GameAssetIcon token="⭐" className="size-3.5" />}>
                  Amber
                </BadgePill>
                <BadgePill tone="emerald">Sukses</BadgePill>
                <BadgePill tone="danger">Bahaya</BadgePill>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <NumberTile value={3} variant="blue" size="sm" />
                <NumberTile value={5} variant="coral" size="sm" />
                <NumberTile value={7} variant="amber" size="sm" />
                <NumberTile value={8} variant="emerald" size="sm" />
                <NumberTile variant="empty" size="sm" />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <TactileButton
                  variant="success"
                  size="sm"
                  onClick={() => {
                    audio.playWin();
                    setOpenModal("win");
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GameAssetIcon token="🏆" className="size-4" /> Win Modal
                  </span>
                </TactileButton>
                <TactileButton
                  variant="amber"
                  size="sm"
                  onClick={() => {
                    audio.playTap();
                    setOpenModal("gate");
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GameAssetIcon token="🔒" className="size-4" /> Parental Gate
                  </span>
                </TactileButton>
                <TactileButton
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    audio.playTap();
                    setOpenModal("paywall");
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GameAssetIcon token="💎" className="size-4" /> Paywall
                  </span>
                </TactileButton>
                <TactileButton
                  variant="surface"
                  size="sm"
                  onClick={() => {
                    audio.playTap();
                    setOpenModal("install");
                  }}
                >
                  <span className="inline-flex items-center gap-1.5">
                    <GameAssetIcon token="📲" className="size-4" /> Panduan PWA
                  </span>
                </TactileButton>
              </div>
            </div>
          </GameStageCard>
        ) : null}
      </main>

      <WinModal
        open={attempt.showWin || openModal === "win"}
        onClose={() => {
          attempt.closeWin();
          setOpenModal(null);
        }}
        onNextLevel={replay}
        onReplay={replay}
        starsEarned={starsEarned}
        message="Level contoh selesai!"
      />

      <ParentHandoffModal
        open={openModal === "gate"}
        onClose={() => setOpenModal(null)}
        onContinue={() => {
          audio.playTap();
          setOpenModal("paywall");
        }}
      />

      <PaywallModal
        open={openModal === "paywall"}
        onClose={() => setOpenModal(null)}
        onCheckout={() => {
          audio.playWin();
          setIsPaidUnlocked(true);
          setOpenModal(null);
        }}
        helperNote="*Mode pratinjau: klik tombol di atas untuk simulasi membuka gembok level."
      />

      <InstallGuideModal
        open={openModal === "install"}
        onClose={() => setOpenModal(null)}
      />
    </div>
  );
}
