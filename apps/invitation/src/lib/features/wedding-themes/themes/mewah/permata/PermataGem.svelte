<script lang="ts">
	import { brilliantCut, emeraldCut, toneAt, GEM_TONES, type GemTone } from './permata-geometry.js';

	type Props = {
		cut?: 'brilliant' | 'emerald';
		tone?: GemTone;
		/** Adds a twinkling star (composited CSS animation). */
		sparkle?: boolean;
		/** Static lighting only (for long lists, keeps repaints cheap). */
		still?: boolean;
	};

	let { cut = 'brilliant', tone = 'diamond', sparkle = false, still = false }: Props = $props();
	const uid = $props.id();
	const brilliant = brilliantCut(50);
	const emerald = emeraldCut(100, 124, 20, [9, 8, 7]);
	const stops = $derived(GEM_TONES[tone]);
</script>

<span class="pm-gem" class:is-emerald={cut === 'emerald'} class:is-still={still} aria-hidden="true">
	<svg
		viewBox={cut === 'brilliant' ? '-52 -52 104 104' : '-2 -2 104 128'}
		focusable="false"
		preserveAspectRatio="xMidYMid meet"
	>
		<defs>
			<radialGradient id="{uid}-table" cx="38%" cy="32%" r="80%">
				<stop offset="0" stop-color={stops[4]} />
				<stop offset="0.45" stop-color={stops[2]} />
				<stop offset="1" stop-color={stops[1]} />
			</radialGradient>
			<linearGradient id="{uid}-deep" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color={stops[1]} />
				<stop offset="1" stop-color={stops[0]} />
			</linearGradient>
			<linearGradient id="{uid}-fire" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#bfe6ff" />
				<stop offset="0.4" stop-color="#ffd9f0" />
				<stop offset="0.75" stop-color="#fff1c4" />
				<stop offset="1" stop-color="#c9f5e6" />
			</linearGradient>
		</defs>
		{#if cut === 'brilliant'}
			<circle r="50" fill="url(#{uid}-deep)" />
			{#each brilliant.facets as facet, index (index)}
				<polygon class="facet" points={facet.points} fill={toneAt(tone, facet.shade)} />
			{/each}
			<polygon class="facet" points={brilliant.table} fill="url(#{uid}-table)" />
			{#if !still}
				{#each brilliant.facets as facet, index (index)}
					<polygon class="hl" points={facet.points} style:--fa="{facet.angle}deg" />
					{#if index % 2 === 1}
						<polygon
							class="fire"
							points={facet.points}
							fill="url(#{uid}-fire)"
							style:--fa="{facet.angle}deg"
						/>
					{/if}
				{/each}
			{/if}
			<circle class="girdle" r="50" />
		{:else}
			<polygon points={emerald.outline} fill="url(#{uid}-deep)" />
			{#each emerald.facets as facet, index (index)}
				<polygon class="facet" points={facet.points} fill={toneAt(tone, facet.shade)} />
				{#if !still}
					<polygon class="hl" points={facet.points} style:--fa="{facet.angle}deg" />
				{/if}
			{/each}
			<polygon class="table" points={emerald.table} fill="url(#{uid}-deep)" />
			<polygon class="girdle" points={emerald.outline} />
		{/if}
	</svg>
	{#if sparkle}<span class="star"></span>{/if}
</span>

<style>
	.pm-gem {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		filter: drop-shadow(0 0.15em 0.25em rgb(10 2 6 / 0.55));
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.facet {
		stroke: rgb(255 255 255 / 0.22);
		stroke-width: 0.6;
		stroke-linejoin: round;
	}
	.girdle {
		fill: none;
		stroke: rgb(255 248 236 / 0.55);
		stroke-width: 1.2;
	}
	.table {
		opacity: 0.88;
		stroke: rgb(255 255 255 / 0.35);
		stroke-width: 0.8;
	}
	.hl {
		fill: #fff;
		/* Facets flare when the light direction (pointer / scroll) lines up with their normal. */
		opacity: calc(pow(max(0, cos(var(--light, -135deg) - var(--fa))), 8) * 0.8);
	}
	.fire {
		mix-blend-mode: screen;
		opacity: calc(pow(max(0, cos(var(--light, -135deg) * 2 + var(--fa))), 12) * 0.7);
	}
	.star {
		position: absolute;
		top: 8%;
		right: 6%;
		width: 46%;
		aspect-ratio: 1;
		pointer-events: none;
		background:
			linear-gradient(90deg, transparent 47%, #fff 50%, transparent 53%),
			linear-gradient(0deg, transparent 47%, #fff 50%, transparent 53%);
		mask: radial-gradient(circle, #000 0 18%, transparent 62%);
		opacity: 0;
		animation: pm-twinkle 4.8s ease-in-out infinite;
		animation-delay: var(--twinkle-delay, 0s);
	}
	@keyframes pm-twinkle {
		0%,
		62%,
		100% {
			opacity: 0;
			transform: scale(0.2) rotate(0deg);
		}
		72% {
			opacity: 1;
			transform: scale(1) rotate(45deg);
		}
		84% {
			opacity: 0;
			transform: scale(0.35) rotate(90deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.star {
			animation: none;
		}
	}
</style>
