<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — "Market data presented by Cash App".
	   The sponsor line bitcoinmagazine.com runs on its market
	   dashboard, on the demo's price modules (the BTC / USD chart,
	   the Markets panel). The mark is drawn here: Cash App's green
	   tile with its $, and the wordmark in the page's own colour so
	   it reads in Ink and Paper. Swap in Cash App's official logo
	   file when the partnership supplies it.
	   ============================================================ */
	let { label = 'Market data presented by' }: { label?: string } = $props();
</script>

<span class="ca">
	{#if label}<span class="ca-by">{label}</span>{/if}
	<span class="ca-logo" role="img" aria-label="Cash App">
		<svg viewBox="0 0 32 32" aria-hidden="true">
			<rect width="32" height="32" rx="8" fill="#00d64f" />
			<text x="16" y="23.5" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-weight="700" font-size="22" fill="#fff">$</text>
		</svg>
		<b aria-hidden="true">Cash App</b>
	</span>
</span>

<style>
	.ca { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; }
	.ca-by { font: 650 9px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
	.ca-logo { display: inline-flex; align-items: center; gap: 5px; }
	.ca-logo svg { width: 18px; height: 18px; display: block; flex-shrink: 0; }
	.ca-logo b { font: 700 13px/1 var(--sans); letter-spacing: -0.01em; color: var(--fg); }
</style>
