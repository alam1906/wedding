<script lang="ts">
	import {
		CRAYONS,
		INK,
		blob,
		cloud,
		heart,
		jag,
		ring,
		spiral,
		starPoints,
		wobble,
		type Crayon,
		type Pt
	} from './sketch.js';
	// A doodled landscape on graph paper: scribbled sun, cartoon clouds, bunting, a little
	// house, crayon flowers and a stick-figure couple holding hands. Lines draw themselves.
	const uid = $props.id();
	const fill = (color: Crayon) => `url(#${uid}-${color})`;
	const GROUND = 806;

	// Bunting strung across the top of the page.
	const strings = [
		{ x1: -30, y1: 14, x2: 770, y2: 10, sag: 96, seed: 11, shift: 0 },
		{ x1: 670, y1: 8, x2: 1470, y2: 18, sag: 104, seed: 23, shift: 2 }
	];
	const bunting = strings.map((s) => {
		const at = (t: number): Pt => [
			s.x1 + (s.x2 - s.x1) * t,
			s.y1 + (s.y2 - s.y1) * t + 4 * s.sag * t * (1 - t)
		];
		return {
			line: wobble(
				Array.from({ length: 11 }, (_, i) => at(i / 10)),
				s.seed,
				{ amp: 1.4, step: 60 }
			),
			flags: Array.from({ length: 12 }, (_, i) => {
				const t = (i + 0.75) / 12.5;
				const a = at(t - 0.022);
				const b = at(t + 0.022);
				const tip: Pt = [(a[0] + b[0]) / 2 + 3, (a[1] + b[1]) / 2 + 44];
				return {
					d: jag([a, b, tip], s.seed * 7 + i, 1.6),
					color: CRAYONS[(i + s.shift) % CRAYONS.length]
				};
			})
		};
	});

	const sun = { x: 250, y: 210, r: 58 };
	const rays = Array.from({ length: 14 }, (_, i) => {
		const angle = (i / 14) * Math.PI * 2 + 0.12;
		const from = sun.r + 16;
		const to = sun.r + (i % 2 ? 32 : 50);
		return wobble(
			[
				[sun.x + Math.cos(angle) * from, sun.y + Math.sin(angle) * from],
				[sun.x + Math.cos(angle) * to, sun.y + Math.sin(angle) * to]
			],
			40 + i,
			{ amp: 1.4, step: 12 }
		);
	}).join(' ');

	const clouds = [
		{ x: 600, y: 150, rx: 92, ry: 40, t: 44 },
		{ x: 1000, y: 118, rx: 74, ry: 32, t: 36 },
		{ x: 1300, y: 290, rx: 64, ry: 28, t: 50 },
		{ x: 120, y: 410, rx: 60, ry: 26, t: 40 }
	].map((c, i) => ({
		...c,
		shadow: cloud(c.x + 7, c.y + 7, c.rx, c.ry, 3 + i),
		body: cloud(c.x, c.y, c.rx, c.ry, 3 + i),
		line: cloud(c.x, c.y, c.rx, c.ry, 3 + i, { amp: 2.4 })
	}));

	const hearts = [
		{ x: 470, y: 300, size: 30, color: 'red' as Crayon, t: 5.2 },
		{ x: 1010, y: 330, size: 22, color: 'pink' as Crayon, t: 6.4 },
		{ x: 160, y: 590, size: 24, color: 'pink' as Crayon, t: 5.8 },
		{ x: 1390, y: 560, size: 26, color: 'red' as Crayon, t: 6.8 },
		{ x: 860, y: 520, size: 16, color: 'red' as Crayon, t: 4.6 }
	].map((h, i) => ({
		...h,
		fill: heart(h.x + 3, h.y + 3, h.size, 60 + i, 0.4),
		line: heart(h.x, h.y, h.size, 70 + i)
	}));

	const stars = [
		{ x: 420, y: 110, r: 17, color: 'yellow' as Crayon },
		{ x: 870, y: 230, r: 13, color: 'yellow' as Crayon },
		{ x: 1180, y: 190, r: 19, color: 'yellow' as Crayon },
		{ x: 560, y: 450, r: 11, color: 'sky' as Crayon },
		{ x: 1250, y: 450, r: 13, color: 'yellow' as Crayon },
		{ x: 90, y: 250, r: 12, color: 'sky' as Crayon },
		{ x: 760, y: 70, r: 10, color: 'pink' as Crayon }
	].map((s, i) => ({
		...s,
		fill: jag(starPoints(s.x + 3, s.y + 3, s.r), 80 + i, 0.6),
		line: jag(starPoints(s.x, s.y, s.r), 90 + i, 1.1),
		delay: ((i * 0.53) % 2.4).toFixed(2)
	}));

	// Little "+" sparkles and dots sprinkled over the sky.
	const sparkles = [
		[350, 330],
		[700, 250],
		[940, 420],
		[1110, 280],
		[1400, 160],
		[60, 520],
		[520, 60]
	]
		.map(([x, y]) => `M${x - 7} ${y}h14M${x} ${y - 7}v14`)
		.join('');
	const dots = [
		[330, 450, 'pink'],
		[660, 330, 'sky'],
		[1150, 400, 'leaf'],
		[1420, 380, 'yellow'],
		[210, 330, 'red'],
		[960, 200, 'pink']
	] as [number, number, Crayon][];

	const mountains = jag(
		[
			[-30, 900],
			[-30, 640],
			[130, 580],
			[270, 636],
			[450, 566],
			[630, 634],
			[790, 596],
			[980, 646],
			[1150, 574],
			[1310, 626],
			[1470, 596],
			[1470, 900]
		],
		5,
		3
	);
	const hillTop: Pt[] = [
		[-30, 724],
		[180, 680],
		[400, 716],
		[620, 692],
		[820, 722],
		[1040, 686],
		[1260, 714],
		[1470, 690]
	];
	const hills = `${wobble(hillTop, 8, { amp: 2, step: 60 })}L1470 900L-30 900Z`;
	const hillLine = wobble(hillTop, 9, { amp: 2.2, step: 60 });
	const groundTop: Pt[] = [
		[-30, GROUND + 2],
		[360, GROUND - 3],
		[720, GROUND + 1],
		[1080, GROUND - 2],
		[1470, GROUND + 2]
	];
	const ground = `${wobble(groundTop, 12, { amp: 1.2, step: 80 })}L1470 900L-30 900Z`;
	const groundLine = wobble(groundTop, 13, { amp: 1.6, step: 70 });
	const grass = Array.from({ length: 30 }, (_, i) => {
		const x = 18 + i * 49 + ((i * 17) % 13);
		return `M${x} ${GROUND + 1}l4 -13l3 10l4 -15l3 13`;
	}).join('');

	// Left tree: a bushy crown on a forked trunk.
	const tree = {
		shadow: cloud(306, 614, 84, 72, 21, { round: true, bumps: 7 }),
		line: cloud(300, 610, 84, 72, 21, { round: true, bumps: 7, amp: 2.4 }),
		trunk: [
			wobble(
				[
					[286, GROUND],
					[290, 730],
					[270, 690]
				],
				22,
				{ amp: 1, step: 20 }
			),
			wobble(
				[
					[316, GROUND],
					[312, 730],
					[334, 694]
				],
				23,
				{ amp: 1, step: 20 }
			),
			wobble(
				[
					[300, 720],
					[302, 690]
				],
				24,
				{ amp: 1, step: 10 }
			)
		].join(' '),
		fruit: [
			[262, 588],
			[330, 570],
			[352, 630],
			[276, 640],
			[310, 606]
		] as Pt[]
	};

	// Right: a lollipop tree with a spiral crown.
	const lolly = { x: 1340, y: 640, r: 46 };

	const house = {
		smoke: wobble(
			[
				[1142, 592],
				[1150, 570],
				[1136, 556],
				[1126, 570],
				[1142, 578],
				[1160, 552],
				[1148, 530],
				[1136, 544],
				[1154, 552],
				[1172, 522]
			],
			31,
			{ amp: 1.2, step: 30 }
		),
		chimney: jag(
			[
				[1128, 664],
				[1128, 600],
				[1156, 600],
				[1156, 664]
			],
			32
		),
		roof: jag(
			[
				[994, 702],
				[1090, 602],
				[1186, 702]
			],
			33,
			1.6
		),
		roofLine: jag(
			[
				[994, 702],
				[1090, 602],
				[1186, 702],
				[994, 702]
			],
			34,
			1.8,
			false
		),
		shingles: wobble(
			[
				[1040, 672],
				[1060, 680],
				[1080, 672],
				[1100, 680],
				[1120, 672],
				[1140, 680]
			],
			35,
			{ amp: 1, step: 20 }
		),
		body: jag(
			[
				[1016, 702],
				[1164, 702],
				[1164, GROUND],
				[1016, GROUND]
			],
			36,
			1.4
		),
		door: jag(
			[
				[1072, GROUND],
				[1072, 754],
				[1080, 742],
				[1100, 742],
				[1108, 754],
				[1108, GROUND]
			],
			37,
			1,
			false
		),
		window: jag(
			[
				[1030, 724],
				[1058, 724],
				[1058, 752],
				[1030, 752]
			],
			38,
			1
		),
		porthole: ring(1136, 742, 16, 16, 39),
		mini: Array.from({ length: 5 }, (_, i) => {
			const t = (i + 0.6) / 5.4;
			const x = 1090 + (1306 - 1090) * t;
			const y = 610 + (690 - 610) * t + 40 * t * (1 - t);
			return {
				d: jag(
					[
						[x - 9, y - 2],
						[x + 9, y + 2],
						[x + 1, y + 20]
					] as Pt[],
					300 + i,
					1
				),
				i
			};
		})
	};

	const flowers = [
		{ x: 70, h: 74, c: 'red' as Crayon, s: 15 },
		{ x: 150, h: 100, c: 'yellow' as Crayon, s: 17 },
		{ x: 420, h: 60, c: 'pink' as Crayon, s: 13 },
		{ x: 510, h: 88, c: 'sky' as Crayon, s: 15 },
		{ x: 590, h: 54, c: 'yellow' as Crayon, s: 12 },
		{ x: 860, h: 58, c: 'red' as Crayon, s: 12 },
		{ x: 940, h: 90, c: 'pink' as Crayon, s: 16 },
		{ x: 1214, h: 62, c: 'sky' as Crayon, s: 13 },
		{ x: 1262, h: 96, c: 'red' as Crayon, s: 16 },
		{ x: 1410, h: 72, c: 'yellow' as Crayon, s: 15 }
	].map((f, i) => {
		const top = GROUND - f.h;
		return {
			...f,
			top,
			stem: wobble(
				[
					[f.x, GROUND],
					[f.x + (i % 2 ? 3 : -3), GROUND - f.h / 2],
					[f.x, top]
				],
				100 + i,
				{ amp: 1, step: 18 }
			),
			leaf: wobble(
				[
					[f.x, GROUND - f.h * 0.36],
					[f.x + (i % 2 ? -20 : 20), GROUND - f.h * 0.5],
					[f.x, GROUND - f.h * 0.48]
				],
				120 + i,
				{ amp: 0.6, step: 40, closed: true }
			),
			fill: cloud(f.x + 3, top + 3, f.s, f.s, 140 + i, { round: true, bumps: 5, amp: 0.6 }),
			line: cloud(f.x, top, f.s, f.s, 140 + i, { round: true, bumps: 5, amp: 1.4 }),
			t: 4.2 + ((i * 7) % 5) * 0.6,
			delay: 1.2 + (i % 5) * 0.12
		};
	});

	// The couple, centre-bottom.
	const couple = {
		groomHead: ring(682, 676, 21, 22, 201),
		brideHead: ring(758, 676, 20, 21, 202),
		groomHair: 'M661 672C660 650 702 646 704 668C696 659 686 664 678 657C674 666 666 668 661 672Z',
		brideHair:
			'M737 680C734 652 760 646 776 656C786 664 784 690 784 708C778 700 776 688 776 676C770 666 754 668 746 660C744 668 742 676 737 680Z',
		jacket: jag(
			[
				[662, 762],
				[667, 702],
				[697, 702],
				[702, 762]
			],
			203,
			1.2
		),
		dress: jag(
			[
				[748, 700],
				[768, 700],
				[794, GROUND - 2],
				[722, GROUND - 2]
			],
			204,
			1.2
		),
		hem: wobble(
			[
				[724, GROUND - 10],
				[740, GROUND - 4],
				[756, GROUND - 10],
				[772, GROUND - 4],
				[792, GROUND - 10]
			],
			205,
			{ amp: 0.6, step: 16 }
		),
		veil: 'M744 662C760 642 792 652 798 690C803 726 812 752 810 778C794 766 780 744 774 714Z',
		legs: `${wobble(
			[
				[674, 762],
				[672, GROUND]
			],
			206,
			{ amp: 0.6, step: 20 }
		)} ${wobble(
			[
				[690, 762],
				[692, GROUND]
			],
			207,
			{ amp: 0.6, step: 20 }
		)}M664 ${GROUND}h10M690 ${GROUND}h10`,
		arms: `${wobble(
			[
				[667, 714],
				[648, 694],
				[640, 666]
			],
			208,
			{ amp: 0.8, step: 14 }
		)} ${wobble(
			[
				[697, 714],
				[710, 734],
				[720, 742]
			],
			209,
			{ amp: 0.6, step: 14 }
		)} ${wobble(
			[
				[749, 714],
				[732, 734],
				[722, 742]
			],
			210,
			{ amp: 0.6, step: 14 }
		)} ${wobble(
			[
				[768, 714],
				[782, 730],
				[790, 738]
			],
			211,
			{ amp: 0.6, step: 14 }
		)}`,
		heartFill: heart(723, 613, 30, 212, 0.5),
		heartLine: heart(720, 610, 30, 213, 0.9),
		arrow: wobble(
			[
				[836, 662],
				[826, 684],
				[810, 694]
			],
			214,
			{ amp: 0.8, step: 12 }
		),
		arrowHead: jag(
			[
				[812, 680],
				[806, 696],
				[822, 700]
			],
			215,
			0.6,
			false
		)
	};
	const face = (x: number, y: number) => ({
		x,
		y,
		smile: wobble(
			[
				[x - 7, y + 8],
				[x, y + 13],
				[x + 7, y + 8]
			],
			x,
			{ amp: 0.4, step: 10 }
		)
	});
	const faces = [face(682, 676), face(758, 678)];
	const delay = (s: number) => `--delay: ${s}s`;
