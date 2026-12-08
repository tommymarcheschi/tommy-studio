<script lang="ts">
	/* ============================================================
	   bitcoinmagazine.com — homepage, v5 "Terminal Broadsheet"
	   A daily driver first:
	   • Three columns on the first screen — recency (the Latest
	     river) left, importance (lead + top stories) centre,
	     numbers (price, markets, network) right.
	   • The river is ruled in blocks: every block mined between
	     two stories draws a line. The chain is the page's clock.
	   • "Since you were last here": blocks, new stories and price
	     move since your last visit; read stories dim.
	   • USD ⇄ sats, Paper ⇄ Ink, ⌘K search, j/k through the river.
	   • Server-rendered; nothing waits on an animation to appear.
	   Static mock data (src/lib/bm/data.ts) mirrors the CMS shape.
	   ============================================================ */
	import { onMount, tick, flushSync } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import { dev } from '$app/environment';
	import BmLogo from '$lib/bm5/BmLogo.svelte';
	import PriceChart from '$lib/bm5/PriceChart.svelte';
	import SearchPalette from '$lib/bm5/SearchPalette.svelte';
	import { chain, heightAt, halving, feeSignal, startChain, type Block } from '$lib/bm5/chain.svelte';
	import { SPOT, OPEN_24H, priceAgo } from '$lib/bm5/market';
	import {
		NOW, NOW_LABEL, NOW_SHORT, UPDATED_LABEL, agoLabel, slug, lead, leadRelated, topStories, mostRead,
		river, riverFilters, opinion, fronts, markets, tvState, archive, navSections, incoming, auditSlots,
		type Story
	} from '$lib/bm5/data';

	if (dev) auditSlots();

	let reduced = $state(false);

	// ---------- live price: one source for every figure on the page ----------
	let price = $state(SPOT);
	let dir = $state<'up' | 'dn' | ''>('');
	let chg = $state(((SPOT - OPEN_24H) / OPEN_24H) * 100);

	const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
	const pct = (n: number, dp = 1) => `${n >= 0 ? '+' : '−'}${Math.abs(n).toFixed(dp)}%`;
	const compact = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : fmt(n));

	// ---------- unit: dollars or sats, remembered ----------
	let unit = $state<'usd' | 'sats'>('usd');
	function setUnit(u: 'usd' | 'sats') {
		unit = u;
		try { localStorage.setItem('bm-unit', u); } catch { /* private mode */ }
	}
	/** A BTC price point, in the reader's unit. */
	const btc = (usd: number) => (unit === 'usd' ? `$${fmt(usd)}` : `${fmt(1e8 / usd)} sats/$`);
	/** A dollar-quoted asset, in the reader's unit. Indices have no unit. */
	const quote = (m: (typeof markets)[number]) =>
		m.index || unit === 'usd'
			? m.px.toLocaleString('en-US', { minimumFractionDigits: m.dp, maximumFractionDigits: m.dp })
			: compact((m.px / price) * 1e8);

	// ---------- density: comfortable, or a headlines-only compact view ----------
	let dense = $state(false);
	function toggleDensity() {
		dense = !dense;
		document.documentElement.classList.toggle('bm-compact', dense);
		try { localStorage.setItem('bm-density', dense ? 'compact' : 'comfortable'); } catch { /* private mode */ }
	}

	// ---------- theme (Ink default, Paper optional, remembered) ----------
	let theme = $state<'ink' | 'paper'>('ink');
	function applyTheme() {
		theme = theme === 'ink' ? 'paper' : 'ink';
		document.documentElement.dataset.bmTheme = theme;
		try { localStorage.setItem('bm-theme', theme); } catch { /* private mode */ }
	}
	// the new theme spills out of the toggle as a circle (View Transitions);
	// browsers without it (or reduced motion) just swap.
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
				{ duration: 600, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
			);
		}).catch(() => {});
		vt.finished.finally(() => html.classList.remove('bm-vt'));
	}

	// ---------- read state + "since you were last here" ----------
	let read = $state<string[]>([]);
	function markRead(id: string) {
		if (read.includes(id)) return;
		read = [...read, id].slice(-400);
		try { localStorage.setItem('bm-read', JSON.stringify(read)); } catch { /* private mode */ }
	}
	/** Set on return visits: minutes away, and the blocks mined meanwhile. */
	let since = $state<{ mins: number; blocks: number } | null>(null);
	const AWAY_MIN = 5;
	function welcomeBack(mins: number) {
		since = { mins, blocks: Math.max(1, Math.round(mins / 10)) };
		try { sessionStorage.setItem('bm-since', JSON.stringify({ mins, at: Date.now() })); } catch { /* private mode */ }
	}
	const isNew = (s: Story) => !!since && s.ago < since.mins && !read.includes(s.id);
	const awayLabel = $derived.by(() => {
		if (!since) return '';
		const m = since.mins;
		return m < 60 ? `${Math.round(m)} min` : m < 1440 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 1440)}d`;
	});
	// price history only reaches back 24h — past that, say so rather than guess
	const sincePct = $derived(since ? ((price - priceAgo(Math.min(since.mins, 1425))) / priceAgo(Math.min(since.mins, 1425))) * 100 : 0);

	// ---------- search ----------
	let searchOpen = $state(false);
	function onKey(e: KeyboardEvent) {
		const t = e.target as HTMLElement;
		const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
		if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
			e.preventDefault();
			searchOpen = true;
			return;
		}
		// j / k — step through the Latest river like an inbox
		if (!typing && !searchOpen && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'j' || e.key === 'k')) {
			const items = Array.from(document.querySelectorAll<HTMLAnchorElement>('.river .story > a'));
			if (!items.length) return;
			const cur = items.indexOf(document.activeElement as HTMLAnchorElement);
			const next = cur < 0 ? 0 : Math.max(0, Math.min(items.length - 1, cur + (e.key === 'j' ? 1 : -1)));
			e.preventDefault();
			items[next].focus({ preventScroll: true });
			items[next].scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
		}
	}

	// ---------- the river ----------
	type Filter = (typeof riverFilters)[number];
	const LIMIT = 9;
	let filter = $state<Filter>('All');
	let expanded = $state(false);
	let stream = $state<Story[]>(river.slice());
	let queued = $state<Story[]>([]); // arrived but not yet shown — the reader decides
	let flashId = $state<string | null>(null);
	const filtered = $derived(filter === 'All' ? stream : stream.filter((s) => s.cat === filter));
	const visible = $derived(expanded ? filtered : filtered.slice(0, LIMIT));
	const isFilter = (s: string): s is Filter => (riverFilters as readonly string[]).includes(s);

	/* Stories and the blocks mined between them, as one list. A story is
	   "published at" the chain tip of its minute; whenever the height drops
	   between two neighbouring stories, a block rule is drawn for the gap. */
	type Row =
		| { k: string; kind: 'block'; from: number; to: number; b?: Block }
		| { k: string; kind: 'story'; s: Story }
		| { k: string; kind: 'ad' };
	const rows = $derived.by(() => {
		const out: Row[] = [];
		let cursor = chain.tip;
		visible.forEach((s, i) => {
			const h = heightAt(s.ago);
			if (cursor > h) {
				out.push({ k: `b${cursor}`, kind: 'block', from: h + 1, to: cursor, b: chain.blocks.find((b) => b.h === cursor) });
				cursor = h;
			}
			out.push({ k: s.id, kind: 'story', s });
			if (i === 5 && filter === 'All') out.push({ k: 'ad', kind: 'ad' });
		});
		return out;
	});

	const allOnFront = [lead, ...leadRelated, ...topStories];
	const newCount = $derived(since ? [...allOnFront, ...stream].filter(isNew).length : 0);

	/** then → now, for markets stories: is the headline still true? */
	const drift = (s: Story) => ((price - priceAgo(s.ago)) / priceAgo(s.ago)) * 100;

	// ---------- phone: one column at a time ----------
	const TABS = ['top', 'latest', 'data'] as const;
	let tab = $state<(typeof TABS)[number]>('top');
	function onTabKey(e: KeyboardEvent) {
		const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
		if (!d) return;
		e.preventDefault();
		tab = TABS[(TABS.indexOf(tab) + d + TABS.length) % TABS.length];
		tick().then(() => document.getElementById(`tab-${tab}`)?.focus());
	}

	async function toLatest() {
		tab = 'latest';
		await tick();
		document.getElementById('latest')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
	}
	function showQueued() {
		stream = [...queued, ...stream];
		flashId = queued[0]?.id ?? null;
		queued = [];
		filter = 'All';
		toLatest();
		setTimeout(() => (flashId = null), 2200);
	}

	// section nav → filter the river, or jump to the vertical
	const anchorFor = (s: string) =>
		s === 'Opinion' ? '#opinion' : s === 'BMTV' ? '#bmtv' : s === 'Print' ? '#print' : '#latest';
	function goSection(e: MouseEvent, s: string) {
		const f = s === 'News' ? 'All' : s;
		if (!isFilter(f)) return; // plain anchor jump
		e.preventDefault();
		filter = f;
		expanded = false;
		if (s === 'News') {
			tab = 'top';
			scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
		} else toLatest();
	}

	// search pick → land on the story itself
	async function pick(st: Story) {
		const i = stream.findIndex((r) => r.id === st.id);
		if (i >= 0) {
			filter = 'All';
			if (i >= LIMIT) expanded = true;
			tab = 'latest';
			await tick();
			const el = document.getElementById(`story-${st.id}`);
			el?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
			el?.querySelector('a')?.focus({ preventScroll: true });
			flashId = st.id;
			setTimeout(() => (flashId = null), 2200);
		} else {
			tab = allOnFront.some((s) => s.id === st.id) ? 'top' : tab;
			await tick();
			const el = document.querySelector<HTMLElement>(`[data-story="${st.id}"]`);
			el?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
			el?.focus({ preventScroll: true });
		}
	}

	// unread count in the tab title, like an inbox
	let baseTitle = $state('');
	$effect(() => {
		if (!baseTitle) return;
		document.title = queued.length ? `(${queued.length}) ${baseTitle}` : baseTitle;
	});

	// lazy images fade in once decoded (never hidden without JS)
	function fadeIn(img: HTMLImageElement) {
		const done = () => img.classList.add('loaded');
		if (img.complete) done();
		else { img.addEventListener('load', done, { once: true }); img.addEventListener('error', done, { once: true }); }
	}

	// scroll-spy: which part of the paper are we reading?
	let spy = $state<'front' | 'bmtv' | 'opinion' | 'print'>('front');
	const activeNav = $derived(
		spy === 'bmtv' ? 'BMTV' : spy === 'opinion' ? 'Opinion' : spy === 'print' ? 'Print'
			: filter !== 'All' ? filter : 'News'
	);

	// ---------- newsletter ----------
	let email = $state('');
	let subscribed = $state(false);
	function subscribe(e: Event) {
		e.preventDefault();
		if (email.trim()) subscribed = true;
	}

	// ---------- house: BMTV state from the schedule, conference in days ----------
	// mock clock is 2:34 PM ET; the real build passes the current ET minute
	const tv = tvState(14 * 60 + 34);
	const waitLabel = (m: number) => (m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`);
	const EVENT = new Date('2027-07-15T09:00:00-05:00').getTime();
	const daysLeft = Math.floor((EVENT - NOW.getTime()) / 864e5);

	let navEl = $state<HTMLElement | null>(null);
	let barShow = $state(false);
	let js = $state(false);

	onMount(() => {
		js = true;
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		dense = document.documentElement.classList.contains('bm-compact');
		try {
			const t = document.documentElement.dataset.bmTheme ?? localStorage.getItem('bm-theme');
			if (t === 'paper' || t === 'ink') { theme = t; document.documentElement.dataset.bmTheme = t; }
			if (localStorage.getItem('bm-unit') === 'sats') unit = 'sats';
			read = JSON.parse(localStorage.getItem('bm-read') || '[]');
			const seen = Number(localStorage.getItem('bm-seen'));
			const kept = JSON.parse(sessionStorage.getItem('bm-since') || 'null') as { mins: number; at: number } | null;
			if (seen && (Date.now() - seen) / 6e4 >= AWAY_MIN) welcomeBack((Date.now() - seen) / 6e4);
			// a reload right after coming back shouldn't wipe the summary
			else if (kept && Date.now() - kept.at < 10 * 6e4) since = { mins: kept.mins, blocks: Math.max(1, Math.round(kept.mins / 10)) };
		} catch { /* private mode */ }

		// remember when the reader last looked, so the next look can say what changed —
		// on the next load, or in place if the tab was simply left open
		const leave = () => { try { localStorage.setItem('bm-seen', String(Date.now())); } catch { /* private mode */ } };
		const onVis = () => {
			if (document.hidden) return leave();
			try {
				const mins = (Date.now() - Number(localStorage.getItem('bm-seen'))) / 6e4;
				if (mins >= AWAY_MIN && mins < 1e6) welcomeBack(mins);
			} catch { /* private mode */ }
		};
		addEventListener('pagehide', leave);
		document.addEventListener('visibilitychange', onVis);

		const stopChain = startChain();

		// compact bar appears once the section nav has scrolled away
		const barIo = new IntersectionObserver(([en]) => (barShow = !en.isIntersecting && en.boundingClientRect.top < 0));
		if (navEl) barIo.observe(navEl);

		const spyIo = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) spy = (en.target as HTMLElement).dataset.spy as typeof spy; }),
			{ rootMargin: '-40% 0px -55% 0px' }
		);
		document.querySelectorAll('[data-spy]').forEach((el) => spyIo.observe(el));

		// a story "files" while you read — queued, never shoved into the list
		baseTitle = document.title;
		const arrive = setTimeout(() => (queued = [...incoming]), 32000);

		return () => {
			removeEventListener('pagehide', leave);
			document.removeEventListener('visibilitychange', onVis);
			stopChain();
			barIo.disconnect();
			spyIo.disconnect();
			clearTimeout(arrive);
		};
	});

	// structured data: the front page as an ordered list of articles.
	// URLs are illustrative until real article routes exist.
	const ld = JSON.stringify({
		'@context': 'https://schema.org',
		'@type': 'ItemList',
		itemListElement: [lead, ...topStories, ...river].map((s, i) => ({
			'@type': 'ListItem',
			position: i + 1,
			item: {
				'@type': 'NewsArticle',
				headline: s.title,
				url: `https://bitcoinmagazine.com${slug(s).slice(1)}`,
				author: { '@type': 'Person', name: s.author },
				articleSection: s.cat,
				datePublished: new Date(NOW.getTime() - s.ago * 6e4).toISOString()
			}
		}))
	}).replace(/</g, '\\u003c');

	const year = 2026;
	const fee = $derived(feeSignal(chain.pendingFee));
	const nextMin = $derived(Math.max(1, Math.round((1 - chain.pending) * 10)));
