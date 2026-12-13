<script lang="ts">
	// Melati (jasmine) blossom from the bride's ronce.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 47) % 360);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		{#each [0, 72, 144, 216, 288] as angle (angle)}
			<ellipse
				cx="0"
				cy="-5.6"
				rx="3.4"
				ry="5.4"
				fill="#fffdf6"
				stroke="#e9dcc0"
				stroke-width="0.6"
				transform={`rotate(${angle})`}
			/>
		{/each}
		<circle r="2.4" fill="#efdca2" />
	</g>
</svg>
