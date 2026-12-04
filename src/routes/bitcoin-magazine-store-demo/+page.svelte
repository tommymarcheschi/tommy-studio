<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — The Store (concept redesign)
	   The shop counter of the same paper as /bitcoin-magazine-demo:
	   same tokens, same Ink / Paper themes, same masthead grammar.
	   • Utility strip → masthead → category nav, collapsing to a
	     compact bar (logo · categories · search · bag).
	   • ⌘K / "/" product search, bag drawer, quick view.
	   • Rotating feature, the Collector's Vault, the catalogue.
	   Proof of concept for running the store on the shared BMAG
	   commerce backend (SvelteKit + Supabase + Stripe + BTCPay)
	   instead of Shopify. Products and prices are real items from
	   the live store, used only to populate the layout. No checkout.
	   ============================================================ */
	import { onMount, tick, flushSync } from 'svelte';
	import { flip } from 'svelte/animate';
	import { fade, fly } from 'svelte/transition';
	import BmLogo from '$lib/bm/BmLogo.svelte';
	import BmFooter from '$lib/bm/BmFooter.svelte';
	import { TIP_HEIGHT } from '$lib/bm/data';

	import type { Product } from './types';

	type Raw = Omit<Product, 'id'>;

	const collectorsRaw: Raw[] = [
		{ title: 'Bitcoin Magazine Issue #1 · CGC 9.8', price: '$4,999', cat: 'Collectibles', img: '/bmag/products/p9.webp', tag: 'CGC 9.8 · Graded' },
		{ title: 'Bitcoin Magazine Issue 1', price: '$2,100', cat: 'Issues', img: '/bmag/products/p46.webp', tag: '2012 · Historic', blurb: 'The first issue ever printed. A genuine artifact of Bitcoin history.' },
		{ title: '10th Anniversary Edition', price: '$249.99', cat: 'Issues', img: '/bmag/products/p8.webp', tag: 'Collector’s Edition' },
		{ title: 'The Genesis Book · #1 Collector’s Package', price: '$5,000', cat: 'Books', img: '/bmag/products/p0.webp', tag: '#1 · Collector' },
		{ title: 'Bitcoin War Bonds (2022) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p22.webp', tag: '#/256 · Limited' },
		{ title: 'The Magician (2025) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p31.webp', tag: '#/256 · Limited' }
	];

	const catalogRaw: Raw[] = [
		{ title: 'The Quantum Issue, #42', price: 'From $21', cat: 'Issues', img: '/bmag/products/p10.webp', tag: 'Current', options: [{ label: 'Standard', price: '$21' }, { label: 'Collector’s', price: '$49' }] },
		{ title: 'The 2036 Issue, #41', price: 'From $29', cat: 'Issues', img: '/bmag/products/p13.webp', options: [{ label: 'Standard', price: '$29' }, { label: 'Collector’s', price: '$59' }] },
		{ title: 'The Core Issue, #40', price: 'From $29', cat: 'Issues', img: '/bmag/products/p16.webp', options: [{ label: 'Standard', price: '$29' }, { label: 'Collector’s', price: '$59' }] },
		{ title: 'The El Salvador Issue, #24', price: '$79.99', cat: 'Issues', img: '/bmag/products/p7.webp', tag: 'Historic' },
		{ title: 'The Censorship Resistant Issue, #26', price: '$79.99', cat: 'Issues', img: '/bmag/products/p5.webp', tag: 'Historic' },
		{ title: 'To The Moon Issue, #25', price: '$79.99', cat: 'Issues', img: '/bmag/products/p6.webp', tag: 'Historic' },
		{ title: 'Annual Subscription', price: '$79', cat: 'Issues', img: '/bmag/products/p45.webp', tag: 'Print + digital' },
		{ title: 'Collector’s Edition Subscription', price: '$155', cat: 'Issues', img: '/bmag/products/p42.webp', tag: 'Sealed copy' },
		{ title: 'The Genesis Book', price: '$16.99', cat: 'Books', img: '/bmag/products/p35.webp' },
		{ title: 'The Satoshi Papers', price: '$199.95', cat: 'Books', img: '/bmag/products/p32.webp' },
		{ title: 'Bitcoin Is Venice', price: '$17.99', cat: 'Books', img: '/bmag/products/p44.webp' },
		{ title: 'The Bitcoin Tao', price: '$145', cat: 'Books', img: '/bmag/products/p15.webp' },
		{ title: 'The Philosophy of Bitcoin', price: '$17.99', cat: 'Books', img: '/bmag/products/p40.webp' },
		{ title: 'Fiat Ruins Everything', price: '$17.99', cat: 'Books', img: '/bmag/products/p38.webp' },
		{ title: 'A Progressive’s Case For Bitcoin', price: '$14.99', cat: 'Books', img: '/bmag/products/p23.webp' },
		{ title: 'The Bitcoin-Dollar', price: '$15.99', cat: 'Books', img: '/bmag/products/p37.webp' },
		{ title: 'FAKEGENESIS (2022) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p24.webp', tag: '#/256 · Limited' },
		{ title: 'WORLD•LOVE•BITCOIN•PEACE Print', price: '$256', cat: 'Prints', img: '/bmag/products/p29.webp', tag: '#/69 · Limited' },
		{ title: 'Magic Lantern Show (2024) Print', price: '$256', cat: 'Prints', img: '/bmag/products/p30.webp', tag: '#/256 · Limited' },
		{ title: 'Fiat Land by Marcus Connor', price: '$121', cat: 'Prints', img: '/bmag/products/p19.webp', tag: 'Art print' },
		{ title: 'Blockstream Jade Plus', price: '$169', cat: 'Hardware', img: '/bmag/products/p18.webp', tag: 'Hardware wallet' },
		{ title: 'Blockstream Jade', price: '$67', cat: 'Hardware', img: '/bmag/products/p20.webp', tag: 'Hardware wallet' },
		{ title: 'Bitcoin 2025 Limited Edition Watch', price: '$1,299', cat: 'Collectibles', img: '/bmag/products/p25.webp', tag: 'Limited' },
		{ title: 'Bicycle® Bitcoin Playing Cards', price: '$40', cat: 'Collectibles', img: '/bmag/products/p21.webp' }
	];
	// the demo ships its records inline; a live store would fetch them. Either
	// way everything below reads `catalog` and `collectors`, keyed by id.
	const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
	const withIds = (list: Raw[]): Product[] => list.map((p) => ({ ...p, id: slug(p.title) }));
	const demo = { catalog: withIds(catalogRaw), collectors: withIds(collectorsRaw) };
	let catalog = $state<Product[]>(demo.catalog);
	let collectors = $state<Product[]>(demo.collectors);
	let load = $state<'ready' | 'loading' | 'error'>('ready');
	let stress = $state(''); // ?stress — fixture data for checking the layout (see stress.ts)
	const find = (title: string) => [...demo.catalog, ...demo.collectors].find((p) => p.title === title)!;

	// ---------- the rotating feature: one thing we're pushing per slide ----------
	interface Slide {
		kicker: string;
		headline: string;
		sub: string;
		price: string;
		cta: string;
		to: string;
		p: Product; // the piece on the plate
	}
	const slides: Slide[] = [
		{
			kicker: 'New · Issue #42 · On sale now',
			headline: 'The Quantum Issue',
			sub: "Don't panic. The threat that could break Bitcoin at the root — with Jameson Lopp, Ethan Heilman, Jonas Nick & Max Keiser.",
			price: 'From $21.00',
			cta: 'Shop Issue #42',
			to: 'Issues',
			p: find('The Quantum Issue, #42')
		},
		{
			kicker: 'The Collector’s Vault · Graded & historic',
			headline: 'History you can hold.',
			sub: 'The first issue ever printed, CGC-graded slabs, and limited fine-art prints — the pieces that make a collection.',
			price: 'From $256',
			cta: 'Enter the Vault',
			to: 'Vault',
			p: find('Bitcoin Magazine Issue #1 · CGC 9.8')
		},
		{
			kicker: 'Secure your stack · Hardware',
			headline: 'Self-custody, sorted.',
			sub: 'Blockstream Jade & Jade Plus — open-source hardware wallets, shipped worldwide. Pay in Bitcoin.',
			price: 'From $67',
			cta: 'Shop Hardware',
			to: 'Hardware',
			p: find('Blockstream Jade Plus')
		}
	];
	let slide = $state(0);
	const go = (i: number) => (slide = (i + slides.length) % slides.length);

	// cross-promotion under the feature
	const features: { label: string; p: Product }[] = [
		{ label: 'Collector’s pick', p: find('Bitcoin Magazine Issue #1 · CGC 9.8') },
		{ label: 'Bestseller', p: find('The Satoshi Papers') },
		{ label: 'Limited print', p: find('The Magician (2025) Print') }
	];

	// ---------- categories ----------
	// categories come from the records, so a new one in the backend shows up
	// in the filters and the nav without a code change
	const cats = $derived(['All', ...new Set(catalog.map((p) => p.cat))]);
	const navLabel: Record<string, string> = { Prints: 'Prints & Art' };
	const navCats = $derived([
		...cats.slice(1).map((c) => ({ label: navLabel[c] ?? c, to: c })),
		...(collectors.length ? [{ label: 'The Vault', to: 'Vault' }] : [])
	]);
	let active = $state('All');
	let query = $state(''); // a search applied to the catalogue grid

	const matches = (p: Product, q: string) => {
		const words = q.toLowerCase().split(/\s+/).filter(Boolean);
		if (!words.length) return true;
		const hay = `${p.title} ${p.cat} ${p.tag ?? ''} ${p.blurb ?? ''}`.toLowerCase();
		return words.every((t) => hay.includes(t));
	};
	const shown = $derived(catalog.filter((p) => (active === 'All' || p.cat === active) && matches(p, query)));
	const searching = $derived(query.trim().length > 0);

	let reduced = $state(false);
	const scrollToId = (id: string) =>
		document.getElementById(id)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });

	// nav link → pin the category in the catalogue, or jump to the Vault
	function goCat(to: string, e?: Event) {
		e?.preventDefault();
		if (to === 'Vault') return scrollToId('collect');
		active = to;
		query = '';
		scrollToId('shop');
	}

	// ---------- bag: line items with quantities, saved across reloads ----------
	// A line is keyed by product + chosen option, so a Standard and a Collector's
	// copy of the same issue sit on their own rows. The line carries what it needs
	// to render, so a saved bag survives the catalogue changing underneath it.
	interface BagLine {
		key: string;
		title: string;
		option?: string;
		price: string; // display price, e.g. "$21"
		unit: number; // numeric price for the subtotal
		img?: string;
		cat?: string;
		stock?: number;
		qty: number;
	}
	const BAG_KEY = 'bmag-store-bag-v1';
	let bag = $state<BagLine[]>([]);
	let bagReady = false; // set once the saved bag has been read, so we never overwrite it with an empty one
	let bagOpen = $state(false);
	let bagPulse = $state(false);
	let justAdded = $state('');
	let pulseTimer: ReturnType<typeof setTimeout>;
	const bagCount = $derived(bag.reduce((n, l) => n + l.qty, 0));
	const amount = (price: string) => Number(price.replace(/[^0-9.]/g, '')) || 0;
	const subtotal = $derived(bag.reduce((n, l) => n + l.unit * l.qty, 0));
	const hasFrom = $derived(bag.some((l) => /from/i.test(l.price)));
	const money = (n: number) =>
		'$' + n.toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
	$effect(() => {
		const json = JSON.stringify(bag);
		if (!bagReady) return;
		try { localStorage.setItem(BAG_KEY, json); } catch { /* storage blocked */ }
	});

	const buyable = (p: Product) => !p.auction && p.status !== 'sold_out';
	const hasOptions = (p: Product) => (p.options?.length ?? 0) > 1;
	const atCap = (l: BagLine) => l.stock != null && l.qty >= l.stock;
	function addLine(p: Product, opt?: { label: string; price: string }) {
		const key = opt ? `${p.id}__${opt.label}` : p.id;
		const price = opt?.price ?? p.price;
		const line = bag.find((l) => l.key === key);
		if (line && atCap(line)) { bagOpen = true; return; } // no more to add: show them the bag instead
		if (line) line.qty += 1;
		else bag.push({ key, title: p.title, option: opt?.label, price, unit: amount(price), img: p.img, cat: p.cat, stock: p.stock, qty: 1 });
		justAdded = p.id;
		bagPulse = true;
		clearTimeout(pulseTimer);
		pulseTimer = setTimeout(() => { bagPulse = false; justAdded = ''; }, 1400);
	}
	// the store-wide "Add": a product with formats has to be chosen first
	function add(p: Product) {
		if (!buyable(p)) return;
		if (hasOptions(p)) return openQuick(p);
		addLine(p);
	}
	function step(key: string, d: number) {
		const line = bag.find((l) => l.key === key);
		if (!line || (d > 0 && atCap(line))) return;
		line.qty += d;
		if (line.qty <= 0) bag = bag.filter((l) => l !== line);
	}
	const removeLine = (key: string) => (bag = bag.filter((l) => l.key !== key));

	// ---------- quick view ----------
	let quick = $state<Product | null>(null);
	let chosen = $state(''); // the picked format, when the product has them
	function openQuick(p: Product) {
		quick = p;
		chosen = hasOptions(p) ? p.options![0].label : '';
	}
	const closeQuick = () => (quick = null);
	const quickOpt = $derived(quick?.options?.find((o) => o.label === chosen));
	async function quickAdd() {
		const p = quick, opt = quickOpt;
		closeQuick();
		if (!p) return;
		addLine(p, hasOptions(p) ? opt : undefined);
		await tick(); // let focus return to the page before the bag takes it
		bagOpen = true;
	}

	// ---------- images: a record may have none, or its file may fail ----------
	let broken = $state<Record<string, boolean>>({});
	function guard(img: HTMLImageElement, id: string) {
		const bad = () => (broken[id] = true);
		if (img.complete && !img.naturalWidth) bad(); // failed before hydration
		img.addEventListener('error', bad);
		return { destroy: () => img.removeEventListener('error', bad) };
	}

	// ---------- auction lots: time left, ticking only while a lot is on the page ----------
	let now = $state(0); // 0 until mounted, so server and client render the same thing
	const hasLots = $derived([...catalog, ...collectors].some((p) => p.auction));
	$effect(() => {
		if (!hasLots) return;
		now = Date.now();
		const iv = setInterval(() => (now = Date.now()), 1000);
		return () => clearInterval(iv);
	});
	const ended = (p: Product) => !!p.auction && now > 0 && p.auction.endsAt <= now;
	function timeLeft(p: Product): string {
		if (!p.auction || !now) return '—';
		const s = Math.max(0, Math.floor((p.auction.endsAt - now) / 1000));
		if (!s) return 'Ended';
		const d = Math.floor(s / 86400), h = Math.floor(s / 3600) % 24, m = Math.floor(s / 60) % 60;
		const pad = (n: number) => String(n).padStart(2, '0');
		return d ? `${d}d ${h}h` : h ? `${h}h ${pad(m)}m` : `${m}m ${pad(s % 60)}s`;
	}

	// ---------- search palette (⌘K or "/") ----------
	let searchOpen = $state(false);
	let sq = $state('');
	let sel = $state(0);
	const everything = $derived([...catalog, ...collectors]);
	// title matches rank above ones that only match a category or tag
	const inTitle = (p: Product) => (matches({ ...p, tag: '', blurb: '', cat: '' }, sq) ? 0 : 1);
	const hits = $derived(
		sq.trim()
			? everything.filter((p) => matches(p, sq)).sort((x, y) => inTitle(x) - inTitle(y))
			: stress ? everything.slice(0, 6) : features.map((f) => f.p).concat(catalog.slice(0, 3))
	);
	const results = $derived(hits.slice(0, 6));
	const gridHits = $derived(sq.trim() ? catalog.filter((p) => matches(p, sq)).length : 0);
	const catHits = $derived(sq.trim() ? navCats.filter((c) => c.label.toLowerCase().includes(sq.trim().toLowerCase())) : []);
	const rows = $derived(results.length + (gridHits ? 1 : 0)); // products, then "show all in the store"
	$effect(() => { sq; sel = 0; });

	function closeSearch() { searchOpen = false; sq = ''; }
	async function pick(p: Product) {
		closeSearch();
		await tick(); // let focus return to the page before the next dialog takes it
		openQuick(p);
	}
	function showAll() {
		const q = sq.trim();
		closeSearch();
		active = 'All';
		query = q;
		scrollToId('shop');
	}
	function searchKey(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(rows - 1, sel + 1); }
		else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); }
		else if (e.key === 'Enter') {
			e.preventDefault();
			if (results[sel]) pick(results[sel]);
			else if (gridHits) showAll();
		}
	}
	function mark(text: string): string {
		const t = sq.trim();
		const esc = text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
		if (!t) return esc;
		const words = t.split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
		return esc.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>');
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			if (searchOpen) closeSearch();
			else if (quick) closeQuick();
			else if (bagOpen) bagOpen = false;
			return;
		}
		const t = e.target as HTMLElement;
		const typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
		if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
			e.preventDefault();
			quick = null;
			bagOpen = false;
			searchOpen = true;
		}
	}

	// a dialog keeps focus inside itself and hands it back when it closes
	function trap(node: HTMLElement) {
		const prev = document.activeElement as HTMLElement | null;
		const q = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';
		(node.querySelector<HTMLElement>('[data-autofocus]') ?? node.querySelector<HTMLElement>(q) ?? node).focus({ preventScroll: true });
		const key = (e: KeyboardEvent) => {
			if (e.key !== 'Tab') return;
			const f = Array.from(node.querySelectorAll<HTMLElement>(q)).filter((el) => el.offsetParent !== null);
			if (!f.length) return;
			const first = f[0], last = f[f.length - 1];
			if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
		};
		node.addEventListener('keydown', key);
		return { destroy() { node.removeEventListener('keydown', key); prev?.focus?.({ preventScroll: true }); } };
	}

	const overlay = $derived(searchOpen || bagOpen || !!quick);
	$effect(() => {
		document.documentElement.style.overflow = overlay ? 'hidden' : '';
		return () => { document.documentElement.style.overflow = ''; };
	});

	// ---------- theme (shared with the magazine: Ink default, Paper optional) ----------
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

	// ---------- scroll choreography ----------
	let navEl = $state<HTMLElement | null>(null);
	let barShow = $state(false);
	let js = $state(false);
	let spy = $state<'top' | 'vault' | 'shop'>('top');
	const navOn = $derived(spy === 'vault' ? 'Vault' : spy === 'shop' && active !== 'All' ? active : '');

	async function retry() {
		load = 'loading';
		await new Promise((r) => setTimeout(r, 900));
		load = 'ready';
	}

	onMount(() => {
		js = true;
		let stored = document.documentElement.dataset.bmTheme;
		try { stored ??= localStorage.getItem('bm-theme') ?? undefined; } catch { /* private mode */ }
		if (stored === 'paper' || stored === 'ink') { theme = stored; document.documentElement.dataset.bmTheme = stored; }
		// the saved bag (not in ?stress, whose fixture items must never be saved as real ones)
		if (!new URLSearchParams(location.search).has('stress')) {
			try {
				const saved = JSON.parse(localStorage.getItem(BAG_KEY) ?? '[]');
				if (Array.isArray(saved)) bag = saved.filter((l) => l && typeof l.key === 'string' && typeof l.title === 'string' && l.qty > 0);
			} catch { /* storage blocked or bad JSON: start empty */ }
			bagReady = true;
		}
		reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

		// ?stress swaps in fixture records (or a loading / error / empty state)
		const mode = new URLSearchParams(location.search).get('stress');
		if (mode != null) {
			stress = mode || 'data';
			if (mode === 'loading' || mode === 'error') load = mode;
			else if (mode === 'empty') { catalog = []; collectors = []; }
			else import('./stress').then((m) => ({ catalog, collectors } = m.stressData(demo.catalog, Date.now())));
		}

		let raf = 0;
		const update = () => { raf = 0; if (navEl) barShow = navEl.getBoundingClientRect().bottom < 0; };
		const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
		addEventListener('scroll', onScroll, { passive: true });
		addEventListener('resize', onScroll, { passive: true });
		update();

		// scroll-reveal: content is visible without JS; only hidden once JS is live
		const io = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }),
			{ rootMargin: '0px 0px -6% 0px' }
		);
		document.querySelectorAll('[data-reveal]').forEach((el) => {
			if (el.getBoundingClientRect().top < innerHeight) el.classList.add('in');
			else io.observe(el);
		});

		const spyIo = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) spy = (en.target as HTMLElement).dataset.spy as typeof spy; }),
			{ rootMargin: '-40% 0px -55% 0px' }
		);
		document.querySelectorAll('[data-spy]').forEach((el) => spyIo.observe(el));

		return () => {
			removeEventListener('scroll', onScroll);
			removeEventListener('resize', onScroll);
			cancelAnimationFrame(raf);
			io.disconnect();
			spyIo.disconnect();
			clearTimeout(pulseTimer);
		};
	});

	const tip = TIP_HEIGHT;
