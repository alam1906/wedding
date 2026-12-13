<script lang="ts">
	import { sSpiral, teeth } from './gorga.js';
	// One ulos ragidup hanging from a carved gorga beam (left leaf; inner edge on the right).
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const beamCoil = sSpiral(45, 59, 21, 16, 1.5);
	const stripes = [70, 150, 410, 490];
	const zigzag = (y: number, h: number, period: number, x0 = 0, x1 = 720) => {
		let d = `M${x0} ${y}`;
		for (let x = x0; x < x1; x += period) d += ` L${x + period / 2} ${y + h} L${x + period} ${y}`;
		return d;
	};
	const column = (y0: number, y1: number, x: number, w: number, period: number) => {
		let d = `M${x} ${y0}`;
		for (let y = y0; y < y1; y += period) d += ` L${x + w} ${y + period / 2} L${x} ${y + period}`;
		return d;
	};
	const cords = (odd: number) =>
		Array.from({ length: 61 }, (_, j) => {
			const i = j * 2 + odd;
			const x = i * 6 + 1;
			return `M${x} 806 L${x + ((i % 3) - 1) * 1.5} ${872 + ((i * 7) % 11)}`;
		}).join('');
	const fringe = cords(0);
	const fringeDark = cords(1);
	const star = Array.from({ length: 16 }, (_, k) => {
		const radius = k % 2 ? 11 : k % 4 ? 29 : 42;
		const angle = ((k * 22.5 - 90) * Math.PI) / 180;
		return `${(720 + radius * Math.cos(angle)).toFixed(1)},${(452 + radius * Math.sin(angle)).toFixed(1)}`;
	}).join(' ');
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-field`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#5a1310" />
			<stop offset="0.5" stop-color="#701a14" />
			<stop offset="1" stop-color="#4e100d" />
		</linearGradient>
		<linearGradient
			id={`${uid}-folds`}
			x1="0"
			y1="0"
			x2="120"
			y2="0"
			gradientUnits="userSpaceOnUse"
			spreadMethod="reflect"
		>
			<stop offset="0" stop-color="#000" stop-opacity="0.32" />
			<stop offset="0.55" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#fff" stop-opacity="0.07" />
		</linearGradient>
		<linearGradient
			id={`${uid}-shade`}
			x1="0"
			y1="118"
			x2="0"
			y2="190"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#000" stop-opacity="0.6" />
			<stop offset="1" stop-color="#000" stop-opacity="0" />
		</linearGradient>
		<linearGradient
			id={`${uid}-seam`}
			x1="640"
			y1="0"
			x2="720"
			y2="0"
			gradientUnits="userSpaceOnUse"
		>
			<stop offset="0" stop-color="#000" stop-opacity="0" />
			<stop offset="1" stop-color="#000" stop-opacity="0.45" />
		</linearGradient>
		<pattern id={`${uid}-beam`} width="90" height="118" patternUnits="userSpaceOnUse">
			<rect width="90" height="118" fill="#141010" />
			<path
				d={teeth(90, 10, 0, 10, 6, 12, 0, 2) + teeth(0, 108, 90, 108, 6, 12, 0, 2)}
				fill="#b5241e"
			/>
			<path
				d={teeth(90, 10, 0, 10, 6, 12, 1, 2) + teeth(0, 108, 90, 108, 6, 12, 1, 2)}
				fill="#f2ece2"
			/>
			<path d={beamCoil} fill="none" stroke="#f2ece2" stroke-width="10" stroke-linecap="round" />
			<path d={beamCoil} fill="none" stroke="#b5241e" stroke-width="5" stroke-linecap="round" />
			<circle cx="8" cy="34" r="3.4" fill="#f2ece2" />
			<circle cx="82" cy="84" r="3.4" fill="#f2ece2" />
		</pattern>
		<clipPath id={`${uid}-leaf`}><rect width="720" height="900" /></clipPath>
	</defs>

	<g clip-path={`url(#${uid}-leaf)`}>
		<rect width="720" height="900" fill="#141010" />
		<!-- the ulos field and its warp stripes -->
		<rect y="110" width="720" height="700" fill={`url(#${uid}-field)`} />
		<g fill="none">
			{#each stripes as x (x)}
				<path d={`M${x} 110 V650 M${x + 26} 110 V650`} stroke="#141010" stroke-width="4" />
				<path d={`M${x + 7} 110 V650 M${x + 19} 110 V650`} stroke="#f2ece2" stroke-width="1.4" />
				<path d={`M${x + 13} 110 V650`} stroke="#b5241e" stroke-width="2" />
			{/each}
		</g>
		<!-- two patterned panels of fine supplementary weft -->
		{#each [230, 560] as px (px)}
			<rect x={px} y="110" width="110" height="540" fill="#2a0b09" />
			<path d={`M${px + 4} 110 V650 M${px + 106} 110 V650`} stroke="#f2ece2" stroke-width="1.6" />
			<path
				d={column(110, 650, px + 18, 37, 22) + column(110, 650, px + 92, -37, 22)}
				fill="none"
				stroke="#f2ece2"
				stroke-width="1.6"
			/>
			<path d={`M${px + 55} 110 V650`} stroke="#d6453a" stroke-width="3" stroke-dasharray="3 8" />
			<path
				d={`M${px + 12} 110 V650 M${px + 98} 110 V650`}
				stroke="#f2ece2"
				stroke-width="1.4"
				stroke-dasharray="1.4 3"
			/>
		{/each}
		<!-- inner selvedge -->
		<rect x="686" y="110" width="34" height="700" fill="#141010" />
		<path d="M692 110 V810 M714 110 V810" stroke="#f2ece2" stroke-width="1.4" />
		<path d="M703 110 V810" stroke="#b5241e" stroke-width="5" />

		<!-- ragi: the woven end of the cloth -->
		<g>
			<rect y="650" width="720" height="6" fill="#f2ece2" />
			<rect y="656" width="720" height="30" fill="#efe6d8" />
			<path
				d={zigzag(659, 24, 24) + zigzag(683, -24, 24)}
				fill="none"
				stroke="#6a1813"
				stroke-width="2.4"
			/>
			<path d={zigzag(667, 8, 12)} fill="none" stroke="#141010" stroke-width="1.2" opacity="0.8" />
			<rect y="686" width="720" height="16" fill="#141010" />
			<path d="M0 694 H720" stroke="#f2ece2" stroke-width="2.4" stroke-dasharray="2.4 5" />
			<rect y="702" width="720" height="34" fill="#7a1d17" />
			<path d={zigzag(708, 22, 16)} fill="none" stroke="#f2ece2" stroke-width="1.6" />
			<path d={zigzag(730, -22, 16)} fill="none" stroke="#141010" stroke-width="1.6" />
			<rect y="736" width="720" height="4" fill="#f2ece2" />
			<rect y="740" width="720" height="34" fill="#141010" />
			<path d={teeth(0, 774, 720, 774, 40, 22, 0, 2)} fill="#b5241e" />
			<path d={teeth(720, 740, 0, 740, 40, 22, 1, 2)} fill="#f2ece2" />
			<rect y="774" width="720" height="4" fill="#f2ece2" />
			<rect y="778" width="720" height="28" fill="#5a1411" />
			<path d="M0 792 H720" stroke="#f2ece2" stroke-width="1.4" stroke-dasharray="6 4 1.5 4" />
		</g>
		<!-- top end, tucked under the beam -->
		<rect y="118" width="720" height="26" fill="#efe6d8" />
		<path d={zigzag(121, 20, 20)} fill="none" stroke="#6a1813" stroke-width="2" />
		<rect y="144" width="720" height="4" fill="#141010" />

		<!-- rambu fringe -->
		<path d={fringe} stroke="#7a1d17" stroke-width="3" stroke-linecap="round" />
		<path d={fringeDark} stroke="#f2ece2" stroke-width="2.4" stroke-linecap="round" opacity="0.9" />
		<path d="M0 814 H720" stroke="#141010" stroke-width="6" stroke-dasharray="4 2" />

		<!-- folds, seam shadow and the shade of the beam -->
		<rect y="110" width="720" height="700" fill={`url(#${uid}-folds)`} />
		<rect y="110" width="720" height="700" fill={`url(#${uid}-seam)`} />
		<rect y="118" width="720" height="80" fill={`url(#${uid}-shade)`} />

		<!-- half of a desa na ualu medallion; the mirrored leaf completes it -->
		<circle cx="720" cy="452" r="60" fill="#141010" stroke="#b5241e" stroke-width="6" />
		<circle cx="720" cy="452" r="50" fill="none" stroke="#f2ece2" stroke-width="2" />
		<polygon points={star} fill="#f2ece2" />
		<polygon
			points={star}
			fill="#b5241e"
			transform="translate(720 452) scale(0.5) translate(-720 -452)"
		/>

		<!-- carved gorga beam -->
		<rect width="720" height="118" fill={`url(#${uid}-beam)`} />
		<rect width="720" height="4" fill="#b5241e" />
		<rect y="114" width="720" height="4" fill="#b5241e" />
	</g>
</svg>
