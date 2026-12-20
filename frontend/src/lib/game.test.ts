import { describe, expect, it } from "vitest";
import { gameReducer, initialState, resultMessage, type GameState } from "./game";

const playing: GameState = { ...initialState, status: "playing", word: "fig" };
const type = (state: GameState, text: string) =>
  [...text].reduce((current, char) => gameReducer(current, { type: "key", char }), state);

describe("gameReducer", () => {
  it("advances on correct characters only", () => {
    const state = type(playing, "fxi");
    expect(state).toMatchObject({ typed: "fi", score: 0, misses: 1 });
  });

  it("accepts upper case", () => {
    expect(type(playing, "FIG").score).toBe(1);
  });

  it("scores a finished word once and waits for the next one", () => {
    const state = type(playing, "figg");
    expect(state).toMatchObject({ typed: "fig", score: 1, misses: 0 });
    expect(gameReducer(state, { type: "next", word: "date" })).toMatchObject({ word: "date", typed: "" });
  });

  it("ignores keys and words when not playing", () => {
    expect(type(initialState, "a")).toBe(initialState);
    expect(gameReducer(initialState, { type: "start", word: "fig" })).toBe(initialState);
  });

  it("ends at zero and records a new best", () => {
    const end = gameReducer({ ...playing, score: 5, best: 3 }, { type: "tick", timeLeft: 0 });
    expect(end).toMatchObject({ status: "finished", best: 5, isNewBest: true });
    expect(resultMessage(end)).toContain("ベスト更新！");
  });

  it("reports the distance to a new best", () => {
    const end = gameReducer({ ...playing, score: 3, best: 5 }, { type: "tick", timeLeft: 0 });
    expect(resultMessage(end)).toBe("ベスト更新まであと3単語。");
  });

  it("keeps the best score across resets", () => {
    expect(gameReducer({ ...playing, best: 7 }, { type: "reset" })).toEqual({ ...initialState, best: 7 });
  });
});
