<svelte:options namespace="svg" />

<script lang="ts">
	import type { Layer } from './painting.js';

	/** Renders painted layers (washes, brush strokes, outlines) inside an existing `<svg>`. */
	let { layers, class: className = '' }: { layers: Layer[]; class?: string } = $props();
</script>

<g class="po-ink {className}">
	{#each layers as layer, index (index)}
		<path class="po-ink-{layer.kind}" d={layer.d} />
	{/each}
</g>

<style>
	.po-ink-pale {
		fill: var(--po-wash-pale, #d6e0f3);
	}
	.po-ink-light {
		fill: var(--po-wash-light, #a9bde6);
	}
	.po-ink-mid {
		fill: var(--po-wash-mid, #7d97d0);
	}
	.po-ink-ink {
		fill: var(--po-cobalt, #1f3f8c);
	}
	.po-ink-line,
	.po-ink-hair {
		fill: none;
		stroke: var(--po-cobalt, #1f3f8c);
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.po-ink-line {
		stroke-width: var(--po-line, 2.2px);
	}
	.po-ink-hair {
		stroke-width: var(--po-hair, 1.3px);
	}
</style>
