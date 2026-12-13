<script lang="ts">
	import { HEART, SPARKLE } from './candy.js';
	// A glossy candy heart with twinkles, trailing little candy bubbles on both sides.
	const uid = $props.id();
	const trail = [
		{ dx: 54, r: 6.4, c: 'mint' },
		{ dx: 74, r: 5, c: 'sky' },
		{ dx: 90, r: 3.8, c: 'lilac' },
		{ dx: 102, r: 2.8, c: 'lemon' },
		{ dx: 111, r: 2, c: 'pink' }
	];
	const tones: Record<string, [string, string]> = {
		pink: ['#FFD6E6', '#EC6A9C'],
		lemon: ['#FFF4BF', '#F2BE3C'],
		mint: ['#D9F7EE', '#4FC3A1'],
		lilac: ['#EDE4FF', '#9878EE'],
		sky: ['#DDF2FF', '#58B2EC']
	};
	const sparkles = [
		{ x: 84, y: 20, s: 0.95, c: '#FFD23F', d: 0 },
		{ x: 158, y: 17, s: 0.75, c: '#8FD3FF', d: 0.9 },
		{ x: 162, y: 64, s: 0.5, c: '#FF8FB8', d: 1.6 },
		{ x: 78, y: 63, s: 0.45, c: '#C3A6FF', d: 2.2 }
	];
</script>

<svg viewBox="0 0 240 80" aria-hidden="true">
	<defs>
		{#each Object.entries(tones) as [name, [light, deep]] (name)}
			<radialGradient id={`${uid}-${name}`} cx="0.36" cy="0.32" r="0.8" fx="0.3" fy="0.24">
				<stop offset="0" stop-color={light} />
				<stop offset="1" stop-color={deep} />
			</radialGradient>
		{/each}
		<radialGradient id={`${uid}-heart`} cx="0.38" cy="0.32" r="0.8" fx="0.3" fy="0.24">
			<stop offset="0" stop-color="#FFE0EC" />
			<stop offset="0.45" stop-color="#FF8FB8" />
			<stop offset="1" stop-color="#E35A90" />
		</radialGradient>
	</defs>
	{#each [-1, 1] as side (side)}
		{#each trail as b, i (i)}
			{@const cx = 120 + side * b.dx}
			<circle {cx} cy="44" r={b.r} fill={`url(#${uid}-${b.c})`} />
			{#if b.r > 3}<circle
					cx={cx - b.r * 0.35}
					cy={44 - b.r * 0.38}
					r={b.r * 0.28}
					fill="#fff"
				/>{/if}
		{/each}
	{/each}
	<g transform="translate(120 44) scale(0.5)">
		<path d={HEART} transform="translate(6 8)" fill="#C3A6FF" />
		<path d={HEART} fill={`url(#${uid}-heart)`} stroke="#fff" stroke-width="8" />
		<path
			d="M-38 -16 C-40 -32 -32 -42 -20 -43"
			fill="none"
			stroke="#fff"
			stroke-width="8"
			stroke-linecap="round"
			opacity="0.8"
		/>
		<circle cx="-8" cy="-30" r="4.5" fill="#fff" opacity="0.9" />
	</g>
	{#each sparkles as s, i (i)}
		<g transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
			<path class="pp-sparkle" style={`--delay: ${s.d}s; --t: 2.8s`} d={SPARKLE} fill={s.c} />
		</g>
	{/each}
</svg>
