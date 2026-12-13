<script lang="ts">
	// Prada band: gold patra punggel scrolling over deep red, edged with a fine kain poleng checker.
	const uid = $props.id();
	const checks = [0, 8, 16, 24, 32, 40, 48];
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-prada`} width="56" height="34" patternUnits="userSpaceOnUse">
			<rect width="56" height="34" fill="#8e1b1b" />
			<rect width="56" height="4" fill="#f4efe6" />
			<rect y="30" width="56" height="4" fill="#f4efe6" />
			<g fill="#1d1a18">
				{#each checks as x (x)}
					<rect {x} width="4" height="4" />
					<rect x={x + 4} y="30" width="4" height="4" />
				{/each}
			</g>
			<g fill="#d9b24c">
				<rect y="4" width="56" height="1.4" />
				<rect y="28.6" width="56" height="1.4" />
			</g>
			<path
				d="M0 17 C9 11 19 11 28 17 C37 23 47 23 56 17"
				fill="none"
				stroke="#e2bd55"
				stroke-width="1.5"
			/>
			{#each [0, 180] as turn (turn)}
				<g transform={`rotate(${turn} 28 17)`}>
					<path
						d="M10.5 13.4 C8.6 9.6 11.6 7 15 7.4 C18.4 7.9 19.2 11.6 16.4 12.5 C14.5 13.1 13.4 11.2 15 10.6"
						fill="none"
						stroke="#e2bd55"
						stroke-width="1.35"
						stroke-linecap="round"
					/>
					<path
						d="M19.5 13 C22 9.2 25.6 8.2 28.4 9 C25.6 10.2 23.2 11.8 21.4 14.4 Z"
						fill="#e2bd55"
					/>
					<path d="M6 15.6 C4.6 13 2.4 12 0 12.4 C1.8 13.8 3.4 15 4.4 16.6 Z" fill="#c9a13b" />
					<circle cx="2.6" cy="21.2" r="1.1" fill="#e2bd55" />
				</g>
			{/each}
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-prada)`} />
</svg>
