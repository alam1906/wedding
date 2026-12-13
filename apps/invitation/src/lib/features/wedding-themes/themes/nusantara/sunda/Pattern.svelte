<script lang="ts">
	// Anyaman bilik: bamboo strips woven in a 2/2 twill that reverses every four strips (herringbone),
	// between two dark-green rails.
	const uid = $props.id();
	const cells = Array.from({ length: 32 }, (_, n) => {
		const i = n % 8;
		const j = Math.floor(n / 8);
		const phase = i < 4 ? (i + j) % 4 : (7 - i + j) % 4;
		return { x: i * 4, y: j * 4, up: phase < 2 };
	});
</script>

<svg width="100%" height="100%" aria-hidden="true">
	<defs>
		<pattern id={`${uid}-bilik`} width="32" height="16" y="5" patternUnits="userSpaceOnUse">
			{#each cells as cell, n (n)}
				{#if cell.up}
					<rect x={cell.x} y={cell.y} width="4" height="4" fill="#e6cd8f" />
					<rect x={cell.x} y={cell.y} width="0.8" height="4" fill="#a7823d" />
					<rect x={cell.x + 1.6} y={cell.y} width="0.8" height="4" fill="#f4e2b0" />
				{:else}
					<rect x={cell.x} y={cell.y} width="4" height="4" fill="#c09849" />
					<rect x={cell.x} y={cell.y} width="4" height="0.8" fill="#8c6a2e" />
				{/if}
			{/each}
		</pattern>
	</defs>
	<rect width="100%" height="100%" fill="#1f3a26" />
	<rect y="5" width="100%" height="24" fill={`url(#${uid}-bilik)`} />
	<rect y="3.4" width="100%" height="1.6" fill="#d8b25a" />
	<rect y="29" width="100%" height="1.6" fill="#d8b25a" />
</svg>
