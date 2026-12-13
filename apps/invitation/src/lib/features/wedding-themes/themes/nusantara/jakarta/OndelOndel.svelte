<svelte:options namespace="svg" />

<script lang="ts">
	import { BETAWI, scallops, spray } from './betawi.js';
	// A friendly, stylised ondel-ondel: the giant festival figure that leads Betawi celebrations.
	// The man wears a red mask with a curled moustache, the woman a white mask with rosy cheeks;
	// both carry a kembang kelapa headdress, a scalloped collar and a tumpal-bordered kain.
	let {
		x,
		y,
		scale = 1,
		female = false,
		swing = 5
	}: { x: number; y: number; scale?: number; female?: boolean; swing?: number } = $props();
	const uid = $props.id();
	const mask = $derived(female ? '#fff3e2' : '#d42a32');
	const maskShade = $derived(female ? '#f1d6bd' : '#9e1424');
	const top = $derived(female ? BETAWI.red : '#0b5a43');
	const topShade = $derived(female ? '#8f0b22' : '#063d2e');
	const sash = $derived(female ? BETAWI.orange : BETAWI.red);
	const kain = $derived(female ? BETAWI.green : '#8f0b22');
	const look = $derived(female ? -2 : 2);
	const headdress = $derived(spray(0, -536, 150, 15, -168, -12, female ? 1 : 0));
	const inner = $derived(spray(0, -536, 92, 9, -160, -20, female ? 3 : 2));
	const collar = scallops([-90, -394], [0, -300], [90, -394], 9, 7);
	const tumpal = Array.from({ length: 13 }, (_, i) => -120 + i * 20);
	const sequins = Array.from({ length: 9 }, (_, i) => i);
</script>

