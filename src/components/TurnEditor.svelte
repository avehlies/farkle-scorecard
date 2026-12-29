<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { parsePoints } from '../lib/format';
  import type { Turn } from '../lib/rules';
  import { scorecard } from '../lib/scorecard.svelte';

  let { turn }: { turn: Turn } = $props();

  let player = $state(untrack(() => turn.p));
  let points = $state(untrack(() => String(turn.n)));
  let pointsInput = $state<HTMLInputElement>();

  onMount(() => pointsInput?.focus());

  function submit(event: SubmitEvent) {
    event.preventDefault();
    scorecard.updateTurn(turn.id, player, parsePoints(points));
  }
</script>

<form onsubmit={submit}>
  <select bind:value={player} aria-label="Player">
    {#each scorecard.game.players as { id, name } (id)}
      <option value={id}>{name}</option>
    {/each}
  </select>
  <input
    bind:this={pointsInput}
    bind:value={points}
    inputmode="numeric"
    maxlength="6"
    aria-label="Points"
  />
  <button class="go">Save</button>
  <button type="button" onclick={() => scorecard.deleteTurn(turn.id)}>Delete</button>
  <button type="button" onclick={() => (scorecard.openTurn = null)}>Cancel</button>
</form>

<style>
  form {
    flex-wrap: wrap;
    padding-block: 8px;
  }

  select {
    flex: 2 1 120px;
  }

  input {
    flex: 1 1 90px;
  }
</style>
