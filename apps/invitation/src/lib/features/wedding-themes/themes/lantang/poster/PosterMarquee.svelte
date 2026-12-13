<script lang="ts">
	type Tone = 'lime' | 'tomato' | 'white';
	let {
		items,
		tone = 'lime',
		tilt = 0,
		reverse = false,
		duration = 46
	}: {
		items: string[];
		tone?: Tone;
		tilt?: number;
		reverse?: boolean;
		duration?: number;
	} = $props();
	// Enough repeats that one group is always wider than a 1920px viewport.
	const group = $derived([...items, ...items, ...items]);
</script>

<div
	class="mq mq-{tone}"
	class:mq-reverse={reverse}
	style:--tilt="{tilt}deg"
	style:--duration="{duration}s"
	aria-hidden="true"
>
	<div class="mq-track">
		{#each [0, 1] as copy (copy)}
			<div class="mq-group">
				{#each group as item, index (index)}
					<span class="mq-item">{item}</span>
					<svg class="mq-star" viewBox="0 0 24 24" focusable="false">
						<path
							d="M12 0l2.6 8.2L22.4 4.4l-4 7.6L24 12l-5.6 0 4 7.6-7.8-3.8L12 24l-2.6-8.2-7.8 3.8 4-7.6L0 12l5.6 0-4-7.6 7.8 3.8z"
						/>
					</svg>
				{/each}
			</div>
		{/each}
	</div>
</div>

<style>
	.mq {
		--bg: #b9f24a;
		position: relative;
		z-index: 2;
		overflow: hidden;
		width: calc(100% + 2rem);
		margin-inline: -1rem;
		padding-block: 0.65rem 0.5rem;
		background: var(--bg);
		color: #111;
		border-block: 3px solid #111;
		transform: rotate(var(--tilt));
		pointer-events: none;
		user-select: none;
	}
	.mq-tomato {
		--bg: #ff5a36;
	}
	.mq-white {
		--bg: #fff;
	}
	.mq-track {
		display: flex;
		width: max-content;
		animation: mq-run var(--duration) linear infinite;
	}
	.mq-reverse .mq-track {
		animation-direction: reverse;
	}
	.mq-group {
		display: flex;
		flex: none;
		align-items: center;
	}
	.mq-item {
		padding-inline: 1rem;
		font-family: 'Poster Anton', Impact, 'Arial Narrow', sans-serif;
		font-size: clamp(1.2rem, 2.6vw, 1.9rem);
		line-height: 1;
		letter-spacing: 0.03em;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.mq-star {
		flex: none;
		width: clamp(0.85rem, 1.6vw, 1.15rem);
		height: auto;
		fill: currentColor;
	}
	@keyframes mq-run {
		to {
			transform: translateX(-50%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.mq-track {
			animation: none;
		}
	}
</style>
