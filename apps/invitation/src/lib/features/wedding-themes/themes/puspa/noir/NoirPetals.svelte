<script lang="ts">
	type Props = { count?: number; class?: string };
	let { count = 10, class: className = '' }: Props = $props();

	const tones = ['crimson', 'blush', 'crimson', 'cream'] as const;
	// Deterministic scatter (golden-ratio sequence) so server and client markup match.
	const petals = $derived(
		Array.from({ length: count }, (_, i) => {
			const u = (i * 0.618034 + 0.13) % 1;
			const v = (i * 0.414214 + 0.37) % 1;
			return {
				x: 4 + u * 92,
				size: 9 + v * 9,
				duration: 13 + ((i * 7) % 9),
				delay: -((i * 3.7) % 16),
				sway: 18 + v * 42,
				rot: Math.round(u * 360),
				tone: tones[i % tones.length]
			};
		})
	);
</script>

<div class={['npt', className]} aria-hidden="true">
	{#each petals as petal, index (index)}
		<span
			class="npt-fall"
			style:left="{petal.x}%"
			style:animation-duration="{petal.duration}s"
			style:animation-delay="{petal.delay}s"
		>
			<span
				class="npt-petal npt-{petal.tone}"
				style:--s="{petal.size}px"
				style:--sway="{petal.sway}px"
				style:--r="{petal.rot}deg"
				style:animation-duration="{petal.duration / 3.2}s"
				style:animation-delay="{petal.delay}s"
			></span>
		</span>
	{/each}
</div>

<style>
	.npt {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		z-index: 3;
	}
	.npt-fall {
		position: absolute;
		top: 0;
		animation-name: npt-fall;
		animation-timing-function: linear;
		animation-iteration-count: infinite;
		will-change: transform;
	}
	.npt-petal {
		display: block;
		width: var(--s);
		height: calc(var(--s) * 1.25);
		border-radius: 52% 48% 50% 50% / 68% 68% 32% 32%;
		opacity: 0.85;
		animation-name: npt-sway;
		animation-timing-function: ease-in-out;
		animation-iteration-count: infinite;
		animation-direction: alternate;
		box-shadow: inset -2px -3px 4px rgb(0 0 0 / 0.35);
	}
	.npt-crimson {
		background: radial-gradient(circle at 30% 25%, #e46a70, #9c2f3b 55%, #3a0d14);
	}
	.npt-blush {
		background: radial-gradient(circle at 30% 25%, #fbe0d6, #d99a90 55%, #5a2629);
	}
	.npt-cream {
		background: radial-gradient(circle at 30% 25%, #fff6e8, #e9cfae 55%, #6f5038);
	}
	@keyframes npt-fall {
		from {
			transform: translate3d(0, -8vh, 0);
		}
		to {
			transform: translate3d(0, 108vh, 0);
		}
	}
	@keyframes npt-sway {
		from {
			transform: translate3d(calc(var(--sway) * -1), 0, 0) rotate(var(--r)) rotateX(10deg);
		}
		to {
			transform: translate3d(var(--sway), 0, 0) rotate(calc(var(--r) + 150deg)) rotateX(65deg);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.npt {
			display: none;
		}
	}
</style>
