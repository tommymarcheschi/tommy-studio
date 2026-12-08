<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — Advertise (concept demo).
	   The answer to "if we sell an ad, where does it go?": every
	   placement the site has (src/lib/bm/ads.ts), each with a small
	   drawing of its page and where on it, what it is, how it is
	   bought and who holds it now, and a link that opens the page
	   with the ad map on and that placement outlined. BMTV leads,
	   because it is what the site sells best. The house rules come
	   before the inventory: they are part of what is being sold.
	   For the sales and marketing teams; linked from the footer.
	   ============================================================ */
	import BmShell from '$lib/bm/BmShell.svelte';
	import BmHead from '$lib/bm/BmHead.svelte';
	import CashApp from '$lib/bm/CashApp.svelte';
	import { PLACEMENTS, WIRES, HOUSE_RULES, SAMPLE_PARTNERS, mapHref, type AdKind, type Placement } from '$lib/bm/ads';
	import { X_FOLLOWERS } from '$lib/bm/x.svelte';
	import { BMTV_TIME } from '$lib/bm/bmtv';
	import { MAG_PATH } from '$lib/data/bm-articles';

	const KINDS: { k: AdKind; blurb: string }[] = [
		{ k: 'Sponsorship', blurb: 'One brand beside one thing readers come back for. Sold by the quarter, the year or the seat.' },
		{ k: 'Display', blurb: 'The two standard sizes, each with a row or a column of its own. Sold by CPM.' },
		{ k: 'Native', blurb: 'A partner’s story in the paper’s type, always labelled. One per page.' },
		{ k: 'Video', blurb: 'Inside BMTV itself, wherever the show is watched.' }
	];
	const byKind = (k: AdKind) => PLACEMENTS.filter((p) => p.kind === k);
	const open = PLACEMENTS.filter((p) => !p.sold).length;

	/** the drawing's rows for a placement, with the one it sits in marked */
	function wire(p: Placement) {
		const rows = WIRES[p.wire.page];
		const total = rows.reduce((s, r) => s + r.h, 0);
		return rows.map((r) => ({ ...r, pct: (r.h / total) * 100, hit: r.k === p.wire.row ? (p.wire.part ?? 'all') : null }));
	}
	const pageName: Record<string, string> = { home: 'Homepage', article: 'Article', bmtv: 'BMTV', anatomy: 'Anatomy', brief: 'The Brief' };
</script>

<BmHead
	title="Advertise with Bitcoin Magazine"
	share="Advertise with Bitcoin Magazine"
	description="Every place a brand can appear on Bitcoin Magazine: BMTV, the market data, Bitcoin’s anatomy, the Brief, display and native. And the rules that keep it all out of the readers’ way."
	image="/b27/b25-ross.webp"
/>

