<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import DimensiTheme from '../DimensiTheme.svelte';
	import { config } from './config.js';
	import './origami.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<DimensiTheme {wedding} {config} />
