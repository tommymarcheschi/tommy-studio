<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — "Market data presented by Cash App".
	   The sponsor line bitcoinmagazine.com runs on its market
	   dashboard, on the demo's price modules (the market dashboard
	   in The Chain, the BTC / USD chart, the Markets panel) and as
	   BMTV's presenting sponsor. The mark is drawn here: Cash App's
	   green tile with its $, and the wordmark in the page's own
	   colour so it reads in Ink and Paper (or `light` on the BMTV
	   studio, which is dark on both). Swap in Cash App's official
	   logo file when the partnership supplies it.
	   Sizes: sm for a chart's corner, md for a panel's header, lg
	   for a dashboard's header (bitcoinmagazine.com's size).
	   ============================================================ */
	let {
		label = 'Market data presented by',
		size = 'sm',
		light = false
	}: { label?: string; size?: 'sm' | 'md' | 'lg'; light?: boolean } = $props();
</script>

<span class="ca {size}" class:light>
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

	.md { gap: 10px; }
	.md .ca-logo { gap: 6px; }
	.md .ca-logo svg { width: 22px; height: 22px; }
	.md .ca-logo b { font-size: 16px; }

	.lg { gap: 12px; }
	.lg .ca-by { font-size: 9.5px; letter-spacing: .14em; }
	.lg .ca-logo { gap: 8px; }
	.lg .ca-logo svg { width: 30px; height: 30px; }
	.lg .ca-logo svg rect { rx: 7; }
	.lg .ca-logo b { font-size: 21px; letter-spacing: -0.02em; }

	.light .ca-by { color: #a8a39a; }
	.light .ca-logo b { color: #f3eee5; }
</style>
