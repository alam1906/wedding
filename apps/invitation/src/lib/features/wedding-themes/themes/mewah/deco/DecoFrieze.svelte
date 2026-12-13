<script lang="ts">
	/** A ziggurat frieze: a running band of stepped towers between two hairlines, with a jade-set centre gem. */
	const uid = $props.id();
</script>

<div class="deco-frieze" aria-hidden="true">
	<svg class="df-band" preserveAspectRatio="none" focusable="false">
		<defs>
			<pattern id="{uid}-zig" width="36" height="22" patternUnits="userSpaceOnUse">
				<path
					d="M0 16H6V11H11V6H16V2H20V6H25V11H30V16H36"
					fill="none"
					stroke="#c9a24a"
					stroke-width="1"
				/>
				<path d="M18 10.5 20.5 13 18 15.5 15.5 13Z" fill="#c9a24a" opacity="0.7" />
			</pattern>
		</defs>
		<rect width="100%" height="22" fill="url(#{uid}-zig)" />
		<rect y="19" width="100%" height="1" fill="#c9a24a" />
	</svg>
	<svg class="df-gem" viewBox="0 0 64 32" focusable="false">
		<path d="M4 16H18L24 8H40L46 16H60L46 24H18Z" fill="#0d0d0d" stroke="#c9a24a" />
		<path d="M32 6 42 16 32 26 22 16Z" fill="#2e5e55" stroke="#e9cf85" />
		<path d="M32 11 37 16 32 21 27 16Z" fill="#c9a24a" opacity="0.8" />
	</svg>
</div>

<style>
	.deco-frieze {
		position: relative;
		display: grid;
		place-items: center;
		width: min(100% - 2.5rem, 64rem);
		height: 32px;
		margin-inline: auto;
	}
	.df-band {
		position: absolute;
		inset: 5px 0 auto;
		width: 100%;
		height: 22px;
		opacity: 0.55;
		-webkit-mask-image: linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent);
		mask-image: linear-gradient(90deg, transparent, #000 20%, #000 80%, transparent);
	}
	.df-gem {
		position: relative;
		width: 64px;
		height: 32px;
	}
</style>
