"use client";

import { useEffect, useRef, useState } from "react";
import { GAME_SECONDS } from "@/lib/game";
import { useGame } from "./GameProvider";

const RADIUS = 86;
const RING_LENGTH = 2 * Math.PI * RADIUS;

export function GameBoard() {
  const { state, isOffline, start, reset, pressKey } = useGame();
  const { status, word, typed, score, misses, timeLeft, best } = state;
  const inputRef = useRef<HTMLInputElement>(null);
  const wordRef = useRef<HTMLParagraphElement>(null);
  const [imeUsed, setImeUsed] = useState(false);

  const isPlaying = status === "playing";
  const isBusy = isPlaying || status === "loading";

  useEffect(() => {
    if (isPlaying) inputRef.current?.focus({ preventScroll: true });
  }, [isPlaying]);

  useEffect(() => {
    if (score > 0) replayAnimation(wordRef.current, "is-pop");
  }, [score]);

  useEffect(() => {
    if (misses > 0) replayAnimation(inputRef.current, "is-miss");
  }, [misses]);

  useEffect(() => {
    inputRef.current?.classList.remove("is-miss");
  }, [typed, status]);

  // The field is only a key catcher: take what was typed, then empty it.
  function takeInput(input: HTMLInputElement) {
    for (const char of input.value) pressKey(char);
    input.value = "";
  }

  let note = "";
  if (imeUsed) note = "日本語入力をオフにして、半角英字で入力してください。";
  else if (isOffline) note = "APIに接続できないため、内蔵の単語で出題しています。";

  return (
    <div className="game reveal" data-active={isPlaying}>
      <div className="ring" data-danger={isPlaying && timeLeft <= 3}>
        <svg width="200" height="200" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r={RADIUS} className="ring__track" />
          <circle
            cx="100"
            cy="100"
            r={RADIUS}
            className="ring__bar"
            style={{
              strokeDasharray: RING_LENGTH,
              strokeDashoffset: RING_LENGTH * (1 - timeLeft / GAME_SECONDS),
            }}
          />
        </svg>
        <div className="ring__label" role="timer">
          <span>{timeLeft}</span>
          <small>残り秒数</small>
        </div>
      </div>

      <div className="game__main">
        <p className="word" ref={wordRef} lang="en">
          <span className="word__done">{typed}</span>
          <span className="word__rest">{word ? word.slice(typed.length) : "ready?"}</span>
          <span className="caret" aria-hidden="true">_</span>
        </p>
        {/* Read out whole words only, not every keystroke. */}
        <p className="visually-hidden" aria-live="assertive" lang="en">{isPlaying ? word : ""}</p>

        <label className="field">
          入力欄
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={!isPlaying}
            placeholder={isBusy ? "" : "「ゲームを開始」を押してね"}
            onInput={(event) => {
              if ((event.nativeEvent as InputEvent).isComposing) return;
              setImeUsed(false);
              takeInput(event.currentTarget);
            }}
            onCompositionStart={() => setImeUsed(true)}
            onCompositionEnd={(event) => {
              event.currentTarget.value = "";
            }}
          />
        </label>
        <p className="field__note" role="status">{note}</p>

        <div className="stats">
          <div className="stat"><p>スコア</p><p className="stat__value" data-testid="score">{score}</p></div>
          <div className="stat"><p>ベスト</p><p className="stat__value accent" data-testid="best">{best}</p></div>
          <button type="button" className="btn btn--primary btn--small" onClick={start} disabled={isBusy}>
            {status === "finished" ? "もう一度" : "ゲームを開始"}
          </button>
          <button type="button" className="btn btn--ghost btn--small" onClick={reset}>リセット</button>
        </div>
      </div>
    </div>
  );
}

function replayAnimation(element: HTMLElement | null, className: string) {
  if (!element) return;
  element.classList.remove(className);
  void element.offsetWidth; // Force a reflow so the animation restarts.
  element.classList.add(className);
}
