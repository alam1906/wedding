<script lang="ts">
	// One leaf of a woven bilik bamboo screen in a lashed bamboo-pole frame: herringbone twill with a
	// stepped diamond (belah ketupat) of smoked strips in each panel and a zigzag border by the meeting
	// edge, so the closed pair forms a column of diamonds (drawn as the left leaf; inner edge on the right).
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const C = 14;
	const up = (col: number, row: number) => {
		const i = ((col % 8) + 8) % 8;
		return (i < 4 ? (i + row) % 4 : (7 - i + row) % 4) < 2;
	};
	const weave = Array.from({ length: 32 }, (_, n) => ({
		col: n % 8,
		row: Math.floor(n / 8)
	}));
	type Cell = { col: number; row: number };
	const diamond = (col: number, row: number): Cell[] => {
		const cells: Cell[] = [{ col, row }];
		for (const r of [3, 6, 9]) {
			for (let dx = -r; dx <= r; dx++) {
				const dy = r - Math.abs(dx);
				cells.push({ col: col + dx, row: row + dy });
				if (dy) cells.push({ col: col + dx, row: row - dy });
			}
		}
		return cells;
	};
	const zigzag: Cell[] = Array.from({ length: 60 }, (_, row) => {
		const step = row % 6;
		return { col: 44 + (step <= 3 ? step : 6 - step), row: row + 3 };
	}).filter((cell) => cell.row * C < 420 || cell.row * C > 474);
	const smoked = [...diamond(24, 16), ...diamond(24, 47), ...zigzag];
	const rails = [
		{ y: 0, h: 50 },
		{ y: 424, h: 48 },
		{ y: 852, h: 48 }
	];
</script>

{#snippet lashing(x: number, y: number, w: number, h: number)}
	<g transform={`translate(${x} ${y})`}>
		<rect width={w} height={h} rx="4" fill="#3b2a1a" />
		{#each Array.from({ length: Math.floor(h / 6) }, (_, i) => i) as i (i)}
			<path d={`M0 ${4 + i * 6} L${w} ${i * 6}`} stroke="#6d5230" stroke-width="2" />
		{/each}
	</g>
{/snippet}

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<pattern id={`${uid}-weave`} width={C * 8} height={C * 4} patternUnits="userSpaceOnUse">
			{#each weave as cell, n (n)}
				{#if up(cell.col, cell.row)}
					<rect x={cell.col * C} y={cell.row * C} width={C} height={C} fill="#e2c584" />
					<rect x={cell.col * C} y={cell.row * C} width="1.6" height={C} fill="#9b7535" />
					<rect x={cell.col * C + 5} y={cell.row * C} width="2" height={C} fill="#f1dca6" />
				{:else}
					<rect x={cell.col * C} y={cell.row * C} width={C} height={C} fill="#bf954a" />
					<rect x={cell.col * C} y={cell.row * C} width={C} height="1.6" fill="#86642a" />
					<rect x={cell.col * C} y={cell.row * C + 6} width={C} height="1.4" fill="#d3b06a" />
				{/if}
			{/each}
		</pattern>
		<linearGradient id={`${uid}-pole-v`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#6e5222" />
			<stop offset="0.3" stop-color="#e2c47c" />
			<stop offset="0.55" stop-color="#c9a35a" />
			<stop offset="1" stop-color="#6e5222" />
		</linearGradient>
		<linearGradient id={`${uid}-pole-h`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#6e5222" />
			<stop offset="0.3" stop-color="#e2c47c" />
			<stop offset="0.55" stop-color="#c9a35a" />
			<stop offset="1" stop-color="#6e5222" />
		</linearGradient>
		<linearGradient id={`${uid}-drop-h`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#2a1d0c" stop-opacity="0.45" />
			<stop offset="1" stop-color="#2a1d0c" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-drop-v`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#2a1d0c" stop-opacity="0.45" />
			<stop offset="1" stop-color="#2a1d0c" stop-opacity="0" />
		</linearGradient>
		<linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#1f3a26" stop-opacity="0.35" />
			<stop offset="0.5" stop-color="#1f3a26" stop-opacity="0" />
			<stop offset="1" stop-color="#1f3a26" stop-opacity="0.12" />
		</linearGradient>
	</defs>

	<rect width="720" height="900" fill={`url(#${uid}-weave)`} />
	<g>
		{#each smoked as cell, n (n)}
			<rect
				x={cell.col * C}
				y={cell.row * C}
				width={C}
				height={C}
				fill={up(cell.col, cell.row) ? '#5e4220' : '#4a3318'}
			/>
			{#if up(cell.col, cell.row)}
				<rect x={cell.col * C + 5} y={cell.row * C} width="2" height={C} fill="#7a5a2e" />
			{/if}
		{/each}
	</g>
	<rect width="720" height="900" fill={`url(#${uid}-shade)`} />

	<!-- bamboo poles, casting a soft shadow on the weave -->
	{#each rails as rail (rail.y)}
		<rect x="0" y={rail.y + rail.h} width="720" height="14" fill={`url(#${uid}-drop-h)`} />
	{/each}
	<rect x="50" y="0" width="14" height="900" fill={`url(#${uid}-drop-v)`} />
	<rect
		x="656"
		y="0"
		width="14"
		height="900"
		fill={`url(#${uid}-drop-v)`}
		transform="rotate(180 663 450)"
	/>
	{#each rails as rail (rail.y)}
		<rect x="0" y={rail.y} width="720" height={rail.h} fill={`url(#${uid}-pole-h)`} />
		<g stroke="#5a421a" stroke-width="2.4">
			{#each [150, 330, 520] as x (x)}
				<path d={`M${x + (rail.y % 40)} ${rail.y + 2} V${rail.y + rail.h - 2}`} />
			{/each}
		</g>
		<g stroke="#f4e2b0" stroke-width="1.2">
			{#each [150, 330, 520] as x (x)}
				<path d={`M${x + (rail.y % 40) + 3} ${rail.y + 4} V${rail.y + rail.h - 4}`} />
			{/each}
		</g>
	{/each}
	{#each [0, 670] as x (x)}
		<rect {x} y="0" width="50" height="900" fill={`url(#${uid}-pole-v)`} />
		<g stroke="#5a421a" stroke-width="2.4">
			{#each [230, 640] as y (y)}
				<path d={`M${x + 2} ${y + x / 10} H${x + 48}`} />
			{/each}
		</g>
		<g stroke="#f4e2b0" stroke-width="1.2">
			{#each [230, 640] as y (y)}
				<path d={`M${x + 4} ${y + x / 10 + 3} H${x + 46}`} />
			{/each}
		</g>
		{#each rails as rail (rail.y)}
			{@render lashing(x - 4, rail.y + rail.h / 2 - 22, 58, 44)}
		{/each}
	{/each}

	<!-- rattan ring pull near the meeting edge -->
	<g transform="translate(626 448)" fill="none">
		<circle r="24" stroke="#3b2a1a" stroke-width="9" />
		<circle r="24" stroke="#d8b25a" stroke-width="5" />
		<circle r="24" stroke="#8a6424" stroke-width="5" stroke-dasharray="2 5" />
	</g>
	<rect x="710" y="0" width="10" height="900" fill="#3b2a1a" opacity="0.5" />
</svg>