</script>

<svelte:head>
	<title>Bitcoin Magazine Store — Issues, Books, Prints & Hardware</title>
	<meta name="robots" content="noindex" />
	<meta name="description" content="Shop Bitcoin Magazine — collector issues, books, limited fine-art prints and hardware. Pay with Lightning, on-chain, or card." />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Bitcoin Magazine Store" />
	<meta property="og:title" content="Bitcoin Magazine Store — Issues, Books, Prints & Hardware" />
	<meta property="og:description" content="Shop Bitcoin Magazine — collector issues, books, limited fine-art prints and hardware. Pay with Lightning, on-chain, or card." />
	<meta property="og:image" content="/bmag/products/p9.webp" />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content="Bitcoin Magazine Store — Issues, Books, Prints & Hardware" />
	<meta name="twitter:description" content="Shop Bitcoin Magazine — collector issues, books, limited fine-art prints and hardware. Pay with Lightning, on-chain, or card." />
	<meta name="twitter:image" content="/bmag/products/p9.webp" />
	<meta name="theme-color" content="#0c0c0d" />
	<link rel="preconnect" href="https://fonts.googleapis.com" />
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
	<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600;700&display=swap" />
	<link rel="preload" as="image" href={slides[0].p.img} />
	<!-- apply the remembered theme before first paint (no flash) -->
	{@html `<script>try{var t=localStorage.getItem('bm-theme');if(t)document.documentElement.dataset.bmTheme=t}catch(e){}</script>`}
