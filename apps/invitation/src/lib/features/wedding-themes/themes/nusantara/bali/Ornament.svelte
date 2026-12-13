<script lang="ts">
	import { LEAF, PETAL, PETAL_ANGLES } from './kamboja.js';
	// A kamboja blossom between two scrolling prada curls.
	const uid = $props.id();
	const vine =
		'M90 44 C78 35 65 35 59 41 C53 47 57 55 64 53 C69 51 68 45 63 45 M60 41 C49 29 31 29 23 37 C17 43 19 51 26 50 C31 49 31 43 26 43 M23 49 C17 55 9 55 3 51';
	const leaves =
		'M75 38 C72 30 76 23 83 21 C81 27 80 32 79 39 Z M45 33 C40 27 42 20 48 17 C48 23 48 28 49 34 Z M38 46 C42 52 48 54 54 52 C49 50 45 48 41 44 Z';
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f1d488" />
			<stop offset="1" stop-color="#b38a2c" />
		</linearGradient>
		<radialGradient id={`${uid}-petal`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="25">
			<stop offset="0" stop-color="#f6c84c" />
			<stop offset="0.36" stop-color="#fbe4a0" />
			<stop offset="0.6" stop-color="#fff8ec" />
			<stop offset="1" stop-color="#fffdf8" />
		</radialGradient>
	</defs>
	{#each [false, true] as flip (flip)}
		<g transform={flip ? 'translate(240 0) scale(-1 1)' : undefined}>
			<path
				d={vine}
				fill="none"
				stroke={`url(#${uid}-gold)`}
				stroke-width="2.1"
				stroke-linecap="round"
			/>
			<path d={leaves} fill={`url(#${uid}-gold)`} />
			<circle cx="34" cy="55" r="1.9" fill="#8e1b1b" />
			<circle cx="3" cy="51" r="1.7" fill="#c9a13b" />
		</g>
	{/each}
	<path d={LEAF} transform="translate(120 44) rotate(146) scale(0.62)" fill="#2f5d3a" />
	<path d={LEAF} transform="translate(120 44) rotate(34) scale(0.62)" fill="#3b6e45" />
	<g transform="translate(120 39) scale(1.22)">
		{#each PETAL_ANGLES as a (a)}
			<path
				d={PETAL}
				transform={`rotate(${a})`}
				fill={`url(#${uid}-petal)`}
				stroke="#c9a13b"
				stroke-width="0.8"
			/>
		{/each}
		<circle r="2.8" fill="#e8a92a" />
	</g>
</svg>
