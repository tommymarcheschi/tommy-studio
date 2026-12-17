<script lang="ts">
	// The homepage link to GDECK (gdeck.mobile), the Gundam Card Game deck
	// builder Tommy makes. It sits beside the BMAG link at the same weight, but
	// speaks GDECK's own visual language (taken from the GDECK repo's brand
	// guide): Chakra Petch, the slanted arrow-G in brand red-orange, and the
	// locked 45° bevel on the top-right and bottom-left corners.
	//
	// At rest it's as quiet as the BMAG link: no frame, just the G and the
	// type on the page ground (the frame matches the page). On hover or
	// keyboard focus it turns into a GDECK panel (zinc-950 with a faint grid and
	// a brand glow), hazard stripes slide in on the left edge, the frame lights
	// brand, and the G dashes forward off an afterimage with a glint, the same
	// move as the logo in GDECK's own header.

	// The G's path data and transforms, as in the GDECK repo's src/lib/logo.ts.
	const PATH =
		'M1522.512,1250.74L1014.41,1250.74L920.26,1105.75L920.26,826.113L974.272,797.901L1508.21,797.901L1575.67,854.473L1575.67,891.77L1313.377,891.77L1252.57,834.211L1252.57,894.153L954.662,894.153L1252.57,1074.77L1252.57,1164.51L1345.87,1115.776L1010.264,912.303L1644.62,912.303L1692.6,986.185L1692.6,1250.74L1568.482,1250.74L1522.512,1222.86L1522.512,1250.74Z';
	const OUTER = 'matrix(1,0,0,1,-3170.994438,-2200.001)';
	const INNER = 'matrix(1,0,-0.649408,1,2968.825,1402.1)';

	const uid = $props.id();
</script>

<a href="https://gdeck.mobile" target="_blank" rel="noopener" class="gdeck no-underline">
	<span class="plate">
		<span class="stripes" aria-hidden="true"></span>
		<svg class="logo" viewBox="0 0 850 453" aria-hidden="true">
			<g class="ghost">
				<g transform={OUTER}><g transform={INNER}><path fill="currentColor" fill-rule="evenodd" d={PATH} /></g></g>
			</g>
			<!-- CSS moves the classed groups, and a CSS transform would replace a
			     transform attribute, so they wrap the transformed ones -->
			<g class="mark">
				<g transform={OUTER}>
					<g transform={INNER}>
						<path fill="currentColor" fill-rule="evenodd" d={PATH} />
						<!-- Drawn in the sheared path space, so an upright band comes
						     out parallel to the mark's italic edges -->
						<clipPath id="{uid}-clip"><path fill-rule="evenodd" d={PATH} /></clipPath>
						<g clip-path="url(#{uid}-clip)">
							<g class="glint">
								<rect x="730" y="780" width="70" height="490" fill="white" />
								<rect x="830" y="780" width="18" height="490" fill="white" />
							</g>
						</g>
					</g>
				</g>
			</g>
		</svg>
		<span class="text">
			<span class="title">Visit <span class="wordmark">G<span class="deck">DECK</span></span> — my Gundam Card Game deck builder</span>
			<span class="url">gdeck.mobile <span class="arrow">&rarr;</span></span>
		</span>
	</span>
</a>

