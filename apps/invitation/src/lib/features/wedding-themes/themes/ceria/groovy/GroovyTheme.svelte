<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import CeriaTheme from '../CeriaTheme.svelte';
	import { groovy } from './theme.js';
	import './groovy.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<CeriaTheme {wedding} theme={groovy} />
