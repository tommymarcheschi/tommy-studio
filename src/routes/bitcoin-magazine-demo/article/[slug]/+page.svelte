<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — an article (concept demo).
	   One level below the homepage: every headline there links here.
	   Content comes from src/lib/data/bm-articles.ts. The lead story
	   has written sample copy, a pull quote and the live BTC / USD
	   chart set into the text; the rest carry placeholder text.
	   The page opens the way the homepage does (headline rising word
	   by word, the photograph unveiling), is dated in blocks, and
	   tells the frame what to measure reading progress through.
	   ============================================================ */
	import BmShell from '$lib/bm/BmShell.svelte';
	import PriceChart from '$lib/bm/PriceChart.svelte';
	import { articleHref, sectionHref } from '$lib/data/bm-articles';

	let { data } = $props();
	const a = $derived(data.article);
	const next = $derived(data.more[0]);
	const title = $derived(`${a.title} — Bitcoin Magazine`);

	// scroll-reveal: content is visible without JS; only hidden once this runs
	function reveal(node: HTMLElement) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches || node.getBoundingClientRect().top < innerHeight) return;
		node.classList.add('rv');
		const io = new IntersectionObserver(
			(es) => es.forEach((en) => { if (en.isIntersecting) { node.classList.add('in'); io.disconnect(); } }),
			{ rootMargin: '0px 0px -8% 0px' }
		);
		io.observe(node);
		return { destroy: () => io.disconnect() };
	}
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex" />
	<meta name="description" content={a.dek} />
	<meta property="og:type" content="article" />
	<meta property="og:site_name" content="Bitcoin Magazine" />
	<meta property="og:title" content={a.title} />
	<meta property="og:description" content={a.dek} />
	<meta property="og:image" content={a.hero} />
	<meta property="article:published_time" content={a.iso} />
	<meta property="article:author" content={a.author} />
	<meta property="article:section" content={a.cat} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={a.title} />
	<meta name="twitter:description" content={a.dek} />
	<meta name="twitter:image" content={a.hero} />
	<link rel="preload" as="image" href={a.hero} />
</svelte:head>

