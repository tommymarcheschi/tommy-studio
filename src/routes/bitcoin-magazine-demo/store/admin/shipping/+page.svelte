<script lang="ts">
	/* Store admin — Shipping. Where the boxes go out: one box is one
	   label is one row, with one next step on it. Tick several to make
	   their labels together. A problem (an address that won't verify,
	   a customs form) parks the box under "Resolve" until it's settled. */
	import { admin, physical, type Order } from '$lib/bm/admin/store.svelte';
	import { ORDER } from '$lib/bm/admin/status';
	import { ago, downloadCsv } from '$lib/bm/admin/sections';
	import { param, setParams } from '$lib/bm/admin/url';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import FilterBar from '$lib/bm/admin/FilterBar.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Panel from '$lib/bm/admin/Panel.svelte';
	import OrderDrawer from '$lib/bm/admin/OrderDrawer.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import { getLive } from '$lib/bm/live.svelte';

	const a = admin();
	const live = getLive();
	const boxes = $derived(a.orders.filter(physical));

	const BUCKETS: { key: string; label: string; has: (o: Order) => boolean; urgent?: boolean }[] = [
		{ key: 'needs_label', label: 'Needs label', has: (o) => o.status === 'paid' && !o.issue, urgent: true },
		{ key: 'resolve', label: 'Resolve', has: (o) => o.status === 'paid' && !!o.issue, urgent: true },
		{ key: 'label', label: 'Label ready', has: (o) => o.status === 'label' },
		{ key: 'pickup', label: 'Local pickup', has: (o) => o.status === 'pickup' },
		{ key: 'transit', label: 'In transit', has: (o) => o.status === 'shipped' },
		{ key: 'delivered', label: 'Delivered', has: (o) => o.status === 'delivered' },
		{ key: 'all', label: 'All', has: () => true }
	];
	let tab = $state(BUCKETS.some((b) => b.key === param('tab')) ? param('tab') : 'needs_label');
	let q = $state('');
	let selected = $state<string[]>([]);
	$effect(() => setParams({ tab }));
	$effect(() => { void tab; selected = []; });

	const filtered = $derived(boxes.filter((o) => {
		const t = q.trim().toLowerCase();
		const c = a.customer(o.customer);
		return !t || [o.no, c?.name, c?.place, o.tracking].some((x) => x?.toLowerCase().includes(t));
	}));
	const rows = $derived(filtered.filter((BUCKETS.find((b) => b.key === tab) ?? BUCKETS[0]).has));
	const tabs = $derived(BUCKETS.map((b) => ({ key: b.key, label: b.label, count: filtered.filter(b.has).length, urgent: b.urgent })));

	// a rough weight, for the label: magazines are light, books and watches aren't
	const WEIGHT: Record<string, number> = { Issues: 0.6, Books: 1.4, Prints: 2.2, Hardware: 0.5, Collectibles: 1.8 };
	const weight = (o: Order) => o.lines.reduce((s, l) => s + (l.digital ? 0 : (WEIGHT[a.product(l.id)?.cat ?? ''] ?? 1) * l.qty), 0.3);

	function next(o: Order) {
		if (o.status === 'paid' && !o.issue) { a.makeLabel(o); ui.toast(`Label made for ${o.no}`); }
		else if (o.status === 'paid') { a.resolve(o); ui.toast(`${o.no} moved to Needs label`); }
		else if (o.status === 'label') { a.markShipped(o); ui.toast(`${o.no} marked shipped`); }
		else if (o.status === 'pickup') { o.status = 'delivered'; o.events.unshift({ ago: 0, what: 'Picked up in Nashville' }); ui.toast(`${o.no} handed over`); }
	}
	function bulk(ids: string[], what: 'label' | 'ship') {
		const os = ids.map((id) => a.order(id)!).filter((o) => (what === 'label' ? o.status === 'paid' && !o.issue : o.status === 'label'));
		os.forEach((o) => (what === 'label' ? a.makeLabel(o) : a.markShipped(o)));
		selected = [];
		ui.toast(what === 'label' ? `${os.length} labels made` : `${os.length} boxes marked shipped`);
	}
	const action = (o: Order) =>
		o.status === 'paid' && !o.issue ? 'Create label' : o.status === 'paid' ? 'Resolved' : o.status === 'label' ? 'Mark shipped' : o.status === 'pickup' ? 'Handed over' : '';

	const cols: Col<Order>[] = [
		{ key: 'no', label: 'Order', width: '100px', mono: true, value: (o) => o.no, phone: 'title' },
		{ key: 'to', label: 'Ship to', width: 'minmax(0, 1.3fr)', cell: to, value: (o) => a.customer(o.customer)?.name, phone: 'sub' },
		{ key: 'box', label: 'In the box', width: 'minmax(0, 2fr)', cell: box, value: (o) => o.lines.length, phone: 'meta' },
		{ key: 'wt', label: 'Weight', width: '78px', align: 'right', mono: true, value: (o) => Math.round(weight(o) * 10) / 10, cell: wt, phone: 'meta' },
		{ key: 'state', label: 'Status', width: 'minmax(0, 1.2fr)', cell: state, value: (o) => o.status, phone: 'meta' },
		{ key: 'age', label: 'Paid', width: '72px', align: 'right', value: (o) => -o.ago, cell: age, phone: 'hide' },
		{ key: 'act', label: '', width: '132px', align: 'right', cell: act, phone: 'trail' }
	];
	const openId = $derived(param('id'));
	const open = $derived(openId ? a.order(openId) : undefined);
