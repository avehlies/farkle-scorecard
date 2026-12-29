import { describe, expect, it } from 'vitest';
import { parsePoints } from './format';
import { isShort, newGame, nextPlayer, tally, type Game } from './rules';
import { parseSaved } from './storage';

/** A game between a, b and c, from turns written as [player, points]. */
function play(...turns: [string, number][]): Game {
  return {
    ...newGame(),
    players: ['a', 'b', 'c'].map((id) => ({ id, name: id.toUpperCase() })),
    turns: turns.map(([p, n], i) => ({ id: `t${i}`, p, n })),
    sel: 'a',
  };
}

describe('tally', () => {
  it('keeps a running total per player', () => {
    const result = tally(play(['a', 500], ['b', 0], ['a', 250]));
    expect(result.totals).toEqual({ a: 750, b: 0, c: 0 });
    expect(result.last).toEqual({ a: 250, b: 0 });
    expect(result.sums).toEqual({ t0: 500, t1: 0, t2: 750 });
    expect(result.over).toBe(false);
  });

  it('gives everyone else one last turn once the goal is reached', () => {
    const open = tally(play(['a', 500], ['b', 10_000], ['c', 400]));
    expect(open).toMatchObject({ closer: 'b', owed: ['a'], over: false });
    const done = tally(play(['a', 500], ['b', 10_000], ['c', 400], ['a', 9_800]));
    expect(done).toMatchObject({ closer: 'b', owed: [], best: 10_300, over: true });
  });
});

describe('nextPlayer', () => {
  it('follows seat order and wraps around', () => {
    expect(nextPlayer(play(), 'a')).toBe('b');
    expect(nextPlayer(play(), 'c')).toBe('a');
  });

  it('skips players who had their last turn', () => {
    expect(nextPlayer(play(['a', 10_000], ['c', 500]), 'c')).toBe('b');
  });
});

describe('isShort', () => {
  it('needs the minimum in one turn, until the player is on the board', () => {
    const game = play(['a', 350], ['b', 0]);
    expect(isShort(game, 'a', 50, game.turns)).toBe(false);
    expect(isShort(game, 'b', 349, game.turns)).toBe(true);
    expect(isShort(game, 'b', 350, game.turns)).toBe(false);
    expect(isShort(game, 'b', 0, game.turns)).toBe(false);
    expect(isShort({ ...game, min: 0 }, 'b', 50, game.turns)).toBe(false);
  });
});

describe('parsePoints', () => {
  it('reads whole numbers only', () => {
    expect(parsePoints('1,250')).toBe(1250);
    for (const text of ['', ' ', ',', '-50', '1.5', 'ten']) expect(parsePoints(text)).toBeNaN();
  });
});

describe('parseSaved', () => {
  it('opens a game saved before the minimum existed', () => {
    const { min: _, ...old } = play(['a', 500]);
    const saved = parseSaved(JSON.stringify({ S: old, past: [old] }));
    expect(saved?.S.min).toBe(350);
    expect(saved?.past[0]?.min).toBe(350);
  });

  it('ignores missing or broken data', () => {
    for (const json of [null, 'null', '{', '{"S":{}}']) expect(parseSaved(json)).toBeNull();
  });
});
