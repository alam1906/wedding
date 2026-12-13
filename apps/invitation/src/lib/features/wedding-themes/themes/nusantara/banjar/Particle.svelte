<script lang="ts">
	// Cempaka and melati blossoms from the kembang barenteng strung for a Banjar wedding.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 41) % 360);
	const cempaka = $derived(index % 2 === 0);
	const petals = $derived(cempaka ? [0, 60, 120, 180, 240, 300] : [0, 72, 144, 216, 288]);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		{#each petals as angle (angle)}
			<ellipse
				cx="0"
				cy={cempaka ? -5.4 : -5}
				rx={cempaka ? 1.9 : 3.2}
				ry={cempaka ? 5.6 : 5}
				fill={cempaka ? '#f7d977' : '#fffaf0'}
				stroke={cempaka ? '#d9a514' : '#eadcc0'}
				stroke-width="0.5"
				transform={`rotate(${angle})`}
			/>
		{/each}
		<circle r="2.2" fill={cempaka ? '#e2b007' : '#f1d98e'} />
	</g>
</svg>
