<script lang="ts">
	/* Store admin — Discount codes. What each code takes off, its window,
	   how much of its limit is used. "New code" opens a short form. */
	import { admin, codeStatus, type Code, type CodeKind } from '$lib/bm/admin/store.svelte';
	import { CODE } from '$lib/bm/admin/status';
	import { ahead, int, usd } from '$lib/bm/admin/sections';
	import { param, setParams } from '$lib/bm/admin/url';
	import type { Col } from '$lib/bm/admin/table';
	import Table from '$lib/bm/admin/Table.svelte';
	import Tabs from '$lib/bm/admin/Tabs.svelte';
	import FilterBar from '$lib/bm/admin/FilterBar.svelte';
	import Pill from '$lib/bm/admin/Pill.svelte';
	import Panel from '$lib/bm/admin/Panel.svelte';
	import Menu from '$lib/bm/admin/Menu.svelte';
	import Icon from '$lib/bm/admin/Icon.svelte';
	import { ui } from '$lib/bm/admin/ui.svelte';

	const a = admin();
	const DAY = 1440;
	let tab = $state(['all', 'active', 'scheduled', 'expired', 'used_up'].includes(param('tab')) ? param('tab') : 'all');
	let q = $state('');
	$effect(() => setParams({ tab: tab === 'all' ? null : tab }));
	const filtered = $derived(a.codes.filter((c) => !q.trim() || `${c.code} ${c.note}`.toLowerCase().includes(q.trim().toLowerCase())));
	const rows = $derived(filtered.filter((c) => tab === 'all' || codeStatus(c) === tab));
	const tabs = $derived([{ key: 'all', label: 'All', count: filtered.length }, ...(['active', 'scheduled', 'expired', 'used_up'] as const).map((k) => ({ key: k, label: CODE[k].label, count: filtered.filter((c) => codeStatus(c) === k).length }))]);

	const off = (c: Code) => (c.kind === 'Percent' ? `${c.value}% off` : c.kind === 'Fixed' ? `${usd(c.value)} off` : 'Free shipping');
	const when = (min: number) => { const d = Math.round(min / DAY); return d === 0 ? 'today' : d > 0 ? `in ${d}d` : `${-d}d ago`; };
	const span = (c: Code) => (c.starts > 0 ? `Starts ${ahead(c.starts)}` : c.ends == null ? `Since ${when(c.starts)} · no end` : c.ends <= 0 ? `Ended ${when(c.ends)}` : `Ends ${ahead(c.ends)}`);

	async function remove(c: Code) {
		const ok = await ui.confirm({ title: `Delete ${c.code}?`, body: `Checkout stops taking it straight away. The ${int(c.used)} orders that used it keep their discount.`, action: 'Delete code', danger: true });
		if (!ok) return;
		a.codes = a.codes.filter((x) => x.id !== c.id);
		ui.toast(`${c.code} deleted`);
	}
	function endNow(c: Code) { c.ends = 0; ui.toast(`${c.code} ended`); }
	function copy(c: Code) { navigator.clipboard?.writeText(c.code).then(() => ui.toast(`${c.code} copied`), () => {}); }

	// ---------- new code ----------
	let creating = $state(false);
	let f = $state({ code: '', kind: 'Percent' as CodeKind, value: 10, startsIn: 0, days: 30, limit: '', minOrder: 0, note: '' });
	// what a customer types at checkout: capitals and digits, no spaces
	const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9-]/g, '');
	const taken = $derived(a.codes.some((c) => c.code === clean(f.code)));
	const why = $derived(!clean(f.code) ? 'Give it a code' : taken ? 'That code exists' : f.startsIn < 0 ? 'It can start today at the earliest' : f.kind !== 'Free shipping' && !(f.value > 0) ? 'Set how much it takes off' : f.kind === 'Percent' && f.value > 100 ? 'At most 100%' : '');
	function suggest() { f.code = ['HODL', 'STACK', 'GENESIS', 'BLOCK', 'SATS'][Math.floor(Math.random() * 5)] + Math.floor(10 + Math.random() * 89); }
	function create() {
		if (why) return;
		a.codes.unshift({ id: `k${Date.now()}`, code: clean(f.code), kind: f.kind, value: f.kind === 'Free shipping' ? 0 : f.value, starts: f.startsIn * DAY, ends: f.days ? (f.startsIn + f.days) * DAY : null, limit: f.limit ? Number(f.limit) : null, used: 0, minOrder: f.minOrder, note: f.note || 'Made in the admin' });
		ui.toast(`${clean(f.code)} created`);
		creating = false;
		f = { code: '', kind: 'Percent', value: 10, startsIn: 0, days: 30, limit: '', minOrder: 0, note: '' };
	}

	const cols: Col<Code>[] = [
		{ key: 'code', label: 'Code', width: 'minmax(0, 1.6fr)', cell: code, value: (c) => c.code, phone: 'title' },
		{ key: 'status', label: 'Status', width: '110px', cell: status, value: (c) => codeStatus(c), phone: 'sub' },
		{ key: 'off', label: 'Discount', width: '120px', value: off, phone: 'trail' },
		{ key: 'used', label: 'Used', width: 'minmax(0, 1fr)', cell: used, value: (c) => c.used, phone: 'meta' },
		{ key: 'win', label: 'Window', width: 'minmax(0, 1.1fr)', value: span, sortable: false, phone: 'meta' },
		{ key: 'min', label: 'Min order', width: '90px', align: 'right', mono: true, value: (c) => c.minOrder, cell: min, phone: 'hide' },
		{ key: 'act', label: '', width: '52px', align: 'right', cell: act, phone: 'hide' }
	];
