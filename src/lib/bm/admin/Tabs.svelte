<script lang="ts">
	/* Bucket tabs. `pill` for a list's buckets, each with a count (a null
	   count shows no chip rather than a made-up 0); `line` for sub-views. */
	let {
		tabs,
		value = $bindable(),
		variant = 'pill',
		label
	}: {
		tabs: { key: string; label: string; count?: number | null; urgent?: boolean }[];
		value: string;
		variant?: 'pill' | 'line';
		label: string;
	} = $props();
</script>

<div class="tabs {variant}" role="tablist" aria-label={label}>
	{#each tabs as t (t.key)}
		<button role="tab" aria-selected={value === t.key} class:on={value === t.key} onclick={() => (value = t.key)}>
			{t.label}
			{#if t.count != null}<span class="c mono" class:urgent={t.urgent && t.count > 0}>{t.count}</span>{/if}
		</button>
	{/each}
</div>

<style>
	.tabs { display: flex; gap: 6px; overflow-x: auto; scrollbar-width: none; max-width: 100%; }
	.tabs::-webkit-scrollbar { display: none; }
	button { display: inline-flex; align-items: center; gap: 8px; white-space: nowrap; font: 700 12.5px/1 var(--sans); color: var(--fg2); transition: color .15s, background-color .15s, border-color .15s; }
	.pill button { height: 34px; padding: 0 12px; border-radius: var(--r); border: 1px solid transparent; }
	.pill button:hover { color: var(--fg); background: var(--hover); }
	.pill button.on { color: var(--accent-text); background: var(--urg-bg); border-color: color-mix(in srgb, var(--accent) 55%, transparent); }
	.line { gap: 22px; border-bottom: 1px solid var(--line); }
	.line button { height: 40px; padding: 0; border-bottom: 2px solid transparent; margin-bottom: -1px; }
	.line button.on { color: var(--fg); border-color: var(--accent); }
	.c { font-size: 11px; font-weight: 600; color: var(--muted); }
	.on .c { color: inherit; }
	.c.urgent { color: var(--accent-text); }
</style>
