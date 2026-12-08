<script lang="ts">
	/* A figure on a card: small caps label, the value in mono, and how it
	   moved against the period before. One tile per row may be the accent.
	   No value is an em dash, never a made-up 0. */
	import type { Snippet } from 'svelte';
	let {
		label,
		accent = false,
		trend = undefined,
		href,
		children
	}: { label: string; accent?: boolean; trend?: number | null | undefined; href?: string; children: Snippet } = $props();
</script>

<div class="st panel" class:accent>
	{#if href}<a class="l go" {href}>{label} <span aria-hidden="true">→</span></a>{:else}<span class="l">{label}</span>{/if}
	<span class="v mono">{@render children()}</span>
	{#if trend === undefined}
		<!-- a figure with no comparison: no trend line at all -->
	{:else if trend != null && isFinite(trend)}
		{@const flat = Math.abs(trend) < 0.5}
		<span class="t mono" class:up={!flat && trend > 0} class:dn={!flat && trend < 0}>{flat ? '=' : trend > 0 ? '▲' : '▼'} {Math.abs(trend).toFixed(0)}% <span class="dim">vs prior</span></span>
	{:else}
		<span class="t dim">—</span>
	{/if}
</div>

<style>
	.st { display: flex; flex-direction: column; gap: 8px; padding: 16px 16px 14px; min-width: 0; transition: border-color .15s; }
	.go { display: flex; justify-content: space-between; gap: 8px; }
	.go span { opacity: 0; transition: opacity .15s, transform .15s; }
	.st:hover .go span, .go:focus-visible span { opacity: 1; transform: translateX(2px); }
	.go:hover { color: var(--fg); }
	.l { font: 700 10.5px/1 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--muted); }
	.v { font-size: clamp(22px, 2.2vw, 30px); font-weight: 600; line-height: 1; letter-spacing: -0.03em; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.accent .v { color: var(--accent-text); }
	.t { font-size: 11.5px; }
	.up { color: var(--pos); }
	.dn { color: var(--neg); }
	.t .dim { font-family: var(--sans); }
</style>
