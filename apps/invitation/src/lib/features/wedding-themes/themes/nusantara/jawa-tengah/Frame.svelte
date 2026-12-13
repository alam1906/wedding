<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	// Portraits sit in a pointed kluwung arch echoing the gunungan; stories in a carved panel.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const arch = 'M0 1 L0 0.34 C0 0.17 0.3 0.12 0.5 0 C0.7 0.12 1 0.17 1 0.34 L1 1 Z';
</script>

<div class="nus-frame jt-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="jt-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-arch`} clipPathUnits="objectBoundingBox">
					<path d={arch} />
				</clipPath>
			</defs>
		</svg>
		<div class="jt-frame-photo" style={`clip-path: url(#${uid}-arch)`}>{@render children()}</div>
		<svg class="jt-frame-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
			<path d={arch} />
		</svg>
		<svg
			class="jt-frame-line is-outer"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={arch} />
		</svg>
		<svg class="jt-frame-crest" viewBox="0 0 60 40" aria-hidden="true">
			<path
				d="M30 2 C34 9 37 16 40 24 C42 30 44 33 46 36 L14 36 C16 33 18 30 20 24 C23 16 26 9 30 2 Z"
				fill="#c9a04e"
				stroke="#f3d991"
				stroke-width="1"
			/>
			<path
				d="M30 12 L30 34 M30 20 L36 17 M30 20 L24 17 M30 27 L37 24 M30 27 L23 24"
				stroke="#3a2210"
				stroke-width="1.4"
				fill="none"
			/>
		</svg>
	{:else}
		<div class="jt-frame-photo is-panel">{@render children()}</div>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`jt-frame-corner is-${corner}`} viewBox="0 0 40 40" aria-hidden="true">
				<path d="M4 36 L4 4 L36 4" fill="none" stroke="#c9a04e" stroke-width="2" />
				<path d="M10 30 C10 16 16 10 30 10 C22 14 16 20 14 30 Z" fill="#c9a04e" opacity="0.85" />
			</svg>
		{/each}
	{/if}
</div>
