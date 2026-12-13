<script lang="ts">
	import { palm } from './palm.js';
	// Golden hour on the Makassar Strait: a Pinisi under its seven sails, a Bugis rumah panggung
	// with a tiered timpa laja on the shore, coconut palms, seabirds and a glittering sea.
	const uid = $props.id();
	const SUN = { x: 1046, y: 640 };
	const HULL =
		'M494 672 L512 676 C586 720 700 756 800 752 C858 750 900 734 936 700 L946 696 C942 744 914 806 866 844 L590 846 C548 828 524 792 514 750 Z';
	const sheer = (dy: number) =>
		`M496 ${676 + dy} L512 ${676 + dy} C586 ${720 + dy} 700 ${756 + dy} 800 ${752 + dy} C858 ${750 + dy} 900 ${734 + dy} 950 ${696 + dy}`;
	const stars = Array.from({ length: 24 }, (_, i) => ({
		x: (i * 211 + 37) % 1440,
		y: 24 + ((i * 97) % 250),
		r: 0.7 + ((i * 7) % 5) / 6,
		delay: ((i * 0.41) % 3.2).toFixed(2)
	}));
	const wave = (y: number, amp: number, len: number, shift: number) => {
		let d = `M${-80 + shift} ${y}`;
		for (let x = -80 + shift; x < 1520; x += len)
			d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
		return d;
	};
	const swell = Array.from({ length: 9 }, (_, i) => ({
		d: wave(658 + i * i * 2.6 + i * 6, 1.2 + i * 0.5, 34 + i * 9, (i * 37) % 60),
		w: 0.8 + i * 0.16,
		dash: `${60 + i * 24} ${18 + i * 10}`
	}));
	const glints = Array.from({ length: 30 }, (_, i) => {
		const y = 648 + i * 5.6 + i * i * 0.07;
		const spread = 8 + (y - 640) * 0.55;
		return {
			x: SUN.x + Math.sin(i * 2.17) * spread * 0.6 - spread / 2,
			y,
			w: spread * (0.45 + ((i * 5) % 4) / 8),
			delay: ((i * 0.29) % 2.6).toFixed(2)
		};
	});
	const sparkles = Array.from({ length: 16 }, (_, i) => ({
		x: 140 + ((i * 283) % 1180),
		y: 690 + ((i * 41) % 110),
		s: 0.6 + ((i * 3) % 4) / 5,
		delay: ((i * 0.53) % 3).toFixed(2)
	}));
	const birds = [
		{ x: 300, y: 214, s: 1.3 },
		{ x: 352, y: 246, s: 0.9 },
		{ x: 262, y: 262, s: 0.8 },
		{ x: 1100, y: 170, s: 1.2 },
		{ x: 1160, y: 206, s: 0.85 },
		{ x: 1060, y: 232, s: 0.7 },
		{ x: 880, y: 120, s: 0.75 }
	];
	const cloud = (x: number, y: number, w: number, h: number) =>
		`M${x} ${y} C${x + w * 0.08} ${y - h * 0.5} ${x + w * 0.18} ${y - h * 1.1} ${x + w * 0.3} ${y - h * 0.8} ` +
		`C${x + w * 0.38} ${y - h * 1.9} ${x + w * 0.56} ${y - h * 1.9} ${x + w * 0.62} ${y - h} ` +
		`C${x + w * 0.72} ${y - h * 1.4} ${x + w * 0.86} ${y - h * 0.9} ${x + w} ${y} Z`;
	const clouds = [
		{ x: 40, y: 470, w: 380, h: 16 },
		{ x: 230, y: 508, w: 240, h: 10 },
		{ x: 940, y: 452, w: 440, h: 20 },
		{ x: 1150, y: 500, w: 300, h: 12 },
		{ x: 840, y: 548, w: 230, h: 8 },
		{ x: 1240, y: 574, w: 220, h: 7 },
		{ x: -60, y: 560, w: 320, h: 10 }
	];
	const palmsBack = [palm(70, 790, 430, 70, 150), palm(1250, 796, 370, 96, 132)];
	const palmsFront = [palm(-10, 900, 600, 120, 190), palm(1460, 900, 600, -236, 196)];
	const timpaTiers = [0, 1, 2, 3];
	const stilts = [198, 238, 280, 322, 362];
	const backStilts = [120, 156];
	const seams = [1, 2, 3, 4, 5];
	const stairs = [0, 1, 2, 3, 4, 5];
