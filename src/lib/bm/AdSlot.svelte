<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — a display ad, in one of the site's two
	   sizes: the 970 × 250 billboard (300 × 250 on a phone) and the
	   300 × 250 box. Always labelled "Advertisement", always the
	   same size before anything loads, so the page never jumps.
	   Until a slot is sold it runs a house ad for one of Bitcoin
	   Magazine's own products, as bitcoinmagazine.com does today:
	   Bitcoin Magazine Pro on the billboard, the print
	   subscription in the box.
	   Real build: the ad server's tag goes inside .ad-box, keyed by
	   the placement id.
	   ============================================================ */
	import Placement from './Placement.svelte';
	import BmLogo from './BmLogo.svelte';
	import { SUBSCRIBE_HREF } from '$lib/data/bm-store';

	let { id, size }: { id: string; size: 'billboard' | 'box' } = $props();

	// a calm line for the Pro creative's chart
	const pts = [62, 58, 60, 52, 55, 47, 50, 41, 44, 38, 42, 33, 36, 28, 31, 24, 27, 20];
	const line = pts.map((y, i) => `${(i / (pts.length - 1)) * 100},${y}`).join(' ');
</script>

<Placement {id}>
	<aside class="ad {size}" aria-label="Advertisement">
		<span class="ad-l">Advertisement</span>
		<div class="ad-box">
			{#if size === 'billboard'}
				<a class="pro" href="https://www.bitcoinmagazinepro.com/" target="_blank" rel="sponsored noopener">
					<span class="pro-copy">
						<span class="pro-id"><span class="pro-logo"><BmLogo label="" /></span><b>PRO</b></span>
						<span class="pro-h">The charts the market watches.</span>
						<span class="pro-d">On-chain data, research and alerts from Bitcoin Magazine Pro.</span>
						<span class="pro-cta">Explore Pro <span aria-hidden="true">↗</span></span>
					</span>
					<svg class="pro-chart" viewBox="0 0 100 70" preserveAspectRatio="none" aria-hidden="true">
						<defs><linearGradient id="pro-g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#f7931a" stop-opacity=".35" /><stop offset="1" stop-color="#f7931a" stop-opacity="0" /></linearGradient></defs>
						{#each [14, 28, 42, 56] as y}<line x1="0" x2="100" y1={y} y2={y} />{/each}
						<polygon points="0,70 {line} 100,70" fill="url(#pro-g)" />
						<polyline points={line} />
					</svg>
				</a>
			{:else}
				<a class="sub" href={SUBSCRIBE_HREF}>
					<span class="sub-cov"><img src="/bmag/products/p16.webp" alt="" width="900" height="900" loading="lazy" /></span>
					<span class="sub-copy">
						<span class="sub-k">Bitcoin Magazine in print</span>
						<span class="sub-h">Print Bitcoin, <em>not money.</em></span>
						<span class="sub-d">Four collector’s issues a year, delivered.</span>
						<span class="sub-cta">Subscribe</span>
					</span>
				</a>
			{/if}
		</div>
	</aside>
</Placement>

<style>
	.ad { display: flex; flex-direction: column; align-items: center; gap: 8px; margin: 0 auto; }
	.ad-l { align-self: stretch; text-align: center; font: 600 9px/1 var(--sans); letter-spacing: .18em; text-transform: uppercase; color: var(--muted); }
	.ad-box { position: relative; width: 100%; overflow: hidden; border-radius: 6px; background: var(--bg2); }
	.ad-box > a { position: absolute; inset: 0; display: flex; text-decoration: none; }

	/* the sizes are held before anything loads */
	.billboard { width: min(970px, 100%); }
	.billboard .ad-box { aspect-ratio: 970 / 250; }
	.box { width: 300px; max-width: 100%; }
	.box .ad-box { aspect-ratio: 300 / 250; }

	/* ---------- house ad: Bitcoin Magazine Pro (billboard) ---------- */
	.pro { background: radial-gradient(120% 140% at 100% 0%, #24170a 0%, #0b0b0d 55%); color: #f3eee5; border: 1px solid #26262b; border-radius: inherit; align-items: stretch; }
	.pro-copy { position: relative; z-index: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; padding: 0 0 0 clamp(20px, 4%, 44px); width: 52%; }
	.pro-id { display: inline-flex; align-items: center; gap: 10px; }
	.pro-logo :global(svg) { height: 22px; width: auto; color: #f3eee5; display: block; }
	.pro-id b { font: 800 11px/1 var(--sans); letter-spacing: .16em; padding: 4px 6px; border-radius: 3px; background: #f7931a; color: #1a1206; }
	.pro-h { font: 500 clamp(22px, 3.1vw, 36px)/1.02 var(--serif); letter-spacing: -0.02em; }
	.pro-d { font: 500 13px/1.45 var(--sans); color: #b8b3aa; max-width: 40ch; }
	.pro-cta { align-self: flex-start; padding: 9px 16px; border-radius: 999px; background: #f7931a; color: #1a1206; font: 700 12px/1 var(--sans); }
	.pro-chart { position: absolute; right: 0; bottom: 0; width: 56%; height: 82%; }
	.pro-chart line { stroke: rgba(255,255,255,.06); stroke-width: .4; vector-effect: non-scaling-stroke; }
	.pro-chart polyline { fill: none; stroke: #f7931a; stroke-width: 2.2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
	.pro:hover .pro-cta { filter: brightness(1.08); }

	/* ---------- house ad: the print subscription (box) ---------- */
	.sub { background: #ece6da; color: #15130f; align-items: center; gap: 14px; padding: 18px; border-radius: inherit; box-shadow: inset 0 0 0 1px rgba(21, 19, 15, .12); }
	.sub-cov { flex: 0 0 42%; align-self: stretch; overflow: hidden; border-radius: 3px; background: #fff; box-shadow: 0 14px 28px -14px rgba(0,0,0,.45); }
	.sub-cov img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.32); display: block; }
	.sub-copy { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.sub-k { font: 700 8.5px/1.2 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: #a24c00; }
	.sub-h { font: 500 23px/1.02 var(--serif); letter-spacing: -0.02em; }
	.sub-h em { font-style: italic; color: #a24c00; }
	.sub-d { font: 500 11.5px/1.4 var(--sans); color: #4a463f; }
	.sub-cta { align-self: flex-start; margin-top: 4px; padding: 8px 14px; border-radius: 999px; background: #15130f; color: #f2ede3; font: 700 11.5px/1 var(--sans); }

	@media (max-width: 640px) {
		.billboard { width: 300px; }
		.billboard .ad-box { aspect-ratio: 300 / 250; }
		.pro-copy { width: auto; padding: 22px; justify-content: flex-start; }
		.pro-d { display: none; }
		.pro-chart { width: 100%; height: 46%; opacity: .7; }
	}
</style>