<BmShell kind="magazine" note="For the sales and marketing teams. Placements are drawn from the demo; rates are for the conversation.">
	<header class="ahead wrap">
		<p class="eyebrow">Advertise</p>
		<h1>Where your brand <em>lives.</em></h1>
		<p class="dek">{PLACEMENTS.length} placements across the site, BMTV and the Brief. Every one is labelled, keeps its size before it loads, and stays out of the reporting’s way.</p>
		<div class="acts">
			<a class="btn-sub big" href="{MAG_PATH}?admap=on">See them on the site <span aria-hidden="true">→</span></a>
			<a class="btn-ghost" href="#placements">The full list ↓</a>
			<a class="btn-ghost" href="https://b.tc/advertise" target="_blank" rel="noopener">Talk to sales ↗</a>
		</div>
		<dl class="reach">
			<div><dt>Followers on X</dt><dd>{X_FOLLOWERS}</dd></div>
			<div><dt>BMTV, live</dt><dd>5 <small>days a week · {BMTV_TIME.et}</small></dd></div>
			<div><dt>In print since</dt><dd>2012</dd></div>
			<div><dt>Placements open now</dt><dd>{open} <small>of {PLACEMENTS.length}</small></dd></div>
		</dl>
	</header>

	<!-- ================= BMTV leads ================= -->
	<section class="lead wrap" aria-labelledby="lead-h">
		<div class="lead-card">
			<div class="lead-copy">
				<p class="eyebrow">The headline buy</p>
				<h2 id="lead-h">Present <em>BMTV.</em></h2>
				<p>The show is the first thing below the fold on the homepage, every day. Its presenting sponsor is on the band, on the player as a broadcast bug, across the BMTV page, on the show’s posts to {X_FOLLOWERS} followers on X, and in the hosts’ live read.</p>
				<ul class="lead-list">
					<li><b>Presenting sponsor</b><span>Held by <CashApp label="" size="sm" light /></span></li>
					<li><b>Partner seats</b><span>{SAMPLE_PARTNERS.length} in a rotating row, sold by the month</span></li>
					<li><b>Live reads and pre-roll</b><span>Per episode, on every platform the show streams to</span></li>
				</ul>
				<a class="btn-sub" href={mapHref(PLACEMENTS[0])}>See BMTV on the homepage <span aria-hidden="true">→</span></a>
			</div>
			<div class="lead-shot" aria-hidden="true">
				<img src="/b27/b25-ross.webp" alt="" width="750" height="938" loading="lazy" />
				<span class="lead-bug"><CashApp label="Presented by" light /></span>
				<span class="lead-live"><i></i>Live · weekdays {BMTV_TIME.et}</span>
			</div>
		</div>
	</section>

	<!-- ================= the house rules ================= -->
	<section class="rules wrap" aria-labelledby="rules-h">
		<div class="sec-head"><h2 id="rules-h">How we place ads</h2><span class="count">The promise to readers, and part of the pitch</span></div>
		<ol class="rule-grid">
			{#each HOUSE_RULES as r, i}
				<li><span class="n mono">{String(i + 1).padStart(2, '0')}</span><b>{r.t}</b><span>{r.d}</span></li>
			{/each}
		</ol>
	</section>

	<!-- ================= the inventory ================= -->
	<section class="inv wrap" id="placements" aria-labelledby="inv-h">
		<div class="sec-head"><h2 id="inv-h">Every placement</h2><span class="count">{PLACEMENTS.length} placements · {open} open</span></div>
		{#each KINDS as g}
			{@const list = byKind(g.k)}
			{#if list.length}
				<div class="kind">
					<div class="kind-h"><h3>{g.k}</h3><p>{g.blurb}</p></div>
					<ul class="plist">
						{#each list as p}
							<li class="pl" id={p.id}>
								<figure class="wire" aria-label="Where it sits on the {pageName[p.wire.page]}">
									<span class="wire-page">
										{#each wire(p) as r}
											<span class="wr" class:split={'rail' in r && r.rail} style="height:{r.pct}%">
												{#if 'rail' in r && r.rail}
													<i class:hit={r.hit === 'main' || r.hit === 'all'}></i><i class="rl" class:hit={r.hit === 'rail' || r.hit === 'all'}></i>
												{:else}
													<i class:hit={!!r.hit}></i>
												{/if}
											</span>
										{/each}
									</span>
									<figcaption>{pageName[p.wire.page]}</figcaption>
								</figure>
								<div class="p-body">
									<p class="p-top"><span class="p-kind">{p.format}</span>{#if p.sold}<span class="p-st sold">Held by {p.sold}</span>{:else}<span class="p-st">Open</span>{/if}</p>
									<h4>{p.name}</h4>
									<p class="p-pitch">{p.pitch}</p>
									<dl class="p-facts">
										<div><dt>Where</dt><dd>{p.where}</dd></div>
										<div><dt>Bought</dt><dd>{p.buy}</dd></div>
									</dl>
								</div>
								<a class="p-see" href={mapHref(p)}>See it on the page <span aria-hidden="true">→</span></a>
							</li>
						{/each}
					</ul>
				</div>
			{/if}
		{/each}
	</section>

	<section class="close wrap" aria-label="Next step">
		<p>Every placement on this page is outlined on the live site with the ad map. <a href="{MAG_PATH}?admap=on">Turn it on</a>, then browse as a reader would.</p>
	</section>
</BmShell>

<style>
	h1, h2, h3, h4, p, ol, ul, dl, dd, figure { margin: 0; }
	ol, ul { list-style: none; padding: 0; }
	em { font-family: var(--serif); font-style: italic; color: var(--accent-text); }
	.mono { font-family: var(--mono); }
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }

	.ahead { padding-top: clamp(32px, 5vw, 72px); }
	.ahead .eyebrow { animation: rise .7s var(--ease) both .1s; }
	h1 { margin-top: 14px; font: 500 clamp(48px, 8vw, 112px)/.92 var(--serif); letter-spacing: -0.04em; animation: rise .9s var(--ease) both .2s; }
	.dek { margin-top: 22px; max-width: 58ch; font: 400 clamp(19px, 1.8vw, 24px)/1.4 var(--serif); color: var(--fg2); animation: rise .8s var(--ease) both .35s; }
	.acts { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; animation: rise .8s var(--ease) both .45s; }
	.reach { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); margin-top: clamp(32px, 4vw, 56px); border-top: 1px solid var(--fg); animation: rise .8s var(--ease) both .55s; }
	.reach div { display: flex; flex-direction: column; gap: 10px; padding: 18px 20px 0; border-left: 1px solid var(--line); }
	.reach div:first-child { padding-left: 0; border-left: 0; }
	.reach dt { font: 700 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
	.reach dd { font: 500 clamp(34px, 3.6vw, 52px)/1 var(--mono); letter-spacing: -0.05em; }
	.reach small { font: 500 12px/1.3 var(--sans); letter-spacing: 0; color: var(--muted); }

	/* BMTV leads: the studio's dark in both themes */
	.lead { margin-top: clamp(48px, 6vw, 88px); }
	.lead-card { --fg: #f3eee5; --fg2: #b8b3aa; --muted: #8a867f; --line: rgba(255,255,255,.12); --accent-text: #f7931a; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.1fr); gap: clamp(24px, 4vw, 56px); align-items: center; padding: clamp(24px, 4vw, 48px); border-radius: 14px; background: radial-gradient(90% 120% at 100% 0%, rgba(224,53,43,.18), transparent 60%), #070708; color: var(--fg); }
	.lead-copy { display: flex; flex-direction: column; gap: 16px; align-items: flex-start; }
	.lead-copy h2 { font: 500 clamp(40px, 4.6vw, 64px)/.95 var(--serif); letter-spacing: -0.03em; }
	.lead-copy > p:not(.eyebrow) { font: 400 15.5px/1.6 var(--sans); color: var(--fg2); max-width: 52ch; }
	.lead-list { align-self: stretch; border-top: 1px solid var(--line); }
	.lead-list li { display: grid; grid-template-columns: 190px minmax(0, 1fr); gap: 12px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--line); font: 500 13px/1.4 var(--sans); color: var(--fg2); }
	.lead-list b { font: 500 18px/1.1 var(--serif); color: var(--fg); }
	.lead-shot { position: relative; aspect-ratio: 16 / 10; border-radius: 10px; overflow: hidden; }
	.lead-shot img { width: 100%; height: 100%; object-fit: cover; object-position: center 18%; display: block; }
	.lead-bug { position: absolute; top: 14px; right: 14px; padding: 7px 10px; border-radius: 6px; background: rgba(10,10,11,.65); backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,.14); }
	.lead-live { position: absolute; left: 14px; bottom: 14px; display: inline-flex; align-items: center; gap: 7px; padding: 6px 10px; border-radius: 4px; background: #e0352b; color: #fff; font: 800 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.lead-live i { width: 7px; height: 7px; border-radius: 50%; background: #fff; }

	.sec-head { display: flex; align-items: baseline; justify-content: space-between; flex-wrap: wrap; gap: 8px 16px; padding-bottom: 14px; border-bottom: 1px solid var(--fg); }
	.sec-head h2 { font: 500 clamp(30px, 3vw, 44px)/1 var(--serif); letter-spacing: -0.02em; }
	.count { font: 500 12.5px/1.3 var(--sans); color: var(--muted); }

	.rules { margin-top: clamp(56px, 7vw, 104px); }
	.rule-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
	.rule-grid li { display: flex; flex-direction: column; gap: 8px; padding: 22px 24px 24px 0; border-bottom: 1px solid var(--line); }
	.rule-grid li:not(:nth-child(3n + 1)) { padding-left: 24px; border-left: 1px solid var(--line); }
	.rule-grid .n { font-size: 11px; color: var(--accent-text); }
	.rule-grid b { font: 500 22px/1.15 var(--serif); }
	.rule-grid span:last-child { font: 400 14px/1.5 var(--sans); color: var(--fg2); }

	.inv { margin-top: clamp(56px, 7vw, 104px); padding-bottom: clamp(32px, 4vw, 56px); scroll-margin-top: 90px; }
	.kind { display: grid; grid-template-columns: 240px minmax(0, 1fr); gap: 24px 40px; padding: 32px 0; border-bottom: 1px solid var(--line); }
	.kind-h { display: flex; flex-direction: column; gap: 10px; }
	.kind-h h3 { font: 500 30px/1 var(--serif); letter-spacing: -0.015em; }
	.kind-h p { font: 400 14px/1.5 var(--sans); color: var(--fg2); }
	.plist { display: flex; flex-direction: column; gap: 14px; }
	.pl { display: grid; grid-template-columns: 88px minmax(0, 1fr) auto; gap: 22px; align-items: start; padding: 18px; border: 1px solid var(--line); border-radius: 12px; background: var(--card); scroll-margin-top: 100px; transition: border-color .2s; }
	.pl:target { border-color: var(--accent); box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 25%, transparent); }

	/* a page, top to bottom, with the placement's spot lit */
	.wire { display: flex; flex-direction: column; gap: 6px; align-items: center; }
	.wire-page { display: flex; flex-direction: column; gap: 2px; width: 72px; height: 112px; padding: 5px; border-radius: 5px; border: 1px solid var(--line2); background: var(--bg); }
	.wr { display: flex; gap: 2px; min-height: 2px; }
	.wr i { flex: 1; border-radius: 1.5px; background: var(--chip); border: 1px solid var(--line); }
	.wr i.rl { flex: 0 0 32%; }
	.wr i.hit { background: var(--accent); border-color: var(--accent); }
	.wire figcaption { font: 600 9px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--muted); }

	.p-body { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.p-top { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 12px; }
	.p-kind { font: 500 11.5px/1.2 var(--mono); color: var(--muted); }
	.p-st { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; padding: 5px 7px 4px; border-radius: 3px; border: 1px solid var(--accent); color: var(--accent-text); }
	.p-st.sold { border-color: var(--line2); color: var(--fg2); }
	h4 { font: 500 clamp(21px, 1.9vw, 26px)/1.15 var(--serif); letter-spacing: -0.01em; }
	.p-pitch { font: 400 15px/1.45 var(--serif); font-style: italic; color: var(--fg2); }
	.p-facts { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(0, 1fr); gap: 14px; margin-top: 4px; }
	.p-facts div { display: flex; flex-direction: column; gap: 5px; }
	.p-facts dt { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
	.p-facts dd { font: 400 13.5px/1.5 var(--sans); color: var(--fg); }
	.p-see { align-self: center; font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); white-space: nowrap; }
	.p-see:hover { text-decoration: underline; text-underline-offset: 4px; }

	.close { padding: 8px var(--gut) clamp(56px, 7vw, 96px); }
	.close p { max-width: 60ch; font: 400 clamp(19px, 1.7vw, 23px)/1.45 var(--serif); color: var(--fg2); }
	.close a { color: var(--accent-text); text-decoration: underline; text-underline-offset: 4px; }

	@media (max-width: 1000px) {
		.lead-card { grid-template-columns: 1fr; }
		.kind { grid-template-columns: 1fr; }
		.rule-grid { grid-template-columns: 1fr 1fr; }
		.rule-grid li:not(:nth-child(3n + 1)) { padding-left: 0; border-left: 0; }
		.rule-grid li:nth-child(even) { padding-left: 24px; border-left: 1px solid var(--line); }
	}
	@media (max-width: 760px) {
		.reach { grid-template-columns: 1fr 1fr; }
		.reach div:nth-child(3) { padding-left: 0; border-left: 0; }
		.reach div { padding-bottom: 14px; }
		.rule-grid { grid-template-columns: 1fr; }
		.rule-grid li:nth-child(even) { padding-left: 0; border-left: 0; }
		.lead-list li { grid-template-columns: 1fr; gap: 4px; }
		.pl { grid-template-columns: 72px minmax(0, 1fr); }
		.wire-page { width: 60px; height: 96px; }
		.p-see { grid-column: 1 / -1; justify-self: start; }
		.p-facts { grid-template-columns: 1fr; }
	}
	@media (prefers-reduced-motion: reduce) { .ahead * { animation: none; } }
</style>
