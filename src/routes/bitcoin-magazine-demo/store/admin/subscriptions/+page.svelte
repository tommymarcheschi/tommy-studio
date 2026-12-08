<script lang="ts">
	/* Store admin — Subscriptions. The print subscribers: who's
	   active, who renews soon, who's past due, and the mailing list
	   for the next issue (one CSV for the printer's mail house). */
	import { admin, ADMIN_PATH, type Subscription } from '$lib/bm/admin/store.svelte';
	import { SUB } from '$lib/bm/admin/status';
	import { ahead, downloadCsv, int } from '$lib/bm/admin/sections';
	import { param, setParams } from '$lib/bm/admin/url';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import FilterBar from '$lib/bm/admin/FilterBar.svelte';
	import Stat from '$lib/bm/admin/Stat.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Money from '$lib/bm/admin/Money.svelte';
	import Icon from '$lib/bm/admin/Icon.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';
	import { goto } from '$app/navigation';

	const a = admin();
	const DAY = 1440;
	const PRICE = { Annual: 79, 'Collector’s': 155 } as const;
	const BUCKETS: { key: string; label: string; has: (s: Subscription) => boolean; urgent?: boolean }[] = [
		{ key: 'active', label: 'Active', has: (s) => s.status === 'active' },
		{ key: 'renewing', label: 'Renewing in 30 days', has: (s) => s.status === 'active' && s.renews <= 30 * DAY },
		{ key: 'past_due', label: 'Past due', has: (s) => s.status === 'past_due', urgent: true },
		{ key: 'cancelled', label: 'Cancelled', has: (s) => s.status === 'cancelled' },
		{ key: 'all', label: 'All', has: () => true }
	];
	let tab = $state(BUCKETS.some((b) => b.key === param('tab')) ? param('tab') : 'active');
	let q = $state('');
	let picks = $state<Record<string, string[]>>({});
	$effect(() => setParams({ tab: tab === 'active' ? null : tab }));
	const name = (s: Subscription) => a.customer(s.customer)?.name ?? '';
	const filtered = $derived(a.subs.filter((s) => {
		const t = q.trim().toLowerCase();
		if (t && ![name(s), s.place, a.customer(s.customer)?.email].some((x) => x?.toLowerCase().includes(t))) return false;
		if (picks.plan?.length && !picks.plan.includes(s.plan)) return false;
		return true;
	}));
	const rows = $derived(filtered.filter((BUCKETS.find((b) => b.key === tab) ?? BUCKETS[0]).has));
	const tabs = $derived(BUCKETS.map((b) => ({ key: b.key, label: b.label, count: filtered.filter(b.has).length, urgent: b.urgent })));
	const active = $derived(a.subs.filter((s) => s.status === 'active'));
	const yearly = $derived(active.reduce((s, x) => s + PRICE[x.plan], 0));

	function remind(s: Subscription) { ui.toast(`Payment reminder sent to ${name(s)}`); }
	function mailing() {
		downloadCsv('bm-issue-43-mailing', 'Issue #43 mailing list', ['Name', 'Plan', 'Ships to', 'Mailer'],
			active.map((s) => [name(s), s.plan, s.place, s.plan === 'Annual' ? 'Poly bag' : 'Rigid mailer, sealed']));
		ui.toast(`Mailing list for ${active.length} subscribers downloaded`);
	}
	const cols: Col<Subscription>[] = [
		{ key: 'who', label: 'Subscriber', width: 'minmax(0, 1.6fr)', cell: who, value: name, phone: 'title' },
		{ key: 'plan', label: 'Plan', width: '120px', cell: plan, value: (s) => s.plan, phone: 'sub' },
		{ key: 'status', label: 'Status', width: '110px', cell: status, value: (s) => s.status, phone: 'meta' },
		{ key: 'sent', label: 'Issues sent', width: '96px', align: 'right', mono: true, value: (s) => s.issuesSent, phone: 'meta' },
		{ key: 'renews', label: 'Renews', width: '128px', align: 'right', value: (s) => (s.status === 'cancelled' ? null : -s.renews), cell: renews, phone: 'trail' },
		{ key: 'place', label: 'Ships to', width: 'minmax(0, 1fr)', value: (s) => s.place, phone: 'hide' },
		{ key: 'act', label: '', width: '120px', align: 'right', cell: act, phone: 'meta' }
	];
