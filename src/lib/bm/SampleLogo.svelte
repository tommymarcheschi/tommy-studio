<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — a stand-in logo for a seat that is for
	   sale: a simple mark and a name ("Your brand", "Logo here"),
	   set in one of four type styles so a row of them reads like
	   a sponsor wall. Drawn in currentColor, so it takes the colour
	   of wherever it sits. The names come from ads.ts.
	   ============================================================ */
	import type { SamplePartner } from './ads';

	let { p, size = 'md' }: { p: { name: string; glyph: SamplePartner['glyph']; type: SamplePartner['type'] }; size?: 'sm' | 'md' | 'lg' } = $props();
</script>

<span class="sl {size} {p.type}" role="img" aria-label="{p.name} (sample logo)">
	<svg viewBox="0 0 24 24" aria-hidden="true">
		{#if p.glyph === 'circle'}<circle cx="12" cy="12" r="10" />
		{:else if p.glyph === 'square'}<rect x="3" y="3" width="18" height="18" rx="4" />
		{:else if p.glyph === 'tri'}<path d="M12 2.5 22 21H2z" />
		{:else if p.glyph === 'bars'}<path d="M3 4h4v16H3zM10 8h4v12h-4zM17 12h4v8h-4z" />
		{:else if p.glyph === 'ring'}<path fill-rule="evenodd" d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20Zm0 5a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z" />
		{:else}<path d="M12 1.5 22.5 12 12 22.5 1.5 12z" />{/if}
	</svg>
	<b aria-hidden="true">{p.name}</b>
</span>

<style>
	.sl { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; color: inherit; }
	.sl svg { width: 20px; height: 20px; flex-shrink: 0; fill: currentColor; }
	.sl b { font: 700 16px/1 var(--sans); letter-spacing: -0.01em; }
	.sl.serif b { font: 600 19px/1 var(--serif); letter-spacing: -0.01em; }
	.sl.mono b { font: 600 14px/1 var(--mono); letter-spacing: -0.02em; }
	.sl.wide b { font: 800 12px/1 var(--sans); letter-spacing: .22em; text-transform: uppercase; }
	.sl.sm svg { width: 16px; height: 16px; }
	.sl.sm b { font-size: 13px; }
	.sl.sm.serif b { font-size: 15px; }
	.sl.sm.wide b { font-size: 10px; }
	.sl.lg svg { width: 26px; height: 26px; }
	.sl.lg b { font-size: 21px; }
	.sl.lg.serif b { font-size: 25px; }
	.sl.lg.mono b { font-size: 18px; }
	.sl.lg.wide b { font-size: 14px; }
</style>
