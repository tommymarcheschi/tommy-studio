<script lang="ts">
	/* Store admin — Customers, most valuable first. A row opens the
	   person in a sheet (?id=): their orders, tags, and Block. */
	import { admin, counts, ADMIN_PATH, type Customer, type CustomerTag } from '$lib/bm/admin/store.svelte';
	import { ORDER } from '$lib/bm/admin/status';
	import { ago, downloadCsv } from '$lib/bm/admin/sections';
	import { param, setParams } from '$lib/bm/admin/url';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import FilterBar from '$lib/bm/admin/FilterBar.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Money from '$lib/bm/admin/Money.svelte';
	import Panel from '$lib/bm/admin/Panel.svelte';
	import Icon from '$lib/bm/admin/Icon.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import { getLive } from '$lib/bm/live.svelte';

	const a = admin();
	const live = getLive();
	type Row = Customer & { orders: number; spent: number; last: number | null };
	const all = $derived<Row[]>(a.customers.map((c) => {
		const os = a.ordersOf(c.id).filter(counts);
		return { ...c, orders: os.length, spent: os.reduce((s, o) => s + o.total, 0), last: os.length ? Math.min(...os.map((o) => o.ago)) : null };
	}));
	const TAGS: CustomerTag[] = ['Subscriber', 'Collector', 'Wholesale', 'Staff', 'Blocked'];
	let tab = $state(['all', ...TAGS].includes(param('tab')) ? param('tab') : 'all');
	let q = $state('');
	let sort = $state<{ key: string; dir: 1 | -1 } | null>({ key: 'spent', dir: -1 });
	$effect(() => setParams({ tab: tab === 'all' ? null : tab }));
	const filtered = $derived(all.filter((c) => { const t = q.trim().toLowerCase(); return !t || [c.name, c.email, c.place].some((x) => x.toLowerCase().includes(t)); }));
	const rows = $derived(filtered.filter((c) => tab === 'all' || c.tags.includes(tab as CustomerTag)));
	const tabs = $derived([{ key: 'all', label: 'All', count: filtered.length }, ...TAGS.map((t) => ({ key: t, label: t === 'Subscriber' ? 'Subscribers' : t === 'Collector' ? 'Collectors' : t, count: filtered.filter((c) => c.tags.includes(t)).length }))]);

	const openId = $derived(param('id'));
	const open = $derived(openId ? all.find((c) => c.id === openId) : undefined);
	const close = () => setParams({ id: null });
	async function block(c: Row) {
		const src = a.customer(c.id)!;
		const blocked = src.tags.includes('Blocked');
		if (!blocked) {
			const ok = await ui.confirm({ title: `Block ${c.name}?`, body: 'They can still sign in and see their orders, but checkout refuses them until you unblock.', action: 'Block', danger: true });
			if (!ok) return;
		}
		src.tags = blocked ? src.tags.filter((t) => t !== 'Blocked') : [...src.tags, 'Blocked'];
		ui.toast(blocked ? `${c.name} unblocked` : `${c.name} blocked`);
	}
	function copy(email: string) {
		navigator.clipboard?.writeText(email).then(() => ui.toast('Email copied'), () => ui.toast('Couldn’t copy', 'err'));
	}
	const initials = (n: string) => n.split(' ').map((w) => w[0]).join('').slice(0, 2);
	const tone = (t: CustomerTag) => (t === 'Blocked' ? 'neg' : t === 'Collector' ? 'urg' : t === 'Subscriber' ? 'pos' : '') as '' | 'neg' | 'urg' | 'pos';

	const cols: Col<Row>[] = [
		{ key: 'name', label: 'Customer', width: 'minmax(0, 2fr)', cell: who, value: (c) => c.name, phone: 'title' },
		{ key: 'place', label: 'Location', width: 'minmax(0, 1fr)', value: (c) => c.place, phone: 'hide' },
		{ key: 'tags', label: 'Tags', width: 'minmax(0, 1.3fr)', cell: tags, value: (c) => c.tags.join(), sortable: false, phone: 'sub' },
		{ key: 'orders', label: 'Orders', width: '72px', align: 'right', mono: true, value: (c) => c.orders, phone: 'meta' },
		{ key: 'spent', label: 'Spent', width: '110px', align: 'right', mono: true, value: (c) => c.spent, cell: spent, phone: 'trail' },
		{ key: 'last', label: 'Last order', width: '96px', align: 'right', value: (c) => (c.last == null ? null : -c.last), cell: last, phone: 'meta' }
	];
</script>

