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
	import BmLogo from './BmLogo.svelte';

	type Theme = 'ink' | 'paper';
	let {
		tip,
		theme = 'ink',
		year = new Date().getFullYear(),
		home = '',
		onsearch,
		ontheme,
		onsection
	}: {
		tip: number;
		theme?: Theme;
		year?: number;
		/** path of the homepage when the footer sits on another page, so section links lead back to it */
		home?: string;
		onsearch?: () => void;
		ontheme?: (e: MouseEvent) => void;
		/** lets the host page turn a section link into a filter instead of a jump */
		onsection?: (e: MouseEvent, section: string) => void;
	} = $props();

	type L = { t: string; href: string; sec?: string; note?: string };
	const BM = 'https://bitcoinmagazine.com';
	const STORE = 'https://store.bitcoinmagazine.com';

	const groups: { h: string; links: L[] }[] = [
		{
			h: 'Sections',
			links: [
				{ t: 'Latest news', href: '#latest', sec: 'News' },
				{ t: 'Markets', href: '#latest', sec: 'Markets' },
				{ t: 'Business', href: `${BM}/business` },
				{ t: 'Policy', href: '#latest', sec: 'Policy' },
				{ t: 'Technology', href: '#latest', sec: 'Technology' },
				{ t: 'Mining', href: '#latest', sec: 'Mining' },
				{ t: 'Culture', href: '#latest', sec: 'Culture' },
				{ t: 'Opinion', href: '#opinion' }
			]
		},
		{
			h: 'Watch & Listen',
			links: [
				{ t: 'BMTV', href: '#bmtv', note: 'Live' },
				{ t: 'Videos', href: `${BM}/video` },
				{ t: 'Bitcoin Magazine Podcast', href: 'https://open.spotify.com/show/1IxBiqXrUwWUgwiQwKWwxk' },
				{ t: 'Apple Podcasts', href: 'https://podcasts.apple.com/us/podcast/bitcoin-magazine-podcast/id1459884105' },
				{ t: 'YouTube', href: 'https://www.youtube.com/channel/UCtOV5M-T3GcsJAq8QKaf0lg' },
				{ t: 'Rumble', href: 'https://rumble.com/c/BitcoinMagazine' }
			]
		},
		{
			h: 'Learn & Data',
			links: [
				{ t: 'Guides', href: `${BM}/guides` },
				{ t: 'Glossary', href: `${BM}/bitcoin-glossary` },
				{ t: 'The Chain', href: '#chain', note: 'Live' },
				{ t: 'Bitcoin’s anatomy', href: '/bitcoin-magazine-demo/anatomy' },
				{ t: 'Bitcoin Magazine Pro', href: 'https://www.bitcoinmagazinepro.com/' }
			]
		},
		{
			h: 'Print & Store',
			links: [
				{ t: 'The print edition', href: '#print' },
				{ t: 'Subscribe to print', href: '/bitcoin-magazine-store-demo' },
				{ t: 'Back issues', href: `${STORE}/collections/magazines` },
				{ t: 'Books', href: `${STORE}/collections/books` },
				{ t: 'The Store', href: '/bitcoin-magazine-store-demo' }
			]
		},
		{
			h: 'Newsletters & Apps',
			links: [
				{ t: 'The Bitcoin Brief', href: '#newsletter', note: 'Daily' },
				{ t: 'BMTV on Substack', href: 'https://watchbmtv.substack.com/' },
				{ t: 'iPhone app', href: 'https://apps.apple.com/us/app/bitcoin-magazine-news/id6749723428' },
				{ t: 'Android app', href: 'https://play.google.com/store/apps/details?id=com.anonymous.bmapp' },
				{ t: 'RSS feed', href: `${BM}/feed` }
			]
		},
		{
			h: 'The Magazine',
			links: [
				{ t: 'About', href: `${BM}/about` },
				{ t: 'Editorial policy', href: `${BM}/editorial-policy` },
				{ t: 'Advertise', href: 'https://b.tc/advertise' },
				{ t: 'Jobs', href: 'https://jobs.b.tc/' },
				{ t: 'Contact', href: `${BM}/contact` }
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
		{ t: 'Editorial policy', href: `${BM}/editorial-policy` },
		{ t: 'Your privacy choices', href: '#privacy-choices' }
	];

	// the wordmark rests as an outline; the fill spills in from wherever the
	// pointer crosses its edge, and drains back toward wherever it leaves
	function spill(e: PointerEvent) {
		const el = e.currentTarget as HTMLElement;
		const r = el.getBoundingClientRect();
		el.style.setProperty('--x', `${(((e.clientX - r.left) / r.width) * 100).toFixed(1)}%`);
		el.style.setProperty('--y', `${(((e.clientY - r.top) / r.height) * 100).toFixed(1)}%`);
	}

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
								<a href={to(l.href)} {...attrs(l.href)} class:ext={ext(l.href)} onclick={l.sec ? (e) => onsection?.(e, l.sec!) : undefined}>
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
		<a class="f-mark" href={home || '#top'} aria-label={home ? 'Bitcoin Magazine — home' : 'Bitcoin Magazine — back to top'} data-reveal="wipe" onpointerenter={spill} onpointerleave={spill} onpointerdown={spill}>
			<span class="mk">
				<span class="ol"><BmLogo label="" /></span>
				<span class="fl" aria-hidden="true"><BmLogo label="" /></span>
			</span>
		</a>

		<!-- F. legal + colophon -->
		<div class="f-legal">
			<p class="copy">© {year} BTC Media, LLC. All rights reserved.</p>
			<ul class="lg">
				{#each legal as l}<li><a href={l.href} {...attrs(l.href)}>{l.t}</a></li>{/each}
			</ul>
			<p class="colo">Vol. XV <span>·</span> Block {tip.toLocaleString('en-US')} <span>·</span> Concept redesign, demo data</p>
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
	/* fill: the solid logo on top, revealed through a circle that grows from the pointer */
	.fl { position: absolute; inset: 0; clip-path: circle(0% at var(--x, 50%) var(--y, 50%)); transition: clip-path .75s cubic-bezier(.7, 0, .2, 1); }
	.f-mark:hover .fl, .f-mark:focus-visible .fl, .f-mark:active .fl { clip-path: circle(145% at var(--x, 50%) var(--y, 50%)); }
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
		.foot *, .foot *::before, .foot *::after { transition: none !important; }
		:global(.js) .foot .f-mark[data-reveal] .mk { clip-path: none; }
	}
	@media print {
		.f-acts, .f-follow, .totop { display: none; }
	}
</style>
