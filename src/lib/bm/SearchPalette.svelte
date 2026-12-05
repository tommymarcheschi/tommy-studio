<script lang="ts">
	/* ⌘K / "/" search — the daily-driver shortcut. Filters every
	   article in the paper instantly (news, columns and the Learn
	   explainers); ↑↓ to move, ↵ to open, Esc to close. */
	import { tick } from 'svelte';
	import { navSections, type Story } from './data';
	import { articles, sectionHref, whenLabel, MAG_PATH } from '$lib/data/bm-articles';
	import { getLive } from './live.svelte';

	let { open = $bindable(false), onpick }: { open?: boolean; onpick?: (s: Story) => void } = $props();

	const now = getLive().snap.now;
	// every article that has a page, in the paper's own order (today's news first)
	const stories = articles.map((a) => ({ id: a.slug, cat: a.cat as Story['cat'], title: a.title, author: a.author, ago: a.ago, when: whenLabel(a, now) }));
	type Hit = (typeof stories)[number];
	let q = $state('');
	let sel = $state(0);
	let input = $state<HTMLInputElement | null>(null);
	let lastFocus: HTMLElement | null = null;

	const results = $derived.by(() => {
		const t = q.trim().toLowerCase();
		if (!t) return stories.slice(0, 7);
		const words = t.split(/\s+/);
		return stories
			.map((s) => {
				const hay = `${s.title} ${s.cat} ${s.author}`.toLowerCase();
				if (!words.every((w) => hay.includes(w))) return null;
				const score = (s.title.toLowerCase().startsWith(t) ? 3 : 0) + (s.cat.toLowerCase() === t ? 2 : 0) - s.ago / 10000;
				return { s, score };
			})
			.filter((x): x is { s: Hit; score: number } => !!x)
			.sort((a, b) => b.score - a.score)
			.map((x) => x.s)
			.slice(0, 8);
	});
	const sectionHits = $derived(q.trim() ? navSections.filter((n) => n.toLowerCase().includes(q.trim().toLowerCase())) : []);

	$effect(() => {
		if (open) {
			lastFocus = document.activeElement as HTMLElement;
			sel = 0;
			tick().then(() => input?.focus());
			document.documentElement.style.overflow = 'hidden';
		} else {
			document.documentElement.style.overflow = '';
			lastFocus?.focus?.();
		}
	});
	$effect(() => { q; sel = 0; });

	function close() { open = false; q = ''; }
	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape') { e.preventDefault(); close(); }
		else if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(results.length - 1, sel + 1); }
		else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); }
		else if (e.key === 'Enter' && results[sel]) { e.preventDefault(); go(results[sel]); }
		else if (e.key === 'Tab') { e.preventDefault(); } // keep focus in the dialog
	}
	function go(s: Hit) {
		close();
		// let focus restore first, then hand off so the page can move focus to the story
		setTimeout(() => (onpick ? onpick(s) : (location.hash = 'latest')), 0);
	}

	function mark(text: string): string {
		const t = q.trim();
		const esc = text.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
		if (!t) return esc;
		const words = t.split(/\s+/).filter(Boolean).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
		return esc.replace(new RegExp(`(${words.join('|')})`, 'gi'), '<mark>$1</mark>');
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="sp-back" onclick={close}></div>
	<div class="sp" role="dialog" aria-modal="true" aria-label="Search Bitcoin Magazine">
		<div class="sp-field">
			<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
			<input
				bind:this={input}
				bind:value={q}
				onkeydown={onKey}
				placeholder="Search stories, sections, authors…"
				aria-label="Search"
				aria-controls="sp-list"
				aria-activedescendant={results[sel] ? `sp-${results[sel].id}` : undefined}
				autocomplete="off"
				spellcheck="false"
			/>
			<kbd>esc</kbd>
		</div>

		{#if sectionHits.length}
			<div class="sp-secs">
				{#each sectionHits as s}<a href={sectionHref(s)} onclick={close}>{s} →</a>{/each}
			</div>
		{/if}

		<p class="sp-h"><span>{q.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Latest'}</span>{#if q.trim()}<a href="{MAG_PATH}/search?q={encodeURIComponent(q.trim())}" onclick={close}>All results →</a>{/if}</p>
		<ul id="sp-list" role="listbox">
			{#each results as s, i (s.id)}
				<!-- svelte-ignore a11y_click_events_have_key_events (keyboard handled on the combobox input) -->
				<li
					id="sp-{s.id}"
					role="option"
					aria-selected={i === sel}
					class:sel={i === sel}
					onmouseenter={() => (sel = i)}
					onclick={() => go(s)}
				>
					<span class="sp-cat">{s.cat}</span>
					<span class="sp-t">{@html mark(s.title)}</span>
					<span class="sp-m">{s.author} · {s.when}</span>
				</li>
			{:else}
				<li class="sp-empty">No stories match “{q}”. Try a section like <b>Mining</b> or <b>Learn</b>, or an author.</li>
			{/each}
		</ul>
		<div class="sp-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>/</kbd> search</span><span><kbd>j</kbd><kbd>k</kbd> step through stories</span></div>
	</div>
{/if}

<style>
	.sp-back { position: fixed; inset: 0; z-index: 90; background: color-mix(in srgb, var(--bg) 55%, transparent); backdrop-filter: blur(8px); animation: sp-fade .2s ease; }
	.sp { position: fixed; z-index: 91; top: 12vh; left: 50%; width: min(640px, calc(100vw - 32px)); transform: translateX(-50%); background: var(--card); color: var(--fg); border: 1px solid var(--line2); border-radius: 14px; box-shadow: 0 40px 120px -30px rgba(0,0,0,.65); overflow: hidden; animation: sp-in .28s cubic-bezier(.2,1.2,.4,1); }
	@keyframes sp-fade { from { opacity: 0; } }
	@keyframes sp-in { from { opacity: 0; transform: translate(-50%, 10px) scale(.98); } }
	.sp-field { display: flex; align-items: center; gap: 12px; padding: 16px 18px; border-bottom: 1px solid var(--line); }
	.sp-field svg { width: 19px; height: 19px; fill: none; stroke: var(--accent); stroke-width: 2; flex-shrink: 0; }
	.sp-field input { flex: 1; background: none; border: none; outline: none; color: var(--fg); font: 400 22px/1.2 var(--serif); }
	.sp-field input::placeholder { color: var(--muted); }
	.sp-field input:focus-visible { outline: none; }
	.sp-field:focus-within { box-shadow: inset 0 -2px 0 var(--accent); }
	kbd { font: 600 10px/1 var(--mono); padding: 3px 5px; border-radius: 4px; border: 1px solid var(--line2); color: var(--muted); background: var(--chip); }
	.sp-secs { display: flex; gap: 8px; padding: 12px 18px 0; flex-wrap: wrap; }
	.sp-secs a { font: 700 11px/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--accent); padding: 7px 10px; border-radius: 99px; background: var(--chip); }
	.sp-h { margin: 0; padding: 14px 18px 6px; font: 700 10px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--muted); display: flex; justify-content: space-between; gap: 12px; }
	.sp-h a { color: var(--accent-text); }
	.sp-h a:hover { text-decoration: underline; text-underline-offset: 3px; }
	ul { list-style: none; margin: 0; padding: 4px 8px 8px; max-height: 52vh; overflow: auto; }
	li[role='option'] { display: grid; grid-template-columns: 92px 1fr; grid-template-rows: auto auto; column-gap: 12px; row-gap: 3px; padding: 11px 10px; border-radius: 8px; cursor: pointer; }
	li.sel { background: var(--chip); }
	.sp-cat { grid-row: span 2; font: 700 10px/1.6 var(--sans); letter-spacing: .12em; text-transform: uppercase; color: var(--accent); }
	.sp-t { font: 500 17px/1.25 var(--serif); }
	.sp-t :global(mark) { background: color-mix(in srgb, var(--accent) 30%, transparent); color: inherit; border-radius: 2px; }
	.sp-m { font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.sp-empty { padding: 18px 10px; color: var(--fg2); font-size: 14px; }
	.sp-foot { display: flex; gap: 18px; padding: 10px 18px; border-top: 1px solid var(--line); font: 500 10.5px/1 var(--mono); color: var(--muted); }
	.sp-foot span { display: inline-flex; gap: 4px; align-items: center; }
	@media (max-width: 560px) {
		.sp { top: 8px; }
		li[role='option'] { grid-template-columns: 1fr; }
		.sp-cat { grid-row: auto; }
		.sp-foot { display: none; }
	}
	@media (prefers-reduced-motion: reduce) { .sp, .sp-back { animation: none; } }
</style>
