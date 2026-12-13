<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { NusantaraFrameKind } from '../nusantara-types.js';
	import Mendung from './Mendung.svelte';
	import { CLOUD_SMALL } from './mendung.js';
	// Portraits sit in an inset blue-and-white porcelain plate; stories in a brick border with cloud corners.
	let { kind, children }: { kind: NusantaraFrameKind; children: Snippet } = $props();
	const uid = $props.id();
	const tones = ['#0b1736', '#1b2f5b', '#2f4f9f', '#5c84c4', '#8fb4d9', '#f4f1ea'];
	const blossoms = Array.from({ length: 36 }, (_, i) => (i * 360) / 36);
	const corners = [
		{ x: 34, y: 30, flip: false, up: false },
		{ x: 366, y: 30, flip: true, up: false },
		{ x: 34, y: 270, flip: false, up: true },
		{ x: 366, y: 270, flip: true, up: true }
	];
</script>

<div class="nus-frame jb-frame" data-kind={kind}>
	{#if kind === 'portrait'}
		<svg class="jb-frame-defs" width="0" height="0" aria-hidden="true">
			<defs>
				<clipPath id={`${uid}-well`} clipPathUnits="objectBoundingBox">
					<ellipse cx="0.5" cy="0.5" rx="0.4" ry="0.425" />
				</clipPath>
			</defs>
		</svg>
		<svg class="jb-frame-rim" viewBox="0 0 300 400" aria-hidden="true">
			<defs>
				<radialGradient id={`${uid}-glaze`} cx="0.42" cy="0.35" r="0.75">
					<stop offset="0" stop-color="#ffffff" />
					<stop offset="0.7" stop-color="#f4f1ea" />
					<stop offset="1" stop-color="#d4d0c6" />
				</radialGradient>
			</defs>
			<ellipse cx="150" cy="200" rx="150" ry="200" fill="#d3a84e" />
			<ellipse cx="150" cy="200" rx="146" ry="196" fill={`url(#${uid}-glaze)`} />
			<!-- cobalt border band with reserved white blossoms, as on Ming export ware -->
			<ellipse cx="150" cy="200" rx="136" ry="186" fill="none" stroke="#2f4f9f" stroke-width="13" />
			<g fill="#f4f1ea">
				{#each blossoms as angle, i (angle)}
					{@const a = (angle * Math.PI) / 180}
					<g
						transform={`translate(${150 + Math.sin(a) * 136} ${200 - Math.cos(a) * 186}) rotate(${angle})`}
					>
						{#if i % 2}
							<circle r="1.6" cx="-2.6" />
							<circle r="1.6" cx="2.6" />
						{:else}
							<path d="M0 -4.6 L1.6 0 L0 4.6 L-1.6 0 Z M-4.6 0 L0 1.4 L4.6 0 L0 -1.4 Z" />
						{/if}
					</g>
				{/each}
			</g>
			<g fill="none" stroke="#2f4f9f">
				<ellipse cx="150" cy="200" rx="144" ry="194" stroke-width="1.2" />
				<ellipse cx="150" cy="200" rx="126" ry="176" stroke-width="1" />
			</g>
			<ellipse cx="150" cy="200" rx="122" ry="172" fill="none" stroke="#1b2f5b" stroke-width="3" />
		</svg>
		<div class="jb-frame-photo" style={`clip-path: url(#${uid}-well)`}>
			{@render children()}
		</div>
		<svg class="jb-frame-crest" viewBox="-60 -40 120 70" aria-hidden="true">
			<Mendung d={CLOUD_SMALL} s={0.5} {tones} band={2.4} rim={1.6} />
		</svg>
	{:else}
		<svg class="jb-frame-border" viewBox="0 0 400 300" aria-hidden="true">
			<defs>
				<pattern id={`${uid}-brick`} width="24" height="10" patternUnits="userSpaceOnUse">
					<rect width="24" height="10" fill="#a2402a" />
					<path
						d="M0 0.5 H24 M0 5.5 H24 M6 0.5 V5.5 M18 5.5 V10"
						stroke="#6a2415"
						stroke-width="0.9"
					/>
				</pattern>
			</defs>
			<path
				d="M0 0 H400 V300 H0 Z M16 16 V284 H384 V16 Z"
				fill={`url(#${uid}-brick)`}
				fill-rule="evenodd"
			/>
			<rect x="1" y="1" width="398" height="298" fill="none" stroke="#5a1d10" stroke-width="2" />
			<rect x="13" y="13" width="374" height="274" fill="none" stroke="#f4f1ea" stroke-width="2" />
		</svg>
		<div class="jb-frame-photo is-panel">{@render children()}</div>
		<svg class="jb-frame-border is-top" viewBox="0 0 400 300" aria-hidden="true">
			<rect
				x="16.5"
				y="16.5"
				width="367"
				height="267"
				fill="none"
				stroke="#2f4f9f"
				stroke-width="1.4"
			/>
			{#each corners as c, i (i)}
				<g transform={c.up ? `translate(0 ${2 * c.y}) scale(1 -1)` : undefined}>
					<Mendung
						d={CLOUD_SMALL}
						x={c.x}
						y={c.y}
						s={0.3}
						flip={c.flip}
						{tones}
						band={1.8}
						rim={1.2}
					/>
				</g>
			{/each}
		</svg>
	{/if}
</div>
