<script lang="ts">
  import Dice from './components/Dice.svelte';
  import Players from './components/Players.svelte';
  import ScoreEntry from './components/ScoreEntry.svelte';
  import TurnLog from './components/TurnLog.svelte';
  import Winner from './components/Winner.svelte';
  import { scorecard } from './lib/scorecard.svelte';

  const hasPlayers = $derived(scorecard.game.players.length > 0);
  const hasTurns = $derived(scorecard.game.turns.length > 0);

  $effect(() => scorecard.persist());
</script>

<header>
  <Dice width="var(--logo)" />
  <h1>Farkle scorecard</h1>
  <button disabled={!scorecard.canUndo} onclick={() => scorecard.undo()}>Undo</button>
  <button disabled={!hasTurns} onclick={() => scorecard.restart()}>New game</button>
</header>

<main class={{ setup: !hasPlayers }}>
  <p class="status" role="status">{scorecard.status}</p>
  <Players />
  {#if hasPlayers}
    {#if scorecard.tally.over}
      <Winner />
    {:else}
      <ScoreEntry />
    {/if}
  {/if}
  {#if hasTurns}
    <TurnLog />
  {/if}
</main>

<style>
  header,
  main {
    max-width: 1080px;
    margin: auto;
    padding-inline: 16px;
  }

  header {
    --logo: 58px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding-block: 14px;
  }

  h1 {
    font-size: clamp(23px, 5vw, 36px);
    line-height: 1.05;
    margin: 0;
    flex: 1;
    font-weight: 800;
  }

  header button {
    background: #0003;
    color: var(--on);
  }

  main {
    display: grid;
    gap: 14px;
    padding-bottom: 40px;
    align-items: start;
  }

  .status {
    grid-column: 1 / -1;
    font-weight: 500;
    min-height: 23px;
  }

  @media (max-width: 480px) {
    header {
      --logo: 44px;
      gap: 8px;
      padding-block: 12px 0;
    }

    h1 {
      font-size: 19px;
    }

    header button {
      padding: 0 11px;
      font-size: 15px;
    }

    main {
      gap: 10px;
    }

    .status {
      font-size: 15px;
    }
  }

  @media (min-width: 660px) {
    main {
      grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
    }

    main.setup {
      grid-template-columns: minmax(0, 560px);
      justify-content: center;
    }
  }
</style>
