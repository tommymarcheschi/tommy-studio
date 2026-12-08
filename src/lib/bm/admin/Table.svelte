<script lang="ts" generics="T extends { id: string }">
	/* ============================================================
	   The admin's one list. Columns are config, not markup; a
	   column with a `cell` snippet draws anything richer than text.
	   • Click a column head to sort (words A→Z first, numbers and
	     dates largest first).
	   • Click a row to open it (links and buttons inside the row
	     do their own thing).
	   • `selectable` adds checkboxes and the floating bulk bar.
	   • Below 760px of its own width each row stacks: the `title`
	     column, then the `sub` column with the `trail` on its right,
	     then the rest as a line of small print.
	   50 rows a page.
	   ============================================================ */
	import type { Snippet } from 'svelte';
	import type { Col } from './table';


	let {
		rows,
		cols,
		onopen,
		selected = $bindable([]),
		selectable = false,
		bulk,
		sort = $bindable(null),
		empty = 'Nothing here',
		filtered = false,
		onclear,
		label
	}: {
		rows: T[];
		cols: Col<T>[];
		onopen?: (r: T) => void;
		selected?: string[];
		selectable?: boolean;
		bulk?: Snippet<[string[]]>;
		sort?: { key: string; dir: 1 | -1 } | null;
		empty?: string;
		filtered?: boolean;
		onclear?: () => void;
		label: string;
	} = $props();

	let page = $state(0);
	const PER = 50;
	const sorted = $derived.by(() => {
		if (!sort) return rows;
		const c = cols.find((x) => x.key === sort!.key);
		if (!c?.value) return rows;
		const v = c.value;
		return [...rows].sort((a, b) => {
			const x = v(a), y = v(b);
			if (x == null) return 1;
			if (y == null) return -1;
			return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * sort!.dir;
		});
	});
	const pages = $derived(Math.max(1, Math.ceil(sorted.length / PER)));
	$effect(() => { if (page >= pages) page = 0; });
	// a different list (another tab, a filter) starts on its first page
	$effect(() => { void rows.length; page = 0; });
	// a selected row that has left the list (labelled from its own row, moved to another tab) stops counting
	$effect(() => {
		const ids = new Set(rows.map((r) => r.id));
		if (selected.some((id) => !ids.has(id))) selected = selected.filter((id) => ids.has(id));
	});
	const shown = $derived(sorted.slice(page * PER, page * PER + PER));

	function sortBy(c: Col<T>) {
		if (!c.value || c.sortable === false) return;
		if (sort?.key === c.key) sort = { key: c.key, dir: (sort.dir * -1) as 1 | -1 };
		else {
			const first = rows.find((r) => c.value!(r) != null);
			sort = { key: c.key, dir: first && typeof c.value(first) === 'number' ? -1 : 1 };
		}
	}
	function open(e: MouseEvent, r: T) {
		if ((e.target as HTMLElement).closest('a, button, input, label, select')) return;
		onopen?.(r);
	}
	function key(e: KeyboardEvent, r: T) {
		if (e.key === 'Enter' && e.target === e.currentTarget) onopen?.(r);
	}
	const toggle = (id: string) => (selected = selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
	const allOn = $derived(shown.length > 0 && shown.every((r) => selected.includes(r.id)));
	const toggleAll = () => (selected = allOn ? selected.filter((id) => !shown.some((r) => r.id === id)) : [...new Set([...selected, ...shown.map((r) => r.id)])]);
	const grid = $derived([selectable ? '40px' : '', ...cols.map((c) => c.width ?? 'minmax(0, 1fr)')].filter(Boolean).join(' '));
	const role = (c: Col<T>, i: number) => c.phone ?? (i === 0 ? 'title' : 'meta');
	const text = (c: Col<T>, r: T) => { const v = c.value?.(r); return v == null || v === '' ? '—' : String(v); };
</script>

<div class="tw">
	<div class="t" role="table" aria-label={label} style="--grid:{grid}">
		<div class="tr th" role="row">
			{#if selectable}<span class="cell ck" role="columnheader"><input type="checkbox" aria-label="Select all on this page" checked={allOn} onchange={toggleAll} /></span>{/if}
			{#each cols as c (c.key)}
				<span class="cell" class:r={c.align === 'right'} role="columnheader" aria-sort={sort?.key === c.key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
					{#if c.value && c.sortable !== false}
						<button onclick={() => sortBy(c)} class:on={sort?.key === c.key}>{c.label}<span class="arr" aria-hidden="true">{sort?.key === c.key ? (sort.dir === 1 ? '↑' : '↓') : ''}</span></button>
					{:else}{c.label}{/if}
				</span>
			{/each}
		</div>
		{#each shown as r (r.id)}
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="tr" class:link={!!onopen} class:sel={selected.includes(r.id)} role="row" tabindex={onopen ? 0 : undefined} onclick={(e) => open(e, r)} onkeydown={(e) => key(e, r)}>
				{#if selectable}<span class="cell ck" role="cell"><input type="checkbox" aria-label="Select" checked={selected.includes(r.id)} onchange={() => toggle(r.id)} /></span>{/if}
				{#each cols as c, i (c.key)}
					<span class="cell p-{role(c, i)}" class:r={c.align === 'right'} class:mono={c.mono} role="cell">
						<span class="lab" aria-hidden="true">{c.label}</span>
						{#if c.cell}{@render c.cell(r)}{:else}{text(c, r)}{/if}
					</span>
				{/each}
			</div>
		{:else}
			<div class="empty">
				<b>{empty}</b>
				{#if filtered && onclear}<button class="linkish" onclick={onclear}>Clear the filters</button>{/if}
			</div>
		{/each}
	</div>
	{#if pages > 1}
		<div class="pager">
			<span class="dim mono">{page * PER + 1}–{Math.min(sorted.length, (page + 1) * PER)} of {sorted.length}</span>
			<button class="btn sm" disabled={page === 0} onclick={() => page--}>Previous</button>
			<button class="btn sm" disabled={page >= pages - 1} onclick={() => page++}>Next</button>
		</div>
	{/if}
</div>

{#if selectable && selected.length && bulk}
	<div class="bulk" role="region" aria-label="Bulk actions">
		<b class="mono">{selected.length}</b> selected
		<span class="acts">{@render bulk(selected)}</span>
		<button class="clear" onclick={() => (selected = [])}>Clear</button>
	</div>
{/if}

<style>
	.tw { container-type: inline-size; }
	.t { border: 1px solid var(--line); border-radius: var(--r); background: var(--bg2); overflow: hidden; }
	.tr { display: grid; grid-template-columns: var(--grid); align-items: center; column-gap: 14px; padding: 0 14px; min-height: 52px; border-top: 1px solid var(--line); transition: background-color .12s; }
	.th { min-height: 38px; border-top: 0; font: 700 10.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); background: var(--bg2); }
	.th button { display: inline-flex; gap: 4px; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; }
	.th button:hover, .th button.on { color: var(--fg); }
	.arr { font-family: var(--mono); }
	.tr:not(.th) { background: var(--bg); }
	.tr.link { cursor: pointer; }
	.tr.link:hover { background: var(--card); }
	.tr.sel { background: var(--urg-bg); }
	.cell { min-width: 0; padding: 9px 0; display: flex; align-items: center; gap: 8px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 13.5px; }
	.cell.r { justify-content: flex-end; text-align: right; }
	.cell.mono { font-family: var(--mono); font-size: 12.5px; font-variant-numeric: tabular-nums; }
	.ck input { width: 16px; height: 16px; accent-color: var(--accent); }
	.lab { display: none; }
	.empty { padding: 56px 16px; text-align: center; color: var(--muted); background: var(--bg); border-top: 1px solid var(--line); }
	.empty b { display: block; margin-bottom: 8px; font: 500 22px/1.2 var(--serif); color: var(--fg); }

	.pager { display: flex; align-items: center; justify-content: flex-end; gap: 8px; margin-top: 12px; font-size: 12px; }
	.pager .dim { margin-right: auto; }

	.bulk {
		position: fixed; left: 50%; bottom: 20px; z-index: 40; transform: translateX(-50%); width: min(720px, calc(100vw - 24px));
		display: flex; align-items: center; gap: 12px; padding: 10px 12px 10px 18px; border-radius: 999px;
		background: var(--fg); color: var(--bg); box-shadow: 0 16px 40px -12px rgba(0, 0, 0, .55); font-size: 13px;
		animation: up .25s var(--ease);
	}
	@keyframes up { from { transform: translate(-50%, 20px); opacity: 0; } }
	.bulk .acts { display: flex; gap: 6px; margin-left: auto; }
	.bulk :global(.btn) { border-color: color-mix(in srgb, var(--bg) 30%, transparent); color: var(--bg); }
	.bulk :global(.btn.primary) { color: var(--on-accent); border-color: var(--accent); }
	.clear { color: var(--bg); opacity: .7; font-weight: 700; font-size: 12px; padding: 0 8px; }

	/* phone: each row stacks into title / sub · trail / a line of small print */
	@container (max-width: 759px) {
		.tr { display: flex; flex-wrap: wrap; align-items: center; column-gap: 12px; row-gap: 4px; padding: 12px 14px; }
		.tr::after { content: ''; order: 4; flex-basis: 100%; height: 0; }
		.cell { padding: 0; }
		.ck { order: 0; }
		.p-title { order: 1; flex: 1 1 100%; font-weight: 600; }
		.tr:has(.ck) .p-title { flex-basis: calc(100% - 40px); }
		/* with a checkbox the title line has room to spare: break after it, or the sub squeezes into that gap */
		.tr:has(.ck)::before { content: ''; order: 2; flex-basis: 100%; height: 0; }
		.p-sub { order: 3; flex: 1 1 0; }
		.p-trail { order: 3; margin-left: auto; justify-content: flex-end; }
		.p-meta { order: 5; font-size: 12px; color: var(--muted); }
		.p-meta :global(.pill) { height: 20px; font-size: 11px; }
		.p-meta .lab { display: inline; margin-right: 4px; font: 600 10px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; }
		.p-hide, .tr.th { display: none; }
	}
</style>
