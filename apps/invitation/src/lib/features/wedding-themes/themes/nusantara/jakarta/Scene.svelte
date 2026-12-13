<script lang="ts">
	import OndelOndel from './OndelOndel.svelte';
	import { BETAWI, FESTIVE, hangingPath, hangingPoints, spray, teethRow } from './betawi.js';
	// A festive Betawi dusk: bunting and lanterns over a Rumah Kebaya with gigi balang eaves,
	// a pair of ondel-ondel swaying either side, and kembang kelapa bursting all around.
	const uid = $props.id();
	const FLAGS = [BETAWI.red, BETAWI.yellow, BETAWI.green, BETAWI.orange, BETAWI.cream];
	const strings = [
		{ x1: -20, x2: 720, y: 12, sag: 112, step: 40 },
		{ x1: 720, x2: 1460, y: 12, sag: 112, step: 40 },
		{ x1: -20, x2: 1460, y: 66, sag: 196, step: 44 }
	];
	const bunting = strings.map((s) => ({
		d: hangingPath(s.x1, s.x2, s.y, s.sag),
		flags: hangingPoints(s.x1, s.x2, s.y, s.sag, s.step)
	}));
	const lanterns = [
		{ x: 350, y: 124 },
		{ x: 1090, y: 124 },
		{ x: 470, y: 225 },
		{ x: 970, y: 225 }
	];
	const stars = Array.from({ length: 22 }, (_, i) => ({
		x: (i * 263 + 91) % 1440,
		y: 20 + ((i * 89) % 230),
		s: 0.5 + ((i * 7) % 5) / 8,
		delay: ((i * 0.43) % 3.2).toFixed(2)
	}));
	const fireworks = [
		{ x: 300, y: 320, r: 46, c: BETAWI.yellow },
		{ x: 1150, y: 300, r: 54, c: '#ffb36b' },
		{ x: 1290, y: 400, r: 30, c: '#ff8fa0' }
	];
	const rays = Array.from({ length: 16 }, (_, i) => (i * Math.PI * 2) / 16);
	const huts = [
		{ x: -10, w: 96, h: 40 },
		{ x: 110, w: 76, h: 30 },
		{ x: 300, w: 92, h: 36 },
		{ x: 1050, w: 90, h: 34 },
		{ x: 1190, w: 78, h: 30 },
		{ x: 1330, w: 110, h: 42 }
	];
	const trees = [
		{ x: 60, r: 34 },
		{ x: 222, r: 42 },
		{ x: 420, r: 30 },
		{ x: 1010, r: 34 },
		{ x: 1290, r: 40 },
		{ x: 1420, r: 30 }
	];
	const bursts = [
		{ x: 40, y: 540, r: 70, pole: 850, seed: 0 },
		{ x: 392, y: 590, r: 58, pole: 850, seed: 1 },
		{ x: 1048, y: 590, r: 58, pole: 850, seed: 2 },
		{ x: 1400, y: 540, r: 70, pole: 850, seed: 3 }
	].map((b) => ({ ...b, spray: spray(b.x, b.y, b.r, 14, -176, -4, b.seed) }));
	const stepBursts = [
		{ x: 628, y: 790, seed: 1 },
		{ x: 812, y: 790, seed: 2 }
	].map((b) => ({ ...b, spray: spray(b.x, b.y, 36, 11, -170, -10, b.seed) }));
	const eaveTeeth = teethRow(404, 668, 1036, 668, 16, 20);
	const gableLeft = teethRow(556, 532, 440, 622, 15, 14);
	const gableRight = teethRow(884, 532, 1000, 622, 15, 14);
	const columns = [436, 540, 636, 804, 900, 1004];
	const balusters = [
		...Array.from({ length: 16 }, (_, i) => 446 + i * 12),
		...Array.from({ length: 16 }, (_, i) => 814 + i * 12)
	];
</script>

