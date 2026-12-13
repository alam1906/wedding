<script lang="ts">
	import Mendung from './Mendung.svelte';
	import { CLOUD_TALL } from './mendung.js';
	// A Mega Mendung cloud medallion between two gold wadasan (rock) flourishes.
	const uid = $props.id();
	const tones = ['#0b1736', '#1b2f5b', '#2f4f9f', '#5c84c4', '#8fb4d9', '#f4f1ea'];
	// Terraced rock rising toward the cloud, with inner contour lines (left side; mirrored on the right).
	const rock = 'M30 56 C30 50 34 47 40 47 C40 41 45 37 52 38 C53 32 59 28 66 30 C70 26 76 26 80 30';
	const contours =
		'M38 56 C38 53 40 52 44 52 C44 47 48 44 54 45 C55 40 60 37 66 38 M50 56 C50 54 52 53 56 53';
</script>

{#snippet flourish()}
	<path d={rock} />
	<path d={contours} stroke-width="1.1" />
	<path d="M30 56 C22 56 16 50 18 44 C20 39 27 40 26 45" />
{/snippet}

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f1d590" />
			<stop offset="1" stop-color="#b08534" />
		</linearGradient>
	</defs>
	<g
		fill="none"
		stroke={`url(#${uid}-gold)`}
		stroke-width="1.6"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		<path d="M4 56 L236 56" stroke-width="1.2" opacity="0.55" />
		{@render flourish()}
		<g transform="translate(240 0) scale(-1 1)">{@render flourish()}</g>
	</g>
	<g fill={`url(#${uid}-gold)`}>
		<path d="M4 56 l4 -3.5 l4 3.5 l-4 3.5 Z" />
		<path d="M228 56 l4 -3.5 l4 3.5 l-4 3.5 Z" />
		<circle cx="10" cy="44" r="1.3" />
		<circle cx="230" cy="44" r="1.3" />
		<path d="M120 2 l2.2 4.4 l-2.2 4.4 l-2.2 -4.4 Z" />
	</g>
	<Mendung d={CLOUD_TALL} x={120} y={46} s={0.38} {tones} band={2} rim={1.4} />
</svg>
