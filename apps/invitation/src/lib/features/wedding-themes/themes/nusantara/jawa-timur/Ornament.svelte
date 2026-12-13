<script lang="ts">
	import { EIGHT, needles, rays, star8 } from './surya.js';
	// A small Surya Majapahit borne on wing-like flourishes.
	const uid = $props.id();
	const fine = needles(32, 13, 31, 25, 4);
	const main = rays(EIGHT, 12, 19, 35, 16, 8);
	const minor = rays(
		EIGHT.map((a) => a + 22.5),
		12,
		17,
		26,
		10,
		5
	);
	const wing =
		'M86 35 C68 22 44 16 12 20 C40 25 62 31 85 42 Z M85 44 C68 35 48 33 22 37 C46 40 66 44 84 50 Z M86 53 C74 50 58 51 36 56 C56 57 72 58 87 58 Z';
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f6d98f" />
			<stop offset="1" stop-color="#b9802c" />
		</linearGradient>
	</defs>
	{#each [false, true] as flip (flip)}
		<g transform={flip ? 'translate(240 0) scale(-1 1)' : undefined}>
			<path d={wing} fill={`url(#${uid}-gold)`} />
			<path d="M10 20 c-6 -1 -8 5 -4 7" fill="none" stroke="#d9a441" stroke-width="1.4" />
			<circle cx="4" cy="40" r="2" fill="#d9a441" />
			<path d="M8 40 H18" stroke="#d9a441" stroke-width="1.2" />
			<path d="M26 64 L30 60 L34 64 L30 68 Z" fill="#a64b2a" />
		</g>
	{/each}
	<g transform="translate(120 40)">
		<path d={fine} fill={`url(#${uid}-gold)`} opacity="0.8" />
		<path d={minor} fill={`url(#${uid}-gold)`} />
		<path d={main} fill={`url(#${uid}-gold)`} />
		<circle r="13.5" fill="#7a3420" stroke="#e3b34e" stroke-width="1.6" />
		<circle r="9.5" fill={`url(#${uid}-gold)`} />
		<path d={star8(7.6, 4.2)} fill="#7a3420" />
		<circle r="2.4" fill="#e3b34e" />
	</g>
</svg>
