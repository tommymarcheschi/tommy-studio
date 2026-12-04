<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — one of the things an article carries
	   between its paragraphs: a pull quote, the live chart, a row
	   of numbers, one large figure, a box of key points or a small
	   table. What goes where is data (bm-article-extras.ts).
	   Numbers are set in mono; everything else keeps the article's
	   serif or the UI sans.
	   ============================================================ */
	import PriceChart from './PriceChart.svelte';
	import type { ArticleBlock } from '$lib/data/bm-article-extras';

	let { b }: { b: ArticleBlock } = $props();

	// split a cell into words and numbers, so only the numbers are set in mono
	const NUM = /((?:[$~+−-]|>)?\d+(?:[.,]\d+)*[%×]?)/;
	// split() with one capture group alternates: text, number, text, …
	const parts = (t: string) => t.split(NUM).map((s, i) => ({ s, n: i % 2 === 1 })).filter((p) => p.s);
</script>

{#if b.kind === 'pull'}
	<blockquote class="pull">{b.text}</blockquote>
{:else if b.kind === 'chart'}
	<figure class="box chart">
		<PriceChart />
		<figcaption>Bitcoin against the dollar. Switch the range or drag across the line to read a price. Demo data.</figcaption>
	</figure>
{:else if b.kind === 'stats'}
	<aside class="box" aria-label={b.title}>
		<p class="eyebrow">{b.title}</p>
		<dl class="stats">
			{#each b.items as it}
				<div>
					<dt>{it.label}</dt>
					<dd><span class="mono">{it.value}</span>{#if it.unit}<small>{it.unit}</small>{/if}</dd>
				</div>
			{/each}
		</dl>
	</aside>
{:else if b.kind === 'figure'}
	<aside class="box fig" aria-label={b.title}>
		<p class="eyebrow">{b.title}</p>
		<p class="fig-v"><span class="mono">{b.value}</span><small>{b.unit}</small></p>
		<p class="fig-n">{b.note}</p>
	</aside>
{:else if b.kind === 'points'}
	<aside class="box" aria-label={b.title}>
		<p class="eyebrow">{b.title}</p>
		<svelte:element this={b.ordered ? 'ol' : 'ul'} class="points" class:ordered={b.ordered}>
			{#each b.items as it, i}
				<li>{#if b.ordered}<span class="mono k" aria-hidden="true">{i + 1}</span>{/if}<span>{it}</span></li>
			{/each}
		</svelte:element>
	</aside>
{:else if b.kind === 'table'}
	<figure class="box">
		<figcaption class="eyebrow">{b.title}</figcaption>
		<div class="scroll">
			<table>
				<thead>
					<tr>{#each b.head as h}<th scope="col">{h}</th>{/each}</tr>
				</thead>
				<tbody>
					{#each b.rows as row}
						<tr>
							{#each row as cell, c}
								<svelte:element this={c === 0 ? 'th' : 'td'} scope={c === 0 ? 'row' : undefined} class:mono={b.mono?.includes(c)}>
									{#if b.mono?.includes(c)}{cell}{:else}{#each parts(cell) as p}{#if p.n}<span class="mono">{p.s}</span>{:else}{p.s}{/if}{/each}{/if}
								</svelte:element>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		{#if b.note}<p class="note">{b.note}</p>{/if}
	</figure>
{/if}

<style>
	.pull { margin: 0; padding: .1em 0 .1em clamp(18px, 2.4vw, 30px); border-left: 3px solid var(--accent); font: 400 italic clamp(26px, 3vw, 38px)/1.2 var(--serif); letter-spacing: -0.015em; color: var(--fg); text-wrap: balance; }

	.box { clear: both; margin: 0; padding: clamp(16px, 2.4vw, 26px); background: var(--card); border: 1px solid var(--line); border-radius: 12px; font-family: var(--sans); transition: background-color .4s ease; }
	.box > .eyebrow { margin: 0 0 clamp(14px, 1.8vw, 20px); padding-bottom: 12px; border-bottom: 1px solid var(--line); }
	.mono { font-variant-numeric: tabular-nums; }

	.chart figcaption { margin-top: 16px; padding-top: 12px; border-top: 1px solid var(--line); font: 500 12px/1.45 var(--sans); color: var(--muted); }

	/* a row of numbers, ruled apart. Each cell carries its own left rule and the
	   row is clipped one pixel in, so the first cell of every line shows none. */
	.stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(132px, 1fr)); gap: 22px 0; margin: 0 0 0 -16px; overflow: hidden; }
	.stats div { display: flex; flex-direction: column-reverse; justify-content: flex-end; gap: 8px; margin-left: -1px; padding: 0 12px 2px 16px; border-left: 1px solid var(--line); }
	.stats dd { margin: 0; display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 7px; font: 600 clamp(28px, 3.2vw, 38px)/1 var(--mono); letter-spacing: -0.04em; color: var(--fg); }
	.stats dd small, .fig-v small { font: 700 10.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
	.stats dt { font: 500 13px/1.4 var(--sans); color: var(--fg2); text-wrap: pretty; }

	/* one number, set large */
	.fig { border-left: 3px solid var(--accent); border-radius: 4px 12px 12px 4px; }
	.fig-v { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; font: 500 clamp(44px, 6vw, 68px)/1 var(--mono); letter-spacing: -0.05em; color: var(--fg); }
	.fig-n { margin-top: 14px; max-width: 46ch; font: 400 17px/1.45 var(--serif); color: var(--fg2); text-wrap: pretty; }

	.points { display: grid; gap: 12px; }
	.points li { display: grid; grid-template-columns: 22px minmax(0, 1fr); align-items: baseline; font: 400 17.5px/1.42 var(--serif); color: var(--fg); }
	.points:not(.ordered) li::before { content: ''; width: 7px; height: 7px; background: var(--accent); align-self: start; margin-top: .52em; }
	.points .k { font: 600 13px/1 var(--mono); color: var(--accent-text); }

	.scroll { overflow-x: auto; }
	table { width: 100%; border-collapse: collapse; font: 500 14px/1.4 var(--sans); }
	thead th { padding: 0 14px 10px 0; text-align: left; font: 700 10.5px/1.3 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); white-space: nowrap; }
	tbody th, td { padding: 11px 14px 11px 0; border-top: 1px solid var(--line); text-align: left; vertical-align: baseline; }
	tbody th { font-weight: 700; color: var(--fg); }
	td { color: var(--fg2); }
	td:not(:last-child) { white-space: nowrap; }
	td.mono, td .mono { color: var(--fg); font-size: .96em; }
	tr > :last-child { padding-right: 0; }
	.note { margin-top: 14px; padding-top: 12px; border-top: 1px solid var(--line); font: 500 12px/1.45 var(--sans); color: var(--muted); }

	@media (max-width: 480px) {
		.stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		table { font-size: 13px; }
		tbody th, td { padding-right: 10px; }
	}
</style>
