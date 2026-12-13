<script lang="ts">
	import { SPECIMENS, type SpecimenKind } from './botany.js';

	let { kind, class: className = '' }: { kind: SpecimenKind; class?: string } = $props();
	const specimen = $derived(SPECIMENS[kind]);
</script>

<svg
	class="hs-specimen {className}"
	viewBox="0 0 {specimen.w} {specimen.h}"
	aria-hidden="true"
	focusable="false"
>
	{#each specimen.layers as layer, index (index)}
		<path
			d={layer.d}
			fill={layer.fill ?? 'none'}
			stroke={layer.stroke ?? 'none'}
			stroke-width={layer.width ?? 1}
			opacity={layer.opacity ?? 1}
			stroke-linecap="round"
			stroke-linejoin="round"
		/>
	{/each}
</svg>

<style>
	.hs-specimen {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		mix-blend-mode: multiply;
	}
</style>
