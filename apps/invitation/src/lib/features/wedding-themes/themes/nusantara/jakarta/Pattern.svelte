<script lang="ts">
	// Gigi balang: the row of pointed, punched wooden teeth hanging from Betawi eaves,
	// here under a green lisplang board with a carved yellow bead.
	const uid = $props.id();
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-gigi`} width="20" height="34" patternUnits="userSpaceOnUse">
			<rect width="20" height="34" fill="#8f0b22" />
			<rect width="20" height="10" fill="#00785a" />
			<rect x="3" y="4" width="6" height="2" rx="1" fill="#f2b705" />
			<circle cx="15" cy="5" r="1.3" fill="#f2b705" />
			<rect y="10" width="20" height="2" fill="#f2b705" />
			<path d="M0 12 L20 12 L10 31 Z" fill="#f2b705" />
			<path d="M3.6 12 L16.4 12 L10 24.5 Z" fill="#c8102e" />
			<circle cx="10" cy="16.4" r="2.4" fill="#fff6e5" />
			<circle cx="0" cy="29" r="1.6" fill="#f07e26" />
			<circle cx="20" cy="29" r="1.6" fill="#f07e26" />
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-gigi)`} />
	<rect y="32" width="100%" height="2" fill="#f2b705" />
</svg>
