<script lang="ts">
	import { barcode } from './poster-utils.js';

	let { seed, code = '' }: { seed: string; code?: string } = $props();
	const bars = $derived(barcode(seed));
</script>

<span class="pb">
	<svg
		viewBox="0 0 {bars.width} 24"
		preserveAspectRatio="none"
		aria-hidden="true"
		focusable="false"
	>
		{#each bars.bars as bar (bar.x)}
			<rect x={bar.x} width={bar.width} height="24" />
		{/each}
	</svg>
	{#if code}<span class="pb-code" aria-hidden="true">{code}</span>{/if}
</span>

<style>
	.pb {
		display: inline-flex;
		flex-direction: column;
		gap: 0.3em;
		width: 100%;
	}
	svg {
		display: block;
		width: 100%;
		height: var(--bar-h, 2.6rem);
		fill: currentColor;
		shape-rendering: crispEdges;
	}
	.pb-code {
		font-family: 'Poster Plex Mono', ui-monospace, monospace;
		font-size: 0.625rem;
		letter-spacing: 0.32em;
		line-height: 1;
		text-align: justify;
		text-align-last: justify;
	}
</style>
