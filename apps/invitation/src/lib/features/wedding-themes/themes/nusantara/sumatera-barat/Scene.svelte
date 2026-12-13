<script lang="ts">
	import { curl, gonjong, wing } from './gonjong.js';
	// Golden morning over Ngarai Sianok with Marapi and Singgalang; a Rumah Gadang with six gonjong,
	// rangkiang rice barns and terraced sawah, framed by marawa banners.
	const uid = $props.id();

	const main = gonjong(720, 322, 350, 552, 252, 648);
	const porch = gonjong(720, 120, 430, 566, 84, 610);
	const wingL = wing(470, 154, 416, 566, 110, 672, -1, 560);
	const wingR = wing(970, 154, 416, 566, 110, 672, 1, 880);
	const barn = gonjong(0, 98, -276, -194, 60, -150);
	const posts = Array.from({ length: 13 }, (_, i) => 392 + i * 54.5);
	const windows = [516, 572, 628, 812, 868, 924];

	// Ngarai Sianok: the sheer canyon wall, striated, crowned with forest.
	const cliffTop: [number, number][] = [
		[-20, 548],
		[40, 540],
		[80, 552],
		[130, 536],
		[190, 546],
		[230, 532],
		[280, 544],
		[340, 538],
		[390, 556],
		[450, 546],
		[510, 560],
		[570, 552],
		[630, 564],
		[700, 558],
		[760, 562],
		[820, 554],
		[880, 564],
		[940, 550],
		[1000, 558],
		[1060, 540],
		[1120, 550],
		[1180, 534],
		[1240, 546],
		[1300, 532],
		[1360, 544],
		[1420, 534],
		[1460, 540]
	];
	const topAt = (x: number) => {
		for (let i = 1; i < cliffTop.length; i++) {
			const [x0, y0] = cliffTop[i - 1];
			const [x1, y1] = cliffTop[i];
			if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
		}
		return 540;
	};
	const CLIFF = `M${cliffTop.map(([x, y]) => `${x} ${y}`).join(' L')} L1460 690 L-20 690 Z`;
	const striations = Array.from({ length: 96 }, (_, i) => {
		const x = i * 15 + ((i * 7) % 9);
		const y = topAt(x) + 6 + ((i * 13) % 14);
		return `M${x} ${y.toFixed(1)} l${((i % 3) - 1) * 2} ${40 + ((i * 29) % 70)}`;
	}).join('');
	const gullies = [70, 210, 330, 520, 640, 860, 1020, 1150, 1290, 1400]
		.map((x, i) => {
			const y = topAt(x);
			const w = 14 + ((i * 5) % 12);
			return `M${x - w} ${y.toFixed(1)} L${x + w * 0.4} ${y.toFixed(1)} L${x + 4} ${(y + 110 + ((i * 17) % 30)).toFixed(1)} Z`;
		})
		.join('');
	const facets = [140, 280, 430, 580, 960, 1100, 1240, 1370]
		.map((x, i) => {
			const y = topAt(x);
			return `M${x} ${y.toFixed(1)} L${x + 30 + (i % 3) * 8} ${(y + 2).toFixed(1)} L${x + 18} ${(y + 70 + (i % 4) * 12).toFixed(1)} L${x - 4} ${(y + 50).toFixed(1)} Z`;
		})
		.join('');
	const forest = cliffTop
		.slice(0, -1)
		.map(([x0, y0], i) => {
			const [x1, y1] = cliffTop[i + 1];
			let d = '';
			for (let k = 0; k < 3; k++) {
				const ax = x0 + ((x1 - x0) * k) / 3;
				const bx = x0 + ((x1 - x0) * (k + 1)) / 3;
				const ay = y0 + ((y1 - y0) * k) / 3 + 3;
				const by = y0 + ((y1 - y0) * (k + 1)) / 3 + 3;
				d += `M${ax.toFixed(1)} ${ay.toFixed(1)} Q${((ax + bx) / 2).toFixed(1)} ${(Math.min(ay, by) - 9 - ((i + k) % 3) * 2).toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)} Z`;
			}
			return d;
		})
		.join('');
	const ledges = [
		[-20, 520, 604],
		[880, 1460, 610],
		[120, 420, 636],
		[1000, 1300, 640]
	]
		.map(([x0, x1, y], j) => {
			let d = '';
			for (let x = x0; x < x1; x += 16) {
				const w = 10 + ((x * 7 + j * 3) % 9);
				d += `M${x} ${y} q${w / 2} ${-6 - ((x + j) % 4)} ${w} 0 Z`;
			}
			return d;
		})
		.join('');
	const rays = Array.from({ length: 18 }, (_, i) => {
		const a = (i / 18) * Math.PI * 2;
		const w = i % 2 ? 0.035 : 0.06;
		const r = 900;
		return `M720 566 L${(720 + Math.cos(a - w) * r).toFixed(0)} ${(566 + Math.sin(a - w) * r).toFixed(0)} L${(720 + Math.cos(a + w) * r).toFixed(0)} ${(566 + Math.sin(a + w) * r).toFixed(0)} Z`;
	}).join('');
	const terracesLeft = [
		{ d: 'M-20 694 C120 684 260 696 430 714', fill: '#8b9b4e' },
		{ d: 'M-20 722 C110 712 250 726 420 746', fill: '#5f7f3e' },
		{ d: 'M-20 752 C100 742 240 758 410 780', fill: '#c9a54c' },
		{ d: 'M-20 784 C90 774 230 792 400 816', fill: '#6f8c42' }
	];
	const terracesRight = [
		{ d: 'M1460 690 C1320 682 1180 694 1010 712', fill: '#6f8c42' },
		{ d: 'M1460 718 C1330 710 1190 724 1020 744', fill: '#c9a54c' },
		{ d: 'M1460 750 C1340 740 1200 756 1030 778', fill: '#8b9b4e' },
		{ d: 'M1460 782 C1350 772 1210 790 1040 814', fill: '#5f7f3e' }
	];
	const birds = [
		[560, 300, 1],
		[592, 286, 0.8],
		[872, 318, 0.9],
		[900, 304, 0.7]
	];
	const paku = curl(10, 13, 7, 1.5, 270);
