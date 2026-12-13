<script lang="ts">
	import { BAMBOO_LEAF, contour, cubicAt, smooth, type Pt } from './geometry.js';
	// Dawn over the Priangan highlands: Tangkuban Parahu's upturned-boat ridge, misty rice
	// terraces climbing both hillsides and holding the sky, a rumah panggung with a julang ngapak
	// roof beside its leuit, and bamboo groves arching in from the sides.
	const uid = $props.id();

	// Terraces from far to near; each is filled from its dike down so nearer slopes overlap farther ones.
	const bases = [628, 639, 653, 671, 694, 723, 760, 806, 864];
	const amps = [6, 10, 15, 22, 30, 40, 52, 66, 82];
	const wet = [false, true, false, true, true, false, true, false, true];
	const line = (pts: Pt[]) => `M${pts[0][0]} ${pts[0][1]}${smooth(pts)}`;
	const contours = bases.map((b, k) => contour(b, amps[k], k));
	const terraces = contours.map((pts, k) => {
		const next = contours[k + 1];
		// pts[12] sits at x = 716, under the sun.
		const glint = next ? (pts[12][1] + next[12][1]) / 2 : pts[12][1] + 30;
		return {
			water: wet[k],
			fill: `${line(pts)} L1480 920 L-40 920 Z`,
			dike: line(pts),
			riser: 1.4 + k * 1.3,
			glint
		};
	});
	const farTerraces = terraces.slice(0, 2);
	const nearTerraces = terraces.slice(2).map((t, i) => ({ ...t, k: i + 2 }));

	// Bamboo: culms rising from one clump on the left, the inner ones arching toward the valley.
	const culms = [
		{
			p: [
				[52, 930],
				[48, 600],
				[30, 260],
				[6, -60]
			] as Pt[],
			w: 15,
			c: '#58792f'
		},
		{
			p: [
				[76, 930],
				[80, 560],
				[92, 220],
				[104, -60]
			] as Pt[],
			w: 13,
			c: '#7f9c40'
		},
		{
			p: [
				[98, 930],
				[106, 560],
				[150, 170],
				[252, -16]
			] as Pt[],
			w: 12,
			c: '#62853a'
		},
		{
			p: [
				[118, 930],
				[130, 540],
				[214, 150],
				[336, 76]
			] as Pt[],
			w: 10.5,
			c: '#93aa4c'
		},
		{
			p: [
				[140, 930],
				[154, 640],
				[222, 350],
				[318, 300]
			] as Pt[],
			w: 8.5,
			c: '#6d8d3a'
		},
		{
			p: [
				[160, 930],
				[176, 700],
				[214, 540],
				[272, 470]
			] as Pt[],
			w: 6.5,
			c: '#86a043'
		}
	];
	const culmPath = (p: Pt[]) =>
		`M${p[0][0]} ${p[0][1]} C${p[1][0]} ${p[1][1]} ${p[2][0]} ${p[2][1]} ${p[3][0]} ${p[3][1]}`;
	const leafColors = ['#2a5226', '#4f7a3a', '#386730', '#6f9a4e', '#2f5c2a', '#85ad5d'];
	// Side twigs leave the culms at the nodes and carry drooping sprays of leaves.
	const twigs = culms.flatMap((culm, i) => {
		const steps =
			i < 2 ? [0.46, 0.58, 0.7, 0.8, 0.9, 0.98] : [0.4, 0.52, 0.63, 0.73, 0.82, 0.9, 0.98];
		return steps.map((t, j) => {
			const [x, y] = cubicAt(culm.p[0], culm.p[1], culm.p[2], culm.p[3], t);
			const side = (i + j) % 3 === 0 ? -1 : 1;
			const len = 34 + ((i * 7 + j * 11) % 30);
			const end: Pt = [x + side * len, y + 10 + ((j * 5) % 12)];
			const mid: Pt = [x + side * len * 0.5, y - 4];
			return {
				d: `M${x.toFixed(1)} ${y.toFixed(1)} Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${end[0].toFixed(1)} ${end[1].toFixed(1)}`,
				sprays: [
					{
						x: end[0],
						y: end[1],
						angle: 90 - side * (14 + ((i + j) % 4) * 6),
						s: 1 + ((i + j) % 3) * 0.12
					},
					{ x: mid[0], y: mid[1] + 2, angle: 90 - side * 30, s: 0.82 }
				],
				tone: (i * 2 + j) % leafColors.length
			};
		});
	});
	const fan = [-30, -15, 0, 15, 30];

	const egrets = [
		{ x: 392, y: 300, s: 1, t: 6 },
		{ x: 440, y: 272, s: 0.8, t: 7 },
		{ x: 1010, y: 246, s: 0.9, t: 6.5 },
		{ x: 1058, y: 276, s: 0.7, t: 7.5 },
		{ x: 972, y: 294, s: 0.6, t: 8 }
	];
	const streaks = [
		{ x: 180, y: 360, w: 360, t: 50 },
		{ x: 980, y: 330, w: 420, t: 56 },
		{ x: 560, y: 410, w: 300, t: 44 }
	];
	const trees = Array.from({ length: 34 }, (_, i) => {
		const x = -20 + i * 45 + ((i * 17) % 20);
		const hill =
			642 - 28 * Math.exp(-(((x - 300) / 260) ** 2)) - 36 * Math.exp(-(((x - 1080) / 300) ** 2));
		return { x, y: hill + 4, r: 9 + ((i * 7) % 8) };
	});
	// Rice plants in the near corners: tapered blades and drooping golden panicles.
	const clumps = [
		{ x: 34, s: 1.1 },
		{ x: 120, s: 0.86 },
		{ x: 196, s: 0.7 }
	];
	const blades = [
		{ dx: -58, h: 96, c: '#24452a' },
		{ dx: -30, h: 132, c: '#33592b' },
		{ dx: -8, h: 150, c: '#2c4f2e' },
		{ dx: 16, h: 140, c: '#3e6a32' },
		{ dx: 40, h: 118, c: '#24452a' },
		{ dx: 66, h: 90, c: '#33592b' }
	];
	const blade = (dx: number, h: number) =>
		`M-4 0 Q${dx * 0.25 - 3} ${-h * 0.6} ${dx} ${-h} Q${dx * 0.25 + 3} ${-h * 0.6} 4 0 Z`;
