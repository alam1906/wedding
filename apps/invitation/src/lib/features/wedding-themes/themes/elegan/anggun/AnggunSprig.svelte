<script lang="ts">
	import { looseBranch, sprigDivider } from './botanical.js';

	type Props = {
		variant?: 'divider' | 'branch';
		class?: string;
	};

	let { variant = 'divider', class: className = '' }: Props = $props();
	const uid = $props.id();
	const divider = sprigDivider();
	const branch = looseBranch();
	const art = $derived(variant === 'divider' ? divider : branch);
	const box = $derived(variant === 'divider' ? '0 0 240 36' : '0 0 140 320');
</script>

<svg class="ag-sprig ag-sprig--{variant} {className}" viewBox={box} aria-hidden="true">
	<defs>
		<linearGradient id="{uid}-foil" x1="0" y1="0" x2="1" y2="1">
			<stop offset="0" stop-color="#86683d" />
			<stop offset="0.45" stop-color="#b39264" />
			<stop offset="0.55" stop-color="#cdb28a" />
			<stop offset="1" stop-color="#8f7146" />
		</linearGradient>
	</defs>
	<g stroke="url(#{uid}-foil)" fill="none" stroke-linecap="round" stroke-linejoin="round">
		<path d={art.lines} stroke-width={variant === 'divider' ? 0.9 : 1.1} />
		<path d={art.hatch} stroke-width={variant === 'divider' ? 0.5 : 0.65} />
		{#each art.berries as [cx, cy, r], index (index)}
			<circle {cx} {cy} {r} stroke-width="0.8" />
		{/each}
	</g>
</svg>

<style>
	.ag-sprig {
		display: block;
		height: auto;
		overflow: visible;
	}
	.ag-sprig--divider {
		width: min(15rem, 70%);
		margin-inline: auto;
	}
	.ag-sprig--branch {
		width: 100%;
	}
</style>
