<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	import { BLOSSOMS, KEMBANG, SIGER, SIGER_INNER, SIGER_RIM, SIGER_SCROLLS } from './siger.js';
	// Portraits sit under a round arch crowned with a small siger; stories in a lashed bamboo frame.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const arch = 'M0 1 L0 0.375 C0 0.168 0.224 0 0.5 0 C0.776 0 1 0.168 1 0.375 L1 1 Z';
	const petals = [0, 72, 144, 216, 288];
</script>

<div class="nus-frame sd-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="sd-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-arch`} clipPathUnits="objectBoundingBox">
					<path d={arch} />
				</clipPath>
			</defs>
		</svg>
		<div class="sd-frame-photo" style={`clip-path: url(#${uid}-arch)`}>{@render children()}</div>
		<svg class="sd-frame-line" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
			<path d={arch} />
		</svg>
		<svg
			class="sd-frame-line is-outer"
			viewBox="0 0 1 1"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path d={arch} />
		</svg>
		<svg class="sd-frame-crest" viewBox="-60 -78 120 84" aria-hidden="true">
			<defs>
				<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#f3dc98" />
					<stop offset="0.55" stop-color="#d8b25a" />
					<stop offset="1" stop-color="#a9802f" />
				</linearGradient>
			</defs>
			<g stroke={`url(#${uid}-gold)`} stroke-width="1.8" fill="none" stroke-linecap="round">
				{#each KEMBANG as k (k.x)}
					<path d={k.stem} />
				{/each}
			</g>
			{#each KEMBANG as k (k.x)}
				<g transform={`translate(${k.x} ${k.y})`} fill={`url(#${uid}-gold)`}>
					{#each petals as angle (angle)}
						<ellipse cx="0" cy={-k.r} rx={k.r * 0.62} ry={k.r} transform={`rotate(${angle})`} />
					{/each}
					<circle r={k.r * 0.5} fill="#f6f1e4" />
				</g>
			{/each}
			<path d={SIGER} fill={`url(#${uid}-gold)`} stroke="#8a6424" stroke-width="0.9" />
			<path d={SIGER_INNER} fill="none" stroke="#8a6424" stroke-width="1.2" />
			<path d={SIGER_RIM} fill="none" stroke="#f6e2a6" stroke-width="1.2" />
			<path d={SIGER_SCROLLS} fill="none" stroke="#8a6424" stroke-width="1" />
			{#each BLOSSOMS as [x, y, r], i (i)}
				<circle cx={x} cy={y} {r} fill="#fbf3dc" />
			{/each}
			<circle cx="0" cy="-22" r="1.6" fill="#4f7a3a" />
		</svg>
	{:else}
		<div class="sd-frame-photo is-panel">{@render children()}</div>
		<span class="sd-pole is-top" aria-hidden="true"></span>
		<span class="sd-pole is-bottom" aria-hidden="true"></span>
		<span class="sd-pole is-left" aria-hidden="true"></span>
		<span class="sd-pole is-right" aria-hidden="true"></span>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`sd-lashing is-${corner}`} viewBox="0 0 24 24" aria-hidden="true">
				<rect x="3" y="3" width="18" height="18" rx="3" fill="#3b2a1a" />
				<path
					d="M3 7 L21 5 M3 11 L21 9 M3 15 L21 13 M3 19 L21 17"
					stroke="#6d5230"
					stroke-width="1.6"
				/>
			</svg>
		{/each}
	{/if}
</div>
