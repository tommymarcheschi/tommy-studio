<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — the site map (concept demo).
	   Every page the finished site has, grouped the way the footer
	   groups them: what each is for, whether this demo has built it,
	   and which tables of the shared database it reads. One list
	   (src/lib/bm/sitemap.ts) for readers and for the people
	   building it.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import { SITEMAP, siteCounts, type PageStatus } from '$lib/bm/sitemap';

	const LABEL: Record<PageStatus, string> = { built: 'In the demo', backend: 'Needs the backend', external: 'Another site' };
	const ext = (href?: string) => !!href && /^https?:/.test(href);
</script>

<BmHead title="Site Map — Bitcoin Magazine" description="Every page of the Bitcoin Magazine redesign: the paper, BMTV, Learn, print, the store and reader accounts." />

<BmShell kind="magazine" note="The plan for the whole site, and how far this demo has got.">
	<PageTitle eyebrow="The whole site" title="Site map">
		{#snippet sub()}Every page, what it is for, and where its content comes from.{/snippet}
		{#snippet count()}<span class="mono">{siteCounts.built}</span> built · <span class="mono">{siteCounts.backend}</span> need the backend · <span class="mono">{siteCounts.external}</span> elsewhere{/snippet}
	</PageTitle>

	<div class="sm wrap">
		{#each SITEMAP as g}
			<section aria-labelledby="g-{g.name}">
				<h2 id="g-{g.name}">{g.name}</h2>
				<ul>
					{#each g.pages as p}
						<li class="is-{p.status}">
							<span class="path mono">{p.path}</span>
							<span class="text">
								{#if p.href}
									<a class="t" href={p.href} target={ext(p.href) ? '_blank' : undefined} rel={ext(p.href) ? 'noopener' : undefined}><span class="u">{p.title}</span>{#if ext(p.href)} <span aria-hidden="true">↗</span>{/if}</a>
								{:else}
									<span class="t">{p.title}</span>
								{/if}
								<span class="what">{p.what}</span>
							</span>
							<span class="tables mono" aria-label={p.tables.length ? 'Reads' : undefined}>{p.tables.join(' · ')}</span>
							<span class="st">{LABEL[p.status]}</span>
						</li>
					{/each}
				</ul>
			</section>
		{/each}
		<p class="key"><span class="mono">table</span> is read by the page. <span class="mono">+table</span> is written by it. The schema is one Supabase database shared by the paper, the store and reader accounts.</p>
	</div>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.sm { padding-bottom: clamp(48px, 6vw, 88px); animation: rise .9s var(--ease) both .5s; }
	section { border-top: 1px solid var(--fg); padding-top: 14px; margin-bottom: clamp(32px, 4vw, 56px); }
	h2 { font: 500 clamp(26px, 2.8vw, 36px)/1.05 var(--serif); letter-spacing: -0.02em; margin-bottom: 10px; }
	li { display: grid; grid-template-columns: 190px minmax(0, 1.5fr) minmax(0, 1fr) 150px; gap: 8px 24px; align-items: baseline; padding: 14px 0; border-top: 1px solid var(--line); }
	.path { font-size: 12px; color: var(--muted); overflow-wrap: anywhere; }
	.text { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
	.t { font: 500 21px/1.15 var(--serif); }
	a.t:hover { color: var(--accent-text); }
	.what { font: 500 12.5px/1.45 var(--sans); color: var(--fg2); }
	.tables { font-size: 11px; line-height: 1.5; color: var(--muted); overflow-wrap: anywhere; }
	.st { justify-self: end; display: inline-flex; align-items: center; gap: 7px; font: 700 10px/1.2 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--fg2); white-space: nowrap; }
	.st::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: var(--up); }
	.is-backend .st::before { background: var(--accent); }
	.is-external .st::before { background: none; border: 1px solid var(--muted); }
	.is-backend .t { color: var(--fg2); }
	.key { font: 500 12px/1.6 var(--sans); color: var(--muted); max-width: 70ch; }
	.key .mono { color: var(--fg2); }
	@media (max-width: 1000px) {
		li { grid-template-columns: minmax(0, 1fr) auto; }
		.path { grid-column: 1; }
		.st { grid-column: 2; grid-row: 1; }
		.text, .tables { grid-column: 1 / -1; }
	}
</style>
