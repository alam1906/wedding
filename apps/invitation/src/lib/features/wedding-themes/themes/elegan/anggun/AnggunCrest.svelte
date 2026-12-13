<script lang="ts">
	import { laurelWreath } from './botanical.js';

	type Props = {
		/** Groom initial. */
		first: string;
		/** Bride initial. */
		second: string;
		/** Render the slow foil sheen (omit for reduced motion). */
		sheen?: boolean;
		/** Seconds before the first sheen sweep. */
		sheenDelay?: number;
		class?: string;
	};

	let { first, second, sheen = true, sheenDelay = 1.6, class: className = '' }: Props = $props();
	const uid = $props.id();
	const wreath = laurelWreath(120, 120, 94);
</script>

<svg
	class="ag-crest {className}"
	viewBox="0 0 240 240"
	role="img"
	aria-label={`Monogram ${first} dan ${second}`}
>
	<defs>
		<linearGradient
			id="{uid}-foil"
			gradientUnits="userSpaceOnUse"
			x1="20"
			y1="10"
			x2="220"
			y2="230"
		>
			<stop offset="0" stop-color="#7d6139" />
			<stop offset="0.22" stop-color="#a8875a" />
			<stop offset="0.42" stop-color="#d9c29a" />
			<stop offset="0.55" stop-color="#a8875a" />
			<stop offset="0.78" stop-color="#86683d" />
			<stop offset="1" stop-color="#b8996a" />
		</linearGradient>
		<linearGradient id="{uid}-sheen" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="120" y2="60">
			<stop offset="0.3" stop-color="#fff7e6" stop-opacity="0" />
			<stop offset="0.5" stop-color="#fff7e6" stop-opacity="0.95" />
			<stop offset="0.7" stop-color="#fff7e6" stop-opacity="0" />
			<animateTransform
				attributeName="gradientTransform"
				type="translate"
				values="-160 -80; 260 130; 260 130"
				keyTimes="0; 0.24; 1"
				dur="10s"
				begin="{sheenDelay}s"
				repeatCount="indefinite"
			/>
		</linearGradient>
		<g id="{uid}-art">
			<circle cx="120" cy="120" r="70" fill="none" stroke-width="0.8" />
			<circle
				cx="120"
				cy="120"
				r="74.5"
				fill="none"
				stroke-width="1.1"
				stroke-dasharray="0.1 4.2"
				stroke-linecap="round"
			/>
			<path d={wreath.lines} fill="none" stroke-width="1.3" stroke-linejoin="round" />
			<path d={wreath.hatch} fill="none" stroke-width="0.75" stroke-linecap="round" />
			{#each wreath.berries as [cx, cy, r], index (index)}
				<circle {cx} {cy} {r} fill="none" stroke-width="0.9" />
			{/each}
			<path d="M120 17l3.2 4.6-3.2 4.6-3.2-4.6z" stroke="none" />
			<text
				x="120"
				y="139"
				text-anchor="middle"
				stroke="none"
				font-family="'Anggun Cormorant', 'Cormorant Garamond', Georgia, serif"
				font-style="italic"
				font-weight="400"
				font-size="62"
				letter-spacing="-1"
				>{first}<tspan font-weight="300" font-size="30" dx="3" dy="-16">&amp;</tspan><tspan
					dx="2"
					dy="16">{second}</tspan
				></text
			>
		</g>
	</defs>
	<use href="#{uid}-art" stroke="url(#{uid}-foil)" fill="url(#{uid}-foil)" />
	{#if sheen}
		<use
			href="#{uid}-art"
			stroke="url(#{uid}-sheen)"
			fill="url(#{uid}-sheen)"
			class="ag-crest__sheen"
		/>
	{/if}
</svg>

<style>
	.ag-crest {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.ag-crest__sheen {
		mix-blend-mode: screen;
	}
</style>
