<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	import { EIGHT, rays, star8 } from './surya.js';
	// Portraits stand in the stepped outline of a paduraksa gate laid in brick; stories sit in a
	// brick frame with a small Surya Majapahit at each corner.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const steps = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 0.07 * i, y: 0.3 - 0.045 * i }));
	const gate =
		'M0 1 L0 0.3 ' +
		steps.map((s) => `L${s.x + 0.07} ${s.y} L${s.x + 0.07} ${s.y - 0.045}`).join(' ') +
		' ' +
		[...steps]
			.reverse()
			.map((s) => `L${1 - s.x - 0.07} ${s.y - 0.045} L${1 - s.x - 0.07} ${s.y}`)
			.join(' ') +
		' L1 0.3 L1 1 Z';
	const crestRays = rays(EIGHT, 9, 14, 27, 16, 8);
	const cornerRays = rays(EIGHT, 5, 8, 15, 18, 9);
</script>

<div class="nus-frame jtm-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="jtm-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-gate`} clipPathUnits="objectBoundingBox">
					<path d={gate} />
				</clipPath>
			</defs>
		</svg>
		<div class="jtm-frame-photo" style={`clip-path: url(#${uid}-gate)`}>{@render children()}</div>
		<svg class="jtm-frame-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
			<path d={gate} />
		</svg>
		<svg
			class="jtm-frame-line is-brick"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={gate} />
			<path class="is-course" d={gate} />
		</svg>
		<svg
			class="jtm-frame-line is-outer"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={gate} />
		</svg>
		<svg class="jtm-frame-crest" viewBox="-30 -30 60 60" aria-hidden="true">
			<path d={crestRays} fill="#e3b34e" />
			<circle r="10" fill="#7a3420" stroke="#f3cf78" stroke-width="1.4" />
			<path d={star8(7, 3.6)} fill="#f3cf78" />
		</svg>
	{:else}
		<div class="jtm-frame-photo is-panel">{@render children()}</div>
		<svg
			class="jtm-frame-line is-brick is-box"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<rect width="1" height="1" />
			<rect class="is-course" width="1" height="1" />
		</svg>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`jtm-frame-corner is-${corner}`} viewBox="-16 -16 32 32" aria-hidden="true">
				<circle r="13" fill="#5e2715" />
				<path d={cornerRays} fill="#e3b34e" />
				<circle r="5" fill="#7a3420" stroke="#f3cf78" stroke-width="1" />
			</svg>
		{/each}
	{/if}
</div>
