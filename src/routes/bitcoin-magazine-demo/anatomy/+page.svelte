<script lang="ts">
	/* ============================================================
	   Bitcoin's Anatomy — the explainer hub.
	   Reached from the call to action in The Chain on the homepage.
	   • Hero: a dissected block. Every labelled part is a link to
	     the chapter that explains it.
	   • Six chapters: a plain-English explanation, the one number
	     worth remembering, and three articles by depth.
	   • Chapter 01 embeds the live block strip, so "open a block"
	     is a thing you do, not a thing you read about.
	   • Vital signs: a dense data board, grouped by the chapter that
	     explains each number. The choice of figures follows Clark
	     Moody's Bitcoin Dashboard (bitcoin.clarkmoody.com/dashboard).
	   The visual design of this hub is a first pass; a designer-led
	   pass is planned for a later sprint.
	   Content: src/lib/bm/anatomy.ts. Article links are placeholders
	   until article routes exist.
	   ============================================================ */
	import { onMount, flushSync } from 'svelte';
	import BmLogo from '$lib/bm/BmLogo.svelte';
	import BlockStrip from '$lib/bm/BlockStrip.svelte';
	import { TIP_HEIGHT, HALVING_TO } from '$lib/bm/data';
	import { chapters, headerFields, glossary } from '$lib/bm/anatomy';

	let tip = $state(TIP_HEIGHT);
	let reduced = false;

	// ---------- vital signs ----------
	// Everything marked `exact` is computed from the block height alone, so it
	// moves when a block arrives. The rest are demo values until the live feed.
	const PRICE = 60_940; // matches the homepage's mock spot price
	const fmt = (n: number, dp = 0) => n.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
	const usd = (n: number) => (n >= 1e12 ? `$${(n / 1e12).toFixed(2)}T` : n >= 1e9 ? `$${(n / 1e9).toFixed(1)}B` : `$${fmt(n)}`);
	function issued(h: number): number {
		let total = 0, sub = 50, left = h + 1;
		while (left > 0 && sub >= 1e-8) { const n = Math.min(left, 210_000); total += n * sub; left -= n; sub /= 2; }
		return total;
	}
	const supply = $derived(issued(tip));
	const toHalving = $derived(HALVING_TO - tip);
	const toRetarget = $derived(2016 - (tip % 2016));
	const dateIn = (blocks: number) => {
		const d = new Date(2026, 11, 2);
		d.setDate(d.getDate() + Math.round((blocks * 10) / 1440));
		return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
	};
	type Vital = { k: string; v: string; exact?: boolean };
	const vitals = $derived<{ title: string; to: string; rows: Vital[] }[]>([
		{ title: 'Supply', to: 'halving', rows: [
			{ k: 'Bitcoin issued', v: `${fmt(supply, 2)} BTC`, exact: true },
			{ k: 'Share of the 21M cap', v: `${((supply / 21e6) * 100).toFixed(2)}%`, exact: true },
			{ k: 'Still to be issued', v: `${fmt(21e6 - supply, 2)} BTC`, exact: true },
			{ k: 'Blocks to halving', v: fmt(toHalving), exact: true },
			{ k: 'Halving estimate', v: dateIn(toHalving), exact: true }
		] },
		{ title: 'Blockchain', to: 'blocks', rows: [
			{ k: 'Block height', v: fmt(tip), exact: true },
			{ k: 'Subsidy epoch', v: String(Math.floor(tip / 210_000) + 1), exact: true },
			{ k: 'Average block time', v: '10:02' },
			{ k: 'Chain size', v: '898 GB' },
			{ k: 'Transactions, all time', v: '1.49B' }
		] },
		{ title: 'Mempool', to: 'mempool', rows: [
			{ k: 'Waiting transactions', v: '4,180' },
			{ k: 'Minimum fee rate', v: '1 sat/vB' },
			{ k: 'Next block, median fee', v: '6 sat/vB' },
			{ k: 'Unspent coins (UTXOs)', v: '162.1M' },
			{ k: 'Throughput, 30 days', v: '6.6 tx/s' }
		] },
		{ title: 'Fees', to: 'fees', rows: [
			{ k: 'Next block', v: '6 sat/vB' },
			{ k: 'Within an hour', v: '4 sat/vB' },
			{ k: 'Within a day', v: '2 sat/vB' },
			{ k: 'Fees vs. block reward', v: '0.7%' },
			{ k: 'Sats per dollar', v: fmt(1e8 / PRICE) }
		] },
		{ title: 'Mining', to: 'mining', rows: [
			{ k: 'Hashrate', v: '1.02 ZH/s' },
			{ k: 'Difficulty epoch', v: fmt(Math.floor(tip / 2016)), exact: true },
			{ k: 'Blocks to retarget', v: fmt(toRetarget), exact: true },
			{ k: 'Retarget estimate', v: dateIn(toRetarget), exact: true },
			{ k: 'Block subsidy', v: `3.125 BTC · ${usd(3.125 * PRICE)}`, exact: true }
		] },
		{ title: 'Network & markets', to: 'transactions', rows: [
			{ k: 'Price', v: `$${fmt(PRICE)}` },
			{ k: 'Market value', v: usd(supply * PRICE) },
			{ k: 'Reachable nodes', v: '22,190' },
			{ k: 'Lightning capacity', v: '6,010 BTC' },
			{ k: 'Taproot share of outputs', v: '25.4%' }
		] }
	]);

	// ---------- theme: shared with the homepage ----------
	let theme = $state<'ink' | 'paper'>('ink');
	function applyTheme() {
		theme = theme === 'ink' ? 'paper' : 'ink';
		document.documentElement.dataset.bmTheme = theme;
		try { localStorage.setItem('bm-theme', theme); } catch { /* private mode */ }
	}
	function toggleTheme(e: MouseEvent) {
		const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
		if (!doc.startViewTransition || reduced) return applyTheme();
		const x = e.clientX || innerWidth - 60, y = e.clientY || 24;
		const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
		const html = document.documentElement;
		html.classList.add('bm-vt');
		const vt = doc.startViewTransition(() => flushSync(applyTheme));
		vt.ready.then(() => {
			html.animate(
				{ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
				{ duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
			);
		}).catch(() => {});
		vt.finished.finally(() => html.classList.remove('bm-vt'));
	}

	// ---------- the specimen: which part of the block is under the pointer ----------
	let part = $state<string | null>(null);
	const partNote: Record<string, string> = {
		header: 'The header — 80 bytes, six fields. This is what miners hash.',
		coinbase: 'The coinbase — the first transaction, paying the miner the subsidy plus fees.',
		txs: 'The transactions — ordered by what they paid for the space.',
		mempool: 'The mempool — valid transactions still waiting for a block.'
	};
	// a fixed, readable pattern of transaction sizes for the diagram
	const cells = [2, 1, 1, 2, 1, 1, 1, 3, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 1, 1];
	const waiting = Array.from({ length: 18 }, (_, i) => i);

	// ---------- chapter spy + reveal ----------
	let active = $state(chapters[0].id);
	let js = $state(false);
	onMount(() => {
		js = true;
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let stored = document.documentElement.dataset.bmTheme;
		try { stored ??= localStorage.getItem('bm-theme') ?? undefined; } catch { /* private mode */ }
		if (stored === 'paper' || stored === 'ink') { theme = stored; document.documentElement.dataset.bmTheme = stored; }

		const spy = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) active = en.target.id; }),
			{ rootMargin: '-30% 0px -60% 0px' }
		);
		document.querySelectorAll('.chapter').forEach((el) => spy.observe(el));

		const io = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }),
			{ threshold: 0.06, rootMargin: '0px 0px -6% 0px' }
		);
		document.querySelectorAll('[data-reveal]').forEach((el) => {
			if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
			else io.observe(el);
		});
		return () => { spy.disconnect(); io.disconnect(); };
	});

	const slug = (t: string) => `#/learn/${t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}`;
	const startHere = chapters.map((c) => ({ c, a: c.articles[0] }));
	const totalArticles = chapters.reduce((n, c) => n + c.articles.length, 0);
