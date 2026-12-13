<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	// Portraits sit under the steep gable of a Rumah Bubungan Tinggi; stories in a sasirangan border.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const house = 'M0.5 0 L0.92 0.48 L0.92 1 L0.08 1 L0.08 0.48 Z';
	const outline = 'M150 0 L276 192 L276 400 L24 400 L24 192 Z';
</script>

<div class="nus-frame bj-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="bj-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-house`} clipPathUnits="objectBoundingBox">
					<path d={house} />
				</clipPath>
			</defs>
		</svg>
		<div class="bj-frame-photo" style={`clip-path: url(#${uid}-house)`}>{@render children()}</div>
		<svg class="bj-frame-roof" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true">
			<path d={outline} fill="none" stroke="#e2b007" stroke-width="2" />
			<g stroke-linecap="round">
				<path d="M150 -14 L300 214 M150 -14 L0 214" stroke="#6b4423" stroke-width="11" />
				<path
					d="M150 -12 L297 212 M150 -12 L3 212"
					stroke="#e2b007"
					stroke-width="2.6"
					stroke-dasharray="7 5"
				/>
			</g>
			<g fill="none" stroke="#e2b007" stroke-width="3" stroke-linecap="round">
				<path d="M300 214 C310 212 314 202 307 197" />
				<path d="M0 214 C-10 212 -14 202 -7 197" />
			</g>
			<path d="M24 400 L24 200 M276 400 L276 200" stroke="#6b4423" stroke-width="6" />
			<!-- carved gable board under the ridge -->
			<path d="M150 10 L194 76 L106 76 Z" fill="#6b4423" stroke="#e2b007" stroke-width="2" />
			<path
				d="M112 72 L120 63 L128 72 L136 63 L144 72 L152 63 L160 72 L168 63 L176 72 L184 63 L190 70"
				fill="none"
				stroke="#e2b007"
				stroke-width="1.6"
			/>
			<g transform="translate(150 44)">
				{#each [0, 60, 120, 180, 240, 300] as a (a)}
					<path
						d="M0 -3 C4 -5 5 -11 0 -14 C-5 -11 -4 -5 0 -3 Z"
						transform={`rotate(${a})`}
						fill="#e2b007"
					/>
				{/each}
				<circle r="4" fill="#6b2d6b" stroke="#e2b007" stroke-width="1.2" />
			</g>
		</svg>
		<svg class="bj-frame-crest" viewBox="0 0 80 54" aria-hidden="true">
			<g stroke-linecap="round" fill="none">
				<path d="M40 50 L12 10 M40 50 L68 10" stroke="#6b4423" stroke-width="7" />
				<path d="M40 50 L12 10 M40 50 L68 10" stroke="#e2b007" stroke-width="2.4" />
				<path d="M12 10 C6 4 12 -2 17 3" stroke="#e2b007" stroke-width="3" />
				<path d="M68 10 C74 4 68 -2 63 3" stroke="#e2b007" stroke-width="3" />
				<path d="M40 48 L40 20" stroke="#e2b007" stroke-width="2.6" />
			</g>
			<path
				d="M40 8 C45 14 45 20 40 24 C35 20 35 14 40 8 Z"
				fill="#e2b007"
				stroke="#6b4423"
				stroke-width="1.2"
			/>
			<circle cx="40" cy="38" r="5" fill="#6b2d6b" stroke="#e2b007" stroke-width="1.6" />
		</svg>
	{:else}
		<svg class="bj-frame-cloth" width="100%" height="100%" aria-hidden="true">
			<defs>
				<pattern id={`${uid}-cloth`} width="24" height="24" patternUnits="userSpaceOnUse">
					<rect width="24" height="24" fill="#5c255c" />
					<path
						d="M0 18 L6 6 L12 18 L18 6 L24 18"
						fill="none"
						stroke="#e2b007"
						stroke-width="4"
						opacity="0.35"
					/>
					<path d="M0 18 L6 6 L12 18 L18 6 L24 18" fill="none" stroke="#e2b007" stroke-width="2" />
					<path
						d="M0 21 L6 9 L12 21 L18 9 L24 21"
						fill="none"
						stroke="#fff6e0"
						stroke-width="0.9"
						stroke-dasharray="0.1 2.4"
						stroke-linecap="round"
					/>
					<circle cx="6" cy="20" r="1.4" fill="#3f9a6e" />
					<circle cx="18" cy="20" r="1.4" fill="#3f9a6e" />
				</pattern>
			</defs>
			<rect width="100%" height="100%" fill={`url(#${uid}-cloth)`} />
		</svg>
		<div class="bj-frame-photo is-panel">{@render children()}</div>
	{/if}
</div>
