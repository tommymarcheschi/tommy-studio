<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — one sellable spot on a page.
	   Wraps whatever sits there (an ad, a sponsor's logo, a
	   sponsored story) and names it by its id in ads.ts. For a
	   reader it adds nothing. With the ad map on (admap.svelte.ts)
	   it is outlined and tagged: what it is, its size, who holds it,
	   linked to its line on /advertise.
	   ============================================================ */
	import type { Snippet } from 'svelte';
	import { placement, ADVERTISE_PATH } from './ads';
	import { adMap } from './admap.svelte';

	let { id, inline = false, children }: { id: string; inline?: boolean; children: Snippet } = $props();
	const p = $derived(placement(id));
</script>

<svelte:element
	this={inline ? 'span' : 'div'}
	class="plc"
	class:inline
	class:mapped={adMap.on}
	class:focus={adMap.on && adMap.focus === id}
	data-plc={id}
>
	{@render children()}
	{#if adMap.on && p}
		<a class="plc-tag" href="{ADVERTISE_PATH}#{id}">
			<b>{p.kind}</b><span>{p.format}</span><i class:sold={!!p.sold}>{p.sold ? `Sold · ${p.sold}` : 'Open'}</i>
		</a>
	{/if}
</svelte:element>

<style>
	.plc { position: relative; }
	.plc.inline { display: inline-flex; vertical-align: middle; }
	.plc.mapped { outline: 2px dashed #f7931a; outline-offset: 5px; border-radius: 4px; }
	.plc.focus { animation: plc-pulse 1.4s ease-out 3; }
	@keyframes plc-pulse { 0% { box-shadow: 0 0 0 0 rgba(247, 147, 26, .55); } 100% { box-shadow: 0 0 0 26px rgba(247, 147, 26, 0); } }
	.plc-tag {
		position: absolute; z-index: 30; top: -16px; left: 6px; max-width: min(92vw, 420px);
		display: inline-flex; align-items: center; gap: 8px; padding: 5px 9px; border-radius: 4px;
		background: #f7931a; color: #1a1206 !important; text-decoration: none;
		font: 600 10.5px/1.2 'Montserrat', system-ui, sans-serif; letter-spacing: .02em; white-space: nowrap;
		box-shadow: 0 8px 20px -8px rgba(0, 0, 0, .6);
	}
	.plc-tag b { font-weight: 800; letter-spacing: .1em; text-transform: uppercase; font-size: 9.5px; }
	.plc-tag span { overflow: hidden; text-overflow: ellipsis; }
	.plc-tag i { font-style: normal; padding: 2px 6px; border-radius: 3px; background: rgba(26, 18, 6, .14); }
	.plc-tag i.sold { background: #1a1206; color: #f7931a; }
	.plc-tag:hover { filter: brightness(1.08); }
	.plc.inline .plc-tag { top: auto; bottom: calc(100% + 8px); left: auto; right: 0; }
	@media (prefers-reduced-motion: reduce) { .plc.focus { animation: none; } }
</style>
