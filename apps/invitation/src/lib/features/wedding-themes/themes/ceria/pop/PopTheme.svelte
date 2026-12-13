<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import CeriaTheme from '../CeriaTheme.svelte';
	import { pop } from './theme.js';
	import './pop.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<CeriaTheme {wedding} theme={pop} />
