<script lang="ts">
	import { HORNBILL_BILL, HORNBILL_CASQUE, HORNBILL_HEAD } from './hornbill.js';
	import { curl, spiral, DEG } from './motif.js';
	// Two enggang (hornbill) heads facing outward around a central spiral, linked by fern curls.
	const uid = $props.id();
	const neck = curl([104, 47], 89, 59, 7, 1.25, 0, 1, 0.5);
	const hook = curl([106, 32], 95, 19, 5.5, 1.15, 0, -1, 0.5);
	const core = spiral(120, 40, 10.5, 1.6, 180 * DEG, 1);
</script>

{#snippet half()}
	<g fill="none" stroke-linecap="round">
		<path d={neck} stroke="#121010" stroke-width="5.2" />
		<path d={hook} stroke="#121010" stroke-width="4.4" />
		<path d={neck} stroke="#E8B41C" stroke-width="2.6" />
		<path d={hook} stroke="#E8B41C" stroke-width="2.2" />
		<path d="M80 46 C86 50 92 50 98 46" stroke="#121010" stroke-width="5" />
		<path d="M80 46 C86 50 92 50 98 46" stroke="#E8B41C" stroke-width="2.4" />
	</g>
	<g transform="translate(70 40) scale(0.86)">
		<path d={HORNBILL_BILL} fill={`url(#${uid}-bill)`} stroke="#121010" stroke-width="1.6" />
		<path
			d={HORNBILL_CASQUE}
			fill="none"
			stroke="#121010"
			stroke-width="7.4"
			stroke-linecap="round"
		/>
		<path
			d={HORNBILL_CASQUE}
			fill="none"
			stroke={`url(#${uid}-casque)`}
			stroke-width="3.8"
			stroke-linecap="round"
		/>
		<path d={HORNBILL_HEAD} fill="#121010" stroke="#E8B41C" stroke-width="1.5" />
		<circle cx="0" cy="-1" r="3.4" fill="#F2EADF" />
		<circle cx="0" cy="-1" r="1.7" fill="#B3261E" />
	</g>
	<g fill="#B3261E" stroke="#121010" stroke-width="1">
		<circle cx="13" cy="54" r="2.2" />
		<circle cx="5" cy="54" r="1.6" />
	</g>
{/snippet}

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-bill`} x1="1" y1="0" x2="0" y2="0">
			<stop offset="0" stop-color="#e2a21a" />
			<stop offset="1" stop-color="#f6dc86" />
		</linearGradient>
		<linearGradient id={`${uid}-casque`} x1="1" y1="1" x2="0" y2="0">
			<stop offset="0" stop-color="#B3261E" />
			<stop offset="0.5" stop-color="#df6a1c" />
			<stop offset="1" stop-color="#E8B41C" />
		</linearGradient>
	</defs>
	{@render half()}
	<g transform="translate(240 0) scale(-1 1)">{@render half()}</g>
	<circle cx="120" cy="40" r="16.5" fill="#121010" stroke="#E8B41C" stroke-width="1.8" />
	<path d={core} fill="none" stroke="#E8B41C" stroke-width="2.4" stroke-linecap="round" />
	<circle cx="120" cy="40" r="2.6" fill="#B3261E" />
	<g fill="#B3261E" stroke="#121010" stroke-width="1">
		<path d="M120 14 l3.4 -6 l-3.4 -6 l-3.4 6 Z" />
		<path d="M120 66 l3.4 6 l-3.4 6 l-3.4 -6 Z" />
	</g>
	<g fill="#F2EADF" stroke="#121010" stroke-width="0.8">
		<circle cx="108" cy="18" r="1.8" />
		<circle cx="132" cy="18" r="1.8" />
		<circle cx="108" cy="62" r="1.8" />
		<circle cx="132" cy="62" r="1.8" />
	</g>
</svg>
