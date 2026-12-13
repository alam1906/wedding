<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { CeriaFrameKind } from '../ceria-types.js';
	import { GLINT, GROOVY, petals } from './groovy.js';
	// Portraits sit in a rounded arch window ringed by rainbow stripes, with a daisy sticker;
	// stories play on a rounded retro TV screen with rabbit-ear antennas.
	let { kind, children }: { kind: CeriaFrameKind; children: Snippet } = $props();
</script>

<div class="cr-frame gv-frame" data-kind={kind}>
	<div class="gv-frame-photo">{@render children()}</div>
	{#if kind === 'portrait'}
		<svg class="gv-frame-daisy" viewBox="-30 -30 60 60" aria-hidden="true">
			{#each petals(12, 8) as angle (angle)}
				<ellipse
					cy="-15"
					rx="6"
					ry="12"
					transform={`rotate(${angle})`}
					fill={GROOVY.paper}
					stroke={GROOVY.choc}
					stroke-width="2.2"
				/>
			{/each}
			<circle r="9.5" fill={GROOVY.mustard} stroke={GROOVY.choc} stroke-width="2.2" />
			<circle r="5" fill={GROOVY.orange} />
		</svg>
		<svg class="gv-frame-glint" viewBox="-1 -1 2 2" aria-hidden="true">
			<path d={GLINT} fill={GROOVY.tomato} />
		</svg>
	{:else}
		<svg class="gv-frame-antenna" viewBox="0 0 120 60" aria-hidden="true">
			<path
				d="M60 54 L28 8 M60 54 L94 4"
				stroke={GROOVY.choc}
				stroke-width="4"
				stroke-linecap="round"
			/>
			<circle cx="28" cy="8" r="6" fill={GROOVY.tomato} stroke={GROOVY.choc} stroke-width="3" />
			<circle cx="94" cy="4" r="6" fill={GROOVY.mustard} stroke={GROOVY.choc} stroke-width="3" />
			<path
				d="M38 60 C38 44 82 44 82 60 Z"
				fill={GROOVY.orange}
				stroke={GROOVY.choc}
				stroke-width="3"
			/>
		</svg>
		<span class="gv-frame-knob" aria-hidden="true"></span>
	{/if}
</div>
