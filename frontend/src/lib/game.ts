export const GAME_SECONDS = 10;

export type GameState = {
  status: "idle" | "loading" | "playing" | "finished";
  word: string;
  typed: string;
  score: number;
  misses: number;
  timeLeft: number;
  best: number;
  isNewBest: boolean;
};

export type GameAction =
  | { type: "load" }
  | { type: "start"; word: string }
  | { type: "key"; char: string }
  | { type: "next"; word: string }
  | { type: "tick"; timeLeft: number }
  | { type: "reset" }
  | { type: "restoreBest"; best: number };

export const initialState: GameState = {
  status: "idle",
  word: "",
  typed: "",
  score: 0,
  misses: 0,
  timeLeft: GAME_SECONDS,
  best: 0,
  isNewBest: false,
};

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "load":
      return { ...initialState, best: state.best, status: "loading" };

    case "start":
      return state.status === "loading" ? { ...state, status: "playing", word: action.word } : state;

    case "key": {
      // A completed word is waiting for its replacement: ignore keys until it arrives.
      if (state.status !== "playing" || state.typed === state.word) return state;
      // Only the correct next character moves the word forward.
      if (state.word[state.typed.length] !== action.char.toLowerCase()) {
        return { ...state, misses: state.misses + 1 };
      }
      const typed = state.word.slice(0, state.typed.length + 1);
      return { ...state, typed, score: state.score + (typed === state.word ? 1 : 0) };
    }

    case "next":
      return state.status === "playing" ? { ...state, word: action.word, typed: "" } : state;

    case "tick":
      if (state.status !== "playing") return state;
      if (action.timeLeft > 0) return { ...state, timeLeft: action.timeLeft };
      return {
        ...state,
        status: "finished",
        timeLeft: 0,
        best: Math.max(state.best, state.score),
        isNewBest: state.score > state.best,
      };

    case "reset":
      return { ...initialState, best: state.best };

    case "restoreBest":
      return { ...state, best: Math.max(state.best, action.best) };
  }
}

export function resultMessage({ score, best, isNewBest }: GameState): string {
  return isNewBest ? "ベスト更新！おめでとう。" : `ベスト更新まであと${best - score + 1}単語。`;
}
