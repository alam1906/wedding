<script lang="ts" module>
	import { ringScroll } from './painting.js';

	/** The rim painting is identical on every plate: generate it once per page. */
	const RIM = ringScroll(408);
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import PorselenInk from './PorselenInk.svelte';

	let {
		live = false,
		leaving = false,
		photo = '',
		photoAlt = '',
		class: className = '',
		children
	}: {
		/** Paint in when scrolled into view (kit reveal) instead of immediately on mount. */
		live?: boolean;
		/** The cover's opening: the plate lifts and the painted vine unfurls outward. */
		leaving?: boolean;
		/** Optional photo laid into the well. */
		photo?: string;
		photoAlt?: string;
		class?: string;
		children?: Snippet;
	} = $props();

	const uid = $props.id();
	// Motifs are revealed symmetrically from the top: distance from 12 o'clock, 0…1.
	const fromTop = (at: number) => Math.min(at, 1 - at) * 2;
</script>

<div
	class="po-plate {className}"
	class:is-in={!live}
	class:is-leaving={leaving}
	class:has-photo={!!photo}
	data-reveal={live ? '' : undefined}
>
	<div class="po-plate-shadow" aria-hidden="true"></div>
	<div class="po-plate-body">
		<svg class="po-plate-art" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
			<defs>
				<linearGradient id="{uid}-gold" x1="0.1" y1="0" x2="0.9" y2="1">
					<stop offset="0" stop-color="#F1E3B9" />
					<stop offset="0.22" stop-color="#CFAF6E" />
					<stop offset="0.46" stop-color="#9C7A3E" />
					<stop offset="0.62" stop-color="#E7D29C" />
					<stop offset="0.8" stop-color="#B8964F" />
					<stop offset="1" stop-color="#8A6A30" />
				</linearGradient>
				<radialGradient id="{uid}-glaze" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stop-color="#FFFFFF" />
					<stop offset="0.6" stop-color="#FFFFFF" />
					<stop offset="0.655" stop-color="#F3F5FA" />
					<stop offset="0.69" stop-color="#E5EAF3" />
					<stop offset="0.725" stop-color="#FBFCFE" />
					<stop offset="0.93" stop-color="#F9FAFD" />
					<stop offset="1" stop-color="#E2E8F2" />
				</radialGradient>
				<radialGradient id="{uid}-well" cx="0.42" cy="0.36" r="0.7">
					<stop offset="0" stop-color="#FFFFFF" />
					<stop offset="0.7" stop-color="#FCFDFE" />
					<stop offset="1" stop-color="#F1F4F9" />
				</radialGradient>
				<linearGradient id="{uid}-glint" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="#FFFFFF" stop-opacity="0" />
					<stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0.95" />
					<stop offset="1" stop-color="#FFFFFF" stop-opacity="0" />
				</linearGradient>
				<mask
					id="{uid}-paint"
					maskUnits="userSpaceOnUse"
					x="-500"
					y="-500"
					width="1000"
					height="1000"
				>
					<circle
						class="po-plate-arc"
						r="408"
						fill="none"
						stroke="#fff"
						stroke-width="150"
						pathLength="100"
						transform="rotate(-90)"
					/>
					<circle
						class="po-plate-arc"
						r="408"
						fill="none"
						stroke="#fff"
						stroke-width="150"
						pathLength="100"
						transform="rotate(-90) scale(1 -1)"
					/>
				</mask>
				<filter id="{uid}-soft" x="-20%" y="-20%" width="140%" height="140%">
					<feGaussianBlur stdDeviation="7" />
				</filter>
			</defs>

			<!-- Gilded rim and glazed body -->
			<circle r="499" fill="url(#{uid}-gold)" />
			<circle r="499" fill="none" stroke="#7E6029" stroke-opacity="0.55" stroke-width="1.5" />
			<circle r="484" fill="url(#{uid}-glaze)" />
			<circle r="484" fill="none" stroke="#8C6E35" stroke-opacity="0.5" stroke-width="1.2" />
			<circle r="300" fill="url(#{uid}-well)" />

			<!-- Painted border band -->
			<g class="po-plate-rules">
				<circle r="472" fill="none" stroke-width="4.5" />
				<circle r="464.5" fill="none" stroke-width="1.6" />
				<circle r="351.5" fill="none" stroke-width="1.6" />
				<circle r="344" fill="none" stroke-width="4.5" />
			</g>
			<g class="po-plate-band" mask="url(#{uid}-paint)">
				{#each RIM as motif, index (index)}
					<g class="po-plate-motif" style="--d: {fromTop(motif.at).toFixed(3)}">
						<PorselenInk layers={motif.layers} />
					</g>
				{/each}
			</g>

			<!-- Well rings: gold line, cobalt double line -->
			<circle
				class="po-plate-gilt"
				r="328"
				fill="none"
				stroke="url(#{uid}-gold)"
				stroke-width="3"
			/>
			<g class="po-plate-rules po-plate-rules-well">
				<circle r="312" fill="none" stroke-width="3.2" />
				<circle r="305" fill="none" stroke-width="1.2" />
			</g>

			<!-- Glaze: a soft highlight on the brim and a crisp specular streak -->
			<g class="po-plate-glaze">
				<path
					d="M-402 -128 A 422 422 0 0 1 -150 -394"
					fill="none"
					stroke="#FFFFFF"
					stroke-width="34"
					stroke-linecap="round"
					opacity="0.45"
					filter="url(#{uid}-soft)"
				/>
				<path
					d="M-372 -170 A 405 405 0 0 1 -232 -332"
					fill="none"
					stroke="url(#{uid}-glint)"
					stroke-width="6"
					stroke-linecap="round"
				/>
				<path
					d="M330 250 A 418 418 0 0 1 250 330"
					fill="none"
					stroke="#FFFFFF"
					stroke-width="12"
					stroke-linecap="round"
					opacity="0.55"
					filter="url(#{uid}-soft)"
				/>
			</g>
		</svg>
		<div class="po-plate-sheen" aria-hidden="true">
			<div class="po-plate-gleam"></div>
		</div>
		<div class="po-plate-well">
			{#if photo}
				<img class="po-plate-photo" src={photo} alt={photoAlt} width="800" height="800" />
			{/if}
			{#if children}<div class="po-plate-content">{@render children()}</div>{/if}
		</div>
	</div>
</div>

<style>
	.po-plate {
		--paint: 2.4s;
		--paint-delay: 0.35s;
		position: relative;
		container-type: inline-size;
		aspect-ratio: 1;
		width: 100%;
	}
	.po-plate-shadow {
		position: absolute;
		inset: 6% 4% -3%;
		border-radius: 50%;
		background: radial-gradient(
			closest-side,
			rgba(28, 42, 74, 0.22),
			rgba(28, 42, 74, 0.08) 62%,
			transparent
		);
		filter: blur(10px);
		translate: calc(var(--px, 0) * -14px) calc(var(--py, 0) * -10px);
		transition: translate 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.po-plate-body {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		transform: perspective(1400px) rotateX(calc(var(--py, 0) * -7deg))
			rotateY(calc(var(--px, 0) * 7deg));
		transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.po-plate-art {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.po-plate-rules {
		stroke: var(--po-cobalt, #1f3f8c);
	}
	.po-plate-glaze {
		transform: translate(calc(var(--px, 0) * -18px), calc(var(--py, 0) * -14px));
		transition: transform 0.6s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	/* Painting in: two brushes travel from 12 o'clock around both sides; motifs bloom as they pass. */
	.po-plate-arc {
		stroke-dasharray: 50 100;
		stroke-dashoffset: 50;
	}
	.po-plate-motif {
		transform-box: fill-box;
		transform-origin: center;
		opacity: 0;
	}
	.po-plate-rules,
	.po-plate-gilt {
		opacity: 0;
	}
	.po-plate.is-in .po-plate-arc {
		animation: po-plate-paint var(--paint) cubic-bezier(0.45, 0.05, 0.3, 1) var(--paint-delay)
			forwards;
	}
	.po-plate.is-in .po-plate-motif {
		animation: po-plate-bloom 0.9s cubic-bezier(0.2, 0.7, 0.2, 1)
			calc(var(--paint-delay) + var(--d) * var(--paint) * 0.82) forwards;
	}
	.po-plate.is-in .po-plate-rules,
	.po-plate.is-in .po-plate-gilt {
		animation: po-plate-fade 0.9s ease var(--paint-delay) forwards;
	}
	@keyframes po-plate-paint {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes po-plate-bloom {
		from {
			opacity: 0;
			transform: scale(0.86) rotate(-4deg);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes po-plate-fade {
		to {
			opacity: 1;
		}
	}

	/* The gilded rim catches a light sweep now and then. */
	.po-plate-gleam {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: conic-gradient(
			from 0deg,
			transparent 0 64%,
			rgba(255, 248, 222, 0.95) 72%,
			transparent 80% 100%
		);
		-webkit-mask: radial-gradient(
			closest-side,
			transparent 96.6%,
			#000 97.1%,
			#000 99.5%,
			transparent 99.9%
		);
		mask: radial-gradient(
			closest-side,
			transparent 96.6%,
			#000 97.1%,
			#000 99.5%,
			transparent 99.9%
		);
		opacity: 0;
		pointer-events: none;
	}
	.po-plate.is-in .po-plate-gleam {
		animation: po-plate-gleam 9s cubic-bezier(0.45, 0.05, 0.3, 1) calc(var(--paint-delay) + 1.6s)
			infinite;
	}
	@keyframes po-plate-gleam {
		0% {
			opacity: 0;
			rotate: -60deg;
		}
		6% {
			opacity: 1;
		}
		26% {
			opacity: 0.9;
		}
		34%,
		100% {
			opacity: 0;
			rotate: 300deg;
		}
	}

	/* One slow glaze sheen across the whole plate once it is painted. */
	.po-plate-sheen {
		position: absolute;
		inset: 0;
		border-radius: 50%;
		overflow: hidden;
		pointer-events: none;
	}
	.po-plate-sheen::before {
		content: '';
		position: absolute;
		inset: -10% -60%;
		background: linear-gradient(
			105deg,
			transparent 38%,
			rgba(255, 255, 255, 0.6) 48%,
			rgba(255, 255, 255, 0.15) 52%,
			transparent 60%
		);
		translate: -70% 0;
	}
	.po-plate.is-in .po-plate-sheen::before {
		animation: po-plate-sheen 2.2s cubic-bezier(0.45, 0.05, 0.3, 1)
			calc(var(--paint-delay) + var(--paint) * 0.7) forwards;
	}
	@keyframes po-plate-sheen {
		to {
			translate: 70% 0;
		}
	}

	.po-plate-well {
		position: absolute;
		inset: 19.5%;
		display: grid;
		place-items: center;
		border-radius: 50%;
	}
	.po-plate-photo {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 50%;
		opacity: 0;
		scale: 1.04;
	}
	.po-plate.is-in .po-plate-photo {
		animation: po-plate-photo 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) 0.2s forwards;
	}
	@keyframes po-plate-photo {
		to {
			opacity: 1;
			scale: 1;
		}
	}
	.po-plate.has-photo .po-plate-well::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		box-shadow:
			inset 0 0 0 1px rgba(255, 255, 255, 0.5),
			inset 0 6px 24px rgba(28, 42, 74, 0.16);
		pointer-events: none;
	}
	.po-plate-content {
		position: relative;
		z-index: 1;
		width: 100%;
		display: grid;
		justify-items: center;
		text-align: center;
	}

	/* Opening: the plate turns a little and lifts toward the viewer while the vine unfurls outward. */
	.po-plate.is-leaving .po-plate-body {
		animation: po-plate-lift 1.2s cubic-bezier(0.55, 0, 0.25, 1) forwards;
	}
	.po-plate.is-leaving .po-plate-shadow {
		animation: po-plate-fade-out 0.8s ease forwards;
	}
	.po-plate.is-leaving .po-plate-band {
		transform-box: view-box;
		transform-origin: 0 0;
		animation: po-plate-unfurl 1.2s cubic-bezier(0.5, 0, 0.2, 1) forwards;
	}
	.po-plate.is-leaving .po-plate-content {
		animation: po-plate-fade-out 0.5s ease forwards;
	}
	@keyframes po-plate-lift {
		0% {
			transform: none;
			opacity: 1;
		}
		55% {
			opacity: 1;
		}
		100% {
			transform: perspective(1400px) rotate(16deg) scale(1.34) translateY(-3%);
			opacity: 0;
		}
	}
	@keyframes po-plate-unfurl {
		to {
			transform: scale(1.12) rotate(-10deg);
			opacity: 0.2;
		}
	}
	@keyframes po-plate-fade-out {
		to {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.po-plate-arc {
			stroke-dashoffset: 0;
		}
		.po-plate-motif,
		.po-plate-rules,
		.po-plate-gilt,
		.po-plate-photo {
			opacity: 1;
			scale: 1;
		}
		.po-plate.is-in .po-plate-arc,
		.po-plate.is-in .po-plate-motif,
		.po-plate.is-in .po-plate-rules,
		.po-plate.is-in .po-plate-gilt,
		.po-plate.is-in .po-plate-photo,
		.po-plate.is-in .po-plate-gleam,
		.po-plate.is-in .po-plate-sheen::before,
		.po-plate.is-leaving .po-plate-body,
		.po-plate.is-leaving .po-plate-band,
		.po-plate.is-leaving .po-plate-content {
			animation: none;
		}
		.po-plate-body,
		.po-plate-glaze,
		.po-plate-shadow {
			transform: none;
			translate: none;
		}
	}
</style>
