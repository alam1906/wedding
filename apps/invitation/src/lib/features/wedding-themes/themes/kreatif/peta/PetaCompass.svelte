<script lang="ts" module>
	const TICKS = Array.from({ length: 72 }, (_, index) => {
		const a = (index * Math.PI) / 36;
		const inner = index % 18 === 0 ? 78 : index % 2 === 0 ? 84 : 87;
		const s = Math.sin(a);
		const c = -Math.cos(a);
		return `M${(s * inner).toFixed(1)} ${(c * inner).toFixed(1)}L${(s * 91).toFixed(1)} ${(c * 91).toFixed(1)}`;
	}).join('');
	const LETTERS = [
		{ t: 'U', a: 0 },
		{ t: 'T', a: 90 },
		{ t: 'S', a: 180 },
		{ t: 'B', a: 270 }
	].map((item) => ({
		t: item.t,
		x: (Math.sin((item.a * Math.PI) / 180) * 104).toFixed(1),
		y: (-Math.cos((item.a * Math.PI) / 180) * 104 + 6).toFixed(1)
	}));
</script>

<script lang="ts">
	/**
	 * Engraved compass rose ("U T S B" = Utara, Timur, Selatan, Barat). Colours come from CSS:
	 * `color` for the ink, `--peta-compass-fill` / `--peta-compass-accent` for the halves and north tip.
	 */
	let { class: className = '', needle = false }: { class?: string; needle?: boolean } = $props();
</script>

<svg class="compass {className}" viewBox="-120 -120 240 240" aria-hidden="true" focusable="false">
	<circle r="91" class="ring" />
	<circle r="76" class="thin ring" />
	<path d={TICKS} class="ticks" />
	<circle r="58" class="dash ring" />
	<g class="rose" class:needle>
		{#each [45, 135, 225, 315] as angle (angle)}
			<g transform="rotate({angle})">
				<path d="M0 -56 L-8 -8 L0 0 Z" class="light" />
				<path d="M0 -56 L8 -8 L0 0 Z" class="tint" />
			</g>
		{/each}
		{#each [0, 90, 180, 270] as angle (angle)}
			<g transform="rotate({angle})">
				<path d="M0 -86 L-12 -12 L0 0 Z" class={angle === 0 ? 'north' : 'dark'} />
				<path d="M0 -86 L12 -12 L0 0 Z" class="light" />
			</g>
		{/each}
		<circle r="9" class="light" />
		<circle r="3.5" class="north" />
	</g>
	{#each LETTERS as letter (letter.t)}
		<text x={letter.x} y={letter.y} class:n={letter.t === 'U'}>{letter.t}</text>
	{/each}
</svg>

<style>
	.compass {
		display: block;
		overflow: visible;
		color: var(--peta-ink, #2b3a40);
	}
	.ring {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
	}
	.thin {
		stroke-width: 0.8;
	}
	.dash {
		stroke-width: 0.8;
		stroke-dasharray: 2 4;
	}
	.ticks {
		stroke: currentColor;
		stroke-width: 1;
	}
	.rose path,
	.rose circle {
		stroke: currentColor;
		stroke-width: 1;
		stroke-linejoin: round;
	}
	.dark {
		fill: currentColor;
	}
	.light {
		fill: var(--peta-compass-fill, #faf4e6);
	}
	.tint {
		fill: var(--peta-compass-tint, #2f6f7e);
	}
	.north {
		fill: var(--peta-compass-accent, #d9583b);
	}
	text {
		fill: currentColor;
		font-family: var(--peta-display, Georgia, serif);
		font-size: 19px;
		text-anchor: middle;
	}
	text.n {
		fill: var(--peta-compass-accent, #d9583b);
		font-size: 24px;
	}
	.needle {
		transform-origin: 0 0;
		animation: compass-settle 7s ease-in-out infinite;
	}
	@keyframes compass-settle {
		0%,
		100% {
			transform: rotate(-4deg);
		}
		50% {
			transform: rotate(5deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.needle {
			animation: none;
		}
	}
</style>
