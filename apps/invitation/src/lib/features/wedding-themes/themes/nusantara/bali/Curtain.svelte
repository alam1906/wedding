<script lang="ts">
	import { PETAL, PETAL_ANGLES } from './kamboja.js';
	// One leaf of a Balinese kori door: deep red lacquer, carved panels gilded in prada.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();

	type Box = { x: number; y: number; w: number; h: number };
	const panels: Box[] = [
		{ x: 84, y: 84, w: 562, h: 150 },
		{ x: 84, y: 266, w: 562, h: 368 },
		{ x: 84, y: 666, w: 562, h: 156 }
	];
	const corners = panels.flatMap((p) => [
		[p.x, p.y],
		[p.x + p.w, p.y],
		[p.x, p.y + p.h],
		[p.x + p.w, p.y + p.h]
	]);
	const grain = Array.from({ length: 22 }, (_, i) => 24 + i * 31 + ((i * 7) % 11));
	const studs = Array.from({ length: 16 }, (_, i) => 66 + i * 52);
	const quadrants = ['scale(1 1)', 'scale(-1 1)', 'scale(1 -1)', 'scale(-1 -1)'];
	const lotus = [0, 45, 90, 135, 180, 225, 270, 315];
	const vines = [
		'M46 -12 C96 -14 146 -36 172 -76 C190 -104 172 -134 146 -132 C124 -130 118 -108 132 -100 C142 -94 152 -104 146 -112',
		'M112 -26 C150 -14 196 -24 214 -54 C224 -72 212 -88 198 -84 C188 -80 192 -68 200 -70',
		'M70 -18 C72 -60 54 -96 26 -122 C14 -132 2 -126 6 -116 C9 -108 19 -111 17 -118',
		'M200 -110 C214 -122 231 -115 233 -101 C234 -92 226 -88 221 -93',
		'M32 -42 C20 -54 7 -52 5 -42 C3 -33 11 -29 15 -35'
	];
	const leaves =
		'M96 -22 C104 -40 122 -48 138 -44 C124 -38 110 -30 102 -18 Z M150 -42 C156 -58 170 -64 184 -60 C172 -56 162 -48 156 -38 Z M48 -40 C44 -58 52 -74 66 -80 C62 -66 60 -54 58 -42 Z M176 -110 C182 -124 196 -130 208 -126 C198 -120 188 -114 182 -104 Z M200 -36 C212 -30 222 -18 222 -6 C214 -14 206 -22 196 -28 Z M30 -96 C22 -104 20 -116 26 -126 C30 -116 34 -108 38 -100 Z M118 -60 C124 -76 140 -84 156 -80 C144 -74 134 -66 128 -56 Z M186 -84 C200 -92 214 -90 222 -80 C210 -80 200 -76 192 -70 Z M60 -100 C56 -114 62 -126 74 -130 C70 -120 68 -112 68 -102 Z M128 -126 C120 -138 108 -142 96 -138 C106 -134 114 -128 120 -118 Z M234 -40 C240 -56 238 -70 230 -78 C230 -66 228 -54 224 -44 Z M20 -64 C10 -70 4 -82 8 -92 C12 -84 18 -76 26 -70 Z';
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-lacquer`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#4a0a0a" />
			<stop offset="0.5" stop-color="#781414" />
			<stop offset="1" stop-color="#8e1b1b" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f6df98" />
			<stop offset="0.55" stop-color="#d7b04a" />
			<stop offset="1" stop-color="#a87e26" />
		</linearGradient>
		<filter id={`${uid}-carve`} x="-5%" y="-5%" width="110%" height="110%">
			<feDropShadow dx="1.6" dy="2.4" stdDeviation="1" flood-color="#2a0404" flood-opacity="0.85" />
		</filter>
		<pattern
			id={`${uid}-masmasan`}
			x="102"
			y="684"
			width="44"
			height="44"
			patternUnits="userSpaceOnUse"
		>
			<path d="M0 22 L22 0 L44 22 L22 44 Z" fill="none" stroke="#d7b04a" stroke-width="1.6" />
			<g fill="#e8c768">
				<circle cx="22" cy="0" r="3.4" />
				<circle cx="22" cy="44" r="3.4" />
				<circle cx="0" cy="22" r="3.4" />
				<circle cx="44" cy="22" r="3.4" />
				<path d="M22 13 C25 18 25 18 22 22 C19 18 19 18 22 13 Z" />
				<path d="M22 31 C25 26 25 26 22 22 C19 26 19 26 22 31 Z" />
				<path d="M13 22 C18 19 18 19 22 22 C18 25 18 25 13 22 Z" />
				<path d="M31 22 C26 19 26 19 22 22 C26 25 26 25 31 22 Z" />
			</g>
		</pattern>
	</defs>

	<rect width="720" height="900" fill={`url(#${uid}-lacquer)`} />
	<g stroke="#2e0505" stroke-width="1.1" opacity="0.28" fill="none">
		{#each grain as x, i (i)}
			<path d={`M${x} 0 C${x + 6} 240 ${x - 8} 520 ${x + 4} 900`} />
		{/each}
	</g>

	<!-- panel fields and sculpted frames -->
	<g fill="#3e0606" opacity="0.38">
		{#each panels as p, i (i)}
			<rect x={p.x + 10} y={p.y + 10} width={p.w - 20} height={p.h - 20} />
		{/each}
	</g>
	<g filter={`url(#${uid}-carve)`}>
		<path d="M720 28 H28 V872 H720" fill="none" stroke={`url(#${uid}-gold)`} stroke-width="7" />
		<path d="M720 46 H46 V854 H720" fill="none" stroke="#d7b04a" stroke-width="1.6" />
		<g fill="none" stroke={`url(#${uid}-gold)`}>
			{#each panels as p, i (i)}
				<rect x={p.x} y={p.y} width={p.w} height={p.h} stroke-width="4" />
				<rect x={p.x + 10} y={p.y + 10} width={p.w - 20} height={p.h - 20} stroke-width="1.5" />
				<rect
					x={p.x + 5}
					y={p.y + 5}
					width={p.w - 10}
					height={p.h - 10}
					stroke="#ecca6c"
					stroke-width="3.6"
					stroke-dasharray="0.1 9"
					stroke-linecap="round"
				/>
			{/each}
		</g>
		<g fill={`url(#${uid}-gold)`}>
			{#each corners as [x, y], i (i)}
				<circle cx={x} cy={y} r="10" />
				<circle cx={x} cy={y} r="4" fill="#7a1212" />
			{/each}
		</g>

		<!-- top frieze: running patra punggel -->
		<g fill="none" stroke={`url(#${uid}-gold)`} stroke-linecap="round">
			{#each [0, 1, 2, 3, 4] as k (k)}
				<g transform={`translate(${100 + k * 106} 159)`}>
					<path d="M0 0 C18 -24 35 -24 53 0 C71 24 88 24 106 0" stroke-width="4" />
					{#each [0, 180] as turn (turn)}
						<path
							d="M20 -14 C14 -32 27 -44 41 -42 C55 -40 57 -23 46 -21 C38 -19 36 -29 43 -30"
							stroke-width="3.6"
							transform={`rotate(${turn} 53 0)`}
						/>
					{/each}
				</g>
			{/each}
		</g>
		<g fill={`url(#${uid}-gold)`}>
			{#each [0, 1, 2, 3, 4] as k (k)}
				<g transform={`translate(${100 + k * 106} 159)`}>
					{#each [0, 180] as turn (turn)}
						<path
							d="M42 -14 C52 -24 64 -26 72 -20 C64 -18 56 -14 50 -6 Z M4 -8 C0 -18 2 -28 8 -34 C9 -24 10 -16 10 -8 Z"
							transform={`rotate(${turn} 53 0)`}
						/>
					{/each}
					<circle cx="53" cy="-32" r="3.6" />
				</g>
			{/each}
		</g>

		<!-- great panel: lotus among four sweeping patra -->
		<g transform="translate(365 450)">
			<ellipse rx="240" ry="160" fill="none" stroke="#d7b04a" stroke-width="2" opacity="0.7" />
			{#each quadrants as q (q)}
				<g transform={q}>
					<g fill="none" stroke={`url(#${uid}-gold)`} stroke-linecap="round">
						<path d={vines[0]} stroke-width="7" />
						<path d={vines[1]} stroke-width="5" />
						<path d={vines[2]} stroke-width="5" />
						<path d={vines[3]} stroke-width="3.6" />
						<path d={vines[4]} stroke-width="3.6" />
					</g>
					<path d={leaves} fill={`url(#${uid}-gold)`} />
					<g fill="#efd283">
						<circle cx="160" cy="-16" r="4.5" />
						<circle cx="94" cy="-100" r="4" />
						<circle cx="228" cy="-96" r="3.5" />
					</g>
				</g>
			{/each}
			{#each lotus as a (a)}
				<path
					d="M0 -14 C11 -26 11 -46 0 -62 C-11 -46 -11 -26 0 -14 Z"
					transform={`rotate(${a})`}
					fill={`url(#${uid}-gold)`}
				/>
				<path d="M0 -22 L0 -50" transform={`rotate(${a})`} stroke="#7a1212" stroke-width="2" />
			{/each}
			<circle r="22" fill="#7a1212" stroke="#f0d283" stroke-width="3" />
			{#each PETAL_ANGLES as a (a)}
				<path d={PETAL} transform={`rotate(${a}) scale(0.78)`} fill="#f4dc90" />
			{/each}
			<circle r="4" fill="#a87e26" />
		</g>

		<!-- lower panel: mas-masan lattice -->
		<rect x="102" y="684" width="526" height="120" fill={`url(#${uid}-masmasan)`} />

		<!-- seam rail with gold studs and a kamboja boss -->
		<rect x="676" width="44" height="900" fill="#430909" />
		<rect x="682" width="6" height="900" fill={`url(#${uid}-gold)`} />
		<g fill={`url(#${uid}-gold)`}>
			{#each studs as y (y)}
				{#if Math.abs(y - 450) > 60}<circle cx="704" cy={y} r="5.5" />{/if}
			{/each}
		</g>
		<path
			d="M704 370 C718 392 718 508 704 530 C690 508 690 392 704 370 Z"
			fill={`url(#${uid}-gold)`}
		/>
		<g transform="translate(704 450) scale(0.62)">
			{#each PETAL_ANGLES as a (a)}
				<path d={PETAL} transform={`rotate(${a})`} fill="#fff4d6" stroke="#a87e26" />
			{/each}
			<circle r="4" fill="#e8a92a" />
		</g>
	</g>
</svg>
