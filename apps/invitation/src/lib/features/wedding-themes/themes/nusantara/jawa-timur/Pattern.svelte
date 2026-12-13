<script lang="ts">
	import { star8 } from './surya.js';
	// Terracotta band laid in Trowulan brick coursing, set with small gold Surya Majapahit stars.
	const uid = $props.id();
	const sun = star8(6.6, 2.9);
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-bata`} width="48" height="34" patternUnits="userSpaceOnUse">
			<rect width="48" height="34" fill="#a64b2a" />
			<rect y="12.5" width="48" height="9" fill="#9a4426" />
			<path
				d="M0 12.5 H48 M0 21.5 H48 M12 4 V12.5 M36 4 V12.5 M0 12.5 V21.5 M48 12.5 V21.5 M12 21.5 V30 M36 21.5 V30"
				stroke="#6e2c17"
				stroke-width="1.1"
			/>
			<path d="M0 13.4 H48 M0 22.4 H48" stroke="#d47a4a" stroke-width="0.6" opacity="0.6" />
			<g transform="translate(24 17)">
				<circle r="9.2" fill="#7a3420" stroke="#d9a441" stroke-width="0.9" />
				<path d={sun} fill="#e3b34e" />
				<circle r="1.6" fill="#7a3420" />
			</g>
			<g fill="#d9a441">
				<path d="M0 14.6 L2.4 17 L0 19.4 L-2.4 17 Z" />
				<path d="M48 14.6 L50.4 17 L48 19.4 L45.6 17 Z" />
			</g>
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-bata)`} />
	<rect width="100%" height="3.2" fill="#4e1d10" />
	<rect y="30.8" width="100%" height="3.2" fill="#4e1d10" />
	<rect y="3.2" width="100%" height="1.3" fill="#d9a441" />
	<rect y="29.5" width="100%" height="1.3" fill="#d9a441" />
</svg>
