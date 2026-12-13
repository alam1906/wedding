<script lang="ts">
	import { INK, heart, jag, starPoints, wobble } from './sketch.js';
	// A scribbled heart with loop-de-loop arrows flying in from both sides and a few sparkles.
	const uid = $props.id();
	const left = wobble(
		[
			[6, 52],
			[28, 50],
			[44, 40],
			[40, 30],
			[32, 36],
			[42, 48],
			[64, 48],
			[86, 43]
		],
		3,
		{ amp: 0.5, step: 10 }
	);
	const right = wobble(
		[
			[234, 52],
			[212, 50],
			[196, 40],
			[200, 30],
			[208, 36],
			[198, 48],
			[176, 48],
			[154, 43]
		],
		4,
		{ amp: 0.5, step: 10 }
	);
	const heads = `${jag(
		[
			[78, 36],
			[88, 43],
			[78, 50]
		],
		5,
		0.5,
		false
	)} ${jag(
		[
			[162, 36],
			[152, 43],
			[162, 50]
		],
		6,
		0.5,
		false
	)}`;
	const tails =
		'M6 52l-4 -7M6 52l-6 3M12 52l-4 -7M12 52l-6 3M234 52l4 -7M234 52l6 3M228 52l4 -7M228 52l6 3';
</script>

<svg viewBox="0 0 240 80" aria-hidden="true" class="dd-ornament">
	<defs>
		<pattern
			id={`${uid}-red`}
			width="6"
			height="6"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(-40)"
		>
			<rect width="6" height="6" fill={INK.red} opacity="0.45" />
			<path d="M-1 2.5H7" stroke={INK.red} stroke-width="2.8" />
		</pattern>
	</defs>
	<g fill="none" stroke={INK.ink} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
		<path class="dd-draw" pathLength="1" d={left} style="--delay: 0.1s" />
		<path class="dd-draw" pathLength="1" d={right} style="--delay: 0.1s" />
		<path d={heads} />
		<path d={tails} stroke={INK.sky} />
	</g>
	<g class="dd-boil" style="--t: 1.8s">
		<path d={heart(123, 44, 40, 7, 0.4)} fill={`url(#${uid}-red)`} />
		<path
			class="dd-draw"
			pathLength="1"
			d={heart(120, 41, 40, 8, 1)}
			fill="none"
			stroke={INK.ink}
			stroke-width="2.6"
			style="--delay: 0.3s"
		/>
		<path
			d={heart(120, 41.5, 31, 9, 0.9)}
			fill="none"
			stroke={INK.ink}
			stroke-width="1.2"
			opacity="0.6"
		/>
	</g>
	<path
		d="M101 12l-4 -6M120 8V1M139 12l4 -6"
		stroke={INK.ink}
		stroke-width="2"
		stroke-linecap="round"
	/>
	<g class="cr-twinkle" style="--t: 2.6s">
		<path
			d={jag(starPoints(84, 18, 7, 0.38, 4), 10, 0.3)}
			fill={INK.yellow}
			stroke={INK.ink}
			stroke-width="1.4"
		/>
	</g>
	<g class="cr-twinkle" style="--t: 2.6s; --delay: 1.3s">
		<path
			d={jag(starPoints(158, 20, 6, 0.38, 4), 11, 0.3)}
			fill={INK.yellow}
			stroke={INK.ink}
			stroke-width="1.4"
		/>
	</g>
	<circle cx="98" cy="64" r="2.6" fill={INK.pink} />
	<circle cx="144" cy="66" r="2.2" fill={INK.leaf} />
</svg>
