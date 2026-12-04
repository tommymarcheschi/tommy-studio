<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — an article's picture, at any size.
	   One of three things, decided in bm-articles.ts:
	   • a photograph,
	   • a product shot on the store's cream plate (stories about
	     something the store has photographed),
	   • a plate drawn from the article's own data (plate.ts): the
	     section's motif (one of two), seeded per article.
	   It fills whatever box it is put in (the box sets the shape and
	   must be position: relative), from the 1120px article hero down
	   to a thumbnail; the caption drops out when there is no room.
	   ============================================================ */
	import { plateSvg } from './plate';

	let {
		a,
		eager = false,
		settle = false
	}: {
		a: { art: 'photo' | 'product' | 'plate'; hero: string; cat: string; block: number; seed?: number; motif?: number };
		/** above the fold: load now, at high priority */
		eager?: boolean;
		/** play the homepage's settle (a slow zoom out) as it loads in */
		settle?: boolean;
	} = $props();

	const svg = $derived(a.art === 'plate' ? plateSvg(a.cat, a.seed ?? a.block, a.motif) : '');
</script>

<span class="ap is-{a.art}" class:settle>
	{#if a.art === 'plate'}
		<span class="z">
			<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">{@html svg}</svg>
		</span>
		<span class="cap" aria-hidden="true">
			<span class="k">{a.cat} · Filed at block</span>
			<span class="n">{a.block.toLocaleString('en-US')}</span>
		</span>
	{:else}
		<img class="z" src={a.hero} alt="" width={a.art === 'photo' ? 1280 : 900} height={a.art === 'photo' ? 720 : 900} loading={eager ? undefined : 'lazy'} fetchpriority={eager ? 'high' : undefined} />
	{/if}
</span>

<style>
	@keyframes settle { from { transform: scale(1.14); } }
	.ap { position: absolute; inset: 0; display: block; overflow: hidden; container-type: inline-size; background: var(--bg2); }
	.z { display: block; width: 100%; height: 100%; transition: transform .7s var(--ease); }
	.settle .z { animation: settle 1.8s var(--ease) both .5s; }
	:global(a:hover) .z { transform: scale(1.045); }

	.is-photo img { object-fit: cover; }

	/* the store's cream plate: the shot is a square on white, multiplied onto it */
	.is-product { background: var(--plate); transition: background-color .4s ease; }
	.is-product img { object-fit: contain; mix-blend-mode: multiply; padding: 4.5cqw; }

	.is-plate { background: var(--card); box-shadow: inset 0 0 0 1px var(--line); transition: background-color .4s ease; }
	.is-plate svg { display: block; width: 100%; height: 100%; }
	.cap { position: absolute; left: 3cqw; bottom: 3cqw; display: none; flex-direction: column; gap: 1cqw; padding: 1.5cqw 1.9cqw 1.4cqw; background: var(--bg); border: 1px solid var(--line2); border-radius: 3px; }
	.k { font: 700 max(8.5px, 1.05cqw)/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); white-space: nowrap; }
	.n { font: 600 max(20px, 4.4cqw)/1 var(--mono); letter-spacing: -0.02em; font-variant-numeric: tabular-nums; color: var(--fg); }
	@container (min-width: 360px) {
		.cap { display: flex; }
	}
</style>