</script>

{#snippet to(o: Order)}<span class="two"><b>{a.customer(o.customer)?.name}</b><span class="dim">{a.customer(o.customer)?.place}</span></span>{/snippet}
{#snippet box(o: Order)}<span class="ell">{o.lines.filter((l) => !l.digital).map((l) => `${l.qty > 1 ? `${l.qty}× ` : ''}${l.title}`).join(', ')}</span>{/snippet}
{#snippet wt(o: Order)}{weight(o).toFixed(1)} lb{/snippet}
{#snippet state(o: Order)}
	{#if o.issue}<span class="issue">{o.issue}</span>{:else if o.tracking}<span class="mono dim ell">{o.carrier} {o.tracking}</span>{:else}<Pill look={ORDER[o.status]} />{/if}
{/snippet}
{#snippet age(o: Order)}<span class="dim" class:late={o.status === 'paid' && o.ago > 1440}>{ago(o.ago, live.snap.now)}</span>{/snippet}
{#snippet act(o: Order)}
	{#if action(o)}<button class="btn sm" class:primary={o.status === 'paid' && !o.issue} onclick={() => next(o)}>{action(o)}</button>{/if}
{/snippet}
{#snippet bulkbar(ids: string[])}
	{#if tab === 'needs_label'}<button class="btn sm primary" onclick={() => bulk(ids, 'label')}>Create {ids.length} labels</button>{/if}
	{#if tab === 'label'}<button class="btn sm primary" onclick={() => bulk(ids, 'ship')}>Mark {ids.length} shipped</button>{/if}
	<button class="btn sm" onclick={() => ui.toast(`${ids.length} packing slips sent to the printer`)}>Packing slips</button>
{/snippet}

<div class="bar">
	<Tabs label="Shipping queue" {tabs} bind:value={tab} />
	<span class="svc dim">USPS from Nashville, TN · Ground Advantage in the US, First-Class International abroad</span>
</div>
<FilterBar bind:q placeholder="Order, name, city, tracking" onexport={() => downloadCsv('bm-shipping', `Shipping · ${tabs.find((t) => t.key === tab)?.label}`, ['Order', 'Name', 'Ship to', 'Contents', 'Weight lb'], rows.map((o) => [o.no, a.customer(o.customer)?.name ?? '', a.customer(o.customer)?.place ?? '', o.lines.map((l) => `${l.qty}× ${l.title}`).join('; '), weight(o).toFixed(1)]))} />
<Table label="Boxes" {rows} {cols} selectable={tab === 'needs_label' || tab === 'label'} bind:selected bulk={bulkbar} onopen={(o) => setParams({ id: o.id })} empty={tab === 'needs_label' ? 'Every box is labelled' : 'Nothing here'} filtered={!!q} onclear={() => (q = '')} />

<Panel open={!!open} onclose={() => setParams({ id: null })} label="Order {open?.no ?? ''}">
	{#if open}{#key open.id}<OrderDrawer order={open} onclose={() => setParams({ id: null })} />{/key}{/if}
</Panel>

<style>
	.svc { font-size: 12px; }
	.two { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.two b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
	.two .dim { font-size: 12px; }
	.ell { overflow: hidden; text-overflow: ellipsis; }
	.issue { color: var(--neg); font-size: 12.5px; font-weight: 600; white-space: normal; line-height: 1.3; }
	.late { color: var(--accent-text); }
</style>
