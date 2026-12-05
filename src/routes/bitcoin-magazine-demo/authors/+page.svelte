<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the masthead (concept demo).
	   Everyone with a byline, people first and then the desks, each
	   leading to their own page. Content: src/lib/bm/cms.ts.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import { authorHref } from '$lib/bm/cms';

	let { data } = $props();
	const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('');
</script>

<BmHead title="Authors — Bitcoin Magazine" description="The people and desks behind Bitcoin Magazine, and everything each of them has filed." />

<BmShell kind="magazine" note="Sample bylines for a redesign proposal. Not real reporting.">
	<PageTitle eyebrow="The masthead" title="Authors">
		{#snippet sub()}The people and desks who file the paper.{/snippet}
		{#snippet count()}<span class="mono">{data.authors.length}</span> bylines{/snippet}
	</PageTitle>
	<ul class="grid wrap">
		{#each data.authors as a (a.slug)}
			<li>
				<a href={authorHref(a.name)}>
					<span class="av" class:desk={a.desk} aria-hidden="true">{initials(a.name)}</span>
					<span class="text">
						<span class="eyebrow">{a.role ?? (a.desk ? 'Desk' : 'Contributor')}</span>
						<span class="name"><span class="u">{a.name}</span></span>
						<span class="meta"><span class="mono">{a.count}</span> {a.count === 1 ? 'article' : 'articles'} · {a.beats.slice(0, 2).join(', ')}</span>
					</span>
				</a>
			</li>
		{/each}
	</ul>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: clamp(24px, 4vw, 64px); border-top: 1px solid var(--fg); padding-bottom: clamp(48px, 6vw, 88px); animation: rise .9s var(--ease) both .5s; }
	.grid a { display: flex; align-items: center; gap: 20px; padding: 24px 0; border-bottom: 1px solid var(--line); }
	.av { display: grid; place-items: center; flex-shrink: 0; width: 64px; height: 64px; border-radius: 50%; background: var(--bg2); border: 1px solid var(--line2); font: 500 24px/1 var(--serif); color: var(--fg2); transition: border-color .2s, color .2s; }
	.av.desk { border-radius: 10px; }
	a:hover .av { border-color: var(--accent); color: var(--accent-text); }
	.text { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
	.name { font: 500 clamp(24px, 2.4vw, 32px)/1.08 var(--serif); letter-spacing: -0.015em; }
	.meta { font: 500 12px/1.3 var(--sans); color: var(--muted); }
	@media (max-width: 760px) { .grid { grid-template-columns: 1fr; } .av { width: 52px; height: 52px; font-size: 20px; } }
</style>
