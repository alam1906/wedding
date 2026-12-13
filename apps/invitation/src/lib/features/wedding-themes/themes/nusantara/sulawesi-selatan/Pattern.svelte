<script lang="ts">
	// Lipa' sabbe "balo renni": the small silk checks of the Bugis sarong, woven in maroon,
	// gold and green, edged with gold selvedge threads and a soft silk sheen.
	const uid = $props.id();
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-balo`} x="0" y="4" width="13" height="13" patternUnits="userSpaceOnUse">
			<rect width="13" height="13" fill="#7a1f3d" />
			<rect width="6.5" height="13" fill="#3d0b1f" opacity="0.42" />
			<rect width="13" height="6.5" fill="#3d0b1f" opacity="0.42" />
			<rect x="9.1" width="0.9" height="13" fill="#e2bc63" opacity="0.9" />
			<rect y="9.1" width="13" height="0.9" fill="#e2bc63" opacity="0.9" />
			<rect x="2.6" width="1.3" height="13" fill="#2d6a4f" opacity="0.85" />
			<rect y="2.6" width="13" height="1.3" fill="#2d6a4f" opacity="0.85" />
		</pattern>
		<linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fff" stop-opacity="0.22" />
			<stop offset="0.45" stop-color="#fff" stop-opacity="0.04" />
			<stop offset="1" stop-color="#000" stop-opacity="0.22" />
		</linearGradient>
		<linearGradient id={`${uid}-shimmer`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#fff2cf" stop-opacity="0" />
			<stop offset="0.18" stop-color="#fff2cf" stop-opacity="0.16" />
			<stop offset="0.32" stop-color="#fff2cf" stop-opacity="0" />
			<stop offset="0.62" stop-color="#fff2cf" stop-opacity="0" />
			<stop offset="0.78" stop-color="#fff2cf" stop-opacity="0.16" />
			<stop offset="0.92" stop-color="#fff2cf" stop-opacity="0" />
		</linearGradient>
	</defs>
	<rect width="100%" height="100%" fill="#4a0f26" />
	<rect y="4" width="100%" height="26" fill={`url(#${uid}-balo)`} />
	<rect width="100%" height="100%" fill={`url(#${uid}-sheen)`} />
	<rect width="100%" height="100%" fill={`url(#${uid}-shimmer)`} />
	<rect y="0.8" width="100%" height="1.8" fill="#d4a94f" />
	<rect y="31.4" width="100%" height="1.8" fill="#d4a94f" />
	<rect y="3.2" width="100%" height="0.8" fill="#2d6a4f" />
	<rect y="30" width="100%" height="0.8" fill="#2d6a4f" />
</svg>
