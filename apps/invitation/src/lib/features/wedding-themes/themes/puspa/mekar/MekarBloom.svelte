<script lang="ts">
	import { bloomGeometry, type BloomKind } from './shapes.js';

	type Props = {
		kind?: BloomKind;
		/** [outer petals, inner petals, centre, centre dots]. */
		colors: [string, string, string, string];
		seed?: number;
		/** When true the petals unfurl as the bloom scrolls into view (kit reveal); otherwise always open. */
		reveal?: boolean;
	};

	let { kind = 'dahlia', colors, seed = 1, reveal = true }: Props = $props();
	const geometry = $derived(bloomGeometry(kind, seed));
</script>

<div class="mekar-bloom" class:is-static={!reveal} data-reveal={reveal ? '' : undefined}>
	<svg viewBox="-120 -120 242 242" aria-hidden="true" focusable="false">
		{#each geometry.rings as ring, r (r)}
			<g class="shade">
				{#each ring as petal, i (i)}
					<path class="petal" d={petal.d} style="--a:{petal.angle}deg;--i:{i};--r:{r}" />
				{/each}
			</g>
			<g>
				{#each ring as petal, i (i)}
					<path
						class="petal"
						d={petal.d}
						fill={colors[petal.color]}
						style="--a:{petal.angle}deg;--i:{i};--r:{r}"
					/>
				{/each}
			</g>
		{/each}
		<g class="heart" style="--r:{geometry.rings.length}">
			<circle class="shade" r={geometry.center} />
			<circle r={geometry.center} fill={colors[2]} />
			{#each geometry.dots as dot, i (i)}
				<circle cx={dot.x} cy={dot.y} r={dot.r} fill={colors[3]} />
			{/each}
		</g>
	</svg>
</div>

<style>
	.mekar-bloom {
		width: 100%;
		aspect-ratio: 1;
	}
	svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.shade {
		fill: rgb(16 34 25 / 0.26);
		transform: translate(3.5px, 5px);
	}
	.petal {
		transform-box: view-box;
		transform-origin: 0 0;
		transform: rotate(var(--a));
		transition: transform 1.05s cubic-bezier(0.25, 1.45, 0.45, 1);
		transition-delay: calc(var(--r) * 110ms + var(--i) * 26ms);
	}
	.heart {
		transform-box: view-box;
		transform-origin: 0 0;
		transition: transform 0.8s cubic-bezier(0.3, 1.6, 0.5, 1) calc(var(--r) * 110ms + 140ms);
	}
	.mekar-bloom[data-reveal]:global(:not(.is-in)) .petal {
		transform: rotate(calc(var(--a) - 70deg)) scale(0.06);
	}
	.mekar-bloom[data-reveal]:global(:not(.is-in)) .heart {
		transform: scale(0);
	}
	@media (prefers-reduced-motion: reduce) {
		.petal,
		.heart {
			transition: none;
		}
		.mekar-bloom[data-reveal]:global(:not(.is-in)) .petal {
			transform: rotate(var(--a));
		}
		.mekar-bloom[data-reveal]:global(:not(.is-in)) .heart {
			transform: none;
		}
	}
</style>
