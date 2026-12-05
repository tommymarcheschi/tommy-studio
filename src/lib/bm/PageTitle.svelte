<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the opening of an index page: a small
	   label, the page's name set very large, a line about it and
	   (at the right) a count or a date. The same opening the section
	   fronts and BMTV have, for the pages that list things: an
	   author, a topic, the print archive, search, the glossary.
	   Sits inside BmShell, whose tokens and .wrap it uses.
	   ============================================================ */
	import type { Snippet } from 'svelte';

	let {
		eyebrow,
		title,
		small = false,
		sub,
		count
	}: {
		eyebrow?: string;
		title: string;
		/** a long name (a person's, a search query): set a size down */
		small?: boolean;
		/** the line under the name */
		sub?: Snippet;
		/** right-hand note: "12 articles" */
		count?: Snippet;
	} = $props();
</script>

<header class="pt wrap">
	{#if eyebrow}<p class="eyebrow">{eyebrow}</p>{/if}
	<h1 class:small>{title}</h1>
	{#if sub || count}
		<p class="sub">
			<span>{@render sub?.()}</span>
			{#if count}<span class="count">{@render count()}</span>{/if}
		</p>
	{/if}
</header>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.pt { padding-top: clamp(32px, 5vw, 64px); padding-bottom: clamp(20px, 2.6vw, 32px); }
	.eyebrow { animation: rise .7s var(--ease) both .15s; }
	h1 { font: 500 clamp(56px, 10vw, 140px)/.92 var(--serif); letter-spacing: -0.04em; animation: rise .9s var(--ease) both .25s; overflow-wrap: anywhere; text-wrap: balance; }
	.eyebrow + h1 { margin-top: 12px; }
	h1.small { font-size: clamp(44px, 7vw, 96px); letter-spacing: -0.035em; }
	.sub { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 8px 24px; margin-top: 18px; font: 400 clamp(19px, 1.8vw, 24px)/1.35 var(--serif); color: var(--fg2); animation: rise .8s var(--ease) both .4s; }
	.sub :global(a) { color: var(--accent-text); }
	.sub :global(em) { font-style: italic; color: var(--accent-text); }
	.count { font: 500 12.5px/1 var(--sans); color: var(--muted); white-space: nowrap; }
	.count :global(.mono) { font-family: var(--mono); }
</style>
