<script lang="ts">
	import { GROOVY, wave } from './groovy.js';
	// Groovy band: four wavy stripes rolling between chocolate rails.
	const uid = $props.id();
	const TILE = 64;
	const line = wave(-TILE, TILE * 2, 17, 5.2, TILE);
	const stripes = [
		{ color: GROOVY.tomato, dy: -8.4 },
		{ color: GROOVY.orange, dy: -2.8 },
		{ color: GROOVY.mustard, dy: 2.8 },
		{ color: GROOVY.olive, dy: 8.4 }
	];
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-groove`} width={TILE} height="34" patternUnits="userSpaceOnUse">
			<rect width={TILE} height="34" fill={GROOVY.cream} />
			{#each stripes as stripe (stripe.color)}
				<path
					d={line}
					transform={`translate(0 ${stripe.dy})`}
					fill="none"
					stroke={stripe.color}
					stroke-width="6"
				/>
			{/each}
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-groove)`} />
	<rect width="100%" height="2.6" fill={GROOVY.choc} />
	<rect y="31.4" width="100%" height="2.6" fill={GROOVY.choc} />
</svg>
