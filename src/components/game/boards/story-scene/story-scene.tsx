"use client";

import { useEffect, useRef, useState } from "react";
import { GameAssetIcon } from "@/components/game/assets";
import { useGameAudio } from "@/components/game/game-audio-provider";
import type { StoryLevel } from "@/data/logic-levels";
import { getStoryCardNarration } from "@/lib/narration";
import { isStoryDrawn } from "@/lib/story-art";
import { judgeStory, storyPuzzle } from "@/lib/story-rules";
import { SceneFrame, SceneKiko, SceneSign, type SceneProps } from "../scene";
import { StoryPicture } from "./story-picture";
import styles from "./story-scene.module.css";

const WRONG_MS = 1600;
/** A page of the finished story without a voice, and the breath after one that is read aloud. */
const SILENT_PAGE_MS = 1000;
const BREATH_MS = 250;
const MAGNET = 34;

/**
 * A picture book. A tap reads a card aloud, and dragging puts it on a page.
 * Without dragging: tap a card, then tap a page. The finished story is read from the first page to the last.
 */
export function StoryScene({ level, phase, starsEarned, onNext, onMove, onMistake, onSolve }: SceneProps<StoryLevel>) {
  const { isMuted, loadNarration, playNarration, stopNarration } = useGameAudio();
  const [puzzle] = useState(() => storyPuzzle(level));
  const [slots, setSlots] = useState<(string | null)[]>(() => Array(puzzle.needed).fill(null));
  const [locked, setLocked] = useState<boolean[]>(() => Array(puzzle.needed).fill(false));
  const [wrong, setWrong] = useState<readonly string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const [told, setTold] = useState<number | null>(null);
  const [message, setMessage] = useState(puzzle.texts.start);
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lengths = useRef(new Map<string, number>());

  const active = phase === "playing" && told === null;
  const isSingle = puzzle.needed === 1;
  const isFull = !isSingle && slots.every((id) => id !== null);
  const story = isStoryDrawn(level) ? level.artId : undefined;
  const openPages = puzzle.pages.flatMap(({ text }, index) => text === undefined ? [index] : []);
  const textOf = (id: string) => puzzle.choices.find((choice) => choice.id === id)!.text;
  /** The finished story as the child made it. The card in the basket is not read. */
  const taleOf = (cards: readonly (string | null)[]) => puzzle.tale?.map((text) => ({ text, page: null as number | null })) ??
    puzzle.pages.flatMap(({ text, basket }, page) => basket ? [] : [{ page: page as number | null, text: text ?? textOf(cards[openPages.indexOf(page)]!) }]);

  // Cards answer a tap at once, and the reading at the end knows how long each page takes.
  useEffect(() => {
    let gone = false;
    const texts = new Set([...puzzle.choices.map(({ text }) => text), ...puzzle.pages.flatMap(({ text }) => text ?? []), ...(puzzle.tale ?? [])]);
    for (const text of texts) {
      void loadNarration(getStoryCardNarration(text)).then((length) => {
        if (!gone) lengths.current.set(text, length);
      });
    }
    return () => { gone = true; };
  }, [loadNarration, puzzle]);

  useEffect(() => () => {
    clearTimeout(timer.current);
    stopNarration();
  }, [stopNarration]);

  const speak = (text: string) => playNarration(getStoryCardNarration(text), true);

  function tap(id: string, movable: boolean) {
    if (!active) return;
    speak(textOf(id));
    setHeard(id);
    setSelected(movable ? id : null);
    if (movable && !isFull) setMessage(puzzle.layout === "basket" ? "Kartu ini salah? Geser ke keranjang." : "Sekarang geser ke halamannya.");
  }

  function tell(cards: readonly (string | null)[], page: number) {
    clearTimeout(timer.current);
    const tale = taleOf(cards);
    if (page >= tale.length) {
      stopNarration();
      onSolve(500);
      return;
    }
    const { text } = tale[page];
    const voice = isMuted ? 0 : lengths.current.get(text);
    setTold(page);
    speak(text);
    timer.current = setTimeout(() => tell(cards, page + 1), voice ? voice + BREATH_MS : SILENT_PAGE_MS);
  }

  function check(next: readonly (string | null)[]) {
    const right = judgeStory(puzzle, next, locked);
    setSelected(null);
    stopNarration();
    if (right.every(Boolean)) {
      setLocked(right);
      setMessage(puzzle.texts.done);
      tell(next, 0);
      return;
    }
    setLocked(right);
    setWrong(next.filter((id, index): id is string => id !== null && !right[index]));
    setMessage(puzzle.texts.wrong);
    onMistake(WRONG_MS, () => {
      setWrong([]);
      setHeard(null);
      setSlots(next.map((id, index) => right[index] ? id : null));
    });
  }

  function put(id: string, index: number, byKeyboard = false) {
    if (!active || locked[index] || slots[index] === id) return;
    const from = slots.indexOf(id);
    const next = [...slots];
    if (from >= 0) next[from] = slots[index];
    next[index] = id;
    setSlots(next);
    setSelected(null);
    onMove();
    // The pressed page is gone, so the focus moves to the card that lies there now.
    if (byKeyboard) focus(`story-${id}`);
    if (isSingle) check(next);
    else setMessage(next.every((item) => item !== null) ? "Dengarkan lagi, lalu ketuk Periksa." : `Halaman ${index + 1} terisi. Lanjutkan!`);
  }

  function takeBack(id: string, byKeyboard = false) {
    if (!active || !slots.includes(id)) return;
    setSlots(slots.map((item) => item === id ? null : item));
    setSelected(null);
    setMessage(puzzle.texts.start);
    onMove();
    if (byKeyboard) focus(`story-${id}`);
  }

  const focus = (target: string) => requestAnimationFrame(() => {
    root.current?.querySelector<HTMLElement>(`[data-kiko-target="${target}"]`)?.focus({ preventScroll: true });
  });

  function openPage(index: number, byKeyboard: boolean) {
    if (!active) return;
    if (selected === null) setMessage("Pilih kartunya dulu, lalu ketuk halaman.");
    else put(selected, index, byKeyboard);
  }

  /** A card the child can hear and move. Cards that were checked and right can only be heard. */
  function card(id: string, small: boolean, movable = true) {
    const text = textOf(id);
    return (
      <button
        type="button"
        className={styles.face}
        data-kiko-target={`story-${id}`}
        data-puzzle-drag={active && movable ? id : undefined}
        aria-pressed={selected === id}
        aria-disabled={!active}
        onClick={() => tap(id, movable)}
      >
        <span className={styles.art}><StoryPicture story={story} text={text} /></span>
        <span className={small ? "sr-only" : styles.text} data-long={hasLongWord(text) ? "" : undefined}>{text}</span>
      </button>
    );
  }

  // On a full row the words would get too small. A tap reads them, and the last page read is shown large below the book.
  const small = puzzle.layout === "book" && puzzle.pages.length > 3;
  const telling = told === null ? undefined : taleOf(slots)[told];
  const pages = puzzle.pages.map((page, index) => {
    const slot = openPages.indexOf(index);
    const id = slot < 0 ? null : slots[slot];
    const name = page.label ?? `Halaman ${index + 1}`;
    const isRight = slot >= 0 && locked[slot] && id !== null;
    return (
      <li
        key={index}
        className={styles.page}
        data-puzzle-drop={active && slot >= 0 && !locked[slot] ? slot : undefined}
        data-empty={slot >= 0 && id === null ? "" : undefined}
        data-lifted={id !== null && dragged === id ? "" : undefined}
        data-state={id !== null && wrong.includes(id) ? "wrong" : isRight ? "right" : undefined}
        data-basket={page.basket ? "" : undefined}
        data-role={page.label}
        data-lit={telling?.page === index ? "" : undefined}
      >
        <span aria-hidden="true" className={styles.number}>{page.label ?? index + 1}</span>
        {slot < 0 ? (
          <button type="button" className={styles.face} aria-disabled={!active} onClick={() => active && speak(page.text!)}>
            <span className={styles.art}><StoryPicture story={story} text={page.text!} /></span>
            <span className={small ? "sr-only" : styles.text} data-long={hasLongWord(page.text) ? "" : undefined}>{page.text}</span>
          </button>
        ) : id !== null ? <>{card(id, small, !isRight)}{isRight ? <span className="sr-only">, sudah benar</span> : null}</> : (
          <button
            type="button"
            className={styles.blank}
            data-kiko-target={`slot-${slot}`}
            data-ready={selected !== null && active ? "" : undefined}
            aria-disabled={!active}
            aria-label={`${name}, kosong`}
            onClick={(event) => openPage(slot, event.detail === 0)}
          >
            {page.basket ? <Basket /> : <span aria-hidden="true">{page.label ? "?" : index + 1}</span>}
          </button>
        )}
      </li>
    );
  });

  const shown = telling ? telling.text : isFull ? textOf(heard ?? slots[0]!) : undefined;

  return (
    <SceneFrame
      ref={root}
      world="story"
      className={styles.scene}
      state={{ phase, starsEarned, onNext }}
      stage={{ className: styles.stage }}
      drag={{
        magnet: MAGNET,
        ghostClassName: styles.ghost,
        onDragStart(id) {
          speak(textOf(id));
          setHeard(id);
          setSelected(null);
        },
        onDragPreview: setDragged,
        onDrop(id, target) {
          if (target === "tray") takeBack(id);
          else put(id, Number(target));
        },
        preview: (id) => <span className={styles.art}><StoryPicture story={story} text={textOf(id)} /></span>,
      }}
      controls={
        <div className={styles.hand}>
          <div
            role="group"
            aria-label="Kartu kejadian"
            data-kiko-clue="story-cards"
            data-puzzle-drop={active ? "tray" : undefined}
            data-away={shown === undefined ? undefined : ""}
            className={styles.tray}
            data-count={puzzle.choices.length}
          >
            {puzzle.choices.map(({ id, text }) => slots.includes(id) ? (
              <div key={id} className={styles.home}>
                {selected === id ? (
                  <button type="button" className={styles.back} onClick={(event) => takeBack(id, event.detail === 0)}>Kembalikan ke sini</button>
                ) : null}
              </div>
            ) : (
              <div key={id} className={styles.card} data-lifted={dragged === id ? "" : undefined} data-selected={selected === id ? "" : undefined}>
                {card(id, false)}
                <button type="button" className={styles.speaker} aria-label={`Dengar kartu: ${text}`} disabled={isMuted} aria-disabled={!active} onClick={() => tap(id, true)}>
                  <GameAssetIcon token="🔊" className="size-5" />
                </button>
              </div>
            ))}
          </div>
          {shown === undefined ? null : (
            <div className={styles.reader} data-telling={told !== null ? "" : undefined}>
              <span key={shown} className={styles.big}><StoryPicture story={story} text={shown} /></span>
              <p>{shown}</p>
              {told === null
                ? <button type="button" className={styles.check} data-kiko-target="story-check" aria-disabled={!active} onClick={() => active && check(slots)}>Periksa</button>
                : <button type="button" className={styles.skip} disabled={phase !== "playing"} onClick={() => tell(slots, Infinity)}>Lewati cerita</button>}
            </div>
          )}
        </div>
      }
      status={message}
    >
      <div className={styles.teller}>
        <SceneKiko phase={phase} pose={told === null ? undefined : "merayakan"} size={92} className={styles.kiko} />
        {puzzle.signs.length ? <SceneSign className={styles.bubble}>{puzzle.signs.map((text) => <p key={text}>{text}</p>)}</SceneSign> : null}
      </div>
      <div className={styles.book} data-layout={puzzle.layout}>
        <ol aria-label={puzzle.layout === "basket" ? "Keranjang" : "Urutan ceritamu"} data-kiko-clue="story-slots" className={styles.pages} data-count={puzzle.layout === "pairs" ? `pairs-${puzzle.pages.length / 2}` : puzzle.pages.length}>{pages}</ol>
      </div>
    </SceneFrame>
  );
}

function Basket() {
  return (
    <svg viewBox="0 0 120 84" aria-hidden="true">
      <path d="M26 36C26 2 94 2 94 36" fill="none" stroke="#6B3E12" strokeWidth="9" />
      <path d="M26 36C26 2 94 2 94 36" fill="none" stroke="#D99544" strokeWidth="4" />
      <path d="M12 40H108L98 80H22Z" fill="#E2A255" stroke="#6B3E12" strokeWidth="4" strokeLinejoin="round" />
      <path d="M17 54H104M21 67H100M36 42 40 78M60 42V78M84 42 80 78" fill="none" stroke="#A9682A" strokeWidth="3.5" />
      <rect x="6" y="32" width="108" height="13" rx="6.5" fill="#F4C27A" stroke="#6B3E12" strokeWidth="4" />
    </svg>
  );
}

/** "menggabungkan" does not fit on a narrow card in the normal size. */
const hasLongWord = (text = "") => text.split(/\s+/).some((word) => word.length > 9);
