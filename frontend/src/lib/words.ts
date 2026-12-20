const FALLBACK_WORDS = [
  "apple", "banana", "cherry", "date", "elderberry", "fig", "grape", "honeydew",
];

function localWord(previous: string): string {
  const candidates = FALLBACK_WORDS.filter((word) => word !== previous);
  return candidates[Math.floor(Math.random() * candidates.length)];
}

/**
 * Creates the word source for one game. If the API fails, the rest of the game
 * uses the built-in list so that a dead backend never stalls the player.
 */
export function createWordSource(onFallback: () => void) {
  let offline = false;

  return async function nextWord(previous: string): Promise<string> {
    if (!offline) {
      try {
        const response = await fetch(`/api/game/getword?previous=${encodeURIComponent(previous)}`, {
          signal: AbortSignal.timeout(2500),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return ((await response.json()) as { word: string }).word;
      } catch {
        offline = true;
        onFallback();
      }
    }
    return localWord(previous);
  };
}
