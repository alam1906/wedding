<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	// Portraits stand inside the steep gable of a Rumah Bolon, edged with ipon-ipon; stories in ulos stripes.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	type P = [number, number];
	// Unit outline: concave roof edges sweeping up to a sharp ridge point.
	const gable = 'M0 1 L0 0.4 C0.2 0.33 0.4 0.2 0.5 0.02 C0.6 0.2 0.8 0.33 1 0.4 L1 1 Z';
	// The same outline in the 300x400 border box.
	const OUTLINE = 'M0 400 L0 160 C60 132 120 80 150 8 C180 80 240 132 300 160 L300 400 Z';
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
	// Traced clockwise so each tooth's apex points outwards into the border band.
	const runs: P[][] = [
		line([0, 400], [0, 160], 20),
		arc([0, 160], [60, 132], [120, 80], [150, 8], 18),
		arc([150, 8], [180, 80], [240, 132], [300, 160], 18),
		line([300, 160], [300, 400], 20),
		line([300, 400], [0, 400], 25)
	];
	const teeth = (odd: number) => {
		let d = '';
		let index = 0;
		for (const run of runs) {
			for (let i = 0; i < run.length - 1; i++, index++) {
				if (index % 2 !== odd) continue;
				const [ax, ay] = run[i];
				const [bx, by] = run[i + 1];
				const len = Math.hypot(bx - ax, by - ay) || 1;
				const nx = ((by - ay) / len) * 10;
				const ny = (-(bx - ax) / len) * 10;
				d += `M${ax.toFixed(1)} ${ay.toFixed(1)} L${bx.toFixed(1)} ${by.toFixed(1)} L${((ax + bx) / 2 + nx).toFixed(1)} ${((ay + by) / 2 + ny).toFixed(1)} Z`;
			}
		}
		return d;
	};
	const red = teeth(0);
	const white = teeth(1);
	const star = Array.from({ length: 16 }, (_, k) => {
		const radius = k % 2 ? 3.6 : k % 4 ? 8.5 : 12;
		const angle = ((k * 22.5 - 90) * Math.PI) / 180;
		return `${(150 + radius * Math.cos(angle)).toFixed(2)},${(-34 + radius * Math.sin(angle)).toFixed(2)}`;
	}).join(' ');
</script>

<div class="nus-frame toba-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="toba-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-gable`} clipPathUnits="objectBoundingBox">
					<path d={gable} />
				</clipPath>
			</defs>
		</svg>
		<div class="toba-frame-photo" style={`clip-path: url(#${uid}-gable)`}>{@render children()}</div>
		<svg class="toba-frame-border" viewBox="-60 -60 420 500" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-outside`}>
					<path d={`M-60 -60 H360 V440 H-60 Z ${OUTLINE}`} clip-rule="evenodd" />
				</clipPath>
			</defs>
			<g clip-path={`url(#${uid}-outside)`} fill="none" stroke-linejoin="miter">
				<path d={OUTLINE} stroke="#b5241e" stroke-width="32" />
				<path d={OUTLINE} stroke="#141010" stroke-width="27" />
			</g>
			<path d={red} fill="#b5241e" />
			<path d={white} fill="#f2ece2" />
			<!-- eaves of the gable roof flaring past the shoulders, and the ridge point -->
			<path
				d="M-14 150 C-26 162 -36 178 -48 202 L-32 196 C-26 186 -20 180 -14 176 Z M314 150 C326 162 336 178 348 202 L332 196 C326 186 320 180 314 176 Z"
				fill="#141010"
			/>
			<path
				d="M-16 162 C-24 172 -30 180 -38 194 M316 162 C324 172 330 180 338 194"
				stroke="#b5241e"
				stroke-width="2"
				fill="none"
			/>
			<!-- desa na ualu crest -->
			<circle cx="150" cy="-34" r="17" fill="#141010" stroke="#b5241e" stroke-width="2.6" />
			<polygon points={star} fill="#f2ece2" />
			<circle cx="150" cy="-34" r="2.6" fill="#b5241e" />
		</svg>
	{:else}
		<div class="toba-frame-photo is-panel">{@render children()}</div>
	{/if}
</div>
