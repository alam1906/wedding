<script lang="ts">
	import { curl, DEG } from './motif.js';
	// Dayak beadwork band: paired kalung paku (fern curls) rolling inward over a red bead, framed by
	// rows of glass beads.
	const uid = $props.id();
	const left = curl([26, 25], 15.5, 16, 6.2, 1.25, 90 * DEG, 1, 0.5);
	const beads = Array.from({ length: 12 }, (_, i) => i * (52 / 12));
	const colors = ['#E8B41C', '#B3261E', '#F2EADF', '#B3261E'];
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-band`} width="52" height="34" patternUnits="userSpaceOnUse">
			<rect width="52" height="34" fill="#121010" />
			{#each beads as x, i (x)}
				<rect x={x + 0.6} y="4" width="3" height="3" rx="1.4" fill={colors[i % 4]} />
				<rect x={x + 0.6} y="27" width="3" height="3" rx="1.4" fill={colors[(i + 2) % 4]} />
			{/each}
			<g fill="none" stroke="#E8B41C" stroke-width="2.3" stroke-linecap="round">
				<path d={left} />
				<path d={left} transform="translate(52 0) scale(-1 1)" />
				<path d="M26 25 V27" />
			</g>
			<path d="M26 10.5 l3.2 4.2 l-3.2 4.2 l-3.2 -4.2 Z" fill="#B3261E" />
			<g fill="#F2EADF">
				<path d="M0 11 l2.6 6 l-2.6 6 l-2.6 -6 Z" />
				<path d="M52 11 l2.6 6 l-2.6 6 l-2.6 -6 Z" />
			</g>
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-band)`} />
	<rect width="100%" height="1.6" fill="#E8B41C" />
	<rect y="32.4" width="100%" height="1.6" fill="#E8B41C" />
</svg>
