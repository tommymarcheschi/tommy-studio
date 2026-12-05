<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — every topic (concept demo).
	   The subjects the paper keeps returning to, each with how much
	   has been filed on it. Content: src/lib/bm/cms.ts.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import { topicHref } from '$lib/bm/cms';

	let { data } = $props();
</script>

<BmHead title="Topics — Bitcoin Magazine" description="The subjects Bitcoin Magazine keeps returning to, across every section." />

<BmShell kind="magazine" note="Sample articles for a redesign proposal. Not real reporting.">
	<PageTitle eyebrow="Across the paper" title="Topics">
		{#snippet sub()}Subjects that run across sections.{/snippet}
		{#snippet count()}<span class="mono">{data.topics.length}</span> topics{/snippet}
	</PageTitle>
	<ul class="list wrap">
		{#each data.topics as t (t.slug)}
			<li>
				<a href={topicHref(t.name)}>
					<span class="name"><span class="u">{t.name}</span></span>
					<span class="blurb">{t.blurb}</span>
					<span class="n"><span class="mono">{t.count}</span> {t.count === 1 ? 'article' : 'articles'} <span aria-hidden="true">→</span></span>
				</a>
			</li>
		{/each}
	</ul>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.list { border-top: 1px solid var(--fg); padding-bottom: clamp(48px, 6vw, 88px); animation: rise .9s var(--ease) both .5s; }
	.list a { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) auto; gap: 12px 32px; align-items: baseline; padding: 22px 0; border-bottom: 1px solid var(--line); }
	.name { font: 500 clamp(28px, 3.4vw, 46px)/1.02 var(--serif); letter-spacing: -0.02em; }
	.blurb { font: 400 18px/1.4 var(--serif); color: var(--fg2); }
	.n { font: 500 12px/1 var(--sans); color: var(--muted); white-space: nowrap; }
	a:hover .n { color: var(--accent-text); }
	@media (max-width: 760px) { .list a { grid-template-columns: 1fr; gap: 8px; } }
</style>
