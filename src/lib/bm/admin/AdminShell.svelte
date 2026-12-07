<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine store admin — the console frame.
	   • Sidebar (desktop): the masthead, then the sections from
	     sections.ts with live badges; a group opens by itself while
	     you are inside it and can be toggled by hand.
	   • Under 1024px the same nav is a drawer from the left
	     (inert while shut, closes on navigation, Escape returns
	     focus to the burger, which carries the total badge).
	   • Top bar: search (⌘K) on the left, the section name in the
	     middle, the Paper / Ink switch and "View store" on the right.
	   • Toasts and the confirm step live here, once.
	   ============================================================ */
	import { page } from '$app/state';
	import { goto, afterNavigate } from '$app/navigation';
	import { onMount, type Snippet } from 'svelte';
	import '$lib/bm/tokens.css';
	import './admin.css';
	import { THEME_BOOT, restoreTheme, saveTheme, themeWipe, type BmTheme } from '$lib/bm/theme';
	import BmLogo from '$lib/bm/BmLogo.svelte';
	import Icon from './Icon.svelte';
	import Panel from './Panel.svelte';
	import { SECTIONS, navRows, sectionHref, sectionOf } from './sections';
	import { admin, attention, ADMIN_PATH } from './store.svelte';
	import { ui } from './ui.svelte';
	import { STORE_PATH } from '$lib/data/bm-store';

	let { children }: { children: Snippet } = $props();
	const a = admin();

	const current = $derived(sectionOf(page.url.pathname));
	const title = $derived(page.url.pathname.includes('/products/') ? 'Product' : (current?.label ?? 'Admin'));

	// live counts on the nav: orange is work waiting, red is something wrong
	const badges = $derived<Record<string, { n: number; urgent?: boolean }>>({
		shipping: { n: a.toLabel.length + a.toResolve.length, urgent: a.toResolve.length > 0 },
		products: { n: a.products.filter((p) => attention(p).length).length },
		subscriptions: { n: a.subs.filter((s) => s.status === 'past_due').length, urgent: true }
	});
	const total = $derived(Object.values(badges).reduce((s, b) => s + b.n, 0));

	// groups: open while you're in them, or by hand
	let manual = $state<Record<string, boolean>>({});
	const isOpen = (name: string, items: typeof SECTIONS) => manual[name] ?? items.some((s) => s.key === current?.key);
	const groupBadge = (items: typeof SECTIONS) => items.reduce((s, i) => s + (badges[i.key]?.n ?? 0), 0);

	// ---------- phone drawer ----------
	let navOpen = $state(false);
	let burger = $state<HTMLButtonElement>();
	afterNavigate(() => (navOpen = false));
	let narrow = $state(false);
	onMount(() => {
		const mq = matchMedia('(max-width: 1023px)');
		const set = () => (narrow = mq.matches);
		set();
		mq.addEventListener('change', set);
		return () => mq.removeEventListener('change', set);
	});

	// ---------- theme ----------
	let theme = $state<BmTheme>('ink');
	let reduced = false;
	onMount(() => {
		theme = restoreTheme() ?? 'ink';
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
	});
	const flipTheme = (e: MouseEvent) => themeWipe(e, reduced, () => { theme = theme === 'ink' ? 'paper' : 'ink'; saveTheme(theme); });

	// ---------- search: sections, orders, products, customers ----------
	let searchOpen = $state(false);
	let q = $state('');
	let hit = $state(0);
	let field = $state<HTMLInputElement>();
	type Hit = { group: string; label: string; sub: string; href: string };
	const hits = $derived.by<Hit[]>(() => {
		const t = q.trim().toLowerCase();
		const has = (...s: (string | undefined)[]) => s.some((x) => x?.toLowerCase().includes(t));
		const secs = SECTIONS.filter((s) => !t || has(s.label, s.what)).map((s) => ({ group: 'Go to', label: s.label, sub: s.what, href: sectionHref(s.key) }));
		if (!t) return secs;
		const orders = a.orders.filter((o) => has(o.no, a.customer(o.customer)?.name, a.customer(o.customer)?.email, o.tracking)).slice(0, 5)
			.map((o) => ({ group: 'Orders', label: o.no, sub: `${a.customer(o.customer)?.name} · ${o.lines.map((l) => l.title).join(', ')}`, href: `${ADMIN_PATH}/orders?id=${o.id}` }));
		const prods = a.products.filter((p) => has(p.title, p.cat, p.tag)).slice(0, 5)
			.map((p) => ({ group: 'Products', label: p.title, sub: p.cat, href: `${ADMIN_PATH}/products/${p.id}` }));
		const people = a.customers.filter((c) => has(c.name, c.email, c.place)).slice(0, 5)
			.map((c) => ({ group: 'Customers', label: c.name, sub: c.email, href: `${ADMIN_PATH}/customers?id=${c.id}` }));
		return [...secs, ...orders, ...prods, ...people];
	});
	$effect(() => { void q; hit = 0; });
	async function openSearch() {
		searchOpen = true;
		q = '';
		await Promise.resolve();
		field?.focus();
	}
	function go(h: Hit) {
		searchOpen = false;
		goto(h.href);
	}
	function onKey(e: KeyboardEvent) {
		if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openSearch(); }
		if (e.key === 'Escape' && navOpen) { navOpen = false; burger?.focus(); }
	}
	function searchKey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') { e.preventDefault(); hit = Math.min(hits.length - 1, hit + 1); }
		if (e.key === 'ArrowUp') { e.preventDefault(); hit = Math.max(0, hit - 1); }
		if (e.key === 'Enter' && hits[hit]) go(hits[hit]);
	}
