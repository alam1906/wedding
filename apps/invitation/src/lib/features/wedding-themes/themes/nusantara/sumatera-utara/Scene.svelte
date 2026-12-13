<script lang="ts">
	import { sSpiral, teeth } from './gorga.js';
	// Dusk over Danau Toba: Pusuk Buhit and Samosir, a solu crossing the sun's path, a huta of
	// Rumah Bolon on the shore, and ulos hung at either side like a welcome at a pesta.
	const uid = $props.id();

	const stars = Array.from({ length: 24 }, (_, i) => ({
		x: (i * 211 + 37) % 1440,
		y: 26 + ((i * 89) % 220),
		r: 0.7 + ((i * 7) % 5) / 6,
		delay: ((i * 0.53) % 3.2).toFixed(2)
	}));

	// Rumah Bolon, drawn with its ground centre at (0, 0). The ridge sags and both ends sweep up into points.
	type P = [number, number];
	const ridge: P[] = [
		[-332, -470],
		[-250, -416],
		[-120, -342],
		[0, -338],
		[120, -342],
		[250, -416],
		[332, -470]
	];
	const eave: P[] = [
		[-238, -176],
		[-170, -170],
		[-85, -166],
		[0, -166],
		[85, -166],
		[170, -170],
		[238, -176]
	];
	const pt = ([x, y]: P) => `${x} ${y}`;
	const curve = (c: P[]) =>
		`M${pt(c[0])} C${pt(c[1])} ${pt(c[2])} ${pt(c[3])} C${pt(c[4])} ${pt(c[5])} ${pt(c[6])}`;
	const lerp = (t: number): P[] =>
		ridge.map(([x, y], i): P => [
			Math.round(x + (eave[i][0] - x) * t),
			Math.round(y + (eave[i][1] - y) * t)
		]);
	// Thatched side of the roof, between the two decorated gable ends.
	const SIDE =
		'M-238 -176 C-246 -262 -282 -388 -332 -470 C-250 -416 -120 -342 0 -338 C120 -342 250 -416 332 -470 C282 -388 246 -262 238 -176 C170 -170 85 -166 0 -166 C-85 -166 -170 -170 -238 -176 Z';
	const RIDGE = curve(ridge);
	const EAVE = curve(eave);
	// Left gable end: a tapering band painted with gorga, edged by the thatch.
	const GABLE = 'M-238 -176 C-246 -262 -282 -388 -332 -470 C-302 -382 -278 -264 -274 -182 Z';
	const GABLE_EDGE = 'M-274 -182 C-278 -264 -302 -382 -332 -470';
	const bez = (a: P, b: P, c: P, d: P, t: number): P => {
		const u = 1 - t;
		return [
			u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
			u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
		];
	};
	const gableTeeth = (() => {
		const n = 13;
		const pts = Array.from({ length: n + 1 }, (_, i) =>
			bez([-238, -176], [-246, -262], [-282, -388], [-332, -470], (i / n) * 0.93)
		);
		let d = '';
		for (let i = 0; i < n; i += 1) {
			const [ax, ay] = pts[i];
			const [bx, by] = pts[i + 1];
			const len = Math.hypot(bx - ax, by - ay);
			const depth = 24 * (1 - i / n) + 3;
			const nx = ((by - ay) / len) * depth;
			const ny = (-(bx - ax) / len) * depth;
			d += `M${ax.toFixed(1)} ${ay.toFixed(1)} L${bx.toFixed(1)} ${by.toFixed(1)} L${((ax + bx) / 2 + nx).toFixed(1)} ${((ay + by) / 2 + ny).toFixed(1)} Z`;
		}
		return d;
	})();
	const courses = [0.14, 0.29, 0.44, 0.59, 0.74].map((t) => curve(lerp(t)));
	const posts = [-172, -115, -57, 0, 57, 115, 172];
	const sillUp = teeth(-216, -71, 216, -71, 27, 14);
	const sillDown = teeth(216, -91, -216, -91, 27, 14);
	const wallCoil = sSpiral(35, 53, 14, 12.5, 1.5);

	// Tusam (Pinus merkusii): a tall trunk with flat clumps of needles on crooked limbs; drawn 100 tall.
	const clump = (cx: number, cy: number, w: number, h: number) => {
		let d = `M${cx - w} ${cy}`;
		const bumps = 4;
		for (let i = 0; i < bumps; i++) {
			const x0 = cx - w + (2 * w * i) / bumps;
			const x1 = cx - w + (2 * w * (i + 1)) / bumps;
			const lift = h * (i === 0 || i === bumps - 1 ? 0.7 : 1);
			d += ` Q${((x0 + x1) / 2).toFixed(1)} ${(cy - lift * 1.6).toFixed(1)} ${x1.toFixed(1)} ${(cy - (i === bumps - 1 ? 0 : h * 0.45)).toFixed(1)}`;
		}
		const needles = 9;
		for (let j = 1; j <= needles; j++) {
			const x = cx + w - (2 * w * j) / needles;
			d += ` L${(x + w / needles).toFixed(1)} ${(cy + h * (0.35 + (j % 3) * 0.1)).toFixed(1)} L${x.toFixed(1)} ${(cy + h * 0.05).toFixed(1)}`;
		}
		return d + ' Z';
	};
	const PINE = [
		[3, -93, 11, 6.5],
		[-11, -85, 15, 7],
		[13, -77, 16, 7],
		[-14, -67, 17, 7],
		[12, -57, 16, 6.5],
		[-9, -47, 12, 6]
	];
	const PINE_CROWN = PINE.map(([x, y, w, h]) => clump(x, y, w, h)).join('');
	const PINE_LIMBS =
		'M0 0 C1 -30 -1.5 -60 1 -94 M0.4 -46 C-3 -46 -6 -47 -9 -46 M0.6 -56 C5 -56 8 -57 12 -56 M0.8 -66 C-5 -66 -10 -67 -14 -66 M0.9 -77 C5 -77 9 -78 13 -77 M1 -85 C-3 -85 -7 -86 -11 -85';

	// Ulos ragidup hung at the sides: maroon field, white/black warp stripes, a patterned end and rambu fringe.
	const zigzag = (x: number, w: number, y: number, h: number, period: number) => {
		let d = `M${x} ${y}`;
		for (let i = 0; i * period < w; i++) {
			d += ` L${x + i * period + period / 2} ${y + h} L${x + (i + 1) * period} ${y}`;
		}
		return d;
	};
	const fringe = (x: number, w: number, y: number) => {
		let d = '';
		for (let i = 0; i * 4 <= w; i++)
			d += `M${x + i * 4} ${y} L${x + i * 4 + ((i % 3) - 1)} ${y + 30 + ((i * 7) % 6)}`;
		return d;
	};
	const sunPath = Array.from({ length: 13 }, (_, i) => {
		const w = 26 + i * 4.5;
		const o = ((i * 29) % 13) - 6;
		return {
			d: `M${1180 - w + o} ${620 + i * 12} H${1172 + o - ((i * 7) % 9)} M${1186 + o + ((i * 5) % 7)} ${620 + i * 12} H${1180 + w * 0.85 + o}`,
			width: 2.6 - i * 0.1,
			delay: ((i * 0.41) % 2.4).toFixed(2)
		};
	});
	const reeds = [24, 58, 96, 150, 196, 248].map((x, i) => ({
		x,
		y: 796 + i * 7 + (x > 140 ? i * 4 : 0),
		h: 34 + ((i * 11) % 18)
	}));
	const shimmer = Array.from({ length: 22 }, (_, i) => ({
		x: (i * 263 + 90) % 1440,
		y: 640 + ((i * 47) % 230),
		w: 18 + ((i * 11) % 40)
	}));
	const swagStripes = [
		{ dy: -21, w: 1.4, c: '#141010' },
		{ dy: -17, w: 1.2, c: '#f2ece2' },
		{ dy: -12, w: 2.4, c: '#141010' },
		{ dy: 12, w: 2.4, c: '#141010' },
		{ dy: 17, w: 1.2, c: '#f2ece2' },
		{ dy: 21, w: 1.4, c: '#141010' }
	];
