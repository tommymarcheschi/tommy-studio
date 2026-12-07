<script lang="ts">
	/* A money figure. Tap any one to show every figure in bitcoin, at the
	   live price; tap again for dollars. */
	import { admin } from './store.svelte';
	import { fmtMoney } from './sections';
	import { getLive } from '$lib/bm/live.svelte';
	/** plain: just the figure, for money inside a link (a button can't sit in one) */
	let { n, whole = false, plain = false }: { n: number; whole?: boolean; plain?: boolean } = $props();
	const a = admin();
	const live = getLive();
</script>

{#if plain}<span class="mono">{fmtMoney(n, a.btc, live.price, whole)}</span>{:else}<button class="money mono" title={a.btc ? 'Show dollars' : 'Show bitcoin'} onclick={(e) => { e.preventDefault(); e.stopPropagation(); a.btc = !a.btc; }}>{fmtMoney(n, a.btc, live.price, whole)}</button>{/if}

<style>
	.money { font: inherit; font-family: var(--mono); font-variant-numeric: tabular-nums; color: inherit; padding: 0; border-bottom: 1px dotted transparent; }
	.money:hover { border-bottom-color: currentColor; }
</style>
