<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine Store — checkout (concept demo).
	   Where the bag's "Checkout" leads: the saved bag as an order,
	   the details an order needs, and the three ways to pay.
	   It stops there. Nothing typed here is sent or stored, and
	   "Place order" does nothing: taking payment needs the backend
	   (BTCPay for Lightning and on-chain, Stripe for cards), which
	   then writes the order to the orders table.
	   ============================================================ */
	import { onMount } from 'svelte';
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import { STORE_PATH, readBag, money, type BagLine } from '$lib/data/bm-store';
	import { getLive } from '$lib/bm/live.svelte';

	const live = getLive();
	let bag = $state<BagLine[]>([]);
	let ready = $state(false);
	onMount(() => {
		bag = readBag();
		ready = true;
	});

	const RAILS = [
		{ id: 'lightning', mark: '⚡', name: 'Lightning', note: 'Scan an invoice. Settles in seconds.' },
		{ id: 'onchain', mark: '₿', name: 'On-chain', note: 'Pay to an address. Confirmed in the next blocks.' },
		{ id: 'card', mark: '◆', name: 'Card', note: 'Visa, Mastercard or Amex.' }
	] as const;
	let rail = $state<(typeof RAILS)[number]['id']>('lightning');

	const count = $derived(bag.reduce((n, l) => n + l.qty, 0));
	const subtotal = $derived(bag.reduce((n, l) => n + l.unit * l.qty, 0));
	const freeShip = $derived(subtotal >= 100);
	const sats = $derived(Math.round((subtotal / live.price) * 1e8));
</script>

<BmHead title="Checkout — Bitcoin Magazine Store" description="Review your order from the Bitcoin Magazine Store." site="Bitcoin Magazine Store" />

