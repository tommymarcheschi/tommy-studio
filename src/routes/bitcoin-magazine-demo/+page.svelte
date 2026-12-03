<script lang="ts">
	/* ============================================================
	   bitcoinmagazine.com — homepage, v4 "The Bitcoin Broadsheet"
	   A daily newspaper first, a showpiece second:
	   • Masthead dated in blocks, collapses to a compact bar.
	   • Broadsheet front: lead + live market module + top stories.
	   • THE CHAIN — live blocks & halving clock (Bitcoin-native).
	   • Filterable Latest river w/ sticky markets aside.
	   • ⌘K / "/" search, Paper ⇄ Ink themes, reduced-motion safe.
	   Static mock data (src/lib/bm/data.ts) mirrors the CMS shape.
	   ============================================================ */
	import { onMount, tick, flushSync } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade } from 'svelte/transition';
	import BmLogo from '$lib/bm/BmLogo.svelte';
	import PriceChart from '$lib/bm/PriceChart.svelte';
	import BlockStrip from '$lib/bm/BlockStrip.svelte';
	import SearchPalette from '$lib/bm/SearchPalette.svelte';
	import {
		NOW_LABEL, TIP_HEIGHT, HALVING_FROM, HALVING_TO, agoLabel, lead, leadRelated, topStories, mostRead, river,
		riverFilters, opinion, fronts, markets, shows, covers, navSections, incoming, type Story
	} from '$lib/bm/data';

	let reduced = false;

	// ---------- live state shared across modules ----------
	let price = $state(60940);
	let dir = $state<'up' | 'dn' | ''>('');
	let tip = $state(TIP_HEIGHT);
	const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
	const satsPerDollar = $derived(Math.round(1e8 / price));

	// ---------- halving clock (lives beside the price in The Chain) ----------
	const hvLeft = $derived(HALVING_TO - tip);
	const hvProgress = $derived((tip - HALVING_FROM) / (HALVING_TO - HALVING_FROM));
	const hvEta = $derived.by(() => {
		const d = new Date(2026, 11, 2);
		d.setDate(d.getDate() + Math.round((hvLeft * 10) / 60 / 24));
		return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
	});
	const upNext = shows.filter((sh) => !sh.live).slice(0, 2);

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
				{ duration: 750, easing: 'cubic-bezier(.7,0,.2,1)', pseudoElement: '::view-transition-new(root)' }
			);
		}).catch(() => {});
		vt.finished.finally(() => html.classList.remove('bm-vt'));
	}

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
			const items = Array.from(document.querySelectorAll<HTMLAnchorElement>('.ri > a'));
			if (!items.length) return;
			const cur = items.indexOf(document.activeElement as HTMLAnchorElement);
			const next = cur < 0 ? 0 : Math.max(0, Math.min(items.length - 1, cur + (e.key === 'j' ? 1 : -1)));
			e.preventDefault();
			items[next].focus({ preventScroll: true });
			items[next].scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
		}
	}

	// ---------- river filter ----------
	type Filter = (typeof riverFilters)[number];
	let filter = $state<Filter>('All');
	let expanded = $state(false);
	let stream = $state<Story[]>(river.slice());
	let queued = $state<Story[]>([]); // arrived but not yet shown — reader decides
	let flashId = $state<string | null>(null);
	const filtered = $derived(filter === 'All' ? stream : stream.filter((s) => s.cat === filter));
	const visible = $derived(expanded ? filtered : filtered.slice(0, 7));
	const isFilter = (s: string): s is Filter => (riverFilters as readonly string[]).includes(s);

	function showQueued() {
		stream = [...queued, ...stream];
		flashId = queued[0]?.id ?? null;
		queued = [];
		if (filter !== 'All' && !stream.slice(0, 1).some((s) => s.cat === filter)) filter = 'All';
		document.getElementById('latest')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
		setTimeout(() => (flashId = null), 2200);
	}

	// section nav → real behaviour: filter the river, or jump to the vertical
	const anchorFor = (s: string) =>
		s === 'Opinion' ? '#opinion' : s === 'BMTV' ? '#bmtv' : s === 'Print' ? '#print' : '#latest';
	function goSection(e: MouseEvent, s: string) {
		const f = s === 'News' ? 'All' : s;
		if (!isFilter(f)) return; // plain anchor jump
		e.preventDefault();
		filter = f;
		expanded = false;
		document.getElementById('latest')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
		history.replaceState(null, '', '#latest');
	}

	// search pick → land on the story itself and flash it
	async function pick(st: Story) {
		const inRiver = stream.find((r) => r.title === st.title);
		if (inRiver) {
			filter = 'All';
			expanded = stream.indexOf(inRiver) >= 7;
			await tick();
			const el = document.getElementById(`story-${inRiver.id}`);
			el?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
			el?.querySelector('a')?.focus({ preventScroll: true });
			flashId = inRiver.id;
			setTimeout(() => (flashId = null), 2200);
		} else if (st.id === 'lead') {
			document.querySelector('.lead')?.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
		} else {
			filter = isFilter(st.cat) ? st.cat : 'All';
			document.getElementById('latest')?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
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
	let spy = $state<'front' | 'latest' | 'bmtv' | 'opinion' | 'print'>('front');
	const activeNav = $derived(
		spy === 'bmtv' ? 'BMTV' : spy === 'opinion' ? 'Opinion' : spy === 'print' ? 'Print'
			: spy === 'latest' && filter !== 'All' ? filter : 'News'
	);

	// ---------- newsletter ----------
	let email = $state('');
	let subscribed = $state(false);
	function subscribe(e: Event) {
		e.preventDefault();
		if (email.trim()) subscribed = true;
	}

	// ---------- event countdown (SSR-stable days; ticks on client) ----------
	const EVENT = new Date('2027-07-15T09:00:00-05:00').getTime();
	let left = $state({ d: 224, h: 0, m: 0, s: 0 });
	const pad = (n: number) => String(n).padStart(2, '0');

	// ---------- scroll choreography ----------
	let root = $state<HTMLElement | null>(null);
	let navEl = $state<HTMLElement | null>(null);
	let archiveEl = $state<HTMLElement | null>(null);
	let barShow = $state(false);
	let js = $state(false);

	onMount(() => {
		js = true;
		// the head script normally sets this before paint; read storage too in case it didn't run
		let stored = document.documentElement.dataset.bmTheme;
		try { stored ??= localStorage.getItem('bm-theme') ?? undefined; } catch { /* private mode */ }
		if (stored === 'paper' || stored === 'ink') { theme = stored; document.documentElement.dataset.bmTheme = stored; }

		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
		let raf = 0;
		let lastY = scrollY, vel = 0, velRaf = 0;
		// scroll velocity → a little skew on the cover rows; decays to rest
		const decay = () => {
			vel *= 0.88;
			archiveEl?.style.setProperty('--vel', vel.toFixed(3));
			velRaf = Math.abs(vel) > 0.01 ? requestAnimationFrame(decay) : 0;
			if (!velRaf) archiveEl?.style.setProperty('--vel', '0');
		};
		const update = () => {
			raf = 0;
			const y = scrollY;
			if (!reduced) {
				vel = Math.max(-1, Math.min(1, vel * 0.6 + ((y - lastY) / 60) * 0.4));
				if (!velRaf) velRaf = requestAnimationFrame(decay);
			}
			lastY = y;
			root?.style.setProperty('--sy', String(Math.min(1, y / 320)));
			if (navEl) barShow = navEl.getBoundingClientRect().bottom < 0;
			if (archiveEl && !reduced) {
				const r = archiveEl.getBoundingClientRect();
				const p = (innerHeight - r.top) / (innerHeight + r.height);
				archiveEl.style.setProperty('--ap', Math.max(0, Math.min(1, p)).toFixed(4));
			}
		};
		const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onScroll, { passive: true });
		update();

		// scroll-reveal: content is visible without JS; only hidden once JS is live
		const io = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }),
			{ threshold: 0.08, rootMargin: '0px 0px -6% 0px' }
		);
		document.querySelectorAll('[data-reveal]').forEach((el) => {
			const r = el.getBoundingClientRect();
			if (r.top < innerHeight) el.classList.add('in'); // already on screen → don't hide
			else io.observe(el);
		});

		const cd = () => {
			const ms = Math.max(0, EVENT - Date.now());
			left = { d: Math.floor(ms / 864e5), h: Math.floor(ms / 36e5) % 24, m: Math.floor(ms / 6e4) % 60, s: Math.floor(ms / 1e3) % 60 };
		};
		cd();
		const civ = setInterval(cd, 1000);

		// scroll-spy over the paper's main parts
		const spyIo = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) spy = (en.target as HTMLElement).dataset.spy as typeof spy; }),
			{ rootMargin: '-40% 0px -55% 0px' }
		);
		document.querySelectorAll('[data-spy]').forEach((el) => spyIo.observe(el));

		// a story "files" while you read — queued, never shoved into the list
		baseTitle = document.title;
		const arrive = setTimeout(() => (queued = [...incoming]), 32000);

		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onScroll);
			cancelAnimationFrame(raf);
			io.disconnect();
			spyIo.disconnect();
			clearInterval(civ);
			clearTimeout(arrive);
			cancelAnimationFrame(velRaf);
		};
	});

	const year = 2026;
	const words = lead.title.split(' ');
	const coverRows = [covers.slice(0, 6), covers.slice(5).concat(covers.slice(0, 1))];
