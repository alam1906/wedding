<script lang="ts">
	// A rhinoceros hornbill tail feather: white with a broad black band, as worn in a Dayak headdress.
	let { index }: { index: number } = $props();
	const uid = $props.id();
	const tilt = $derived(((index * 53) % 120) - 60);
	const vane = 'M0 -11.5 C4.6 -6.5 5 3.5 1.5 11 L-1.5 11 C-5 3.5 -4.6 -6.5 0 -11.5 Z';
</script>

<svg viewBox="-12 -12 24 24" aria-hidden="true">
	<defs>
		<clipPath id={`${uid}-vane`}><path d={vane} /></clipPath>
	</defs>
	<g transform={`rotate(${tilt})`}>
		<path d={vane} fill="#fbf6ec" />
		<g clip-path={`url(#${uid}-vane)`}>
			<rect x="-6" y="-1.6" width="12" height="4.6" fill="#1d1816" />
			<path
				d="M0 -8 L-4 -5 M0 -8 L4 -5 M0 -4 L-4.4 -1 M0 -4 L4.4 -1 M0 5 L-3.6 8 M0 5 L3.6 8"
				stroke="#d9cfbf"
				stroke-width="0.6"
			/>
		</g>
		<path d={vane} fill="none" stroke="#c9bca6" stroke-width="0.5" />
		<path d="M0 11.5 L0 -10" stroke="#a89a86" stroke-width="0.6" />
	</g>
</svg>
