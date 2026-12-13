<script lang="ts">
	import { INK, heart, random, spline, type Pt } from './sketch.js';
	// A marker loop-de-loop doodled along a strip of notebook paper over a highlighter swipe,
	// with little hearts and dots tucked between the loops.
	const uid = $props.id();
	const W = 64;
	// Prolate cycloid: two loops per tile; ends match so the tile repeats seamlessly.
	const rand = random(7);
	const loop = spline(
		Array.from({ length: 33 }, (_, i): Pt => {
			const t = (i / 32) * 4 * Math.PI;
			const edge = i === 0 || i === 32;
			const shake = edge ? 0 : (rand() - 0.5) * 0.9;
			return [(W / (4 * Math.PI)) * t - 11 * Math.sin(t) + shake, 19 + 8 * Math.cos(t) + shake];
		})
	);
	const dashes = (y: number) =>
		Array.from({ length: 4 }, (_, i) => `M${i * 16 + 2} ${y}l9 ${i % 2 ? 0.6 : -0.6}`).join('');
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-loops`} width={W} height="34" patternUnits="userSpaceOnUse">
			<rect width={W} height="34" fill={INK.paper} />
			<path
				d="M0 12.5C20 11.5 44 13 64 12.5V27C44 27.5 20 26 0 27Z"
				fill={INK.yellow}
				opacity="0.55"
			/>
			<path d={dashes(3.5)} stroke={INK.sky} stroke-width="1.6" stroke-linecap="round" />
			<path d={dashes(31)} stroke={INK.sky} stroke-width="1.6" stroke-linecap="round" />
			<path
				d={loop}
				fill="none"
				stroke={INK.ink}
				stroke-width="2.2"
				stroke-linecap="round"
				stroke-linejoin="round"
			/>
			<path d={heart(32, 8.6, 9.5, 3, 0.2)} fill={INK.red} />
			<circle cx="0" cy="8" r="2.2" fill={INK.sky} />
			<circle cx={W} cy="8" r="2.2" fill={INK.sky} />
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill={`url(#${uid}-loops)`} />
</svg>
