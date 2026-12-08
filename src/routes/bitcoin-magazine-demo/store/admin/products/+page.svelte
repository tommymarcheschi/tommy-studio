<script lang="ts">
	/* Store admin — Products. Every product in every state: drafts,
	   the issue scheduled for next quarter, what's live, sold out or
	   put away. "Attention" collects what a person should fix (no
	   picture, low stock, a stale draft, a live product hidden).
	   The status pill is also the menu that changes it. */
	import { admin, attention, ADMIN_PATH, type AdminProduct, type Lifecycle } from '$lib/bm/admin/store.svelte';
	import { LIFE } from '$lib/bm/admin/status';
	import { ago, ahead, downloadCsv, usd } from '$lib/bm/admin/sections';
	import { param, setParams } from '$lib/bm/admin/url';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import FilterBar from '$lib/bm/admin/FilterBar.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Thumb from '$lib/bm/admin/Thumb.svelte';
	import Menu from '$lib/bm/admin/Menu.svelte';
	import Icon from '$lib/bm/admin/Icon.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import { goto } from '$app/navigation';
	import { getLive } from '$lib/bm/live.svelte';
	import { STORE_PATH, findProduct } from '$lib/data/bm-store';

	const a = admin();
	const live = getLive();

	const BUCKETS: { key: string; label: string; has: (p: AdminProduct) => boolean; urgent?: boolean }[] = [
		{ key: 'all', label: 'All', has: (p) => p.status !== 'archived' },
		{ key: 'attention', label: 'Attention', has: (p) => attention(p).length > 0, urgent: true },
		{ key: 'draft', label: 'Drafts', has: (p) => p.status === 'draft' },
		{ key: 'scheduled', label: 'Scheduled', has: (p) => p.status === 'scheduled' },
		{ key: 'live', label: 'Live', has: (p) => p.status === 'live' },
		{ key: 'sold_out', label: 'Sold out', has: (p) => p.status === 'sold_out' },
		{ key: 'archived', label: 'Archived', has: (p) => p.status === 'archived' }
	];
	let tab = $state(BUCKETS.some((b) => b.key === param('tab')) ? param('tab') : 'all');
	let q = $state(param('q'));
	let picks = $state<Record<string, string[]>>({});
	let sort = $state<{ key: string; dir: 1 | -1 } | null>(null);
	$effect(() => setParams({ tab: tab === 'all' ? null : tab, q }));

	const facets = $derived([
		{ key: 'cat', label: 'Category', options: [...new Set(a.products.map((p) => p.cat))] },
		{ key: 'type', label: 'Sale type', options: [...new Set(a.products.map((p) => p.type))] }
	]);
	// opened from a collection: only its products (?ids=a,b&in=Holiday Gift Guide)
	const only = $derived(param('ids') ? param('ids').split(',') : null);
	const filtered = $derived(a.products.filter((p) => {
		if (only && !only.includes(p.id)) return false;
		const t = q.trim().toLowerCase();
		if (t && ![p.title, p.cat, p.tag].some((x) => x?.toLowerCase().includes(t))) return false;
		if (picks.cat?.length && !picks.cat.includes(p.cat)) return false;
		if (picks.type?.length && !picks.type.includes(p.type)) return false;
		return true;
	}));
	const rows = $derived(filtered.filter((BUCKETS.find((b) => b.key === tab) ?? BUCKETS[0]).has));
	const tabs = $derived(BUCKETS.map((b) => ({ key: b.key, label: b.label, count: filtered.filter(b.has).length, urgent: b.urgent })));

	function setStatus(p: AdminProduct, s: Lifecycle) {
		if (s === 'live' && attention(p).some((f) => f === 'No price' || f === 'No image')) {
			ui.toast(`Add a ${attention(p).includes('No price') ? 'price' : 'picture'} before it goes live`, 'err');
			return goto(`${ADMIN_PATH}/products/${p.id}`);
		}
		p.status = s;
		if (s === 'live') p.visible = true;
		p.updated = 0;
		ui.toast(`${p.title} · ${LIFE[s].label.toLowerCase()}`);
	}
	function toggleVisible(p: AdminProduct) {
		p.visible = !p.visible;
		ui.toast(p.visible ? 'Showing on the store' : 'Hidden from the store, still for sale by link');
	}
	async function archive(p: AdminProduct) {
		const ok = await ui.confirm({ title: `Archive ${p.title}?`, body: 'It leaves the store and the lists. Its orders stay as they are, and you can restore it from Archived.', action: 'Archive' });
		if (ok) setStatus(p, 'archived');
	}
	function duplicate(p: AdminProduct) {
		const copy = { ...structuredClone($state.snapshot(p)), id: a.newId(`${p.title} copy`), title: `${p.title} (copy)`, status: 'draft' as const, visible: false, sold30: 0, sales30: 0 };
		a.saveProduct(copy);
		goto(`${ADMIN_PATH}/products/${copy.id}`);
	}
	const storeHref = (p: AdminProduct) => (findProduct(p.id) ? `${STORE_PATH}/p/${p.id}` : null);
	const fmtPrice = (p: AdminProduct) => (!p.price && !p.options.length ? null : p.options.length > 1 ? `from ${usd(Math.min(...p.options.map((o) => o.price)))}` : usd(p.price));

	const cols: Col<AdminProduct>[] = [
		{ key: 'title', label: 'Product', width: 'minmax(0, 2.6fr)', cell: product, value: (p) => p.title, phone: 'title' },
		{ key: 'status', label: 'Status', width: '150px', cell: status, value: (p) => p.status, phone: 'sub' },
		{ key: 'type', label: 'Sale type', width: '104px', value: (p) => p.type, phone: 'hide' },
		{ key: 'price', label: 'Price', width: '104px', align: 'right', mono: true, value: (p) => p.price, cell: price, phone: 'trail' },
		{ key: 'stock', label: 'Stock', width: '82px', align: 'right', mono: true, value: (p) => p.stock, cell: stock, phone: 'meta' },
		{ key: 'sold', label: 'Sold · 30d', width: '104px', align: 'right', mono: true, value: (p) => p.sold30, phone: 'meta' },
		{ key: 'upd', label: 'Updated', width: '84px', align: 'right', value: (p) => -p.updated, cell: upd, phone: 'hide' },
		{ key: 'act', label: '', width: '128px', align: 'right', cell: act, phone: 'hide' }
	];
