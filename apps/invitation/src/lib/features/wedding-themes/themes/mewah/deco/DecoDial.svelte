<script lang="ts">
	import { dialPoint, dialTicks } from './geometry.js';

	/** Elevator floor-indicator dial: a needle sweeps a stepped semicircle. Decorative only. */
	let { value, max }: { value: number; max: number } = $props();

	const ratio = $derived(Math.min(1, Math.max(0, max ? value / max : 0)));
	const angle = $derived(-90 + ratio * 180);
	const ticks = dialTicks(80, 84, 66, 24, 5, 6, 10);
	const markers = [0, 0.25, 0.5, 0.75, 1].map((t) => dialPoint(80, 84, 49, t));
</script>

<svg class="deco-dial" viewBox="0 0 160 96" aria-hidden="true" focusable="false">
	<path class="dl-plate" d="M8 90V84A72 72 0 0 1 152 84V90Z" />
	<path class="dl-ring" d="M10 84A70 70 0 0 1 150 84" />
	<path class="dl-ticks" d={ticks} />
	<path class="dl-track" d="M24 84A56 56 0 0 1 136 84" pathLength="100" />
	<path
		class="dl-fill"
		d="M24 84A56 56 0 0 1 136 84"
		pathLength="100"
		style="stroke-dasharray: {(ratio * 100).toFixed(2)} 100"
	/>
	{#each markers as m, index (index)}
		<path
			class="dl-gem"
			d="M{m.x} {m.y - 2.4}L{m.x + 2.4} {m.y}L{m.x} {m.y + 2.4}L{m.x - 2.4} {m.y}Z"
		/>
	{/each}
	<g class="dl-needle" style="transform: rotate({angle}deg)">
		<path d="M80 22 83 78H77Z" />
		<path class="dl-needle-tail" d="M77 78H83L82 88H78Z" />
	</g>
	<circle class="dl-hub" cx="80" cy="84" r="6" />
	<circle class="dl-hub-dot" cx="80" cy="84" r="2" />
	<path class="dl-base" d="M2 90H158M14 94H146" />
</svg>

<style>
	.deco-dial {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.dl-plate {
		fill: rgb(13 13 13 / 0.55);
	}
	.dl-ring,
	.dl-ticks,
	.dl-base {
		fill: none;
		stroke: currentColor;
		stroke-width: 1;
	}
	.dl-ticks {
		stroke-width: 0.9;
		opacity: 0.8;
	}
	.dl-track {
		fill: none;
		stroke: rgb(241 233 214 / 0.14);
		stroke-width: 3;
	}
	.dl-fill {
		fill: none;
		stroke: currentColor;
		stroke-width: 3;
		transition: stroke-dasharray 0.7s cubic-bezier(0.3, 1.3, 0.5, 1);
	}
	.dl-gem {
		fill: currentColor;
	}
	.dl-needle {
		fill: #f6e3a6;
		transform-box: view-box;
		transform-origin: 80px 84px;
		transition: transform 0.7s cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.dl-needle-tail {
		fill: currentColor;
	}
	.dl-hub {
		fill: #0d0d0d;
		stroke: currentColor;
		stroke-width: 1.5;
	}
	.dl-hub-dot {
		fill: currentColor;
	}
	@media (prefers-reduced-motion: reduce) {
		.dl-needle,
		.dl-fill {
			transition: none;
		}
	}
</style>
