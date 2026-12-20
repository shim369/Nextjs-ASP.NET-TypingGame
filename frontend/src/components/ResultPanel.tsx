"use client";

import { useEffect, useRef } from "react";
import { resultMessage } from "@/lib/game";
import { useGame } from "./GameProvider";
import { Lottie } from "./Lottie";

export function ResultPanel({ confettiSrc }: { confettiSrc?: string }) {
  const { state, start } = useGame();
  const ref = useRef<HTMLElement>(null);
  const isFinished = state.status === "finished";

  useEffect(() => {
    // No explicit behavior: the CSS scroll-behavior already respects reduced motion.
    if (isFinished) ref.current?.scrollIntoView({ block: "center" });
  }, [isFinished]);

  if (!isFinished) return null;

  function retry() {
    document.getElementById("play")?.scrollIntoView();
    start();
  }

  return (
    <section className="container result-wrap" ref={ref} aria-label="結果">
      <div className="result">
        <Lottie className="lottie--confetti" src={confettiSrc} loop={false} />
        <div className="result__text" role="status">
          <p className="result__label">TIME UP!</p>
          <p className="result__score">{state.score}<small> words</small></p>
          <p>{resultMessage(state)}</p>
        </div>
        <button type="button" className="btn btn--dark" onClick={retry}>もう一度プレイ</button>
      </div>
    </section>
  );
}
