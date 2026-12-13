<script lang="ts">
	// Songket Pandai Sikek band: gold pucuak rabuang (bamboo shoots) rising from a black selvedge,
	// saik galamai lozenges between them, on a crimson ground.
	const uid = $props.id();
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="34" gradientUnits="userSpaceOnUse">
			<stop offset="0" stop-color="#f7dc8f" />
			<stop offset="0.5" stop-color="#d4a437" />
			<stop offset="1" stop-color="#a87a22" />
		</linearGradient>
		<pattern id={`${uid}-songket`} width="26" height="34" patternUnits="userSpaceOnUse">
			<rect width="26" height="34" fill="#9e1b1b" />
			<rect width="26" height="4.5" fill="#1a1311" />
			<rect y="29.5" width="26" height="4.5" fill="#1a1311" />
			<g fill="none" stroke={`url(#${uid}-gold)`} stroke-linejoin="round">
				<path d="M1.5 28 L13 7 L24.5 28" stroke-width="1.5" />
				<path d="M6 28 L13 15.5 L20 28 M9.5 28 L13 22 L16.5 28" stroke-width="1" />
				<path d="M13 9.5 V27" stroke-width="0.8" />
				<path d="M0 8 L3 11.5 L0 15 M26 8 L23 11.5 L26 15" stroke-width="1" />
			</g>
			<path d="M13 1 L14.6 2.25 L13 3.5 L11.4 2.25 Z" fill="#f2cf72" />
			<circle cx="0" cy="20" r="1.1" fill="#f2cf72" />
			<circle cx="26" cy="20" r="1.1" fill="#f2cf72" />
			<path d="M0 31.75 H26" stroke="#d4a437" stroke-width="0.9" stroke-dasharray="2 1.5" />
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-songket)`} />
	<rect y="4.5" width="100%" height="1.2" fill="#d4a437" />
	<rect y="28.3" width="100%" height="1.2" fill="#d4a437" />
</svg>
