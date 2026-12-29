<script lang="ts">
  import { formatPoints, parsePoints } from '../lib/format';
  import { scorecard } from '../lib/scorecard.svelte';
  import Dice from './Dice.svelte';
  import PlayerEditor from './PlayerEditor.svelte';
  import PlayerRow from './PlayerRow.svelte';

  const game = $derived(scorecard.game);
  const showSetup = $derived(scorecard.editing || game.turns.length === 0);

  let nameInput = $state<HTMLInputElement>();

  function add(event: SubmitEvent) {
    event.preventDefault();
    scorecard.addPlayer();
    nameInput?.focus();
  }

  function changeGoal(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    scorecard.setGoal(parsePoints(input.value));
    input.value = formatPoints(scorecard.game.goal);
  }

  function changeMinimum(event: Event & { currentTarget: HTMLInputElement }) {
    const input = event.currentTarget;
    scorecard.setMinimum(parsePoints(input.value));
    input.value = formatPoints(scorecard.game.min);
  }
</script>

<section class="card">
  <div class="top">
    <h2>Players</h2>
    {#if game.players.length}
      <button onclick={() => (scorecard.editing = !scorecard.editing)}>
        {scorecard.editing ? 'Done' : 'Edit setup'}
      </button>
    {/if}
  </div>

  {#if !game.players.length}
    <div class="empty">
      <Dice width="min(260px, 70%)" />
      <p>Add everyone in the order they'll roll.</p>
    </div>
  {/if}

  <div class="rows">
    {#each game.players as player, index (player.id)}
      {#if scorecard.editing}
        <PlayerEditor {player} {index} />
      {:else}
        <PlayerRow {player} />
      {/if}
    {/each}
  </div>

  {#if showSetup}
    <form onsubmit={add}>
      <input
        bind:this={nameInput}
        bind:value={scorecard.newName}
        maxlength="24"
        autocomplete="off"
        placeholder="Player name"
        aria-label="Player name"
      />
      <button class="go">Add player</button>
    </form>
    <div class="limits">
      <label for="goal">Points to win</label>
      <input
        id="goal"
        inputmode="numeric"
        maxlength="6"
        value={formatPoints(game.goal)}
        onchange={changeGoal}
      />
      <label for="min">Minimum to get on the board</label>
      <input
        id="min"
        inputmode="numeric"
        maxlength="6"
        value={formatPoints(game.min)}
        onchange={changeMinimum}
      />
    </div>
  {/if}
</section>

<style>
  .rows {
    display: grid;
    gap: 8px;
  }

  .empty {
    text-align: center;
    padding: 10px 0 4px;
  }

  form {
    margin-top: 12px;
  }

  .limits {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 120px;
    align-items: center;
    gap: 10px;
    margin-top: 14px;
    padding-top: 14px;
    border-top: 1px solid var(--line);
  }

  .limits input {
    text-align: right;
  }

  @media (min-width: 660px) {
    section {
      grid-row: 2 / span 3;
    }
  }
</style>