</script>

<svelte:head>
	<title>Bitcoin Magazine — Bitcoin News, Markets & Culture Since 2012</title>
	<meta name="description" content="The first and most established source of Bitcoin news, markets, policy and culture. Since 2012." />
	<meta name="theme-color" content="#0c0c0d" />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Bitcoin Magazine" />
	<meta property="og:title" content="Bitcoin Magazine — Bitcoin News, Markets & Culture Since 2012" />
	<meta property="og:description" content="The first and most established source of Bitcoin news, markets, policy and culture. Since 2012." />
	{@html `<script type="application/ld+json">${ld}</script>`}
	{#if lead.img}<link rel="preload" as="image" href={lead.img} fetchpriority="high" />{/if}
	<!-- before first paint: the remembered theme, and whether this is the session's first view -->
	{@html `<script>try{var d=document.documentElement,t=localStorage.getItem('bm-theme');if(t)d.dataset.bmTheme=t;if(localStorage.getItem('bm-density')==='compact')d.classList.add('bm-compact');if(!sessionStorage.getItem('bm-intro')){sessionStorage.setItem('bm-intro','1');d.classList.add('bm-intro')}}catch(e){}</script>`}
</svelte:head>

<svelte:window onkeydown={onKey} />

{#snippet themeBtn()}
	<button class="icon-btn" onclick={toggleTheme} aria-pressed={theme === 'paper'} aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'} theme" title="{theme === 'ink' ? 'Paper' : 'Ink'} theme">
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" /><path class="fill" d="M12 4a8 8 0 0 1 0 16z" /></svg>
	</button>
{/snippet}

{#snippet searchBtn()}
	<button class="icon-btn" onclick={() => (searchOpen = true)} aria-label="Search (⌘K)" title="Search  ⌘K">
		<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
	</button>
{/snippet}

{#snippet ticker()}
	<span class="tk" class:up={dir === 'up'} class:dn={dir === 'dn'}>
		<i>BTC</i><b>{btc(price)}</b><em class:neg={chg < 0}>{pct(chg)}</em>
	</span>
{/snippet}

{#snippet badges(s: Story)}
	{#if s.tag === 'Breaking'}<span class="tag brk">Breaking</span>{/if}
	{#if s.tag === 'Live'}<span class="live-tag"><i></i>Live</span>{/if}
	{#if s.tag === 'Exclusive' || s.tag === 'Analysis'}<span class="tag">{s.tag}</span>{/if}
	{#if isNew(s)}<span class="new-dot">New</span>{/if}
{/snippet}

{#snippet mostReadList(where: string)}
	<div class="mostread {where}">
		<h2 class="eyebrow">Most read this week</h2>
		<ol>
			{#each mostRead as s, i}
				<li>
					<a href={slug(s)} data-story={where === 'in-rail' ? s.id : undefined} class:read={read.includes(s.id)} onclick={() => markRead(s.id)}>
						<span class="mr-n">{i + 1}</span>
						<span class="mr-t"><span class="u">{s.title}</span><span class="mr-m">{s.cat}</span></span>
					</a>
				</li>
			{/each}
		</ol>
	</div>
{/snippet}

<div class="bm" class:js>
	<a class="skip" href="#main">Skip to content</a>
	<SearchPalette bind:open={searchOpen} onpick={pick} />

	<!-- ================= COMPACT BAR (after the masthead leaves) ================= -->
	<div class="bar" class:show={barShow} aria-hidden={!barShow} inert={!barShow}>
		<div class="bar-in">
			<a class="bar-logo" href="#top" aria-label="Bitcoin Magazine — back to top"><BmLogo /></a>
			<nav class="bar-nav" aria-label="Sections (compact)">
				{#each navSections as s}<a href={anchorFor(s)} class:on={activeNav === s} aria-current={activeNav === s ? 'true' : undefined} onclick={(e) => goSection(e, s)}>{s}</a>{/each}
			</nav>
			<div class="bar-r">
				{@render ticker()}
				{@render searchBtn()}
				{@render themeBtn()}
				<a class="btn-sub bar-sub" href="#newsletter">Subscribe</a>
			</div>
		</div>
	</div>

	<!-- ================= MASTHEAD ================= -->
	<header class="mast" id="top">
		<div class="mast-l">
			<time datetime="2026-12-02"><span class="long">{NOW_LABEL}</span><span class="short">{NOW_SHORT}</span></time>
			<span class="sep"></span>
			<span>Block <b>{fmt(chain.tip)}</b></span>
		</div>
		<h1 class="mast-logo"><BmLogo /><span class="sr">Bitcoin Magazine</span></h1>
		<div class="mast-r">
			{@render ticker()}
			{@render searchBtn()}
			{@render themeBtn()}
			<a class="btn-sub mast-sub" href="#newsletter">Subscribe</a>
		</div>
	</header>

	<nav class="secnav" aria-label="Sections" bind:this={navEl}>
		<div class="secnav-in">
			{#each navSections as s}
				<a href={anchorFor(s)} class:on={activeNav === s} aria-current={activeNav === s ? 'true' : undefined} onclick={(e) => goSection(e, s)}>{s}</a>
			{/each}
		</div>
	</nav>

	<!-- one line, always the same height: the chain now, or what changed since your last visit -->
	<p class="status">
		{#if since}
			<span class="st-lead">Since you were last here, {awayLabel} ago</span>
			<span><b>{since.blocks.toLocaleString('en-US')}</b> {since.blocks === 1 ? 'block' : 'blocks'}</span>
			<span><b>{newCount}</b> new {newCount === 1 ? 'story' : 'stories'}</span>
			<span>BTC <b class="chg" class:neg={sincePct < 0}>{pct(sincePct)}</b>{since.mins > 1440 ? ' in 24h' : ''}</span>
		{:else}
			<span class="st-lead">Updated {UPDATED_LABEL}</span>
			<span class="st-ph">Block <b>{fmt(chain.tip)}</b></span>
			<span class="st-opt">Next block ≈ {nextMin} min</span>
			<span>Fees <b class="fee-{fee}">{fee}</b>, {chain.pendingFee} sat/vB</span>
			<span class="st-opt">Halving in <b>{fmt(halving.remaining)}</b> blocks</span>
		{/if}
		<button class="dens" onclick={toggleDensity} aria-pressed={dense} title="Headlines only: no images or summaries">
			<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 4h12M2 8h12M2 12h12" /></svg>Compact
		</button>
	</p>
	<p class="sr" aria-live="polite">{chain.arrived ? `New block ${fmt(chain.arrived)}` : ''}</p>

	<main id="main">
		<!-- svelte-ignore a11y_interactive_supports_focus -->
		<div class="tabs" role="tablist" aria-label="Front page views" onkeydown={onTabKey}>
			<button role="tab" id="tab-top" aria-controls="panel-top" aria-selected={tab === 'top'} tabindex={tab === 'top' ? 0 : -1} onclick={() => (tab = 'top')}>Top</button>
			<button role="tab" id="tab-latest" aria-controls="latest" aria-selected={tab === 'latest'} tabindex={tab === 'latest' ? 0 : -1} onclick={() => (tab = 'latest')}>
				Latest{#if newCount}<span class="tab-n">{newCount}</span>{/if}
			</button>
			<button role="tab" id="tab-data" aria-controls="panel-data" aria-selected={tab === 'data'} tabindex={tab === 'data' ? 0 : -1} onclick={() => (tab = 'data')}>Markets</button>
		</div>

		<!-- ================= THE FRONT ================= -->
		<section class="front" data-tab={tab} aria-label="Today" data-spy="front">
			<!-- ---------- LATEST: the river, ruled in blocks ---------- -->
			<div class="col-river" id="latest">
				<div class="col-head">
					<h2>Latest</h2>
					<span class="keys" aria-hidden="true"><kbd>j</kbd><kbd>k</kbd> to step</span>
				</div>
				<div class="filters" role="toolbar" aria-label="Filter latest stories">
					{#each riverFilters as f}
						<button class:on={filter === f} aria-pressed={filter === f} onclick={() => { filter = f; expanded = false; }}>{f}</button>
					{/each}
				</div>
				<ol class="river">
					<li class="row next" style="--fill:{chain.pending}">
						<span class="blk-n">Next block</span>
						<span class="blk-m">≈ {nextMin} min · ~{chain.pendingFee} sat/vB</span>
						<span class="blk-line"><i></i></span>
					</li>
					{#each rows as r (r.k)}
						<li
							class="row"
							class:block={r.kind === 'block'}
							class:story={r.kind === 'story'}
							class:spons={r.kind === 'ad'}
							class:landed={r.kind === 'block' && chain.arrived === r.to}
							class:flash={r.kind === 'story' && flashId === r.s.id}
							class:fresh={r.kind === 'story' && isNew(r.s)}
							id={r.kind === 'story' ? `story-${r.s.id}` : undefined}
							animate:flip={{ duration: reduced ? 0 : 380 }}
						>
							{#if r.kind === 'block'}
								<span class="blk-n">{r.from === r.to ? fmt(r.to) : `${fmt(r.from)}–${String(r.to).slice(-3)}`}</span>
								<span class="blk-m">
									{#if r.from === r.to && r.b}{r.b.pool} · {r.b.fee} sat/vB{:else}{r.to - r.from + 1} blocks{/if}
								</span>
								<span class="blk-line"></span>
								{#if r.b}<span class="blk-ago">{r.b.ago < 1 ? 'just now' : `${r.b.ago}m`}</span>{/if}
							{:else if r.kind === 'ad'}
								<!-- native in-feed unit: one per ~6 stories, always labelled -->
								<div class="spons-in">
									<p class="kick"><span class="spons-l">Sponsored</span></p>
									<p class="spons-t">In-feed sponsor slot — partner headline, one line of copy, clearly labelled.</p>
								</div>
							{:else}
								{@const s = r.s}
								<a href={slug(s)} class:read={read.includes(s.id)} onclick={() => markRead(s.id)}>
									<p class="kick">
										<time class="ago">{agoLabel(s.ago)}</time>
										{@render badges(s)}
										<span class="cat">{s.cat}</span>
									</p>
									<h3><span class="u">{s.title}</span></h3>
									{#if s.cat === 'Markets' && s.ago >= 15}
										<p class="then">BTC {btc(priceAgo(s.ago))} at publish · <b class="chg" class:neg={drift(s) < 0}>{pct(drift(s))}</b> since</p>
									{/if}
								</a>
							{/if}
						</li>
					{/each}
				</ol>
				{#if filtered.length > LIMIT}
					<button class="more-btn" onclick={() => (expanded = !expanded)} aria-expanded={expanded}>
						{expanded ? 'Show fewer' : `${filtered.length - LIMIT} more`}
						<span aria-hidden="true">{expanded ? '↑' : '↓'}</span>
					</button>
				{/if}
				{#if !filtered.length}<p class="empty">Nothing in {filter} in the last six hours.</p>{/if}
			</div>

			<!-- ---------- THE LEAD + TOP STORIES ---------- -->
			<div class="col-lead" id="panel-top">
				<article class="lead" class:long={lead.title.length > 90} class:noimg={!lead.img}>
					<div class="lead-text">
						<p class="kick">
							{@render badges(lead)}
							<span class="cat">{lead.cat}</span>
							<time class="ago">{agoLabel(lead.ago)}</time>
						</p>
						<h2 class="lead-h">
							<a href={slug(lead)} data-story={lead.id} class:read={read.includes(lead.id)} onclick={() => markRead(lead.id)}>{lead.title}</a>
						</h2>
						{#if lead.dek}<p class="lead-dek">{lead.dek}</p>{/if}
						<p class="byline">
							By <b>{lead.author}</b>{lead.read ? ` · ${lead.read} min read` : ''}
							{#if lead.cat === 'Markets'}<span class="then">BTC {btc(priceAgo(lead.ago))} at publish, <b class="chg" class:neg={drift(lead) < 0}>{pct(drift(lead))}</b> since</span>{/if}
						</p>
					</div>
					{#if lead.img}
						<figure class="lead-fig">
							<a class="lead-img" href={slug(lead)} tabindex="-1" aria-hidden="true" onclick={() => markRead(lead.id)}>
								<img src={lead.img} alt="" width="1280" height="720" fetchpriority="high" style:object-position={lead.pos} />
							</a>
							{#if lead.credit}<figcaption>{lead.credit}</figcaption>{/if}
						</figure>
					{/if}
					{#if leadRelated.length}
						<ul class="lead-rel" aria-label="Related">
							{#each leadRelated as r}
								<li>
									<a href={slug(r)} data-story={r.id} class:read={read.includes(r.id)} onclick={() => markRead(r.id)}>
										<span class="u">{r.title}</span>
									</a>
								</li>
							{/each}
						</ul>
					{/if}
				</article>

				<div class="tops">
					{#each topStories as s}
						<article class="top" class:noimg={!s.img}>
							<a href={slug(s)} data-story={s.id} class:read={read.includes(s.id)} onclick={() => markRead(s.id)}>
								{#if s.img}
									<div class="top-img"><img src={s.img} alt="" width="640" height="360" decoding="async" style:object-position={s.pos} /></div>
								{/if}
								<div class="top-text">
									<p class="kick">
										{@render badges(s)}
										<span class="cat">{s.cat}</span>
										<time class="ago">{agoLabel(s.ago)}</time>
									</p>
									<h3><span class="u">{s.title}</span></h3>
									{#if s.dek}<p class="top-dek">{s.dek}</p>{/if}
								</div>
							</a>
						</article>
					{/each}
				</div>
				<!-- compact view on wide screens: the freed-up centre column carries Most Read -->
				{@render mostReadList('in-lead')}
			</div>

			<!-- ---------- THE NUMBERS ---------- -->
			<aside class="col-data" id="panel-data" aria-label="Markets, network and most read">
				<div class="card">
					<PriceChart bind:price bind:dir bind:chg {unit} />
				</div>

				<div class="card mk">
					<div class="card-h">
						<h2 class="eyebrow">Markets</h2>
						<div class="unit" role="group" aria-label="Show prices in">
							<button aria-pressed={unit === 'usd'} onclick={() => setUnit('usd')}>USD</button>
							<button aria-pressed={unit === 'sats'} onclick={() => setUnit('sats')}>Sats</button>
						</div>
					</div>
					<table class="mkt">
						<tbody>
							<tr>
								<th scope="row"><b>BTC</b><span>Bitcoin</span></th>
								<td>{btc(price)}</td>
								<td class="chg" class:neg={chg < 0}>{pct(chg)}</td>
							</tr>
							{#each markets as m}
								<tr>
									<th scope="row"><b>{m.sym}</b><span>{m.name}</span></th>
									<td>{quote(m)}</td>
									<td class="chg" class:neg={m.chg < 0}>{pct(m.chg)}</td>
								</tr>
							{/each}
						</tbody>
					</table>
					<p class="card-f">BTC live · others delayed 15 min{unit === 'sats' ? ' · priced in sats' : ''}</p>
					<!-- data-rail sponsorship: one line, never a banner -->
					<p class="card-f pres">Data presented by <span>Sponsor slot</span></p>
				</div>

				<div class="card net">
					<div class="card-h"><h2 class="eyebrow">Network</h2><span class="fee-chip fee-{fee}">Fees {fee}</span></div>
					<p class="net-h"><b>{fmt(chain.tip)}</b><span>block height</span></p>
					<dl class="net-dl">
						<div><dt>Next block</dt><dd>≈ {nextMin} min · ~{chain.pendingFee} sat/vB</dd></div>
						<div><dt>Next halving</dt><dd>{fmt(halving.remaining)} blocks · ≈ {halving.eta}</dd></div>
					</dl>
					<div class="net-bar" role="progressbar" aria-valuenow={Math.round(halving.progress * 100)} aria-valuemin="0" aria-valuemax="100" aria-label="Halving epoch progress">
						<i style="width:{(halving.progress * 100).toFixed(2)}%"></i>
					</div>
					<p class="card-f">{(halving.progress * 100).toFixed(1)}% through epoch V</p>
				</div>

				{@render mostReadList('in-rail')}
			</aside>
		</section>

		<!-- ================= AD: leaderboard, height reserved so nothing shifts ================= -->
		<aside class="ad" aria-label="Advertisement">
			<div class="ad-in">
				<span class="ad-l">Advertisement</span>
				<span class="ad-s">Reserved slot · <span class="ad-d">970 × 250</span><span class="ad-m">320 × 100</span></span>
			</div>
		</aside>

		<!-- ================= OPINION ================= -->
		<section class="voices wrap" id="opinion" aria-labelledby="op-h" data-spy="opinion">
			<div class="sec-head"><h2 id="op-h">Opinion</h2><a class="more" href="#opinion">All columns →</a></div>
			<div class="v-grid">
				{#each opinion as o}
					<article class="voice" class:plain={!o.quote}>
						<a href="#opinion">
							{#if o.quote}
								<span class="q" aria-hidden="true">“</span>
								<blockquote>{o.quote}</blockquote>
							{/if}
							<h3><span class="u">{o.title}</span></h3>
							<p class="meta"><b>{o.author}</b> · {o.role}</p>
						</a>
					</article>
				{/each}
			</div>
		</section>

		<!-- ================= SECTION FRONTS (earlier than the river — no repeats) ================= -->
		<section class="fronts wrap" aria-label="Earlier, by section">
			{#each fronts as f}
				<div class="fr">
					<div class="fr-h">
						<h2>{f.name}</h2>
						<span class="mono dim">{f.blurb}</span>
					</div>
					<ul>
						{#each f.stories as s, i}
							<li class:first={i === 0}>
								<a href={slug(s)} data-story={s.id} class:read={read.includes(s.id)} onclick={() => markRead(s.id)}>
									<span class="u">{s.title}</span><span class="meta">{agoLabel(s.ago)}</span>
								</a>
							</li>
						{/each}
					</ul>
					<a class="more" href="#latest" onclick={(e) => goSection(e, f.name)}>More {f.name} →</a>
				</div>
			{/each}
		</section>

		<!-- ================= CONFERENCE: full-width only in the last 60 days ================= -->
		{#if daysLeft <= 60}
			<section class="event" aria-labelledby="ev-h">
				<div class="wrap">
					<p class="eyebrow">The Bitcoin Conference 2027 · Presented by Bitcoin Magazine</p>
					<h2 id="ev-h" class="ev-word" style="--img:url(/b27/hero-poster.webp)">Nashville</h2>
					<div class="ev-row">
						<p class="ev-when"><b>July 15–17, 2027</b><span>Music City Center · Nashville, TN</span></p>
						<p class="ev-days"><b>{daysLeft}</b><span>days to go</span></p>
						<a class="btn-sub big" href="https://b.tc/conference" target="_blank" rel="noopener">Get tickets <span aria-hidden="true">↗</span></a>
					</div>
				</div>
			</section>
		{/if}

		<!-- ================= THE HOUSE: one strip for everything we sell ================= -->
		<section class="house wrap" aria-label="From Bitcoin Magazine" data-spy="bmtv">
			<a class="hc tv" id="bmtv" href="#bmtv" aria-label="Bitcoin Magazine TV — {tv.state === 'live' ? `${tv.show.title}, live now` : tv.state === 'next' ? `next: ${tv.show.title} at ${tv.show.time} Eastern` : `watch the latest ${tv.show.title}`}">
				<img use:fadeIn class="fi" src="/b27/b25-ross.webp" alt="" loading="lazy" width="750" height="938" />
				<div class="tv-scrim"></div>
				<div class="hc-body">
					<p class="hc-k">
						{#if tv.state === 'live'}<span class="live-tag"><i></i>On air</span>{:else}Bitcoin Magazine TV{/if}
					</p>
					<h2>{tv.show.title}</h2>
					<p class="hc-m">
						{#if tv.state === 'live'}Live now · {tv.show.note}
						{:else if tv.state === 'next'}Next at {tv.show.time} ET · in {waitLabel(tv.wait)}
						{:else}Latest episode · {tv.show.note}{/if}
					</p>
					<span class="hc-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>{tv.state === 'live' ? 'Watch live' : tv.last ? `Watch ${tv.last.title}` : 'Watch'}</span>
				</div>
			</a>

			<div class="hc nl" id="newsletter">
				<p class="hc-k">The Bitcoin Brief · Daily</p>
				<h2>The day in Bitcoin, <em>before the open.</em></h2>
				{#if subscribed}
					<p class="subbed" role="status">You’re in. Check {email} to confirm.</p>
				{:else}
					<form class="nl-form" onsubmit={subscribe}>
						<label class="sr" for="nl-email">Email address</label>
						<input id="nl-email" type="email" placeholder="you@email.com" bind:value={email} required autocomplete="email" />
						<button class="btn-sub" type="submit">Subscribe free</button>
					</form>
				{/if}
				<p class="hc-m">7 AM ET · free · unsubscribe anytime</p>
			</div>

			{#if daysLeft > 60}
				<a class="hc conf" href="https://b.tc/conference" target="_blank" rel="noopener">
					<p class="hc-k">The Bitcoin Conference 2027</p>
					<h2>Nashville, <em>July 15–17.</em></h2>
					<p class="hc-m">Music City Center · {daysLeft} days to go</p>
					<span class="hc-go">Get tickets <span aria-hidden="true">↗</span></span>
				</a>
			{/if}
		</section>

		<!-- ================= PRINT: fourteen years on the block-height axis ================= -->
		<section class="archive" id="print" aria-labelledby="ar-h" data-spy="print">
			<div class="wrap ar-head">
				<div>
					<p class="eyebrow">The Archive · 2012 — {year}</p>
					<h2 id="ar-h">Print Bitcoin, <em>not money.</em></h2>
				</div>
				<div class="ar-copy">
					<p>Every issue, placed at the block it went to press. Four limited-run collector’s issues a year, delivered to your door.</p>
					<div class="ar-cta">
						<a class="btn-sub" href="/bitcoin-magazine-demo/store">Subscribe to print</a>
						<a class="btn-ghost" href="/bitcoin-magazine-demo/store">Shop the archive →</a>
					</div>
				</div>
			</div>
			<div class="tl-wrap">
				<ol class="tl" aria-label="Issues by block height">
					{#each archive as a}
						{#if a.kind === 'cover'}
							<li class="tl-i cover">
								<a href="/bitcoin-magazine-demo/store">
									<span class="cov"><img use:fadeIn class="fi" src={a.img} alt="{a.t} cover" loading="lazy" width="900" height="900" /></span>
									<span class="tl-cap">
										<b>{a.t}</b>
										<span>{a.no} · {a.year}</span>
										<span class="tl-h">≈ block {fmt(a.height)}</span>
										<span>BTC ≈ ${fmt(a.px)}</span>
									</span>
								</a>
							</li>
						{:else}
							<li class="tl-i halving">
								<span class="tl-line" aria-hidden="true"></span>
								<span class="tl-cap">
									<b>{a.n}</b>
									<span>{a.year}</span>
									<span class="tl-h">block {fmt(a.height)}</span>
								</span>
							</li>
						{/if}
					{/each}
					<li class="tl-i now">
						<span class="tl-line" aria-hidden="true"></span>
						<span class="tl-cap">
							<b>Now</b>
							<span>{NOW_SHORT}</span>
							<span class="tl-h">block {fmt(chain.tip)}</span>
						</span>
					</li>
				</ol>
			</div>
		</section>
	</main>

	<!-- ================= FOOTER ================= -->
	<footer class="foot">
		<div class="wrap">
			<div class="foot-cols">
				<div class="fc"><h2>Read</h2><a href="#latest">News</a><a href="#latest">Markets</a><a href="#latest">Policy</a><a href="#latest">Technology</a><a href="#opinion">Opinion</a></div>
				<div class="fc"><h2>Watch</h2><a href="#bmtv">BMTV Live</a><a href="#bmtv">Shows</a><a href="#bmtv">Podcasts</a></div>
				<div class="fc"><h2>Shop</h2><a href="/bitcoin-magazine-demo/store">Print subscription</a><a href="/bitcoin-magazine-demo/store">Back issues</a><a href="/bitcoin-magazine-demo/store">Books & prints</a></div>
				<div class="fc"><h2>Company</h2><a href="https://b.tc" target="_blank" rel="noopener">BTC Inc</a><a href="https://b.tc/conference" target="_blank" rel="noopener">The Conference</a><a href="#newsletter">Advertise</a><a href="#newsletter">Careers</a></div>
			</div>
			<div class="foot-mark"><BmLogo label="Bitcoin Magazine" /></div>
			<div class="foot-bot">
				<span>© {year} Bitcoin Magazine · A BTC Inc company</span>
				<span class="mono">Block {fmt(chain.tip)} · Concept redesign · demo data</span>
			</div>
		</div>
	</footer>

	<!-- floats over the page: new stories never push what you're reading -->
	{#if queued.length}
		<button class="queued" onclick={showQueued} transition:fade={{ duration: 200 }}>
			<i aria-hidden="true"></i>{queued.length} new {queued.length === 1 ? 'story' : 'stories'}
			<span aria-hidden="true">↑</span>
		</button>
	{/if}
	<p class="sr" aria-live="polite">{queued.length ? `${queued.length} new ${queued.length === 1 ? 'story' : 'stories'} available` : ''}</p>
</div>

<style>
	/* ============================================================
	   TOKENS — Ink (default) and Paper themes
	   ============================================================ */
	.bm {
		--bg: #0c0c0d; --bg2: #111113; --card: #151517;
		--fg: #f3eee5; --fg2: #bdb8ae; --muted: #8f8b84;
		--line: #242428; --line2: #36363c; --chip: rgba(255, 255, 255, 0.06);
		--accent: #f7931a; --accent-text: #f7931a; --on-accent: #1a1206;
		--up: #3ecf8e; --down: #ff5a4d;
		--serif: 'EB Garamond', Georgia, serif;
		--sans: 'Montserrat', system-ui, sans-serif;
		/* system mono: no third-party font request on the critical path */
		--mono: ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace;
		--max: 1400px; --gut: 32px;
		--ease: cubic-bezier(.2, .7, .2, 1);
		background: var(--bg); color: var(--fg);
		font-family: var(--sans); min-height: 100vh; overflow-x: clip;
	}
	:global(html[data-bm-theme='paper']) .bm {
		--bg: #f2ede3; --bg2: #ebe4d6; --card: #f9f6f0;
		--fg: #15130f; --fg2: #4a463f; --muted: #6b655b;
		--line: #d8cfbf; --line2: #c4baa8; --chip: rgba(21, 19, 15, 0.06);
		--accent: #f08a10; --accent-text: #a64e00; --on-accent: #1a1206;
		--up: #0d7f4b; --down: #c32f27;
	}
	:global(html[data-bm-theme='paper']) { color-scheme: light; }
	:global(::view-transition-old(root)), :global(::view-transition-new(root)) { animation: none; mix-blend-mode: normal; }
	:global(html.bm-vt .bm), :global(html.bm-vt .bm *) { transition: none !important; }
	:global(html:has(.bm)) { background: #0c0c0d; scroll-padding-top: 96px; }
	:global(html[data-bm-theme='paper']:has(.bm)) { background: #f2ede3; }

	.bm :global(::selection) { background: var(--accent); color: #1a1206; }
	.bm a { color: inherit; text-decoration: none; }
	.bm :global(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 3px; }
	h1, h2, h3, p, figure, ol, ul, blockquote, dl, dd { margin: 0; }
	ol, ul { list-style: none; padding: 0; }
	h2, h3 { font-family: var(--serif); font-weight: 500; letter-spacing: -0.012em; }
	em { font-family: var(--serif); font-style: italic; color: var(--accent-text); font-weight: 400; }
	button { font-family: inherit; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
	.mono { font-family: var(--mono); }
	.dim { color: var(--muted); }
	.wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.skip { position: fixed; top: 8px; left: 8px; z-index: 100; padding: 10px 14px; background: var(--accent); color: var(--on-accent) !important; font-weight: 700; border-radius: 6px; transform: translateY(-150%); transition: transform .2s; }
	.skip:focus { transform: none; }

	/* shared micro-typography — nothing below 11px */
	.eyebrow { font: 700 11px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); }
	.kick { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 9px; font: 700 11px/1.2 var(--sans); letter-spacing: .12em; text-transform: uppercase; margin-bottom: 8px; }
	.kick .cat { color: var(--accent-text); }
	.ago { font: 500 11.5px/1 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); font-variant-numeric: tabular-nums; }
	.tag { background: var(--accent); color: var(--on-accent); padding: 3px 6px; border-radius: 3px; letter-spacing: .08em; }
	.tag.brk { background: var(--down); color: #fff; }
	.meta { font: 500 11.5px/1.4 var(--mono); color: var(--muted); }
	.live-tag { display: inline-flex; align-items: center; gap: 6px; color: var(--down); }
	.live-tag i { width: 7px; height: 7px; border-radius: 50%; background: var(--down); display: inline-block; }
	.new-dot { display: inline-flex; align-items: center; gap: 5px; color: var(--up); }
	.new-dot::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
	.chg { color: var(--up); font-weight: 600; font-variant-numeric: tabular-nums; }
	.chg.neg { color: var(--down); }
	.then { font: 500 11.5px/1.4 var(--mono); color: var(--muted); letter-spacing: 0; text-transform: none; }
	a.read h3, a.read .u, a.read.read { color: var(--muted); }

	/* editorial hover: an underline that draws in under the headline */
	.u { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .3s var(--ease); padding-bottom: 1px; }
	a:hover .u, a:focus-visible .u { background-size: 100% 1px; }

	.btn-sub { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--accent); color: var(--on-accent) !important; border: none; border-radius: 999px; padding: 10px 18px; font: 700 12.5px/1 var(--sans); letter-spacing: .02em; cursor: pointer; transition: filter .2s; white-space: nowrap; }
	.btn-sub:hover { filter: brightness(1.08); }
	.btn-sub.big { padding: 16px 28px; font-size: 14px; }
	.btn-ghost { display: inline-flex; align-items: center; min-height: 44px; padding: 12px 20px; border-radius: 999px; border: 1px solid var(--line2); font: 700 12.5px/1 var(--sans); transition: border-color .2s, color .2s; }
	.btn-ghost:hover { border-color: var(--accent); color: var(--accent-text); }
	.card { background: var(--card); border: 1px solid var(--line); border-radius: 10px; padding: 18px; }
	.card-h { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; min-height: 26px; }
	.card-f { font: 500 11px/1.4 var(--mono); color: var(--muted); margin-top: 10px; }
	.more { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); white-space: nowrap; padding: 8px 0; }
	.more:hover { text-decoration: underline; text-underline-offset: 4px; }
	.icon-btn { display: grid; place-items: center; width: 36px; height: 36px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s; }
	.icon-btn:hover { border-color: var(--accent); }
	.icon-btn svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; }
	.icon-btn svg .fill { fill: currentColor; stroke: none; }

	.tk { display: inline-flex; gap: 7px; align-items: baseline; font: 500 12px/1 var(--mono); white-space: nowrap; }
	.tk i { font-style: normal; color: var(--muted); }
	.tk b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; transition: color .6s; }
	.tk em { font-family: var(--mono); font-style: normal; color: var(--up); font-variant-numeric: tabular-nums; }
	.tk em.neg { color: var(--down); }
	.tk.up b { color: var(--up); transition: none; }
	.tk.dn b { color: var(--down); transition: none; }

	/* ============================================================
	   COMPACT BAR
	   ============================================================ */
	.bar { position: fixed; top: 0; left: 0; right: 0; z-index: 60; background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px); border-bottom: 1px solid var(--line); transform: translateY(-105%); transition: transform .3s var(--ease); }
	.bar.show { transform: none; }
	.bar-in { max-width: var(--max); margin: 0 auto; padding: 8px var(--gut); display: flex; align-items: center; gap: 24px; }
	.bar-logo { display: flex; flex-shrink: 0; }
	.bar-logo :global(svg) { height: 24px; width: auto; color: var(--fg); }
	.bar-nav { display: flex; gap: 20px; flex: 1; overflow-x: auto; scrollbar-width: none; }
	.bar-nav::-webkit-scrollbar { display: none; }
	.bar-nav a { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 12px 0; transition: color .2s; }
	.bar-nav a:hover { color: var(--fg); }
	.bar-nav a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
	.bar-r { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

	/* ============================================================
	   MASTHEAD — one row: date & block, logo, price & tools
	   ============================================================ */
	.mast { max-width: var(--max); margin: 0 auto; padding: 18px var(--gut) 16px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px; }
	.mast-l { display: flex; align-items: center; gap: 12px; white-space: nowrap; font: 500 12px/1 var(--mono); color: var(--fg2); min-width: 0; }
	.mast-l b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
	.mast-l .short { display: none; }
	.sep { width: 1px; height: 12px; background: var(--line2); }
	.mast-logo { display: flex; justify-content: center; }
	.mast-logo :global(svg) { width: clamp(230px, 24vw, 340px); height: auto; color: var(--fg); display: block; }
	/* the one flourish, once per session, and the logo is never the news */
	:global(html.bm-intro) .mast-logo :global(svg) { animation: wipe .6s cubic-bezier(.7,0,.2,1) both; }
	@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
	.mast-r { display: flex; align-items: center; justify-content: flex-end; gap: 10px; min-width: 0; }
	.mast-r .tk { margin-right: 6px; }

	.secnav { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.secnav-in { display: flex; justify-content: center; gap: clamp(16px, 2.2vw, 34px); border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; }
	.secnav-in::-webkit-scrollbar { display: none; }
	.secnav-in a { font: 700 11.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 14px 0 13px; box-shadow: inset 0 -2px 0 transparent; transition: color .2s, box-shadow .2s; }
	.secnav-in a:hover { color: var(--fg); }
	.secnav-in a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }

	.status { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); height: 38px; display: flex; align-items: center; gap: 8px 20px; overflow: hidden; white-space: nowrap; font: 500 11.5px/1 var(--mono); color: var(--muted); border-bottom: 1px solid var(--line); }
	.status b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
	.status b.chg { color: var(--up); }
	.status b.chg.neg { color: var(--down); }
	.st-lead { color: var(--fg2); }
	.st-ph { display: none; }
	.dens { margin-left: auto; flex-shrink: 0; display: inline-flex; align-items: center; gap: 6px; background: none; border: 1px solid transparent; border-radius: 999px; padding: 6px 10px; color: var(--muted); font: 600 11px/1 var(--mono); cursor: pointer; transition: color .2s, border-color .2s; }
	.dens svg { width: 12px; height: 12px; fill: none; stroke: currentColor; stroke-width: 1.6; }
	.dens:hover { color: var(--fg); }
	.dens[aria-pressed='true'] { color: var(--fg); border-color: var(--line2); background: var(--chip); }
	.fee-low { color: var(--up) !important; }
	.fee-normal { color: var(--fg) !important; }
	.fee-high { color: var(--down) !important; }

	/* ============================================================
	   THE FRONT — river | lead | numbers
	   ============================================================ */
	.tabs { display: none; }
	.front { max-width: var(--max); margin: 0 auto; padding: 24px var(--gut) 44px; display: grid; grid-template-columns: 300px minmax(0, 1fr) 320px; column-gap: 36px; align-items: start; }
	.col-river, .col-lead, .col-data { min-width: 0; }
	.col-lead { border-left: 1px solid var(--line); border-right: 1px solid var(--line); padding: 0 36px; margin: 0 -1px; }

	.col-head { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }
	.col-head h2 { font: 500 28px/1 var(--serif); letter-spacing: -0.02em; }
	.keys { font: 500 11px/1 var(--mono); color: var(--muted); display: inline-flex; align-items: center; gap: 4px; }
	kbd { font: 600 11px/1 var(--mono); padding: 3px 5px; border-radius: 4px; background: var(--chip); border: 1px solid var(--line); color: var(--fg2); }
	.filters { display: flex; gap: 2px; margin: 12px 0 0 -8px; overflow-x: auto; scrollbar-width: none; }
	.filters::-webkit-scrollbar { display: none; }
	.filters button { background: none; border: none; color: var(--muted); padding: 9px 8px; border-radius: 6px; font: 700 11px/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; cursor: pointer; white-space: nowrap; transition: color .2s; }
	.filters button:hover { color: var(--fg); }
	.filters button.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); border-radius: 0; }

	/* the spine: a rule down the left edge that every block sits on */
	.river { position: relative; margin: 6px 0 0 4px; padding-left: 16px; border-left: 1px solid var(--line2); }
	.row { position: relative; }
	/* a block rule IS the divider between two stories — a ruled ledger, not extra rows */
	.row.block, .row.next { display: flex; align-items: center; gap: 8px; height: 22px; font: 500 11px/1 var(--mono); color: var(--muted); white-space: nowrap; }
	.row.block::before, .row.next::before { content: ''; position: absolute; left: -21px; top: 50%; width: 9px; height: 9px; margin-top: -5px; background: var(--accent); border-radius: 1px; }
	.row.next::before { background: var(--bg); box-shadow: inset 0 0 0 1px var(--accent); }
	.blk-n { color: var(--fg2); font-weight: 600; font-variant-numeric: tabular-nums; }
	.blk-line { flex: 1; min-width: 12px; height: 1px; background: var(--line); }
	.blk-line i { display: block; height: 100%; width: calc(var(--fill) * 100%); background: var(--accent); transition: width 1s linear; }
	.blk-ago { font-variant-numeric: tabular-nums; }
	.row.landed { animation: land 2.2s ease-out; }
	@keyframes land { 0%, 25% { background: color-mix(in srgb, var(--accent) 18%, transparent); color: var(--fg); } 100% { background: transparent; } }

	.row.story > a { display: block; padding: 9px 0 12px; }
	.row.story + .row.story > a, .row.spons + .row.story > a { border-top: 1px solid var(--line); }
	.row.story h3 { font: 500 17.5px/1.22 var(--serif); }
	.row.story .then { margin-top: 7px; }
	.row.story.fresh::before { content: ''; position: absolute; left: -20px; top: 13px; width: 7px; height: 7px; border-radius: 50%; background: var(--up); box-shadow: 0 0 0 3px var(--bg); }
	.row.story > a:focus-visible { outline-offset: 2px; }
	/* in the river the spine dot already says "new" */
	.river .new-dot { display: none; }
	.row.flash > a { animation: flash 2.2s ease-out; }
	@keyframes flash { 0%, 30% { background: color-mix(in srgb, var(--accent) 16%, transparent); } 100% { background: transparent; } }
	.spons-in { padding: 12px; margin: 4px 0 4px -12px; background: var(--chip); border-radius: 4px; min-height: 76px; }
	.spons-l { color: var(--muted); }
	.spons-t { font: 400 14px/1.4 var(--sans); color: var(--fg2); }
	.more-btn { margin-top: 14px; width: 100%; display: flex; justify-content: center; gap: 8px; padding: 13px; background: none; border: 1px solid var(--line2); border-radius: 999px; color: var(--fg); font: 700 11.5px/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; cursor: pointer; transition: border-color .2s; }
	.more-btn:hover { border-color: var(--accent); }
	.empty { padding: 20px 0; color: var(--fg2); font-size: 14px; }

	/* ---------- lead ---------- */
	.lead { display: flex; flex-direction: column; }
	.lead-fig { order: -1; margin-bottom: 20px; display: flex; flex-direction: column; gap: 8px; }
	.lead-img { display: block; aspect-ratio: 2 / 1; overflow: hidden; border-radius: 3px; background: var(--bg2); }
	.lead-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.lead-fig figcaption { font: 500 11px/1.45 var(--mono); color: var(--muted); }
	.lead .kick { margin-bottom: 12px; }
	.lead-h { font: 500 clamp(32px, 3.3vw, 48px)/1.04 var(--serif); letter-spacing: -0.024em; margin-bottom: 14px; text-wrap: balance; }
	.lead.long .lead-h { font-size: clamp(26px, 2.5vw, 36px); line-height: 1.1; }
	.lead.noimg .lead-h { font-size: clamp(38px, 4.2vw, 60px); }
	.lead-h a:hover { color: color-mix(in srgb, var(--fg) 80%, var(--accent)); }
	.lead-dek { font: 400 18px/1.45 var(--serif); color: var(--fg2); margin-bottom: 14px; max-width: 58ch; }
	.byline { font: 500 11.5px/1.5 var(--mono); color: var(--muted); }
	.byline > b { color: var(--fg); font-weight: 600; }
	.byline .then { display: block; margin-top: 4px; }
	.lead-rel { margin-top: 18px; border-top: 1px solid var(--line); }
	.lead-rel li { border-bottom: 1px solid var(--line); }
	.lead-rel a { display: block; padding: 12px 0 12px 16px; position: relative; font: 500 17px/1.25 var(--serif); }
	.lead-rel a::before { content: ''; position: absolute; left: 0; top: 20px; width: 6px; height: 1px; background: var(--accent); }

	/* ---------- top stories: image cards, and a text-only variant ---------- */
	.tops { display: grid; grid-template-columns: 1fr 1fr; column-gap: 28px; margin-top: 28px; border-top: 1px solid var(--fg); }
	.top { padding-top: 18px; min-width: 0; }
	.top a { display: block; }
	.top-img { aspect-ratio: 16 / 9; overflow: hidden; border-radius: 3px; background: var(--bg2); margin-bottom: 12px; }
	.top-img img { width: 100%; height: 100%; object-fit: cover; display: block; }
	.top h3 { font: 500 21px/1.16 var(--serif); margin-bottom: 8px; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 4; line-clamp: 4; overflow: hidden; }
	.top-dek { font-size: 14px; line-height: 1.5; color: var(--fg2); display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; }
	.top.noimg { grid-column: 1 / -1; margin-top: 20px; border-top: 1px solid var(--line); }
	.top.noimg .top-text { display: grid; grid-template-columns: 1fr 1fr; column-gap: 28px; }
	.top.noimg .kick { grid-column: 1 / -1; }
	.top.noimg h3 { font-size: 24px; margin-bottom: 0; }

	/* ---------- numbers ---------- */
	.col-data { display: flex; flex-direction: column; gap: 16px; }
	.unit { display: inline-flex; background: var(--chip); border-radius: 999px; padding: 2px; }
	.unit button { background: none; border: none; color: var(--muted); font: 700 11px/1 var(--mono); padding: 6px 10px; border-radius: 999px; cursor: pointer; }
	.unit button[aria-pressed='true'] { background: var(--fg); color: var(--bg); }
	.mkt { width: 100%; border-collapse: collapse; }
	.mkt tr + tr { border-top: 1px solid var(--line); }
	.mkt th { text-align: left; padding: 9px 0; font-weight: 400; white-space: nowrap; }
	.mkt th b { font: 700 12px/1 var(--mono); margin-right: 8px; }
	.mkt th span { font-size: 11.5px; color: var(--muted); }
	.mkt td { text-align: right; font: 500 12.5px/1 var(--mono); font-variant-numeric: tabular-nums; padding: 9px 0 9px 8px; white-space: nowrap; }
	.mkt td.chg { width: 58px; font-weight: 600; }
	.pres { margin-top: 6px; padding-top: 10px; border-top: 1px dashed var(--line2); }
	.pres span { color: var(--fg2); }
	.fee-chip { font: 700 11px/1 var(--mono); text-transform: uppercase; letter-spacing: .06em; }
	.net-h { display: flex; align-items: baseline; gap: 10px; margin-bottom: 12px; }
	.net-h b { font: 500 30px/1 var(--mono); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
	.net-h span { font: 500 11px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .08em; }
	.net-dl div { display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--line); font: 500 11.5px/1.3 var(--mono); }
	.net-dl dt { color: var(--muted); }
	.net-dl dd { text-align: right; font-variant-numeric: tabular-nums; }
	.net-bar { height: 5px; border-radius: 99px; background: var(--chip); overflow: hidden; margin-top: 6px; }
	.net-bar i { display: block; height: 100%; background: var(--accent); border-radius: inherit; }
	.mostread { padding-top: 8px; }
	.mostread.in-lead { display: none; margin-top: 22px; }
	.mostread .eyebrow { display: block; padding-bottom: 12px; border-bottom: 1px solid var(--fg); }
	.mostread li a { display: grid; grid-template-columns: 30px 1fr; gap: 10px; padding: 13px 0; border-bottom: 1px solid var(--line); }
	.mr-n { font: 400 30px/0.9 var(--serif); color: var(--accent-text); font-variant-numeric: lining-nums; }
	.mr-t { display: flex; flex-direction: column; gap: 6px; font: 500 16.5px/1.25 var(--serif); }
	.mr-m { font: 700 11px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }

	/* ============================================================
	   AD — reserved box, labelled
	   ============================================================ */
	.ad { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut) 56px; }
	.ad-in { min-height: 250px; max-width: 970px; margin: 0 auto; border: 1px dashed var(--line2); border-radius: 4px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; font: 500 11px/1 var(--mono); color: var(--muted); }
	.ad-l { text-transform: uppercase; letter-spacing: .14em; }
	.ad-m { display: none; }

	/* ============================================================
	   OPINION
	   ============================================================ */
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--fg); padding-bottom: 12px; }
	.sec-head h2 { font: 500 clamp(30px, 3vw, 42px)/1 var(--serif); letter-spacing: -0.02em; }
	.voices { padding-bottom: 64px; }
	.v-grid { display: grid; grid-template-columns: repeat(3, 1fr); }
	.voice { padding: 28px 32px 0; border-left: 1px solid var(--line); }
	.voice:first-child { padding-left: 0; border-left: none; }
	.voice:last-child { padding-right: 0; }
	.voice a { display: flex; flex-direction: column; height: 100%; }
	.q { font: 400 80px/0.5 var(--serif); color: var(--accent); height: 34px; display: block; }
	blockquote { font: italic 400 clamp(21px, 1.8vw, 26px)/1.25 var(--serif); margin-bottom: 22px; flex: 1; text-wrap: pretty; }
	.voice h3 { font: 600 14px/1.35 var(--sans); letter-spacing: -0.005em; margin-bottom: 8px; }
	/* no pull quote in the CMS → the headline carries the card */
	.voice.plain h3 { font: 500 clamp(26px, 2.3vw, 34px)/1.1 var(--serif); letter-spacing: -0.015em; margin-bottom: 18px; flex: 1; text-wrap: balance; }
	.voice .meta b { color: var(--fg); font-weight: 600; }

	/* ============================================================
	   SECTION FRONTS
	   ============================================================ */
	.fronts { display: grid; grid-template-columns: repeat(4, 1fr); padding-bottom: 72px; }
	.fr { padding: 0 26px; border-left: 1px solid var(--line); display: flex; flex-direction: column; min-width: 0; }
	.fr:first-child { padding-left: 0; border-left: none; }
	.fr:last-child { padding-right: 0; }
	.fr-h { border-top: 3px solid var(--fg); padding-top: 14px; margin-bottom: 6px; display: flex; flex-direction: column; gap: 6px; }
	.fr-h h2 { font: 500 28px/1 var(--serif); }
	.fr-h .mono { font-size: 11px; }
	.fr ul { flex: 1; }
	.fr li a { display: flex; flex-direction: column; gap: 6px; padding: 13px 0; border-bottom: 1px solid var(--line); font: 500 17px/1.25 var(--serif); }
	.fr li.first a { font-size: 20px; }
	.fr .more { margin-top: 8px; }

	/* ============================================================
	   CONFERENCE (last 60 days only)
	   ============================================================ */
	.event { padding: 64px 0 72px; border-top: 1px solid var(--line); overflow: hidden; }
	.ev-word {
		font: 500 clamp(80px, 25.5vw, 390px)/0.8 var(--serif); letter-spacing: -0.05em; margin: 14px 0 30px -0.05em; white-space: nowrap;
		background: linear-gradient(180deg, rgba(255,214,160,.42) 0%, rgba(247,147,26,.28) 55%, rgba(247,147,26,.62) 100%), var(--img) center 45% / cover;
		-webkit-background-clip: text; background-clip: text; color: transparent;
		padding-bottom: .06em;
	}
	@supports not ((background-clip: text) or (-webkit-background-clip: text)) { .ev-word { color: var(--fg); background: none; } }
	.ev-row { display: grid; grid-template-columns: 1fr auto auto; gap: 48px; align-items: center; border-top: 1px solid var(--line); padding-top: 26px; }
	.ev-when, .ev-days { display: flex; flex-direction: column; gap: 6px; }
	.ev-when b, .ev-days b { font: 500 26px/1 var(--serif); }
	.ev-when span, .ev-days span { font: 500 12px/1 var(--mono); color: var(--muted); }

	/* ============================================================
	   THE HOUSE — TV, newsletter, conference in one strip
	   ============================================================ */
	.house { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 16px; padding-top: 0; padding-bottom: 72px; }
	.hc { position: relative; display: flex; flex-direction: column; justify-content: flex-end; gap: 10px; min-height: 250px; padding: 22px; border: 1px solid var(--line); border-radius: 10px; background: var(--card); overflow: hidden; isolation: isolate; scroll-margin-top: 96px; }
	a.hc { transition: border-color .2s; }
	a.hc:hover { border-color: var(--accent); }
	.hc h2 { font: 500 clamp(24px, 2.2vw, 30px)/1.08 var(--serif); letter-spacing: -0.015em; }
	.hc-k { font: 700 11px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); }
	.hc-m { font: 500 11.5px/1.4 var(--mono); color: var(--muted); }
	.hc-go { display: inline-flex; align-items: center; gap: 8px; margin-top: 4px; font: 700 12px/1 var(--sans); letter-spacing: .04em; color: var(--accent-text); }
	.hc-go svg { width: 14px; height: 14px; fill: currentColor; }
	/* the TV card is always a dark studio, even on Paper */
	.hc.tv { color: #f3eee5; border-color: #222226; background: #070708; --accent-text: #f7931a; --muted: #b8b3aa; --down: #ff6b5f; }
	.hc.tv img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 8%; z-index: -2; }
	.tv-scrim { position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, rgba(5,5,6,.96) 0%, rgba(5,5,6,.72) 42%, rgba(5,5,6,.12) 100%); }
	.hc.nl { background: linear-gradient(160deg, color-mix(in srgb, var(--accent) 14%, var(--card)), var(--card) 62%); }
	.nl-form { display: flex; gap: 6px; padding: 5px; border: 1px solid var(--line2); border-radius: 999px; background: var(--bg); transition: border-color .2s; }
	.nl-form:focus-within { border-color: var(--accent); }
	.nl-form input { flex: 1; min-width: 0; background: none; border: none; outline: none; color: var(--fg); font: 400 15px/1 var(--sans); padding: 0 12px; }
	.subbed { font: 400 19px/1.3 var(--serif); color: var(--accent-text); }

	/* ============================================================
	   ARCHIVE — covers on the block-height axis
	   ============================================================ */
	.archive { padding: 64px 0 72px; border-top: 1px solid var(--line); background: var(--bg2); }
	.ar-head { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: end; margin-bottom: 36px; }
	.ar-head h2 { font: 500 clamp(40px, 4.6vw, 68px)/0.98 var(--serif); letter-spacing: -0.03em; margin-top: 14px; }
	.ar-copy p { color: var(--fg2); font-size: 15.5px; line-height: 1.6; margin-bottom: 20px; max-width: 48ch; }
	.ar-cta { display: flex; gap: 12px; flex-wrap: wrap; }
	.ar-cta .btn-sub { padding: 13px 22px; }
	.tl-wrap { max-width: var(--max); margin: 0 auto; mask-image: linear-gradient(90deg, #000 calc(100% - 72px), transparent); -webkit-mask-image: linear-gradient(90deg, #000 calc(100% - 72px), transparent); }
	.tl { display: flex; align-items: stretch; overflow-x: auto; padding: 4px var(--gut) 14px; scroll-padding-left: var(--gut); scroll-snap-type: x proximity; scrollbar-width: thin; scrollbar-color: var(--line2) transparent; }
	.tl-i { flex: 0 0 auto; display: flex; flex-direction: column; scroll-snap-align: start; }
	.tl-i > a { display: flex; flex-direction: column; flex: 1; }
	.tl-i.cover { width: clamp(150px, 14vw, 190px); margin-right: 18px; }
	.cov { display: block; aspect-ratio: 3 / 4; border-radius: 3px; overflow: hidden; background: #fff; box-shadow: 0 18px 36px -24px rgba(0,0,0,.7); }
	/* product shots sit on a white square — zoom past the margin */
	.cov img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.32); display: block; transition: transform .5s var(--ease); }
	.tl-i > a:hover .cov img { transform: scale(1.38); }
	.tl-cap { position: relative; display: flex; flex-direction: column; gap: 4px; height: 96px; flex-shrink: 0; margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--line2); font: 500 11px/1.3 var(--mono); color: var(--muted); }
	.tl-cap::before { content: ''; position: absolute; left: 0; top: -4px; width: 7px; height: 7px; background: var(--accent); border-radius: 1px; }
	.tl-cap b { font: 600 13px/1.2 var(--sans); color: var(--fg); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.tl-h { color: var(--fg2); font-variant-numeric: tabular-nums; }
	.tl-i.cover .tl-cap { margin-right: -18px; padding-right: 18px; }
	.tl-i.halving, .tl-i.now { width: 112px; }
	.tl-i.now { margin-right: 72px; }
	.tl-line { flex: 1; min-height: 60px; border-left: 1px dashed var(--line2); }
	.tl-i.halving .tl-cap::before, .tl-i.now .tl-cap::before { background: var(--bg2); box-shadow: inset 0 0 0 1px var(--accent); }
	.tl-line { margin-bottom: -18px; }
	.tl-i.now .tl-line { border-left-color: var(--accent); }
	.tl-i.now .tl-cap::before { background: var(--accent); }

	/* ============================================================
	   FOOTER
	   ============================================================ */
	.foot { border-top: 1px solid var(--line); padding: 56px 0 28px; background: var(--bg2); }
	.foot-cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
	.fc { display: flex; flex-direction: column; gap: 4px; }
	.fc h2 { font: 700 11px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 8px; }
	.fc a { font-size: 14px; color: var(--fg2); width: fit-content; padding: 5px 0; transition: color .2s; }
	.fc a:hover { color: var(--fg); }
	.foot-mark { margin: 56px 0 24px; }
	.foot-mark :global(svg) { width: 100%; height: auto; color: var(--fg); display: block; }
	.foot-bot { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; border-top: 1px solid var(--line); padding-top: 20px; font-size: 11.5px; color: var(--muted); }

	/* floating: arrivals never move the page */
	.queued { position: fixed; z-index: 55; left: 50%; bottom: 22px; transform: translateX(-50%); display: inline-flex; align-items: center; gap: 10px; padding: 13px 20px; border-radius: 999px; border: none; background: var(--accent); color: var(--on-accent); font: 700 12.5px/1 var(--sans); letter-spacing: .03em; cursor: pointer; box-shadow: 0 16px 40px -14px rgba(0,0,0,.6); white-space: nowrap; }
	.queued i { width: 7px; height: 7px; border-radius: 50%; background: var(--on-accent); }

	/* lazy images ease in instead of popping */
	.bm.js img.fi { opacity: 0; transition: opacity .4s ease; }
	.bm.js img.fi:global(.loaded) { opacity: 1; }

	/* ============================================================
	   COMPACT — headlines only, for the reader who checks ten times a day
	   ============================================================ */
	:global(html.bm-compact) .lead-fig, :global(html.bm-compact) .lead-dek,
	:global(html.bm-compact) .top-img, :global(html.bm-compact) .top-dek,
	:global(html.bm-compact) .row.story .then, :global(html.bm-compact) .keys { display: none; }
	:global(html.bm-compact) .front { padding-top: 16px; }
	:global(html.bm-compact) .lead-h { font-size: clamp(26px, 2.4vw, 34px); line-height: 1.08; margin-bottom: 10px; }
	:global(html.bm-compact) .lead-rel { margin-top: 12px; }
	:global(html.bm-compact) .lead-rel a { padding-top: 9px; padding-bottom: 9px; font-size: 16px; }
	:global(html.bm-compact) .lead-rel a::before { top: 17px; }
	:global(html.bm-compact) .tops { margin-top: 16px; }
	:global(html.bm-compact) .top { padding-top: 12px; }
	:global(html.bm-compact) .top h3, :global(html.bm-compact) .top.noimg h3 { font-size: 18px; margin-bottom: 0; }
	:global(html.bm-compact) .top.noimg { margin-top: 12px; }
	:global(html.bm-compact) .top.noimg .top-text, :global(html.bm-compact) .top a { display: block; }
	:global(html.bm-compact) .row.story > a { padding: 5px 0 7px; }
	:global(html.bm-compact) .row.story h3 { font-size: 15.5px; line-height: 1.2; }
	:global(html.bm-compact) .row.story .kick { margin-bottom: 4px; }
	:global(html.bm-compact) .row.block, :global(html.bm-compact) .row.next { height: 18px; }
	:global(html.bm-compact) .col-data { gap: 12px; }
	:global(html.bm-compact) .card { padding: 14px; }
	:global(html.bm-compact) .mostread li a { padding: 9px 0; grid-template-columns: 22px 1fr; }
	@media (min-width: 1180px) {
		:global(html.bm-compact) .mostread.in-lead { display: block; }
		:global(html.bm-compact) .mostread.in-rail { display: none; }
	}
	:global(html.bm-compact) .mr-n { font-size: 22px; }
	:global(html.bm-compact) .mr-t { font-size: 15.5px; gap: 4px; }
	:global(html.bm-compact) .mkt th, :global(html.bm-compact) .mkt td { padding-top: 7px; padding-bottom: 7px; }

	/* ============================================================
	   RESPONSIVE
	   ============================================================ */
	@media (max-width: 1240px) {
		.bar-in { flex-wrap: wrap; row-gap: 0; padding-bottom: 0; }
		.bar-nav { order: 3; flex-basis: 100%; gap: 18px; mask-image: linear-gradient(90deg, #000 90%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 90%, transparent); }
		.bar-r { margin-left: auto; }
		.mast-l .long { display: none; }
		.mast-l .short { display: inline; }
	}
	/* tablet: river + lead side by side, numbers in a row beneath */
	@media (max-width: 1179px) {
		.front { grid-template-columns: 270px minmax(0, 1fr); column-gap: 28px; row-gap: 36px; }
		.col-lead { border-right: none; padding-right: 0; padding-left: 28px; }
		.col-data { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr 1fr; gap: 16px; align-items: start; border-top: 1px solid var(--fg); padding-top: 24px; }
		.keys { display: none; }
		.fronts { grid-template-columns: 1fr 1fr; row-gap: 40px; }
		.fr:nth-child(3) { padding-left: 0; border-left: none; }
		.ev-row { grid-template-columns: 1fr auto; }
		.ev-row .btn-sub { grid-column: 1 / -1; justify-self: start; }
		.house { grid-auto-flow: row; grid-template-columns: 1fr 1fr; }
		.hc.conf { grid-column: 1 / -1; min-height: 0; }
		.lead-img { aspect-ratio: 16 / 9; }
	}
	@media (max-width: 899px) {
		.mast-sub { display: none; }
		.mast-logo :global(svg) { width: 210px; }
		.status .st-opt { display: none; }
	}
	/* phone: one column at a time, chosen by tab */
	@media (max-width: 759px) {
		.bm { --gut: 18px; }
		.mast { grid-template-columns: auto 1fr; padding: 12px var(--gut) 10px; gap: 12px; }
		.mast-l, .bar-sub, .bar-nav { display: none; }
		.bar-in { padding-bottom: 8px; }
		.status .st-ph { display: inline; }
		.dens { padding: 6px 8px; }
		.mast-logo { justify-content: flex-start; }
		.mast-logo :global(svg) { width: 124px; }
		.tk i, .bar-r .icon-btn[aria-pressed] { display: none; }
		.bar-logo :global(svg) { height: 20px; }
		.mast-r { gap: 8px; }
		.mast-r .tk { margin-right: 2px; }
		.secnav-in { justify-content: flex-start; gap: 22px; mask-image: linear-gradient(90deg, #000 88%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); }
		.status { gap: 14px; }
		.status .st-lead { display: none; }

		.tabs { display: grid; grid-template-columns: repeat(3, 1fr); border-bottom: 1px solid var(--line); padding: 0 var(--gut); }
		.tabs button { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 46px; background: none; border: none; color: var(--muted); font: 700 12px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; cursor: pointer; box-shadow: inset 0 -2px 0 transparent; }
		.tabs button[aria-selected='true'] { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
		.tab-n { font: 700 11px/1 var(--mono); letter-spacing: 0; background: var(--up); color: var(--bg); border-radius: 99px; padding: 3px 6px; }

		.front { display: block; padding-top: 20px; padding-bottom: 36px; }
		.front[data-tab='top'] .col-river, .front[data-tab='top'] .col-data,
		.front[data-tab='latest'] .col-lead, .front[data-tab='latest'] .col-data,
		.front[data-tab='data'] .col-river, .front[data-tab='data'] .col-lead { display: none; }
		.col-lead { border: none; padding: 0; margin: 0; }
		.col-data { display: flex; align-items: stretch; border-top: none; padding-top: 0; }
		.col-head h2 { font-size: 26px; }

		/* headline before the picture on a phone */
		.lead-fig { order: 0; margin: 18px 0 0; }
		.lead-h { font-size: clamp(30px, 8.4vw, 40px); }
		.lead.long .lead-h { font-size: clamp(24px, 6.6vw, 30px); }
		.lead-dek { font-size: 17px; }
		.tops { grid-template-columns: 1fr; margin-top: 22px; }
		.top a { display: grid; grid-template-columns: 1fr 112px; gap: 14px; align-items: start; }
		.top .top-text { order: -1; }
		.top-img { margin: 0; aspect-ratio: 4 / 3; }
		.top + .top { margin-top: 18px; border-top: 1px solid var(--line); }
		.top h3, .top.noimg h3 { font-size: 20px; }
		.top-dek { display: none; }
		.top.noimg a, .top.noimg .top-text { display: block; }
		.row.story h3 { font-size: 19px; }
		.row.story > a { padding: 11px 0 15px; }
		.row.block, .row.next { height: 26px; }

		.ad { padding-bottom: 40px; }
		.ad-in { min-height: 100px; }
		.ad-d { display: none; }
		.ad-m { display: inline; }
		.v-grid { grid-template-columns: 1fr; }
		.voice, .voice:first-child { padding: 24px 0; border-left: none; border-bottom: 1px solid var(--line); }
		.voices { padding-bottom: 40px; }
		.fronts { grid-template-columns: 1fr; row-gap: 32px; padding-bottom: 48px; }
		.fr, .fr:nth-child(3) { padding: 0; border-left: none; }
		.fr li.first a { font-size: 19px; }
		.ev-row { grid-template-columns: 1fr; gap: 24px; }
		.house { grid-template-columns: 1fr; padding-bottom: 48px; }
		.hc { min-height: 0; }
		.hc.tv { min-height: 240px; }
		.nl-form { flex-direction: column; border-radius: 14px; }
		.nl-form input { padding: 12px; }
		.archive { padding: 48px 0; }
		.ar-head { grid-template-columns: 1fr; gap: 18px; }
		.foot-cols { grid-template-columns: 1fr 1fr; }
		.queued { bottom: 16px; }
	}
	@media (max-width: 400px) {
		.mast-logo :global(svg) { width: 104px; }
	}

	/* fingers need 44px */
	@media (pointer: coarse) {
		.icon-btn { width: 44px; height: 44px; }
		.secnav-in a, .bar-nav a { padding-top: 16px; padding-bottom: 16px; }
		.filters button { padding: 15px 10px; }
		.status { height: 46px; }
		.dens { position: relative; padding: 9px 10px; }
		.dens::after { content: ''; position: absolute; inset: -7px -4px; }
		.unit button { padding: 12px 14px; }
		.fc a { padding: 12px 0; }
		.more { padding: 16px 0; }
		.btn-sub { min-height: 44px; }
		.more-btn { padding: 16px; }
	}

	@media (prefers-reduced-motion: reduce) {
		.bm *, .bm *::before, .bm *::after { animation: none !important; transition: none !important; }
	}
</style>
