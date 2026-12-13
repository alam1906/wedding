<!--
	A fanous lantern hanging on a thin gold chain. Position it with `style` (left/top); `size` is the lantern width in
	px, `chain` the chain length. The whole lamp sways around the chain's anchor; the glow flickers softly.
-->
<script lang="ts">
	import { khatam } from './geometry.js';

	let {
		size = 56,
		chain = 90,
		variant = 'tall',
		sway = 6,
		delay = 0,
		fade = false,
		class: className = '',
		style = ''
	}: {
		size?: number;
		chain?: number;
		variant?: 'tall' | 'globe';
		sway?: number;
		delay?: number;
		/** Fade the top of the chain (for lamps that do not hang from the viewport's top edge). */
		fade?: boolean;
		class?: string;
		style?: string;
	} = $props();

	const uid = $props.id();
	const star = khatam(40, 86, 9);
	const smallStar = khatam(40, 84, 6.5);
</script>

<div
	class="hl-lantern {className}"
	aria-hidden="true"
	style="--size:{size}px;--chain:{chain}px;--sway:{sway}s;--delay:{delay}s;{style}"
>
	<div class="hl-lantern-swing">
		<span class="hl-lantern-chain" class:is-faded={fade}></span>
		<span class="hl-lantern-halo"></span>
		<svg class="hl-lantern-lamp" viewBox="0 0 80 172" focusable="false">
			<defs>
				<linearGradient id="{uid}-gold" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stop-color="#6f5221" />
					<stop offset="0.38" stop-color="#e9cd88" />
					<stop offset="0.62" stop-color="#c49b48" />
					<stop offset="1" stop-color="#5e4419" />
				</linearGradient>
				<radialGradient id="{uid}-glass" cx="50%" cy="54%" r="62%">
					<stop offset="0" stop-color="#fff8dc" />
					<stop offset="0.35" stop-color="#ffd98a" />
					<stop offset="0.78" stop-color="#e59a45" />
					<stop offset="1" stop-color="#a8581f" />
				</radialGradient>
			</defs>
			<circle cx="40" cy="5" r="3.6" fill="none" stroke="url(#{uid}-gold)" stroke-width="2" />
			<path d="M40 9V20" stroke="#c9a457" stroke-width="1.6" />
			<circle cx="40" cy="15" r="2.4" fill="url(#{uid}-gold)" />
			{#if variant === 'tall'}
				<path d="M27 34Q27 21 40 19Q53 21 53 34Z" fill="url(#{uid}-gold)" />
				<rect x="21" y="33" width="38" height="5" rx="1.5" fill="url(#{uid}-gold)" />
				<path d="M20 38H60L68 52H12Z" fill="url(#{uid}-gold)" />
				<path d="M13 52H67L60 122H20Z" fill="url(#{uid}-glass)" />
				<g fill="none" stroke="url(#{uid}-gold)" stroke-width="2.2" stroke-linejoin="round">
					<path d="M13 52H67L60 122H20Z" />
					<path d="M30 52L33 122M50 52L47 122" stroke-width="1.6" />
					<path d="M15.5 70H64.5M18 104H62" stroke-width="1.2" />
				</g>
				<path d={star} fill="none" stroke="#7a5a22" stroke-width="1.4" />
				<path
					d="M22 87l2.6-5 2.6 5-2.6 5zM53 87l2.6-5 2.6 5-2.6 5z"
					fill="#7a5a22"
					fill-opacity="0.55"
				/>
				<path d="M20 122H60L54 133H26Z" fill="url(#{uid}-gold)" />
				<path d="M30 133H50L40 150Z" fill="url(#{uid}-gold)" />
				<path d="M40 150V160" stroke="#c9a457" stroke-width="1.6" />
				<circle cx="40" cy="162" r="2.6" fill="url(#{uid}-gold)" />
			{:else}
				<path d="M30 33Q30 22 40 20Q50 22 50 33Z" fill="url(#{uid}-gold)" />
				<rect x="25" y="32" width="30" height="5" rx="1.5" fill="url(#{uid}-gold)" />
				<path d="M40 37C66 44 72 92 54 122H26C8 92 14 44 40 37Z" fill="url(#{uid}-glass)" />
				<g fill="none" stroke="url(#{uid}-gold)" stroke-width="2" stroke-linejoin="round">
					<path d="M40 37C66 44 72 92 54 122H26C8 92 14 44 40 37Z" />
					<path d="M40 37C52 56 54 98 47 122M40 37C28 56 26 98 33 122" stroke-width="1.4" />
					<path d="M17 66Q40 74 63 66M15 98Q40 106 65 98" stroke-width="1.1" />
				</g>
				<path d={smallStar} fill="none" stroke="#7a5a22" stroke-width="1.3" />
				<path d="M24 122H56L50 132H30Z" fill="url(#{uid}-gold)" />
				<path d="M33 132H47L40 146Z" fill="url(#{uid}-gold)" />
				<path d="M40 146V156" stroke="#c9a457" stroke-width="1.6" />
				<circle cx="40" cy="158" r="2.4" fill="url(#{uid}-gold)" />
			{/if}
		</svg>
	</div>
</div>

<style>
	.hl-lantern {
		position: absolute;
		top: 0;
		width: var(--size);
		pointer-events: none;
	}
	.hl-lantern-swing {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		transform-origin: 50% 0;
		animation: hl-sway var(--sway) ease-in-out var(--delay) infinite alternate;
		will-change: transform;
	}
	.hl-lantern-chain {
		display: block;
		width: 1.5px;
		height: var(--chain);
		background: repeating-linear-gradient(
			to bottom,
			rgb(222 192 120 / 0.9) 0 4px,
			rgb(222 192 120 / 0.15) 4px 6px
		);
	}
	.hl-lantern-chain.is-faded {
		mask-image: linear-gradient(to bottom, transparent, #000 70%);
	}
	.hl-lantern-lamp {
		display: block;
		width: var(--size);
		height: calc(var(--size) * 2.15);
		margin-top: -2px;
		overflow: visible;
		filter: drop-shadow(0 0 calc(var(--size) * 0.12) rgb(255 196 104 / 0.45));
	}
	.hl-lantern-halo {
		position: absolute;
		left: 50%;
		top: calc(var(--chain) + var(--size) * 1.08);
		width: calc(var(--size) * 3.4);
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgb(255 205 120 / 0.42) 0%,
			rgb(255 180 90 / 0.14) 38%,
			transparent 68%
		);
		animation: hl-flicker 3.2s ease-in-out var(--delay) infinite alternate;
	}
	@keyframes hl-sway {
		from {
			transform: rotate(-2.6deg);
		}
		to {
			transform: rotate(2.6deg);
		}
	}
	@keyframes hl-flicker {
		0% {
			opacity: 0.75;
		}
		40% {
			opacity: 1;
		}
		55% {
			opacity: 0.82;
		}
		100% {
			opacity: 0.96;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hl-lantern-swing,
		.hl-lantern-halo {
			animation: none;
		}
	}
</style>
