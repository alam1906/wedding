<script lang="ts">
	import { sSpiral, teeth } from './gorga.js';
	// Desa na ualu (the eight directions) held between simeol-meol coils and tapering ipon-ipon.
	const uid = $props.id();
	const coil = sSpiral(74, 40, 10, 8.2, 1.4);
	const star = Array.from({ length: 16 }, (_, k) => {
		const radius = k % 2 ? 5.2 : k % 4 ? 12.5 : 17.5;
		const angle = ((k * 22.5 - 90) * Math.PI) / 180;
		return `${(120 + radius * Math.cos(angle)).toFixed(2)},${(40 + radius * Math.sin(angle)).toFixed(2)}`;
	}).join(' ');
	const ipon = [0, 1, 2, 3, 4].map((i) => ({ x: 46 - i * 9, size: 5.4 - i * 0.8 }));
</script>

{#snippet side()}
	<path d={coil} fill="none" stroke="#141010" stroke-width="6.4" stroke-linecap="round" />
	<path d={coil} fill="none" stroke="#f2ece2" stroke-width="3.8" stroke-linecap="round" />
	<path d={coil} fill="none" stroke="#b5241e" stroke-width="1.7" stroke-linecap="round" />
	{#each ipon as tooth, i (i)}
		<path
			d={`M${tooth.x - tooth.size} 40 L${tooth.x} ${40 - tooth.size} L${tooth.x + tooth.size} 40 L${tooth.x} ${40 + tooth.size} Z`}
			fill={i % 2 ? '#141010' : '#b5241e'}
			stroke="#f2ece2"
			stroke-width="0.8"
		/>
	{/each}
	<circle cx="5" cy="40" r="2" fill="#b5241e" />
{/snippet}

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		<radialGradient id={`${uid}-disc`} cx="0.5" cy="0.4" r="0.6">
			<stop offset="0" stop-color="#2b1f1c" />
			<stop offset="1" stop-color="#141010" />
		</radialGradient>
	</defs>
	{@render side()}
	<g transform="translate(240 0) scale(-1 1)">{@render side()}</g>
	<path d={teeth(108, 16.5, 132, 16.5, 4, 7)} fill="#b5241e" />
	<path d={teeth(132, 63.5, 108, 63.5, 4, 7)} fill="#b5241e" />
	<circle cx="120" cy="40" r="24" fill={`url(#${uid}-disc)`} stroke="#b5241e" stroke-width="2.6" />
	<circle cx="120" cy="40" r="20.4" fill="none" stroke="#f2ece2" stroke-width="0.9" />
	<polygon points={star} fill="#f2ece2" />
	<polygon
		points={star}
		fill="#b5241e"
		transform="translate(120 40) scale(0.5) translate(-120 -40)"
	/>
	<circle cx="120" cy="40" r="2.6" fill="#141010" stroke="#f2ece2" stroke-width="0.8" />
</svg>
