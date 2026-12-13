<script lang="ts">
	type Props = { initials: string; class?: string };

	let { initials, class: className = '' }: Props = $props();
	const uid = $props.id();
	const letters = $derived(
		initials
			.split('&')
			.map((part) => part.trim())
			.filter(Boolean)
			.slice(0, 2)
	);
</script>

<svg class={['ma-hanko', className]} viewBox="0 0 64 64" aria-hidden="true" focusable="false">
	<defs>
		<filter id="{uid}-edge" x="-10%" y="-10%" width="120%" height="120%">
			<feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves="2" seed="4" result="n" />
			<feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" />
		</filter>
		<filter id="{uid}-speck" x="0" y="0" width="100%" height="100%">
			<feTurbulence type="fractalNoise" baseFrequency="0.32" numOctaves="3" seed="8" />
			<feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 9 0 0 0 -5.9" />
		</filter>
		<mask id="{uid}-wear" maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64">
			<rect width="64" height="64" fill="#fff" />
			<rect width="64" height="64" filter="url(#{uid}-speck)" />
		</mask>
	</defs>
	<g filter="url(#{uid}-edge)" mask="url(#{uid}-wear)">
		<rect x="5" y="5" width="54" height="54" rx="5" class="ma-hanko__ink" />
		<rect x="9.5" y="9.5" width="45" height="45" rx="2.5" class="ma-hanko__frame" />
		{#if letters.length === 2}
			<text x="32" y="30" class="ma-hanko__glyph">{letters[0]}</text>
			<text x="32" y="51" class="ma-hanko__glyph">{letters[1]}</text>
			<path d="M24 34.5H40" class="ma-hanko__rule" />
		{:else}
			<text x="32" y="41" class="ma-hanko__glyph is-single">{letters[0] ?? ''}</text>
		{/if}
	</g>
</svg>

<style>
	.ma-hanko {
		display: block;
		width: 100%;
		height: auto;
	}
	.ma-hanko__ink {
		fill: var(--ma-seal, #9c5b3c);
	}
	.ma-hanko__frame,
	.ma-hanko__rule {
		fill: none;
		stroke: var(--ma-seal-ink, #f4ece0);
		stroke-width: 1.4;
	}
	.ma-hanko__glyph {
		fill: var(--ma-seal-ink, #f4ece0);
		font-family: 'Ma Shippori Mincho', 'Shippori Mincho B1', Georgia, serif;
		font-size: 17px;
		text-anchor: middle;
	}
	.ma-hanko__glyph.is-single {
		font-size: 28px;
	}
</style>
