<script lang="ts">
	import { EIGHT, needles, rays, star8 } from './surya.js';
	// One leaf of a Majapahit temple door in terracotta and brick: stepped relief panels and, at the
	// seam, half of a gold Surya Majapahit that becomes whole when both leaves close.
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();

	type Box = { x: number; y: number; w: number; h: number };
	const panels: Box[] = [
		{ x: 70, y: 70, w: 430, h: 140 },
		{ x: 70, y: 236, w: 430, h: 368 },
		{ x: 70, y: 630, w: 430, h: 200 },
		{ x: 528, y: 70, w: 162, h: 200 },
		{ x: 528, y: 630, w: 162, h: 200 }
	];
	const bevel = (b: Box, inset: number) => {
		const x = b.x + inset;
		const y = b.y + inset;
		const w = b.w - inset * 2;
		const h = b.h - inset * 2;
		return {
			light: `M${x} ${y + h} V${y} H${x + w}`,
			dark: `M${x + w} ${y} V${y + h} H${x}`
		};
	};
	const bevels = panels.flatMap((b) => [0, 9, 18].map((inset) => bevel(b, inset)));
	const light = bevels.map((b) => b.light).join(' ');
	const dark = bevels.map((b) => b.dark).join(' ');

	// A paduraksa gate in relief: plinth, body with doorway and wings, six-tier roof, finial.
	const relief: Box[] = [
		{ x: 172, y: 562, w: 226, h: 24 },
		{ x: 164, y: 554, w: 242, h: 8 },
		{ x: 215, y: 440, w: 140, h: 114 },
		{ x: 203, y: 430, w: 164, h: 10 }
	];
	let roofTop = 430;
	[156, 132, 110, 90, 72, 56].forEach((w, i) => {
		const h = 24 - i * 1.2;
		roofTop -= h;
		relief.push({ x: 285 - w / 2, y: roofTop + 4, w, h: h - 4 });
		relief.push({ x: 285 - w / 2 - 5, y: roofTop, w: w + 10, h: 4 });
	});
	relief.push({ x: 275, y: roofTop - 14, w: 20, h: 14 });
	const reliefTop = roofTop - 14;

	const roundel = rays(EIGHT, 8, 13, 26, 16, 8);
	const tiles = [100, 232, 364].flatMap((x) => [660, 742].map((y) => ({ x, y })));
	const columnSuns = [118, 170, 222, 678, 730, 782];

	const medallion = {
		fine: needles(48, 118, 186, 160, 2.2),
		main: rays(EIGHT, 64, 112, 208, 15, 7),
		minor: rays(
			EIGHT.map((a) => a + 22.5),
			64,
			98,
			152,
			9,
			4.5
		),
		star: star8(38, 22),
		core: star8(20, 12)
	};
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-clay`} x1="0" y1="0" x2="1" y2="0.2">
			<stop offset="0" stop-color="#5e2414" />
			<stop offset="0.55" stop-color="#8a3a20" />
			<stop offset="1" stop-color="#a64b2a" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f6d98f" />
			<stop offset="1" stop-color="#b9802c" />
		</linearGradient>
		<radialGradient id={`${uid}-sun`} gradientUnits="userSpaceOnUse" cx="0" cy="0" r="200">
			<stop offset="0.25" stop-color="#fff0c2" />
			<stop offset="0.65" stop-color="#e7b24c" />
			<stop offset="1" stop-color="#b9802c" />
		</radialGradient>
		<pattern id={`${uid}-brick`} width="44" height="16" patternUnits="userSpaceOnUse">
			<path
				d="M0 0.5 H44 M0 8.5 H44 M11 0.5 V8.5 M33 8.5 V16.5"
				stroke="#3a1209"
				stroke-width="1.2"
				opacity="0.45"
			/>
			<path d="M0 1.6 H44 M0 9.6 H44" stroke="#e9925a" stroke-width="0.8" opacity="0.16" />
		</pattern>
		<filter id={`${uid}-relief`} x="-5%" y="-5%" width="110%" height="110%">
			<feDropShadow dx="2" dy="3" stdDeviation="1.3" flood-color="#250b04" flood-opacity="0.8" />
		</filter>
		<clipPath id={`${uid}-leaf`}>
			<rect width="720" height="900" />
		</clipPath>
	</defs>

	<rect width="720" height="900" fill={`url(#${uid}-clay)`} />
	<rect width="720" height="900" fill={`url(#${uid}-brick)`} />

	<!-- recessed, stepped panels -->
	<g fill="#2a0d05" opacity="0.16">
		{#each panels as b, i (i)}
			<rect x={b.x + 18} y={b.y + 18} width={b.w - 36} height={b.h - 36} />
		{/each}
	</g>
	<path d={light} fill="none" stroke="#e39a68" stroke-width="3" opacity="0.5" />
	<path d={dark} fill="none" stroke="#2a0d05" stroke-width="3" opacity="0.6" />

	<g filter={`url(#${uid}-relief)`}>
		<!-- lintel panel: a row of Surya roundels -->
		{#each [125, 205, 285, 365, 445] as x (x)}
			<g transform={`translate(${x} 140)`}>
				<path d={roundel} fill={`url(#${uid}-gold)`} />
				<circle r="9" fill="#7a3420" />
				<path d={star8(6, 3)} fill="#f3cf78" />
			</g>
		{/each}
		<path
			d="M98 140 L104 134 L110 140 L104 146 Z M460 140 L466 134 L472 140 L466 146 Z"
			fill="#d9a441"
		/>

		<!-- the paduraksa in relief -->
		<g fill="#b4573a" stroke="#e8b25a" stroke-width="1.2">
			{#each relief as r, i (i)}<rect x={r.x} y={r.y} width={r.w} height={r.h} />{/each}
			<path
				d={`M185 554 V500 H193 V490 H215 V554 Z M385 554 V500 H377 V490 H355 V554 Z M277 ${reliefTop} L285 ${reliefTop - 26} L293 ${reliefTop} Z`}
			/>
		</g>
		<rect x="262" y="474" width="46" height="80" fill="#3a120a" stroke="#d9a441" stroke-width="2" />
		<rect x="228" y="452" width="14" height="96" fill="#2a0d05" opacity="0.3" />
		<rect x="328" y="452" width="14" height="96" fill="#2a0d05" opacity="0.3" />
		<g transform="translate(285 457)">
			<path d={roundel} fill={`url(#${uid}-gold)`} transform="scale(0.55)" />
			<circle r="5" fill="#7a3420" />
		</g>

		<!-- terracotta tiles with eight-point rosettes -->
		{#each tiles as t, i (i)}
			<rect x={t.x} y={t.y} width="106" height="66" fill="#9a4426" />
			<path
				d={`M${t.x} ${t.y + 66} V${t.y} H${t.x + 106}`}
				fill="none"
				stroke="#e39a68"
				stroke-width="2"
				opacity="0.6"
			/>
			<g transform={`translate(${t.x + 53} ${t.y + 33})`}>
				<path d={star8(24, 12)} fill={`url(#${uid}-gold)`} />
				<circle r="7" fill="#7a3420" />
			</g>
		{/each}

		<!-- inner column of small suns -->
		{#each columnSuns as y (y)}
			<g transform={`translate(609 ${y})`}>
				<path d="M0 -24 L24 0 L0 24 L-24 0 Z" fill="#7a3420" stroke="#d9a441" stroke-width="1.6" />
				<path d={star8(14, 6.5)} fill={`url(#${uid}-gold)`} />
			</g>
		{/each}
	</g>

	<!-- seam stile and frame line -->
	<rect x="690" width="30" height="900" fill="#4e1d10" />
	<rect x="694" width="4" height="900" fill={`url(#${uid}-gold)`} />
	<path d="M720 24 H24 V876 H720" fill="none" stroke={`url(#${uid}-gold)`} stroke-width="3" />
	<path d="M720 40 H40 V860 H720" fill="none" stroke="#d9a441" stroke-width="1" opacity="0.6" />

	<!-- half of the Surya Majapahit; the mirrored leaf completes it -->
	<g clip-path={`url(#${uid}-leaf)`}>
		<circle cx="720" cy="450" r="216" fill="#2a0d05" opacity="0.2" />
		<circle cx="720" cy="450" r="216" fill="none" stroke="#e8b25a" stroke-width="2.5" />
		<circle cx="720" cy="450" r="206" fill="none" stroke="#e8b25a" stroke-width="1" opacity="0.7" />
		<g transform="translate(720 450)" filter={`url(#${uid}-relief)`}>
			<path d={medallion.fine} fill={`url(#${uid}-sun)`} />
			<path d={medallion.minor} fill="#e7b24c" />
			<path d={medallion.main} fill="#f0c766" />
			<path d={rays(EIGHT, 70, 150, 190, 0.6, 0.6)} fill="#fff3cf" opacity="0.8" />
			<circle r="72" fill="#7a2a18" stroke="#f3cf78" stroke-width="5" />
			<circle r="61" fill="none" stroke="#f3cf78" stroke-width="1.5" />
			<circle
				r="53"
				fill="none"
				stroke="#f3cf78"
				stroke-width="4.5"
				stroke-dasharray="0.1 9.9"
				stroke-linecap="round"
			/>
			<circle r="45" fill="#e7b24c" />
			<path d={medallion.star} fill="#8e3418" />
			<path d={medallion.core} fill="#f6d98f" />
			<circle r="6" fill="#8e3418" />
		</g>
	</g>
</svg>
