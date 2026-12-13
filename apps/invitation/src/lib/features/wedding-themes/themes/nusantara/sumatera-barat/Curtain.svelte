<script lang="ts">
	// One leaf of a pelaminan curtain (left leaf; inner edge on the right): gold-woven songket under
	// layered, scalloped tabia drapes with tassels, a pucuak rabuang border and a gold fringe.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const scallops = (base: number, dip: number, width: number, offset: number) => {
		let d = `M${offset - width} 0 H${720 + offset} V${base}`;
		for (let x = 720 + offset; x > offset - width; x -= width) {
			d += ` Q${x - width / 2} ${dip} ${x - width} ${base}`;
		}
		return d + ' Z';
	};
	const edge = (base: number, dip: number, width: number, offset: number) => {
		let d = `M${720 + offset} ${base}`;
		for (let x = 720 + offset; x > offset - width; x -= width) {
			d += ` Q${x - width / 2} ${dip} ${x - width} ${base}`;
		}
		return d;
	};
	const layers = [
		{ base: 196, dip: 286, width: 120, offset: 0, fill: '#1a1311' },
		{ base: 132, dip: 214, width: 120, offset: 60, fill: '#9e1b1b' },
		{ base: 64, dip: 124, width: 60, offset: 0, fill: 'gold' }
	];
	const tassels = Array.from({ length: 13 }, (_, i) => i * 60);
	const shoots = Array.from({ length: 10 }, (_, i) => i * 72);
	const border = Array.from({ length: 13 }, (_, i) => 250 + i * 36);
	const star = Array.from({ length: 16 }, (_, k) => {
		const radius = k % 2 ? 3.6 : 9;
		const angle = ((k * 22.5 - 90) * Math.PI) / 180;
		return `${(36 + radius * Math.cos(angle)).toFixed(2)},${(36 + radius * Math.sin(angle)).toFixed(2)}`;
	}).join(' ');
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f8de94" />
			<stop offset="0.55" stop-color="#d4a437" />
			<stop offset="1" stop-color="#a0731f" />
		</linearGradient>
		<linearGradient
			id={`${uid}-folds`}
			x1="0"
			y1="0"
			x2="90"
			y2="0"
			gradientUnits="userSpaceOnUse"
			spreadMethod="reflect"
		>
			<stop offset="0" stop-color="#000" stop-opacity="0.3" />
			<stop offset="0.6" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#fff3d0" stop-opacity="0.08" />
		</linearGradient>
		<linearGradient
			id={`${uid}-seam`}
			x1="600"
			y1="0"
			x2="720"
			y2="0"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.35" />
		</linearGradient>
		<pattern id={`${uid}-songket`} width="72" height="72" patternUnits="userSpaceOnUse">
			<rect width="72" height="72" fill="#8e1616" />
			<g fill="none" stroke={`url(#${uid}-gold)`}>
				<path d="M36 4 L68 36 L36 68 L4 36 Z" stroke-width="1.8" />
				<path d="M36 14 L58 36 L36 58 L14 36 Z" stroke-width="1" />
			</g>
			<polygon points={star} fill={`url(#${uid}-gold)`} />
			<g fill="#e2b04a">
				<path
					d="M0 -5 L5 0 L0 5 L-5 0 Z M72 -5 L77 0 L72 5 L67 0 Z M0 67 L5 72 L0 77 L-5 72 Z M72 67 L77 72 L72 77 L67 72 Z"
				/>
				<circle cx="36" cy="0" r="1.6" />
				<circle cx="36" cy="72" r="1.6" />
				<circle cx="0" cy="36" r="1.6" />
				<circle cx="72" cy="36" r="1.6" />
			</g>
		</pattern>
		<pattern id={`${uid}-fringe`} width="6" height="46" patternUnits="userSpaceOnUse">
			<path d="M3 0 V40" stroke="#d4a437" stroke-width="2.2" />
			<circle cx="3" cy="42" r="1.8" fill="#f2cf72" />
		</pattern>
		<clipPath id={`${uid}-leaf`}><rect width="720" height="900" /></clipPath>
	</defs>

	<g clip-path={`url(#${uid}-leaf)`}>
		<!-- songket field -->
		<rect width="720" height="900" fill={`url(#${uid}-songket)`} />

		<!-- tepi: the border down the inner edge, bamboo shoots pointing to the centre -->
		<rect x="610" width="110" height="712" fill="#1a1311" />
		<path d="M616 0 V712 M622 0 V712" stroke="#d4a437" stroke-width="1.6" />
		<g fill="none" stroke={`url(#${uid}-gold)`} stroke-linejoin="round">
			{#each border as y (y)}
				<path d={`M630 ${y - 18} L700 ${y} L630 ${y + 18}`} stroke-width="1.8" />
				<path d={`M630 ${y - 9} L666 ${y} L630 ${y + 9}`} stroke-width="1.2" />
			{/each}
		</g>
		<g fill="#e2b04a">
			{#each border as y (y)}
				<path d={`M708 ${y + 13} l5 5 l-5 5 l-5 -5 Z`} />
			{/each}
		</g>
		<rect x="714" width="6" height="712" fill={`url(#${uid}-gold)`} />

		<!-- kapalo: the head panel of the songket, a row of pucuak rabuang -->
		<rect y="704" width="720" height="152" fill="#1a1311" />
		<path d="M0 712 H720 M0 718 H720 M0 842 H720 M0 848 H720" stroke="#d4a437" stroke-width="1.6" />
		<g fill="none" stroke={`url(#${uid}-gold)`} stroke-linejoin="round">
			{#each shoots as x (x)}
				<path d={`M${x + 4} 836 L${x + 36} 728 L${x + 68} 836`} stroke-width="2.4" />
				<path
					d={`M${x + 16} 836 L${x + 36} 766 L${x + 56} 836 M${x + 26} 836 L${x + 36} 800 L${x + 46} 836`}
					stroke-width="1.5"
				/>
			{/each}
		</g>
		<g fill="#e2b04a">
			{#each shoots as x (x)}
				<path d={`M${x} 728 l7 9 l-7 9 l-7 -9 Z`} />
				<circle cx={x + 36} cy="822" r="3" />
			{/each}
		</g>
		<rect y="856" width="720" height="44" fill={`url(#${uid}-fringe)`} />

		<!-- folds and the seam -->
		<rect width="720" height="900" fill={`url(#${uid}-folds)`} />
		<rect width="720" height="900" fill={`url(#${uid}-seam)`} />

		<!-- tabia: three layers of scalloped drapery, each casting a soft shadow -->
		{#each layers as layer, i (i)}
			<path
				d={scallops(layer.base + 10, layer.dip + 10, layer.width, layer.offset)}
				fill="#000"
				opacity="0.3"
			/>
			<path
				d={scallops(layer.base, layer.dip, layer.width, layer.offset)}
				fill={layer.fill === 'gold' ? `url(#${uid}-gold)` : layer.fill}
			/>
			<path
				d={edge(layer.base, layer.dip, layer.width, layer.offset)}
				fill="none"
				stroke={layer.fill === 'gold' ? '#8a5e18' : `url(#${uid}-gold)`}
				stroke-width={layer.fill === 'gold' ? 2 : 5}
			/>
			{#if layer.fill !== 'gold'}
				<path
					d={edge(layer.base - 14, layer.dip - 14, layer.width, layer.offset)}
					fill="none"
					stroke="#e2b04a"
					stroke-width="3"
					stroke-dasharray="0.1 9"
					stroke-linecap="round"
				/>
			{/if}
		{/each}
		<!-- rod -->
		<rect width="720" height="16" fill={`url(#${uid}-gold)`} />
		<rect y="16" width="720" height="4" fill="#5a3b10" />
		<!-- tassels from the points of the gold scallops -->
		{#each tassels as x (x)}
			<g class="nus-sway" style="--t: 5s; --origin: 50% 0%">
				<circle cx={x} cy="70" r="5" fill={`url(#${uid}-gold)`} />
				<path d={`M${x - 4} 74 L${x - 7} 116 L${x + 7} 116 L${x + 4} 74 Z`} fill="#d4a437" />
				<path
					d={`M${x - 3} 80 V114 M${x} 80 V116 M${x + 3} 80 V114`}
					stroke="#8a5e18"
					stroke-width="0.9"
				/>
				<rect x={x - 5} y="82" width="10" height="4" fill="#9e1b1b" />
			</g>
		{/each}
	</g>
</svg>
