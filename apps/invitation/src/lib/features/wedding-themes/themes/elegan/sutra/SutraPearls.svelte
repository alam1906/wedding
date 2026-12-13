<svelte:options namespace="svg" />

<script lang="ts">
	import type { Bead } from './geometry.js';

	// Renders a set of nacre pearls inside a parent <svg>. Each instance owns its gradients.
	let {
		beads,
		shimmer = false,
		shadow = true,
		tone = 'pearl'
	}: {
		beads: Bead[];
		/** A slow glint that travels along the strand. */
		shimmer?: boolean;
		shadow?: boolean;
		tone?: 'pearl' | 'blush';
	} = $props();

	const uid = $props.id();
</script>

<defs>
	<radialGradient id="{uid}-body" cx="0.42" cy="0.4" r="0.66" fx="0.32" fy="0.27">
		<stop offset="0" stop-color="#ffffff" />
		<stop offset="0.2" stop-color={tone === 'blush' ? '#fff5f3' : '#fffaf8'} />
		<stop offset="0.56" stop-color={tone === 'blush' ? '#ecd8d6' : '#ece2e1'} />
		<stop offset="0.84" stop-color={tone === 'blush' ? '#c9a9ad' : '#c7b7bb'} />
		<stop offset="1" stop-color={tone === 'blush' ? '#9f7f8b' : '#998893'} />
	</radialGradient>
	<radialGradient id="{uid}-nacre" cx="0.5" cy="0.5" r="0.5">
		<stop offset="0.62" stop-color="#ffffff" stop-opacity="0" />
		<stop offset="0.86" stop-color="#d7ebe6" stop-opacity="0.32" />
		<stop offset="1" stop-color="#f3c9d8" stop-opacity="0.45" />
	</radialGradient>
	<radialGradient id="{uid}-drop" cx="0.5" cy="0.5" r="0.5">
		<stop offset="0" stop-color="#3d2b33" stop-opacity="0.3" />
		<stop offset="1" stop-color="#3d2b33" stop-opacity="0" />
	</radialGradient>
</defs>

{#if shadow}
	<g class="sp-drops">
		{#each beads as bead (bead.i)}
			<ellipse
				style="--i:{bead.i}"
				cx={bead.x + bead.r * 0.18}
				cy={bead.y + bead.r * 0.62}
				rx={bead.r * 1.25}
				ry={bead.r * 0.9}
				fill="url(#{uid}-drop)"
			/>
		{/each}
	</g>
{/if}
{#each beads as bead (bead.i)}
	<g class="sp-pearl" style="--i:{bead.i};--s:{bead.s.toFixed(3)}">
		<circle cx={bead.x} cy={bead.y} r={bead.r} fill="url(#{uid}-body)" />
		<circle cx={bead.x} cy={bead.y} r={bead.r} fill="url(#{uid}-nacre)" />
		<circle
			class:sp-glint={shimmer}
			cx={bead.x - bead.r * 0.34}
			cy={bead.y - bead.r * 0.38}
			r={bead.r * 0.24}
			fill="#ffffff"
			opacity="0.85"
		/>
	</g>
{/each}

<style>
	.sp-glint {
		animation: sp-glint 7.5s ease-in-out infinite;
		animation-delay: calc(var(--i) * 80ms);
	}
	@keyframes sp-glint {
		0%,
		100% {
			opacity: 0.6;
		}
		5% {
			opacity: 1;
		}
		10% {
			opacity: 0.6;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.sp-glint {
			animation: none;
		}
	}
</style>
