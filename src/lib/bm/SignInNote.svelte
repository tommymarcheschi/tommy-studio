<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine (concept demo) — what "Sign in" opens.
	   Reader accounts belong to the backend this front end is
	   designed for, so the button says so plainly instead of
	   leading somewhere unrelated. A native <dialog>: focus is
	   trapped, Esc closes it, and focus returns to the button.
	   It only needs the theme tokens of the .bm element it sits in.
	   ============================================================ */
	import { SUBSCRIBE_HREF } from '$lib/data/bm-store';

	let { open = $bindable(false) }: { open?: boolean } = $props();
	let el = $state<HTMLDialogElement | null>(null);

	$effect(() => {
		if (!el) return;
		if (open && !el.open) el.showModal();
		else if (!open && el.open) el.close();
	});
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog bind:this={el} aria-labelledby="si-h" onclose={() => (open = false)} onclick={(e) => { if (e.target === el) open = false; }}>
	<div class="si">
		<p class="k">Concept demo</p>
		<h2 id="si-h">Accounts come with the backend.</h2>
		<p>Signing in, saved stories and subscriber access run on the shared BMAG backend. This demo is the front end only, so there is nothing to sign in to yet.</p>
		<div class="acts">
			<button class="go" type="button" onclick={() => (open = false)}>Got it</button>
			<a class="alt" href={SUBSCRIBE_HREF}>See the print subscription →</a>
		</div>
	</div>
</dialog>

<style>
	dialog { border: 1px solid var(--line2); border-radius: 14px; padding: 0; width: min(440px, calc(100vw - 32px)); background: var(--card); color: var(--fg); box-shadow: 0 30px 80px -20px rgba(0, 0, 0, .6); }
	dialog::backdrop { background: rgba(0, 0, 0, .55); backdrop-filter: blur(3px); }
	dialog[open] { animation: si-in .28s var(--ease) both; }
	@keyframes si-in { from { opacity: 0; transform: translateY(10px) scale(.98); } }
	.si { padding: 28px; }
	.k { font: 700 10.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: var(--accent-text); margin: 0 0 14px; }
	h2 { font: 500 28px/1.1 var(--serif); letter-spacing: -0.015em; margin: 0 0 12px; }
	p { font: 400 14.5px/1.55 var(--sans); color: var(--fg2); margin: 0; }
	.acts { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 18px; margin-top: 24px; }
	.go { background: var(--accent); color: var(--on-accent); border: 0; border-radius: 999px; padding: 12px 22px; font: 700 12.5px/1 var(--sans); cursor: pointer; }
	.alt { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: var(--accent-text); text-decoration: none; }
	.alt:hover { text-decoration: underline; text-underline-offset: 4px; }
	@media (prefers-reduced-motion: reduce) { dialog[open] { animation: none; } }
</style>
