<script lang="ts">
	/* ============================================================
	   bitcoinmagazine.com — homepage concept redesign
	   Sibling of /bitcoin-magazine-store-demo. Same design DNA:
	   dark ink, one orange accent, Montserrat + EB Garamond,
	   masthead → solid nav on scroll. Editorial, not a BMTV flyer.
	   Static mock data for now; real feed wires to the shared
	   BMAG/Supabase backend later.
	   ============================================================ */

	import { onMount } from 'svelte';

	type Story = {
		cat: string;
		title: string;
		dek?: string;
		author: string;
		time: string;
		img?: string;
	};

	// landing dashboard → newspaper nav on scroll.
	// `lifted` crosses the threshold where the dashboard yields to the slim nav.
	let scrolled = $state(false);
	let lifted = $state(false);
	function onScroll() {
		const y = typeof window !== 'undefined' ? window.scrollY : 0;
		scrolled = y > 40;
		lifted = y > 260;
	}
	let query = $state('');
	let mobileOpen = $state(false);

	// newsletter capture (demo)
	let email = $state('');
	let subscribed = $state(false);
	function subscribe(e: Event) {
		e.preventDefault();
		if (email.trim()) subscribed = true;
	}

	// ============================================================
	//  SIGNATURE INTERACTION — the live BTC price chart
	//  A single, restrained hero: an on-load draw-in of the line,
	//  a crosshair + floating tooltip on scrub, tweened numbers, and
	//  timeframes that actually reshape a *deterministic* walk so
	//  SSR and client render identically (no hydration mismatch).
	// ============================================================
	const W = 560;
	const H = 168;
	const N = 96; // samples per series

	// close price "now" is the anchor every timeframe lands on.
	const SPOT = 60940;

	// Deterministic LCG seeded per timeframe → identical on server & client.
	function series(seed0: number, drift: number, amp: number, vol: number): number[] {
		let seed = seed0;
		const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
		const out: number[] = [];
		let noise = 0;
		for (let i = 0; i < N; i++) {
			const t = i / (N - 1);
			// rising baseline with a late-session acceleration (ease-in curve)
			const base = (SPOT - drift) + drift * (0.32 * t + 0.68 * t * t);
			noise = noise * 0.74 + (rnd() - 0.5) * vol;
			// a gentle long-wave so each frame has its own character
			const wave = Math.sin(t * Math.PI * (1.2 + amp)) * amp * 90;
			out.push(Math.round(base + noise + wave));
		}
		out[N - 1] = SPOT; // every timeframe ends on the spot price
		return out;
	}
	const seriesByTf: Record<string, number[]> = {
		'1H': series(733, 480, 1.4, 150),
		'24H': series(1337, 1840, 2.0, 420),
		'7D': series(911, 5200, 2.6, 900),
		'1M': series(421, 9800, 1.8, 1500),
		'1Y': series(2027, 41200, 1.2, 2600)
	};
	const deltaByTf: Record<string, string> = {
		'1H': '+0.4%', '24H': '+3.1%', '7D': '+6.9%', '1M': '+19.2%', '1Y': '+2.3×'
	};
	const timeframes = ['1H', '24H', '7D', '1M', '1Y'];
	let activeTf = $state('24H');

	const chartPts = $derived(seriesByTf[activeTf]);
	const chartMin = $derived(Math.min(...chartPts));
	const chartMax = $derived(Math.max(...chartPts));
	const openPrice = $derived(chartPts[0]);

	function x(i: number) { return (i / (N - 1)) * W; }
	function y(val: number, lo: number, hi: number) {
		// 10% headroom so the line never kisses the frame edges
		const pad = (hi - lo) * 0.1 || 1;
		return H - ((val - (lo - pad)) / ((hi + pad) - (lo - pad))) * H;
	}
	const linePath = $derived(
		chartPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)},${y(p, chartMin, chartMax).toFixed(1)}`).join(' ')
	);
	const areaPath = $derived(`${linePath} L${W},${H} L0,${H} Z`);

	// draw-in: measured path length drives stroke-dashoffset → 0 on mount.
	let lineEl = $state<SVGPathElement | null>(null);
	let drawn = $state(false);
	let pathLen = $state(1200);

	// hover scrub
	let hoverIdx = $state<number | null>(null);
	let chartEl = $state<SVGSVGElement | null>(null);
	function onChartMove(e: PointerEvent) {
		if (!chartEl) return;
		const r = chartEl.getBoundingClientRect();
		const px = (e.clientX - r.left) / r.width;
		hoverIdx = Math.max(0, Math.min(N - 1, Math.round(px * (N - 1))));
	}
	const activeIdx = $derived(hoverIdx ?? N - 1);
	const activePrice = $derived(chartPts[activeIdx]);
	const activeX = $derived(x(activeIdx));
	const activeY = $derived(y(activePrice, chartMin, chartMax));
	// delta of the scrubbed point vs the session open (real number, with sign)
	const scrubDelta = $derived(((activePrice - openPrice) / openPrice) * 100);

	// tweened "big" price so the headline figure counts up on load and
	// glides when you jump timeframes (never during scrub — that must be 1:1).
	let shownPrice = $state(SPOT);
	let priceRaf = 0;
	function tweenPriceTo(target: number) {
		if (reducedMotion || typeof requestAnimationFrame === 'undefined') { shownPrice = target; return; }
		cancelAnimationFrame(priceRaf);
		const from = shownPrice;
		const lo = Math.min(from, target);
		const hi = Math.max(from, target);
		let start = -1;
		const dur = 520;
		const step = (t: number) => {
			if (start < 0) start = t;
			const k = Math.min(1, Math.max(0, (t - start) / dur));
			const e = 1 - Math.pow(1 - k, 3); // easeOutCubic
			// clamp hard so a janky clock (virtual time, tab resume) can never overshoot
			shownPrice = Math.min(hi, Math.max(lo, Math.round(from + (target - from) * e)));
			if (k < 1) priceRaf = requestAnimationFrame(step);
			else shownPrice = target;
		};
		priceRaf = requestAnimationFrame(step);
	}
	// headline figure: exact while scrubbing, tweened otherwise.
	const headlinePrice = $derived(hoverIdx !== null ? activePrice : shownPrice);

	// honor the OS "reduce motion" setting for every added animation.
	let reducedMotion = false;
	if (typeof window !== 'undefined') {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	}

	// when you jump timeframes, glide the headline figure to the new spot
	// (which is always SPOT) and replay the line draw-in once.
	$effect(() => {
		activeTf; // track
		if (!drawn) return;
		tweenPriceTo(SPOT);
	});

	onMount(() => {
		let settle = 0;
		// --- signature chart: draw-in on load ---
		if (lineEl) {
			try { pathLen = lineEl.getTotalLength(); } catch { /* jsdom/SSR guard */ }
		}
		// snap to the finished chart immediately if we can't (or shouldn't) animate:
		// reduced-motion, a backgrounded tab (rAF won't fire → line would hang
		// half-drawn), or no rAF at all.
		const cannotAnimate =
			reducedMotion ||
			typeof requestAnimationFrame === 'undefined' ||
			(typeof document !== 'undefined' && document.hidden);
		if (cannotAnimate) {
			drawn = true;
			shownPrice = SPOT;
		} else {
			// count the headline figure up from the session open, and release
			// the line draw on the next frame so the dash transition fires.
			shownPrice = openPrice;
			requestAnimationFrame(() => {
				drawn = true;
				tweenPriceTo(SPOT);
			});
			// failsafe: whatever happens with the clock, the chart must settle to
			// its finished state. Never leave a stub line or a mid-count price.
			settle = setTimeout(() => {
				drawn = true;
				cancelAnimationFrame(priceRaf);
				if (hoverIdx === null) shownPrice = SPOT;
			}, 1700) as unknown as number;
		}

		// --- scroll-reveal (restrained): add .in when a [data-reveal] enters view ---
		const els = Array.from(document.querySelectorAll('[data-reveal]'));
		const io = new IntersectionObserver(
			(entries) => {
				for (const en of entries) {
					if (en.isIntersecting) {
						en.target.classList.add('in');
						io.unobserve(en.target);
					}
				}
			},
			{ threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
		);
		els.forEach((el) => io.observe(el));
		return () => { io.disconnect(); cancelAnimationFrame(priceRaf); clearTimeout(settle); };
	});

	// ---- real stories (Bitcoin Magazine, Dec 1–2 2026) ----
	const lead: Story = {
		cat: 'Markets',
		title: 'Bitcoin Climbs Near $61,000 as Strategy Jumps Following MSCI Exit',
		dek: 'A sharp reversal puts bitcoin back in the green for the week, with the largest corporate holder leading equities higher after index-exclusion fears cleared.',
		author: 'Nik Hoffman',
		time: '2 hours ago',
		img: '/b27/b25-expo.webp'
	};

	const secondary: Story[] = [
		{
			cat: 'News',
			title: 'Fireblocks Cuts Cost of Quantum-Safe Bitcoin Transactions to About $3',
			dek: 'Open-source research makes quantum-resistant transactions roughly 20× cheaper — with no change to consensus rules, using MARA’s Slipstream to get them mined.',
			author: 'Micah Zimmerman',
			time: 'Dec 1, 2026',
			img: '/b27/b25-ross.webp'
		},
		{
			cat: 'Policy',
			title: 'Jordan’s Central Bank Publishes Rules Letting Banks Hold Bitcoin',
			dek: 'Licensed banks may now custody bitcoin for clients — at least 90% in cold storage, private keys kept inside the country.',
			author: 'Micah Zimmerman',
			time: 'Dec 1, 2026'
		}
	];

	const river: Story[] = [
		{
			cat: 'ETFs',
			title: 'Abu Dhabi Exchange to List Grayscale’s Spot Bitcoin ETF Starting Dec. 9',
			author: 'Micah Zimmerman',
			time: 'Dec 1, 2026'
		},
		{
			cat: 'Mining',
			title: 'American Bitcoin Gets Up to $460M to Leave Hut 8 Mining Sites',
			author: 'Micah Zimmerman',
			time: 'Dec 1, 2026'
		},
		{
			cat: 'Policy',
			title: 'Japan Plans to Keep Bitcoin ETFs Out of Tax-Free NISA Accounts',
			author: 'Micah Zimmerman',
			time: 'Dec 1, 2026'
		},
		{
			cat: 'Policy',
			title: 'Putin Calls on Russian Lawmakers to Pass Crypto Tax Rules by New Year',
			author: 'Micah Zimmerman',
			time: 'Dec 1, 2026'
		}
	];

	// ---- BMTV — a vertical, not the whole brand ----
	const segments = [
		{ time: 'Mon–Fri · 9:30 AM ET', title: 'The Open', note: 'Live markets open & macro tape' },
		{ time: 'Daily', title: 'Bitcoin Brief', note: 'The day in five minutes' },
		{ time: 'Weekly', title: 'The Signal', note: 'Long-form sit-downs with builders' }
	];

	// ---- store cross-sell (real covers) ----
	const shop = [
		{ t: 'Issue #1 — May 2012', s: 'CGC 9.8 · The grail', price: '$12,000', img: '/bmag/products/p9.webp' },
		{ t: 'The Genesis Book', s: 'Collector box set', price: '$199', img: '/bmag/products/p0.webp' },
		{ t: 'El Salvador Issue', s: 'Print · Signed', price: '$49', img: '/bmag/products/p7.webp' },
		{ t: '10th Anniversary', s: 'Illustrated edition', price: '$39', img: '/bmag/products/p8.webp' }
	];
	// hero rail collectibles for the dashboard print tile
	const heroCovers = [
		{ t: 'Censorship Resistant', img: '/bmag/products/p5.webp' },
		{ t: 'To The Moon', img: '/bmag/products/p6.webp' },
		{ t: 'El Salvador', img: '/bmag/products/p7.webp' }
	];

	const sections = ['News', 'Markets', 'Policy', 'Technology', 'Culture', 'Mining'];
	const year = new Date().getFullYear();
</script>

<svelte:head>
	<title>Bitcoin Magazine — News, Markets & Analysis Since 2012</title>
	<meta
		name="description"
		content="The first and most established source of Bitcoin news, markets, policy and culture. Since 2012."
	/>
</svelte:head>

<svelte:window on:scroll={onScroll} />

<div class="bm" id="top">
	<!-- ===================== TERMINAL BAR (always pinned) ===================== -->
	<header class="nav" class:solid={scrolled} class:full={lifted}>
		<div class="nav-top">
			<a class="brand" href="#top" aria-label="Bitcoin Magazine home">
				<img src="/images/bitcoin-magazine-logo.svg" alt="Bitcoin Magazine" />
			</a>

			<!-- live tape sits inside the bar; it's the constant, the heartbeat -->
			<div class="tape" aria-hidden="true">
				<span class="dot"></span>
				<span class="tk"><i>BTC</i> <b>${Math.round(headlinePrice).toLocaleString()}</b> <em class="up">▲ 3.1%</em></span>
				<span class="tk"><i>MCAP</i> <b>$1.21T</b></span>
				<span class="tk"><i>24H VOL</i> <b>$38.2B</b></span>
				<span class="tk"><i>HASH</i> <b>742 EH/s</b></span>
				<span class="tk"><i>F&amp;G</i> <b>64</b> <em>Greed</em></span>
			</div>

			<div class="navright">
				<a class="sub-btn" href="#newsletter">Subscribe</a>
				<button class="burger" aria-label="Menu" onclick={() => (mobileOpen = !mobileOpen)}>☰</button>
			</div>
		</div>

		<!-- the newspaper section nav reveals only after you commit to scrolling -->
		<nav class="links" aria-label="Sections">
			{#each sections as s}
				<a href="#river">{s}</a>
			{/each}
			<span class="links-spacer"></span>
			<div class="search">
				<span class="sicon">⌕</span>
				<input placeholder="Search Bitcoin Magazine" bind:value={query} />
			</div>
		</nav>
	</header>

	{#if mobileOpen}
		<div class="mobile">
			{#each sections as s}
				<a href="#river" onclick={() => (mobileOpen = false)}>{s}</a>
			{/each}
			<a href="#newsletter" onclick={() => (mobileOpen = false)}>Subscribe</a>
		</div>
	{/if}

	<!-- ===================== LANDING DASHBOARD ===================== -->
	<section class="dash">
		<div class="dash-grid">
			<!-- LEFT: cinematic lead -->
			<a class="lead" href="#river" style="--bg:url({lead.img})">
				<div class="lead-scrim"></div>
				<div class="lead-inner">
					<div class="kicker"><span class="knum">{lead.cat}</span>The Lead · {lead.time}</div>
					<h1>{lead.title}</h1>
					<p class="dek">{lead.dek}</p>
					<div class="byline">By <b>{lead.author}</b><span class="bydot"></span>Read the story →</div>
				</div>
			</a>

			<!-- RIGHT: the dashboard stack -->
			<div class="rail">
				<!-- ===== SIGNATURE INTERACTION — live BTC / USD ===== -->
				<div class="tile chart-tile">
					<div class="tile-head">
						<div class="th-l">
							<span class="label">BTC / USD</span>
							<span class="th-src">Index · Bitcoin Magazine Pro</span>
						</div>
						<div class="th-r">
							<span class="price-now">${Math.round(headlinePrice).toLocaleString()}</span>
							<span class="price-chg">{deltaByTf[activeTf]} · {activeTf}</span>
						</div>
					</div>

					<div class="chart-wrap">
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<svg
							class="chart"
							class:drawn
							bind:this={chartEl}
							viewBox="0 0 {W} {H}"
							preserveAspectRatio="none"
							role="img"
							aria-label="Bitcoin to US dollar price over {activeTf}, {deltaByTf[activeTf]}"
							onpointermove={onChartMove}
							onpointerleave={() => (hoverIdx = null)}
						>
							<defs>
								<linearGradient id="ga" x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stop-color="var(--orange)" stop-opacity="0.26" />
									<stop offset="100%" stop-color="var(--orange)" stop-opacity="0" />
								</linearGradient>
							</defs>
							<!-- faint session-open baseline for real reference -->
							<line class="base" x1="0" y1={y(openPrice, chartMin, chartMax)} x2={W} y2={y(openPrice, chartMin, chartMax)} />
							<path class="area" d={areaPath} fill="url(#ga)" />
							<path
								class="line"
								bind:this={lineEl}
								d={linePath}
								style="--len:{pathLen}"
							/>
							<!-- crosshair + marker, only when the line has drawn in -->
							<g class="hover-layer" class:show={drawn}>
								<line class="cross" x1={activeX} y1="0" x2={activeX} y2={H} />
								<circle class="halo" cx={activeX} cy={activeY} r="7" />
								<circle class="pt" cx={activeX} cy={activeY} r="3.4" />
							</g>
						</svg>

						<!-- floating tooltip follows the cursor; only on scrub -->
						{#if hoverIdx !== null}
							<div
								class="ctip"
								class:flip={activeX > W * 0.62}
								style="left:{(activeX / W) * 100}%; top:{(activeY / H) * 100}%"
							>
								<span class="ctip-p">${activePrice.toLocaleString()}</span>
								<span class="ctip-d" class:dn={scrubDelta < 0}>
									{scrubDelta >= 0 ? '+' : '−'}{Math.abs(scrubDelta).toFixed(2)}%
								</span>
							</div>
						{/if}
					</div>

					<div class="tf">
						{#each timeframes as t}
							<button class:on={activeTf === t} onclick={() => (activeTf = t)}>{t}</button>
						{/each}
						<span class="scrub" class:live={hoverIdx === null}>
							<i></i>{hoverIdx === null ? 'Live' : 'Scrub'}
						</span>
					</div>
				</div>

				<!-- BMTV live tile -->
				<a class="tile tv-tile" href="#bmtv" style="--tv:url(/b27/b25-ross.webp)">
					<div class="tv-scrim"></div>
					<div class="tv-live"><span class="dot"></span> ON AIR</div>
					<div class="tv-play" aria-hidden="true">▶</div>
					<div class="tv-body">
						<span class="label orange">Bitcoin Magazine TV</span>
						<h3>The Open — markets &amp; macro</h3>
						<span class="tv-meta">Weekdays · 9:30 AM ET</span>
					</div>
				</a>

				<!-- print / collectibles tile -->
				<a class="tile print-tile" href="#print">
					<div class="print-covers">
						{#each heroCovers as c}
							<img src={c.img} alt={c.t} loading="lazy" />
						{/each}
					</div>
					<div class="print-body">
						<span class="label">The Collection</span>
						<h3>Own the print issues</h3>
						<span class="tv-meta">Since 2012 · Shop →</span>
					</div>
				</a>
			</div>
		</div>

		<!-- secondary headlines strip, grounds the dashboard as a real homepage -->
		<div class="dash-strip">
			{#each secondary as s}
				<a class="strip-item" href="#river">
					<span class="ri-cat">{s.cat}</span>
					<h4>{s.title}</h4>
					<span class="ri-by">{s.author} · {s.time}</span>
				</a>
			{/each}
			<div class="scroll-cue"><span>Scroll</span><i></i></div>
		</div>
	</section>

	<!-- ===================== LATEST RIVER ===================== -->
	<section class="river" id="river" data-reveal>
		<div class="shead">
			<div class="shead-l"><span class="snum">01</span><h2>Latest</h2></div>
			<a class="more" href="#river">All stories →</a>
		</div>
		<div class="rgrid">
			{#each river as s, i}
				<a class="story" href="#river">
					<span class="s-idx">{String(i + 1).padStart(2, '0')}</span>
					<span class="s-cat">{s.cat}</span>
					<h3>{s.title}</h3>
					<span class="s-by">{s.author} · {s.time}</span>
				</a>
			{/each}
		</div>
	</section>

	<!-- ===================== BMTV (a vertical) ===================== -->
	<section class="bmtv" id="bmtv" data-reveal>
		<div class="bmtv-left">
			<div class="kicker orange"><span class="knum">02</span>Bitcoin Magazine TV</div>
			<h2>Live, Bitcoin-native coverage.<br /><em>Every weekday.</em></h2>
			<p>
				Markets open, macro, and the builders moving the space — streamed daily and syndicated
				across every platform. One newsroom, on air.
			</p>
			<div class="bmtv-cta">
				<a class="primary" href="#top">Watch live</a>
				<a class="ghost" href="#top">All shows</a>
			</div>
		</div>
		<div class="bmtv-right">
			{#each segments as seg}
				<div class="seg">
					<div class="seg-time">{seg.time}</div>
					<div class="seg-main">
						<h4>{seg.title}</h4>
						<span>{seg.note}</span>
					</div>
					<span class="seg-live">●</span>
				</div>
			{/each}
		</div>
	</section>

	<!-- ===================== B27 EVENT ===================== -->
	<section class="event" style="background-image:linear-gradient(90deg,rgba(8,8,10,.94),rgba(8,8,10,.55)),url(/b27/b24-crowd.webp)">
		<div class="event-inner">
			<div class="kicker orange"><span class="knum">03</span>The Bitcoin Conference · B27</div>
			<h2>The world’s largest Bitcoin conference returns to Nashville.</h2>
			<div class="event-meta">
				<span><b>July 15–17, 2027</b> · Music City Center</span>
			</div>
			<div class="event-stats">
				<div><b>170K+</b><span>Attendees</span></div>
				<div><b>21+</b><span>Conferences</span></div>
				<div><b>150+</b><span>Countries</span></div>
				<div><b>Since 2019</b><span>Flagship</span></div>
			</div>
			<a class="primary" href="https://b.tc/conference" target="_blank" rel="noopener">Get tickets →</a>
		</div>
	</section>

	<!-- ===================== PRINT / STORE ===================== -->
	<section class="print" id="print" data-reveal>
		<div class="print-copy">
			<div class="kicker"><span class="knum">04</span>It all started with a magazine</div>
			<h2>Print Bitcoin, not money.</h2>
			<p>
				We’ve printed Bitcoin Magazine since 2012 — the first publication dedicated entirely to
				Bitcoin. Every quarter, a new limited-run collector’s issue, delivered to your door.
			</p>
			<a class="ghost" href="/bitcoin-magazine-store-demo">Visit the store →</a>
		</div>
		<div class="print-grid">
			{#each shop as item}
				<a class="pcard" href="/bitcoin-magazine-store-demo">
					<div class="pcard-img has" style={`background-image:url(${item.img})`}></div>
					<div class="pcard-body">
						<h4>{item.t}</h4>
						<span>{item.s}</span>
						<div class="pprice">{item.price}</div>
					</div>
				</a>
			{/each}
		</div>
	</section>

	<!-- ===================== NEWSLETTER ===================== -->
	<section class="news" id="newsletter">
		<div class="news-inner">
			<div class="kicker orange"><span class="knum">05</span>The Bitcoin Brief</div>
			<h2>The day in Bitcoin, every morning.</h2>
			<p>Markets, policy, and the one story that matters — in your inbox before the open.</p>
			{#if subscribed}
				<div class="subbed">You’re in. Check your inbox to confirm. ✦</div>
			{:else}
				<form class="news-form" onsubmit={subscribe}>
					<input type="email" placeholder="you@email.com" bind:value={email} required />
					<button class="primary" type="submit">Subscribe free</button>
				</form>
			{/if}
			<div class="news-note">Free · No spam · Unsubscribe anytime</div>
		</div>
	</section>

	<!-- ===================== FOOTER ===================== -->
	<footer class="foot">
		<div class="foot-top">
			<img class="foot-logo" src="/images/bitcoin-magazine-logo.svg" alt="Bitcoin Magazine" />
			<div class="foot-cols">
				<div class="fc">
					<span class="fc-h">Read</span>
					<a href="#river">News</a><a href="#river">Markets</a><a href="#river">Policy</a>
				</div>
				<div class="fc">
					<span class="fc-h">Watch</span>
					<a href="#top">BMTV Live</a><a href="#top">Shows</a><a href="#top">Podcasts</a>
				</div>
				<div class="fc">
					<span class="fc-h">Shop</span>
					<a href="/bitcoin-magazine-store-demo">Issues</a><a href="/bitcoin-magazine-store-demo">Books</a><a href="/bitcoin-magazine-store-demo">Prints</a>
				</div>
				<div class="fc">
					<span class="fc-h">Company</span>
					<a href="https://b.tc" target="_blank" rel="noopener">BTC Inc</a><a href="https://b.tc/conference" target="_blank" rel="noopener">The Conference</a><a href="#newsletter">Advertise</a>
				</div>
			</div>
		</div>
		<div class="foot-bottom">
			<span>© {year} Bitcoin Magazine · A BTC Inc company</span>
			<span class="fmono">Concept redesign · runs on the shared BMAG backend · demo only</span>
		</div>
	</footer>
</div>

<style>
	.bm {
		--ink: #0b0b0c;
		--ink2: #141416;
		--paper: #f4efe6;
		--paper2: #c9c5bd;
		--orange: #f7931a;
		--orange2: #ffb04a;
		--line: #26262b;
		--muted: #8a8a93;
		background: var(--ink);
		color: var(--paper);
		font-family: 'Montserrat', system-ui, sans-serif;
		min-height: 100vh;
		overflow-x: hidden;
	}
	.bm :global(::selection) { background: var(--orange); color: #1a1206; }
	.bm a { color: inherit; text-decoration: none; }
	h1, h2, h3, h4 { font-family: 'EB Garamond', Georgia, serif; font-weight: 600; margin: 0; letter-spacing: -0.01em; }
	em { font-family: 'EB Garamond', Georgia, serif; font-style: italic; color: var(--orange); }

	.kicker {
		display: inline-flex; align-items: center; gap: 12px;
		font-size: 11.5px; font-weight: 700; letter-spacing: 0.18em;
		text-transform: uppercase; color: var(--paper2); margin-bottom: 16px;
		font-family: 'Montserrat', sans-serif;
	}
	.kicker.orange { color: var(--orange); }
	/* quiet numbered index that runs down the page like a contents list */
	.knum {
		font-size: 10px; font-weight: 700; letter-spacing: 0.1em;
		color: var(--orange); padding: 3px 7px; border: 1px solid var(--line);
		border-radius: 4px; font-variant-numeric: tabular-nums;
	}
	.kicker.orange .knum { color: var(--orange); border-color: rgba(247,147,26,.32); }

	/* ---------- TERMINAL BAR / NAV ---------- */
	.nav {
		position: fixed; top: 0; left: 0; right: 0; z-index: 50;
		background: rgba(10,10,12,.86); backdrop-filter: blur(14px) saturate(140%);
		border-bottom: 1px solid var(--line);
		transition: background .35s ease, box-shadow .35s ease;
	}
	.nav.solid { background: rgba(10,10,12,.96); box-shadow: 0 14px 34px -22px rgba(0,0,0,.95); }
	.nav-top { display: flex; align-items: center; gap: 24px; padding: 12px 40px; }
	.brand { flex-shrink: 0; display: flex; align-items: center; }
	.brand img { height: 19px; width: auto; display: block; }

	/* live tape — the constant heartbeat in the bar */
	.tape { display: flex; align-items: center; gap: 0; margin: 0 auto 0 4px; overflow: hidden; flex: 1; -webkit-mask-image: linear-gradient(90deg, transparent, #000 36px, #000 calc(100% - 36px), transparent); mask-image: linear-gradient(90deg, transparent, #000 36px, #000 calc(100% - 36px), transparent); }
	.tape .dot { width: 7px; height: 7px; border-radius: 50%; background: #46c17f; margin-right: 16px; flex-shrink: 0; box-shadow: 0 0 0 0 rgba(70,193,127,.6); animation: pulse 2.2s infinite; }
	@keyframes pulse { 0% { box-shadow: 0 0 0 0 rgba(70,193,127,.55); } 70% { box-shadow: 0 0 0 7px rgba(70,193,127,0); } 100% { box-shadow: 0 0 0 0 rgba(70,193,127,0); } }
	.tape .tk { display: inline-flex; align-items: baseline; gap: 7px; padding: 0 20px; border-left: 1px solid var(--line); font-size: 12.5px; white-space: nowrap; }
	.tape .tk:first-of-type { border-left: none; }
	.tape .tk i { font-style: normal; font-size: 9.5px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
	.tape .tk b { font-weight: 800; font-variant-numeric: tabular-nums; }
	.tape .tk em { font-style: normal; color: var(--muted); font-size: 11px; }
	.tape .tk em.up { color: #46c17f; font-weight: 700; }

	.navright { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
	.sub-btn { background: var(--orange); color: #1a1206; border-radius: 999px; padding: 8px 18px; font-size: 12.5px; font-weight: 800; letter-spacing: .02em; transition: background .2s; }
	.sub-btn:hover { background: var(--orange2); }
	.burger { display: none; background: none; border: none; color: var(--paper); font-size: 20px; cursor: pointer; }

	/* newspaper section nav — collapses to 0 height until lifted */
	.links { display: flex; align-items: center; gap: 22px; padding: 0 40px; max-height: 0; opacity: 0; overflow: hidden; border-top: 1px solid transparent; transition: max-height .4s ease, opacity .3s ease, padding .4s ease, border-color .4s ease; }
	.nav.full .links { max-height: 54px; opacity: 1; padding: 11px 40px; border-top: 1px solid var(--line); }
	.links a { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: var(--paper2); text-transform: uppercase; transition: color .2s; }
	.links a:hover { color: var(--orange); }
	.links-spacer { flex: 1; }
	.search { display: flex; align-items: center; gap: 6px; background: rgba(255,255,255,.05); border: 1px solid var(--line); border-radius: 999px; padding: 6px 14px; }
	.search .sicon { color: var(--muted); font-size: 14px; }
	.search input { background: transparent; border: none; outline: none; color: var(--paper); font-size: 12.5px; width: 170px; font-family: inherit; }

	.mobile { position: fixed; top: 48px; left: 0; right: 0; z-index: 49; background: rgba(10,10,12,.98); border-bottom: 1px solid var(--line); display: flex; flex-direction: column; padding: 14px 40px 22px; gap: 14px; }
	.mobile a { font-size: 15px; font-weight: 600; color: var(--paper2); text-transform: uppercase; letter-spacing: .04em; }

	/* ---------- LANDING DASHBOARD ---------- */
	.dash { max-width: 1320px; margin: 0 auto; padding: 84px 40px 30px; }
	.dash-grid { display: grid; grid-template-columns: 1.55fr 1fr; gap: 20px; height: clamp(560px, 74vh, 760px); }

	/* cinematic lead */
	.lead { position: relative; display: flex; align-items: flex-end; border-radius: 14px; overflow: hidden; background: var(--ink2); min-height: 420px; isolation: isolate; }
	.lead::before { content: ''; position: absolute; inset: 0; background-image: var(--bg); background-size: cover; background-position: center; transform: scale(1.04); transition: transform 7s ease; z-index: 0; animation: kb 22s ease-in-out infinite alternate; }
	@keyframes kb { from { transform: scale(1.02) translate(0,0); } to { transform: scale(1.12) translate(-1.5%, -2%); } }
	.lead:hover::before { transform: scale(1.09); }
	.lead-scrim { position: absolute; inset: 0; z-index: 1; background: linear-gradient(0deg, rgba(6,6,8,.96) 2%, rgba(6,6,8,.72) 34%, rgba(6,6,8,.12) 72%, rgba(6,6,8,.28) 100%); }
	.lead-inner { position: relative; z-index: 2; padding: 40px 44px 40px; max-width: 780px; }
	.lead-inner h1 { font-size: clamp(33px, 3.9vw, 58px); line-height: 1.02; letter-spacing: -0.018em; margin-bottom: 18px; text-shadow: 0 2px 30px rgba(0,0,0,.5); }
	.lead-inner .dek { font-size: 16.5px; line-height: 1.5; color: var(--paper2); margin: 0 0 20px; max-width: 52ch; }
	.lead-inner .byline { display: inline-flex; align-items: center; gap: 12px; font-size: 12px; letter-spacing: 0.06em; text-transform: uppercase; font-weight: 600; color: var(--muted); font-family: 'Montserrat', sans-serif; }
	.lead-inner .byline b { color: var(--paper); font-weight: 700; }
	.lead-inner .byline .bydot { width: 3px; height: 3px; border-radius: 50%; background: var(--orange); }
	.lead:hover .byline { color: var(--orange); }
	.lead-inner .kicker { margin-bottom: 14px; color: var(--orange); }
	.lead-inner .kicker .knum { color: var(--orange); border-color: rgba(247,147,26,.4); background: rgba(247,147,26,.08); }

	/* right rail of tiles */
	.rail { display: grid; grid-template-rows: 1.1fr 0.9fr 0.9fr; gap: 20px; }
	.tile { position: relative; border: 1px solid var(--line); border-radius: 14px; background: var(--ink2); overflow: hidden; display: flex; flex-direction: column; transition: transform .22s ease, border-color .22s ease; }
	a.tile:hover { transform: translateY(-4px); border-color: var(--orange); }
	.tile .label { font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); font-weight: 700; font-family: 'Montserrat', sans-serif; }
	.tile .label.orange { color: var(--orange); }
	.tile h3 { font-size: 20px; line-height: 1.12; margin: 6px 0; }
	.tv-meta { font-size: 11.5px; color: var(--muted); letter-spacing: 0.02em; }

	/* ---------- chart tile — THE signature interaction ---------- */
	.chart-tile { padding: 18px 20px 14px; cursor: crosshair; }
	.tile-head { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 10px; }
	.th-l { display: flex; flex-direction: column; gap: 4px; }
	.th-src { font-size: 9px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); font-weight: 600; }
	.th-r { text-align: right; display: flex; flex-direction: column; gap: 3px; }
	.price-now { font-size: 25px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.02em; line-height: 1; }
	.price-chg { font-size: 10px; letter-spacing: 0.1em; text-transform: uppercase; color: #46c17f; font-weight: 700; font-variant-numeric: tabular-nums; }

	.chart-wrap { position: relative; flex: 1; min-height: 124px; display: flex; }
	.chart { width: 100%; height: 100%; min-height: 124px; display: block; touch-action: none; overflow: visible; }
	.chart .base { stroke: var(--line); stroke-width: 1; stroke-dasharray: 2 4; vector-effect: non-scaling-stroke; }
	.chart .area { opacity: 0; transition: opacity .9s ease .35s; }
	.chart.drawn .area { opacity: 1; }
	.chart .line {
		fill: none; stroke: var(--orange); stroke-width: 2.25; vector-effect: non-scaling-stroke;
		stroke-linecap: round; stroke-linejoin: round;
		stroke-dasharray: var(--len); stroke-dashoffset: var(--len);
		filter: drop-shadow(0 0 6px rgba(247,147,26,.28));
	}
	.chart.drawn .line { transition: stroke-dashoffset 1.15s cubic-bezier(.3,.8,.25,1); stroke-dashoffset: 0; }
	.hover-layer { opacity: 0; transition: opacity .25s ease; }
	.hover-layer.show { opacity: 1; }
	.chart .cross { stroke: var(--paper2); stroke-width: 1; stroke-dasharray: 2 3; opacity: .42; vector-effect: non-scaling-stroke; }
	.chart .halo { fill: var(--orange); opacity: .16; }
	.chart .pt { fill: var(--orange); stroke: var(--ink2); stroke-width: 2; }

	/* floating tooltip that tracks the cursor on scrub */
	.ctip {
		position: absolute; transform: translate(10px, -130%); pointer-events: none;
		background: rgba(8,8,10,.94); border: 1px solid var(--line); border-radius: 7px;
		padding: 6px 9px; display: flex; flex-direction: column; gap: 1px; white-space: nowrap;
		box-shadow: 0 12px 30px -12px rgba(0,0,0,.9); z-index: 3;
	}
	.ctip.flip { transform: translate(calc(-100% - 10px), -130%); }
	.ctip-p { font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums; letter-spacing: -0.01em; }
	.ctip-d { font-size: 9.5px; letter-spacing: 0.08em; font-weight: 700; color: #46c17f; font-variant-numeric: tabular-nums; }
	.ctip-d.dn { color: #ff5a4d; }

	.tf { display: flex; align-items: center; gap: 6px; margin-top: 10px; }
	.tf button { background: rgba(255,255,255,.04); border: 1px solid var(--line); color: var(--paper2); font-size: 10.5px; font-weight: 700; letter-spacing: .04em; padding: 4px 10px; border-radius: 999px; cursor: pointer; font-family: 'Montserrat', sans-serif; transition: color .15s, border-color .15s, background .15s; }
	.tf button.on { background: var(--orange); color: #1a1206; border-color: var(--orange); }
	.tf button:hover:not(.on) { border-color: var(--orange); color: var(--paper); }
	.tf .scrub { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
	.tf .scrub i { width: 6px; height: 6px; border-radius: 50%; background: var(--muted); }
	.tf .scrub.live i { background: #46c17f; animation: pulse 2.2s infinite; box-shadow: 0 0 0 0 rgba(70,193,127,.6); }

	/* bmtv tile */
	.tv-tile { justify-content: flex-end; padding: 16px 18px; isolation: isolate; }
	.tv-tile::before { content: ''; position: absolute; inset: 0; background-image: var(--tv); background-size: cover; background-position: center 28%; transform: scale(1.03); transition: transform .5s ease; z-index: 0; }
	.tv-tile:hover::before { transform: scale(1.08); }
	.tv-scrim { position: absolute; inset: 0; z-index: 1; background: linear-gradient(0deg, rgba(6,6,8,.98) 0%, rgba(6,6,8,.92) 22%, rgba(6,6,8,.35) 52%, rgba(6,6,8,.15) 100%); }
	.tv-tile > * { position: relative; z-index: 2; }
	.tv-live { position: absolute; top: 14px; left: 18px; display: flex; align-items: center; gap: 7px; font-size: 10px; font-weight: 800; letter-spacing: 0.16em; color: #ff5a4d; text-shadow: 0 1px 8px rgba(0,0,0,.8); }
	.tv-live .dot { width: 7px; height: 7px; border-radius: 50%; background: #ff5a4d; animation: pulse2 1.8s infinite; }
	@keyframes pulse2 { 0%,100% { opacity: 1; } 50% { opacity: .3; } }
	.tv-play { position: absolute; top: 38%; left: 50%; transform: translate(-50%,-50%); width: 46px; height: 46px; border-radius: 50%; background: rgba(247,147,26,.94); color: #1a1206; display: grid; place-items: center; font-size: 15px; padding-left: 3px; box-shadow: 0 10px 30px -8px rgba(0,0,0,.7); transition: transform .2s ease; }
	.tv-tile:hover .tv-play { transform: translate(-50%,-50%) scale(1.1); }
	.tv-body h3 { text-shadow: 0 1px 10px rgba(0,0,0,.7); }

	/* print tile */
	.print-tile { padding: 0; }
	.print-covers { flex: 1; display: flex; gap: 10px; align-items: center; justify-content: center; padding: 14px 18px 6px; background: radial-gradient(120% 90% at 50% 0%, #1b1b20, var(--ink2)); min-height: 0; }
	.print-covers img { height: 96px; width: auto; border-radius: 4px; box-shadow: 0 10px 26px -10px rgba(0,0,0,.8); transition: transform .25s ease; }
	.print-covers img:nth-child(1) { transform: rotate(-6deg); }
	.print-covers img:nth-child(3) { transform: rotate(6deg); }
	.print-tile:hover .print-covers img { transform: rotate(0) translateY(-3px); }
	.print-body { padding: 14px 18px 16px; }

	/* secondary headlines strip */
	.dash-strip { display: grid; grid-template-columns: 1fr 1fr auto; gap: 0; margin-top: 20px; border-top: 1px solid var(--line); }
	.strip-item { padding: 22px 32px 8px 0; border-right: 1px solid var(--line); transition: padding-left .2s ease; }
	.strip-item:first-child { padding-left: 0; }
	.strip-item:hover { padding-left: 8px; }
	.ri-cat { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--orange); font-weight: 700; }
	.strip-item h4 { font-size: 18px; line-height: 1.18; margin: 7px 0 8px; }
	.ri-by { font-size: 11.5px; color: var(--muted); }
	.scroll-cue { display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 8px; padding: 0 8px 0 32px; }
	.scroll-cue span { font-size: 9.5px; letter-spacing: 0.22em; text-transform: uppercase; color: var(--muted); font-weight: 700; writing-mode: vertical-rl; }
	.scroll-cue i { width: 1px; height: 40px; background: linear-gradient(var(--orange), transparent); animation: cue 1.8s ease-in-out infinite; }
	@keyframes cue { 0%,100% { transform: scaleY(.4); opacity: .4; transform-origin: top; } 50% { transform: scaleY(1); opacity: 1; transform-origin: top; } }

	/* ---------- scroll-reveal ---------- */
	:global([data-reveal]) { opacity: 0; transform: translateY(22px); transition: opacity .7s cubic-bezier(.2,.7,.2,1), transform .7s cubic-bezier(.2,.7,.2,1); }
	:global([data-reveal].in) { opacity: 1; transform: none; }
	@media (prefers-reduced-motion: reduce) {
		:global([data-reveal]) { opacity: 1; transform: none; transition: none; }
		.lead::before, .scroll-cue i, .tape .dot, .tv-live .dot, .seg-live, .tf .scrub.live i { animation: none; }
		.chart .line { stroke-dashoffset: 0 !important; transition: none !important; }
		.chart .area { opacity: 1 !important; transition: none !important; }
		.hover-layer { transition: none; }
	}

	/* ---------- RIVER ---------- */
	.river { max-width: 1240px; margin: 0 auto; padding: 72px 40px 80px; }
	.shead { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 1px solid var(--paper); padding-bottom: 14px; margin-bottom: 34px; }
	.shead-l { display: flex; align-items: baseline; gap: 16px; }
	.snum { font-family: 'Montserrat', sans-serif; font-size: 12px; font-weight: 700; letter-spacing: 0.1em; color: var(--orange); font-variant-numeric: tabular-nums; }
	.shead h2 { font-size: 34px; letter-spacing: -0.015em; }
	.more { font-size: 11.5px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--orange); font-family: 'Montserrat', sans-serif; transition: opacity .2s; }
	.more:hover { opacity: .68; }
	.rgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
	.story { position: relative; padding: 2px 28px 0; border-right: 1px solid var(--line); transition: transform .22s ease; }
	.story::before { content: ''; position: absolute; top: 0; left: 28px; width: 0; height: 2px; background: var(--orange); transition: width .3s ease; }
	.story:first-child { padding-left: 0; }
	.story:first-child::before { left: 0; }
	.story:last-child { border-right: none; padding-right: 0; }
	.story:hover { transform: translateY(-3px); }
	.story:hover::before { width: 26px; }
	.s-idx { display: block; font-family: 'Montserrat', sans-serif; font-size: 10px; font-weight: 700; letter-spacing: 0.1em; color: var(--muted); font-variant-numeric: tabular-nums; margin-bottom: 14px; padding-top: 14px; }
	.story:hover .s-idx { color: var(--orange); }
	.s-cat { font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--orange); font-weight: 700; }
	.story h3 { font-size: 21px; line-height: 1.16; margin: 10px 0 14px; letter-spacing: -0.005em; }
	.s-by { font-size: 11.5px; color: var(--muted); letter-spacing: 0.01em; }

	/* ---------- BMTV ---------- */
	.bmtv { display: grid; grid-template-columns: 1fr 1fr; gap: 56px; align-items: center; max-width: 1240px; margin: 0 auto; padding: 68px 40px; border-top: 1px solid var(--line); }
	.bmtv-left h2 { font-size: clamp(30px, 3.4vw, 44px); line-height: 1.08; margin-bottom: 18px; }
	.bmtv-left p { color: var(--paper2); font-size: 15.5px; line-height: 1.6; max-width: 46ch; margin: 0 0 26px; }
	.bmtv-cta { display: flex; gap: 14px; }
	.bmtv-right { display: flex; flex-direction: column; border: 1px solid var(--line); border-radius: 10px; overflow: hidden; background: var(--ink2); }
	.seg { display: flex; align-items: center; gap: 18px; padding: 20px 24px; border-bottom: 1px solid var(--line); }
	.seg:last-child { border-bottom: none; }
	.seg-time { font-size: 10.5px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); font-weight: 700; width: 128px; flex-shrink: 0; }
	.seg-main { flex: 1; }
	.seg-main h4 { font-size: 20px; }
	.seg-main span { font-size: 12.5px; color: var(--paper2); }
	.seg-live { color: var(--orange); font-size: 11px; animation: blink 1.6s ease-in-out infinite; }
	@keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: .25; } }

	/* ---------- EVENT ---------- */
	.event { background-size: cover; background-position: center; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); }
	.event-inner { max-width: 1240px; margin: 0 auto; padding: 84px 40px; }
	.event-inner h2 { font-size: clamp(32px, 4vw, 52px); line-height: 1.05; max-width: 20ch; margin-bottom: 20px; }
	.event-meta { font-size: 15px; color: var(--paper2); margin-bottom: 28px; letter-spacing: 0.02em; }
	.event-meta b { color: var(--paper); }
	.event-stats { display: flex; gap: 46px; margin-bottom: 34px; flex-wrap: wrap; }
	.event-stats div { display: flex; flex-direction: column; gap: 4px; }
	.event-stats b { font-family: 'EB Garamond', serif; font-size: 34px; font-weight: 600; color: var(--orange); }
	.event-stats span { font-size: 11px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--paper2); }

	/* ---------- PRINT / STORE ---------- */
	.print { display: grid; grid-template-columns: 0.85fr 1.15fr; gap: 56px; align-items: center; max-width: 1240px; margin: 0 auto; padding: 72px 40px; }
	.print-copy h2 { font-size: clamp(30px, 3.4vw, 46px); line-height: 1.06; margin-bottom: 18px; }
	.print-copy p { color: var(--paper2); font-size: 15.5px; line-height: 1.6; margin: 0 0 24px; max-width: 42ch; }
	.print-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; }
	.pcard { background: var(--ink2); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; transition: transform .2s ease, border-color .2s ease; }
	.pcard:hover { transform: translateY(-5px); border-color: var(--orange); }
	.pcard-img { height: 200px; background: #0f0f12; background-size: contain; background-repeat: no-repeat; background-position: center; padding: 14px; }
	.pcard-body { padding: 14px 16px 18px; }
	.pcard-body h4 { font-size: 17px; line-height: 1.2; margin-bottom: 5px; }
	.pcard-body span { font-size: 11px; color: var(--muted); letter-spacing: 0.04em; text-transform: uppercase; }
	.pprice { margin-top: 8px; font-size: 14px; font-weight: 800; color: var(--orange); font-variant-numeric: tabular-nums; }

	/* ---------- NEWSLETTER ---------- */
	.news { border-top: 1px solid var(--line); background: var(--ink2); }
	.news-inner { max-width: 760px; margin: 0 auto; padding: 72px 40px; text-align: center; }
	.news-inner .kicker { margin-left: auto; margin-right: auto; }
	.news-inner h2 { font-size: clamp(30px, 3.6vw, 46px); margin-bottom: 12px; }
	.news-inner p { color: var(--paper2); font-size: 16px; margin: 0 auto 28px; max-width: 44ch; }
	.news-form { display: flex; gap: 10px; max-width: 480px; margin: 0 auto; }
	.news-form input { flex: 1; background: var(--ink); border: 1px solid var(--line); border-radius: 999px; padding: 15px 22px; color: var(--paper); font-size: 15px; font-family: inherit; outline: none; }
	.news-form input:focus { border-color: var(--orange); }
	.subbed { color: var(--orange); font-size: 17px; font-family: 'EB Garamond', serif; }
	.news-note { font-size: 11.5px; color: var(--muted); margin-top: 16px; letter-spacing: 0.04em; }

	/* ---------- shared buttons ---------- */
	.primary { display: inline-block; background: var(--orange); color: #1a1206; border: none; border-radius: 999px; padding: 15px 30px; font-weight: 800; font-size: 14px; font-family: 'Montserrat', sans-serif; cursor: pointer; box-shadow: 0 16px 40px -16px rgba(247,147,26,.7); transition: background .2s ease, transform .15s ease; }
	.primary:hover { background: var(--orange2); transform: translateY(-2px); }
	.ghost { display: inline-block; border: 1px solid var(--line); border-radius: 999px; padding: 14px 28px; font-weight: 700; font-size: 13.5px; font-family: 'Montserrat', sans-serif; color: var(--paper); transition: border-color .2s ease, color .2s ease; }
	.ghost:hover { border-color: var(--orange); color: var(--orange); }

	/* ---------- FOOTER ---------- */
	.foot { border-top: 1px solid var(--line); padding: 54px 40px 34px; max-width: 1240px; margin: 0 auto; }
	.foot-top { display: grid; grid-template-columns: 1fr 2fr; gap: 40px; padding-bottom: 36px; border-bottom: 1px solid var(--line); }
	.foot-logo { height: 24px; width: auto; opacity: .9; align-self: start; }
	.foot-cols { display: grid; grid-template-columns: repeat(4, 1fr); gap: 24px; }
	.fc { display: flex; flex-direction: column; gap: 10px; }
	.fc-h { font-size: 11px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--orange); font-weight: 700; margin-bottom: 2px; }
	.fc a { font-size: 13px; color: var(--paper2); transition: color .2s; }
	.fc a:hover { color: var(--paper); }
	.foot-bottom { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; padding-top: 22px; font-size: 11.5px; color: var(--muted); }
	.fmono { color: var(--muted); }

	/* ---------- RESPONSIVE ---------- */
	@media (max-width: 1040px) {
		.tape .tk:nth-child(n+5) { display: none; }
		.dash-grid { grid-template-columns: 1fr; }
		.rail { grid-template-rows: none; grid-template-columns: 1fr 1fr; grid-auto-rows: 1fr; }
		.chart-tile { grid-column: 1 / -1; }
	}
	@media (max-width: 920px) {
		.nav-top { padding: 11px 22px; }
		.burger { display: block; }
		.tape .tk:nth-child(n+4) { display: none; }
		.bmtv, .print, .foot-top { grid-template-columns: 1fr; gap: 32px; }
		.rgrid { grid-template-columns: 1fr 1fr; gap: 24px 0; }
		.story { border-right: none; padding: 0 0 20px; border-bottom: 1px solid var(--line); }
		.story:nth-child(odd) { padding-right: 20px; }
		.story:nth-child(even) { padding-left: 20px; border-left: 1px solid var(--line); }
		.print-grid { grid-template-columns: 1fr 1fr; }
		.foot-cols { grid-template-columns: 1fr 1fr; }
		.event-stats { gap: 28px; }
		.dash { padding: 70px 22px 24px; }
		.dash-strip { grid-template-columns: 1fr; }
		.strip-item { border-right: none; border-bottom: 1px solid var(--line); padding: 18px 0; }
		.scroll-cue { display: none; }
	}
	@media (max-width: 560px) {
		.tape { display: none; }
		.rail { grid-template-columns: 1fr; }
		.rgrid, .print-grid, .foot-cols { grid-template-columns: 1fr; }
		.story:nth-child(even) { padding-left: 0; border-left: none; }
		.news-form { flex-direction: column; }
		.lead-inner { padding: 28px 24px 26px; }
	}
</style>
