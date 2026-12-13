<svelte:options namespace="svg" />

<script lang="ts">
	// Draws a closed outline as concentric inward bands, from tones[0] at the edge to the core.
	// `band` is the band width in output units; `rim` adds an outline of that width outside.
	let {
		d,
		tones,
		band,
		x = 0,
		y = 0,
		s = 1,
		flip = false,
		rim = 0,
		rimColor = '#d3a84e'
	}: {
		d: string;
		tones: string[];
		band: number;
		x?: number;
		y?: number;
		s?: number;
		flip?: boolean;
		rim?: number;
		rimColor?: string;
	} = $props();
	const uid = $props.id();
	const widths = $derived(
		tones
			.slice(0, -1)
			.map((tone, k) => ({ tone, width: ((k + 1) * band * 2) / s }))
			.reverse()
	);
</script>

<g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
	<clipPath id={`${uid}-clip`}><path {d} /></clipPath>
	{#if rim}
		<path {d} fill="none" stroke={rimColor} stroke-width={(rim * 2) / s} stroke-linejoin="round" />
	{/if}
	<g clip-path={`url(#${uid}-clip)`}>
		<path {d} fill={tones[tones.length - 1]} />
		{#each widths as layer, i (i)}
			<path
				{d}
				fill="none"
				stroke={layer.tone}
				stroke-width={layer.width}
				stroke-linejoin="round"
			/>
		{/each}
	</g>
</g>