{#snippet lantern(x: number, y: number, i: number)}
	<path d={`M${x} ${y} V${y + 18}`} stroke="#3a1a22" stroke-width="1.4" />
	<circle
		class="nus-glow"
		style={`--t: ${3 + i * 0.4}s`}
		cx={x}
		cy={y + 36}
		r="34"
		fill={`url(#${uid}-lamp-glow)`}
	/>
	<rect x={x - 7} y={y + 17} width="14" height="5" rx="1.5" fill={BETAWI.yellow} />
	<ellipse cx={x} cy={y + 36} rx="14" ry="15" fill={i % 2 ? BETAWI.red : BETAWI.orange} />
	<path
		d={`M${x} ${y + 21} V${y + 51} M${x - 8} ${y + 23} Q${x - 13} ${y + 36} ${x - 8} ${y + 49} M${x + 8} ${y + 23} Q${x + 13} ${y + 36} ${x + 8} ${y + 49}`}
		fill="none"
		stroke="#ffd36b"
		stroke-width="1.2"
		opacity="0.8"
	/>
	<rect x={x - 6} y={y + 50} width="12" height="4" rx="1.5" fill={BETAWI.yellow} />
	<path d={`M${x} ${y + 54} V${y + 66}`} stroke={BETAWI.yellow} stroke-width="2.4" />
{/snippet}

{#snippet burst(b: (typeof bursts)[number] | (typeof stepBursts)[number], pole: number)}
	<path d={`M${b.x} ${b.y} V${pole}`} stroke="#c9a15a" stroke-width="3" />
	<path
		d={`M${b.x - 3} ${b.y + 60} h6 M${b.x - 3} ${b.y + 130} h6 M${b.x - 3} ${b.y + 200} h6`}
		stroke="#7a5a2a"
		stroke-width="2"
	/>
	<path d={b.spray.strands} fill="none" stroke="#f3d77a" stroke-width="1.8" />
	{#each b.spray.blooms as bloom, i (i)}
		<circle cx={bloom.x} cy={bloom.y} r={bloom.r} fill={bloom.color} />
		<circle cx={bloom.x} cy={bloom.y} r={bloom.r * 0.38} fill={BETAWI.cream} />
	{/each}
	<circle cx={b.x} cy={b.y} r="6" fill={BETAWI.red} stroke={BETAWI.yellow} stroke-width="2" />
	<path
		d={`M${b.x - 13} ${pole - 14} h26 l-5 18 h-16 Z`}
		fill={BETAWI.red}
		stroke={BETAWI.yellow}
		stroke-width="2"
	/>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#24131c" />
			<stop offset="0.28" stop-color="#4a1d3a" />
			<stop offset="0.5" stop-color="#8e2744" />
			<stop offset="0.66" stop-color="#d2503a" />
			<stop offset="0.8" stop-color="#f07e26" />
			<stop offset="0.92" stop-color="#f7b343" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffd27a" stop-opacity="0.75" />
			<stop offset="0.45" stop-color="#f6a13a" stop-opacity="0.28" />
			<stop offset="1" stop-color="#f07e26" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-lamp-glow`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffd36b" stop-opacity="0.7" />
			<stop offset="1" stop-color="#ffd36b" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-roof`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#a5332a" />
			<stop offset="1" stop-color="#6a1a17" />
		</linearGradient>
		<linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#e9c983" />
			<stop offset="1" stop-color="#f8e2a8" />
		</linearGradient>
		<linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#6e2c36" />
			<stop offset="0.45" stop-color="#4a2029" />
			<stop offset="1" stop-color="#22101a" />
		</linearGradient>
		<linearGradient id={`${uid}-slat`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3fb38c" />
			<stop offset="0.7" stop-color="#00785a" />
			<stop offset="1" stop-color="#003d2d" />
		</linearGradient>
		<pattern id={`${uid}-tiles`} width="16" height="11" patternUnits="userSpaceOnUse">
			<rect width="16" height="11" fill="none" />
			<path d="M0 10.5 H16 M8 0 V10.5" stroke="#3e0d0b" stroke-width="1.2" opacity="0.55" />
			<path d="M0 1 H16" stroke="#e46a4c" stroke-width="0.8" opacity="0.45" />
		</pattern>
		<pattern id={`${uid}-jalusi`} width="20" height="7" patternUnits="userSpaceOnUse">
			<rect width="20" height="7" fill={`url(#${uid}-slat)`} />
		</pattern>
		<clipPath id={`${uid}-upper-roof`}>
			<path d="M560 528 L880 528 L1000 622 L440 622 Z" />
		</clipPath>
		<clipPath id={`${uid}-lower-roof`}>
			<path d="M452 620 L988 620 L1036 660 L404 660 Z" />
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<g fill="#fff3d6">
		{#each stars as star, i (i)}
			<path
				class="nus-twinkle"
				style={`--delay: ${star.delay}s`}
				transform={`translate(${star.x} ${star.y}) scale(${star.s})`}
				d="M0 -6 L1.4 -1.4 L6 0 L1.4 1.4 L0 6 L-1.4 1.4 L-6 0 L-1.4 -1.4 Z"
			/>
		{/each}
	</g>
	<circle class="nus-glow" cx="720" cy="660" r="560" fill={`url(#${uid}-halo)`} style="--t: 6s" />

	<!-- kembang api over the kampung -->
	{#each fireworks as fw, i (i)}
		<g class="nus-twinkle" style={`--t: ${3.6 + i * 0.7}s; --delay: ${i * 1.1}s`}>
			<path
				d={rays
					.map(
						(a) =>
							`M${(fw.x + Math.cos(a) * fw.r * 0.32).toFixed(1)} ${(fw.y + Math.sin(a) * fw.r * 0.32).toFixed(1)} L${(fw.x + Math.cos(a) * fw.r * 0.86).toFixed(1)} ${(fw.y + Math.sin(a) * fw.r * 0.86).toFixed(1)}`
					)
					.join(' ')}
				stroke={fw.c}
				stroke-width="1.6"
				stroke-linecap="round"
				stroke-dasharray="2 5"
			/>
			{#each rays as a, k (k)}
				<circle
					cx={fw.x + Math.cos(a) * fw.r}
					cy={fw.y + Math.sin(a) * fw.r}
					r="2.2"
					fill={k % 2 ? fw.c : BETAWI.cream}
				/>
			{/each}
		</g>
	{/each}

	<!-- the kampung beyond -->
	<g class="nus-depth" style="--d: 0.1">
		<g fill="#5a2140" opacity="0.85">
			{#each trees as t, i (i)}
				<circle cx={t.x} cy={724 - t.r} r={t.r} />
				<circle cx={t.x + t.r * 0.7} cy={734 - t.r * 0.8} r={t.r * 0.7} />
			{/each}
		</g>
		<g fill="#43172f">
			{#each huts as h, i (i)}
				<path
					d={`M${h.x} 740 V${730 - h.h} L${h.x + h.w * 0.22} ${704 - h.h} H${h.x + h.w * 0.78} L${h.x + h.w} ${730 - h.h} V740 Z`}
				/>
				<rect
					x={h.x + h.w * 0.4}
					y={736 - h.h * 0.7}
					width="10"
					height="12"
					fill="#ffc76a"
					opacity="0.75"
				/>
			{/each}
		</g>
	</g>

	<!-- ground plane of the kampung yard -->
	<rect y="734" width="1440" height="166" fill={`url(#${uid}-ground)`} />
	<ellipse cx="720" cy="858" rx="520" ry="46" fill="#ffb24a" opacity="0.2" />

	<!-- bunting and lanterns, each flag fluttering on its own -->
	{#each bunting as string, s (s)}
		<path d={string.d} fill="none" stroke="#2b1a1f" stroke-width="1.6" />
		{#each string.flags as flag, i (i)}
			<g transform={`translate(${flag.x} ${flag.y}) rotate(${flag.angle})`}>
				<path
					class="nus-sway"
					style={`--t: ${2.2 + ((i * 7 + s * 3) % 10) / 6}s; --origin: 50% 0%`}
					d="M-11 0 L11 0 L0 26 Z"
					fill={FLAGS[(i + s * 2) % FLAGS.length]}
				/>
			</g>
		{/each}
	{/each}
	{#each lanterns as l, i (i)}
		<g class="nus-sway" style={`--t: ${3.4 + i * 0.6}s; --origin: 50% 0%`}>
			{@render lantern(l.x, l.y, i)}
		</g>
	{/each}

	<!-- kembang kelapa on tall bamboo poles -->
	<g class="nus-depth" style="--d: 0.2">
		{#each bursts as b, i (i)}
			<g class="nus-sway" style={`--t: ${6 + i}s; --origin: 50% 100%`}>
				{@render burst(b, b.pole)}
			</g>
		{/each}
	</g>

	<!-- Rumah Kebaya -->
	<g class="nus-depth" style="--d: 0.26">
		<!-- upper saddle roof -->
		<path d="M560 528 L880 528 L1000 622 L440 622 Z" fill={`url(#${uid}-roof)`} />
		<rect
			x="440"
			y="528"
			width="560"
			height="96"
			fill={`url(#${uid}-tiles)`}
			clip-path={`url(#${uid}-upper-roof)`}
		/>
		<path d="M556 532 L440 622 M884 532 L1000 622" stroke={BETAWI.green} stroke-width="8" />
		<path d={gableLeft.teeth} fill={BETAWI.yellow} />
		<path d={gableRight.teeth} fill={BETAWI.yellow} />
		<path d={`${gableLeft.holes} ${gableRight.holes}`} fill="#6a1a17" />
		<path d="M548 528 L892 528" stroke="#5a1210" stroke-width="10" stroke-linecap="round" />
		<path d="M550 524 L890 524" stroke="#e46a4c" stroke-width="2" />
		<path
			d="M548 528 C540 520 538 510 546 502 M892 528 C900 520 902 510 894 502"
			fill="none"
			stroke={BETAWI.yellow}
			stroke-width="4"
			stroke-linecap="round"
		/>
		<!-- lower overhang (the "kebaya" pleat) with lisplang and gigi balang -->
		<path d="M452 620 L988 620 L1036 660 L404 660 Z" fill={`url(#${uid}-roof)`} />
		<rect
			x="404"
			y="620"
			width="632"
			height="40"
			fill={`url(#${uid}-tiles)`}
			clip-path={`url(#${uid}-lower-roof)`}
		/>
		<rect x="430" y="668" width="580" height="16" fill="#0b4a37" />
		<rect x="400" y="656" width="640" height="12" fill={BETAWI.green} />
		<path d="M400 659 H1040" stroke={BETAWI.yellow} stroke-width="1.6" />
		<!-- walls, door and windows -->
		<rect x="452" y="684" width="536" height="132" fill={`url(#${uid}-wall)`} />
		<g stroke="#c9a058" stroke-width="1" opacity="0.5">
			{#each [470, 490, 510, 620, 820, 930, 950, 970] as x (x)}
				<path d={`M${x} 686 V814`} />
			{/each}
		</g>
		<rect x="672" y="704" width="96" height="112" fill={BETAWI.yellow} />
		<rect x="678" y="710" width="41" height="106" fill={`url(#${uid}-jalusi)`} />
		<rect x="721" y="710" width="41" height="106" fill={`url(#${uid}-jalusi)`} />
		<path d="M720 710 V816" stroke="#003d2d" stroke-width="2" />
		<rect x="672" y="688" width="96" height="14" fill={BETAWI.green} />
		<g fill={BETAWI.yellow}>
			{#each [0, 1, 2, 3, 4] as k (k)}
				<path d={`M${684 + k * 18} 695 l6 -5 l6 5 l-6 5 Z`} />
			{/each}
		</g>
		{#each [528, 844] as x (x)}
			<rect {x} y="712" width="68" height="76" fill={BETAWI.yellow} />
			<rect x={x + 5} y="717" width="28" height="66" fill={`url(#${uid}-jalusi)`} />
			<rect x={x + 35} y="717" width="28" height="66" fill={`url(#${uid}-jalusi)`} />
			<rect x={x - 4} y="700" width="76" height="10" fill={BETAWI.green} />
			<path d={`M${x - 4} 790 h76`} stroke={BETAWI.green} stroke-width="4" />
		{/each}
		<!-- veranda lamps -->
		{#each [588, 852] as x, i (x)}
			<circle
				class="nus-glow"
				style={`--t: ${2.8 + i * 0.5}s`}
				cx={x}
				cy="712"
				r="40"
				fill={`url(#${uid}-lamp-glow)`}
			/>
			<path d={`M${x} 684 V700`} stroke="#3a1a22" stroke-width="1.6" />
			<path
				d={`M${x - 8} 700 h16 l-3 18 h-10 Z`}
				fill="#ffe08a"
				stroke="#a86f04"
				stroke-width="1.4"
			/>
		{/each}
		<!-- columns with bracket ornaments -->
		{#each columns as x (x)}
			<rect x={x - 5} y="684" width="10" height="132" fill={BETAWI.green} />
			<rect x={x - 8} y="684" width="16" height="6" fill={BETAWI.yellow} />
			<rect x={x - 8} y="806" width="16" height="10" fill={BETAWI.yellow} />
			<path
				d={`M${x - 26} 684 Q${x - 6} 686 ${x - 5} 706 M${x + 26} 684 Q${x + 6} 686 ${x + 5} 706`}
				fill="none"
				stroke={BETAWI.yellow}
				stroke-width="3"
			/>
		{/each}
		<!-- langkan (veranda balustrade) -->
		<path
			d={balusters.map((x) => `M${x} 780 V810`).join(' ')}
			stroke={BETAWI.green}
			stroke-width="5"
		/>
		<path
			d={balusters.map((x) => `M${x - 2.5} 795 l2.5 -4 l2.5 4 l-2.5 4 Z`).join(' ')}
			fill={BETAWI.yellow}
		/>
		<path d="M436 778 H636 M804 778 H1004" stroke={BETAWI.yellow} stroke-width="6" />
		<path d="M436 811 H636 M804 811 H1004" stroke={BETAWI.green} stroke-width="4" />
		<!-- floor, plinth and balaksuji steps -->
		<rect x="416" y="816" width="608" height="12" fill="#e8b84e" />
		<path d="M416 816 H1024" stroke="#fff1c4" stroke-width="1.6" />
		<rect x="424" y="828" width="592" height="18" fill="#9c3a2a" />
		<g fill="#c9a06a">
			<rect x="650" y="828" width="140" height="14" />
			<rect x="638" y="842" width="164" height="14" />
			<rect x="626" y="856" width="188" height="14" />
		</g>
		<path d="M650 828 h140 M638 842 h164 M626 856 h188" stroke="#fff1c4" stroke-width="1.6" />
	</g>

	<!-- eave gigi balang, drawn over the beam so they catch the light -->
	<g class="nus-depth" style="--d: 0.26">
		<path d={eaveTeeth.teeth} fill={BETAWI.yellow} stroke="#a86f04" stroke-width="0.8" />
		<path d={eaveTeeth.holes} fill="#0b4a37" />
	</g>

	<!-- kembang kelapa flanking the balaksuji -->
	<g class="nus-depth" style="--d: 0.34">
		{#each stepBursts as b, i (i)}
			<g class="nus-sway" style={`--t: ${5 + i * 0.8}s; --origin: 50% 100%`}>
				{@render burst(b, 886)}
			</g>
		{/each}
	</g>

	<!-- the ondel-ondel pair -->
	<g class="nus-depth" style="--d: 0.46">
		<OndelOndel x={214} y={884} scale={0.98} swing={4.6} />
		<OndelOndel x={1226} y={884} scale={0.98} female swing={5.3} />
	</g>

	<!-- foreground confetti on the ground -->
	<g opacity="0.9">
		{#each Array.from({ length: 18 }, (_, i) => i) as i (i)}
			<rect
				x={(i * 173 + 40) % 1440}
				y={872 + ((i * 7) % 22)}
				width="7"
				height="3"
				rx="1"
				fill={FESTIVE[i % 4]}
				transform={`rotate(${(i * 47) % 180} ${(i * 173 + 40) % 1440} ${872 + ((i * 7) % 22)})`}
			/>
		{/each}
	</g>
</svg>
