<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — The Bitcoin Brief (concept demo).
	   The newsletter's own page: what it is, the sign-up, and this
	   morning's edition made from the paper's latest stories.
	   Nothing is sent: the form only confirms on the page. In the
	   real build it posts to an edge function, which writes
	   newsletter_subscribers and sends the confirmation email.
	   ============================================================ */
	import BmHead from '$lib/bm/BmHead.svelte';
	import BmShell from '$lib/bm/BmShell.svelte';
	import BmLogo from '$lib/bm/BmLogo.svelte';
	import PageTitle from '$lib/bm/PageTitle.svelte';
	import { getLive } from '$lib/bm/live.svelte';
	import { longDate, pct } from '$lib/bm/snapshot';
	import { articleHref } from '$lib/data/bm-articles';

	let { data } = $props();
	const live = getLive();
	const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

	let email = $state('');
	let subscribed = $state(false);
	function subscribe(e: SubmitEvent) {
		e.preventDefault();
		subscribed = true;
	}
</script>

<BmHead
	title="The Bitcoin Brief — Bitcoin Magazine’s Daily Newsletter"
	share="The Bitcoin Brief"
	description="The day in Bitcoin, before the open. Markets, policy and the one story that matters, in your inbox at 7 AM ET."
/>

<BmShell kind="magazine" note="The sign-up is a mock. No email is collected or sent.">
	<PageTitle eyebrow="Newsletter · Daily" title="The Bitcoin Brief" small>
		{#snippet sub()}The day in Bitcoin, <em>before the open.</em>{/snippet}
		{#snippet count()}Weekdays · 7 AM ET{/snippet}
	</PageTitle>

	<section class="nl wrap">
		<div class="copy">
			<p class="lede">Markets, policy and the one story that matters, written by the newsroom and in your inbox before the U.S. open. Five minutes, no filler.</p>
			{#if subscribed}
				<p class="done" role="status">You’re in. Check {email} to confirm. ✦</p>
			{:else}
				<form onsubmit={subscribe}>
					<label class="sr" for="nl-e">Email address</label>
					<input id="nl-e" type="email" placeholder="you@email.com" bind:value={email} required autocomplete="email" />
					<button class="btn-sub big" type="submit">Subscribe free</button>
				</form>
			{/if}
			<p class="fine mono">Free · Unsubscribe anytime</p>
			<ol class="what">
				<li><b>The number</b><span>Price, fees and the block height as the day starts.</span></li>
				<li><b>The story</b><span>The one thing that moved overnight, and why it matters.</span></li>
				<li><b>The rest</b><span>Three more headlines worth a click, and nothing else.</span></li>
			</ol>
		</div>

		<div class="mail" aria-label="This morning’s edition">
			<div class="bar" aria-hidden="true"><i></i><i></i><i></i><span>The Bitcoin Brief — {longDate(live.snap.now)}</span></div>
			<div class="body">
				<div class="logo"><BmLogo /></div>
				<p class="k">Good morning. Block <span class="mono">{fmt(live.tip)}</span>.</p>
				<p class="px">BTC <b class="mono">${fmt(live.price)}</b> <em class="mono" class:dn={live.change24 < 0}>{pct(live.change24)}</em></p>
				<ol>
					{#each data.stories as s (s.slug)}
						<li><a href={articleHref(s.title)}><span class="eyebrow">{s.cat}</span><span class="h"><span class="u">{s.title}</span></span></a></li>
					{/each}
				</ol>
			</div>
		</div>
	</section>
</BmShell>

<style>
	@keyframes rise { from { opacity: 0; transform: translateY(14px); } }
	.nl { position: relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: clamp(28px, 5vw, 80px); align-items: start; padding-top: clamp(24px, 3vw, 40px); padding-bottom: clamp(48px, 6vw, 96px); }
	.nl::before { content: ''; position: absolute; left: var(--gut); right: var(--gut); top: 0; height: 1px; background: var(--fg); }
	.copy { display: flex; flex-direction: column; gap: 18px; animation: rise .9s var(--ease) both .5s; }
	.lede { font: 400 clamp(20px, 1.9vw, 26px)/1.4 var(--serif); color: var(--fg2); max-width: 34ch; }
	form { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 6px; }
	input { flex: 1 1 220px; min-width: 0; height: 52px; padding: 0 18px; border-radius: 999px; border: 1px solid var(--line2); background: var(--card); color: var(--fg); font: 500 15px/1 var(--sans); }
	input::placeholder { color: var(--muted); }
	input:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; border-radius: 999px; }
	.done { font: 500 clamp(20px, 2vw, 26px)/1.3 var(--serif); color: var(--accent-text); overflow-wrap: anywhere; }
	.fine { font-size: 11.5px; color: var(--muted); }
	.what { margin-top: 14px; border-top: 1px solid var(--line); counter-reset: w; }
	.what li { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 16px; padding: 16px 0; border-bottom: 1px solid var(--line); }
	.what b { font: 500 22px/1.1 var(--serif); }
	.what span { font: 500 13.5px/1.45 var(--sans); color: var(--fg2); }

	.mail { border: 1px solid var(--line2); border-radius: 12px; overflow: hidden; background: var(--card); animation: rise .9s var(--ease) both .7s; }
	.bar { display: flex; align-items: center; gap: 6px; padding: 12px 14px; border-bottom: 1px solid var(--line); font: 500 11.5px/1 var(--mono); color: var(--muted); }
	.bar i { width: 9px; height: 9px; border-radius: 50%; background: var(--line2); }
	.bar span { margin-left: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.body { padding: clamp(20px, 3vw, 36px); }
	.logo :global(svg) { width: 150px; height: auto; color: var(--fg); }
	.k { margin-top: 22px; font: 400 20px/1.3 var(--serif); color: var(--fg2); }
	.px { margin-top: 6px; font: 500 15px/1.3 var(--sans); }
	.px b { font-weight: 600; font-size: 1.5em; margin: 0 6px; }
	.px em { font-style: normal; color: var(--up); }
	.px em.dn { color: var(--down); }
	.body ol { margin-top: 20px; border-top: 1px solid var(--line); }
	.body li a { display: flex; flex-direction: column; gap: 8px; padding: 16px 0; border-bottom: 1px solid var(--line); }
	.h { font: 500 clamp(19px, 1.7vw, 23px)/1.18 var(--serif); }
	@media (max-width: 860px) { .nl { grid-template-columns: 1fr; } .what li { grid-template-columns: 1fr; gap: 6px; } }
</style>
