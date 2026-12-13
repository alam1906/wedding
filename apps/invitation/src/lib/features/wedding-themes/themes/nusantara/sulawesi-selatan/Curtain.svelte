<script lang="ts">
	// One leaf of a lustrous lipa' sabbe silk curtain (drawn as the left leaf, inner edge on the
	// right): large silk checks in soft folds, a teal valance with bunga parenreng embroidery,
	// a lipa' bombang (wave) hem and half of a gold Pinisi medallion at the seam.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	// Silk folds: a narrow bright highlight on each fold, then a long fall into shadow.
	const folds = Array.from({ length: 7 }).flatMap((_, f) => {
		const p = f / 7;
		return [
			{ offset: p, color: '#12020a', alpha: 0.5 },
			{ offset: p + 0.045, color: '#fff1d6', alpha: 0.3 },
			{ offset: p + 0.07, color: '#fff1d6', alpha: 0.06 },
			{ offset: p + 0.115, color: '#12020a', alpha: 0.26 }
		];
	});
	const scallops = Array.from({ length: 9 }, (_, i) => i * 80);
	const zigzag = (y: number, h: number) => {
		let d = `M0 ${y}`;
		for (let x = 0; x < 720; x += 36) d += ` L${x + 18} ${y - h} L${x + 36} ${y}`;
		return d;
	};
	const fringe = Array.from({ length: 72 }, (_, i) => i * 10 + 5);
	const braid = Array.from({ length: 30 }, (_, i) => 150 + i * 22);
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<pattern id={`${uid}-check`} width="160" height="160" patternUnits="userSpaceOnUse">
			<rect width="160" height="160" fill="#9a1f4a" />
			<rect width="80" height="160" fill="#2a0414" opacity="0.5" />
			<rect width="160" height="80" fill="#2a0414" opacity="0.5" />
			<rect x="76" width="1.8" height="160" fill="#f0cd78" />
			<rect x="82.2" width="1.8" height="160" fill="#f0cd78" />
			<rect y="76" width="160" height="1.8" fill="#f0cd78" />
			<rect y="82.2" width="160" height="1.8" fill="#f0cd78" />
			<rect x="114" width="12" height="160" fill="#1f5a40" />
			<rect y="114" width="160" height="12" fill="#1f5a40" opacity="0.85" />
			<rect x="119.4" width="1.2" height="160" fill="#f0cd78" opacity="0.8" />
			<rect y="119.4" width="160" height="1.2" fill="#f0cd78" opacity="0.8" />
		</pattern>
		<linearGradient id={`${uid}-folds`} x1="0" y1="0" x2="1" y2="0">
			{#each folds as stop, i (i)}
				<stop offset={stop.offset} stop-color={stop.color} stop-opacity={stop.alpha} />
			{/each}
			<stop offset="1" stop-color="#12020a" stop-opacity="0.45" />
		</linearGradient>
		<linearGradient id={`${uid}-sheen`} x1="0" y1="0" x2="1" y2="1">
			<stop offset="0.2" stop-color="#fff6dc" stop-opacity="0" />
			<stop offset="0.42" stop-color="#fff6dc" stop-opacity="0.16" />
			<stop offset="0.5" stop-color="#fff6dc" stop-opacity="0.03" />
			<stop offset="0.6" stop-color="#fff6dc" stop-opacity="0.12" />
			<stop offset="0.8" stop-color="#fff6dc" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f8e1a0" />
			<stop offset="0.5" stop-color="#d4a94f" />
			<stop offset="1" stop-color="#8f6324" />
		</linearGradient>
		<linearGradient id={`${uid}-teal`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#0a3440" />
			<stop offset="1" stop-color="#145e6e" />
		</linearGradient>
		<linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#000" stop-opacity="0.55" />
			<stop offset="0.12" stop-color="#000" stop-opacity="0" />
			<stop offset="0.8" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.35" />
		</linearGradient>
		<clipPath id={`${uid}-half`}>
			<rect width="720" height="900" />
		</clipPath>
	</defs>

	<!-- silk body -->
	<rect width="720" height="900" fill={`url(#${uid}-check)`} />
	<rect width="720" height="900" fill={`url(#${uid}-folds)`} />
	<rect width="720" height="900" fill={`url(#${uid}-sheen)`} />
	<rect width="720" height="900" fill={`url(#${uid}-shade)`} />

	<!-- lipa' bombang hem: rolling waves woven in gold -->
	<rect y="742" width="720" height="158" fill={`url(#${uid}-teal)`} />
	<rect y="742" width="720" height="158" fill={`url(#${uid}-folds)`} opacity="0.6" />
	<g fill="none" stroke-linejoin="round">
		<path d={zigzag(800, 22)} stroke="#d4a94f" stroke-width="5" />
		<path d={zigzag(812, 22)} stroke="#7a1f3d" stroke-width="3" />
		<path d={zigzag(824, 22)} stroke="#d4a94f" stroke-width="2" />
		<path d={zigzag(846, 22)} stroke="#2d6a4f" stroke-width="4" />
	</g>
	<rect y="738" width="720" height="6" fill={`url(#${uid}-gold)`} />
	<rect y="752" width="720" height="2" fill="#d4a94f" opacity="0.8" />
	<rect y="862" width="720" height="5" fill={`url(#${uid}-gold)`} />
	<g stroke="#d4a94f" stroke-width="2" stroke-linecap="round">
		{#each fringe as x (x)}
			<path d={`M${x} 870 V${886 + (x % 20 === 5 ? 6 : 0)}`} />
		{/each}
	</g>

	<!-- valance with scallops, embroidery and tassels -->
	<path
		d={`M0 0 H720 V112 ${scallops.map((x) => `Q${x + 40} 150 ${x + 80} 112`).join(' ')} H0 Z`}
		fill={`url(#${uid}-teal)`}
	/>
	<path
		d={`M0 112 ${scallops.map((x) => `Q${x + 40} 150 ${x + 80} 112`).join(' ')}`}
		fill="none"
		stroke={`url(#${uid}-gold)`}
		stroke-width="4"
	/>
	<path
		d={`M0 104 ${scallops.map((x) => `Q${x + 40} 140 ${x + 80} 104`).join(' ')}`}
		fill="none"
		stroke="#d4a94f"
		stroke-width="1.2"
		opacity="0.7"
	/>
	<g fill="none" stroke="#d4a94f" stroke-width="2.2" stroke-linecap="round">
		<path
			d="M0 72 C40 52 60 92 100 72 C140 52 160 92 200 72 C240 52 260 92 300 72 C340 52 360 92 400 72 C440 52 460 92 500 72 C540 52 560 92 600 72 C640 52 660 92 720 72"
		/>
	</g>
	<g fill="#d4a94f">
		{#each [50, 150, 250, 350, 450, 550, 650] as x, i (x)}
			<path
				d={`M${x} ${i % 2 ? 84 : 60} c-8 -10 -2 -18 6 -14 c-2 6 -4 10 -6 14 Z M${x} ${i % 2 ? 84 : 60} c8 -10 2 -18 -6 -14 c2 6 4 10 6 14 Z`}
			/>
			<circle cx={x + 50} cy="72" r="4" fill="#7a1f3d" stroke="#d4a94f" stroke-width="1.6" />
		{/each}
	</g>
	<rect y="0" width="720" height="34" fill="#3a1f14" />
	<rect y="14" width="720" height="10" rx="5" fill={`url(#${uid}-gold)`} />
	<rect y="34" width="720" height="3" fill="#d4a94f" />
	<g fill={`url(#${uid}-gold)`}>
		{#each scallops as x (x)}
			<path d={`M${x + 80} 112 l-5 16 l5 22 l5 -22 Z`} />
			<rect x={x + 76} y="146" width="8" height="4" rx="2" />
			<path d={`M${x + 75} 150 L${x + 85} 150 L${x + 88} 176 L${x + 72} 176 Z`} opacity="0.9" />
		{/each}
	</g>

	<!-- gold braid along the inner edge -->
	<rect x="690" y="37" width="30" height="701" fill="#3d0b1f" />
	<rect x="692" y="37" width="3" height="701" fill="#d4a94f" />
	<rect x="715" y="37" width="3" height="701" fill="#d4a94f" />
	<g fill="#d4a94f">
		{#each braid as y (y)}
			<path d={`M705 ${y} l8 11 l-8 11 l-8 -11 Z`} />
		{/each}
	</g>

	<!-- half of a gold rumah panggung medallion; the mirrored leaf completes it -->
	<g clip-path={`url(#${uid}-half)`}>
		<circle cx="720" cy="430" r="96" fill="#0a3440" stroke={`url(#${uid}-gold)`} stroke-width="8" />
		<circle cx="720" cy="430" r="82" fill="none" stroke="#d4a94f" stroke-width="1.6" />
		<circle
			cx="720"
			cy="430"
			r="108"
			fill="none"
			stroke="#d4a94f"
			stroke-width="2"
			stroke-dasharray="2 8"
			stroke-linecap="round"
		/>
		<path d="M720 364 L652 452 L720 452 Z" fill={`url(#${uid}-gold)`} />
		<path d="M661 440 H720 M677.5 418 H720 M694 396 H720" stroke="#7a1f3d" stroke-width="5" />
		<path
			d="M700 376 L720 356 L700 336"
			fill="none"
			stroke={`url(#${uid}-gold)`}
			stroke-width="6"
			stroke-linecap="round"
		/>
		<rect x="662" y="452" width="58" height="26" fill="#7a1f3d" stroke="#d4a94f" stroke-width="2" />
		<rect x="676" y="458" width="14" height="14" fill="#f2b44c" />
		<path d="M668 478 V498 M690 478 V498 M712 478 V498" stroke="#d4a94f" stroke-width="4" />
		<path
			d="M640 506 q10 -8 20 0 t20 0 t20 0 t20 0"
			fill="none"
			stroke="#2d8a8a"
			stroke-width="3"
			stroke-linecap="round"
		/>
	</g>
</svg>
