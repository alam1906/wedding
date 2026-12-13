<script lang="ts">
	import { BETAWI, teethRow } from './betawi.js';
	// One leaf of a Betawi house door (drawn as the left leaf, inner edge on the right):
	// green jalusi (krepyak) louvres in a carved frame, a krawangan transom, and a red lisplang
	// with gigi balang teeth along the top.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const teeth = teethRow(-8, 54, 728, 54, 24, 30);
	const panels = [
		{ x: 112, w: 278 },
		{ x: 418, w: 272 }
	];
	const louvreRows = [
		{ y: 280, h: 260 },
		{ y: 680, h: 162 }
	];
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-slat`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#5cc79f" />
			<stop offset="0.18" stop-color="#1c946f" />
			<stop offset="0.75" stop-color="#00694f" />
			<stop offset="1" stop-color="#00382a" />
		</linearGradient>
		<pattern id={`${uid}-jalusi`} width="40" height="13" patternUnits="userSpaceOnUse">
			<rect width="40" height="13" fill={`url(#${uid}-slat)`} />
			<rect y="12" width="40" height="1" fill="#002a20" />
		</pattern>
		<pattern id={`${uid}-krawangan`} width="44" height="44" patternUnits="userSpaceOnUse">
			<rect width="44" height="44" fill="#00563f" />
			<g transform="translate(22 22)" fill={BETAWI.cream}>
				{#each [0, 90, 180, 270] as angle (angle)}
					<ellipse cy="-9" rx="4.6" ry="8" transform={`rotate(${angle + 45})`} />
				{/each}
				<circle r="4" fill={BETAWI.yellow} />
			</g>
			<path
				d="M0 -6 L6 0 L0 6 L-6 0 Z M44 -6 L50 0 L44 6 L38 0 Z M0 38 L6 44 L0 50 L-6 44 Z M44 38 L50 44 L44 50 L38 44 Z"
				fill={BETAWI.red}
			/>
		</pattern>
		<linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#005a43" />
			<stop offset="0.5" stop-color="#007a5b" />
			<stop offset="1" stop-color="#005a43" />
		</linearGradient>
		<linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#a86f04" />
			<stop offset="0.5" stop-color="#ffe38a" />
			<stop offset="1" stop-color="#b57a08" />
		</linearGradient>
		<linearGradient id={`${uid}-red`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#e0283f" />
			<stop offset="1" stop-color="#9c0b22" />
		</linearGradient>
	</defs>

	<!-- wall and frame -->
	<rect width="720" height="900" fill="#f6e0a4" />
	<rect x="0" y="0" width="34" height="900" fill="#efd28c" />
	<path d="M34 0 V900" stroke={BETAWI.green} stroke-width="3" />

	<!-- krawangan transom -->
	<rect x="40" y="94" width="700" height="146" fill={BETAWI.yellow} />
	<rect x="52" y="106" width="676" height="122" fill={`url(#${uid}-krawangan)`} />
	<rect x="52" y="106" width="676" height="122" fill="none" stroke={BETAWI.red} stroke-width="3" />
	<rect x="40" y="240" width="700" height="14" fill={BETAWI.green} />
	<path d="M40 244 H740" stroke={BETAWI.yellow} stroke-width="2" />

	<!-- door jamb -->
	<rect x="40" y="254" width="40" height="618" fill={BETAWI.yellow} />
	<path d="M48 254 V872 M72 254 V872" stroke={BETAWI.green} stroke-width="2" />

	<!-- the leaf: stiles and rails -->
	<rect x="84" y="254" width="640" height="618" fill={`url(#${uid}-wood)`} />
	{#each panels as p (p.x)}
		{#each louvreRows as row (row.y)}
			<rect x={p.x} y={row.y} width={p.w} height={row.h} fill={`url(#${uid}-jalusi)`} />
			<rect
				x={p.x - 5}
				y={row.y - 5}
				width={p.w + 10}
				height={row.h + 10}
				fill="none"
				stroke={BETAWI.yellow}
				stroke-width="3"
			/>
			<rect x={p.x} y={row.y} width={p.w} height="8" fill="#002a20" opacity="0.45" />
		{/each}
		<!-- carved middle panel: a wajik (lozenge) with a kembang -->
		<rect x={p.x} y="568" width={p.w} height="84" fill="#00563f" />
		<rect
			x={p.x - 5}
			y="563"
			width={p.w + 10}
			height="94"
			fill="none"
			stroke={BETAWI.yellow}
			stroke-width="3"
		/>
		<g transform={`translate(${p.x + p.w / 2} 610)`}>
			<path d="M-70 0 L0 -32 L70 0 L0 32 Z" fill={BETAWI.yellow} />
			<path d="M-56 0 L0 -25 L56 0 L0 25 Z" fill={BETAWI.red} />
			{#each [0, 60, 120, 180, 240, 300] as angle (angle)}
				<ellipse cy="-9" rx="4.4" ry="8" fill={BETAWI.yellow} transform={`rotate(${angle})`} />
			{/each}
			<circle r="5" fill={BETAWI.cream} />
			<path
				d="M-118 -30 Q-96 -30 -94 -8 M118 -30 Q96 -30 94 -8 M-118 30 Q-96 30 -94 8 M118 30 Q96 30 94 8"
				fill="none"
				stroke={BETAWI.yellow}
				stroke-width="2.4"
			/>
		</g>
	{/each}

	<!-- meeting stile and brass handle -->
	<rect x="692" y="254" width="28" height="618" fill="#004a37" />
	<path d="M694 254 V872" stroke={BETAWI.yellow} stroke-width="2" />
	<rect x="672" y="508" width="14" height="110" rx="7" fill={`url(#${uid}-brass)`} />
	<circle cx="679" cy="500" r="9" fill={`url(#${uid}-brass)`} />
	<circle cx="679" cy="626" r="9" fill={`url(#${uid}-brass)`} />

	<!-- sill -->
	<rect y="872" width="720" height="28" fill="#6a1a17" />
	<path d="M0 874 H720" stroke={BETAWI.yellow} stroke-width="2" />

	<!-- lisplang with gigi balang -->
	<rect y="0" width="720" height="94" fill={BETAWI.deep} />
	<rect y="0" width="720" height="46" fill={`url(#${uid}-red)`} />
	<path d="M0 8 H720" stroke="#8f0b22" stroke-width="3" />
	<path d="M0 38 H720" stroke={BETAWI.yellow} stroke-width="2" />
	<g fill={BETAWI.yellow}>
		{#each Array.from({ length: 24 }, (_, i) => i * 30 + 15) as x (x)}
			<path d={`M${x} 23 l7 -7 l7 7 l-7 7 Z`} />
		{/each}
	</g>
	<rect y="46" width="720" height="8" fill={BETAWI.green} />
	<path d={teeth.teeth} fill={BETAWI.yellow} stroke="#a86f04" stroke-width="1" />
	<path d={teeth.holes} fill={BETAWI.red} />
</svg>
