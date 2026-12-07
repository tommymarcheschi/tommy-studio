<script lang="ts">
	/* Store admin — Collections: the shelves the store is organised by
	   (its categories, the Vault, and seasonal edits). A row opens its
	   products. */
	import { admin, ADMIN_PATH } from '$lib/bm/admin/store.svelte';
	import type { Look } from '$lib/bm/admin/status';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Money from '$lib/bm/admin/Money.svelte';
	import Thumb from '$lib/bm/admin/Thumb.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import { goto } from '$app/navigation';

	const a = admin();
	type Coll = { id: string; title: string; note: string; status: 'active' | 'scheduled' | 'draft'; ids: string[] };
	const STATUS: Record<Coll['status'], Look> = { active: { label: 'Active', tone: 'pos' }, scheduled: { label: 'Scheduled', tone: 'urg' }, draft: { label: 'Draft', tone: 'muted' } };
	const LABEL: Record<string, string> = { Prints: 'Prints & Art' };
	const colls = $derived<Coll[]>([
		...[...new Set(a.products.map((p) => p.cat))].map((c) => ({ id: c, title: LABEL[c] ?? c, note: 'Store navigation', status: 'active' as const, ids: a.products.filter((p) => p.cat === c).map((p) => p.id) })),
		{ id: 'vault', title: 'The Collector’s Vault', note: 'Homepage feature', status: 'active', ids: a.products.filter((p) => p.type === 'Graded' || p.type === 'Edition').map((p) => p.id) },
		{ id: 'gift', title: 'Holiday Gift Guide', note: 'Opens Dec 12', status: 'scheduled', ids: ['the-genesis-book', 'bicycle-bitcoin-playing-cards', 'blockstream-jade', 'annual-subscription', 'the-satoshi-papers'] },
		{ id: 'b27', title: 'Bitcoin 2027 · Nashville', note: 'Event merch, not yet stocked', status: 'draft', ids: ['b27-poster'] }
	]);
	let tab = $state('all');
	const rows = $derived(colls.filter((c) => tab === 'all' || c.status === tab));
	const tabs = $derived([
		{ key: 'all', label: 'All', count: colls.length },
		{ key: 'active', label: 'Active', count: colls.filter((c) => c.status === 'active').length },
		{ key: 'scheduled', label: 'Scheduled', count: colls.filter((c) => c.status === 'scheduled').length },
		{ key: 'draft', label: 'Drafts', count: colls.filter((c) => c.status === 'draft').length }
	]);
	const items = (c: Coll) => c.ids.map((id) => a.product(id)).filter((p) => !!p);
	const cols: Col<Coll>[] = [
		{ key: 'title', label: 'Collection', width: 'minmax(0, 2fr)', cell: title, value: (c) => c.title, phone: 'title' },
		{ key: 'status', label: 'Status', width: '120px', cell: status, value: (c) => c.status, phone: 'sub' },
		{ key: 'n', label: 'Products', width: '90px', align: 'right', mono: true, value: (c) => items(c).length, phone: 'meta' },
		{ key: 'live', label: 'Live', width: '70px', align: 'right', mono: true, value: (c) => items(c).filter((p) => p.status === 'live').length, phone: 'meta' },
		{ key: 'sold', label: 'Sold · 30d', width: '96px', align: 'right', mono: true, value: (c) => items(c).reduce((s, p) => s + p.sold30, 0), phone: 'meta' },
		{ key: 'sales', label: 'Sales · 30d', width: '120px', align: 'right', mono: true, cell: sales, value: (c) => items(c).reduce((s, p) => s + p.sold30 * p.price, 0), phone: 'trail' }
	];
</script>

{#snippet title(c: Coll)}
	<span class="stack" aria-hidden="true">{#each items(c).slice(0, 3) as p}<Thumb src={p.img} size={34} />{/each}</span>
	<span class="ct"><b>{c.title}</b><span class="dim">{c.note}</span></span>
{/snippet}
{#snippet status(c: Coll)}<Pill look={STATUS[c.status]} />{/snippet}
{#snippet sales(c: Coll)}<Money n={items(c).reduce((s, p) => s + p.sold30 * p.price, 0)} whole />{/snippet}

<div class="bar">
	<Tabs label="Collection status" {tabs} bind:value={tab} />
	<button class="btn primary" onclick={() => ui.toast('New collections are made in the full build. This demo lists the store’s own.', 'err')}>New collection</button>
</div>
<Table label="Collections" {rows} {cols} onopen={(c) => goto(`${ADMIN_PATH}/products?in=${encodeURIComponent(c.title)}&ids=${items(c).map((p) => p.id).join(',')}`)} />

<style>
	.stack { display: inline-flex; }
	.stack :global(.th + .th) { margin-left: -14px; box-shadow: -2px 0 0 var(--bg); }
	.ct { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.ct b { font-weight: 600; }
	.ct .dim { font-size: 12px; }
</style>
