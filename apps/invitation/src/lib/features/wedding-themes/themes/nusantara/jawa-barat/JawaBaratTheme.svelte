<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import NusantaraTheme from '../NusantaraTheme.svelte';
	import { jawaBarat } from './region.js';
	import './jawa-barat.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<NusantaraTheme {wedding} region={jawaBarat} />
