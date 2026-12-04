<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the frame around a deeper page.
	   Article pages and product pages sit one level below the
	   homepage and the store. They share this frame: the concept-demo
	   banner, utility strip, masthead, section nav and footer, plus
	   the theme tokens (Ink default, Paper optional) and the handful
	   of shared classes (.wrap, .eyebrow, .btn-sub, .btn-ghost, .u,
	   .plate) the pages inside it use.
	   Like the homepage it has the load-in (logo wipe, rule drawing
	   out), a compact bar once the masthead has scrolled away, and
	   on the magazine side the ⌘K / "/" search. A page that marks an
	   element with data-read gets a reading-progress line.
	   ============================================================ */
	import { onMount, flushSync, type Snippet } from 'svelte';
	import BmLogo from './BmLogo.svelte';
	import BmFooter from './BmFooter.svelte';
	import SearchPalette from './SearchPalette.svelte';
	import { goto } from '$app/navigation';
	import { TIP_HEIGHT, navSections, type Story } from './data';
	import { demo, STORE_PATH } from '$lib/data/bm-store';
	import { articleHref, sectionHref } from '$lib/data/bm-articles';

	let {
		kind,
		note,
		on = '',
		actions,
		children
	}: {
		kind: 'magazine' | 'store';
		/** what the concept-demo banner says about this page */
		note: string;
		/** the nav entry this page belongs to, e.g. the article's section or the product's category */
		on?: string;
		/** extra controls at the right of the utility strip (the store's bag button) */
		actions?: Snippet;
		children: Snippet;
	} = $props();

	const MAG = '/bitcoin-magazine-demo';
	const home = $derived(kind === 'store' ? STORE_PATH : MAG);
	const tip = TIP_HEIGHT;

	const storeCats = [...new Set(demo.catalog.map((p) => p.cat))];
	const storeLabel: Record<string, string> = { Prints: 'Prints & Art' };
	const nav = $derived(
		kind === 'store'
			? [
					...storeCats.map((c) => ({ label: storeLabel[c] ?? c, key: c, href: `${STORE_PATH}?cat=${encodeURIComponent(c)}` })),
					{ label: 'The Vault', key: 'Vault', href: `${STORE_PATH}#collect` }
				]
			: navSections.map((s) => ({ label: s, key: s, href: sectionHref(s) }))
	);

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
	onMount(() => {
		let stored = document.documentElement.dataset.bmTheme;
		try { stored ??= localStorage.getItem('bm-theme') ?? undefined; } catch { /* private mode */ }
		if (stored === 'paper' || stored === 'ink') { theme = stored; document.documentElement.dataset.bmTheme = stored; }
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
	{@html `<script>try{var t=localStorage.getItem('bm-theme');if(t)document.documentElement.dataset.bmTheme=t}catch(e){}</script>`}
</svelte:head>

<svelte:window onkeydown={onKey} />

{#snippet searchIcon()}
	<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
{/snippet}

<div class="bm" bind:this={root}>
	<a class="skip" href="#main">Skip to content</a>
	{#if kind === 'magazine'}<SearchPalette bind:open={searchOpen} onpick={pick} />{/if}
	{#if reading}<div class="read" aria-hidden="true"><i></i></div>{/if}

	<!-- ================= COMPACT BAR (after the masthead leaves) ================= -->
	<div class="bar" class:show={barShow} aria-hidden={!barShow} inert={!barShow}>
		<div class="bar-in">
			<a class="bar-logo" href={home} aria-label={kind === 'store' ? 'Bitcoin Magazine Store — all products' : 'Bitcoin Magazine — front page'}>
				<BmLogo label="" />{#if kind === 'store'}<span class="bar-tag">Store</span>{/if}
			</a>
			<nav class="bar-nav" aria-label="{kind === 'store' ? 'Store categories' : 'Sections'} (compact)">
				{#each nav as n}<a href={n.href} class:on={on === n.key}>{n.label}</a>{/each}
			</nav>
			<div class="bar-r">
				{#if kind === 'magazine'}
					<button class="icon-btn" onclick={() => (searchOpen = true)} aria-label="Search (⌘K)">{@render searchIcon()}</button>
					<a class="btn-sub" href="{MAG}#newsletter">Subscribe</a>
				{/if}
				{@render actions?.()}
			</div>
		</div>
	</div>

	<p class="demo"><b>Concept demo</b><span>{note}</span></p>

	<!-- ================= UTILITY STRIP ================= -->
	<div class="util" id="top">
		<div class="util-l">
			<a class="back" href={home}>
				<span aria-hidden="true">←</span>
				<span>{kind === 'store' ? 'All products' : 'Front page'}</span>
			</a>
			<span class="sep hide-s"></span>
			<span class="hide-s">Block <b>{tip.toLocaleString('en-US')}</b></span>
		</div>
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
			{#if kind === 'magazine'}
				<a class="util-link" href={STORE_PATH}>Store <span aria-hidden="true">→</span></a>
			{:else}
				<a class="util-link hide-s" href={MAG}>Magazine <span aria-hidden="true">→</span></a>
			{/if}
			{@render actions?.()}
		</div>
	</div>

	<!-- ================= MASTHEAD ================= -->
	<header class="mast">
		<a class="mast-logo" href={home} aria-label={kind === 'store' ? 'Bitcoin Magazine Store — all products' : 'Bitcoin Magazine — front page'}>
			<BmLogo label="" />
			{#if kind === 'store'}<span class="mast-tag" aria-hidden="true"><i></i>The Store<i></i></span>{/if}
		</a>
	</header>

	<nav class="secnav" aria-label={kind === 'store' ? 'Store categories' : 'Sections'} bind:this={navEl}>
		<div class="secnav-in">
			{#each nav as n}
				<a href={n.href} class:on={on === n.key} aria-current={on === n.key ? 'true' : undefined}>{n.label}</a>
			{/each}
		</div>
	</nav>

	<main id="main">
		{@render children()}
	</main>

	<BmFooter {tip} {theme} year={2026} home={MAG} ontheme={toggleTheme} />
</div>

<style>
	/* ============================================================
	   TOKENS — the magazine's Ink (default) and Paper themes
	   ============================================================ */
	.bm {
		--bg: #0c0c0d; --bg2: #111113; --card: #151517;
		--fg: #f3eee5; --fg2: #bdb8ae; --muted: #8a867f;
		--line: #242428; --line2: #36363c; --chip: rgba(255, 255, 255, 0.06);
		--accent: #f7931a; --accent-text: #f7931a; --on-accent: #1a1206;
		--up: #3ecf8e; --down: #ff5a4d;
		--plate: #ece6da; /* the cream card every product photograph sits on */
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
		--plate: #fbf9f4;
	}
	:global(html[data-bm-theme='paper']) { color-scheme: light; }
	:global(::view-transition-old(root)), :global(::view-transition-new(root)) { animation: none; mix-blend-mode: normal; }
	:global(html.bm-vt .bm), :global(html.bm-vt .bm *) { transition: none !important; }
	:global(html:has(.bm)) { background: #0c0c0d; scroll-padding-top: 80px; }
	:global(html[data-bm-theme='paper']:has(.bm)) { background: #f2ede3; }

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
	.bar-tag { font: 700 10px/18px var(--sans); letter-spacing: .36em; text-transform: uppercase; color: var(--accent-text); padding-left: 12px; border-left: 1px solid var(--line2); }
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
	.util-link { display: inline-flex; align-items: center; gap: 6px; min-height: 40px; color: var(--fg); font: 700 12px/1 var(--sans); transition: color .2s; }
	.util-link:hover { color: var(--accent-text); }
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
	.mast-tag { animation: rise .8s var(--ease) both .5s; display: flex; align-items: center; gap: 14px; font: 700 10px/1 var(--sans); letter-spacing: .5em; padding-left: .5em; text-transform: uppercase; color: var(--accent-text); }
	.mast-tag i { width: clamp(24px, 5vw, 56px); height: 1px; background: var(--line2); }
	.mast-tag i:last-child { margin-left: -.5em; }
	.secnav { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.secnav-in { display: flex; justify-content: center; gap: clamp(18px, 2.4vw, 36px); border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; animation: rule 1s var(--ease) both .25s; }
	.secnav-in::-webkit-scrollbar { display: none; }
	.secnav-in a { position: relative; font: 700 11.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 16px 0 15px; transition: color .2s; }
	.secnav-in a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--accent); transform: scaleX(0); transition: transform .3s var(--ease); }
	.secnav-in a:hover, .secnav-in a.on { color: var(--fg); }
	.secnav-in a:hover::after, .secnav-in a.on::after { transform: scaleX(1); }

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
		.secnav-in { justify-content: flex-start; gap: 22px; padding-right: 36px; mask-image: linear-gradient(90deg, #000 85%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); }
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.bm *), :global(.bm *::before), :global(.bm *::after) { animation: none !important; transition: none !important; }
	}
</style>