</script>

{#snippet pine(x: number, y: number, h: number, fill: string, flip = false)}
	<g transform={`translate(${x} ${y}) scale(${(flip ? -h : h) / 100} ${h / 100})`}>
		<path d={PINE_LIMBS} stroke={fill} stroke-width="2.6" fill="none" />
		<path d={PINE_CROWN} {fill} />
	</g>
{/snippet}

{#snippet gableEnd()}
	<path d={GABLE} fill="#a51f1b" />
	<path d={gableTeeth} fill="#f2ece2" />
	<path d={GABLE_EDGE} fill="none" stroke="#0b0808" stroke-width="9" stroke-linecap="round" />
	<path d="M-332 -470 l-6 -20 l16 12 Z" fill="#0b0808" />
{/snippet}

{#snippet rumah(x: number, y: number, s: number)}
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<!-- stilts on stone footings, with the ransang beam through them -->
		<rect x="-196" y="-72" width="392" height="72" fill="#0d0a09" />
		<rect x="-202" y="-44" width="404" height="9" fill="#2a1e19" />
		{#each posts as post (post)}
			<rect x={post - 8} y="-72" width="16" height="72" fill="#2c201b" />
			<rect x={post - 8} y="-72" width="3.5" height="72" fill="#4a362d" />
			<ellipse cx={post} cy="-1" rx="13" ry="5" fill="#5d5650" />
		{/each}
		<!-- dorpi: the outward-leaning wall, carved with gorga -->
		<path d="M-200 -86 L200 -86 L224 -194 L-224 -194 Z" fill={`url(#${uid}-wall)`} />
		<path
			d="M-200 -86 L200 -86 L224 -194 L-224 -194 Z"
			fill={`url(#${uid}-eave)`}
			stroke="#141010"
			stroke-width="5"
		/>
		<!-- sill beam with interlocking ipon-ipon -->
		<rect x="-218" y="-92" width="436" height="22" fill="#141010" />
		<path d={sillUp} fill="#b5241e" />
		<path d={sillDown} fill="#f2ece2" />
		<!-- saddle roof of ijuk thatch with gorga-painted gable ends -->
		<path d={SIDE} fill={`url(#${uid}-thatch)`} />
		<path d={SIDE} fill={`url(#${uid}-ijuk)`} opacity="0.55" />
		<g clip-path={`url(#${uid}-roof)`} fill="none" stroke="#3b302c" stroke-width="2.2">
			{#each courses as course, i (i)}<path d={course} />{/each}
		</g>
		<path d={EAVE} fill="none" stroke="#0b0808" stroke-width="12" />
		<path d={EAVE} fill="none" stroke="#4a3a33" stroke-width="1.6" transform="translate(0 -7)" />
		<path d={RIDGE} fill="none" stroke="#e39466" stroke-width="3.2" opacity="0.65" />
		{@render gableEnd()}
		<g transform="scale(-1 1)">{@render gableEnd()}</g>
		<path
			d="M274 -182 C278 -264 302 -382 332 -470"
			fill="none"
			stroke="#f0a070"
			stroke-width="2"
			opacity="0.55"
		/>
	</g>
{/snippet}

{#snippet ulos(x: number, w: number, len: number)}
	<g>
		<rect {x} y="-10" width={w} height={len + 2} fill={`url(#${uid}-cloth)`} />
		<g fill="none">
			{#each [0.12, 0.88] as at (at)}
				<path d={`M${x + w * at} -10 V${len - 76}`} stroke="#141010" stroke-width="2.6" />
				<path
					d={`M${x + w * at - 4} -10 V${len - 76} M${x + w * at + 4} -10 V${len - 76}`}
					stroke="#f2ece2"
					stroke-width="1.1"
				/>
			{/each}
			<rect x={x + w / 2 - 9} y="-10" width="18" height={len - 66} fill="#2a0b09" />
			<path
				d={`M${x + w / 2} -10 V${len - 76}`}
				stroke="#f2ece2"
				stroke-width="1.6"
				stroke-dasharray="1.6 3"
			/>
			<path
				d={`M${x + w / 2 - 6} -10 V${len - 76} M${x + w / 2 + 6} -10 V${len - 76}`}
				stroke="#f2ece2"
				stroke-width="0.9"
			/>
		</g>
		<!-- ragi: the patterned end of the ulos -->
		<rect {x} y={len - 74} width={w} height="20" fill="#f2ece2" />
		<path
			d={zigzag(x, w, len - 72, 16, 12) + zigzag(x, w, len - 56, -16, 12)}
			fill="none"
			stroke="#6a1813"
			stroke-width="1.6"
		/>
		<rect {x} y={len - 54} width={w} height="12" fill="#141010" />
		<path
			d={`M${x} ${len - 48} H${x + w}`}
			stroke="#f2ece2"
			stroke-width="1.6"
			stroke-dasharray="2 3"
		/>
		<rect {x} y={len - 42} width={w} height="18" fill="#7a1d17" />
		<path
			d={zigzag(x + 2, w - 4, len - 37, 8, 8)}
			fill="none"
			stroke="#f2ece2"
			stroke-width="1.2"
		/>
		<rect {x} y={len - 24} width={w} height="3" fill="#f2ece2" />
		<rect {x} y={len - 21} width={w} height="5" fill="#141010" />
		<rect {x} y={len - 16} width={w} height="8" fill="#5a1411" />
		<path
			d={fringe(x + 2, w - 4, len - 8)}
			stroke="#6a1813"
			stroke-width="1.8"
			stroke-linecap="round"
		/>
		<path
			d={`M${x + 2} ${len - 2} H${x + w - 2}`}
			stroke="#f2ece2"
			stroke-width="2.6"
			stroke-dasharray="1.8 2.2"
		/>
	</g>
{/snippet}

{#snippet swag(x0: number, x1: number, sag: number)}
	{@const mid = (x0 + x1) / 2}
	<g fill="none">
		<path d={`M${x0} 16 Q${mid} ${sag} ${x1} 16`} stroke="#6a1813" stroke-width="46" />
		<path d={`M${x0} 16 Q${mid} ${sag} ${x1} 16`} stroke="#2a0b09" stroke-width="10" />
		<path
			d={`M${x0} 16 Q${mid} ${sag} ${x1} 16`}
			stroke="#f2ece2"
			stroke-width="1.6"
			stroke-dasharray="1.6 3"
		/>
		{#each swagStripes as stripe, i (i)}
			<path
				d={`M${x0} ${16 + stripe.dy} Q${mid} ${sag + stripe.dy} ${x1} ${16 + stripe.dy}`}
				stroke={stripe.c}
				stroke-width={stripe.w}
			/>
		{/each}
	</g>
{/snippet}

{#snippet solu()}
	<!-- a dugout solu with a raised carved prow, one oarsman standing -->
	<path
		d="M-84 0 C-50 13 50 13 82 0 C90 -6 96 -20 104 -36 C96 -30 88 -20 76 -12 C30 -7 -30 -7 -76 -11 C-84 -15 -90 -22 -96 -30 C-92 -18 -88 -7 -84 0 Z"
		fill="#141010"
	/>
	<path d="M-60 -6 C-20 -2 20 -2 62 -6" stroke="#b5241e" stroke-width="2" fill="none" />
	<path d="M-30 -10 L-34 -40 L-26 -62 L-20 -40 L-24 -10 Z" fill="#141010" />
	<circle cx="-26" cy="-68" r="6" fill="#141010" />
	<path d="M-44 -50 L-2 18" stroke="#141010" stroke-width="2.4" />
	<path d="M-30 -48 L-12 -32" stroke="#141010" stroke-width="4" stroke-linecap="round" />
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="620" gradientUnits="userSpaceOnUse">
			<stop offset="0" stop-color="#101117" />
			<stop offset="0.32" stop-color="#232b35" />
			<stop offset="0.58" stop-color="#4b4f5a" />
			<stop offset="0.76" stop-color="#93605a" />
			<stop offset="0.9" stop-color="#d79b78" />
			<stop offset="1" stop-color="#ecc9a4" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffd2a1" stop-opacity="0.9" />
			<stop offset="0.35" stop-color="#e8946a" stop-opacity="0.4" />
			<stop offset="1" stop-color="#e8946a" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-sun`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fff0d6" />
			<stop offset="1" stop-color="#f2a070" />
		</linearGradient>
		<linearGradient
			id={`${uid}-lake`}
			x1="0"
			y1="610"
			x2="0"
			y2="900"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#cfae92" />
			<stop offset="0.1" stop-color="#8b9597" />
			<stop offset="0.35" stop-color="#566a74" />
			<stop offset="0.75" stop-color="#2f3e47" />
			<stop offset="1" stop-color="#1c252b" />
		</linearGradient>
		<linearGradient
			id={`${uid}-thatch`}
			x1="0"
			y1="-470"
			x2="0"
			y2="-166"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#2a2120" />
			<stop offset="1" stop-color="#141010" />
		</linearGradient>
		<linearGradient
			id={`${uid}-eave`}
			x1="0"
			y1="-194"
			x2="0"
			y2="-150"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#000" stop-opacity="0.75" />
			<stop offset="1" stop-color="#000" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#3a0c09" />
			<stop offset="0.3" stop-color="#7a1d17" />
			<stop offset="0.7" stop-color="#651711" />
			<stop offset="1" stop-color="#3a0c09" />
		</linearGradient>
		<clipPath id={`${uid}-roof`}><path d={SIDE} /></clipPath>
		<pattern id={`${uid}-ijuk`} width="7" height="16" patternUnits="userSpaceOnUse">
			<path d="M3.5 0 V11" stroke="#3a2f2b" stroke-width="1.2" />
		</pattern>
		<pattern
			id={`${uid}-wall`}
			x="-35"
			y="-194"
			width="70"
			height="108"
			patternUnits="userSpaceOnUse"
		>
			<rect width="70" height="108" fill="#141010" />
			<path d={teeth(70, 7, 0, 7, 7, 10, 0, 2)} fill="#b5241e" />
			<path d={teeth(70, 7, 0, 7, 7, 10, 1, 2)} fill="#f2ece2" />
			<path d={teeth(0, 101, 70, 101, 7, 10, 0, 2)} fill="#b5241e" />
			<path d={teeth(0, 101, 70, 101, 7, 10, 1, 2)} fill="#f2ece2" />
			<path d={wallCoil} fill="none" stroke="#f2ece2" stroke-width="7.5" stroke-linecap="round" />
			<path d={wallCoil} fill="none" stroke="#b5241e" stroke-width="3.6" stroke-linecap="round" />
			<rect width="3" height="108" fill="#b5241e" />
			<circle cx="12" cy="30" r="2.6" fill="#f2ece2" />
			<circle cx="58" cy="78" r="2.6" fill="#f2ece2" />
		</pattern>
		<path
			id={`${uid}-pusuk`}
			d="M-40 612 C60 572 160 488 250 438 C292 414 316 400 340 398 C364 396 384 406 410 422 C510 482 640 566 800 612 Z"
		/>
		<path
			id={`${uid}-samosir`}
			d="M640 612 C720 596 790 556 850 528 C880 514 910 508 960 508 C1060 506 1120 512 1200 506 C1300 498 1380 504 1460 500 L1460 612 Z"
		/>
	</defs>

	<rect width="1440" height="620" fill={`url(#${uid}-sky)`} />
	<g fill="#f2ece2">
		{#each stars as star, i (i)}
			<circle
				class="nus-twinkle"
				cx={star.x}
				cy={star.y}
				r={star.r}
				style={`--delay: ${star.delay}s`}
			/>
		{/each}
	</g>
	<circle class="nus-glow" cx="1180" cy="520" r="520" fill={`url(#${uid}-halo)`} style="--t: 7s" />
	<g class="nus-drift" style="--t: 60s" fill="#c27a64" opacity="0.4">
		<ellipse cx="300" cy="330" rx="230" ry="5" />
		<ellipse cx="420" cy="352" rx="150" ry="3.5" />
		<ellipse cx="1060" cy="388" rx="270" ry="6" />
		<ellipse cx="1220" cy="414" rx="170" ry="4" />
		<ellipse cx="760" cy="300" rx="180" ry="4" />
	</g>
	<circle cx="1180" cy="508" r="44" fill={`url(#${uid}-sun)`} />

	<!-- far caldera rim, Pusuk Buhit, Samosir -->
	<g class="nus-depth" style="--d: 0.08">
		<path
			d="M-20 612 L-20 566 C120 552 220 560 330 550 C480 538 560 556 700 552 C860 548 980 534 1120 544 C1260 554 1340 542 1460 548 L1460 612 Z"
			fill="#7a858b"
			opacity="0.55"
		/>
		<use href={`#${uid}-pusuk`} fill="#435b67" />
		<path
			d="M150 500 C210 456 260 428 300 410"
			fill="none"
			stroke="#d99a77"
			stroke-width="2"
			opacity="0.4"
		/>
		<use href={`#${uid}-samosir`} fill="#3b505c" />
		<path
			d="M850 528 C880 514 910 508 960 508 C1060 506 1120 512 1200 506 C1300 498 1380 504 1460 500"
			fill="none"
			stroke="#efb487"
			stroke-width="2.4"
			opacity="0.55"
		/>
		{#each [880, 910, 948, 990, 1040, 1270, 1310, 1352, 1400, 1430] as px, i (px)}
			{@render pine(px, 512 + (i % 3) * 2, 26 + ((i * 7) % 12), '#2b3b44', i % 2 === 0)}
		{/each}
	</g>

	<!-- the lake -->
	<rect y="610" width="1440" height="290" fill={`url(#${uid}-lake)`} />
	<use
		href={`#${uid}-pusuk`}
		fill="#2f424c"
		opacity="0.35"
		transform="translate(0 1224) scale(1 -1)"
	/>
	<use
		href={`#${uid}-samosir`}
		fill="#2a3a44"
		opacity="0.35"
		transform="translate(0 1224) scale(1 -1)"
	/>
	<g stroke="#e7d6bf" stroke-linecap="round" opacity="0.28">
		{#each shimmer as line, i (i)}
			<path d={`M${line.x} ${line.y} h${line.w}`} stroke-width="1.4" />
		{/each}
	</g>
	<g stroke="#ffc996" stroke-linecap="round" fill="none">
		{#each sunPath as ray, i (i)}
			<path
				class="nus-twinkle"
				d={ray.d}
				stroke-width={ray.width}
				style={`--delay: ${ray.delay}s; --t: 2.8s`}
			/>
		{/each}
	</g>
	<g class="nus-drift" style="--t: 46s" fill="#e7d6bf">
		<ellipse cx="720" cy="614" rx="900" ry="14" opacity="0.3" />
		<ellipse cx="320" cy="640" rx="420" ry="9" opacity="0.2" />
		<ellipse cx="1120" cy="628" rx="380" ry="8" opacity="0.22" />
	</g>

	<!-- a huta on the far shore at the foot of Pusuk Buhit -->
	<g class="nus-depth" style="--d: 0.18">
		<path
			d="M-20 660 C100 646 220 656 320 664 C420 672 500 676 580 680 L580 694 C420 690 200 686 -20 694 Z"
			fill="#1d2826"
		/>
		{@render pine(36, 664, 96, '#1a2624')}
		{@render pine(76, 662, 72, '#1a2624', true)}
		{@render pine(500, 678, 74, '#1a2624')}
		{@render rumah(176, 666, 0.24)}
		{@render rumah(340, 676, 0.3)}
	</g>

	<!-- solu crossing the sun's path -->
	<g class="nus-depth" style="--d: 0.28">
		<g class="nus-float" style="--t: 5s">
			<g transform="translate(1124 716)">{@render solu()}</g>
			<g transform="translate(1124 720) scale(1 -0.6)" opacity="0.22">{@render solu()}</g>
		</g>
	</g>

	<!-- near banks -->
	<g class="nus-depth" style="--d: 0.38">
		<path d="M-20 900 L-20 790 C80 784 190 808 290 836 C340 850 380 870 410 900 Z" fill="#141716" />
		<path
			d="M1050 900 C1110 852 1210 806 1310 786 C1380 772 1420 768 1460 766 L1460 900 Z"
			fill="#141716"
		/>
		{@render pine(1268, 806, 230, '#121514', true)}
		{@render pine(1372, 786, 340, '#121514')}
		<g stroke="#1f2723" stroke-width="1.4" stroke-linecap="round" fill="none">
			{#each reeds as reed, i (i)}
				<path
					d={`M${reed.x} ${reed.y} q-3 ${-reed.h * 0.6} -12 ${-reed.h} M${reed.x + 3} ${reed.y} q1 ${-reed.h * 0.7} 4 ${-reed.h * 1.15} M${reed.x + 6} ${reed.y} q4 ${-reed.h * 0.5} 14 ${-reed.h * 0.8}`}
				/>
			{/each}
		</g>
	</g>

	<!-- Rumah Bolon -->
	<g class="nus-depth" style="--d: 0.32">
		<ellipse cx="720" cy="866" rx="420" ry="26" fill="#0c0a09" opacity="0.7" />
		<rect x="350" y="862" width="740" height="40" fill="#16110f" />
		<g class="toba-house">{@render rumah(720, 864, 1)}</g>
	</g>

	<!-- ulos hung at the sides -->
	<g class="nus-depth" style="--d: 0.55">
		<g class="nus-sway" style="--t: 9s; --origin: 50% 0%">
			{@render swag(-40, 410, 250)}
			{@render ulos(390, 40, 230)}
			{@render ulos(8, 104, 560)}
		</g>
		<g class="nus-sway" style="--t: 10s; --origin: 50% 0%">
			{@render swag(1030, 1480, 250)}
			{@render ulos(1010, 40, 230)}
			{@render ulos(1328, 104, 600)}
		</g>
	</g>
</svg>
