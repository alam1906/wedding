<script lang="ts">
	import { curl, noise, DEG } from './motif.js';
	// Dusk on a rainforest river: a Rumah Betang on tall stilts, the Batang Garing tree of life,
	// enggang (rhinoceros hornbills) crossing the sky, fern curls and fireflies in the foreground.
	const uid = $props.id();

	// Rainforest canopy: crowns built from irregular lobes, with a dip between crowns.
	const canopy = (base: number, amp: number, min: number, max: number, seed: number) => {
		let x = -40;
		let i = 0;
		let d = `M-40 900 L-40 ${base}`;
		while (x < 1480) {
			const w = min + noise(i, seed) * (max - min);
			const top = base - noise(i + 40, seed) * amp;
			const lobes = 2 + Math.floor(noise(i + 80, seed) * 3);
			for (let k = 0; k < lobes; k++) {
				const lw = w / lobes;
				const last = k === lobes - 1;
				const y = last ? top + amp * 0.45 : top - noise(i * 7 + k, seed + 2) * amp * 0.5;
				const r = lw * (0.56 + noise(i * 3 + k, seed + 1) * 0.3);
				x += lw;
				d += ` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;
			}
			i++;
		}
		return `${d} L1480 900 Z`;
	};
	const far = canopy(572, 20, 40, 80, 3);
	const middle = canopy(622, 26, 50, 104, 7);
	const near = canopy(668, 30, 64, 130, 11);
	// Emergent dipterocarps standing above the canopy: a bare trunk and a broccoli crown.
	const emergent = (x: number, y: number, h: number, w: number) => {
		const top = y - h;
		const lobes = [
			[0, -8, 0.3],
			[-0.32, 0, 0.24],
			[0.32, -2, 0.26],
			[-0.16, -14, 0.2],
			[0.18, -15, 0.2]
		];
		return {
			trunk: `M${x - 3} ${y} L${x - 2} ${top} L${x + 2} ${top} L${x + 3} ${y} Z M${x} ${top + 18} L${x - w * 0.28} ${top + 2} M${x} ${top + 22} L${x + w * 0.3} ${top + 4}`,
			crown: lobes.map(([dx, dy, r]) => ({ cx: x + dx * w, cy: top + dy, r: r * w }))
		};
	};
	const farTrees = [
		emergent(128, 566, 92, 84),
		emergent(452, 560, 66, 62),
		emergent(1010, 566, 84, 76),
		emergent(1250, 566, 110, 92)
	];
	const midTrees = [emergent(330, 612, 60, 80), emergent(1120, 616, 70, 88)];

	// Nibung palms on the far bank: a slender trunk and arching fronds.
	const palm = (x: number, base: number, h: number, lean: number) => {
		const cx = x + lean;
		const cy = base - h;
		const fronds = [-170, -140, -110, -70, -40, -10, 20, 160].map((deg, i) => {
			const a = deg * DEG;
			const len = 54 + (i % 3) * 10;
			const ex = cx + Math.cos(a) * len;
			const ey = cy + Math.sin(a) * len * 0.6 + len * 0.42;
			const mx = cx + Math.cos(a) * len * 0.55;
			const my = cy + Math.sin(a) * len * 0.55 - 8;
			const nx = -Math.sin(a) * 4;
			const ny = Math.cos(a) * 4;
			return `M${cx} ${cy} Q${(mx + nx).toFixed(1)} ${(my + ny).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q${(mx - nx).toFixed(1)} ${(my - ny).toFixed(1)} ${cx} ${cy} Z`;
		});
		return {
			trunk: `M${x - 3} ${base} Q${x + lean * 0.2} ${base - h * 0.5} ${cx - 1.5} ${cy} L${cx + 1.5} ${cy} Q${x + lean * 0.2 + 5} ${base - h * 0.5} ${x + 3} ${base} Z`,
			fronds: fronds.join(' ')
		};
	};
	const palms = [
		palm(1172, 712, 214, -16),
		palm(1268, 730, 172, 18),
		palm(1326, 742, 120, -6),
		palm(424, 690, 150, -12)
	];

	// Rumah Betang
	const stilts = Array.from({ length: 21 }, (_, i) => 330 + i * 39);
	const frontPosts = stilts.map((x) => `M${x} 716 h8 v110 h-8 Z`).join(' ');
	const backPosts = stilts
		.slice(0, -1)
		.map((x) => `M${x + 22} 716 h6 v100 h-6 Z`)
		.join(' ');
	const braces = stilts
		.slice(0, -1)
		.map((x, i) => (i % 2 ? `M${x + 6} 740 L${x + 41} 800` : `M${x + 41} 740 L${x + 6} 800`))
		.join(' ');
	const balusters = Array.from({ length: 51 }, (_, i) => `M${318 + i * 16} 692 V708`).join(' ');
	const doors = Array.from({ length: 10 }, (_, i) => 376 + i * 76).filter((x) => x !== 680);
	const shingles = Array.from({ length: 6 }, (_, i) => 600 + i * 8);
	const finial = curl([0, 0], -22, -40, 12, 1.2, 0, -1, 0.5);
	const notches = Array.from({ length: 9 }, (_, i) => {
		const y = 822 - i * 13.5;
		const x = 702 + (838 - y) * 0.123;
		return `M${x.toFixed(1)} ${y} l14 -4 l0 7 Z`;
	}).join(' ');

	// Batang Garing: the lowest boughs curl down (the underworld), the rest rise and curl up toward
	// the sky world. Built for the right side and mirrored.
	const tiers = [
		{ y: 704, reach: 100, rise: -30, r: 18 },
		{ y: 616, reach: 128, rise: 40, r: 21 },
		{ y: 526, reach: 136, rise: 56, r: 22 },
		{ y: 438, reach: 118, rise: 58, r: 20 },
		{ y: 354, reach: 90, rise: 50, r: 16 },
		{ y: 284, reach: 58, rise: 38, r: 12 }
	].map((tier) => {
		const down = tier.rise < 0;
		const cx = 210 + tier.reach;
		const cy = tier.y - tier.rise;
		return {
			...tier,
			down,
			cx,
			cy,
			d: curl([210, tier.y], cx, cy, tier.r, 1.3, 0, down ? 1 : -1, 0.6),
			upper: { x: 210 + tier.reach * 0.42, y: tier.y - Math.max(tier.rise, 0) * 0.15 - 6 },
			lower: { x: 210 + tier.reach * 0.7, y: tier.y - Math.max(tier.rise, 0) * 0.45 + 10 }
		};
	});
	const crownCurl = curl([210, 266], 232, 246, 9, 1.2, 90 * DEG, -1, 0.5);

	// Ferns with fiddlehead tips in the foreground corners.
	type Frond = { b: [number, number]; c: [number, number]; t: [number, number]; s: number };
	const leaflets = (f: Frond) =>
		Array.from({ length: 13 }, (_, k) => {
			const t = (k + 1) / 15;
			const u = 1 - t;
			const x = u * u * f.b[0] + 2 * u * t * f.c[0] + t * t * f.t[0];
			const y = u * u * f.b[1] + 2 * u * t * f.c[1] + t * t * f.t[1];
			const tx = 2 * u * (f.c[0] - f.b[0]) + 2 * t * (f.t[0] - f.c[0]);
			const ty = 2 * u * (f.c[1] - f.b[1]) + 2 * t * (f.t[1] - f.c[1]);
			return { x, y, angle: Math.atan2(ty, tx) / DEG, len: f.s * (1 - t * 0.72) };
		});
	const fronds: Frond[] = [
		{ b: [-10, 900], c: [-20, 760], t: [80, 646], s: 44 },
		{ b: [20, 910], c: [30, 820], t: [126, 790], s: 34 },
		{ b: [330, 912], c: [360, 830], t: [456, 812], s: 32 },
		{ b: [1450, 900], c: [1470, 780], t: [1392, 690], s: 44 },
		{ b: [1410, 910], c: [1320, 846], t: [1190, 862], s: 40 },
		{ b: [1350, 920], c: [1280, 884], t: [1130, 892], s: 30 },
		{ b: [1432, 912], c: [1414, 836], t: [1336, 806], s: 34 }
	];
	const frondLeaves = fronds.map((f) => ({ f, leaves: leaflets(f) }));
	const fiddleheads = [
		curl([300, 900], 290, 796, 18, 1.4, 0, -1, 0.5),
		curl([1220, 904], 1236, 806, 20, 1.4, 180 * DEG, 1, 0.5),
		curl([1300, 910], 1312, 840, 14, 1.4, 180 * DEG, 1, 0.5)
	];

	const fireflies = Array.from({ length: 28 }, (_, i) => ({
		x: 40 + noise(i, 21) * 1360,
		y: 600 + noise(i, 22) * 250,
		r: 1.4 + noise(i, 23) * 1.4,
		delay: (noise(i, 24) * 4).toFixed(2)
	}));
	const glints = Array.from({ length: 24 }, (_, i) => ({
		x: 120 + noise(i, 31) * 1180,
		y: 818 + noise(i, 32) * 76,
		w: 14 + noise(i, 33) * 44,
		delay: (noise(i, 34) * 3).toFixed(2)
	}));
</script>

{#snippet hornbill(x: number, y: number, scale: number, t: number)}
	<g transform={`translate(${x} ${y}) scale(${scale})`}>
		<g class="nus-float" style={`--t: ${t}s`}>
			<!-- far wing, raised -->
			<path
				d="M-22 -10 C-40 -46 -52 -80 -50 -106 L-42 -100 L-40 -92 L-32 -90 L-30 -80 C-18 -56 -8 -30 -4 -8 Z"
				fill="#1f1917"
			/>
			<path d="M38 -6 L120 -16 C126 -3 126 9 120 22 L38 8 Z" fill="#f2eadf" />
			<path d="M66 -9.4 L90 -12.3 L90 17.3 L66 13.3 Z" fill="#121010" />
			<path
				d="M-44 -4 C-24 -20 30 -16 50 -4 C52 4 34 15 4 15 C-24 15 -44 9 -44 -4 Z"
				fill="#121010"
			/>
			<path d="M24 9 C34 12 44 9 50 3 C48 10 36 17 24 9 Z" fill="#f2eadf" />
			<path
				d="M-38 -9 C-52 -17 -64 -21 -76 -17 C-85 -13 -85 -2 -77 2 C-66 6 -52 6 -40 7 Z"
				fill="#121010"
			/>
			<path
				d="M-79 -14 C-99 -14 -124 -6 -142 10 C-122 2 -99 0 -79 -2 Z"
				fill={`url(#${uid}-bill)`}
			/>
			<path
				d="M-73 -18 C-87 -26 -103 -30 -117 -44 C-119 -32 -115 -22 -107 -16 C-99 -12 -87 -12 -79 -12 Z"
				fill={`url(#${uid}-casque)`}
			/>
			<circle cx="-75" cy="-8" r="2.6" fill="#B3261E" stroke="#f2eadf" stroke-width="1" />
			<!-- near wing, raised, with fingered primaries -->
			<path
				d="M-30 -6 C-30 -40 -14 -84 10 -118 C14 -124 20 -128 26 -128 L30 -118 L38 -126 L42 -113 L52 -119 L54 -105 L64 -108 L64 -94 L74 -94 C66 -68 50 -38 32 -4 Z"
				fill="#121010"
				stroke="#d06a2c"
				stroke-width="1.6"
				stroke-opacity="0.75"
				stroke-linejoin="round"
			/>
			<path
				d="M-14 -20 C0 -50 14 -76 30 -96 M-2 -14 C14 -42 28 -64 44 -82 M10 -8 C26 -34 40 -54 56 -70"
				fill="none"
				stroke="#3a2e2a"
				stroke-width="1.6"
			/>
		</g>
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#10232a" />
			<stop offset="0.3" stop-color="#22383b" />
			<stop offset="0.5" stop-color="#5f4339" />
			<stop offset="0.64" stop-color="#b0552a" />
			<stop offset="0.74" stop-color="#e28b33" />
			<stop offset="1" stop-color="#f3bd57" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffd877" stop-opacity="0.9" />
			<stop offset="0.35" stop-color="#f09a3c" stop-opacity="0.45" />
			<stop offset="1" stop-color="#e0702a" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-sun`} cx="0.5" cy="0.45" r="0.55">
			<stop offset="0" stop-color="#fff2c2" />
			<stop offset="0.7" stop-color="#ffd36b" />
			<stop offset="1" stop-color="#f5a63e" />
		</radialGradient>
		<radialGradient id={`${uid}-river`} gradientUnits="userSpaceOnUse" cx="720" cy="640" r="1100">
			<stop offset="0" stop-color="#ffd885" />
			<stop offset="0.12" stop-color="#f3a849" />
			<stop offset="0.32" stop-color="#c86a30" />
			<stop offset="0.58" stop-color="#7a3e2c" />
			<stop offset="1" stop-color="#1d2b2b" />
		</radialGradient>
		<linearGradient
			id={`${uid}-bend`}
			gradientUnits="userSpaceOnUse"
			x1="690"
			y1="654"
			x2="1420"
			y2="800"
		>
			<stop offset="0" stop-color="#ffe09a" />
			<stop offset="0.45" stop-color="#f4a84a" />
			<stop offset="1" stop-color="#cf6c30" />
		</linearGradient>
		<linearGradient id={`${uid}-mist`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f2a35a" stop-opacity="0" />
			<stop offset="0.5" stop-color="#f2a35a" stop-opacity="0.34" />
			<stop offset="1" stop-color="#f2a35a" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-roof`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3a2a20" />
			<stop offset="1" stop-color="#140e0c" />
		</linearGradient>
		<linearGradient id={`${uid}-door`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#ffd27a" />
			<stop offset="1" stop-color="#e8862e" />
		</linearGradient>
		<radialGradient id={`${uid}-aura`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffcf5a" stop-opacity="0.34" />
			<stop offset="1" stop-color="#ffcf5a" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-bill`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#f6dc86" />
			<stop offset="1" stop-color="#e2a21a" />
		</linearGradient>
		<linearGradient id={`${uid}-casque`} x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#E8B41C" />
			<stop offset="0.5" stop-color="#df6a1c" />
			<stop offset="1" stop-color="#B3261E" />
		</linearGradient>
		<pattern id={`${uid}-paint`} width="34" height="16" patternUnits="userSpaceOnUse">
			<rect width="34" height="16" fill="#121010" />
			<path
				d="M2 12 C6 4 14 4 14 9 C14 12 10 12 10 10 M32 4 C28 12 20 12 20 7 C20 4 24 4 24 6"
				fill="none"
				stroke="#E8B41C"
				stroke-width="1.6"
				stroke-linecap="round"
			/>
			<circle cx="17" cy="8" r="1.6" fill="#B3261E" />
		</pattern>
		<clipPath id={`${uid}-roof-clip`}>
			<path d="M384 592 L1056 592 L1136 646 L304 646 Z" />
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<circle class="nus-glow" cx="720" cy="560" r="560" fill={`url(#${uid}-halo)`} style="--t: 6s" />
	<circle cx="720" cy="548" r="96" fill={`url(#${uid}-sun)`} />
	<g class="nus-drift" style="--t: 46s" fill="#5b2f2c" opacity="0.5">
		<ellipse cx="300" cy="420" rx="230" ry="7" />
		<ellipse cx="1120" cy="396" rx="260" ry="8" />
		<ellipse cx="760" cy="470" rx="320" ry="6" />
		<ellipse cx="1290" cy="478" rx="160" ry="5" />
	</g>

	<!-- distant hornbills -->
	<g class="nus-depth" style="--d: 0.1">
		{@render hornbill(812, 72, 0.4, 6)}
		{@render hornbill(360, 150, 0.34, 7)}
	</g>

	<!-- layered rainforest with drifting mist -->
	<g class="nus-depth" style="--d: 0.12">
		<g fill="#7a4440" opacity="0.8">
			<path d={far} />
			{#each farTrees as tree, i (i)}
				<path d={tree.trunk} stroke="#7a4440" stroke-width="3" />
				{#each tree.crown as c, k (k)}<circle cx={c.cx} cy={c.cy} r={c.r} />{/each}
			{/each}
		</g>
		<rect
			class="nus-drift"
			style="--t: 34s"
			x="-60"
			y="552"
			width="1560"
			height="60"
			fill={`url(#${uid}-mist)`}
		/>
		<g fill="#41292a">
			<path d={middle} />
			{#each midTrees as tree, i (i)}
				<path d={tree.trunk} stroke="#41292a" stroke-width="3" />
				{#each tree.crown as c, k (k)}<circle cx={c.cx} cy={c.cy} r={c.r} />{/each}
			{/each}
		</g>
		<rect
			class="nus-drift"
			style="--t: 40s"
			x="-60"
			y="606"
			width="1560"
			height="56"
			fill={`url(#${uid}-mist)`}
		/>
		<path d={near} fill="#1a2621" />
		<g fill="#1a2621">
			{#each palms as p, i (i)}
				<path d={p.trunk} />
				<path d={p.fronds} />
			{/each}
		</g>
	</g>

	<!-- the river winds out of the sunset, round the longhouse and into the foreground -->
	<g class="nus-depth" style="--d: 0.18">
		<path
			d="M250 812 C400 780 600 700 700 668 C780 682 1000 724 1180 770 C1230 784 1220 800 1180 812 Z"
			fill="#0e1a14"
		/>
		<path d="M-40 640 C80 650 200 700 280 760 C320 790 330 806 300 812 L-40 812 Z" fill="#0f1c16" />
		<path
			d="M690 654 C800 652 960 676 1100 704 C1240 732 1360 750 1420 782 C1440 794 1440 806 1420 812 L1180 812 C1240 800 1250 786 1200 772 C1100 744 900 704 720 668 C700 664 690 660 690 654 Z"
			fill={`url(#${uid}-bend)`}
		/>
		<path
			d="M-40 806 C200 800 600 798 900 804 C1100 808 1300 806 1480 802 L1480 900 L-40 900 Z"
			fill={`url(#${uid}-river)`}
		/>
		<path
			d="M760 664 h50 M900 684 h70 M1060 708 h80 M1220 740 h70 M1330 764 h60"
			stroke="#ffe0a0"
			stroke-width="2"
			stroke-linecap="round"
			opacity="0.7"
		/>
	</g>

	<!-- Rumah Betang: the longhouse on tall stilts -->
	<g class="nus-depth" style="--d: 0.26">
		<g transform="translate(0 -26)">
			<path d="M262 838 C420 816 1020 816 1180 838 Z" fill="#0c1511" />
			<path d={backPosts} fill="#0f0b0a" />
			<path d={braces} stroke="#24180f" stroke-width="3" />
			<path d={frontPosts} fill="#21170f" />
			<path d={frontPosts} fill="none" stroke="#b55a26" stroke-width="1" opacity="0.35" />
			<!-- notched-log ladder -->
			<path
				d="M700 838 L716 708 L734 708 L720 838 Z"
				fill="#5a3e2a"
				stroke="#16100c"
				stroke-width="2"
			/>
			<path d={notches} fill="#17100c" />
			<rect x="306" y="706" width="828" height="11" fill="#3a2a20" />
			<path d="M306 706 H1134" stroke="#d68b3e" stroke-width="2" opacity="0.8" />
			<rect x="340" y="646" width="760" height="62" fill="#2a1e18" />
			<rect x="340" y="648" width="760" height="16" fill={`url(#${uid}-paint)`} />
			<path d="M340 664 H1100" stroke="#E8B41C" stroke-width="1.4" />
			{#each doors as x, i (x)}
				<rect
					class="nus-twinkle"
					style={`--t: 5s; --delay: ${i * 0.6}s`}
					{x}
					y="672"
					width="22"
					height="34"
					fill={`url(#${uid}-door)`}
				/>
			{/each}
			<rect x="694" y="668" width="52" height="38" fill={`url(#${uid}-door)`} />
			<path d="M694 668 h52 M720 668 v38" stroke="#2a1e18" stroke-width="3" />
			<path d={balusters} stroke="#1a120e" stroke-width="2.6" />
			<path d="M310 692 H1130" stroke="#1a120e" stroke-width="4" />
			<path d="M384 592 L1056 592 L1136 646 L304 646 Z" fill={`url(#${uid}-roof)`} />
			<g clip-path={`url(#${uid}-roof-clip)`} stroke="#6b4a32" stroke-width="1" opacity="0.6">
				{#each shingles as y (y)}<path d={`M300 ${y} H1140`} />{/each}
			</g>
			<path d="M384 592 L1056 592" stroke="#f0a64a" stroke-width="3" stroke-linecap="round" />
			<path d="M304 646 L1136 646" stroke="#121010" stroke-width="4" />
			<path
				d="M304 646 L384 592 M1136 646 L1056 592"
				stroke="#e08a3a"
				stroke-width="2"
				opacity="0.8"
			/>
			{#each [384, 1056] as x, i (x)}
				<g
					transform={`translate(${x} 592) scale(${i ? -1 : 1} 1)`}
					fill="none"
					stroke-linecap="round"
				>
					<path d={finial} stroke="#121010" stroke-width="8" />
					<path d={finial} stroke="#E8B41C" stroke-width="4" />
					<path d={finial} transform="scale(-1 1)" stroke="#121010" stroke-width="8" />
					<path d={finial} transform="scale(-1 1)" stroke="#E8B41C" stroke-width="4" />
				</g>
			{/each}
		</g>
		<!-- reflections of the lit doorways -->
		<g fill="#ffc46a" opacity="0.28">
			{#each doors as x (x)}
				<rect {x} y="826" width="22" height="46" />
			{/each}
			<rect x="694" y="826" width="52" height="52" />
		</g>
	</g>

	<!-- Batang Garing, the tree of life, standing on a balanga jar -->
	<g class="nus-depth" style="--d: 0.4">
		<circle class="nus-glow" style="--t: 5s" cx="210" cy="480" r="300" fill={`url(#${uid}-aura)`} />
		<g fill="none" stroke-linecap="round" stroke-linejoin="round">
			{#each tiers as tier (tier.y)}
				<path d={tier.d} stroke="#121010" stroke-width="15" />
				<path
					d={tier.d}
					transform="translate(420 0) scale(-1 1)"
					stroke="#121010"
					stroke-width="15"
				/>
			{/each}
			{#each tiers as tier (tier.y)}
				<path d={tier.d} stroke="#E8B41C" stroke-width="8" />
				<path
					d={tier.d}
					transform="translate(420 0) scale(-1 1)"
					stroke="#E8B41C"
					stroke-width="8"
				/>
			{/each}
			<path d={crownCurl} stroke="#121010" stroke-width="10" />
			<path
				d={crownCurl}
				transform="translate(420 0) scale(-1 1)"
				stroke="#121010"
				stroke-width="10"
			/>
			<path d={crownCurl} stroke="#E8B41C" stroke-width="5" />
			<path
				d={crownCurl}
				transform="translate(420 0) scale(-1 1)"
				stroke="#E8B41C"
				stroke-width="5"
			/>
		</g>
		<path
			d="M197 796 C200 600 203 420 205 262 L215 262 C217 420 220 600 223 796 Z"
			fill="#E8B41C"
			stroke="#121010"
			stroke-width="5"
		/>
		<path d="M210 784 L210 276" stroke="#B3261E" stroke-width="4" />
		{#each tiers as tier (tier.y)}
			{#each [1, -1] as s (s)}
				<g transform={`translate(${210 + (tier.upper.x - 210) * s} ${tier.upper.y}) scale(${s} 1)`}>
					<path
						d="M0 0 C8 -9 8 -26 0 -38 C-8 -26 -8 -9 0 0 Z"
						transform={`rotate(${tier.down ? 40 : 18})`}
						fill="#B3261E"
						stroke="#121010"
						stroke-width="2.5"
					/>
				</g>
				<g transform={`translate(${210 + (tier.lower.x - 210) * s} ${tier.lower.y}) scale(${s} 1)`}>
					<path
						d="M0 0 C7 8 7 22 0 32 C-7 22 -7 8 0 0 Z"
						transform={`rotate(${tier.down ? -20 : -34})`}
						fill="#1E8A86"
						stroke="#121010"
						stroke-width="2.5"
					/>
				</g>
				<circle cx={210 + (tier.cx - 210) * s} cy={tier.cy} r="4.2" fill="#B3261E" />
			{/each}
		{/each}
		<g fill="#F2EADF" stroke="#121010" stroke-width="1.6">
			{#each tiers.slice(1, 4) as tier (tier.y)}
				{#each [1, -1] as s (s)}
					<circle
						cx={210 + (tier.cx - 210 - tier.r * 0.2) * s}
						cy={tier.cy + tier.r + 14}
						r="4.4"
					/>
					<circle
						cx={210 + (tier.cx - 210 + tier.r * 0.5) * s}
						cy={tier.cy + tier.r + 22}
						r="3.6"
					/>
				{/each}
			{/each}
		</g>
		<path
			d="M210 148 C234 182 236 220 210 258 C184 220 186 182 210 148 Z"
			fill="#E8B41C"
			stroke="#121010"
			stroke-width="4"
		/>
		<path d="M210 172 C219 194 219 218 210 238 C201 218 201 194 210 172 Z" fill="#B3261E" />
		<!-- balanga jar above the waters of the underworld -->
		<path
			d="M186 788 L234 788 L230 806 C276 816 292 846 270 874 L150 874 C128 846 144 816 190 806 Z"
			fill="#121010"
			stroke="#E8B41C"
			stroke-width="3"
		/>
		<path d="M150 836 C180 828 240 828 270 836" stroke="#B3261E" stroke-width="6" fill="none" />
		<path d="M146 852 C180 846 240 846 274 852" stroke="#E8B41C" stroke-width="2" fill="none" />
		<path
			d="M100 886 C120 872 140 872 160 886 S200 900 220 886 S260 872 280 886 S320 900 330 890"
			stroke="#E8B41C"
			stroke-width="4"
			fill="none"
		/>
	</g>

	<!-- great hornbill crossing the sky -->
	<g class="nus-depth" style="--d: 0.3">
		{@render hornbill(1150, 336, 1.05, 5)}
	</g>

	<!-- rainforest giant framing the right edge -->
	<g class="nus-depth" style="--d: 0.45">
		<path
			d="M1384 -20 L1420 -20 C1418 300 1424 600 1430 820 C1440 850 1460 870 1480 880 L1480 910 L1330 910 C1360 890 1378 860 1384 820 C1388 600 1384 300 1384 -20 Z"
			fill="#0c1612"
		/>
		<path
			d="M1386 -20 C1386 300 1390 600 1386 820"
			stroke="#c4612a"
			stroke-width="2"
			opacity="0.45"
			fill="none"
		/>
		<g fill="#0e1d16">
			<ellipse cx="1360" cy="30" rx="150" ry="64" />
			<ellipse cx="1240" cy="50" rx="100" ry="40" />
			<ellipse cx="1430" cy="100" rx="80" ry="56" />
			<ellipse cx="1150" cy="20" rx="80" ry="30" />
		</g>
		<g fill="none" stroke="#10241a" stroke-width="3.5">
			<path d="M1330 70 C1316 220 1346 330 1326 470" />
			<path d="M1372 80 C1360 180 1380 240 1366 300" />
		</g>
	</g>

	<!-- glints on the water -->
	<g stroke="#ffd98a" stroke-linecap="round">
		{#each glints as glint, i (i)}
			<path
				class="nus-twinkle"
				style={`--delay: ${glint.delay}s`}
				d={`M${glint.x.toFixed(1)} ${glint.y.toFixed(1)} h${glint.w.toFixed(1)}`}
				stroke-width="2"
				opacity="0.6"
			/>
		{/each}
	</g>

	<!-- ferns and fiddleheads (kalung paku) -->
	<g class="nus-depth" style="--d: 0.55">
		{#each frondLeaves as frond, i (i)}
			<path
				d={`M${frond.f.b[0]} ${frond.f.b[1]} Q${frond.f.c[0]} ${frond.f.c[1]} ${frond.f.t[0]} ${frond.f.t[1]}`}
				fill="none"
				stroke="#0f2419"
				stroke-width="4"
			/>
			{#each frond.leaves as leaf, k (k)}
				<g
					transform={`translate(${leaf.x.toFixed(1)} ${leaf.y.toFixed(1)}) rotate(${leaf.angle.toFixed(1)})`}
				>
					<ellipse
						cx={leaf.len * 0.15}
						cy={-leaf.len * 0.45}
						rx={leaf.len * 0.16}
						ry={leaf.len * 0.5}
						transform="rotate(35)"
						fill={k % 2 ? '#14301f' : '#183a26'}
					/>
					<ellipse
						cx={leaf.len * 0.15}
						cy={leaf.len * 0.45}
						rx={leaf.len * 0.16}
						ry={leaf.len * 0.5}
						transform="rotate(-35)"
						fill="#0f2419"
					/>
				</g>
			{/each}
		{/each}
		<g fill="none" stroke-linecap="round">
			{#each fiddleheads as d, i (i)}
				<path {d} stroke="#0c1c14" stroke-width="13" />
				<path {d} stroke="#2c6a42" stroke-width="3" opacity="0.8" />
			{/each}
		</g>
	</g>

	<!-- fireflies -->
	<g fill="#ffe08a">
		{#each fireflies as fly, i (i)}
			<circle
				class="nus-twinkle"
				style={`--t: 3s; --delay: ${fly.delay}s`}
				cx={fly.x.toFixed(1)}
				cy={fly.y.toFixed(1)}
				r={fly.r.toFixed(1)}
			/>
		{/each}
	</g>
</svg>
