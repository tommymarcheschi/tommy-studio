<script lang="ts">
	/* Store admin — Orders. Read-only list; a row opens the order in the
	   drawer (?id=), where the next step for it is. */
	import { admin, counts, type Order } from '$lib/bm/admin/store.svelte';
	import { ORDER } from '$lib/bm/admin/status';
	import { ago, downloadCsv } from '$lib/bm/admin/sections';
	import { param, setParams } from '$lib/bm/admin/url';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import FilterBar from '$lib/bm/admin/FilterBar.svelte';
	import Stat from '$lib/bm/admin/Stat.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Money from '$lib/bm/admin/Money.svelte';
	import Thumb from '$lib/bm/admin/Thumb.svelte';
	import Panel from '$lib/bm/admin/Panel.svelte';
	import OrderDrawer from '$lib/bm/admin/OrderDrawer.svelte';
	import { getLive } from '$lib/bm/live.svelte';

	const a = admin();
	const live = getLive();

	const BUCKETS: { key: string; label: string; has: (o: Order) => boolean }[] = [
		{ key: 'all', label: 'All', has: () => true },
		{ key: 'to_ship', label: 'To ship', has: (o) => o.status === 'paid' || o.status === 'label' || o.status === 'pickup' },
		{ key: 'shipped', label: 'In transit', has: (o) => o.status === 'shipped' },
		{ key: 'done', label: 'Completed', has: (o) => o.status === 'delivered' || o.status === 'fulfilled' },
		{ key: 'refunded', label: 'Refunded', has: (o) => o.status === 'refunded' },
		{ key: 'open', label: 'Unpaid & cancelled', has: (o) => o.status === 'awaiting' || o.status === 'cancelled' }
	];
	const RANGES: Record<string, number> = { 'Last 24 hours': 1440, 'Last 7 days': 7 * 1440, 'Last 30 days': 30 * 1440 };

	let tab = $state(BUCKETS.some((b) => b.key === param('tab')) ? param('tab') : 'all');
	let q = $state(param('q'));
	let picks = $state<Record<string, string[]>>({});
	let sort = $state<{ key: string; dir: 1 | -1 } | null>(null);
	$effect(() => setParams({ tab: tab === 'all' ? null : tab, q }));

	const cats = $derived([...new Set(a.products.map((p) => p.cat))]);
	const facets = $derived([
		{ key: 'date', label: 'Date', options: Object.keys(RANGES) },
		{ key: 'rail', label: 'Paid with', options: ['Lightning', 'On-chain', 'Card', 'Apple Pay'] },
		{ key: 'cat', label: 'Category', options: cats }
	]);
	const match = (o: Order) => {
		const t = q.trim().toLowerCase();
		const c = a.customer(o.customer);
		if (t && ![o.no, c?.name, c?.email, o.tracking, ...o.lines.map((l) => l.title)].some((x) => x?.toLowerCase().includes(t))) return false;
		if (picks.rail?.length && !picks.rail.includes(o.rail)) return false;
		if (picks.cat?.length && !o.lines.some((l) => picks.cat.includes(a.product(l.id)?.cat ?? ''))) return false;
		if (picks.date?.length && !picks.date.some((d) => o.ago < RANGES[d])) return false;
		return true;
	};
	const filtered = $derived(a.orders.filter(match));
	const rows = $derived(filtered.filter((BUCKETS.find((b) => b.key === tab) ?? BUCKETS[0]).has));
	const tabs = $derived(BUCKETS.map((b) => ({ key: b.key, label: b.label, count: filtered.filter(b.has).length, urgent: b.key === 'to_ship' })));
	const paid = $derived(filtered.filter(counts));
	const revenue = $derived(paid.reduce((s, o) => s + o.total, 0));
	const refunds = $derived(filtered.filter((o) => o.status === 'refunded').reduce((s, o) => s + o.total, 0));

	// the open order
	const openId = $derived(param('id'));
	const open = $derived(openId ? a.order(openId) : undefined);
	const close = () => setParams({ id: null });

	const cols: Col<Order>[] = [
		{ key: 'no', label: 'Order', width: '104px', mono: true, value: (o) => o.no, phone: 'title' },
		{ key: 'items', label: 'Items', width: 'minmax(0, 2.2fr)', cell: items, value: (o) => o.lines[0].title, phone: 'sub' },
		{ key: 'who', label: 'Customer', width: 'minmax(0, 1.2fr)', value: (o) => a.customer(o.customer)?.name, phone: 'meta' },
		{ key: 'rail', label: 'Paid with', width: '104px', cell: rail, value: (o) => o.rail, phone: 'hide' },
		{ key: 'total', label: 'Total', width: '104px', align: 'right', mono: true, cell: total, value: (o) => o.total, phone: 'trail' },
		{ key: 'status', label: 'Status', width: '150px', cell: status, value: (o) => ORDER[o.status].label, phone: 'meta' },
		{ key: 'date', label: 'Date', width: '86px', align: 'right', value: (o) => -o.ago, cell: date, phone: 'meta' }
	];
	function exportCsv() {
		downloadCsv('bm-orders', `Orders · ${tabs.find((t) => t.key === tab)?.label}`, ['Order', 'Customer', 'Email', 'Items', 'Paid with', 'Total', 'Status'],
			rows.map((o) => [o.no, a.customer(o.customer)?.name ?? '', a.customer(o.customer)?.email ?? '', o.lines.map((l) => `${l.qty}× ${l.title}${l.option ? ` (${l.option})` : ''}`).join('; '), o.rail, o.total.toFixed(2), ORDER[o.status].label]));
	}
