"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import { machineResult, ruleFits, runChanges, runProgram, sameSignals, sameToy, type MachineCard, type MachineLevel, type MachineTask, type MachineToy } from "@/lib/machine-rules";
import { describeSignals, describeToy } from "@/lib/machine-words";
import { Gear, SceneFrame, SceneKiko, SceneTile, SceneTray, toneAt, type SceneProps } from "../scene";
import { Change, RuleWhen, SIGNALS, Signals, Toy, Traits } from "./machine-parts";
import styles from "./machine-scene.module.css";

const RETRY_MS = 1700;
const RUN_MS = 1700;
/** The toy needs this long to pass one machine. */
const STEP_MS = 650;

type Task<Direction extends MachineTask["direction"]> = Extract<MachineTask, { direction: Direction }>;
type MachineSceneProps = SceneProps<MachineLevel>;
type PartProps<Direction extends MachineTask["direction"]> = MachineSceneProps & { task: Task<Direction> };

/** A machine that follows rules. It always shows what a card or toy really does. */
export function MachineScene(props: MachineSceneProps) {
  const { task } = props.level;
  switch (task.direction) {
    case "predict":
    case "reverse": return <RuleMachine {...props} task={task} />;
    case "change": return <ChangeMachine {...props} task={task} />;
    case "secret": return <SecretMachine {...props} task={task} />;
    case "program": return <ProgramMachine {...props} task={task} />;
  }
}

const isFinished = ({ phase }: MachineSceneProps) => phase === "solved" || phase === "arrived";
const frameState = ({ phase, starsEarned, onNext }: MachineSceneProps) => ({ phase, starsEarned, onNext });

/** Kiko and the signals on top of every machine. */
function Machine({ phase, lights, running, many, children }: { phase: MachineSceneProps["phase"]; lights?: ReactNode; running?: boolean; many?: boolean; children: ReactNode }) {
  return (
    <div className={styles.machine} data-many={many ? "" : undefined} data-running={running ? "" : undefined}>
      <div className={styles.roof}>
        <SceneKiko phase={phase} size={96} className={styles.kiko} />
        {lights}
      </div>
      {children}
    </div>
  );
}

