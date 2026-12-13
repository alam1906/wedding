<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import NusantaraTheme from '../NusantaraTheme.svelte';
	import { bali } from './region.js';
	import './bali.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<NusantaraTheme {wedding} region={bali} />
