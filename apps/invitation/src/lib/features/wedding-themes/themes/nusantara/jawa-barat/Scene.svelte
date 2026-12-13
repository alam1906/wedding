<script lang="ts">
	import Mendung from './Mendung.svelte';
	import {
		CLOUD_SMALL,
		CLOUD_TALL,
		CLOUD_WIDE,
		FAR_TONES,
		ROCK_TONES,
		SKY_TONES,
		WADASAN,
		WADASAN_LOW
	} from './mendung.js';
	// Twilight over Keraton Kasepuhan: Mega Mendung clouds above the red-brick split gate of
	// Siti Inggil, porcelain plates set in its walls, Gunung Ciremai beyond and wadasan rocks in front.
	const uid = $props.id();

	type Cloud = { d: string; x: number; y: number; s: number; flip?: boolean; t: number };
	// Distant bank resting on the horizon, behind Ciremai.
	const farClouds: Cloud[] = [
		{ d: CLOUD_WIDE, x: 110, y: 560, s: 0.78, t: 60 },
		{ d: CLOUD_SMALL, x: 350, y: 612, s: 0.6, t: 54 },
		{ d: CLOUD_SMALL, x: 1090, y: 616, s: 0.56, flip: true, t: 58 },
		{ d: CLOUD_WIDE, x: 1330, y: 566, s: 0.74, flip: true, t: 64 }
	];
	// Overlapping clusters in the upper sky (drawn back to front).
	const midClouds: Cloud[] = [
		{ d: CLOUD_SMALL, x: 720, y: 86, s: 0.85, t: 46 },
		{ d: CLOUD_TALL, x: 136, y: 196, s: 0.86, t: 50 },
		{ d: CLOUD_SMALL, x: 486, y: 352, s: 0.64, t: 44 },
		{ d: CLOUD_WIDE, x: 330, y: 250, s: 1.02, t: 38 },
		{ d: CLOUD_TALL, x: 1304, y: 204, s: 0.86, flip: true, t: 54 },
		{ d: CLOUD_SMALL, x: 954, y: 356, s: 0.64, flip: true, t: 48 },
		{ d: CLOUD_WIDE, x: 1110, y: 244, s: 1.02, flip: true, t: 40 }
	];
	const sparkles = Array.from({ length: 18 }, (_, i) => ({
		x: (i * 263 + 97) % 1440,
		y: 30 + ((i * 151) % 440),
		s: 0.5 + ((i * 7) % 5) / 10,
		delay: ((i * 0.53) % 3.6).toFixed(2)
	}));
	// One half of the candi bentar, outer face stepping up toward the split at x = 672.
	const tiers = [
		{ x: 436, y: 858, h: 22, cornice: false },
		{ x: 452, y: 840, h: 18, cornice: false },
		{ x: 474, y: 650, h: 190, cornice: false },
		{ x: 462, y: 632, h: 18, cornice: true },
		{ x: 494, y: 566, h: 66, cornice: false },
		{ x: 484, y: 552, h: 14, cornice: true },
		{ x: 516, y: 500, h: 52, cornice: false },
		{ x: 508, y: 488, h: 12, cornice: true },
		{ x: 540, y: 446, h: 42, cornice: false },
		{ x: 534, y: 436, h: 10, cornice: true },
		{ x: 566, y: 402, h: 34, cornice: false },
		{ x: 560, y: 394, h: 8, cornice: true },
		{ x: 592, y: 368, h: 26, cornice: false },
		{ x: 618, y: 348, h: 20, cornice: false }
	];
	const towerPlates = [
		{ x: 548, y: 599, r: 13, v: 1 },
		{ x: 620, y: 599, r: 13, v: 0 },
		{ x: 594, y: 526, r: 12, v: 1 },
		{ x: 606, y: 467, r: 9, v: 0 }
	];
	const pilasters = [70, 230];
	const wallPlates = [
		{ x: 26, y: 818, r: 17, v: 0 },
		{ x: 140, y: 818, r: 17, v: 1 },
		{ x: 196, y: 818, r: 17, v: 0 },
		{ x: 298, y: 818, r: 17, v: 1 },
		{ x: 352, y: 818, r: 17, v: 0 },
		{ x: 168, y: 774, r: 9, v: 1 },
		{ x: 325, y: 774, r: 9, v: 0 },
		{ x: 88, y: 768, r: 8, v: 1 },
		{ x: 248, y: 768, r: 8, v: 0 },
		{ x: 428, y: 792, r: 15, v: 1 }
	];
	const petals = [0, 60, 120, 180, 240, 300];