</script>

{#snippet spray(x: number, y: number, angle: number, s: number, tone: number)}
	<g transform={`translate(${x} ${y}) rotate(${angle}) scale(${s})`}>
		{#each fan as offset, k (k)}
			<path
				d={BAMBOO_LEAF}
				transform={`rotate(${offset}) scale(${1 - Math.abs(offset) / 120})`}
				fill={leafColors[(tone + k) % leafColors.length]}
			/>
		{/each}
	</g>
{/snippet}

{#snippet grove()}
	<g>
		{#each culms as culm, i (i)}
			<path
				d={culmPath(culm.p)}
				fill="none"
				stroke={culm.c}
				stroke-width={culm.w}
				stroke-linecap="round"
			/>
			<path
				d={culmPath(culm.p)}
				fill="none"
				stroke="#d4dc94"
				stroke-width={culm.w * 0.2}
				opacity="0.5"
				transform={`translate(${-culm.w * 0.22} 0)`}
			/>
			<path
				d={culmPath(culm.p)}
				fill="none"
				stroke="#2a4420"
				stroke-width={culm.w + 1.5}
				stroke-dasharray={`2.4 ${62 + i * 7}`}
			/>
		{/each}
		<g class="nus-sway" style="--t: 8s; --origin: 0% 100%">
			<g fill="none" stroke="#4d6b2c" stroke-width="1.6">
				{#each twigs as twig, i (i)}
					<path d={twig.d} />
				{/each}
			</g>
			{#each twigs as twig, i (i)}
				{#each twig.sprays as sp, j (j)}
					{@render spray(sp.x, sp.y, sp.angle, sp.s, twig.tone + j)}
				{/each}
			{/each}
		</g>
	</g>
{/snippet}

{#snippet egret(x: number, y: number, s: number)}
	<path
		transform={`translate(${x} ${y}) scale(${s})`}
		d="M0 2 C-5 -5 -13 -8 -22 -4 C-13 -4 -6 -1 -1 5 L2 5 C7 -1 13 -4 22 -4 C13 -8 5 -5 0 2 Z M1 4 l7 -1.4 l-6 3 Z"
	/>
{/snippet}

{#snippet terrace(t: (typeof terraces)[number], k: number)}
	<path d={t.fill} fill={t.water ? `url(#${uid}-water)` : `url(#${uid}-rice)`} />
	{#if t.water}
		<g fill="#fffbe9">
			<ellipse cx="700" cy={t.glint} rx={16 + k * 6} ry={1.3 + k * 0.3} opacity="0.85" />
			<ellipse cx={668 + k * 5} cy={t.glint + 3 + k * 0.7} rx={7 + k * 3} ry="1.1" opacity="0.55" />
		</g>
	{:else}
		<path d={t.fill} fill={`url(#${uid}-seedlings)`} opacity={0.45 + k * 0.05} />
	{/if}
	<path
		d={t.dike}
		fill="none"
		stroke="#33592b"
		stroke-width={t.riser}
		transform={`translate(0 ${t.riser / 2})`}
	/>
	<path d={t.dike} fill="none" stroke="#b3cb92" stroke-width={0.9 + k * 0.25} />
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3a6863" />
			<stop offset="0.28" stop-color="#86a99a" />
			<stop offset="0.48" stop-color="#d8dcbb" />
			<stop offset="0.62" stop-color="#f7e2b2" />
			<stop offset="1" stop-color="#f6cb88" />
		</linearGradient>
		<radialGradient id={`${uid}-sun`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#fff7da" stop-opacity="1" />
			<stop offset="0.18" stop-color="#ffe9ad" stop-opacity="0.7" />
			<stop offset="0.5" stop-color="#f8d792" stop-opacity="0.28" />
			<stop offset="1" stop-color="#f8d792" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-ridge`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#4e6d62" />
			<stop offset="0.6" stop-color="#7d978a" />
			<stop offset="1" stop-color="#b4c4ac" />
		</linearGradient>
		<linearGradient id={`${uid}-hill`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#557f40" />
			<stop offset="1" stop-color="#3a6130" />
		</linearGradient>
		<linearGradient
			id={`${uid}-water`}
			gradientUnits="userSpaceOnUse"
			x1="0"
			y1="600"
			x2="0"
			y2="900"
		>
			<stop offset="0" stop-color="#f9eac4" />
			<stop offset="0.45" stop-color="#dfe2c4" />
			<stop offset="1" stop-color="#9ab9a6" />
		</linearGradient>
		<linearGradient
			id={`${uid}-rice`}
			gradientUnits="userSpaceOnUse"
			x1="0"
			y1="600"
			x2="0"
			y2="900"
		>
			<stop offset="0" stop-color="#86ad5f" />
			<stop offset="1" stop-color="#4f7a3a" />
		</linearGradient>
		<linearGradient id={`${uid}-mist`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fbf6e8" stop-opacity="0" />
			<stop offset="0.5" stop-color="#fbf6e8" stop-opacity="0.78" />
			<stop offset="1" stop-color="#fbf6e8" stop-opacity="0" />
		</linearGradient>
		<pattern id={`${uid}-seedlings`} width="9" height="7" patternUnits="userSpaceOnUse">
			<path d="M2 6 L2.6 2 M2.6 6 L3.8 3 M6.5 6 L6.8 2.4" stroke="#3c6a2c" stroke-width="0.9" />
		</pattern>
		<pattern id={`${uid}-bilik`} width="6" height="6" patternUnits="userSpaceOnUse">
			<rect width="6" height="6" fill="#c9a35a" />
			<path d="M0 0 L3 3 L0 6 M3 0 L6 3 L3 6" fill="none" stroke="#9c7a3a" stroke-width="0.8" />
		</pattern>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<circle class="nus-glow" cx="660" cy="500" r="460" fill={`url(#${uid}-sun)`} style="--t: 6s" />
	<circle cx="660" cy="500" r="34" fill="#fff6d8" />
	<g fill="#fde3bf" opacity="0.7">
		{#each streaks as streak, i (i)}
			<ellipse
				class="nus-drift"
				style={`--t: ${streak.t}s`}
				cx={streak.x + streak.w / 2}
				cy={streak.y}
				rx={streak.w / 2}
				ry="6"
			/>
		{/each}
	</g>

	<g fill="#fbf7ec" class="nus-depth" style="--d: 0.12">
		{#each egrets as bird, i (i)}
			<g class="nus-float" style={`--t: ${bird.t}s`}>{@render egret(bird.x, bird.y, bird.s)}</g>
		{/each}
	</g>

	<!-- far ranges and Tangkuban Parahu, the upturned boat: a long level keel, a steeper prow -->
	<g class="nus-depth" style="--d: 0.1">
		<path
			d="M-40 616 C80 590 180 578 280 588 C340 594 380 584 420 580 L1100 580 C1180 572 1260 560 1330 570 C1390 578 1440 590 1480 596 L1480 700 L-40 700 Z"
			fill="#b2c2a5"
			opacity="0.75"
		/>
		<path
			d="M190 664 C290 640 372 612 424 584 C456 566 468 536 498 518 C520 506 548 503 590 503 L756 500 C800 499 850 501 900 500 L986 501 C1016 502 1034 508 1050 522 C1074 544 1090 574 1126 600 C1164 628 1222 650 1290 664 Z"
			fill={`url(#${uid}-ridge)`}
		/>
		<path
			d="M498 518 C520 506 548 503 590 503 L756 500 C800 499 850 501 900 500 L986 501 C1016 502 1034 508 1050 522"
			fill="none"
			stroke="#d3dec8"
			stroke-width="2"
			opacity="0.75"
		/>
		<path
			d="M560 506 C580 550 600 596 606 650 M760 502 C762 560 752 610 740 660 M960 502 C980 556 1010 604 1050 646"
			fill="none"
			stroke="#6f8a7d"
			stroke-width="2"
			opacity="0.45"
		/>
	</g>
	<rect
		class="nus-drift"
		x="-80"
		y="552"
		width="1600"
		height="72"
		fill={`url(#${uid}-mist)`}
		style="--t: 34s"
	/>

	<!-- wooded foothills -->
	<g class="nus-depth" style="--d: 0.18">
		<path
			d="M-40 648 C100 616 230 606 380 618 C500 628 600 644 720 642 C850 640 950 604 1090 600 C1220 596 1330 614 1480 636 L1480 700 L-40 700 Z"
			fill={`url(#${uid}-hill)`}
		/>
		<g fill="#355d2e">
			{#each trees as tree, i (i)}
				<circle cx={tree.x} cy={tree.y} r={tree.r} />
			{/each}
		</g>
	</g>

	<g class="nus-depth" style="--d: 0.26">
		{#each farTerraces as t, k (k)}
			{@render terrace(t, k)}
		{/each}

		<!-- rumah panggung with a julang ngapak roof, and a leuit (rice barn) beside it -->
		<g transform="translate(812 650) scale(1.18) translate(0 -636)">
			<g fill="#6d6250">
				{#each [-50, -17, 17, 50] as x (x)}
					<path d={`M${x - 6} 636 L${x + 6} 636 L${x + 4} 630 L${x - 4} 630 Z`} />
				{/each}
			</g>
			<g fill="#3b2a1a">
				{#each [-50, -17, 17, 50] as x (x)}
					<rect x={x - 2} y="612" width="4" height="18" />
				{/each}
			</g>
			<rect x="-62" y="608" width="124" height="5" fill="#5a4128" />
			<rect x="-56" y="574" width="112" height="34" fill={`url(#${uid}-bilik)`} />
			<rect x="-9" y="582" width="18" height="26" fill="#3b2a1a" />
			<g fill="#3b2a1a">
				<rect x="-42" y="584" width="18" height="12" />
				<rect x="24" y="584" width="18" height="12" />
			</g>
			<path
				d="M-33 584 V596 M24 590 H42 M-42 590 H-24 M33 584 V596"
				stroke="#c9a35a"
				stroke-width="1"
			/>
			<rect x="-16" y="616" width="32" height="4" fill="#5a4128" />
			<rect x="-20" y="626" width="40" height="4" fill="#5a4128" />
			<path d="M-50 574 L0 530 L50 574 Z" fill="#8a6a40" />
			<path
				d="M-36 574 L-36 562 M-22 574 L-22 550 M-8 574 L-8 538 M8 574 L8 538 M22 574 L22 550 M36 574 L36 562"
				stroke="#6d5230"
				stroke-width="1.2"
			/>
			<path d="M-8 556 L0 548 L8 556 Z" fill="#3b2a1a" />
			<g fill="#2e2a20">
				<path d="M0 512 L-60 562 L-104 578 L-102 585 L-58 571 L0 524 Z" />
				<path d="M0 512 L60 562 L104 578 L102 585 L58 571 L0 524 Z" />
			</g>
			<path
				d="M0 512 L-60 562 L-104 578 M0 512 L60 562 L104 578"
				fill="none"
				stroke="#c9a35a"
				stroke-width="1.6"
			/>
			<path
				d="M-14 524 L12 494 M14 524 L-12 494"
				stroke="#2e2a20"
				stroke-width="3.4"
				stroke-linecap="round"
			/>
		</g>
		<g transform="translate(944 650) scale(1.18) translate(0 -632)">
			<g fill="#3b2a1a">
				<rect x="-13" y="606" width="3" height="24" />
				<rect x="10" y="606" width="3" height="24" />
			</g>
			<rect x="-16" y="584" width="32" height="24" fill={`url(#${uid}-bilik)`} />
			<path d="M0 548 L-26 590 L-31 594 L-14 589 L0 589 L14 589 L31 594 L26 590 Z" fill="#2e2a20" />
			<path d="M0 548 L-26 590 M0 548 L26 590" stroke="#c9a35a" stroke-width="1.2" />
		</g>
	</g>

	<rect
		class="nus-drift"
		x="-80"
		y="616"
		width="1600"
		height="70"
		fill={`url(#${uid}-mist)`}
		style="--t: 26s"
		opacity="0.85"
	/>

	<!-- sawah terraces climbing both hillsides -->
	<g class="nus-depth" style="--d: 0.32">
		{#each nearTerraces as t (t.k)}
			{@render terrace(t, t.k)}
		{/each}
	</g>

	<!-- foreground rice plants -->
	<g class="nus-depth" style="--d: 0.46">
		{#each [0, 1] as side (side)}
			<g transform={side ? 'translate(1440 0) scale(-1 1)' : undefined}>
				{#each clumps as clump, i (i)}
					<g
						class="nus-sway"
						style={`--t: ${5 + i}s; --origin: 50% 100%`}
						transform={`translate(${clump.x} 906) scale(${clump.s})`}
					>
						{#each blades as b, j (j)}
							<path d={blade(b.dx, b.h)} fill={b.c} />
						{/each}
						<path d="M2 0 C6 -80 30 -126 58 -112" fill="none" stroke="#8a7a3a" stroke-width="2" />
						<g fill="#d8b25a">
							{#each [0, 1, 2, 3, 4, 5, 6] as g (g)}
								<ellipse
									cx={56 + g * 1.8}
									cy={-110 + g * 7}
									rx="2.6"
									ry="4"
									transform={`rotate(-14 ${56 + g * 1.8} ${-110 + g * 7})`}
								/>
							{/each}
						</g>
					</g>
				{/each}
			</g>
		{/each}
	</g>

	<!-- bamboo groves -->
	<g class="nus-depth" style="--d: 0.55">
		{@render grove()}
		<g transform="translate(1440 18) scale(-0.96 0.98)">{@render grove()}</g>
	</g>
</svg>
