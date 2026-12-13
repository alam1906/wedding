<script lang="ts" module>
	import { lineScroll } from './painting.js';

	const PERIOD = 230;
	const PERIODS = 16;
	const BAND = lineScroll(PERIODS, { period: PERIOD, amplitude: 20, flower: 46, seed: 17 });
</script>

<script lang="ts">
	import PorselenInk from './PorselenInk.svelte';

	/** A straight painted border (the rim pattern unrolled), used as a section frame. */
	let { class: className = '' }: { class?: string } = $props();
	const width = PERIOD * PERIODS;
</script>

<div class="po-band {className}" aria-hidden="true">
	<svg
		viewBox="{-PERIOD / 4} -62 {width - PERIOD / 2} 124"
		preserveAspectRatio="xMidYMid slice"
		focusable="false"
		style="--po-line: 1.6px; --po-hair: 1px"
	>
		<g class="po-band-rules">
			<line x1={-PERIOD} x2={width + PERIOD} y1="-58" y2="-58" stroke-width="4" />
			<line x1={-PERIOD} x2={width + PERIOD} y1="-51" y2="-51" stroke-width="1.4" />
			<line x1={-PERIOD} x2={width + PERIOD} y1="51" y2="51" stroke-width="1.4" />
			<line x1={-PERIOD} x2={width + PERIOD} y1="58" y2="58" stroke-width="4" />
		</g>
		{#each BAND as motif, index (index)}
			<g class="po-band-motif" style="--i: {index}">
				<PorselenInk layers={motif.layers} />
			</g>
		{/each}
	</svg>
</div>

<style>
	.po-band {
		height: clamp(3.5rem, 6vw, 4.75rem);
		overflow: hidden;
	}
	.po-band svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.po-band-rules {
		stroke: var(--po-cobalt, #1f3f8c);
	}
</style>
