<script lang="ts" module>
	/* Each section prints on its own cover stock, the way the real issues
	   change colour from one quarter to the next. A cover is a printed
	   object, so it keeps its colours in both the Ink and Paper themes. */
	type Stock = { bg: string; ink: string; mast: string; acc: string };
	const STOCK: Record<string, Stock> = {
		News: { bg: '#101011', ink: '#f3eee5', mast: '#f7931a', acc: '#f7931a' },
		Markets: { bg: '#0d0d0e', ink: '#f3eee5', mast: '#f7931a', acc: '#f7931a' },
		Policy: { bg: '#ece6da', ink: '#15130f', mast: '#b3261e', acc: '#b3261e' },
		Technology: { bg: '#10284a', ink: '#eef2f8', mast: '#f7931a', acc: '#f7931a' },
		Mining: { bg: '#f7931a', ink: '#120c04', mast: '#120c04', acc: '#120c04' },
		Culture: { bg: '#4b23b8', ink: '#f4f0ff', mast: '#a6e34f', acc: '#a6e34f' },
		Opinion: { bg: '#f4efe6', ink: '#15130f', mast: '#15130f', acc: '#d9730a' },
		Learn: { bg: '#163325', ink: '#eef3ea', mast: '#f2c94c', acc: '#f2c94c' }
	};
	// a photograph runs full bleed under a dark scrim; a product shot sits on the store's cream plate
	const PHOTO: Stock = { bg: '#0d0d0e', ink: '#ffffff', mast: '#ffffff', acc: '#f7931a' };
	const PRODUCT: Stock = { bg: '#ece6da', ink: '#15130f', mast: '#15130f', acc: '#a24c00' };

	/** the barcode in the corner: the same article always prints the same one */
	function bars(seed: number): string {
		let s = seed | 0, x = 0, out = '';
		const r = () => ((s = (s * 1103515245 + 12345) | 0) >>> 16) / 65536;
		while (x < 92) {
			const w = 1 + Math.floor(r() * 3);
			out += `<rect x="${x}" y="0" width="${w}" height="40"/>`;
			x += w + 1 + Math.floor(r() * 3);
		}
		return out;
	}
</script>

<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — an article as a printed cover.
	   Bitcoin Magazine is a magazine you can hold, so its thumbnails
	   are covers: the masthead across the top, the issue line, the
	   article's picture as the cover art, the headline as the cover
	   line, a barcode in the corner, a spine shadow and a little gloss.
	   It fills the width of its box and sets its own height (a US
	   magazine's 10 : 13). Everything is sized in container units,
	   so it reads the same as an 84px thumbnail or a 360px rack.
	   Under 170px wide the small print drops out and the section
	   name stands in for the cover line.
	   The picture is the article's own (photo, product shot or the
	   drawn plate from plate.ts), redrawn in the cover's colours.
	   ============================================================ */
	import BmLogo from './BmLogo.svelte';
	import { plateSvg } from './plate';

	let {
		a,
		eager = false,
		lines = true
	}: {
		a: { title: string; cat: string; tag?: string; art: 'photo' | 'product' | 'plate'; hero: string; block: number; seed?: number; motif?: number };
		/** above the fold: load the picture now */
		eager?: boolean;
		/** print the headline on the cover (off where the headline sits right beside it) */
		lines?: boolean;
	} = $props();

	const stock = $derived(a.art === 'photo' ? PHOTO : a.art === 'product' ? PRODUCT : (STOCK[a.cat] ?? STOCK.News));
	const svg = $derived(a.art === 'plate' ? plateSvg(a.cat, a.seed ?? a.block, a.motif) : '');
	const code = $derived(bars(a.seed ?? a.block));
	const kicker = $derived(a.tag && a.tag !== a.cat ? `${a.cat} · ${a.tag}` : a.cat);
</script>

<span
	class="mc is-{a.art}"
	aria-hidden="true"
	style="--c-bg:{stock.bg};--c-ink:{stock.ink};--c-mast:{stock.mast};--c-acc:{stock.acc}"
