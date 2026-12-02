<script lang="ts">
	/* ============================================================
	   bitcoinmagazine.com — homepage concept redesign
	   Sibling of /bitcoin-magazine-store-demo. Same design DNA:
	   dark ink, one orange accent, Montserrat + EB Garamond,
	   masthead → solid nav on scroll. Editorial, not a BMTV flyer.
	   Static mock data for now; real feed wires to the shared
	   BMAG/Supabase backend later.
	   ============================================================ */

	type Story = {
		cat: string;
		title: string;
		dek?: string;
		author: string;
		time: string;
		img?: string;
	};

	// scrolled-past-hero → solid navbar (same mechanism as store demo)
	let scrolled = $state(false);
	function onScroll() {
		scrolled = (typeof window !== 'undefined' ? window.scrollY : 0) > 120;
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

	// ---- store cross-sell ----
	const shop = [
		{ t: 'The Quantum Issue', s: 'Print · Collector’s Edition', img: '/bmag/bitcoin-magazine-logo.png' },
		{ t: 'The Genesis Book — 3rd Anniversary', s: 'Hardcover · Signed' },
		{ t: 'Bitcoin Magazine Books', s: 'Print · Digital · Audio' }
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
	<!-- ===================== NAV ===================== -->
	<header class="nav" class:solid={scrolled}>
		<a class="brand" href="#top" aria-label="Bitcoin Magazine home">
			<img src="/images/bitcoin-magazine-logo.svg" alt="Bitcoin Magazine" />
		</a>

		<nav class="links" aria-label="Sections">
			{#each sections as s}
				<a href="#river">{s}</a>
			{/each}
		</nav>

		<div class="navright">
			<div class="search">
				<span class="sicon">⌕</span>
				<input placeholder="Search" bind:value={query} />
			</div>
			<a class="sub-btn" href="#newsletter">Subscribe</a>
			<button
				class="burger"
				aria-label="Menu"
				onclick={() => (mobileOpen = !mobileOpen)}>☰</button
			>
		</div>
	</header>

	{#if mobileOpen}
		<div class="mobile">
			{#each sections as s}
				<a href="#river" onclick={() => (mobileOpen = false)}>{s}</a>
			{/each}
			<a href="#newsletter" onclick={() => (mobileOpen = false)}>Subscribe</a>
		</div>
	{/if}

	<!-- ===================== MASTHEAD / HERO ===================== -->
	<section class="hero">
		<div class="masthead" class:hide={scrolled}>
			<img class="mlogo" src="/images/bitcoin-magazine-logo.svg" alt="Bitcoin Magazine" />
			<div class="mtag">News · Markets · Policy · Culture — since 2012</div>
		</div>

		<!-- ticker -->
		<div class="ticker">
			<div class="tk"><span class="tl">BTC</span> <b>$60,940</b> <span class="up">▲ 3.1%</span></div>
			<div class="tk"><span class="tl">24h Vol</span> <b>$38.2B</b></div>
			<div class="tk"><span class="tl">Market Cap</span> <b>$1.21T</b></div>
			<div class="tk"><span class="tl">Fear &amp; Greed</span> <b>64</b> <span class="muted">Greed</span></div>
			<div class="tk"><span class="tl">Hash Rate</span> <b>742 EH/s</b></div>
		</div>

		<!-- lead story -->
		<div class="lead">
			<a class="lead-media" href="#river" style="background-image:url({lead.img})" aria-label={lead.title}>
				<span class="lead-cat">{lead.cat}</span>
			</a>
			<div class="lead-body">
				<div class="kicker">The Lead</div>
				<h1>{lead.title}</h1>
				<p class="dek">{lead.dek}</p>
				<div class="byline"><b>{lead.author}</b> · {lead.time}</div>

				<div class="lead-rail">
					{#each secondary as s}
						<a class="rail-item" href="#river">
							<span class="ri-cat">{s.cat}</span>
							<h3>{s.title}</h3>
							<span class="ri-by">{s.author} · {s.time}</span>
						</a>
					{/each}
				</div>
			</div>
		</div>
	</section>

	<!-- ===================== LATEST RIVER ===================== -->
	<section class="river" id="river">
		<div class="shead">
			<h2>Latest</h2>
			<a class="more" href="#river">All stories →</a>
		</div>
		<div class="rgrid">
			{#each river as s}
				<a class="story" href="#river">
					<span class="s-cat">{s.cat}</span>
					<h3>{s.title}</h3>
					<span class="s-by">{s.author} · {s.time}</span>
				</a>
			{/each}
		</div>
	</section>

	<!-- ===================== BMTV (a vertical) ===================== -->
	<section class="bmtv">
		<div class="bmtv-left">
			<div class="kicker orange">Bitcoin Magazine TV</div>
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
			<div class="kicker orange">The Bitcoin Conference · B27</div>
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
	<section class="print">
		<div class="print-copy">
			<div class="kicker">It all started with a magazine</div>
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
					<div class="pcard-img" class:has={item.img} style={item.img ? `background-image:url(${item.img})` : ''}>
						{#if !item.img}<span class="pmono">▦</span>{/if}
					</div>
					<div class="pcard-body">
						<h4>{item.t}</h4>
						<span>{item.s}</span>
					</div>
				</a>
			{/each}
		</div>
	</section>

	<!-- ===================== NEWSLETTER ===================== -->
	<section class="news" id="newsletter">
		<div class="news-inner">
			<div class="kicker orange">The Bitcoin Brief</div>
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
		font-size: 12px; font-weight: 700; letter-spacing: 0.18em;
		text-transform: uppercase; color: var(--paper2); margin-bottom: 14px;
		font-family: 'Montserrat', sans-serif;
	}
	.kicker.orange { color: var(--orange); }

	/* ---------- NAV ---------- */
	.nav {
		position: fixed; top: 0; left: 0; right: 0; z-index: 50;
		display: flex; align-items: center; gap: 28px;
		padding: 22px 40px; background: transparent;
		border-bottom: 1px solid transparent;
		transition: background .3s ease, border-color .3s ease, padding .3s ease, box-shadow .3s ease;
	}
	.nav.solid {
		background: rgba(10,10,12,.92); backdrop-filter: blur(12px);
		border-bottom: 1px solid var(--line); padding: 13px 40px;
		box-shadow: 0 10px 30px -18px rgba(0,0,0,.9);
	}
	.brand { flex-shrink: 0; opacity: 0; transform: translateY(-4px); pointer-events: none; transition: opacity .3s ease, transform .3s ease; }
	.nav.solid .brand { opacity: 1; transform: none; pointer-events: auto; }
	.brand img { height: 20px; width: auto; display: block; }
	.links { display: flex; gap: 22px; margin-left: auto; opacity: 0; transition: opacity .3s ease; }
	.nav.solid .links { opacity: 1; }
	.links a { font-size: 12.5px; font-weight: 600; letter-spacing: 0.04em; color: var(--paper2); text-transform: uppercase; transition: color .2s; }
	.links a:hover { color: var(--orange); }
	.navright { display: flex; align-items: center; gap: 14px; margin-left: 8px; }
	.search { display: flex; align-items: center; gap: 6px; background: rgba(255,255,255,.06); border: 1px solid var(--line); border-radius: 999px; padding: 6px 12px; opacity: 0; transition: opacity .3s ease; }
	.nav.solid .search { opacity: 1; }
	.search .sicon { color: var(--muted); font-size: 14px; }
	.search input { background: transparent; border: none; outline: none; color: var(--paper); font-size: 12.5px; width: 92px; font-family: inherit; }
	.sub-btn { background: var(--orange); color: #1a1206; border-radius: 999px; padding: 8px 18px; font-size: 12.5px; font-weight: 800; letter-spacing: .02em; opacity: 0; transition: opacity .3s ease, background .2s; }
	.nav.solid .sub-btn { opacity: 1; }
	.sub-btn:hover { background: var(--orange2); }
	.burger { display: none; background: none; border: none; color: var(--paper); font-size: 20px; cursor: pointer; }

	.mobile { position: fixed; top: 54px; left: 0; right: 0; z-index: 49; background: rgba(10,10,12,.98); border-bottom: 1px solid var(--line); display: flex; flex-direction: column; padding: 14px 40px 22px; gap: 14px; }
	.mobile a { font-size: 15px; font-weight: 600; color: var(--paper2); text-transform: uppercase; letter-spacing: .04em; }

	/* ---------- HERO ---------- */
	.hero { position: relative; padding: 0 40px; }
	.masthead { position: relative; display: flex; flex-direction: column; align-items: center; gap: 16px; padding: 116px 0 40px; transition: opacity .4s ease, transform .4s ease; }
	.masthead.hide { opacity: 0; transform: translateY(-24px); pointer-events: none; }
	.mlogo { width: min(620px, 82vw); height: auto; display: block; }
	.mtag { font-size: 12.5px; letter-spacing: 0.34em; text-transform: uppercase; color: var(--paper2); font-weight: 600; }

	.ticker { display: flex; flex-wrap: wrap; justify-content: center; gap: 0; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); margin-bottom: 44px; }
	.tk { display: flex; align-items: baseline; gap: 8px; padding: 13px 26px; border-right: 1px solid var(--line); font-size: 13px; }
	.tk:last-child { border-right: none; }
	.tk .tl { font-size: 10px; letter-spacing: 0.16em; text-transform: uppercase; color: var(--muted); font-weight: 700; }
	.tk b { font-weight: 800; }
	.tk .up { color: #46c17f; font-weight: 700; font-size: 12px; }
	.tk .muted { color: var(--muted); font-size: 11px; }

	/* lead story */
	.lead { display: grid; grid-template-columns: 1.15fr 1fr; gap: 48px; max-width: 1240px; margin: 0 auto 36px; padding-bottom: 54px; border-bottom: 1px solid var(--line); }
	.lead-media { position: relative; display: block; min-height: 460px; border-radius: 6px; background-size: cover; background-position: center; background-color: var(--ink2); overflow: hidden; }
	.lead-media::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, rgba(8,8,10,.55), rgba(8,8,10,0) 55%); }
	.lead-cat { position: absolute; top: 18px; left: 18px; z-index: 2; background: var(--orange); color: #1a1206; font-size: 10.5px; font-weight: 800; letter-spacing: 0.12em; text-transform: uppercase; padding: 6px 12px; border-radius: 3px; }
	.lead-body { display: flex; flex-direction: column; }
	.lead-body h1 { font-size: clamp(34px, 4vw, 54px); line-height: 1.04; margin-bottom: 18px; }
	.dek { font-size: 17px; line-height: 1.55; color: var(--paper2); margin: 0 0 18px; max-width: 42ch; }
	.byline { font-size: 12.5px; color: var(--muted); letter-spacing: 0.02em; }
	.byline b { color: var(--paper); }
	.lead-rail { margin-top: auto; padding-top: 26px; display: grid; gap: 2px; }
	.rail-item { display: block; padding: 18px 0; border-top: 1px solid var(--line); transition: padding-left .2s ease; }
	.rail-item:hover { padding-left: 8px; }
	.ri-cat { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--orange); font-weight: 700; }
	.rail-item h3 { font-size: 20px; line-height: 1.2; margin: 6px 0 7px; }
	.ri-by { font-size: 11.5px; color: var(--muted); }

	/* ---------- RIVER ---------- */
	.river { max-width: 1240px; margin: 0 auto; padding: 56px 40px 72px; }
	.shead { display: flex; align-items: flex-end; justify-content: space-between; border-bottom: 2px solid var(--paper); padding-bottom: 12px; margin-bottom: 30px; }
	.shead h2 { font-size: 32px; }
	.more { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: var(--orange); font-family: 'Montserrat', sans-serif; }
	.rgrid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 0; }
	.story { padding: 0 26px; border-right: 1px solid var(--line); transition: transform .2s ease; }
	.story:first-child { padding-left: 0; }
	.story:last-child { border-right: none; padding-right: 0; }
	.story:hover { transform: translateY(-4px); }
	.s-cat { font-size: 10px; letter-spacing: 0.14em; text-transform: uppercase; color: var(--orange); font-weight: 700; }
	.story h3 { font-size: 21px; line-height: 1.18; margin: 10px 0 12px; }
	.s-by { font-size: 11.5px; color: var(--muted); }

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
	.print-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; }
	.pcard { background: var(--ink2); border: 1px solid var(--line); border-radius: 10px; overflow: hidden; transition: transform .2s ease, border-color .2s ease; }
	.pcard:hover { transform: translateY(-5px); border-color: var(--orange); }
	.pcard-img { height: 160px; display: grid; place-items: center; background: #1b1b1f; background-size: contain; background-repeat: no-repeat; background-position: center; }
	.pcard-img.has { background-color: #0f0f12; padding: 16px; }
	.pmono { font-size: 40px; color: var(--muted); }
	.pcard-body { padding: 14px 16px 18px; }
	.pcard-body h4 { font-size: 17px; line-height: 1.2; margin-bottom: 5px; }
	.pcard-body span { font-size: 11.5px; color: var(--muted); letter-spacing: 0.04em; text-transform: uppercase; }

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
	@media (max-width: 920px) {
		.links, .search { display: none; }
		.burger { display: block; }
		.lead, .bmtv, .print, .foot-top { grid-template-columns: 1fr; gap: 32px; }
		.lead-media { min-height: 260px; }
		.rgrid { grid-template-columns: 1fr 1fr; gap: 24px 0; }
		.story { border-right: none; padding: 0 0 20px; border-bottom: 1px solid var(--line); }
		.story:nth-child(odd) { padding-right: 20px; }
		.story:nth-child(even) { padding-left: 20px; border-left: 1px solid var(--line); }
		.print-grid { grid-template-columns: 1fr 1fr; }
		.foot-cols { grid-template-columns: 1fr 1fr; }
		.event-stats { gap: 28px; }
		.nav, .nav.solid { padding-left: 22px; padding-right: 22px; }
		.hero { padding: 0 22px; }
	}
	@media (max-width: 560px) {
		.rgrid, .print-grid, .foot-cols { grid-template-columns: 1fr; }
		.story:nth-child(even) { padding-left: 0; border-left: none; }
		.news-form { flex-direction: column; }
	}
</style>
