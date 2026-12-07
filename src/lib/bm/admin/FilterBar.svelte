<script lang="ts">
	/* ============================================================
	   The filter row over a list, with no box around it: Search
	   first (it opens into a field), a hairline, then a pill per
	   facet (multi-select), "Clear" once anything is filtered, and
	   Export at the end. On a phone the pills scroll sideways.
	   ============================================================ */
	import Icon from './Icon.svelte';

	let {
		q = $bindable(''),
		facets = [],
		picks = $bindable({}),
		placeholder = 'Search',
		onexport
	}: {
		q?: string;
		facets?: { key: string; label: string; options: string[] }[];
		picks?: Record<string, string[]>;
		placeholder?: string;
		onexport?: () => void;
	} = $props();

	let searching = $state(false);
	let openFacet = $state('');
	let field = $state<HTMLInputElement>();
	const any = $derived(!!q.trim() || Object.values(picks).some((v) => v.length));

	async function openSearch() {
		searching = true;
		await Promise.resolve();
		field?.focus();
	}
	function toggle(key: string, opt: string) {
		const cur = picks[key] ?? [];
		picks = { ...picks, [key]: cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt] };
	}
	function clear() {
		q = '';
		searching = false;
		picks = {};
	}
	function outside(node: HTMLElement) {
		const h = (e: PointerEvent) => { if (!node.contains(e.target as Node)) openFacet = ''; };
		document.addEventListener('pointerdown', h);
		return { destroy: () => document.removeEventListener('pointerdown', h) };
	}
</script>

<div class="fb" use:outside>
	{#if searching || q}
		<label class="search on">
			<Icon name="search" size={16} />
			<span class="vh">Search</span>
			<input bind:this={field} bind:value={q} {placeholder} onkeydown={(e) => e.key === 'Escape' && clear()} onblur={() => !q && (searching = false)} />
		</label>
	{:else}
		<button class="search" onclick={openSearch}><Icon name="search" size={16} /> Search</button>
	{/if}
	{#if facets.length}<span class="rule" aria-hidden="true"></span>{/if}
	<div class="facets">
		{#each facets as f (f.key)}
			{@const n = picks[f.key]?.length ?? 0}
			<div class="fx">
				<button class="chip" class:on={n > 0} aria-expanded={openFacet === f.key} onclick={() => (openFacet = openFacet === f.key ? '' : f.key)}>
					{f.label}{#if n}<span class="mono">· {n === 1 ? picks[f.key][0] : n}</span>{/if}
					<Icon name="down" size={14} />
				</button>
				{#if openFacet === f.key}
					<div class="menu" role="group" aria-label={f.label}>
						{#each f.options as o}
							<label><input type="checkbox" checked={picks[f.key]?.includes(o)} onchange={() => toggle(f.key, o)} /> {o}</label>
						{/each}
					</div>
				{/if}
			</div>
		{/each}
		{#if any}<button class="clear" onclick={clear}>Clear</button>{/if}
	</div>
	{#if onexport}<button class="btn sm ghost export" onclick={onexport}><Icon name="down2" size={15} /> Export CSV</button>{/if}
</div>

<style>
	.fb { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; min-width: 0; }
	.search, .chip { display: inline-flex; align-items: center; gap: 7px; height: 32px; padding: 0 12px; border-radius: 999px; border: 1px solid var(--line2); font: 600 12.5px/1 var(--sans); color: var(--fg2); white-space: nowrap; transition: border-color .15s, color .15s, background-color .15s; }
	.search:hover, .chip:hover { color: var(--fg); border-color: var(--fg2); }
	.search.on { width: min(320px, 60vw); border-color: var(--accent); color: var(--fg); }
	.search input { flex: 1; min-width: 0; border: 0; background: none; outline: none; height: 100%; }
	.rule { width: 1px; height: 20px; background: var(--line2); flex: none; }
	.facets { display: flex; align-items: center; gap: 6px; overflow-x: auto; scrollbar-width: none; min-width: 0; padding: 2px 0; }
	.facets::-webkit-scrollbar { display: none; }
	.fx { position: relative; }
	.chip.on { background: var(--fg); color: var(--bg); border-color: var(--fg); }
	.chip .mono { font-size: 11.5px; }
	.menu { position: fixed; z-index: 30; margin-top: 6px; min-width: 200px; max-height: 300px; overflow: auto; padding: 6px; border-radius: var(--r); background: var(--card); border: 1px solid var(--line2); box-shadow: var(--shadow); }
	.menu label { display: flex; align-items: center; gap: 9px; padding: 8px 10px; border-radius: var(--r); font-size: 13px; cursor: pointer; }
	.menu label:hover { background: var(--hover); }
	.menu input { accent-color: var(--accent); }
	.clear { font: 700 12px/1 var(--sans); color: var(--accent-text); padding: 0 6px; white-space: nowrap; }
	.export { margin-left: auto; flex: none; }
	@media (max-width: 640px) { .export { padding: 0 8px; } }
</style>
