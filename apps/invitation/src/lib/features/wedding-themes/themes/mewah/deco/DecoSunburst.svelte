<script lang="ts">
	import { rays, spokes } from './geometry.js';

	let { count = 36, className = '' }: { count?: number; className?: string } = $props();
	const uid = $props.id();
	const wedges = $derived(rays(count, 16, 100, 74, 0.42));
	const lines = $derived(spokes(count, 22, 96));
</script>

<svg
	class="deco-burst {className}"
	viewBox="-100 -100 200 200"
	aria-hidden="true"
	focusable="false"
>
	<defs>
		<radialGradient id="{uid}-g" cx="0" cy="0" r="100" gradientUnits="userSpaceOnUse">
			<stop offset="0" stop-color="#f6e3a6" stop-opacity="0.95" />
			<stop offset="0.45" stop-color="#c9a24a" stop-opacity="0.75" />
			<stop offset="1" stop-color="#8a6a26" stop-opacity="0" />
		</radialGradient>
	</defs>
	<path d={wedges} fill="url(#{uid}-g)" />
	<path d={lines} stroke="url(#{uid}-g)" stroke-width="0.35" fill="none" />
	<circle r="30" fill="none" stroke="#c9a24a" stroke-opacity="0.55" stroke-width="0.4" />
	<circle
		r="44"
		fill="none"
		stroke="#c9a24a"
		stroke-opacity="0.35"
		stroke-width="0.3"
		stroke-dasharray="1 2.2"
	/>
	<circle r="64" fill="none" stroke="#c9a24a" stroke-opacity="0.22" stroke-width="0.3" />
</svg>

<style>
	.deco-burst {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
</style>
