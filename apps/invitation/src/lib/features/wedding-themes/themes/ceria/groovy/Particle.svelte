<script lang="ts">
	import { CONFETTI, GLINT, GROOVY, petals, wave } from './groovy.js';
	// Groovy confetti: daisies, disco glints, vinyl discs and little rainbow wiggles.
	let { index }: { index: number } = $props();
	const kind = $derived(index % 4);
	const color = $derived(CONFETTI[(index * 3 + 1) % CONFETTI.length]);
	const tilt = $derived((index * 47) % 360);
	const wiggle = wave(-9, 9, 0, 3, 9);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		{#if kind === 0}
			{#each petals(8) as angle (angle)}
				<ellipse
					cy="-6"
					rx="2.6"
					ry="4.8"
					transform={`rotate(${angle})`}
					fill={index % 8 === 0 ? GROOVY.paper : GROOVY.pink}
					stroke={GROOVY.choc}
					stroke-width="0.9"
				/>
			{/each}
			<circle r="3.2" fill={GROOVY.mustard} stroke={GROOVY.choc} stroke-width="0.9" />
		{:else if kind === 1}
			<path d={GLINT} transform="scale(11)" fill={color} stroke={GROOVY.choc} stroke-width="0.08" />
		{:else if kind === 2}
			<circle r="9.5" fill={GROOVY.choc} />
			<circle r="7" fill="none" stroke="#7b5739" stroke-width="0.8" />
			<circle r="5.2" fill="none" stroke="#7b5739" stroke-width="0.8" />
			<circle r="3.4" fill={color} />
			<circle r="0.9" fill={GROOVY.cream} />
		{:else}
			<path
				d={wiggle}
				transform="translate(0 -3.4)"
				fill="none"
				stroke={GROOVY.tomato}
				stroke-width="3.2"
				stroke-linecap="round"
			/>
			<path
				d={wiggle}
				fill="none"
				stroke={GROOVY.mustard}
				stroke-width="3.2"
				stroke-linecap="round"
			/>
			<path
				d={wiggle}
				transform="translate(0 3.4)"
				fill="none"
				stroke={GROOVY.olive}
				stroke-width="3.2"
				stroke-linecap="round"
			/>
		{/if}
	</g>
</svg>