<style>
	/* GDECK's tokens: brand-300/400/500/600 and the zinc steps it builds on */
	.gdeck {
		--brand-300: #ff9563;
		--brand-400: #ff3b00;
		--brand-500: #e63500;
		--brand-600: #c22c00;
		--cut: 14px;
		/* the inner layer's cut, so its diagonal runs 1px inside the frame's:
		   cut − 2 + √2 */
		--cut-in: 13.414px;

		/* light page: frame hidden on the white ground, on-light logo (brand-500) */
		--frame: #ffffff;
		--fill: #ffffff;
		--ink: #171717;
		--muted: #737373;
		--logo: var(--brand-500);
		--deck: var(--brand-500);

		position: relative;
		display: inline-flex;
		padding: 1px;
		background: var(--frame);
		clip-path: polygon(
			0 0,
			calc(100% - var(--cut)) 0,
			100% var(--cut),
			100% 100%,
			var(--cut) 100%,
			0 calc(100% - var(--cut))
		);
		font-family: 'Chakra Petch', ui-sans-serif, system-ui, sans-serif;
		transition: background-color 150ms ease;
	}

	:global(.dark) .gdeck {
		--frame: #0a0a0a;
		--fill: #0a0a0a;
		--ink: #f4f4f5;
		--muted: #a1a1aa;
		--logo: var(--brand-400);
		--deck: var(--brand-400);
	}

	/* the cockpit: hover or keyboard focus, in either theme */
	.gdeck:hover,
	.gdeck:focus-visible,
	:global(.dark) .gdeck:hover,
	:global(.dark) .gdeck:focus-visible {
		--frame: color-mix(in srgb, var(--brand-400) 60%, transparent);
		--fill: #09090b;
		--ink: #f4f4f5;
		--muted: var(--brand-300);
		--logo: var(--brand-400);
		--deck: var(--brand-400);
	}

	/* a beveled shape's outline would be cut at the notch; the lit frame is
	   the focus state, plus an inset ring the cut can't swallow */
	.gdeck:focus-visible {
		outline: 2px solid var(--brand-300);
		outline-offset: -2px;
	}

	.plate {
		position: relative;
		display: flex;
		align-items: center;
		gap: 1.25rem;
		padding: 1.25rem 1.5rem;
		background: var(--fill);
		clip-path: polygon(
			0 0,
			calc(100% - var(--cut-in)) 0,
			100% var(--cut-in),
			100% 100%,
			var(--cut-in) 100%,
			0 calc(100% - var(--cut-in))
		);
		overflow: hidden;
		transition: background-color 150ms ease;
	}

	/* blueprint grid + the hero's brand glow from the bottom-right */
	.plate::before {
		content: '';
		position: absolute;
		inset: 0;
		background:
			radial-gradient(130% 160% at 100% 100%, rgb(255 59 0 / 0.16), transparent 55%),
			linear-gradient(rgb(255 255 255 / 0.04) 1px, transparent 1px) 0 0 / 14px 14px,
			linear-gradient(90deg, rgb(255 255 255 / 0.04) 1px, transparent 1px) 0 0 / 14px 14px;
		opacity: 0;
		transition: opacity 200ms ease;
		pointer-events: none;
	}

	/* brand-400 hazard stripes, 7px on / 7px off at −45°, on the left edge */
	.stripes {
		position: absolute;
		inset: 0 auto 0 0;
		width: 6px;
		background: repeating-linear-gradient(
			-45deg,
			var(--brand-400) 0,
			var(--brand-400) 7px,
			transparent 7px,
			transparent 14px
		);
		transform: translateX(-100%);
		transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
	}

	.logo {
		position: relative;
		height: 26px;
		width: auto;
		flex-shrink: 0;
		overflow: visible;
		color: var(--logo);
		transition:
			color 150ms ease,
			filter 150ms ease;
	}

	.text {
		position: relative;
		display: flex;
		flex-direction: column;
	}

	.title {
		font-weight: 500;
		color: var(--ink);
		transition: color 150ms ease;
	}

	.wordmark {
		font-weight: 700;
		letter-spacing: 0.025em;
	}
	.deck {
		color: var(--deck);
		transition: color 150ms ease;
	}

	.url {
		margin-top: 0.25rem;
		font-size: 0.875rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		color: var(--muted);
		transition: color 150ms ease;
	}
	.arrow {
		display: inline-block;
		transition: transform 120ms ease-out;
	}

	.mark {
		transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
	}
	.ghost {
		color: var(--brand-300);
	}
	.ghost,
	.glint {
		opacity: 0;
	}

	.gdeck:hover .plate::before,
	.gdeck:focus-visible .plate::before {
		opacity: 1;
	}
	.gdeck:hover .stripes,
	.gdeck:focus-visible .stripes {
		transform: translateX(0);
	}
	.gdeck:hover .logo,
	.gdeck:focus-visible .logo {
		filter: drop-shadow(0 0 6px color-mix(in oklab, var(--brand-400) 60%, transparent));
	}
	.gdeck:hover .mark,
	.gdeck:focus-visible .mark {
		transform: translateX(60px);
	}
	.gdeck:hover .arrow,
	.gdeck:focus-visible .arrow {
		transform: translateX(3px);
	}

	@media (hover: hover) {
		.gdeck:hover .ghost {
			animation: gdeck-ghost 320ms ease-out;
		}
		.gdeck:hover .glint {
			animation: gdeck-glint 520ms cubic-bezier(0.3, 0, 0.2, 1);
		}
	}

	/* the afterimage drifts back as the mark dashes forward */
	@keyframes gdeck-ghost {
		0% {
			opacity: 0.7;
			transform: translateX(0);
		}
		100% {
			opacity: 0;
			transform: translateX(-48px);
		}
	}
	@keyframes gdeck-glint {
		0% {
			opacity: 0.85;
			transform: translateX(0);
		}
		100% {
			opacity: 0.85;
			transform: translateX(1000px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.gdeck *,
		.gdeck *::before {
			animation: none !important;
			transition-duration: 0.01ms !important;
		}
		.gdeck:hover .mark,
		.gdeck:focus-visible .mark {
			transform: none;
		}
	}
</style>
