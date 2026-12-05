<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the print edition (concept demo).
	   Where "Print" in the nav leads: the issue on the press now,
	   how to subscribe, and every issue still in print. Each cover
	   opens the store page that sells it (the paper and its shop are
	   one site). Content: src/lib/bm/cms.ts, from the store catalogue.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import { STORE_PATH, SUBSCRIBE_HREF } from '$lib/data/bm-store';

	let { data } = $props();
	const current = $derived(data.issues[0]);
	const rest = $derived(data.issues.slice(1));
	const no = (n?: number) => (n == null ? 'Special edition' : `Issue ${n}`);
</script>

<BmHead
	title="The Print Edition — Bitcoin Magazine"
	share="Bitcoin Magazine in print"
	description="Printed since 2012. The current issue, the archive still in print, and the annual subscription."
	image={current?.img}
/>

<BmShell kind="magazine" on="Print" note="Covers and prices are real store items, used to fill the layout. Nothing can be bought here.">
	<PageTitle eyebrow="In print since 2012" title="Print">
		{#snippet sub()}Print Bitcoin, <em>not money.</em> Four issues a year, made to be kept.{/snippet}
		{#snippet count()}<span class="mono">{data.issues.length}</span> issues in print{/snippet}
	</PageTitle>

	{#if current}
		<section class="now wrap" aria-labelledby="now-h">
			<a class="plate cover" href={current.href} aria-label="{current.title}, in the store">
				<img src={current.img} alt="{current.title} cover" width="900" height="900" fetchpriority="high" />
			</a>
			<div class="now-text">
				<p class="eyebrow">On the press now · {no(current.number)}</p>
				<h2 id="now-h">{current.title}</h2>
				<p class="lede">The current issue of Bitcoin Magazine, in a standard and a collector’s edition. Subscribers get it first, with the digital edition the day it is published.</p>
				<p class="acts">
					<a class="btn-sub big" href={SUBSCRIBE_HREF}>Subscribe to print</a>
					<a class="btn-ghost" href={current.href}>Buy this issue · <span class="mono">{current.price}</span></a>
				</p>
				<ul class="facts">
					<li><b>4</b><span>issues a year, one each quarter</span></li>
					<li><b>$79</b><span>a year, print and digital</span></li>
					<li><b>2012</b><span>the year of the first issue</span></li>
				</ul>
			</div>
		</section>
	{/if}

	<section class="arch wrap" aria-labelledby="arch-h">
		<div class="sec-head"><h2 id="arch-h">The archive</h2><a href="{STORE_PATH}?cat=Issues">All issues in the store →</a></div>
		<ul class="grid">
			{#each rest as i (i.slug)}
				<li>
					<a href={i.href}>
						<span class="plate"><img src={i.img} alt="{i.title} cover" loading="lazy" width="900" height="900" /></span>
						<span class="eyebrow">{no(i.number)}{i.tag ? ` · ${i.tag}` : ''}</span>
						<h3><span class="u">{i.title}</span></h3>
						<span class="price mono">{i.price}</span>
					</a>
				</li>
			{/each}
		</ul>
	</section>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	.now { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(24px, 5vw, 72px); align-items: center; padding-top: clamp(20px, 2.6vw, 32px); padding-bottom: clamp(40px, 6vw, 80px); position: relative; }
	.now::before { content: ''; position: absolute; left: var(--gut); right: var(--gut); top: 0; height: 1px; background: var(--fg); }
	.cover { animation: unveil 1.1s cubic-bezier(.7,0,.2,1) both .45s; }
	.cover:hover img, .grid a:hover .plate img { transform: scale(1.04); }
	.now-text { display: flex; flex-direction: column; gap: 18px; min-width: 0; animation: rise .9s var(--ease) both .7s; }
	.now-text h2 { font: 500 clamp(40px, 5.4vw, 80px)/.98 var(--serif); letter-spacing: -0.03em; text-wrap: balance; }
	.lede { font: 400 clamp(18px, 1.5vw, 21px)/1.45 var(--serif); color: var(--fg2); max-width: 46ch; }
	.acts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; margin-top: 6px; }
	.acts .btn-ghost { min-height: 50px; }
	.facts { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-top: 14px; padding-top: 20px; border-top: 1px solid var(--line); }
	.facts li { display: flex; flex-direction: column; gap: 6px; }
	.facts b { font: 500 clamp(28px, 3vw, 40px)/1 var(--serif); letter-spacing: -0.02em; }
	.facts span { font: 500 12px/1.35 var(--sans); color: var(--muted); }

	.arch { padding-bottom: clamp(48px, 6vw, 88px); }
	.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(24px, 3vw, 40px) clamp(16px, 2vw, 28px); margin-top: 24px; }
	.grid a { display: flex; flex-direction: column; gap: 10px; }
	.grid .plate { margin-bottom: 4px; }
	.grid h3 { font: 500 clamp(20px, 1.8vw, 25px)/1.12 var(--serif); }
	.price { font-size: 12.5px; color: var(--fg2); }
	@media (max-width: 1000px) { .grid { grid-template-columns: repeat(3, minmax(0, 1fr)); } }
	@media (max-width: 760px) {
		.now { grid-template-columns: 1fr; }
		.grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
	}
</style>