function RuleMachine({ level, task, ...props }: MachineSceneProps & { task: Task<"predict"> | Task<"reverse"> }) {
  const { rules } = level;
  const { phase, onMistake, onSolve } = props;
  const [picked, setPicked] = useState<number | null>(null);
  const playing = phase === "playing";
  const isWrong = phase === "wrong";
  const isDone = phase === "solved" || phase === "arrived";
  const isPredicting = task.direction === "predict";

  // A wrong guess must not give away the answer, but a wrong card may show what it does.
  const card = isPredicting ? task.card : picked === null ? null : task.options[picked];
  const running = card && (isDone || (isWrong && !isPredicting)) ? machineResult(rules, card) : null;
  const signals = [...new Set(["lampu", "bel", ...rules.map(({ signal }) => signal)] as const)];

  function pick(index: number) {
    if (!playing) return;
    setPicked(index);
    const isRight = isPredicting
      ? sameSignals(machineResult(rules, task.card), task.options[index])
      : sameSignals(machineResult(rules, task.options[index]), task.result);
    if (isRight) onSolve(RUN_MS);
    else onMistake(RETRY_MS, () => setPicked(null));
  }

  const option = (index: number) => ({
    className: styles.option,
    state: picked === index ? isWrong ? "wrong" as const : "right" as const : undefined,
    "aria-disabled": !playing,
    onClick: () => pick(index),
  });

  const status = isDone ? "Reaksi mesinnya tepat!"
    : isWrong ? running
      ? `Kartu itu membuat: ${describeSignals(running)}. Coba kartu lain!`
      : "Coba cek lagi satu per satu aturan di panel mesin."
      : isPredicting ? "Apa yang terjadi kalau kartu ini masuk?" : "Kartu mana yang membuat hasil ini?";

  return (
    <SceneFrame
      world="machine"
      state={frameState({ level, ...props })}
      stage={{ className: styles.stage }}
      controls={
        <div role="group" aria-label={isPredicting ? "Pilih hasil mesin" : "Pilih kartu masuk"} className={styles.options} data-many={task.options.length > 4 ? "" : undefined}>
          {isPredicting
            ? task.options.map((reaction, index) => (
              <SceneTile key={index} {...option(index)} data-kiko-target={`reaction-${reaction.join("-")}`}><Signals signals={reaction} /></SceneTile>
            ))
            : task.options.map((item, index) => <SceneTile key={item.id} {...option(index)}><Traits traits={item.traits} /></SceneTile>)}
        </div>
      }
      status={status}
    >
      <Machine
        phase={phase}
        many={rules.length > 2}
        running={running !== null}
        lights={signals.map((signal) => (
          <span key={signal} className={styles.signal} data-signal={signal} data-on={running?.includes(signal) ? "" : undefined} aria-hidden="true">
            <GameAssetIcon token={SIGNALS[signal].icon} className="size-full" />
          </span>
        ))}
      >
        <section data-kiko-clue="machine-rule" aria-labelledby="machine-rules" className={styles.panel}>
          <h2 id="machine-rules"><GameAssetIcon token="⚙️" className="size-6" /> Panel Aturan Mesin</h2>
          <ul>
            {rules.map((rule, index) => (
              <li key={index}>
                <RuleWhen rule={rule} />
                <span className={styles.then}>
                  <span aria-hidden="true">→</span><span className="sr-only">maka </span>
                  <GameAssetIcon token={SIGNALS[rule.signal].icon} className="size-6" />
                  <span>{SIGNALS[rule.signal].label.split(" ")[0]}<span className={styles.verb}> {SIGNALS[rule.signal].label.split(" ")[1]}</span></span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className={styles.belt}>
          <Gear className={styles.gear} />
          <div data-kiko-clue="machine-input" className={styles.flow}>
            <div className={styles.slot} data-label="Masuk" data-filled={card ? "" : undefined}>{card ? <Traits traits={card.traits} /> : "?"}</div>
            <span aria-hidden="true" className={styles.arrow}>→</span>
            <div className={styles.slot} data-label="Hasil" data-filled={!isPredicting || running ? "" : undefined}>
              {!isPredicting ? <Signals signals={task.result} /> : running ? <Signals signals={running} /> : "?"}
            </div>
          </div>
          <Gear className={styles.gear} />
        </div>
      </Machine>
    </SceneFrame>
  );
}

/** Counts up while a toy moves from machine to machine. Without motion it is there at once. */
function useRun(steps: number) {
  const [step, setStep] = useState<number | null>(null);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  useEffect(() => () => clearInterval(timer.current), []);
  return {
    step,
    /** Gives back how long the run takes. */
    start() {
      clearInterval(timer.current);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        setStep(steps);
        return 0;
      }
      let now = 0;
      setStep(0);
      timer.current = setInterval(() => {
        now++;
        setStep(now);
        if (now >= steps) clearInterval(timer.current);
      }, STEP_MS);
      return steps * STEP_MS;
    },
    stop() {
      clearInterval(timer.current);
      setStep(null);
    },
  };
}

function ToySlot({ label, toy, goal }: { label: string; toy: MachineToy | null; goal?: boolean }) {
  return <div className={styles.slot} data-label={label} data-goal={goal ? "" : undefined} data-filled={toy ? "" : undefined}>{toy ? <Toy toy={toy} sized /> : "?"}</div>;
}

/** Small machines in a row. What leaves one goes into the next. */
function ChangeMachine({ level, task, ...props }: PartProps<"change">) {
  const { phase, onMistake, onSolve } = props;
  const { toy, steps, options } = task;
  const [picked, setPicked] = useState<number | null>(null);
  const run = useRun(steps.length);
  const toys = runChanges(toy, steps);
  const playing = phase === "playing";
  const isDone = isFinished({ level, ...props });

  function pick(index: number) {
    if (!playing) return;
    setPicked(index);
    if (sameToy(options[index], toys.at(-1)!)) onSolve(run.start() + 900);
    else onMistake(RETRY_MS, () => setPicked(null));
  }

  return (
    <SceneFrame
      world="machine"
      state={frameState({ level, ...props })}
      stage={{ className: styles.stage }}
      controls={
        <div role="group" aria-label="Pilih hasil mesin" className={styles.options} data-many={options.length > 4 ? "" : undefined}>
          {options.map((option, index) => (
            <SceneTile key={index} className={styles.option} state={picked === index ? phase === "wrong" ? "wrong" : "right" : undefined} aria-disabled={!playing} onClick={() => pick(index)}>
              <Toy toy={option} sized />
            </SceneTile>
          ))}
        </div>
      }
      status={isDone ? `Tepat! Hasilnya ${describeToy(toys.at(-1)!)}.` : phase === "wrong" ? "Belum pas. Ikuti mesinnya satu per satu." : steps.length > 1 ? "Apa yang keluar dari mesin terakhir?" : "Apa yang keluar dari mesin ini?"}
    >
      <Machine phase={phase} running={isDone}>
        <ol aria-label="Urutan mesin" className={styles.line} data-many={steps.length > 2 ? "" : undefined}>
          {steps.map((change, index) => {
            const isPassed = run.step !== null && run.step > index;
            return (
              <li key={index} data-on={run.step === index + 1 ? "" : undefined}>
                <span aria-hidden="true" className={styles.number}>{index + 1}</span>
                <Change change={change} />
                {/* What comes out in between shows up after the answer. */}
                <span className={styles.between}>{isPassed && index < steps.length - 1 ? <Toy toy={toys[index + 1]} /> : null}</span>
              </li>
            );
          })}
        </ol>
        <div className={styles.belt}>
          <Gear className={styles.gear} />
          <div className={styles.flow}>
            <ToySlot label="Masuk" toy={toy} />
            <span aria-hidden="true" className={styles.arrow}>→</span>
            <ToySlot label="Hasil" toy={isDone && run.step === steps.length ? toys.at(-1)! : null} />
          </div>
          <Gear className={styles.gear} />
        </div>
      </Machine>
    </SceneFrame>
  );
}

/** The rule is hidden. Cards that are tried show whether the lamp goes on. */
function SecretMachine({ level, task, ...props }: PartProps<"secret">) {
  const { phase, onMove, onMistake, onSolve } = props;
  const { tests, guesses, secret, tries = tests.length } = task;
  const [tried, setTried] = useState<readonly number[]>([]);
  const [picked, setPicked] = useState<number | null>(null);
  const playing = phase === "playing";
  const isDone = isFinished({ level, ...props });
  const left = tries - tried.length;
  const last = tried.at(-1);
  const isOn = (card: MachineCard) => ruleFits(guesses[secret], card);
  const name = (card: MachineCard) => card.traits.join(" dan ");
  const [message, setMessage] = useState("Coba kartunya, lalu tebak aturan rahasianya.");

  function feed(index: number) {
    if (!playing || tried.includes(index)) return;
    if (left === 0) {
      setMessage("Percobaannya habis. Sekarang tebak aturannya!");
      return;
    }
    onMove();
    setTried([...tried, index]);
    setMessage(`Kartu ${name(tests[index])}: lampu ${isOn(tests[index]) ? "menyala!" : "tetap mati."}`);
  }

  function guess(index: number) {
    if (!playing) return;
    if (tried.length === 0) {
      setMessage("Masukkan kartu dulu supaya kamu punya bukti.");
      return;
    }
    setPicked(index);
    if (index === secret) {
      setMessage("Betul! Itu aturan rahasianya.");
      onSolve(RUN_MS);
      return;
    }
    setMessage("Belum cocok. Bandingkan lagi dengan kartu yang dicoba.");
    onMistake(RETRY_MS, () => {
      setPicked(null);
      if (left === 0) setTried([]);
    });
  }

  return (
    <SceneFrame
      world="machine"
      state={frameState({ level, ...props })}
      stage={{ className: styles.stage }}
      controls={
        <div role="group" aria-label="Tebak aturan rahasia" className={styles.guesses}>
          {guesses.map((rule, index) => (
            <SceneTile key={index} className={styles.guess} state={picked === index ? phase === "wrong" ? "wrong" : "right" : undefined} aria-disabled={!playing} onClick={() => guess(index)}>
              <RuleWhen rule={rule} />
            </SceneTile>
          ))}
        </div>
      }
      status={message}
    >
      <Machine
        phase={phase}
        running={isDone}
        lights={(
          <span className={styles.signal} data-signal="lampu" data-on={isDone || (last !== undefined && isOn(tests[last])) ? "" : undefined} aria-hidden="true">
            <GameAssetIcon token="💡" className="size-full" />
          </span>
        )}
      >
        <section aria-labelledby="machine-secret" className={styles.panel}>
          <h2 id="machine-secret"><GameAssetIcon token={isDone ? "⚙️" : "🔒"} className="size-6" /> {isDone ? "Aturannya terbuka!" : "Kapan lampunya menyala?"}</h2>
          <p className={styles.tries}>{left > 0 ? `Boleh coba ${left} kartu lagi` : "Percobaan habis, ayo tebak!"}</p>
        </section>
        <div role="group" aria-label="Kartu percobaan" className={styles.tests} data-many={tests.length > 4 ? "" : undefined}>
          {tests.map((card, index) => {
            const wasTried = tried.includes(index);
            return (
              <SceneTile
                key={card.id}
                className={styles.test}
                aria-disabled={!playing || wasTried || left === 0}
                data-result={wasTried ? isOn(card) ? "on" : "off" : undefined}
                onClick={() => feed(index)}
              >
                <Traits traits={card.traits} />
                {wasTried ? <span className={styles.proof}><GameAssetIcon token="💡" className="size-5" />{isOn(card) ? "Nyala" : "Mati"}</span> : null}
              </SceneTile>
            );
          })}
        </div>
      </Machine>
    </SceneFrame>
  );
}

/** The child builds the row of machines and lets the toy run through it. */
function ProgramMachine({ level, task, ...props }: PartProps<"program">) {
  const { phase, onMove, onMistake, onSolve } = props;
  const { toy, goal, blocks, slots } = task;
  const [order, setOrder] = useState<readonly (number | null)[]>(() => Array<null>(slots).fill(null));
  const [message, setMessage] = useState(`Susun ${slots} blok, lalu jalankan mesinnya.`);
  const run = useRun(slots);
  const playing = phase === "playing";
  const isDone = isFinished({ level, ...props });
  const program = order.filter((block) => block !== null);
  const isFull = program.length === slots;
  const toys = runProgram(task, program);
  const isRunning = run.step !== null;

  function place(block: number) {
    if (!playing) return;
    const at = order.indexOf(block) >= 0 ? order.indexOf(block) : order.indexOf(null);
    if (at < 0) {
      setMessage("Tempatnya penuh. Ketuk blok di mesin untuk melepasnya.");
      return;
    }
    onMove();
    setOrder(order.map((value, index) => index !== at ? value : value === block ? null : block));
    setMessage(program.length + 1 === slots && order[at] === null ? "Mesinnya siap. Ayo jalankan!" : `Susun ${slots} blok, lalu jalankan mesinnya.`);
  }

  function start() {
    if (!playing) return;
    if (!isFull) {
      setMessage("Isi dulu semua tempat yang kosong.");
      return;
    }
    const time = run.start();
    const end = toys.at(-1)!;
    if (sameToy(end, goal)) {
      setMessage("Mesinnya berjalan seperti maumu!");
      onSolve(time + 1000);
      return;
    }
    setMessage(`Yang keluar ${describeToy(end)}. Ubah urutan atau bloknya!`);
    onMistake(time + RETRY_MS, run.stop);
  }

  return (
    <SceneFrame
      world="machine"
      state={frameState({ level, ...props })}
      stage={{ className: styles.stage }}
      controls={
        <div className={styles.kit}>
          <div role="group" aria-label="Blok perintah" className={styles.blocks}>
            {blocks.map((block, index) => (
              <SceneTile key={index} tone={toneAt(index)} className={styles.block} dim={order.includes(index)} aria-pressed={order.includes(index)} aria-disabled={!playing} onClick={() => place(index)}>
                <Change change={block} />
              </SceneTile>
            ))}
          </div>
          <SceneTray>
            <SceneTile tone="green" className={styles.start} dim={!isFull} aria-disabled={!playing} onClick={start}>Jalankan ▶</SceneTile>
          </SceneTray>
        </div>
      }
      status={message}
    >
      <Machine phase={phase} running={isRunning}>
        <ol aria-label="Program mesin" className={styles.line} data-program="" data-many={slots > 2 ? "" : undefined}>
          {order.map((block, index) => (
            <li key={index} data-on={run.step === index + 1 ? "" : undefined} data-empty={block === null ? "" : undefined}>
              <span aria-hidden="true" className={styles.number}>{index + 1}</span>
              {block === null ? <span className={styles.gap}>Kosong</span> : (
                <button type="button" className={styles.placed} aria-disabled={!playing} onClick={() => place(block)}>
                  <span className="sr-only">Lepas dari tempat {index + 1}: </span><Change change={blocks[block]} />
                </button>
              )}
              <span className={styles.between}>{isRunning && run.step! > index && toys[index + 1] ? <Toy toy={toys[index + 1]} /> : null}</span>
            </li>
          ))}
        </ol>
        <div className={styles.belt}>
          <Gear className={styles.gear} />
          <div className={styles.flow}>
            <ToySlot label="Masuk" toy={toy} />
            <span aria-hidden="true" className={styles.arrow}>→</span>
            <ToySlot label={isDone ? "Hasil" : "Harus jadi"} toy={goal} goal />
          </div>
          <Gear className={styles.gear} />
        </div>
      </Machine>
    </SceneFrame>
  );
}
