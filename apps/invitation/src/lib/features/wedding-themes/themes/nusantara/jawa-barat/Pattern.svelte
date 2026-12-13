<script lang="ts">
	import Mendung from './Mendung.svelte';
	import { CLOUD_SMALL } from './mendung.js';
	// Mega Mendung band: a procession of small banded clouds between gold rules.
	const uid = $props.id();
	const tones = ['#0b1736', '#2f4f9f', '#5c84c4', '#8fb4d9', '#eef3f8'];
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-mendung`} width="100" height="34" patternUnits="userSpaceOnUse">
			<rect width="100" height="34" fill="#13254f" />
			<Mendung d={CLOUD_SMALL} x={25} y={17} s={0.245} {tones} band={1.5} />
			<Mendung d={CLOUD_SMALL} x={75} y={17} s={0.245} flip {tones} band={1.5} />
			<g fill="#d3a84e">
				<path d="M50 10 l2.4 3.4 l-2.4 3.4 l-2.4 -3.4 Z" />
				<circle cx="50" cy="23" r="1.4" />
				<circle cx="0" cy="23" r="1.4" />
				<circle cx="100" cy="23" r="1.4" />
			</g>
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-mendung)`} />
	<rect y="1" width="100%" height="1.6" fill="#d3a84e" />
	<rect y="31.4" width="100%" height="1.6" fill="#d3a84e" />
</svg>
