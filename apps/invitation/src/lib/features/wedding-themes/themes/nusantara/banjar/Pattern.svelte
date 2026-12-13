<script lang="ts">
	// Sasirangan band: tie-dyed gigi haruan (fish teeth) over an ombak (wave), with the soft bleeding
	// edges of resist dyeing and the white dots left by the stitching.
	const uid = $props.id();
	const teeth = [0, 10, 20, 30];
	const toothLine = 'M0 24 L5 12 L10 24 L15 12 L20 24 L25 12 L30 24 L35 12 L40 24';
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-tooth`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f7e08a" />
			<stop offset="0.55" stop-color="#e2b007" />
			<stop offset="1" stop-color="#c98f06" />
		</linearGradient>
		<linearGradient id={`${uid}-green`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#1f6b4a" stop-opacity="0" />
			<stop offset="0.35" stop-color="#1f6b4a" />
			<stop offset="0.8" stop-color="#1f6b4a" />
			<stop offset="1" stop-color="#1f6b4a" stop-opacity="0.2" />
		</linearGradient>
		<pattern id={`${uid}-band`} width="40" height="34" patternUnits="userSpaceOnUse">
			<rect width="40" height="34" fill="#5c255c" />
			<rect y="21" width="40" height="11" fill={`url(#${uid}-green)`} />
			<path
				d="M0 6.5 C5 2.5 15 2.5 20 6.5 S35 10.5 40 6.5"
				fill="none"
				stroke="#3f9a6e"
				stroke-width="5"
				opacity="0.35"
			/>
			<path
				d="M0 6.5 C5 2.5 15 2.5 20 6.5 S35 10.5 40 6.5"
				fill="none"
				stroke="#6cc398"
				stroke-width="1.8"
			/>
			{#each teeth as x (x)}
				<path d={`M${x - 1} 25 L${x + 5} 10.5 L${x + 11} 25 Z`} fill="#e2b007" opacity="0.32" />
				<path d={`M${x + 0.6} 24 L${x + 5} 12.6 L${x + 9.4} 24 Z`} fill={`url(#${uid}-tooth)`} />
			{/each}
			<path
				d={toothLine}
				fill="none"
				stroke="#fff6e0"
				stroke-width="1"
				stroke-dasharray="0.1 2.4"
				stroke-linecap="round"
				transform="translate(0 -2.2)"
			/>
			<g fill="#fff6e0">
				<circle cx="10" cy="28" r="0.9" />
				<circle cx="30" cy="28" r="0.9" />
				<circle cx="0" cy="28" r="0.9" />
				<circle cx="20" cy="28" r="0.9" />
			</g>
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-band)`} />
	<rect width="100%" height="1.6" fill="#e2b007" />
	<rect y="32.4" width="100%" height="1.6" fill="#e2b007" />
</svg>
