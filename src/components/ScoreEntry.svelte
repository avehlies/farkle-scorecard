<script lang="ts">
  import { formatPoints, parsePoints } from '../lib/format';
  import { scorecard } from '../lib/scorecard.svelte';

  const AMOUNTS = [50, 100, 200, 300, 400, 500, 1000, 1500];
  const MAX_POINTS = 999_999;

  const game = $derived(scorecard.game);
  const onBoard = $derived(!game.min || (scorecard.tally.totals[game.sel ?? ''] ?? 0) > 0);

  let pointsInput = $state<HTMLInputElement>();

  function add(amount: number) {
    const current = parsePoints(scorecard.points) || 0;
    scorecard.points = String(Math.min(MAX_POINTS, current + amount));
  }

  function submit(event: SubmitEvent) {
    event.preventDefault();
    const points = parsePoints(scorecard.points);
    if (points > 0) {
      if (!scorecard.score(points)) pointsInput?.focus();
    } else {
      scorecard.say('Enter the points first, or tap Farkle for a zero.');
      pointsInput?.focus();
    }
  }
</script>

<section class="card">
  <div class="top">
    <h2>{scorecard.nameOf(game.sel)}'s points</h2>
    <button onclick={() => (scorecard.points = '')}>Clear</button>
  </div>
  <form id="score" onsubmit={submit}>
    <input
      bind:this={pointsInput}
      bind:value={scorecard.points}
      inputmode="numeric"
      maxlength="6"
      autocomplete="off"
      placeholder="0"
      aria-label="Points this turn"
      aria-describedby={onBoard ? undefined : 'need'}
    />
  </form>
  {#if !onBoard}
    <p id="need" class={{ short: scorecard.short }}>
      Needs {formatPoints(game.min)} or more in one turn to get on the board.
    </p>
  {/if}
  <div class="keys">
    {#each AMOUNTS as amount (amount)}
      <button onclick={() => add(amount)}>+{formatPoints(amount)}</button>
    {/each}
  </div>
  <div class="actions">
    <button onclick={() => scorecard.score(0)}>Farkle</button>
    <button class="go" form="score">Add points</button>
  </div>
</section>

<style>
  input {
    font-size: 42px;
    font-weight: 800;
    height: 68px;
    text-align: right;
  }

  #need {
    margin-top: 8px;
    color: var(--soft);
  }

  #need.short {
    color: light-dark(#b3170c, #ffb3a0);
    font-weight: 700;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
    margin-block: 10px;
  }

  .keys button {
    padding: 0;
    font-size: 15px;
    font-weight: 700;
  }

  .actions {
    display: grid;
    grid-template-columns: 1fr 2fr;
    gap: 8px;
  }

  .actions button {
    min-height: 54px;
  }
</style>
