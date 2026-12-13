<script lang="ts">
	// One leaf of a sasirangan cloth curtain hanging from a carved Banjar valance (drawn as the left
	// leaf; inner edge on the right). Dyed columns of gigi haruan and ombak with soft bled edges.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	// Dyed columns: green ones carry gigi haruan (fish teeth), gold ones the ombak (wave).
	const columns = [
		{ x: 30, w: 112, dye: 'green' },
		{ x: 196, w: 108, dye: 'gold' },
		{ x: 360, w: 112, dye: 'green' },
		{ x: 526, w: 108, dye: 'gold' }
	];
	const rows = Array.from({ length: 33 }, (_, i) => 112 + i * 24);
	// Interlocking teeth: one row points right, the other left, offset by half a tooth.
	const teeth = (cx: number, offset: number, dir: 1 | -1) =>
		rows
			.map((y) => {
				const base = cx - dir * 26;
				return `M${base} ${y + offset} L${cx + dir * 10} ${y + offset + 12} L${base} ${y + offset + 24} Z`;
			})
			.join(' ');
	const toothEdge = (cx: number) =>
		rows.map((y, i) => `${i ? 'L' : 'M'}${cx - 8} ${y} L${cx + 8} ${y + 12}`).join(' ');
	const wave = (cx: number, amp: number) =>
		Array.from({ length: 14 }, (_, i) => {
			const y = 110 + i * 56;
			return `${i ? '' : `M${cx} ${y}`} C${cx - amp} ${y + 14} ${cx - amp} ${y + 42} ${cx} ${y + 56}`;
		}).join(' ');
	const rosettes = [168, 334, 498, 664].flatMap((x, c) =>
		Array.from({ length: 13 }, (_, i) => ({ x, y: 150 + i * 56 + (c % 2) * 28 }))
	);
	const units = [60, 180, 300, 420, 540, 660];
	const scallops = Array.from({ length: 12 }, (_, i) => i * 60);
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-green`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#1f6b4a" stop-opacity="0" />
			<stop offset="0.2" stop-color="#1f6b4a" />
			<stop offset="0.8" stop-color="#1f6b4a" />
			<stop offset="1" stop-color="#1f6b4a" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#e2b007" stop-opacity="0" />
			<stop offset="0.2" stop-color="#e2b007" />
			<stop offset="0.8" stop-color="#e9bd22" />
			<stop offset="1" stop-color="#e2b007" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-fold`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#000" stop-opacity="0.22" />
			<stop offset="0.3" stop-color="#000" stop-opacity="0" />
			<stop offset="0.55" stop-color="#fff" stop-opacity="0.1" />
			<stop offset="0.8" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.22" />
		</linearGradient>
		<pattern id={`${uid}-folds`} width="120" height="900" patternUnits="userSpaceOnUse">
			<rect width="120" height="900" fill={`url(#${uid}-fold)`} />
		</pattern>
		<linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#7d5030" />
			<stop offset="1" stop-color="#55331a" />
		</linearGradient>
		<linearGradient id={`${uid}-brass`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f7dc7a" />
			<stop offset="1" stop-color="#b98606" />
		</linearGradient>
	</defs>

	<!-- the sasirangan cloth -->
	<rect y="100" width="720" height="800" fill="#5c255c" />
	{#each columns as col (col.x)}
		{@const cx = col.x + col.w / 2}
		<rect x={col.x} y="100" width={col.w} height="800" fill={`url(#${uid}-${col.dye})`} />
		{#if col.dye === 'green'}
			<path
				d={teeth(cx, 0, 1)}
				fill="#e2b007"
				opacity="0.28"
				transform="scale(1.04 1) translate(-2 0)"
			/>
			<path d={teeth(cx, 0, 1)} fill="#e9bd22" />
			<path d={teeth(cx, 12, -1)} fill="#f3d36a" />
			<path
				d={toothEdge(cx)}
				fill="none"
				stroke="#fff6e0"
				stroke-width="2"
				stroke-dasharray="0.1 6"
				stroke-linecap="round"
			/>
		{:else}
			{#each [-20, 20] as dx (dx)}
				<path d={wave(cx + dx, 14)} fill="none" stroke="#6b2d6b" stroke-width="12" opacity="0.25" />
				<path d={wave(cx + dx, 14)} fill="none" stroke="#6b2d6b" stroke-width="4.5" />
				<path
					d={wave(cx + dx + 8, 14)}
					fill="none"
					stroke="#fff6e0"
					stroke-width="1.8"
					stroke-dasharray="0.1 6"
					stroke-linecap="round"
				/>
			{/each}
		{/if}
	{/each}
	<g>
		{#each rosettes as r, i (i)}
			<circle cx={r.x} cy={r.y} r="11" fill="#e2b007" opacity="0.18" />
			<circle cx={r.x} cy={r.y} r="7" fill="none" stroke="#e2b007" stroke-width="2.4" />
			<circle cx={r.x} cy={r.y} r="2.4" fill="#f3d36a" />
			<circle
				cx={r.x}
				cy={r.y}
				r="10.5"
				fill="none"
				stroke="#fff6e0"
				stroke-width="1.4"
				stroke-dasharray="0.1 4.4"
				stroke-linecap="round"
			/>
		{/each}
	</g>
	<rect y="100" width="720" height="800" fill={`url(#${uid}-folds)`} />
	<!-- hem along the inner edge and the foot -->
	<rect x="684" y="100" width="36" height="800" fill="#e2b007" />
	<path
		d="M696 100 V900"
		stroke="#6b2d6b"
		stroke-width="2"
		stroke-dasharray="0.1 8"
		stroke-linecap="round"
	/>
	<path
		d="M708 100 V900"
		stroke="#6b2d6b"
		stroke-width="2"
		stroke-dasharray="0.1 8"
		stroke-linecap="round"
	/>
	<rect y="862" width="720" height="38" fill="#e2b007" />
	<path
		d="M0 874 H720"
		stroke="#6b2d6b"
		stroke-width="2"
		stroke-dasharray="0.1 8"
		stroke-linecap="round"
	/>
	<path d="M0 888 H720" stroke="#1f6b4a" stroke-width="3" />

	<!-- carved wooden valance with a brass-gilt floral scroll -->
	<rect width="720" height="36" fill="#3e2614" />
	<path d="M0 36 H720" stroke="#e2b007" stroke-width="3" />
	<path
		d={`M0 36 V132 ${scallops.map((x) => `Q${x + 30} 168 ${x + 60} 132`).join(' ')} V36 Z`}
		fill={`url(#${uid}-wood)`}
	/>
	<path
		d={`M0 132 ${scallops.map((x) => `Q${x + 30} 168 ${x + 60} 132`).join(' ')}`}
		fill="none"
		stroke="#e2b007"
		stroke-width="3"
	/>
	<path d="M0 50 H720 M0 118 H720" stroke="#e2b007" stroke-width="1.4" opacity="0.8" />
	{#each units as x (x)}
		<g transform={`translate(${x} 84)`}>
			<g fill="none" stroke={`url(#${uid}-brass)`} stroke-width="3" stroke-linecap="round">
				<path d="M-14 4 C-26 18 -46 16 -50 2 C-52 -8 -42 -14 -36 -8" />
				<path d="M14 4 C26 18 46 16 50 2 C52 -8 42 -14 36 -8" />
				<path d="M-14 -6 C-24 -22 -40 -26 -52 -20" />
				<path d="M14 -6 C24 -22 40 -26 52 -20" />
			</g>
			<g fill={`url(#${uid}-brass)`}>
				{#each [0, 60, 120, 180, 240, 300] as a (a)}
					<path d="M0 -2 C5 -4 6 -12 0 -15 C-6 -12 -5 -4 0 -2 Z" transform={`rotate(${a})`} />
				{/each}
			</g>
			<circle r="4.6" fill="#6b2d6b" stroke="#e2b007" stroke-width="1.4" />
		</g>
	{/each}
	{#each scallops as x (x)}
		<path d={`M${x + 30} 150 v10`} stroke="#e2b007" stroke-width="1.6" />
		<path d={`M${x + 30} 158 c5 6 5 12 0 16 c-5 -4 -5 -10 0 -16 Z`} fill={`url(#${uid}-brass)`} />
	{/each}
</svg>
