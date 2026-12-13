<script lang="ts">
	import { MEKAR } from './palette.js';
	import { petalPath, rng, type PetalShape } from './shapes.js';

	/** The opening flourish: the bud unfurls into a screen-filling bloom, then the petals fly outward. */
	type Props = { x: number; y: number };
	let { x, y }: Props = $props();

	const width = window.innerWidth;
	const height = window.innerHeight;
	const radius = $derived(
		Math.max(
			Math.hypot(x, y),
			Math.hypot(width - x, y),
			Math.hypot(x, height - y),
			Math.hypot(width - x, height - y)
		) * 1.12
	);

	const random = rng(77);
	const RINGS: {
		count: number;
		shape: PetalShape;
		width: number;
		length: number;
		colors: string[];
		offset: number;
	}[] = [
		{
			count: 9,
			shape: 'broad',
			width: 44,
			length: 100,
			colors: [MEKAR.coral, MEKAR.fuchsia, MEKAR.blush],
			offset: 0
		},
		{
			count: 8,
			shape: 'round',
			width: 30,
			length: 74,
			colors: [MEKAR.marigold, MEKAR.rose, MEKAR.coral, MEKAR.blush],
			offset: 0.5
		},
		{
			count: 7,
			shape: 'broad',
			width: 26,
			length: 44,
			colors: [MEKAR.fuchsia, MEKAR.blush],
			offset: 0.2
		}
	];
	const rings = RINGS.map((ring, r) =>
		Array.from({ length: ring.count }, (_, i) => ({
			a: Math.round(((i + ring.offset) * 360) / ring.count + r * 13),
			d: petalPath(ring.shape, ring.length, ring.width, random),
			color: ring.colors[i % ring.colors.length],
			delay: r * 70 + i * 12
		}))
	);
</script>

<div
	class="burst"
	aria-hidden="true"
	style="--x:{x}px;--y:{y}px;--k:{radius / 100};--size:{radius * 2}px"
>
	<span class="field"></span>
	<svg viewBox="0 0 {width} {height}" preserveAspectRatio="none" focusable="false">
		{#each rings as ring, r (r)}
			<g class="shade">
				{#each ring as petal, i (i)}
					<path class="p" d={petal.d} style="--a:{petal.a}deg;--d:{petal.delay}ms" />
				{/each}
			</g>
			<g>
				{#each ring as petal, i (i)}
					<path
						class="p"
						d={petal.d}
						fill={petal.color}
						style="--a:{petal.a}deg;--d:{petal.delay}ms"
					/>
				{/each}
			</g>
		{/each}
		<g class="heart">
			<circle r="15" fill={MEKAR.marigold} />
			{#each [0, 1, 2, 3, 4, 5, 6] as dot (dot)}
				<circle
					cx={Math.cos((dot / 7) * Math.PI * 2) * 8.5}
					cy={Math.sin((dot / 7) * Math.PI * 2) * 8.5}
					r="2"
					fill={MEKAR.green}
				/>
			{/each}
		</g>
	</svg>
</div>

<style>
	.burst {
		position: fixed;
		inset: 0;
		z-index: 60;
		pointer-events: none;
		overflow: hidden;
	}
	.field {
		position: absolute;
		left: calc(var(--x) - var(--size) / 2);
		top: calc(var(--y) - var(--size) / 2);
		width: var(--size);
		height: var(--size);
		border-radius: 50%;
		background: var(--m-blush);
		animation: field 1.4s linear both;
		will-change: transform, opacity;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.shade {
		fill: rgb(60 12 20 / 0.28);
		transform: translate(7px, 10px);
	}
	.p {
		transform-box: view-box;
		transform-origin: 0 0;
		animation: petal 1.4s both;
		animation-delay: var(--d);
	}
	.heart {
		transform-box: view-box;
		transform-origin: 0 0;
		animation: heart 1.4s both;
	}
	@keyframes petal {
		0% {
			transform: translate(var(--x), var(--y)) rotate(calc(var(--a) - 90deg))
				scale(calc(var(--k) * 0.04));
			animation-timing-function: cubic-bezier(0.15, 0.7, 0.3, 1);
		}
		44% {
			transform: translate(var(--x), var(--y)) rotate(var(--a)) scale(var(--k));
		}
		56% {
			transform: translate(var(--x), var(--y)) rotate(calc(var(--a) + 4deg)) scale(var(--k));
			animation-timing-function: cubic-bezier(0.55, 0, 0.75, 0.4);
		}
		100% {
			transform: translate(var(--x), var(--y)) rotate(calc(var(--a) + 34deg))
				scale(calc(var(--k) * 1.25)) translateY(-120px);
		}
	}
	@keyframes heart {
		0%,
		12% {
			transform: translate(var(--x), var(--y)) scale(0);
			animation-timing-function: cubic-bezier(0.3, 1.6, 0.5, 1);
		}
		40%,
		56% {
			transform: translate(var(--x), var(--y)) scale(calc(var(--k) * 1));
			animation-timing-function: cubic-bezier(0.6, 0, 0.8, 0.3);
		}
		74%,
		100% {
			transform: translate(var(--x), var(--y)) scale(0) rotate(90deg);
		}
	}
	@keyframes field {
		0% {
			transform: scale(0.02);
			opacity: 1;
			animation-timing-function: cubic-bezier(0.2, 0.7, 0.3, 1);
		}
		40% {
			transform: scale(1);
			opacity: 1;
		}
		56% {
			opacity: 1;
		}
		72%,
		100% {
			transform: scale(1);
			opacity: 0;
		}
	}
</style>
