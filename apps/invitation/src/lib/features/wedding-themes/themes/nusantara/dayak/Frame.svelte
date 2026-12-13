<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	import { curl, DEG } from './motif.js';
	// Portraits sit inside a talawang shield crowned with hornbill feathers; stories in a beaded border.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const shield = 'M150 0 L272 82 L272 318 L150 400 L28 318 L28 82 Z';
	const inner = 'M150 42 L258 112 L258 288 L150 358 L42 288 L42 112 Z';
	const sides = 'M35 104 L35 296 M265 104 L265 296';
	const clip = 'M0.5 0.105 L0.86 0.28 L0.86 0.72 L0.5 0.895 L0.14 0.72 L0.14 0.28 Z';
	const feathers = [-44, -22, 0, 22, 44];
	const tipCurl = curl([150, 40], 124, 36, 7.5, 1.25, 90 * DEG, 1, 0.45);
	const tipHook = curl([116, 50], 92, 56, 5.5, 1.1, -90 * DEG, -1, 0.5);
	const cornerCurl = curl([4, 36], 20, 16, 8, 1.3, 90 * DEG, -1, 0.5);
</script>

<div class="nus-frame dy-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="dy-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-shield`} clipPathUnits="objectBoundingBox">
					<path d={clip} />
				</clipPath>
			</defs>
		</svg>
		<div class="dy-frame-photo" style={`clip-path: url(#${uid}-shield)`}>{@render children()}</div>
		<svg class="dy-frame-rim" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
			<path d={`${shield} ${inner}`} fill="#121010" fill-rule="evenodd" />
			<path d={shield} fill="none" stroke="#E8B41C" stroke-width="2.4" />
			<path d={inner} fill="none" stroke="#E8B41C" stroke-width="1.6" />
			<path
				d={sides}
				stroke="#F2EADF"
				stroke-width="3.4"
				stroke-dasharray="0 11"
				stroke-linecap="round"
			/>
			<path
				d={sides}
				stroke="#B3261E"
				stroke-width="3.4"
				stroke-dasharray="0 11"
				stroke-dashoffset="5.5"
				stroke-linecap="round"
			/>
			{#each [false, true] as flip (flip)}
				<g transform={flip ? 'translate(0 400) scale(1 -1)' : undefined}>
					{#each [false, true] as mirror (mirror)}
						<g
							transform={mirror ? 'translate(300 0) scale(-1 1)' : undefined}
							fill="none"
							stroke="#E8B41C"
							stroke-linecap="round"
						>
							<path d={tipCurl} stroke-width="3.4" />
							<path d={tipHook} stroke-width="2.6" />
							<circle cx="124" cy="36" r="1.8" fill="#B3261E" stroke="none" />
						</g>
					{/each}
					<path
						d="M150 7 l8 12 l-8 12 l-8 -12 Z"
						fill="#B3261E"
						stroke="#E8B41C"
						stroke-width="1.6"
					/>
				</g>
			{/each}
		</svg>
		<svg class="dy-frame-crest" viewBox="0 0 100 64" aria-hidden="true">
			{#each feathers as angle (angle)}
				<g transform={`rotate(${angle} 50 62)`}>
					<path
						d="M50 2 C56 12 57 40 52 60 L48 60 C43 40 44 12 50 2 Z"
						fill="#f6f0e6"
						stroke="#121010"
						stroke-width="1.2"
					/>
					<path d="M44.6 24 L55.4 24 L55.6 38 L44.4 38 Z" fill="#121010" />
					<path d="M50 60 L50 6" stroke="#9c9080" stroke-width="0.7" />
				</g>
			{/each}
			<circle cx="50" cy="60" r="5" fill="#B3261E" stroke="#E8B41C" stroke-width="1.6" />
		</svg>
		<svg class="dy-frame-tassel" viewBox="0 0 20 44" aria-hidden="true">
			{#each ['#E8B41C', '#B3261E', '#F2EADF', '#121010', '#E8B41C', '#B3261E'] as color, i (i)}
				<circle cx="10" cy={4 + i * 6.4} r="3" fill={color} stroke="#121010" stroke-width="0.8" />
			{/each}
			<path d="M10 38 l-4 6 h8 Z" fill="#B3261E" />
		</svg>
	{:else}
		<div class="dy-frame-photo is-panel">{@render children()}</div>
		{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
			<svg class={`dy-frame-corner is-${corner}`} viewBox="0 0 40 40" aria-hidden="true">
				<path d={cornerCurl} fill="none" stroke="#121010" stroke-width="7" stroke-linecap="round" />
				<path
					d={cornerCurl}
					fill="none"
					stroke="#E8B41C"
					stroke-width="3.4"
					stroke-linecap="round"
				/>
				<circle cx="20" cy="16" r="2" fill="#B3261E" />
			</svg>
		{/each}
	{/if}
</div>
