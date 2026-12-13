<script lang="ts" module>
	import { boat, mountain, pine, seeded, tree, wave } from './peta-art.js';

	export type TerrainKind = 'mountains' | 'forest' | 'lake' | 'sea' | 'island';

	const RANGE = [
		{ x: 70, y: 112, w: 86, h: 74 },
		{ x: 130, y: 104, w: 96, h: 90 },
		{ x: 186, y: 114, w: 74, h: 60 },
		{ x: 100, y: 126, w: 60, h: 34 },
		{ x: 164, y: 128, w: 58, h: 30 }
	].map((m) => mountain(m.x, m.y, m.w, m.h));

	const random = seeded(7);
	const WOOD = Array.from({ length: 17 }, (_, index) => {
		const col = index % 6;
		const row = Math.floor(index / 6);
		const x = 52 + col * 27 + (row % 2) * 13 + (random() - 0.5) * 8;
		const y = 62 + row * 26 + (random() - 0.5) * 6;
		return index % 3 === 1 ? { pine: pine(x, y + 9, 26) } : { round: tree(x, y, 20) };
	});
	const POND = 'M48 86 C44 56 104 42 150 50 C196 58 206 92 178 108 C150 124 56 122 48 86 Z';
	const ISLE = 'M72 98 C66 76 98 62 128 66 C160 70 178 88 166 104 C152 120 82 120 72 98 Z';
	const SEA_WAVES = [
		[40, 60, 16],
		[96, 46, 14],
		[200, 66, 16],
		[60, 118, 14],
		[170, 128, 16],
		[220, 108, 12]
	].map(([x, y, s]) => wave(x, y, s));
	const SHIP = boat(128, 104, 74);
	const PALM =
		'M118 80 C120 66 122 56 126 46 M126 46 C116 40 106 44 100 52 M126 46 C120 36 126 30 134 30 M126 46 C136 40 146 44 150 52 M126 46 C134 36 128 28 118 30';
</script>

<script lang="ts">
	/** Small engraved vignette (mountains, forest, lake, sea with a pinisi boat, island) with a place name. */
	let { kind, label = '' }: { kind: TerrainKind; label?: string } = $props();
</script>

<svg class="terrain" viewBox="0 0 240 160" aria-hidden="true" focusable="false">
	{#if kind === 'mountains'}
		{#each RANGE as peak, index (index)}
			<path d={peak.outline + ' Z'} class="paper" />
			<path d={peak.outline} class="ink" />
			<path d={peak.hatch} class="hatch" />
		{/each}
		<path d={RANGE[1].snow} class="ink thin" />
		<path d="M18 134 Q60 126 100 134 T180 132 T228 136" class="ink thin" />
	{:else if kind === 'forest'}
		{#each WOOD as item, index (index)}
			{#if item.pine}
				<path d={item.pine.trunk} class="ink" />
				<path d={item.pine.crown} class="leaf" />
			{:else if item.round}
				<path d={item.round.trunk} class="ink" />
				<path d={item.round.crown} class="leaf" />
				<path d={item.round.shade} class="ink thin" />
			{/if}
		{/each}
		<path d="M24 136 Q80 128 130 136 T226 134" class="ink thin" />
	{:else if kind === 'lake'}
		<path d={POND} class="ripple" transform="translate(120 82) scale(1.16) translate(-120 -82)" />
		<path d={POND} class="ripple" transform="translate(120 82) scale(1.08) translate(-120 -82)" />
		<path d={POND} class="water" />
		<path d="M92 82 q8 -4 16 0 M126 92 q8 -4 16 0 M110 70 q6 -3 12 0" class="sea thin" />
		<path
			d="M196 100 v-16 M202 102 v-22 M208 100 v-14 M36 104 v-14 M42 106 v-20"
			class="ink thin"
		/>
	{:else if kind === 'sea'}
		{#each SEA_WAVES as d, index (index)}<path {d} class="sea" />{/each}
		<path d={SHIP.sails} class="sail" />
		<path d={SHIP.masts} class="ink" />
		<path d={SHIP.hull} class="hull" />
		<path d="M70 112 q16 -5 32 0 q16 -5 32 0 q16 -5 32 0" class="sea" />
	{:else}
		<path d={ISLE} class="ripple" transform="translate(120 90) scale(1.3) translate(-120 -90)" />
		<path d={ISLE} class="ripple" transform="translate(120 90) scale(1.15) translate(-120 -90)" />
		<path d={ISLE} class="paper ink" />
		<path d={PALM} class="ink" />
		<path d="M196 60 q8 -5 16 0 M30 130 q8 -5 16 0 M188 132 q8 -5 16 0" class="sea" />
	{/if}
	{#if label}
		<text x="120" y="154">{label}</text>
	{/if}
</svg>

<style>
	.terrain {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ink {
		stroke: var(--peta-ink, #2b3a40);
		stroke-width: 1.6;
	}
	.thin {
		stroke-width: 1;
	}
	.paper {
		fill: var(--peta-paper, #f1e8d4);
	}
	.hatch {
		stroke: var(--peta-sepia, #5a4a36);
		stroke-width: 1;
	}
	.leaf {
		fill: var(--peta-leaf, #c9d0b4);
		stroke: var(--peta-ink, #2b3a40);
		stroke-width: 1.3;
	}
	.ripple {
		stroke: var(--peta-teal, #2f6f7e);
		stroke-width: 1;
		opacity: 0.4;
	}
	.water {
		fill: var(--peta-sea, #dcd9c4);
		stroke: var(--peta-teal, #2f6f7e);
		stroke-width: 1.6;
	}
	.sea {
		stroke: var(--peta-teal, #2f6f7e);
		stroke-width: 1.5;
	}
	.sail {
		fill: var(--peta-paper-2, #faf4e6);
		stroke: var(--peta-ink, #2b3a40);
		stroke-width: 1.3;
	}
	.hull {
		fill: var(--peta-sepia-fill, #8a6a45);
		stroke: var(--peta-ink, #2b3a40);
		stroke-width: 1.3;
	}
	text {
		fill: var(--peta-ink-soft, #4a585b);
		font-family: var(--peta-display, Georgia, serif);
		font-style: italic;
		font-size: 15px;
		letter-spacing: 1.5px;
		text-anchor: middle;
	}
</style>
