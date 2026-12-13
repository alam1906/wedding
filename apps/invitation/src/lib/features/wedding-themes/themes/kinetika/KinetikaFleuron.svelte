<script lang="ts">
	/** Printer's ornament: a central leaf flanked by two scrolling tendrils. Purely decorative. */
	let { tone = 'ink' }: { tone?: 'ink' | 'gold' | 'red' } = $props();
</script>

<svg class="kf kf-{tone}" viewBox="0 0 160 28" aria-hidden="true" focusable="false">
	<g class="kf-line">
		<path d="M2 14h44" />
		<path d="M114 14h44" />
		<path d="M46 14c6 0 9-9 17-9 6 0 8 5 4 8-3 2-7 0-6-3" />
		<path d="M114 14c-6 0-9-9-17-9-6 0-8 5-4 8 3 2 7 0 6-3" />
		<path d="M46 14c6 0 9 9 17 9 6 0 8-5 4-8" />
		<path d="M114 14c-6 0-9 9-17 9-6 0-8-5-4-8" />
	</g>
	<path class="kf-leaf" d="M80 3c6 5 7 8 0 11-7-3-6-6 0-11zM80 25c-6-5-7-8 0-11 7 3 6 6 0 11z" />
	<circle class="kf-leaf" cx="68" cy="14" r="1.6" />
	<circle class="kf-leaf" cx="92" cy="14" r="1.6" />
</svg>

<style>
	.kf {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.kf-line {
		fill: none;
		stroke: currentColor;
		stroke-width: 1.1;
		stroke-linecap: round;
	}

	.kf-leaf {
		fill: currentColor;
	}

	.kf-ink {
		color: #8a7660;
	}

	.kf-gold {
		color: #d9b56c;
		filter: drop-shadow(0 1px 0 rgb(0 0 0 / 0.45));
	}

	.kf-red {
		color: #9e2f2a;
	}
</style>
