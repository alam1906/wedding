<svelte:options namespace="svg" />

<script lang="ts" module>
	import { boat, house, mountain, pine, seeded, tree, wave } from './peta-art.js';

	/** The island of the couple, 900 × 800 user units (3 × 2 fold panels of 300 × 400). */
	const LAND =
		'M170 110 C240 70 310 120 390 92 C460 68 520 96 560 132 C600 168 650 150 676 188 C700 224 672 268 708 300 C744 332 800 330 812 384 C826 440 786 482 800 536 C814 592 768 652 706 664 C646 676 612 706 540 700 C470 694 440 660 376 668 C312 676 262 704 206 672 C154 642 176 590 140 548 C106 508 100 452 134 408 C168 364 120 318 128 262 C136 206 118 146 170 110 Z';
	const LAKE =
		'M468 392 C466 360 518 348 552 364 C586 380 592 420 562 438 C532 454 470 428 468 392 Z';
	const ISLET = 'M96 236 C96 220 120 214 132 226 C142 236 132 254 116 254 C104 254 96 246 96 236 Z';
	const RIVER =
		'M462 282 C470 310 500 322 498 356 M550 440 C562 482 610 500 600 560 C592 610 630 650 606 700';
	const ROUTE =
		'M214 306 C262 340 248 400 300 410 C352 420 382 380 430 408 C470 432 440 480 484 500 C532 522 562 478 612 498 C660 518 662 566 706 562';

	const MOUNTAINS = [
		{ x: 352, y: 238, w: 88, h: 78 },
		{ x: 300, y: 252, w: 70, h: 54 },
		{ x: 452, y: 236, w: 66, h: 56 },
		{ x: 406, y: 250, w: 74, h: 62 },
		{ x: 330, y: 292, w: 52, h: 34 },
		{ x: 432, y: 290, w: 58, h: 38 },
		{ x: 600, y: 260, w: 46, h: 34 },
		{ x: 632, y: 272, w: 40, h: 26 }
	].map((m) => mountain(m.x, m.y, m.w, m.h));

	const random = seeded(12);
	const TREES = Array.from({ length: 22 }, (_, index) => {
		const col = index % 6;
		const row = Math.floor(index / 6);
		const x = 214 + col * 22 + (row % 2) * 11 + (random() - 0.5) * 8;
		const y = 494 + row * 24 + (random() - 0.5) * 6;
		return index % 3 === 0 ? { pine: pine(x, y + 6, 20) } : { round: tree(x, y, 15) };
	});
	const GROVE = [
		tree(660, 470, 14),
		tree(680, 486, 12),
		tree(642, 492, 13),
		tree(236, 220, 13),
		tree(256, 234, 11),
		tree(560, 610, 12)
	];
	const WAVES = [
		[60, 120, 14],
		[90, 170, 12],
		[44, 330, 14],
		[70, 420, 12],
		[40, 520, 14],
		[86, 600, 12],
		[250, 46, 14],
		[620, 70, 12],
		[700, 40, 14],
		[860, 300, 12],
		[850, 460, 14],
		[870, 640, 12],
		[740, 730, 14],
		[300, 740, 14],
		[150, 760, 12],
		[440, 764, 12],
		[620, 756, 12]
	].map(([x, y, s]) => wave(x, y, s));
	const HOME_A = house(204, 300, 26);
	const HOME_B = house(716, 558, 26);
	const BOAT_A = boat(92, 690, 52);
	const BOAT_B = boat(520, 54, 40);
	const PINS = [
		{ x: 300, y: 410, n: 1 },
		{ x: 484, y: 500, n: 2 },
		{ x: 612, y: 498, n: 3 }
	];
	const TICKS = Array.from({ length: 36 }, (_, index) => {
		const a = (index * Math.PI) / 18;
		const inner = index % 9 === 0 ? 40 : index % 3 === 0 ? 46 : 49;
		return `M${(Math.sin(a) * inner).toFixed(1)} ${(-Math.cos(a) * inner).toFixed(1)} L${(Math.sin(a) * 52).toFixed(1)} ${(-Math.cos(a) * 52).toFixed(1)}`;
	}).join(' ');
</script>

<script lang="ts">
	let { groom, bride, uid }: { groom: string; bride: string; uid: string } = $props();
</script>

