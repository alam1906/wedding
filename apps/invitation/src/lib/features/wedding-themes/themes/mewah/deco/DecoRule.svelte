<script lang="ts">
	/** Horizontal gold rule with stepped terminals and a centre lozenge. */
	let { className = '' }: { className?: string } = $props();
</script>

<span class="deco-rule {className}" aria-hidden="true">
	<svg viewBox="0 0 240 16" preserveAspectRatio="xMidYMid meet" focusable="false">
		<g fill="none" stroke="currentColor" stroke-width="1">
			<path d="M0 8H96M144 8H240" />
			<path d="M84 4H96V12H84M156 4H144V12H156" />
			<path d="M108 8 120 1 132 8 120 15Z" />
		</g>
		<path d="M114 8 120 4.5 126 8 120 11.5Z" fill="currentColor" />
	</svg>
</span>

<style>
	.deco-rule {
		display: block;
		width: min(100%, 15rem);
		margin-inline: auto;
	}
	.deco-rule svg {
		display: block;
		width: 100%;
		height: auto;
	}
</style>
