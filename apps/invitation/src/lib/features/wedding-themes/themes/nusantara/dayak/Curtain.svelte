<script lang="ts">
	import { HORNBILL_BILL, HORNBILL_CASQUE, HORNBILL_HEAD } from './hornbill.js';
	import { curl, spiral, DEG } from './motif.js';
	// Left half of a great painted talawang panel: when both leaves close, one shield with a central
	// boss, mirrored scrolls and twin hornbills facing outward. Inner edge (the seam) on the right.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const shield = 'M720 70 L430 196 L430 704 L720 830 Z';
	const shieldInset = 'M720 92 L450 210 L450 690 L720 808';
	// The upper half of the shield's painting; the lower half mirrors it.
	const scroll = curl([706, 372], 560, 300, 80, 1.45, 90 * DEG, 1, 0.5);
	const tipCurl = curl([594, 266], 650, 160, 30, 1.2, 180 * DEG, 1, 0.55);
	const hooks = [
		curl([492, 276], 476, 236, 15, 1.15, 0, -1, 0.5),
		curl([504, 350], 478, 376, 14, 1.15, 0, 1, 0.5)
	];
	const studs = [
		[486, 130],
		[640, 300],
		[470, 410],
		[600, 400]
	];
	const bossCurl = curl([720, 402], 690, 456, 24, 1.3, -90 * DEG, -1, 0.5);
	const spine = [140, 220, 300, 600, 680, 760];
	// A kalung paku vine climbing the outer panel.
	const stemX = (y: number) => 240 + Math.sin((y - 90) / 115) * 34;
	const vineCurls = [150, 262, 374, 526, 638, 750].map((y, i) => {
		const dir = i % 2 === 0 ? -1 : 1;
		const x = stemX(y);
		const cx = x + dir * 86;
		return {
			d: curl([x, y], cx, y - 34, 27, 1.25, 90 * DEG, dir === -1 ? 1 : -1, 0.5),
			cx,
			cy: y - 34
		};
	});
	const stem = Array.from({ length: 36 }, (_, i) => {
		const y = 90 + i * 20;
		return `${i ? 'L' : 'M'}${stemX(y).toFixed(1)} ${y}`;
	}).join(' ');
	const corner = spiral(112, 112, 44, 1.5, 135 * DEG, 1);
	const grain = Array.from({ length: 22 }, (_, i) => 20 + i * 32 + ((i * 7) % 11));
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#0c0908" />
			<stop offset="0.7" stop-color="#1b1310" />
			<stop offset="1" stop-color="#241a15" />
		</linearGradient>
		<linearGradient id={`${uid}-field`} x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#e9dcc6" />
			<stop offset="0.6" stop-color="#f4ecdf" />
			<stop offset="1" stop-color="#efe4d2" />
		</linearGradient>
		<linearGradient id={`${uid}-bill`} x1="1" y1="0" x2="0" y2="0">
			<stop offset="0" stop-color="#e2a21a" />
			<stop offset="1" stop-color="#f6dc86" />
		</linearGradient>
		<linearGradient id={`${uid}-casque`} x1="1" y1="1" x2="0" y2="0">
			<stop offset="0" stop-color="#B3261E" />
			<stop offset="0.55" stop-color="#df6a1c" />
			<stop offset="1" stop-color="#E8B41C" />
		</linearGradient>
		<clipPath id={`${uid}-shield`}><path d={shield} /></clipPath>
	</defs>

	<rect width="720" height="900" fill={`url(#${uid}-wood)`} />
	<g stroke="#000" stroke-width="1.4" opacity="0.4" fill="none">
		{#each grain as x, i (i)}
			<path d={`M${x} 0 C${x + 9} 260 ${x - 8} 560 ${x + 5} 900`} />
		{/each}
	</g>

	<!-- carved border with a row of beads -->
	<g fill="none">
		<path d="M720 34 L34 34 L34 866 L720 866" stroke="#E8B41C" stroke-width="4" />
		<path d="M720 54 L54 54 L54 846 L720 846" stroke="#E8B41C" stroke-width="1.6" />
		<path
			d="M720 44 L44 44 L44 856 L720 856"
			stroke="#F2EADF"
			stroke-width="5"
			stroke-dasharray="0 14"
			stroke-linecap="round"
		/>
		<path
			d="M720 44 L44 44 L44 856 L720 856"
			stroke="#B3261E"
			stroke-width="5"
			stroke-dasharray="0 14"
			stroke-dashoffset="7"
			stroke-linecap="round"
		/>
	</g>

	<!-- outer panel: corner spirals and a climbing fern vine -->
	<g fill="none" stroke="#E8B41C" stroke-linecap="round">
		<path d={corner} stroke-width="6" />
		<path d={corner} transform="translate(0 900) scale(1 -1)" stroke-width="6" />
		<path d={stem} stroke-width="7" />
		{#each vineCurls as vine, i (i)}
			<path d={vine.d} stroke-width="6" />
		{/each}
	</g>
	<g fill="#B3261E">
		{#each vineCurls as vine, i (i)}
			<circle cx={vine.cx} cy={vine.cy} r="6" />
		{/each}
		<circle cx="112" cy="112" r="7" />
		<circle cx="112" cy="788" r="7" />
	</g>
	<g fill="#F2EADF">
		{#each vineCurls as vine, i (i)}
			<path
				d={`M${stemX(vine.cy + 34)} ${vine.cy + 34} l${vine.cx > stemX(vine.cy + 34) ? -22 : 22} 18 l${vine.cx > stemX(vine.cy + 34) ? 6 : -6} -20 Z`}
			/>
		{/each}
	</g>

	<path
		d={curl([716, 830], 610, 790, 26, 1.3, 90 * DEG, 1, 0.5)}
		fill="none"
		stroke="#E8B41C"
		stroke-width="6"
		stroke-linecap="round"
	/>

	<!-- the shield -->
	<path
		d={shield}
		fill={`url(#${uid}-field)`}
		stroke="#121010"
		stroke-width="18"
		stroke-linejoin="round"
	/>
	<path d={shieldInset} fill="none" stroke="#E8B41C" stroke-width="3" />
	<g clip-path={`url(#${uid}-shield)`}>
		{#each [false, true] as flip (flip)}
			<g transform={flip ? 'translate(0 900) scale(1 -1)' : undefined}>
				<g fill="none" stroke-linecap="round" stroke-linejoin="round">
					<path d={scroll} stroke="#121010" stroke-width="34" />
					<path d={tipCurl} stroke="#121010" stroke-width="22" />
					{#each hooks as hook, i (i)}<path d={hook} stroke="#121010" stroke-width="12" />{/each}
					<path d={scroll} stroke="#B3261E" stroke-width="18" />
					<path d={tipCurl} stroke="#B3261E" stroke-width="10" />
					<path d={scroll} stroke="#F2EADF" stroke-width="3.5" />
				</g>
				<path d="M642 222 C620 200 600 206 588 226 C610 222 626 226 642 222 Z" fill="#121010" />
				<circle cx="560" cy="300" r="9" fill="#E8B41C" stroke="#121010" stroke-width="3" />
				<circle cx="650" cy="156" r="6" fill="#E8B41C" stroke="#121010" stroke-width="2.5" />
				{#each studs as [x, y] (x)}
					<circle cx={x} cy={y} r="5" fill="#121010" />
				{/each}
			</g>
		{/each}
		<!-- spine with half-diamonds; the mirror completes them -->
		<rect x="696" y="60" width="24" height="780" fill="#121010" />
		{#each spine as y (y)}
			<path d={`M720 ${y - 30} L698 ${y} L720 ${y + 30} Z`} fill="#E8B41C" />
			<path d={`M720 ${y - 16} L709 ${y} L720 ${y + 16} Z`} fill="#B3261E" />
		{/each}
		<!-- central boss -->
		<circle cx="720" cy="450" r="92" fill="#121010" />
		<circle cx="720" cy="450" r="80" fill="#B3261E" />
		<circle
			cx="720"
			cy="450"
			r="70"
			fill="none"
			stroke="#F2EADF"
			stroke-width="5"
			stroke-dasharray="0 13"
			stroke-linecap="round"
		/>
		<circle cx="720" cy="450" r="58" fill="#121010" />
		<path d={bossCurl} fill="none" stroke="#E8B41C" stroke-width="9" stroke-linecap="round" />
		<circle cx="690" cy="456" r="5" fill="#B3261E" />
		<path d="M720 470 L708 494 L720 506 Z" fill="#F2EADF" />
	</g>

	<!-- twin hornbills rising from the shield's crown (the mirrored leaf gives the pair) -->
	<path d="M612 114 C650 120 690 104 722 86" fill="none" stroke="#E8B41C" stroke-width="26" />
	<path d="M612 114 C650 120 690 104 722 86" fill="none" stroke="#121010" stroke-width="19" />
	<g transform="translate(596 104) scale(1.6)">
		<path d={HORNBILL_BILL} fill={`url(#${uid}-bill)`} stroke="#121010" stroke-width="1.8" />
		<path
			d={HORNBILL_CASQUE}
			fill="none"
			stroke="#121010"
			stroke-width="8"
			stroke-linecap="round"
		/>
		<path
			d={HORNBILL_CASQUE}
			fill="none"
			stroke={`url(#${uid}-casque)`}
			stroke-width="4.4"
			stroke-linecap="round"
		/>
		<path d={HORNBILL_HEAD} fill="#121010" stroke="#E8B41C" stroke-width="1.6" />
		<circle cx="0" cy="-1" r="3.6" fill="#F2EADF" />
		<circle cx="0" cy="-1" r="1.8" fill="#B3261E" />
	</g>

	<!-- seam -->
	<rect x="716" y="0" width="4" height="900" fill="#E8B41C" opacity="0.7" />
</svg>
