<script lang="ts">
	import { INK } from './geometry.js';

	type Props = {
		/** Band height in px (three stepped tiers of pointed niches + hanging pendants). */
		height?: number;
		class?: string;
	};

	let { height = 56, class: className = '' }: Props = $props();
	const uid = $props.id();

	const n = (value: number) => Math.round(value * 100) / 100;
	const TIERS = 3;

	/** Pointed niche (cell) from (x, bottom) with apex at `top`; `inset` shrinks it toward its base centre. */
	function niche(x: number, width: number, top: number, bottom: number, inset = 0) {
		const w = width * (1 - inset);
		const left = x + (width - w) / 2;
		const t = top + (bottom - top) * inset;
		const mid = left + w / 2;
		const shoulder = t + (bottom - t) * 0.5;
		return `M${n(left)} ${n(bottom)}L${n(left)} ${n(shoulder)}C${n(left)} ${n(t + (bottom - t) * 0.2)} ${n(mid - w * 0.2)} ${n(t + (bottom - t) * 0.08)} ${n(mid)} ${n(t)}C${n(mid + w * 0.2)} ${n(t + (bottom - t) * 0.08)} ${n(left + w)} ${n(t + (bottom - t) * 0.2)} ${n(left + w)} ${n(shoulder)}L${n(left + w)} ${n(bottom)}Z`;
	}

	// A stepped, honeycomb-like cornice: every tier is a row of pointed niches, offset by half a cell from the
	// tier above, each niche carved twice (outer cell + deeper inner cell) so the band reads as muqarnas.
	const band = $derived.by(() => {
		const body = height * 0.82;
		const tier = body / TIERS;
		const width = Math.max(18, tier * 1.05);
		const cells: { outer: string; inner: string; tint: string; apex: [number, number] }[] = [];
		for (let k = 0; k < TIERS; k++) {
			const y0 = k * tier;
			const y1 = y0 + tier;
			const offset = k % 2 ? width / 2 : 0;
			for (let i = -1; i <= 1; i++) {
				const x = offset + i * width;
				cells.push({
					outer: niche(x + 0.6, width - 1.2, y0 + 1, y1),
					inner: niche(x + 0.6, width - 1.2, y0 + 1, y1, 0.36),
					tint: k === 1 ? INK.terracotta : i % 2 ? INK.cobalt : INK.emerald,
					apex: [x + width / 2, y0 + 1]
				});
			}
		}
		const pendants: string[] = [];
		const offset = TIERS % 2 ? width / 2 : 0;
		for (let i = -1; i <= 1; i++) {
			const x = offset + i * width;
			pendants.push(
				`M${n(x - width * 0.22)} ${n(body)}L${n(x + width * 0.22)} ${n(body)}L${n(x)} ${n(height - 1)}Z`
			);
		}
		return { cells, pendants, width, tier, body };
	});
</script>

<svg class={['an-muqarnas', className]} width="100%" {height} aria-hidden="true" focusable="false">
	<defs>
		<linearGradient id="{uid}-shade" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#000" stop-opacity="0.38" />
			<stop offset="0.55" stop-color="#000" stop-opacity="0.1" />
			<stop offset="1" stop-color="#fff" stop-opacity="0.12" />
		</linearGradient>
		<pattern id="{uid}-band" width={band.width} {height} patternUnits="userSpaceOnUse">
			<rect width={band.width} height={band.body} fill={INK.cream} />
			{#each band.cells as cell, index (index)}
				<path
					d={cell.outer}
					fill="#EADBC0"
					stroke={INK.brick}
					stroke-opacity="0.6"
					stroke-width="0.7"
				/>
				<path d={cell.outer} fill="url(#{uid}-shade)" />
				<path d={cell.inner} fill={cell.tint} />
				<path d={cell.inner} fill="url(#{uid}-shade)" />
				<circle cx={cell.apex[0]} cy={cell.apex[1] + 1.2} r="0.9" fill={INK.saffron} />
			{/each}
			{#each band.pendants as d, index (index)}
				<path {d} fill={INK.emerald} stroke={INK.saffron} stroke-width="0.6" />
			{/each}
		</pattern>
	</defs>
	<rect width="100%" {height} fill="url(#{uid}-band)" />
	<rect width="100%" height="2.5" fill={INK.emerald} />
	<rect y="2.5" width="100%" height="1" fill={INK.saffron} />
	<rect y={band.body - 1} width="100%" height="1.5" fill={INK.deep} opacity="0.8" />
</svg>

<style>
	.an-muqarnas {
		display: block;
		width: 100%;
	}
</style>