</script>

<svelte:head>
	<title>Bitcoin’s Anatomy — How Bitcoin Works | Bitcoin Magazine</title>
	<meta name="description" content="Blocks, the mempool, fees, mining, the halving and keys — how Bitcoin actually works, explained from the inside out by Bitcoin Magazine." />
	<meta name="theme-color" content="#0c0c0d" />
	{@html `<script>try{var t=localStorage.getItem('bm-theme');if(t)document.documentElement.dataset.bmTheme=t}catch(e){}</script>`}
</svelte:head>

<div class="an" class:js>
	<a class="skip" href="#main">Skip to content</a>

	<header class="top">
		<a class="top-logo" href="/bitcoin-magazine-demo" aria-label="Bitcoin Magazine — home"><BmLogo /></a>
		<span class="top-crumb"><a href="/bitcoin-magazine-demo">Home</a><i>/</i><b>Bitcoin’s anatomy</b></span>
		<div class="top-r">
			<span class="top-blk">Block <b>{tip.toLocaleString('en-US')}</b></span>
			<button class="theme-btn" onclick={toggleTheme} aria-pressed={theme === 'paper'} aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'} theme">
				<span class="tg" aria-hidden="true"><i></i></span><span class="tg-l">{theme === 'ink' ? 'Ink' : 'Paper'}</span>
			</button>
		</div>
	</header>

	<main id="main">
		<!-- ================= HERO: the dissected block ================= -->
		<section class="hero">
			<div class="hero-copy">
				<p class="eyebrow">Explainers · {chapters.length} chapters · {totalArticles} articles</p>
				<h1>Bitcoin’s <em>anatomy.</em></h1>
				<p class="dek">How Bitcoin actually works, from the inside out. Start with a single block, take it apart, and follow each piece to the idea behind it.</p>
				<div class="hero-cta">
					<a class="btn-sub" href="#blocks">Start with a block <span aria-hidden="true">↓</span></a>
					<a class="btn-ghost" href="/bitcoin-magazine-demo#chain">See The Chain live →</a>
				</div>
			</div>

			<!-- svelte-ignore a11y_no_static_element_interactions -->
			<div class="spec" onpointerleave={() => (part = null)} aria-label="Diagram of a Bitcoin block. Each part links to the chapter that explains it.">
				<div class="spec-bar"><span>Specimen · block {tip.toLocaleString('en-US')}</span><span>{part ? '' : 'Hover or tap a part'}</span></div>

				<a class="spec-part head" class:on={part === 'header'} href="#blocks" onpointerenter={() => (part = 'header')} onfocus={() => (part = 'header')}>
					<span class="spec-l">Header</span>
					<span class="fields">
						{#each headerFields as f, i}
							<span class="field" style="--i:{i}"><i>{f.k}</i><b>{f.v}</b></span>
						{/each}
					</span>
				</a>

				<div class="spec-body">
					<a class="spec-part cb" class:on={part === 'coinbase'} href="#transactions" onpointerenter={() => (part = 'coinbase')} onfocus={() => (part = 'coinbase')}>
						<span class="spec-l">Coinbase</span><b>3.125 BTC + fees</b>
					</a>
					<a class="spec-part txs" class:on={part === 'txs'} href="#fees" onpointerenter={() => (part = 'txs')} onfocus={() => (part = 'txs')}>
						<span class="spec-l">Transactions</span>
						<span class="grid" aria-hidden="true">
							{#each cells as s, i}<i style="--s:{s}; --t:{1 - i / cells.length}; --i:{i}"></i>{/each}
						</span>
					</a>
				</div>

				<a class="spec-part mp" class:on={part === 'mempool'} href="#mempool" onpointerenter={() => (part = 'mempool')} onfocus={() => (part = 'mempool')}>
					<span class="spec-l">Mempool · waiting</span>
					<span class="queue" aria-hidden="true">{#each waiting as w}<i style="--i:{w}"></i>{/each}</span>
				</a>

				<p class="spec-note" aria-live="polite">{part ? partNote[part] : 'A block is a header, a coinbase and a few thousand transactions.'}</p>
			</div>
		</section>

		<!-- ================= CHAPTER INDEX ================= -->
		<nav class="index" aria-label="Chapters">
			<div class="index-in">
				<a href="#vitals"><span>00</span>Vital signs</a>
				{#each chapters as c}
					<a href="#{c.id}" class:on={active === c.id} aria-current={active === c.id ? 'true' : undefined}><span>{c.n}</span>{c.title}</a>
				{/each}
			</div>
		</nav>

		<!-- ================= VITAL SIGNS ================= -->
		<section class="vitals wrap" id="vitals" aria-labelledby="vit-h" data-reveal>
			<div class="sec-head"><h2 id="vit-h">Vital signs</h2><span class="mono dim">As of block {fmt(tip)}</span></div>
			<div class="vit-grid">
				{#each vitals as g}
					<div class="vit">
						<h3><a href="#{g.to}">{g.title}<span aria-hidden="true">↓</span></a></h3>
						<dl>
							{#each g.rows as r}
								<div><dt>{r.k}{#if !r.exact}<i title="Demo value">*</i>{/if}</dt><dd>{r.v}</dd></div>
							{/each}
						</dl>
					</div>
				{/each}
			</div>
			<p class="vit-foot"><i>*</i> Demo value, pending the live data feed. Everything else is calculated from the block height and updates as blocks arrive.</p>
		</section>

		<!-- ================= START HERE ================= -->
		<section class="start wrap" aria-labelledby="start-h" data-reveal>
			<div class="sec-head"><h2 id="start-h">New to this? Start here.</h2><span class="mono dim">Six short reads · about half an hour</span></div>
			<ol class="start-list">
				{#each startHere as { c, a }}
					<li>
						<a href={slug(a.title)}>
							<span class="n">{c.n}</span>
							<span class="t"><span class="u">{a.title}</span><span class="m">{c.title} · {a.read} min</span></span>
						</a>
					</li>
				{/each}
			</ol>
		</section>

		<!-- ================= CHAPTERS ================= -->
		{#each chapters as c, ci}
			<section class="chapter" id={c.id} aria-labelledby="{c.id}-h">
				<div class="wrap ch-grid" data-reveal>
					<div class="ch-main">
						<p class="ch-n">{c.n}</p>
						<h2 id="{c.id}-h">{c.title}</h2>
						<p class="ch-hook">{c.hook}</p>
						{#each c.body as para}<p class="ch-p">{para}</p>{/each}
					</div>
					<aside class="ch-fig" aria-label="Key figure">
						<p class="fig-v">{c.figure.value}<small>{c.figure.unit}</small></p>
						<p class="fig-n">{c.figure.note}</p>
					</aside>
				</div>

				{#if ci === 0}
					<!-- the live specimen: open any block and look inside -->
					<div class="live" data-reveal>
						<div class="wrap">
							<p class="live-h"><span class="eyebrow">Try it</span><span>These are the most recent blocks. Open one to see every transaction inside.</span></p>
							<BlockStrip bind:tip />
						</div>
					</div>
				{/if}

				<div class="wrap" data-reveal>
					<ul class="arts">
						{#each c.articles as a}
							<li>
								<a href={slug(a.title)}>
									<span class="lvl" class:start={a.level === 'Start here'} class:deep={a.level === 'Deep dive'}>{a.level}</span>
									<h3><span class="u">{a.title}</span></h3>
									<span class="meta">{a.author} · {a.read} min read</span>
								</a>
							</li>
						{/each}
					</ul>
				</div>
			</section>
		{/each}

		<!-- ================= GLOSSARY ================= -->
		<section class="gloss wrap" aria-labelledby="gl-h" data-reveal>
			<div class="sec-head"><h2 id="gl-h">Eight words you’ll keep seeing</h2></div>
			<dl>
				{#each glossary as [term, def]}
					<div><dt>{term}</dt><dd>{def}</dd></div>
				{/each}
			</dl>
		</section>

		<!-- ================= BACK TO THE CHAIN ================= -->
		<section class="wrap" data-reveal>
			<div class="outro">
				<p><b>Now watch it <em>happen.</em></b><span>Blocks, fees and the halving clock, live on the front page.</span></p>
				<a class="btn-sub big" href="/bitcoin-magazine-demo#chain">Open The Chain <span aria-hidden="true">→</span></a>
			</div>
		</section>
	</main>

	<footer class="foot">
		<div class="wrap foot-in">
			<span>© 2026 Bitcoin Magazine · A BTC Inc company</span>
			<span class="mono">Block {tip.toLocaleString('en-US')} · Concept redesign · demo data</span>
		</div>
	</footer>
</div>

<style>
	/* tokens — identical to the homepage so shared components match */
	.an {
		--bg: #0c0c0d; --bg2: #111113; --card: #151517;
		--fg: #f3eee5; --fg2: #bdb8ae; --muted: #8a867f;
		--line: #242428; --line2: #36363c; --chip: rgba(255, 255, 255, 0.06);
		--accent: #f7931a; --accent-text: #f7931a; --on-accent: #1a1206;
		--up: #3ecf8e; --down: #ff5a4d;
		--serif: 'EB Garamond', Georgia, serif;
		--sans: 'Montserrat', system-ui, sans-serif;
		--mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
		--max: 1240px; --gut: 32px;
		--ease: cubic-bezier(.2, .7, .2, 1);
		background: var(--bg); color: var(--fg); font-family: var(--sans); min-height: 100vh; overflow-x: clip;
		transition: background-color .4s ease, color .4s ease;
	}
	:global(html[data-bm-theme='paper']) .an {
		--bg: #f2ede3; --bg2: #ebe4d6; --card: #f9f6f0;
		--fg: #15130f; --fg2: #4a463f; --muted: #6f695f;
		--line: #d8cfbf; --line2: #c4baa8; --chip: rgba(21, 19, 15, 0.06);
		--accent: #f08a10; --accent-text: #a64e00;
		--up: #0d7f4b; --down: #c32f27;
	}
	:global(html[data-bm-theme='paper']) { color-scheme: light; }
	:global(::view-transition-old(root)), :global(::view-transition-new(root)) { animation: none; mix-blend-mode: normal; }
	:global(html.bm-vt .an), :global(html.bm-vt .an *) { transition: none !important; }
	:global(html:has(.an)) { background: #0c0c0d; scroll-padding-top: 76px; scroll-behavior: smooth; }
	:global(html[data-bm-theme='paper']:has(.an)) { background: #f2ede3; }

	.an a { color: inherit; text-decoration: none; }
	.an :global(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 3px; }
	.an :global(::selection) { background: var(--accent); color: #1a1206; }
	h1, h2, h3, p, ol, ul, dl, dd { margin: 0; }
	ol, ul { list-style: none; padding: 0; }
	h2, h3 { font-family: var(--serif); font-weight: 500; letter-spacing: -0.012em; }
	em { font-family: var(--serif); font-style: italic; font-weight: 400; color: var(--accent-text); }
	.mono { font-family: var(--mono); }
	.dim { color: var(--muted); }
	.wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.eyebrow { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); }
	.meta { font: 500 11px/1.4 var(--mono); color: var(--muted); }
	.skip { position: fixed; top: 8px; left: 8px; z-index: 100; padding: 10px 14px; background: var(--accent); color: var(--on-accent) !important; font-weight: 700; border-radius: 6px; transform: translateY(-150%); transition: transform .2s; }
	.skip:focus { transform: none; }
	.u { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .45s var(--ease); padding-bottom: 1px; }
	a:hover .u, a:focus-visible .u { background-size: 100% 1px; }
	.btn-sub { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--accent); color: var(--on-accent) !important; border-radius: 999px; padding: 13px 22px; font: 700 12.5px/1 var(--sans); letter-spacing: .02em; white-space: nowrap; transition: transform .2s var(--ease), box-shadow .2s, filter .2s; }
	.btn-sub:hover { transform: translateY(-1px); box-shadow: 0 10px 26px -10px var(--accent); filter: brightness(1.06); }
	.btn-sub.big { padding: 16px 28px; font-size: 14px; }
	.btn-ghost { display: inline-flex; align-items: center; padding: 13px 20px; border-radius: 999px; border: 1px solid var(--line2); font: 700 12.5px/1 var(--sans); transition: border-color .2s, color .2s; }
	.btn-ghost:hover { border-color: var(--accent); color: var(--accent-text); }
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; flex-wrap: wrap; border-bottom: 1px solid var(--fg); padding-bottom: 12px; }
	.sec-head h2 { font: 500 clamp(28px, 3vw, 40px)/1.05 var(--serif); letter-spacing: -0.02em; }
	.sec-head .mono { font-size: 11px; }

	/* ---------- top bar ---------- */
	.top { max-width: var(--max); margin: 0 auto; padding: 16px var(--gut); display: flex; align-items: center; gap: 24px; border-bottom: 1px solid var(--line); animation: rise .7s var(--ease) both; }
	.top-logo { display: flex; flex-shrink: 0; }
	.top-logo :global(svg) { height: 30px; width: auto; color: var(--fg); display: block; }
	.top-crumb { display: inline-flex; align-items: center; gap: 10px; font: 500 11.5px/1 var(--mono); color: var(--muted); white-space: nowrap; }
	.top-crumb a:hover { color: var(--fg); }
	.top-crumb i { font-style: normal; opacity: .5; }
	.top-crumb b { color: var(--fg); font-weight: 600; }
	.top-r { margin-left: auto; display: flex; align-items: center; gap: 18px; font: 500 11.5px/1 var(--mono); color: var(--fg2); white-space: nowrap; }
	.top-blk b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
	.theme-btn { display: inline-flex; align-items: center; gap: 8px; background: none; border: none; color: var(--fg2); font: 500 11.5px/1 var(--mono); cursor: pointer; padding: 4px; }
	.tg { position: relative; width: 30px; height: 17px; border-radius: 99px; background: var(--chip); border: 1px solid var(--line2); }
	.tg i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: var(--fg); transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
	.theme-btn[aria-pressed='true'] .tg i { transform: translateX(13px); background: var(--accent); }

	/* ---------- hero ---------- */
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes up { from { transform: translateY(105%); } }
	@keyframes pop { from { opacity: 0; transform: scale(.4); } }
	.hero { max-width: var(--max); margin: 0 auto; padding: 64px var(--gut) 72px; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); gap: 56px; align-items: center; }
	.hero-copy .eyebrow { animation: rise .7s var(--ease) both .15s; }
	h1 { font: 500 clamp(54px, 7.4vw, 112px)/0.92 var(--serif); letter-spacing: -0.035em; margin: 18px 0 22px; animation: rise .9s var(--ease) both .25s; }
	.dek { font: 400 21px/1.45 var(--serif); color: var(--fg2); max-width: 40ch; animation: rise .8s var(--ease) both .45s; }
	.hero-cta { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 30px; animation: rise .8s var(--ease) both .6s; }

	.spec { background: var(--card); border: 1px solid var(--line2); border-radius: 14px; padding: 18px; display: flex; flex-direction: column; gap: 10px; box-shadow: 0 50px 110px -60px rgba(247,147,26,.35); animation: rise 1s var(--ease) both .35s; }
	.spec-bar { display: flex; justify-content: space-between; gap: 12px; font: 500 10.5px/1 var(--mono); color: var(--muted); padding: 2px 2px 6px; }
	.spec-part { position: relative; display: block; border: 1px solid var(--line); border-radius: 8px; padding: 14px; transition: border-color .25s, background-color .25s, transform .35s var(--ease); }
	.spec-part:hover, .spec-part.on { border-color: var(--accent); background: color-mix(in srgb, var(--accent) 7%, transparent); }
	.spec-l { display: block; font: 700 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 10px; }
	.fields { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px 16px; }
	.field { display: flex; flex-direction: column; gap: 4px; min-width: 0; animation: rise .6s var(--ease) both; animation-delay: calc(.7s + var(--i) * 60ms); }
	.field i { font: 500 10px/1 var(--mono); font-style: normal; color: var(--muted); text-transform: uppercase; letter-spacing: .06em; }
	.field b { font: 600 12.5px/1.2 var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.spec-body { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 10px; }
	.cb { display: flex; flex-direction: column; justify-content: space-between; background: color-mix(in srgb, var(--fg) 6%, transparent); }
	.cb b { font: 600 13px/1.3 var(--mono); }
	.grid { display: grid; grid-template-columns: repeat(14, 1fr); grid-auto-flow: dense; gap: 3px; }
	.grid i { grid-column: span var(--s); grid-row: span var(--s); aspect-ratio: 1; border-radius: 2px; background: color-mix(in srgb, var(--accent) calc(12% + var(--t) * 88%), #3a2408); animation: pop .5s var(--ease) both; animation-delay: calc(.9s + var(--i) * 14ms); }
	.mp { border-style: dashed; }
	.queue { display: flex; gap: 5px; flex-wrap: wrap; }
	.queue i { width: 12px; height: 12px; border-radius: 2px; border: 1px solid color-mix(in srgb, var(--accent) 60%, transparent); animation: wait 2.6s ease-in-out infinite; animation-delay: calc(var(--i) * 120ms); }
	@keyframes wait { 50% { background: color-mix(in srgb, var(--accent) 35%, transparent); } }
	.spec-note { min-height: 2.9em; padding: 4px 2px 0; font: 400 15.5px/1.4 var(--serif); color: var(--fg2); }

	/* ---------- chapter index ---------- */
	.index { position: sticky; top: 0; z-index: 30; background: color-mix(in srgb, var(--bg) 90%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); }
	.index-in { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); display: flex; gap: clamp(18px, 2.6vw, 38px); overflow-x: auto; scrollbar-width: none; }
	.index-in::-webkit-scrollbar { display: none; }
	.index a { display: inline-flex; align-items: baseline; gap: 8px; padding: 15px 0 14px; font: 700 11.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; box-shadow: inset 0 -2px 0 transparent; transition: color .2s, box-shadow .3s; }
	.index a span { font: 500 10.5px/1 var(--mono); letter-spacing: 0; color: var(--muted); }
	.index a:hover { color: var(--fg); }
	.index a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
	.index a.on span { color: var(--accent-text); }

	/* ---------- vital signs ---------- */
	.vitals { padding-top: 64px; }
	.vit-grid { display: grid; grid-template-columns: repeat(3, 1fr); }
	.vit { padding: 22px 26px 24px; border-left: 1px solid var(--line); border-bottom: 1px solid var(--line); min-width: 0; }
	.vit:nth-child(3n + 1) { padding-left: 0; border-left: none; }
	.vit:nth-child(3n) { padding-right: 0; }
	.vit h3 { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; margin-bottom: 10px; }
	.vit h3 a { display: inline-flex; gap: 8px; color: var(--accent-text); }
	.vit h3 a span { opacity: 0; transform: translateY(-3px); transition: opacity .2s, transform .3s var(--ease); }
	.vit h3 a:hover span, .vit h3 a:focus-visible span { opacity: 1; transform: none; }
	.vit dl div { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; padding: 9px 0; border-top: 1px solid var(--line); }
	.vit dt { font-size: 13px; color: var(--fg2); min-width: 0; }
	.vit dt i, .vit-foot i { font-style: normal; color: var(--accent-text); margin-left: 3px; }
	.vit dd { font: 600 13px/1.2 var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; text-align: right; }
	.vit-foot { margin-top: 14px; font: 500 11px/1.5 var(--mono); color: var(--muted); }
	.vit-foot i { margin: 0 4px 0 0; }

	/* ---------- start here ---------- */
	.start { padding-top: 64px; padding-bottom: 24px; }
	.start-list { display: grid; grid-template-columns: repeat(3, 1fr); }
	.start-list li { border-bottom: 1px solid var(--line); border-left: 1px solid var(--line); }
	.start-list li:nth-child(3n + 1) { border-left: none; }
	.start-list a { display: grid; grid-template-columns: 34px 1fr; gap: 10px; padding: 20px 22px; height: 100%; }
	.start-list li:nth-child(3n + 1) a { padding-left: 0; }
	.start-list .n { font: 400 30px/0.9 var(--serif); color: var(--accent-text); }
	.start-list .t { display: flex; flex-direction: column; gap: 8px; font: 500 19px/1.2 var(--serif); }
	.start-list .m { font: 500 11px/1 var(--mono); color: var(--muted); }

	/* ---------- chapters ---------- */
	.chapter { padding: 72px 0 8px; }
	.chapter + .chapter { border-top: 1px solid var(--line); margin-top: 64px; }
	.ch-grid { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 64px; align-items: start; }
	.ch-n { font: 500 13px/1 var(--mono); color: var(--accent-text); margin-bottom: 14px; }
	.ch-main h2 { font: 500 clamp(44px, 5.4vw, 80px)/0.95 var(--serif); letter-spacing: -0.03em; margin-bottom: 16px; }
	.ch-hook { font: italic 400 clamp(21px, 2vw, 26px)/1.3 var(--serif); color: var(--fg); margin-bottom: 24px; max-width: 34ch; }
	.ch-p { font: 400 18.5px/1.6 var(--serif); color: var(--fg2); max-width: 62ch; }
	.ch-p + .ch-p { margin-top: 16px; }
	.ch-fig { position: sticky; top: 92px; border-top: 3px solid var(--fg); padding-top: 18px; }
	.fig-v { font: 500 clamp(44px, 4.6vw, 64px)/1 var(--mono); letter-spacing: -0.05em; font-variant-numeric: tabular-nums; display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 10px; }
	.fig-v small { font: 500 13px/1 var(--mono); letter-spacing: 0; color: var(--muted); }
	.fig-n { margin-top: 14px; font: 400 16px/1.45 var(--serif); color: var(--fg2); }

	.live { margin-top: 48px; padding: 36px 0 40px; background: var(--bg2); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); transition: background-color .4s ease; }
	.live-h { display: flex; align-items: baseline; gap: 14px; flex-wrap: wrap; margin-bottom: 24px; font: 400 17px/1.4 var(--serif); color: var(--fg2); }

	.arts { display: grid; grid-template-columns: repeat(3, 1fr); margin-top: 48px; border-top: 1px solid var(--fg); }
	.arts li { border-left: 1px solid var(--line); }
	.arts li:first-child { border-left: none; }
	.arts a { display: flex; flex-direction: column; gap: 12px; padding: 20px 24px 24px; height: 100%; }
	.arts li:first-child a { padding-left: 0; }
	.arts li:last-child a { padding-right: 0; }
	.arts h3 { font: 500 22px/1.18 var(--serif); flex: 1; }
	.lvl { align-self: flex-start; font: 700 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); padding: 5px 7px 4px; border: 1px solid var(--line2); border-radius: 3px; }
	.lvl.start { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
	.lvl.deep { color: var(--fg); border-color: var(--fg); }

	/* ---------- glossary + outro ---------- */
	.gloss { padding-top: 96px; padding-bottom: 72px; }
	.gloss dl { display: grid; grid-template-columns: repeat(4, 1fr); }
	.gloss dl div { padding: 20px 22px 22px 0; border-bottom: 1px solid var(--line); }
	.gloss dt { font: 600 15px/1 var(--mono); margin-bottom: 10px; }
	.gloss dd { font: 400 16px/1.4 var(--serif); color: var(--fg2); }
	.outro { display: flex; align-items: center; justify-content: space-between; gap: 24px 40px; flex-wrap: wrap; margin-bottom: 96px; padding: 30px 34px; border-radius: 12px; border: 1px solid var(--line2); background: linear-gradient(120deg, color-mix(in srgb, var(--accent) 14%, var(--card)), var(--card) 55%); }
	.outro p { display: flex; flex-direction: column; gap: 8px; }
	.outro b { font: 500 clamp(26px, 2.8vw, 40px)/1.05 var(--serif); letter-spacing: -0.02em; }
	.outro p span { font-size: 14.5px; color: var(--fg2); }

	.foot { border-top: 1px solid var(--line); background: var(--bg2); padding: 24px 0; transition: background-color .4s ease; }
	.foot-in { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; font-size: 11.5px; color: var(--muted); }

	/* scroll reveal — content is visible without JS */
	.an.js :global([data-reveal]) { opacity: 0; transform: translateY(26px); transition: opacity .9s var(--ease), transform .9s var(--ease); }
	.an.js :global([data-reveal].in) { opacity: 1; transform: none; }

	@media (max-width: 1000px) {
		.hero { grid-template-columns: 1fr; gap: 40px; padding-top: 44px; padding-bottom: 52px; }
		.ch-grid { grid-template-columns: 1fr; gap: 28px; }
		.ch-fig { position: static; max-width: 420px; }
		.gloss dl { grid-template-columns: 1fr 1fr; }
		.vit-grid { grid-template-columns: 1fr 1fr; }
		.vit, .vit:nth-child(3n + 1), .vit:nth-child(3n) { padding: 20px 22px 22px; border-left: 1px solid var(--line); }
		.vit:nth-child(odd) { padding-left: 0; border-left: none; }
		.vit:nth-child(even) { padding-right: 0; }
	}
	@media (max-width: 760px) {
		.an { --gut: 18px; }
		.top { gap: 14px; }
		.top-crumb, .tg-l { display: none; }
		.top-logo :global(svg) { height: 24px; }
		.dek { font-size: 19px; }
		.fields { grid-template-columns: 1fr 1fr; }
		.spec-body { grid-template-columns: 1fr; }
		.grid { grid-template-columns: repeat(12, 1fr); }
		.vit-grid { grid-template-columns: 1fr; }
		.vit, .vit:nth-child(odd), .vit:nth-child(even), .vit:nth-child(3n + 1), .vit:nth-child(3n) { padding: 18px 0 20px; border-left: none; }
		.start-list, .arts { grid-template-columns: 1fr; }
		.start-list li, .arts li { border-left: none; }
		.start-list a, .start-list li:nth-child(3n + 1) a { padding: 16px 0; }
		.arts a, .arts li:first-child a, .arts li:last-child a { padding: 18px 0; }
		.arts li + li { border-top: 1px solid var(--line); }
		.chapter { padding-top: 52px; }
		.chapter + .chapter { margin-top: 44px; }
		.ch-p { font-size: 17.5px; }
		.gloss { padding-top: 64px; padding-bottom: 48px; }
		.gloss dl { grid-template-columns: 1fr; }
		.outro { padding: 24px 20px; margin-bottom: 64px; }
		.outro .btn-sub { width: 100%; }
	}
	@media (prefers-reduced-motion: reduce) {
		.an *, .an *::before, .an *::after { animation: none !important; }
		.an.js :global([data-reveal]) { opacity: 1; transform: none; transition: none; }
		:global(html:has(.an)) { scroll-behavior: auto; }
	}
</style>
