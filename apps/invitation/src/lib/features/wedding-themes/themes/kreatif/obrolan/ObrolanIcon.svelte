<script lang="ts">
	export type ObrolanIconName =
		| 'lock'
		| 'unlock'
		| 'chevron-up'
		| 'chevron-left'
		| 'chevron-right'
		| 'checks'
		| 'pin'
		| 'calendar'
		| 'clock'
		| 'heart'
		| 'play'
		| 'pause'
		| 'send'
		| 'copy'
		| 'gift'
		| 'users'
		| 'image'
		| 'chat'
		| 'sparkle'
		| 'close'
		| 'book'
		| 'mail'
		| 'forward'
		| 'arrow-up-right'
		| 'signal'
		| 'battery'
		| 'wifi'
		| 'bell';

	let { name, size = 20 }: { name: ObrolanIconName; size?: number } = $props();
</script>

<svg
	class="ob-icon"
	width={size}
	height={size}
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.8"
	stroke-linecap="round"
	stroke-linejoin="round"
	aria-hidden="true"
	focusable="false"
>
	{#if name === 'lock'}
		<rect x="5" y="10.5" width="14" height="10" rx="3" />
		<path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
	{:else if name === 'unlock'}
		<rect x="5" y="10.5" width="14" height="10" rx="3" />
		<path d="M8 10.5V8a4 4 0 0 1 7.6-1.8" />
	{:else if name === 'chevron-up'}
		<path d="m6 14 6-6 6 6" />
	{:else if name === 'chevron-left'}
		<path d="m14.5 5.5-6.5 6.5 6.5 6.5" />
	{:else if name === 'chevron-right'}
		<path d="m9.5 5.5 6.5 6.5-6.5 6.5" />
	{:else if name === 'checks'}
		<path d="m2.5 12.5 4 4 7.5-8.5" />
		<path d="m10.5 15.5 1 1 7.5-8.5" />
	{:else if name === 'pin'}
		<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
		<circle cx="12" cy="10" r="2.4" />
	{:else if name === 'calendar'}
		<rect x="3.5" y="5" width="17" height="15.5" rx="3" />
		<path d="M3.5 10h17M8 3v4M16 3v4" />
	{:else if name === 'clock'}
		<circle cx="12" cy="12" r="8.5" />
		<path d="M12 7.5V12l3 2" />
	{:else if name === 'heart'}
		<path
			d="M12 20s-7.5-4.4-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.6 12 20 12 20Z"
			fill="currentColor"
			stroke="none"
		/>
	{:else if name === 'play'}
		<path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" stroke="none" />
	{:else if name === 'pause'}
		<rect x="6.5" y="5.5" width="3.8" height="13" rx="1.2" fill="currentColor" stroke="none" />
		<rect x="13.7" y="5.5" width="3.8" height="13" rx="1.2" fill="currentColor" stroke="none" />
	{:else if name === 'send'}
		<path d="M4 11.6 20 4l-5.6 16-3.2-6.8Z" />
		<path d="m11.2 13.2 4.3-4.3" />
	{:else if name === 'copy'}
		<rect x="8.5" y="8.5" width="11" height="11" rx="2.6" />
		<path
			d="M15.5 8.5V6.6A2.1 2.1 0 0 0 13.4 4.5H6.6a2.1 2.1 0 0 0-2.1 2.1v6.8a2.1 2.1 0 0 0 2.1 2.1h1.9"
		/>
	{:else if name === 'gift'}
		<rect x="4" y="9" width="16" height="11.5" rx="2" />
		<path
			d="M3 9h18M12 9v11.5M12 9c-1.6-3.6-5.5-4.6-5.5-2 0 1.6 2.5 2 5.5 2Zm0 0c1.6-3.6 5.5-4.6 5.5-2 0 1.6-2.5 2-5.5 2Z"
		/>
	{:else if name === 'users'}
		<circle cx="9" cy="8.5" r="3.2" />
		<path d="M3.5 19.5c.6-3.3 2.8-5 5.5-5s4.9 1.7 5.5 5" />
		<path d="M15.5 5.6a3.1 3.1 0 0 1 0 6M17.6 14.6c1.6.6 2.6 2.2 2.9 4.9" />
	{:else if name === 'image'}
		<rect x="3.5" y="4.5" width="17" height="15" rx="3" />
		<circle cx="9" cy="10" r="1.8" />
		<path d="m4 17.5 4.8-4.6 3.6 3.2 2.8-2.4 4.8 4.2" />
	{:else if name === 'chat'}
		<path d="M5 18.5 3.8 21l3.6-1.3A9 9 0 1 0 5 18.5Z" />
	{:else if name === 'sparkle'}
		<path
			d="M12 3.5c.6 4.1 2.4 5.9 6.5 6.5-4.1.6-5.9 2.4-6.5 6.5-.6-4.1-2.4-5.9-6.5-6.5 4.1-.6 5.9-2.4 6.5-6.5Z"
			fill="currentColor"
			stroke="none"
		/>
		<path d="M19 16.5v4M17 18.5h4" />
	{:else if name === 'close'}
		<path d="m6 6 12 12M18 6 6 18" />
	{:else if name === 'book'}
		<path d="M4.5 5.5c2.6-1 5.1-.8 7.5 1v13c-2.4-1.8-4.9-2-7.5-1Z" />
		<path d="M19.5 5.5c-2.6-1-5.1-.8-7.5 1v13c2.4-1.8 4.9-2 7.5-1Z" />
	{:else if name === 'mail'}
		<rect x="3.5" y="5.5" width="17" height="13" rx="2.6" />
		<path d="m4 7 8 6 8-6" />
	{:else if name === 'forward'}
		<path d="M13.5 5.5 20 12l-6.5 6.5" />
		<path d="M20 12H10a6 6 0 0 0-6 6v.5" />
	{:else if name === 'arrow-up-right'}
		<path d="M7 17 17 7M8.5 7H17v8.5" />
	{:else if name === 'signal'}
		<rect x="3" y="14" width="3" height="6" rx="1" fill="currentColor" stroke="none" />
		<rect x="8" y="11" width="3" height="9" rx="1" fill="currentColor" stroke="none" />
		<rect x="13" y="7.5" width="3" height="12.5" rx="1" fill="currentColor" stroke="none" />
		<rect x="18" y="4" width="3" height="16" rx="1" fill="currentColor" stroke="none" />
	{:else if name === 'wifi'}
		<path d="M2.5 9.2a14 14 0 0 1 19 0M5.8 12.6a9.3 9.3 0 0 1 12.4 0M9.1 16a4.6 4.6 0 0 1 5.8 0" />
		<circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
	{:else if name === 'battery'}
		<rect x="2.5" y="7" width="17" height="10" rx="2.8" />
		<rect x="4.6" y="9.1" width="11" height="5.8" rx="1.4" fill="currentColor" stroke="none" />
		<path d="M21.5 10.5v3" />
	{:else if name === 'bell'}
		<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15Z" />
		<path d="M10 20.5a2.2 2.2 0 0 0 4 0" />
	{/if}
</svg>

<style>
	.ob-icon {
		display: block;
		flex: none;
	}
</style>
