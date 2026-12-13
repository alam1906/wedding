<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CeriaFrameKind } from '../ceria-types.js';
	import { INK, heart, jag, starPoints, wobble } from './sketch.js';
	// Portraits are taped polaroids with a marker-scribbled border; story photos are prints
	// taped into the notebook with a doodled caption line underneath.
	let { kind, children }: { kind: CeriaFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	// The photo is cut by hand: edges are never quite straight.
	const cut = 'M0.01 0.012L0.52 0L0.992 0.01L1 0.48L0.99 0.994L0.47 1L0.004 0.988L0 0.52Z';
	const seed = $derived(kind === 'portrait' ? 1 : 2);
	const scribble = $derived([
		wobble(
			[
				[-1.5, 0.6],
				[101, -0.8],
				[100.4, 101.2],
				[-0.8, 100.3],
				[0.4, -2.2]
			],
			seed,
			{ amp: 0.45, step: 18 }
		),
		wobble(
			[
				[1.2, -1],
				[99.2, 1],
				[101.4, 99],
				[0.6, 101.6],
				[-1.4, 3]
			],
			seed + 2,
			{ amp: 0.6, step: 22 }
		)
	]);
	const caption = $derived(
		wobble(
			[
				[30, 16],
				[60, 13],
				[90, 17],
				[120, 13],
				[154, 15]
			],
			seed + 4,
			{ amp: 1.2, step: 10 }
		)
	);
</script>

<div class="cr-frame dd-frame" data-kind={kind}>
	<svg class="dd-frame-defs" width="0" height="0" aria-hidden="true">
		<defs>
			<clipPath id={`${uid}-cut`} clipPathUnits="objectBoundingBox">
				<path d={cut} />
			</clipPath>
		</defs>
	</svg>
	<div class="dd-print">
		<div class="dd-photo" style={`clip-path: url(#${uid}-cut)`}>{@render children()}</div>
		<svg class="dd-scribble" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			{#each scribble as d, i (i)}
				<path {d} class:is-thin={i === 1} />
			{/each}
		</svg>
		<svg class="dd-caption" viewBox="0 0 160 30" aria-hidden="true">
			<path d={heart(14, 15, 16, 9, 0.3)} fill={INK.red} stroke={INK.ink} stroke-width="1.6" />
			<path d={caption} fill="none" stroke={INK.ink} stroke-width="2.2" stroke-linecap="round" />
		</svg>
	</div>
	<span class="dd-tape is-a" aria-hidden="true"></span>
	<span class="dd-tape is-b" aria-hidden="true"></span>
	<svg class="dd-doodle is-star" viewBox="-14 -14 28 28" aria-hidden="true">
		<g class="dd-boil" style="--t: 1.6s">
			<path
				d={jag(starPoints(0, 0, 12), 12, 0.6)}
				fill={INK.yellow}
				stroke={INK.ink}
				stroke-width="1.8"
				stroke-linejoin="round"
			/>
		</g>
	</svg>
	<svg class="dd-doodle is-heart" viewBox="-14 -14 28 28" aria-hidden="true">
		<g class="dd-boil" style="--t: 2s">
			<path
				d={heart(0, 0, 22, 13, 0.4)}
				fill={INK.pink}
				stroke={INK.ink}
				stroke-width="1.8"
				stroke-linejoin="round"
			/>
		</g>
		<path
			d="M-14 -12l-4 -4M-8 -16l-1 -5"
			stroke={INK.ink}
			stroke-width="1.6"
			stroke-linecap="round"
		/>
	</svg>
</div>