<BmShell kind="store" note="Not a live checkout. Nothing typed here is sent, and no payment is taken.">
	<nav class="crumbs wrap" aria-label="Breadcrumb">
		<a href={STORE_PATH}>Store</a><span aria-hidden="true">/</span><span aria-current="page">Checkout</span>
	</nav>

	<header class="wrap head">
		<h1>Checkout</h1>
	</header>

	{#if ready && !bag.length}
		<section class="wrap empty">
			<p>Your bag is empty.</p>
			<a class="btn-sub" href={STORE_PATH}>Browse the store</a>
		</section>
	{:else}
		<div class="co wrap" class:wait={!ready}>
			<form class="form" onsubmit={(e) => e.preventDefault()} novalidate>
				<fieldset>
					<legend><span class="mono">1</span> Contact</legend>
					<label class="f"><span>Email, for the receipt</span><input type="email" autocomplete="email" placeholder="you@email.com" /></label>
				</fieldset>
				<fieldset>
					<legend><span class="mono">2</span> Ship to</legend>
					<label class="f"><span>Full name</span><input type="text" autocomplete="name" /></label>
					<label class="f"><span>Address</span><input type="text" autocomplete="street-address" /></label>
					<div class="two">
						<label class="f"><span>City</span><input type="text" autocomplete="address-level2" /></label>
						<label class="f"><span>Postcode</span><input type="text" autocomplete="postal-code" /></label>
					</div>
					<label class="f"><span>Country</span><input type="text" autocomplete="country-name" /></label>
				</fieldset>
				<fieldset>
					<legend><span class="mono">3</span> Pay with</legend>
					<div class="rails" role="radiogroup" aria-label="Ways to pay">
						{#each RAILS as r}
							<label class="rail" class:on={rail === r.id}>
								<input type="radio" name="rail" value={r.id} bind:group={rail} />
								<span class="mark" aria-hidden="true">{r.mark}</span>
								<span class="rt"><b>{r.name}</b><span>{r.note}</span></span>
							</label>
						{/each}
					</div>
				</fieldset>
			</form>

			<aside class="sum" aria-labelledby="sum-h">
				<h2 id="sum-h">Your order <span class="mono">{count}</span></h2>
				<ul>
					{#each bag as l (l.key)}
						<li>
							<span class="thumb">{#if l.img}<img src={l.img} alt="" width="120" height="120" />{/if}</span>
							<span class="lt">
								<b>{l.title}</b>
								<span>{[l.option, l.note].filter(Boolean).join(' · ')}{l.option || l.note ? ' · ' : ''}Qty <span class="mono">{l.qty}</span></span>
							</span>
							<span class="mono px">{money(l.unit * l.qty)}</span>
						</li>
					{/each}
				</ul>
				<dl>
					<div><dt>Subtotal</dt><dd class="mono">{money(subtotal)}</dd></div>
					<div><dt>Shipping</dt><dd>{freeShip ? 'Free, tracked' : 'Worked out from your address'}</dd></div>
					<div class="total"><dt>Total</dt><dd class="mono">{money(subtotal)}{freeShip ? '' : ' + shipping'}</dd></div>
					{#if rail !== 'card'}<div class="sats"><dt>In bitcoin, now</dt><dd class="mono">{sats.toLocaleString('en-US')} sats</dd></div>{/if}
				</dl>
				<button class="btn-sub big wide" type="button" aria-disabled="true">Place order</button>
				<p class="note">Concept demo: this is where it stops. Payment is connected with the backend, and nothing above is sent or saved.</p>
				<a class="back" href={STORE_PATH}><span aria-hidden="true">←</span> Keep shopping</a>
			</aside>
		</div>
	{/if}
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.crumbs { display: flex; flex-wrap: wrap; gap: 8px; padding-top: 18px; font: 500 12px/1.3 var(--sans); color: var(--muted); }
	.crumbs a:hover { color: var(--accent-text); }
	.crumbs [aria-current] { color: var(--fg2); }
	.head h1 { font: 500 clamp(48px, 8vw, 104px)/.95 var(--serif); letter-spacing: -0.035em; margin-top: clamp(16px, 3vw, 36px); animation: rise .9s var(--ease) both .2s; }
	.empty { display: flex; flex-direction: column; align-items: flex-start; gap: 20px; padding-top: 32px; padding-bottom: clamp(72px, 12vw, 160px); }
	.empty p { font: 400 clamp(22px, 2.4vw, 30px)/1.3 var(--serif); color: var(--fg2); }

	.co { display: grid; grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr); gap: clamp(28px, 5vw, 80px); align-items: start; margin-top: clamp(20px, 3vw, 36px); padding-bottom: clamp(48px, 6vw, 96px); animation: rise .9s var(--ease) both .4s; }
	.co.wait { visibility: hidden; }
	fieldset { border: 0; border-top: 1px solid var(--fg); margin: 0 0 clamp(24px, 3vw, 36px); padding: 16px 0 0; display: flex; flex-direction: column; gap: 14px; min-width: 0; }
	legend { float: left; width: 100%; padding: 0; margin-bottom: 4px; font: 500 clamp(24px, 2.4vw, 30px)/1.1 var(--serif); letter-spacing: -0.015em; display: flex; align-items: baseline; gap: 12px; }
	legend .mono { font-size: 12px; color: var(--accent-text); }
	legend + * { clear: both; }
	.f { display: flex; flex-direction: column; gap: 7px; min-width: 0; }
	.f > span { font: 700 10.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--fg2); }
	.f input { height: 48px; padding: 0 14px; border-radius: 8px; border: 1px solid var(--line2); background: var(--card); color: var(--fg); font: 500 15px/1 var(--sans); min-width: 0; }
	.f input::placeholder { color: var(--muted); }
	.f input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
	.two { display: grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap: 12px; }
	.rails { display: flex; flex-direction: column; gap: 8px; }
	.rail { position: relative; display: flex; align-items: center; gap: 14px; padding: 14px 16px; border: 1px solid var(--line2); border-radius: 10px; cursor: pointer; transition: border-color .2s, background-color .2s; }
	.rail input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
	.rail:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }
	.rail.on { border-color: var(--accent); background: var(--chip); }
	.mark { display: grid; place-items: center; width: 36px; height: 36px; flex-shrink: 0; border-radius: 50%; background: var(--bg2); border: 1px solid var(--line); font-size: 16px; }
	.rail.on .mark { background: var(--accent); color: var(--on-accent); border-color: var(--accent); }
	.rt { display: flex; flex-direction: column; gap: 4px; }
	.rt b { font: 500 20px/1.1 var(--serif); }
	.rt span { font: 500 12.5px/1.35 var(--sans); color: var(--fg2); }

	.sum { position: sticky; top: 84px; background: var(--bg2); border: 1px solid var(--line); border-radius: 14px; padding: clamp(18px, 2.4vw, 28px); }
	.sum h2 { display: flex; align-items: baseline; gap: 10px; font: 500 28px/1.1 var(--serif); letter-spacing: -0.015em; }
	.sum h2 .mono { font-size: 12px; color: var(--muted); }
	.sum ul { margin-top: 14px; border-top: 1px solid var(--line); }
	.sum li { display: grid; grid-template-columns: 56px minmax(0, 1fr) auto; gap: 14px; align-items: center; padding: 14px 0; border-bottom: 1px solid var(--line); }
	.thumb { display: block; width: 56px; height: 56px; border-radius: 6px; background: var(--plate); overflow: hidden; }
	.thumb img { width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; display: block; }
	.lt { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
	.lt b { font: 500 18px/1.15 var(--serif); }
	.lt > span { font: 500 12px/1.3 var(--sans); color: var(--muted); }
	.px { font-size: 13px; }
	dl { margin: 6px 0 18px; }
	dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 10px 0; }
	dt { font: 500 13px/1.3 var(--sans); color: var(--fg2); }
	dd { margin: 0; font: 500 13px/1.3 var(--sans); text-align: right; }
	dd.mono { font-family: var(--mono); }
	.total { border-top: 1px solid var(--line2); margin-top: 4px; padding-top: 14px; }
	.total dt { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; }
	.total dd { font-size: 20px; font-weight: 600; }
	.sats dd { color: var(--accent-text); }
	.note { margin-top: 12px; font: 500 12px/1.5 var(--sans); color: var(--fg2); }
	.back { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; margin-top: 8px; font: 700 12px/1 var(--sans); }
	.back:hover { color: var(--accent-text); }
	@media (max-width: 900px) { .co { grid-template-columns: 1fr; } .sum { position: static; order: -1; } }
</style>
