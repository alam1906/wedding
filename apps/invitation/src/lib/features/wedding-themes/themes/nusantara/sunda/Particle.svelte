<script lang="ts">
	// A bamboo leaf drifting down from the groves; some fresh, some dried to gold.
	let { index }: { index: number } = $props();
	const tilt = $derived((index * 53) % 360);
	const dry = $derived(index % 3 === 2);
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<g transform={`rotate(${tilt})`}>
		<path
			d="M-11 0 C-6 -2.6 3 -3 11 0 C3 3 -6 2.6 -11 0 Z"
			fill={dry ? '#c9a35a' : index % 2 ? '#4f7a3a' : '#6f9a4e'}
		/>
		<path d="M-10 0 L10 0" stroke={dry ? '#9c7a3a' : '#2c5627'} stroke-width="0.6" />
	</g>
</svg>
