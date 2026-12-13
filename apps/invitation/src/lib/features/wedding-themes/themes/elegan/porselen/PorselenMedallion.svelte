<script lang="ts" module>
	import { foliateRim, lappetRing } from './painting.js';

	const RIM = foliateRim(499, 20, 0.035);
	const GLAZE = foliateRim(482, 20, 0.035);
	const LAPPETS = lappetRing(344, 452, 20);
</script>

<script lang="ts">
	import PorselenInk from './PorselenInk.svelte';

	/** A foliate (lobed) porcelain dish with a gilded edge and a lotus-lappet border, framing a portrait. */
	let {
		photo = '',
		alt = '',
		initial = ''
	}: { photo?: string | null; alt?: string; initial?: string } = $props();
	const uid = $props.id();
</script>

<div class="po-medal">
	<svg class="po-medal-art" viewBox="-500 -500 1000 1000" aria-hidden="true" focusable="false">
		<defs>
			<linearGradient id="{uid}-gold" x1="0.1" y1="0" x2="0.9" y2="1">
				<stop offset="0" stop-color="#F1E3B9" />
				<stop offset="0.25" stop-color="#CFAF6E" />
				<stop offset="0.5" stop-color="#9C7A3E" />
				<stop offset="0.66" stop-color="#E7D29C" />
				<stop offset="1" stop-color="#8A6A30" />
			</linearGradient>
			<radialGradient id="{uid}-glaze" cx="0.5" cy="0.5" r="0.5">
				<stop offset="0" stop-color="#FFFFFF" />
				<stop offset="0.66" stop-color="#FFFFFF" />
				<stop offset="0.7" stop-color="#E8EDF5" />
				<stop offset="0.75" stop-color="#FFFFFF" />
				<stop offset="1" stop-color="#E6EBF4" />
			</radialGradient>
		</defs>
		<path d={RIM} fill="url(#{uid}-gold)" />
		<path d={GLAZE} fill="url(#{uid}-glaze)" />
		<g style="--po-line: 2.6px">
			<PorselenInk layers={LAPPETS} />
		</g>
		<circle r="466" fill="none" class="po-medal-rule" stroke-width="2" />
		<circle r="334" fill="none" class="po-medal-rule" stroke-width="5" />
		<circle r="322" fill="none" stroke="url(#{uid}-gold)" stroke-width="4" />
	</svg>
	<div class="po-medal-well">
		{#if photo}
			<img src={photo} {alt} loading="lazy" decoding="async" width="480" height="480" />
		{:else}
			<span class="po-medal-initial" aria-hidden="true">{initial}</span>
		{/if}
	</div>
</div>

<style>
	.po-medal {
		position: relative;
		aspect-ratio: 1;
		width: 100%;
		container-type: inline-size;
		filter: drop-shadow(0 14px 22px rgba(28, 42, 74, 0.18));
	}
	.po-medal-art {
		display: block;
		width: 100%;
		height: 100%;
	}
	.po-medal-rule {
		stroke: var(--po-cobalt, #1f3f8c);
	}
	.po-medal-well {
		position: absolute;
		inset: 18.2%;
		border-radius: 50%;
		overflow: hidden;
		display: grid;
		place-items: center;
		background: radial-gradient(circle at 40% 35%, #ffffff, #eef2f9);
	}
	.po-medal-well img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 1.2s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.po-medal:hover .po-medal-well img {
		scale: 1.04;
	}
	.po-medal-initial {
		font-family: 'Porselen Caslon Display', Georgia, serif;
		font-size: 30cqi;
		line-height: 1;
		color: var(--po-cobalt, #1f3f8c);
		translate: 0 4%;
	}
	@media (prefers-reduced-motion: reduce) {
		.po-medal-well img {
			transition: none;
		}
	}
</style>