{#snippet who(c: Row)}<span class="av" aria-hidden="true">{initials(c.name)}</span><span class="two"><b>{c.name}</b><span class="dim">{c.email}</span></span>{/snippet}
{#snippet tags(c: Row)}{#each c.tags as t}<span class="pill {tone(t)}">{t}</span>{:else}<span class="dim">—</span>{/each}{/snippet}
{#snippet spent(c: Row)}{#if c.spent}<Money n={c.spent} />{:else}<span class="dim">—</span>{/if}{/snippet}
{#snippet last(c: Row)}<span class="dim">{c.last == null ? '—' : ago(c.last, live.snap.now)}</span>{/snippet}

<div class="bar"><Tabs label="Customer type" {tabs} bind:value={tab} /></div>
<FilterBar bind:q placeholder="Name, email, city" onexport={() => downloadCsv('bm-customers', 'Customers', ['Name', 'Email', 'Location', 'Tags', 'Orders', 'Spent'], rows.map((c) => [c.name, c.email, c.place, c.tags.join(' '), c.orders, c.spent.toFixed(2)]))} />
<Table label="Customers" {rows} {cols} bind:sort onopen={(c) => setParams({ id: c.id })} empty="No customers match" filtered={!!q} onclear={() => (q = '')} />

<Panel open={!!open} onclose={close} kind="sheet" size="lg" label={open?.name ?? 'Customer'}>
	{#if open}
		<div class="dr-head">
			<div class="ph">
				<span class="av big" aria-hidden="true">{initials(open.name)}</span>
				<div><h2>{open.name}</h2><p class="dim">{open.place} · customer since {new Date(live.snap.now - open.joined * 60_000).getFullYear()}</p></div>
			</div>
			<button class="btn icon ghost" aria-label="Close" onclick={close}><Icon name="x" /></button>
		</div>
		<div class="dr-body">
			{#if open.note}<p class="warn"><Icon name="alert" size={16} /> {open.note}</p>{/if}
			<section class="dr-sec">
				<div class="kpi3">
					<div><span>Orders</span><b class="mono">{open.orders}</b></div>
					<div><span>Spent</span><b class="mono"><Money n={open.spent} /></b></div>
					<div><span>Average</span><b class="mono">{#if open.orders}<Money n={open.spent / open.orders} />{:else}—{/if}</b></div>
				</div>
			</section>
			<section class="dr-sec">
				<h3>Contact</h3>
				<dl class="kv"><dt>Email</dt><dd>{open.email} <button class="linkish" onclick={() => copy(open.email)}>Copy</button></dd><dt>Tags</dt><dd class="tg">{#each open.tags as t}<span class="pill {tone(t)}">{t}</span>{:else}<span class="dim">None</span>{/each}</dd></dl>
			</section>
			<section class="dr-sec">
				<h3>Orders</h3>
				<ul class="ol">
					{#each a.ordersOf(open.id) as o}
						<li><a href="{ADMIN_PATH}/orders?id={o.id}"><span class="mono">{o.no}</span><span class="ell">{o.lines.map((l) => l.title).join(', ')}</span><Pill look={ORDER[o.status]} /><span class="mono"><Money n={o.total} plain /></span></a></li>
					{:else}<li class="dim">No orders yet</li>{/each}
				</ul>
			</section>
		</div>
		<div class="dr-foot">
			<button class="btn {open.tags.includes('Blocked') ? '' : 'ghost neg'}" onclick={() => block(open)}>{open.tags.includes('Blocked') ? 'Unblock' : 'Block…'}</button>
			<a class="btn ink" href="mailto:{open.email}">Email {open.name.split(' ')[0]}</a>
		</div>
	{/if}
</Panel>

<style>
	.av { flex: none; display: grid; place-items: center; width: 32px; height: 32px; border-radius: 50%; background: var(--chip); font: 600 12px/1 var(--sans); color: var(--fg2); }
	.av.big { width: 48px; height: 48px; font: 500 20px/1 var(--serif); background: var(--accent); color: var(--on-accent); }
	.two { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.two b { font-weight: 600; }
	.two .dim { font-size: 12px; overflow: hidden; text-overflow: ellipsis; }
	.ph { display: flex; align-items: center; gap: 14px; }
	h2 { margin: 0; font: 500 28px/1.05 var(--serif); }
	.ph p { margin: 6px 0 0; font-size: 13px; }
	.warn { display: flex; gap: 8px; align-items: center; margin: 16px 0 0; padding: 10px 12px; border-radius: var(--r); background: var(--neg-bg); color: var(--neg); font-size: 13px; font-weight: 600; }
	.kpi3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; }
	.kpi3 span { display: block; font: 700 10.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
	.kpi3 b { display: block; margin-top: 8px; font-size: 22px; font-weight: 600; }
	.tg { display: flex; flex-wrap: wrap; gap: 6px; }
	.ol { list-style: none; margin: 0; padding: 0; }
	.ol a { display: grid; grid-template-columns: 90px minmax(0, 1fr) auto 90px; gap: 12px; align-items: center; padding: 9px 6px; border-radius: var(--r); font-size: 13px; }
	.ol a:hover { background: var(--hover); }
	.ol a > :last-child { text-align: right; }
	.ell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.neg { color: var(--neg); }
	.dr-foot > :first-child { margin-right: auto; }
	@media (max-width: 640px) { .ol a { grid-template-columns: 80px minmax(0, 1fr) 80px; } .ol a :global(.pill) { display: none; } }
</style>
