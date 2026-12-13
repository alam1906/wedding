<script lang="ts">
	import { LEAF, PETAL, PETAL_ANGLES, PUNGGEL } from './kamboja.js';
	// Golden hour at a Balinese pura: the sun blazing through the split Candi Bentar, poleng-wrapped
	// pedestals at the stairs, arching penjor on either side and kamboja branches in the corners.
	const uid = $props.id();

	type Box = { x: number; y: number; w: number; h: number };
	type Pt = [number, number];
	const IN = 672; // inner, cut face of the left tower; the right tower mirrors it about x = 720

	const base: Box[] = [
		{ x: 380, y: 838, w: IN - 380, h: 24 },
		{ x: 392, y: 818, w: IN - 392, h: 20 },
		{ x: 404, y: 760, w: IN - 404, h: 58 },
		{ x: 392, y: 748, w: IN - 392, h: 12 },
		{ x: 428, y: 600, w: IN - 428, h: 148 },
		{ x: 412, y: 586, w: IN - 412, h: 14 }
	];
	const blocks: Box[] = [];
	const ledges: Box[] = [
		{ x: 392, y: 748, w: IN - 392, h: 12 },
		{ x: 412, y: 586, w: IN - 412, h: 14 }
	];
	let level = 586;
	for (let i = 0; i < 7; i++) {
		const out = 436 + i * 30;
		const h = 60 - i * 4;
		level -= h;
		blocks.push({ x: out, y: level + 10, w: IN - out, h: h - 10 });
		ledges.push({ x: out - 10, y: level, w: IN - out + 10, h: 10 });
	}
	const crest = `M${IN} ${level} L612 ${level} C614 ${level - 12} 622 ${level - 17} 632 ${level - 19} C624 ${level - 30} 627 ${level - 44} 640 ${level - 47} C634 ${level - 60} 641 ${level - 74} 652 ${level - 77} C648 ${level - 90} 656 ${level - 104} ${IN} ${level - 122} Z`;
	// Ikut celedu: small upturned flames on every ledge corner, and a row of simbar along each ledge.
	const curls = ledges
		.map(
			(l) =>
				`M${l.x + 3} ${l.y} C${l.x - 8} ${l.y - 2} ${l.x - 13} ${l.y - 11} ${l.x - 8} ${l.y - 22} C${l.x - 6} ${l.y - 14} ${l.x - 1} ${l.y - 10} ${l.x + 5} ${l.y - 9} C${l.x + 3} ${l.y - 6} ${l.x + 4} ${l.y - 2} ${l.x + 9} ${l.y} Z`
		)
		.join(' ');
	const simbar = ledges
		.flatMap((l) =>
			Array.from(
				{ length: Math.floor((IN - l.x - 26) / 15) },
				(_, i) => `M${l.x + 18 + i * 15} ${l.y} l3.5 -7 l3.5 7 Z`
			)
		)
		.join(' ');
	const ledgeLight = ledges.map((l) => `M${l.x} ${l.y + 0.8} H${IN}`).join(' ');
	const ledgeShade = ledges.map((l) => `M${l.x + 8} ${l.y + l.h + 1.6} H${IN}`).join(' ');
	const carving = blocks.map((b) => `M${b.x + 8} ${b.y + b.h / 2} H${IN - 8}`).join(' ');
	const masonry = [...base, ...blocks, ...ledges];

	const beams = [-62, -44, -27, -10, 10, 27, 44, 62].map((a) => {
		const r = (deg: number) => {
			const t = ((deg - 90) * Math.PI) / 180;
			return `${(720 + 1000 * Math.cos(t)).toFixed(0)} ${(600 + 1000 * Math.sin(t)).toFixed(0)}`;
		};
		return `M720 600 L${r(a - 1.7)} L${r(a + 1.7)} Z`;
	});

	// Penjor: a tall bamboo pole whose top bends over like a crook, the tip hanging down.
	const curve: [Pt, Pt, Pt, Pt][] = [
		[
			[232, 900],
			[234, 700],
			[238, 460],
			[246, 300]
		],
		[
			[246, 300],
			[252, 190],
			[276, 110],
			[330, 78]
		],
		[
			[330, 78],
			[386, 46],
			[446, 64],
			[468, 118]
		],
		[
			[468, 118],
			[480, 146],
			[484, 172],
			[482, 206]
		]
	];
	const bez = ([a, b, c, d]: [Pt, Pt, Pt, Pt], t: number): Pt => {
		const u = 1 - t;
		const f = (i: 0 | 1) =>
			u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
		return [Math.round(f(0)), Math.round(f(1))];
	};
	const pole = 'M232 900 ' + curve.map(([, b, c, d]) => `C${b} ${c} ${d}`).join(' ');
	const tassels = [
		...[0.7, 0.9].map((t) => bez(curve[0], t)),
		...[0.08, 0.22, 0.36, 0.5, 0.64, 0.78, 0.92].map((t) => bez(curve[1], t)),
		...[0.06, 0.2, 0.34, 0.48, 0.62, 0.76, 0.9].map((t) => bez(curve[2], t)),
		...[0.25, 0.6].map((t) => bez(curve[3], t))
	];
	const janur = tassels
		.map(([x, y], i) => {
			const l = 30 + ((i * 7) % 4) * 8;
			return `M${x} ${y} c-5 ${l * 0.3} -7 ${l * 0.7} -3 ${l} M${x} ${y} c5 ${l * 0.3} 7 ${l * 0.6} 3 ${l * 0.85} M${x} ${y} c-1 ${l * 0.4} 1 ${l * 0.8} 0 ${l * 1.08}`;
		})
		.join(' ');

	// Kamboja branches in the foreground corner (left; mirrored for the right).
	const tips: { x: number; y: number; turn: number; s: number }[] = [
		{ x: 250, y: 742, turn: 0, s: 1.1 },
		{ x: 112, y: 676, turn: -36, s: 1 },
		{ x: 176, y: 822, turn: 24, s: 0.9 }
	];
	const rosette = [-172, -134, -98, -62, -26, 10, 44];
	const cluster = [
		{ dx: 0, dy: -14, r: 10, s: 1.05 },
		{ dx: -25, dy: -22, r: 40, s: 0.92 },
		{ dx: 23, dy: -27, r: -20, s: 0.98 },
		{ dx: 2, dy: -45, r: 64, s: 0.85 }
	];

	const coconut = [-55, -18, 16, -86];
