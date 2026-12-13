<script lang="ts">
	// Bunga parenreng (the endlessly creeping vine of Bugis-Makassar carving) unfurling from a
	// small Pinisi riding a wave.
	const uid = $props.id();
	const sides = [1, -1];
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f6dc95" />
			<stop offset="1" stop-color="#b98432" />
		</linearGradient>
	</defs>
	{#each sides as side (side)}
		<g transform={side === 1 ? undefined : 'translate(240 0) scale(-1 1)'}>
			<g fill="none" stroke={`url(#${uid}-gold)`} stroke-width="1.7" stroke-linecap="round">
				<path d="M147 60 C158 50 168 66 182 58 C194 51 202 64 214 58 L234 58" />
				<path d="M163 57 C159 44 172 38 178 45 C182 50 177 55 172 51" />
				<path d="M193 58 C196 71 183 75 179 69 C176 64 182 61 185 65" />
				<path d="M205 58 C206 48 214 42 220 44" />
			</g>
			<g fill={`url(#${uid}-gold)`}>
				<path d="M171 62 C175 69 184 69 187 64 C181 62 176 61 171 62 Z" />
				<path d="M150 56 C151 48 158 44 163 46 C159 50 155 53 150 56 Z" />
				<path d="M200 55 C198 48 202 42 207 41 C206 47 204 51 200 55 Z" />
				<circle cx="234" cy="58" r="2.4" />
				<circle cx="226" cy="58" r="1.4" />
			</g>
			<g transform="translate(220 43)">
				{#each [0, 90, 180, 270] as angle (angle)}
					<ellipse
						cy="-3.6"
						rx="2.2"
						ry="3.4"
						fill={`url(#${uid}-gold)`}
						transform={`rotate(${angle + 45})`}
					/>
				{/each}
				<circle r="1.8" fill="#7a1f3d" />
			</g>
		</g>
	{/each}
	<!-- Pinisi on a wave -->
	<path
		d="M94 70 q6.5 -5 13 0 t13 0 t13 0 t13 0"
		fill="none"
		stroke="#2d8a8a"
		stroke-width="1.8"
		stroke-linecap="round"
	/>
	<g fill={`url(#${uid}-gold)`}>
		<path d="M96 51 L103 55 L138 55 L146 50 C143 60 136 65 128 65 L112 65 C104 65 99 60 96 51 Z" />
		<path d="M110.6 54 V18 M123.6 54 V13" stroke="#b98432" stroke-width="1.4" />
		<path d="M110 20 L110 29 L101 25 Z M123 15 L123 24 L114 20.5 Z" />
		<path d="M110 31 L101 27 L101.5 50 L110 51 Z M123 26 L114 22.5 L114 51 L123 52 Z" />
		<path d="M126 16 L143 49 L126.5 50 Z" />
	</g>
	<path d="M103 58.5 L139 58.5" stroke="#7a1f3d" stroke-width="2" />
</svg>
