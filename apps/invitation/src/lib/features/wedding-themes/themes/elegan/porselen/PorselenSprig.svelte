<script lang="ts" module>
	import { sprig } from './painting.js';

	const SPRIG = sprig(280);
</script>

<script lang="ts">
	import PorselenInk from './PorselenInk.svelte';

	/** A small painted sprig used under headings: a peony with stems, leaves and curls to both sides. */
	let { class: className = '' }: { class?: string } = $props();
</script>

<svg
	class="po-sprig {className}"
	viewBox="-150 -34 300 68"
	aria-hidden="true"
	focusable="false"
	style="--po-line: 1.5px; --po-hair: 1px"
>
	<PorselenInk layers={SPRIG} />
</svg>

<style>
	.po-sprig {
		display: block;
		width: min(15rem, 70%);
		height: auto;
		overflow: visible;
	}
</style>
