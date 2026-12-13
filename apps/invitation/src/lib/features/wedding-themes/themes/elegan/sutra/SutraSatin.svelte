<script lang="ts">
	import { closingDrape, coverDrape } from './geometry.js';

	// Draped satin: a static base plus blurred shadow and highlight layers. The blur is rasterised once;
	// "breathing" only moves the composited layers (transform), so it stays cheap on phones.
	let {
		variant = 'cover',
		still = false
	}: {
		variant?: 'cover' | 'closing';
		/** No breathing (used for small panels). */
		still?: boolean;
	} = $props();

	const uid = $props.id();
	const drape = $derived(variant === 'closing' ? closingDrape : coverDrape);
</script>

<div class="ss-satin ss-{variant}" class:ss-still={still} aria-hidden="true">
	<svg class="ss-layer ss-base" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
		<defs>
			<linearGradient id="{uid}-base" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color="#b48f9e" />
				<stop offset="0.34" stop-color="#d9c2c5" />
				<stop offset="0.7" stop-color="#eadcda" />
				<stop offset="1" stop-color="#ddc8c9" />
			</linearGradient>
			<filter
				id="{uid}-deep"
				filterUnits="userSpaceOnUse"
				x="-300"
				y="-300"
				width="1600"
				height="1600"
			>
				<feGaussianBlur stdDeviation="46" />
			</filter>
		</defs>
		<rect x="-200" y="-200" width="1400" height="1400" fill="url(#{uid}-base)" />
		<g filter="url(#{uid}-deep)" fill="#5b3a4a">
			{#each drape.deep as fold, index (index)}
				<path d={fold.d} opacity={fold.opacity} />
			{/each}
		</g>
	</svg>
	<div class="ss-move ss-move-a">
		<svg class="ss-layer" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
			<defs>
				<filter
					id="{uid}-shade"
					filterUnits="userSpaceOnUse"
					x="-300"
					y="-300"
					width="1600"
					height="1600"
				>
					<feGaussianBlur stdDeviation="20" />
				</filter>
			</defs>
			<g filter="url(#{uid}-shade)" fill="#6a4657">
				{#each drape.shadows as fold, index (index)}
					<path d={fold.d} opacity={fold.opacity} />
				{/each}
			</g>
		</svg>
	</div>
	<div class="ss-move ss-move-b">
		<svg class="ss-layer" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
			<defs>
				<filter
					id="{uid}-light"
					filterUnits="userSpaceOnUse"
					x="-300"
					y="-300"
					width="1600"
					height="1600"
				>
					<feGaussianBlur stdDeviation="3.5" />
				</filter>
				<filter
					id="{uid}-glow"
					filterUnits="userSpaceOnUse"
					x="-300"
					y="-300"
					width="1600"
					height="1600"
				>
					<feGaussianBlur stdDeviation="18" />
				</filter>
			</defs>
			<g filter="url(#{uid}-glow)" fill="#fffaf8">
				{#each drape.glows as fold, index (index)}
					<path d={fold.d} opacity={fold.opacity} />
				{/each}
			</g>
			<g filter="url(#{uid}-light)" fill="#ffffff">
				{#each drape.lights as fold, index (index)}
					<path d={fold.d} opacity={fold.opacity} />
				{/each}
			</g>
		</svg>
	</div>
	<div class="ss-sheen"></div>
	<div class="ss-weave"></div>
</div>

<style>
	.ss-satin {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
		background: #e3d2d1;
		contain: strict;
	}
	.ss-layer {
		position: absolute;
		inset: -8%;
		width: 116%;
		height: 116%;
		display: block;
	}
	.ss-move {
		position: absolute;
		inset: 0;
		will-change: transform;
		transform-origin: 0 0;
	}
	.ss-move-a {
		animation: ss-breathe-a 13s ease-in-out infinite alternate;
	}
	.ss-move-b {
		animation: ss-breathe-b 9.5s ease-in-out infinite alternate;
	}
	.ss-still .ss-move,
	.ss-still .ss-sheen {
		animation: none;
	}
	@keyframes ss-breathe-a {
		from {
			transform: rotate(0deg) scale(1);
		}
		to {
			transform: rotate(1.3deg) scale(1.03);
		}
	}
	@keyframes ss-breathe-b {
		from {
			transform: rotate(-0.4deg) scale(1.01) translate3d(0, 0, 0);
		}
		to {
			transform: rotate(1.6deg) scale(1.035) translate3d(-0.6%, 0.4%, 0);
		}
	}
	/* A slow band of light gliding over the fabric. */
	.ss-sheen {
		position: absolute;
		inset: -50% -100%;
		background: linear-gradient(
			112deg,
			transparent 38%,
			rgb(255 255 255 / 0.05) 44%,
			rgb(255 255 255 / 0.34) 50%,
			rgb(255 255 255 / 0.05) 56%,
			transparent 62%
		);
		will-change: transform;
		animation: ss-sheen 15s cubic-bezier(0.45, 0, 0.55, 1) infinite;
	}
	@keyframes ss-sheen {
		0% {
			transform: translate3d(-30%, 0, 0);
		}
		60%,
		100% {
			transform: translate3d(30%, 0, 0);
		}
	}
	/* Fine satin weave — barely there. */
	.ss-weave {
		position: absolute;
		inset: 0;
		opacity: 0.5;
		background: repeating-linear-gradient(
			-38deg,
			rgb(255 255 255 / 0.05) 0 1px,
			transparent 1px 3px
		);
	}
	.ss-closing .ss-base,
	.ss-closing .ss-move {
		transform: scale(-1, -1);
	}
	.ss-closing .ss-move-a,
	.ss-closing .ss-move-b {
		animation: none;
		transform-origin: 50% 50%;
	}
	@media (prefers-reduced-motion: reduce) {
		.ss-move,
		.ss-sheen {
			animation: none;
		}
	}
</style>
