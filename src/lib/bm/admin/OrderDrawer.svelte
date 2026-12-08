<script lang="ts">
	/* An order, opened from any list: who, what, the money, how it was
	   paid, where it's going and everything that happened to it. The
	   foot carries the one next step for its state. */
	import { admin, physical, type Order } from './store.svelte';
	import { ORDER } from './status';
	import { ago, usd } from './sections';
	import { ui } from './ui.svelte';
	import Pill from './Pill.svelte';
	import Money from './Money.svelte';
	import Thumb from './Thumb.svelte';
	import Icon from './Icon.svelte';
	import { getLive } from '$lib/bm/live.svelte';
	import { ADMIN_PATH } from './store.svelte';

	let { order, onclose }: { order: Order; onclose: () => void } = $props();
	const a = admin();
	const live = getLive();
	const c = $derived(a.customer(order.customer));
	const when = (min: number) => new Date(live.snap.now - min * 60_000).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/New_York' });

	function label() { a.makeLabel(order); ui.toast(`Label made for ${order.no}`); }
	function ship() { a.markShipped(order); ui.toast(`${order.no} marked shipped`); }
	async function refund() {
		const ok = await ui.confirm({ title: `Refund ${order.no}?`, body: `${usd(order.total)} goes back to ${c?.name} by ${order.rail === 'Card' || order.rail === 'Apple Pay' ? 'card' : order.rail}. This can't be undone.`, action: 'Refund in full', danger: true });
		if (!ok) return;
		a.refund(order);
		ui.toast(`Refunded ${order.no}`);
	}
</script>

<div class="dr-head">
	<div>
		<p class="eyebrow mono">{order.no}</p>
		<h2>{c?.name}</h2>
		<p class="sub"><Pill look={ORDER[order.status]} /> <span class="dim">{when(order.ago)}</span></p>
	</div>
	<button class="btn icon ghost" aria-label="Close" onclick={onclose}><Icon name="x" /></button>
</div>
<div class="dr-body">
	{#if order.issue}
		<p class="issue"><Icon name="alert" size={16} /> <span>{order.issue}</span> <button class="btn sm" onclick={() => { a.resolve(order); ui.toast('Marked resolved'); }}>Resolved</button></p>
	{/if}
	<section class="dr-sec">
		<h3>Items</h3>
		<ul class="lines">
			{#each order.lines as l}
				<li>
					<Thumb src={l.img} size={44} />
					<span class="lt"><a href="{ADMIN_PATH}/products/{l.id}">{l.title}</a><span class="dim">{l.option ? `${l.option} · ` : ''}{l.digital ? 'Digital + mailed quarterly' : 'Ships'}</span></span>
					<span class="mono q">×{l.qty}</span>
					<span class="mono"><Money n={l.unit * l.qty} /></span>
				</li>
			{/each}
		</ul>
	</section>
	<section class="dr-sec">
		<h3>Money</h3>
		<dl class="kv money">
			<dt>Subtotal</dt><dd class="mono"><Money n={order.subtotal} /></dd>
			<dt>Shipping</dt><dd class="mono">{order.shipping ? usd(order.shipping) : 'Free'}</dd>
			{#if order.discount}<dt>Code <span class="mono">{order.code}</span></dt><dd class="mono">−{usd(order.discount)}</dd>{/if}
			<dt class="tot">Total</dt><dd class="mono tot"><Money n={order.total} /></dd>
			<dt>Paid with</dt><dd>{order.rail}{order.rail === 'Lightning' ? ' · settled instantly' : order.rail === 'On-chain' ? ' · 3 confirmations' : ''}</dd>
		</dl>
	</section>
	<section class="dr-sec">
		<h3>Customer</h3>
		<dl class="kv">
			<dt>Name</dt><dd><a class="linkish" href="{ADMIN_PATH}/customers?id={c?.id}">{c?.name}</a></dd>
			<dt>Email</dt><dd>{c?.email}</dd>
			<dt>Ships to</dt><dd>{physical(order) ? c?.place : `${c?.place} · with each quarter’s mailing`}</dd>
			{#if order.tracking}<dt>Tracking</dt><dd class="mono">{order.carrier} · {order.tracking}</dd>{/if}
		</dl>
	</section>
	<section class="dr-sec">
		<h3>Timeline</h3>
		<ol class="tl">
			{#each order.events as e}
				<li><span class="d" aria-hidden="true"></span><span>{e.what}</span><span class="dim mono">{ago(e.ago, live.snap.now)}</span></li>
			{/each}
		</ol>
	</section>
</div>
<div class="dr-foot">
	{#if !['refunded', 'cancelled', 'awaiting'].includes(order.status)}<button class="btn ghost refund" onclick={refund}>Refund…</button>{/if}
	<button class="btn" onclick={() => ui.toast(`Packing slip for ${order.no} sent to the printer`)}>Packing slip</button>
	{#if order.status === 'paid' && physical(order)}
		<button class="btn primary" disabled={!!order.issue} title={order.issue ? 'Resolve the problem first' : undefined} onclick={label}>Create label</button>
	{:else if order.status === 'label'}
		<button class="btn primary" onclick={ship}>Mark shipped</button>
	{/if}
</div>

<style>
	.eyebrow { margin: 0 0 6px; font-size: 12px; color: var(--muted); }
	h2 { margin: 0; font: 500 28px/1.05 var(--serif); letter-spacing: -0.015em; }
	.sub { display: flex; align-items: center; gap: 10px; margin: 10px 0 0; font-size: 12.5px; }
	.issue { display: flex; align-items: center; gap: 10px; margin: 16px 0 0; padding: 10px 12px; border-radius: var(--r); background: var(--neg-bg); color: var(--neg); font-size: 13px; font-weight: 600; }
	.issue span { flex: 1; }
	.lines { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
	.lines li { display: flex; align-items: center; gap: 12px; font-size: 13.5px; }
	.lt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
	.lt a { font-weight: 600; }
	.lt a:hover { text-decoration: underline; }
	.lt .dim { font-size: 12px; }
	.q { color: var(--muted); }
	.money dd { text-align: right; }
	.money { grid-template-columns: 1fr auto; }
	.tot { padding-top: 8px; border-top: 1px solid var(--line); font-weight: 700; color: var(--fg); }
	.tl { list-style: none; margin: 0; padding: 0; }
	.tl li { position: relative; display: grid; grid-template-columns: 14px 1fr auto; gap: 10px; align-items: baseline; padding: 0 0 14px; font-size: 13px; }
	.tl li::before { content: ''; position: absolute; left: 3.5px; top: 12px; bottom: -2px; width: 1px; background: var(--line2); }
	.tl li:last-child::before { display: none; }
	.d { width: 8px; height: 8px; border-radius: 50%; background: var(--fg2); transform: translateY(-1px); }
	.tl li:first-child .d { background: var(--accent); }
	.tl .mono { font-size: 11.5px; }
	.refund { color: var(--neg); margin-right: auto; }
</style>
