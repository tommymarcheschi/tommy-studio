<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the frame around a deeper page.
	   Every page below the homepage, the store's included, shares this
	   frame: the concept-demo banner, utility strip, masthead, the one
	   section nav (Shop is a section like the others) and footer. Store
	   pages add a store bar under it (categories, search, the bag) that
	   stays at the top as you scroll, so you always know you're in the
	   shop. Plus
	   the theme tokens (Ink default, Paper optional) and the handful
	   of shared classes (.wrap, .eyebrow, .btn-sub, .btn-ghost, .u,
	   .plate) the pages inside it use.
	   Like the homepage it has the load-in (logo wipe, rule drawing
	   out), a compact bar once the masthead has scrolled away, and
	   on the magazine side the ⌘K / "/" search. A page that marks an
	   element with data-read gets a reading-progress line.
	   ============================================================ */
	import { onMount, type Snippet } from 'svelte';
	import '$lib/bm/tokens.css';
	import { THEME_BOOT, restoreTheme, saveTheme, themeWipe } from '$lib/bm/theme';
	import BmLogo from './BmLogo.svelte';
	import BmFooter from './BmFooter.svelte';
	import AdMapBar from './AdMapBar.svelte';
	import SignInNote from './SignInNote.svelte';
	import { pct } from './snapshot';
	import SearchPalette from './SearchPalette.svelte';
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import { navSections, type Story } from './data';
	import { getLive } from './live.svelte';
	import { demo, STORE_PATH, SUBSCRIBE_HREF } from '$lib/data/bm-store';
	import { articleHref, sectionHref } from '$lib/data/bm-articles';

	let {
		kind,
		note,
		on = '',
		bag,
		compact = true,
		children
	}: {
		kind: 'magazine' | 'store';
		/** what the concept-demo banner says about this page */
		note: string;
		/** the nav entry this page belongs to: the article's section, or on a store page its category */
		on?: string;
		/** the store's bag button, at the right of the store bar */
		bag?: Snippet;
		/** the compact bar once the masthead scrolls away; off for a page with a sticky nav of its own (Bitcoin's anatomy's chapters) */
		compact?: boolean;
		children: Snippet;
	} = $props();

	const MAG = '/bitcoin-magazine-demo';
	const liveFig = getLive();
	const tip = $derived(liveFig.tip);
	const fmt = (n: number) => Math.round(n).toLocaleString('en-US');
	// "Sign in" explains itself, as on the homepage: accounts are part of the backend, not this demo
	let signIn = $state(false);

	// one nav for the whole site; on a store page "Shop" is the section you're in
	const nav = navSections.map((s) => ({ label: s, key: s, href: sectionHref(s) }));
	const navOn = $derived(kind === 'store' ? 'Shop' : on);

	// the store bar: its shelves, from the records, so a new category shows up without a code change
	const storeLabel: Record<string, string> = { Prints: 'Prints & Art' };
	const shelves = [
		{ label: 'All products', key: 'All', href: `${STORE_PATH}?cat=All` },
		...[...new Set(demo.catalog.map((p) => p.cat))].map((c) => ({ label: storeLabel[c] ?? c, key: c, href: `${STORE_PATH}?cat=${encodeURIComponent(c)}` })),
		{ label: 'The Vault', key: 'Vault', href: `${STORE_PATH}#collect` }
	];

	// ---------- search (magazine side): ⌘K or "/" ----------
	let searchOpen = $state(false);
	const pick = (st: Story) => goto(articleHref(st.title));
	function onKey(e: KeyboardEvent) {
		if (kind !== 'magazine') return;
		const t = e.target as HTMLElement;
		const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
		if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
			e.preventDefault();
			searchOpen = true;
		}
	}

	// ---------- scroll: compact bar + reading progress ----------
	let root = $state<HTMLElement | null>(null);
	let navEl = $state<HTMLElement | null>(null);
	let barShow = $state(false);
	let reading = $state(false); // the page has something to measure progress through

	// ---------- theme (shared with the homepage and the store) ----------
	let theme = $state<'ink' | 'paper'>('ink');
	let reduced = false;
	function applyTheme() {
		theme = theme === 'ink' ? 'paper' : 'ink';
		saveTheme(theme);
	}
	const toggleTheme = (e: MouseEvent) => themeWipe(e, reduced, applyTheme);
	onMount(() => {
		const stored = restoreTheme();
		if (stored) theme = stored;
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

		let raf = 0;
		const update = () => {
			raf = 0;
			if (navEl) barShow = navEl.getBoundingClientRect().bottom < 0;
			// progress through the element the page marked, from its top reaching the
			// top of the window to its bottom reaching the bottom
			const el = root?.querySelector<HTMLElement>('[data-read]');
			reading = !!el;
			if (el && root) {
				const r = el.getBoundingClientRect();
				const span = Math.max(1, r.height - innerHeight);
				root.style.setProperty('--read', String(Math.min(1, Math.max(0, -r.top / span))));
			}
		};
		const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onScroll, { passive: true });
		update();
		// the page inside can change without the frame remounting (article → article)
		const mo = new MutationObserver(onScroll);
		if (root) mo.observe(root, { childList: true, subtree: true });
		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onScroll);
			cancelAnimationFrame(raf);
			mo.disconnect();
		};
	});
