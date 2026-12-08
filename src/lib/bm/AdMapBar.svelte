<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the ad map's switch, at the foot of the
	   screen while the map is on (admap.svelte.ts). Says how many
	   placements this page carries, links to the full list on
	   /advertise and turns the map off. Reads ?admap on every
	   navigation, and scrolls to the placement it names.
	   ============================================================ */
	import { tick } from 'svelte';
	import { page } from '$app/state';
	import { adMap, readAdMap, setAdMap } from './admap.svelte';
	import { ADVERTISE_PATH } from './ads';

	let count = $state(0);

	// the address decides (or the tab remembers) whether the map is on
	$effect(() => {
		readAdMap(page.url);
	});

	// count what is on this page, and go to the one asked for
	$effect(() => {
		const on = adMap.on;
		const focus = adMap.focus;
		void page.url.pathname;
		if (!on) return;
		tick().then(() => {
			count = new Set([...document.querySelectorAll<HTMLElement>('[data-plc]')].map((e) => e.dataset.plc)).size;
			if (!focus) return;
			const el = document.querySelector<HTMLElement>(`[data-plc="${CSS.escape(focus)}"]`);
			if (!el) return;
			const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
			setTimeout(() => el.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' }), 350);
		});
	});
</script>

{#if adMap.on}
	<div class="amb" role="region" aria-label="Ad map">
		<span class="amb-k"><i aria-hidden="true"></i>Ad map</span>
		<span class="amb-n">{count} {count === 1 ? 'placement' : 'placements'} on this page</span>
		<a href="{ADVERTISE_PATH}#placements">All placements →</a>
		<button type="button" onclick={() => setAdMap(false)}>Turn off <span aria-hidden="true">×</span></button>
	</div>
{/if}

<style>
	.amb {
		position: fixed; z-index: 90; left: 50%; bottom: max(16px, env(safe-area-inset-bottom)); transform: translateX(-50%);
		display: flex; align-items: center; gap: 14px; max-width: calc(100vw - 24px); padding: 8px 8px 8px 16px; border-radius: 999px;
		background: #1a1206; color: #f3eee5; border: 1px solid rgba(247, 147, 26, .5);
		box-shadow: 0 18px 40px -16px rgba(0, 0, 0, .7);
		font: 500 12px/1 'Montserrat', system-ui, sans-serif; white-space: nowrap;
		animation: amb-in .4s cubic-bezier(.2, .7, .2, 1);
	}
	@keyframes amb-in { from { opacity: 0; transform: translate(-50%, 12px); } }
	.amb-k { display: inline-flex; align-items: center; gap: 7px; font-weight: 800; letter-spacing: .12em; text-transform: uppercase; font-size: 10.5px; color: #f7931a; }
	.amb-k i { width: 10px; height: 10px; border: 2px dashed #f7931a; border-radius: 2px; }
	.amb-n { color: #bdb8ae; }
	.amb a { color: #f3eee5; font-weight: 700; text-decoration: none; }
	.amb a:hover { color: #f7931a; }
	.amb button { display: inline-flex; align-items: center; gap: 6px; min-height: 32px; padding: 0 14px; border-radius: 999px; border: 0; background: #f7931a; color: #1a1206; font: 700 12px/1 'Montserrat', system-ui, sans-serif; cursor: pointer; }
	@media (max-width: 560px) { .amb-n { display: none; } }
</style>
