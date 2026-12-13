<script lang="ts">
	import {
		BLOB,
		HEART,
		PUFFS,
		SHADES,
		SPARKLE,
		dome,
		drip,
		spiral,
		sugar,
		type CandyName
	} from './candy.js';
	// A candy-pop sky: a soft rainbow over gumdrop hills, bouquets of glossy heart balloons
	// bobbing either side, lollipops swaying, and a little rainbow wedding cake in the middle.
	const uid = $props.id();
	const fill = (c: CandyName) => `url(#${uid}-${c})`;

	const rainbow = [
		{ r: 478, c: '#FFB8D2' },
		{ r: 452, c: '#FFE98F' },
		{ r: 426, c: '#AEEBD8' },
		{ r: 400, c: '#B3E1FF' },
		{ r: 374, c: '#D8C6FF' }
	];
	const sparkles = Array.from({ length: 22 }, (_, i) => ({
		x: (i * 271 + 64) % 1440,
		y: 40 + ((i * 113) % 520),
		s: 0.7 + ((i * 7) % 6) / 6,
		c: ['#FFFFFF', '#FFE066', '#FFFFFF', '#FFC2D8'][i % 4],
		delay: ((i * 0.53) % 3.4).toFixed(2),
		t: (2.6 + ((i * 3) % 5) * 0.4).toFixed(1)
	}));
	const skyClouds = [
		{ x: 190, y: 110, s: 1.1, t: 34 },
		{ x: 720, y: 96, s: 0.95, t: 40 },
		{ x: 1270, y: 120, s: 1.2, t: 38 },
		{ x: 560, y: 250, s: 0.62, t: 30 },
		{ x: 905, y: 262, s: 0.58, t: 32 }
	];
	const horizonClouds = [
		{ x: 300, y: 688, s: 1.1, t: 44 },
		{ x: 1140, y: 684, s: 1.2, t: 48 }
	];
	const blobs: { x: number; y: number; r: number; c: CandyName; t: number }[] = [
		{ x: 70, y: 250, r: 44, c: 'lilac', t: 6.2 },
		{ x: 1395, y: 300, r: 48, c: 'pink', t: 7 },
		{ x: 470, y: 120, r: 22, c: 'mint', t: 5.2 },
		{ x: 990, y: 150, r: 26, c: 'lemon', t: 5.8 },
		{ x: 610, y: 330, r: 14, c: 'sky', t: 4.6 },
		{ x: 838, y: 360, r: 12, c: 'pink', t: 4.2 }
	];
	const bubbles = [
		{ x: 405, y: 300, r: 13 },
		{ x: 438, y: 262, r: 7 },
		{ x: 1045, y: 330, r: 15 },
		{ x: 1010, y: 292, r: 8 },
		{ x: 640, y: 180, r: 9 },
		{ x: 812, y: 200, r: 11 }
	];
	type Balloon = { x: number; y: number; s: number; c: CandyName; round?: boolean; t: number };
	const bouquets: { kx: number; ky: number; balloons: Balloon[] }[] = [
		{
			kx: 262,
			ky: 700,
			balloons: [
				{ x: 100, y: 470, s: 0.78, c: 'mint', t: 3.8 },
				{ x: 170, y: 300, s: 1.2, c: 'pink', t: 4.4 },
				{ x: 312, y: 222, s: 1, c: 'lilac', t: 5.1 },
				{ x: 268, y: 430, s: 0.92, c: 'lemon', round: true, t: 4.7 }
			]
		},
		{
			kx: 1178,
			ky: 700,
			balloons: [
				{ x: 1346, y: 476, s: 0.78, c: 'lemon', t: 4 },
				{ x: 1278, y: 292, s: 1.2, c: 'sky', t: 4.6 },
				{ x: 1128, y: 226, s: 1, c: 'pink', t: 5.3 },
				{ x: 1176, y: 432, s: 0.92, c: 'lilac', round: true, t: 4.2 }
			]
		}
	];
	const lollies: { x: number; top: number; r: number; c: CandyName; bow: string; t: number }[] = [
		{ x: 408, top: 612, r: 50, c: 'pink', bow: '#8BE3C9', t: 6.5 },
		{ x: 1032, top: 632, r: 42, c: 'sky', bow: '#FF8FB8', t: 5.6 }
	];
	const backDrops: { x: number; w: number; h: number; c: CandyName }[] = [
		{ x: 330, w: 72, h: 72, c: 'lemon' },
		{ x: 598, w: 60, h: 54, c: 'mint' },
		{ x: 842, w: 60, h: 54, c: 'lemon' },
		{ x: 1110, w: 72, h: 72, c: 'lilac' }
	];
	const frontDrops: { x: number; w: number; h: number; c: CandyName }[] = [
		{ x: 30, w: 104, h: 136, c: 'mint' },
		{ x: 190, w: 80, h: 92, c: 'pink' },
		{ x: 528, w: 78, h: 78, c: 'sky' },
		{ x: 912, w: 78, h: 78, c: 'pink' },
		{ x: 1250, w: 80, h: 92, c: 'mint' },
		{ x: 1410, w: 104, h: 136, c: 'lemon' }
	];
	const frosting = `M0 866 Q20 850 40 866${Array.from({ length: 35 }, (_, i) => ` T${80 + i * 40} 866`).join('')} V900 H0 Z`;
	const frostingEdge = frosting.replace(/ V900 H0 Z$/, '');
	const sprinkles = Array.from({ length: 46 }, (_, i) => ({
		x: 14 + ((i * 157) % 1420),
		y: 878 + ((i * 29) % 18),
		a: (i * 67) % 180,
		c: ['#FFE066', '#8BE3C9', '#C3A6FF', '#8FD3FF', '#FFFFFF'][i % 5]
	}));
	const cakeDots = [668, 690, 712, 734, 756, 778];
