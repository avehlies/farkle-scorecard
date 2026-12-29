<script lang="ts">
  import { formatPoints } from '../lib/format';
  import { scorecard } from '../lib/scorecard.svelte';
  import Dice from './Dice.svelte';

  const best = $derived(scorecard.tally.best);
  const winners = $derived(
    scorecard.game.players.filter((p) => scorecard.tally.totals[p.id] === best).map((p) => p.name),
  );
</script>

<section class="card">
  <Dice width="150px" />
  <h2>
    {winners.join(' and ')}
    {winners.length > 1 ? 'tie' : 'wins'} with {formatPoints(best)}
  </h2>
  <button class="go" onclick={() => scorecard.restart()}>Play again with same players</button>
</section>

<style>
  section {
    text-align: center;
    display: grid;
    gap: 14px;
    padding-block: 28px;
  }

  section > :global(svg) {
    margin: auto;
  }

  h2 {
    font-size: 32px;
    overflow-wrap: anywhere;
  }
</style>
