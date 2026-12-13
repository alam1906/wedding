<script lang="ts">
	// A tiny gold sparkle drifting through the twilight.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 23) % 45);
	const pale = $derived(index % 3 === 0);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt}) scale(0.7)`}>
		<path
			d="M0 -11 C1.4 -3 3 -1.4 11 0 C3 1.4 1.4 3 0 11 C-1.4 3 -3 1.4 -11 0 C-3 -1.4 -1.4 -3 0 -11 Z"
			fill={pale ? '#f4f1ea' : '#e2bd68'}
		/>
		<circle r="1.8" fill="#fff6dc" />
	</g>
</svg>