</script>

{#snippet cloud(x: number, y: number, s: number, shade: string)}
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<g fill={shade}>
			{#each PUFFS as [cx, cy, r], i (i)}<circle {cx} cy={cy + 9} {r} />{/each}
			<rect x="-86" y="6" width="182" height="34" rx="17" />
		</g>
		<g fill="#fff">
			{#each PUFFS as [cx, cy, r], i (i)}<circle {cx} {cy} {r} />{/each}
			<rect x="-86" y="-2" width="182" height="34" rx="17" />
		</g>
		<ellipse cx="-4" cy="-44" rx="16" ry="6" fill="#fff" opacity="0.9" transform="rotate(-14)" />
	</g>
{/snippet}

{#snippet gloss(rx: number, ry: number, x: number, y: number)}
	<ellipse cx={x} cy={y} {rx} {ry} fill="#fff" opacity="0.72" transform={`rotate(-38 ${x} ${y})`} />
	<circle cx={x + rx * 1.15} cy={y - ry * 1.6} r={ry * 0.45} fill="#fff" opacity="0.85" />
{/snippet}

{#snippet gumdrop(d: { x: number; w: number; h: number; c: CandyName }, base: number, seed: number)}
	<path d={dome(d.x, base, d.w, d.h)} fill={fill(d.c)} />
	{#each sugar(d.x, base, d.w, d.h, seed) as grain, k (k)}
		<circle cx={grain.x} cy={grain.y} r={grain.r} fill="#fff" opacity="0.55" />
	{/each}
	{@render gloss(d.w * 0.16, d.h * 0.09, d.x - d.w * 0.42, base - d.h * 0.66)}
{/snippet}

{#snippet balloon(b: Balloon)}
	<g transform={`translate(${b.x} ${b.y}) scale(${b.s})`}>
		<g class="cr-sway" style={`--t: ${b.t * 1.3}s; --origin: 50% 100%`}>
			<g class="pp-jelly" style={`--t: ${b.t}s`}>
				{#if b.round}
					<ellipse rx="40" ry="46" fill={fill(b.c)} />
				{:else}
					<path d={HEART} fill={fill(b.c)} />
				{/if}
				<path d="M-6 53 L6 53 L0 42 Z" fill={SHADES.find((s) => s.name === b.c)?.deep} />
				<path
					d={b.round ? 'M-26 -10 C-26 -26 -14 -36 0 -38' : 'M-38 -16 C-40 -32 -32 -42 -20 -43'}
					fill="none"
					stroke="#fff"
					stroke-width="7"
					stroke-linecap="round"
					opacity="0.75"
				/>
				<circle cx={b.round ? 12 : -8} cy={b.round ? -36 : -28} r="4" fill="#fff" opacity="0.85" />
			</g>
		</g>
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-air`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#B7E2FF" />
			<stop offset="0.38" stop-color="#E3D8FF" />
			<stop offset="0.68" stop-color="#FFD8E8" />
			<stop offset="1" stop-color="#FFF1E4" />
		</linearGradient>
		<radialGradient id={`${uid}-sun`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#FFF6C9" stop-opacity="0.95" />
			<stop offset="0.5" stop-color="#FFE9A8" stop-opacity="0.45" />
			<stop offset="1" stop-color="#FFE066" stop-opacity="0" />
		</radialGradient>
		{#each SHADES as shade (shade.name)}
			<radialGradient id={`${uid}-${shade.name}`} cx="0.38" cy="0.34" r="0.78" fx="0.32" fy="0.26">
				<stop offset="0" stop-color={shade.light} />
				<stop offset="0.45" stop-color={shade.base} />
				<stop offset="1" stop-color={shade.deep} />
			</radialGradient>
		{/each}
		<linearGradient id={`${uid}-far`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#E9DEFF" />
			<stop offset="1" stop-color="#D9CBFF" />
		</linearGradient>
		<linearGradient id={`${uid}-near`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#D3F6EA" />
			<stop offset="1" stop-color="#B5EBDA" />
		</linearGradient>
		<linearGradient id={`${uid}-frosting`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#FFC9DD" />
			<stop offset="1" stop-color="#FFA9C9" />
		</linearGradient>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-air)`} />
	<circle class="cr-glow" cx="720" cy="620" r="420" fill={`url(#${uid}-sun)`} style="--t: 5s" />

	<!-- soft rainbow arch -->
	<g class="cr-depth" style="--d: 0.08">
		<g fill="none" stroke-width="27" opacity="0.85">
			{#each rainbow as band (band.r)}
				<path
					d={`M${720 - band.r} 860 A${band.r} ${band.r} 0 0 1 ${720 + band.r} 860`}
					stroke={band.c}
				/>
			{/each}
		</g>
		<path
			d="M254 860 A466 466 0 0 1 1186 860"
			fill="none"
			stroke="#fff"
			stroke-width="3"
			opacity="0.5"
		/>
	</g>

	<!-- sparkles twinkling across the sky -->
	{#each sparkles as sp, i (i)}
		<g transform={`translate(${sp.x} ${sp.y}) scale(${sp.s})`}>
			<path
				class="pp-sparkle"
				style={`--delay: ${sp.delay}s; --t: ${sp.t}s`}
				d={SPARKLE}
				fill={sp.c}
			/>
		</g>
	{/each}

	<g class="cr-depth" style="--d: 0.2">
		{#each skyClouds as c, i (i)}
			<g class="cr-drift" style={`--t: ${c.t}s`}>{@render cloud(c.x, c.y, c.s, '#EADFFF')}</g>
		{/each}
	</g>

	<!-- glossy jelly blobs and soap bubbles -->
	<g class="cr-depth" style="--d: 0.38">
		{#each blobs as b, i (i)}
			<g class="cr-float" style={`--t: ${b.t}s`}>
				<g transform={`translate(${b.x} ${b.y})`}>
					<g class="pp-wobble" style={`--t: ${b.t * 0.8}s`}>
						<path d={BLOB} transform={`scale(${b.r})`} fill={fill(b.c)} />
						{@render gloss(b.r * 0.26, b.r * 0.13, -b.r * 0.4, -b.r * 0.38)}
					</g>
				</g>
			</g>
		{/each}
		{#each bubbles as b, i (i)}
			<g class="cr-float" style={`--t: ${4 + (i % 3)}s`}>
				<circle
					cx={b.x}
					cy={b.y}
					r={b.r}
					fill="#fff"
					fill-opacity="0.22"
					stroke="#fff"
					stroke-width="2"
				/>
				<circle cx={b.x - b.r * 0.38} cy={b.y - b.r * 0.38} r={b.r * 0.22} fill="#fff" />
			</g>
		{/each}
	</g>

	<!-- rolling pastel hills -->
	<path
		d="M0 720 C120 652 240 664 340 704 C430 650 560 640 640 690 C720 646 820 650 900 690 C980 640 1120 650 1190 702 C1270 660 1380 652 1440 690 V900 H0 Z"
		fill={`url(#${uid}-far)`}
	/>
	{#each horizonClouds as c, i (i)}
		<g class="cr-drift" style={`--t: ${c.t}s`}>{@render cloud(c.x, c.y, c.s, '#F5DCEB')}</g>
	{/each}
	<path
		d="M0 790 C140 742 260 752 380 782 C520 744 620 748 720 772 C820 748 920 744 1060 782 C1180 752 1300 742 1440 790 V900 H0 Z"
		fill={`url(#${uid}-near)`}
	/>
	{#each backDrops as d, i (i)}{@render gumdrop(d, 812, i + 3)}{/each}

	<!-- balloon bouquets either side -->
	<g class="cr-depth" style="--d: 0.55">
		{#each bouquets as bq, q (q)}
			<g class="cr-float" style={`--t: ${5 + q}s`}>
				<g fill="none" stroke="#fff" stroke-width="2" opacity="0.95">
					{#each bq.balloons as b, i (i)}
						<path
							d={`M${b.x} ${b.y + 52 * b.s} Q${(b.x + bq.kx) / 2 + (i % 2 ? 22 : -22)} ${(b.y + bq.ky) / 2 + 40} ${bq.kx} ${bq.ky}`}
						/>
					{/each}
					<path d={`M${bq.kx} ${bq.ky} q-10 40 6 80 q10 30 -4 60`} />
				</g>
				{#each bq.balloons as b, i (i)}{@render balloon(b)}{/each}
				<g transform={`translate(${bq.kx} ${bq.ky}) scale(1.4)`}>
					<path
						d="M0 0 C-16 -14 -24 6 0 0 C24 6 16 -14 0 0 Z M0 0 L-10 18 M0 0 L9 19"
						fill="#FF8FB8"
						stroke="#EC6A9C"
						stroke-width="2"
						stroke-linecap="round"
					/>
					<circle r="4.5" fill="#FFE066" />
				</g>
			</g>
		{/each}
	</g>

	<!-- lollipops -->
	{#each lollies as l, i (i)}
		<g class="cr-sway" style={`--t: ${l.t}s; --origin: 50% 100%`}>
			<rect x={l.x - 5} y={l.top} width="10" height={870 - l.top} rx="5" fill="#FFFDF8" />
			<rect x={l.x - 5} y={l.top} width="4" height={870 - l.top} rx="2" fill="#F1E3EC" />
			<circle cx={l.x} cy={l.top} r={l.r} fill={fill(l.c)} />
			<g transform={`translate(${l.x} ${l.top})`}>
				<g class="cr-spin" style={`--t: ${16 + i * 4}s`}>
					<circle r={l.r} fill="none" />
					<path
						d={spiral(l.r * 0.92)}
						fill="none"
						stroke="#fff"
						stroke-width={l.r * 0.16}
						stroke-linecap="round"
						stroke-linejoin="round"
						opacity="0.88"
					/>
				</g>
			</g>
			{@render gloss(l.r * 0.24, l.r * 0.12, l.x - l.r * 0.42, l.top - l.r * 0.4)}
			<g transform={`translate(${l.x} ${l.top + l.r + 10})`}>
				<path d="M0 0 C-18 -14 -26 8 0 0 C26 8 18 -14 0 0 Z" fill={l.bow} />
				<circle r="4" fill="#fff" />
			</g>
		</g>
	{/each}

	<!-- marshmallow hill with a little rainbow cake -->
	<path d={dome(720, 905, 252, 124)} fill={fill('lilac')} />
	{@render gloss(40, 13, 590, 822)}
	<g class="pp-cake">
		<ellipse cx="720" cy="798" rx="104" ry="11" fill="#9878EE" opacity="0.35" />
		<ellipse cx="720" cy="792" rx="100" ry="10" fill="#fff" />
		<rect x="645" y="738" width="150" height="56" rx="14" fill={fill('pink')} />
		<path d={drip(645, 738, 150, 7, 1)} fill="#fff" />
		{#each cakeDots as x, i (x)}
			<circle cx={x + 2} cy="778" r="4.2" fill={['#FFE066', '#8BE3C9', '#8FD3FF'][i % 3]} />
		{/each}
		<rect x="667" y="698" width="106" height="44" rx="12" fill={fill('lemon')} />
		<path d={drip(667, 698, 106, 5, 2)} fill="#fff" />
		<rect x="689" y="664" width="62" height="38" rx="10" fill={fill('mint')} />
		<path d={drip(689, 664, 62, 3, 3)} fill="#fff" />
		<g transform="translate(720 640) scale(0.36)">
			<g class="pp-jelly" style="--t: 3.2s">
				<path d={HEART} fill={fill('pink')} stroke="#fff" stroke-width="9" />
				<ellipse
					cx="-26"
					cy="-28"
					rx="11"
					ry="6"
					fill="#fff"
					opacity="0.8"
					transform="rotate(-38 -26 -28)"
				/>
			</g>
		</g>
		{#each [-1, 1] as side (side)}
			<g transform={`translate(${720 + side * 46} 628) scale(${side > 0 ? 0.9 : 0.7})`}>
				<path
					class="pp-sparkle"
					style={`--delay: ${side > 0 ? 0.8 : 0}s; --t: 2.4s`}
					d={SPARKLE}
					fill="#FFE066"
				/>
			</g>
		{/each}
	</g>

	{#each frontDrops as d, i (i)}{@render gumdrop(d, 872, i)}{/each}

	<!-- pink frosting ground with sprinkles -->
	<path d={frosting} fill={`url(#${uid}-frosting)`} />
	<path
		d={frostingEdge}
		transform="translate(0 4)"
		fill="none"
		stroke="#fff"
		stroke-width="3"
		opacity="0.65"
	/>
	{#each sprinkles as s, i (i)}
		<rect
			x={s.x - 6}
			y={s.y - 1.8}
			width="12"
			height="3.6"
			rx="1.8"
			fill={s.c}
			transform={`rotate(${s.a} ${s.x} ${s.y})`}
		/>
	{/each}

	<!-- foreground marshmallow puffs framing the corners -->
	<g class="cr-depth" style="--d: 0.9">
		{@render cloud(40, 880, 1.5, '#FFCFE1')}
		{@render cloud(1410, 884, 1.6, '#D9F3FF')}
	</g>
</svg>
