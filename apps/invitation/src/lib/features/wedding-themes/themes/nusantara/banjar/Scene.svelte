<script lang="ts">
	// Dawn on the Martapura river: a pasar terapung of jukung boats laden with fruit, a Rumah
	// Bubungan Tinggi on the bank, lanting houses floating against the rising sun, nipah palms.
	const uid = $props.id();
	const DEG = Math.PI / 180;
	const noise = (i: number, seed = 1) => {
		const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
		return v - Math.floor(v);
	};
	const f1 = (n: number) => n.toFixed(1);

	// A tapered palm leaf from (x, y) heading `deg` degrees, drooping as it goes.
	const leaf = (x: number, y: number, deg: number, len: number, droop: number, width: number) => {
		const a = deg * DEG;
		const ex = x + Math.cos(a) * len;
		const ey = y + Math.sin(a) * len + droop;
		const mx = x + Math.cos(a) * len * 0.55;
		const my = y + Math.sin(a) * len * 0.55 - droop * 0.1;
		const nx = -Math.sin(a) * width;
		const ny = Math.cos(a) * width;
		return `M${f1(x)} ${f1(y)} Q${f1(mx + nx)} ${f1(my + ny)} ${f1(ex)} ${f1(ey)} Q${f1(mx - nx)} ${f1(my - ny)} ${f1(x)} ${f1(y)} Z`;
	};
	// Nipah: a fan of fronds rising straight from the mud.
	const nipah = (x: number, base: number, h: number) =>
		[-150, -130, -112, -96, -84, -68, -50, -30]
			.map((deg, i) =>
				leaf(x + (i - 3.5) * 2, base, deg, h * (0.75 + noise(i, x) * 0.35), h * 0.2, h * 0.07)
			)
			.join(' ');
	// Coconut palm: a leaning trunk and a crown of drooping fronds.
	const coconut = (x: number, base: number, h: number, lean: number) => {
		const cx = x + lean;
		const cy = base - h;
		return {
			trunk: `M${x - 2.5} ${base} Q${x + lean * 0.15} ${base - h * 0.5} ${cx - 1.2} ${cy} L${cx + 1.2} ${cy} Q${x + lean * 0.15 + 4} ${base - h * 0.5} ${x + 2.5} ${base} Z`,
			crown: [-175, -145, -115, -80, -50, -15, 15, 160]
				.map((deg) => leaf(cx, cy, deg, h * 0.32, h * 0.12, h * 0.025))
				.join(' ')
		};
	};
	const farTreeLine = (() => {
		let x = -40;
		let i = 0;
		let d = 'M-40 640 L-40 604';
		while (x < 1480) {
			const w = 18 + noise(i, 5) * 34;
			const y = 604 - noise(i + 30, 5) * 16;
			x += w;
			d += ` A${f1(w * 0.6)} ${f1(w * 0.6)} 0 0 1 ${f1(x)} ${f1(y)}`;
			i++;
		}
		return `${d} L1480 640 Z`;
	})();
	const farPalms = [
		coconut(150, 600, 70, 8),
		coconut(176, 602, 56, -10),
		coconut(640, 600, 62, 6),
		coconut(880, 602, 74, -8),
		coconut(1290, 602, 66, 10),
		coconut(1406, 602, 80, -6)
	];

	// Far-bank silhouette of a Bubungan Tinggi house (same local frame as the detailed one).
	const farHouse =
		'M-200 0 V-64 H-196 V-134 H-216 L-132 -186 L0 -458 L132 -186 L216 -134 H196 V-64 H200 V0 Z M-3 -458 L-24 -498 L-18 -500 L0 -470 L18 -500 L24 -498 L3 -458 Z';

	// Rumah Bubungan Tinggi (local: origin at the foot of the stairs, ground level)
	const posts = Array.from({ length: 13 }, (_, i) => `M${-184 + i * 30} 0 h7 v-58 h-7 Z`).join(' ');
	const balusters = Array.from({ length: 31 }, (_, i) => `M${-150 + i * 10} -84 V-64`).join(' ');
	const boards = Array.from({ length: 21 }, (_, i) => `M${-120 + i * 12} -150 V-86`).join(' ');
	const gableBoards = Array.from({ length: 17 }, (_, i) => `M${-96 + i * 12} -186 V-440`).join(' ');
	const pucukRebung = Array.from({ length: 13 }, (_, i) => {
		const x = -96 + i * 16;
		return `M${x} -188 L${x + 8} -204 L${x + 16} -188 Z`;
	}).join(' ');
	const steps = Array.from({ length: 6 }, (_, i) => {
		const y = -9 - i * 10;
		const half = 22 - i * 1.2;
		return `M${f1(-half)} ${y} H${f1(half)}`;
	}).join(' ');

	// Lanting: houses on log rafts at the water's edge.
	const lantings = [
		{ x: 1006, base: 650, w: 70, wall: '#6f7d77' },
		{ x: 1102, base: 654, w: 86, wall: '#8a6552' },
		{ x: 1212, base: 650, w: 64, wall: '#7c7658' },
		{ x: 1330, base: 656, w: 92, wall: '#6d5a6c' }
	];
	const midNipah = [
		nipah(560, 640, 70),
		nipah(28, 644, 64),
		nipah(948, 652, 66),
		nipah(1160, 652, 58),
		nipah(1270, 654, 62),
		nipah(1420, 656, 72)
	];

	// The sun's path on the water
	const glitter = Array.from({ length: 26 }, (_, i) => {
		const w = 24 + i * 5 + noise(i, 9) * 26;
		return {
			x: 1062 - w / 2 + (noise(i, 10) - 0.5) * 24,
			y: 610 + i * 10.6,
			w,
			o: (0.85 - i * 0.022).toFixed(2),
			delay: (noise(i, 11) * 3).toFixed(2)
		};
	});
	const ripples = Array.from({ length: 40 }, (_, i) => ({
		x: noise(i, 12) * 1400,
		y: 640 + noise(i, 13) * 250,
		w: 10 + noise(i, 14) * 36
	}));

	// Jukung cargo: three baskets of fruit and vegetables per boat.
	type Basket = 'orange' | 'green' | 'banana' | 'mixed';
	const palettes: Record<Basket, string[]> = {
		orange: ['#f08a24', '#f6a640', '#e9771c', '#f8b54e'],
		green: ['#5e9a3c', '#86b450', '#4a8030', '#a5c85a'],
		mixed: ['#c8352a', '#6b2d6b', '#f2c12e', '#e9771c', '#5e9a3c'],
		banana: []
	};
	const mound = [
		[-16, -12],
		[-8, -12],
		[0, -12],
		[8, -12],
		[16, -12],
		[-12, -19],
		[-4, -19],
		[4, -19],
		[12, -19],
		[-5, -25],
		[5, -25]
	];
	const birds = [
		{ x: 300, y: 150, s: 1 },
		{ x: 336, y: 172, s: 0.8 },
		{ x: 1180, y: 120, s: 0.9 },
		{ x: 1214, y: 140, s: 0.7 },
		{ x: 1246, y: 112, s: 0.6 }
	];
	const frondLeft = [
		{ b: [-30, 920], c: [10, 760], t: [100, 640], s: 60 },
		{ b: [-20, 920], c: [70, 810], t: [176, 780], s: 50 },
		{ b: [-30, 900], c: [-30, 740], t: [24, 596], s: 54 },
		{ b: [-40, 930], c: [60, 860], t: [150, 880], s: 40 }
	];
	const frondRight = [
		{ b: [1470, 920], c: [1440, 760], t: [1350, 640], s: 60 },
		{ b: [1470, 910], c: [1400, 830], t: [1324, 800], s: 46 },
		{ b: [1480, 900], c: [1490, 740], t: [1436, 600], s: 54 },
		{ b: [1490, 930], c: [1400, 870], t: [1320, 890], s: 40 }
	];
	const fronds = [...frondLeft, ...frondRight].map((f) => ({
		f,
		leaves: Array.from({ length: 14 }, (_, k) => {
			const t = (k + 1) / 16;
			const u = 1 - t;
			const x = u * u * f.b[0] + 2 * u * t * f.c[0] + t * t * f.t[0];
			const y = u * u * f.b[1] + 2 * u * t * f.c[1] + t * t * f.t[1];
			const tx = 2 * u * (f.c[0] - f.b[0]) + 2 * t * (f.t[0] - f.c[0]);
			const ty = 2 * u * (f.c[1] - f.b[1]) + 2 * t * (f.t[1] - f.c[1]);
			return { x, y, angle: Math.atan2(ty, tx) / DEG, len: f.s * (1 - t * 0.6) };
		})
	}));
