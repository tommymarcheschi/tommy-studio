<script lang="ts">
	/* Bitcoin Magazine — a row of topic links, as pills. Used wherever topics are
	   offered: a topic page (the others), search, the foot of an article. */
	import { topicHref, type Topic } from './cms';

	let { topics, on = '', label = 'Topics' }: { topics: Topic[]; /** slug of the topic the page is on */ on?: string; label?: string } = $props();
</script>

{#if topics.length}
	<nav class="tc" aria-label={label}>
		{#each topics as t (t.slug)}
			<a href={topicHref(t.name)} class:on={t.slug === on} aria-current={t.slug === on ? 'page' : undefined}>{t.name}</a>
		{/each}
	</nav>
{/if}

<style>
	.tc { display: flex; flex-wrap: wrap; gap: 6px; }
	a { display: inline-flex; align-items: center; min-height: 36px; padding: 0 14px; border-radius: 999px; border: 1px solid var(--line2); font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; transition: color .2s, border-color .2s, background-color .2s; }
	a:hover { color: var(--accent-text); border-color: var(--accent); }
	a.on { background: var(--fg); border-color: var(--fg); color: var(--bg); }
</style>