</script>

<svelte:head>
	<meta name="robots" content="noindex" />
	<meta name="theme-color" content={theme === 'paper' ? '#f2ede3' : '#0c0c0d'} />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
	{@html THEME_BOOT}
</svelte:head>

<svelte:window onkeydown={onKey} />

<div class="bm adm">
	<nav class="side" class:open={navOpen} aria-label="Admin" inert={narrow && !navOpen}>
		<a class="brand" href="{ADMIN_PATH}/home" aria-label="Store admin home">
			<span class="logo"><BmLogo label="Bitcoin Magazine" /></span>
			<span class="sep" aria-hidden="true"></span>
			<span class="what">Store<br />admin</span>
		</a>
		<ul class="nav">
			{#each navRows() as row}
				{#if row.kind === 'item'}
					{@const b = badges[row.s.key]}
					<li>
						<a href={sectionHref(row.s.key)} class:on={current?.key === row.s.key} aria-current={current?.key === row.s.key ? 'page' : undefined}>
							<Icon name={row.s.icon} /> <span class="t">{row.s.label}</span>
							{#if b?.n}<span class="badge" class:neg={b.urgent}>{b.n}</span>{/if}
						</a>
					</li>
				{:else}
					{@const open = isOpen(row.name, row.items)}
					{@const gb = groupBadge(row.items)}
					<li class="grp">
						<div class="gh">
							<a href={sectionHref(row.items[0].key)} class:inside={row.items.some((s) => s.key === current?.key)}>
								<Icon name={row.items[0].icon} /> <span class="t">{row.name}</span>
								{#if !open && gb}<span class="badge">{gb}</span>{/if}
							</a>
							<button class="chev" class:open aria-label="{open ? 'Close' : 'Open'} {row.name}" aria-expanded={open} onclick={() => (manual[row.name] = !open)}><Icon name="chev" size={16} /></button>
						</div>
						{#if open}
							<ul>
								{#each row.items as s}
									{@const b = badges[s.key]}
									<li>
										<a href={sectionHref(s.key)} class:on={current?.key === s.key} aria-current={current?.key === s.key ? 'page' : undefined}>
											<span class="t">{s.label}</span>
											{#if b?.n}<span class="badge" class:neg={b.urgent}>{b.n}</span>{/if}
										</a>
									</li>
								{/each}
							</ul>
						{/if}
					</li>
				{/if}
			{/each}
		</ul>
		<div class="side-foot">
			<a href={STORE_PATH}><Icon name="ext" size={16} /> View store</a>
			<a href="/bitcoin-magazine-demo"><Icon name="ext" size={16} /> View magazine</a>
			<p class="who"><span class="av" aria-hidden="true">E</span><span>Demo editor<small>Sample data · nothing is real</small></span></p>
		</div>
	</nav>
	{#if navOpen}<button class="nav-scrim" aria-label="Close menu" onclick={() => (navOpen = false)}></button>{/if}

	<div class="main">
		<header class="top">
			<div class="tl">
				<button class="btn icon ghost burger" bind:this={burger} aria-label="Menu" aria-expanded={navOpen} onclick={() => (navOpen = true)}>
					<Icon name="menu" />
					{#if total}<span class="badge dotb">{total}</span>{/if}
				</button>
				<button class="find" onclick={openSearch}>
					<Icon name="search" size={16} /><span class="ph">Orders, products, people</span><kbd>⌘K</kbd>
				</button>
			</div>
			<h1 class="tt">{title}</h1>
			<div class="tr">
				<button class="btn icon ghost" aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'}" title="{theme === 'ink' ? 'Paper' : 'Ink'} theme" onclick={flipTheme}><Icon name="sun" /></button>
				<a class="btn sm view" href={STORE_PATH}>View store <Icon name="ext" size={14} /></a>
			</div>
		</header>
		<main class="content" id="main">
			{@render children()}
		</main>
	</div>

	<!-- search -->
	<Panel bind:open={searchOpen} guard={false} kind="sheet" size="md" label="Search the admin">
		<div class="sp">
			<label class="sp-f"><Icon name="search" /><span class="vh">Search</span>
				<input bind:this={field} bind:value={q} placeholder="Orders, tracking, people, products" onkeydown={searchKey} autocomplete="off" spellcheck="false" />
			</label>
			<ul class="sp-r" role="listbox" aria-label="Results">
				{#each hits as h, i}
					{#if i === 0 || hits[i - 1].group !== h.group}<li class="sp-g" role="presentation">{h.group}</li>{/if}
					<li role="option" aria-selected={i === hit}>
						<button class:on={i === hit} onmouseenter={() => (hit = i)} onclick={() => go(h)}><b>{h.label}</b><span>{h.sub}</span></button>
					</li>
				{:else}
					<li class="empty"><b>Nothing found</b>Try an order number, a name or a product.</li>
				{/each}
			</ul>
		</div>
	</Panel>

	<!-- the one confirm step -->
	<Panel open={!!ui.ask} onclose={() => ui.answer(false)} kind="sheet" size="sm" label={ui.ask?.title ?? 'Confirm'}>
		{#if ui.ask}
			<div class="dr-head"><h2 class="cf-h">{ui.ask.title}</h2></div>
			<div class="dr-body"><p class="cf-b">{ui.ask.body}</p></div>
			<div class="dr-foot">
				<button class="btn" onclick={() => ui.answer(false)}>Cancel</button>
				<button class="btn {ui.ask.danger ? 'danger' : 'ink'}" onclick={() => ui.answer(true)}>{ui.ask.action}</button>
			</div>
		{/if}
	</Panel>

	<div class="toasts" role="status" aria-live="polite">
		{#each ui.toasts as t (t.id)}
			<div class="toast" class:err={t.tone === 'err'}><Icon name={t.tone === 'err' ? 'alert' : 'check'} size={16} /> {t.text}</div>
		{/each}
	</div>
</div>

<style>
	.adm { display: grid; grid-template-columns: var(--side) minmax(0, 1fr); min-height: 100vh; }

	/* ---------- sidebar ---------- */
	.side { position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; background: var(--bg2); border-right: 1px solid var(--line); overflow-y: auto; scrollbar-width: thin; }
	.brand { display: flex; align-items: center; gap: 12px; height: 64px; padding: 0 18px; border-bottom: 1px solid var(--line); flex: none; }
	.logo { width: 112px; color: var(--fg); }
	.logo :global(svg) { display: block; width: 100%; height: auto; }
	.sep { width: 1px; height: 26px; background: var(--line2); }
	.what { font: 700 10px/1.15 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); }
	.nav { list-style: none; margin: 0; padding: 12px 10px; display: flex; flex-direction: column; gap: 2px; flex: 1; }
	.nav ul { list-style: none; margin: 2px 0 6px; padding: 0; }
	.nav a { position: relative; display: flex; align-items: center; gap: 11px; height: var(--row-h); padding: 0 10px; border-radius: var(--r); font: 600 13.5px/1 var(--sans); color: var(--fg2); transition: background-color .12s, color .12s; }
	.nav a:hover { background: var(--hover); color: var(--fg); }
	.nav a.on { background: var(--urg-bg); color: var(--accent-text); }
	.nav a.on::before { content: ''; position: absolute; left: -10px; top: 6px; bottom: 6px; width: 2px; border-radius: 2px; background: var(--accent); }
	.nav a.inside { color: var(--fg); }
	.nav ul a { height: 32px; padding-left: 39px; font-size: 13px; }
	.t { flex: 1; min-width: 0; }
	.gh { display: flex; align-items: center; }
	.gh a { flex: 1; }
	.chev { display: grid; place-items: center; width: 30px; height: 30px; border-radius: var(--r); color: var(--muted); transition: transform .2s var(--ease), background-color .12s; }
	.chev:hover { background: var(--hover); color: var(--fg); }
	.chev.open { transform: rotate(90deg); }
	.side-foot { padding: 12px 10px 16px; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 2px; }
	.side-foot a { display: flex; align-items: center; gap: 10px; height: 32px; padding: 0 10px; border-radius: var(--r); font: 600 12.5px/1 var(--sans); color: var(--fg2); }
	.side-foot a:hover { background: var(--hover); color: var(--fg); }
	.who { display: flex; align-items: center; gap: 10px; margin: 10px 0 0; padding: 0 10px; }
	.who span:last-child { display: flex; flex-direction: column; gap: 3px; font: 700 12.5px/1 var(--sans); }
	.who small { font: 500 11px/1 var(--sans); color: var(--muted); }
	.av { display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 600 15px/1 var(--serif); }
	.nav-scrim { display: none; }

	/* ---------- top bar ---------- */
	.main { min-width: 0; display: flex; flex-direction: column; }
	.top { position: sticky; top: 0; z-index: 20; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 12px; height: var(--top); padding: 0 24px; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px); border-bottom: 1px solid var(--line); }
	.tl { display: flex; align-items: center; gap: 8px; min-width: 0; }
	.burger { display: none; position: relative; }
	.dotb { position: absolute; top: 1px; right: -2px; }
	.find { display: inline-flex; align-items: center; gap: 9px; height: 36px; padding: 0 8px 0 12px; width: min(300px, 100%); border-radius: var(--r); border: 1px solid var(--line); background: var(--bg2); color: var(--muted); font: 500 13px/1 var(--sans); transition: border-color .15s; }
	.find:hover { border-color: var(--line2); color: var(--fg2); }
	.ph { flex: 1; text-align: left; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	kbd { font: 600 10.5px/1 var(--mono); padding: 4px 6px; border-radius: 3px; border: 1px solid var(--line2); color: var(--fg2); }
	.tt { margin: 0; font: 500 24px/1 var(--serif); letter-spacing: -0.01em; white-space: nowrap; }
	.tr { display: flex; justify-content: flex-end; align-items: center; gap: 6px; }
	.content { width: 100%; max-width: 1440px; margin: 0 auto; padding: 24px 24px 96px; }

	/* ---------- search ---------- */
	.sp { display: flex; flex-direction: column; min-height: 0; max-height: inherit; }
	.sp-f { display: flex; align-items: center; gap: 10px; padding: 0 18px; height: 58px; border-bottom: 1px solid var(--line); color: var(--muted); flex: none; }
	.sp-f input { flex: 1; height: 100%; border: 0; background: none; outline: none; font: 500 16px/1 var(--sans); color: var(--fg); }
	.sp-r { list-style: none; margin: 0; padding: 8px; overflow: auto; min-height: 0; }
	.sp-g { padding: 12px 10px 6px; font: 700 10.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
	.sp-r button { display: flex; flex-direction: column; gap: 4px; width: 100%; text-align: left; padding: 9px 10px; border-radius: var(--r); }
	.sp-r button.on { background: var(--urg-bg); }
	.sp-r b { font: 600 14px/1.2 var(--sans); }
	.sp-r span { font-size: 12.5px; color: var(--muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.sp-r .empty { padding: 36px 10px; }

	.cf-h { margin: 0; font: 500 24px/1.15 var(--serif); }
	.cf-b { margin: 14px 0 0; color: var(--fg2); line-height: 1.5; }

	/* ---------- toasts ---------- */
	.toasts { position: fixed; top: 14px; left: 50%; transform: translateX(-50%); z-index: 80; display: flex; flex-direction: column; align-items: center; gap: 8px; pointer-events: none; }
	.toast { display: inline-flex; align-items: center; gap: 9px; padding: 10px 14px; border-radius: 999px; background: var(--fg); color: var(--bg); font: 600 13px/1.2 var(--sans); box-shadow: 0 12px 30px -10px rgba(0, 0, 0, .5); animation: drop .25s var(--ease); }
	.toast :global(svg) { color: var(--up); }
	.toast.err :global(svg) { color: var(--down); }
	@keyframes drop { from { transform: translateY(-10px); opacity: 0; } }

	/* ---------- phone and tablet: the nav becomes a drawer ---------- */
	@media (max-width: 1023px) {
		.adm { grid-template-columns: minmax(0, 1fr); }
		.side { position: fixed; z-index: 70; left: 0; top: 0; bottom: 0; width: min(300px, 84vw); transform: translateX(-100%); transition: transform .22s var(--ease), visibility 0s .22s; visibility: hidden; }
		.side.open { transform: none; visibility: visible; transition: transform .22s var(--ease); box-shadow: 20px 0 60px rgba(0, 0, 0, .4); }
		.nav-scrim { display: block; position: fixed; inset: 0; z-index: 65; background: rgba(0, 0, 0, .4); border: 0; }
		.burger { display: inline-flex; }
	}
	@media (max-width: 760px) {
		.top { padding: 0 10px; grid-template-columns: auto 1fr auto; }
		.find { width: 36px; padding: 0; justify-content: center; }
		.find .ph, .find kbd { display: none; }
		.tt { font-size: 19px; text-align: center; overflow: hidden; text-overflow: ellipsis; }
		.view { display: none; }
		.content { padding: 14px 14px 96px; }
	}
</style>
