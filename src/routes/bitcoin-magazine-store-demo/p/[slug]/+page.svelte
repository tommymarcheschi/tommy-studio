<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine Store — a product page (concept demo).
	   One level below the store grid: every card title links here.
	   Reads the shared catalogue and writes the same saved bag
	   (bmag-store-bag-v1) the store's drawer reads, so a piece added
	   here is waiting in the bag back on the store. No checkout.
	   ============================================================ */
	import { onMount } from 'svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import { STORE_PATH, productHref, readBag, writeBag, addToBag, type BagLine } from '$lib/data/bm-store';

	let { data } = $props();
	const p = $derived(data.product);
	const options = $derived((p.options?.length ?? 0) > 1 ? p.options! : []);
	const buyable = $derived(!p.auction && p.status !== 'sold_out');

	let picked = $state(''); // the chosen format's label; empty means the first one
	const opt = $derived(options.find((o) => o.label === picked) ?? options[0]);
	const price = $derived(opt?.price ?? p.price);

	// ---------- the bag (shared with the store through localStorage) ----------
	let bag = $state<BagLine[]>([]);
	let added = $state(false);
	let full = $state(false); // every unit in stock is already in the bag
	let addedTimer: ReturnType<typeof setTimeout>;
	const bagCount = $derived(bag.reduce((n, l) => n + l.qty, 0));
	const bagHref = `${STORE_PATH}?bag=open`;

	function add() {
		// read the saved bag first, so a change made in another tab isn't overwritten
		const next = readBag();
		const ok = addToBag(next, p, opt);
		if (ok) writeBag(next);
		bag = next;
		full = !ok;
		added = ok;
		clearTimeout(addedTimer);
		addedTimer = setTimeout(() => (added = false), 2400);
	}
	// a new product: start from its first format and a clean button
	$effect(() => {
		p.id;
		picked = '';
		added = false;
		full = false;
	});

	let broken = $state<Record<string, boolean>>({});
	function guard(img: HTMLImageElement, id: string) {
		const bad = () => (broken[id] = true);
		if (img.complete && !img.naturalWidth) bad(); // failed before hydration
		img.addEventListener('error', bad);
		return { destroy: () => img.removeEventListener('error', bad) };
	}

	onMount(() => {
		bag = readBag();
		const sync = (e: StorageEvent) => { if (e.key === null || e.key === 'bmag-store-bag-v1') bag = readBag(); };
		addEventListener('storage', sync);
		return () => { removeEventListener('storage', sync); clearTimeout(addedTimer); };
	});

	const blurb = $derived(
		p.blurb ??
			'An original piece from the Bitcoin Magazine store, fulfilled worldwide. Pay in Bitcoin over Lightning or on-chain, or with a card at checkout.'
	);
	const title = $derived(`${p.title} — Bitcoin Magazine Store`);
	const desc = $derived(`${p.title}, ${price}. ${blurb}`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex" />
	<meta name="description" content={desc} />
	<meta property="og:type" content="product" />
	<meta property="og:site_name" content="Bitcoin Magazine Store" />
	<meta property="og:title" content={p.title} />
	<meta property="og:description" content={desc} />
	{#if p.img}<meta property="og:image" content={p.img} />{/if}
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={p.title} />
	<meta name="twitter:description" content={desc} />
	{#if p.img}
		<meta name="twitter:image" content={p.img} />
		<link rel="preload" as="image" href={p.img} />
	{/if}
</svelte:head>

{#snippet bagLink()}
	<a class="bag-btn" class:pulse={added} href={bagHref} aria-label="Open bag, {bagCount} item{bagCount === 1 ? '' : 's'}">
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8h13l-1 12h-11z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
		<span>Bag</span><b>{bagCount}</b>
	</a>
{/snippet}

{#snippet pic(q: { id: string; img?: string; cat: string; title: string }, eager: boolean)}
	{#if q.img && !broken[q.id]}
		<img src={q.img} alt={eager ? q.title : ''} width="900" height="900" loading={eager ? undefined : 'lazy'} fetchpriority={eager ? 'high' : undefined} use:guard={q.id} />
	{:else}
		<span class="noimg"><b aria-hidden="true">{q.cat.slice(0, 1)}</b><span>Image to come</span></span>
	{/if}
{/snippet}

<BmShell kind="store" on={p.cat} note="Not a live checkout. Nothing can be bought here." actions={bagLink}>
	<p class="sr" aria-live="polite">{added ? 'Added to bag' : full ? 'No more in stock' : ''}</p>

	<nav class="crumbs wrap" aria-label="Breadcrumb">
		<a href={STORE_PATH}>Store</a><span aria-hidden="true">/</span>
		<a href="{STORE_PATH}?cat={encodeURIComponent(p.cat)}">{p.cat}</a><span aria-hidden="true">/</span>
		<span aria-current="page">{p.title}</span>
	</nav>

	{#key p.id}
		<section class="pdp wrap" aria-labelledby="pdp-h">
			<div class="plate big">
				{@render pic(p, true)}
				{#if p.status === 'sold_out'}<span class="ptag dark">Sold out</span>{:else if p.tag}<span class="ptag">{p.tag}</span>{/if}
			</div>

			<div class="info">
				<p class="eyebrow">{p.cat}</p>
				<h1 id="pdp-h">{p.title}</h1>
				<p class="price">{price}</p>
				<p class="blurb">{blurb}</p>

				{#if options.length}
					<div class="opts" role="group" aria-label="Choose a format">
						{#each options as o}
							<button class="opt" class:on={opt?.label === o.label} aria-pressed={opt?.label === o.label} onclick={() => (picked = o.label)}>
								<span>{o.label}</span><b>{o.price}</b>
							</button>
						{/each}
					</div>
				{/if}

				{#if p.stock != null && p.stock <= 5 && buyable}<p class="stock">Only <span class="mono">{p.stock}</span> left</p>{/if}

				<div class="buy">
					{#if buyable}
						<button class="btn-sub big" class:done={added} onclick={add}>
							{added ? 'Added ✓' : p.status === 'preorder' ? 'Pre-order' : 'Add to bag'}
						</button>
					{:else}
						<button class="btn-sub big" aria-disabled="true">{p.auction ? 'Auction lot' : 'Sold out'}</button>
					{/if}
					{#if bagCount}<a class="btn-ghost view" href={bagHref}>View bag (<span class="mono">{bagCount}</span>) <span aria-hidden="true">→</span></a>{/if}
				</div>
				{#if full}<p class="stock">That’s every copy we have. It’s all in your bag.</p>{/if}

				<p class="pay" aria-label="Ways to pay"><span>⚡ Lightning</span><span>₿ On-chain</span><span>◆ Card</span></p>

				<dl class="facts">
					<div><dt>Shipping</dt><dd>Free and tracked on orders over <span class="mono">$100</span>. Ships worldwide in <span class="mono">2–3</span> business days.</dd></div>
					<div><dt>Returns</dt><dd>Unopened items can be returned within <span class="mono">30</span> days.</dd></div>
					<div><dt>Checkout</dt><dd>Concept demo. The bag works, but checkout isn’t live and no payment is taken.</dd></div>
				</dl>
			</div>
		</section>

		<section class="also wrap" aria-labelledby="also-h">
			<div class="sec-head">
				<h2 id="also-h">You might also like</h2>
				<a href={STORE_PATH}>All products →</a>
			</div>
			<ul class="rail">
				{#each data.related as r (r.id)}
					<li>
						<a href={productHref(r)}>
							<span class="plate">
								{@render pic(r, false)}
								{#if r.tag}<span class="ptag">{r.tag}</span>{/if}
							</span>
							<span class="rcat">{r.cat}</span>
							<h3><span class="u">{r.title}</span></h3>
							<span class="rprice">{r.price}</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/key}
</BmShell>

<style>
	/* bag link in the utility strip (same pill as the store's bag button) */
	.bag-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 6px 0 14px; border-radius: 999px; border: 1px solid var(--accent); color: var(--fg); font: 700 12px/1 var(--sans); letter-spacing: .02em; transition: background-color .2s; }
	.bag-btn svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
	.bag-btn b { display: grid; place-items: center; min-width: 26px; height: 26px; padding: 0 7px; border-radius: 999px; background: var(--accent); color: var(--on-accent); font: 700 11.5px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.bag-btn:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); }
	.bag-btn.pulse b { animation: pop .5s var(--ease); }
	@keyframes pop { 40% { transform: scale(1.35); } }

	.crumbs { display: flex; align-items: center; gap: 8px; padding-top: 18px; font: 500 12px/1.3 var(--sans); color: var(--muted); min-width: 0; }
	.crumbs a { color: var(--fg2); white-space: nowrap; transition: color .2s; }
	.crumbs a:hover { color: var(--accent-text); }
	.crumbs span[aria-current] { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; min-width: 0; }

	.pdp { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr); gap: clamp(28px, 5vw, 80px); align-items: start; padding-top: clamp(18px, 2.4vw, 32px); padding-bottom: clamp(48px, 6vw, 88px); }
	.plate.big { border-radius: 12px; position: sticky; top: 24px; box-shadow: 0 40px 80px -48px rgba(0, 0, 0, .6); }
	.noimg { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #6f695f; font: 500 11px/1 var(--sans); }
	.noimg b { font: 500 clamp(40px, 12vw, 120px)/1 var(--serif); color: #15130f; opacity: .22; }
	.ptag { position: absolute; top: 12px; left: 12px; max-width: calc(100% - 24px); background: var(--accent); color: var(--on-accent); font: 700 9.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; padding: 5px 7px 4px; border-radius: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.ptag.dark { background: #15130f; color: #f3eee5; }

	.info { display: flex; flex-direction: column; min-width: 0; padding-top: clamp(0px, 2vw, 28px); }
	h1 { font: 500 clamp(34px, 4.2vw, 60px)/1.02 var(--serif); letter-spacing: -0.025em; margin-top: 14px; text-wrap: balance; overflow-wrap: anywhere; }
	.price { font: 600 clamp(22px, 2.2vw, 28px)/1 var(--mono); font-variant-numeric: tabular-nums; margin-top: 20px; }
	.blurb { font: 400 clamp(18px, 1.5vw, 20px)/1.5 var(--serif); color: var(--fg2); max-width: 52ch; margin-top: 18px; }

	.opts { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 26px; }
	.opt { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line2); background: none; font: 700 12px/1 var(--sans); cursor: pointer; transition: border-color .2s, background-color .2s, color .2s; }
	.opt b { font: 500 12px/1 var(--mono); color: var(--fg2); }
	.opt:hover { border-color: var(--accent); }
	.opt.on { background: var(--fg); border-color: var(--fg); color: var(--bg); }
	.opt.on b { color: inherit; }

	.stock { font: 600 12.5px/1.4 var(--sans); color: var(--down); margin-top: 16px; }
	.buy { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 26px; }
	.buy .btn-sub { min-width: 220px; min-height: 50px; }
	.buy .view { min-height: 50px; }
	.pay { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 18px; font: 500 12px/1 var(--sans); color: var(--fg2); }
	.pay span { border: 1px solid var(--line2); border-radius: 999px; padding: 7px 11px; }

	.facts { margin: 30px 0 0; border-top: 1px solid var(--line); }
	.facts div { display: grid; grid-template-columns: 96px minmax(0, 1fr); gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); }
	.facts dt { font: 700 10.5px/1.6 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
	.facts dd { margin: 0; font: 400 16.5px/1.45 var(--serif); color: var(--fg2); }
	.facts .mono { font-size: .86em; }

	.also { padding-bottom: clamp(48px, 6vw, 88px); }
	.rail { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(14px, 1.8vw, 24px); margin-top: 24px; }
	.rail a { display: flex; flex-direction: column; height: 100%; }
	.rail a:hover .plate :global(img) { transform: scale(1.045); }
	.rcat { font: 700 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); margin: 14px 0 8px; }
	.rail h3 { font: 500 19px/1.18 var(--serif); overflow-wrap: anywhere; margin-bottom: 12px; }
	.rprice { margin-top: auto; padding-top: 10px; border-top: 1px solid var(--line); font: 600 13.5px/1 var(--mono); font-variant-numeric: tabular-nums; }

	@media (max-width: 900px) {
		.pdp { grid-template-columns: 1fr; gap: 24px; }
		.plate.big { position: relative; top: 0; max-width: 560px; width: 100%; margin: 0 auto; }
		.info { padding-top: 0; }
		.rail { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 12px; }
	}
	@media (max-width: 760px) {
		.bag-btn { padding-left: 12px; gap: 6px; }
		.bag-btn > span { display: none; }
		.buy .btn-sub, .buy .view { flex: 1 1 100%; min-width: 0; }
		.rail h3 { font-size: 17px; }
		.facts div { grid-template-columns: 1fr; gap: 4px; }
	}
</style>
