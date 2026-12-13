<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CeriaFrameKind } from '../ceria-types.js';
	import { FRAME_BLOB, HEART, SPARKLE } from './candy.js';
	// Portraits sit in a jelly blob with a thick white sticker edge; stories are rounded stickers.
	let { kind, children }: { kind: CeriaFrameKind; children: Snippet } = $props();
	const uid = $props.id();
</script>

{#snippet heart()}
	<svg class="pp-frame-heart" viewBox="-60 -60 120 112" aria-hidden="true">
		<defs>
			<radialGradient id={`${uid}-heart`} cx="0.38" cy="0.32" r="0.8" fx="0.3" fy="0.24">
				<stop offset="0" stop-color="#FFE0EC" />
				<stop offset="0.45" stop-color="#FF8FB8" />
				<stop offset="1" stop-color="#E35A90" />
			</radialGradient>
		</defs>
		<g class="pp-jelly" style="--t: 3.4s">
			<path d={HEART} fill={`url(#${uid}-heart)`} stroke="#fff" stroke-width="9" />
			<path
				d="M-38 -16 C-40 -32 -32 -42 -20 -43"
				fill="none"
				stroke="#fff"
				stroke-width="8"
				stroke-linecap="round"
				opacity="0.8"
			/>
			<circle cx="-8" cy="-30" r="4.5" fill="#fff" opacity="0.9" />
		</g>
	</svg>
{/snippet}

<div class="cr-frame pp-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="pp-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-blob`} clipPathUnits="objectBoundingBox">
					<path d={FRAME_BLOB} />
				</clipPath>
			</defs>
		</svg>
		<svg class="pp-frame-shadow" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
			<path d={FRAME_BLOB} />
		</svg>
		<div class="pp-frame-photo" style={`clip-path: url(#${uid}-blob)`}>{@render children()}</div>
		<svg class="pp-frame-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
			<path d={FRAME_BLOB} vector-effect="non-scaling-stroke" />
		</svg>
		{@render heart()}
		<svg class="pp-frame-spark is-a" viewBox="-12 -12 24 24" aria-hidden="true">
			<path class="pp-sparkle" style="--t: 2.6s" d={SPARKLE} />
		</svg>
		<svg class="pp-frame-spark is-b" viewBox="-12 -12 24 24" aria-hidden="true">
			<path class="pp-sparkle" style="--t: 3.1s; --delay: 1.2s" d={SPARKLE} />
		</svg>
	{:else}
		<div class="pp-frame-photo is-card">{@render children()}</div>
		{@render heart()}
	{/if}
</div>
