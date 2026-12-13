<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import NusantaraTheme from '../NusantaraTheme.svelte';
	import { sulawesiSelatan } from './region.js';
	import './sulawesi-selatan.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<NusantaraTheme {wedding} region={sulawesiSelatan} />
