<script lang="ts">
	import { frondPath } from './shapes.js';

	type Props = {
		color: string;
		seed?: number;
		length?: number;
		width?: number;
		lobes?: number;
		bend?: number;
		/** Grow from the stalk as it scrolls into view (kit reveal); otherwise always shown. */
		reveal?: boolean;
	};

	let {
		color,
		seed = 1,
		length = 300,
		width = 60,
		lobes = 5,
		bend = 40,
		reveal = true
	}: Props = $props();

	const d = $derived(frondPath(seed, { length, width, lobes, bend }));
	const box = $derived(
		`${-width - 14} ${-length * 1.06 - 10} ${width * 2 + Math.max(bend, 0) + 34} ${length * 1.06 + 44}`
	);
</script>

<div class="mekar-frond" data-reveal={reveal ? '' : undefined}>
	<svg viewBox={box} aria-hidden="true" focusable="false">
		<g class="grow">
			<path class="shade" {d} />
			<path {d} fill={color} />
		</g>
	</svg>
</div>

<style>
	.mekar-frond {
		width: 100%;
	}
	svg {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.shade {
		fill: rgb(16 34 25 / 0.24);
		transform: translate(4px, 6px);
	}
	.grow {
		transform-box: view-box;
		transform-origin: 0 0;
		transition: transform 1.2s cubic-bezier(0.22, 1.3, 0.4, 1) 0.1s;
	}
	.mekar-frond[data-reveal]:global(:not(.is-in)) .grow {
		transform: rotate(-24deg) scale(0.15);
	}
	@media (prefers-reduced-motion: reduce) {
		.grow {
			transition: none;
		}
		.mekar-frond[data-reveal]:global(:not(.is-in)) .grow {
			transform: none;
		}
	}
</style>
