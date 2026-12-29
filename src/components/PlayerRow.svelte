<script lang="ts">
  import { formatPoints } from '../lib/format';
  import type { Player } from '../lib/rules';
  import { scorecard } from '../lib/scorecard.svelte';

  let { player }: { player: Player } = $props();

  const tally = $derived(scorecard.tally);
  const total = $derived(tally.totals[player.id] ?? 0);
  const progress = $derived(Math.min(100, (total / scorecard.game.goal) * 100));

  const note = $derived.by(() => {
    const parts: string[] = [];
    if (tally.best && total === tally.best) parts.push(tally.over ? 'winner' : 'in the lead');
    if (tally.owed.includes(player.id)) parts.push('one turn left');
    const last = tally.last[player.id];
    if (last === undefined) parts.push('no turns yet');
    else parts.push(last ? `last turn +${formatPoints(last)}` : 'farkled last turn');
    if (scorecard.game.min && !total) {
      parts.push(`needs ${formatPoints(scorecard.game.min)} to get on the board`);
    }
    const text = parts.join(', ');
    return text.charAt(0).toUpperCase() + text.slice(1);
  });
</script>

<button
  aria-pressed={!tally.over && player.id === scorecard.game.sel}
  onclick={() => scorecard.select(player.id)}
>
  <span><b>{player.name}</b><small>{note}</small></span>
  <strong>{formatPoints(total)}</strong>
  <i style:--progress="{progress}%"></i>
</button>

<style>
  button {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    column-gap: 12px;
    width: 100%;
    text-align: left;
    padding: 9px 14px 11px;
    border-radius: 14px;
  }

  b {
    font-size: 18px;
    font-weight: 700;
    overflow-wrap: anywhere;
    line-height: 1.2;
  }

  small {
    font-size: 13px;
    display: block;
    font-weight: 400;
    color: var(--soft);
  }

  strong {
    font-size: 30px;
    font-weight: 800;
    line-height: 1;
  }

  i {
    grid-column: 1 / -1;
    height: 7px;
    border-radius: 9px;
    background: light-dark(#0002, #fff2);
    margin-top: 8px;
    overflow: hidden;
  }

  i::after {
    content: '';
    display: block;
    height: 100%;
    width: var(--progress);
    border-radius: 9px;
    background: light-dark(#cf2e22, #ff7a5c);
    transition: width 0.3s;
  }

  [aria-pressed='true'] {
    background: var(--sun);
    color: var(--night);
  }

  [aria-pressed='true'] small {
    color: #4d3000;
  }

  [aria-pressed='true'] i {
    background: #0002;
  }

  [aria-pressed='true'] i::after {
    background: #b3241a;
  }
</style>