</script>

<svelte:head>
	<meta name="theme-color" content={theme === 'paper' ? '#f2ede3' : '#0c0c0d'} />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
	<!-- apply the remembered theme before first paint (no flash) -->
	{@html THEME_BOOT}
</svelte:head>

<svelte:window onkeydown={onKey} />

{#snippet searchIcon()}
	<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
{/snippet}

<div class="bm" bind:this={root}>
	<a class="skip" href="#main">Skip to content</a>
	{#if kind === 'magazine'}<SearchPalette bind:open={searchOpen} onpick={pick} />{/if}
	{#if reading}<div class="read" aria-hidden="true"><i></i></div>{/if}

	<!-- ================= COMPACT BAR (after the masthead leaves; store pages keep the store bar instead) ================= -->
	{#if kind === 'magazine' && compact}
		<div class="bar" class:show={barShow} aria-hidden={!barShow} inert={!barShow}>
			<div class="bar-in">
				<a class="bar-logo" href={MAG} aria-label="Bitcoin Magazine — front page"><BmLogo label="" /></a>
				<nav class="bar-nav" aria-label="Sections (compact)">
					{#each nav as n}<a href={n.href} class:on={navOn === n.key} class:shop={n.key === 'Shop'}>{n.label}</a>{/each}
				</nav>
				<div class="bar-r">
					<span class="bar-px hide-s"><i>BTC</i> ${fmt(liveFig.price)}</span>
					<button class="icon-btn" onclick={() => (searchOpen = true)} aria-label="Search (⌘K)">{@render searchIcon()}</button>
					<a class="btn-sub" href={SUBSCRIBE_HREF}>Subscribe</a>
				</div>
			</div>
		</div>
	{/if}

	<p class="demo"><b>Concept demo</b><span>{note}</span></p>

	<!-- ================= UTILITY STRIP ================= -->
	<div class="util" id="top">
		<div class="util-l">
			<a class="back" href={MAG}>
				<span aria-hidden="true">←</span>
				<span>Front page</span>
			</a>
			<span class="sep hide-s"></span>
			<span class="hide-s">Block <b>{tip.toLocaleString('en-US')}</b></span>
		</div>
		{#if kind === 'store'}
			<div class="util-tape hide-s" aria-label="Store information">
				<span><i>Shipping</i> Free &amp; tracked over $100</span>
				<span><i>Pay in</i> ₿ · ⚡ · Card</span>
			</div>
		{:else}
			<!-- the same market tape as the homepage's, so the strip reads the same on every page -->
			<div class="util-tape hide-s" aria-label="Market snapshot">
				<span><i>BTC</i> ${fmt(liveFig.price)} <em class:neg={liveFig.change24 < 0}>{pct(liveFig.change24)}</em></span>
				<span class="hide-m"><i>Sats/$</i> {fmt(liveFig.satsPerDollar)}</span>
				<span class="hide-m"><i>Fees</i> {liveFig.fee} sat/vB</span>
			</div>
		{/if}
		<div class="util-r">
			{#if kind === 'magazine'}
				<button class="search-pill" onclick={() => (searchOpen = true)} aria-label="Search (⌘K)">
					{@render searchIcon()}<span>Search</span><kbd class="hide-s">⌘K</kbd>
				</button>
			{/if}
			<button class="theme-btn" onclick={toggleTheme} aria-pressed={theme === 'paper'} aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'} theme">
				<span class="tg" aria-hidden="true"><i></i></span>
				<span class="hide-s">{theme === 'ink' ? 'Ink' : 'Paper'}</span>
			</button>
			<button class="util-link hide-s" type="button" onclick={() => (signIn = true)}>Sign in</button>
		</div>
	</div>

	<!-- ================= MASTHEAD ================= -->
	<header class="mast">
		<a class="mast-logo" href={MAG} aria-label="Bitcoin Magazine — front page">
			<BmLogo label="" />
		</a>
	</header>

	<nav class="secnav" aria-label="Sections" bind:this={navEl}>
		<div class="secnav-in">
			{#each nav as n}
				<a href={n.href} class:on={navOn === n.key} class:shop={n.key === 'Shop'} aria-current={navOn === n.key ? 'true' : undefined}>{n.label}</a>
			{/each}
		</div>
	</nav>

	<!-- ================= STORE BAR (store pages): where you are, the shelves, search, the bag ================= -->
	{#if kind === 'store'}
		<div class="sbar" class:stuck={barShow}>
			<div class="sbar-in">
				<a class="sbar-home" href={STORE_PATH} aria-label="The Bitcoin Magazine shop: all products">
					<span class="sbar-logo" aria-hidden="true"><BmLogo label="" /></span>
					<svg class="sbar-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8h13l-1 12h-11z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
					<span>Shop</span>
				</a>
				<nav class="sbar-nav" aria-label="Store categories">
					{#each shelves as c}
						<a href={c.href} data-sveltekit-noscroll class:on={on === c.key} aria-current={on === c.key ? 'true' : undefined}>{c.label}</a>
					{/each}
				</nav>
				<div class="sbar-r">
					<form class="sbar-search" action={STORE_PATH} method="get" role="search" data-sveltekit-noscroll>
						<label for="store-q">{@render searchIcon()}<span class="sr">Search the store</span></label>
						<input id="store-q" name="q" type="search" placeholder="Search the store" autocomplete="off" value={page.url.searchParams.get('q') ?? ''} />
					</form>
					<a class="sbar-help hide-s" href="{STORE_PATH}/help">Help</a>
					{@render bag?.()}
				</div>
			</div>
		</div>
	{/if}

	<main id="main">
		{@render children()}
	</main>

	<BmFooter {theme} home={MAG} admin={kind === 'store' ? `${STORE_PATH}/admin` : ''} ontheme={toggleTheme} />
	<SignInNote bind:open={signIn} />
	<AdMapBar />
</div>

<style>
	/* tokens, Ink / Paper and the theme wipe: tokens.css (shared with the homepage and the store) */
	:global(html:has(.bm)) { scroll-padding-top: 80px; }

	/* ---------- shared by the pages rendered inside ---------- */
	:global(.bm :where(*)) { box-sizing: border-box; }
	:global(:where(.bm) ::selection) { background: var(--accent); color: #1a1206; }
	:global(.bm :where(a)) { color: inherit; text-decoration: none; }
	:global(:where(.bm) :focus-visible) { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 3px; }
	:global(.bm :where(h1, h2, h3, p, figure, ul, ol)) { margin: 0; }
	:global(.bm :where(ul, ol)) { list-style: none; padding: 0; }
	:global(.bm :where(h1, h2, h3)) { font-family: var(--serif); font-weight: 500; letter-spacing: -0.012em; }
	:global(.bm :where(button)) { font-family: inherit; color: inherit; }
	:global(:where(.bm) .sr) { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
	:global(:where(.bm) .mono) { font-family: var(--mono); }
	:global(:where(.bm) .wrap) { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	:global(:where(.bm) .eyebrow) { font: 700 10.5px/1.3 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); }
	:global(:where(.bm) .u) { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .45s var(--ease); padding-bottom: 1px; }
	:global(:where(.bm) a:hover .u), :global(:where(.bm) a:focus-visible .u) { background-size: 100% 1px; }
	:global(:where(.bm) .btn-sub) { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--accent); color: var(--on-accent); border: none; border-radius: 999px; padding: 9px 18px; font: 700 12.5px/1 var(--sans); letter-spacing: .02em; cursor: pointer; transition: transform .2s var(--ease), box-shadow .2s, filter .2s; white-space: nowrap; }
	:global(:where(.bm) .btn-sub:hover) { transform: translateY(-1px); box-shadow: 0 10px 26px -10px var(--accent); filter: brightness(1.06); }
	:global(:where(.bm) .btn-sub.big) { padding: 16px 28px; font-size: 14px; }
	:global(:where(.bm) .btn-sub.wide) { width: 100%; }
	:global(:where(.bm) .btn-sub[aria-disabled='true']) { opacity: .55; cursor: not-allowed; transform: none; box-shadow: none; filter: none; }
	:global(:where(.bm) .btn-ghost) { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 40px; padding: 0 20px; border-radius: 999px; border: 1px solid var(--line2); background: none; font: 700 12.5px/1 var(--sans); cursor: pointer; white-space: nowrap; transition: border-color .2s, color .2s; }
	:global(:where(.bm) .btn-ghost:hover) { border-color: var(--accent); color: var(--accent-text); }
	/* the plate: every product shot is a square on white, multiplied onto a cream card */
	:global(:where(.bm) .plate) { position: relative; display: block; aspect-ratio: 1; background: var(--plate); border-radius: 8px; overflow: hidden; transition: background-color .4s ease; }
	:global(:where(.bm) .plate img) { display: block; width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; transition: transform .7s var(--ease); }
	:global(:where(.bm) .sec-head) { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--fg); padding-bottom: 12px; }
	:global(:where(.bm) .sec-head h2) { font: 500 clamp(28px, 3vw, 40px)/1 var(--serif); letter-spacing: -0.02em; }
	:global(:where(.bm) .sec-head a) { font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--accent-text); white-space: nowrap; }

	.hide-s { display: initial; }
	.skip { position: fixed; top: 8px; left: 8px; z-index: 100; padding: 10px 14px; background: var(--accent); color: var(--on-accent) !important; font-weight: 700; border-radius: 6px; transform: translateY(-150%); transition: transform .2s; }
	.skip:focus { transform: none; }

	/* ---------- reading progress ---------- */
	.read { position: fixed; top: 0; left: 0; right: 0; z-index: 70; height: 3px; pointer-events: none; }
	.read i { display: block; height: 100%; background: var(--accent); transform-origin: 0 50%; transform: scaleX(var(--read, 0)); }

	/* ---------- compact bar ---------- */
	.bar { position: fixed; top: 0; left: 0; right: 0; z-index: 60; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(16px) saturate(150%); -webkit-backdrop-filter: blur(16px) saturate(150%); border-bottom: 1px solid var(--line); transform: translateY(-105%); transition: transform .45s var(--ease); }
	.bar.show { transform: none; }
	.bar-in { max-width: var(--max); margin: 0 auto; padding: 8px var(--gut); display: flex; align-items: center; gap: 28px; }
	.bar-logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; min-height: 40px; }
	.bar-logo :global(svg) { height: 26px; width: auto; color: var(--fg); }
	.bar-nav { display: flex; align-items: center; gap: 22px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
	.bar-nav::-webkit-scrollbar { display: none; }
	.bar-nav a { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 15px 0 14px; transition: color .2s; }
	.bar-nav a:hover { color: var(--fg); }
	.bar-nav a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
	.bar-r { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
	.icon-btn { display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s, color .2s; }
	.icon-btn:hover { border-color: var(--accent); color: var(--accent-text); }
	.icon-btn svg, .search-pill svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
	.search-pill { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; background: var(--chip); border: 1px solid var(--line); color: var(--fg2); border-radius: 999px; padding: 0 10px 0 14px; font: 500 12px/1 var(--sans); cursor: pointer; transition: border-color .2s, color .2s; }
	.search-pill:hover { border-color: var(--accent); color: var(--fg); }
	.search-pill kbd { font: 600 10px/1 var(--mono); padding: 3px 5px; border-radius: 4px; border: 1px solid var(--line); color: var(--muted); background: var(--bg); }

	/* ---------- concept-demo banner ---------- */
	.demo { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 10px; padding: 8px 16px; background: var(--accent); color: var(--on-accent); font: 500 11.5px/1.4 var(--sans); text-align: center; }
	.demo b { font-weight: 700; letter-spacing: .12em; text-transform: uppercase; font-size: 10.5px; line-height: 1.55; }

	/* ---------- utility strip ---------- */
	.util { max-width: var(--max); margin: 0 auto; padding: 8px var(--gut); display: flex; align-items: center; justify-content: space-between; gap: 16px; font: 500 11.5px/1 var(--mono); color: var(--fg2); border-bottom: 1px solid var(--line); }
	.util-l { display: flex; align-items: center; gap: 12px; white-space: nowrap; min-width: 0; }
	.util-l b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
	.back { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; color: var(--fg); font: 700 12px/1 var(--sans); transition: color .2s; }
	.back > span:first-child { transition: transform .3s var(--ease); }
	.back:hover { color: var(--accent-text); }
	.back:hover > span:first-child { transform: translateX(-3px); }
	.sep { width: 1px; height: 12px; background: var(--line2); }
	.util-r { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
	.theme-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; background: none; border: none; color: var(--fg2); font: 500 11.5px/1 var(--sans); cursor: pointer; padding: 0 4px; }
	.tg { position: relative; width: 30px; height: 17px; border-radius: 99px; background: var(--chip); border: 1px solid var(--line2); }
	.tg i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: var(--fg); transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
	.theme-btn[aria-pressed='true'] .tg i { transform: translateX(13px); background: var(--accent); }

	/* ---------- masthead + section nav ---------- */
	.mast { max-width: var(--max); margin: 0 auto; padding: 22px var(--gut) 18px; display: flex; justify-content: center; }
	.mast-logo { display: flex; flex-direction: column; align-items: center; gap: 12px; }
	.mast-logo :global(svg) { width: clamp(210px, 26vw, 340px); height: auto; color: var(--fg); animation: wipe 1s cubic-bezier(.7,0,.2,1) both .05s; }
	@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes rule { from { clip-path: inset(0 50% 0 50%); } to { clip-path: inset(0 0 0 0); } }
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.secnav { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.secnav-in { display: flex; justify-content: center; gap: clamp(18px, 2.4vw, 36px); border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; animation: rule 1s var(--ease) both .25s; }
	.secnav-in::-webkit-scrollbar { display: none; }
	.secnav-in a { position: relative; font: 700 11.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 16px 0 15px; transition: color .2s; }
	.secnav-in a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--accent); transform: scaleX(0); transition: transform .3s var(--ease); }
	.secnav-in a:hover, .secnav-in a.on { color: var(--fg); }
	.secnav-in a:hover::after, .secnav-in a.on::after { transform: scaleX(1); }
	/* Shop: a section like the others, in the accent so the way to the store is easy to find */
	.secnav-in a.shop, .bar-nav a.shop { color: var(--accent-text); }
	.secnav-in a.shop.on, .bar-nav a.shop.on { color: var(--fg); }

	/* ---------- store bar (store pages): sticks to the top, so the shop never disappears ---------- */
	.util-tape { display: flex; gap: 22px; margin: 0 auto; white-space: nowrap; overflow: hidden; color: var(--fg); }
	.util-tape i { font-style: normal; color: var(--muted); margin-right: 4px; }
	.util-tape em { font-style: normal; color: var(--up); font-size: 11px; margin-left: 4px; }
	.util-tape em.neg { color: var(--down); }
	.util-link { color: var(--fg); font: 600 11.5px/1 var(--mono); background: none; border: 0; padding: 0; cursor: pointer; }
	.util-link:hover { color: var(--accent-text); }
	.bar-px { font: 600 12.5px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.bar-px i { font-style: normal; color: var(--muted); margin-right: 4px; font-weight: 500; }
	@media (max-width: 1100px) { .hide-m { display: none; } }
	.sbar { position: sticky; top: 0; z-index: 55; background: color-mix(in srgb, var(--bg) 92%, transparent); backdrop-filter: blur(16px) saturate(150%); -webkit-backdrop-filter: blur(16px) saturate(150%); border-bottom: 1px solid var(--line); transition: box-shadow .3s; }
	.sbar.stuck { box-shadow: 0 10px 30px -18px rgba(0, 0, 0, .55); }
	.sbar-in { max-width: var(--max); margin: 0 auto; padding: 8px var(--gut); display: flex; align-items: center; gap: 22px; }
	.sbar-home { display: inline-flex; align-items: center; gap: 10px; flex-shrink: 0; min-height: 44px; font: 500 26px/1 var(--serif); letter-spacing: -0.02em; color: var(--fg); }
	.sbar-home:hover { color: var(--accent-text); }
	.sbar-ico { width: 22px; height: 22px; fill: none; stroke: var(--accent); stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
	/* once the masthead has scrolled away, the bar carries the logo */
	.sbar-logo { display: none; }
	.sbar-logo :global(svg) { height: 22px; width: auto; color: var(--fg); display: block; }
	.sbar.stuck .sbar-logo { display: inline-flex; padding-right: 12px; margin-right: 2px; border-right: 1px solid var(--line2); }
	.sbar-nav { display: flex; align-items: center; gap: 20px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
	.sbar-nav::-webkit-scrollbar { display: none; }
	.sbar-nav a { font: 600 13px/1 var(--sans); color: var(--fg2); white-space: nowrap; padding: 14px 0 13px; transition: color .2s, box-shadow .2s; }
	.sbar-nav a:hover { color: var(--fg); }
	.sbar-nav a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
	.sbar-r { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
	.sbar-search { display: flex; align-items: center; gap: 8px; height: 40px; width: 220px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line2); background: var(--chip); color: var(--fg2); transition: border-color .2s; }
	.sbar-search:focus-within { border-color: var(--accent); }
	.sbar-search label { display: grid; place-items: center; cursor: text; }
	.sbar-search svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; flex-shrink: 0; }
	.sbar-search input { flex: 1; min-width: 0; height: 100%; border: 0; background: none; color: var(--fg); font: 500 13px/1 var(--sans); outline: none; }
	.sbar-search input::placeholder { color: var(--muted); }
	.sbar-help { font: 600 13px/1 var(--sans); color: var(--fg2); }
	.sbar-help:hover { color: var(--accent-text); }

	@media (max-width: 1080px) {
		.sbar-in { flex-wrap: wrap; row-gap: 0; padding-bottom: 0; }
		.sbar-nav { order: 3; flex-basis: 100%; mask-image: linear-gradient(90deg, #000 88%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); padding-right: 28px; }
		.sbar-r { margin-left: auto; }
	}
	@media (max-width: 1240px) {
		.bar-in { flex-wrap: wrap; row-gap: 0; padding-bottom: 0; }
		.bar-nav { order: 3; flex-basis: 100%; gap: 20px; mask-image: linear-gradient(90deg, #000 88%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); padding-right: 28px; }
		.bar-r { margin-left: auto; }
	}
	@media (max-width: 1080px) {
		.bm { --gut: 24px; }
	}
	@media (max-width: 760px) {
		.bm { --gut: 16px; }
		.hide-s { display: none; }
		.util { gap: 8px; }
		.util-r { gap: 8px; }
		:global(html:has(.bm)) { scroll-padding-top: 108px; }
		.search-pill { width: 40px; padding: 0; justify-content: center; }
		.search-pill span { display: none; }
		.bar-in { gap: 12px; }
		.bar-logo :global(svg) { height: 22px; }
		.mast { padding: 18px var(--gut) 14px; }
		.sbar-home { font-size: 22px; }
		.sbar-search { width: 40px; padding: 0; justify-content: center; }
		.sbar-search:focus-within { width: 160px; padding: 0 12px; }
		.sbar-search input { width: 0; flex: 0; }
		.sbar-search:focus-within input { flex: 1; }
		.sbar.stuck .sbar-logo { display: none; }
		.secnav-in { justify-content: flex-start; gap: 22px; padding-right: 36px; mask-image: linear-gradient(90deg, #000 85%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); }
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.bm *), :global(.bm *::before), :global(.bm *::after) { animation: none !important; transition: none !important; }
	}
</style>