</script>

{#snippet items(o: Order)}
	<Thumb src={o.lines[0].img} size={32} />
	<span class="it">{o.lines[0].title}{#if o.lines.length > 1}<span class="dim"> +{o.lines.length - 1}</span>{/if}</span>
{/snippet}
{#snippet rail(o: Order)}<span class="rail r-{o.rail.replace(/\W/g, '').toLowerCase()}">{o.rail === 'Lightning' ? '⚡ ' : o.rail === 'On-chain' ? '₿ ' : ''}{o.rail}</span>{/snippet}
{#snippet total(o: Order)}<span class:struck={!counts(o)}><Money n={o.total} /></span>{/snippet}
{#snippet status(o: Order)}<Pill look={ORDER[o.status]} />{#if o.issue}<span class="flag" title={o.issue}>!</span>{/if}{/snippet}
{#snippet date(o: Order)}<span class="dim">{ago(o.ago, live.snap.now)}</span>{/snippet}

<div class="kpis">
	<Stat label="Paid orders">{paid.length}</Stat>
	<Stat label="Revenue" accent><Money n={revenue} whole /></Stat>
	<Stat label="Average order">{#if paid.length}<Money n={revenue / paid.length} />{:else}—{/if}</Stat>
	<Stat label="Refunded"><Money n={refunds} whole /></Stat>
</div>

<div class="bar"><Tabs label="Order status" {tabs} bind:value={tab} /></div>
<FilterBar bind:q bind:picks {facets} placeholder="Order, name, email, tracking" onexport={exportCsv} />
<Table label="Orders" {rows} {cols} bind:sort onopen={(o) => setParams({ id: o.id })} empty="No orders match" filtered={!!q || Object.values(picks).some((v) => v.length)} onclear={() => { q = ''; picks = {}; }} />

<Panel open={!!open} onclose={close} label="Order {open?.no ?? ''}">
	{#if open}
		{#key open.id}<OrderDrawer order={open} onclose={close} />{/key}
	{/if}
</Panel>

<style>
	.it { overflow: hidden; text-overflow: ellipsis; }
	.rail { font-size: 12.5px; color: var(--fg2); }
	.r-lightning { color: var(--accent-text); }
	.struck { text-decoration: line-through; color: var(--muted); }
	.flag { display: inline-grid; place-items: center; width: 18px; height: 18px; border-radius: 50%; background: var(--down); color: #fff; font: 800 11px/1 var(--sans); }
</style>
