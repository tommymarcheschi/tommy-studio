<script lang="ts">
	/* ============================================================
	   Store admin — Home. A work queue more than a report:
	   today's figures with how they moved, then the to-do rows
	   (each opens the list already filtered to that work), what
	   just happened, the next issue's mailing and what's selling.
	   ============================================================ */
	import { admin, attention, counts, physical, ADMIN_PATH } from '$lib/bm/admin/store.svelte';
	import { ago, ahead, int } from '$lib/bm/admin/sections';
	import Stat from '$lib/bm/admin/Stat.svelte';
	import Money from '$lib/bm/admin/Money.svelte';
	import Thumb from '$lib/bm/admin/Thumb.svelte';
	import Icon from '$lib/bm/admin/Icon.svelte';
	import { getLive } from '$lib/bm/live.svelte';

	const a = admin();
	const live = getLive();
	const DAY = 1440;

	const within = (from: number, to: number) => a.orders.filter((o) => counts(o) && o.ago >= from && o.ago < to);
	const sum = (os: typeof a.orders) => os.reduce((s, o) => s + o.total, 0);
	const pct = (x: number, y: number) => (y ? ((x - y) / y) * 100 : null);
	const k = $derived.by(() => {
		const d1 = within(0, DAY), d0 = within(DAY, 2 * DAY), w1 = within(0, 7 * DAY), w0 = within(7 * DAY, 14 * DAY);
		return {
			dayRev: sum(d1), dayRevT: pct(sum(d1), sum(d0)), dayN: d1.length, dayNT: pct(d1.length, d0.length),
			weekRev: sum(w1), weekRevT: pct(sum(w1), sum(w0)), weekN: w1.length, weekNT: pct(w1.length, w0.length)
		};
	});

	const nextIssue = $derived(a.products.find((p) => p.status === 'scheduled' && p.cat === 'Issues'));
	const activeSubs = $derived(a.subs.filter((s) => s.status === 'active'));
	const todo = $derived([
		{ label: 'Boxes to label', n: a.toLabel.length, href: `${ADMIN_PATH}/shipping?tab=needs_label` },
		{ label: 'Orders that need resolving', n: a.toResolve.length, href: `${ADMIN_PATH}/shipping?tab=resolve`, bad: true },
		{ label: 'Awaiting pickup in Nashville', n: a.orders.filter((o) => o.status === 'pickup').length, href: `${ADMIN_PATH}/shipping?tab=pickup` },
		{ label: 'Products that need attention', n: a.products.filter((p) => attention(p).length).length, href: `${ADMIN_PATH}/products?tab=attention` },
		{ label: 'Drafts to finish', n: a.products.filter((p) => p.status === 'draft').length, href: `${ADMIN_PATH}/products?tab=draft` },
		{ label: 'Subscriptions past due', n: a.subs.filter((s) => s.status === 'past_due').length, href: `${ADMIN_PATH}/subscriptions?tab=past_due`, bad: true },
		{ label: 'Codes starting soon', n: a.codes.filter((c) => c.starts > 0).length, href: `${ADMIN_PATH}/codes?tab=scheduled` }
	]);

	type Row = { ago: number; kind: string; who: string; what: string; amount?: number; href: string; img?: string };
	const activity = $derived.by<Row[]>(() => {
		const rows: Row[] = [...a.log];
		// what was done here is in the log already; don't list it again from the order's own history
		const logged = new Set(a.log.map((l) => `${l.kind} ${l.what}`));
		for (const o of a.orders) {
			if (o.ago > 3 * DAY) break;
			const who = a.customer(o.customer)?.name ?? '';
			const href = `${ADMIN_PATH}/orders?id=${o.id}`;
			if (o.status !== 'awaiting' && o.status !== 'cancelled')
				rows.push({ ago: o.ago, kind: o.lines.every((l) => !l.digital) ? 'Sold' : 'Subscribed', who, what: `${o.no} · ${o.lines[0].title}${o.lines.length > 1 ? ` +${o.lines.length - 1}` : ''}`, amount: o.total, href, img: o.lines[0].img });
			const shipped = o.events.find((e) => e.what.startsWith('Shipped'));
			if (shipped && physical(o) && !logged.has(`Shipped ${o.no}`)) rows.push({ ago: shipped.ago, kind: 'Shipped', who, what: o.no, href, img: o.lines[0].img });
		}
		return rows.sort((x, y) => x.ago - y.ago).slice(0, 12);
	});
	const top = $derived([...a.products].filter((p) => p.sold30).sort((x, y) => y.sales30 - x.sales30).slice(0, 6));
	const hello = $derived.by(() => {
		const h = Number(new Date(live.snap.now).toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'America/New_York' }));
		return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
	});
	const work = $derived(todo.reduce((s, t) => s + t.n, 0));
