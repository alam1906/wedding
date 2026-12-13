<!--
	A moon that can show any phase. The lit part is the disc minus a "shadow" circle that slides right by
	`--phase × 2.1r`: 0 = new moon, ~0.15 = hilal, 1 = purnama. `--phase` can be passed as a prop or inherited,
	and the shadow transitions smoothly whenever it changes.
-->
<script lang="ts">
	let {
		phase = undefined,
		tilt = -24,
		detail = true,
		class: className = ''
	}: { phase?: number; tilt?: number; detail?: boolean; class?: string } = $props();

	const uid = $props.id();
</script>

<svg
	class="hl-moon {className}"
	viewBox="-110 -110 220 220"
	aria-hidden="true"
	focusable="false"
	style:--phase={phase}
>
	<defs>
		<radialGradient id="{uid}-lit" cx="38%" cy="36%" r="72%">
			<stop offset="0" stop-color="#fffcf1" />
			<stop offset="0.5" stop-color="#f8ecc8" />
			<stop offset="0.86" stop-color="#e8d197" />
			<stop offset="1" stop-color="#cfae6a" />
		</radialGradient>
		<radialGradient id="{uid}-dark" cx="40%" cy="38%" r="70%">
			<stop offset="0" stop-color="#1b2558" />
			<stop offset="0.75" stop-color="#111941" />
			<stop offset="1" stop-color="#0b1030" />
		</radialGradient>
		<filter id="{uid}-soft" x="-20%" y="-20%" width="140%" height="140%">
			<feGaussianBlur stdDeviation="5" />
		</filter>
		<mask id="{uid}-mask" maskUnits="userSpaceOnUse" x="-110" y="-110" width="220" height="220">
			<circle r="100" fill="#fff" />
			<circle class="hl-moon-shadow" r="101" fill="#000" />
		</mask>
	</defs>
	<g transform="rotate({tilt})">
		<circle class="hl-moon-dark" r="100" fill="url(#{uid}-dark)" />
		<g mask="url(#{uid}-mask)">
			<circle r="100" fill="url(#{uid}-lit)" />
			{#if detail}
				<g fill="#a9884e" opacity="0.2" filter="url(#{uid}-soft)">
					<path d="M-62 -30C-52 -52-22 -50-14 -34S-30 -6-48 -8-70 -14-62 -30Z" />
					<path d="M-30 14C-14 4 18 10 22 30S4 58-16 54-44 26-30 14Z" />
					<path d="M18 -52C32 -58 48 -48 46 -34S26 -22 18 -30 6 -46 18 -52Z" />
					<ellipse cx="50" cy="14" rx="11" ry="16" />
					<circle cx="-58" cy="36" r="7" />
				</g>
				<g fill="none" stroke="#c7a767" stroke-opacity="0.22" stroke-width="1.2">
					<circle cx="-20" cy="72" r="6" />
					<circle cx="62" cy="-48" r="4" />
					<circle cx="-74" cy="6" r="3.5" />
				</g>
			{/if}
		</g>
		<circle r="99.5" fill="none" stroke="#c8d4f5" stroke-opacity="0.2" stroke-width="1" />
	</g>
</svg>

<style>
	.hl-moon {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.hl-moon-dark {
		opacity: 0.94;
	}
	.hl-moon-shadow {
		transform: translateX(calc(var(--phase, 0.15) * 212px));
		transition: transform var(--phase-duration, 0.9s) cubic-bezier(0.45, 0, 0.2, 1);
	}
	@media (prefers-reduced-motion: reduce) {
		.hl-moon-shadow {
			transition: none;
		}
	}
</style>
