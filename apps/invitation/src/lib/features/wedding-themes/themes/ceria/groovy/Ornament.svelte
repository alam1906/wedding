<script lang="ts">
	import { GROOVY, petals, wave } from './groovy.js';
	// A daisy flanked by wavy rainbow stripes that taper into dots.
	const line = wave(10, 86, 40, 5, 38);
	const stripes = [
		{ color: GROOVY.tomato, dy: -6 },
		{ color: GROOVY.orange, dy: 0 },
		{ color: GROOVY.mustard, dy: 6 }
	];
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	{#each [1, -1] as side (side)}
		<g transform={side === 1 ? undefined : 'translate(240 0) scale(-1 1)'}>
			<path d={line} fill="none" stroke={GROOVY.choc} stroke-width="21" stroke-linecap="round" />
			{#each stripes as stripe (stripe.color)}
				<path
					d={line}
					transform={`translate(0 ${stripe.dy})`}
					fill="none"
					stroke={stripe.color}
					stroke-width="5.4"
					stroke-linecap="round"
				/>
			{/each}
			<circle cx="-2" cy="40" r="3.4" fill={GROOVY.choc} />
		</g>
	{/each}
	<g transform="translate(120 40)">
		{#each petals(12) as angle (angle)}
			<ellipse
				cy="-17"
				rx="6.2"
				ry="12.5"
				transform={`rotate(${angle})`}
				fill={GROOVY.paper}
				stroke={GROOVY.choc}
				stroke-width="2.4"
			/>
		{/each}
		<circle r="11" fill={GROOVY.mustard} stroke={GROOVY.choc} stroke-width="2.4" />
		<circle r="6" fill={GROOVY.orange} />
		<circle cx="-3.4" cy="-3.6" r="2.2" fill={GROOVY.paper} opacity="0.85" />
	</g>
</svg>
