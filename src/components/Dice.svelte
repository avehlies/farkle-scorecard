<script lang="ts">
  let { width }: { width: string } = $props();
</script>

<svg viewBox="0 0 200 120" aria-hidden="true" style:width>
  <g transform="rotate(-12 60 62)">
    <rect x="18" y="24" width="82" height="82" rx="17" fill="#d9bf92" />
    <rect x="18" y="18" width="82" height="82" rx="17" fill="#fffaf0" stroke="#d9bf92" stroke-width="2" />
    <circle cx="59" cy="59" r="12" fill="#cf2e22" />
  </g>
  <g transform="rotate(10 142 60)">
    <rect x="102" y="26" width="82" height="82" rx="17" fill="#dd9d10" />
    <rect x="102" y="20" width="82" height="82" rx="17" fill="#ffc93c" stroke="#dd9d10" stroke-width="2" />
    <g fill="#26100c">
      <circle cx="123" cy="41" r="8" />
      <circle cx="163" cy="41" r="8" />
      <circle cx="143" cy="61" r="8" />
      <circle cx="123" cy="81" r="8" />
      <circle cx="163" cy="81" r="8" />
    </g>
  </g>
</svg>

<style>
  svg {
    flex: none;
  }
</style>