</script>

{#snippet basket(x: number, kind: Basket)}
	<g transform={`translate(${x} -4)`}>
		<ellipse cx="0" cy="0" rx="25" ry="8" fill="#9a6a34" stroke="#6b4423" stroke-width="1.2" />
		{#if kind === 'banana'}
			{#each [-12, 0, 12] as dx, i (dx)}
				<path
					d={`M${dx - 14} ${-6 - i * 2} C${dx - 8} ${-26 - i * 2} ${dx + 8} ${-26 - i * 2} ${dx + 14} ${-6 - i * 2} C${dx + 6} ${-14 - i * 2} ${dx - 6} ${-14 - i * 2} ${dx - 14} ${-6 - i * 2} Z`}
					fill={i === 1 ? '#f2c12e' : '#e4b020'}
					stroke="#a07812"
					stroke-width="1"
				/>
			{/each}
		{:else}
			{#each mound as [mx, my], i (i)}
				<circle cx={mx} cy={my} r="4.8" fill={palettes[kind][i % palettes[kind].length]} />
			{/each}
		{/if}
	</g>
{/snippet}

{#snippet jukung(
	x: number,
	y: number,
	s: number,
	dir: 1 | -1,
	stripe: string,
	cloth: string,
	cargo: Basket[]
)}
	<g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
		<!-- reflection -->
		<g transform="translate(0 14) scale(1 -0.5)" opacity="0.22">
			<path
				d="M-150 -12 C-128 4 -70 9 0 9 C70 9 128 4 150 -12 L158 -22 C138 -9 80 -3 0 -3 C-80 -3 -138 -9 -158 -22 Z"
				fill="#2a1a10"
			/>
			<path d="M-80 -4 C-70 -34 70 -34 80 -4 Z" fill="#c9862e" />
			<path d="M-138 -40 Q-104 -64 -70 -40 L-88 -4 L-120 -4 Z" fill="#3a2a2a" />
		</g>
		<path
			d="M-176 12 h44 M130 13 h56 M-40 15 h70"
			stroke="#fdf0d6"
			stroke-width="2"
			opacity="0.6"
		/>
		<!-- paddle -->
		<path d="M-84 -46 L-58 18" stroke="#5a3a20" stroke-width="3" stroke-linecap="round" />
		<ellipse cx="-56" cy="20" rx="4.5" ry="11" transform="rotate(-22 -56 20)" fill="#5a3a20" />
		<!-- hull -->
		<path
			d="M-150 -12 C-128 4 -70 9 0 9 C70 9 128 4 150 -12 L158 -22 C138 -9 80 -3 0 -3 C-80 -3 -138 -9 -158 -22 Z"
			fill="#3b2414"
		/>
		<path
			d="M-158 -22 C-138 -9 -80 -3 0 -3 C80 -3 138 -9 158 -22"
			fill="none"
			stroke="#b07a44"
			stroke-width="2.5"
		/>
		<path
			d="M-140 -6 C-110 3 -60 5 0 5 C60 5 110 3 140 -6"
			fill="none"
			stroke={stripe}
			stroke-width="3"
		/>
		{#each cargo as kind, i (i)}
			{@render basket(-44 + i * 50, kind)}
		{/each}
		<!-- the seller, a silhouette under a wide tanggui -->
		<path d="M-122 -4 C-124 -26 -114 -42 -104 -44 C-94 -42 -86 -26 -88 -4 Z" fill={cloth} />
		<path d="M-98 -30 L-80 -26" stroke={cloth} stroke-width="6" stroke-linecap="round" />
		<ellipse cx="-104" cy="-44" rx="8" ry="5" fill="#2e2226" />
		<path
			d="M-142 -44 Q-104 -72 -66 -44 Q-104 -38 -142 -44 Z"
			fill={`url(#${uid}-straw)`}
			stroke="#9a6e34"
			stroke-width="1.4"
		/>
		<path d="M-130 -46 Q-104 -62 -78 -46" fill="none" stroke="#b88a46" stroke-width="1" />
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#9f93c0" />
			<stop offset="0.28" stop-color="#d4a6b8" />
			<stop offset="0.5" stop-color="#f0b88e" />
			<stop offset="0.64" stop-color="#f8d39a" />
			<stop offset="0.7" stop-color="#fbe2b4" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#fff6d8" stop-opacity="0.95" />
			<stop offset="0.3" stop-color="#ffd98e" stop-opacity="0.5" />
			<stop offset="1" stop-color="#f6b880" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-water`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f7dcb0" />
			<stop offset="0.22" stop-color="#e6bc96" />
			<stop offset="0.48" stop-color="#9eb4a4" />
			<stop offset="0.78" stop-color="#3e7a7b" />
			<stop offset="1" stop-color="#255a5d" />
		</linearGradient>
		<linearGradient id={`${uid}-mist`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#fff4e4" stop-opacity="0" />
			<stop offset="0.5" stop-color="#fff4e4" stop-opacity="0.6" />
			<stop offset="1" stop-color="#fff4e4" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#7a4c2a" />
			<stop offset="1" stop-color="#9a6438" />
		</linearGradient>
		<linearGradient id={`${uid}-roof`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#5a3b2a" />
			<stop offset="1" stop-color="#36241a" />
		</linearGradient>
		<linearGradient id={`${uid}-straw`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f3d692" />
			<stop offset="1" stop-color="#d4a85c" />
		</linearGradient>
		<clipPath id={`${uid}-gable`}><path d="M0 -432 L106 -186 L-106 -186 Z" /></clipPath>

		<g id={`${uid}-house`}>
			<path d={posts} fill="#4a2e18" />
			<rect x="-200" y="-64" width="400" height="9" fill="#5a3820" />
			<!-- anjung wings -->
			<rect x="-196" y="-140" width="74" height="78" fill="#7a4c2a" />
			<rect x="122" y="-140" width="74" height="78" fill="#8f5d34" />
			<path d="M-124 -190 L-216 -134 L-124 -134 Z" fill={`url(#${uid}-roof)`} />
			<path d="M124 -190 L216 -134 L124 -134 Z" fill={`url(#${uid}-roof)`} />
			<path d="M-124 -190 L-216 -134 M124 -190 L216 -134" stroke="#2e1d12" stroke-width="5" />
			<path d="M-124 -190 L-216 -134 M124 -190 L216 -134" stroke="#e2b007" stroke-width="1.4" />
			<rect
				x="-178"
				y="-124"
				width="22"
				height="30"
				fill="#3e2614"
				stroke="#e2b007"
				stroke-width="1.6"
			/>
			<rect
				x="156"
				y="-124"
				width="22"
				height="30"
				fill="#3e2614"
				stroke="#e2b007"
				stroke-width="1.6"
			/>
			<!-- main hall front -->
			<rect x="-124" y="-152" width="248" height="90" fill={`url(#${uid}-wall)`} />
			<path d={boards} stroke="#6b4423" stroke-width="0.8" />
			<rect x="-124" y="-152" width="248" height="9" fill="#1f6b4a" />
			<path d="M-124 -147.5 H124" stroke="#e2b007" stroke-width="5" stroke-dasharray="3 3" />
			<rect
				x="-20"
				y="-136"
				width="40"
				height="72"
				fill="#6b4423"
				stroke="#e2b007"
				stroke-width="2"
			/>
			<path
				d="M0 -136 V-64 M-14 -124 h10 v40 h-10 Z M4 -124 h10 v40 h-10 Z"
				fill="none"
				stroke="#e2b007"
				stroke-width="1"
			/>
			<path d="M-24 -136 Q0 -156 24 -136" fill="none" stroke="#e2b007" stroke-width="2" />
			{#each [-76, 76] as wx (wx)}
				<rect
					x={wx - 14}
					y="-130"
					width="28"
					height="36"
					fill="#3e2614"
					stroke="#e2b007"
					stroke-width="2"
				/>
				<path
					d={`M${wx - 14} -118 h28 M${wx - 14} -106 h28 M${wx} -130 v36`}
					stroke="#e2b007"
					stroke-width="0.8"
				/>
			{/each}
			<!-- porch balustrade -->
			<path d={balusters} stroke="#4a2e18" stroke-width="2.4" />
			<path d="M-152 -84 H152" stroke="#4a2e18" stroke-width="4" />
			<path d="M-152 -85 H152" stroke="#e2b007" stroke-width="1.2" />
			<!-- sindang langit: the low front roof -->
			<path d="M-112 -190 L112 -190 L166 -150 L-166 -150 Z" fill={`url(#${uid}-roof)`} />
			<path d="M-104 -180 H104 M-96 -170 H96 M-140 -160 H140" stroke="#6e4c36" stroke-width="1" />
			<path d="M-166 -150 H166" stroke="#2e1d12" stroke-width="5" />
			<path d="M-166 -151 H166" stroke="#e2b007" stroke-width="1.4" />
			<!-- bubungan tinggi: the soaring gable -->
			<path d="M0 -458 L132 -174 L-132 -174 Z" fill="#2e1d12" />
			<path d="M0 -432 L106 -186 L-106 -186 Z" fill={`url(#${uid}-wall)`} />
			<g clip-path={`url(#${uid}-gable)`}>
				<path d={gableBoards} stroke="#6b4423" stroke-width="0.8" />
			</g>
			<path d={pucukRebung} fill="#e2b007" opacity="0.9" />
			<path d="M-106 -186 H106" stroke="#e2b007" stroke-width="2" />
			<g transform="translate(0 -276)">
				{#each [0, 45, 90, 135, 180, 225, 270, 315] as a (a)}
					<path
						d="M0 -4 C6 -7 7 -16 0 -20 C-7 -16 -6 -7 0 -4 Z"
						transform={`rotate(${a})`}
						fill="#e2b007"
					/>
				{/each}
				<circle r="5.5" fill="#6b2d6b" stroke="#e2b007" stroke-width="1.6" />
			</g>
			<path
				d="M-9 -334 V-366 Q0 -378 9 -366 V-334 Z"
				fill="#3e2614"
				stroke="#e2b007"
				stroke-width="1.6"
			/>
			<path d="M-9 -350 H9 M0 -334 V-372" stroke="#e2b007" stroke-width="0.8" />
			<path
				d="M0 -462 L138 -168 M0 -462 L-138 -168"
				stroke="#3e2614"
				stroke-width="10"
				stroke-linecap="round"
			/>
			<path
				d="M0 -460 L136 -170 M0 -460 L-136 -170"
				stroke="#e2b007"
				stroke-width="2.4"
				stroke-dasharray="6 4"
			/>
			<path
				d="M136 -168 C146 -170 150 -180 142 -184 M-136 -168 C-146 -170 -150 -180 -142 -184"
				fill="none"
				stroke="#e2b007"
				stroke-width="2.6"
				stroke-linecap="round"
			/>
			<!-- layang-layang finial -->
			<path
				d="M0 -458 L-24 -498 M0 -458 L24 -498"
				stroke="#3e2614"
				stroke-width="6"
				stroke-linecap="round"
			/>
			<path
				d="M0 -458 L-24 -498 M0 -458 L24 -498"
				stroke="#e2b007"
				stroke-width="2"
				stroke-linecap="round"
			/>
			<path
				d="M-24 -498 C-30 -504 -24 -510 -19 -505 M24 -498 C30 -504 24 -510 19 -505"
				fill="none"
				stroke="#e2b007"
				stroke-width="2.4"
				stroke-linecap="round"
			/>
			<path d="M0 -504 C4 -496 4 -490 0 -484 C-4 -490 -4 -496 0 -504 Z" fill="#e2b007" />
			<!-- front stairs -->
			<path d="M-24 0 L24 0 L16 -64 L-16 -64 Z" fill="#6b4423" />
			<path d={steps} stroke="#3e2614" stroke-width="2" />
			<path d="M-28 0 L-19 -66 M28 0 L19 -66" stroke="#3e2614" stroke-width="3.4" />
			<circle cx="-28" cy="-4" r="4" fill="#e2b007" />
			<circle cx="28" cy="-4" r="4" fill="#e2b007" />
		</g>

		<g id={`${uid}-lanting`}>
			{#each lantings as l, i (l.x)}
				{@const left = l.x - l.w / 2}
				<rect x={left - 8} y={l.base - 2} width={l.w + 16} height="9" rx="4" fill="#3e2a1e" />
				<rect x={left} y={l.base - 44} width={l.w} height="42" fill={l.wall} />
				<path
					d={`M${left} ${l.base - 34} h${l.w} M${left} ${l.base - 24} h${l.w} M${left} ${l.base - 14} h${l.w}`}
					stroke="#000"
					stroke-width="0.8"
					opacity="0.15"
				/>
				<rect x={l.x - 9} y={l.base - 30} width="18" height="28" fill="#3a2a22" />
				<rect x={left + 6} y={l.base - 34} width="12" height="12" fill="#ffd27a" opacity="0.85" />
				<rect
					x={left + l.w - 18}
					y={l.base - 34}
					width="12"
					height="12"
					fill="#ffd27a"
					opacity="0.6"
				/>
				<path
					d={`M${left - 6} ${l.base - 26} L${left + l.w + 6} ${l.base - 26} L${left + l.w + 12} ${l.base - 18} L${left - 12} ${l.base - 18} Z`}
					fill="#5a3e2e"
				/>
				<path
					d={`M${left - 10} ${l.base - 18} V${l.base - 2} M${left + l.w + 10} ${l.base - 18} V${l.base - 2}`}
					stroke="#3e2a1e"
					stroke-width="2"
				/>
				<path
					d={`M${left - 10} ${l.base - 42} L${l.x} ${l.base - (i % 2 ? 84 : 76)} L${left + l.w + 10} ${l.base - 42} Z`}
					fill="#4e3628"
				/>
				<path
					d={`M${left - 10} ${l.base - 42} L${l.x} ${l.base - (i % 2 ? 84 : 76)} L${left + l.w + 10} ${l.base - 42}`}
					fill="none"
					stroke="#ffd59a"
					stroke-width="1.6"
					opacity="0.85"
				/>
				{#if i % 2 === 0}
					<path
						d={`M${left - 40} ${l.base + 2} C${left - 30} ${l.base + 8} ${left - 6} ${l.base + 8} ${left + 4} ${l.base + 1} L${left + 6} ${l.base - 3} C${left - 6} ${l.base + 2} ${left - 30} ${l.base + 2} ${left - 42} ${l.base - 3} Z`}
						fill="#3b2414"
					/>
				{/if}
			{/each}
		</g>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<circle class="nus-glow" cx="1062" cy="596" r="460" fill={`url(#${uid}-halo)`} style="--t: 7s" />
	<circle cx="1062" cy="598" r="50" fill="#fff6dc" />
	<g class="nus-drift" style="--t: 50s" fill="#fff1ea" opacity="0.55">
		<ellipse cx="260" cy="250" rx="220" ry="16" />
		<ellipse cx="380" cy="282" rx="140" ry="10" />
		<ellipse cx="1180" cy="230" rx="240" ry="14" />
		<ellipse cx="1000" cy="380" rx="300" ry="12" />
		<ellipse cx="420" cy="430" rx="260" ry="10" />
	</g>
	<g
		class="nus-float"
		style="--t: 6s"
		fill="none"
		stroke="#fffaf0"
		stroke-width="2"
		stroke-linecap="round"
	>
		{#each birds as b, i (i)}
			<path
				d={`M${b.x} ${b.y} q${6 * b.s} ${-7 * b.s} ${12 * b.s} -1 q${6 * b.s} ${-6 * b.s} ${12 * b.s} 1`}
			/>
		{/each}
	</g>

	<!-- far bank in the dawn haze -->
	<g class="nus-depth" style="--d: 0.1" fill="#c69aa0" opacity="0.75">
		<path d={farTreeLine} />
		<g fill="#a8808f">
			<path d={farHouse} transform="translate(724 606) scale(0.17)" />
			<path d={farHouse} transform="translate(800 606) scale(0.11)" />
			<path d="M640 606 v-14 h22 v-8 l12 -10 l12 10 v8 h10 v14 Z" />
		</g>
		{#each farPalms as p, i (i)}
			<path d={p.trunk} />
			<path d={p.crown} />
		{/each}
	</g>

	<!-- the river -->
	<rect y="612" width="1440" height="288" fill={`url(#${uid}-water)`} />
	<rect
		class="nus-drift"
		style="--t: 36s"
		x="-80"
		y="586"
		width="1600"
		height="56"
		fill={`url(#${uid}-mist)`}
	/>
	<g fill="#fff3cc">
		{#each glitter as g, i (i)}
			<rect
				class="nus-twinkle"
				style={`--t: 3.6s; --delay: ${g.delay}s`}
				x={f1(g.x)}
				y={f1(g.y)}
				width={f1(g.w)}
				height="2.4"
				rx="1.2"
				opacity={g.o}
			/>
		{/each}
	</g>
	<g stroke="#fff4dc" stroke-width="1.6" stroke-linecap="round" opacity="0.5">
		{#each ripples as r, i (i)}
			<path d={`M${f1(r.x)} ${f1(r.y)} h${f1(r.w)}`} />
		{/each}
	</g>

	<!-- reflections -->
	<use href={`#${uid}-house`} transform="translate(252 676) scale(0.92 -0.56)" opacity="0.22" />
	<use href={`#${uid}-lanting`} transform="translate(0 1318) scale(1 -1)" opacity="0.2" />

	<!-- the near bank, the royal house and the floating houses -->
	<g class="nus-depth" style="--d: 0.2">
		<path
			d="M-40 664 L-40 622 C100 612 300 610 470 618 C540 622 590 640 610 662 Z"
			fill="#8a7a5c"
		/>
		<path
			d="M-40 622 C100 612 300 610 470 618 C540 622 590 640 610 662"
			fill="none"
			stroke="#b9a06c"
			stroke-width="2"
		/>
		<g fill="#5f7048">
			<path d={midNipah[0]} />
			<path d={midNipah[1]} />
		</g>
		<use href={`#${uid}-house`} transform="translate(252 648) scale(0.92)" />
		<path d="M226 648 L278 648 L292 672 L212 672 Z" fill="#6b4423" />
		<path d="M212 672 H292" stroke="#3e2614" stroke-width="2" />
		<g fill="#4f6448">
			{#each midNipah.slice(2) as d, i (i)}<path {d} />{/each}
		</g>
		<use href={`#${uid}-lanting`} />
	</g>

	<!-- mid-river jukung -->
	<g class="nus-depth" style="--d: 0.3">
		{@render jukung(170, 732, 0.42, 1, '#e2b007', '#6b2d6b', ['orange', 'banana', 'green'])}
		{@render jukung(596, 716, 0.46, 1, '#1f6b4a', '#2e6f73', ['green', 'mixed', 'orange'])}
		{@render jukung(898, 728, 0.44, -1, '#6b2d6b', '#1f6b4a', ['banana', 'orange', 'mixed'])}
	</g>

	<!-- foreground jukung -->
	<g class="nus-depth" style="--d: 0.45">
		{@render jukung(330, 812, 0.92, -1, '#1f6b4a', '#6b2d6b', ['orange', 'banana', 'green'])}
		{@render jukung(1176, 800, 0.84, -1, '#2e6f73', '#8a3a3a', ['banana', 'mixed', 'orange'])}
		{@render jukung(760, 846, 1, 1, '#e2b007', '#2e6f73', ['mixed', 'orange', 'green'])}
	</g>

	<!-- nipah fronds framing the corners -->
	<g class="nus-depth" style="--d: 0.55">
		{#each fronds as frond, i (i)}
			<path
				d={`M${frond.f.b[0]} ${frond.f.b[1]} Q${frond.f.c[0]} ${frond.f.c[1]} ${frond.f.t[0]} ${frond.f.t[1]}`}
				fill="none"
				stroke="#1d4532"
				stroke-width="4"
			/>
			{#each frond.leaves as l, k (k)}
				<g transform={`translate(${f1(l.x)} ${f1(l.y)}) rotate(${f1(l.angle)})`}>
					<path
						d={`M0 0 Q${f1(l.len * 0.35)} ${f1(-l.len * 0.3)} ${f1(l.len)} ${f1(-l.len * 0.7)} Q${f1(l.len * 0.5)} ${f1(-l.len * 0.04)} 0 0 Z`}
						fill={k % 2 ? '#24553d' : '#2d6448'}
					/>
					<path
						d={`M0 0 Q${f1(l.len * 0.35)} ${f1(l.len * 0.3)} ${f1(l.len)} ${f1(l.len * 0.7)} Q${f1(l.len * 0.5)} ${f1(l.len * 0.04)} 0 0 Z`}
						fill="#1d4532"
					/>
				</g>
			{/each}
		{/each}
	</g>
</svg>
