<script lang="ts">
  import { formatPoints } from '../lib/format';
  import { scorecard } from '../lib/scorecard.svelte';
  import TurnEditor from './TurnEditor.svelte';

  const latestFirst = $derived(scorecard.game.turns.toReversed());
</script>

<section class="card">
  <div class="top">
    <h2>Turns</h2>
    <span class="soft">Latest first</span>
  </div>
  <ol>
    {#each latestFirst as turn (turn.id)}
      <li>
        {#if turn.id === scorecard.openTurn}
          <TurnEditor {turn} />
        {:else}
          <div>
            <span><b>{scorecard.nameOf(turn.p)}</b> {turn.n ? `+${formatPoints(turn.n)}` : 'Farkle'}</span>
            <span class="soft">{formatPoints(scorecard.tally.sums[turn.id] ?? 0)}</span>
            <button
              aria-label="Edit {scorecard.nameOf(turn.p)}'s turn"
              onclick={() => (scorecard.openTurn = turn.id)}>Edit</button
            >
          </div>
        {/if}
      </li>
    {/each}
  </ol>
</section>

<style>
  ol {
    list-style: none;
    margin: 0;
    padding: 0;
    max-height: 430px;
    overflow: auto;
  }

  li {
    border-top: 1px solid var(--line);
    padding: 4px 0;
  }

  li > div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 12px;
    align-items: center;
  }

  b {
    font-weight: 700;
  }

  span {
    overflow-wrap: anywhere;
  }
</style>
