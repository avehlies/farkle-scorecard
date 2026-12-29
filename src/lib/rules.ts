export interface Player {
  id: string;
  name: string;
}

/** One turn: `p` is the player's id, `n` the points scored (0 is a farkle). */
export interface Turn {
  id: string;
  p: string;
  n: number;
}

/** Only turns are stored. Every total is worked out from them by `tally`. */
export interface Game {
  players: Player[];
  turns: Turn[];
  /** Points needed to win. */
  goal: number;
  /** Points needed in a single turn to get on the board. 0 turns the rule off. */
  min: number;
  /** Id of the player whose turn it is. */
  sel: string | null;
}

export interface Tally {
  /** Total per player id. */
  totals: Record<string, number>;
  /** Points of the latest turn per player id. Players with no turns are absent. */
  last: Record<string, number>;
  /** The player's running total after each turn, by turn id. */
  sums: Record<string, number>;
  /** The first player to reach the goal, which starts the last round. */
  closer: string | null;
  /** Players who still get a turn in the last round. */
  owed: string[];
  best: number;
  over: boolean;
}

export const newGame = (): Game => ({ players: [], turns: [], goal: 10_000, min: 350, sel: null });

export function tally(game: Game): Tally {
  const totals: Record<string, number> = {};
  const last: Record<string, number> = {};
  const sums: Record<string, number> = {};
  const playedSince = new Set<string>();
  let closer: string | null = null;

  for (const player of game.players) totals[player.id] = 0;
  for (const { id, p, n } of game.turns) {
    if (closer && p !== closer) playedSince.add(p);
    const sum = (totals[p] ?? 0) + n;
    totals[p] = sum;
    sums[id] = sum;
    last[p] = n;
    if (!closer && sum >= game.goal) closer = p;
  }

  const owed = closer
    ? game.players.map((p) => p.id).filter((id) => id !== closer && !playedSince.has(id))
    : [];
  return {
    totals,
    last,
    sums,
    closer,
    owed,
    best: Math.max(0, ...Object.values(totals)),
    over: closer !== null && owed.length === 0,
  };
}

/** The next player in seat order. In the last round, only those still owed a turn. */
export function nextPlayer(game: Game, from: string | null): string | null {
  const { closer, owed } = tally(game);
  const seat = game.players.findIndex((p) => p.id === from);
  const order = [...game.players.slice(seat + 1), ...game.players.slice(0, seat + 1)];
  return order.find((p) => !closer || owed.includes(p.id))?.id ?? game.sel;
}

/** Whether a score is too low for a player who is not on the board yet. */
export function isShort(game: Game, playerId: string, points: number, earlier: Turn[]): boolean {
  return points > 0 && points < game.min && !earlier.some((t) => t.p === playerId && t.n > 0);
}
