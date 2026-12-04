<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — an article (concept demo).
	   One level below the homepage: every headline there links here.
	   Content comes from src/lib/data/bm-articles.ts. The lead story
	   has written sample copy; the rest carry placeholder text.
	   ============================================================ */
	import BmShell from '$lib/bm/BmShell.svelte';
	import { articleHref } from '$lib/data/bm-articles';

	let { data } = $props();
	const a = $derived(data.article);
	const title = $derived(`${a.title} — Bitcoin Magazine`);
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
		<article class="art">
			<header class="head wrap">
				<p class="kick">
					{#if a.tag}<span class="tag">{a.tag}</span>{/if}
					<a class="cat" href="/bitcoin-magazine-demo#latest">{a.cat}</a>
				</p>
				<h1>{a.title}</h1>
				<p class="dek">{a.dek}</p>
				<p class="byline">
					<span>By <b>{a.author}</b></span>
					<time datetime={a.iso}>{a.date}</time>
					<span><span class="mono">{a.read}</span> min read</span>
				</p>
			</header>

			<figure class="hero wrap">
				<img src={a.hero} alt="" width="1280" height="720" fetchpriority="high" />
				<figcaption>{a.credit}</figcaption>
			</figure>

			<div class="body wrap">
				<div class="prose">
					{#if a.placeholder}
						<p class="ph">Placeholder text. This demo article shows the layout only.</p>
					{/if}
					{#each a.body as para, i}
						<p class:first={i === 0}>{para}</p>
					{/each}
					<p class="end">
						<span class="eyebrow">{a.cat}</span>
						<a class="btn-ghost" href="/bitcoin-magazine-demo">Back to the front page <span aria-hidden="true">→</span></a>
					</p>
				</div>
			</div>
		</article>

		<section class="more wrap" aria-labelledby="more-h">
			<div class="sec-head">
				<h2 id="more-h">More from Bitcoin Magazine</h2>
				<a href="/bitcoin-magazine-demo#latest">The latest →</a>
			</div>
			<ul class="rail">
				{#each data.more as m}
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
	.head { padding-top: clamp(32px, 5vw, 72px); text-align: center; }
	.head > * { max-width: 920px; margin-left: auto; margin-right: auto; }
	.kick { display: flex; align-items: center; justify-content: center; gap: 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; margin-bottom: 20px; }
	.kick .cat { color: var(--accent-text); }
	.tag { background: var(--accent); color: var(--on-accent); padding: 4px 6px 3px; border-radius: 3px; letter-spacing: .1em; }
	h1 { font: 500 clamp(34px, 5.4vw, 72px)/1.02 var(--serif); letter-spacing: -0.028em; text-wrap: balance; overflow-wrap: anywhere; }
	.dek { font: 400 clamp(19px, 1.9vw, 25px)/1.4 var(--serif); color: var(--fg2); max-width: 720px; margin-top: 22px; text-wrap: pretty; }
	.byline { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; margin-top: 26px; padding-top: 18px; border-top: 1px solid var(--line); font: 500 12.5px/1.3 var(--sans); color: var(--muted); }
	.byline b { color: var(--fg); font-weight: 700; }
	.byline .mono, .meta .mono { font-size: .95em; }

	.hero { margin-top: clamp(28px, 4vw, 48px); }
	.hero img { display: block; width: 100%; max-width: 1120px; height: auto; aspect-ratio: 16 / 9; object-fit: cover; margin: 0 auto; border-radius: 8px; background: var(--bg2); }
	.hero figcaption { max-width: 1120px; margin: 10px auto 0; font: 500 12px/1.4 var(--sans); color: var(--muted); }

	.body { padding-top: clamp(32px, 4.5vw, 56px); padding-bottom: clamp(48px, 6vw, 88px); }
	.prose { max-width: 68ch; margin: 0 auto; font: 400 clamp(19px, 1.5vw, 21px)/1.62 var(--serif); }
	.prose p + p { margin-top: 1.15em; }
	.prose .first::first-letter { float: left; font: 500 4.1em/.82 var(--serif); padding: .06em .1em 0 0; color: var(--accent-text); }
	.prose .ph { font: 500 12px/1.4 var(--sans); color: var(--muted); border: 1px dashed var(--line2); border-radius: 6px; padding: 10px 12px; }
	.prose .end { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px; margin-top: 2.4em; padding-top: 20px; border-top: 1px solid var(--line); }

	.more { padding-bottom: clamp(48px, 6vw, 88px); }
	.rail { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: clamp(16px, 2vw, 28px); margin-top: 24px; }
	.rail a { display: flex; flex-direction: column; gap: 10px; height: 100%; }
	.thumb { display: block; aspect-ratio: 3 / 2; border-radius: 6px; overflow: hidden; background: var(--bg2); margin-bottom: 4px; }
	.thumb img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
	.rail a:hover .thumb img { transform: scale(1.045); }
	.rail h3 { font: 500 clamp(19px, 1.6vw, 22px)/1.18 var(--serif); overflow-wrap: anywhere; }
	.meta { margin-top: auto; padding-top: 4px; font: 500 11.5px/1.3 var(--sans); color: var(--muted); }

	@media (max-width: 900px) {
		.rail { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px 16px; }
	}
	@media (max-width: 760px) {
		.head { text-align: left; }
		.kick, .byline { justify-content: flex-start; }
		.hero { padding: 0; }
		.hero img { aspect-ratio: 4 / 3; border-radius: 0; }
		.hero figcaption { padding: 0 var(--gut); }
	}
	@media (max-width: 460px) {
		.rail { grid-template-columns: 1fr; gap: 0; margin-top: 0; }
		.rail li { border-bottom: 1px solid var(--line); padding: 18px 0; }
		.rail a { display: grid; grid-template-columns: 96px minmax(0, 1fr); grid-template-rows: auto auto 1fr; column-gap: 14px; row-gap: 6px; }
		.thumb { grid-row: 1 / 4; aspect-ratio: 1; margin: 0; }
		.rail h3 { font-size: 18px; }
	}
</style>
