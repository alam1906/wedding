<script lang="ts">
	import SutraPearls from './SutraPearls.svelte';
	import { strand } from './geometry.js';

	// A short graduated strand of pearls, used as a divider under headings and in the closing.
	let { size = 'md', shimmer = true }: { size?: 'sm' | 'md' | 'lg'; shimmer?: boolean } = $props();

	const beads = strand(
		{ x: 4, y: 8 },
		{ x: 70, y: 30 },
		{ x: 170, y: 30 },
		{ x: 236, y: 8 },
		2.2,
		5.2,
		1
	);
</script>

<svg class="spr spr-{size}" viewBox="0 0 240 42" aria-hidden="true">
	<path class="spr-thread" d="M6 9C70 34 170 34 234 9" />
	<SutraPearls {beads} {shimmer} />
</svg>

<style>
	.spr {
		display: block;
		width: 180px;
		height: auto;
		overflow: visible;
	}
	.spr-sm {
		width: 150px;
	}
	.spr-lg {
		width: clamp(210px, 26vw, 290px);
	}
	.spr-thread {
		fill: none;
		stroke: #b7aab0;
		stroke-width: 0.6;
	}
</style>
