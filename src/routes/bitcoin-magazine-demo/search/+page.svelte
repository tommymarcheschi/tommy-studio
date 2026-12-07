<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — search results (concept demo).
	   The page behind the ⌘K palette: a query in the address, so a
	   search can be linked, shared and reached without JavaScript.
	   Results come from src/lib/bm/cms.ts, on the server.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import ArticleList from '$lib/bm/ArticleList.svelte';
	import TopicChips from '$lib/bm/TopicChips.svelte';

	let { data } = $props();
	const n = $derived(data.results.length);
</script>

<BmHead title="{data.q ? `“${data.q}”` : 'Search'} — Bitcoin Magazine" description="Search every article in Bitcoin Magazine." />

<BmShell kind="magazine" note="Sample articles for a redesign proposal. Not real reporting.">
	<PageTitle eyebrow={data.q ? 'Search' : undefined} title={data.q ? `“${data.q}”` : 'Search'} small>
		{#snippet sub()}
			{#if !data.q}Headlines, sections and bylines.{:else if n}Matching headlines, standfirsts, sections and bylines.{:else}Nothing matches that. Try fewer words, or a topic below.{/if}
		{/snippet}
		{#snippet count()}{#if data.q}<span class="mono">{n}</span> {n === 1 ? 'result' : 'results'}{/if}{/snippet}
	</PageTitle>

	<form class="sf wrap" action="" method="get" role="search">
		<label class="sr" for="sq">Search Bitcoin Magazine</label>
		<input id="sq" name="q" type="search" value={data.q} placeholder="Search stories, sections, authors…" autocomplete="off" spellcheck="false" />
		<button class="btn-sub" type="submit">Search</button>
	</form>
	<div class="chips wrap"><TopicChips topics={data.topics} /></div>

	{#if data.q}
		<ArticleList articles={data.results} dek empty="No articles match." />
	{:else}
		<div class="pad"></div>
	{/if}
</BmShell>

<style>
	.sf { display: flex; gap: 10px; padding-bottom: 18px; }
	.sf input { flex: 1; min-width: 0; height: 52px; padding: 0 18px; border-radius: 999px; border: 1px solid var(--line2); background: var(--card); color: var(--fg); font: 400 20px/1 var(--serif); }
	.sf input::placeholder { color: var(--muted); }
	.sf input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 999px; }
	.sf .btn-sub { padding: 0 26px; }
	.chips { padding-bottom: 24px; }
	.pad { height: clamp(48px, 8vw, 120px); }
</style>
