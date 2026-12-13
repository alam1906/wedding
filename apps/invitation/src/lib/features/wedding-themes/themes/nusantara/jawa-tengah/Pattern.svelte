<script lang="ts">
	// Batik truntum band: blossoming stars, the motif parents wear at a Javanese wedding.
	const uid = $props.id();
	const petals = [0, 45, 90, 135, 180, 225, 270, 315];
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-truntum`} width="40" height="34" patternUnits="userSpaceOnUse">
			<rect width="40" height="34" fill="#3a2414" />
			<g transform="translate(20 17)" fill="#f3e2bb">
				{#each petals as angle (angle)}
					<ellipse cx="0" cy="-6.4" rx="1.6" ry="3.2" transform={`rotate(${angle})`} />
				{/each}
				<circle r="2.2" fill="#d6aa55" />
			</g>
			<g fill="#c9a04e">
				<circle cx="0" cy="9" r="1.2" />
				<circle cx="0" cy="25" r="1.2" />
				<circle cx="0" cy="17" r="2" />
			</g>
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-truntum)`} />
	<rect y="1.5" width="100%" height="1.6" fill="#d6aa55" />
	<rect y="31" width="100%" height="1.6" fill="#d6aa55" />
</svg>
