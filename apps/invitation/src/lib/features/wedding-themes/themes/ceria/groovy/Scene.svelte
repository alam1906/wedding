<script lang="ts">
	import { GLINT, GROOVY, STRIPES, petals, wave } from './groovy.js';
	// A 70s sunset poster: a barred sun over a spinning sunburst, a flowing rainbow ribbon,
	// rolling olive hills, a warped checkerboard floor, swaying daisies and a disco ball.
	const uid = $props.id();
	const SUN = { x: 720, y: 396, r: 226 };

	const rays = Array.from({ length: 18 }, (_, i) => {
		const a0 = (i / 18) * Math.PI * 2;
		const a1 = a0 + Math.PI / 18;
		const p = (a: number) =>
			`${(SUN.x + Math.cos(a) * 1300).toFixed(1)} ${(SUN.y + Math.sin(a) * 1300).toFixed(1)}`;
		return `M${SUN.x} ${SUN.y} L${p(a0)} L${p(a1)} Z`;
	}).join(' ');
	const bars = [5, 8, 11, 14, 17, 20, 24].map((h, i) => ({
		y: SUN.y + 38 + i * 22 + i * i * 1.2,
		h
	}));

	// Rainbow ribbon: five stripes riding one wave; the group slides one period to loop.
	const RIBBON = { y: 612, amp: 58, period: 720, w: 22 };
	const ribbon = wave(
		-RIBBON.period,
		1440 + RIBBON.period * 2,
		RIBBON.y,
		RIBBON.amp,
		RIBBON.period
	);
	const ribbonStripes = STRIPES.map((color, i) => ({ color, dy: (i - 2) * RIBBON.w }));

	// Warped checkerboard floor converging on the sun.
	const FLOOR = { top: 818, vy: 560, rows: 6, cols: 17, step: 96 };
	const floorPoint = (j: number, k: number) => {
		const t = Math.pow(k / FLOOR.rows, 1.45);
		const y = FLOOR.top + (900 - FLOOR.top) * t;
		const xb = 720 + (j - FLOOR.cols) * FLOOR.step;
		const x = 720 + ((xb - 720) * (y - FLOOR.vy)) / (900 - FLOOR.vy);
		const warpX = x + 16 * Math.sin(t * Math.PI);
		const warpY = y + 5 * Math.sin(x / 150) * t;
		return `${warpX.toFixed(1)} ${warpY.toFixed(1)}`;
	};
	const tiles = { dark: '', light: '' };
	for (let k = 0; k < FLOOR.rows; k++) {
		for (let j = 0; j < FLOOR.cols * 2; j++) {
			const quad = `M${floorPoint(j, k)} L${floorPoint(j + 1, k)} L${floorPoint(j + 1, k + 1)} L${floorPoint(j, k + 1)} Z `;
			if ((j + k) % 2) tiles.dark += quad;
			else tiles.light += quad;
		}
	}

	// Disco ball facets: an orthographic sphere grid, shaded towards the top-left light.
	const BALL = { x: 1186, y: 196, r: 74 };
	const TONES = ['#ffffff', '#ece2d4', '#c4b29d', '#8c7866', GROOVY.mustard, GROOVY.pink];
	const facets: string[] = TONES.map(() => '');
	const LATS = 11;
	const LONS = 14;
	for (let a = 0; a < LATS; a++) {
		for (let b = 0; b < LONS; b++) {
			const lat0 = -Math.PI / 2 + (Math.PI * a) / LATS;
			const lat1 = lat0 + Math.PI / LATS;
			const lon0 = -Math.PI / 2 + (Math.PI * b) / LONS;
			const lon1 = lon0 + Math.PI / LONS;
			const pt = (lat: number, lon: number) =>
				`${(BALL.x + BALL.r * Math.cos(lat) * Math.sin(lon)).toFixed(1)} ${(BALL.y + BALL.r * Math.sin(lat)).toFixed(1)}`;
			const lat = (lat0 + lat1) / 2;
			const lon = (lon0 + lon1) / 2;
			const nx = Math.cos(lat) * Math.sin(lon);
			const ny = Math.sin(lat);
			const nz = Math.cos(lat) * Math.cos(lon);
			const light = -0.55 * nx - 0.6 * ny + 0.58 * nz + (((a * 7 + b * 13) % 5) - 2) * 0.09;
			const hash = (a * 31 + b * 17) % 23;
			const tone =
				hash === 3 || hash === 19
					? 4
					: hash === 11 || hash === 7
						? 5
						: light > 0.62
							? 0
							: light > 0.3
								? 1
								: light > 0
									? 2
									: 3;
			facets[tone] +=
				`M${pt(lat0, lon0)} L${pt(lat0, lon1)} L${pt(lat1, lon1)} L${pt(lat1, lon0)} Z `;
		}
	}
	const glints = [
		{ x: 1092, y: 142, s: 17, c: GROOVY.mustard },
		{ x: 1290, y: 128, s: 12, c: GROOVY.tomato },
		{ x: 1262, y: 300, s: 21, c: GROOVY.mustard },
		{ x: 1112, y: 292, s: 11, c: GROOVY.orange },
		{ x: 1360, y: 230, s: 9, c: GROOVY.pink },
		{ x: 1006, y: 236, s: 10, c: GROOVY.tomato },
		{ x: 420, y: 118, s: 13, c: GROOVY.orange },
		{ x: 560, y: 70, s: 9, c: GROOVY.mustard },
		{ x: 900, y: 92, s: 15, c: GROOVY.tomato },
		{ x: 350, y: 330, s: 10, c: GROOVY.mustard },
		{ x: 1010, y: 410, s: 12, c: GROOVY.orange },
		{ x: 440, y: 470, s: 8, c: GROOVY.tomato }
	];
	const spots = [
		{ x: 980, y: 160, r: 5, c: GROOVY.pink },
		{ x: 1330, y: 340, r: 4, c: GROOVY.mustard },
		{ x: 860, y: 300, r: 4, c: GROOVY.orange },
		{ x: 1400, y: 120, r: 6, c: GROOVY.pink },
		{ x: 300, y: 230, r: 5, c: GROOVY.pink },
		{ x: 500, y: 260, r: 4, c: GROOVY.orange },
		{ x: 1060, y: 360, r: 5, c: GROOVY.mustard }
	];

	const daisies = [
		{ x: 192, y: 566, r: 92, bend: -26, tone: 0, t: 5.6 },
		{ x: 352, y: 712, r: 56, bend: 14, tone: 1, t: 4.4 },
		{ x: 58, y: 742, r: 56, bend: 10, tone: 2, t: 5 },
		{ x: 1252, y: 556, r: 98, bend: 24, tone: 0, t: 6.2 },
		{ x: 1092, y: 718, r: 56, bend: -14, tone: 2, t: 4.8 },
		{ x: 1392, y: 736, r: 58, bend: -10, tone: 1, t: 5.3 },
		{ x: 566, y: 832, r: 30, bend: 6, tone: 1, t: 3.8 },
		{ x: 878, y: 842, r: 32, bend: -6, tone: 0, t: 4.2 }
	];
	const PETAL_TONES = [
		{ petal: GROOVY.paper, heart: GROOVY.mustard, eye: GROOVY.orange },
		{ petal: GROOVY.pink, heart: GROOVY.mustard, eye: GROOVY.tomato },
		{ petal: GROOVY.mustard, heart: GROOVY.tomato, eye: GROOVY.choc }
	];
