<script lang="ts">
	import { LEAVES, PAINTINGS, TONES, type PaintingName } from './noir-flora.js';

	type Props = {
		name?: PaintingName;
		/** Adds the painter's signature in the lower-right corner. */
		signature?: string;
		class?: string;
	};

	let { name = 'grand', signature = '', class: className = '' }: Props = $props();
	const uid = $props.id();
	const painting = $derived(PAINTINGS[name]);
	const tones = Object.entries(TONES);
	const leaves = Object.entries(LEAVES);

	function paint(value: string | undefined) {
		if (!value) return 'none';
		return value.startsWith('#') ? value : `url(#${uid}-${value})`;
	}
</script>

<svg
	class={['np', className]}
	viewBox={painting.viewBox}
	preserveAspectRatio={name === 'grand' ? 'xMidYMid slice' : 'xMidYMid meet'}
	aria-hidden="true"
	focusable="false"
>
	<defs>
		{#each tones as [tone, [hi, mid, lo]] (tone)}
			<radialGradient id="{uid}-{tone}" cx="0.3" cy="0.26" r="0.92" fx="0.26" fy="0.2">
				<stop offset="0" stop-color={hi} />
				<stop offset="0.48" stop-color={mid} />
				<stop offset="1" stop-color={lo} />
			</radialGradient>
			<radialGradient id="{uid}-{tone}-in" cx="0.72" cy="0.72" r="0.95">
				<stop offset="0" stop-color={mid} />
				<stop offset="0.55" stop-color={lo} />
				<stop offset="1" stop-color="#120806" />
			</radialGradient>
		{/each}
		{#each leaves as [tone, [hi, lo]] (tone)}
			<linearGradient id="{uid}-{tone}" x1="0" y1="0" x2="1" y2="1">
				<stop offset="0" stop-color={hi} />
				<stop offset="1" stop-color={lo} />
			</linearGradient>
		{/each}
		<linearGradient id="{uid}-vase" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#0b0806" />
			<stop offset="0.2" stop-color="#4a3624" />
			<stop offset="0.3" stop-color="#7a5c3e" />
			<stop offset="0.52" stop-color="#2a1d13" />
			<stop offset="1" stop-color="#070504" />
		</linearGradient>
		<linearGradient id="{uid}-gold" x1="0" y1="0" x2="1" y2="0.4">
			<stop offset="0" stop-color="#f6dea0" />
			<stop offset="0.35" stop-color="#b8893c" />
			<stop offset="0.6" stop-color="#ecca7c" />
			<stop offset="1" stop-color="#6e4e1e" />
		</linearGradient>
		<linearGradient id="{uid}-ledgeTop" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#4a3a2a" />
			<stop offset="0.5" stop-color="#2a2018" />
			<stop offset="1" stop-color="#120d09" />
		</linearGradient>
		<linearGradient id="{uid}-ledgeFront" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0" stop-color="#211912" />
			<stop offset="1" stop-color="#090605" />
		</linearGradient>
		<radialGradient
			id="{uid}-backdrop"
			cx={painting.light[0]}
			cy={painting.light[1]}
			r="0.95"
			gradientTransform="translate({painting.light[0]} {painting
				.light[1]}) scale(1 0.8) translate({-painting.light[0]} {-painting.light[1]})"
		>
			<stop offset="0" stop-color="#4b3522" />
			<stop offset="0.4" stop-color="#22170f" />
			<stop offset="1" stop-color="#0a0706" />
		</radialGradient>
		<radialGradient id="{uid}-shade" cx={painting.light[0]} cy={painting.light[1]} r="0.95">
			<stop offset="0" stop-color="#0a0705" stop-opacity="0" />
			<stop offset="0.42" stop-color="#0a0705" stop-opacity="0" />
			<stop offset="0.78" stop-color="#0a0705" stop-opacity="0.5" />
			<stop offset="1" stop-color="#0a0705" stop-opacity="0.88" />
		</radialGradient>
		{#each painting.clips as clip (clip.key)}
			<clipPath id="{uid}-{clip.key}"><path d={clip.d} /></clipPath>
		{/each}
	</defs>

	{#if painting.backdrop}
		<rect width={painting.width} height={painting.height} fill="url(#{uid}-backdrop)" />
	{/if}
	{#each painting.shapes as shape, index (index)}
		<path
			d={shape.d}
			fill={shape.fill ? paint(shape.fill) : 'none'}
			stroke={shape.stroke ? paint(shape.stroke) : undefined}
			stroke-width={shape.sw}
			stroke-linecap="round"
			opacity={shape.o}
			stroke-opacity={shape.so}
			clip-path={shape.clip ? `url(#${uid}-${shape.clip})` : undefined}
		/>
	{/each}
	{#if painting.backdrop}
		<rect width={painting.width} height={painting.height} fill="url(#{uid}-shade)" />
	{/if}
	{#if signature}
		<text
			x={painting.width - 22}
			y={painting.height - 18}
			text-anchor="end"
			class="np-sign"
			fill="#b08a4c"
			opacity="0.75">{signature}</text
		>
	{/if}
</svg>

<style>
	.np {
		display: block;
		width: 100%;
		height: 100%;
	}
	.np-sign {
		font-family: 'Noir Castoro', Georgia, serif;
		font-style: italic;
		font-size: 15px;
		letter-spacing: 0.04em;
	}
</style>
