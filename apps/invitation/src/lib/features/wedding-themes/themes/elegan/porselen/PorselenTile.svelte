<script lang="ts" module>
	import { cornerSpray } from './painting.js';

	const CORNER = cornerSpray(120);
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';
	import PorselenInk from './PorselenInk.svelte';

	/** A glazed tile: thin cobalt double rule with a painted spray in each corner (azulejo / Peranakan). */
	let { class: className = '', children }: { class?: string; children: Snippet } = $props();
</script>

<div class="po-tile {className}">
	{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
		<svg
			class="po-tile-corner po-tile-{corner}"
			viewBox="0 0 120 120"
			aria-hidden="true"
			focusable="false"
			style="--po-line: 1.6px; --po-hair: 1px"
		>
			<PorselenInk layers={CORNER} />
		</svg>
	{/each}
	<div class="po-tile-body">{@render children()}</div>
</div>

<style>
	.po-tile {
		--corner: clamp(3.6rem, 9vw, 5.25rem);
		position: relative;
		background:
			radial-gradient(120% 80% at 20% 0%, #ffffff 0 40%, transparent 70%),
			linear-gradient(160deg, #ffffff, #f4f6fa);
		box-shadow:
			0 1px 0 rgba(255, 255, 255, 0.9) inset,
			0 0 0 1px rgba(31, 63, 140, 0.1),
			0 18px 40px -22px rgba(28, 42, 74, 0.35);
		border-radius: 6px;
		overflow: hidden;
	}
	.po-tile::before,
	.po-tile::after {
		content: '';
		position: absolute;
		pointer-events: none;
		border: solid var(--po-cobalt, #1f3f8c);
	}
	.po-tile::before {
		inset: 0.55rem;
		border-width: 2.5px;
		border-radius: 3px;
	}
	.po-tile::after {
		inset: 0.9rem;
		border-width: 1px;
		border-radius: 2px;
	}
	.po-tile-corner {
		position: absolute;
		width: var(--corner);
		height: var(--corner);
		overflow: visible;
		pointer-events: none;
	}
	.po-tile-tl {
		top: 0.9rem;
		left: 0.9rem;
	}
	.po-tile-tr {
		top: 0.9rem;
		right: 0.9rem;
		transform: scaleX(-1);
	}
	.po-tile-bl {
		bottom: 0.9rem;
		left: 0.9rem;
		transform: scaleY(-1);
	}
	.po-tile-br {
		bottom: 0.9rem;
		right: 0.9rem;
		transform: scale(-1);
	}
	.po-tile-body {
		position: relative;
		z-index: 1;
	}
</style>
