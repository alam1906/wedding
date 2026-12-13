<script lang="ts">
	// A drifting eye of a peacock feather from the dadak merak.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 53) % 360);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		<path d="M0 12 L0 7" stroke="#b79a52" stroke-width="0.8" />
		<ellipse
			rx="7.4"
			ry="10"
			fill="#3b6a3c"
			stroke="#7f9a4a"
			stroke-width="1.6"
			stroke-dasharray="0.6 1"
		/>
		<ellipse cy="1" rx="5.6" ry="7.4" fill="#d9a441" />
		<ellipse cy="1.7" rx="4.4" ry="5.8" fill="#12504f" />
		<ellipse cy="2.3" rx="3.3" ry="4.4" fill="#2c7da0" />
		<ellipse cy="3" rx="1.8" ry="2.6" fill="#0c1a30" />
	</g>
</svg>
