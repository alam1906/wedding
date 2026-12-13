<script lang="ts">
	// A glint of gold thread catching the morning light.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 37) % 90);
	const scale = $derived(0.7 + ((index * 3) % 4) * 0.1);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt}) scale(${scale})`}>
		<path
			d="M0 -11 C1 -3 3 -1 11 0 C3 1 1 3 0 11 C-1 3 -3 1 -11 0 C-3 -1 -1 -3 0 -11 Z"
			fill="#f3d27a"
		/>
		<circle r="2.2" fill="#fff8e2" />
	</g>
</svg>