</script>

{#snippet bird(x: number, y: number, s: number)}
	<path
		d={`M${x - 12 * s} ${y} q${6 * s} ${-7 * s} ${12 * s} 0 q${6 * s} ${-7 * s} ${12 * s} 0`}
		fill="none"
		stroke="#2a1a24"
		stroke-width={1.6 * s}
		stroke-linecap="round"
	/>
{/snippet}

{#snippet sparkle(x: number, y: number, s: number)}
	<path
		transform={`translate(${x} ${y}) scale(${s})`}
		d="M0 -7 C0.6 -1.4 1.4 -0.6 7 0 C1.4 0.6 0.6 1.4 0 7 C-0.6 1.4 -1.4 0.6 -7 0 C-1.4 -0.6 -0.6 -1.4 0 -7 Z"
	/>
{/snippet}

{#snippet palmTree(p: ReturnType<typeof palm>, fill: string, trunk: string, t: number)}
	<path d={p.body} fill={trunk} />
	<path d={p.rings} fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="1.2" />
	<g class="nus-sway" style={`--t: ${t}s; --origin: 50% 50%`}>
		{#each p.fronds as d, i (i)}
			<path {d} {fill} />
		{/each}
		<circle cx={p.crown[0] - 6} cy={p.crown[1] + 8} r="6" fill={trunk} />
		<circle cx={p.crown[0] + 6} cy={p.crown[1] + 9} r="6" fill={trunk} />
		<circle cx={p.crown[0]} cy={p.crown[1] + 14} r="6" fill={trunk} />
	</g>
{/snippet}

<svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-sky`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#0b2c39" />
			<stop offset="0.28" stop-color="#1d3b52" />
			<stop offset="0.46" stop-color="#5c2c4a" />
			<stop offset="0.58" stop-color="#a8404a" />
			<stop offset="0.66" stop-color="#e07a3e" />
			<stop offset="0.72" stop-color="#f2b44c" />
		</linearGradient>
		<radialGradient id={`${uid}-halo`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#ffe7a6" stop-opacity="0.95" />
			<stop offset="0.25" stop-color="#f6b24e" stop-opacity="0.55" />
			<stop offset="0.6" stop-color="#e0703c" stop-opacity="0.18" />
			<stop offset="1" stop-color="#e0703c" stop-opacity="0" />
		</radialGradient>
		<radialGradient id={`${uid}-sun`} cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#fffbe8" />
			<stop offset="0.7" stop-color="#ffe29a" />
			<stop offset="1" stop-color="#f7c25c" />
		</radialGradient>
		<linearGradient id={`${uid}-sea`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#d98a4a" />
			<stop offset="0.12" stop-color="#9a5a55" />
			<stop offset="0.34" stop-color="#2f5a68" />
			<stop offset="0.7" stop-color="#0f4c5c" />
			<stop offset="1" stop-color="#0a3340" />
		</linearGradient>
		<linearGradient id={`${uid}-sail`} x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#fff6de" />
			<stop offset="0.55" stop-color="#f6dca4" />
			<stop offset="1" stop-color="#dfa65e" />
		</linearGradient>
		<linearGradient id={`${uid}-sail-shade`} x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#f3dcae" />
			<stop offset="1" stop-color="#c98d4c" />
		</linearGradient>
		<linearGradient id={`${uid}-hull`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#6b3826" />
			<stop offset="0.5" stop-color="#4a2419" />
			<stop offset="1" stop-color="#26120d" />
		</linearGradient>
		<linearGradient id={`${uid}-sand`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#b4774a" />
			<stop offset="1" stop-color="#4f2c22" />
		</linearGradient>
		<linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#2c1712" />
			<stop offset="1" stop-color="#4c291c" />
		</linearGradient>
		<linearGradient id={`${uid}-lamp`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#ffd27a" />
			<stop offset="1" stop-color="#e98a3a" />
		</linearGradient>
		<linearGradient id={`${uid}-cloud`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#4e2444" />
			<stop offset="0.6" stop-color="#8e3a52" />
			<stop offset="1" stop-color="#e98d55" />
		</linearGradient>
		<linearGradient id={`${uid}-front-sea`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#14596a" />
			<stop offset="1" stop-color="#082c37" />
		</linearGradient>
		<clipPath id={`${uid}-hull-clip`}>
			<path d={HULL} />
		</clipPath>
		<clipPath id={`${uid}-gable-clip`}>
			<path d="M192 610 L280 496 L368 610 Z" />
		</clipPath>
	</defs>

	<rect width="1440" height="900" fill={`url(#${uid}-sky)`} />
	<g fill="#fdf1d4">
		{#each stars as star, i (i)}
			<circle
				class="nus-twinkle"
				style={`--delay: ${star.delay}s`}
				cx={star.x}
				cy={star.y}
				r={star.r}
			/>
		{/each}
	</g>
	<circle
		class="nus-glow"
		cx={SUN.x}
		cy={SUN.y - 20}
		r="560"
		fill={`url(#${uid}-halo)`}
		style="--t: 6s"
	/>

	<!-- long golden-hour clouds -->
	<g class="nus-drift" style="--t: 60s">
		{#each clouds as c, i (i)}
			<path d={cloud(c.x, c.y, c.w, c.h)} fill={`url(#${uid}-cloud)`} opacity="0.85" />
			<path
				d={`M${c.x + c.w * 0.1} ${c.y + 1} L${c.x + c.w * 0.9} ${c.y + 1}`}
				stroke="#ffd48a"
				stroke-width="1.4"
				stroke-linecap="round"
				opacity="0.55"
			/>
		{/each}
	</g>

	<circle cx={SUN.x} cy={SUN.y} r="74" fill={`url(#${uid}-sun)`} />

	<!-- distant islands on the horizon -->
	<g class="nus-depth" style="--d: 0.08">
		<path
			d="M-20 640 L-20 600 C40 592 90 570 150 574 C220 578 260 604 330 612 C380 618 430 630 470 640 Z"
			fill="#5a3048"
			opacity="0.75"
		/>
		<path
			d="M1180 640 C1220 626 1250 606 1290 600 C1330 594 1356 612 1390 616 C1420 620 1440 626 1470 630 L1470 640 Z"
			fill="#6b3a4c"
			opacity="0.7"
		/>
		<g transform="translate(1208 628) scale(0.12)" fill="#4a2738" opacity="0.8">
			<path d="M-200 0 L200 0 L160 50 L-170 50 Z" />
			<path d="M-60 -10 L-60 -300 M60 -10 L60 -280" stroke="#4a2738" stroke-width="10" />
			<path
				d="M-56 -270 L-150 -40 L-56 -40 Z M64 -250 L-30 -40 L64 -40 Z M64 -250 L190 -20 L64 -40 Z"
			/>
		</g>
	</g>

	<!-- sea -->
	<rect y="640" width="1440" height="260" fill={`url(#${uid}-sea)`} />
	<path d="M0 640 L1440 640" stroke="#ffd98c" stroke-width="1.2" opacity="0.6" />
	<g fill="none" stroke="#f7c873" stroke-linecap="round">
		{#each swell as line, i (i)}
			<path
				d={line.d}
				stroke-width={line.w}
				stroke-dasharray={line.dash}
				opacity={0.16 + i * 0.02}
			/>
		{/each}
	</g>
	<g fill="#ffe3a0">
		{#each glints as glint, i (i)}
			<rect
				class="nus-twinkle"
				style={`--t: 2.4s; --delay: ${glint.delay}s`}
				x={glint.x}
				y={glint.y}
				width={glint.w}
				height={1.6 + i * 0.05}
				rx="1"
			/>
		{/each}
	</g>
	<g fill="#fff1c8">
		{#each sparkles as s, i (i)}
			<g class="nus-twinkle" style={`--t: 3s; --delay: ${s.delay}s`}>
				{@render sparkle(s.x, s.y, s.s)}
			</g>
		{/each}
	</g>

	<!-- seabirds -->
	<g class="nus-drift" style="--t: 26s">
		{#each birds as b, i (i)}
			{@render bird(b.x, b.y, b.s)}
		{/each}
	</g>

	<!-- shore palms behind the house -->
	<g class="nus-depth" style="--d: 0.18">
		{@render palmTree(palmsBack[0], '#173a36', '#2a1d18', 8)}
		{@render palmTree(palmsBack[1], '#173a36', '#2a1d18', 9)}
	</g>

	<!-- Bugis rumah panggung on the left shore -->
	<g class="nus-depth" style="--d: 0.28">
		<path
			d="M-40 760 C60 748 200 756 330 774 C420 786 470 806 520 840 C560 868 600 890 640 920 L-40 920 Z"
			fill={`url(#${uid}-sand)`}
		/>
		<path
			d="M330 774 C420 786 470 806 520 840 C560 868 600 890 640 920"
			fill="none"
			stroke="#fff0cf"
			stroke-width="2"
			stroke-dasharray="40 14 8 14"
			opacity="0.65"
		/>
		<ellipse cx="270" cy="796" rx="190" ry="10" fill="#2a1712" opacity="0.4" />
		<!-- stilts (awa bola) -->
		<g fill={`url(#${uid}-wood)`}>
			{#each backStilts as x (x)}
				<rect {x} y="690" width="8" height="98" />
			{/each}
			{#each stilts as x (x)}
				<rect x={x - 5} y="696" width="10" height="100" />
			{/each}
		</g>
		<path d="M110 744 L372 744" stroke="#2c1712" stroke-width="5" />
		<path d="M110 744 L372 744" stroke="#e9a85a" stroke-width="1" opacity="0.5" />
		<!-- side wall receding to the left -->
		<path d="M110 618 L192 612 L192 696 L110 690 Z" fill="#331b14" />
		<g stroke="#1f100c" stroke-width="1" opacity="0.6">
			<path d="M130 617 L130 691 M150 615 L150 692 M170 614 L170 694" />
		</g>
		<rect x="128" y="634" width="22" height="30" fill={`url(#${uid}-lamp)`} opacity="0.8" />
		<path d="M128 649 L150 649 M139 634 L139 664" stroke="#331b14" stroke-width="2" />
		<!-- front wall (ale bola) -->
		<rect x="192" y="610" width="176" height="86" fill="#4a281c" />
		<g stroke="#2a150f" stroke-width="1.2" opacity="0.7">
			{#each [204, 216, 228, 240, 252, 264, 296, 308, 320, 332, 344, 356] as x (x)}
				<path d={`M${x} 612 L${x} 694`} />
			{/each}
		</g>
		{#each [210, 314] as x (x)}
			<rect {x} y="626" width="36" height="44" fill={`url(#${uid}-lamp)`} />
			<g stroke="#3a1f15" stroke-width="2.4">
				<path d={`M${x + 9} 626 V670 M${x + 18} 626 V670 M${x + 27} 626 V670`} />
			</g>
			<rect
				x={x - 3}
				y="623"
				width="42"
				height="50"
				fill="none"
				stroke="#e2a65a"
				stroke-width="2"
			/>
		{/each}
		<rect x="270" y="640" width="20" height="56" fill="#2e1811" />
		<rect x="186" y="694" width="188" height="9" fill="#2e1811" />
		<path d="M186 694 L374 694" stroke="#f2b44c" stroke-width="1.6" opacity="0.8" />
		<!-- side roof plane -->
		<path d="M280 470 L200 476 L96 616 L178 612 Z" fill="#24120f" />
		<g stroke="#4a2a1f" stroke-width="1" opacity="0.7">
			{#each [0.2, 0.4, 0.6, 0.8] as t (t)}
				<path d={`M${280 - t * 102} ${470 + t * 142} L${200 - t * 104} ${476 + t * 140}`} />
			{/each}
		</g>
		<!-- timpa laja: the tiered front gable, each tier stepping out over the one above -->
		<path d="M280 466 L176 614 L192 614 L280 490 L368 614 L384 614 Z" fill="#2a1511" />
		<path d="M192 610 L280 494 L368 610 Z" fill="#3a1d15" />
		<g clip-path={`url(#${uid}-gable-clip)`}>
			{#each timpaTiers as tier (tier)}
				{@const y = 584 - tier * 25}
				<rect x="170" y={y - 18} width="220" height="18" fill="#6e3f27" />
				<g stroke="#3a1d14" stroke-width="1.2" opacity="0.8">
					{#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as k (k)}
						<path d={`M${176 + k * 15} ${y - 17} L${176 + k * 15} ${y}`} />
					{/each}
				</g>
				<rect x="170" {y} width="220" height="6" fill="#24110c" />
				<path d={`M170 ${y} L390 ${y}`} stroke="#f6c46a" stroke-width="1.8" />
			{/each}
			<path d="M268 520 L280 506 L292 520 Z" fill={`url(#${uid}-lamp)`} />
		</g>
		<path
			d="M176 614 L280 466 L384 614"
			fill="none"
			stroke="#f2b44c"
			stroke-width="2.2"
			opacity="0.9"
		/>
		<!-- anjong: crossed boards at the ridge ends -->
		<path
			d="M262 494 L300 438 C304 432 310 430 314 432 M298 494 L260 438 C256 432 250 430 246 432"
			fill="none"
			stroke="#2a1511"
			stroke-width="7"
			stroke-linecap="round"
		/>
		<path
			d="M262 494 L300 438 C304 432 310 430 314 432 M298 494 L260 438 C256 432 250 430 246 432"
			fill="none"
			stroke="#f2b44c"
			stroke-width="1.6"
			stroke-linecap="round"
		/>
		<path
			d="M190 494 L214 458 M210 494 L186 458"
			stroke="#2a1511"
			stroke-width="5"
			stroke-linecap="round"
		/>
		<!-- tangga (stair) up to the front -->
		<g stroke="#2c1712" stroke-linecap="round">
			<path d="M372 700 L428 796 M386 700 L442 796" stroke-width="4" />
			{#each stairs as k (k)}
				<path
					d={`M${378 + k * 9.4} ${712 + k * 15} L${392 + k * 9.4} ${712 + k * 15}`}
					stroke-width="3"
				/>
			{/each}
		</g>
	</g>

	<!-- the Pinisi -->
	<g class="nus-depth" style="--d: 0.34">
		<g class="nus-float" style="--t: 6.5s">
			<!-- rigging -->
			<g stroke="#2b1a18" stroke-width="1.1" opacity="0.75" fill="none">
				<path d="M792 304 L1028 670 M792 366 L978 688 M792 428 L936 702" />
				<path d="M792 310 L760 750 M792 310 L826 750 M642 338 L612 724 M642 338 L672 736" />
				<path d="M642 334 L498 672 M792 300 L642 330" />
			</g>
			<!-- masts, gaffs and booms -->
			<g fill="#3a2418">
				<path d="M788 754 L789 298 L794 290 L797 298 L797 752 Z" />
				<path d="M638 734 L639 330 L643 322 L646 330 L647 732 Z" />
			</g>
			<g stroke="#3a2418" stroke-linecap="round" fill="none">
				<path d="M792 430 L666 374" stroke-width="4" />
				<path d="M792 736 L662 728" stroke-width="4" />
				<path d="M642 456 L524 408" stroke-width="3.5" />
				<path d="M642 648 L528 640" stroke-width="3.5" />
				<path d="M928 706 L1036 666" stroke-width="5" />
			</g>
			<!-- two gaff topsails -->
			<path d="M640 336 Q590 360 530 406 L640 452 Z" fill={`url(#${uid}-sail-shade)`} />
			<path d="M790 306 Q734 330 672 372 L790 424 Z" fill={`url(#${uid}-sail)`} />
			<!-- two gaff mainsails -->
			<path d="M638 458 L528 412 Q514 528 532 640 L638 646 Z" fill={`url(#${uid}-sail-shade)`} />
			<path d="M788 432 L668 380 Q648 560 666 724 L788 732 Z" fill={`url(#${uid}-sail)`} />
			<g stroke="#b9854a" stroke-width="1" opacity="0.55" fill="none">
				{#each seams as i (i)}
					<path
						d={`M${668 + i * 20} ${380 + i * 8.7} Q${660 + i * 21} ${560} ${666 + i * 20.3} ${724 + i * 1.3}`}
					/>
					<path
						d={`M${528 + i * 18} ${412 + i * 7.6} Q${520 + i * 19} ${530} ${532 + i * 17.7} ${640 + i}`}
					/>
				{/each}
			</g>
			<!-- three headsails on the bowsprit -->
			<path d="M800 318 L1026 672 Q936 680 850 670 Q816 500 800 318 Z" fill={`url(#${uid}-sail)`} />
			<path
				d="M800 382 L976 690 Q900 694 832 692 Q808 540 800 382 Z"
				fill={`url(#${uid}-sail-shade)`}
			/>
			<path d="M800 442 L934 704 Q870 712 812 716 Q802 580 800 442 Z" fill={`url(#${uid}-sail)`} />
			<g fill="none" stroke="#9a6a3a" stroke-width="1.2" opacity="0.7">
				<path d="M800 318 L1026 672 M800 382 L976 690 M800 442 L934 704" />
				<path d="M850 670 Q816 500 800 318 M832 692 Q808 540 800 382" />
			</g>
			<!-- pennants -->
			<g class="nus-sway" style="--t: 3.2s; --origin: 0% 50%">
				<path d="M794 292 C814 284 834 296 862 286 C846 296 826 298 794 300 Z" fill="#7a1f3d" />
			</g>
			<g class="nus-sway" style="--t: 3.6s; --origin: 0% 50%">
				<path d="M644 324 C660 318 676 328 698 320 C686 328 670 330 644 330 Z" fill="#d4a94f" />
			</g>
			<!-- quarter rudder behind the hull -->
			<path d="M518 688 L532 688 L560 854 L540 862 Z" fill="#2a1510" />
			<!-- hull: high overhanging stern, deep belly, raked stem -->
			<path d={HULL} fill={`url(#${uid}-hull)`} />
			<g clip-path={`url(#${uid}-hull-clip)`} fill="none">
				<path d={sheer(9)} stroke="#ecd7ae" stroke-width="9" />
				<path d={sheer(22)} stroke="#7a1f3d" stroke-width="11" />
				<path
					d={sheer(22)}
					stroke="#f2c46a"
					stroke-width="3"
					stroke-dasharray="0 10"
					stroke-linecap="round"
				/>
				<path d={sheer(29)} stroke="#2d6a4f" stroke-width="3" />
				{#each [42, 56, 70, 84, 98, 112] as dy (dy)}
					<path d={sheer(dy)} stroke="#1c0d09" stroke-width="1.2" opacity="0.55" />
				{/each}
				<path d="M514 750 L494 672" stroke="#f2b44c" stroke-width="2" opacity="0.6" />
			</g>
			<!-- bulwark rail with its posts -->
			<path d={sheer(-5)} fill="none" stroke="#3a2418" stroke-width="9" stroke-dasharray="1.8 11" />
			<path d={sheer(-10)} fill="none" stroke="#5a3424" stroke-width="2.6" />
			<path d={sheer(0)} fill="none" stroke="#f6c66a" stroke-width="2.4" />
			<!-- raised stern house -->
			<path d="M516 679 L516 656 L604 652 L604 715 C574 707 540 690 516 679 Z" fill="#3e1f16" />
			<path d="M508 656 L612 651" stroke="#f2b44c" stroke-width="3" stroke-linecap="round" />
			{#each [530, 552, 574] as x (x)}
				<rect {x} y="664" width="11" height="11" fill={`url(#${uid}-lamp)`} />
			{/each}
			<!-- stem head scroll -->
			<path
				d="M944 698 C952 684 964 684 966 694 C968 702 956 704 954 698"
				fill="none"
				stroke="#f2b44c"
				stroke-width="2.4"
			/>
		</g>
	</g>

	<!-- headland palms on the right and far-left framing palms -->
	<g class="nus-depth" style="--d: 0.4">
		<path
			d="M1180 900 C1200 820 1260 790 1330 780 C1380 774 1420 780 1460 790 L1460 900 Z"
			fill="#2a1a1a"
		/>
		<path
			d="M1200 840 C1240 800 1290 786 1340 782"
			fill="none"
			stroke="#f2b44c"
			stroke-width="1.4"
			opacity="0.5"
		/>
	</g>

	<!-- foreground swell riding over the hull -->
	<g class="nus-drift" style="--t: 14s">
		<path d={`${wave(822, 13, 92, 0)} L1520 920 L-80 920 Z`} fill={`url(#${uid}-front-sea)`} />
		<path d={wave(822, 13, 92, 0)} fill="none" stroke="#f2c46a" stroke-width="1.6" opacity="0.55" />
		<path
			d={wave(846, 9, 70, 30)}
			fill="none"
			stroke="#8fd0cf"
			stroke-width="1.2"
			stroke-dasharray="26 18"
			opacity="0.35"
		/>
	</g>
	<g class="nus-drift" style="--t: 18s">
		<path d={`${wave(866, 10, 120, 40)} L1520 920 L-80 920 Z`} fill="#0a3340" />
		<path
			d={wave(866, 10, 120, 40)}
			fill="none"
			stroke="#d4a94f"
			stroke-width="1.2"
			opacity="0.5"
		/>
	</g>

	<g class="nus-depth" style="--d: 0.55">
		{@render palmTree(palmsFront[0], '#0e2826', '#1d1412', 7)}
		{@render palmTree(palmsFront[1], '#0e2826', '#1d1412', 7.6)}
	</g>
</svg>
