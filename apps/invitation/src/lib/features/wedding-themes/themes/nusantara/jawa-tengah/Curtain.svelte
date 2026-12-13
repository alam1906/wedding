<script lang="ts">
	import { KAYON } from './kayon.js';
	// One leaf of a carved teak gebyok door (drawn as the left leaf; inner edge on the right).
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const grain = Array.from({ length: 26 }, (_, i) => 30 + i * 26 + ((i * 7) % 9));
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#3a200e" />
			<stop offset="0.6" stop-color="#5b3517" />
			<stop offset="1" stop-color="#6b4020" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f3d991" />
			<stop offset="1" stop-color="#a87632" />
		</linearGradient>
		<filter id={`${uid}-carve`} x="-5%" y="-5%" width="110%" height="110%">
			<feDropShadow dx="1.5" dy="2" stdDeviation="0.8" flood-color="#1a0c04" flood-opacity="0.9" />
		</filter>
	</defs>
	<rect width="720" height="900" fill={`url(#${uid}-wood)`} />
	<g stroke="#2a1608" stroke-width="1.2" opacity="0.35" fill="none">
		{#each grain as x, i (i)}
			<path d={`M${x} 0 C${x + 8} 220 ${x - 10} 480 ${x + 6} 900`} />
		{/each}
	</g>

	<g fill="none" stroke={`url(#${uid}-gold)`} filter={`url(#${uid}-carve)`}>
		<rect x="70" y="50" width="600" height="800" stroke-width="5" />
		<rect x="92" y="72" width="556" height="756" stroke-width="1.6" />
		<!-- top arch panel -->
		<path
			d="M120 250 L120 160 C120 110 250 96 370 96 C490 96 620 110 620 160 L620 250 Z"
			stroke-width="2.4"
		/>
		<path
			d="M370 118 C390 150 400 190 404 236 M370 118 C350 150 340 190 336 236 M260 236 C270 190 300 166 336 160 M480 236 C470 190 440 166 404 160"
			stroke-width="2"
		/>
		<!-- central relief panel: a large gunungan among lung-lungan -->
		<rect x="120" y="280" width="500" height="380" stroke-width="2.4" />
		<path d={KAYON} transform="translate(370 646) scale(0.66)" stroke-width="3" />
		<path
			d={KAYON}
			transform="translate(370 640) scale(0.6)"
			stroke-width="4"
			stroke-dasharray="0 12"
			stroke-linecap="round"
		/>
		<path
			d="M370 600 L370 360 M370 470 C400 450 420 456 430 430 M370 470 C340 450 320 456 310 430 M370 520 C404 500 430 506 444 478 M370 520 C336 500 310 506 296 478 M370 420 C392 404 404 410 410 390 M370 420 C348 404 336 410 330 390"
			stroke-width="2.4"
		/>
		<path d="M336 640 L336 584 L370 558 L404 584 L404 640" stroke-width="2.4" />
		<path d="M150 640 C150 560 200 520 230 470 C200 500 170 470 190 440" stroke-width="2" />
		<path d="M590 640 C590 560 540 520 510 470 C540 500 570 470 550 440" stroke-width="2" />
		<path d="M150 300 C190 330 210 380 200 420 C230 390 240 350 220 310" stroke-width="2" />
		<path d="M590 300 C550 330 530 380 540 420 C510 390 500 350 520 310" stroke-width="2" />
		<!-- kawung panel -->
		<rect x="120" y="690" width="500" height="130" stroke-width="2.4" />
	</g>
	<g fill="none" stroke={`url(#${uid}-gold)`} stroke-width="1.8" opacity="0.9">
		{#each [0, 1, 2, 3, 4, 5, 6] as col (col)}
			{#each [0, 1] as row (row)}
				<g transform={`translate(${160 + col * 70} ${725 + row * 60})`}>
					<ellipse cx="0" cy="-14" rx="9" ry="13" />
					<ellipse cx="0" cy="14" rx="9" ry="13" />
					<ellipse cx="-14" cy="0" rx="13" ry="9" />
					<ellipse cx="14" cy="0" rx="13" ry="9" />
				</g>
			{/each}
		{/each}
	</g>
	<!-- inner edge moulding and ring handle -->
	<rect x="690" y="0" width="30" height="900" fill="#2a1608" />
	<rect x="694" y="0" width="5" height="900" fill={`url(#${uid}-gold)`} />
	<g transform="translate(650 470)" fill="none" stroke={`url(#${uid}-gold)`}>
		<circle r="16" stroke-width="6" />
		<circle cy="-26" r="7" fill="#c9a04e" />
		<circle cy="30" r="22" stroke-width="5" />
	</g>
</svg>
