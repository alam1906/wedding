<script lang="ts">
	import { circle, tick } from './cetakbiru-geometry.js';

	type Props = {
		/** Construction stage reached: 0 (site only) … 4 (furnished home). */
		level: number;
	};

	let { level }: Props = $props();
	const uid = $props.id();

	type Layer = {
		strokes: string[];
		label: { x: number; y: number; text: string; anchor?: string };
	};

	const layers: Layer[] = [
		{
			strokes: [
				'M76 250H324V258H76Z',
				'M66 290H114L104 258H76Z',
				'M286 290H334L324 258H296Z',
				'M196 286H204L202 258H198Z'
			],
			label: { x: 200, y: 304, text: 'PONDASI BATU KALI' }
		},
		{
			strokes: [
				'M84 250V200H96V250ZM84 160V120H96V160Z',
				'M88 160V200M92 160V200',
				'M304 250V120H316V250Z',
				'M84 112H316V120H84Z',
				'M96 246H304',
				'M40 250V112' + tick(40, 250, 4) + tick(40, 112, 4) + 'M34 250H80M34 112H80'
			],
			label: { x: 104, y: 140, text: 'DINDING BATA', anchor: 'start' }
		},
		{
			strokes: [
				'M52 130L200 38L348 130L338 134L200 50L62 134Z',
				'M200 50V112M200 112L150 82M200 112L250 82',
				'M96 112L200 50L304 112',
				circle(200, 38, 3)
			],
			label: { x: 214, y: 30, text: 'RANGKA ATAP', anchor: 'start' }
		},
		{
			strokes: [
				'M120 246V226Q120 220 126 220H186Q192 220 192 226V246M126 232H186M114 230H124V246M188 230H198V246',
				'M214 236H256M220 236V246M250 236V246M224 236V230H230V236M240 236V230H246V236',
				'M250 112V150M238 162L244 150H256L262 162Z',
				'M132 158H176V194H132ZM154 186C145 179 147 170 154 174C161 170 163 179 154 186Z',
				'M276 246L272 228H292L288 246ZM282 228Q274 214 266 210M282 228Q284 210 296 204M282 228Q292 218 300 218'
			],
			label: { x: 200, y: 214, text: 'RUANG KELUARGA' }
		}
	];
</script>

<svg class="build" viewBox="0 0 400 316" aria-hidden="true" focusable="false">
	<defs>
		<pattern
			id="{uid}-hatch"
			width="7"
			height="7"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<path d="M0 0V7" />
		</pattern>
		<pattern
			id="{uid}-earth"
			width="9"
			height="9"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(-45)"
		>
			<path d="M0 0V9" />
		</pattern>
		<radialGradient id="{uid}-glow">
			<stop offset="0" stop-color="#ffc857" stop-opacity="0.55" />
			<stop offset="1" stop-color="#ffc857" stop-opacity="0" />
		</radialGradient>
	</defs>

	<rect class="earth" x="10" y="251" width="380" height="12" fill="url(#{uid}-earth)" />
	<path class="ground" d="M10 250H390" />
	<g class="marker">
		<path d="M358 250l-6-9h12z" />
		<text x="370" y="244">±0,00</text>
	</g>

	<g class="fill" class:on={level >= 1}>
		<path
			d="M76 250H324V258H76ZM66 290H114L104 258H76ZM286 290H334L324 258H296Z"
			fill="url(#{uid}-hatch)"
		/>
	</g>
	<g class="fill" class:on={level >= 2}>
		<path
			d="M84 250V200H96V250ZM84 160V120H96V160ZM304 250V120H316V250ZM84 112H316V120H84Z"
			fill="url(#{uid}-hatch)"
		/>
	</g>
	<g class="glow" class:on={level >= 4}>
		<ellipse cx="250" cy="190" rx="70" ry="60" fill="url(#{uid}-glow)" />
	</g>

	{#each layers as layer, layerIndex (layerIndex)}
		<g class="layer layer-{layerIndex + 1}" class:on={level >= layerIndex + 1}>
			{#each layer.strokes as d, index (index)}
				<path class="ln" {d} pathLength="1" style:--d="{index * 140}ms" />
			{/each}
			<text
				x={layer.label.x}
				y={layer.label.y}
				text-anchor={layer.label.anchor ?? 'middle'}
				style:--d="{layer.strokes.length * 140}ms">{layer.label.text}</text
			>
		</g>
	{/each}
	<g class="marker upper" class:on={level >= 2}>
		<path d="M358 112l-6-9h12z" />
		<text x="370" y="106">+3,20</text>
		<text class="dim" x="32" y="181" transform="rotate(-90 32 181)">3200</text>
	</g>
</svg>

<style>
	.build {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		font-family: 'CetakBiru Red Hat Mono', ui-monospace, monospace;
	}

	pattern path {
		stroke: rgb(234 242 255 / 0.5);
		stroke-width: 1;
	}

	.ground {
		stroke: #f2f7ff;
		stroke-width: 2;
	}

	.earth {
		opacity: 0.8;
	}

	.marker path {
		fill: none;
		stroke: #9ccbff;
		stroke-width: 1.2;
	}

	.marker text,
	.layer text {
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.12em;
		fill: #cfe5ff;
	}

	.marker text {
		fill: #9ccbff;
	}

	.marker .dim {
		text-anchor: middle;
	}

	.upper:not(.on) {
		opacity: 0;
	}

	.marker {
		transition: opacity 0.6s ease;
	}

	.ln {
		fill: none;
		stroke: #f2f7ff;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 1.1s cubic-bezier(0.55, 0.1, 0.3, 1);
	}

	.layer-4 .ln {
		stroke: #ffe3a3;
		stroke-width: 1.4;
	}

	.layer text {
		opacity: 0;
		transition: opacity 0.6s ease;
	}

	.layer.on .ln {
		stroke-dashoffset: 0;
		transition-delay: var(--d);
	}

	.layer.on text {
		opacity: 1;
		transition-delay: var(--d);
	}

	.fill,
	.glow {
		opacity: 0;
		transition: opacity 0.9s ease 0.5s;
	}

	.fill.on,
	.glow.on {
		opacity: 1;
	}

	@media (prefers-reduced-motion: reduce) {
		.ln,
		.layer text,
		.fill,
		.glow,
		.marker {
			transition: none;
		}
	}
</style>