</script>

{#snippet finial(x: number, y: number)}
	<path
		d={`M${x} ${y + 4} L${x} ${y - 18}`}
		stroke="#e7bd5a"
		stroke-width="2.2"
		stroke-linecap="round"
	/>
	<circle cx={x} cy={y - 6} r="3.4" fill="#e7bd5a" />
{/snippet}

{#snippet roof(outline: string, ridge: string, courses: string[], id: string)}
	<path d={outline} fill={`url(#${uid}-roof)`} />
	<path d={outline} fill={`url(#${uid}-ijuk)`} opacity="0.5" />
	<clipPath id={`${uid}-${id}`}><path d={outline} /></clipPath>
	<g clip-path={`url(#${uid}-${id})`} fill="none" stroke="#3a2a22" stroke-width="2">
		{#each courses as course, i (i)}<path d={course} />{/each}
	</g>
	<path d={ridge} fill="none" stroke="#f3c766" stroke-width="2.4" opacity="0.75" />
	<path d={outline} fill="none" stroke="#d9a845" stroke-width="1.4" opacity="0.55" />
{/snippet}

{#snippet window(x: number, y: number, w: number, h: number)}
	<rect x={x - w / 2} {y} width={w} height={h} fill="#2a0c08" stroke="#e2b04a" stroke-width="2.4" />
	<path
		d={`M${x} ${y} V${y + h} M${x - w / 2} ${y + h * 0.45} H${x + w / 2}`}
		stroke="#c9963a"
		stroke-width="1.2"
	/>
	<path
		d={`M${x - w / 2 - 4} ${y - 2} L${x} ${y - 12} L${x + w / 2 + 4} ${y - 2} Z`}
		fill="#e2b04a"
	/>
{/snippet}

{#snippet rangkiang(x: number, y: number, s: number)}
	<g transform={`translate(${x} ${y}) scale(${s})`}>
		<ellipse cx="0" cy="2" rx="62" ry="7" fill="#5a3a20" opacity="0.4" />
		{#each [-34, -12, 12, 34] as px (px)}
			<rect x={px - 3.5} y="-66" width="7" height="66" fill="#3d2416" />
			<ellipse cx={px} cy="0" rx="6" ry="2.6" fill="#8a7764" />
		{/each}
		<rect x="-50" y="-76" width="100" height="11" fill="#1a1311" />
		<path d="M-50 -71 H50" stroke="#d4a437" stroke-width="1.4" />
		<path
			d="M-41 -76 L41 -76 L54 -146 L-54 -146 Z"
			fill={`url(#${uid}-ukir)`}
			stroke="#1a1311"
			stroke-width="3"
		/>
		<rect x="-55" y="-154" width="110" height="10" fill={`url(#${uid}-frieze)`} />
		<rect
			x="-10"
			y="-134"
			width="20"
			height="30"
			fill="#5e0f0f"
			stroke="#e2b04a"
			stroke-width="2"
		/>
		{@render roof(barn.outline, barn.ridge, barn.courses, `barn-${x}`)}
		{#each barn.tips as tip, i (i)}{@render finial(tip[0], tip[1])}{/each}
	</g>
{/snippet}

{#snippet marawa(x: number, dir: 1 | -1)}
	{@const top = 108}
	<path
		d={`M${x} 904 L${x + dir * 3} ${top}`}
		stroke="#c9a35e"
		stroke-width="7"
		stroke-linecap="round"
	/>
	<path d={`M${x + dir * 3} ${top} l-5 2 l5 -24 l5 24 Z`} fill="#e7bd5a" />
	<g stroke="#8a6a32" stroke-width="2">
		{#each [220, 320, 420, 520, 620, 720, 820] as ny (ny)}
			<path d={`M${x - 4} ${ny} h8`} />
		{/each}
	</g>
	<g class="nus-sway" style={`--t: 6.5s; --origin: ${dir > 0 ? '0% 0%' : '100% 0%'}`}>
		{#each ['#1a1311', '#9e1b1b', '#d4a437'] as color, i (color)}
			{@const x0 = x + dir * (4 + i * 22)}
			{@const x1 = x + dir * (4 + (i + 1) * 22)}
			{@const end = 486 - i * 16}
			<path
				d={`M${x0} 124 C${x0 + dir * 8} 220 ${x0 - dir * 8} 340 ${x0} ${end + 8} L${x1} ${end - 8} C${x1 - dir * 8} 340 ${x1 + dir * 8} 220 ${x1} 124 Z`}
				fill={color}
			/>
		{/each}
		<path d={`M${x + dir * 4} 124 H${x + dir * 70}`} stroke="#e7bd5a" stroke-width="4" />
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="690" gradientUnits="userSpaceOnUse">
			<stop offset="0" stop-color="#b9662f" />
			<stop offset="0.28" stop-color="#e09c4e" />
			<stop offset="0.58" stop-color="#f5d184" />
			<stop offset="0.82" stop-color="#fde9ba" />
			<stop offset="1" stop-color="#fff5dc" />
		</linearGradient>
		<radialGradient id={`${uid}-glow`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#fff7de" stop-opacity="1" />
			<stop offset="0.25" stop-color="#ffe7a8" stop-opacity="0.65" />
			<stop offset="1" stop-color="#ffd27a" stop-opacity="0" />
		</radialGradient>
		<linearGradient
			id={`${uid}-cliff`}
			x1="0"
			y1="530"
			x2="0"
			y2="690"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#d79b5e" />
			<stop offset="0.4" stop-color="#b06c3a" />
			<stop offset="1" stop-color="#6d3b22" />
		</linearGradient>
		<linearGradient
			id={`${uid}-haze`}
			x1="0"
			y1="560"
			x2="0"
			y2="690"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#fbe9c6" stop-opacity="0" />
			<stop offset="1" stop-color="#fbe9c6" stop-opacity="0.9" />
		</linearGradient>
		<radialGradient id={`${uid}-rays`} cx="720" cy="566" r="760" gradientUnits="userSpaceOnUse">
			<stop offset="0" stop-color="#fff6d8" stop-opacity="0.55" />
			<stop offset="0.5" stop-color="#fff6d8" stop-opacity="0.18" />
			<stop offset="1" stop-color="#fff6d8" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-roof`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3a2820" />
			<stop offset="1" stop-color="#1a1311" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f6d98a" />
			<stop offset="1" stop-color="#b3822a" />
		</linearGradient>
		<linearGradient
			id={`${uid}-yard`}
			x1="0"
			y1="800"
			x2="0"
			y2="900"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#c79a5a" />
			<stop offset="1" stop-color="#7d5630" />
		</linearGradient>
		<pattern id={`${uid}-ukir`} width="26" height="26" patternUnits="userSpaceOnUse">
			<rect width="26" height="26" fill="#9e1b1b" />
			<path d="M13 2 L24 13 L13 24 L2 13 Z" fill="none" stroke="#d4a437" stroke-width="1.3" />
			<path d="M13 8 L18 13 L13 18 L8 13 Z" fill="#e2b04a" />
			<circle cx="0" cy="0" r="1.6" fill="#e2b04a" />
			<circle cx="26" cy="0" r="1.6" fill="#e2b04a" />
			<circle cx="0" cy="26" r="1.6" fill="#e2b04a" />
			<circle cx="26" cy="26" r="1.6" fill="#e2b04a" />
		</pattern>
		<pattern id={`${uid}-frieze`} width="18" height="22" patternUnits="userSpaceOnUse">
			<rect width="18" height="22" fill="#1a1311" />
			<path d="M1.5 21 L9 3 L16.5 21 Z" fill="none" stroke="#e2b04a" stroke-width="1.3" />
			<path d="M5.5 21 L9 13 L12.5 21" fill="none" stroke="#e2b04a" stroke-width="1" />
		</pattern>
		<pattern id={`${uid}-paku`} width="40" height="28" patternUnits="userSpaceOnUse">
			<rect width="40" height="28" fill="#1a1311" />
			<path d={paku} fill="none" stroke="#e2b04a" stroke-width="1.6" stroke-linecap="round" />
			<path
				d={paku}
				fill="none"
				stroke="#e2b04a"
				stroke-width="1.6"
				stroke-linecap="round"
				transform="translate(40 28) rotate(180)"
			/>
			<path d="M10 6 C18 4 22 24 30 22" fill="none" stroke="#e2b04a" stroke-width="1.6" />
		</pattern>
		<pattern id={`${uid}-lattice`} width="18" height="18" patternUnits="userSpaceOnUse">
			<rect width="18" height="18" fill="#2a170e" />
			<path d="M0 0 L18 18 M18 0 L0 18" stroke="#b3822a" stroke-width="1" opacity="0.45" />
		</pattern>
		<pattern id={`${uid}-ijuk`} width="6" height="14" patternUnits="userSpaceOnUse">
			<path d="M3 0 V10" stroke="#4a362c" stroke-width="1.1" />
		</pattern>
		<pattern id={`${uid}-beads`} width="16" height="20" patternUnits="userSpaceOnUse">
			<rect width="16" height="20" fill="#1a1311" />
			<path d="M8 5 L13 10 L8 15 L3 10 Z" fill="#e2b04a" />
		</pattern>
	</defs>

	<!-- golden sky, the sun lifting over the canyon -->
	<rect width="1440" height="690" fill={`url(#${uid}-sky)`} />
	<path class="nus-spin" d={rays} fill={`url(#${uid}-rays)`} style="--t: 360s" />
	<circle class="nus-glow" cx="720" cy="566" r="470" fill={`url(#${uid}-glow)`} style="--t: 6s" />
	<g
		class="nus-float"
		style="--t: 9s"
		fill="none"
		stroke="#6e3a1c"
		stroke-width="1.8"
		stroke-linecap="round"
	>
		{#each birds as [bx, by, bs], i (i)}
			<path
				d={`M${bx - 9 * bs} ${by} q${4.5 * bs} ${-5 * bs} ${9 * bs} 0 q${4.5 * bs} ${-5 * bs} ${9 * bs} 0`}
			/>
		{/each}
	</g>

	<!-- Marapi, Tandikat and Singgalang in the haze -->
	<g class="nus-depth" style="--d: 0.06">
		<path
			d="M1180 640 C1260 560 1330 502 1380 482 C1410 472 1440 478 1480 492 L1480 640 Z"
			fill="#b8917a"
			opacity="0.75"
		/>
		<path
			d="M-40 640 C60 600 170 472 262 414 C282 402 296 394 312 394 L344 396 C362 398 376 406 394 418 C480 472 600 580 720 640 Z"
			fill="#a8826d"
		/>
		<g class="nus-drift" style="--t: 26s" fill="#fbeacb">
			<ellipse cx="334" cy="378" rx="16" ry="10" opacity="0.5" />
			<ellipse cx="352" cy="360" rx="22" ry="12" opacity="0.4" />
			<ellipse cx="380" cy="344" rx="28" ry="13" opacity="0.3" />
			<ellipse cx="416" cy="332" rx="34" ry="12" opacity="0.2" />
		</g>
		<path
			d="M720 640 C860 590 1020 472 1110 416 C1130 404 1146 400 1160 400 C1176 400 1190 406 1206 416 C1300 476 1400 560 1480 600 L1480 640 Z"
			fill="#9c7c69"
		/>
		<path
			d="M262 414 C282 402 296 394 312 394 M1110 416 C1130 404 1146 400 1160 400 C1176 400 1190 406 1206 416"
			fill="none"
			stroke="#fde3b0"
			stroke-width="2"
			opacity="0.7"
		/>
		<rect y="540" width="1440" height="150" fill={`url(#${uid}-haze)`} />
	</g>
	<circle cx="720" cy="566" r="62" fill="#fff6dc" />

	<!-- Ngarai Sianok -->
	<g class="nus-depth" style="--d: 0.12">
		<path d={CLIFF} fill={`url(#${uid}-cliff)`} />
		<path d={facets} fill="#f0bf84" opacity="0.4" />
		<path d={gullies} fill="#5e301b" opacity="0.45" />
		<path d={striations} fill="none" stroke="#6a361e" stroke-width="1.4" opacity="0.4" />
		<path d={forest} fill="#4c6a3a" />
		<path d={ledges} fill="#56743f" opacity="0.85" />
		<g class="nus-drift" style="--t: 40s" fill="#fff3dc">
			<ellipse cx="720" cy="684" rx="900" ry="30" opacity="0.55" />
			<ellipse cx="260" cy="666" rx="300" ry="16" opacity="0.45" />
			<ellipse cx="560" cy="674" rx="260" ry="14" opacity="0.4" />
			<ellipse cx="1180" cy="668" rx="320" ry="15" opacity="0.45" />
			<ellipse cx="900" cy="660" rx="200" ry="10" opacity="0.35" />
		</g>
	</g>

	<!-- sawah terraces -->
	<g class="nus-depth" style="--d: 0.2">
		<rect y="682" width="1440" height="40" fill="#7d9348" />
		{#each terracesLeft as band, i (i)}
			<path d={`${band.d} L430 900 L-20 900 Z`} fill={band.fill} />
			<path d={band.d} fill="none" stroke="#fbeab8" stroke-width="2.2" opacity="0.85" />
		{/each}
		{#each terracesRight as band, i (i)}
			<path d={`${band.d} L1010 900 L1460 900 Z`} fill={band.fill} />
			<path d={band.d} fill="none" stroke="#fbeab8" stroke-width="2.2" opacity="0.85" />
		{/each}
	</g>

	<!-- the laman (yard) with rangkiang -->
	<g class="nus-depth" style="--d: 0.28">
		<path
			d="M-20 900 L-20 836 C200 822 420 810 720 808 C1020 810 1240 822 1460 836 L1460 900 Z"
			fill={`url(#${uid}-yard)`}
		/>
		<path
			d="M-20 836 C200 822 420 810 720 808 C1020 810 1240 822 1460 836"
			fill="none"
			stroke="#5d7b3d"
			stroke-width="6"
		/>
		{@render rangkiang(112, 828, 0.66)}
		{@render rangkiang(1328, 828, 0.66)}
		{@render rangkiang(250, 856, 0.92)}
		{@render rangkiang(1190, 856, 0.92)}
	</g>

	<!-- Rumah Gadang -->
	<g class="nus-depth" style="--d: 0.32"
		><g class="minang-house">
			<ellipse cx="720" cy="876" rx="410" ry="16" fill="#3a2416" opacity="0.45" />
			<!-- wings (anjuang) with their own horns -->
			{@render roof(wingL.outline, wingL.ridge, wingL.courses, 'wing-l')}
			{@render roof(wingR.outline, wingR.ridge, wingR.courses, 'wing-r')}
			{@render finial(wingL.tip[0], wingL.tip[1])}
			{@render finial(wingR.tip[0], wingR.tip[1])}
			<!-- kolong: posts and carved lattice under the raised floor -->
			<rect x="384" y="790" width="672" height="82" fill={`url(#${uid}-lattice)`} />
			{#each posts as px (px)}
				<rect x={px - 6} y="790" width="12" height="82" fill="#3d2416" />
				<rect x={px - 6} y="790" width="3" height="82" fill="#6b4529" />
				<ellipse cx={px} cy="872" rx="10" ry="3.6" fill="#8a7764" />
			{/each}
			<rect x="362" y="772" width="716" height="20" fill={`url(#${uid}-beads)`} />
			<path d="M362 773 H1078 M362 791 H1078" stroke="#e2b04a" stroke-width="1.6" />
			<!-- wing walls -->
			<path
				d="M390 772 L478 772 L478 668 L374 668 Z"
				fill={`url(#${uid}-ukir)`}
				stroke="#1a1311"
				stroke-width="3"
			/>
			<path
				d="M962 772 L1050 772 L1066 668 L962 668 Z"
				fill={`url(#${uid}-ukir)`}
				stroke="#1a1311"
				stroke-width="3"
			/>
			<rect x="374" y="668" width="104" height="18" fill={`url(#${uid}-frieze)`} />
			<rect x="962" y="668" width="104" height="18" fill={`url(#${uid}-frieze)`} />
			{@render window(428, 704, 30, 48)}
			{@render window(1012, 704, 30, 48)}
			<!-- main wall: frieze, windows, kaluak paku panel -->
			<path
				d="M486 772 L954 772 L970 640 L470 640 Z"
				fill={`url(#${uid}-ukir)`}
				stroke="#1a1311"
				stroke-width="3"
			/>
			<path d="M470 640 L970 640 L968 662 L472 662 Z" fill={`url(#${uid}-frieze)`} />
			<path d="M471 662 H969 M484 742 H956" stroke="#e2b04a" stroke-width="1.6" />
			<rect x="484" y="743" width="472" height="28" fill={`url(#${uid}-paku)`} />
			<g stroke="#1a1311" stroke-width="5">
				{#each [544, 600, 840, 896] as vx (vx)}<path d={`M${vx} 662 V742`} />{/each}
			</g>
			<g stroke="#e2b04a" stroke-width="1.2">
				{#each [544, 600, 840, 896] as vx (vx)}<path d={`M${vx} 662 V742`} />{/each}
			</g>
			{#each windows as wx (wx)}{@render window(wx, 680, 32, 52)}{/each}
			{@render roof(main.outline, main.ridge, main.courses, 'main')}
			<path
				d="M466 648 C560 653 640 653 720 653 C800 653 880 653 974 648"
				fill="none"
				stroke="#1a1311"
				stroke-width="8"
			/>
			{#each main.tips as tip, i (i)}{@render finial(tip[0], tip[1])}{/each}
			<!-- the entrance porch with its own pair of gonjong -->
			<path
				d="M650 792 L790 792 L798 606 L642 606 Z"
				fill={`url(#${uid}-ukir)`}
				stroke="#1a1311"
				stroke-width="3"
			/>
			<rect x="642" y="606" width="156" height="20" fill={`url(#${uid}-frieze)`} />
			<rect
				x="692"
				y="684"
				width="56"
				height="108"
				fill="#5e0f0f"
				stroke="#e2b04a"
				stroke-width="3"
			/>
			<path
				d="M720 684 V792 M700 700 h12 v34 h-12 Z M728 700 h12 v34 h-12 Z M700 746 h12 v34 h-12 Z M728 746 h12 v34 h-12 Z"
				fill="none"
				stroke="#c9963a"
				stroke-width="1.4"
			/>
			<path d="M684 678 L720 640 L756 678 Z" fill={`url(#${uid}-gold)`} />
			<path d="M697 672 L720 648 L743 672 Z" fill="#9e1b1b" />
			<circle cx="720" cy="664" r="4" fill="#f6d98a" />
			{@render roof(porch.outline, porch.ridge, porch.courses, 'porch')}
			<path
				d="M634 610 C680 615 700 615 720 615 C740 615 760 615 806 610"
				fill="none"
				stroke="#1a1311"
				stroke-width="7"
			/>
			{#each porch.tips as tip, i (i)}{@render finial(tip[0], tip[1])}{/each}
			<!-- janjang: the front stair -->
			<path d="M694 792 L746 792 L768 874 L672 874 Z" fill="#6b4126" />
			<g stroke="#2e1a0f" stroke-width="2">
				{#each [808, 824, 840, 856] as sy, i (sy)}
					<path d={`M${694 - (i + 1) * 4.4} ${sy} H${746 + (i + 1) * 4.4}`} />
				{/each}
			</g>
			<path d="M694 792 L672 874 M746 792 L768 874" stroke="#e2b04a" stroke-width="2.4" />
		</g></g
	>

	<!-- marawa banners -->
	<g class="nus-depth" style="--d: 0.55">
		{@render marawa(52, 1)}
		{@render marawa(1388, -1)}
	</g>
</svg>
