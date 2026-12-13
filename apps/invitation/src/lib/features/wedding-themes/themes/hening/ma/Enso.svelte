<script lang="ts">
	import { ENSO } from './brush.js';

	type Props = {
		/** `load`: paints itself on mount; `reveal`: paints when an ancestor gets `.is-in`; `none`: static. */
		draw?: 'load' | 'reveal' | 'none';
		/** A blurred, bled-out copy (used for the "ink in water" dissolve). */
		soft?: boolean;
		class?: string;
	};

	let { draw = 'none', soft = false, class: className = '' }: Props = $props();
	const uid = $props.id();
</script>

<svg
	class={['ma-enso', `is-${draw}`, soft && 'is-soft', className]}
	viewBox="0 0 400 400"
	aria-hidden="true"
	focusable="false"
>
	<defs>
		<filter
			id="{uid}-ink"
			x="-8%"
			y="-8%"
			width="116%"
			height="116%"
			color-interpolation-filters="sRGB"
		>
			{#if soft}
				<feGaussianBlur stdDeviation="10" />
			{:else}
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.07"
					numOctaves="3"
					seed="11"
					result="noise"
				/>
				<feDisplacementMap
					in="SourceGraphic"
					in2="noise"
					scale="5"
					xChannelSelector="R"
					yChannelSelector="G"
					result="rough"
				/>
				<feGaussianBlur in="rough" stdDeviation="0.4" />
			{/if}
		</filter>
		<mask id="{uid}-dry" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400">
			<path
				class="ma-enso__spine"
				d={ENSO.spine}
				pathLength="1"
				fill="none"
				stroke="#fff"
				stroke-width="50"
			/>
			{#if !soft}
				<g fill="none" stroke="#000" stroke-linecap="round">
					{#each ENSO.streaks as streak, index (index)}
						<path d={streak.d} stroke-width={streak.w} />
					{/each}
				</g>
			{/if}
		</mask>
	</defs>
	<g filter="url(#{uid}-ink)">
		<path d={ENSO.body} fill="currentColor" mask="url(#{uid}-dry)" />
	</g>
</svg>

<style>
	.ma-enso {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.ma-enso__spine {
		stroke-dasharray: 1 1;
		stroke-dashoffset: 0;
	}
	.is-load .ma-enso__spine {
		animation: ma-enso-paint 2.1s 0.35s cubic-bezier(0.55, 0.05, 0.3, 1) backwards;
	}
	.is-reveal .ma-enso__spine {
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 2.4s 0.2s cubic-bezier(0.55, 0.05, 0.3, 1);
	}
	:global(.is-in) .is-reveal .ma-enso__spine {
		stroke-dashoffset: 0;
	}
	@keyframes ma-enso-paint {
		from {
			stroke-dashoffset: 1;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.is-load .ma-enso__spine,
		.is-reveal .ma-enso__spine {
			animation: none;
			transition: none;
			stroke-dashoffset: 0;
		}
	}
</style>
