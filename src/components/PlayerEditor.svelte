<script lang="ts">
  import { tick, untrack } from 'svelte';
  import type { Player } from '../lib/rules';
  import { scorecard } from '../lib/scorecard.svelte';

  let { player, index }: { player: Player; index: number } = $props();

  // Kept apart from the saved name, which is trimmed and never empty.
  let draft = $state(untrack(() => player.name));

  async function move(event: MouseEvent & { currentTarget: HTMLButtonElement }, to: number) {
    const button = event.currentTarget;
    scorecard.movePlayer(index, to);
    // Reordering moves the row in the page, which can drop keyboard focus.
    await tick();
    button.focus();
  }
</script>

<div>
  <input
    bind:value={draft}
    maxlength="24"
    aria-label="Name"
    oninput={() => scorecard.rename(player.id, draft)}
    onchange={() => (draft = player.name)}
  />
  <button
    aria-label="Move {player.name} up"
    disabled={index === 0}
    onclick={(event) => move(event, index - 1)}>↑</button
  >
  <button
    aria-label="Move {player.name} down"
    disabled={index === scorecard.game.players.length - 1}
    onclick={(event) => move(event, index + 1)}>↓</button
  >
  <button aria-label="Remove {player.name}" onclick={() => scorecard.removePlayer(player.id)}>
    Remove
  </button>
</div>

<style>
  div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 44px 44px auto;
    gap: 6px;
  }

  button {
    padding: 0 10px;
  }
</style>
