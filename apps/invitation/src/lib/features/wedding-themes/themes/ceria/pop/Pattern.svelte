<script lang="ts">
	// Candy-stripe ribbon with a scalloped, polka-dotted frosting edge.
	const uid = $props.id();
	const stripes = [0, 16, 32, 48, 64, 80, 96].map((x, i) => ({
		x,
		c: ['#FF8FB8', '#FFE066', '#8BE3C9', '#8FD3FF', '#C3A6FF'][i % 5]
	}));
	const scallops = [8, 24, 40, 56, 72];
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-candy`} width="80" height="34" patternUnits="userSpaceOnUse">
			<rect width="80" height="22" fill="#fff" />
			{#each stripes as s (s.x)}
				<path d={`M${s.x} 0 h9 l-13 22 h-9 Z`} fill={s.c} />
			{/each}
			<rect y="2.5" width="80" height="3.5" fill="#fff" opacity="0.45" />
			{#each scallops as x (x)}
				<circle cx={x} cy="24.5" r="8" fill="#3A2340" opacity="0.1" />
			{/each}
			<rect y="18" width="80" height="5" fill="#FF8FB8" />
			{#each scallops as x (x)}
				<circle cx={x} cy="22.5" r="8" fill="#FF8FB8" />
				<circle cx={x} cy="24" r="2.3" fill="#fff" />
				<circle cx={x - 3.6} cy="19.4" r="1.6" fill="#fff" opacity="0.6" />
			{/each}
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-candy)`} />
</svg>
