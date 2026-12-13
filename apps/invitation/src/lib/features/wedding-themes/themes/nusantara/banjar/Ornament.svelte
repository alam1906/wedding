<script lang="ts">
	// Banjar floral wood carving: a kambang (blossom) with daun jaruju leaves and sulur tendrils,
	// resting on a sasirangan ombak (wave) stitched with white dots.
	const uid = $props.id();
	const petals = [0, 60, 120, 180, 240, 300];
	const wave =
		'M22 64 C30 58 38 58 46 64 S62 70 70 64 S86 58 94 64 S110 70 118 64 S134 58 142 64 S158 70 166 64 S182 58 190 64 S206 70 218 64';
</script>

{#snippet half()}
	<path
		d="M132 44 C148 56 170 56 184 44 C194 34 190 22 179 23 C171 24 170 33 177 36"
		fill="none"
		stroke="#6b4423"
		stroke-width="4.4"
		stroke-linecap="round"
	/>
	<path
		d="M132 44 C148 56 170 56 184 44 C194 34 190 22 179 23 C171 24 170 33 177 36"
		fill="none"
		stroke={`url(#${uid}-gold)`}
		stroke-width="2.4"
		stroke-linecap="round"
	/>
	<path
		d="M138 40 C144 26 158 18 172 22 C166 24 162 27 160 31 C164 30 168 31 170 33 C160 34 150 38 142 44 Z"
		fill={`url(#${uid}-gold)`}
		stroke="#6b4423"
		stroke-width="1.2"
	/>
	<path
		d="M150 52 C158 62 172 66 186 60 C180 58 176 56 174 53 C178 53 181 52 183 50 C172 51 162 50 156 47 Z"
		fill="#1f6b4a"
		stroke="#123f2c"
		stroke-width="1"
	/>
	<path
		d="M196 45 C204 40 212 42 214 48 C208 52 200 51 196 45 Z"
		fill="#6b2d6b"
		stroke="#e2b007"
		stroke-width="1"
	/>
	<circle cx="200" cy="30" r="2.2" fill="#e2b007" />
{/snippet}

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f7dc7a" />
			<stop offset="1" stop-color="#c48f06" />
		</linearGradient>
		<radialGradient id={`${uid}-petal`} cx="0.5" cy="0.9" r="0.9">
			<stop offset="0" stop-color="#c48f06" />
			<stop offset="1" stop-color="#f7e08a" />
		</radialGradient>
	</defs>
	<path d={wave} fill="none" stroke="#6b2d6b" stroke-width="3.6" stroke-linecap="round" />
	<path
		d={wave}
		fill="none"
		stroke="#f7e08a"
		stroke-width="1.2"
		stroke-dasharray="0.1 4"
		stroke-linecap="round"
	/>
	{@render half()}
	<g transform="translate(240 0) scale(-1 1)">{@render half()}</g>
	<path
		d="M120 4 C126 12 126 18 120 22 C114 18 114 12 120 4 Z"
		fill="#1f6b4a"
		stroke="#123f2c"
		stroke-width="1"
	/>
	<g transform="translate(120 38)">
		{#each petals as angle (angle)}
			<path
				d="M0 -3 C7 -6 8 -16 0 -20 C-8 -16 -7 -6 0 -3 Z"
				transform={`rotate(${angle})`}
				fill={`url(#${uid}-petal)`}
				stroke="#6b4423"
				stroke-width="1.2"
			/>
		{/each}
		<circle r="6.4" fill="#6b2d6b" stroke="#e2b007" stroke-width="1.6" />
		<circle r="2.2" fill="#f7e08a" />
	</g>
</svg>
