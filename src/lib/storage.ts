import type { Game } from './rules';

// The key and shape match the original single-file app, so its saved games still open.
const KEY = 'farkle-scorecard-v1';

export interface Saved {
  S: Game;
  /** Earlier versions of the game, for Undo. */
  past: Game[];
  /** Points and player name typed but not submitted yet. */
  pts: string;
  name: string;
}

export function parseSaved(json: string | null): Saved | null {
  try {
    const data = JSON.parse(json ?? 'null') as Partial<Saved> | null;
    if (!data?.S?.players || !data.S.turns) return null;
    // Games saved before the minimum existed have no `min`.
    const upgrade = (game: Game): Game => ({ ...game, min: game.min ?? 350 });
    return {
      S: upgrade(data.S),
      past: (data.past ?? []).map(upgrade),
      pts: data.pts ?? '',
      name: data.name ?? '',
    };
  } catch {
    return null;
  }
}

export function load(): Saved | null {
  try {
    return parseSaved(localStorage.getItem(KEY));
  } catch {
    return null; // storage is blocked
  }
}

export function save(data: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage is blocked or full. The game still works until the page closes.
  }
}
