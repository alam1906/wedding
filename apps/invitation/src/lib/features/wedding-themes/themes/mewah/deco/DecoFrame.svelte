<script lang="ts">
	import type { Snippet } from 'svelte';
	import { stepped } from './geometry.js';

	/**
	 * Gold-leaf double-line frame with Art Deco silhouettes. The same clip-path is applied to every nested
	 * layer, which keeps the inset lines perfectly even (stepped and semicircular shapes stay concentric).
	 */
	let {
		shape = 'tower',
		steps = 3,
		className = '',
		children
	}: {
		shape?: 'tower' | 'arch' | 'card';
		steps?: number;
		className?: string;
		children: Snippet;
	} = $props();

	const clip = $derived(
		shape === 'arch'
			? 'inset(0 round 999px 999px 0 0)'
			: stepped(steps, 'var(--step, 10px)', shape === 'tower' ? 'top' : 'all')
	);
</script>

<div class="df df-{shape} {className}" style="--clip: {clip}">
	<div class="df-gap">
		<div class="df-line">
			<div class="df-body">{@render children()}</div>
		</div>
	</div>
</div>

<style>
	.df {
		position: relative;
		padding: var(--df-outer, 2px);
		background: linear-gradient(
			135deg,
			#8c6a2a 0%,
			#e9cf85 26%,
			#b48a35 48%,
			#f6e3a6 70%,
			#9c7630 100%
		);
		clip-path: var(--clip);
	}
	.df-gap {
		height: 100%;
		padding: var(--df-gap, 6px);
		background: var(--df-gap-bg, #0d0d0d);
		clip-path: var(--clip);
	}
	.df-line {
		height: 100%;
		padding: 1px;
		background: rgb(201 162 74 / 0.75);
		clip-path: var(--clip);
	}
	.df-body {
		position: relative;
		height: 100%;
		overflow: hidden;
		background: var(--df-bg, #121110);
		clip-path: var(--clip);
	}
</style>