</script>

<div class="hello">
	<h2>{hello}.</h2>
	<p>{#if work}<span class="mono">{work}</span> {work === 1 ? 'thing is' : 'things are'} waiting on someone.{#if a.toLabel.length} The boxes first: <a class="linkish" href="{ADMIN_PATH}/shipping">{a.toLabel.length} to label</a>.{/if}{:else}Nothing is waiting. The store is quiet.{/if}</p>
</div>

<div class="kpis">
	<Stat label="24h · Revenue" accent trend={k.dayRevT} href="{ADMIN_PATH}/analytics"><Money n={k.dayRev} /></Stat>
	<Stat label="24h · Orders" trend={k.dayNT} href="{ADMIN_PATH}/orders">{k.dayN}</Stat>
	<Stat label="7 days · Revenue" trend={k.weekRevT} href="{ADMIN_PATH}/analytics"><Money n={k.weekRev} whole /></Stat>
	<Stat label="7 days · Orders" trend={k.weekNT} href="{ADMIN_PATH}/orders">{k.weekN}</Stat>
</div>

<div class="grid">
	<section class="panel todo" aria-labelledby="todo-h">
		<h2 class="panel-h" id="todo-h">To do <span class="count">{work}</span></h2>
		<ul>
			{#each todo as t}
				<li>
					<a href={t.href}>
						<span>{t.label}</span>
						<span class="n mono" class:urg={t.n > 0} class:bad={t.bad && t.n > 0}>{t.n || '—'}</span>
						<Icon name="chev" size={16} />
					</a>
				</li>
			{/each}
		</ul>
	</section>

	<section class="panel act" aria-labelledby="act-h">
		<h2 class="panel-h" id="act-h">Recent activity <a href="{ADMIN_PATH}/orders">All orders →</a></h2>
		<ol>
			{#each activity as r}
				<li>
					<a href={r.href}>
						<Thumb src={r.img} size={36} />
						<span class="ev">
							<span class="kind k-{r.kind.toLowerCase()}">{r.kind}</span>
							<span class="who">{r.who}</span>
							<span class="what dim">{r.what}</span>
						</span>
						<span class="right">
							{#if r.amount != null}<span class="amt"><Money n={r.amount} plain /></span>{/if}
							<span class="when dim mono">{ago(r.ago, live.snap.now)}</span>
						</span>
					</a>
				</li>
			{:else}
				<li class="empty">Nothing new</li>
			{/each}
		</ol>
	</section>

	{#if nextIssue}
		<section class="panel issue" aria-labelledby="iss-h">
			<h2 class="panel-h" id="iss-h">The next issue <a href="{ADMIN_PATH}/products/{nextIssue.id}">Edit →</a></h2>
			<div class="iss">
				<span class="cover" aria-hidden="true"><span class="cv-m">BITCOIN</span><span class="cv-n mono">#43</span><span class="cv-t">The Sovereign<br />Issue</span></span>
				<div class="iss-t">
					<b>{nextIssue.title}</b>
					<span class="dim">Preorders open <span class="mono">{ahead(nextIssue.goesLive ?? 0)}</span></span>
					<dl>
						<div><dt>To mail</dt><dd class="mono">{int(activeSubs.length)}</dd></div>
						<div><dt>Collector’s</dt><dd class="mono">{activeSubs.filter((s) => s.plan !== 'Annual').length}</dd></div>
						<div><dt>Print run</dt><dd class="mono">{int(nextIssue.stock ?? 0)}</dd></div>
					</dl>
					<a class="btn sm" href="{ADMIN_PATH}/subscriptions">Mailing list</a>
				</div>
			</div>
		</section>
	{/if}

	<section class="panel top" aria-labelledby="top-h">
		<h2 class="panel-h" id="top-h">Selling · 30 days <a href="{ADMIN_PATH}/products">Products →</a></h2>
		<ol>
			{#each top as p, i}
				<li>
					<a href="{ADMIN_PATH}/products/{p.id}">
						<span class="rank mono">{i + 1}</span>
						<Thumb src={p.img} size={40} />
						<span class="pt"><b>{p.title}</b><span class="dim">{p.cat}</span></span>
						<span class="right"><span class="mono">{p.sold30} sold</span><span class="dim"><Money n={p.sales30} whole plain /></span></span>
					</a>
				</li>
			{/each}
		</ol>
	</section>
</div>

<style>
	.hello { display: flex; flex-wrap: wrap; align-items: baseline; gap: 6px 18px; margin: 4px 0 20px; }
	.hello h2 { margin: 0; font: 500 clamp(30px, 3.4vw, 44px)/1 var(--serif); letter-spacing: -0.025em; }
	.hello p { margin: 0; color: var(--fg2); }

	.grid { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.5fr); grid-template-areas: 'todo act' 'issue act' 'top act'; gap: 16px; align-items: start; }
	.todo { grid-area: todo; } .act { grid-area: act; } .issue { grid-area: issue; } .top { grid-area: top; }
	ul, ol { list-style: none; margin: 0; padding: 0 6px 6px; }

	.todo a { display: flex; align-items: center; gap: 12px; padding: 0 10px; height: 44px; border-radius: var(--r); color: var(--fg); }
	.todo a:hover { background: var(--hover); }
	.todo a > span:first-child { flex: 1; }
	.todo li + li a { box-shadow: inset 0 1px 0 var(--line); }
	.n { color: var(--muted); font-size: 13px; font-weight: 600; }
	.n.urg { color: var(--accent-text); }
	.n.bad { color: var(--neg); }
	.todo :global(svg) { color: var(--muted); }

	.act a, .top a { display: flex; align-items: center; gap: 12px; padding: 9px 10px; border-radius: var(--r); }
	.act a:hover, .top a:hover { background: var(--hover); }
	.ev { flex: 1; min-width: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 8px; font-size: 13.5px; }
	.kind { font: 700 10px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; padding: 4px 6px; border-radius: 3px; background: var(--chip); }
	.k-sold, .k-subscribed { background: var(--pos-bg); color: var(--pos); }
	.k-refunded { background: var(--neg-bg); color: var(--neg); }
	.k-edited, .k-label { background: var(--urg-bg); color: var(--urg); }
	.who { font-weight: 700; }
	.what { flex-basis: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 12.5px; }
	.right { display: flex; flex-direction: column; align-items: flex-end; gap: 4px; font-size: 13px; white-space: nowrap; }
	.when { font-size: 11.5px; }
	.empty { padding: 28px; text-align: center; color: var(--muted); }

	.iss { display: flex; gap: 18px; padding: 4px 16px 18px; }
	.cover { flex: none; position: relative; width: 104px; aspect-ratio: 10 / 13; padding: 8px 9px; display: flex; flex-direction: column; background: #10284a; color: #eef2f8; border-radius: 2px; box-shadow: 0 10px 22px -10px rgba(0, 0, 0, .6); overflow: hidden; }
	.cover::after { content: ''; position: absolute; inset: 0; background: linear-gradient(90deg, rgba(0, 0, 0, .3), rgba(255, 255, 255, .1) 2%, transparent 6%); }
	.cv-m { font: 800 19px/1 var(--sans); letter-spacing: -0.04em; color: #f7931a; }
	.cv-n { margin-top: 4px; font-size: 9px; border-top: 1px solid currentColor; padding-top: 3px; }
	.cv-t { margin-top: auto; font: 500 15px/1 var(--serif); }
	.iss-t { display: flex; flex-direction: column; gap: 6px; min-width: 0; font-size: 13px; }
	.iss-t b { font: 500 20px/1.15 var(--serif); }
	dl { display: flex; gap: 18px; margin: 8px 0 10px; }
	dt { font: 700 10px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }
	dd { margin: 5px 0 0; font-size: 17px; font-weight: 600; }
	.iss-t .btn { align-self: flex-start; }

	.rank { width: 16px; color: var(--muted); font-size: 12px; }
	.pt { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; font-size: 13px; }
	.pt b { font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.pt .dim { font-size: 12px; }

	@media (max-width: 1100px) {
		.grid { grid-template-columns: minmax(0, 1fr); grid-template-areas: 'todo' 'act' 'issue' 'top'; }
	}
</style>