<g class="peta-mapart" font-family="'Peta Fell', 'IM Fell English', Georgia, serif">
	<!-- sea (paper washed with teal) -->
	<rect width="900" height="800" fill="#dcd9c4" />
	<g stroke="#2f6f7e" stroke-opacity="0.13" stroke-width="1" fill="none">
		<path d="M150 0V800M300 0V800M450 0V800M600 0V800M750 0V800" />
		<path d="M0 160H900M0 320H900M0 480H900M0 640H900" />
	</g>
	<!-- water-lining: concentric coastal ripples -->
	{#each [46, 32, 18] as width, index (width)}
		<path
			d={LAND}
			fill="none"
			stroke="#9fb7b2"
			stroke-width={width}
			stroke-linejoin="round"
			opacity={0.9 - index * 0.1}
		/>
		<path d={LAND} fill="none" stroke="#dcd9c4" stroke-width={width - 3} stroke-linejoin="round" />
	{/each}
	<path d={ISLET} fill="none" stroke="#9fb7b2" stroke-width="16" />
	<path d={ISLET} fill="none" stroke="#dcd9c4" stroke-width="13" />
	<path d={ISLET} fill="#efe5cc" stroke="#2b3a40" stroke-width="1.6" />
	<!-- land -->
	<path d={LAND} fill="#efe5cc" stroke="#2b3a40" stroke-width="2.4" stroke-linejoin="round" />
	<path
		d={LAND}
		fill="none"
		stroke="#8a6a45"
		stroke-opacity="0.35"
		stroke-width="7"
		stroke-dasharray="1 5"
		transform="translate(450 400) scale(0.975) translate(-450 -400)"
	/>
	<!-- lake -->
	<path d={LAKE} fill="none" stroke="#9fb7b2" stroke-width="14" />
	<path d={LAKE} fill="none" stroke="#dcd9c4" stroke-width="11" />
	<path d={LAKE} fill="#dcd9c4" stroke="#2f6f7e" stroke-width="1.6" />
	<path d={RIVER} fill="none" stroke="#2f6f7e" stroke-width="2.2" stroke-linecap="round" />

	<!-- relief -->
	<g
		fill="#efe5cc"
		stroke="#2b3a40"
		stroke-width="1.6"
		stroke-linecap="round"
		stroke-linejoin="round"
	>
		{#each MOUNTAINS as peak, index (index)}
			<path d={peak.outline + ' Z'} stroke="none" />
			<path d={peak.outline} fill="none" />
			<path d={peak.hatch} fill="none" stroke-width="1" stroke="#5a4a36" />
		{/each}
	</g>
	<g stroke="#2b3a40" stroke-width="1.2" stroke-linecap="round">
		{#each TREES as item, index (index)}
			{#if item.pine}
				<path d={item.pine.trunk} fill="none" />
				<path d={item.pine.crown} fill="#c9d0b4" />
			{:else if item.round}
				<path d={item.round.trunk} fill="none" />
				<path d={item.round.crown} fill="#c9d0b4" />
				<path d={item.round.shade} fill="none" stroke-width="0.9" />
			{/if}
		{/each}
		{#each GROVE as item, index (index)}
			<path d={item.trunk} fill="none" />
			<path d={item.crown} fill="#c9d0b4" />
		{/each}
	</g>
	<g fill="none" stroke="#2f6f7e" stroke-width="1.4" stroke-linecap="round" opacity="0.7">
		{#each WAVES as d, index (index)}<path {d} />{/each}
	</g>

	<!-- boats -->
	{#each [BOAT_A, BOAT_B] as vessel, index (index)}
		<g stroke="#2b3a40" stroke-width="1.3" stroke-linejoin="round">
			<path d={vessel.sails} fill="#faf4e6" />
			<path d={vessel.masts} fill="none" />
			<path d={vessel.hull} fill="#8a6a45" />
		</g>
	{/each}

	<!-- the route between the two homes -->
	<path
		d={ROUTE}
		fill="none"
		stroke="#d9583b"
		stroke-width="3"
		stroke-dasharray="9 7"
		stroke-linecap="round"
	/>
	{#each [HOME_A, HOME_B] as home, index (index)}
		<g stroke="#2b3a40" stroke-width="1.5" stroke-linejoin="round">
			<path d={home.walls} fill="#faf4e6" />
			<path d={home.roof} fill="#d9583b" />
			<path d={home.door} fill="none" />
		</g>
	{/each}
	{#each PINS as pin (pin.n)}
		<g transform="translate({pin.x} {pin.y})">
			<path
				d="M0 0 C-4 -8 -11 -13 -11 -21 A11 11 0 1 1 11 -21 C11 -13 4 -8 0 0 Z"
				fill="#d9583b"
				stroke="#2b3a40"
				stroke-width="1.2"
			/>
			<text
				y="-17"
				text-anchor="middle"
				font-size="13"
				fill="#faf4e6"
				font-family="'Peta Fell', Georgia, serif">{pin.n}</text
			>
		</g>
	{/each}

	<!-- place names -->
	<g fill="#2b3a40" font-style="italic">
		<text x="204" y="326" text-anchor="middle" font-size="17">Rumah {groom}</text>
		<text x="716" y="584" text-anchor="middle" font-size="17">Rumah {bride}</text>
		<text x="378" y="322" text-anchor="middle" font-size="15" letter-spacing="2" fill="#5a4a36"
			>Bukit Kenangan</text
		>
		<text x="272" y="606" text-anchor="middle" font-size="15" letter-spacing="2" fill="#4c6148"
			>Hutan Sabar</text
		>
		<text x="520" y="470" text-anchor="middle" font-size="13" fill="#2f6f7e">Danau Tenang</text>
	</g>
	<defs>
		<path id="{uid}-sea-a" d="M150 40 C260 20 360 50 470 34" />
		<path id="{uid}-sea-b" d="M862 380 C870 470 868 560 852 640" />
		<path id="{uid}-sea-c" d="M40 470 C30 380 34 300 52 220" />
	</defs>
	<g fill="#2f6f7e" font-style="italic" letter-spacing="6" font-size="17">
		<text><textPath href="#{uid}-sea-a">LAUT RINDU</textPath></text>
		<text><textPath href="#{uid}-sea-b">SAMUDRA KASIH</textPath></text>
		<text><textPath href="#{uid}-sea-c">SELAT DOA</textPath></text>
	</g>

	<!-- compass rose -->
	<g transform="translate(800 150)" stroke="#2b3a40">
		<circle r="56" fill="#efe5cc" fill-opacity="0.6" stroke-width="1.2" />
		<circle r="52" fill="none" stroke-width="0.8" />
		<path d={TICKS} stroke-width="0.9" />
		{#each [0, 90, 180, 270] as angle (angle)}
			<g transform="rotate({angle})">
				<path d="M0 -48 L-8 -8 L0 0 Z" fill="#2b3a40" stroke-width="0.8" />
				<path d="M0 -48 L8 -8 L0 0 Z" fill="#faf4e6" stroke-width="0.8" />
			</g>
		{/each}
		{#each [45, 135, 225, 315] as angle (angle)}
			<g transform="rotate({angle})">
				<path d="M0 -30 L-5 -5 L0 0 Z" fill="#faf4e6" stroke-width="0.7" />
				<path d="M0 -30 L5 -5 L0 0 Z" fill="#2f6f7e" stroke-width="0.7" />
			</g>
		{/each}
		<circle r="4" fill="#d9583b" stroke-width="0.8" />
		<text y="-62" text-anchor="middle" font-size="16" fill="#d9583b" stroke="none">U</text>
	</g>

	<!-- cartouche -->
	<g transform="translate(450 724)">
		<path
			d="M-150 -34 H150 Q162 -34 162 -22 V22 Q162 34 150 34 H-150 Q-162 34 -162 22 V-22 Q-162 -34 -150 -34 Z"
			fill="#faf4e6"
			stroke="#2b3a40"
			stroke-width="1.6"
		/>
		<path d="M-144 -27 H144 V27 H-144 Z" fill="none" stroke="#2b3a40" stroke-width="0.7" />
		<path
			d="M-162 -6 C-184 -14 -190 8 -176 12 C-168 14 -166 4 -172 2 M162 -6 C184 -14 190 8 176 12 C168 14 166 4 172 2"
			fill="none"
			stroke="#2b3a40"
			stroke-width="1.3"
		/>
		<text y="-9" text-anchor="middle" font-size="11" letter-spacing="5" fill="#2f6f7e" stroke="none"
			>PETA PERJALANAN</text
		>
		<text y="18" text-anchor="middle" font-size="24" fill="#2b3a40" stroke="none"
			>{groom} <tspan fill="#d9583b" font-style="italic">&amp;</tspan> {bride}</text
		>
	</g>

	<!-- scale bar -->
	<g transform="translate(694 752)">
		<path d="M0 0H160V7H0Z" fill="#faf4e6" stroke="#2b3a40" stroke-width="1" />
		<path d="M0 0H40V7H0ZM80 0H120V7H80Z" fill="#2b3a40" />
		<text x="80" y="24" text-anchor="middle" font-size="11" font-style="italic" fill="#2b3a40"
			>Skala 1 : selamanya</text
		>
	</g>

	<!-- neatline with graduated border -->
	<rect x="8" y="8" width="884" height="784" fill="none" stroke="#2b3a40" stroke-width="1.4" />
	<rect
		x="13"
		y="13"
		width="874"
		height="774"
		fill="none"
		stroke="#2b3a40"
		stroke-width="5"
		stroke-dasharray="30 30"
	/>
	<rect x="18" y="18" width="864" height="764" fill="none" stroke="#2b3a40" stroke-width="0.8" />
</g>
