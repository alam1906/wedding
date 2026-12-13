<script lang="ts">
	import { brilliantProfile, toneAt } from './permata-geometry.js';

	type Props = { cushion?: boolean };
	let { cushion = true }: Props = $props();
	const uid = $props.id();
	const stone = brilliantProfile(22);
</script>

<span class="pm-ring" aria-hidden="true">
	<svg viewBox="0 0 200 220" focusable="false">
		<defs>
			<linearGradient id="{uid}-gold" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#8f6a39" />
				<stop offset="0.22" stop-color="#e3c79a" />
				<stop offset="0.36" stop-color="#fff4dc" />
				<stop offset="0.52" stop-color="#c39c62" />
				<stop offset="0.7" stop-color="#f3ddb4" />
				<stop offset="1" stop-color="#7a5a33" />
			</linearGradient>
			<linearGradient id="{uid}-gold-back" x1="1" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#5e4423" />
				<stop offset="0.5" stop-color="#a7834f" />
				<stop offset="1" stop-color="#4a3418" />
			</linearGradient>
			<radialGradient id="{uid}-velvet" cx="50%" cy="38%" r="70%">
				<stop offset="0" stop-color="#3c0f1f" />
				<stop offset="0.6" stop-color="#561a2e" />
				<stop offset="0.9" stop-color="#8a3c53" />
				<stop offset="1" stop-color="#4a1527" />
			</radialGradient>
			<linearGradient id="{uid}-lip" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#7f3549" />
				<stop offset="0.18" stop-color="#561a2e" />
				<stop offset="1" stop-color="#2a0912" />
			</linearGradient>
			<radialGradient id="{uid}-halo">
				<stop offset="0" stop-color="#fff8ea" stop-opacity="0.9" />
				<stop offset="0.35" stop-color="#e3c79a" stop-opacity="0.25" />
				<stop offset="1" stop-color="#e3c79a" stop-opacity="0" />
			</radialGradient>
		</defs>

		<circle class="halo" cx="100" cy="44" r="56" fill="url(#{uid}-halo)" />

		{#if cushion}
			<path
				d="M20 152C20 130 52 124 100 124S180 130 180 152L184 186C184 204 150 210 100 210S16 204 16 186Z"
				fill="url(#{uid}-velvet)"
			/>
			<path d="M56 152Q100 166 144 152" stroke="#14040a" stroke-width="5" fill="none" />
		{/if}

		<!-- band: back rim, then the front face -->
		<path
			fill-rule="evenodd"
			fill="url(#{uid}-gold-back)"
			d="M146 114a41 46 0 1 1-82 0a41 46 0 1 1 82 0ZM137 114a32 37 0 1 0-64 0a32 37 0 1 0 64 0Z"
		/>
		<path
			fill-rule="evenodd"
			fill="url(#{uid}-gold)"
			d="M141 114a41 46 0 1 1-82 0a41 46 0 1 1 82 0ZM132 114a32 37 0 1 0-64 0a32 37 0 1 0 64 0Z"
		/>
		<path
			d="M66 96a36 42 0 0 1 22-22"
			stroke="#fffaf0"
			stroke-width="2"
			fill="none"
			opacity="0.7"
		/>

		<!-- basket + stone -->
		<path d="M88 70L92 56H108L112 70Z" fill="url(#{uid}-gold)" />
		<g transform="translate(100 44)">
			{#each stone.facets as facet, index (index)}
				<polygon class="facet" points={facet.points} fill={toneAt('diamond', facet.shade)} />
				<polygon class="hl" points={facet.points} style:--fa="{facet.angle}deg" />
			{/each}
			<polygon class="edge" points={stone.outline} />
		</g>
		<g stroke="url(#{uid}-gold)" stroke-width="3" stroke-linecap="round">
			<path d="M80 45L88 58" />
			<path d="M120 45L112 58" />
			<path d="M93 44L95 58" />
			<path d="M107 44L105 58" />
		</g>

		{#if cushion}
			<path
				d="M16 162C30 157 46 153 56 152Q100 166 144 152C154 153 170 157 184 162L184 186C184 204 150 210 100 210S16 204 16 186Z"
				fill="url(#{uid}-lip)"
			/>
			<path
				d="M24 196C50 206 150 206 176 196"
				stroke="#e3c79a"
				stroke-opacity="0.4"
				stroke-width="1"
				fill="none"
			/>
		{/if}
	</svg>
	<span class="flare"></span>
</span>

<style>
	.pm-ring {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 200 / 220;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.facet {
		stroke: rgb(255 255 255 / 0.5);
		stroke-width: 0.5;
		stroke-linejoin: round;
	}
	.edge {
		fill: none;
		stroke: #fff;
		stroke-opacity: 0.75;
		stroke-width: 0.8;
		stroke-linejoin: round;
	}
	.hl {
		fill: #fff;
		opacity: calc(pow(max(0, cos(var(--light, -135deg) - var(--fa))), 6) * 0.85);
	}
	.halo {
		opacity: 0.85;
	}
	.flare {
		position: absolute;
		left: 50%;
		top: 15.5%;
		width: 44%;
		aspect-ratio: 1;
		translate: -50% -50%;
		pointer-events: none;
		background:
			linear-gradient(90deg, transparent 48.5%, #fff 50%, transparent 51.5%),
			linear-gradient(0deg, transparent 48.5%, #fff 50%, transparent 51.5%);
		mask: radial-gradient(circle, #000 0 12%, transparent 60%);
		animation: pm-flare 5.6s ease-in-out infinite;
	}
	@keyframes pm-flare {
		0%,
		55%,
		100% {
			opacity: 0;
			transform: scale(0.3) rotate(0deg);
		}
		66% {
			opacity: 1;
			transform: scale(1) rotate(20deg);
		}
		80% {
			opacity: 0;
			transform: scale(0.5) rotate(45deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.flare {
			animation: none;
			opacity: 0.6;
		}
	}
</style>
