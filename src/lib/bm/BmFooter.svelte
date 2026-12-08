<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — site footer. The base of every page:
	   A. sign-off line + the three things people come down here for
	   B. the definitive sitemap (6 groups → 6 / 3 / 2 columns)
	   C. follow row
	   D. BTC Inc. — the parent company and its network
	   E. the wordmark, full bleed
	   F. legal + colophon
	   Inherits the page's theme tokens (--bg, --fg, --accent …).
	   ============================================================ */
	import { onMount } from 'svelte';
	import BmLogo from './BmLogo.svelte';

	import { getLive } from './live.svelte';
	import { yearOf } from './snapshot';
	import { sectionHref, BMTV_PATH, MAG_PATH } from '$lib/data/bm-articles';
	import { STORE_PATH, SUBSCRIBE_HREF } from '$lib/data/bm-store';

	type Theme = 'ink' | 'paper';
	let {
		theme = 'ink',
		home = '',
		admin = '',
		onsearch,
		ontheme
	}: {
		theme?: Theme;
		/** path of the homepage when the footer sits on another page, so its anchors (#print, #chain …) lead back to it */
		home?: string;
		/** store pages: the demo's store admin, linked from the colophon */
		admin?: string;
		onsearch?: () => void;
		ontheme?: (e: MouseEvent) => void;
	} = $props();

	// the block height and the year come from the page's one clock
	const clock = getLive();
	const tip = $derived(clock.tip);
	const year = yearOf(clock.snap.now);

	/* Every link here stays inside the demo, or goes to a BTC Inc. property that is
	   not being redesigned (the conference, BM Pro, the podcast feeds, the apps).
	   Nothing hands the visitor to the live bitcoinmagazine.com or its Shopify store. */
	type L = { t: string; href: string; note?: string };
	const shelf = (cat: string) => `${STORE_PATH}?cat=${encodeURIComponent(cat)}`;

	const groups: { h: string; links: L[] }[] = [
		{
			h: 'Sections',
			links: [
				{ t: 'Latest news', href: sectionHref('News') },
				{ t: 'Markets', href: sectionHref('Markets') },
				{ t: 'Policy', href: sectionHref('Policy') },
				{ t: 'Technology', href: sectionHref('Technology') },
				{ t: 'Mining', href: sectionHref('Mining') },
				{ t: 'Culture', href: sectionHref('Culture') },
				{ t: 'Opinion', href: sectionHref('Opinion') }
			]
		},
		{
			h: 'Watch & Listen',
			links: [
				{ t: 'BMTV', href: BMTV_PATH, note: 'Live' },
				{ t: 'Videos', href: `${BMTV_PATH}#episodes` },
				{ t: 'Bitcoin Magazine Podcast', href: 'https://open.spotify.com/show/1IxBiqXrUwWUgwiQwKWwxk' },
				{ t: 'Apple Podcasts', href: 'https://podcasts.apple.com/us/podcast/bitcoin-magazine-podcast/id1459884105' },
				{ t: 'YouTube', href: 'https://www.youtube.com/channel/UCtOV5M-T3GcsJAq8QKaf0lg' },
				{ t: 'Rumble', href: 'https://rumble.com/c/BitcoinMagazine' }
			]
		},
		{
			h: 'Learn & Data',
			links: [
				{ t: 'Guides', href: sectionHref('Learn') },
				{ t: 'Glossary', href: `${MAG_PATH}/glossary` },
				{ t: 'Topics', href: `${MAG_PATH}/topics` },
				{ t: 'The Chain', href: '#chain', note: 'Live' },
				{ t: 'Bitcoin’s anatomy', href: `${MAG_PATH}/anatomy` },
				{ t: 'Bitcoin Magazine Pro', href: 'https://www.bitcoinmagazinepro.com/' }
			]
		},
		{
			h: 'Shop & Print',
			links: [
				{ t: 'Shop all products', href: STORE_PATH },
				{ t: 'Back issues', href: shelf('Issues') },
				{ t: 'Books', href: shelf('Books') },
				{ t: 'Prints & Art', href: shelf('Prints') },
				{ t: 'Subscribe to print', href: SUBSCRIBE_HREF },
				{ t: 'The print edition', href: `${MAG_PATH}/print` },
				{ t: 'Store help', href: `${STORE_PATH}/help` }
			]
		},
		{
			h: 'Newsletters & Apps',
			links: [
				{ t: 'The Bitcoin Brief', href: `${MAG_PATH}/newsletter`, note: 'Daily' },
				{ t: 'RSS feed', href: `${MAG_PATH}/feed.xml` },
				{ t: 'BMTV on Substack', href: 'https://watchbmtv.substack.com/' },
				{ t: 'iPhone app', href: 'https://apps.apple.com/us/app/bitcoin-magazine-news/id6749723428' },
				{ t: 'Android app', href: 'https://play.google.com/store/apps/details?id=com.anonymous.bmapp' }
			]
		},
		{
			h: 'The Magazine',
			links: [
				{ t: 'Front page', href: '#top' },
				{ t: 'Authors', href: `${MAG_PATH}/authors` },
				{ t: 'Site map', href: `${MAG_PATH}/sitemap` },
				{ t: 'Advertise', href: 'https://b.tc/advertise' },
				{ t: 'Jobs', href: 'https://jobs.b.tc/' }
			]
		}
	];

	const social: L[] = [
		{ t: 'X', href: 'https://x.com/bitcoinmagazine' },
		{ t: 'YouTube', href: 'https://www.youtube.com/channel/UCtOV5M-T3GcsJAq8QKaf0lg' },
		{ t: 'Instagram', href: 'https://www.instagram.com/bitcoinmagazine' },
		{ t: 'LinkedIn', href: 'https://www.linkedin.com/company/bitcoin-magazine' },
		{ t: 'Facebook', href: 'https://www.facebook.com/BitcoinMagazine' },
		{ t: 'Rumble', href: 'https://rumble.com/c/BitcoinMagazine' },
		{ t: 'Spotify', href: 'https://open.spotify.com/show/1IxBiqXrUwWUgwiQwKWwxk' }
	];

	// the BTC Inc. family — `here` marks the property the reader is on
	const network: (L & { d: string; here?: boolean })[] = [
		{ t: 'Bitcoin Magazine', d: 'The newsroom. Since 2012.', href: '#top', here: true },
		{ t: 'The Bitcoin Conference', d: 'The world’s largest Bitcoin gathering.', href: 'https://b.tc/conference' },
		{ t: 'Bitcoin Magazine Pro', d: 'Market data, charts and research.', href: 'https://www.bitcoinmagazinepro.com/' },
		{ t: 'Bitcoin for Corporations', d: 'Bitcoin strategy for companies.', href: 'https://bitcoinforcorporations.com/' },
		{ t: 'UTXO Management', d: 'Bitcoin-focused investing.', href: 'https://www.utxo.management/' },
		{ t: 'BMAG', d: 'The museum and gallery.', href: 'https://museum.b.tc/' }
	];
	const events: L[] = [
		{ t: 'Bitcoin 2027', href: 'https://conference.b.tc/' },
		{ t: 'Amsterdam', href: 'https://www.bitcoin.amsterdam/2027' },
		{ t: 'MENA', href: 'https://mena.b.tc/' },
		{ t: 'Hong Kong', href: 'https://asia.b.tc/2027' },
		{ t: 'Japan', href: 'https://japan.b.tc/' }
	];
	const legal: L[] = [
		{ t: 'Terms of use', href: 'https://b.tc/terms' },
		{ t: 'Privacy policy', href: 'https://b.tc/privacy' },
		{ t: 'Your privacy choices', href: '#privacy-choices' }
	];

	/* ---------- the wordmark: an outline with code raining through it ----------
	   Layers, bottom to top: the solid logo, a canvas, the outline.
	   The canvas is masked to the logo's own shape, so everything it draws
	   stays inside the letters. It draws two things:
	   • a curtain in the footer's colour over whatever is not yet "decoded"
	   • falling glyphs, in brand orange. Every character is real chain data:
	     each column reads down an actual block hash, merkle root or txid
	   At rest a few faint drops trickle through the outline. On hover each
	   column gets a drop whose head writes the solid logo in behind it,
	   spreading from the pointer; on leave another pass erases it. A new
	   block on the chain sends one bright wave across. */
	// What the rain is made of. These ship with the page so it works offline;
	// on first view the ten most recent blocks are fetched and join the pool.
	const CHAIN: string[] = [
		'000000000019d6689c085ae165831e934ff763ae46a2a6c172b3f1b60a8ce26f', // genesis block hash
		'4a5e1e4baab89f3a32518a88c31bc87f618f76673e2cc77ab2127b7afdeda33b', // genesis merkle root (the first coinbase)
		'00000000839a8e6886ab5951d76f411475428afc90947ee320161bbf18eb6048', // block 1
		'f4184fc596403b9d638783cf57adfe4c75c605f6356fbc91338530e9831e9e16', // first transaction: Satoshi to Hal Finney, block 170
		'a1075db55d416d3ca199f55b6084e2115b9345e16c5cf302fc80e9d5fbf5d48d', // the 10,000 BTC pizza
		'The Times 03/Jan/2009 Chancellor on brink of second bailout for banks ' // the message in the genesis coinbase
	];
	const BLOCKS_API = 'https://mempool.space/api/blocks'; // public, no key; returns the 10 latest blocks
	type Drop = { y: number; v: number; kind: 'amb' | 'dec' | 'era' | 'blk'; wait: number; on?: boolean };
	let cv = $state<HTMLCanvasElement | null>(null);
	let flEl = $state<HTMLElement | null>(null);
	let live = $state(false); // canvas is running (off with reduced motion or no 2d context)
	let lit = $state(false);
	let rain: { enter(x: number): void; leave(x: number): void; stir(x: number): void; block(): void } | null = null;

	onMount(() => {
		const el = cv, ctx = el?.getContext('2d');
		if (!el || !ctx || !flEl || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		// mask the canvas with the logo artwork itself
		const svg = flEl.querySelector('svg');
		if (svg) {
			const uri = `url("data:image/svg+xml,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}")`;
			el.style.setProperty('-webkit-mask-image', uri);
			el.style.setProperty('mask-image', uri);
		}

		let W = 0, H = 0, cw = 0, ch = 0, cols = 0, rows = 0, n = 0;
		let a = new Float32Array(0), b = new Float32Array(0); // decoded span per column, in rows: [a, b)
		let src: string[] = [], off: number[] = [], drops: Drop[][] = [];
		const pool = CHAIN.slice();
		let bg = '#111113', fg = '#f3eee5', ac = '#f7931a';
		const rnd = Math.random;
		// a column reads one real string top to bottom, from a random starting character
		const pick = (c: number) => { src[c] = pool[(rnd() * pool.length) | 0]; off[c] = (rnd() * src[c].length) | 0; };
		const glyph = (c: number, r: number) => src[c][(r + off[c]) % src[c].length];
		const colors = () => {
			const cs = getComputedStyle(el);
			bg = cs.getPropertyValue('--bg2').trim() || bg;
			fg = cs.getPropertyValue('--fg').trim() || fg;
			ac = cs.getPropertyValue('--accent').trim() || ac;
		};
		const size = () => {
			const r = el.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
			if (!r.width) return;
			W = el.width = Math.round(r.width * dpr);
			H = el.height = Math.round(r.height * dpr);
			cw = Math.max(Math.round(7 * dpr), Math.round(W / 100)); // whole device pixels → no seams
			ch = Math.round(cw * 1.2);
			cols = Math.ceil(W / cw);
			rows = Math.ceil(H / ch);
			a = new Float32Array(cols);
			b = new Float32Array(cols).fill(lit ? rows : 0);
			for (let c = 0; c < cols; c++) pick(c);
			drops = Array.from({ length: cols }, () => []);
			colors();
			draw();
		};
		const col = (clientX: number) => {
			const r = el.getBoundingClientRect();
			return Math.max(0, Math.min(cols - 1, Math.floor(((clientX - r.left) / r.width) * cols)));
		};

		function step() {
			if (++n % 20 === 0) colors();
			for (let c = 0; c < cols; c++) {
				const list = drops[c];
				if (list.length < 2 && rnd() < (lit ? 0.03 : 0.014)) list.push({ y: -rnd() * 3, v: 0.4 + rnd() * 0.5, kind: 'amb', wait: 0 });
				for (let i = list.length - 1; i >= 0; i--) {
					const d = list[i];
					if (d.wait > 0) { d.wait--; continue; }
					if (!d.on) {
						d.on = true;
						if (!list.some((x) => x !== d && x.on)) pick(c); // idle column → next hash
						if (d.kind === 'dec') {
							if (a[c] <= 0 && b[c] >= rows) d.kind = 'amb'; // already solid
							else { a[c] = 0; b[c] = 0; }
						} else if (d.kind === 'era') d.y = a[c];
					}
					d.y += d.v;
					if (d.kind === 'dec') b[c] = Math.max(b[c], Math.min(rows, d.y));
					else if (d.kind === 'era') {
						a[c] = Math.max(a[c], Math.min(rows, d.y));
						if (a[c] >= b[c]) { a[c] = 0; b[c] = 0; }
					}
					if (d.y - 12 > rows) list.splice(i, 1);
				}
			}
		}

		function draw() {
			ctx!.clearRect(0, 0, W, H);
			// curtain
			ctx!.globalAlpha = 1;
			ctx!.fillStyle = bg;
			for (let c = 0; c < cols; c++) {
				const top = Math.floor(a[c]) * ch, bot = Math.floor(b[c]) * ch;
				if (top > 0) ctx!.fillRect(c * cw, 0, cw, top);
				if (bot < H) ctx!.fillRect(c * cw, bot, cw, H - bot);
			}
			// rain
			ctx!.font = `600 ${Math.round(cw * 1.05)}px 'JetBrains Mono', ui-monospace, Menlo, monospace`;
			ctx!.textAlign = 'center';
			ctx!.textBaseline = 'top';
			for (let c = 0; c < cols; c++) {
				const lo = Math.floor(a[c]), hi = Math.floor(b[c]);
				for (const d of drops[c]) {
					if (d.wait > 0) continue;
					const head = Math.floor(d.y), trail = d.kind === 'amb' ? 7 : 11;
					const gain = d.kind === 'amb' ? (lit ? 0.75 : 0.5) : 1;
					for (let k = 0; k < trail; k++) {
						const r = head - k;
						if (r < 0 || r >= rows) continue;
						const solid = r >= lo && r < hi; // over the decoded logo → etch it dark
						ctx!.globalAlpha = (1 - k / trail) * gain * (solid ? 0.55 : 1);
						ctx!.fillStyle = solid ? bg : k === 0 ? fg : ac;
						ctx!.fillText(glyph(c, r), c * cw + cw / 2, r * ch + ch * 0.08);
					}
				}
			}
		}

		rain = {
			enter(x) {
				const cx = col(x);
				for (let c = 0; c < cols; c++) {
					drops[c] = drops[c].filter((d) => d.kind === 'amb' || d.kind === 'blk');
					drops[c].push({ y: -1, v: 0.9 + rnd() * 0.9, kind: 'dec', wait: Math.abs(c - cx) * 0.3 + rnd() * 7 });
				}
			},
			leave(x) {
				const cx = col(x), far = Math.max(cx, cols - cx);
				for (let c = 0; c < cols; c++) {
					drops[c] = drops[c].filter((d) => d.kind === 'amb' || d.kind === 'blk');
					if (b[c] > a[c]) drops[c].push({ y: 0, v: 0.9 + rnd() * 0.9, kind: 'era', wait: (far - Math.abs(c - cx)) * 0.22 + rnd() * 7 });
				}
			},
			stir(x) {
				const cx = col(x);
				for (let c = Math.max(0, cx - 1); c <= Math.min(cols - 1, cx + 1); c++)
					if (drops[c].length < 3 && rnd() < 0.35) drops[c].push({ y: -rnd() * 2, v: 0.8 + rnd() * 0.6, kind: 'amb', wait: 0 });
			},
			block() {
				for (let c = 0; c < cols; c++) drops[c].push({ y: -rnd() * 2, v: 1.5 + rnd() * 0.4, kind: 'blk', wait: c * 0.22 });
			}
		};

		// 20 steps a second, and only while the logo is on screen
		let raf = 0, last = 0, seen = false, asked = false;
		const live10 = () => {
			asked = true;
			fetch(BLOCKS_API)
				.then((r) => (r.ok ? r.json() : []))
				.then((bs: { id?: string; merkle_root?: string }[]) => {
					const hex = /^[0-9a-f]{64}$/;
					for (const k of bs) for (const v of [k.id, k.merkle_root]) if (v && hex.test(v)) pool.push(v);
				})
				.catch(() => { /* offline or blocked: the built-in set carries on */ });
		};
		const loop = (t: number) => {
			raf = requestAnimationFrame(loop);
			if (!seen || t - last < 50) return;
			last = t;
			step();
			draw();
		};
		const io = new IntersectionObserver((es) => {
			seen = es[es.length - 1].isIntersecting;
			if (seen && !asked) live10();
		}, { rootMargin: '80px' });
		const ro = new ResizeObserver(size);
		io.observe(el);
		ro.observe(el);
		size();
		live = true;
		raf = requestAnimationFrame(loop);
		return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); rain = null; };
	});

	function light(e: PointerEvent | FocusEvent, on: boolean) {
		if (on === lit) return;
		lit = on;
		const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
		const x = 'clientX' in e && e.clientX ? e.clientX : r.left + r.width / 2;
		if (on) rain?.enter(x); else rain?.leave(x);
	}

	// a block arrived → one bright wave of rain
	let lastTip: number | null = null;
	$effect(() => {
		const t = tip;
		if (lastTip !== null && t !== lastTip) rain?.block();
		lastTip = t;
	});

	const ext = (href: string) => /^https?:/.test(href);
	// homepage anchors resolve against `home` when the footer is on another page
	const to = (href: string) => (href.startsWith('#') && href !== '#privacy-choices' ? home + href : href);
	const attrs = (href: string) => (ext(href) ? { target: '_blank', rel: 'noopener' } : {});