</script>

{#snippet kamboja(x: number, y: number, r: number, s: number)}
	<g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
		{#each PETAL_ANGLES as a (a)}
			<path
				d={PETAL}
				transform={`rotate(${a})`}
				fill={`url(#${uid}-petal)`}
				stroke="#e6d3ac"
				stroke-width="0.6"
			/>
		{/each}
		<circle r="2.6" fill="#f2b632" />
	</g>
{/snippet}

{#snippet palm(x: number, y: number, h: number, lean: number, s: number)}
	<path
		d={`M${x} ${y} C${x + lean * 0.2} ${y - h * 0.4} ${x + lean * 0.7} ${y - h * 0.8} ${x + lean} ${y - h}`}
		fill="none"
		stroke-width={5 * s}
	/>
	<g transform={`translate(${x + lean} ${y - h}) scale(${s})`}>
		{#each coconut as a (a)}
			<path d="M0 0 C20 -16 54 -16 78 10 C52 -4 24 -4 0 5 Z" transform={`rotate(${a})`} />
			<path
				d="M0 0 C20 -16 54 -16 78 10 C52 -4 24 -4 0 5 Z"
				transform={`scale(-1 1) rotate(${a})`}
			/>
		{/each}
	</g>
{/snippet}

{#snippet tower()}
	<!-- penyengker wall with small roofed pilasters -->
	<rect x="-40" y="778" width="420" height="84" fill="#54473d" />
	<path d="M-40 798 H380 M-40 818 H380 M-40 838 H380" stroke="#2f2721" opacity="0.45" />
	<rect x="-40" y="768" width="420" height="10" fill="#9a8670" />
	<path d="M-40 768.8 H380" stroke="#ffd99a" stroke-width="1.4" opacity="0.7" />
	{#each [96, 236] as x (x)}
		<rect {x} y="740" width="26" height="122" fill="#6a5a4c" />
		<path
			d={`M${x - 7} 740 h40 v-8 h-6 v-8 h-28 v8 h-6 Z M${x + 4} 724 L${x + 13} 704 L${x + 22} 724 Z`}
			fill="#9a8670"
		/>
	{/each}

	<!-- the split tower -->
	<g fill="none" stroke="#ffd58a" stroke-width="6" opacity="0.45">
		{#each masonry as b, i (i)}<rect x={b.x} y={b.y} width={b.w} height={b.h} />{/each}
		<path d={crest} />
		<path d={curls} />
	</g>
	<g fill={`url(#${uid}-stone)`}>
		{#each masonry as b, i (i)}<rect x={b.x} y={b.y} width={b.w} height={b.h} />{/each}
		<path d={crest} />
	</g>
	<rect
		x="360"
		y="120"
		width="320"
		height="750"
		fill={`url(#${uid}-ashlar)`}
		clip-path={`url(#${uid}-tower)`}
	/>
	<rect
		x="380"
		y="120"
		width="292"
		height="750"
		fill={`url(#${uid}-turn)`}
		clip-path={`url(#${uid}-tower)`}
	/>
	<path d={curls} fill="#b39a7e" />
	<path d={simbar} fill="#b39a7e" opacity="0.85" />
	<path d={carving} stroke="#3a3029" stroke-width="8" stroke-dasharray="3 6" opacity="0.4" />
	<path d={ledgeShade} stroke="#2a221c" stroke-width="3" opacity="0.5" />
	<path d={ledgeLight} stroke="#ffe2a6" stroke-width="1.6" opacity="0.8" />
	<!-- carved panels: patra punggel around a blossom -->
	<rect x="452" y="616" width="196" height="116" fill="#352c25" opacity="0.32" />
	<g fill="none" stroke="#dcc6a2" stroke-width="3" stroke-linecap="round" opacity="0.62">
		<path d={PUNGGEL} transform="translate(462 650) scale(1.3)" />
		<path d={PUNGGEL} transform="translate(638 650) scale(-1.3 1.3)" />
		<path d="M550 716 V680 M520 716 C530 700 544 700 550 690 M580 716 C570 700 556 700 550 690" />
	</g>
	<path
		d="M550 632 C562 650 568 674 550 702 C532 674 538 650 550 632 Z M550 704 C536 690 518 690 506 698 C520 702 534 706 550 712 Z M550 704 C564 690 582 690 594 698 C580 702 566 706 550 712 Z"
		fill="#dcc6a2"
		opacity="0.68"
	/>
	<rect x="420" y="772" width="236" height="36" fill="#352c25" opacity="0.32" />
	<path
		d="M428 790 C450 776 470 776 492 790 C514 804 534 804 556 790 C578 776 598 776 620 790 C634 799 644 800 652 796"
		fill="none"
		stroke="#dcc6a2"
		stroke-width="2.5"
		opacity="0.55"
	/>
	<rect x="380" y="838" width="292" height="24" fill="#4a4038" />
	<rect
		x="660"
		y="120"
		width="12"
		height="750"
		fill={`url(#${uid}-rim)`}
		clip-path={`url(#${uid}-tower)`}
	/>
{/snippet}

{#snippet pedestal(cx: number)}
	<rect x={cx - 44} y="842" width="88" height="20" fill="#4a4038" />
	<path
		d={`M${cx - 34} 846 L${cx - 34} 784 C${cx - 20} 778 ${cx + 20} 778 ${cx + 34} 784 L${cx + 34} 846 C${cx + 16} 850 ${cx - 16} 850 ${cx - 34} 846 Z`}
		fill={`url(#${uid}-poleng)`}
	/>
	<path
		d={`M${cx - 34} 846 L${cx - 34} 784 C${cx - 20} 778 ${cx + 20} 778 ${cx + 34} 784 L${cx + 34} 846 C${cx + 16} 850 ${cx - 16} 850 ${cx - 34} 846 Z`}
		fill={`url(#${uid}-cloth)`}
	/>
	<path
		d={`M${cx - 35} 802 C${cx - 12} 808 ${cx + 12} 808 ${cx + 35} 802 L${cx + 35} 813 C${cx + 12} 819 ${cx - 12} 819 ${cx - 35} 813 Z`}
		fill="#8e1b1b"
	/>
	<path
		d={`M${cx - 35} 803 C${cx - 12} 809 ${cx + 12} 809 ${cx + 35} 803 M${cx - 35} 812 C${cx - 12} 818 ${cx + 12} 818 ${cx + 35} 812`}
		fill="none"
		stroke="#e2bd55"
		stroke-width="1.4"
	/>
	<path d={`M${cx + 8} 815 l-6 22 l8 -4 l6 6 Z`} fill="#8e1b1b" />
	<rect x={cx - 40} y="768" width="80" height="12" fill="#8c7b66" />
	<path d={`M${cx - 40} 768.8 H${cx + 40}`} stroke="#ffe2a6" stroke-width="1.4" />
	<path
		d={`M${cx - 15} 768 C${cx - 15} 748 ${cx - 6} 736 ${cx} 724 C${cx + 6} 736 ${cx + 15} 748 ${cx + 15} 768 Z`}
		fill="#9a8670"
	/>
	<path
		d={`M${cx} 726 C${cx + 6} 738 ${cx + 15} 750 ${cx + 15} 768`}
		fill="none"
		stroke="#ffe2a6"
		stroke-width="1.4"
		opacity="0.8"
	/>
{/snippet}

{#snippet penjor()}
	<path d={pole} fill="none" stroke="#a88a3e" stroke-width="7" stroke-linecap="round" />
	<path
		d={pole}
		fill="none"
		stroke="#6f5a26"
		stroke-width="8"
		stroke-dasharray="1.6 44"
		opacity="0.7"
	/>
	<path d={pole} fill="none" stroke="#f2dc8a" stroke-width="1.6" opacity="0.7" />
	<path d={janur} fill="none" stroke="#efd98a" stroke-width="2.2" stroke-linecap="round" />
	<g fill="#f6c84c">
		{#each tassels as [x, y], i (i)}
			{#if i % 2 === 0}<circle cx={x - 3} cy={y + 24 + (i % 3) * 7} r="3" />{/if}
		{/each}
	</g>
	<!-- lamak banner -->
	<path d="M210 432 H270" stroke="#a88a3e" stroke-width="4" stroke-linecap="round" />
	<path
		d="M218 432 H262 V648 L240 674 L218 648 Z"
		fill="#3f6b3c"
		stroke="#e9d27a"
		stroke-width="2"
	/>
	<rect x="225" y="440" width="30" height="200" fill="none" stroke="#e9d27a" stroke-width="1.2" />
	<g fill="#f2dc8a">
		{#each [470, 510, 550, 590, 630] as y (y)}
			<path d={`M240 ${y - 15} L251 ${y} L240 ${y + 15} L229 ${y} Z`} />
		{/each}
	</g>
	<g fill="#8e1b1b">
		{#each [470, 510, 550, 590, 630] as y (y)}<circle cx="240" cy={y} r="3" />{/each}
	</g>
	<path
		d="M222 652 l4 14 M232 660 l2 16 M248 660 l-2 16 M258 652 l-4 14"
		stroke="#e9d27a"
		stroke-width="1.6"
	/>
	<!-- sampian at the tip -->
	<g transform="translate(482 206)">
		<path
			d="M-10 6 C-12 30 -8 50 -10 74 M-4 8 C-5 34 -2 54 -3 84 M4 8 C5 34 2 54 3 84 M10 6 C12 30 8 50 10 74"
			fill="none"
			stroke="#efd98a"
			stroke-width="2"
		/>
		<path
			d="M-18 0 C-18 16 18 16 18 0 C11 9 -11 9 -18 0 Z"
			fill="#f0d77a"
			stroke="#c9a13b"
			stroke-width="1"
		/>
		<g fill="#f6c84c">
			<circle cx="-10" cy="76" r="3.5" />
			<circle cx="-3" cy="86" r="3.5" />
			<circle cx="3" cy="86" r="3.5" />
			<circle cx="10" cy="76" r="3.5" />
		</g>
		<circle r="4.5" fill="#c9a13b" />
	</g>
{/snippet}

{#snippet branch()}
	<g fill="none" stroke="#5b4a40" stroke-linecap="round">
		<path d="M-30 905 C30 860 80 822 140 790 C176 770 214 750 250 742" stroke-width="18" />
		<path d="M140 790 C148 750 136 712 112 676" stroke-width="11" />
		<path d="M60 846 C96 822 140 816 176 822" stroke-width="10" />
	</g>
	{#each tips as tip, t (t)}
		<g transform={`translate(${tip.x} ${tip.y}) rotate(${tip.turn}) scale(${tip.s * 1.3})`}>
			{#each rosette as a, i (a)}
				<path d={LEAF} transform={`rotate(${a})`} fill={i % 2 ? '#2f5d3a' : '#3b6e45'} />
				<path d="M4 0 H52" transform={`rotate(${a})`} stroke="#6f9a68" stroke-width="1.1" />
			{/each}
		</g>
	{/each}
	{#each tips as tip, t (t)}
		{#each cluster as c, i (i)}
			{@render kamboja(tip.x + c.dx * tip.s, tip.y + c.dy * tip.s, c.r + t * 17, c.s * tip.s)}
		{/each}
	{/each}
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#5a2630" />
			<stop offset="0.2" stop-color="#93393a" />
			<stop offset="0.42" stop-color="#d0643c" />
			<stop offset="0.6" stop-color="#ec9150" />
			<stop offset="0.76" stop-color="#f5b768" />
			<stop offset="0.9" stop-color="#f9d488" />
			<stop offset="1" stop-color="#fce6ac" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#fff4d0" stop-opacity="0.95" />
			<stop offset="0.25" stop-color="#ffd27a" stop-opacity="0.6" />
			<stop offset="0.6" stop-color="#f0a35e" stop-opacity="0.18" />
			<stop offset="1" stop-color="#f0a35e" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-beam`} gradientUnits="userSpaceOnUse" cx="720" cy="600" r="760">
			<stop offset="0" stop-color="#fff3cc" stop-opacity="0.7" />
			<stop offset="0.45" stop-color="#fff3cc" stop-opacity="0.22" />
			<stop offset="1" stop-color="#fff3cc" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-sun`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#fffdf2" />
			<stop offset="0.7" stop-color="#fff0c0" />
			<stop offset="1" stop-color="#ffd98a" />
		</radialGradient>
		<linearGradient
			id={`${uid}-stone`}
			gradientUnits="userSpaceOnUse"
			x1="0"
			y1="128"
			x2="0"
			y2="862"
		>
			<stop offset="0" stop-color="#c4a684" />
			<stop offset="0.45" stop-color="#9a846b" />
			<stop offset="1" stop-color="#5e4f43" />
		</linearGradient>
		<linearGradient id={`${uid}-turn`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#241c17" stop-opacity="0.45" />
			<stop offset="0.6" stop-color="#241c17" stop-opacity="0.05" />
			<stop offset="1" stop-color="#ffd38a" stop-opacity="0.18" />
		</linearGradient>
		<linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#ffe2a0" stop-opacity="0" />
			<stop offset="1" stop-color="#fff0c4" stop-opacity="0.95" />
		</linearGradient>
		<linearGradient id={`${uid}-spill`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#ffe6a8" stop-opacity="0.55" />
			<stop offset="1" stop-color="#ffe6a8" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#1d1a18" stop-opacity="0.55" />
			<stop offset="0.45" stop-color="#ffffff" stop-opacity="0.08" />
			<stop offset="1" stop-color="#1d1a18" stop-opacity="0.6" />
		</linearGradient>
		<linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3d3028" />
			<stop offset="1" stop-color="#1c1512" />
		</linearGradient>
		<radialGradient id={`${uid}-petal`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="25">
			<stop offset="0" stop-color="#f6c84c" />
			<stop offset="0.32" stop-color="#fbe4a0" />
			<stop offset="0.55" stop-color="#fff8ec" />
			<stop offset="1" stop-color="#fffdf8" />
		</radialGradient>
		<pattern id={`${uid}-ashlar`} width="36" height="16" patternUnits="userSpaceOnUse">
			<path
				d="M0 0.5 H36 M0 8.5 H36 M11 0.5 V8.5 M29 8.5 V16.5"
				stroke="#2f2721"
				stroke-width="0.9"
				opacity="0.32"
			/>
		</pattern>
		<pattern id={`${uid}-poleng`} width="14" height="14" patternUnits="userSpaceOnUse">
			<rect width="14" height="14" fill="#f4efe6" />
			<rect width="7" height="7" fill="#1d1a18" />
			<rect x="7" y="7" width="7" height="7" fill="#1d1a18" />
		</pattern>
		<clipPath id={`${uid}-tower`}>
			{#each masonry as b, i (i)}<rect x={b.x} y={b.y} width={b.w} height={b.h} />{/each}
			<path d={crest} />
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<g class="nus-drift" style="--t: 52s" fill="#f0a35e" opacity="0.38">
		<path
			d="M100 300 C280 284 440 288 600 298 C440 308 280 312 100 308 Z M860 248 C1020 234 1200 238 1360 248 C1200 258 1020 262 860 258 Z M1000 340 C1120 330 1260 332 1400 340 C1260 348 1120 350 1000 348 Z"
		/>
	</g>
	<circle class="nus-glow" cx="720" cy="600" r="560" fill={`url(#${uid}-halo)`} style="--t: 6s" />
	<g class="nus-glow" style="--t: 8s" fill={`url(#${uid}-beam)`} opacity="0.4">
		{#each beams as d (d)}<path {d} />{/each}
	</g>
	<circle cx="720" cy="600" r="96" fill={`url(#${uid}-sun)`} />

	<!-- Agung and Batur -->
	<g class="nus-depth" style="--d: 0.1">
		<path
			d="M800 712 C880 680 990 560 1080 492 C1100 478 1124 476 1144 490 C1226 552 1340 650 1480 700 V900 H800 Z"
			fill="#8a5058"
			opacity="0.5"
		/>
		<path
			d="M-40 700 C60 680 180 600 260 566 C276 560 292 560 306 568 C380 610 460 670 560 712 V900 H-40 Z"
			fill="#7a4650"
			opacity="0.45"
		/>
	</g>
	<g class="nus-drift" style="--t: 40s" fill="#f7c27a" opacity="0.5">
		<path
			d="M-40 572 C40 552 110 560 160 542 C210 524 290 530 330 552 C380 546 440 558 470 578 Z M960 532 C1010 512 1080 518 1120 502 C1170 482 1250 490 1290 512 C1350 506 1420 518 1480 538 Z"
		/>
	</g>
	<g class="nus-depth" style="--d: 0.18">
		<path
			d="M-40 742 C160 716 360 722 560 738 L880 736 C1060 716 1260 718 1480 744 V900 H-40 Z"
			fill="#5a3b38"
			opacity="0.85"
		/>
		<g fill="#4e3230" stroke="#4e3230">
			{@render palm(70, 770, 290, -26, 1.05)}
			{@render palm(160, 772, 240, 18, 0.9)}
			{@render palm(1290, 772, 260, -14, 0.95)}
			{@render palm(1385, 770, 300, 24, 1.1)}
		</g>
	</g>

	<!-- Candi Bentar -->
	<g class="nus-depth" style="--d: 0.28">
		{@render tower()}
		<g transform="translate(1440 0) scale(-1 1)">{@render tower()}</g>
		<path d="M672 760 L768 760 L884 900 L556 900 Z" fill={`url(#${uid}-spill)`} />
		<rect x="668" y="748" width="104" height="12" fill="#9a8670" />
		<g fill="#74644f">
			{#each [0, 1, 2, 3, 4, 5, 6, 7] as k (k)}
				<rect x="668" y={760 + k * 12.75} width="104" height="12.75" />
			{/each}
		</g>
		<path
			d="M668 760.8 H772 M668 773.5 H772 M668 786.3 H772 M668 799 H772 M668 811.8 H772 M668 824.5 H772 M668 837.3 H772 M668 850 H772"
			stroke="#ffdc9c"
			stroke-width="1.5"
			opacity="0.85"
		/>
		<path
			d="M640 862 V828 C640 812 648 804 658 800 L668 760 V862 Z M800 862 V828 C800 812 792 804 782 800 L772 760 V862 Z"
			fill="#5a4c42"
		/>
		<path
			d="M640 828 C640 812 648 804 658 800 L668 760 M800 828 C800 812 792 804 782 800 L772 760"
			fill="none"
			stroke="#ffd99a"
			stroke-width="1.6"
			opacity="0.75"
		/>
		{@render pedestal(596)}
		{@render pedestal(844)}
	</g>

	<!-- penjor -->
	<g class="nus-depth" style="--d: 0.4">
		<g class="nus-sway" style="--t: 9s; --origin: 1% 100%">{@render penjor()}</g>
		<g transform="translate(1440 0) scale(-1 1)">
			<g class="nus-sway" style="--t: 10s; --origin: 1% 100%">{@render penjor()}</g>
		</g>
	</g>

	<rect x="-40" y="856" width="1520" height="60" fill={`url(#${uid}-ground)`} />

	<!-- kamboja branches -->
	<g class="nus-depth" style="--d: 0.55">
		{@render branch()}
		<g transform="translate(1440 0) scale(-1 1)">{@render branch()}</g>
	</g>
</svg>
