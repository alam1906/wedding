<script lang="ts" module>
	export type DesktopIconName =
		| 'folder'
		| 'note'
		| 'photos'
		| 'trash'
		| 'heart'
		| 'calendar'
		| 'chat'
		| 'wallet'
		| 'form'
		| 'doc'
		| 'people'
		| 'info'
		| 'sound'
		| 'mute'
		| 'pin'
		| 'check';
</script>

<script lang="ts">
	let {
		name,
		tone = '#ffd23f',
		size = 48
	}: { name: DesktopIconName; tone?: string; size?: number } = $props();
</script>

<svg
	class="dt-icon"
	viewBox="0 0 48 48"
	width={size}
	height={size}
	aria-hidden="true"
	focusable="false"
	fill="none"
	stroke="#111"
	stroke-width="3"
	stroke-linejoin="round"
	stroke-linecap="round"
>
	{#if name === 'folder'}
		<path
			d="M5 12.5a3 3 0 0 1 3-3h10l4 4.5h18a3 3 0 0 1 3 3V37a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3Z"
			fill={tone}
		/>
		<path d="M5 19h38" />
		<path
			d="M24 34.5c-4.5-3-7-5.4-7-8a3.4 3.4 0 0 1 7-1 3.4 3.4 0 0 1 7 1c0 2.6-2.5 5-7 8Z"
			fill="#fffdf5"
			stroke-width="2.5"
		/>
	{:else if name === 'note'}
		<path d="M10 5h20l9 9v29H10Z" fill="#fffdf5" />
		<path d="M30 5v9h9" fill={tone} />
		<path d="M16 22h17M16 28h17M16 34h11" stroke-width="2.5" />
	{:else if name === 'photos'}
		<rect x="5" y="9" width="38" height="30" rx="3" fill="#fffdf5" />
		<path d="m5 33 11-11 9 9 6-6 12 12" fill={tone} />
		<circle cx="33" cy="17" r="3.5" fill="#ffd23f" />
	{:else if name === 'trash'}
		<path d="M8 12h32" />
		<path d="M19 12V7h10v5" />
		<path d="M11 12h26l-2.5 29h-21Z" fill="#fffdf5" />
		<path
			d="M24 34c-4.4-2.9-6.8-5.3-6.8-7.9a3.3 3.3 0 0 1 6.8-1 3.3 3.3 0 0 1 6.8 1c0 2.6-2.4 5-6.8 7.9Z"
			fill={tone}
			stroke-width="2.5"
		/>
	{:else if name === 'heart'}
		<path
			d="M24 41C12 33 5.5 26.5 5.5 19.4A9.4 9.4 0 0 1 24 15a9.4 9.4 0 0 1 18.5 4.4C42.5 26.5 36 33 24 41Z"
			fill={tone}
		/>
	{:else if name === 'calendar'}
		<rect x="6" y="9" width="36" height="32" rx="3" fill="#fffdf5" />
		<path d="M6 18h36" />
		<path d="M6 12a3 3 0 0 1 3-3h30a3 3 0 0 1 3 3v6H6Z" fill={tone} />
		<path d="M15 5v8M33 5v8" />
		<path
			d="M24 36c-3.6-2.4-5.6-4.3-5.6-6.4a2.7 2.7 0 0 1 5.6-.8 2.7 2.7 0 0 1 5.6.8c0 2.1-2 4-5.6 6.4Z"
			fill="#ff5c8a"
			stroke-width="2.2"
		/>
	{:else if name === 'chat'}
		<path
			d="M6 10a3 3 0 0 1 3-3h30a3 3 0 0 1 3 3v20a3 3 0 0 1-3 3H20l-9 8v-8H9a3 3 0 0 1-3-3Z"
			fill={tone}
		/>
		<path d="M14 17h20M14 24h13" stroke-width="2.5" />
	{:else if name === 'wallet'}
		<path d="M6 14a4 4 0 0 1 4-4h26v6" fill="#fffdf5" />
		<rect x="6" y="14" width="36" height="26" rx="3" fill={tone} />
		<path d="M30 23h12v8H30a4 4 0 0 1 0-8Z" fill="#fffdf5" />
		<circle cx="31.5" cy="27" r="1.2" fill="#111" stroke="none" />
	{:else if name === 'form'}
		<rect x="8" y="5" width="32" height="38" rx="3" fill="#fffdf5" />
		<rect x="14" y="13" width="7" height="7" rx="1" fill={tone} stroke-width="2.5" />
		<path d="m15.5 16.5 1.8 1.8 3.4-4" stroke-width="2" />
		<path d="M25 16.5h9" stroke-width="2.5" />
		<rect x="14" y="26" width="7" height="7" rx="1" stroke-width="2.5" />
		<path d="M25 29.5h9" stroke-width="2.5" />
	{:else if name === 'doc'}
		<path d="M10 5h20l9 9v29H10Z" fill={tone} />
		<path d="M30 5v9h9" fill="#fffdf5" />
		<path d="M16 20h17M16 26h17M16 32h17M16 38h9" stroke-width="2.5" />
	{:else if name === 'people'}
		<circle cx="17" cy="17" r="6.5" fill={tone} />
		<circle cx="32" cy="17" r="6.5" fill="#fffdf5" />
		<path d="M5 40c0-7 5.4-12 12-12s12 5 12 12Z" fill={tone} />
		<path d="M29.5 28.5c1-.3 1.6-.5 2.5-.5 6.6 0 11 5 11 12H31" fill="#fffdf5" />
	{:else if name === 'info'}
		<circle cx="24" cy="24" r="18" fill={tone} />
		<path d="M24 22v11" stroke-width="4" />
		<circle cx="24" cy="15" r="1.6" fill="#111" stroke-width="2" />
	{:else if name === 'sound'}
		<path d="M8 19h7l10-8v26l-10-8H8Z" fill={tone} />
		<path d="M31 18c2.4 3.4 2.4 8.6 0 12M36 13c4.8 6.2 4.8 15.8 0 22" />
	{:else if name === 'mute'}
		<path d="M8 19h7l10-8v26l-10-8H8Z" fill={tone} />
		<path d="m32 19 9 10M41 19l-9 10" />
	{:else if name === 'pin'}
		<path d="M24 43s-13-12.3-13-22a13 13 0 0 1 26 0c0 9.7-13 22-13 22Z" fill={tone} />
		<circle cx="24" cy="21" r="4.5" fill="#fffdf5" />
	{:else if name === 'check'}
		<path d="m10 25 9 9 19-20" stroke-width="5" />
	{/if}
</svg>

<style>
	.dt-icon {
		display: block;
		flex: none;
		overflow: visible;
	}
</style>
