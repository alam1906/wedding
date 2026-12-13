<script lang="ts">
	import { CRAYONS, INK, heart, jag, ring, spiral, starPoints, wobble } from './sketch.js';
	// Doodle confetti: scribbled stars, hearts, squiggles, loops, zigzags and spirals.
	let { index }: { index: number } = $props();
	const shape = $derived(index % 6);
	const tilt = $derived((index * 53) % 360);
	const color = $derived.by(() => {
		const crayon = CRAYONS[(index * 3) % CRAYONS.length];
		// Yellow line-only doodles would vanish on cream paper.
		return INK[shape >= 2 && crayon === 'yellow' ? 'sky' : crayon];
	});
	const d = $derived.by(() => {
		switch (shape) {
			case 0:
				return jag(starPoints(0, 0.5, 10.5), index, 0.5);
			case 1:
				return heart(0, 0.5, 19, index, 0.4);
			case 2:
				return wobble(
					[
						[-10, 3],
						[-6, -4],
						[-2, 3],
						[2, -4],
						[6, 3],
						[10, -4]
					],
					index,
					{ amp: 0.5, step: 6 }
				);
			case 3:
				return ring(0, 0, 7.5, 7, index, { amp: 0.5, turns: 1.2 });
			case 4:
				return jag(
					[
						[-10, 2],
						[-6, -4],
						[-2, 3],
						[2, -4],
						[6, 3],
						[10, -3]
					],
					index,
					0.4,
					false
				);
			default:
				return spiral(0, 0, 9, 2.2, index);
		}
	});
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`} stroke-linecap="round" stroke-linejoin="round">
		{#if shape < 2}
			<path {d} fill={color} transform="translate(1.2 1)" />
			<path {d} fill="none" stroke={INK.ink} stroke-width="1.8" />
		{:else}
			<path {d} fill="none" stroke={color} stroke-width="3.4" />
		{/if}
	</g>
</svg>
