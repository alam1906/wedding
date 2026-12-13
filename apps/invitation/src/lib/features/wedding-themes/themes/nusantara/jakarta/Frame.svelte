<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	import { BETAWI } from './betawi.js';
	// Portraits sit in an arch crowned with gigi balang teeth; stories in a bright tumpal border.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const clip = 'M0 1 L0 0.375 A0.5 0.375 0 0 1 1 0.375 L1 1 Z';
	const arch = (o: number) =>
		`M${-o} ${400 + o} L${-o} 150 A${150 + o} ${150 + o} 0 0 1 ${300 + o} 150 L${300 + o} ${400 + o}`;
	const TEETH = 19;
	const teeth = Array.from({ length: TEETH }, (_, i) => {
		const a0 = Math.PI + (Math.PI * i) / TEETH;
		const a1 = Math.PI + (Math.PI * (i + 1)) / TEETH;
		const am = (a0 + a1) / 2;
		const p = (a: number, r: number) =>
			`${(150 + Math.cos(a) * r).toFixed(1)} ${(150 + Math.sin(a) * r).toFixed(1)}`;
		return {
			d: `M${p(a0, 165)} L${p(am, 190)} L${p(a1, 165)} Z`,
			hole: { x: 150 + Math.cos(am) * 172.5, y: 150 + Math.sin(am) * 172.5 }
		};
	});
	const edges = ['top', 'bottom', 'left', 'right'] as const;
	const tumpal = {
		top: { w: 20, h: 14, outer: 'M0 0 L20 0 L10 13 Z', inner: 'M5 0 L15 0 L10 7 Z' },
		bottom: { w: 20, h: 14, outer: 'M0 14 L20 14 L10 1 Z', inner: 'M5 14 L15 14 L10 7 Z' },
		left: { w: 14, h: 20, outer: 'M0 0 L0 20 L13 10 Z', inner: 'M0 5 L0 15 L7 10 Z' },
		right: { w: 14, h: 20, outer: 'M14 0 L14 20 L1 10 Z', inner: 'M14 5 L14 15 L7 10 Z' }
	};
</script>

<div class="nus-frame bt-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="bt-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-arch`} clipPathUnits="objectBoundingBox">
					<path d={clip} />
				</clipPath>
			</defs>
		</svg>
		<div class="bt-frame-photo" style={`clip-path: url(#${uid}-arch)`}>{@render children()}</div>
		<svg class="bt-frame-art" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
			<path
				d={teeth.map((t) => t.d).join(' ')}
				fill={BETAWI.red}
				stroke={BETAWI.yellow}
				stroke-width="1.6"
				stroke-linejoin="round"
			/>
			<g fill={BETAWI.cream}>
				{#each teeth as t, i (i)}
					<circle cx={t.hole.x} cy={t.hole.y} r="2.6" />
				{/each}
			</g>
			<path d={arch(9)} fill="none" stroke={BETAWI.green} stroke-width="11" />
			<path d={arch(4)} fill="none" stroke={BETAWI.yellow} stroke-width="1.6" />
			<path d={arch(14)} fill="none" stroke={BETAWI.yellow} stroke-width="1.6" />
			<path d={arch(0)} fill="none" stroke={BETAWI.red} stroke-width="2" />
			<g fill={BETAWI.yellow}>
				{#each [0.12, 0.24, 0.36, 0.5, 0.64, 0.76, 0.88] as t (t)}
					{@const a = Math.PI + Math.PI * t}
					<circle cx={150 + Math.cos(a) * 159} cy={150 + Math.sin(a) * 159} r="2" />
				{/each}
			</g>
			<g transform="translate(150 -52)">
				{#each [0, 60, 120, 180, 240, 300] as angle (angle)}
					<ellipse cy="-8" rx="5.4" ry="8" fill={BETAWI.orange} transform={`rotate(${angle})`} />
				{/each}
				<circle r="5.4" fill={BETAWI.yellow} stroke={BETAWI.red} stroke-width="1.6" />
			</g>
			<rect x="-26" y="404" width="352" height="14" rx="2" fill={BETAWI.red} />
			<path d="M-26 408 H326" stroke={BETAWI.yellow} stroke-width="1.6" />
			<path d="M-26 414 H326" stroke={BETAWI.yellow} stroke-width="1" stroke-dasharray="4 4" />
		</svg>
	{:else}
		{#each edges as edge (edge)}
			{@const t = tumpal[edge]}
			<svg class={`bt-edge is-${edge}`} aria-hidden="true">
				<defs>
					<pattern id={`${uid}-${edge}`} width={t.w} height={t.h} patternUnits="userSpaceOnUse">
						<rect width={t.w} height={t.h} fill={BETAWI.yellow} />
						<path d={t.outer} fill={BETAWI.red} />
						<path d={t.inner} fill={BETAWI.green} />
					</pattern>
				</defs>
				<rect width="100%" height="100%" fill={`url(#${uid}-${edge})`} />
			</svg>
		{/each}
		<div class="bt-frame-photo is-panel">{@render children()}</div>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`bt-frame-corner is-${corner}`} viewBox="0 0 24 24" aria-hidden="true">
				<rect width="24" height="24" fill={BETAWI.green} />
				{#each [0, 90, 180, 270] as angle (angle)}
					<ellipse
						cx="12"
						cy="7"
						rx="3.2"
						ry="4.6"
						fill={BETAWI.yellow}
						transform={`rotate(${angle} 12 12)`}
					/>
				{/each}
				<circle cx="12" cy="12" r="3" fill={BETAWI.red} />
			</svg>
		{/each}
	{/if}
</div>
