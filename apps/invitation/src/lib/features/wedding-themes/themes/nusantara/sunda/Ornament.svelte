<script lang="ts">
	import { BLOSSOMS, KEMBANG, SIGER, SIGER_INNER, SIGER_RIM, SIGER_SCROLLS } from './siger.js';
	// The siger crown of a Sundanese bride, flanked by slender kujang-inspired blades.
	const uid = $props.id();
	const petals = [0, 72, 144, 216, 288];
	// A slim blade with a hooked tip and one spur on its back, pointing outward (left side).
	const kujang =
		'M74 55 L68 55 C56 56 44 55.6 32 53 C26 51.6 22 49 19 45 C24 47 30 48 36 48 L40 44.6 L42 48.4 C52 49 62 50 68 51 L74 51 Z';
</script>

{#snippet blossom(x: number, y: number, r: number, fill: string)}
	<g transform={`translate(${x} ${y})`}>
		{#each petals as angle (angle)}
			<ellipse cx="0" cy={-r} rx={r * 0.62} ry={r} transform={`rotate(${angle})`} {fill} />
		{/each}
		<circle r={r * 0.5} fill="#f6f1e4" />
	</g>
{/snippet}

{#snippet flank()}
	<g transform="rotate(-7 76 53)">
		<path
			d={kujang}
			fill={`url(#${uid}-gold)`}
			stroke="#8a6424"
			stroke-width="0.7"
			stroke-linejoin="round"
		/>
		<g fill="#6b4f1d">
			<circle cx="30" cy="51" r="1" />
			<circle cx="44" cy="51.8" r="1" />
			<circle cx="56" cy="52.6" r="1" />
		</g>
		<rect x="74" y="51.6" width="7" height="3" rx="1.2" fill={`url(#${uid}-gold)`} />
	</g>
	<path
		d="M17 57 C11 57 7 53 9 49 C11 46 15 47 14 50 M17 57 L4 57"
		fill="none"
		stroke={`url(#${uid}-gold)`}
		stroke-width="1.3"
		stroke-linecap="round"
	/>
{/snippet}

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f3dc98" />
			<stop offset="0.55" stop-color="#d8b25a" />
			<stop offset="1" stop-color="#a9802f" />
		</linearGradient>
	</defs>
	{@render flank()}
	<g transform="translate(240 0) scale(-1 1)">{@render flank()}</g>
	<g transform="translate(120 68) scale(0.84)">
		<g stroke={`url(#${uid}-gold)`} stroke-width="1.5" fill="none" stroke-linecap="round">
			{#each KEMBANG as k (k.x)}
				<path d={k.stem} />
			{/each}
		</g>
		{#each KEMBANG as k (k.x)}
			{@render blossom(k.x, k.y, k.r, `url(#${uid}-gold)`)}
		{/each}
		<path d={SIGER} fill={`url(#${uid}-gold)`} stroke="#8a6424" stroke-width="0.9" />
		<path d={SIGER_INNER} fill="none" stroke="#8a6424" stroke-width="1.2" />
		<path d={SIGER_RIM} fill="none" stroke="#f6e2a6" stroke-width="1.2" />
		<path d={SIGER_SCROLLS} fill="none" stroke="#8a6424" stroke-width="1" />
		{#each BLOSSOMS as [x, y, r], i (i)}
			{@render blossom(x, y, r, '#fbf3dc')}
		{/each}
		<circle cx="0" cy="-22" r="1.7" fill="#4f7a3a" />
	</g>
</svg>