</script>

{#snippet crayon(d: string, color: Crayon, at: number, offset = true)}
	<path {d} fill={INK.paper} />
	<path
		class="dd-fill"
		{d}
		fill={fill(color)}
		transform={offset ? 'translate(4 3)' : undefined}
		style={delay(at + 0.5)}
	/>
{/snippet}

{#snippet line(d: string, at: number, width = 3)}
	<path
		class="dd-draw"
		{d}
		pathLength="1"
		fill="none"
		stroke={INK.ink}
		stroke-width={width}
		style={delay(at)}
	/>
{/snippet}

<svg
	viewBox="0 0 1440 900"
	preserveAspectRatio="xMidYMax slice"
	aria-hidden="true"
	class="dd-scene"
	stroke-linecap="round"
	stroke-linejoin="round"
>
	<defs>
		<pattern id={`${uid}-grid`} width="36" height="36" patternUnits="userSpaceOnUse">
			<rect width="36" height="36" fill={INK.paper} />
			<path d="M36 0V36M0 36H36" fill="none" stroke={INK.grid} stroke-width="1.2" />
		</pattern>
		{#each CRAYONS as color (color)}
			<pattern
				id={`${uid}-${color}`}
				width="8"
				height="8"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(-38)"
			>
				<rect width="8" height="8" fill={INK[color]} opacity="0.26" />
				<path d="M-1 3.2H9" stroke={INK[color]} stroke-width="2.8" />
				<path d="M-1 6.9H9" stroke={INK[color]} stroke-width="0.8" opacity="0.7" />
			</pattern>
		{/each}
	</defs>

	<!-- notebook paper -->
	<rect width="1440" height="900" fill={`url(#${uid}-grid)`} />
	<path d="M118 0V900M125 0V900" stroke={INK.pink} stroke-width="1.6" opacity="0.8" />
	<g fill="#efe6cf" stroke="#e2d6b8" stroke-width="1.5">
		{#each [130, 260, 390, 520, 650] as y (y)}<circle cx="52" cy={y} r="13" />{/each}
	</g>

	<!-- sky doodles -->
	<g class="cr-depth" style="--d: 0.12">
		<g class="cr-spin" style="--t: 60s">
			<path
				d={rays}
				fill="none"
				stroke={INK.yellow}
				stroke-width="9"
				transform="translate(3 3)"
				class="dd-fill"
				style={delay(0.9)}
			/>
			{@render line(rays, 0.5, 3)}
		</g>
		<path d={blob(sun.x + 5, sun.y + 4, sun.r, sun.r, 5)} fill={fill('yellow')} class="dd-fill" />
		{@render line(ring(sun.x, sun.y, sun.r, sun.r, 6, { amp: 1.6 }), 0.2, 3.4)}
		<g class="dd-boil" style="--t: 2.4s">
			<circle cx={sun.x - 20} cy={sun.y - 6} r="4.6" fill={INK.ink} />
			<circle cx={sun.x + 20} cy={sun.y - 6} r="4.6" fill={INK.ink} />
			<circle cx={sun.x - 32} cy={sun.y + 10} r="8" fill={INK.pink} opacity="0.75" />
			<circle cx={sun.x + 32} cy={sun.y + 10} r="8" fill={INK.pink} opacity="0.75" />
			{@render line(
				wobble(
					[
						[sun.x - 16, sun.y + 12],
						[sun.x, sun.y + 24],
						[sun.x + 16, sun.y + 12]
					],
					7,
					{ amp: 0.6, step: 10 }
				),
				0.7,
				3
			)}
		</g>
	</g>

	{#each clouds as c, i (i)}
		<g class="cr-drift" style={`--t: ${c.t}s`}>
			<path d={c.shadow} fill={fill('sky')} opacity="0.7" />
			<path d={c.body} fill="#fff" />
			{@render line(c.line, 0.3 + i * 0.15, 3)}
		</g>
	{/each}

	{#each bunting as string, s (s)}
		<g class="cr-sway" style={`--t: ${7 + s}s; --origin: 50% 0%`}>
			{@render line(string.line, 0.2 + s * 0.2, 2.6)}
			{#each string.flags as flag, i (i)}
				{@render crayon(flag.d, flag.color, 0.4 + i * 0.05)}
				{@render line(flag.d, 0.4 + i * 0.05, 2.6)}
			{/each}
		</g>
	{/each}

	<g stroke={INK.ink} stroke-width="2.6" fill="none" class="dd-fill" style={delay(1.6)}>
		<path d={sparkles} />
	</g>
	{#each dots as [x, y, color], i (i)}
		<circle
			cx={x}
			cy={y}
			r="5"
			fill={INK[color]}
			class="cr-twinkle"
			style={`--delay: ${i * 0.4}s`}
		/>
	{/each}

	{#each stars as star, i (i)}
		<g class="cr-twinkle" style={`--delay: ${star.delay}s; --t: 3.8s`}>
			<g class="dd-boil" style={`--t: ${1.6 + (i % 3) * 0.3}s`}>
				{@render crayon(star.fill, star.color, 0.8 + i * 0.1, false)}
				{@render line(star.line, 0.8 + i * 0.1, 2.6)}
			</g>
		</g>
	{/each}

	{#each hearts as h, i (i)}
		<g class="cr-float" style={`--t: ${h.t}s`}>
			<g class="dd-boil" style={`--t: ${1.8 + (i % 2) * 0.4}s`}>
				<path d={h.fill} fill={fill(h.color)} class="dd-fill" style={delay(1.4 + i * 0.1)} />
				{@render line(h.line, 1 + i * 0.1, 2.8)}
			</g>
		</g>
	{/each}

	<!-- paper plane with a looping dashed trail -->
	<g class="cr-float" style="--t: 6s">
		<path
			d={wobble(
				[
					[1196, 492],
					[1232, 466],
					[1262, 436],
					[1254, 408],
					[1232, 402],
					[1224, 424],
					[1252, 438],
					[1300, 418],
					[1334, 404]
				],
				50,
				{ amp: 0.8, step: 24 }
			)}
			fill="none"
			stroke={INK.ink}
			stroke-width="2.4"
			stroke-dasharray="9 9"
			class="dd-fill"
			style={delay(1.8)}
		/>
		<g transform="translate(1396 388) rotate(-16)">
			<path d="M0 0L-58 -16L-34 2Z" fill="#fff" />
			<path d="M0 0L-34 2L-46 18Z" fill={fill('sky')} />
			{@render line(
				jag(
					[
						[0, 0],
						[-58, -16],
						[-34, 2],
						[-46, 18],
						[0, 0],
						[-34, 2]
					],
					51,
					0.8,
					false
				),
				1.6,
				2.6
			)}
		</g>
	</g>

	<!-- landscape -->
	<g class="cr-depth" style="--d: 0.18">
		<path d={mountains} fill={fill('sky')} opacity="0.42" class="dd-fill" style={delay(0.6)} />
		{@render line(mountains, 0.4, 2.4)}
	</g>
	<g class="cr-depth" style="--d: 0.28">
		<path d={hills} fill={fill('leaf')} opacity="0.48" class="dd-fill" style={delay(0.9)} />
		{@render line(hillLine, 0.6, 2.8)}
	</g>

	<g class="cr-depth" style="--d: 0.4">
		<!-- tree -->
		{@render line(tree.trunk, 0.8, 3)}
		<g class="cr-sway" style="--t: 6s; --origin: 50% 100%">
			<path d={tree.shadow} fill={fill('leaf')} class="dd-fill" style={delay(1.3)} />
			{@render line(tree.line, 0.9, 3)}
			{#each tree.fruit as [x, y], i (i)}
				<path
					d={heart(x, y, 14, 400 + i, 0.3)}
					fill={i % 2 ? INK.red : INK.pink}
					stroke={INK.ink}
					stroke-width="2"
					class="dd-fill"
					style={delay(1.6 + i * 0.08)}
				/>
			{/each}
		</g>

		<!-- house -->
		<g class="cr-float" style="--t: 3.6s">
			<path
				d={house.smoke}
				fill="none"
				stroke={INK.ink}
				stroke-width="2.4"
				class="dd-draw"
				pathLength="1"
				style={delay(1.8)}
				opacity="0.75"
			/>
		</g>
		<path d={house.chimney} fill={fill('red')} />
		{@render line(house.chimney, 1, 2.8)}
		{@render crayon(house.body, 'yellow', 1)}
		{@render line(house.body, 1, 3)}
		{@render crayon(house.roof, 'red', 1.1)}
		{@render line(house.roofLine, 1.1, 3.2)}
		{@render line(house.shingles, 1.3, 2.2)}
		{@render crayon(house.door, 'sky', 1.3)}
		{@render line(house.door, 1.3, 2.8)}
		<circle cx="1100" cy="778" r="3" fill={INK.ink} />
		{@render crayon(house.window, 'sky', 1.4)}
		{@render line(house.window, 1.4, 2.6)}
		<path d="M1044 726V750M1032 738H1056" stroke={INK.ink} stroke-width="2.2" />
		<circle cx="1136" cy="742" r="15" fill="#fff" />
		{@render line(house.porthole, 1.4, 2.6)}
		<path d={heart(1136, 742, 14, 41, 0.3)} fill={INK.red} class="dd-fill" style={delay(1.9)} />

		<!-- mini bunting from the roof to the lollipop tree -->
		<g class="cr-sway" style="--t: 5s; --origin: 0% 0%">
			{@render line(
				wobble(
					[
						[1090, 606],
						[1200, 660],
						[1306, 690]
					],
					42,
					{ amp: 1, step: 30 }
				),
				1.5,
				2
			)}
			{#each house.mini as flag (flag.i)}
				<path
					d={flag.d}
					fill={INK[CRAYONS[(flag.i + 3) % CRAYONS.length]]}
					stroke={INK.ink}
					stroke-width="2"
					class="dd-fill"
					style={delay(1.7 + flag.i * 0.08)}
				/>
			{/each}
		</g>

		<!-- lollipop tree -->
		{@render line(
			`${wobble(
				[
					[lolly.x - 4, GROUND],
					[lolly.x - 3, lolly.y + lolly.r - 4]
				],
				43,
				{ amp: 0.8, step: 20 }
			)} ${wobble(
				[
					[lolly.x + 5, GROUND],
					[lolly.x + 4, lolly.y + lolly.r - 4]
				],
				44,
				{ amp: 0.8, step: 20 }
			)}`,
			1.2,
			2.8
		)}
		<g class="cr-sway" style="--t: 5.4s; --origin: 50% 100%">
			<path
				d={blob(lolly.x + 5, lolly.y + 4, lolly.r, lolly.r, 45)}
				fill={fill('pink')}
				class="dd-fill"
				style={delay(1.5)}
			/>
			{@render line(ring(lolly.x, lolly.y, lolly.r, lolly.r, 46), 1.2, 3)}
			{@render line(spiral(lolly.x, lolly.y, lolly.r - 10, 2.6, 47), 1.4, 2.4)}
		</g>
	</g>

	<!-- ground -->
	<path d={ground} fill={fill('leaf')} opacity="0.3" />
	{@render line(groundLine, 0.7, 3)}
	<path
		d={grass}
		fill="none"
		stroke={INK.leaf}
		stroke-width="2.6"
		class="dd-fill"
		style={delay(1.2)}
	/>

	{#each flowers as f, i (i)}
		<g class="cr-sway" style={`--t: ${f.t}s; --origin: 50% 100%`}>
			<path
				d={f.stem}
				fill="none"
				stroke={INK.leaf}
				stroke-width="3.2"
				class="dd-draw"
				pathLength="1"
				style={delay(f.delay)}
			/>
			<path
				d={f.leaf}
				fill={INK.leaf}
				stroke={INK.ink}
				stroke-width="1.8"
				class="dd-fill"
				style={delay(f.delay + 0.4)}
			/>
			<g class="dd-boil" style={`--t: ${1.4 + (i % 3) * 0.3}s`}>
				<path d={f.fill} fill={fill(f.c)} class="dd-fill" style={delay(f.delay + 0.6)} />
				{@render line(f.line, f.delay + 0.2, 2.6)}
				<circle
					cx={f.x}
					cy={f.top}
					r={f.s * 0.32}
					fill={f.c === 'yellow' ? INK.red : INK.yellow}
					stroke={INK.ink}
					stroke-width="2"
				/>
			</g>
		</g>
	{/each}

	<!-- the couple -->
	<g class="dd-couple">
		<path
			d="M650 {GROUND + 4}C680 {GROUND - 2} 760 {GROUND - 2} 800 {GROUND + 4}"
			fill="none"
			stroke={INK.ink}
			stroke-width="2"
			opacity="0.35"
		/>
		<g class="cr-float" style="--t: 3.2s">
			<g class="dd-boil" style="--t: 1.6s">
				<path d={couple.heartFill} fill={fill('red')} class="dd-fill" style={delay(1.8)} />
				{@render line(couple.heartLine, 1.4, 3)}
				<path
					d="M692 590l-12 -8M720 572v-14M748 590l12 -8"
					stroke={INK.ink}
					stroke-width="2.6"
					class="dd-fill"
					style={delay(1.9)}
				/>
			</g>
		</g>
		<!-- veil behind the bride -->
		<path
			d={couple.veil}
			fill="#fff"
			stroke={INK.pink}
			stroke-width="2.6"
			class="dd-fill"
			style={delay(1.8)}
		/>
		{@render line(couple.legs, 1.5, 3.2)}
		{@render crayon(couple.jacket, 'sky', 1.5)}
		{@render line(couple.jacket, 1.5, 3)}
		<path
			d="M682 704L672 698V712ZM682 704L692 698V712Z"
			fill={INK.red}
			stroke={INK.ink}
			stroke-width="1.6"
		/>
		{@render crayon(couple.dress, 'pink', 1.6)}
		{@render line(couple.dress, 1.6, 3)}
		{@render line(couple.hem, 1.9, 2)}
		{@render line(couple.arms, 1.8, 3)}
		<circle cx="721" cy="742" r="5" fill={INK.paper} stroke={INK.ink} stroke-width="2.4" />
		<circle cx="640" cy="664" r="5" fill={INK.paper} stroke={INK.ink} stroke-width="2.4" />
		<!-- bouquet -->
		<g class="dd-boil" style="--t: 1.8s">
			<circle cx="790" cy="736" r="7" fill={INK.red} stroke={INK.ink} stroke-width="2" />
			<circle cx="801" cy="730" r="6" fill={INK.yellow} stroke={INK.ink} stroke-width="2" />
			<circle cx="799" cy="743" r="5.5" fill={INK.sky} stroke={INK.ink} stroke-width="2" />
		</g>
		<!-- heads -->
		<circle cx="682" cy="676" r="21" fill={INK.paper} />
		<circle cx="758" cy="677" r="20" fill={INK.paper} />
		<path d={couple.groomHair} fill={INK.ink} />
		<path d={couple.brideHair} fill={INK.ink} />
		{@render line(couple.groomHead, 1.4, 3)}
		{@render line(couple.brideHead, 1.5, 3)}
		<g fill={INK.yellow} stroke={INK.ink} stroke-width="1.4">
			<circle cx="744" cy="660" r="4" />
			<circle cx="756" cy="654" r="4" fill={INK.pink} />
			<circle cx="768" cy="654" r="4" />
		</g>
		{#each faces as f (f.x)}
			<circle cx={f.x - 7} cy={f.y} r="2.8" fill={INK.ink} />
			<circle cx={f.x + 7} cy={f.y} r="2.8" fill={INK.ink} />
			<circle cx={f.x - 13} cy={f.y + 8} r="4.2" fill={INK.pink} opacity="0.8" />
			<circle cx={f.x + 13} cy={f.y + 8} r="4.2" fill={INK.pink} opacity="0.8" />
			<path d={f.smile} fill="none" stroke={INK.ink} stroke-width="2.4" />
		{/each}

		<!-- "this is us!" note -->
		<g class="dd-fill" style={delay(1.9)}>
			<text
				x="820"
				y="654"
				transform="rotate(-8 820 654)"
				fill={INK.red}
				font-family="'Ceria Baloo 2', system-ui, sans-serif"
				font-size="26"
				font-weight="700">ini kami!</text
			>
			<path d={couple.arrow} fill="none" stroke={INK.ink} stroke-width="2.6" />
			<path d={couple.arrowHead} fill="none" stroke={INK.ink} stroke-width="2.6" />
		</g>
	</g>
</svg>