</script>

{#snippet plate(x: number, y: number, r: number, variant: number)}
	<g transform={`translate(${x} ${y}) scale(${r / 20})`}>
		<circle r="23" fill="#3a130b" opacity="0.6" />
		<circle r="20.5" fill={`url(#${uid}-porcelain)`} />
		<circle r="18" fill="none" stroke="#2f4f9f" stroke-width="1.8" />
		<circle r="15.6" fill="none" stroke="#2f4f9f" stroke-width="1.4" stroke-dasharray="1.4 2" />
		{#if variant % 2}
			<g fill="#2f4f9f">
				{#each petals as angle (angle)}
					<ellipse cx="0" cy="-6.6" rx="2.6" ry="4.6" transform={`rotate(${angle})`} />
				{/each}
				<circle r="2.4" fill="#f4f1ea" stroke="#2f4f9f" stroke-width="1.2" />
			</g>
		{:else}
			<circle r="10.5" fill="none" stroke="#2f4f9f" stroke-width="1.2" />
			<path
				d="M-7 3 C-4 -6 4 -6 7 3 M-4 -1 C-2 -10 6 -9 5 -3 M0 6 C-6 6 -8 0 -6 -3"
				fill="none"
				stroke="#2f4f9f"
				stroke-width="1.4"
				stroke-linecap="round"
			/>
		{/if}
	</g>
{/snippet}

{#snippet simbar(x: number, y: number)}
	<path d={`M${x} ${y} c-3 -2 -9 -7 -9 -17 c5 4 11 9 15 17 Z`} fill="#c25a3a" />
{/snippet}

{#snippet tower()}
	<g>
		{#each tiers as tier, i (i)}
			<rect
				x={tier.x}
				y={tier.y}
				width={672 - tier.x}
				height={tier.h}
				fill={`url(#${uid}-brick)`}
			/>
			{#if tier.cornice}
				<rect x={tier.x} y={tier.y} width={672 - tier.x} height="3" fill="#cf6a47" />
				<rect x={tier.x} y={tier.y + tier.h - 3} width={672 - tier.x} height="3" fill="#4d1a0f" />
				{@render simbar(tier.x + 2, tier.y)}
			{:else}
				<rect x={tier.x} y={tier.y} width={672 - tier.x} height="2" fill="#bf5a3a" />
			{/if}
		{/each}
		<!-- light/shadow follows the stepped silhouette so it never spills onto the sky -->
		{#each tiers as tier, i (i)}
			<rect
				x={tier.x}
				y={tier.y}
				width={672 - tier.x}
				height={tier.h}
				fill={`url(#${uid}-tower-shade)`}
			/>
		{/each}
		<!-- recessed panel with the great plate -->
		<rect x="498" y="672" width="150" height="148" fill="#5e1f12" />
		<rect x="498" y="672" width="150" height="148" fill={`url(#${uid}-brick)`} opacity="0.35" />
		<path d="M498 820 L498 672 L648 672" fill="none" stroke="#2e0e07" stroke-width="5" />
		<path d="M648 672 L648 820 L498 820" fill="none" stroke="#c4603d" stroke-width="2" />
		{@render plate(573, 746, 34, 1)}
		<!-- frieze of small plates above the panel -->
		{#each [512, 548, 598, 634] as x, i (x)}
			{@render plate(x, 661, 6, i)}
		{/each}
		{#each towerPlates as p, i (i)}
			{@render plate(p.x, p.y, p.r, p.v)}
		{/each}
		<!-- mustaka finial -->
		<path
			d="M632 348 L632 336 L640 336 L640 324 L650 324 L650 306 L672 306 L672 348 Z"
			fill="#8f3522"
		/>
		<path d="M650 306 L650 296 C656 290 664 286 672 284 L672 306 Z" fill="#c25a3a" />
		<rect x="666" y="300" width="6" height="580" fill="#3a1309" opacity="0.55" />
	</g>
{/snippet}

{#snippet wall()}
	<g>
		<rect x="-20" y="748" width="404" height="132" fill={`url(#${uid}-brick)`} />
		<rect x="-20" y="748" width="404" height="132" fill={`url(#${uid}-wall-shade)`} />
		<rect x="-20" y="736" width="410" height="12" fill="#b24c31" />
		<rect x="-20" y="736" width="410" height="3" fill="#d4734f" />
		<rect x="-20" y="746" width="410" height="3" fill="#4d1a0f" />
		<!-- wing wall stepping up to the gate -->
		<rect x="384" y="728" width="92" height="152" fill={`url(#${uid}-brick)`} />
		<rect x="384" y="728" width="92" height="152" fill={`url(#${uid}-wall-shade)`} />
		<rect x="378" y="716" width="98" height="12" fill="#b24c31" />
		<rect x="378" y="716" width="98" height="3" fill="#d4734f" />
		{@render simbar(380, 716)}
		{#each pilasters as x (x)}
			<rect {x} y="714" width="36" height="166" fill={`url(#${uid}-brick)`} />
			<rect {x} y="714" width="36" height="166" fill="#2e0e07" opacity="0.18" />
			<rect x={x - 5} y="704" width="46" height="10" fill="#b24c31" />
			<rect x={x - 5} y="704" width="46" height="3" fill="#d4734f" />
			<path
				d={`M${x + 4} 704 L${x + 4} 694 L${x + 11} 694 L${x + 11} 684 L${x + 25} 684 L${x + 25} 694 L${x + 32} 694 L${x + 32} 704 Z`}
				fill="#8f3522"
			/>
			<rect x={x + 33} y="714" width="3" height="166" fill="#2e0e07" opacity="0.5" />
		{/each}
		{#each wallPlates as p, i (i)}
			{@render plate(p.x, p.y, p.r, p.v)}
		{/each}
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#08122b" />
			<stop offset="0.42" stop-color="#14275a" />
			<stop offset="0.72" stop-color="#253f78" />
			<stop offset="1" stop-color="#4a6595" />
		</linearGradient>
		<radialGradient id={`${uid}-dusk`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#f1c98a" stop-opacity="0.7" />
			<stop offset="0.4" stop-color="#d79a6a" stop-opacity="0.32" />
			<stop offset="1" stop-color="#d79a6a" stop-opacity="0" />
		</radialGradient>
		<linearGradient id={`${uid}-mount`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3b5687" />
			<stop offset="1" stop-color="#1d3260" />
		</linearGradient>
		<radialGradient id={`${uid}-porcelain`} cx="0.4" cy="0.36" r="0.7">
			<stop offset="0" stop-color="#ffffff" />
			<stop offset="0.6" stop-color="#f4f1ea" />
			<stop offset="1" stop-color="#c9c6be" />
		</radialGradient>
		<linearGradient
			id={`${uid}-tower-shade`}
			gradientUnits="userSpaceOnUse"
			x1="0"
			y1="340"
			x2="0"
			y2="880"
		>
			<stop offset="0" stop-color="#f6b880" stop-opacity="0.22" />
			<stop offset="0.5" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#14081a" stop-opacity="0.45" />
		</linearGradient>
		<linearGradient id={`${uid}-wall-shade`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#14081a" stop-opacity="0.5" />
		</linearGradient>
		<linearGradient id={`${uid}-ground`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#3a1c22" />
			<stop offset="1" stop-color="#120a16" />
		</linearGradient>
		<pattern id={`${uid}-brick`} width="36" height="16" patternUnits="userSpaceOnUse">
			<rect width="36" height="16" fill="#a2402a" />
			<rect x="10" y="1" width="16" height="6" fill="#ad4a30" />
			<rect x="28" y="9" width="7" height="6" fill="#933823" />
			<path
				d="M0 0.5 H36 M0 8.5 H36 M9 0.5 V8.5 M27 8.5 V16"
				stroke="#6a2415"
				stroke-width="1.1"
				fill="none"
			/>
		</pattern>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<g fill="#e7c06a">
		{#each sparkles as star, i (i)}
			<path
				class="nus-twinkle"
				style={`--delay: ${star.delay}s`}
				transform={`translate(${star.x} ${star.y}) scale(${star.s})`}
				d="M0 -7 C1 -2 2 -1 7 0 C2 1 1 2 0 7 C-1 2 -2 1 -7 0 C-2 -1 -1 -2 0 -7 Z"
			/>
		{/each}
	</g>

	<!-- Mega Mendung: a far bank on the horizon, then clusters in the upper sky -->
	<g class="nus-depth" style="--d: 0.08">
		{#each farClouds as c, i (i)}
			<g class="nus-drift" style={`--t: ${c.t}s`}>
				<Mendung d={c.d} x={c.x} y={c.y} s={c.s} flip={c.flip} tones={FAR_TONES} band={4.6} />
			</g>
		{/each}
	</g>
	<g class="nus-depth" style="--d: 0.18">
		{#each midClouds as c, i (i)}
			<g class="nus-drift" style={`--t: ${c.t}s`}>
				<Mendung d={c.d} x={c.x} y={c.y} s={c.s} flip={c.flip} tones={SKY_TONES} band={6.8} />
			</g>
		{/each}
	</g>

	<circle class="nus-glow" cx="720" cy="720" r="460" fill={`url(#${uid}-dusk)`} style="--t: 7s" />

	<!-- Gunung Ciremai -->
	<g class="nus-depth" style="--d: 0.16">
		<path
			d="M200 740 C380 690 520 620 640 562 C668 548 684 540 700 538 L740 538 C756 540 772 548 800 562 C920 620 1060 690 1240 740 Z"
			fill={`url(#${uid}-mount)`}
		/>
		<path
			d="M700 538 C690 580 650 640 610 700 M740 538 C752 590 800 650 850 716 M720 540 C716 600 704 660 690 720"
			fill="none"
			stroke="#6683b3"
			stroke-width="2"
			opacity="0.4"
		/>
	</g>

	<!-- Siti Inggil walls and the split gate -->
	<g class="nus-depth" style="--d: 0.28">
		<!-- inner courtyard wall seen through the gate -->
		<rect x="560" y="762" width="320" height="100" fill={`url(#${uid}-brick)`} />
		<rect x="560" y="762" width="320" height="100" fill="#1b0b14" opacity="0.5" />
		<rect x="560" y="754" width="320" height="8" fill="#8a3522" />
		{@render plate(700, 800, 9, 1)}
		{@render plate(740, 800, 9, 0)}
		<rect x="-20" y="878" width="1480" height="30" fill={`url(#${uid}-ground)`} />
		{@render wall()}
		<g transform="translate(1440 0) scale(-1 1)">{@render wall()}</g>
		{@render tower()}
		<g transform="translate(1440 0) scale(-1 1)">{@render tower()}</g>
		<!-- steps up through the gate -->
		<rect x="664" y="846" width="112" height="12" fill="#b24c31" />
		<rect x="652" y="858" width="136" height="11" fill="#9c3f28" />
		<rect x="640" y="869" width="160" height="12" fill="#86331f" />
		<path d="M664 846 H776 M652 858 H788 M640 869 H800" stroke="#d4734f" stroke-width="1.5" />
		<g class="nus-twinkle" style="--t: 2.8s">
			<circle cx="650" cy="836" r="18" fill="#ffcf7a" opacity="0.28" />
			<circle cx="790" cy="836" r="18" fill="#ffcf7a" opacity="0.28" />
		</g>
		<g fill="#ffe1a0">
			<path d="M650 840 c-4 -5 -3 -10 0 -14 c3 4 4 9 0 14 Z" />
			<path d="M790 840 c-4 -5 -3 -10 0 -14 c3 4 4 9 0 14 Z" />
		</g>
	</g>

	<!-- wadasan outcrops with a low cloud caught between them -->
	<g class="nus-depth" style="--d: 0.44">
		<Mendung d={CLOUD_SMALL} x={330} y={846} s={0.6} tones={SKY_TONES} band={5} />
		<Mendung d={CLOUD_SMALL} x={1110} y={846} s={0.6} flip tones={SKY_TONES} band={5} />
		<Mendung d={WADASAN_LOW} x={300} y={906} s={0.9} tones={ROCK_TONES} band={3.6} rim={1.4} />
		<Mendung
			d={WADASAN_LOW}
			x={1140}
			y={906}
			s={0.9}
			flip
			tones={ROCK_TONES}
			band={5.6}
			rim={1.4}
		/>
		<Mendung d={WADASAN} x={96} y={906} s={1.08} tones={ROCK_TONES} band={4} rim={1.6} />
		<Mendung d={WADASAN} x={1344} y={906} s={1.08} flip tones={ROCK_TONES} band={4} rim={1.6} />
	</g>

	<!-- foreground clouds framing the top corners -->
	<g class="nus-depth" style="--d: 0.55">
		<g class="nus-drift" style="--t: 30s">
			<Mendung d={CLOUD_WIDE} x={40} y={36} s={1.45} tones={SKY_TONES} band={9} />
		</g>
		<g class="nus-drift" style="--t: 34s">
			<Mendung d={CLOUD_WIDE} x={1400} y={44} s={1.45} flip tones={SKY_TONES} band={9} />
		</g>
	</g>
</svg>
