<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import NusantaraTheme from '../NusantaraTheme.svelte';
	import { sumateraBarat } from './region.js';
	import './sumatera-barat.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<NusantaraTheme {wedding} region={sumateraBarat} />
