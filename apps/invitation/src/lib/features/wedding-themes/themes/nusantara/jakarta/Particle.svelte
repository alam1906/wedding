<script lang="ts">
	import { FESTIVE } from './betawi.js';
	// Paper petals and confetti shaken loose from the kembang kelapa.
	let { index }: { index: number } = $props();
	const color = $derived(FESTIVE[index % FESTIVE.length]);
	const shape = $derived(index % 3);
	const tilt = $derived((index * 53) % 180);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		{#if shape === 0}
			<path d="M0 -9 C6 -4 6 4 0 9 C-6 4 -6 -4 0 -9 Z" fill={color} />
			<path d="M0 -7 V7" stroke="#fff6e5" stroke-width="0.8" opacity="0.6" />
		{:else if shape === 1}
			<rect x="-8" y="-3" width="16" height="6" rx="1" fill={color} />
		{:else}
			{#each [0, 72, 144, 216, 288] as angle (angle)}
				<ellipse cy="-4.6" rx="2.6" ry="4.2" fill={color} transform={`rotate(${angle})`} />
			{/each}
			<circle r="2" fill="#fff6e5" />
		{/if}
	</g>
</svg>