</script>

{#snippet code(c: Code)}<span class="two"><b class="mono">{c.code}</b><span class="dim">{c.note}</span></span>{/snippet}
{#snippet status(c: Code)}<Pill look={CODE[codeStatus(c)]} />{/snippet}
{#snippet used(c: Code)}
	<span class="use"><span class="mono">{int(c.used)}{c.limit != null ? ` / ${int(c.limit)}` : ''}</span>{#if c.limit}<span class="meter" aria-hidden="true"><i style="width:{Math.min(100, (c.used / c.limit) * 100)}%"></i></span>{/if}</span>
{/snippet}
{#snippet min(c: Code)}{c.minOrder ? usd(c.minOrder, true) : '—'}{/snippet}
{#snippet act(c: Code)}
	<Menu items={[
		{ label: 'Copy the code', run: () => copy(c) },
		{ label: 'End it now', run: () => endNow(c), hidden: codeStatus(c) !== 'active' },
		{ label: 'Delete…', run: () => remove(c), danger: true }
	]} />
{/snippet}

<div class="bar">
	<Tabs label="Code status" {tabs} bind:value={tab} />
	<button class="btn primary" onclick={() => (creating = true)}><Icon name="plus" size={16} /> New code</button>
</div>
<FilterBar bind:q placeholder="Code or note" />
<Table label="Discount codes" {rows} {cols} empty="No codes match" filtered={!!q} onclear={() => (q = '')} />

<Panel bind:open={creating} kind="sheet" size="md" label="New discount code">
	<div class="dr-head"><h2 class="h">New discount code</h2><button class="btn icon ghost" aria-label="Close" onclick={() => (creating = false)}><Icon name="x" /></button></div>
	<div class="dr-body form">
		<label class="field"><span>Code</span>
			<span class="row"><input class="in mono up" bind:value={f.code} placeholder="SATOSHI10" /><button class="btn" onclick={suggest}>Suggest</button></span>
			<small>What customers type at checkout. Letters and numbers.</small>
		</label>
		<div class="field"><span>Takes off</span>
			<div class="seg" role="group" aria-label="Kind">{#each ['Percent', 'Fixed', 'Free shipping'] as k}<button aria-pressed={f.kind === k} onclick={() => (f.kind = k as CodeKind)}>{k === 'Fixed' ? 'Dollar amount' : k}</button>{/each}</div>
		</div>
		{#if f.kind !== 'Free shipping'}
			<label class="field narrow"><span>{f.kind === 'Percent' ? 'Percent' : 'Dollars'}</span><input class="in mono" type="number" min="1" bind:value={f.value} /></label>
		{/if}
		<div class="grid3">
			<label class="field"><span>Starts in (days)</span><input class="in mono" type="number" min="0" bind:value={f.startsIn} /></label>
			<label class="field"><span>Runs for (days)</span><input class="in mono" type="number" min="0" bind:value={f.days} /><small>0 = no end</small></label>
			<label class="field"><span>Use limit</span><input class="in mono" type="number" min="1" placeholder="Unlimited" bind:value={f.limit} /></label>
		</div>
		<label class="field narrow"><span>Minimum order ($)</span><input class="in mono" type="number" min="0" bind:value={f.minOrder} /></label>
		<label class="field"><span>Note for the team</span><input class="in" bind:value={f.note} placeholder="Who it's for" /></label>
	</div>
	<div class="dr-foot">
		{#if why}<span class="why">{why}</span>{/if}
		<button class="btn" onclick={() => (creating = false)}>Cancel</button>
		<button class="btn primary" disabled={!!why} onclick={create}>Create code</button>
	</div>
</Panel>

<style>
	.two { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
	.two b { font-weight: 700; font-size: 13px; }
	.two .dim { font-size: 12px; overflow: hidden; text-overflow: ellipsis; }
	.use { display: flex; align-items: center; gap: 10px; width: 100%; }
	.meter { flex: 1; max-width: 90px; height: 4px; border-radius: 4px; background: var(--chip); overflow: hidden; }
	.meter i { display: block; height: 100%; background: var(--fg2); }
	.h { margin: 0; font: 500 26px/1.1 var(--serif); }
	.form { display: flex; flex-direction: column; gap: 16px; padding-top: 18px; }
	.row { display: flex; gap: 8px; }
	.up { text-transform: uppercase; }
	.narrow { max-width: 200px; }
	.grid3 { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 12px; }
	.why { margin-right: auto; font-size: 12.5px; font-weight: 600; color: var(--accent-text); }
	@media (max-width: 560px) { .grid3 { grid-template-columns: 1fr; } }
</style>
