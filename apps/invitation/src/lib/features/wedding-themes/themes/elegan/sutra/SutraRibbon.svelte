<script lang="ts">
	import { ribbon } from './geometry.js';

	// A satin ribbon that flows across the page in an S-curve and twists, showing its glossy face and its
	// softer back in turn. Drawn in when it scrolls into view (via the kit's [data-reveal]).
	let { seed = 1, flip = false }: { seed?: number; flip?: boolean } = $props();

	const uid = $props.id();
	const shape = $derived(ribbon(1200, 150, 10, 3, seed));
</script>

<div class="sr" class:sr-flip={flip} data-reveal aria-hidden="true">
	<svg viewBox="0 0 1200 150" preserveAspectRatio="xMidYMid slice">
		<defs>
			<linearGradient id="{uid}-face" x1="0" y1="0" x2="0.25" y2="1">
				<stop offset="0" stop-color="#fbf3f1" />
				<stop offset="0.35" stop-color="#d9bfc6" />
				<stop offset="0.7" stop-color="#9b7586" />
				<stop offset="1" stop-color="#b8949f" />
			</linearGradient>
			<linearGradient id="{uid}-back" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#8d6879" />
				<stop offset="1" stop-color="#5f4251" />
			</linearGradient>
			<linearGradient id="{uid}-gloss" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stop-color="#fff" stop-opacity="0" />
				<stop offset="0.3" stop-color="#fff" stop-opacity="0.8" />
				<stop offset="0.55" stop-color="#fff" stop-opacity="0.1" />
				<stop offset="0.8" stop-color="#fff" stop-opacity="0.7" />
				<stop offset="1" stop-color="#fff" stop-opacity="0" />
			</linearGradient>
		</defs>
		<g class="sr-body">
			<path class="sr-shadow" d={shape.spine} />
			{#each shape.segments as segment, index (index)}
				<path d={segment.d} fill={segment.face ? `url(#${uid}-face)` : `url(#${uid}-back)`} />
			{/each}
			<path class="sr-gloss" d={shape.spine} stroke="url(#{uid}-gloss)" />
		</g>
	</svg>
</div>

<style>
	.sr {
		position: relative;
		height: clamp(84px, 11vw, 150px);
		margin-block: clamp(1.5rem, 5vw, 4rem);
		overflow: hidden;
		pointer-events: none;
	}
	.sr svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.sr-flip svg {
		transform: scaleX(-1);
	}
	.sr-shadow {
		fill: none;
		stroke: #3d2b33;
		stroke-width: 10;
		opacity: 0.07;
		transform: translate(0, 9px);
	}
	.sr-gloss {
		fill: none;
		stroke-width: 1.4;
		stroke-linecap: round;
		opacity: 0.75;
		transform: translate(0, -2.5px);
	}
	.sr:global(:not(.is-in)) svg {
		clip-path: inset(0 100% 0 0);
	}
	.sr svg {
		clip-path: inset(0 0 0 0);
		transition: clip-path 2.2s cubic-bezier(0.65, 0, 0.25, 1);
	}
	.sr-flip:global(:not(.is-in)) svg {
		clip-path: inset(0 0 0 100%);
	}
	@media (prefers-reduced-motion: reduce) {
		.sr svg {
			transition: none;
			clip-path: none !important;
		}
	}
</style>