<g transform={`translate(${x} ${y}) scale(${scale})`}>
	<ellipse cx="0" cy="2" rx="124" ry="11" fill="#14080c" opacity="0.4" />
	<g class="nus-sway" style={`--t: ${swing}s; --origin: 50% 100%`}>
		<defs>
			<radialGradient id={`${uid}-face`} cx="0.45" cy="0.4" r="0.65">
				<stop offset="0.55" stop-color={mask} />
				<stop offset="1" stop-color={maskShade} />
			</radialGradient>
			<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#ffe17a" />
				<stop offset="1" stop-color="#d69a06" />
			</linearGradient>
			<linearGradient id={`${uid}-cloth`} x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stop-color="#000" stop-opacity="0.32" />
				<stop offset="0.35" stop-color="#000" stop-opacity="0" />
				<stop offset="0.7" stop-color="#fff" stop-opacity="0.08" />
				<stop offset="1" stop-color="#000" stop-opacity="0.3" />
			</linearGradient>
			<pattern id={`${uid}-batik`} width="18" height="18" patternUnits="userSpaceOnUse">
				<path d="M9 4 L12 9 L9 14 L6 9 Z" fill={BETAWI.yellow} opacity="0.75" />
				<circle cx="0" cy="0" r="1.6" fill={BETAWI.yellow} opacity="0.6" />
				<circle cx="18" cy="0" r="1.6" fill={BETAWI.yellow} opacity="0.6" />
				<circle cx="0" cy="18" r="1.6" fill={BETAWI.yellow} opacity="0.6" />
				<circle cx="18" cy="18" r="1.6" fill={BETAWI.yellow} opacity="0.6" />
			</pattern>
			<clipPath id={`${uid}-skirt`}>
				<path
					d="M-78 -252 L78 -252 C92 -170 102 -90 112 -8 Q0 6 -112 -8 C-102 -90 -92 -170 -78 -252 Z"
				/>
			</clipPath>
		</defs>

		<!-- kembang kelapa headdress -->
		<path d={headdress.strands} fill="none" stroke="#e8cf6a" stroke-width="2.2" />
		<path d={inner.strands} fill="none" stroke="#f6e3a0" stroke-width="1.6" />
		{#each [...headdress.blooms, ...inner.blooms] as bloom, i (i)}
			<circle cx={bloom.x} cy={bloom.y} r={bloom.r} fill={bloom.color} />
			<circle cx={bloom.x} cy={bloom.y} r={bloom.r * 0.38} fill={BETAWI.cream} />
		{/each}

		<!-- hair falling behind the shoulders -->
		<path
			d="M-50 -520 C-74 -480 -80 -420 -78 -360 L-46 -372 C-54 -420 -52 -470 -40 -508 Z M50 -520 C74 -480 80 -420 78 -360 L46 -372 C54 -420 52 -470 40 -508 Z"
			fill="#1c1013"
		/>

		<!-- kain with tumpal border -->
		<path
			d="M-78 -252 L78 -252 C92 -170 102 -90 112 -8 Q0 6 -112 -8 C-102 -90 -92 -170 -78 -252 Z"
			fill={kain}
		/>
		<g clip-path={`url(#${uid}-skirt)`}>
			<rect x="-130" y="-252" width="260" height="176" fill={`url(#${uid}-batik)`} />
			<path
				d="M-14 -252 L-20 -82 M14 -252 L20 -82"
				stroke={BETAWI.yellow}
				stroke-width="2"
				opacity="0.7"
			/>
			<rect x="-130" y="-78" width="260" height="70" fill={female ? '#0b5a43' : '#5e0716'} />
			<path
				d={tumpal.map((tx) => `M${tx} -12 L${tx + 10} -70 L${tx + 20} -12 Z`).join(' ')}
				fill={BETAWI.yellow}
			/>
			<path
				d={tumpal.map((tx) => `M${tx + 5} -14 L${tx + 10} -46 L${tx + 15} -14 Z`).join(' ')}
				fill={female ? BETAWI.red : BETAWI.green}
			/>
			<rect x="-130" y="-82" width="260" height="5" fill={BETAWI.yellow} />
			<rect x="-130" y="-12" width="260" height="20" fill={BETAWI.yellow} />
			<rect x="-130" y="-252" width="260" height="260" fill={`url(#${uid}-cloth)`} />
		</g>

		<!-- sleeves and wooden hands -->
		<path
			d="M-86 -392 C-104 -350 -112 -300 -110 -262 L-90 -262 C-92 -300 -86 -340 -76 -378 Z M86 -392 C104 -350 112 -300 110 -262 L90 -262 C92 -300 86 -340 76 -378 Z"
			fill={topShade}
		/>
		<ellipse cx="-100" cy="-252" rx="10" ry="12" fill={mask} />
		<ellipse cx="100" cy="-252" rx="10" ry="12" fill={mask} />

		<!-- baju, sash and belt -->
		<path
			d="M-90 -396 C-96 -340 -88 -290 -78 -252 L78 -252 C88 -290 96 -340 90 -396 C60 -408 -60 -408 -90 -396 Z"
			fill={top}
		/>
		<path
			d="M-90 -396 C-96 -340 -88 -290 -78 -252 L78 -252 C88 -290 96 -340 90 -396 C60 -408 -60 -408 -90 -396 Z"
			fill={`url(#${uid}-cloth)`}
		/>
		{#if female}
			<path
				d="M-30 -398 L-6 -256 M30 -398 L6 -256"
				fill="none"
				stroke={BETAWI.yellow}
				stroke-width="3"
			/>
			<path
				d="M-30 -398 L-6 -256 M30 -398 L6 -256"
				fill="none"
				stroke={BETAWI.cream}
				stroke-width="3"
				stroke-dasharray="3 5"
				opacity="0.7"
			/>
			{#each [-360, -326, -292] as by (by)}
				<g transform={`translate(0 ${by})`}>
					{#each [0, 72, 144, 216, 288] as angle (angle)}
						<ellipse cy="-4" rx="2.6" ry="4" fill={BETAWI.yellow} transform={`rotate(${angle})`} />
					{/each}
					<circle r="2" fill={BETAWI.cream} />
				</g>
			{/each}
		{:else}
			<path d="M0 -398 V-256" stroke={BETAWI.yellow} stroke-width="2.4" />
			<g fill={`url(#${uid}-gold)`}>
				{#each [-372, -346, -320, -294] as by (by)}
					<circle cx="0" cy={by} r="4.2" />
				{/each}
			</g>
		{/if}
		<path d="M-112 -276 L-90 -276 M112 -276 L90 -276" stroke={BETAWI.yellow} stroke-width="6" />
		<path d="M-82 -390 L-56 -402 L86 -276 L74 -254 Z" fill={sash} />
		<path d="M-56 -402 L86 -276" stroke={BETAWI.yellow} stroke-width="2" />
		<rect x="-80" y="-266" width="160" height="16" rx="3" fill={`url(#${uid}-gold)`} />
		<g fill={BETAWI.red}>
			{#each [-56, -28, 0, 28, 56] as cx (cx)}
				<circle {cx} cy="-258" r="3.4" />
			{/each}
		</g>

		<!-- scalloped collar -->
		<path
			d={`${collar} C60 -414 -60 -414 -90 -394 Z`}
			fill={`url(#${uid}-gold)`}
			stroke={BETAWI.red}
			stroke-width="2"
		/>
		<path
			d={scallops([-74, -392], [0, -322], [74, -392], 7, 5)}
			fill="none"
			stroke={BETAWI.red}
			stroke-width="2"
		/>
		<g fill={female ? BETAWI.green : BETAWI.red}>
			{#each sequins as k (k)}
				{@const t = (k + 0.5) / 9}
				<circle
					cx={-90 * (1 - t) * (1 - t) + 90 * t * t}
					cy={-394 * (1 - t) * (1 - t) + 2 * (1 - t) * t * -300 + -394 * t * t + 2}
					r="3.2"
				/>
			{/each}
		</g>

		<!-- the mask -->
		<ellipse cx="-50" cy="-462" rx="7" ry="11" fill={maskShade} />
		<ellipse cx="50" cy="-462" rx="7" ry="11" fill={maskShade} />
		<circle cx="-52" cy="-444" r="6" fill={`url(#${uid}-gold)`} />
		<circle cx="52" cy="-444" r="6" fill={`url(#${uid}-gold)`} />
		<path
			d="M-48 -470 C-48 -520 -30 -534 0 -534 C30 -534 48 -520 48 -470 C48 -430 34 -406 0 -402 C-34 -406 -48 -430 -48 -470 Z"
			fill={`url(#${uid}-face)`}
		/>
		<path
			d="M-46 -500 C-30 -520 30 -520 46 -500 L44 -514 C30 -530 -30 -530 -44 -514 Z"
			fill="#1c1013"
		/>
		<g fill="none" stroke="#1c1013" stroke-linecap="round">
			<path
				d={female
					? 'M-34 -486 Q-22 -496 -9 -488 M34 -486 Q22 -496 9 -488'
					: 'M-36 -486 Q-22 -500 -7 -489 M36 -486 Q22 -500 7 -489'}
				stroke-width={female ? 3 : 6}
			/>
		</g>
		{#each [-1, 1] as s (s)}
			<ellipse
				cx={s * 20}
				cy="-470"
				rx="10.5"
				ry="8.5"
				fill="#fff"
				stroke="#1c1013"
				stroke-width="1.6"
			/>
			<circle cx={s * 20 + look} cy="-469" r="5" fill="#1c1013" />
			<circle cx={s * 20 + look + 1.6} cy="-471" r="1.6" fill="#fff" />
		{/each}
		{#if female}
			<path
				d="M-31 -476 L-35 -481 M-26 -478 L-28 -484 M31 -476 L35 -481 M26 -478 L28 -484"
				stroke="#1c1013"
				stroke-width="1.4"
				stroke-linecap="round"
			/>
			<circle cx="-29" cy="-446" r="8" fill="#f06a7a" opacity="0.45" />
			<circle cx="29" cy="-446" r="8" fill="#f06a7a" opacity="0.45" />
			<path d="M-5 -452 Q0 -446 5 -452" fill="none" stroke={maskShade} stroke-width="2" />
			<path d="M-13 -428 Q0 -432 13 -428 Q8 -416 0 -415 Q-8 -416 -13 -428 Z" fill={BETAWI.red} />
		{:else}
			<path d="M-6 -452 Q0 -444 6 -452" fill="none" stroke="#7a0c18" stroke-width="2.4" />
			<path
				d="M-14 -425 Q0 -411 14 -425 Q0 -420 -14 -425 Z"
				fill="#fff"
				stroke="#7a0c18"
				stroke-width="1.6"
			/>
			<path
				d="M0 -436 C-10 -441 -24 -442 -31 -433 C-35 -428 -42 -430 -41 -437 C-44 -424 -28 -421 -14 -428 Q-5 -432 0 -431 Z M0 -436 C10 -441 24 -442 31 -433 C35 -428 42 -430 41 -437 C44 -424 28 -421 14 -428 Q5 -432 0 -431 Z"
				fill="#1c1013"
			/>
		{/if}

		<!-- mahkota: crown band with tumpal points -->
		<path
			d="M-50 -514 L-52 -536 L-36 -548 L-24 -538 L-12 -556 L0 -540 L12 -556 L24 -538 L36 -548 L52 -536 L50 -514 Z"
			fill={`url(#${uid}-gold)`}
			stroke="#a86f04"
			stroke-width="1.2"
		/>
		<path
			d="M0 -540 L8 -560 L0 -576 L-8 -560 Z"
			fill={BETAWI.red}
			stroke={BETAWI.yellow}
			stroke-width="1.6"
		/>
		<g fill={female ? BETAWI.green : BETAWI.red}>
			{#each [-32, -16, 0, 16, 32] as cx (cx)}
				<circle {cx} cy="-524" r="3.4" />
			{/each}
		</g>
	</g>
</g>
