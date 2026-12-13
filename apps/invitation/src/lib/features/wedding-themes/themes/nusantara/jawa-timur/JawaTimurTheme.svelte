<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import NusantaraTheme from '../NusantaraTheme.svelte';
	import { jawaTimur } from './region.js';
	import './jawa-timur.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<NusantaraTheme {wedding} region={jawaTimur} />
