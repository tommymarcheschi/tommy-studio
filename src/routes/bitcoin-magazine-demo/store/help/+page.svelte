<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine Store — help (concept demo).
	   The answers a buyer looks for before paying: shipping,
	   returns, paying in bitcoin, the subscription. Every answer
	   restates what the product pages and the bag already say; the
	   real store's own terms replace them.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import { STORE_PATH, SUBSCRIBE_HREF } from '$lib/data/bm-store';

	const groups = [
		{
			id: 'shipping', title: 'Shipping',
			qa: [
				['Where do you ship?', 'Worldwide. Orders leave in 2–3 business days.'],
				['What does shipping cost?', 'Free and tracked on orders over $100. Below that it is worked out from your address at checkout, before you pay.']
			]
		},
		{
			id: 'returns', title: 'Returns',
			qa: [['Can I return something?', 'Unopened items can be returned within 30 days.']]
		},
		{
			id: 'paying', title: 'Paying',
			qa: [
				['How can I pay?', 'In bitcoin over Lightning or on-chain, or with a card. One checkout, three rails.'],
				['Is this checkout live?', 'No. This is a concept demo: the bag and the order review work, and it stops before payment.']
			]
		},
		{
			id: 'subscription', title: 'The subscription',
			qa: [
				['What do I get?', 'Four print issues a year, one each quarter, and the digital edition of each the day it is published.'],
				['How does it bill?', 'Once a year. It renews yearly until you cancel.']
			]
		}
	];
</script>

<BmHead title="Help — Bitcoin Magazine Store" description="Shipping, returns, paying in bitcoin and the print subscription." site="Bitcoin Magazine Store" />

<BmShell kind="store" note="Terms shown for the layout. Not a live store.">
	<header class="wrap head">
		<p class="eyebrow">The Store</p>
		<h1>Help</h1>
		<nav aria-label="On this page">{#each groups as g}<a href="#{g.id}">{g.title}</a>{/each}</nav>
	</header>

	<div class="wrap body">
		{#each groups as g}
			<section id={g.id} aria-labelledby="{g.id}-h">
				<h2 id="{g.id}-h">{g.title}</h2>
				<dl>
					{#each g.qa as [q, a]}
						<div><dt>{q}</dt><dd>{a}</dd></div>
					{/each}
				</dl>
			</section>
		{/each}
		<p class="acts">
			<a class="btn-sub" href={STORE_PATH}>Back to the store</a>
			<a class="btn-ghost" href={SUBSCRIBE_HREF}>The print subscription →</a>
		</p>
	</div>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.head { padding-top: clamp(32px, 5vw, 64px); }
	.head .eyebrow { animation: rise .7s var(--ease) both .15s; }
	h1 { font: 500 clamp(56px, 10vw, 140px)/.92 var(--serif); letter-spacing: -0.04em; margin-top: 12px; animation: rise .9s var(--ease) both .25s; }
	nav { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 22px; animation: rise .8s var(--ease) both .4s; }
	nav a { display: inline-flex; align-items: center; min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line2); font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--fg2); transition: color .2s, border-color .2s; }
	nav a:hover { color: var(--accent-text); border-color: var(--accent); }
	.body { padding-top: clamp(24px, 3vw, 40px); padding-bottom: clamp(48px, 6vw, 96px); animation: rise .9s var(--ease) both .55s; }
	section { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.2fr); gap: 12px 40px; border-top: 1px solid var(--fg); padding: 18px 0 clamp(24px, 3vw, 40px); scroll-margin-top: 90px; }
	h2 { font: 500 clamp(28px, 3vw, 40px)/1.05 var(--serif); letter-spacing: -0.02em; }
	dl { margin: 0; }
	dl div { padding: 16px 0; border-bottom: 1px solid var(--line); }
	dl div:first-child { padding-top: 6px; }
	dt { font: 500 clamp(20px, 1.8vw, 24px)/1.2 var(--serif); }
	dd { margin: 8px 0 0; font: 500 14.5px/1.55 var(--sans); color: var(--fg2); max-width: 62ch; }
	.acts { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
	@media (max-width: 760px) { section { grid-template-columns: 1fr; } }
</style>
