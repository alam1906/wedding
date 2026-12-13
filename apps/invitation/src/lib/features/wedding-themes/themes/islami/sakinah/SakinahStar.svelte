<script lang="ts">
	import { starPath } from './sakinah-geometry.js';

	/** Tiny 8-point star. `variant="rule"` draws it between two hairlines as a divider. */
	let { variant = 'star', class: className = '' }: { variant?: 'star' | 'rule'; class?: string } =
		$props();
	const outer = starPath(12, 12, 10.5);
	const inner = starPath(12, 12, 5.2);
</script>

{#if variant === 'rule'}
	<span class="sk-rule {className}" aria-hidden="true">
		<span class="sk-rule__line"></span>
		<svg viewBox="0 0 24 24" width="14" height="14" focusable="false">
			<path d={outer} class="sk-star__outer" />
			<path d={inner} class="sk-star__inner" />
		</svg>
		<span class="sk-rule__line"></span>
	</span>
{:else}
	<svg class="sk-star {className}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
		<path d={outer} class="sk-star__outer" />
		<path d={inner} class="sk-star__inner" />
	</svg>
{/if}

<style>
	.sk-star {
		display: inline-block;
		width: 1em;
		height: 1em;
		overflow: visible;
	}
	.sk-star__outer {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.2;
		stroke-linejoin: round;
	}
	.sk-star__inner {
		fill: currentColor;
		opacity: 0.55;
	}
	.sk-rule {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.85rem;
		color: var(--sk-gold, #b88f5f);
	}
	.sk-rule svg {
		flex: none;
		overflow: visible;
	}
	.sk-rule__line {
		width: clamp(2.5rem, 12vw, 5.5rem);
		height: 1px;
		background: linear-gradient(90deg, transparent, currentColor);
		opacity: 0.7;
	}
	.sk-rule__line:last-child {
		background: linear-gradient(90deg, currentColor, transparent);
	}
</style>
