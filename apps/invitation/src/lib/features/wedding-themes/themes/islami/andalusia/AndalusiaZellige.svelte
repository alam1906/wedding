<script lang="ts">
	import { INK, KHATAM, star } from './geometry.js';

	type Props = {
		/** Band height in px; one row of 8-point stars is centred in it. */
		height?: number;
		/** `tile` = full-colour zellige, `quiet` = tonal tiles on a dark ground. */
		tone?: 'tile' | 'quiet' | 'terracotta';
		class?: string;
	};

	let { height = 28, tone = 'tile', class: className = '' }: Props = $props();
	const uid = $props.id();

	const COLORS = {
		tile: {
			ground: INK.terracotta,
			starA: INK.emerald,
			starB: INK.cobalt,
			heart: INK.saffron,
			grout: INK.cream,
			edge: INK.deep
		},
		terracotta: {
			ground: INK.cream,
			starA: INK.terracotta,
			starB: INK.emerald,
			heart: INK.saffron,
			grout: INK.surface,
			edge: INK.terracotta
		},
		quiet: {
			ground: '#0D4E42',
			starA: '#11604F',
			starB: '#0F574A',
			heart: '#1B6E5B',
			grout: '#0A4037',
			edge: '#D7A23F'
		}
	} as const;

	// Star-and-cross: khatam stars on a checkerboard, the crosses are the ground between them.
	const tile = $derived(Math.max(16, height));
	const h = $derived(tile / 4);
	const colors = $derived(COLORS[tone]);
	const stars = $derived([
		{ x: 0, y: 0, fill: colors.starA },
		{ x: tile, y: 0, fill: colors.starA },
		{ x: 0, y: tile, fill: colors.starA },
		{ x: tile, y: tile, fill: colors.starA },
		{ x: tile / 2, y: tile / 2, fill: colors.starB }
	]);
</script>

<svg
	class={['an-zellige', className]}
	width="100%"
	{height}
	aria-hidden="true"
	focusable="false"
	preserveAspectRatio="none"
>
	<defs>
		<pattern
			id="{uid}-tile"
			width={tile}
			height={tile}
			patternUnits="userSpaceOnUse"
			patternTransform="translate(0 {height / 2 - tile / 2})"
		>
			<rect width={tile} height={tile} fill={colors.ground} />
			{#each stars as s, index (index)}
				<path
					d={star(s.x, s.y, h * Math.SQRT2, h * Math.SQRT2 * KHATAM)}
					fill={s.fill}
					stroke={colors.grout}
					stroke-width={Math.max(0.8, h * 0.14)}
					stroke-linejoin="round"
				/>
				<path d={star(s.x, s.y, h * 0.62, h * 0.62 * KHATAM, 8, Math.PI / 8)} fill={colors.heart} />
			{/each}
			<path
				d={star(tile / 2, 0, h * 0.22, h * 0.1, 4, Math.PI / 4)}
				fill={colors.grout}
				opacity="0.9"
			/>
			<path
				d={star(0, tile / 2, h * 0.22, h * 0.1, 4, Math.PI / 4)}
				fill={colors.grout}
				opacity="0.9"
			/>
		</pattern>
	</defs>
	<rect width="100%" {height} fill="url(#{uid}-tile)" />
	<rect width="100%" height="1.5" fill={colors.edge} />
	<rect y={height - 1.5} width="100%" height="1.5" fill={colors.edge} />
</svg>

<style>
	.an-zellige {
		display: block;
		width: 100%;
	}
</style>