</script>

{#snippet daisy(d: (typeof daisies)[number])}
	{@const tone = PETAL_TONES[d.tone]}
	{@const sw = Math.max(2, d.r * 0.05)}
	<g class="cr-sway" style={`--t: ${d.t}s; --origin: 50% 100%`}>
		<path
			d={`M${d.x} ${d.y} C${d.x + d.bend} ${d.y + (906 - d.y) * 0.4} ${d.x - d.bend * 0.4} ${d.y + (906 - d.y) * 0.7} ${d.x + d.bend * 0.3} 906`}
			fill="none"
			stroke={GROOVY.choc}
			stroke-width={d.r * 0.16 + 4}
			stroke-linecap="round"
		/>
		<path
			d={`M${d.x} ${d.y} C${d.x + d.bend} ${d.y + (906 - d.y) * 0.4} ${d.x - d.bend * 0.4} ${d.y + (906 - d.y) * 0.7} ${d.x + d.bend * 0.3} 906`}
			fill="none"
			stroke={GROOVY.olive}
			stroke-width={d.r * 0.16}
			stroke-linecap="round"
		/>
		{#each [-1, 1] as side (side)}
			<ellipse
				cx={d.x + side * d.r * 0.42 + d.bend * 0.3}
				cy={d.y + d.r * 1.55}
				rx={d.r * 0.42}
				ry={d.r * 0.17}
				transform={`rotate(${side * -28} ${d.x + side * d.r * 0.42 + d.bend * 0.3} ${d.y + d.r * 1.55})`}
				fill={GROOVY.olive}
				stroke={GROOVY.choc}
				stroke-width={sw}
			/>
		{/each}
		<g transform={`translate(${d.x} ${d.y})`}>
			{#each petals(14, d.tone * 9) as angle (angle)}
				<ellipse
					cx="0"
					cy={-d.r * 0.6}
					rx={d.r * 0.19}
					ry={d.r * 0.42}
					transform={`rotate(${angle})`}
					fill={tone.petal}
					stroke={GROOVY.choc}
					stroke-width={sw}
				/>
			{/each}
			<circle r={d.r * 0.34} fill={tone.heart} stroke={GROOVY.choc} stroke-width={sw} />
			<circle r={d.r * 0.2} fill={tone.eye} />
			<circle cx={-d.r * 0.1} cy={-d.r * 0.12} r={d.r * 0.07} fill={GROOVY.paper} opacity="0.85" />
		</g>
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fdf2dd" />
			<stop offset="0.55" stop-color="#fbe2b6" />
			<stop offset="0.8" stop-color="#f8cf94" />
		</linearGradient>
		<linearGradient id={`${uid}-sun`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f8cf5f" />
			<stop offset="0.38" stop-color={GROOVY.mustard} />
			<stop offset="0.66" stop-color={GROOVY.orange} />
			<stop offset="1" stop-color={GROOVY.tomato} />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0.45" stop-color="#ffd98a" stop-opacity="0.7" />
			<stop offset="1" stop-color="#ffd98a" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-ball-shine`} cx="0.32" cy="0.28" r="0.7">
			<stop offset="0" stop-color="#ffffff" stop-opacity="0.75" />
			<stop offset="0.35" stop-color="#ffffff" stop-opacity="0" />
			<stop offset="1" stop-color="#3b2516" stop-opacity="0.35" />
		</radialGradient>
		<mask id={`${uid}-bars`} maskUnits="userSpaceOnUse" x="0" y="0" width="1440" height="900">
			<circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill="#fff" />
			{#each bars as bar (bar.y)}
				<rect x="400" y={bar.y} width="640" height={bar.h} fill="#000" />
			{/each}
		</mask>
		<clipPath id={`${uid}-ball`}>
			<circle cx={BALL.x} cy={BALL.y} r={BALL.r} />
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />

	<!-- slow-spinning sunburst -->
	<g class="cr-depth" style="--d: 0.06">
		<path class="cr-spin" style="--t: 160s" d={rays} fill={GROOVY.mustard} opacity="0.16" />
	</g>

	<!-- corner rainbow -->
	<g class="cr-depth" style="--d: 0.12">
		<g class="cr-float" style="--t: 6s">
			<circle cx="-40" cy="-60" r="270" fill="none" stroke={GROOVY.choc} stroke-width="128" />
			{#each STRIPES as color, i (color)}
				<circle cx="-40" cy="-60" r={318 - i * 24} fill="none" stroke={color} stroke-width="20" />
			{/each}
		</g>
	</g>

	<!-- the barred sun -->
	<circle
		class="cr-glow"
		style="--t: 4.5s"
		cx={SUN.x}
		cy={SUN.y}
		r={SUN.r + 90}
		fill={`url(#${uid}-halo)`}
	/>
	<g class="cr-depth" style="--d: 0.1">
		<circle cx={SUN.x} cy={SUN.y} r={SUN.r} fill={`url(#${uid}-sun)`} mask={`url(#${uid}-bars)`} />
		<path
			d={`M${SUN.x - SUN.r * 0.62} ${SUN.y - SUN.r * 0.52} A${SUN.r * 0.82} ${SUN.r * 0.82} 0 0 1 ${SUN.x + SUN.r * 0.1} ${SUN.y - SUN.r * 0.8}`}
			fill="none"
			stroke="#fff3cf"
			stroke-width="10"
			stroke-linecap="round"
			opacity="0.7"
		/>
	</g>

	<!-- disco light spots and glints -->
	{#each spots as spot, i (i)}
		<circle
			class="cr-twinkle"
			style={`--t: ${2.6 + (i % 3) * 0.7}s; --delay: ${(i * 0.53).toFixed(2)}s`}
			cx={spot.x}
			cy={spot.y}
			r={spot.r}
			fill={spot.c}
		/>
	{/each}
	{#each glints as g, i (i)}
		<path
			class="cr-twinkle"
			style={`--t: ${2.2 + (i % 4) * 0.6}s; --delay: ${(i * 0.37).toFixed(2)}s`}
			transform={`translate(${g.x} ${g.y}) scale(${g.s})`}
			d={GLINT}
			fill={g.c}
		/>
	{/each}

	<!-- the flowing rainbow ribbon -->
	<g class="cr-depth" style="--d: 0.18">
		<g class="cr-float" style="--t: 5s">
			<g class="gv-flow">
				<path
					d={ribbon}
					fill="none"
					stroke={GROOVY.choc}
					stroke-width={RIBBON.w * 5 + 10}
					stroke-linejoin="round"
				/>
				{#each ribbonStripes as stripe (stripe.color)}
					<path
						d={ribbon}
						transform={`translate(0 ${stripe.dy})`}
						fill="none"
						stroke={stripe.color}
						stroke-width={RIBBON.w + 1}
					/>
				{/each}
			</g>
		</g>
	</g>

	<!-- rolling hills with contour stripes -->
	<g class="cr-depth" style="--d: 0.22">
		<path
			d="M-20 760 C110 650 290 650 430 730 S690 700 820 704 S1090 630 1240 706 S1410 700 1460 690 V900 H-20 Z"
			fill="#a6b356"
			stroke={GROOVY.choc}
			stroke-width="4"
		/>
		<path
			d="M-20 788 C110 690 290 690 430 762 S690 736 820 740 S1090 672 1240 742 S1410 736 1460 728"
			fill="none"
			stroke="#c4cd77"
			stroke-width="8"
			stroke-linecap="round"
		/>
	</g>
	<g class="cr-depth" style="--d: 0.3">
		<path
			d="M-20 810 C120 730 260 728 390 790 S600 800 720 776 S960 752 1080 792 S1310 726 1460 804 V900 H-20 Z"
			fill={GROOVY.olive}
			stroke={GROOVY.choc}
			stroke-width="4"
		/>
		<path
			d="M-20 838 C120 762 260 760 390 820 S600 830 720 806 S960 784 1080 822 S1310 758 1460 832"
			fill="none"
			stroke="#93a447"
			stroke-width="9"
			stroke-linecap="round"
		/>
	</g>

	<!-- warped checkerboard floor -->
	<g class="cr-depth" style="--d: 0.36">
		<path d={tiles.light} fill={GROOVY.cream} />
		<path d={tiles.dark} fill={GROOVY.choc} />
		<path d={`M-20 ${FLOOR.top} H1460`} stroke={GROOVY.mustard} stroke-width="8" />
		<path d={`M-20 ${FLOOR.top - 5} H1460`} stroke={GROOVY.choc} stroke-width="3" />
		<path d={`M-20 ${FLOOR.top + 5} H1460`} stroke={GROOVY.choc} stroke-width="3" />
	</g>

	<!-- disco ball on its string -->
	<g class="cr-depth" style="--d: 0.2">
		<g class="cr-sway" style="--t: 4.6s; --origin: 50% 0%">
			<path d={`M${BALL.x} -20 V${BALL.y - BALL.r - 8}`} stroke={GROOVY.choc} stroke-width="3" />
			<rect
				x={BALL.x - 12}
				y={BALL.y - BALL.r - 12}
				width="24"
				height="14"
				rx="3"
				fill={GROOVY.mustard}
				stroke={GROOVY.choc}
				stroke-width="3"
			/>
			<circle cx={BALL.x} cy={BALL.y} r={BALL.r} fill="#7d6a58" />
			<g clip-path={`url(#${uid}-ball)`} stroke="#6d5a49" stroke-width="0.9">
				{#each facets as d, i (i)}
					{#if d}<path {d} fill={TONES[i]} />{/if}
				{/each}
			</g>
			<circle cx={BALL.x} cy={BALL.y} r={BALL.r} fill={`url(#${uid}-ball-shine)`} />
			<circle
				cx={BALL.x}
				cy={BALL.y}
				r={BALL.r}
				fill="none"
				stroke={GROOVY.choc}
				stroke-width="4"
			/>
			<path
				class="cr-twinkle"
				style="--t: 1.8s"
				transform={`translate(${BALL.x - 30} ${BALL.y - 30}) scale(20)`}
				d={GLINT}
				fill="#fffdf5"
			/>
		</g>
	</g>

	<!-- daisies sway in the foreground -->
	<g class="cr-depth" style="--d: 0.44">
		{#each daisies as d, i (i)}
			{@render daisy(d)}
		{/each}
	</g>
</svg>
