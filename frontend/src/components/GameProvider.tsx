"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { GAME_SECONDS, gameReducer, initialState, type GameState } from "@/lib/game";
import { createWordSource } from "@/lib/words";

const BEST_KEY = "type10-best";

type GameContextValue = {
  state: GameState;
  isOffline: boolean;
  start: () => void;
  reset: () => void;
  pressKey: (char: string) => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export function useGame(): GameContextValue {
  const value = useContext(GameContext);
  if (!value) throw new Error("useGame must be used inside GameProvider");
  return value;
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, initialState);
  const [isOffline, setIsOffline] = useState(false);

  // Bumped on every start and reset, so late responses from an older game are dropped.
  const session = useRef(0);
  const getWord = useRef<(previous: string) => Promise<string>>(null);
  const upcoming = useRef<Promise<string>>(null);

  const { status, word, typed, best } = state;

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(BEST_KEY));
      if (Number.isInteger(saved) && saved > 0) dispatch({ type: "restoreBest", best: saved });
    } catch {
      // Storage can be blocked. The best score then lasts until the page is closed.
    }
  }, []);

  useEffect(() => {
    if (best === 0) return;
    try {
      localStorage.setItem(BEST_KEY, String(best));
    } catch {
      // See above.
    }
  }, [best]);

  const start = useCallback(async () => {
    const id = ++session.current;
    setIsOffline(false);
    dispatch({ type: "load" });

    const source = createWordSource(() => {
      if (session.current === id) setIsOffline(true);
    });
    const first = await source("");
    if (session.current !== id) return;

    getWord.current = source;
    upcoming.current = source(first);
    dispatch({ type: "start", word: first });
  }, []);

  const reset = useCallback(() => {
    session.current++;
    setIsOffline(false);
    dispatch({ type: "reset" });
  }, []);

  const pressKey = useCallback((char: string) => dispatch({ type: "key", char }), []);

  // Word completed: show the prefetched one and fetch another behind it.
  const isWordDone = status === "playing" && typed === word;
  useEffect(() => {
    if (!isWordDone) return;
    const id = session.current;
    void upcoming.current?.then((next) => {
      if (session.current !== id) return;
      upcoming.current = getWord.current?.(next) ?? null;
      dispatch({ type: "next", word: next });
    });
  }, [isWordDone]);

  // Measured against a deadline, because intervals drift and are throttled in background tabs.
  useEffect(() => {
    if (status !== "playing") return;
    const deadline = performance.now() + GAME_SECONDS * 1000;
    const timer = setInterval(() => {
      const timeLeft = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
      dispatch({ type: "tick", timeLeft });
    }, 100);
    return () => clearInterval(timer);
  }, [status]);

  const value = useMemo(
    () => ({ state, isOffline, start, reset, pressKey }),
    [state, isOffline, start, reset, pressKey],
  );
  return <GameContext value={value}>{children}</GameContext>;
}
