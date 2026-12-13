<!--
	The night sky behind the whole invitation: a fixed, viewport-sized layer (cheap to composite) with three
	twinkling star layers, pulsing four-point glints, a faint milky haze and an occasional shooting star.
-->
<script lang="ts">
	import { glints, sparkle, starLayer } from './geometry.js';

	const layers = [
		{ stars: starLayer(11, 54, 0.8, 1.5), duration: 5.2, delay: 0 },
		{ stars: starLayer(23, 34, 1.1, 2), duration: 7.4, delay: -2.4 },
		{ stars: starLayer(37, 16, 1.8, 2.8, 1.6), duration: 9.6, delay: -5.1 }
	];
	const sparks = glints(51, 9);
	const sparkPath = sparkle(12, 12, 11.5, 0.14);
</script>

<div class="hl-sky" aria-hidden="true">
	<div class="hl-sky-haze"></div>
	{#each layers as layer, index (index)}
		<div
			class="hl-sky-layer hl-sky-layer-{index}"
			style="--twinkle:{layer.duration}s;--twinkle-delay:{layer.delay}s"
		>
			{#each layer.stars as star, i (i)}
				<span
					style="left:{star.x}%;top:{star.y}%;width:{star.size}px;height:{star.size}px;background:{star.tint}"
				></span>
			{/each}
		</div>
	{/each}
	{#each sparks as glint, index (index)}
		<svg
			class="hl-sky-glint"
			viewBox="0 0 24 24"
			style="left:{glint.x}%;top:{glint.y}%;width:{glint.size}px;height:{glint.size}px;--d:{glint.delay}s;--t:{glint.duration}s"
			focusable="false"
		>
			<path d={sparkPath} fill={index % 3 === 0 ? '#f6dfa0' : '#f4f1ff'} />
		</svg>
	{/each}
	<span class="hl-sky-meteor"></span>
</div>

<style>
	.hl-sky {
		position: fixed;
		inset: 0;
		z-index: 0;
		overflow: hidden;
		pointer-events: none;
		background:
			radial-gradient(90% 55% at 78% 8%, rgb(143 163 217 / 0.16), transparent 70%),
			radial-gradient(120% 60% at 50% 112%, rgb(66 84 160 / 0.42), transparent 70%),
			linear-gradient(180deg, #050919 0%, #0a1030 34%, #111a47 72%, #1a2459 100%);
	}
	.hl-sky-haze {
		position: absolute;
		inset: -20% -30%;
		background:
			radial-gradient(40% 18% at 40% 38%, rgb(190 204 245 / 0.07), transparent 70%),
			radial-gradient(32% 14% at 66% 52%, rgb(212 176 106 / 0.05), transparent 70%);
		transform: rotate(-18deg);
	}
	.hl-sky-layer {
		position: absolute;
		inset: 0;
		animation: hl-twinkle var(--twinkle) ease-in-out var(--twinkle-delay) infinite alternate;
		will-change: opacity;
	}
	.hl-sky-layer span {
		position: absolute;
		border-radius: 50%;
	}
	.hl-sky-layer-2 span {
		box-shadow: 0 0 6px 1px rgb(255 244 214 / 0.55);
	}
	.hl-sky-glint {
		position: absolute;
		translate: -50% -50%;
		filter: drop-shadow(0 0 4px rgb(255 240 200 / 0.8));
		animation: hl-glint var(--t) ease-in-out var(--d) infinite;
	}
	.hl-sky-meteor {
		position: absolute;
		top: 14%;
		left: 62%;
		width: 140px;
		height: 1.5px;
		border-radius: 2px;
		background: linear-gradient(90deg, rgb(255 248 225 / 0.95), rgb(200 214 255 / 0));
		transform: rotate(-32deg) translateX(0);
		opacity: 0;
		animation: hl-meteor 13s ease-in 4s infinite;
	}
	@keyframes hl-twinkle {
		from {
			opacity: 1;
		}
		to {
			opacity: 0.3;
		}
	}
	@keyframes hl-glint {
		0%,
		100% {
			opacity: 0.15;
			transform: scale(0.45) rotate(0deg);
		}
		50% {
			opacity: 1;
			transform: scale(1) rotate(20deg);
		}
	}
	@keyframes hl-meteor {
		0%,
		88% {
			opacity: 0;
			transform: rotate(-32deg) translateX(0);
		}
		90% {
			opacity: 1;
		}
		97%,
		100% {
			opacity: 0;
			transform: rotate(-32deg) translateX(-420px);
		}
	}
	@media (max-width: 640px) {
		.hl-sky-layer-0 span:nth-child(3n) {
			display: none;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hl-sky-layer,
		.hl-sky-glint,
		.hl-sky-meteor {
			animation: none;
		}
		.hl-sky-glint {
			opacity: 0.7;
		}
	}
</style>
