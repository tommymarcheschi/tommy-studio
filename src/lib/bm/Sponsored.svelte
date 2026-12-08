<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — a native unit: a partner's story, set in
	   the paper's own type so it belongs on the page, and marked so
	   it is never taken for reporting: a tinted ground, the label
	   (Sponsored, Partner content), the partner named with its
	   mark, and a link that says where it goes.
	   Two shapes: `river` sits in the homepage's Latest feed like a
	   story; `card` closes an article at the width of its text.
	   Until one is sold it carries a house story from another BTC
	   Inc. property.
	   ============================================================ */
	import Placement from './Placement.svelte';

	let {
		id,
		shape,
		label = 'Sponsored',
		partner,
		mark,
		title,
		dek,
		href,
		cta = 'Read more'
	}: {
		id: string;
		shape: 'river' | 'card';
		label?: string;
		partner: string;
		/** one or two letters for the partner's tile until its logo file is in */
		mark: string;
		title: string;
		dek: string;
		href: string;
		cta?: string;
	} = $props();
</script>

<Placement {id}>
	<a class="sp {shape}" {href} target="_blank" rel="sponsored noopener">
		<span class="sp-top">
			<span class="sp-l">{label}</span>
			<span class="sp-by"><i aria-hidden="true">{mark}</i>Presented by <b>{partner}</b></span>
		</span>
		<span class="sp-h">{title}</span>
		<span class="sp-d">{dek}</span>
		<span class="sp-cta">{cta} <span aria-hidden="true">↗</span></span>
	</a>
</Placement>

<style>
	.sp { display: flex; flex-direction: column; gap: 10px; text-decoration: none; color: var(--fg); background: color-mix(in srgb, var(--accent) 6%, var(--card)); border: 1px solid var(--line); border-radius: 10px; transition: border-color .2s, background-color .4s ease; }
	.sp:hover { border-color: var(--line2); }
	.sp-top { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px 14px; }
	.sp-l { font: 700 9.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--muted); padding: 5px 7px 4px; border: 1px solid var(--line2); border-radius: 3px; }
	.sp-by { display: inline-flex; align-items: center; gap: 8px; font: 500 11.5px/1 var(--sans); color: var(--muted); }
	.sp-by b { color: var(--fg); font-weight: 700; }
	.sp-by i { display: grid; place-items: center; width: 22px; height: 22px; border-radius: 5px; background: var(--fg); color: var(--bg); font: 800 9.5px/1 var(--sans); font-style: normal; letter-spacing: .02em; }
	.sp-h { font: 500 clamp(20px, 1.7vw, 24px)/1.2 var(--serif); letter-spacing: -0.01em; text-wrap: pretty; }
	.sp-d { font: 400 14px/1.5 var(--sans); color: var(--fg2); max-width: 62ch; }
	.sp-cta { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); }
	.sp:hover .sp-cta { text-decoration: underline; text-underline-offset: 4px; }

	.river { margin: 14px 0; padding: 20px 22px; }
	.card { padding: 24px 26px; }
	.card .sp-h { font-size: clamp(22px, 2vw, 27px); }
	@media (max-width: 760px) { .river, .card { padding: 18px; } }
</style>