<BmShell kind="magazine" on={a.cat} note="Sample articles for a redesign proposal. Not real reporting.">
	{#key a.slug}
		<article class="art" data-read>
			<header class="head wrap">
				<p class="kick">
					{#if a.tag}<span class="tag">{a.tag}</span>{/if}
					<a class="cat" href={sectionHref(a.cat)}>{a.cat}</a>
				</p>
				<h1 aria-label={a.title}>
					{#each a.title.split(' ') as w, i}<span class="w" aria-hidden="true"><span style="--i:{i}">{w}</span></span>{' '}{/each}
				</h1>
				<p class="dek">{a.dek}</p>
				<p class="byline">
					<span>By <b>{a.author}</b></span>
					<time datetime={a.iso}>{a.date}</time>
					<span>Filed at block <span class="mono">{a.block.toLocaleString('en-US')}</span></span>
					<span><span class="mono">{a.read}</span> min read</span>
				</p>
			</header>

			<figure class="hero wrap">
				<div class="hero-img"><img src={a.hero} alt="" width="1280" height="720" fetchpriority="high" /></div>
				<figcaption>{a.credit}</figcaption>
			</figure>

			<div class="body wrap">
				<div class="prose">
					{#if a.placeholder}
						<p class="ph">Placeholder text. This demo article shows the layout only.</p>
					{/if}
					{#each a.body as para, i}
						<p class:first={i === 0}>{para}</p>
						{#if a.chartAfter === i}
							<figure class="chart" use:reveal>
								<PriceChart />
								<figcaption>Bitcoin against the dollar. Switch the range or drag across the line to read a price. Demo data.</figcaption>
							</figure>
						{/if}
						{#if a.pull?.after === i}
							<blockquote class="pull" use:reveal>{a.pull.text}</blockquote>
						{/if}
					{/each}
					<p class="end">
						<span class="mark" aria-hidden="true">₿</span>
						<span>Filed under <a href={sectionHref(a.cat)}><span class="u">{a.cat}</span></a></span>
						<a class="btn-ghost" href="/bitcoin-magazine-demo">Back to the front page <span aria-hidden="true">→</span></a>
					</p>
				</div>
			</div>
		</article>

		{#if next}
			<a class="next" href={articleHref(next.title)} use:reveal>
				<span class="wrap">
					<span class="eyebrow">Read next · {next.cat}</span>
					<span class="next-h"><span class="u">{next.title}</span> <span class="arrow" aria-hidden="true">→</span></span>
				</span>
			</a>
		{/if}

		<section class="more wrap" aria-labelledby="more-h" use:reveal>
			<div class="sec-head">
				<h2 id="more-h">More from Bitcoin Magazine</h2>
				<a href={sectionHref(a.cat)}>All {a.cat} →</a>
			</div>
			<ul class="rail">
				{#each data.more.slice(1) as m}
					<li>
						<a href={articleHref(m.title)}>
							<span class="thumb"><img src={m.hero} alt="" width="750" height="938" loading="lazy" /></span>
							<span class="eyebrow">{m.cat}</span>
							<h3><span class="u">{m.title}</span></h3>
							<span class="meta">{m.author} · <span class="mono">{m.read}</span> min read</span>
						</a>
					</li>
				{/each}
			</ul>
		</section>
	{/key}
</BmShell>

<style>
	@keyframes up { from { transform: translateY(105%); } }
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes settle { from { transform: scale(1.14); } }

	.head { padding-top: clamp(32px, 5vw, 72px); text-align: center; }
	.head > * { max-width: 920px; margin-left: auto; margin-right: auto; }
	.kick { display: flex; align-items: center; justify-content: center; gap: 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; margin-bottom: 20px; animation: rise .7s var(--ease) both .2s; }
	.kick .cat { color: var(--accent-text); }
	.kick .cat:hover { text-decoration: underline; text-underline-offset: 4px; }
	.tag { background: var(--accent); color: var(--on-accent); padding: 4px 6px 3px; border-radius: 3px; letter-spacing: .1em; }
	h1 { font: 500 clamp(34px, 5.4vw, 72px)/1.02 var(--serif); letter-spacing: -0.028em; text-wrap: balance; overflow-wrap: anywhere; }
	h1 .w { display: inline-block; overflow: hidden; vertical-align: top; padding-bottom: .1em; margin-bottom: -.1em; }
	h1 .w > span { display: inline-block; animation: up .9s var(--ease) both; animation-delay: calc(.3s + var(--i) * 38ms); }
	.dek { font: 400 clamp(19px, 1.9vw, 25px)/1.4 var(--serif); color: var(--fg2); max-width: 720px; margin-top: 22px; text-wrap: pretty; animation: rise .8s var(--ease) both .7s; }
	.byline { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; margin-top: 26px; padding-top: 18px; border-top: 1px solid var(--line); font: 500 12.5px/1.3 var(--sans); color: var(--muted); animation: rise .8s var(--ease) both .85s; }
	.byline b { color: var(--fg); font-weight: 700; }
	.byline .mono, .meta .mono { font-size: .95em; font-variant-numeric: tabular-nums; }
	.byline .mono { color: var(--fg2); }

	.hero { margin-top: clamp(28px, 4vw, 48px); }
	.hero-img { max-width: 1120px; margin: 0 auto; border-radius: 8px; overflow: hidden; background: var(--bg2); animation: unveil 1.2s cubic-bezier(.7,0,.2,1) both .5s; }
	.hero img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover; animation: settle 1.8s var(--ease) both .5s; }
	.hero figcaption { max-width: 1120px; margin: 10px auto 0; font: 500 12px/1.4 var(--sans); color: var(--muted); animation: rise .8s var(--ease) both 1.2s; }

	.body { padding-top: clamp(32px, 4.5vw, 56px); padding-bottom: clamp(48px, 6vw, 80px); }
	.prose { max-width: 68ch; margin: 0 auto; font: 400 clamp(19px, 1.5vw, 21px)/1.62 var(--serif); }
	.prose > * + * { margin-top: 1.15em; }
	.prose .first::first-letter { float: left; font: 500 4.1em/.82 var(--serif); padding: .06em .1em 0 0; color: var(--accent-text); }
	.prose .ph { font: 500 12px/1.4 var(--sans); color: var(--muted); border: 1px dashed var(--line2); border-radius: 6px; padding: 10px 12px; }

	.chart { clear: both; margin: 1.8em 0; padding: clamp(16px, 2.4vw, 26px); background: var(--card); border: 1px solid var(--line); border-radius: 12px; }
	.chart figcaption { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); font: 500 12px/1.45 var(--sans); color: var(--muted); }
	.pull { margin: 1.6em 0; padding: .1em 0 .1em clamp(18px, 2.4vw, 30px); border-left: 3px solid var(--accent); font: 400 italic clamp(26px, 3vw, 38px)/1.2 var(--serif); letter-spacing: -0.015em; color: var(--fg); text-wrap: balance; }

	.prose .end { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 16px; margin-top: 2.4em; padding-top: 20px; border-top: 1px solid var(--line); font: 500 13px/1.3 var(--sans); color: var(--muted); }
	.end .mark { display: grid; place-items: center; width: 26px; height: 26px; border-radius: 50%; background: var(--accent); color: var(--on-accent); font: 700 14px/1 var(--sans); }
	.end a:not(.btn-ghost) { color: var(--accent-text); font-weight: 700; }
	.end .btn-ghost { margin-left: auto; color: var(--fg); }

	/* read next */
	.next { display: block; border-top: 1px solid var(--line); border-bottom: 1px solid var(--line); background: var(--bg2); padding: clamp(32px, 5vw, 64px) 0; margin-bottom: clamp(48px, 6vw, 80px); transition: background-color .3s ease; }
	.next:hover { background: var(--card); }
	.next .wrap { display: block; }
	.next .eyebrow { display: block; }
	.next-h { display: block; max-width: 22ch; margin-top: 16px; font: 500 clamp(30px, 4.6vw, 62px)/1.04 var(--serif); letter-spacing: -0.025em; text-wrap: balance; overflow-wrap: anywhere; }
	.arrow { display: inline-block; color: var(--accent-text); transition: transform .4s var(--ease); }
	.next:hover .arrow { transform: translateX(10px); }

	.more { padding-bottom: clamp(48px, 6vw, 88px); }
	.rail { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: clamp(16px, 2.4vw, 36px); margin-top: 24px; }
	.rail a { display: flex; flex-direction: column; gap: 10px; height: 100%; }
	.thumb { display: block; aspect-ratio: 3 / 2; border-radius: 6px; overflow: hidden; background: var(--bg2); margin-bottom: 4px; }
	.thumb img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
	.rail a:hover .thumb img { transform: scale(1.045); }
	.rail h3 { font: 500 clamp(19px, 1.7vw, 24px)/1.18 var(--serif); overflow-wrap: anywhere; }
	.meta { margin-top: auto; padding-top: 4px; font: 500 11.5px/1.3 var(--sans); color: var(--muted); }

	/* scroll reveal (the class is only added by JS, so nothing hides without it) */
	:global(.rv) { opacity: 0; transform: translateY(26px); transition: opacity .9s var(--ease), transform .9s var(--ease); }
	:global(.rv.in) { opacity: 1; transform: none; }

	@media (max-width: 760px) {
		.head { text-align: left; }
		.kick, .byline { justify-content: flex-start; }
		.hero { padding: 0; }
		.hero-img { border-radius: 0; }
		.hero img { aspect-ratio: 4 / 3; }
		.hero figcaption { padding: 0 var(--gut); }
		.end .btn-ghost { margin-left: 0; flex: 1 1 100%; }
		.rail { grid-template-columns: 1fr; gap: 0; margin-top: 0; }
		.rail li { border-bottom: 1px solid var(--line); padding: 18px 0; }
		.rail a { display: grid; grid-template-columns: 96px minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: 14px; row-gap: 6px; }
		.thumb { grid-row: 1 / 4; aspect-ratio: 1; margin: 0; }
		.rail h3 { font-size: 18px; }
	}
</style>