</script>

<svelte:head>
	<title>Bitcoin Magazine — Bitcoin News, Markets & Culture Since 2012</title>
	<meta name="description" content="The first and most established source of Bitcoin news, markets, policy and culture. Since 2012." />
	<meta name="theme-color" content="#0c0c0d" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
	<link rel="preload" as="image" href={lead.img} />
	<!-- apply the remembered theme before first paint (no flash) -->
	{@html `<script>try{var t=localStorage.getItem('bm-theme');if(t)document.documentElement.dataset.bmTheme=t}catch(e){}</script>`}
</svelte:head>

<svelte:window onkeydown={onKey} />

<div class="bm" class:js bind:this={root}>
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
				<span class="bar-px" class:up={dir === 'up'} class:dn={dir === 'dn'}>
					<i>BTC</i> ${fmt(price)}
				</span>
				<button class="icon-btn" onclick={() => (searchOpen = true)} aria-label="Search (⌘K)">
					<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
				</button>
				<a class="btn-sub" href="#newsletter">Subscribe</a>
			</div>
		</div>
	</div>

	<!-- ================= UTILITY STRIP ================= -->
	<div class="util" id="top">
		<div class="util-l">
			<time datetime="2026-12-02"><span class="hide-s">{NOW_LABEL}</span><span class="show-s">Wed, Dec 2</span></time>
			<span class="sep"></span>
			<span class="util-blk">Block <b>{tip.toLocaleString('en-US')}</b></span>
			<span class="sep hide-s"></span>
			<span class="hide-s">Vol. XV</span>
		</div>
		<div class="util-tape" aria-label="Market snapshot">
			<span class="tk" class:up={dir === 'up'} class:dn={dir === 'dn'}><i>BTC</i><b>${fmt(price)}</b><em class="pos">+3.1%</em></span>
			<span class="tk"><i>Sats/$</i><b>{fmt(satsPerDollar)}</b></span>
			<span class="tk"><i>Fees</i><b>6 sat/vB</b></span>
			<span class="tk"><i>Hashrate</i><b>1.02 ZH/s</b></span>
		</div>
		<div class="util-r">
			<button class="search-pill" onclick={() => (searchOpen = true)}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
				<span>Search</span><kbd class="hide-s">⌘K</kbd>
			</button>
			<button class="theme-btn" onclick={toggleTheme} aria-pressed={theme === 'paper'} aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'} theme">
				<span class="tg" aria-hidden="true"><i></i></span>
				<span class="hide-s">{theme === 'ink' ? 'Ink' : 'Paper'}</span>
			</button>
			<a class="util-link hide-s" href="#newsletter">Sign in</a>
		</div>
	</div>

	<!-- ================= MASTHEAD ================= -->
	<header class="mast">
		<div class="mast-flank l">
			<span>The first Bitcoin publication</span>
			<span>Est. 2012</span>
		</div>
		<h1 class="mast-logo"><BmLogo /><span class="sr">Bitcoin Magazine</span></h1>
		<div class="mast-flank r">
			<a href="#print">Today’s print edition →</a>
			<a href="#bmtv"><i class="onair"></i>BMTV is live</a>
		</div>
	</header>

	<nav class="secnav" aria-label="Sections" bind:this={navEl}>
		<div class="secnav-in">
			{#each navSections as s}
				<a href={anchorFor(s)} class:on={activeNav === s} aria-current={activeNav === s ? 'true' : undefined} onclick={(e) => goSection(e, s)}>{s}</a>
			{/each}
		</div>
		<a class="secnav-pro" href="#latest">BM Pro <span>Data</span></a>
	</nav>

	<main id="main">
		<!-- ================= THE FRONT ================= -->
		<section class="front" aria-label="Top news" data-spy="front">
			<article class="lead">
				<div class="lead-text">
					<p class="kick">
						<span class="tag">{lead.tag}</span>
						<span class="cat">{lead.cat}</span>
						<span class="dim">{agoLabel(lead.ago)}</span>
					</p>
					<h2 class="lead-h">
						<a class="lead-a" href="#latest" aria-label={lead.title}>
							{#each words as w, i}<span class="w" aria-hidden="true"><span style="--i:{i}">{w}</span></span>{' '}{/each}
						</a>
					</h2>
					<p class="lead-dek">{lead.dek}</p>
					<p class="byline">By <b>{lead.author}</b> · {lead.read} min read</p>
				</div>
				<figure class="lead-fig">
					<a class="lead-img" href="#latest" tabindex="-1" aria-hidden="true">
						<img src={lead.img} alt="" width="750" height="938" fetchpriority="high" />
					</a>
					<figcaption>{lead.credit}</figcaption>
				</figure>
				<ul class="lead-rel">
					{#each leadRelated as r}
						<li>
							<a href="#latest">
								{#if r.tag === 'Live'}<span class="live-tag"><i></i>Live</span>{/if}
								<span class="u">{r.title}</span>
							</a>
						</li>
					{/each}
				</ul>
			</article>

			<aside class="rail" aria-label="Markets and most read">
				<div class="tvw">
					<a class="tvw-screen" href="#bmtv" aria-label="Watch The Open, live now on Bitcoin Magazine TV">
						<img src="/b27/b25-ross.webp" alt="" width="750" height="938" />
						<span class="tvw-scrim"></span>
						<span class="tvw-top"><span class="onair-tag"><i></i>On air</span><span class="mono">12.4K watching</span></span>
						<span class="tvw-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
						<span class="tvw-bot">
							<span class="eyebrow">Bitcoin Magazine TV</span>
							<span class="tvw-title">The Open</span>
							<span class="mono tvw-meta">Markets & macro, live · 9:30 AM ET</span>
						</span>
					</a>
					<ul class="tvw-next" aria-label="Up next on BMTV">
						{#each upNext as sh}
							<li><span class="mono">{sh.time}</span><b>{sh.title}</b></li>
						{/each}
						<li class="tvw-all"><a class="more" href="#bmtv">Full schedule →</a></li>
					</ul>
				</div>
				<div class="mostread">
					<h2 class="eyebrow">Most read</h2>
					<ol>
						{#each mostRead as s, i}
							<li>
								<a href="#latest">
									<span class="mr-n">{i + 1}</span>
									<span class="mr-t"><span class="u">{s.title}</span><span class="mr-m">{s.cat}</span></span>
								</a>
							</li>
						{/each}
					</ol>
				</div>
			</aside>

			<div class="tops">
				{#each topStories as s, i}
					<article class="top" style="--d:{i}">
						<a href="#latest">
							<p class="kick">
								{#if s.tag}<span class="tag">{s.tag}</span>{/if}
								<span class="cat">{s.cat}</span>
							</p>
							<h3><span class="u">{s.title}</span></h3>
							{#if s.dek}<p class="top-dek">{s.dek}</p>{/if}
							<p class="meta">{s.author} · {agoLabel(s.ago)}</p>
						</a>
					</article>
				{/each}
			</div>
		</section>

		<!-- ================= THE CHAIN ================= -->
		<section class="chainband" id="chain" aria-label="Live Bitcoin network">
			<div class="wrap">
				<BlockStrip bind:tip />

				<div class="chain-data">
					<div class="card mk">
						<PriceChart bind:price bind:dir />
					</div>
					<div class="chain-side">
						<div class="hv">
							<span class="eyebrow">Next halving</span>
							<p class="hv-n">{hvLeft.toLocaleString('en-US')}<small>&nbsp;blocks</small></p>
							<div class="hv-bar" role="progressbar" aria-valuenow={Math.round(hvProgress * 100)} aria-valuemin="0" aria-valuemax="100" aria-label="Halving epoch progress">
								<i style="width:{(hvProgress * 100).toFixed(2)}%"></i>
							</div>
							<p class="hv-meta"><span>{(hvProgress * 100).toFixed(1)}% of epoch</span><span>≈ {hvEta}</span></p>
						</div>
						<dl class="chain-stats">
							<div><dt>Sats per dollar</dt><dd>{fmt(satsPerDollar)}</dd></div>
							<div><dt>Fees</dt><dd>6 <small>sat/vB</small></dd></div>
							<div><dt>Hashrate</dt><dd>1.02 <small>ZH/s</small></dd></div>
							<div><dt>Block reward</dt><dd>3.125 <small>BTC</small></dd></div>
						</dl>
					</div>
				</div>

				<div class="chain-cta">
					<p>
						<b>Want to learn more about <em>Bitcoin’s anatomy?</em></b>
						<span>Blocks, the mempool, fees and the halving — explained from the inside out.</span>
					</p>
					<a class="btn-sub big" href="/bitcoin-magazine-demo/anatomy">Explore Bitcoin’s anatomy <span aria-hidden="true">→</span></a>
				</div>
			</div>
		</section>

		<!-- ================= LATEST ================= -->
		<section class="latest wrap" id="latest" aria-labelledby="latest-h" data-spy="latest">
			<div class="riv">
				<div class="sec-head">
					<h2 id="latest-h">Latest</h2>
					<span class="upd">Updated 2:34 PM ET</span>
				</div>
				<div class="filters" role="toolbar" aria-label="Filter latest stories">
					{#each riverFilters as f}
						<button class:on={filter === f} aria-pressed={filter === f} onclick={() => { filter = f; expanded = false; }}>{f}</button>
					{/each}
				</div>
				{#if queued.length}
					<button class="queued" onclick={showQueued} transition:fade={{ duration: 200 }}>
						<i aria-hidden="true"></i>{queued.length} new {queued.length === 1 ? 'story' : 'stories'} · Show
						<span aria-hidden="true">↑</span>
					</button>
				{/if}
				<p class="sr" aria-live="polite">{queued.length ? `${queued.length} new story available` : ''}</p>
				<ol class="river">
					{#each visible as s (s.id)}
						<li class="ri" id="story-{s.id}" class:flash={flashId === s.id} animate:flip={{ duration: 420 }} in:fade={{ duration: 260 }}>
							<a href="#latest" class:has-img={!!s.img}>
								<span class="ri-time">{agoLabel(s.ago).replace(' ago', '')}</span>
								<div class="ri-body">
									<p class="kick">
										{#if s.tag === 'Breaking'}<span class="tag brk">Breaking</span>{/if}
										{#if s.tag === 'Live'}<span class="live-tag"><i></i>Live</span>{:else if s.ago < 60}<span class="new-dot">New</span>{/if}
										<span class="cat">{s.cat}</span>
									</p>
									<h3><span class="u">{s.title}</span></h3>
									{#if s.dek}<p class="ri-dek">{s.dek}</p>{/if}
									<p class="meta">{s.author}{s.read ? ` · ${s.read} min read` : ''}</p>
								</div>
								{#if s.img}
									<div class="ri-img"><img use:fadeIn class="fi" src={s.img} alt="" loading="lazy" width="900" height="900" /></div>
								{/if}
							</a>
						</li>
					{/each}
				</ol>
				{#if filtered.length > 7}
					<button class="more-btn" onclick={() => (expanded = !expanded)} aria-expanded={expanded}>
						{expanded ? 'Show fewer' : `Show ${filtered.length - 7} more ${filter === 'All' ? 'stories' : filter}`}
						<span aria-hidden="true">{expanded ? '↑' : '↓'}</span>
					</button>
				{/if}
			</div>

			<aside class="side" aria-label="Markets snapshot and newsletter">
				<div class="side-in">
					<div class="card">
						<div class="card-h"><h2 class="eyebrow">Markets</h2><span class="dim mono">Delayed 15m</span></div>
						<table class="mkt">
							<tbody>
								{#each markets as m}
									<tr>
										<th scope="row"><b>{m.sym}</b><span>{m.name}</span></th>
										<td class="mono">{m.sym === 'BTC' ? fmt(price) : m.px}</td>
										<td class="mono chg" class:neg={m.chg < 0}>{m.chg > 0 ? '+' : '−'}{Math.abs(m.chg).toFixed(1)}%</td>
									</tr>
								{/each}
							</tbody>
						</table>
					</div>
					<a class="card tv-mini" href="#bmtv">
						<span class="tv-mini-h"><span class="eyebrow">Bitcoin Magazine TV</span><span class="onair-tag sm"><i></i>On air</span></span>
						<p><b>The Open</b> is live — markets, macro and the builders, every weekday.</p>
						<span class="btn-sub wide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>Watch BMTV</span>
					</a>
				</div>
			</aside>
		</section>

		<!-- ================= BMTV ================= -->
		<section class="tv" id="bmtv" aria-labelledby="tv-h" data-reveal data-spy="bmtv">
			<div class="wrap tv-grid">
				<a class="player" href="#bmtv" aria-label="Watch The Open, live now on Bitcoin Magazine TV">
					<img use:fadeIn class="fi" src="/b27/b25-ross.webp" alt="" loading="lazy" width="750" height="938" />
					<div class="pl-scrim"></div>
					<div class="pl-top"><span class="onair-tag"><i></i>On air</span><span class="mono">12.4K watching</span></div>
					<span class="pl-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
					<div class="pl-bot">
						<span class="eyebrow">Bitcoin Magazine TV</span>
						<p class="pl-title">The Open</p>
						<div class="pl-prog"><i></i></div>
						<span class="mono dim">9:30 AM ET · Markets & macro, live</span>
					</div>
				</a>
				<div class="tv-side">
					<h2 id="tv-h">Live, Bitcoin-native coverage. <em>Every weekday.</em></h2>
					<p>Markets, macro and the builders moving the space — streamed daily and syndicated everywhere. One newsroom, on air.</p>
					<ol class="sched">
						{#each shows as sh}
							<li class:now={sh.live}>
								<span class="mono">{sh.time}</span>
								<span class="sched-t"><b>{sh.title}</b><span>{sh.note}</span></span>
								{#if sh.live}<span class="onair-tag sm"><i></i>Now</span>{/if}
							</li>
						{/each}
					</ol>
				</div>
			</div>
		</section>

		<!-- ================= OPINION ================= -->
		<section class="voices wrap" id="opinion" aria-labelledby="op-h" data-reveal data-spy="opinion">
			<div class="sec-head"><h2 id="op-h">Opinion</h2><a class="more" href="#opinion">All columns →</a></div>
			<div class="v-grid">
				{#each opinion as o}
					<article class="voice">
						<a href="#opinion">
							<span class="q" aria-hidden="true">“</span>
							<blockquote>{o.quote}</blockquote>
							<h3><span class="u">{o.title}</span></h3>
							<p class="meta"><b>{o.author}</b> · {o.role}</p>
						</a>
					</article>
				{/each}
			</div>
		</section>

		<!-- ================= SECTION FRONTS ================= -->
		<section class="fronts wrap" aria-label="Sections" data-reveal>
			{#each fronts as f}
				<div class="fr">
					<div class="fr-h">
						<h2>{f.name}</h2>
						<span class="mono dim">{f.blurb}</span>
					</div>
					<ul>
						{#each f.stories as s, i}
							<li class:first={i === 0}>
								<a href="#latest"><span class="u">{s.title}</span><span class="meta">{agoLabel(s.ago)}</span></a>
							</li>
						{/each}
					</ul>
					<a class="more" href="#latest" onclick={(e) => goSection(e, f.name)}>More {f.name} →</a>
				</div>
			{/each}
		</section>

		<!-- ================= B27 ================= -->
		<section class="event" aria-labelledby="ev-h" data-reveal>
			<div class="wrap">
				<p class="eyebrow">The Bitcoin Conference 2027 · Presented by Bitcoin Magazine</p>
				<h2 id="ev-h" class="ev-word" style="--img:url(/b27/hero-poster.webp)">Nashville</h2>
				<div class="ev-row">
					<p class="ev-when"><b>July 15–17, 2027</b><span>Music City Center · Nashville, TN</span></p>
					<div class="ev-count" role="timer" aria-label="{left.d} days until the conference">
						<div><b>{left.d}</b><span>Days</span></div>
						<div><b>{pad(left.h)}</b><span>Hrs</span></div>
						<div><b>{pad(left.m)}</b><span>Min</span></div>
						<div><b>{pad(left.s)}</b><span>Sec</span></div>
					</div>
					<a class="btn-sub big" href="https://b.tc/conference" target="_blank" rel="noopener">Get tickets <span aria-hidden="true">↗</span></a>
				</div>
			</div>
		</section>

		<!-- ================= PRINT ARCHIVE ================= -->
		<section class="archive" id="print" aria-labelledby="ar-h" bind:this={archiveEl} data-spy="print">
			<div class="wrap ar-head" data-reveal>
				<div>
					<p class="eyebrow">The Archive · 2012 — 2026</p>
					<h2 id="ar-h">Print Bitcoin,<br /><em>not money.</em></h2>
				</div>
				<div class="ar-copy">
					<p>We’ve printed Bitcoin Magazine since 2012 — the first publication dedicated entirely to Bitcoin. Four limited-run collector’s issues a year, delivered to your door.</p>
					<div class="ar-cta">
						<a class="btn-sub" href="/bitcoin-magazine-store-demo">Subscribe to print</a>
						<a class="btn-ghost" href="/bitcoin-magazine-store-demo">Shop the archive →</a>
					</div>
				</div>
			</div>
			<div class="ar-rows" aria-label="Past covers">
				{#each coverRows as row, r}
					<div class="ar-row" class:rev={r === 1}>
						{#each [...row, ...row] as c, i}
							<a class="cov" href="/bitcoin-magazine-store-demo" tabindex={i >= row.length ? -1 : 0} aria-hidden={i >= row.length}>
								<img use:fadeIn class="fi" src={c.img} alt={i >= row.length ? '' : `${c.t} cover`} loading="lazy" width="900" height="900" />
								<span>{c.t}</span>
							</a>
						{/each}
					</div>
				{/each}
			</div>
		</section>

		<!-- ================= NEWSLETTER ================= -->
		<section class="brief wrap" id="newsletter" aria-labelledby="nl-h" data-reveal>
			<div class="brief-copy">
				<p class="eyebrow">The Bitcoin Brief · Daily</p>
				<h2 id="nl-h">The day in Bitcoin, <em>before the open.</em></h2>
				<p>Markets, policy and the one story that matters — written by our newsroom, in your inbox at 7 AM ET.</p>
				{#if subscribed}
					<p class="subbed" role="status">You’re in. Check {email} to confirm. ✦</p>
				{:else}
					<form class="nl-form" onsubmit={subscribe}>
						<label class="sr" for="nl-email">Email address</label>
						<input id="nl-email" type="email" placeholder="you@email.com" bind:value={email} required autocomplete="email" />
						<button class="btn-sub" type="submit">Subscribe free</button>
					</form>
				{/if}
				<p class="dim mono small">Free · 210,000+ readers · Unsubscribe anytime</p>
			</div>
			<div class="mail" aria-hidden="true">
				<div class="mail-bar"><i></i><i></i><i></i><span>The Bitcoin Brief — Thu, Dec 3</span></div>
				<div class="mail-body">
					<div class="mail-logo"><BmLogo /></div>
					<p class="mail-k">Good morning. Block {fmt(tip + 140)}.</p>
					<p class="mail-px">BTC <b>${fmt(price)}</b> <em>+3.1%</em></p>
					<ol>
						{#each topStories.slice(0, 3) as s}<li>{s.title}</li>{/each}
					</ol>
				</div>
			</div>
		</section>
	</main>

	<!-- ================= FOOTER ================= -->
	<footer class="foot">
		<div class="wrap">
			<div class="foot-cols">
				<div class="fc"><h2>Read</h2><a href="#latest">News</a><a href="#latest">Markets</a><a href="#latest">Policy</a><a href="#latest">Technology</a><a href="#opinion">Opinion</a></div>
				<div class="fc"><h2>Watch</h2><a href="#bmtv">BMTV Live</a><a href="#bmtv">Shows</a><a href="#bmtv">Podcasts</a></div>
				<div class="fc"><h2>Shop</h2><a href="/bitcoin-magazine-store-demo">Print subscription</a><a href="/bitcoin-magazine-store-demo">Back issues</a><a href="/bitcoin-magazine-store-demo">Books & prints</a></div>
				<div class="fc"><h2>Company</h2><a href="https://b.tc" target="_blank" rel="noopener">BTC Inc</a><a href="https://b.tc/conference" target="_blank" rel="noopener">The Conference</a><a href="#newsletter">Advertise</a><a href="#newsletter">Careers</a></div>
			</div>
			<div class="foot-mark"><BmLogo label="Bitcoin Magazine" /></div>
			<div class="foot-bot">
				<span>© {year} Bitcoin Magazine · A BTC Inc company</span>
				<span class="mono">Block {tip.toLocaleString('en-US')} · Concept redesign · demo data</span>
			</div>
		</div>
	</footer>
</div>

<style>
	/* ============================================================
	   TOKENS — Ink (default) and Paper themes
	   ============================================================ */
	.bm {
		--bg: #0c0c0d; --bg2: #111113; --card: #151517;
		--fg: #f3eee5; --fg2: #bdb8ae; --muted: #8a867f;
		--line: #242428; --line2: #36363c; --chip: rgba(255, 255, 255, 0.06);
		--accent: #f7931a; --accent-text: #f7931a; --on-accent: #1a1206;
		--up: #3ecf8e; --down: #ff5a4d;
		--serif: 'EB Garamond', Georgia, serif;
		--sans: 'Montserrat', system-ui, sans-serif;
		--mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
		--max: 1360px; --gut: 32px;
		--ease: cubic-bezier(.2, .7, .2, 1);
		background: var(--bg); color: var(--fg);
		font-family: var(--sans); min-height: 100vh; overflow-x: clip;
		transition: background-color .4s ease, color .4s ease;
	}
	:global(html[data-bm-theme='paper']) .bm {
		--bg: #f2ede3; --bg2: #ebe4d6; --card: #f9f6f0;
		--fg: #15130f; --fg2: #4a463f; --muted: #6f695f;
		--line: #d8cfbf; --line2: #c4baa8; --chip: rgba(21, 19, 15, 0.06);
		--accent: #f08a10; --accent-text: #a64e00; --on-accent: #1a1206;
		--up: #0d7f4b; --down: #c32f27;
	}
	:global(html[data-bm-theme='paper']) { color-scheme: light; }
	:global(::view-transition-old(root)), :global(::view-transition-new(root)) { animation: none; mix-blend-mode: normal; }
	:global(html.bm-vt .bm), :global(html.bm-vt .bm *) { transition: none !important; }
	:global(html:has(.bm)) { background: #0c0c0d; scroll-padding-top: 80px; }
	:global(html[data-bm-theme='paper']:has(.bm)) { background: #f2ede3; }

	.bm :global(::selection) { background: var(--accent); color: #1a1206; }
	.bm a { color: inherit; text-decoration: none; }
	.bm :global(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 3px; }
	h1, h2, h3, p, figure, ol, ul, blockquote { margin: 0; }
	ol, ul { list-style: none; padding: 0; }
	h2, h3 { font-family: var(--serif); font-weight: 500; letter-spacing: -0.012em; }
	em { font-family: var(--serif); font-style: italic; color: var(--accent-text); font-weight: 400; }
	button { font-family: inherit; }
	.show-s { display: none; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
	.mono { font-family: var(--mono); }
	.dim { color: var(--muted); }
	.small { font-size: 11px; }
	.wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.skip { position: fixed; top: 8px; left: 8px; z-index: 100; padding: 10px 14px; background: var(--accent); color: var(--on-accent) !important; font-weight: 700; border-radius: 6px; transform: translateY(-150%); transition: transform .2s; }
	.skip:focus { transform: none; }

	/* shared micro-typography */
	.eyebrow { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); }
	.kick { display: flex; align-items: center; gap: 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; margin-bottom: 12px; }
	.kick .cat { color: var(--accent-text); }
	.kick .dim { font-family: var(--mono); font-weight: 500; letter-spacing: .02em; text-transform: none; }
	.tag { background: var(--accent); color: var(--on-accent); padding: 4px 6px 3px; border-radius: 3px; letter-spacing: .1em; }
	.meta { font: 500 11px/1.4 var(--mono); color: var(--muted); }
	.live-tag { display: inline-flex; align-items: center; gap: 6px; color: var(--down); font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.live-tag i, i.onair, .onair-tag i { width: 7px; height: 7px; border-radius: 50%; background: var(--down); animation: blink 1.6s ease-in-out infinite; display: inline-block; }
	@keyframes blink { 50% { opacity: .25; } }

	/* editorial hover: an underline that draws in under the headline */
	.u { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .45s var(--ease); padding-bottom: 1px; }
	a:hover .u, a:focus-visible .u { background-size: 100% 1px; }

	.btn-sub { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--accent); color: var(--on-accent) !important; border: none; border-radius: 999px; padding: 9px 18px; font: 700 12.5px/1 var(--sans); letter-spacing: .02em; cursor: pointer; transition: transform .2s var(--ease), box-shadow .2s, filter .2s; white-space: nowrap; }
	.btn-sub:hover { transform: translateY(-1px); box-shadow: 0 10px 26px -10px var(--accent); filter: brightness(1.06); }
	.btn-sub.wide { width: 100%; padding: 12px; }
	.btn-sub.big { padding: 16px 28px; font-size: 14px; }
	.btn-ghost { display: inline-flex; align-items: center; padding: 12px 20px; border-radius: 999px; border: 1px solid var(--line2); font: 700 12.5px/1 var(--sans); transition: border-color .2s, color .2s; }
	.btn-ghost:hover { border-color: var(--accent); color: var(--accent-text); }
	.card { background: var(--card); border: 1px solid var(--line); border-radius: 12px; padding: 20px; transition: background-color .4s ease, border-color .4s ease; }
	.card-h { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; font-size: 10px; }
	.more { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); white-space: nowrap; }
	.more:hover { text-decoration: underline; text-underline-offset: 4px; }

	/* ============================================================
	   COMPACT BAR
	   ============================================================ */
	.bar { position: fixed; top: 0; left: 0; right: 0; z-index: 60; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(16px) saturate(150%); -webkit-backdrop-filter: blur(16px) saturate(150%); border-bottom: 1px solid var(--line); transform: translateY(-105%); transition: transform .45s var(--ease); }
	.bar.show { transform: none; }
	.bar-in { max-width: var(--max); margin: 0 auto; padding: 10px var(--gut); display: flex; align-items: center; gap: 28px; }
	.bar-logo { display: flex; flex-shrink: 0; }
	.bar-logo :global(svg) { height: 26px; width: auto; color: var(--fg); }
	.bar-nav { display: flex; gap: 20px; flex: 1; overflow-x: auto; scrollbar-width: none; }
	.bar-nav::-webkit-scrollbar { display: none; }
	.bar-nav a { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 6px 0; transition: color .2s; }
	.bar-nav a:hover { color: var(--fg); }
	.bar-nav a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
	.bar-r { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
	.bar-px { font: 600 12.5px/1 var(--mono); font-variant-numeric: tabular-nums; transition: color .6s; }
	.bar-px i { font-style: normal; color: var(--muted); margin-right: 4px; font-weight: 500; }
	.bar-px.up, .tk.up b { color: var(--up); transition: none; }
	.bar-px.dn, .tk.dn b { color: var(--down); transition: none; }
	.icon-btn { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s; }
	.icon-btn:hover { border-color: var(--accent); }
	.icon-btn svg, .search-pill svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; }

	/* ============================================================
	   UTILITY STRIP + MASTHEAD
	   ============================================================ */
	.util { max-width: var(--max); margin: 0 auto; padding: 12px var(--gut); display: flex; align-items: center; gap: 24px; font: 500 11.5px/1 var(--mono); color: var(--fg2); border-bottom: 1px solid var(--line); }
	.util-l { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
	.util-l b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
	.sep { width: 1px; height: 12px; background: var(--line2); }
	.util-tape { display: flex; gap: 22px; margin: 0 auto; white-space: nowrap; overflow: hidden; }
	.tk { display: inline-flex; gap: 7px; align-items: baseline; }
	.tk i { font-style: normal; color: var(--muted); }
	.tk b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; transition: color .6s; }
	.tk em.pos { font-family: var(--mono); font-style: normal; color: var(--up); font-size: 11px; }
	.util-r { display: flex; align-items: center; gap: 10px; margin-left: auto; }
	.search-pill { display: inline-flex; align-items: center; gap: 8px; background: var(--chip); border: 1px solid var(--line); color: var(--fg2); border-radius: 999px; padding: 6px 8px 6px 12px; font: 500 11.5px/1 var(--mono); cursor: pointer; transition: border-color .2s, color .2s; }
	.search-pill:hover { border-color: var(--accent); color: var(--fg); }
	.search-pill kbd { font: 600 10px/1 var(--mono); padding: 3px 5px; border-radius: 4px; background: var(--bg); border: 1px solid var(--line); }
	.theme-btn { display: inline-flex; align-items: center; gap: 8px; background: none; border: none; color: var(--fg2); font: 500 11.5px/1 var(--mono); cursor: pointer; padding: 4px; }
	.tg { position: relative; width: 30px; height: 17px; border-radius: 99px; background: var(--chip); border: 1px solid var(--line2); }
	.tg i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: var(--fg); transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
	.theme-btn[aria-pressed='true'] .tg i { transform: translateX(13px); background: var(--accent); }
	.util-link { color: var(--fg); font-weight: 600; }

	.mast { max-width: var(--max); margin: 0 auto; padding: 34px var(--gut) 26px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px; }
	.mast-logo { display: flex; justify-content: center; transform: translateY(calc(var(--sy, 0) * 28px)) scale(calc(1 - var(--sy, 0) * .1)); opacity: calc(1 - var(--sy, 0) * .7); will-change: transform; }
	.mast-logo :global(svg) { width: clamp(260px, 46vw, 660px); height: auto; color: var(--fg); animation: wipe 1.1s cubic-bezier(.7,0,.2,1) both .05s; }
	@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
	.mast-flank { display: flex; flex-direction: column; gap: 8px; font: 500 11px/1.2 var(--mono); color: var(--muted); animation: rise .8s var(--ease) both .5s; }
	.mast-flank.r { align-items: flex-end; text-align: right; }
	.mast-flank a { color: var(--fg2); display: inline-flex; align-items: center; gap: 7px; transition: color .2s; }
	.mast-flank a:hover { color: var(--accent-text); }

	.secnav { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); display: flex; align-items: center; gap: 20px; }
	.secnav-in { flex: 1; display: flex; justify-content: center; gap: clamp(16px, 2.2vw, 34px); border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); padding: 13px 0; overflow-x: auto; scrollbar-width: none; animation: rule 1s var(--ease) both .3s; }
	.secnav-in::-webkit-scrollbar { display: none; }
	@keyframes rule { from { clip-path: inset(0 50% 0 50%); } to { clip-path: inset(0 0 0 0); } }
	.secnav-in a { position: relative; font: 700 11.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 4px 0; transition: color .2s; }
	.secnav-in a::after { content: ''; position: absolute; left: 0; right: 0; bottom: -14px; height: 2px; background: var(--accent); transform: scaleX(0); transition: transform .3s var(--ease); }
	.secnav-in a:hover { color: var(--fg); }
	.secnav-in a:hover::after, .secnav-in a.on::after { transform: scaleX(1); }
	.secnav-in a.on { color: var(--fg); }
	.secnav-pro { display: none; }

	/* ============================================================
	   THE FRONT
	   ============================================================ */
	.front { max-width: var(--max); margin: 0 auto; padding: 36px var(--gut) 56px; display: grid; grid-template-columns: 1fr 340px; grid-template-areas: 'lead rail' 'tops rail'; column-gap: 44px; row-gap: 40px; }
	.lead { grid-area: lead; }
	.lead-text { padding-top: 6px; }
	.lead-h { font: 500 clamp(36px, 4.1vw, 62px)/1.0 var(--serif); letter-spacing: -0.025em; margin-bottom: 20px; text-wrap: balance; }
	.lead-h .w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .08em; margin-bottom: -.08em; }
	.lead-h .w > span { display: inline-block; animation: up .9s var(--ease) both; animation-delay: calc(.35s + var(--i) * 38ms); }
	@keyframes up { from { transform: translateY(105%); } }
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.lead-dek { font: 400 18px/1.5 var(--serif); color: var(--fg2); margin-bottom: 18px; max-width: 44ch; animation: rise .8s var(--ease) both .8s; }
	.byline { font: 500 11.5px/1 var(--mono); color: var(--muted); animation: rise .8s var(--ease) both .9s; }
	.byline b { color: var(--fg); font-weight: 600; }
	.lead .kick { animation: rise .7s var(--ease) both .25s; }
	.lead-fig { display: flex; flex-direction: column; gap: 10px; }
	.lead-img { position: relative; aspect-ratio: 4 / 5; overflow: hidden; border-radius: 4px; background: var(--bg2); animation: reveal 1.3s cubic-bezier(.7,0,.2,1) both .2s; }
	@keyframes reveal { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	.lead-img img { width: 100%; height: 100%; object-fit: cover; display: block; animation: settle 1.8s var(--ease) both .2s; transition: transform 1.2s var(--ease); }
	@keyframes settle { from { transform: scale(1.14); } }
	.lead:has(.lead-a:hover, .lead-img:hover) .lead-img img { transform: scale(1.04); }
	.lead:has(.lead-a:hover, .lead-img:hover) .lead-h { color: color-mix(in srgb, var(--fg) 82%, var(--accent)); }
	.lead-h { transition: color .4s ease; }
	.lead-img { display: block; }
	.lead-fig figcaption { font: 500 10.5px/1.45 var(--mono); color: var(--muted); }
	.lead { display: grid; grid-template-columns: 1fr 1fr; column-gap: 36px; align-content: start; }
	.lead-text { grid-column: 1; grid-row: 1; }
	.lead-fig { grid-column: 2; grid-row: 1 / span 2; }
	.lead-rel { grid-column: 1; grid-row: 2; align-self: end; border-top: 1px solid var(--line); display: flex; flex-direction: column; animation: rise .8s var(--ease) both 1s; }
	.lead-rel li { padding: 14px 0; }
	.lead-rel li + li { border-top: 1px solid var(--line); }
	.lead-rel a { display: flex; flex-direction: column; gap: 6px; font: 500 17px/1.25 var(--serif); }
	.lead-rel li:first-child a::before { content: 'Related'; font: 700 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }

	.rail { grid-area: rail; display: flex; flex-direction: column; gap: 32px; border-left: 1px solid var(--line); padding-left: 44px; margin-left: -1px; animation: rise .9s var(--ease) both .55s; }
	/* BMTV in the rail — a small dark screen, even on Paper */
	.tvw { display: flex; flex-direction: column; }
	.bm a.tvw-screen { color: #f3eee5; }
	.tvw-screen { position: relative; display: block; aspect-ratio: 16 / 10; border-radius: 10px; overflow: hidden; isolation: isolate; color: #f3eee5; background: #070708; box-shadow: 0 30px 70px -40px rgba(247,147,26,.35); }
	.tvw-screen img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 6%; z-index: -2; transition: transform 1.2s var(--ease); }
	.tvw-screen:hover img { transform: scale(1.05); }
	.tvw-scrim { position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, rgba(5,5,6,.95) 0%, rgba(5,5,6,.45) 42%, rgba(5,5,6,.05) 70%, rgba(5,5,6,.45) 100%); }
	.tvw-top { position: absolute; top: 12px; left: 12px; right: 12px; display: flex; justify-content: space-between; align-items: center; font-size: 10.5px; color: #d8d3ca; }
	.tvw-play { position: absolute; right: 16px; bottom: 16px; width: 48px; height: 48px; border-radius: 50%; display: grid; place-items: center; background: #f7931a; transition: transform .35s cubic-bezier(.3,1.5,.5,1); }
	.tvw-play svg { width: 18px; height: 18px; fill: #1a1206; margin-left: 3px; }
	.tvw-play::after { content: ''; position: absolute; inset: -8px; border-radius: 50%; border: 1px solid rgba(247,147,26,.5); animation: ring 2.4s ease-out infinite; }
	.tvw-screen:hover .tvw-play { transform: scale(1.1); }
	.tvw-bot { position: absolute; left: 16px; right: 76px; bottom: 14px; display: flex; flex-direction: column; gap: 7px; }
	.tvw-bot .eyebrow { color: #f7931a; }
	.tvw-title { font: 500 28px/1 var(--serif); letter-spacing: -0.015em; }
	.tvw-meta { font-size: 10.5px; color: #b8b3aa; }
	.tvw-next li { display: grid; grid-template-columns: 76px 1fr; gap: 10px; align-items: baseline; padding: 11px 0; border-bottom: 1px solid var(--line); font-size: 11px; color: var(--muted); }
	.tvw-next li b { font: 500 16.5px/1.2 var(--serif); color: var(--fg); }
	.tvw-next li.tvw-all { display: block; border-bottom: none; padding-bottom: 0; }

	.mk { padding: 24px 24px 20px; --pc-h: 230px; }
	.mostread .eyebrow { display: block; padding-bottom: 12px; border-bottom: 1px solid var(--fg); margin-bottom: 4px; }
	.mostread li a { display: grid; grid-template-columns: 34px 1fr; gap: 10px; padding: 14px 0; border-bottom: 1px solid var(--line); }
	.mr-n { font: 400 34px/0.9 var(--serif); color: var(--accent-text); font-variant-numeric: lining-nums; }
	.mr-t { display: flex; flex-direction: column; gap: 6px; font: 500 16.5px/1.25 var(--serif); }
	.mr-m { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }

	.tops { grid-area: tops; display: grid; grid-template-columns: repeat(4, 1fr); border-top: 1px solid var(--fg); }
	.top { padding: 18px 22px 0; border-left: 1px solid var(--line); animation: rise .8s var(--ease) both; animation-delay: calc(1s + var(--d) * 80ms); }
	.top:first-child { padding-left: 0; border-left: none; }
	.top:last-child { padding-right: 0; }
	.top h3 { font: 500 20px/1.18 var(--serif); margin-bottom: 10px; }
	.top-dek { font-size: 13.5px; line-height: 1.5; color: var(--fg2); margin-bottom: 10px; }

	/* ============================================================
	   THE CHAIN
	   ============================================================ */
	.chainband { background: var(--bg2); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: 52px 0 48px; transition: background-color .4s ease; scroll-margin-top: 70px; }
	.chain-data { display: grid; grid-template-columns: minmax(0, 1fr) 320px; gap: 28px; margin-top: 36px; padding-top: 32px; border-top: 1px solid var(--line); align-items: stretch; }
	.chain-side { display: flex; flex-direction: column; gap: 22px; justify-content: space-between; }
	.hv { display: flex; flex-direction: column; gap: 10px; }
	.hv-n { font: 500 38px/1 var(--mono); letter-spacing: -0.04em; font-variant-numeric: tabular-nums; }
	.hv-n small { font-size: 12px; color: var(--muted); letter-spacing: 0; }
	.hv-bar { height: 7px; border-radius: 99px; background: var(--chip); overflow: hidden; }
	.hv-bar i { display: block; height: 100%; background: linear-gradient(90deg, color-mix(in srgb, var(--accent) 40%, transparent), var(--accent)); border-radius: inherit; }
	.hv-meta { display: flex; justify-content: space-between; font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.chain-stats { margin: 0; display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--line); }
	.chain-stats div { padding: 14px 0; border-bottom: 1px solid var(--line); display: flex; flex-direction: column; gap: 7px; }
	.chain-stats div:nth-child(odd) { border-right: 1px solid var(--line); padding-right: 14px; }
	.chain-stats div:nth-child(even) { padding-left: 16px; }
	.chain-stats dt { font: 500 10.5px/1 var(--mono); color: var(--muted); text-transform: uppercase; letter-spacing: .08em; }
	.chain-stats dd { margin: 0; font: 500 22px/1 var(--mono); letter-spacing: -0.03em; font-variant-numeric: tabular-nums; }
	.chain-stats dd small { font-size: 11px; color: var(--muted); letter-spacing: 0; }
	.chain-cta { display: flex; align-items: center; justify-content: space-between; gap: 24px 40px; flex-wrap: wrap; margin-top: 32px; padding: 26px 30px; border-radius: 12px; border: 1px solid var(--line2); background: linear-gradient(120deg, color-mix(in srgb, var(--accent) 14%, var(--card)), var(--card) 55%); }
	.chain-cta p { display: flex; flex-direction: column; gap: 8px; }
	.chain-cta b { font: 500 clamp(24px, 2.4vw, 34px)/1.05 var(--serif); letter-spacing: -0.02em; }
	.chain-cta p span { font-size: 14.5px; color: var(--fg2); }

	/* ============================================================
	   LATEST + SIDE
	   ============================================================ */
	.latest { display: grid; grid-template-columns: 1fr 340px; gap: 44px; padding-top: 64px; padding-bottom: 80px; }
	.riv, .side, .lead, .rail, .tops, .lead-text { min-width: 0; }
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--fg); padding-bottom: 12px; }
	.sec-head h2 { font: 500 clamp(34px, 3.4vw, 48px)/1 var(--serif); letter-spacing: -0.02em; }
	.upd { font: 500 11px/1 var(--mono); color: var(--muted); }
	.filters { display: flex; gap: 6px; padding: 14px 0; border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; }
	.filters button { background: none; border: 1px solid transparent; color: var(--fg2); padding: 8px 13px; border-radius: 999px; font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; cursor: pointer; white-space: nowrap; transition: color .2s, background-color .2s, border-color .2s; }
	.filters button:hover { color: var(--fg); border-color: var(--line2); }
	.filters button.on { background: var(--fg); color: var(--bg); }
	.ri a { display: grid; grid-template-columns: 64px 1fr; gap: 20px; padding: 22px 0; border-bottom: 1px solid var(--line); }
	.ri a.has-img { grid-template-columns: 64px 1fr 120px; }
	.ri-time { font: 500 12px/1.6 var(--mono); color: var(--muted); font-variant-numeric: tabular-nums; }
	.ri .kick { margin-bottom: 8px; }
	.ri h3 { font: 500 clamp(21px, 1.8vw, 25px)/1.18 var(--serif); margin-bottom: 8px; }
	.ri-dek { font-size: 14.5px; line-height: 1.5; color: var(--fg2); margin-bottom: 10px; max-width: 62ch; }
	.ri-img { aspect-ratio: 3 / 4; overflow: hidden; border-radius: 3px; background: #fff; box-shadow: 0 14px 30px -18px rgba(0,0,0,.7); }
	.ri-img img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.32); transition: transform .6s var(--ease); display: block; }
	.ri a:hover .ri-img img { transform: scale(1.4); }
	.more-btn { margin-top: 20px; width: 100%; display: flex; justify-content: center; gap: 10px; padding: 15px; background: none; border: 1px solid var(--line2); border-radius: 999px; color: var(--fg); font: 700 12px/1 var(--sans); letter-spacing: .06em; text-transform: uppercase; cursor: pointer; transition: border-color .2s, background-color .2s; }
	.more-btn:hover { border-color: var(--accent); background: var(--chip); }

	.side-in { position: sticky; top: 78px; display: flex; flex-direction: column; gap: 20px; }
	.mkt { width: 100%; border-collapse: collapse; }
	.mkt tr + tr { border-top: 1px solid var(--line); }
	.mkt th { text-align: left; padding: 10px 0; font-weight: 400; display: flex; flex-direction: column; gap: 3px; }
	.mkt th b { font: 700 12px/1 var(--mono); }
	.mkt th span { font-size: 11px; color: var(--muted); }
	.mkt td { text-align: right; font-size: 12.5px; font-variant-numeric: tabular-nums; padding: 10px 0 10px 8px; }
	.mkt .chg { color: var(--up); font-weight: 600; width: 62px; }
	.mkt .chg.neg { color: var(--down); }
	.tv-mini { display: flex; flex-direction: column; gap: 14px; background: linear-gradient(160deg, color-mix(in srgb, var(--down) 12%, var(--card)), var(--card) 60%); transition: border-color .2s, background-color .4s ease; }
	.tv-mini:hover { border-color: var(--accent); }
	.tv-mini-h { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
	.tv-mini p { font: 400 17px/1.35 var(--serif); color: var(--fg); }
	.tv-mini p b { font-weight: 500; font-style: italic; }
	.tv-mini .btn-sub svg { width: 13px; height: 13px; fill: currentColor; }

	/* ============================================================
	   BMTV — always a dark studio, even on Paper
	   ============================================================ */
	.tv { background: #070708; color: #f3eee5; padding: 80px 0; --fg: #f3eee5; --fg2: #b8b3aa; --muted: #8a867f; --line: #222226; --line2: #333338; --accent-text: #f7931a; --chip: rgba(255,255,255,.06); }
	.tv-grid { display: grid; grid-template-columns: 1.35fr 1fr; gap: 56px; align-items: center; }
	.player { position: relative; aspect-ratio: 16 / 10; border-radius: 10px; overflow: hidden; display: block; isolation: isolate; box-shadow: 0 40px 100px -40px rgba(247,147,26,.25); }
	.player img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: center 22%; transition: transform 1.2s var(--ease); z-index: -2; }
	.player:hover img { transform: scale(1.04); }
	.pl-scrim { position: absolute; inset: 0; z-index: -1; background: linear-gradient(0deg, rgba(5,5,6,.95) 0%, rgba(5,5,6,.4) 40%, rgba(5,5,6,.15) 70%, rgba(5,5,6,.5) 100%); }
	.pl-top { position: absolute; top: 18px; left: 20px; right: 20px; display: flex; justify-content: space-between; font-size: 11px; color: #d8d3ca; }
	.onair-tag { display: inline-flex; align-items: center; gap: 7px; background: rgba(255,90,77,.14); color: #ff6b5f; border: 1px solid rgba(255,90,77,.35); padding: 6px 10px; border-radius: 99px; font: 700 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; }
	.onair-tag.sm { padding: 4px 8px; font-size: 9px; }
	.onair-tag i { background: #ff5a4d; }
	.pl-play { position: absolute; top: 45%; left: 50%; width: 76px; height: 76px; margin: -38px 0 0 -38px; border-radius: 50%; display: grid; place-items: center; background: #f7931a; transition: transform .35s cubic-bezier(.3,1.5,.5,1); }
	.pl-play svg { width: 28px; height: 28px; fill: #1a1206; margin-left: 4px; }
	.player:hover .pl-play { transform: scale(1.1); }
	.pl-play::after { content: ''; position: absolute; inset: -10px; border-radius: 50%; border: 1px solid rgba(247,147,26,.5); animation: ring 2.4s ease-out infinite; }
	@keyframes ring { from { transform: scale(.85); opacity: 1; } to { transform: scale(1.35); opacity: 0; } }
	.pl-bot { position: absolute; left: 24px; right: 24px; bottom: 22px; display: flex; flex-direction: column; gap: 10px; font-size: 11px; }
	.pl-title { font: 500 clamp(30px, 3vw, 44px)/1 var(--serif); }
	.pl-prog { height: 3px; background: rgba(255,255,255,.16); border-radius: 3px; overflow: hidden; }
	.pl-prog i { display: block; height: 100%; width: 38%; background: #ff5a4d; }
	.tv-side h2 { font: 500 clamp(32px, 3.2vw, 46px)/1.05 var(--serif); margin-bottom: 18px; }
	.tv-side > p { color: var(--fg2); font-size: 15.5px; line-height: 1.6; margin-bottom: 28px; max-width: 46ch; }
	.sched { border-top: 1px solid var(--line); }
	.sched li { display: grid; grid-template-columns: 82px 1fr auto; gap: 16px; align-items: center; padding: 15px 0; border-bottom: 1px solid var(--line); font-size: 11.5px; color: var(--muted); }
	.sched-t { display: flex; flex-direction: column; gap: 3px; }
	.sched-t b { font: 500 19px/1.1 var(--serif); color: var(--fg); }
	.sched-t span { font-size: 12.5px; color: var(--fg2); }
	.sched li.now .mono { color: #ff6b5f; }

	/* ============================================================
	   OPINION
	   ============================================================ */
	.voices { padding-top: 80px; padding-bottom: 72px; }
	.v-grid { display: grid; grid-template-columns: repeat(3, 1fr); }
	.voice { padding: 30px 32px 0; border-left: 1px solid var(--line); }
	.voice:first-child { padding-left: 0; border-left: none; }
	.voice:last-child { padding-right: 0; }
	.voice a { display: flex; flex-direction: column; height: 100%; }
	.q { font: 400 96px/0.5 var(--serif); color: var(--accent); height: 40px; display: block; transition: transform .5s var(--ease); transform-origin: left top; }
	.voice a:hover .q { transform: scale(1.12) rotate(-4deg); }
	blockquote { font: italic 400 clamp(22px, 1.9vw, 27px)/1.25 var(--serif); margin-bottom: 24px; flex: 1; text-wrap: pretty; }
	.voice h3 { font: 600 14px/1.35 var(--sans); letter-spacing: -0.005em; margin-bottom: 8px; }
	.voice .meta b { color: var(--fg); font-weight: 600; }

	/* ============================================================
	   SECTION FRONTS
	   ============================================================ */
	.fronts { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; padding-bottom: 88px; }
	.fr { padding: 0 26px; border-left: 1px solid var(--line); display: flex; flex-direction: column; }
	.fr:first-child { padding-left: 0; border-left: none; }
	.fr:last-child { padding-right: 0; }
	.fr-h { border-top: 3px solid var(--fg); padding-top: 14px; margin-bottom: 8px; display: flex; flex-direction: column; gap: 6px; }
	.fr-h h2 { font: 500 30px/1 var(--serif); }
	.fr-h .mono { font-size: 10.5px; }
	.fr ul { flex: 1; }
	.fr li a { display: flex; flex-direction: column; gap: 6px; padding: 14px 0; border-bottom: 1px solid var(--line); font: 500 17px/1.25 var(--serif); }
	.fr li.first a { font-size: 21px; }
	.fr .more { margin-top: 16px; }

	/* ============================================================
	   EVENT
	   ============================================================ */
	.event { padding: 72px 0 80px; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); overflow: hidden; }
	.ev-word {
		font: 500 clamp(80px, 25.5vw, 390px)/0.8 var(--serif); letter-spacing: -0.05em; margin: 14px 0 30px -0.05em; white-space: nowrap;
		background: linear-gradient(180deg, rgba(255,214,160,.42) 0%, rgba(247,147,26,.28) 55%, rgba(247,147,26,.62) 100%), var(--img) center 45% / cover;
		-webkit-background-clip: text; background-clip: text; color: transparent;
		filter: saturate(1.2) contrast(1.1);
		padding-bottom: .06em;
	}
	@supports not ((background-clip: text) or (-webkit-background-clip: text)) { .ev-word { color: var(--fg); background: none; } }
	.ev-row { display: grid; grid-template-columns: 1fr auto auto; gap: 48px; align-items: center; border-top: 1px solid var(--line); padding-top: 26px; }
	.ev-when { display: flex; flex-direction: column; gap: 6px; }
	.ev-when b { font: 500 26px/1 var(--serif); }
	.ev-when span { font: 500 12px/1 var(--mono); color: var(--muted); }
	.ev-count { display: flex; gap: 22px; }
	.ev-count div { display: flex; flex-direction: column; gap: 6px; align-items: center; min-width: 52px; }
	.ev-count b { font: 500 36px/1 var(--mono); letter-spacing: -0.05em; font-variant-numeric: tabular-nums; }
	.ev-count span { font: 700 9.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }

	/* ============================================================
	   ARCHIVE — scroll-linked cover drift
	   ============================================================ */
	.archive { padding: 88px 0 72px; overflow: hidden; --ap: .5; }
	.ar-head { display: grid; grid-template-columns: 1fr 1fr; gap: 48px; align-items: end; margin-bottom: 48px; }
	.ar-head h2 { font: 500 clamp(44px, 5.4vw, 84px)/0.95 var(--serif); letter-spacing: -0.03em; margin-top: 14px; }
	.ar-copy p { color: var(--fg2); font-size: 15.5px; line-height: 1.6; margin-bottom: 22px; max-width: 48ch; }
	.ar-cta { display: flex; gap: 12px; flex-wrap: wrap; }
	.ar-cta .btn-sub { padding: 13px 22px; }
	.ar-rows { display: flex; flex-direction: column; gap: 18px; }
	.archive { --vel: 0; }
	.ar-row { display: flex; gap: 18px; width: max-content; transform: translateX(calc(-6% - var(--ap) * 22%)) skewX(calc(var(--vel) * -7deg)); will-change: transform; }
	.ar-row.rev { transform: translateX(calc(-28% + var(--ap) * 22%)) skewX(calc(var(--vel) * -7deg)); }
	.cov { position: relative; width: clamp(170px, 17vw, 240px); aspect-ratio: 3 / 4; border-radius: 4px; overflow: hidden; background: #fff; flex-shrink: 0; box-shadow: 0 24px 50px -28px rgba(0,0,0,.7); }
	.cov img { width: 100%; height: 100%; object-fit: cover; transform: scale(1.32); transition: transform .7s var(--ease); display: block; }
	.cov span { position: absolute; left: 0; right: 0; bottom: 0; padding: 26px 12px 10px; font: 700 10px/1.2 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: #fff; background: linear-gradient(transparent, rgba(0,0,0,.8)); opacity: 0; transform: translateY(6px); transition: opacity .3s, transform .3s var(--ease); }
	.cov:hover img { transform: scale(1.4); }
	.cov:hover span, .cov:focus-visible span { opacity: 1; transform: none; }

	/* ============================================================
	   NEWSLETTER
	   ============================================================ */
	.brief { display: grid; grid-template-columns: 1.1fr 1fr; gap: 64px; align-items: center; padding-top: 88px; padding-bottom: 96px; border-top: 1px solid var(--line); }
	.brief-copy h2 { font: 500 clamp(40px, 4.6vw, 68px)/0.98 var(--serif); letter-spacing: -0.03em; margin: 16px 0 18px; }
	.brief-copy > p:not(.eyebrow):not(.subbed):not(.dim) { color: var(--fg2); font-size: 16px; line-height: 1.6; margin-bottom: 26px; max-width: 46ch; }
	.nl-form { display: flex; gap: 8px; max-width: 500px; padding: 6px; border: 1px solid var(--line2); border-radius: 999px; background: var(--card); margin-bottom: 14px; transition: border-color .2s; }
	.nl-form:focus-within { border-color: var(--accent); }
	.nl-form input { flex: 1; min-width: 0; background: none; border: none; outline: none; color: var(--fg); font: 400 15px/1 var(--sans); padding: 0 14px; }
	.nl-form .btn-sub { padding: 13px 20px; }
	.subbed { font: 400 22px/1.3 var(--serif); color: var(--accent-text); margin-bottom: 14px; }
	.mail { background: var(--card); border: 1px solid var(--line); border-radius: 12px; overflow: hidden; transform: rotate(1.5deg); box-shadow: 0 50px 100px -50px rgba(0,0,0,.7); transition: transform .6s var(--ease); }
	.mail:hover { transform: rotate(0) translateY(-4px); }
	.mail-bar { display: flex; align-items: center; gap: 6px; padding: 11px 14px; border-bottom: 1px solid var(--line); font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.mail-bar i { width: 9px; height: 9px; border-radius: 50%; background: var(--line2); }
	.mail-bar span { margin-left: 10px; }
	.mail-body { padding: 26px 28px 30px; }
	.mail-logo :global(svg) { width: 150px; height: auto; color: var(--fg); margin-bottom: 20px; }
	.mail-k { font: italic 400 22px/1.2 var(--serif); margin-bottom: 8px; }
	.mail-px { font: 500 13px/1 var(--mono); color: var(--fg2); margin-bottom: 18px; padding-bottom: 18px; border-bottom: 1px solid var(--line); }
	.mail-px b { color: var(--fg); }
	.mail-px em { font-family: var(--mono); font-style: normal; color: var(--up); }
	.mail ol { counter-reset: m; display: flex; flex-direction: column; gap: 12px; }
	.mail li { counter-increment: m; display: grid; grid-template-columns: 22px 1fr; font: 500 16px/1.3 var(--serif); }
	.mail li::before { content: counter(m) '.'; font: 600 12px/1.6 var(--mono); color: var(--accent-text); }

	/* ============================================================
	   FOOTER
	   ============================================================ */
	.foot { border-top: 1px solid var(--line); padding: 64px 0 28px; background: var(--bg2); transition: background-color .4s ease; }
	.foot-cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 32px; }
	.fc { display: flex; flex-direction: column; gap: 11px; }
	.fc h2 { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 6px; }
	.fc a { font-size: 14px; color: var(--fg2); width: fit-content; transition: color .2s; }
	.fc a:hover { color: var(--fg); }
	.foot-mark { margin: 72px 0 26px; }
	.foot-mark :global(svg) { width: 100%; height: auto; color: var(--fg); opacity: .94; }
	.foot-bot { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 10px; border-top: 1px solid var(--line); padding-top: 20px; font-size: 11.5px; color: var(--muted); }

	/* live arrivals, flash, new badges */
	.queued { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; margin-top: 14px; padding: 12px; border-radius: 999px; border: none; background: var(--accent); color: var(--on-accent); font: 700 12px/1 var(--sans); letter-spacing: .04em; cursor: pointer; box-shadow: 0 14px 34px -16px var(--accent); animation: drop .5s cubic-bezier(.2,1.4,.4,1); }
	.queued i { width: 7px; height: 7px; border-radius: 50%; background: var(--on-accent); animation: blink 1.2s ease-in-out infinite; }
	@keyframes drop { from { transform: translateY(-10px); opacity: 0; } }
	.new-dot { display: inline-flex; align-items: center; gap: 6px; color: var(--up); font: 700 10px/1 var(--sans); letter-spacing: .14em; }
	.new-dot::before { content: ''; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
	.tag.brk { background: var(--down); color: #fff; }
	.ri { position: relative; }
	.ri::before { content: ''; position: absolute; left: -16px; top: 22px; bottom: 22px; width: 2px; background: var(--accent); transform: scaleY(0); transform-origin: top; transition: transform .35s var(--ease); }
	.ri:has(> a:hover)::before, .ri:has(> a:focus-visible)::before { transform: scaleY(1); }
	.ri > a:focus-visible { outline: none; }
	.ri.flash > a { animation: flash 2.2s ease-out; }
	@keyframes flash { 0%, 30% { background: color-mix(in srgb, var(--accent) 16%, transparent); } 100% { background: transparent; } }

	/* lazy images ease in instead of popping */
	.bm.js img.fi { opacity: 0; transition: opacity .7s ease, transform .7s var(--ease); }
	.bm.js img.fi:global(.loaded) { opacity: 1; }

	/* ============================================================
	   SCROLL REVEAL (only when JS is live)
	   ============================================================ */
	.bm.js :global([data-reveal]) { opacity: 0; transform: translateY(28px); transition: opacity .9s var(--ease), transform .9s var(--ease); }
	.bm.js :global([data-reveal].in) { opacity: 1; transform: none; }

	/* ============================================================
	   RESPONSIVE
	   ============================================================ */
	@media (max-width: 1240px) {
		.util-tape .tk:nth-child(n+3) { display: none; }
		.bar-in { flex-wrap: wrap; row-gap: 4px; padding-bottom: 0; }
		.bar-nav { order: 3; flex-basis: 100%; gap: 18px; padding: 2px 0 8px; mask-image: linear-gradient(90deg, #000 88%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); }
		.bar-r { margin-left: auto; }
		.tops { grid-template-columns: 1fr 1fr; row-gap: 26px; }
		.top:nth-child(3) { padding-left: 0; border-left: none; }
		.top { padding-bottom: 4px; }
	}
	@media (max-width: 1080px) {
		.front { grid-template-columns: 1fr; grid-template-areas: 'lead' 'rail' 'tops'; }
		.rail { border-left: none; padding-left: 0; margin-left: 0; display: grid; grid-template-columns: 1fr 1fr; gap: 32px; align-items: start; }
		.latest { grid-template-columns: 1fr; }
		.side-in { position: static; display: grid; grid-template-columns: 1fr 1fr; align-items: start; }
		.util-tape .tk:nth-child(n+2), .util-link { display: none; }
		.lead-img { aspect-ratio: 1; }
		.tv-grid { grid-template-columns: 1fr; gap: 36px; }
		.chain-data { grid-template-columns: 1fr; }
		.chain-side { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; align-items: start; }
		.fronts { grid-template-columns: 1fr 1fr; row-gap: 44px; }
		.fr:nth-child(3) { padding-left: 0; border-left: none; }
		.ev-row { grid-template-columns: 1fr auto; }
		.ev-row .btn-sub { grid-column: 1 / -1; justify-self: start; }
		.brief { grid-template-columns: 1fr; gap: 48px; }
		.mail { max-width: 520px; }
	}
	@media (max-width: 900px) {
		.mast { grid-template-columns: 1fr; }
		.mast-flank { display: none; }
	}
	@media (max-width: 760px) {
		.bm { --gut: 18px; }
		.util { gap: 12px; padding-top: 10px; padding-bottom: 10px; }
		.util-tape, .hide-s { display: none; }
		.show-s { display: inline; }
		.util-r { gap: 4px; }
		.search-pill span { display: none; }
		.mast { grid-template-columns: 1fr; padding: 26px var(--gut) 20px; }
		.mast-flank { display: none; }
		.mast-logo :global(svg) { width: min(86vw, 420px); }
		.secnav-in { justify-content: flex-start; mask-image: linear-gradient(90deg, #000 85%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); }
		.front { padding-top: 22px; row-gap: 32px; }
		.lead { grid-template-columns: 1fr; row-gap: 20px; }
		.lead-fig { grid-column: 1; grid-row: 1; }
		.lead-text { grid-row: 2; }
		.lead-rel { grid-row: 3; }
		.lead-img { aspect-ratio: 4 / 3; }
		.lead-h { font-size: clamp(34px, 9.4vw, 46px); }
		.lead-dek { font-size: 17px; }
		.rail { grid-template-columns: 1fr; }
		.chainband { padding: 36px 0; }
		.chain-side { grid-template-columns: 1fr; }
		.mk { padding: 18px; --pc-h: 170px; }
		.chain-cta { padding: 22px 20px; }
		.chain-cta .btn-sub { width: 100%; }
		.tops { grid-template-columns: 1fr; }
		.tops { row-gap: 0; }
		.top, .top:nth-child(3) { padding: 16px 0; border-left: none; border-bottom: 1px solid var(--line); }
		.top-dek { display: none; }
		.ri a, .ri a.has-img { grid-template-columns: 1fr; gap: 6px; padding: 18px 0; }
		.ri a.has-img { grid-template-columns: 1fr 88px; }
		.ri a.has-img .ri-time { grid-column: 1 / -1; }
		.ri-time { font-size: 11px; }
		.ri-dek { display: none; }
		.side-in { grid-template-columns: 1fr; }
		.tv { padding: 56px 0; }
		.pl-play { width: 56px; height: 56px; margin: -28px 0 0 -28px; top: 36%; }
		.pl-bot .eyebrow { display: none; }
		.player { aspect-ratio: 1 / 1; }
		.v-grid { grid-template-columns: 1fr; }
		.voice, .voice:first-child { padding: 26px 0; border-left: none; border-bottom: 1px solid var(--line); }
		.fronts { grid-template-columns: 1fr; }
		.fr, .fr:nth-child(3) { padding: 0; border-left: none; }
		.ev-row { grid-template-columns: 1fr; gap: 24px; }
		.ev-count { gap: 14px; }
		.ev-count b { font-size: 30px; }
		.ar-head { grid-template-columns: 1fr; gap: 20px; }
		.foot-cols { grid-template-columns: 1fr 1fr; }
		.bar-px { display: none; }
		.nl-form { flex-direction: column; border-radius: 14px; }
		.nl-form input { padding: 12px; }
	}

	@media (prefers-reduced-motion: reduce) {
		.bm *, .bm *::before, .bm *::after { animation: none !important; }
		.bm.js :global([data-reveal]) { opacity: 1; transform: none; transition: none; }
		.mast-logo, .ar-row, .ar-row.rev { transform: none; opacity: 1; }
		.u { transition: none; }
	}
</style>
