<script lang="ts">
	/** Small Art Deco fan crowned on a stepped base — used above section headings. */
	let { className = '' }: { className?: string } = $props();
	const arcs = [44, 34, 24];
	const lines = Array.from({ length: 11 }, (_, i) => {
		const angle = Math.PI + (Math.PI * (i + 1)) / 12;
		return {
			x1: 60 + Math.cos(angle) * 12,
			y1: 52 + Math.sin(angle) * 12,
			x2: 60 + Math.cos(angle) * 44,
			y2: 52 + Math.sin(angle) * 44
		};
	});
</script>

<svg class="deco-fan {className}" viewBox="0 0 120 64" aria-hidden="true" focusable="false">
	<g fill="none" stroke="currentColor" stroke-width="1">
		{#each arcs as r (r)}
			<path d="M{60 - r} 52A{r} {r} 0 0 1 {60 + r} 52" />
		{/each}
		{#each lines as line, index (index)}
			<line
				x1={line.x1.toFixed(2)}
				y1={line.y1.toFixed(2)}
				x2={line.x2.toFixed(2)}
				y2={line.y2.toFixed(2)}
				stroke-width="0.7"
			/>
		{/each}
		<path d="M4 52H116M14 56H106M26 60H94" />
	</g>
	<path d="M60 40 66 52H54Z" fill="currentColor" />
</svg>

<style>
	.deco-fan {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
</style>
