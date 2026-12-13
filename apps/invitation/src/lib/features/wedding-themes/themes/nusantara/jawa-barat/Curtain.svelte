<script lang="ts">
	import Mendung from './Mendung.svelte';
	import { CLOUD_SMALL, CLOUD_TALL, CLOUD_WIDE, RELIEF_TONES, WADASAN } from './mendung.js';
	// One leaf of a lacquered keraton door: a Mega Mendung relief panel, a wadasan dado and a
	// porcelain plate boss near the meeting edge (drawn as the left leaf; inner edge on the right).
	let { side }: { side: 'left' | 'right' } = $props();
	const uid = $props.id();
	const grain = Array.from({ length: 24 }, (_, i) => 24 + i * 29 + ((i * 11) % 13));
	const relief = [
		{ d: CLOUD_TALL, x: 176, y: 352, s: 0.95, flip: false },
		{ d: CLOUD_SMALL, x: 500, y: 336, s: 1.1, flip: true },
		{ d: CLOUD_WIDE, x: 340, y: 486, s: 1.2, flip: false },
		{ d: CLOUD_SMALL, x: 170, y: 640, s: 1.05, flip: false },
		{ d: CLOUD_TALL, x: 470, y: 664, s: 0.98, flip: true }
	];
	const studs = [130, 220, 310, 400, 490, 580];
	const GILDED = ['#d3a84e', '#6a2215', '#d3a84e', '#7e2c1a', '#e0bb6a', '#94382a'];
	const petals = [0, 45, 90, 135, 180, 225, 270, 315];
</script>

<svg viewBox="0 0 720 900" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" data-side={side}>
	<defs>
		<linearGradient id={`${uid}-wood`} x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#3f120a" />
			<stop offset="0.55" stop-color="#6a2215" />
			<stop offset="1" stop-color="#7a2b1a" />
		</linearGradient>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f3dc9a" />
			<stop offset="1" stop-color="#a97b2c" />
		</linearGradient>
		<linearGradient id={`${uid}-night`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#0c1836" />
			<stop offset="1" stop-color="#1b2f5b" />
		</linearGradient>
		<radialGradient id={`${uid}-glaze`} cx="0.4" cy="0.35" r="0.75">
			<stop offset="0" stop-color="#ffffff" />
			<stop offset="0.65" stop-color="#f4f1ea" />
			<stop offset="1" stop-color="#cbc7bd" />
		</radialGradient>
		<clipPath id={`${uid}-panel`}>
			<rect x="104" y="270" width="532" height="440" />
		</clipPath>
		<clipPath id={`${uid}-dado`}>
			<rect x="104" y="738" width="532" height="94" />
		</clipPath>
		<clipPath id={`${uid}-top`}>
			<path d="M104 226 L104 150 C104 118 230 92 370 92 C510 92 636 118 636 150 L636 226 Z" />
		</clipPath>
		<filter id={`${uid}-carve`} x="-5%" y="-5%" width="110%" height="110%">
			<feDropShadow dx="1.5" dy="2" stdDeviation="1" flood-color="#1a0604" flood-opacity="0.85" />
		</filter>
	</defs>

	<rect width="720" height="900" fill={`url(#${uid}-wood)`} />
	<g stroke="#2a0904" stroke-width="1.2" opacity="0.32" fill="none">
		{#each grain as x, i (i)}
			<path d={`M${x} 0 C${x + 7} 240 ${x - 9} 520 ${x + 5} 900`} />
		{/each}
	</g>

	<!-- arched transom with a single cloud -->
	<g clip-path={`url(#${uid}-top)`}>
		<rect x="104" y="90" width="532" height="140" fill={`url(#${uid}-night)`} />
		<Mendung d={CLOUD_WIDE} x={370} y={172} s={0.62} tones={RELIEF_TONES} band={6} rim={2} />
	</g>

	<!-- the Mega Mendung relief -->
	<g clip-path={`url(#${uid}-panel)`}>
		<rect x="104" y="270" width="532" height="440" fill={`url(#${uid}-night)`} />
		{#each relief as c, i (i)}
			<Mendung
				d={c.d}
				x={c.x}
				y={c.y}
				s={c.s}
				flip={c.flip}
				tones={RELIEF_TONES}
				band={8}
				rim={2.4}
			/>
		{/each}
	</g>

	<!-- wadasan dado, carved and gilded -->
	<g clip-path={`url(#${uid}-dado)`}>
		<rect x="104" y="738" width="532" height="94" fill="#3a1009" />
		<Mendung d={WADASAN} x={236} y={834} s={0.54} tones={GILDED} band={2.6} rim={1.4} />
		<Mendung d={WADASAN} x={506} y={834} s={0.5} flip tones={GILDED} band={2.6} rim={1.4} />
		<Mendung d={CLOUD_SMALL} x={372} y={774} s={0.4} tones={RELIEF_TONES} band={3} rim={1.4} />
	</g>

	<g fill="none" stroke={`url(#${uid}-gold)`} filter={`url(#${uid}-carve)`}>
		<rect x="62" y="44" width="608" height="812" stroke-width="5" />
		<rect x="82" y="64" width="568" height="772" stroke-width="1.6" />
		<path
			d="M104 226 L104 150 C104 118 230 92 370 92 C510 92 636 118 636 150 L636 226 Z"
			stroke-width="3"
		/>
		<rect x="104" y="270" width="532" height="440" stroke-width="3.4" />
		<rect x="114" y="280" width="512" height="420" stroke-width="1.2" />
		<rect x="104" y="738" width="532" height="94" stroke-width="3" />
	</g>
	<g fill={`url(#${uid}-gold)`}>
		{#each studs as x (x)}
			<circle cx={x} cy="248" r="4.5" />
			<circle cx={x} cy="724" r="4.5" />
		{/each}
	</g>

	<!-- porcelain plate boss near the meeting edge -->
	<g transform="translate(606 488)">
		<circle r="68" fill="#2a0904" opacity="0.6" />
		<circle r="64" fill={`url(#${uid}-gold)`} />
		<circle r="58" fill={`url(#${uid}-glaze)`} />
		<circle r="53" fill="none" stroke="#2f4f9f" stroke-width="4" />
		<circle r="47" fill="none" stroke="#2f4f9f" stroke-width="3" stroke-dasharray="3 4.4" />
		<circle r="40" fill="none" stroke="#2f4f9f" stroke-width="1.4" />
		<g fill="#2f4f9f">
			{#each petals as angle (angle)}
				<path
					d="M0 -8 C8 -14 8 -28 0 -34 C-8 -28 -8 -14 0 -8 Z"
					transform={`rotate(${angle})`}
					opacity={angle % 90 ? 0.6 : 1}
				/>
			{/each}
		</g>
		<circle r="8" fill="#f4f1ea" stroke="#2f4f9f" stroke-width="3" />
		<circle r="3" fill="#2f4f9f" />
	</g>

	<!-- inner edge moulding -->
	<rect x="690" y="0" width="30" height="900" fill="#2a0904" />
	<rect x="694" y="0" width="5" height="900" fill={`url(#${uid}-gold)`} />
</svg>