</script>

<footer class="foot" aria-labelledby="foot-h">
	<div class="fwrap">
		<!-- A. sign-off -->
		<div class="f-head">
			<p class="f-line" id="foot-h">The first Bitcoin publication. <em>In print and on chain since 2012.</em></p>
			<div class="f-acts">
				<a class="f-cta" href={to('#newsletter')}>Subscribe free</a>
				{#if onsearch}
					<button class="f-btn" type="button" onclick={() => onsearch?.()}>
						<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
						Search
					</button>
				{/if}
				<button class="f-btn" type="button" onclick={(e) => ontheme?.(e)} aria-pressed={theme === 'paper'} aria-label="Switch to {theme === 'ink' ? 'Paper' : 'Ink'} theme">
					<span class="tg" aria-hidden="true"><i></i></span>
					{theme === 'ink' ? 'Ink' : 'Paper'}
				</button>
			</div>
		</div>

		<!-- B. sitemap -->
		<nav class="f-map" aria-label="Site map">
			{#each groups as g, gi}
				<div class="f-col">
					<h2 id="fg-{gi}">{g.h}</h2>
					<ul aria-labelledby="fg-{gi}">
						{#each g.links as l}
							<li>
								<a href={to(l.href)} {...attrs(l.href)} class:ext={ext(l.href)}>
									<span class="lt">{l.t}</span>{#if l.note}<span class="note" class:live={l.note === 'Live'}>{l.note}</span>{/if}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>

		<!-- C. follow -->
		<div class="f-follow">
			<h2 id="ff-h">Follow</h2>
			<ul aria-labelledby="ff-h">
				{#each social as s}<li><a href={s.href} target="_blank" rel="noopener">{s.t}</a></li>{/each}
			</ul>
		</div>

		<!-- D. BTC Inc. -->
		<section class="f-inc" aria-labelledby="fi-h">
			<div class="inc-id">
				<p class="inc-k">A BTC Inc. company</p>
				<h2 id="fi-h"><a href="https://b.tc" target="_blank" rel="noopener">BTC<span> Inc.</span></a></h2>
				<p class="inc-d">The leader in Bitcoin media and intelligence. Bitcoin Magazine is published by BTC Inc., a subsidiary of Nakamoto Inc. <span class="nw">(NASDAQ: NAKA)</span>.</p>
				<ul class="inc-links">
					<li><a href="https://b.tc/about" target="_blank" rel="noopener">About</a></li>
					<li><a href="https://b.tc/news" target="_blank" rel="noopener">News</a></li>
					<li><a href="https://jobs.b.tc/" target="_blank" rel="noopener">Careers</a></li>
					<li><a href="https://b.tc/contact" target="_blank" rel="noopener">Contact</a></li>
				</ul>
			</div>
			<div class="inc-net">
				<ul class="net">
					{#each network as n}
						<li>
							<a href={to(n.href)} {...attrs(n.href)} aria-current={n.here ? 'page' : undefined} class:here={n.here}>
								<span class="n-t">{n.t}</span>
								<span class="n-d">{n.d}</span>
								<span class="n-a" aria-hidden="true">{n.here ? '●' : '↗'}</span>
							</a>
						</li>
					{/each}
				</ul>
				<div class="evs">
					<h3 id="fe-h">Events worldwide</h3>
					<ul aria-labelledby="fe-h">
						{#each events as e}<li><a href={e.href} target="_blank" rel="noopener">{e.t}</a></li>{/each}
					</ul>
				</div>
			</div>
		</section>

		<!-- E. the wordmark -->
		<a
			class="f-mark" class:lit class:live href={home || '#top'}
			aria-label={home ? 'Bitcoin Magazine — home' : 'Bitcoin Magazine — back to top'}
			data-reveal="wipe"
			onpointerenter={(e) => light(e, true)} onpointerleave={(e) => light(e, false)} onpointercancel={(e) => light(e, false)}
			onpointermove={(e) => rain?.stir(e.clientX)}
			onfocus={(e) => light(e, true)} onblur={(e) => light(e, false)}
		>
			<span class="mk">
				<span class="fl" aria-hidden="true" bind:this={flEl}><BmLogo label="" /></span>
				<canvas class="rain" aria-hidden="true" bind:this={cv}></canvas>
				<span class="ol"><BmLogo label="" /></span>
			</span>
		</a>

		<!-- F. legal + colophon -->
		<div class="f-legal">
			<p class="copy">© {year} BTC Media, LLC. All rights reserved.</p>
			<ul class="lg">
				{#each legal as l}<li><a href={l.href} {...attrs(l.href)}>{l.t}</a></li>{/each}
			</ul>
			<p class="colo">Block {tip.toLocaleString('en-US')} <span>·</span> Concept redesign, demo data{#if admin} <span>·</span> <a class="adm" href={admin}>Store admin →</a>{/if}</p>
			<a class="totop" href="#top">Back to top <span aria-hidden="true">↑</span></a>
		</div>
	</div>
</footer>

<style>
	.foot {
		border-top: 1px solid var(--line); background: var(--bg2); color: var(--fg);
		padding: 56px 0 max(24px, env(safe-area-inset-bottom));
		transition: background-color .4s ease;
		container-type: inline-size;
	}
	.fwrap {
		max-width: var(--max); margin: 0 auto;
		padding: 0 max(var(--gut), env(safe-area-inset-right)) 0 max(var(--gut), env(safe-area-inset-left));
	}
	a { color: inherit; text-decoration: none; }
	h2, h3, p, ul { margin: 0; }
	ul { list-style: none; padding: 0; }
	button { font-family: inherit; }
	.nw { white-space: nowrap; }

	/* label style shared by every small heading down here */
	.f-col h2, .f-follow h2, .inc-k, .evs h3 {
		font: 700 10.5px/1.2 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text);
	}

	/* ---------- A. sign-off ---------- */
	.f-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 24px 40px; flex-wrap: wrap; padding-bottom: 40px; }
	.f-line { font: 500 clamp(26px, 3.1cqi, 40px)/1.12 var(--serif); letter-spacing: -.015em; max-width: 21em; text-wrap: balance; flex: 1 1 320px; }
	.f-line em { font-style: italic; font-weight: 400; color: var(--accent-text); }
	.f-acts { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
	.f-cta, .f-btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 44px; padding: 0 18px; border-radius: 999px; font: 700 12.5px/1 var(--sans); letter-spacing: .02em; white-space: nowrap; cursor: pointer; }
	.f-cta { background: var(--accent); color: var(--on-accent); padding: 0 22px; transition: transform .2s var(--ease), box-shadow .2s, filter .2s; }
	.f-cta:hover { transform: translateY(-1px); box-shadow: 0 10px 26px -10px var(--accent); filter: brightness(1.06); }
	.f-btn { background: none; border: 1px solid var(--line2); color: var(--fg); transition: border-color .2s; }
	.f-btn:hover { border-color: var(--accent); }
	.f-btn svg { width: 15px; height: 15px; fill: none; stroke: currentColor; stroke-width: 2; }
	.tg { position: relative; width: 30px; height: 17px; border-radius: 99px; background: var(--chip); border: 1px solid var(--line2); flex-shrink: 0; }
	.tg i { position: absolute; top: 2px; left: 2px; width: 11px; height: 11px; border-radius: 50%; background: var(--fg); transition: transform .35s cubic-bezier(.3,1.4,.5,1); }
	.f-btn[aria-pressed='true'] .tg i { transform: translateX(13px); background: var(--accent); }

	/* ---------- B. sitemap ---------- */
	.f-map { display: grid; grid-template-columns: repeat(6, minmax(0, 1fr)); gap: 40px 28px; border-top: 2px solid var(--fg); padding: 28px 0 44px; }
	.f-col h2 { padding-bottom: 12px; }
	.f-col a { display: inline-flex; align-items: baseline; flex-wrap: wrap; gap: 2px 8px; padding: 6px 0; font: 500 14.5px/1.3 var(--sans); color: var(--fg2); transition: color .2s; }
	.f-col a:hover, .f-col a:focus-visible { color: var(--fg); }
	.lt { background: linear-gradient(currentColor, currentColor) 0 100% / 0 1px no-repeat; transition: background-size .4s var(--ease); padding-bottom: 1px; }
	a:hover .lt, a:focus-visible .lt { background-size: 100% 1px; }
	.f-col a.ext .lt::after { content: '↗'; font: 500 10px/1 var(--mono); margin-left: 5px; color: var(--muted); }
	.note { font: 600 9.5px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase; color: var(--muted); border: 1px solid var(--line2); border-radius: 3px; padding: 3px 5px 2px; }
	.note.live { color: var(--down); border-color: color-mix(in srgb, var(--down) 45%, transparent); }

	/* ---------- C. follow ---------- */
	.f-follow { display: flex; align-items: center; gap: 8px 28px; flex-wrap: wrap; border-top: 1px solid var(--line); padding: 14px 0; }
	.f-follow ul { display: flex; flex-wrap: wrap; gap: 0 26px; }
	.f-follow a { display: inline-flex; align-items: center; min-height: 44px; font: 600 12.5px/1 var(--mono); color: var(--fg2); transition: color .2s; }
	.f-follow a:hover { color: var(--accent-text); }

	/* ---------- D. BTC Inc. ---------- */
	.f-inc { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 2.1fr); gap: 36px 56px; border-top: 1px solid var(--line); padding: 44px 0 8px; }
	.inc-id h2 { font: 800 clamp(40px, 4.4cqi, 58px)/.95 var(--sans); letter-spacing: -.045em; margin: 14px 0 16px; }
	.inc-id h2 a { transition: color .2s; }
	.inc-id h2 a:hover { color: var(--accent-text); }
	.inc-id h2 span { font-weight: 300; letter-spacing: -.03em; color: var(--fg2); }
	.inc-d { font: 400 17px/1.45 var(--serif); color: var(--fg2); max-width: 34em; }
	.inc-links { display: flex; flex-wrap: wrap; gap: 0 22px; margin-top: 10px; }
	.inc-links a { display: inline-flex; align-items: center; min-height: 44px; font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg); transition: color .2s; }
	.inc-links a:hover { color: var(--accent-text); }

	.net { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); border-top: 1px solid var(--line2); }
	.net li { border-bottom: 1px solid var(--line); }
	.net a { position: relative; display: flex; flex-direction: column; gap: 6px; height: 100%; padding: 18px 34px 20px 0; transition: color .2s; }
	.net li:not(:nth-child(3n + 1)) a { padding-left: 20px; border-left: 1px solid var(--line); }
	.n-t { font: 500 20px/1.15 var(--serif); letter-spacing: -.01em; }
	.n-d { font: 500 11.5px/1.4 var(--mono); color: var(--muted); }
	.n-a { position: absolute; top: 18px; right: 12px; font: 500 12px/1 var(--mono); color: var(--muted); transition: transform .3s var(--ease), color .2s; }
	.net a:hover .n-t { color: var(--accent-text); }
	.net a:hover .n-a { transform: translate(2px, -2px); color: var(--accent-text); }
	.net a.here .n-a { color: var(--accent); font-size: 9px; top: 22px; }
	.evs { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 24px; padding-top: 8px; }
	.evs ul { display: flex; flex-wrap: wrap; gap: 0 22px; }
	.evs a { display: inline-flex; align-items: center; min-height: 44px; font: 600 12.5px/1 var(--mono); color: var(--fg2); transition: color .2s; }
	.evs a:hover { color: var(--accent-text); }

	/* ---------- E. wordmark ---------- */
	.f-mark { display: block; margin: 48px 0 24px; -webkit-tap-highlight-color: transparent; }
	.mk { position: relative; display: block; }
	.ol, .fl { display: block; }
	.f-mark :global(svg) { display: block; width: 100%; height: auto; color: var(--fg); overflow: visible; }
	/* outline: same artwork, fills knocked out, hairline strokes that ignore the svg's scale */
	.ol :global(path), .ol :global(rect) { fill: transparent !important; stroke: var(--fg); stroke-width: 1.25px; vector-effect: non-scaling-stroke; opacity: .7; }
	.ol :global([style*='logo-accent']) { stroke: var(--accent); opacity: 1; }
	.ol { position: absolute; inset: 0; }
	/* the solid logo stays hidden until the canvas is live and can curtain it;
	   without the canvas (reduced motion) hover simply swaps outline for solid */
	.fl { visibility: hidden; }
	.f-mark.live .fl, .f-mark.lit .fl { visibility: visible; }
	.rain { position: absolute; inset: 0; width: 100%; height: 100%; display: none; -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; }
	.f-mark.live .rain { display: block; }
	/* wipe-in on scroll: the clip sits on the inner wrapper, not the observed link —
	   a fully clipped element never reports as intersecting, so it would never reveal */
	:global(.js) .foot .f-mark[data-reveal] { opacity: 1; transform: none; }
	:global(.js) .foot .f-mark[data-reveal] .mk { clip-path: inset(-2px 100% -2px -2px); transition: clip-path 1.4s cubic-bezier(.7,0,.2,1); }
	:global(.js) .foot .f-mark[data-reveal]:global(.in) .mk { clip-path: inset(-2px); }

	/* ---------- F. legal ---------- */
	.f-legal { display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'copy lg' 'colo totop'; align-items: center; gap: 2px 32px; border-top: 1px solid var(--line); padding-top: 12px; font-size: 12px; color: var(--muted); }
	.copy { color: var(--fg2); grid-area: copy; }
	.lg { grid-area: lg; display: flex; flex-wrap: wrap; gap: 0 22px; justify-content: flex-end; }
	.lg a, .totop { display: inline-flex; align-items: center; min-height: 44px; transition: color .2s; }
	.lg a:hover, .totop:hover { color: var(--fg); }
	.colo { grid-area: colo; font: 500 11px/1.5 var(--mono); }
	.colo span { opacity: .5; margin: 0 4px; }
	.adm { color: var(--fg2); text-decoration: underline; text-decoration-color: var(--line); text-underline-offset: 3px; transition: color .2s, text-decoration-color .2s; }
	.adm:hover { color: var(--fg); text-decoration-color: currentColor; }
	.totop { grid-area: totop; justify-self: end; gap: 6px; font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg); }
	.totop span { transition: transform .3s var(--ease); }
	.totop:hover span { transform: translateY(-3px); }

	/* ============================================================
	   RESPONSIVE — keyed to the footer's own width, so it holds
	   in any layout it is dropped into.
	   ============================================================ */
	@container (max-width: 1100px) {
		.f-map { grid-template-columns: repeat(3, minmax(0, 1fr)); }
		.f-inc { grid-template-columns: 1fr; }
	}
	@container (max-width: 900px) {
		.f-legal { grid-template-areas: 'copy totop' 'colo totop' 'lg lg'; }
		.lg { justify-content: flex-start; padding-top: 6px; }
	}
	@container (max-width: 700px) {
		.f-head { padding-bottom: 32px; }
		.f-acts { width: 100%; }
		.f-cta { flex: 1 1 100%; min-height: 48px; font-size: 14px; }
		.f-btn { flex: 1 1 0; }
		.f-map { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 32px 20px; padding-bottom: 32px; }
		.f-col h2 { padding-bottom: 8px; }
		.f-col a { padding: 10px 0; font-size: 15px; }
		.f-follow { padding: 18px 0 8px; gap: 4px 28px; }
		.f-follow h2 { flex-basis: 100%; }
		.f-inc { padding-top: 36px; }
		.net { grid-template-columns: 1fr; }
		.net a, .net li:not(:nth-child(3n + 1)) a { padding: 16px 32px 16px 0; border-left: none; }
		.n-a { right: 4px; }
		.evs { padding-top: 18px; }
		.evs h3 { flex-basis: 100%; }
		.evs ul, .f-follow ul { gap: 0 20px; }
		.net a { gap: 4px; }
		.f-mark { margin: 40px 0 20px; }
		.ol :global(path), .ol :global(rect) { stroke-width: 1px; }
		.f-legal { grid-template-columns: 1fr; grid-template-areas: 'copy' 'colo' 'lg' 'totop'; padding-top: 18px; }
		.lg { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0 20px; }
		.colo { padding-top: 4px; }
		.totop { justify-self: start; }
	}
	@container (max-width: 340px) {
		.f-map { grid-template-columns: 1fr; }
	}

	@media (prefers-reduced-motion: reduce) {
		.foot *, .foot *::before, .foot *::after { transition: none !important; animation: none !important; }
		:global(.js) .foot .f-mark[data-reveal] .mk { clip-path: none; }
	}
	@media print {
		.f-acts, .f-follow, .totop { display: none; }
	}
</style>