</script>

{#snippet who(s: Subscription)}<b class="nm">{name(s)}</b>{/snippet}
{#snippet plan(s: Subscription)}<span class="pl" class:coll={s.plan !== 'Annual'}>{s.plan}</span> <span class="dim mono">${PRICE[s.plan]}</span>{/snippet}
{#snippet status(s: Subscription)}<Pill look={SUB[s.status]} />{/snippet}
{#snippet renews(s: Subscription)}
	{#if s.status === 'cancelled'}<span class="dim">—</span>{:else if s.renews < 0}<span class="late">{Math.ceil(-s.renews / DAY)}d overdue</span>{:else}<span class:soon={s.renews <= 30 * DAY} class="dim">{ahead(s.renews)}</span>{/if}
{/snippet}
{#snippet act(s: Subscription)}
	{#if s.status === 'past_due'}<button class="btn sm" onclick={() => remind(s)}>Send reminder</button>{:else}<a class="btn sm ghost" href="{ADMIN_PATH}/customers?id={s.customer}">Customer</a>{/if}
{/snippet}

<div class="kpis">
	<Stat label="Active subscribers" href="{ADMIN_PATH}/subscriptions">{int(active.length)}</Stat>
	<Stat label="Yearly subscription revenue" accent><Money n={yearly} whole /></Stat>
	<Stat label="Collector’s edition">{active.filter((s) => s.plan !== 'Annual').length}</Stat>
	<Stat label="Past due">{a.subs.filter((s) => s.status === 'past_due').length}</Stat>
</div>

<section class="panel next">
	<span class="cv" aria-hidden="true"><span>BITCOIN</span><i>#43</i></span>
	<div class="nt">
		<b>Issue #43 goes to the mail house next</b>
		<span class="dim">{active.length} copies: {active.filter((s) => s.plan === 'Annual').length} standard in poly bags, {active.filter((s) => s.plan !== 'Annual').length} collector’s sealed in rigid mailers.</span>
	</div>
	<button class="btn primary" onclick={mailing}><Icon name="down2" size={16} /> Mailing list</button>
	<button class="btn" onclick={() => goto(`${ADMIN_PATH}/products/issue-43-the-sovereign-issue`)}>The issue</button>
</section>

<div class="bar"><Tabs label="Subscription status" {tabs} bind:value={tab} /></div>
<FilterBar bind:q bind:picks facets={[{ key: 'plan', label: 'Plan', options: ['Annual', 'Collector’s'] }]} placeholder="Name, email, city" onexport={() => downloadCsv('bm-subscriptions', `Subscriptions · ${tabs.find((t) => t.key === tab)?.label}`, ['Name', 'Plan', 'Status', 'Issues sent', 'Ships to'], rows.map((s) => [name(s), s.plan, SUB[s.status].label, s.issuesSent, s.place]))} />
<Table label="Subscriptions" {rows} {cols} onopen={(s) => goto(`${ADMIN_PATH}/customers?id=${s.customer}`)} empty={tab === 'past_due' ? 'Nobody is past due' : 'No subscriptions match'} filtered={!!q} onclear={() => (q = '')} />

<style>
	.nm { font-weight: 600; }
	.pl { font-weight: 600; }
	.pl.coll { color: var(--accent-text); }
	.late { color: var(--neg); font-weight: 600; font-size: 12.5px; }
	.soon { color: var(--accent-text); }
	.next { display: flex; flex-wrap: wrap; align-items: center; gap: 14px 18px; padding: 14px 16px; margin-bottom: 18px; }
	.cv { flex: none; display: flex; flex-direction: column; justify-content: space-between; width: 44px; aspect-ratio: 10 / 13; padding: 4px; background: #10284a; color: #f7931a; border-radius: 2px; box-shadow: 0 6px 14px -6px rgba(0, 0, 0, .6); font: 800 7.5px/1 var(--sans); }
	.cv i { font: 600 8px/1 var(--mono); font-style: normal; color: #eef2f8; }
	.nt { flex: 1; min-width: 220px; display: flex; flex-direction: column; gap: 4px; }
	.nt b { font: 500 19px/1.2 var(--serif); }
	.nt .dim { font-size: 13px; }
</style>
