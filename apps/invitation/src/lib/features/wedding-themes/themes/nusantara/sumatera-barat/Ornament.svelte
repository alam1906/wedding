<script lang="ts">
	import { blossom } from './gonjong.js';
	// Suntiang: the Minang bride's crown, a semicircular fan of golden blossom sprays rising in tiers.
	const uid = $props.id();
	const CX = 120;
	const CY = 70;
	const tiers = [
		{ count: 13, spread: 80, length: 52, r: 4.8 },
		{ count: 10, spread: 70, length: 39, r: 4.2 },
		{ count: 7, spread: 60, length: 26, r: 3.6 }
	].map(({ count, spread, length, r }, tier) => {
		let stems = '';
		let flowers = '';
		let hearts = '';
		for (let i = 0; i < count; i++) {
			const angle = ((-spread + (2 * spread * i) / (count - 1)) * Math.PI) / 180;
			const x = CX + Math.sin(angle) * length;
			const y = CY - Math.cos(angle) * length;
			const bend = Math.sin(angle) * 4;
			stems += `M${CX} ${CY} Q${(CX + x) / 2 + bend} ${(CY + y) / 2 - 2} ${x.toFixed(1)} ${y.toFixed(1)}`;
			flowers += blossom(x, y, r, angle + tier * 0.3);
			hearts += `M${(x - 1.1).toFixed(1)} ${y.toFixed(1)} a1.1 1.1 0 1 0 2.2 0 a1.1 1.1 0 1 0 -2.2 0`;
		}
		return { stems, flowers, hearts };
	});
	const beads = [26, 44, 62];
</script>

{#snippet side()}
	<path d="M6 70 H80" stroke={`url(#${uid}-gold)`} stroke-width="1.4" />
	{#each beads as x (x)}
		<path d={`M${x - 4} 70 L${x} 66 L${x + 4} 70 L${x} 74 Z`} fill={`url(#${uid}-gold)`} />
		<circle cx={x} cy="70" r="1.2" fill="#9e1b1b" />
	{/each}
	<path d={blossom(6, 70, 4)} fill={`url(#${uid}-gold)`} />
	<path d="M84 76 V80 M90 77 V80" stroke="#d4a437" stroke-width="1" />
{/snippet}

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
			<stop offset="0" stop-color="#f6d98a" />
			<stop offset="1" stop-color="#b3822a" />
		</linearGradient>
	</defs>
	{@render side()}
	<g transform="translate(240 0) scale(-1 1)">{@render side()}</g>
	{#each tiers as tier, i (i)}
		<path d={tier.stems} fill="none" stroke="#b3822a" stroke-width={1.1 - i * 0.15} />
		<path d={tier.flowers} fill={`url(#${uid}-gold)`} stroke="#8a5e18" stroke-width="0.35" />
		<path d={tier.hearts} fill="#9e1b1b" />
	{/each}
	<!-- laca: the jewelled band at the brow -->
	<path d="M84 76 Q120 58 156 76 L151 79 Q120 65 89 79 Z" fill={`url(#${uid}-gold)`} />
	{#each [-24, -12, 0, 12, 24] as dx (dx)}
		<circle cx={CX + dx} cy={68.6 + Math.abs(dx) * 0.22} r="1.6" fill="#9e1b1b" />
	{/each}
</svg>
