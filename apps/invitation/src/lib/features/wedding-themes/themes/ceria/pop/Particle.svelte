<script lang="ts">
	import { HEART, star } from './candy.js';
	// Candy confetti: glossy hearts, stars, gumballs and sprinkles in the pastel palette.
	let { index }: { index: number } = $props();
	const colors = ['#FF8FB8', '#FFE066', '#8BE3C9', '#C3A6FF', '#8FD3FF'];
	const kind = $derived(index % 4);
	const color = $derived(colors[(index * 3 + 1) % colors.length]);
	const tilt = $derived((index * 53) % 360);
	const STAR = star(10.5, 0.5);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		{#if kind === 0}
			<path d={HEART} transform="translate(0 1.4) scale(0.21)" fill={color} />
			<ellipse
				cx="-5"
				cy="-4.6"
				rx="2.4"
				ry="1.3"
				fill="#fff"
				opacity="0.8"
				transform="rotate(-38 -5 -4.6)"
			/>
		{:else if kind === 1}
			<path d={STAR} fill={color} stroke={color} stroke-width="2.4" stroke-linejoin="round" />
			<circle cx="-2" cy="-3" r="1.6" fill="#fff" opacity="0.8" />
		{:else if kind === 2}
			<circle r="7.5" fill={color} />
			<circle cx="-2.6" cy="-2.8" r="2.4" fill="#fff" opacity="0.8" />
		{:else}
			<rect x="-10" y="-3" width="20" height="6" rx="3" fill={color} />
			<rect x="-7" y="-1.9" width="7" height="1.6" rx="0.8" fill="#fff" opacity="0.7" />
		{/if}
	</g>
</svg>
