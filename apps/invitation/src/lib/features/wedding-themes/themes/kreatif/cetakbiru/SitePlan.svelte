<script lang="ts">
	import { circle } from './cetakbiru-geometry.js';

	type Props = {
		variant: 'akad' | 'reception';
		label: string;
	};

	let { variant, label }: Props = $props();
	const uid = $props.id();

	const plans = {
		akad: {
			roads: 'M0 122H320M0 150H320M222 0V122M250 0V122',
			centre: 'M0 136H64M176 136H222M250 136H320M236 0V122',
			building: 'M54 26H174V104H54ZM94 50H134V80H94Z',
			trees: [
				[26, 44, 12],
				[30, 96, 10],
				[196, 32, 10],
				[198, 86, 9],
				[50, 174, 12],
				[140, 176, 10],
				[214, 176, 11],
				[298, 176, 9]
			],
			marker: [114, 65],
			road: [120, 140]
		},
		reception: {
			roads: 'M0 122H320M0 150H320M94 0V122M122 0V122',
			centre: 'M0 136H94M122 136H176M284 136H320M108 0V122',
			building: 'M140 22H264V62H204V104H140Z',
			trees: [
				[34, 36, 12],
				[46, 90, 11],
				[248, 92, 9],
				[284, 96, 8],
				[30, 176, 10],
				[110, 174, 12],
				[196, 176, 9],
				[280, 174, 12]
			],
			marker: [172, 50],
			road: [230, 140]
		}
	} as const;

	const plan = $derived(plans[variant]);
	const strokes = $derived([
		plan.roads,
		plan.building,
		plan.trees.map(([x, y, r]) => circle(x, y, r)).join(''),
		circle(plan.marker[0], plan.marker[1], 9) +
			`M${plan.marker[0] - 16} ${plan.marker[1]}H${plan.marker[0] + 16}M${plan.marker[0]} ${plan.marker[1] - 16}V${plan.marker[1] + 16}`,
		circle(296, 30, 14) + 'M296 12V48M290 36L296 14L302 36'
	]);
</script>

<svg class="plan {variant}" viewBox="0 0 320 196" aria-hidden="true" focusable="false">
	<defs>
		<pattern
			id="{uid}-hatch"
			width="6"
			height="6"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<path d="M0 0V6" />
		</pattern>
		<clipPath id="{uid}-clip"><rect width="320" height="196" /></clipPath>
	</defs>
	<g clip-path="url(#{uid}-clip)">
		<path class="hatch" d={plan.building} fill="url(#{uid}-hatch)" fill-rule="evenodd" />
		<path class="centre" d={plan.centre} />
		{#each strokes as d, index (index)}
			<path class="ln ln-{index}" {d} pathLength="1" style:--d="{index * 160}ms" />
		{/each}
		<circle class="ping" cx={plan.marker[0]} cy={plan.marker[1]} r="9" />
		<text class="tag" x={plan.marker[0] + 14} y={plan.marker[1] - 12}>{label}</text>
		<text class="road" x={plan.road[0]} y={plan.road[1]}>JALAN UTAMA</text>
		<text class="north" x="296" y="64">U</text>
	</g>
</svg>

<style>
	.plan {
		display: block;
		width: 100%;
		height: auto;
		font-family: 'CetakBiru Red Hat Mono', ui-monospace, monospace;
	}

	pattern path {
		stroke: rgb(234 242 255 / 0.42);
		stroke-width: 1;
	}

	.hatch {
		stroke: none;
		opacity: 0;
		transition: opacity 0.8s ease 0.6s;
	}

	.centre {
		fill: none;
		stroke: rgb(156 203 255 / 0.55);
		stroke-width: 1;
		stroke-dasharray: 8 6;
		opacity: 0;
		transition: opacity 0.8s ease 0.3s;
	}

	.ln {
		fill: none;
		stroke: #eaf2ff;
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 1.2s cubic-bezier(0.55, 0.1, 0.3, 1) var(--d);
	}

	.ln-1 {
		stroke-width: 2;
	}

	.ln-2 {
		stroke: rgb(156 203 255 / 0.8);
		stroke-width: 1.1;
	}

	.ln-3 {
		stroke: #ffc857;
		stroke-width: 1.8;
	}

	.ln-4 {
		stroke: #9ccbff;
		stroke-width: 1.1;
	}

	.ping {
		fill: none;
		stroke: #ffc857;
		stroke-width: 1.4;
		opacity: 0;
		transform-box: fill-box;
		transform-origin: center;
	}

	text {
		font-size: 9.5px;
		font-weight: 600;
		letter-spacing: 0.14em;
		fill: #cfe5ff;
		opacity: 0;
		transition: opacity 0.6s ease 1s;
	}

	.tag {
		fill: #ffc857;
		font-size: 11px;
		paint-order: stroke;
		stroke: #0f3562;
		stroke-width: 4px;
		stroke-linejoin: round;
	}

	.road {
		text-anchor: middle;
		fill: rgb(207 229 255 / 0.7);
	}

	.north {
		text-anchor: middle;
		fill: #9ccbff;
	}

	:global(.is-in) .plan .ln {
		stroke-dashoffset: 0;
	}

	:global(.is-in) .plan .hatch,
	:global(.is-in) .plan .centre,
	:global(.is-in) .plan text {
		opacity: 1;
	}

	:global(.is-in) .plan .ping {
		animation: plan-ping 2.4s ease-out 1.4s infinite;
	}

	@keyframes plan-ping {
		0% {
			opacity: 0.9;
			transform: scale(1);
		}
		100% {
			opacity: 0;
			transform: scale(3.2);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ln {
			stroke-dashoffset: 0;
			transition: none;
		}

		.hatch,
		.centre,
		text {
			opacity: 1;
			transition: none;
		}

		:global(.is-in) .plan .ping {
			animation: none;
		}
	}
</style>
