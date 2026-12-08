<script lang="ts">
	/* ============================================================
	   Bitcoin Magazine — BMTV's partners: the presenting sponsor,
	   fixed, then a row of partner seats that drifts past (each
	   seat gets the same time on screen). The seats show sample
	   logos (ads.ts) until they are sold. Pauses under the pointer
	   and stands still with reduced motion.
	   Two placements in one strip: bmtv-presenting and
	   bmtv-partners.
	   ============================================================ */
	import CashApp from './CashApp.svelte';
	import Placement from './Placement.svelte';
	import SampleLogo from './SampleLogo.svelte';
	import { SAMPLE_PARTNERS, ADVERTISE_PATH } from './ads';
</script>

<div class="bp">
	<div class="bp-lead">
		<span class="bp-k">Presented by</span>
		<Placement id="bmtv-presenting" inline><CashApp label="" size="lg" light /></Placement>
	</div>
	<Placement id="bmtv-partners">
		<div class="bp-row">
			<span class="bp-k">With</span>
			<div class="bp-track" aria-label="BMTV partners (sample logos)">
				<ul class="bp-run">
					{#each [...SAMPLE_PARTNERS, ...SAMPLE_PARTNERS] as p, i}
						<li aria-hidden={i >= SAMPLE_PARTNERS.length}><SampleLogo {p} /></li>
					{/each}
				</ul>
			</div>
		</div>
	</Placement>
	<a class="bp-cta" href="{ADVERTISE_PATH}#bmtv-partners">Partner with BMTV <span aria-hidden="true">→</span></a>
</div>

<style>
	.bp { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 16px 32px; padding: 22px 0 0; border-top: 1px solid rgba(255,255,255,.1); }
	.bp-lead { display: flex; align-items: center; gap: 14px; padding-right: 32px; border-right: 1px solid rgba(255,255,255,.1); }
	.bp-k { font: 700 9.5px/1 var(--sans); letter-spacing: .16em; text-transform: uppercase; color: #8a867f; white-space: nowrap; }
	.bp-row { display: flex; align-items: center; gap: 18px; min-width: 0; }
	.bp-track { flex: 1; min-width: 0; overflow: hidden; mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); -webkit-mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent); }
	.bp-run { display: flex; width: max-content; gap: 48px; margin: 0; padding: 4px 24px; list-style: none; color: #8f8a81; animation: bp-drift 36s linear infinite; }
	.bp-track:hover .bp-run { animation-play-state: paused; }
	@keyframes bp-drift { to { transform: translateX(calc(-50% - 24px)); } }
	.bp-run li { display: flex; align-items: center; transition: color .2s; }
	.bp-run li:hover { color: #f3eee5; }
	.bp-cta { font: 700 11px/1 var(--sans); letter-spacing: .1em; text-transform: uppercase; color: #f7931a !important; white-space: nowrap; text-decoration: none; }
	.bp-cta:hover { text-decoration: underline; text-underline-offset: 4px; }

	@media (max-width: 1000px) {
		.bp { grid-template-columns: 1fr; }
		.bp-lead { padding-right: 0; border-right: 0; }
	}
	@media (prefers-reduced-motion: reduce) {
		.bp-run { animation: none; flex-wrap: wrap; width: auto; gap: 18px 36px; }
		.bp-run li[aria-hidden='true'] { display: none; }
		.bp-track { mask-image: none; -webkit-mask-image: none; }
	}
</style>
