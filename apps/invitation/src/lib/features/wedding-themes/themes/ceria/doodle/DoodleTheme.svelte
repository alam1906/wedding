<script lang="ts">
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import CeriaTheme from '../CeriaTheme.svelte';
	import { doodle } from './theme.js';
	import './doodle.css';

	let { wedding }: WeddingThemeProps = $props();
</script>

<CeriaTheme {wedding} theme={doodle} />
