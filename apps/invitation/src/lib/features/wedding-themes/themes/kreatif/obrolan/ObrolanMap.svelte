<script lang="ts">
	// A small procedural "shared location" map. Every variant draws a different neighbourhood.
	let { variant = 0, label = '' }: { variant?: number; label?: string } = $props();
	const uid = $props.id();

	const W = 360;
	const H = 170;

	function rand(seed: number) {
		let s = seed * 9301 + 49297;
		return () => {
			s = (s * 9301 + 49297) % 233280;
			return s / 233280;
		};
	}

	const blocks = $derived.by(() => {
		const r = rand(variant * 17 + 5);
		const list: { x: number; y: number; w: number; h: number }[] = [];
		for (let row = -1; row < 6; row++) {
			let x = -40 + r() * 20;
			while (x < W + 40) {
				const w = 34 + r() * 46;
				const h = 22 + r() * 12;
				list.push({ x, y: row * 38 + 6 + r() * 4, w, h });
				x += w + 9 + (r() > 0.82 ? 16 : 0);
			}
		}
		return list;
	});

	const tilt = $derived(variant % 2 ? 9 : -11);
	const pin = $derived(variant % 2 ? { x: 228, y: 82 } : { x: 206, y: 78 });
	const river = $derived(
		variant % 2
			? 'M-20 150 C 70 120, 110 150, 170 128 S 290 84, 380 104'
			: 'M-20 30 C 60 52, 120 18, 190 40 S 300 70, 380 46'
	);
	const route = $derived(
		variant % 2
			? `M 40 150 L 92 128 L 140 136 L 190 104 L ${pin.x} ${pin.y + 18}`
			: `M 30 152 L 74 120 L 128 126 L 166 98 L ${pin.x} ${pin.y + 18}`
	);
</script>

<svg class="ob-map" viewBox="0 0 {W} {H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
	<defs>
		<radialGradient id="{uid}-glow" cx="0.5" cy="0.5" r="0.5">
			<stop offset="0" stop-color="#5b5bd6" stop-opacity="0.32" />
			<stop offset="1" stop-color="#5b5bd6" stop-opacity="0" />
		</radialGradient>
	</defs>
	<rect width={W} height={H} fill="#f7f8fc" />
	<g transform="rotate({tilt} {W / 2} {H / 2})">
		{#each blocks as block, index (index)}
			<rect
				x={block.x}
				y={block.y}
				width={block.w}
				height={block.h}
				rx="5"
				fill={index % 11 === 3 ? '#d9eedf' : '#e7eaf4'}
			/>
		{/each}
	</g>
	<path d={river} fill="none" stroke="#cfe0f8" stroke-width="16" stroke-linecap="round" />
	<path
		d="M-10 {variant % 2 ? 46 : 112} L {W + 10} {variant % 2 ? 18 : 92}"
		stroke="#ffe0d4"
		stroke-width="9"
	/>
	<path
		d={route}
		fill="none"
		stroke="#5b5bd6"
		stroke-width="3.2"
		stroke-dasharray="1 7"
		stroke-linecap="round"
	/>
	<circle
		cx={variant % 2 ? 40 : 30}
		cy={variant % 2 ? 150 : 152}
		r="6"
		fill="#fff"
		stroke="#5b5bd6"
		stroke-width="3"
	/>
	<circle cx={pin.x} cy={pin.y + 18} r="34" fill="url(#{uid}-glow)" class="ob-map__pulse" />
	<g transform="translate({pin.x - 15} {pin.y - 22})">
		<path
			d="M15 40s-14-12-14-24a14 14 0 0 1 28 0c0 12-14 24-14 24Z"
			fill="#5b5bd6"
			stroke="#fff"
			stroke-width="2.5"
		/>
		<path
			d="M15 22.5s-5.2-3.1-5.2-6.9a2.9 2.9 0 0 1 5.2-1.6 2.9 2.9 0 0 1 5.2 1.6c0 3.8-5.2 6.9-5.2 6.9Z"
			fill="#fff"
		/>
	</g>
	{#if label}
		<g transform="translate({pin.x + 20} {pin.y - 18})">
			<rect width={label.length * 6.4 + 18} height="22" rx="11" fill="#1c2333" />
			<text x="9" y="15" fill="#fff" font-size="11" font-weight="600" font-family="inherit"
				>{label}</text
			>
		</g>
	{/if}
</svg>

<style>
	.ob-map {
		display: block;
		width: 100%;
		height: 100%;
	}
	.ob-map__pulse {
		transform-box: fill-box;
		transform-origin: center;
		animation: ob-map-pulse 2.4s ease-out infinite;
	}
	@keyframes ob-map-pulse {
		0% {
			transform: scale(0.4);
			opacity: 1;
		}
		100% {
			transform: scale(1.5);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.ob-map__pulse {
			animation: none;
		}
	}
</style>
