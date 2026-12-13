<script lang="ts">
	import { BETAWI, spray } from './betawi.js';
	// A kembang kelapa spray: paper blossoms on springy strands rising from a little pot,
	// with gigi-balang flourishes running out to either side.
	const uid = $props.id();
	const bloom = spray(120, 60, 46, 9, -164, -16, 0);
	const sides = [1, -1];
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#ffd84d" />
			<stop offset="1" stop-color="#d69a06" />
		</linearGradient>
	</defs>
	{#each sides as side (side)}
		<g transform={side === 1 ? undefined : 'translate(240 0) scale(-1 1)'}>
			<path d="M150 66 H222" stroke={BETAWI.green} stroke-width="2" stroke-linecap="round" />
			<path
				d="M152 70 L158 70 L155 75 Z M162 70 L168 70 L165 75 Z M172 70 L178 70 L175 75 Z M182 70 L188 70 L185 75 Z M192 70 L198 70 L195 75 Z M202 70 L208 70 L205 75 Z"
				fill={BETAWI.red}
			/>
			<path
				d="M226 66 l6 -6 l6 6 l-6 6 Z"
				fill={BETAWI.red}
				stroke={`url(#${uid}-gold)`}
				stroke-width="1.4"
			/>
			<circle cx="214" cy="60" r="2.4" fill={BETAWI.orange} />
			<path
				d="M150 60 C160 52 170 56 168 62 C166 66 160 64 162 60"
				fill="none"
				stroke={BETAWI.green}
				stroke-width="1.8"
				stroke-linecap="round"
			/>
		</g>
	{/each}
	<path
		d={bloom.strands}
		fill="none"
		stroke={BETAWI.green}
		stroke-width="1.6"
		stroke-linecap="round"
	/>
	<path d="M120 60 V14" stroke={BETAWI.green} stroke-width="1.8" />
	{#each bloom.blooms as b, i (i)}
		<circle cx={b.x} cy={b.y} r={b.r + 1.6} fill={b.color} />
		<circle cx={b.x} cy={b.y} r={(b.r + 1.6) * 0.4} fill={BETAWI.cream} />
	{/each}
	<g transform="translate(120 12)">
		{#each [0, 60, 120, 180, 240, 300] as angle (angle)}
			<ellipse cy="-4.6" rx="3" ry="4.6" fill={BETAWI.red} transform={`rotate(${angle})`} />
		{/each}
		<circle r="3" fill={`url(#${uid}-gold)`} />
	</g>
	<path
		d="M108 62 L132 62 L128 76 L112 76 Z"
		fill={BETAWI.red}
		stroke={`url(#${uid}-gold)`}
		stroke-width="1.6"
	/>
	<path d="M110 66 H130" stroke={`url(#${uid}-gold)`} stroke-width="1.6" />
</svg>