>
	<span class="in">
		<span class="art">
			{#if a.art === 'plate'}
				<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">{@html svg}</svg>
			{:else}
				<img src={a.hero} alt="" width={a.art === 'photo' ? 1280 : 900} height={a.art === 'photo' ? 720 : 900} loading={eager ? undefined : 'lazy'} />
			{/if}
		</span>

		<span class="mast"><BmLogo label="" /></span>
		<span class="dl"><span>{a.cat}</span><span class="mono">Block {a.block.toLocaleString('en-US')}</span></span>

		<span class="foot">
			{#if lines}
				<span class="kick">{kicker}</span>
				<span class="cl">{a.title}</span>
			{/if}
			<span class="word">{a.cat}</span>
			<span class="bc">
				<svg viewBox="0 0 92 40" preserveAspectRatio="none">{@html code}</svg>
				<span class="mono">{String(a.block).slice(-6)}</span>
			</span>
		</span>
	</span>
</span>

<style>
	.mc {
		position: relative; display: block; width: 100%; aspect-ratio: 10 / 13;
		container-type: inline-size; border-radius: 2px; overflow: hidden;
		background: var(--c-bg); color: var(--c-ink);
		box-shadow: 0 1px 1px rgba(0, 0, 0, .18), 0 2px 4px rgba(0, 0, 0, .16), 0 14px 28px -12px rgba(0, 0, 0, .5);
		transition: transform .45s var(--ease), box-shadow .45s var(--ease);
		/* the drawn plate reads these, so it prints in the cover's colours */
		--fg: var(--c-ink); --accent: var(--c-acc); --card: var(--c-bg); --on-accent: var(--c-bg);
	}
	:global(a:hover) .mc, :global(a:focus-visible) .mc {
		transform: translateY(-4px) rotate(-.6deg);
		box-shadow: 0 1px 1px rgba(0, 0, 0, .18), 0 4px 8px rgba(0, 0, 0, .14), 0 26px 40px -16px rgba(0, 0, 0, .55);
	}
	/* spine on the left, a soft gloss across the top */
	.mc::after {
		content: ''; position: absolute; inset: 0; pointer-events: none; z-index: 3;
		background:
			linear-gradient(90deg, rgba(0, 0, 0, .32) 0, rgba(255, 255, 255, .14) 1.1%, rgba(0, 0, 0, .06) 2.6%, transparent 5%),
			linear-gradient(118deg, transparent 38%, rgba(255, 255, 255, .09) 47%, transparent 58%);
	}
	.in { position: absolute; inset: 0; display: flex; flex-direction: column; padding: 5cqw 5.5cqw 5.5cqw 6.5cqw; }

	.art { position: absolute; inset: 0; z-index: 0; }
	.art svg, .art img { display: block; width: 100%; height: 100%; }
	.is-plate .art { top: 22cqw; }
	/* the cover line sits on the cover stock, fading up into the drawing */
	.is-plate .art::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 38%, color-mix(in srgb, var(--c-bg) 88%, transparent) 64%, var(--c-bg) 80%); }
	.is-photo .art img { object-fit: cover; }
	.is-photo .art::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, rgba(0, 0, 0, .62) 0, rgba(0, 0, 0, 0) 34%, rgba(0, 0, 0, 0) 46%, rgba(0, 0, 0, .82) 100%); }
	.is-product .art { top: 21cqw; bottom: 44cqw; background: var(--c-bg); }
	.is-product .art img { object-fit: contain; mix-blend-mode: multiply; padding: 2cqw 10cqw; }

	.mast { position: relative; z-index: 1; display: block; color: var(--c-ink); --logo-accent: var(--c-mast); }
	.mast :global(svg) { display: block; width: 100%; height: auto; }
	.dl {
		position: relative; z-index: 1; display: flex; justify-content: space-between; gap: 2cqw;
		margin-top: 2.2cqw; padding-top: 1.6cqw; border-top: max(1px, .35cqw) solid currentColor;
		font: 700 2.7cqw/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; white-space: nowrap;
	}
	.dl .mono { font-family: var(--mono); letter-spacing: .02em; }

	.foot { position: relative; z-index: 1; margin-top: auto; display: flex; flex-direction: column; gap: 2.4cqw; padding-right: 0; }
	.kick { align-self: flex-start; font: 800 2.9cqw/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--c-acc); }
	.is-photo .kick { background: var(--c-acc); color: #120c04; padding: 1.1cqw 1.4cqw .9cqw; }
	.cl {
		font: 500 7.8cqw/1.02 var(--serif); letter-spacing: -0.02em; text-wrap: balance;
		display: -webkit-box; -webkit-line-clamp: 4; line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden;
		padding-right: 22cqw; padding-bottom: .1em;
	}
	.word { display: none; font: 500 15cqw/.95 var(--serif); letter-spacing: -0.03em; overflow-wrap: anywhere; }
	.bc {
		position: absolute; right: 0; bottom: 0; display: flex; flex-direction: column; align-items: center; gap: .8cqw;
		width: 18cqw; padding: 1.6cqw 1.6cqw 1.2cqw; background: #fff; color: #000;
	}
	.bc svg { display: block; width: 100%; height: 8cqw; fill: #000; }
	.bc .mono { font: 500 2.2cqw/1 var(--mono); letter-spacing: .1em; }

	/* thumbnail size: the masthead, the art and the section name, nothing smaller */
	@container (max-width: 169px) {
		.dl, .kick, .cl, .bc { display: none; }
		.word { display: block; }
		.in { padding: 6cqw 6cqw 7cqw 7.5cqw; }
	}
	/* when the headline isn't printed, the section name is the cover line */
	.foot:not(:has(.cl)) .word { display: block; padding-right: 22cqw; }

	@media (prefers-reduced-motion: reduce) {
		.mc { transition: none; }
		:global(a:hover) .mc, :global(a:focus-visible) .mc { transform: none; }
	}
</style>
