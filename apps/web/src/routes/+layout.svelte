<script lang="ts">
	import { onDestroy } from 'svelte';
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { isMarketingPath } from '#lib/features/landing/model/seo.js';
	import './layout.css';
	import { setToastContext, ToastState, ToastViewport } from '#lib/features/toast/index.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	const toast = setToastContext(new ToastState());

	onNavigate(({ from, to }) => {
		if (from?.url.pathname === to?.url.pathname) return;

		// Let SvelteKit reset or restore scroll instantly when changing pages.
		const root = document.documentElement;
		root.classList.add('route-navigation');
		return () => root.classList.remove('route-navigation');
	});

	onDestroy(() => toast.reset());
</script>

<svelte:head>
	{#if !isMarketingPath(page.url.pathname) || page.status >= 400}
		<meta name="robots" content="noindex, nofollow" />
	{/if}
</svelte:head>

{@render children()}
<ToastViewport />