</script>

{#snippet product(p: AdminProduct)}
	<Thumb src={p.img} size={40} />
	<span class="pt">
		<b>{p.title}</b>
		<span class="sub">
			<span class="dim">{p.cat}{p.tag ? ` · ${p.tag}` : ''}</span>
			{#each attention(p) as f}<span class="flag">{f}</span>{/each}
		</span>
	</span>
{/snippet}
{#snippet status(p: AdminProduct)}
	<Menu label="Change status" items={[
		{ label: 'Publish now', run: () => setStatus(p, 'live'), hidden: p.status === 'live' },
		{ label: 'Move to draft', run: () => setStatus(p, 'draft'), hidden: p.status === 'draft' || p.status === 'archived' },
		{ label: 'Mark sold out', run: () => setStatus(p, 'sold_out'), hidden: p.status !== 'live' },
		{ label: 'Restore', run: () => setStatus(p, 'draft'), hidden: p.status !== 'archived' },
		{ label: 'Archive…', run: () => archive(p), hidden: p.status === 'archived', danger: true }
	]}>
		{#snippet trigger()}
			<span class="lc"><Pill look={LIFE[p.status]} dot />{#if p.status === 'scheduled' && p.goesLive}<span class="dim mono when">{ahead(p.goesLive)}</span>{/if}<Icon name="down" size={13} /></span>
		{/snippet}
	</Menu>
{/snippet}
{#snippet price(p: AdminProduct)}{fmtPrice(p) ?? '—'}{#if p.renews}<span class="dim"> /yr</span>{/if}{/snippet}
{#snippet stock(p: AdminProduct)}
	{#if p.stock == null}<span class="dim">∞</span>{:else}<span class:low={p.stock <= p.lowAt && p.status === 'live'}>{p.stock}{#if p.edition}<span class="dim">/{p.edition}</span>{/if}</span>{/if}
{/snippet}
{#snippet upd(p: AdminProduct)}<span class="dim">{ago(p.updated, live.snap.now)}</span>{/snippet}
{#snippet act(p: AdminProduct)}
	<span class="acts">
		<a class="btn sm primary" href="{ADMIN_PATH}/products/{p.id}">Edit</a>
		<button class="btn sm icon ghost" aria-label={p.visible ? 'Hide from store' : 'Show on store'} title={p.visible ? 'Hide from store' : 'Show on store'} onclick={() => toggleVisible(p)}><Icon name={p.visible ? 'eye' : 'eyeoff'} size={16} /></button>
		<Menu items={[
			{ label: 'View on the store', run: () => window.open(storeHref(p)!, '_blank'), hidden: !storeHref(p) },
			{ label: 'Duplicate', run: () => duplicate(p) },
			{ label: 'Archive…', run: () => archive(p), danger: true, hidden: p.status === 'archived' }
		]} />
	</span>
{/snippet}

<div class="bar">
	<Tabs label="Product status" {tabs} bind:value={tab} />
	<a class="btn primary" href="{ADMIN_PATH}/products/new"><Icon name="plus" size={16} /> New product</a>
</div>
{#if only}<p class="coll">In <b>{param('in') || 'a collection'}</b> · <span class="mono">{only.length}</span> products <button class="linkish" onclick={() => setParams({ ids: null, in: null })}>Show all products</button></p>{/if}
<FilterBar bind:q bind:picks {facets} placeholder="Title, category, tag"
	onexport={() => downloadCsv('bm-products', `Products · ${tabs.find((t) => t.key === tab)?.label}`, ['Product', 'Category', 'Status', 'Type', 'Price', 'Stock', 'Sold 30d'], rows.map((p) => [p.title, p.cat, LIFE[p.status].label, p.type, p.price, p.stock ?? '', p.sold30]))} />
<Table label="Products" {rows} {cols} bind:sort onopen={(p) => goto(`${ADMIN_PATH}/products/${p.id}`)} empty="No products match" filtered={!!q || Object.values(picks).some((v) => v.length)} onclear={() => { q = ''; picks = {}; }} />

<style>
	.pt { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
	.pt b { font-weight: 600; overflow: hidden; text-overflow: ellipsis; }
	.sub { display: flex; align-items: center; gap: 6px; min-width: 0; font-size: 12px; overflow: hidden; }
	.sub .dim { overflow: hidden; text-overflow: ellipsis; }
	.flag { flex: none; padding: 2px 5px; border-radius: 3px; font: 700 10px/1.2 var(--sans); letter-spacing: .04em; background: var(--urg-bg); color: var(--urg); }
	.lc { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); }
	.when { font-size: 11px; }
	.low { color: var(--accent-text); font-weight: 700; }
	.coll { margin: 0 0 12px; font-size: 13px; color: var(--fg2); }
	.acts { display: inline-flex; align-items: center; gap: 2px; }
</style>
