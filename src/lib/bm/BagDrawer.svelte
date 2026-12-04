<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine Store — the bag, as a drawer.
	   Used on product pages so the bag opens in place instead of
	   sending the reader back to the store. It edits the same saved
	   bag (bmag-store-bag-v1) the store's own drawer reads.
	   Inherits the page's theme tokens. No checkout: concept demo.
	   ============================================================ */
	import { tick } from 'svelte';
	import { money, writeBag, STORE_PATH, type BagLine } from '$lib/data/bm-store';

	let { open = $bindable(false), bag = $bindable<BagLine[]>([]) }: { open?: boolean; bag?: BagLine[] } = $props();

	const count = $derived(bag.reduce((n, l) => n + l.qty, 0));
	const subtotal = $derived(bag.reduce((n, l) => n + l.unit * l.qty, 0));
	const hasFrom = $derived(bag.some((l) => /from/i.test(l.price)));
	const atCap = (l: BagLine) => l.stock != null && l.qty >= l.stock;

	function save(next: BagLine[]) {
		bag = next;
		writeBag(next);
	}
	function step(key: string, d: number) {
		const line = bag.find((l) => l.key === key);
		if (!line || (d > 0 && atCap(line))) return;
		save(bag.map((l) => (l.key === key ? { ...l, qty: l.qty + d } : l)).filter((l) => l.qty > 0));
	}
	const remove = (key: string) => save(bag.filter((l) => l.key !== key));
	const close = () => (open = false);

	// while open: lock the page behind it
	$effect(() => {
		if (!open) return;
		document.documentElement.style.overflow = 'hidden';
		return () => { document.documentElement.style.overflow = ''; };
	});

	// the dialog keeps focus inside itself and hands it back when it closes
	function trap(node: HTMLElement) {
		const prev = document.activeElement as HTMLElement | null;
		const q = 'a[href], button:not([disabled])';
		(node.querySelector<HTMLElement>('[data-autofocus]') ?? node).focus({ preventScroll: true });
		const key = (e: KeyboardEvent) => {
			if (e.key === 'Escape') { e.stopPropagation(); return close(); }
			if (e.key !== 'Tab') return;
			const f = Array.from(node.querySelectorAll<HTMLElement>(q)).filter((el) => el.offsetParent !== null);
			if (!f.length) return;
			const first = f[0], last = f[f.length - 1];
			if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
			else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
		};
		node.addEventListener('keydown', key);
		return {
			destroy() {
				node.removeEventListener('keydown', key);
				// something else (another dialog) may already hold focus: leave it there
				const a = document.activeElement;
				if (a && a !== document.body && !node.contains(a)) return;
				// the opener can be hidden while the bag is open (the phone buy bar), so wait
				// for the page to settle, and fall back to the bag button if it is still gone
				tick().then(() => {
					const usable = (el: HTMLElement | null) => !!el && el !== document.body && el.isConnected && !el.closest('[inert]') && el.getClientRects().length > 0;
					const to = usable(prev) ? prev : Array.from(document.querySelectorAll<HTMLElement>('[data-bag-button]')).find(usable);
					to?.focus({ preventScroll: true });
				});
			}
		};
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="scrim" onclick={close}></div>
	<div class="drawer" role="dialog" aria-modal="true" aria-labelledby="bagd-h" tabindex="-1" use:trap>
		<header class="head">
			<h2 id="bagd-h">Your bag <span class="mono">{count}</span></h2>
			<button class="x" data-autofocus aria-label="Close bag" onclick={close}>
				<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
			</button>
		</header>
		{#if bag.length}
			<ul class="list">
				{#each bag as l (l.key)}
					<li>
						<span class="plate thumb">{#if l.img}<img src={l.img} alt="" width="160" height="160" />{/if}</span>
						<div class="body">
							{#if l.cat}<p class="cat">{l.cat}</p>{/if}
							<p class="t">{l.title}</p>
							{#if l.option}<p class="opt">{l.option}</p>{/if}
							<div class="row">
								<div class="qty" role="group" aria-label="Quantity of {l.title}">
									<button aria-label="Remove one" onclick={() => step(l.key, -1)}>−</button>
									<span aria-live="polite">{l.qty}</span>
									<button aria-label="Add one" disabled={atCap(l)} onclick={() => step(l.key, 1)}>+</button>
								</div>
								<span class="px">{l.price}</span>
							</div>
							<button class="rm" onclick={() => remove(l.key)} aria-label="Remove {l.title} from bag">Remove</button>
						</div>
					</li>
				{/each}
			</ul>
			<footer class="foot">
				<p class="sub"><span>Subtotal</span><b>{hasFrom ? 'From ' : ''}{money(subtotal)}</b></p>
				<p class="pay"><span>⚡ Lightning</span><span>₿ On-chain</span><span>◆ Card</span></p>
				<button class="btn-sub wide" aria-disabled="true">Checkout</button>
				<p class="note">Concept demo. Checkout isn’t live and no payment is taken. Free tracked shipping over <span class="mono">$100</span>.</p>
			</footer>
		{:else}
			<div class="empty">
				<p class="e1">Your bag is empty.</p>
				<p>Add an issue, a book or a print and it will wait for you here.</p>
				<a class="btn-ghost" href={STORE_PATH}>Browse the store →</a>
			</div>
		{/if}
	</div>
{/if}

<style>
	@keyframes fade { from { opacity: 0; } }
	@keyframes slide { from { transform: translateX(60px); opacity: 0; } }
	.scrim { position: fixed; inset: 0; z-index: 84; background: color-mix(in srgb, var(--bg) 60%, transparent); backdrop-filter: blur(8px); -webkit-backdrop-filter: blur(8px); animation: fade .2s ease both; }
	.drawer { position: fixed; z-index: 85; top: 0; right: 0; bottom: 0; width: min(440px, 100vw); display: flex; flex-direction: column; background: var(--card); color: var(--fg); border-left: 1px solid var(--line2); box-shadow: -40px 0 100px -40px rgba(0, 0, 0, .6); animation: slide .32s var(--ease) both; }
	.drawer:focus-visible { outline: none; }
	.head { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 16px 16px 16px 24px; border-bottom: 1px solid var(--line); }
	.head h2 { font: 500 30px/1 var(--serif); }
	.head h2 span { font-size: 12px; font-weight: 500; color: var(--muted); letter-spacing: 0; margin-left: 6px; vertical-align: middle; }
	.x { display: grid; place-items: center; width: 40px; height: 40px; flex-shrink: 0; border-radius: 50%; border: 1px solid var(--line2); background: none; color: var(--fg); cursor: pointer; transition: border-color .2s, color .2s; }
	.x:hover { border-color: var(--accent); color: var(--accent-text); }
	.x svg { width: 16px; height: 16px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
	.list { flex: 1; overflow-y: auto; padding: 4px 24px; }
	.list li { display: flex; gap: 16px; padding: 18px 0; border-bottom: 1px solid var(--line); }
	.thumb { width: 76px; height: 76px; flex-shrink: 0; border-radius: 6px; }
	.body { flex: 1; min-width: 0; }
	.cat { font: 700 9.5px/1 var(--sans); letter-spacing: .14em; text-transform: uppercase; color: var(--accent-text); margin-bottom: 6px; }
	.t { font: 500 18px/1.2 var(--serif); margin-bottom: 10px; overflow-wrap: anywhere; }
	.opt { font: 500 12px/1 var(--sans); color: var(--fg2); margin: -4px 0 10px; }
	.row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
	.px { font: 600 12.5px/1 var(--mono); white-space: nowrap; }
	.qty { display: inline-flex; align-items: center; border: 1px solid var(--line2); border-radius: 999px; }
	.qty button { width: 40px; height: 40px; background: none; border: none; border-radius: 50%; font: 500 16px/1 var(--mono); cursor: pointer; transition: color .2s; }
	.qty button:hover { color: var(--accent-text); }
	.qty button:disabled { color: var(--line2); cursor: not-allowed; }
	.qty span { min-width: 20px; text-align: center; font: 600 12.5px/1 var(--mono); font-variant-numeric: tabular-nums; }
	.rm { display: inline-flex; align-items: center; min-height: 40px; margin: 2px 0 -12px; padding: 0; background: none; border: none; font: 500 12px/1 var(--sans); color: var(--muted); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
	.rm:hover { color: var(--accent-text); }
	.foot { padding: 18px 24px 22px; border-top: 1px solid var(--line); background: var(--bg2); }
	.sub { display: flex; align-items: baseline; justify-content: space-between; margin-bottom: 14px; font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--fg2); }
	.sub b { font: 600 20px/1 var(--mono); letter-spacing: 0; text-transform: none; color: var(--fg); }
	.pay { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 16px; font: 500 12px/1 var(--sans); color: var(--fg2); }
	.pay span { border: 1px solid var(--line2); border-radius: 999px; padding: 7px 10px; }
	.foot .btn-sub { padding: 14px; }
	.note { margin-top: 12px; font: 500 12px/1.5 var(--sans); color: var(--fg2); }
	.note .mono { font-size: .95em; }
	.empty { flex: 1; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 12px; padding: 24px; }
	.empty p { font: 400 17px/1.5 var(--serif); color: var(--fg2); max-width: 30ch; }
	.empty .e1 { font-size: 34px; line-height: 1.05; color: var(--fg); letter-spacing: -0.02em; }
	.empty .btn-ghost { margin-top: 8px; }
	@media (max-width: 760px) {
		.head { padding-left: 16px; }
		.list { padding: 4px 16px; }
		.foot { padding: 16px 16px 20px; }
		.empty { padding: 16px; }
	}
	@media (max-height: 520px) {
		.drawer { overflow-y: auto; }
		.list { flex: none; overflow: visible; }
	}
</style>
