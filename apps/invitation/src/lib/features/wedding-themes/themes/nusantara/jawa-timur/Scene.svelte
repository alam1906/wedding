<script lang="ts">
	import { EIGHT, needles, rays, star8 } from './surya.js';
	// Majapahit at dusk: the Surya Majapahit blazing behind the brick paduraksa of Bajang Ratu,
	// Trowulan brick walls, lontar palms and the dadak merak feather fans of Reog Ponorogo.
	const uid = $props.id();

	const fineRays = needles(72, 150, 336, 300, 1.5);
	const mainRays = rays(EIGHT, 116, 206, 376, 13, 6);
	const minorRays = rays(
		EIGHT.map((a) => a + 22.5),
		116,
		176,
		268,
		8,
		4
	);
	const ribs = rays(EIGHT, 124, 300, 340, 0.4, 0.4);
	const sunStar = star8(76, 46);

	const stars = Array.from({ length: 34 }, (_, i) => ({
		x: (i * 211 + 47) % 1440,
		y: 24 + ((i * 89) % 250),
		s: 2.4 + ((i * 7) % 5) * 0.7,
		delay: ((i * 0.43) % 3.6).toFixed(2)
	}));

	// Bajang Ratu: stepped base, slender body with a doorway, nine-tier tower roof.
	type Box = { x: number; y: number; w: number; h: number };
	const tiers: Box[] = [];
	let top = 586;
	for (let i = 0; i < 9; i++) {
		const w = Math.round(60 + 176 * Math.pow(1 - i / 8, 1.35));
		const h = 34 - i * 1.5;
		top -= h;
		tiers.push({ x: 720 - w / 2, y: top, w, h });
	}
	const gateRects: Box[] = [
		{ x: 528, y: 846, w: 384, h: 16 },
		{ x: 546, y: 804, w: 348, h: 42 },
		{ x: 536, y: 792, w: 368, h: 12 },
		{ x: 612, y: 600, w: 216, h: 192 },
		{ x: 598, y: 586, w: 244, h: 14 },
		...tiers.flatMap((t) => [
			{ x: t.x, y: t.y + 6, w: t.w, h: t.h - 6 },
			{ x: t.x - 6, y: t.y, w: t.w + 12, h: 6 }
		]),
		{ x: 702, y: 314, w: 36, h: 20 },
		{ x: 707, y: 300, w: 26, h: 14 }
	];
	const gatePaths = [
		'M558 792 L558 712 L570 712 L570 700 L612 700 L612 792 Z',
		'M882 792 L882 712 L870 712 L870 700 L828 700 L828 792 Z',
		'M708 300 L720 256 L732 300 Z'
	];
	const ledges = [...tiers, { x: 604, y: 586, w: 232, h: 14 }];
	const antefix = ledges
		.map(
			(t) =>
				`M${t.x - 6} ${t.y} c-4 -6 -2 -13 5 -15 c-2 6 0 10 5 15 Z M${t.x + t.w + 6} ${t.y} c4 -6 2 -13 -5 -15 c2 6 0 10 -5 15 Z`
		)
		.join(' ');
	const ledgeLight = ledges.map((t) => `M${t.x - 6} ${t.y + 0.8} H${t.x + t.w + 6}`).join(' ');
	const ledgeShade = ledges.map((t) => `M${t.x} ${t.y + 7.5} H${t.x + t.w}`).join(' ');
	const niches = tiers
		.map((t) => `M${t.x + 9} ${t.y + 6 + (t.h - 6) / 2} H${t.x + t.w - 9}`)
		.join(' ');

	// Brick walls stepping down and away from the gate on both sides.
	const wallLeft: Box[] = [
		{ x: 396, y: 760, w: 150, h: 102 },
		{ x: 226, y: 784, w: 170, h: 78 },
		{ x: -40, y: 806, w: 266, h: 56 }
	];
	const copingLeft: Box[] = [
		{ x: 390, y: 752, w: 156, h: 9 },
		{ x: 220, y: 776, w: 176, h: 9 },
		{ x: -40, y: 798, w: 266, h: 9 }
	];
	const postsLeft: Box[] = [
		{ x: 384, y: 728, w: 22, h: 134 },
		{ x: 214, y: 756, w: 22, h: 106 }
	];
	const mirror = (b: Box): Box => ({ ...b, x: 1440 - b.x - b.w });
	const walls = [...wallLeft, ...wallLeft.map(mirror)];
	const copings = [...copingLeft, ...copingLeft.map(mirror)];
	const posts = [...postsLeft, ...postsLeft.map(mirror)];
	const postCaps = posts
		.map(
			(p) =>
				`M${p.x - 4} ${p.y} h${p.w + 8} v-7 h-4 v-6 h-${p.w} v6 h-4 Z M${p.x + 3} ${p.y - 13} L${p.x + p.w / 2} ${p.y - 26} L${p.x + p.w - 3} ${p.y - 13} Z`
		)
		.join(' ');

	// Lontar (palmyra) crown silhouette: fan leaves as serrated lobes around the trunk top,
	// with a skirt of older leaves hanging below.
	const lobes: [number, number, number][] = [
		[-152, 46, 34],
		[-114, 53, 30],
		[-78, 50, 30],
		[-42, 48, 30],
		[-6, 43, 28],
		[176, 40, 26],
		[38, 32, 22],
		[64, 40, 9],
		[92, 47, 10],
		[122, 42, 11],
		[148, 28, 18]
	];
	const crown = (() => {
		const pts: string[] = [];
		for (let k = 0; k < 120; k++) {
			const deg = -180 + k * 3;
			let r = 12;
			for (const [c, len, w] of lobes) {
				let d = Math.abs(deg - c) % 360;
				if (d > 180) d = 360 - d;
				if (d < w) r = Math.max(r, len * Math.sqrt(1 - (d / w) ** 2));
			}
			if (r > 18 && k % 2) r *= 0.88;
			const t = (deg * Math.PI) / 180;
			pts.push(`${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`);
		}
		return `M${pts.join(' L')} Z`;
	})();

	// Dadak merak: three rows of peacock tail feathers on a semicircular frame.
	const row = (n: number, r: number, s: number, spread: number) =>
		Array.from({ length: n }, (_, i) => ({ a: -spread + (2 * spread * i) / (n - 1), r, s }));
	const fan = [...row(17, 392, 1, 84), ...row(13, 300, 0.88, 80), ...row(9, 212, 0.76, 72)];
	const vane = (r: number, s: number) =>
		`M0 ${-r * 0.4} C${9 * s} ${-r * 0.62} ${16 * s} ${-r * 0.88} 0 ${-r - 30 * s} C${-16 * s} ${-r * 0.88} ${-9 * s} ${-r * 0.62} 0 ${-r * 0.4} Z`;
