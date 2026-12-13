<!--
	Gold geometric filigree frame: a double hairline with an eight-point star rosette and stepped lines in each
	corner. Absolutely fills its (positioned) parent; `inset` sets the gap from the parent's edge.
-->
<script lang="ts">
	import { khatam } from './geometry.js';

	let {
		inset = '0px',
		corner = 64,
		class: className = ''
	}: { inset?: string; corner?: number; class?: string } = $props();

	const outer = khatam(18, 18, 11);
	const inner = khatam(18, 18, 5.2);
</script>

<div class="hl-frame {className}" aria-hidden="true" style="--inset:{inset};--corner:{corner}px">
	<span class="hl-frame-line"></span>
	<span class="hl-frame-line hl-frame-line-in"></span>
	{#each ['tl', 'tr', 'bl', 'br'] as position (position)}
		<svg class="hl-frame-corner hl-frame-{position}" viewBox="0 0 64 64" focusable="false">
			<path d="M0.75 52V0.75H52" fill="none" stroke="#d4b06a" stroke-width="1.5" />
			<path d="M6 40V6H40" fill="none" stroke="#d4b06a" stroke-opacity="0.55" stroke-width="1" />
			<path d="M34 6v4h4v4M6 34h4v4h4" fill="none" stroke="#d4b06a" stroke-width="1" />
			<path d={outer} fill="#0b1130" stroke="#e4c785" stroke-width="1.2" />
			<path d={inner} fill="#d4b06a" />
			<circle cx="46" cy="6" r="1.6" fill="#d4b06a" />
			<circle cx="6" cy="46" r="1.6" fill="#d4b06a" />
			<circle cx="56" cy="0.75" r="1.2" fill="#d4b06a" />
			<circle cx="0.75" cy="56" r="1.2" fill="#d4b06a" />
		</svg>
	{/each}
</div>

<style>
	.hl-frame {
		position: absolute;
		inset: var(--inset);
		pointer-events: none;
	}
	.hl-frame-line {
		position: absolute;
		inset: 0;
		border: 1px solid rgb(212 176 106 / 0.5);
		border-radius: 1px;
	}
	.hl-frame-line-in {
		inset: calc(var(--corner) * 0.094);
		border-color: rgb(212 176 106 / 0.22);
	}
	.hl-frame-corner {
		position: absolute;
		width: var(--corner);
		height: var(--corner);
		overflow: visible;
	}
	.hl-frame-tl {
		top: 0;
		left: 0;
	}
	.hl-frame-tr {
		top: 0;
		right: 0;
		transform: scaleX(-1);
	}
	.hl-frame-bl {
		bottom: 0;
		left: 0;
		transform: scaleY(-1);
	}
	.hl-frame-br {
		bottom: 0;
		right: 0;
		transform: scale(-1, -1);
	}
</style>
