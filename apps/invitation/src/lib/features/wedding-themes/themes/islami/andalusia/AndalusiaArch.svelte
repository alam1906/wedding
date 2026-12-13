<script lang="ts">
	import type { Snippet } from 'svelte';
	import { INK, frameArch, horseshoeArc, horseshoeMask, springing, voussoirs } from './geometry.js';

	type Props = {
		/** Frame proportions (viewBox units); the element keeps this aspect ratio. */
		width?: number;
		height?: number;
		/** Number of striped voussoirs. */
		stones?: number;
		/** `stripe` = terracotta/cream (Córdoba), `emerald` = emerald/cream, `line` = thin outline only. */
		tone?: 'stripe' | 'emerald' | 'line';
		class?: string;
		children: Snippet;
	};

	let {
		width = 300,
		height = 420,
		stones = 19,
		tone = 'stripe',
		class: className = '',
		children
	}: Props = $props();

	const arch = $derived(frameArch(width, height, tone === 'line' ? 0.05 : 0.16));
	const mask = $derived(horseshoeMask(width, height, arch));
	const stonesPath = $derived(voussoirs(arch, stones));
	const inner = $derived(springing(arch));
	const outer = $derived(springing(arch, arch.R));
	const colors = $derived(
		tone === 'emerald'
			? [INK.emerald, INK.cream]
			: tone === 'line'
				? [INK.emerald, INK.emerald]
				: [INK.terracotta, INK.cream]
	);
</script>

<div class={['an-arch', className]} style:aspect-ratio="{width} / {height}">
	<div class="an-arch-window" style:mask-image={mask} style:-webkit-mask-image={mask}>
		{@render children()}
	</div>
	<svg viewBox="0 0 {width} {height}" aria-hidden="true" focusable="false">
		{#if tone !== 'line'}
			<!-- jambs -->
			{#each [-1, 1] as side (side)}
				<rect
					x={side < 0 ? arch.cx - outer.half : arch.cx + inner.half}
					y={inner.y}
					width={outer.half - inner.half}
					height={height - inner.y}
					fill={INK.cream}
					stroke={INK.brick}
					stroke-opacity="0.45"
					stroke-width="0.8"
				/>
			{/each}
			{#each stonesPath as d, index (index)}
				<path
					{d}
					fill={colors[index % 2]}
					stroke={INK.brick}
					stroke-opacity="0.5"
					stroke-width="0.7"
				/>
			{/each}
			<!-- imposts -->
			{#each [-1, 1] as side (side)}
				<rect
					x={side < 0 ? arch.cx - outer.half - 2 : arch.cx + inner.half}
					y={inner.y - 2}
					width={outer.half - inner.half + 2}
					height={outer.y - inner.y + 6}
					fill={INK.emerald}
				/>
			{/each}
		{/if}
		<path
			d={horseshoeArc(arch, arch.r)}
			fill="none"
			stroke={INK.emerald}
			stroke-width={tone === 'line' ? 1.4 : 1.6}
		/>
		<path d={horseshoeArc(arch, arch.R)} fill="none" stroke={INK.emerald} stroke-width="1.2" />
		{#if tone === 'line'}
			<path
				d="M{arch.cx - outer.half} {outer.y}V{height}M{arch.cx +
					outer.half} {outer.y}V{height}M{arch.cx - inner.half} {inner.y}V{height}M{arch.cx +
					inner.half} {inner.y}V{height}"
				stroke={INK.emerald}
				stroke-width="1.2"
			/>
		{/if}
	</svg>
</div>

<style>
	.an-arch {
		position: relative;
		width: 100%;
	}
	.an-arch-window {
		position: absolute;
		inset: 0;
		mask-size: 100% 100%;
		-webkit-mask-size: 100% 100%;
		mask-repeat: no-repeat;
		-webkit-mask-repeat: no-repeat;
		overflow: hidden;
	}
	.an-arch-window > :global(*) {
		width: 100%;
		height: 100%;
	}
	.an-arch-window :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
</style>
