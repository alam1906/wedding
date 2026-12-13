<script lang="ts">
	import { sSpiral, teeth } from './gorga.js';
	// Gorga band: ipon-ipon teeth along both edges, simeol-meol coils between, in red, white and black.
	const uid = $props.id();
	const coil = sSpiral(24, 17, 9, 6.2, 1.4);
	const topRed = teeth(48, 3.5, 0, 3.5, 8, 5.6, 0, 2);
	const topWhite = teeth(48, 3.5, 0, 3.5, 8, 5.6, 1, 2);
	const bottomRed = teeth(0, 30.5, 48, 30.5, 8, 5.6, 0, 2);
	const bottomWhite = teeth(0, 30.5, 48, 30.5, 8, 5.6, 1, 2);
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-gorga`} width="48" height="34" patternUnits="userSpaceOnUse">
			<rect width="48" height="34" fill="#141010" />
			<path d={topRed + bottomRed} fill="#b5241e" />
			<path d={topWhite + bottomWhite} fill="#f2ece2" />
			<path d={coil} fill="none" stroke="#f2ece2" stroke-width="3.6" stroke-linecap="round" />
			<path d={coil} fill="none" stroke="#b5241e" stroke-width="1.6" stroke-linecap="round" />
			<path d="M0 13.6 L3.4 17 L0 20.4 Z M48 13.6 L44.6 17 L48 20.4 Z" fill="#f2ece2" />
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-gorga)`} />
	<rect width="100%" height="2" fill="#b5241e" />
	<rect y="32" width="100%" height="2" fill="#b5241e" />
</svg>