</script>

{#snippet palm(x: number, y: number, h: number, s: number, lean: number)}
	<path
		d={`M${x - 6 * s} ${y} C${x - 5 * s} ${y - h * 0.5} ${x + lean - 4 * s} ${y - h * 0.8} ${x + lean - 3 * s} ${y - h} L${x + lean + 3 * s} ${y - h} C${x + lean + 4 * s} ${y - h * 0.8} ${x + 5 * s} ${y - h * 0.5} ${x + 6 * s} ${y} Z`}
	/>
	<path d={crown} transform={`translate(${x + lean} ${y - h}) scale(${lean < 0 ? -s : s} ${s})`} />
{/snippet}

{#snippet merak(x: number, flip: boolean)}
	<g transform={`translate(${x} 914) scale(${flip ? -1 : 1} 1) rotate(16)`}>
		<g class="nus-sway" style={`--t: ${flip ? 9.4 : 8.6}s; --origin: 50% 100%`}>
			<path d="M0 0 L-410 -40 A412 412 0 0 1 410 -40 Z" fill={`url(#${uid}-fanback)`} />
			{#each fan as f, i (i)}
				<g transform={`rotate(${f.a})`}>
					<path d={vane(f.r, f.s)} fill={`url(#${uid}-vane)`} />
					<g transform={`translate(0 ${-f.r}) scale(${f.s})`}>
						<ellipse rx="18" ry="25" fill={`url(#${uid}-eye)`} />
						<ellipse cy="3" rx="10.5" ry="14.5" fill="#12504f" />
						<ellipse cy="4.5" rx="7.6" ry="10.5" fill="#2c7da0" />
						<ellipse cy="6" rx="4.2" ry="6.2" fill="#0c1a30" />
					</g>
				</g>
			{/each}
			<path d="M-98 0 A98 98 0 0 1 98 0" fill="none" stroke="#6e1712" stroke-width="32" />
			<path
				d="M-114 0 A114 114 0 0 1 114 0 M-82 0 A82 82 0 0 1 82 0"
				fill="none"
				stroke="#d9a441"
				stroke-width="3"
			/>
			<path
				d="M-98 0 A98 98 0 0 1 98 0"
				fill="none"
				stroke="#d9a441"
				stroke-width="7"
				stroke-dasharray="1 13"
				stroke-linecap="round"
			/>
		</g>
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#1b1412" />
			<stop offset="0.24" stop-color="#3d1416" />
			<stop offset="0.48" stop-color="#7c2219" />
			<stop offset="0.68" stop-color="#b8452a" />
			<stop offset="0.84" stop-color="#e0873a" />
			<stop offset="1" stop-color="#f2b25a" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffe7a8" stop-opacity="0.95" />
			<stop offset="0.28" stop-color="#f6b85a" stop-opacity="0.55" />
			<stop offset="0.62" stop-color="#e0873a" stop-opacity="0.16" />
			<stop offset="1" stop-color="#e0873a" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-ray`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="380">
			<stop offset="0.3" stop-color="#ffe2a0" />
			<stop offset="0.62" stop-color="#e8ae4c" />
			<stop offset="1" stop-color="#d9772f" stop-opacity="0.25" />
		</radialGradient>
		<radialGradient id={`${uid}-disc`} cx="0.4" cy="0.35" r="0.7">
			<stop offset="0" stop-color="#fff2c8" />
			<stop offset="0.6" stop-color="#e7b24c" />
			<stop offset="1" stop-color="#b47a26" />
		</radialGradient>
		<linearGradient
			id={`${uid}-gate`}
			gradientUnits="userSpaceOnUse"
			x1="0"
			y1="256"
			x2="0"
			y2="862"
		>
			<stop offset="0" stop-color="#b85d36" />
			<stop offset="0.45" stop-color="#9a4528" />
			<stop offset="1" stop-color="#5e2715" />
		</linearGradient>
		<linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#ffcf8a" stop-opacity="0.16" />
			<stop offset="0.42" stop-color="#ffcf8a" stop-opacity="0" />
			<stop offset="0.6" stop-color="#1a0603" stop-opacity="0" />
			<stop offset="1" stop-color="#1a0603" stop-opacity="0.4" />
		</linearGradient>
		<linearGradient id={`${uid}-door`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#d9662f" />
			<stop offset="0.55" stop-color="#f6b85a" />
			<stop offset="1" stop-color="#ffe6a6" />
		</linearGradient>
		<linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#2e140d" />
			<stop offset="1" stop-color="#120806" />
		</linearGradient>
		<radialGradient id={`${uid}-fanback`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="420">
			<stop offset="0.25" stop-color="#0b2a2a" stop-opacity="0.9" />
			<stop offset="0.8" stop-color="#12504f" stop-opacity="0.55" />
			<stop offset="1" stop-color="#12504f" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-vane`} x1="0" y1="1" x2="0" y2="0">
			<stop offset="0" stop-color="#12504f" stop-opacity="0" />
			<stop offset="0.45" stop-color="#2f6a48" stop-opacity="0.6" />
			<stop offset="1" stop-color="#8a9a44" stop-opacity="0.85" />
		</linearGradient>
		<radialGradient id={`${uid}-eye`} cx="0.5" cy="0.56" r="0.5">
			<stop offset="0.5" stop-color="#e7bd5a" />
			<stop offset="0.72" stop-color="#9a7a2c" />
			<stop offset="0.86" stop-color="#3f7a44" />
			<stop offset="1" stop-color="#2f5a3a" stop-opacity="0.2" />
		</radialGradient>
		<pattern id={`${uid}-brick`} width="26" height="10" patternUnits="userSpaceOnUse">
			<path
				d="M0 0.5 H26 M0 5.5 H26 M7 0.5 V5.5 M20 5.5 V10.5"
				stroke="#3a1209"
				stroke-width="0.9"
				opacity="0.5"
			/>
			<path d="M0 1.4 H26 M0 6.4 H26" stroke="#e9925a" stroke-width="0.6" opacity="0.18" />
		</pattern>
		<clipPath id={`${uid}-masonry`}>
			{#each gateRects as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			{#each gatePaths as d (d)}<path {d} />{/each}
			{#each walls as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			{#each posts as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<g fill="#ffe9bf">
		{#each stars as star, i (i)}
			<path
				class="nus-twinkle"
				style={`--delay: ${star.delay}s`}
				d={`M${star.x} ${star.y - star.s} L${star.x + star.s * 0.28} ${star.y - star.s * 0.28} L${star.x + star.s} ${star.y} L${star.x + star.s * 0.28} ${star.y + star.s * 0.28} L${star.x} ${star.y + star.s} L${star.x - star.s * 0.28} ${star.y + star.s * 0.28} L${star.x - star.s} ${star.y} L${star.x - star.s * 0.28} ${star.y - star.s * 0.28} Z`}
			/>
		{/each}
	</g>

	<!-- dusk cloud streaks -->
	<g class="nus-drift" style="--t: 46s">
		<path
			d="M-60 318 C180 296 420 300 600 314 C420 326 180 332 -60 330 Z M900 286 C1080 270 1300 272 1500 284 C1300 296 1080 300 900 296 Z M-60 404 C140 392 300 394 420 402 C300 410 140 414 -60 414 Z M1040 392 C1200 380 1380 382 1500 390 C1380 400 1200 404 1040 402 Z"
			fill="#e2643a"
			opacity="0.32"
		/>
		<path
			d="M160 226 C300 214 420 216 520 224 C420 232 300 236 160 234 Z M980 196 C1100 186 1220 188 1300 194 C1220 202 1100 204 980 202 Z"
			fill="#b8452a"
			opacity="0.4"
		/>
	</g>

	<circle class="nus-glow" cx="720" cy="440" r="540" fill={`url(#${uid}-halo)`} style="--t: 7s" />

	<!-- Surya Majapahit -->
	<g class="nus-depth" style="--d: 0.08">
		<g transform="translate(720 430)">
			<g class="nus-spin" style="--t: 320s">
				<path d={fineRays} fill={`url(#${uid}-ray)`} opacity="0.75" />
				<path d={minorRays} fill={`url(#${uid}-ray)`} />
				<path d={mainRays} fill={`url(#${uid}-ray)`} />
				<path d={ribs} fill="#fff6dc" opacity="0.7" />
				<circle r="126" fill="#7a2418" stroke="#f3c96b" stroke-width="4" />
				<circle r="111" fill="none" stroke="#f3c96b" stroke-width="1.5" />
				<circle
					r="99"
					fill="none"
					stroke="#f7d27e"
					stroke-width="6"
					stroke-dasharray="0.1 12.95"
					stroke-linecap="round"
				/>
				<circle r="86" fill={`url(#${uid}-disc)`} />
				<path d={sunStar} fill="#8e3418" />
				<path d={star8(40, 26)} fill={`url(#${uid}-disc)`} />
				<circle r="12" fill="#8e3418" />
			</g>
		</g>
	</g>

	<!-- Semeru and the Arjuno range -->
	<g class="nus-depth" style="--d: 0.12">
		<g class="nus-drift" style="--t: 34s" fill="#d97a52" opacity="0.32">
			<ellipse cx="350" cy="470" rx="34" ry="16" />
			<ellipse cx="388" cy="446" rx="44" ry="18" />
			<ellipse cx="440" cy="424" rx="54" ry="18" />
		</g>
		<path
			d="M-40 690 L110 650 C190 610 270 540 320 500 C334 490 350 490 364 500 C420 546 480 600 580 640 L760 660 L900 626 C960 596 1000 572 1040 574 C1070 576 1084 590 1110 588 C1140 586 1160 572 1190 580 C1250 600 1330 640 1480 676 L1480 900 L-40 900 Z"
			fill="#6c2620"
			opacity="0.8"
		/>
		<path
			d="M-40 750 L160 712 C260 694 360 700 460 716 L700 700 L980 720 C1100 700 1220 702 1320 716 L1480 736 L1480 900 L-40 900 Z"
			fill="#43181280"
		/>
	</g>
	<ellipse cx="720" cy="720" rx="760" ry="170" fill="#f0a050" opacity="0.22" />

	<!-- distant lontar palms -->
	<g class="nus-depth" style="--d: 0.2" fill="#4c1a16">
		{@render palm(150, 806, 330, 1.2, -10)}
		{@render palm(470, 792, 250, 0.9, 6)}
		{@render palm(990, 792, 240, 0.9, -6)}
		{@render palm(1300, 806, 350, 1.25, 12)}
	</g>

	<!-- Bajang Ratu and the stepping brick walls -->
	<g class="nus-depth" style="--d: 0.28">
		<ellipse cx="720" cy="560" rx="180" ry="300" fill="#ffd98e" opacity="0.18" />
		<g fill="none" stroke="#ffc46a" stroke-width="5" opacity="0.55">
			{#each gateRects as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			{#each gatePaths as d (d)}<path {d} />{/each}
			<path d={antefix} />
		</g>
		<g fill="#6a2b19">
			{#each walls as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			{#each posts as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
		</g>
		<g fill={`url(#${uid}-gate)`}>
			{#each gateRects as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			{#each gatePaths as d (d)}<path {d} />{/each}
		</g>
		<rect
			x="-40"
			y="250"
			width="1520"
			height="620"
			fill={`url(#${uid}-brick)`}
			clip-path={`url(#${uid}-masonry)`}
		/>
		<rect
			x="528"
			y="250"
			width="384"
			height="620"
			fill={`url(#${uid}-shade)`}
			clip-path={`url(#${uid}-masonry)`}
		/>
		<!-- copings and post caps -->
		<g fill="#8f3e22">
			{#each copings as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			<path d={postCaps} />
		</g>
		<g stroke="#f0a462" stroke-width="1.4" opacity="0.6">
			{#each copings as r, i (i)}<path d={`M${r.x} ${r.y + 0.7} H${r.x + r.w}`} />{/each}
		</g>
		<!-- tower ledges, niches and antefixes -->
		<path d={niches} stroke="#4a180c" stroke-width="10" stroke-dasharray="6 8" opacity="0.55" />
		<path d={ledgeShade} stroke="#3a120a" stroke-width="3" opacity="0.6" />
		<path d={ledgeLight} stroke="#f6b26a" stroke-width="1.6" opacity="0.85" />
		<path d={antefix} fill="#c06a3e" />
		<!-- body: pilasters, lintel, sun medallion and the glowing doorway -->
		<rect x="612" y="600" width="216" height="6" fill="#3a120a" opacity="0.5" />
		<rect x="622" y="616" width="12" height="176" fill="#c06a3e" opacity="0.45" />
		<rect x="806" y="616" width="12" height="176" fill="#c06a3e" opacity="0.45" />
		<path d="M558 712 H612 M828 712 H882" stroke="#f6b26a" stroke-width="1.4" opacity="0.6" />
		<g fill="#3a120a" opacity="0.32">
			<rect x="642" y="652" width="16" height="128" />
			<rect x="782" y="652" width="16" height="128" />
			<rect x="570" y="724" width="30" height="58" />
			<rect x="840" y="724" width="30" height="58" />
		</g>
		<rect x="666" y="630" width="108" height="162" fill="#b35c36" />
		<rect x="678" y="641" width="84" height="151" fill="#7e3119" />
		<rect x="688" y="651" width="64" height="141" fill={`url(#${uid}-door)`} />
		<path d="M658 630 L782 630 L774 619 L666 619 Z" fill="#c8703f" />
		<path d="M658 630 H782" stroke="#3a120a" stroke-width="1.5" opacity="0.6" />
		<g transform="translate(720 610)">
			<path d={star8(10, 5)} fill="#f3c96b" />
			<circle r="3" fill="#8e3418" />
		</g>
		<!-- base relief band -->
		<rect x="558" y="812" width="324" height="26" fill="#3a120a" opacity="0.3" />
		<path
			d="M572 825 H868"
			stroke="#c8703f"
			stroke-width="8"
			stroke-dasharray="0 22"
			stroke-linecap="round"
		/>
		<path d="M536 792.8 H904 M546 805 H894" stroke="#f6b26a" stroke-width="1.4" opacity="0.6" />
		<!-- stairs spilling the doorway glow -->
		<ellipse cx="720" cy="864" rx="130" ry="20" fill="#f6b85a" opacity="0.3" />
		<g fill="#a34c2c">
			{#each [0, 1, 2, 3, 4, 5, 6] as k (k)}
				<rect x="686" y={792 + k * 10} width="68" height="10" />
			{/each}
		</g>
		<path
			d="M686 792.8 H754 M686 802.8 H754 M686 812.8 H754 M686 822.8 H754 M686 832.8 H754 M686 842.8 H754 M686 852.8 H754"
			stroke="#ffcf8a"
			stroke-width="1.4"
			opacity="0.7"
		/>
		<path
			d="M668 862 L668 820 C668 804 676 796 686 792 L686 862 Z M772 862 L772 820 C772 804 764 796 754 792 L754 862 Z"
			fill="#8a3a20"
		/>
		<path
			d="M668 820 C668 804 676 796 686 792 M772 820 C772 804 764 796 754 792"
			fill="none"
			stroke="#f6b26a"
			stroke-width="1.6"
		/>
	</g>

	<!-- near lontar palms -->
	<g class="nus-depth" style="--d: 0.38" fill="#26100c">
		{@render palm(318, 870, 500, 1.6, -18)}
		{@render palm(1124, 870, 520, 1.65, 20)}
	</g>

	<rect x="-40" y="858" width="1520" height="60" fill={`url(#${uid}-ground)`} />
	<path d="M-40 872 H1480 M-40 888 H1480" stroke="#4a2014" stroke-width="1" opacity="0.6" />

	<!-- dadak merak of Reog Ponorogo -->
	<g class="nus-depth" style="--d: 0.52">
		{@render merak(70, false)}
		{@render merak(1370, true)}
	</g>
</svg>
