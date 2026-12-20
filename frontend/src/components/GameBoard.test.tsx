import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { GameBoard } from "./GameBoard";
import { GameProvider } from "./GameProvider";
import { ResultPanel } from "./ResultPanel";

const advance = (ms: number) => act(() => vi.advanceTimersByTimeAsync(ms));
const typeText = (text: string) => fireEvent.input(screen.getByRole("textbox"), { target: { value: text } });

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  Element.prototype.scrollIntoView = vi.fn();
  render(<GameProvider><GameBoard /><ResultPanel /></GameProvider>);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("plays a full game with words from the API", async () => {
  const words = ["fig", "date", "grape", "apple"];
  vi.stubGlobal("fetch", vi.fn(async () => Response.json({ word: words.shift() })));

  fireEvent.click(screen.getByText("ゲームを開始"));
  await advance(0);
  typeText("fig");
  await advance(0);
  typeText("date");
  await advance(0);
  expect(screen.getByTestId("score").textContent).toBe("2");

  await advance(10_000);
  expect(screen.getByText("TIME UP!")).toBeTruthy();
  expect(localStorage.getItem("type10-best")).toBe("2");
});

it("falls back to built-in words when the API is down", async () => {
  const fetchMock = vi.fn(async () => new Response(null, { status: 502 }));
  vi.stubGlobal("fetch", fetchMock);

  fireEvent.click(screen.getByText("ゲームを開始"));
  await advance(0);
  expect(screen.getByRole("textbox")).toHaveProperty("disabled", false);
  expect(screen.getByText(/内蔵の単語/)).toBeTruthy();
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

it("does not start if it was reset while the first word was loading", async () => {
  let respond: (response: Response) => void = () => {};
  vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>((resolve) => { respond = resolve; })));

  fireEvent.click(screen.getByText("ゲームを開始"));
  fireEvent.click(screen.getByText("リセット"));
  respond(Response.json({ word: "fig" }));
  await advance(11_000);
  expect(screen.getByText("ready?")).toBeTruthy();
  expect(screen.queryByText("TIME UP!")).toBeNull();
});
