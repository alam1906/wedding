<script lang="ts">
	import { PETAL, PETAL_ANGLES } from './kamboja.js';
	// A falling kamboja (frangipani) blossom.
	let { index }: { index: number } = $props();
	const uid = $props.id();
	const tilt = $derived((index * 41) % 360);
</script>

<svg viewBox="-28 -28 56 56" aria-hidden="true">
	<defs>
		<radialGradient id={`${uid}-petal`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="25">
			<stop offset="0" stop-color="#f6c84c" />
			<stop offset="0.34" stop-color="#fbe4a0" />
			<stop offset="0.58" stop-color="#fff8ec" />
			<stop offset="1" stop-color="#ffffff" />
		</radialGradient>
	</defs>
	<g transform={`rotate(${tilt})`}>
		{#each PETAL_ANGLES as a (a)}
			<path
				d={PETAL}
				transform={`rotate(${a})`}
				fill={`url(#${uid}-petal)`}
				stroke="#e2cfa6"
				stroke-width="0.8"
			/>
		{/each}
		<circle r="2.6" fill="#f2b632" />
	</g>
</svg>
