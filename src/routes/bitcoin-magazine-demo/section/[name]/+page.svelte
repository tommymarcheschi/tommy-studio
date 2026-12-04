<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — a section front (concept demo).
	   Where "More Markets →", the section nav and an article's
	   section label lead: every article filed under one section,
	   newest first, with the latest one set large.
	   Content: src/lib/data/bm-articles.ts.
	   ============================================================ */
	import BmShell from '$lib/bm/BmShell.svelte';
	import { SECTIONS, articleHref, sectionHref, whenLabel } from '$lib/data/bm-articles';

	let { data } = $props();
	const s = $derived(data.section);
	const top = $derived(data.articles[0]);
	const rest = $derived(data.articles.slice(1));
	const title = $derived(`${s.name} — Bitcoin Magazine`);
	const desc = $derived(`${s.blurb}. The latest ${s.name.toLowerCase()} coverage from Bitcoin Magazine.`);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="robots" content="noindex" />
	<meta name="description" content={desc} />
	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="Bitcoin Magazine" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={desc} />
	<meta property="og:image" content={top?.hero ?? '/b27/b25-expo.webp'} />
	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={desc} />
	<meta name="twitter:image" content={top?.hero ?? '/b27/b25-expo.webp'} />
</svelte:head>

<BmShell kind="magazine" on={s.name} note="Sample articles for a redesign proposal. Not real reporting.">
	{#key s.name}
		<header class="shead wrap">
			<p class="eyebrow">Section</p>
			<h1>{s.name}</h1>
			<p class="sub">{s.blurb}<span class="count"><span class="mono">{data.articles.length}</span> {data.articles.length === 1 ? 'article' : 'articles'}</span></p>
		</header>

		<nav class="others wrap" aria-label="Other sections">
			{#each SECTIONS as o}
				<a href={sectionHref(o.name)} class:on={o.name === s.name} aria-current={o.name === s.name ? 'page' : undefined}>{o.name}</a>
			{/each}
		</nav>

		{#if top}
			<section class="wrap" aria-label="Latest in {s.name}">
				<a class="top" href={articleHref(top.title)}>
					<span class="top-img"><img src={top.hero} alt="" width="1280" height="720" fetchpriority="high" /></span>
					<span class="top-text">
						<span class="kick">
							{#if top.tag}<span class="tag">{top.tag}</span>{/if}
							<span class="cat">{top.cat}</span>
							<span class="when">{whenLabel(top)}</span>
						</span>
						<span class="top-h"><span class="u">{top.title}</span></span>
						<span class="top-dek">{top.dek}</span>
						<span class="meta">By <b>{top.author}</b> · <span class="mono">{top.read}</span> min read</span>
					</span>
				</a>
			</section>

			<ol class="list wrap">
				{#each rest as a (a.slug)}
					<li>
						<a href={articleHref(a.title)}>
							<span class="when">{whenLabel(a)}</span>
							<span class="row-text">
								<span class="kick">
									{#if a.tag}<span class="tag">{a.tag}</span>{/if}
									<span class="cat">{a.cat}</span>
								</span>
								<span class="row-h"><span class="u">{a.title}</span></span>
								<span class="meta">By <b>{a.author}</b> · <span class="mono">{a.read}</span> min read</span>
							</span>
							<span class="row-img"><img src={a.hero} alt="" width="750" height="938" loading="lazy" /></span>
						</a>
					</li>
				{/each}
			</ol>
		{:else}
			<p class="none wrap">Nothing filed here yet.</p>
		{/if}
	{/key}
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	@keyframes unveil { from { clip-path: inset(100% 0 0 0); } to { clip-path: inset(0 0 0 0); } }
	@keyframes settle { from { transform: scale(1.12); } }

	.shead { padding-top: clamp(32px, 5vw, 64px); }
	.shead .eyebrow { animation: rise .7s var(--ease) both .15s; }
	h1 { font: 500 clamp(56px, 10vw, 140px)/.92 var(--serif); letter-spacing: -0.04em; margin-top: 12px; animation: rise .9s var(--ease) both .25s; overflow-wrap: anywhere; }
	.sub { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 24px; margin-top: 18px; font: 400 clamp(19px, 1.8vw, 24px)/1.35 var(--serif); color: var(--fg2); animation: rise .8s var(--ease) both .4s; }
	.count { font: 500 12.5px/1 var(--sans); color: var(--muted); white-space: nowrap; }

	.others { display: flex; gap: 6px; margin-top: 22px; padding-top: 12px; padding-bottom: 12px; overflow-x: auto; scrollbar-width: none; animation: rise .8s var(--ease) both .5s; }
	.others::-webkit-scrollbar { display: none; }
	.others a { display: inline-flex; align-items: center; min-height: 40px; padding: 0 14px; border-radius: 999px; border: 1px solid transparent; font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; transition: color .2s, border-color .2s, background-color .2s; }
	.others a:hover { color: var(--fg); border-color: var(--line2); }
	.others a.on { background: var(--fg); color: var(--bg); }

	.kick { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 10px; font: 700 10.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; }
	.cat { color: var(--accent-text); }
	.tag { background: var(--accent); color: var(--on-accent); padding: 4px 6px 3px; border-radius: 3px; letter-spacing: .1em; }
	.when { font: 500 11.5px/1.2 var(--mono); letter-spacing: 0; text-transform: none; color: var(--muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
	.meta { font: 500 12px/1.3 var(--sans); color: var(--muted); }
	.meta b { color: var(--fg); font-weight: 700; }
	.meta .mono { font-size: .95em; }

	.top { display: grid; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); gap: clamp(24px, 4vw, 56px); align-items: center; margin-top: 8px; padding: clamp(20px, 2.6vw, 32px) 0; border-top: 1px solid var(--fg); border-bottom: 1px solid var(--line); }
	.top-img { display: block; border-radius: 8px; overflow: hidden; background: var(--bg2); animation: unveil 1.1s cubic-bezier(.7,0,.2,1) both .45s; }
	.top-img img { display: block; width: 100%; height: auto; aspect-ratio: 16 / 10; object-fit: cover; animation: settle 1.7s var(--ease) both .45s; transition: transform .7s var(--ease); }
	.top-text { display: flex; flex-direction: column; gap: 16px; min-width: 0; animation: rise .9s var(--ease) both .7s; }
	.top-h { font: 500 clamp(30px, 3.6vw, 52px)/1.03 var(--serif); letter-spacing: -0.025em; text-wrap: balance; overflow-wrap: anywhere; }
	.top-dek { font: 400 clamp(18px, 1.5vw, 21px)/1.45 var(--serif); color: var(--fg2); }

	.list { padding-bottom: clamp(48px, 6vw, 88px); }
	.list a { display: grid; grid-template-columns: 92px minmax(0, 1fr) 132px; gap: clamp(14px, 2.4vw, 32px); align-items: center; padding: 22px 0; border-bottom: 1px solid var(--line); }
	.list .when { align-self: start; padding-top: 3px; }
	.row-text { display: flex; flex-direction: column; gap: 10px; min-width: 0; }
	.row-h { font: 500 clamp(21px, 2.1vw, 30px)/1.12 var(--serif); letter-spacing: -0.015em; overflow-wrap: anywhere; }
	.row-img { display: block; aspect-ratio: 4 / 3; border-radius: 6px; overflow: hidden; background: var(--bg2); }
	.row-img img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform .7s var(--ease); }
	.list a:hover .row-img img, .top:hover .top-img img { transform: scale(1.045); }
	.none { padding: 64px var(--gut) 96px; font: 400 22px/1.3 var(--serif); color: var(--fg2); }

	@media (max-width: 760px) {
		.others { margin-left: 0; margin-right: 0; mask-image: linear-gradient(90deg, #000 88%, transparent); -webkit-mask-image: linear-gradient(90deg, #000 88%, transparent); padding-right: 40px; }
		.top { grid-template-columns: 1fr; gap: 18px; }
		.list a { grid-template-columns: minmax(0, 1fr) 84px; gap: 14px; align-items: start; padding: 18px 0; }
		.list .when { grid-column: 1 / -1; padding: 0; margin-bottom: -6px; }
		.row-img { aspect-ratio: 1; }
	}
</style>
