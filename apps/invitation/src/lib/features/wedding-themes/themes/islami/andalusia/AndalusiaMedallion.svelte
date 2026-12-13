<script lang="ts">
	import { KHATAM, circle, lobed, star, starPolygon } from './geometry.js';

	type Props = {
		/** Line colour and accent (dots / heart). */
		ink?: string;
		accent?: string;
		size?: string;
		class?: string;
	};

	let {
		ink = '#F6EAD3',
		accent = '#D7A23F',
		size = '9rem',
		class: className = ''
	}: Props = $props();

	const C = 100;
	// Drawn one stroke after another (pathLength = 1, dash offset 1 → 0) once the medallion scrolls into view.
	const STROKES = [
		{ d: circle(C, C, 96), width: 1.1 },
		{ d: lobed(C, C, 88, 16, 0.25), width: 1 },
		{ d: starPolygon(C, C, 84, 8, 3, -Math.PI / 2), width: 1.3 },
		{ d: starPolygon(C, C, 84, 8, 2, -Math.PI / 2 + Math.PI / 8), width: 1 },
		{ d: circle(C, C, 50), width: 1 },
		{ d: star(C, C, 44, 44 * KHATAM, 8, -Math.PI / 2), width: 1.2 },
		{ d: starPolygon(C, C, 30, 8, 3, -Math.PI / 2 + Math.PI / 8), width: 1 },
		{ d: circle(C, C, 12), width: 1 }
	];
	const DOTS = Array.from({ length: 8 }, (_, i) => {
		const a = -Math.PI / 2 + (i * Math.PI) / 4;
		return { x: C + 92 * Math.cos(a), y: C + 92 * Math.sin(a) };
	});
</script>

<div class={['an-medallion', className]} style:--size={size} data-reveal>
	<svg viewBox="0 0 200 200" aria-hidden="true" focusable="false">
		{#each STROKES as stroke, index (index)}
			<path
				class="an-stroke"
				d={stroke.d}
				pathLength="1"
				fill="none"
				stroke={ink}
				stroke-width={stroke.width}
				stroke-linejoin="round"
				style:--i={index}
			/>
		{/each}
		<path class="an-medallion-heart" d={star(C, C, 9, 9 * KHATAM)} fill={accent} />
		{#each DOTS as dot, index (index)}
			<circle
				class="an-medallion-dot"
				cx={dot.x}
				cy={dot.y}
				r="2.6"
				fill={accent}
				style:--i={index}
			/>
		{/each}
	</svg>
</div>

<style>
	.an-medallion {
		width: var(--size);
		aspect-ratio: 1;
		margin-inline: auto;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.an-stroke {
		stroke-dasharray: 1 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 1.5s cubic-bezier(0.55, 0.05, 0.25, 1)
			calc(var(--i) * 0.22s + 0.1s);
	}
	.an-medallion-heart,
	.an-medallion-dot {
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
		transform: scale(0.4);
		transition:
			opacity 0.6s ease,
			transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.an-medallion-heart {
		transition-delay: 1.9s;
	}
	.an-medallion-dot {
		transition-delay: calc(1.6s + var(--i) * 0.06s);
	}
	.an-medallion:global(.is-in) .an-stroke {
		stroke-dashoffset: 0;
	}
	.an-medallion:global(.is-in) .an-medallion-heart,
	.an-medallion:global(.is-in) .an-medallion-dot {
		opacity: 1;
		transform: none;
	}
	@media (prefers-reduced-motion: reduce) {
		.an-stroke {
			stroke-dashoffset: 0;
			transition: none;
		}
		.an-medallion-heart,
		.an-medallion-dot {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}
</style>
