<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	import { PETAL, PETAL_ANGLES } from './kamboja.js';
	// Portraits stand in the stepped doorway of a kori agung bordered in prada; stories sit in a
	// prada border with gold patra curls at the corners.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const kori =
		'M0 1 L0 0.17 L0.1 0.17 L0.1 0.1 L0.24 0.1 L0.24 0.04 L0.76 0.04 L0.76 0.1 L0.9 0.1 L0.9 0.17 L1 0.17 L1 1 Z';
</script>

{#snippet prada(shape: 'kori' | 'box')}
	{#if shape === 'kori'}
		<path d={kori} />
		<path class="is-dots" d={kori} />
	{:else}
		<rect width="1" height="1" />
		<rect class="is-dots" width="1" height="1" />
	{/if}
{/snippet}

<div class="nus-frame bl-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="bl-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-kori`} clipPathUnits="objectBoundingBox">
					<path d={kori} />
				</clipPath>
			</defs>
		</svg>
		<div class="bl-frame-photo" style={`clip-path: url(#${uid}-kori)`}>{@render children()}</div>
		<svg class="bl-frame-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
			<path d={kori} />
		</svg>
		<svg
			class="bl-frame-line is-prada"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			{@render prada('kori')}
		</svg>
		<svg
			class="bl-frame-line is-outer"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={kori} />
		</svg>
		<svg class="bl-frame-crest" viewBox="-45 -22 90 44" aria-hidden="true">
			<g fill="none" stroke="#c9a13b" stroke-width="1.8" stroke-linecap="round">
				<path d="M-14 6 C-22 -2 -32 -2 -35 4 C-38 10 -32 14 -28 11 C-25 9 -27 5 -30 6" />
				<path d="M14 6 C22 -2 32 -2 35 4 C38 10 32 14 28 11 C25 9 27 5 30 6" />
				<path d="M-24 14 C-30 18 -38 18 -43 14 M24 14 C30 18 38 18 43 14" />
			</g>
			<g transform="translate(0 2) scale(0.78)">
				{#each PETAL_ANGLES as a (a)}
					<path
						d={PETAL}
						transform={`rotate(${a})`}
						fill="#fff8ec"
						stroke="#c9a13b"
						stroke-width="1"
					/>
				{/each}
				<circle r="4.4" fill="#f2b632" />
			</g>
		</svg>
	{:else}
		<div class="bl-frame-photo is-panel">{@render children()}</div>
		<svg
			class="bl-frame-line is-prada"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			{@render prada('box')}
		</svg>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`bl-frame-corner is-${corner}`} viewBox="0 0 40 40" aria-hidden="true">
				<path
					d="M6 34 C6 18 12 8 26 6 C18 10 14 16 14 22 C14 28 20 30 23 26 C25 23 22 20 20 22"
					fill="none"
					stroke="#c9a13b"
					stroke-width="2.4"
					stroke-linecap="round"
				/>
				<path d="M30 6 C34 3 38 4 40 6 C36 7 33 8 30 6 Z" fill="#c9a13b" />
				<circle cx="6" cy="36" r="2.4" fill="#8e1b1b" />
			</svg>
		{/each}
	{/if}
</div>
