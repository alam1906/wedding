<script lang="ts">
	import { KAYON } from './kayon.js';
	// Dusk at a keraton pendopo: joglo roof, twin wayang gunungan, truntum stars, melati garlands.
	const uid = $props.id();
	const stars = Array.from({ length: 46 }, (_, i) => ({
		x: (i * 197 + 61) % 1440,
		y: 40 + ((i * 113) % 380),
		s: 0.55 + ((i * 7) % 6) / 10,
		delay: ((i * 0.37) % 3.4).toFixed(2)
	}));
	const garland = (from: number, to: number, sag: number, count: number) =>
		Array.from({ length: count }, (_, i) => {
			const t = i / (count - 1);
			return { x: from + (to - from) * t, y: 4 * sag * t * (1 - t) - 6 };
		});
	const garlandLeft = [...garland(-20, 470, 150, 22), ...garland(-20, 300, 250, 14)];
	const garlandRight = [...garland(970, 1460, 150, 22), ...garland(1140, 1460, 250, 14)];
	const branches = [0, 1, 2, 3, 4];
	const tiles = Array.from({ length: 14 }, (_, i) => 540 + i * 15);
</script>

{#snippet truntum(x: number, y: number, scale: number)}
	<g transform={`translate(${x} ${y}) scale(${scale})`}>
		{#each [0, 45, 90, 135, 180, 225, 270, 315] as angle (angle)}
			<ellipse cx="0" cy="-6" rx="1.8" ry="3.6" transform={`rotate(${angle})`} />
		{/each}
		<circle r="2.4" />
	</g>
{/snippet}

{#snippet gunungan(x: number, flip: boolean)}
	<g transform={`translate(${x} 880) scale(${flip ? -1.08 : 1.08} 1.08)`}>
		<g class="nus-sway" style="--t: 9s; --origin: 50% 100%">
			<path d={KAYON} fill={`url(#${uid}-rim)`} />
			<path d={KAYON} transform="translate(0 -16) scale(0.88)" fill={`url(#${uid}-field)`} />
			<!-- tatahan: the punched perforations of wayang leather -->
			<path
				d={KAYON}
				transform="translate(0 -8) scale(0.94)"
				fill="none"
				stroke="#2a1006"
				stroke-width="5"
				stroke-dasharray="0 11"
				stroke-linecap="round"
			/>
			<path
				d={KAYON}
				transform="translate(0 -28) scale(0.78)"
				fill="none"
				stroke="#e9c873"
				stroke-width="1.6"
				opacity="0.7"
			/>
			<!-- sunggingan: painted wave bands -->
			<path
				d="M-140 -120 C-100 -140 -60 -100 -20 -120 C20 -140 60 -100 100 -120 C120 -130 134 -126 142 -120 L148 -96 C100 -80 -100 -80 -148 -96 Z"
				fill="#2f6f69"
				opacity="0.9"
			/>
			<path
				d="M-150 -150 C-110 -170 -70 -130 -30 -150 C10 -170 50 -130 90 -150 C120 -165 140 -158 152 -150"
				fill="none"
				stroke="#e9c873"
				stroke-width="3"
			/>
			<!-- kalpataru, the tree of life -->
			<g fill="none" stroke="#e9c873" stroke-width="4" stroke-linecap="round">
				<path d="M0 -150 C-6 -260 6 -340 0 -440" />
				{#each branches as level (level)}
					{@const y = -190 - level * 52}
					{@const reach = 112 - level * 18}
					<path
						d={`M0 ${y} C${reach * 0.4} ${y - 30} ${reach} ${y - 10} ${reach} ${y - 44} C${reach} ${y - 66} ${reach - 26} ${y - 66} ${reach - 24} ${y - 48}`}
					/>
					<path
						d={`M0 ${y} C${-reach * 0.4} ${y - 30} ${-reach} ${y - 10} ${-reach} ${y - 44} C${-reach} ${y - 66} ${-reach + 26} ${y - 66} ${-reach + 24} ${y - 48}`}
					/>
				{/each}
			</g>
			<g fill="#e9c873">
				{#each branches as level (level)}
					{@const y = -190 - level * 52}
					{@const reach = 112 - level * 18}
					<ellipse
						cx={reach * 0.55}
						cy={y - 26}
						rx="9"
						ry="4.5"
						transform={`rotate(-30 ${reach * 0.55} ${y - 26})`}
					/>
					<ellipse
						cx={-reach * 0.55}
						cy={y - 26}
						rx="9"
						ry="4.5"
						transform={`rotate(30 ${-reach * 0.55} ${y - 26})`}
					/>
				{/each}
				<path d="M0 -470 l10 22 l-10 -6 l-10 6 Z" />
			</g>
			<!-- gapura with closed doors -->
			<path d="M-58 -26 L-58 -118 L0 -164 L58 -118 L58 -26 Z" fill="#e9c873" />
			<path d="M-44 -30 L-44 -110 L0 -144 L44 -110 L44 -30 Z" fill="#7a2416" />
			<path d="M0 -142 L0 -30" stroke="#e9c873" stroke-width="3" />
			<circle cx="-9" cy="-76" r="3.5" fill="#e9c873" />
			<circle cx="9" cy="-76" r="3.5" fill="#e9c873" />
			<path d="M-72 -26 L72 -26 L80 -12 L-80 -12 Z" fill="#e9c873" />
		</g>
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#170d07" />
			<stop offset="0.45" stop-color="#3c2210" />
			<stop offset="0.78" stop-color="#9a5a27" />
			<stop offset="1" stop-color="#d79a4f" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffd98e" stop-opacity="0.85" />
			<stop offset="0.45" stop-color="#e9a656" stop-opacity="0.35" />
			<stop offset="1" stop-color="#e9a656" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-rim`} x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#f8e3a2" />
			<stop offset="0.5" stop-color="#d1a04a" />
			<stop offset="1" stop-color="#8a5a22" />
		</linearGradient>
		<linearGradient id={`${uid}-field`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#8e2a17" />
			<stop offset="1" stop-color="#3e1309" />
		</linearGradient>
		<linearGradient id={`${uid}-roof`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#4a2a14" />
			<stop offset="1" stop-color="#1a0d06" />
		</linearGradient>
		<linearGradient id={`${uid}-lamp`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#ffcf7a" stop-opacity="0.8" />
			<stop offset="1" stop-color="#ffcf7a" stop-opacity="0" />
		</linearGradient>
		<clipPath id={`${uid}-roof-clip`}>
			<path
				d="M650 520 L790 520 L870 628 C930 650 990 676 1040 700 C1080 712 1110 722 1140 742 L300 742 C330 722 360 712 400 700 C450 676 510 650 570 628 Z"
			/>
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<g fill="#f6e3b8">
		{#each stars as star, i (i)}
			<g class="nus-twinkle" style={`--delay: ${star.delay}s`} opacity="0.8">
				{@render truntum(star.x, star.y, star.s)}
			</g>
		{/each}
	</g>
	<circle class="nus-glow" cx="720" cy="560" r="420" fill={`url(#${uid}-halo)`} style="--t: 6s" />

	<!-- Merapi & Merbabu -->
	<g class="nus-depth" style="--d: 0.12">
		<path
			d="M-40 690 L250 560 C300 535 330 520 360 528 L520 610 L640 560 C700 520 740 505 780 512 C830 520 880 560 1000 630 L1180 590 C1240 570 1280 575 1330 600 L1480 660 L1480 900 L-40 900 Z"
			fill="#5b3418"
			opacity="0.7"
		/>
		<path
			d="M-40 740 L180 660 L400 700 L620 650 L900 700 L1120 660 L1480 720 L1480 900 L-40 900 Z"
			fill="#3d2311"
		/>
	</g>

	<!-- Joglo pendopo -->
	<g class="nus-depth" style="--d: 0.26">
		<rect x="430" y="700" width="580" height="130" fill={`url(#${uid}-lamp)`} />
		<path
			d="M650 520 L790 520 L870 628 C930 650 990 676 1040 700 C1080 712 1110 722 1140 742 L300 742 C330 722 360 712 400 700 C450 676 510 650 570 628 Z"
			fill={`url(#${uid}-roof)`}
		/>
		<g clip-path={`url(#${uid}-roof-clip)`} stroke="#d9ad5c" stroke-width="1" opacity="0.28">
			{#each tiles as y (y)}<path d={`M280 ${y} L1160 ${y}`} />{/each}
		</g>
		<path
			d="M650 520 L790 520 L870 628 M570 628 L650 520 M400 700 C470 690 520 662 570 628 M1040 700 C970 690 920 662 870 628 M570 628 L870 628 M400 700 L1040 700 M300 742 L1140 742"
			fill="none"
			stroke="#e8bf6a"
			stroke-width="2.4"
		/>
		<path d="M640 520 L800 520" stroke="#f1d68f" stroke-width="6" stroke-linecap="round" />
		<path d="M646 522 l-14 -34 l24 18 Z M794 522 l14 -34 l-24 18 Z" fill="#f1d68f" />
		<path d="M720 520 l-8 -18 l8 -14 l8 14 Z" fill="#f1d68f" />
		<g stroke="#2a170b" stroke-width="12">
			<path d="M470 742 L470 822" />
			<path d="M590 742 L590 822" />
			<path d="M850 742 L850 822" />
			<path d="M970 742 L970 822" />
		</g>
		<g fill="#ffd98e">
			{#each [530, 660, 780, 910] as x, i (x)}
				<g class="nus-twinkle" style={`--t: 2.6s; --delay: ${i * 0.4}s`}>
					<path d={`M${x} 752 l0 14`} stroke="#d9ad5c" stroke-width="1.5" />
					<path d={`M${x} 766 l9 12 l-9 12 l-9 -12 Z`} />
				</g>
			{/each}
		</g>
		<rect x="400" y="820" width="640" height="22" fill="#2a170b" />
		<path d="M400 820 L1040 820" stroke="#c9a04e" stroke-width="2" />
		<rect x="370" y="842" width="700" height="60" fill="#1d1007" />
	</g>

	<!-- twin gunungan -->
	<g class="nus-depth" style="--d: 0.42">
		{@render gunungan(215, false)}
		{@render gunungan(1225, true)}
	</g>

	<!-- ronce melati -->
	<g class="nus-depth" style="--d: 0.55">
		<g class="nus-sway" style="--t: 7s; --origin: 0% 0%">
			<path d="M-20 -6 Q225 290 470 -6" fill="none" stroke="#c9a04e" stroke-width="1.4" />
			<path d="M-20 -6 Q140 494 300 -6" fill="none" stroke="#c9a04e" stroke-width="1.4" />
			{#each garlandLeft as bud, i (i)}
				<g transform={`translate(${bud.x} ${bud.y})`} fill="#fffaf0">
					<circle r="5.5" />
					<circle r="2" fill="#e8d6a6" />
				</g>
			{/each}
		</g>
		<g class="nus-sway" style="--t: 7.6s; --origin: 100% 0%">
			<path d="M970 -6 Q1215 290 1460 -6" fill="none" stroke="#c9a04e" stroke-width="1.4" />
			<path d="M1140 -6 Q1300 494 1460 -6" fill="none" stroke="#c9a04e" stroke-width="1.4" />
			{#each garlandRight as bud, i (i)}
				<g transform={`translate(${bud.x} ${bud.y})`} fill="#fffaf0">
					<circle r="5.5" />
					<circle r="2" fill="#e8d6a6" />
				</g>
			{/each}
		</g>
	</g>
</svg>
