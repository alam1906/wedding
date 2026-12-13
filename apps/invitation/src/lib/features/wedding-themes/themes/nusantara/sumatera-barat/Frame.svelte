<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	// Portraits sit under a gonjong roofline whose corners sweep up into horns, edged in songket gold;
	// story photos are bordered with a woven songket field.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	type P = [number, number];
	const roofline =
		'M0.06 1 L0.06 0.3 C0.06 0.19 0.04 0.09 0 0 C0.14 0.1 0.32 0.16 0.5 0.16 C0.68 0.16 0.86 0.1 1 0 C0.96 0.09 0.94 0.19 0.94 0.3 L0.94 1 Z';
	const OUTLINE =
		'M18 400 L18 120 C18 76 12 36 0 0 C42 40 96 64 150 64 C204 64 258 40 300 0 C288 36 282 76 282 120 L282 400 Z';
	const bez = (a: P, b: P, c: P, d: P, t: number): P => {
		const u = 1 - t;
		return [
			u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
			u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
		];
	};
	const line = (a: P, b: P, n: number) =>
		Array.from({ length: n + 1 }, (_, i): P => [
			a[0] + ((b[0] - a[0]) * i) / n,
			a[1] + ((b[1] - a[1]) * i) / n
		]);
	const arc = (a: P, b: P, c: P, d: P, n: number) =>
		Array.from({ length: n + 1 }, (_, i) => bez(a, b, c, d, i / n));
	// Clockwise, so the left normal of each step points out into the border.
	const runs: P[][] = [
		line([18, 400], [18, 120], 20),
		arc([18, 120], [18, 76], [12, 36], [0, 0], 8),
		arc([0, 0], [42, 40], [96, 64], [150, 64], 12),
		arc([150, 64], [204, 64], [258, 40], [300, 0], 12),
		arc([300, 0], [288, 36], [282, 76], [282, 120], 8),
		line([282, 120], [282, 400], 20),
		line([282, 400], [18, 400], 19)
	];
	const dots = runs
		.flatMap((run) =>
			run.slice(1).map(([bx, by], i) => {
				const [ax, ay] = run[i];
				const len = Math.hypot(bx - ax, by - ay) || 1;
				const mx = (ax + bx) / 2 + ((by - ay) / len) * 6;
				const my = (ay + by) / 2 - ((bx - ax) / len) * 6;
				return `M${mx.toFixed(1)} ${(my - 2.2).toFixed(1)} l2.2 2.2 l-2.2 2.2 l-2.2 -2.2 Z`;
			})
		)
		.join('');
	const fan = Array.from({ length: 7 }, (_, i) => {
		const a = ((-60 + i * 20) * Math.PI) / 180;
		return { x: 150 + Math.sin(a) * 22, y: 44 - Math.cos(a) * 22 };
	});
</script>

<div class="nus-frame minang-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="minang-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-roofline`} clipPathUnits="objectBoundingBox">
					<path d={roofline} />
				</clipPath>
			</defs>
		</svg>
		<div class="minang-frame-photo" style={`clip-path: url(#${uid}-roofline)`}>
			{@render children()}
		</div>
		<svg class="minang-frame-border" viewBox="-40 -50 380 490" aria-hidden="true">
			<defs>
				<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="#f6d98a" />
					<stop offset="0.5" stop-color="#d4a437" />
					<stop offset="1" stop-color="#9c6e1f" />
				</linearGradient>
				<clipPath id={`${uid}-outside`}>
					<path d={`M-40 -50 H340 V440 H-40 Z ${OUTLINE}`} clip-rule="evenodd" />
				</clipPath>
			</defs>
			<g clip-path={`url(#${uid}-outside)`} fill="none">
				<path d={OUTLINE} stroke="#1a1311" stroke-width="30" />
				<path d={OUTLINE} stroke={`url(#${uid}-gold)`} stroke-width="27" />
				<path d={OUTLINE} stroke="#9e1b1b" stroke-width="19" />
				<path d={OUTLINE} stroke={`url(#${uid}-gold)`} stroke-width="5" />
			</g>
			<path d={dots} fill="#f2cf72" />
			<!-- horn finials -->
			<path
				d="M-6 -8 L-16 -40 M306 -8 L316 -40"
				stroke={`url(#${uid}-gold)`}
				stroke-width="3"
				stroke-linecap="round"
			/>
			<circle cx="-13" cy="-28" r="4.5" fill="#e7bd5a" />
			<circle cx="313" cy="-28" r="4.5" fill="#e7bd5a" />
			<!-- a little suntiang above the saddle of the roofline -->
			{#each fan as ray, i (i)}
				<path
					d={`M150 46 L${ray.x.toFixed(1)} ${ray.y.toFixed(1)}`}
					stroke="#d4a437"
					stroke-width="1.6"
				/>
				<circle cx={ray.x} cy={ray.y} r={i === 3 ? 4.2 : 3.2} fill="#e7bd5a" />
			{/each}
			<circle cx="150" cy="44" r="4" fill="#9e1b1b" stroke="#e7bd5a" stroke-width="1.5" />
		</svg>
	{:else}
		<svg class="minang-frame-songket" width="100%" height="100%" aria-hidden="true">
			<defs>
				<pattern id={`${uid}-songket`} width="24" height="24" patternUnits="userSpaceOnUse">
					<rect width="24" height="24" fill="#9e1b1b" />
					<path d="M12 2 L22 12 L12 22 L2 12 Z" fill="none" stroke="#e2b04a" stroke-width="1.2" />
					<path d="M12 8 L16 12 L12 16 L8 12 Z" fill="#e2b04a" />
					<circle cx="0" cy="0" r="1.5" fill="#e2b04a" />
					<circle cx="24" cy="0" r="1.5" fill="#e2b04a" />
					<circle cx="0" cy="24" r="1.5" fill="#e2b04a" />
					<circle cx="24" cy="24" r="1.5" fill="#e2b04a" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill={`url(#${uid}-songket)`} />
		</svg>
		<div class="minang-frame-photo is-panel">{@render children()}</div>
	{/if}
</div>
