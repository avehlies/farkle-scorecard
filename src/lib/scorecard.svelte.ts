import { formatPoints } from './format';
import { isShort, newGame, nextPlayer, tally, type Game } from './rules';
import { load, save } from './storage';

const UNDO_STEPS = 30;

// Not crypto.randomUUID, which browsers only offer over HTTPS or on localhost.
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

class Scorecard {
  game = $state<Game>(newGame());
  points = $state('');
  newName = $state('');
  editing = $state(false);
  openTurn = $state<string | null>(null);
  /** The last score entered was too low to get on the board. */
  short = $state(false);

  #past = $state.raw<Game[]>([]);
  #message = $state('');

  tally = $derived(tally(this.game));
  canUndo = $derived(this.#past.length > 0);
  status = $derived(this.#message || (this.tally.over ? '' : this.#lastRound()));

  constructor() {
    const saved = load();
    if (!saved) return;
    this.game = saved.S;
    this.#past = saved.past;
    this.points = saved.pts;
    this.newName = saved.name;
    this.#settle();
  }

  persist() {
    save({
      S: $state.snapshot(this.game),
      past: this.#past,
      pts: this.points,
      name: this.newName,
    });
  }

  say(message: string) {
    this.#message = message;
  }

  nameOf(id: string | null): string {
    return this.game.players.find((p) => p.id === id)?.name ?? '';
  }

  select(id: string) {
    this.game.sel = id;
    this.short = false;
  }

  /** Records a turn. Returns false if the points can't be accepted. */
  score(points: number): boolean {
    const player = this.game.sel;
    if (!player) return false;
    const name = this.nameOf(player);
    if (isShort(this.game, player, points, this.game.turns)) {
      this.short = true;
      this.say(
        `${name} needs ${formatPoints(this.game.min)} or more to get on the board. Tap Farkle if the turn is over.`,
      );
      return false;
    }
    this.#change(() => {
      this.game.turns.push({ id: uid(), p: player, n: points });
      this.game.sel = nextPlayer(this.game, player);
      this.points = '';
    });
    const result = points ? `${name} scored ${formatPoints(points)}.` : `${name} farkled.`;
    this.say(this.tally.over ? 'Game over.' : `${result} ${this.#lastRound()}`.trim());
    return true;
  }

  updateTurn(id: string, player: string, points: number) {
    const index = this.game.turns.findIndex((t) => t.id === id);
    if (!(points >= 0)) return this.say('Enter the points as a whole number.');
    if (isShort(this.game, player, points, this.game.turns.slice(0, index))) {
      return this.say(
        `${this.nameOf(player)}'s first score has to be ${formatPoints(this.game.min)} or more. Enter 0 if it didn't count.`,
      );
    }
    this.#change(() => {
      this.game.turns[index] = { id, p: player, n: points };
      this.openTurn = null;
    }, 'Turn updated.');
  }

  deleteTurn(id: string) {
    this.#change(() => {
      this.game.turns = this.game.turns.filter((t) => t.id !== id);
      this.openTurn = null;
    }, 'Turn deleted.');
  }

  addPlayer() {
    const name = this.newName.trim();
    if (!name) return this.say('Type a name first.');
    if (this.game.players.some((p) => p.name.toLowerCase() === name.toLowerCase())) {
      return this.say(`${name} is already playing.`);
    }
    this.#change(() => {
      this.game.players.push({ id: uid(), name });
      this.newName = '';
    });
  }

  /** Renames carry into the undo steps, so Undo never reverts a name. */
  rename(id: string, text: string) {
    const name = text.trim();
    if (!name) return;
    const renamed = (game: Game): Game => ({
      ...game,
      players: game.players.map((p) => (p.id === id ? { ...p, name } : p)),
    });
    this.game.players = renamed(this.game).players;
    this.#past = this.#past.map(renamed);
  }

  movePlayer(from: number, to: number) {
    this.#change(() => {
      const [player] = this.game.players.splice(from, 1);
      if (player) this.game.players.splice(to, 0, player);
    });
  }

  removePlayer(id: string) {
    this.#change(() => {
      if (this.game.sel === id) this.game.sel = nextPlayer(this.game, id);
      this.game.players = this.game.players.filter((p) => p.id !== id);
      this.game.turns = this.game.turns.filter((t) => t.p !== id);
    }, `${this.nameOf(id)} removed. Undo brings them back.`);
  }

  setGoal(goal: number) {
    if (!(goal > 0) || goal === this.game.goal) return;
    this.#change(() => {
      this.game.goal = goal;
      if (this.tally.closer) this.game.sel = nextPlayer(this.game, this.game.sel);
    }, `Playing to ${formatPoints(goal)}.`);
  }

  setMinimum(min: number) {
    if (!(min >= 0) || min === this.game.min) return;
    this.#change(
      () => (this.game.min = min),
      min
        ? `Minimum to get on the board is now ${formatPoints(min)}.`
        : 'No minimum to get on the board.',
    );
  }

  restart() {
    this.#change(() => {
      this.game.turns = [];
      this.game.sel = null;
      this.points = '';
      this.openTurn = null;
    }, 'New game started. Undo brings the last one back.');
  }

  undo() {
    const previous = this.#past.at(-1);
    if (!previous) return;
    this.#past = this.#past.slice(0, -1);
    this.game = previous;
    this.openTurn = null;
    this.say('Undone.');
    this.#settle();
  }

  #change(apply: () => void, message = '') {
    this.#past = [...this.#past, $state.snapshot(this.game)].slice(-UNDO_STEPS);
    apply();
    this.say(message);
    this.#settle();
  }

  /** Makes sure someone who is still playing is selected. */
  #settle() {
    this.short = false;
    if (!this.nameOf(this.game.sel)) this.game.sel = this.game.players[0]?.id ?? null;
    if (!this.game.players.length) this.editing = false;
  }

  #lastRound(): string {
    const { closer } = this.tally;
    return closer
      ? `${this.nameOf(closer)} reached ${formatPoints(this.game.goal)}. Everyone else gets one last turn.`
      : '';
  }
}

export const scorecard = new Scorecard();
