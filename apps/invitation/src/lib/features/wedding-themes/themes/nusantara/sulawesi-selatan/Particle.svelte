<script lang="ts">
	// A golden glint, like sunlight caught on the evening sea.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 29) % 45);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt}) scale(0.72)`} opacity="0.85">
		<path
			d="M0 -11 C0.9 -2.2 2.2 -0.9 11 0 C2.2 0.9 0.9 2.2 0 11 C-0.9 2.2 -2.2 0.9 -11 0 C-2.2 -0.9 -0.9 -2.2 0 -11 Z"
			fill="#f2c45e"
		/>
		<circle r="2.2" fill="#fff6d8" />
	</g>
</svg>
