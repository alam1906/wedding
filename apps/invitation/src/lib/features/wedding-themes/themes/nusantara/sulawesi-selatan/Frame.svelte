<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	// Portraits stand beneath a tiered timpa laja gable with crossed anjong boards;
	// stories sit inside a lipa' sabbe check border.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const gable = 'M0 1 L0 0.28 L0.5 0 L1 0.28 L1 1 Z';
	const tiers = [0, 1, 2];
</script>

<div class="nus-frame ss-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="ss-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-gable`} clipPathUnits="objectBoundingBox">
					<path d={gable} />
				</clipPath>
			</defs>
		</svg>
		<div class="ss-frame-photo" style={`clip-path: url(#${uid}-gable)`}>{@render children()}</div>
		<svg class="ss-frame-art" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
			<defs>
				<linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#f3d68e" />
					<stop offset="1" stop-color="#b8843a" />
				</linearGradient>
				<clipPath id={`${uid}-tip`}>
					<path d="M150 0 L0 112 L300 112 Z" />
				</clipPath>
			</defs>
			<!-- timpa laja filling the gable tip, in three stepped tiers -->
			<g clip-path={`url(#${uid}-tip)`}>
				<rect x="60" y="0" width="180" height="70" fill="#7a1f3d" />
				{#each tiers as tier (tier)}
					{@const y = 62 - tier * 19}
					<rect x="60" {y} width="180" height="5" fill="#4d1026" />
					<path d={`M60 ${y} H240`} stroke={`url(#${uid}-gold)`} stroke-width="1.6" />
					<g stroke="#c99a4a" stroke-width="1" opacity="0.55">
						{#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as k (k)}
							<path d={`M${84 + k * 12} ${y - 13} V${y - 3}`} />
						{/each}
					</g>
				{/each}
				<rect x="60" y="67" width="180" height="3" fill={`url(#${uid}-gold)`} />
			</g>
			<g fill="none" stroke-linejoin="round">
				<path d="M0 400 L0 112 L150 0 L300 112 L300 400 Z" stroke="#7a1f3d" stroke-width="2" />
				<path
					d="M-7 407 L-7 108.5 L150 -8.5 L307 108.5 L307 407 Z"
					stroke={`url(#${uid}-gold)`}
					stroke-width="3"
				/>
				<path
					d="M-15 415 L-15 104 L150 -18 L315 104 L315 415 Z"
					stroke="#b8843a"
					stroke-width="1"
				/>
			</g>
			<!-- slender gold roof boards with upturned ends -->
			<path
				d="M150 -34 L-28 98 C-34 102 -40 100 -42 94 C-38 104 -32 110 -24 106 L150 -22 L324 106 C332 110 338 104 342 94 C340 100 334 102 328 98 Z"
				fill={`url(#${uid}-gold)`}
				stroke="#7a1f3d"
				stroke-width="1.2"
				stroke-linejoin="round"
			/>
			<!-- crossed anjong at the ridge -->
			<path
				d="M130 -6 C144 -22 156 -38 168 -52 C172 -58 180 -60 186 -55 M170 -6 C156 -22 144 -38 132 -52 C128 -58 120 -60 114 -55"
				fill="none"
				stroke="#7a1f3d"
				stroke-width="8"
				stroke-linecap="round"
			/>
			<path
				d="M130 -6 C144 -22 156 -38 168 -52 C172 -58 180 -60 186 -55 M170 -6 C156 -22 144 -38 132 -52 C128 -58 120 -60 114 -55"
				fill="none"
				stroke={`url(#${uid}-gold)`}
				stroke-width="3.6"
				stroke-linecap="round"
			/>
			<circle cx="150" cy="-29" r="4.5" fill="#7a1f3d" stroke="#f3d68e" stroke-width="1.4" />
			<!-- floor beam -->
			<path d="M-24 414 H324" stroke={`url(#${uid}-gold)`} stroke-width="3" />
			<path d="M-24 420 H324" stroke="#7a1f3d" stroke-width="1.4" />
			<path d="M-30 414 l6 -5 l6 5 l-6 5 Z M330 414 l-6 -5 l-6 5 l6 5 Z" fill="#7a1f3d" />
		</svg>
	{:else}
		<svg class="ss-frame-border" width="100%" height="100%" aria-hidden="true">
			<defs>
				<pattern id={`${uid}-check`} width="12" height="12" patternUnits="userSpaceOnUse">
					<rect width="12" height="12" fill="#7a1f3d" />
					<rect width="6" height="12" fill="#3d0b1f" opacity="0.4" />
					<rect width="12" height="6" fill="#3d0b1f" opacity="0.4" />
					<rect x="8.4" width="0.9" height="12" fill="#e2bc63" />
					<rect y="8.4" width="12" height="0.9" fill="#e2bc63" />
					<rect x="2.4" width="1.2" height="12" fill="#2d6a4f" />
					<rect y="2.4" width="12" height="1.2" fill="#2d6a4f" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill={`url(#${uid}-check)`} />
		</svg>
		<div class="ss-frame-photo is-panel">{@render children()}</div>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`ss-frame-corner is-${corner}`} viewBox="0 0 30 30" aria-hidden="true">
				<path d="M15 2 L28 15 L15 28 L2 15 Z" fill="#d4a94f" stroke="#fff3d6" stroke-width="1" />
				<path d="M15 9 L21 15 L15 21 L9 15 Z" fill="#7a1f3d" />
			</svg>
		{/each}
	{/if}
</div>
