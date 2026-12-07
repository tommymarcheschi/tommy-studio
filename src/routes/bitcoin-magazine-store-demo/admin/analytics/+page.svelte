<script lang="ts">
	/* ============================================================
	   Store admin — Analytics. Sales over a chosen window: the
	   headline figures, revenue by day, and where it came from (by
	   category, by how people paid). Every chart is one series in
	   one colour, so it needs no legend; hover a bar for its figure,
	   and each chart has its numbers as a table underneath.
	   ============================================================ */
	import { admin, counts } from '$lib/bm/admin/store.svelte';
	import { downloadCsv, fmtMoney, usd } from '$lib/bm/admin/sections';
	import Stat from '$lib/bm/admin/Stat.svelte';
	import Money from '$lib/bm/admin/Money.svelte';
	import { getLive } from '$lib/bm/live.svelte';

	const a = admin();
	const live = getLive();
	const DAY = 1440;
	let days = $state(30);
	const inRange = (from: number, to: number) => a.orders.filter((o) => counts(o) && o.ago >= from && o.ago < to);
	const cur = $derived(inRange(0, days * DAY));
	const prev = $derived(inRange(days * DAY, 2 * days * DAY));
	const rev = (os: typeof cur) => os.reduce((s, o) => s + o.total, 0);
	const trend = (x: number, y: number) => (y ? ((x - y) / y) * 100 : null);
	const btcShare = (os: typeof cur) => (os.length ? (os.filter((o) => o.rail === 'Lightning' || o.rail === 'On-chain').length / os.length) * 100 : null);

	// revenue per day, oldest on the left
	const byDay = $derived(Array.from({ length: days }, (_, i) => {
		const d = days - 1 - i;
		const os = cur.filter((o) => Math.floor(o.ago / DAY) === d);
		return { d, rev: rev(os), n: os.length, label: new Date(live.snap.now - d * DAY * 60_000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/New_York' }) };
	}));
	const maxDay = $derived(Math.max(1, ...byDay.map((x) => x.rev)));
	const ticks = $derived.by(() => {
		const step = maxDay > 2000 ? 1000 : maxDay > 800 ? 500 : maxDay > 300 ? 200 : 100;
		return Array.from({ length: Math.floor(maxDay / step) + 1 }, (_, i) => i * step).filter((t) => t <= maxDay);
	});

	const group = (key: (l: { id: string }, o: (typeof cur)[number]) => string) => {
		const m = new Map<string, number>();
		for (const o of cur) for (const l of o.lines) m.set(key(l, o), (m.get(key(l, o)) ?? 0) + l.unit * l.qty);
		return [...m].map(([k, v]) => ({ k, v })).sort((x, y) => y.v - x.v);
	};
	const byCat = $derived(group((l) => a.product(l.id)?.cat ?? 'Other'));
	const byRail = $derived.by(() => {
		const m = new Map<string, number>();
		for (const o of cur) m.set(o.rail, (m.get(o.rail) ?? 0) + o.total);
		return [...m].map(([k, v]) => ({ k, v })).sort((x, y) => y.v - x.v);
	});

	let tip = $state<{ x: number; i: number } | null>(null);
	let plot = $state<HTMLElement>();
	function hover(e: PointerEvent) {
		if (!plot) return;
		const r = plot.getBoundingClientRect();
		const i = Math.max(0, Math.min(days - 1, Math.floor(((e.clientX - r.left) / r.width) * days)));
		tip = { x: ((i + 0.5) / days) * 100, i };
	}
	let tables = $state(false);
	const money = (n: number, whole = true) => fmtMoney(n, a.btc, live.price, whole);
</script>

<div class="bar">
	<div class="seg" role="group" aria-label="Date range">
		{#each [7, 30, 90] as d}<button aria-pressed={days === d} onclick={() => (days = d)}>{d} days</button>{/each}
	</div>
	<span class="acts">
		<label class="tg"><input type="checkbox" bind:checked={tables} /> Show as tables</label>
		<button class="btn sm ghost" onclick={() => downloadCsv('bm-analytics', `Analytics · last ${days} days`, ['Date', 'Orders', 'Revenue'], byDay.map((x) => [x.label, x.n, x.rev.toFixed(2)]))}>Export CSV</button>
	</span>
</div>

<div class="kpis">
	<Stat label="Revenue" accent trend={trend(rev(cur), rev(prev))}><Money n={rev(cur)} whole /></Stat>
	<Stat label="Orders" trend={trend(cur.length, prev.length)}>{cur.length}</Stat>
	<Stat label="Average order" trend={trend(rev(cur) / (cur.length || 1), rev(prev) / (prev.length || 1))}>{#if cur.length}<Money n={rev(cur) / cur.length} />{:else}—{/if}</Stat>
	<Stat label="Paid in bitcoin" trend={null}>{btcShare(cur) == null ? '—' : `${btcShare(cur)!.toFixed(0)}%`}</Stat>
</div>

<section class="panel chart" aria-labelledby="ch-h">
	<h2 class="panel-h" id="ch-h">Revenue by day <span class="count">last {days} days</span></h2>
	{#if tables}
		<table class="tbl"><thead><tr><th>Date</th><th>Orders</th><th>Revenue</th></tr></thead>
			<tbody>{#each [...byDay].reverse() as x}<tr><td>{x.label}</td><td class="mono">{x.n}</td><td class="mono">{money(x.rev, false)}</td></tr>{/each}</tbody></table>
	{:else}
		<div class="plotwrap">
			<div class="yax" aria-hidden="true">{#each ticks as t}<span style="bottom:{(t / maxDay) * 100}%">{money(t)}</span>{/each}</div>
			<div class="plot" bind:this={plot} onpointermove={hover} onpointerleave={() => (tip = null)} role="img" aria-label="Revenue by day, highest {money(maxDay)}">
				{#each ticks as t}<i class="grid" style="bottom:{(t / maxDay) * 100}%"></i>{/each}
				<div class="bars" style="--n:{days}">
					{#each byDay as x, i}
						<span class="b" class:on={tip?.i === i} style="height:{(x.rev / maxDay) * 100}%"></span>
					{/each}
				</div>
				{#if tip}
					{@const x = byDay[tip.i]}
					<span class="cross" style="left:{tip.x}%"></span>
					<span class="tip" class:left={tip.x > 70} style="left:{tip.x}%"><b>{x.label}</b><span class="mono">{money(x.rev, false)}</span><span class="dim">{x.n} {x.n === 1 ? 'order' : 'orders'}</span></span>
				{/if}
			</div>
			<div class="xax" aria-hidden="true"><span>{byDay[0].label}</span><span>Today</span></div>
		</div>
	{/if}
</section>

<div class="split">
	{#each [{ id: 'cat', title: 'By category', rows: byCat }, { id: 'rail', title: 'By how people paid', rows: byRail }] as g}
		<section class="panel" aria-labelledby="{g.id}-h">
			<h2 class="panel-h" id="{g.id}-h">{g.title}</h2>
			<ul class="hb">
				{#each g.rows as r}
					{@const max = g.rows[0]?.v || 1}
					<li title="{r.k}: {usd(r.v)}">
						<span class="hk">{r.k}</span>
						{#if !tables}<span class="track"><span class="fill" style="width:{(r.v / max) * 100}%"></span></span>{/if}
						<span class="hv mono">{money(r.v)}</span>
						<span class="hp dim mono">{((r.v / (g.rows.reduce((s, x) => s + x.v, 0) || 1)) * 100).toFixed(0)}%</span>
					</li>
				{:else}<li class="dim">No sales in this window</li>{/each}
			</ul>
		</section>
	{/each}
</div>

<style>
	.acts { display: flex; align-items: center; gap: 12px; }
	.tg { display: inline-flex; align-items: center; gap: 8px; font-size: 12.5px; color: var(--fg2); }
	.tg input { accent-color: var(--accent); }
	.chart { margin-bottom: 16px; }
	.plotwrap { display: grid; grid-template-columns: 64px minmax(0, 1fr); grid-template-rows: 260px auto; padding: 8px 18px 14px 8px; }
	.yax { position: relative; }
	.yax span { position: absolute; right: 10px; transform: translateY(50%); font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.plot { position: relative; cursor: crosshair; touch-action: pan-y; }
	.grid { position: absolute; left: 0; right: 0; height: 1px; background: var(--line); }
	.grid:first-child { background: var(--line2); }
	.bars { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--n), minmax(0, 1fr)); align-items: end; gap: 2px; }
	.b { display: block; min-height: 0; background: var(--bar); border-radius: 4px 4px 0 0; opacity: .92; transition: opacity .12s; }
	.plot:hover .b { opacity: .45; }
	.plot:hover .b.on { opacity: 1; }
	.cross { position: absolute; top: 0; bottom: 0; width: 1px; background: var(--fg2); opacity: .35; pointer-events: none; }
	.tip { position: absolute; top: 6px; transform: translateX(12px); display: flex; flex-direction: column; gap: 4px; padding: 9px 11px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line2); box-shadow: var(--shadow); font-size: 12.5px; white-space: nowrap; pointer-events: none; z-index: 2; }
	.tip.left { transform: translateX(calc(-100% - 12px)); }
	.tip b { font-weight: 700; }
	.xax { grid-column: 2; display: flex; justify-content: space-between; padding-top: 8px; font: 500 11px/1 var(--mono); color: var(--muted); }
	.tbl { width: calc(100% - 32px); margin: 0 16px 16px; border-collapse: collapse; font-size: 13px; }
	.tbl th { text-align: left; font: 700 10.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); padding: 8px 0; border-bottom: 1px solid var(--line); }
	.tbl td { padding: 7px 0; border-bottom: 1px solid var(--line); }
	.split { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
	.hb { list-style: none; margin: 0; padding: 4px 16px 16px; display: flex; flex-direction: column; gap: 10px; }
	.hb li { display: grid; grid-template-columns: 110px minmax(0, 1fr) 90px 40px; align-items: center; gap: 12px; font-size: 13px; }
	.hk { font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
	.track { height: 14px; }
	.fill { display: block; height: 100%; min-width: 2px; background: var(--bar); border-radius: 0 4px 4px 0; }
	.hv { text-align: right; }
	.hp { text-align: right; font-size: 11.5px; }
	@media (max-width: 900px) { .split { grid-template-columns: 1fr; } }
	@media (max-width: 560px) {
		.plotwrap { grid-template-columns: 48px minmax(0, 1fr); grid-template-rows: 200px auto; }
		.hb li { grid-template-columns: 90px minmax(0, 1fr) 76px; }
		.hp { display: none; }
	}
</style>