</svelte:head>

<svelte:window onkeydown={onKey} />

{#snippet searchIcon()}
	<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
{/snippet}

{#snippet bagButton()}
	<button class="bag-btn" class:pulse={bagPulse} onclick={() => (bagOpen = true)} aria-label="Open bag, {bagCount} item{bagCount === 1 ? '' : 's'}">
		<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.5 8h13l-1 12h-11z" /><path d="M9 8V6.5a3 3 0 0 1 6 0V8" /></svg>
		<span>Bag</span><b>{bagCount}</b>
	</button>
{/snippet}

{#snippet catLinks()}
	{#each navCats as c}
		<a
			href={c.to === 'Vault' ? '#collect' : '#shop'}
			class:on={navOn === c.to}
			aria-current={navOn === c.to ? 'true' : undefined}
			onclick={(e) => goCat(c.to, e)}>{c.label}</a
		>
	{/each}
{/snippet}

{#snippet pic(p: { id: string; img?: string; cat: string }, alt: string, eager: boolean)}
	{#if p.img && !broken[p.id]}
		<img src={p.img} {alt} width="900" height="900" loading={eager ? undefined : 'lazy'} use:guard={p.id} />
	{:else}
		<span class="noimg" role={alt ? 'img' : undefined} aria-label={alt ? `${alt} (no image)` : undefined}><b aria-hidden="true">{p.cat.slice(0, 1)}</b><span aria-hidden="true">Image to come</span></span>
	{/if}
{/snippet}

<div class="bm" class:js>
	<a class="skip" href="#main">Skip to content</a>
	<p class="sr" aria-live="polite">{justAdded ? 'Added to bag' : ''}</p>
	{#if stress}
		<p class="stress">Layout stress test ({stress}) · fixture data, not real products · <a href="/bitcoin-magazine-store-demo" data-sveltekit-reload>Exit</a></p>
	{/if}

	<!-- ================= COMPACT BAR (after the masthead leaves) ================= -->
	<div class="bar" class:show={barShow} aria-hidden={!barShow} inert={!barShow}>
		<div class="bar-in">
			<a class="bar-logo" href="#top" aria-label="Bitcoin Magazine Store — back to top">
				<BmLogo label="" /><span class="bar-tag">Store</span>
			</a>
			<nav class="bar-nav" aria-label="Store categories (compact)">
				<a class="bar-back" href="/bitcoin-magazine-demo"><span aria-hidden="true">←</span> Magazine</a>
				{@render catLinks()}
			</nav>
			<div class="bar-r">
				<button class="search-pill" onclick={() => (searchOpen = true)} aria-label="Search the store (⌘K)">
					{@render searchIcon()}<span>Search the store</span><kbd>⌘K</kbd>
				</button>
				{@render bagButton()}
			</div>
		</div>
	</div>

	<!-- ================= UTILITY STRIP ================= -->
	<div class="util" id="top">
		<div class="util-l">
			<a class="back" href="/bitcoin-magazine-demo">
				<span aria-hidden="true">←</span>
				<span class="hide-s">bitcoinmagazine.com</span><span class="show-s">Magazine</span>
			</a>
			<span class="sep hide-s"></span>
			<span class="hide-s">Block <b>{tip.toLocaleString('en-US')}</b></span>
		</div>
		<div class="util-tape" aria-label="Store information">
			<span class="tk"><i>Shipping</i><b>Free &amp; tracked over $100</b></span>
			<span class="tk"><i>Ships in</i><b>2–3 business days</b></span>
			<span class="tk"><i>Pay in</i><b>₿ · ⚡ · Card</b></span>
		</div>
		<div class="util-r">
			<button class="search-pill" onclick={() => (searchOpen = true)} aria-label="Search the store (⌘K)">
				{@render searchIcon()}<span>Search</span><kbd class="hide-s">⌘K</kbd>
			</button>
			<button class="theme-btn" onclick={toggleTheme} aria-pressed={theme === 'paper'} aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'} theme">
				<span class="tg" aria-hidden="true"><i></i></span>
				<span class="hide-s">{theme === 'ink' ? 'Ink' : 'Paper'}</span>
			</button>
			{@render bagButton()}
		</div>
	</div>

	<!-- ================= MASTHEAD ================= -->
	<header class="mast">
		<div class="mast-flank l">
			<span>Magazines, books, prints &amp; hardware</span>
			<span>Concept demo · no live checkout</span>
		</div>
		<h1 class="mast-logo">
			<BmLogo label="" />
			<span class="mast-tag" aria-hidden="true"><i></i>The Store<i></i></span>
			<span class="sr">Bitcoin Magazine — The Store</span>
		</h1>
		<div class="mast-flank r">
			<a href="#shop" onclick={(e) => goCat('Issues', e)}>Issue #42 is on sale →</a>
			<a href="/bitcoin-magazine-demo">Read today’s paper →</a>
		</div>
	</header>

	<nav class="secnav" aria-label="Store categories" bind:this={navEl}>
		<div class="secnav-in" class:bare={!navCats.length}>{@render catLinks()}</div>
	</nav>

	<main id="main">
		<!-- ================= THE FEATURE ================= -->
		<section class="hero" aria-roledescription="carousel" aria-label="Featured in the store" data-spy="top">
			<div class="wrap">
				<div class="hslides">
					{#each slides as s, i}
						<div class="hslide" class:on={i === slide} aria-hidden={i !== slide} inert={i !== slide} role="group" aria-roledescription="slide" aria-label="{i + 1} of {slides.length}">
							<div class="hcopy">
								<p class="eyebrow hk">{s.kicker}</p>
								<h2 class="hh" aria-label={s.headline}>
									{#each s.headline.split(' ') as w, j}<span class="w" aria-hidden="true"><span style="--i:{j}">{w}</span></span>{' '}{/each}
								</h2>
								<p class="hsub">{s.sub}</p>
								<div class="hcta">
									<a class="btn-sub big" href={s.to === 'Vault' ? '#collect' : '#shop'} onclick={(e) => goCat(s.to, e)}>{s.cta} <span aria-hidden="true">→</span></a>
									<span class="hprice">{s.price}</span>
								</div>
								<p class="trust"><span>⚡ Lightning &amp; on-chain</span><span>◆ Stripe cards</span><span>✓ We own your order data</span></p>
							</div>
							<figure class="hfig">
								<button class="plate hplate" onclick={() => openQuick(s.p)} aria-label="Quick view: {s.p.title}">
									{@render pic(s.p, '', i === 0)}
									<span class="qhint">Quick view</span>
								</button>
								<figcaption><span>Plate {String(i + 1).padStart(2, '0')}</span><span>{s.p.title} · {s.p.price}</span></figcaption>
							</figure>
						</div>
					{/each}
				</div>

				<div class="hctl">
					<div class="dots">
						{#each slides as s, i}
							<button class="dot" class:on={i === slide} aria-label="Show: {s.headline}" aria-current={i === slide ? 'true' : undefined} onclick={() => go(i)}>
								<span><i onanimationend={() => go(slide + 1)}></i></span>
							</button>
						{/each}
					</div>
					<span class="hcount mono">{String(slide + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}</span>
					<div class="harrows">
						<button class="icon-btn" aria-label="Previous feature" onclick={() => go(slide - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 6 8.5 12l6 6" /></svg></button>
						<button class="icon-btn" aria-label="Next feature" onclick={() => go(slide + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 6 6 6-6 6" /></svg></button>
					</div>
				</div>
			</div>
		</section>

		<!-- also featured -->
		<section class="feat wrap" aria-label="Also featured">
			{#each features as f, i}
				<button class="fw" style="--d:{i}" onclick={() => openQuick(f.p)}>
					<span class="plate fplate">{@render pic(f.p, '', false)}</span>
					<span class="ftext">
						<span class="eyebrow">{f.label}</span>
						<span class="ftitle"><span class="u">{f.p.title}</span></span>
						<span class="fprice">{f.p.price}</span>
					</span>
				</button>
			{/each}
		</section>

		<!-- ================= THE COLLECTOR'S VAULT ================= -->
		{#if collectors.length && load === 'ready'}
		<section class="vault" id="collect" aria-labelledby="vault-h" data-spy="vault">
			<div class="wrap">
				<div class="vhead" data-reveal>
					<div>
						<p class="eyebrow">The Collector’s Vault</p>
						<h2 id="vault-h">History you can <em>hold.</em></h2>
					</div>
					<p class="vsub">
						Historic issues and limited-edition fine-art prints — the pieces that make Bitcoin
						Magazine a collection, not a catalog.
					</p>
				</div>
				<div class="vgrid" data-reveal>
					{#each collectors as p (p.id)}
						{@render card(p, true)}
					{/each}
				</div>
			</div>
		</section>
		{/if}

		<!-- ================= THE CATALOGUE ================= -->
		<section class="shop wrap" id="shop" aria-labelledby="shop-h" data-spy="shop">
			<div class="sec-head">
				<h2 id="shop-h">The Store</h2>
				{#if load === 'ready'}<span class="upd">{shown.length} {shown.length === 1 ? 'piece' : 'pieces'}{active === 'All' ? '' : ` · ${active}`}</span>{/if}
			</div>
			{#if cats.length > 2}
				<div class="filters" role="toolbar" aria-label="Filter the store by category">
					{#each cats as c}
						<button class:on={active === c} aria-pressed={active === c} onclick={() => (active = c)}>{c}</button>
					{/each}
				</div>
			{/if}
			{#if searching}
				<div class="srow">
					<span>{shown.length} result{shown.length === 1 ? '' : 's'} for “{query}”</span>
					<button class="btn-ghost sm" onclick={() => (query = '')}>Clear search</button>
				</div>
			{/if}
			{#if load === 'loading'}
				<div class="grid" aria-busy="true" aria-label="Loading the store">
					{#each Array(8) as _}
						<div class="skel" aria-hidden="true"><span class="plate"></span><i></i><i></i><i></i></div>
					{/each}
				</div>
			{:else if load === 'error'}
				<div class="empty" role="alert">
					<p>The store didn’t load.</p>
					<button class="btn-ghost" onclick={retry}>Try again</button>
				</div>
			{:else if catalog.length === 0}
				<div class="empty">
					<p>The shelves are empty right now. Check back soon.</p>
					<a class="btn-ghost" href="/bitcoin-magazine-demo">Back to the magazine →</a>
				</div>
			{:else if shown.length === 0}
				<div class="empty">
					<p>Nothing here matches{searching ? ` “${query}”` : ''}.</p>
					<button class="btn-ghost" onclick={() => { query = ''; active = 'All'; }}>Show everything</button>
				</div>
			{/if}
			<div class="grid" hidden={load !== 'ready'}>
				{#each shown as p (p.id)}
					<div class="cell" animate:flip={{ duration: reduced ? 0 : 420 }} in:fade={{ duration: reduced ? 0 : 260 }}>
						{@render card(p, false)}
					</div>
				{/each}
			</div>
		</section>

		<!-- ================= WHY IT'S BUILT THIS WAY ================= -->
		<section class="band wrap" aria-label="How this store runs" data-reveal>
			<div class="bitem"><span class="bglyph" aria-hidden="true">₿</span><h3>Bitcoin-native checkout</h3><p>Lightning, on-chain, or card — one flow, your rails.</p></div>
			<div class="bitem"><span class="bglyph" aria-hidden="true">◇</span><h3>You own the data</h3><p>Every order, customer, and payout lives in our database — not Shopify’s.</p></div>
			<div class="bitem"><span class="bglyph" aria-hidden="true">◆</span><h3>One backend, two brands</h3><p>Same engine that runs BMAG auctions, skinned for Bitcoin Magazine.</p></div>
		</section>
	</main>

	<!-- ================= FOOTER (shared with the magazine) ================= -->
	<BmFooter {tip} {theme} year={2026} home="/bitcoin-magazine-demo" onsearch={() => (searchOpen = true)} ontheme={toggleTheme} />

	<!-- ================= SEARCH PALETTE ================= -->
	{#if searchOpen}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="sp-back" onclick={closeSearch}></div>
		<div class="sp" role="dialog" aria-modal="true" aria-label="Search the store" use:trap>
			<div class="sp-field">
				{@render searchIcon()}
				<input
					data-autofocus
					bind:value={sq}
					onkeydown={searchKey}
					placeholder="Search issues, books, prints, hardware…"
					aria-label="Search the store"
					aria-controls="sp-list"
					aria-activedescendant={rows ? `sp-${sel}` : undefined}
					autocomplete="off"
					spellcheck="false"
				/>
				<button class="sp-esc" onclick={closeSearch} aria-label="Close search"><kbd>esc</kbd></button>
			</div>
			{#if catHits.length}
				<div class="sp-secs">
					{#each catHits as c}
						<a href={c.to === 'Vault' ? '#collect' : '#shop'} onclick={(e) => { closeSearch(); goCat(c.to, e); }}>{c.label} →</a>
					{/each}
				</div>
			{/if}
			<p class="sp-h">{sq.trim() ? `${hits.length} result${hits.length === 1 ? '' : 's'}` : 'Popular right now'}</p>
			<ul id="sp-list" role="listbox" aria-label="Products">
				{#each results as p, i (p.id)}
					<!-- svelte-ignore a11y_click_events_have_key_events (keyboard handled on the combobox input) -->
					<li id="sp-{i}" role="option" aria-selected={i === sel} class:sel={i === sel} onmouseenter={() => (sel = i)} onclick={() => pick(p)}>
						<span class="plate sp-plate">{@render pic(p, '', true)}</span>
						<span class="sp-body">
							<span class="sp-cat">{p.cat}{p.tag ? ` · ${p.tag}` : ''}</span>
							<span class="sp-t">{@html mark(p.title)}</span>
						</span>
						<span class="sp-px">{p.auction ? p.auction.bid : p.status === 'sold_out' ? 'Sold out' : p.price}</span>
					</li>
				{:else}
					<li class="sp-empty">Nothing matches “{sq}”. Try a category like <b>Books</b> or <b>Prints</b>.</li>
				{/each}
				{#if gridHits}
					<!-- svelte-ignore a11y_click_events_have_key_events -->
					<li id="sp-{results.length}" role="option" aria-selected={sel === results.length} class="sp-all" class:sel={sel === results.length} onmouseenter={() => (sel = results.length)} onclick={showAll}>
						Show all {gridHits} in the store <span aria-hidden="true">→</span>
					</li>
				{/if}
			</ul>
			<div class="sp-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> quick view</span><span><kbd>/</kbd> search</span></div>
		</div>
	{/if}

	<!-- ================= BAG ================= -->
	{#if bagOpen}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="scrim" onclick={() => (bagOpen = false)} transition:fade={{ duration: reduced ? 0 : 200 }}></div>
		<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="bag-h" use:trap transition:fly={{ x: 60, duration: reduced ? 0 : 320, opacity: 0 }}>
			<header class="dr-head">
				<h2 id="bag-h">Your bag <span class="mono">{bagCount}</span></h2>
				<button class="icon-btn" data-autofocus aria-label="Close bag" onclick={() => (bagOpen = false)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
			</header>
			{#if bag.length}
				<ul class="dr-list">
					{#each bag as l (l.key)}
						<li animate:flip={{ duration: reduced ? 0 : 300 }}>
							<span class="plate dr-plate">{@render pic({ id: l.key, img: l.img, cat: l.cat ?? l.title }, '', true)}</span>
							<div class="dr-body">
								{#if l.cat}<p class="dr-cat">{l.cat}</p>{/if}
								<p class="dr-t">{l.title}</p>
								{#if l.option}<p class="dr-opt">{l.option}</p>{/if}
								<div class="dr-row">
									<div class="qty" role="group" aria-label="Quantity of {l.title}">
										<button aria-label="Remove one" onclick={() => step(l.key, -1)}>−</button>
										<span aria-live="polite">{l.qty}</span>
										<button aria-label="Add one" disabled={atCap(l)} onclick={() => step(l.key, 1)}>+</button>
									</div>
									<span class="dr-px">{l.price}</span>
								</div>
								<button class="dr-rm" onclick={() => removeLine(l.key)} aria-label="Remove {l.title} from bag">Remove</button>
							</div>
						</li>
					{/each}
				</ul>
				<footer class="dr-foot">
					<p class="dr-sub"><span>Subtotal</span><b>{hasFrom ? 'From ' : ''}{money(subtotal)}</b></p>
					<p class="dr-pay"><span>⚡ Lightning</span><span>₿ On-chain</span><span>◆ Card</span></p>
					<button class="btn-sub wide" aria-disabled="true">Checkout</button>
					<p class="dr-note">Concept demo — checkout isn’t live. Free tracked shipping over $100.</p>
				</footer>
			{:else}
				<div class="dr-empty">
					<p class="dr-e1">Your bag is empty.</p>
					<p>Add an issue, a book or a print and it will wait for you here.</p>
					<button class="btn-ghost" onclick={() => { bagOpen = false; goCat('All'); }}>Browse the store →</button>
				</div>
			{/if}
		</div>
	{/if}

	<!-- ================= QUICK VIEW ================= -->
	{#if quick}
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="qv-scrim" onclick={closeQuick}>
			<div class="qv" role="dialog" tabindex="-1" aria-modal="true" aria-label={quick.title} use:trap onclick={(e) => e.stopPropagation()}>
				<button class="icon-btn qv-close" aria-label="Close" onclick={closeQuick}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button>
				<div class="plate qv-plate">
					{@render pic(quick, quick.title, true)}
					{@render tags(quick)}
				</div>
				<div class="qv-body">
					<p class="eyebrow">{quick.cat}</p>
					<h3>{quick.title}</h3>
					<p class="qv-blurb">
						{quick.blurb ??
							'An original piece from the Bitcoin Magazine store, fulfilled worldwide. Pay in Bitcoin over Lightning or on-chain, or with a card at checkout.'}
					</p>
					{#if quick.auction}
						<dl class="qv-lot">
							<div><dt>{ended(quick) ? 'Winning bid' : 'Current bid'}</dt><dd>{quick.auction.bid}</dd></div>
							<div><dt>Bids</dt><dd>{quick.auction.bids}</dd></div>
							<div><dt>Time left</dt><dd>{timeLeft(quick)}</dd></div>
						</dl>
						<button class="btn-sub big wide" data-autofocus aria-disabled="true">{ended(quick) ? 'Auction ended' : 'Place a bid'}</button>
						<p class="dr-note">Concept demo — bidding isn’t live.</p>
					{:else}
						{#if hasOptions(quick)}
							<div class="qv-opts" role="group" aria-label="Choose a format">
								{#each quick.options ?? [] as o}
									<button class="qv-opt" class:on={chosen === o.label} aria-pressed={chosen === o.label} onclick={() => (chosen = o.label)}>
										<span>{o.label}</span><b>{o.price}</b>
									</button>
								{/each}
							</div>
						{/if}
						<p class="qv-price" class:opt={hasOptions(quick)}>{quickOpt?.price ?? quick.price}</p>
						{#if quick.stock != null && quick.stock <= 5 && buyable(quick)}<p class="cstock">Only {quick.stock} left</p>{/if}
						<p class="dr-pay"><span>⚡ Lightning</span><span>₿ On-chain</span><span>◆ Card</span></p>
						{#if buyable(quick)}
							<button class="btn-sub big wide" data-autofocus onclick={quickAdd}>{quick.status === 'preorder' ? 'Pre-order' : 'Add to bag'}</button>
						{:else}
							<button class="btn-sub big wide" data-autofocus aria-disabled="true">Sold out</button>
						{/if}
						<p class="dr-note">Free tracked shipping over $100 · Ships in 2–3 business days</p>
					{/if}
				</div>
			</div>
		</div>
	{/if}
</div>

{#snippet tags(p: Product)}
	{#if p.status === 'sold_out'}
		<span class="ptag dark">Sold out</span>
	{:else if p.auction}
		<span class="ptag dark" class:live={!ended(p)}>{#if !ended(p)}<i></i>{/if}{ended(p) ? 'Auction ended' : 'Live auction'}</span>
	{:else if p.status === 'preorder'}
		<span class="ptag">Pre-order{p.tag ? ` · ${p.tag}` : ''}</span>
	{:else if p.tag}
		<span class="ptag">{p.tag}</span>
	{/if}
{/snippet}

{#snippet card(p: Product, big: boolean)}
	<!-- the title is the real control; the whole card is a pointer convenience -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
	<article class="card" class:big class:sold={p.status === 'sold_out'} onclick={() => openQuick(p)}>
		<div class="plate">
			{@render pic(p, '', false)}
			{@render tags(p)}
			<span class="qhint" aria-hidden="true">Quick view</span>
		</div>
		<div class="cbody">
			<p class="ccat">{p.cat}</p>
			<h3><button class="tlink" title={p.title} onclick={(e) => { e.stopPropagation(); openQuick(p); }} aria-label="Quick view: {p.title}"><span class="u">{p.title}</span></button></h3>
			{#if big && p.blurb}<p class="cblurb">{p.blurb}</p>{/if}
			{#if p.stock != null && p.stock <= 5 && buyable(p)}<p class="cstock">Only {p.stock} left</p>{/if}
			<div class="crow">
				{#if p.auction}
					<span class="cprice lot"><small>{ended(p) ? 'Sold for' : 'Current bid'} · {p.auction.bids} bids</small>{p.auction.bid}<small class="ctime">{timeLeft(p)}</small></span>
					<button class="add" onclick={(e) => { e.stopPropagation(); openQuick(p); }} aria-label="{ended(p) ? 'View' : 'Bid on'} {p.title}">{ended(p) ? 'View' : 'Bid'}</button>
				{:else}
					<span class="cprice">{p.price}</span>
					{#if buyable(p)}
						<button class="add" class:done={justAdded === p.id} onclick={(e) => { e.stopPropagation(); add(p); }} aria-label={hasOptions(p) ? `Choose a format for ${p.title}` : p.status === 'preorder' ? `Pre-order ${p.title}` : `Add ${p.title} to bag`}>
							{justAdded === p.id ? 'Added ✓' : hasOptions(p) ? 'Choose' : p.status === 'preorder' ? 'Pre-order' : 'Add'}
						</button>
					{:else}
						<button class="add" disabled onclick={(e) => e.stopPropagation()}>Sold out</button>
					{/if}
				{/if}
			</div>
		</div>
	</article>
{/snippet}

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
	:global(html:has(.bm)) { background: #0c0c0d; scroll-padding-top: 104px; }
	:global(html[data-bm-theme='paper']:has(.bm)) { background: #f2ede3; }

	.bm :global(*) { box-sizing: border-box; }
	.bm :global(::selection) { background: var(--accent); color: #1a1206; }
	.bm a { color: inherit; text-decoration: none; }
	.bm :global(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 3px; border-radius: 3px; }
	h1, h2, h3, p, figure, ul { margin: 0; }
	ul { list-style: none; padding: 0; }
	h2, h3 { font-family: var(--serif); font-weight: 500; letter-spacing: -0.012em; }
	em { font-family: var(--serif); font-style: italic; color: var(--accent-text); font-weight: 400; }
	button { font-family: inherit; color: inherit; }
	.show-s { display: none; }
	.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
	.mono { font-family: var(--mono); }
	.wrap { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.skip { position: fixed; top: 8px; left: 8px; z-index: 100; padding: 10px 14px; background: var(--accent); color: var(--on-accent) !important; font-weight: 700; border-radius: 6px; transform: translateY(-150%); transition: transform .2s; }
	.skip:focus { transform: none; }

	.eyebrow { font: 700 10.5px/1.3 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); }
	.u { background-image: linear-gradient(currentColor, currentColor); background-size: 0% 1px; background-position: 0 100%; background-repeat: no-repeat; transition: background-size .45s var(--ease); padding-bottom: 1px; }
	.card:hover .u, .fw:hover .u, .tlink:focus-visible .u { background-size: 100% 1px; }

	.btn-sub { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: var(--accent); color: var(--on-accent) !important; border: none; border-radius: 999px; padding: 9px 18px; font: 700 12.5px/1 var(--sans); letter-spacing: .02em; cursor: pointer; transition: transform .2s var(--ease), box-shadow .2s, filter .2s; white-space: nowrap; }
	.btn-sub:hover { transform: translateY(-1px); box-shadow: 0 10px 26px -10px var(--accent); filter: brightness(1.06); }
	.btn-sub.wide { width: 100%; padding: 14px; }
	.btn-sub.big { padding: 16px 28px; font-size: 14px; }
	.btn-sub[aria-disabled='true'] { opacity: .55; cursor: not-allowed; transform: none; box-shadow: none; filter: none; }
	.btn-ghost { display: inline-flex; align-items: center; min-height: 40px; padding: 0 20px; border-radius: 999px; border: 1px solid var(--line2); background: none; font: 700 12.5px/1 var(--sans); cursor: pointer; transition: border-color .2s, color .2s; }
	.btn-ghost:hover { border-color: var(--accent); color: var(--accent-text); }
	.btn-ghost.sm { padding: 0 14px; font-size: 11.5px; }
	.icon-btn { display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s, color .2s; }
	.icon-btn:hover { border-color: var(--accent); color: var(--accent-text); }
	.icon-btn svg, .search-pill svg, .bag-btn svg, .sp-field svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; flex-shrink: 0; }
	kbd { font: 600 10px/1 var(--mono); padding: 3px 5px; border-radius: 4px; border: 1px solid var(--line2); color: var(--muted); background: var(--chip); }

	/* the plate: every product shot is a square on white, so it is multiplied
	   onto a cream card and reads as a printed plate in both themes */
	.plate { position: relative; display: block; aspect-ratio: 1; background: var(--plate); border-radius: 8px; overflow: hidden; transition: background-color .4s ease; }
	.plate img { display: block; width: 100%; height: 100%; object-fit: contain; mix-blend-mode: multiply; transition: transform .7s var(--ease); }
	.noimg { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; color: #6f695f; }
	.noimg b { font: 500 clamp(28px, 30cqw, 96px)/1 var(--serif); color: #15130f; opacity: .22; }
	.noimg span { font: 500 10px/1 var(--mono); letter-spacing: .04em; white-space: nowrap; }
	.plate { container-type: inline-size; }
	.fplate .noimg span, .sp-plate .noimg span, .dr-plate .noimg span { display: none; }
	.ptag.dark { background: #15130f; color: #f3eee5; display: inline-flex; align-items: center; gap: 6px; }
	.ptag.live i { width: 6px; height: 6px; border-radius: 50%; background: #ff5a4d; animation: blink 1.6s ease-in-out infinite; flex-shrink: 0; }
	@keyframes blink { 50% { opacity: .25; } }
	.card.sold .plate img { opacity: .45; filter: grayscale(1); }
	.stress { padding: 8px 16px; background: var(--fg); color: var(--bg); font: 500 11px/1.4 var(--mono); text-align: center; }
	.stress a { text-decoration: underline !important; }
	.ptag { position: absolute; top: 10px; left: 10px; max-width: calc(100% - 20px); background: var(--accent); color: var(--on-accent); font: 700 9.5px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; padding: 5px 7px 4px; border-radius: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.qhint { position: absolute; right: 10px; bottom: 10px; background: #15130f; color: #f3eee5; font: 600 10px/1 var(--mono); padding: 7px 9px; border-radius: 999px; opacity: 0; transform: translateY(6px); transition: opacity .25s, transform .25s var(--ease); pointer-events: none; }
	.card:hover .qhint, .hplate:hover .qhint, .hplate:focus-visible .qhint, .card:has(.tlink:focus-visible) .qhint { opacity: 1; transform: none; }
	.card:hover .plate img, .hplate:hover img, .fw:hover .plate img { transform: scale(1.045); }

	/* ============================================================
	   COMPACT BAR
	   ============================================================ */
	.bar { position: fixed; top: 0; left: 0; right: 0; z-index: 60; background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(16px) saturate(150%); -webkit-backdrop-filter: blur(16px) saturate(150%); border-bottom: 1px solid var(--line); transform: translateY(-105%); transition: transform .45s var(--ease); }
	.bar.show { transform: none; }
	.bar-in { max-width: var(--max); margin: 0 auto; padding: 8px var(--gut); display: flex; align-items: center; gap: 28px; }
	.bar-logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; min-height: 40px; }
	.bar-logo :global(svg) { height: 26px; width: auto; color: var(--fg); }
	.bar-tag, .mast-tag { font: 700 10px/1 var(--sans); letter-spacing: .36em; text-transform: uppercase; color: var(--accent-text); }
	.bar-tag { padding-left: 12px; border-left: 1px solid var(--line2); line-height: 18px; }
	.bar-nav { display: flex; align-items: center; gap: 22px; flex: 1; min-width: 0; overflow-x: auto; scrollbar-width: none; }
	.bar-nav::-webkit-scrollbar { display: none; }
	.bar-nav a { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 15px 0 14px; transition: color .2s; }
	.bar-nav a:hover { color: var(--fg); }
	.bar-nav a.on { color: var(--fg); box-shadow: inset 0 -2px 0 var(--accent); }
	.bar-nav .bar-back { font: 500 11.5px/1 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); padding-right: 22px; border-right: 1px solid var(--line2); }
	.bar-nav .bar-back:hover { color: var(--accent-text); }
	.bar-r { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
	.bar .search-pill { min-width: 230px; }
	.bar .search-pill span { flex: 1; text-align: left; }

	.search-pill { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; background: var(--chip); border: 1px solid var(--line); color: var(--fg2); border-radius: 999px; padding: 0 10px 0 14px; font: 500 11.5px/1 var(--mono); cursor: pointer; transition: border-color .2s, color .2s; }
	.search-pill:hover { border-color: var(--accent); color: var(--fg); }
	.search-pill kbd { background: var(--bg); border-color: var(--line); }

	.bag-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 6px 0 14px; border-radius: 999px; border: 1px solid var(--accent); background: none; color: var(--fg); font: 700 12px/1 var(--sans); letter-spacing: .02em; cursor: pointer; transition: background-color .2s, color .2s; }
	.bag-btn b { display: grid; place-items: center; min-width: 26px; height: 26px; padding: 0 7px; border-radius: 999px; background: var(--accent); color: var(--on-accent); font: 700 11.5px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.bag-btn:hover { background: color-mix(in srgb, var(--accent) 16%, transparent); }
	.bag-btn.pulse b { animation: pop .5s var(--ease); }
	@keyframes pop { 40% { transform: scale(1.35); } }

	/* ============================================================
	   UTILITY STRIP + MASTHEAD + CATEGORY NAV
	   ============================================================ */
	.util { max-width: var(--max); margin: 0 auto; padding: 8px var(--gut); display: flex; align-items: center; gap: 24px; font: 500 11.5px/1 var(--mono); color: var(--fg2); border-bottom: 1px solid var(--line); }
	.util-l { display: flex; align-items: center; gap: 12px; white-space: nowrap; }
	.util-l b { color: var(--fg); font-weight: 600; font-variant-numeric: tabular-nums; }
	.back { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; color: var(--fg); font-weight: 600; transition: color .2s; }
	.back > span:first-child { transition: transform .3s var(--ease); }
	.back:hover { color: var(--accent-text); }
	.back:hover > span:first-child { transform: translateX(-3px); }
	.sep { width: 1px; height: 12px; background: var(--line2); }
	.util-tape { display: flex; gap: 22px; margin: 0 auto; white-space: nowrap; overflow: hidden; }
	.tk { display: inline-flex; gap: 7px; align-items: baseline; }
	.tk i { font-style: normal; color: var(--muted); }
	.tk b { color: var(--fg); font-weight: 600; }
	.util-r { display: flex; align-items: center; gap: 10px; margin-left: auto; }
	.theme-btn { display: inline-flex; align-items: center; gap: 8px; min-height: 40px; background: none; border: none; color: var(--fg2); font: 500 11.5px/1 var(--mono); cursor: pointer; padding: 0 4px; }
	.tg { position: relative; width: 30px; height: 17px; border-radius: 99px; background: var(--chip); border: 1px solid var(--line2); }
	.tg i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: var(--fg); transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
	.theme-btn[aria-pressed='true'] .tg i { transform: translateX(13px); background: var(--accent); }

	.mast { max-width: var(--max); margin: 0 auto; padding: 30px var(--gut) 24px; display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 24px; }
	.mast-logo { display: flex; flex-direction: column; align-items: center; gap: 14px; }
	.mast-logo :global(svg) { width: clamp(240px, 36vw, 500px); height: auto; color: var(--fg); animation: wipe 1.1s cubic-bezier(.7,0,.2,1) both .05s; }
	@keyframes wipe { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0 0 0 0); } }
	.mast-tag { display: flex; align-items: center; gap: 14px; font-size: 11px; letter-spacing: .5em; padding-left: .5em; animation: rise .8s var(--ease) both .55s; }
	.mast-tag i { width: clamp(24px, 6vw, 72px); height: 1px; background: var(--line2); }
	.mast-tag i:last-child { margin-left: -.5em; }
	.mast-flank { display: flex; flex-direction: column; gap: 8px; font: 500 11px/1.2 var(--mono); color: var(--muted); animation: rise .8s var(--ease) both .5s; }
	.mast-flank.r { align-items: flex-end; text-align: right; }
	.mast-flank a { color: var(--fg2); transition: color .2s; }
	.mast-flank a:hover { color: var(--accent-text); }
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes up { from { transform: translateY(105%); } }

	.secnav { max-width: var(--max); margin: 0 auto; padding: 0 var(--gut); }
	.secnav-in { display: flex; justify-content: center; gap: clamp(18px, 2.6vw, 40px); border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; animation: rule 1s var(--ease) both .3s; }
	.secnav-in::-webkit-scrollbar { display: none; }
	.secnav-in.bare { border-bottom: none; }
	@keyframes rule { from { clip-path: inset(0 50% 0 50%); } to { clip-path: inset(0 0 0 0); } }
	.secnav-in a { position: relative; font: 700 11.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; padding: 16px 0 15px; transition: color .2s; }
	.secnav-in a::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: var(--accent); transform: scaleX(0); transition: transform .3s var(--ease); }
	.secnav-in a:hover, .secnav-in a.on { color: var(--fg); }
	.secnav-in a:hover::after, .secnav-in a.on::after { transform: scaleX(1); }

	/* ============================================================
	   THE FEATURE
	   ============================================================ */
	.hero { position: relative; border-bottom: 1px solid var(--line); overflow: hidden; }
	.hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(60% 90% at 82% 40%, color-mix(in srgb, var(--accent) 13%, transparent), transparent 70%); pointer-events: none; }
	.hero .wrap { position: relative; padding-top: clamp(28px, 4.4vw, 60px); padding-bottom: 22px; }
	.hslides { display: grid; }
	.hslide { grid-area: 1 / 1; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 460px); align-items: center; gap: clamp(28px, 6vw, 96px); opacity: 0; visibility: hidden; transition: opacity .5s ease, visibility 0s .5s; }
	.hslide.on { opacity: 1; visibility: visible; transition: opacity .5s ease; }
	.hk { margin-bottom: 18px; }
	.hh { font: 500 clamp(40px, 6.4vw, 92px)/.96 var(--serif); letter-spacing: -0.03em; margin-bottom: 22px; text-wrap: balance; }
	.hh .w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .12em; margin-bottom: -.12em; }
	.hh .w > span { display: inline-block; }
	.hslide.on .hh .w > span { animation: up .9s var(--ease) both; animation-delay: calc(.1s + var(--i) * 60ms); }
	.hslide.on .hk { animation: rise .7s var(--ease) both; }
	.hslide.on .hsub { animation: rise .8s var(--ease) both .3s; }
	.hslide.on .hcta { animation: rise .8s var(--ease) both .4s; }
	.hslide.on .trust { animation: rise .8s var(--ease) both .5s; }
	.hsub { font: 400 clamp(17px, 1.5vw, 20px)/1.5 var(--serif); color: var(--fg2); max-width: 46ch; margin-bottom: 26px; }
	.hcta { display: flex; align-items: center; flex-wrap: wrap; gap: 14px 20px; margin-bottom: 22px; }
	.hprice { font: 600 14px/1 var(--mono); }
	.trust { display: flex; flex-wrap: wrap; gap: 8px 18px; font: 500 11px/1.3 var(--mono); color: var(--muted); }
	.hfig { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
	.hplate { width: 100%; padding: 0; border: none; cursor: pointer; border-radius: 10px; box-shadow: 0 40px 80px -40px rgba(0, 0, 0, .55); }
	.hslide.on .hplate { animation: reveal 1.2s cubic-bezier(.7,0,.2,1) both; }
	.hslide.on .hplate img { animation: settle 1.6s var(--ease) both; }
	@keyframes reveal { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes settle { from { transform: scale(1.14); } }
	.hfig figcaption { display: flex; justify-content: space-between; gap: 12px; font: 500 11px/1.3 var(--mono); color: var(--muted); }
	.hfig figcaption span:first-child { white-space: nowrap; }
	.hfig figcaption span:last-child { text-align: right; }

	.hctl { display: flex; align-items: center; gap: 16px; margin-top: clamp(18px, 3vw, 36px); }
	.dots { display: flex; }
	.dot { display: flex; align-items: center; width: 52px; height: 44px; padding: 0 4px; background: none; border: none; cursor: pointer; }
	.dot span { display: block; width: 100%; height: 3px; border-radius: 3px; background: var(--line2); overflow: hidden; }
	.dot i { display: block; width: 0; height: 100%; background: var(--accent); }
	.dot.on i { animation: fill 7s linear forwards; }
	.hero:hover .dot.on i, .hero:focus-within .dot.on i, .bm:has(.sp, .drawer, .qv) .dot.on i { animation-play-state: paused; }
	@keyframes fill { to { width: 100%; } }
	.hcount { white-space: nowrap; font-size: 11px; color: var(--muted); font-variant-numeric: tabular-nums; }
	.harrows { display: flex; gap: 8px; margin-left: auto; }

	/* also featured */
	.feat { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
	.fw { display: flex; align-items: center; gap: 16px; min-width: 0; padding: 20px 24px; background: none; border: none; border-left: 1px solid var(--line); text-align: left; cursor: pointer; animation: rise .8s var(--ease) both; animation-delay: calc(.6s + var(--d) * 90ms); }
	.fw:first-child { border-left: none; padding-left: 0; }
	.fplate { width: 68px; flex-shrink: 0; border-radius: 6px; }
	.ftext { display: flex; flex-direction: column; gap: 6px; min-width: 0; }
	.ftitle { font: 500 19px/1.15 var(--serif); letter-spacing: -0.01em; }
	.fprice { font: 500 12px/1 var(--mono); color: var(--fg2); }

	/* ============================================================
	   VAULT + CATALOGUE
	   ============================================================ */
	.vault { background: var(--bg2); border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); padding: clamp(48px, 6vw, 88px) 0; transition: background-color .4s ease; }
	.vhead { display: flex; justify-content: space-between; align-items: flex-end; gap: 32px; margin-bottom: clamp(26px, 3vw, 40px); }
	.vhead h2 { font: 500 clamp(40px, 5.2vw, 76px)/.98 var(--serif); letter-spacing: -0.025em; margin-top: 14px; }
	.vsub { font: 400 18px/1.5 var(--serif); color: var(--fg2); max-width: 40ch; }
	.vgrid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(20px, 2.6vw, 40px) clamp(16px, 2vw, 28px); }

	.shop { padding-top: clamp(48px, 6vw, 88px); padding-bottom: clamp(48px, 6vw, 88px); }
	.sec-head { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; border-bottom: 1px solid var(--fg); padding-bottom: 12px; }
	.sec-head h2 { font: 500 clamp(34px, 3.4vw, 48px)/1 var(--serif); letter-spacing: -0.02em; }
	.upd { font: 500 11px/1 var(--mono); color: var(--muted); white-space: nowrap; }
	.filters { display: flex; gap: 6px; padding: 12px 0; border-bottom: 1px solid var(--line); overflow-x: auto; scrollbar-width: none; }
	.filters::-webkit-scrollbar { display: none; }
	.filters button { min-height: 40px; background: none; border: 1px solid transparent; color: var(--fg2); padding: 0 14px; border-radius: 999px; font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; cursor: pointer; white-space: nowrap; transition: color .2s, background-color .2s, border-color .2s; }
	.filters button:hover { color: var(--fg); border-color: var(--line2); }
	.filters button.on { background: var(--fg); color: var(--bg); }
	.srow { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 14px 0 0; font: 500 12px/1.3 var(--mono); color: var(--fg2); }
	.empty { display: flex; flex-direction: column; align-items: center; gap: 18px; margin-top: 28px; padding: 56px 20px; text-align: center; border: 1px dashed var(--line2); border-radius: 12px; }
	.empty p { font: 400 22px/1.3 var(--serif); color: var(--fg2); }
	.grid { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(24px, 3vw, 44px) clamp(14px, 1.8vw, 24px); margin-top: 28px; }
	.cell { min-width: 0; }

	.card { display: flex; flex-direction: column; gap: 14px; height: 100%; cursor: pointer; }
	.cbody { display: flex; flex-direction: column; flex: 1; min-width: 0; }
	.ccat { font: 700 10px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 8px; }
	.card h3 { font: 500 19px/1.18 var(--serif); margin-bottom: 12px; }
	.card h3, .ftitle, .sp-t, .dr-t, .qv-body h3 { overflow-wrap: anywhere; }
	.card.big h3 { font-size: clamp(20px, 1.8vw, 25px); }
	.tlink { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; line-clamp: 3; overflow: hidden; padding: 0 0 2px; width: 100%; background: none; border: none; font: inherit; letter-spacing: inherit; text-align: left; cursor: pointer; }
	.cblurb { font: 400 15.5px/1.45 var(--serif); color: var(--fg2); margin: -4px 0 12px; }
	.crow { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: auto; padding-top: 10px; border-top: 1px solid var(--line); }
	.cprice { font: 600 13.5px/1 var(--mono); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.add { min-height: 40px; min-width: 60px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line2); background: none; font: 700 11.5px/1 var(--sans); letter-spacing: .04em; cursor: pointer; white-space: nowrap; transition: border-color .2s, background-color .2s, color .2s; }
	.add:hover { border-color: var(--accent); background: var(--accent); color: var(--on-accent); }
	.add.done { border-color: var(--accent); color: var(--accent-text); background: none; }
	.add:disabled { border-color: var(--line); color: var(--muted); background: none; cursor: not-allowed; }
	.cstock { font: 600 11px/1 var(--mono); color: var(--down); margin: -2px 0 12px; }
	.cprice.lot { display: flex; flex-direction: column; gap: 5px; white-space: normal; min-width: 0; overflow-wrap: anywhere; }
	.cprice small { font: 500 10px/1.2 var(--mono); color: var(--muted); }
	.cprice .ctime { color: var(--fg2); font-variant-numeric: tabular-nums; }
	.qty button:disabled { color: var(--line2); cursor: not-allowed; }

	/* loading: the grid's shape, shimmering */
	.skel { display: flex; flex-direction: column; gap: 12px; }
	.skel .plate, .skel i { background: var(--chip); position: relative; overflow: hidden; }
	.skel i { display: block; height: 12px; border-radius: 4px; width: 40%; }
	.skel i:nth-of-type(2) { height: 18px; width: 85%; }
	.skel i:nth-of-type(3) { width: 30%; margin-top: 8px; }
	.skel .plate::after, .skel i::after { content: ''; position: absolute; inset: 0; background: linear-gradient(100deg, transparent 30%, var(--chip) 50%, transparent 70%); animation: shimmer 1.4s linear infinite; }
	@keyframes shimmer { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
	.grid[hidden] { display: none; }
	.qv-lot { display: grid; grid-template-columns: repeat(3, auto); justify-content: space-between; gap: 12px; margin: auto 0 18px; padding: 14px 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
	.qv-lot dt { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
	.qv-lot dd { margin: 0; font: 600 16px/1.1 var(--mono); font-variant-numeric: tabular-nums; overflow-wrap: anywhere; }

	/* band */
	.band { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--fg); margin-bottom: clamp(48px, 6vw, 88px); }
	.bitem { padding: 28px 28px 4px; border-left: 1px solid var(--line); }
	.bitem:first-child { border-left: none; padding-left: 0; }
	.bglyph { display: block; font: 500 22px/1 var(--mono); color: var(--accent-text); margin-bottom: 18px; }
	.bitem h3 { font-size: 26px; line-height: 1.1; margin-bottom: 10px; }
	.bitem p { font: 400 17px/1.5 var(--serif); color: var(--fg2); max-width: 34ch; }

	/* scroll reveal — content is visible without JS */
	.bm.js :global([data-reveal]) { opacity: 0; transform: translateY(28px); transition: opacity .9s var(--ease), transform .9s var(--ease); }
	.bm.js :global([data-reveal].in) { opacity: 1; transform: none; }

	/* ============================================================
	   SEARCH PALETTE
	   ============================================================ */
	.sp-back, .scrim, .qv-scrim { position: fixed; inset: 0; background: color-mix(in srgb, var(--bg) 60%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); }
	.sp-back { z-index: 90; animation: sp-fade .2s ease; }
	.sp { position: fixed; z-index: 91; top: 12vh; left: 50%; width: min(640px, calc(100vw - 32px)); transform: translateX(-50%); background: var(--card); color: var(--fg); border: 1px solid var(--line2); border-radius: 14px; box-shadow: 0 40px 120px -30px rgba(0,0,0,.65); overflow: hidden; animation: sp-in .28s cubic-bezier(.2,1.2,.4,1); }
	@keyframes sp-fade { from { opacity: 0; } }
	@keyframes sp-in { from { opacity: 0; transform: translate(-50%, 10px) scale(.98); } }
	.sp-field { display: flex; align-items: center; gap: 12px; padding: 10px 10px 10px 18px; border-bottom: 1px solid var(--line); }
	.sp-field svg { width: 19px; height: 19px; stroke: var(--accent); }
	.sp-field input { flex: 1; min-width: 0; height: 40px; background: none; border: none; outline: none; color: var(--fg); font: 400 22px/1.2 var(--serif); }
	.sp-field input::placeholder { color: var(--muted); }
	.sp-field input:focus-visible { outline: none; }
	.sp-field:focus-within { box-shadow: inset 0 -2px 0 var(--accent); }
	.sp-esc { display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; background: none; border: none; cursor: pointer; }
	.sp-secs { display: flex; gap: 8px; padding: 12px 18px 0; flex-wrap: wrap; }
	.sp-secs a { display: inline-flex; align-items: center; min-height: 32px; font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--accent-text); padding: 0 12px; border-radius: 99px; background: var(--chip); }
	.sp-h { padding: 14px 18px 6px; font: 700 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--muted); }
	.sp ul { padding: 4px 8px 8px; max-height: min(56vh, 460px); overflow: auto; }
	.sp li[role='option'] { display: flex; align-items: center; gap: 14px; padding: 8px 10px; border-radius: 8px; cursor: pointer; }
	.sp li.sel { background: var(--chip); }
	.sp-plate { width: 48px; flex-shrink: 0; border-radius: 5px; }
	.sp-body { display: flex; flex-direction: column; gap: 4px; flex: 1; min-width: 0; }
	.sp-cat { font: 700 9.5px/1.2 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--accent-text); }
	.sp-t { font: 500 17px/1.2 var(--serif); }
	.sp-t :global(mark) { background: color-mix(in srgb, var(--accent) 30%, transparent); color: inherit; border-radius: 2px; }
	.sp-px { font: 500 11.5px/1 var(--mono); color: var(--fg2); white-space: nowrap; }
	.sp li.sp-all { min-height: 44px; justify-content: space-between; font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--accent-text); }
	.sp-empty { padding: 18px 10px; color: var(--fg2); font-size: 14px; line-height: 1.5; }
	.sp-foot { display: flex; gap: 18px; padding: 10px 18px; border-top: 1px solid var(--line); font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.sp-foot span { display: inline-flex; gap: 4px; align-items: center; }

	/* ============================================================
	   BAG DRAWER
	   ============================================================ */
	.scrim { z-index: 84; }
	.drawer { position: fixed; z-index: 85; top: 0; right: 0; bottom: 0; width: min(440px, 100vw); display: flex; flex-direction: column; background: var(--card); color: var(--fg); border-left: 1px solid var(--line2); box-shadow: -40px 0 100px -40px rgba(0, 0, 0, .6); }
	.dr-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 16px 16px 24px; border-bottom: 1px solid var(--line); }
	.dr-head h2 { font-size: 30px; line-height: 1; }
	.dr-head h2 span { font-size: 12px; font-weight: 500; color: var(--muted); letter-spacing: 0; margin-left: 6px; vertical-align: middle; }
	.dr-list { flex: 1; overflow-y: auto; padding: 4px 24px; }
	.dr-list li { display: flex; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--line); }
	.dr-plate { width: 76px; height: 76px; flex-shrink: 0; border-radius: 6px; }
	.dr-body { flex: 1; min-width: 0; }
	.dr-cat { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 6px; }
	.dr-t { font: 500 18px/1.2 var(--serif); margin-bottom: 10px; }
	.dr-opt { font: 500 11.5px/1 var(--mono); color: var(--fg2); margin: -4px 0 10px; }
	.dr-rm { display: inline-flex; align-items: center; min-height: 40px; margin: 2px 0 -12px; padding: 0; background: none; border: none; font: 500 11px/1 var(--mono); color: var(--muted); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
	.dr-rm:hover { color: var(--accent-text); }
	.qv-opts { display: flex; flex-wrap: wrap; gap: 8px; margin: auto 0 16px; }
	.qv-opt { display: inline-flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 16px; border-radius: 999px; border: 1px solid var(--line2); background: none; font: 700 12px/1 var(--sans); cursor: pointer; transition: border-color .2s, background-color .2s, color .2s; }
	.qv-opt b { font: 500 12px/1 var(--mono); color: var(--fg2); }
	.qv-opt:hover { border-color: var(--accent); }
	.qv-opt.on { background: var(--fg); border-color: var(--fg); color: var(--bg); }
	.qv-opt.on b { color: inherit; }
	.qv-price.opt { margin-top: 0; }
	.dr-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
	.dr-px { font: 600 12.5px/1 var(--mono); white-space: nowrap; }
	.qty { display: inline-flex; align-items: center; border: 1px solid var(--line2); border-radius: 999px; }
	.qty button { width: 40px; height: 40px; background: none; border: none; border-radius: 50%; font: 500 16px/1 var(--mono); cursor: pointer; transition: color .2s; }
	.qty button:hover { color: var(--accent-text); }
	.qty span { min-width: 20px; text-align: center; font: 600 12.5px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.dr-foot { padding: 18px 24px 22px; border-top: 1px solid var(--line); background: var(--bg2); }
	.dr-sub { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14px; font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--fg2); }
	.dr-sub b { font: 600 20px/1 var(--mono); letter-spacing: 0; text-transform: none; color: var(--fg); }
	.dr-pay { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; font: 500 11px/1 var(--mono); color: var(--fg2); }
	.dr-pay span { border: 1px solid var(--line2); border-radius: 999px; padding: 7px 10px; }
	.dr-note { margin-top: 12px; font: 500 11px/1.5 var(--mono); color: var(--muted); }
	.dr-empty { flex: 1; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 12px; padding: 24px; }
	.dr-empty p { font: 400 17px/1.5 var(--serif); color: var(--fg2); max-width: 30ch; }
	.dr-empty .dr-e1 { font-size: 34px; line-height: 1.05; color: var(--fg); letter-spacing: -0.02em; }
	.dr-empty .btn-ghost { margin-top: 8px; }

	/* ============================================================
	   QUICK VIEW
	   ============================================================ */
	.qv-scrim { z-index: 80; display: grid; place-items: center; padding: 24px; animation: sp-fade .2s ease both; }
	.qv { position: relative; width: min(880px, 100%); max-height: calc(100dvh - 48px); overflow: hidden; display: grid; grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); background: var(--card); color: var(--fg); border: 1px solid var(--line2); border-radius: 14px; box-shadow: 0 40px 120px -30px rgba(0, 0, 0, .65); animation: qv-in .32s var(--ease) both; }
	.qv:focus-visible { outline: none; }
	@keyframes qv-in { from { opacity: 0; transform: translateY(18px) scale(.98); } }
	.qv-close { position: absolute; top: 12px; right: 12px; z-index: 2; background: var(--card); }
	.qv-plate { border-radius: 0; }
	.qv-body { display: flex; flex-direction: column; padding: 44px 36px 32px; overflow-y: auto; }
	.qv-body h3 { font: 500 clamp(28px, 3vw, 38px)/1.05 var(--serif); letter-spacing: -0.02em; margin: 12px 0 14px; }
	.qv-blurb { font: 400 17px/1.5 var(--serif); color: var(--fg2); margin-bottom: 22px; }
	.qv-price { font: 600 24px/1 var(--mono); margin: auto 0 16px; padding-top: 8px; }

	/* ============================================================
	   RESPONSIVE
	   ============================================================ */
	@media (max-width: 1240px) {
		.util-tape .tk:nth-child(2) { display: none; }
		.bar-in { flex-wrap: wrap; row-gap: 0; padding-bottom: 0; }
		.bar-nav { order: 3; flex-basis: 100%; gap: 20px; mask-image: linear-gradient(90deg, #000 88%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); padding-right: 28px; }
		.bar-r { margin-left: auto; }
		.grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
	}
	@media (max-width: 1080px) {
		.bm { --gut: 24px; }
		.util-tape { display: none; }
		.mast-flank { font-size: 10.5px; }
	}
	@media (max-width: 900px) {
		.mast { grid-template-columns: 1fr; }
		.mast-flank { display: none; }
		.hslide { grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 28px; }
		.feat { grid-template-columns: 1fr; }
		.fw, .fw:first-child { border-left: none; border-top: 1px solid var(--line); padding: 14px 0; min-height: 64px; }
		.fw:first-child { border-top: none; }
		.fplate { width: 56px; }
		.vhead { flex-direction: column; align-items: flex-start; gap: 16px; }
		.band { grid-template-columns: 1fr; }
		.bitem, .bitem:first-child { border-left: none; border-top: 1px solid var(--line); padding: 24px 0; }
		.bitem:first-child { border-top: none; }
		.bitem p { max-width: none; }
	}
	@media (max-width: 760px) {
		.bm { --gut: 16px; }
		:global(html:has(.bm)) { scroll-padding-top: 108px; }
		.hide-s { display: none; }
		.show-s { display: initial; }
		.util { gap: 8px; }
		.util-r { gap: 6px; }
		.search-pill { width: 40px; padding: 0; justify-content: center; }
		.search-pill span, .search-pill kbd { display: none; }
		.bar .search-pill { min-width: 0; }
		.theme-btn { padding: 0 6px; }
		.bag-btn { padding-left: 12px; gap: 6px; }
		.bag-btn > span { display: none; }
		.bar-in { gap: 12px; }
		.bar-logo :global(svg) { height: 22px; }
		.mast { padding: 24px var(--gut) 20px; }
		.mast-logo { gap: 12px; }
		.mast-logo :global(svg) { width: min(74vw, 360px); }
		.secnav-in { justify-content: flex-start; gap: 22px; padding-right: 36px; mask-image: linear-gradient(90deg, #000 85%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); }
		.hslide { grid-template-columns: 1fr; gap: 22px; align-items: start; }
		.hfig { order: -1; max-width: min(72vw, 300px); }
		.hsub { margin-bottom: 22px; }
		.hcta .btn-sub { padding: 15px 24px; }
		.vgrid, .grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 12px; }
		.card { gap: 12px; }
		.card h3, .card.big h3 { font-size: 17px; }
		.cblurb { display: none; }
		.ptag { top: 8px; left: 8px; max-width: calc(100% - 16px); font-size: 8.5px; letter-spacing: .06em; padding: 4px 5px 3px; }
		.add { padding: 0 12px; }
		.filters { margin: 0 calc(var(--gut) * -1); padding-left: var(--gut); padding-right: var(--gut); }
		.bitem h3 { font-size: 23px; }
		.sp { top: 8px; }
		.sp-foot { display: none; }
		.sp-field input { font-size: 19px; }
		.qv-scrim { padding: 12px; align-items: end; }
		.qv { grid-template-columns: 1fr; max-height: calc(100dvh - 24px); overflow-y: auto; }
		.qv-plate { aspect-ratio: 4 / 3; }
		.qv-body { padding: 22px 20px 22px; overflow: visible; }
		.qv-price { margin-top: 0; }
		.dr-head { padding-left: 16px; }
		.dr-list { padding: 4px 16px; }
		.dr-foot { padding: 16px 16px 20px; }
		.dr-empty { padding: 16px; }
	}
	@media (max-width: 400px) {
		.bar-in { gap: 8px; }
		.bar-logo { gap: 10px; }
		.bar-logo :global(svg) { height: 20px; }
		.bar-tag { padding-left: 10px; letter-spacing: .24em; }
		.bar-r { gap: 6px; }
		.dot { width: 40px; }
		.hctl { gap: 10px; }
	}
	@media (max-width: 360px) {
		.bar-tag, .hcount { display: none; }
		.hh { font-size: 36px; }
		.cprice { font-size: 12.5px; }
		.sp-px { display: none; }
	}
	/* short screens (a phone on its side): dialogs scroll as one piece */
	@media (max-height: 520px) {
		.drawer { overflow-y: auto; }
		.dr-list { flex: none; overflow: visible; }
		.dr-empty { flex: none; }
		.sp { top: 8px; }
		.sp ul { max-height: calc(100dvh - 150px); }
	}
	@media (max-height: 520px) and (min-width: 560px) {
		.qv-scrim { align-items: center; }
		.qv { grid-template-columns: 220px minmax(0, 1fr); align-items: start; }
		.qv-plate { aspect-ratio: 1; }
	}
	@media (hover: none) {
		.qhint { display: none; }
	}

	@media (prefers-reduced-motion: reduce) {
		.bm *, .bm *::before, .bm *::after { animation: none !important; }
		.bm.js :global([data-reveal]) { opacity: 1; transform: none; transition: none; }
		.hslide, .hslide.on { transition: none; }
		.plate img, .u { transition: none; }
	}
</style>
