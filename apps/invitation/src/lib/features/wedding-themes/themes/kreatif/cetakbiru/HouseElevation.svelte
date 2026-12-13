<script lang="ts">
	import { circle, cloud, tick } from './cetakbiru-geometry.js';

	type Props = {
		/** First names (already short) shown in the chain dimension. */
		groom: string;
		bride: string;
		/** Overall dimension label, e.g. `12.12.2027`. */
		date: string;
		/** When true the building itself traces. */
		on: boolean;
		/** When true the dimensions, labels and red-pen markup trace too. */
		full: boolean;
		/** Extra delay (ms) before the first building stroke. */
		delay?: number;
		/** Delay (ms) before the first dimension stroke once `full` is set. */
		fullDelay?: number;
		/** Total trace duration budget (ms). */
		speed?: number;
	};

	let { groom, bride, date, on, full, delay = 0, fullDelay = 0, speed = 1800 }: Props = $props();
	const uid = $props.id();

	type Stroke = { d: string; kind: 's' | 'd' | 'r' | 'f' | 'w' };

	const strokes: Stroke[] = [
		{ kind: 's', d: 'M8 330H632' },
		{ kind: 's', d: 'M150 330V200M490 200V330' },
		{ kind: 's', d: 'M112 208L320 80L528 208' },
		{ kind: 's', d: 'M112 208L124 216L320 96L516 216L528 208' },
		{ kind: 's', d: 'M410 135V100H440V154M404 100H446' },
		{ kind: 's', d: 'M292 330V240H348V330' },
		{ kind: 'w', d: 'M300 250H340V286H300ZM300 294H340V322H300Z' + circle(334, 290, 2) },
		{ kind: 'w', d: 'M280 236H360M284 236V231H356V236' },
		{ kind: 's', d: 'M282 330V324H358V330' },
		{ kind: 's', d: 'M180 232H250V290H180Z' },
		{ kind: 'w', d: 'M215 232V290M180 261H250M174 290H256V295H174Z' },
		{ kind: 's', d: 'M390 232H460V290H390Z' },
		{ kind: 'w', d: 'M425 232V290M390 261H460M384 290H466V295H384Z' },
		{ kind: 's', d: circle(320, 150, 20) },
		{ kind: 'w', d: circle(320, 150, 15) },
		{ kind: 'w', d: 'M320 159C309 151 312 141 320 146C328 141 331 151 320 159Z' },
		{ kind: 'w', d: 'M150 318H292M348 318H490' },
		{ kind: 'w', d: 'M162 214H278M362 214H478M150 304H180M250 304H292M348 304H390M460 304H490' },
		{
			kind: 's',
			d: circle(60, 252, 32) + 'M60 284V330M60 302L50 292M60 298L70 288'
		},
		{ kind: 'w', d: 'M42 250Q48 236 62 238M54 266Q70 262 76 248' },
		{ kind: 'w', d: 'M498 330q8-16 16 0q8-14 16 0q6-10 12 0' },
		{ kind: 'f', d: circle(110, 284, 5) },
		{ kind: 'f', d: 'M102 296Q110 290 118 296L116 312L114 330H111L110 315L109 330H106L104 312Z' },
		{ kind: 'f', d: circle(128, 286, 4.6) },
		{ kind: 'f', d: 'M123 297Q128 292 133 297L137 318H119Z' },
		{ kind: 'f', d: 'M125 318V330M131 318V330M117 302Q120 307 123 303' },
		// Dimension lines
		{ kind: 'd', d: 'M150 336V404M292 336V370M348 336V370M490 336V404' },
		{
			kind: 'd',
			d: 'M142 362H498' + tick(150, 362) + tick(292, 362) + tick(348, 362) + tick(490, 362)
		},
		{ kind: 'd', d: 'M142 396H498' + tick(150, 396) + tick(490, 396) },
		{ kind: 'd', d: 'M334 80H580M500 330H580M572 72V338' + tick(572, 80) + tick(572, 330) },
		// Red-pen markup
		{ kind: 'r', d: cloud(290, 122, 60, 58, 13) },
		{ kind: 'r', d: 'M290 140L226 114H118' },
		{ kind: 'r', d: 'M356 116L366 98L376 116Z' }
	];

	const building = strokes.filter((stroke) => stroke.kind !== 'd' && stroke.kind !== 'r');
	const markup = strokes.filter((stroke) => stroke.kind === 'd' || stroke.kind === 'r');
	const step = $derived(Math.max(20, (speed * 0.55) / building.length));
	const markupStep = $derived(Math.max(40, (speed * 0.4) / markup.length));
	const duration = $derived(Math.round(speed * 0.5));

	/** Labels shrink when a long first name would overflow its dimension segment. */
	const labelSize = (text: string, room: number) =>
		Math.min(17, Math.max(10, (room / text.length) * 1.55));
</script>

<svg
	class="house"
	class:on
	class:full
	viewBox="0 60 640 360"
	aria-hidden="true"
	focusable="false"
	style:--hd="{duration}ms"
>
	<defs>
		<pattern
			id="{uid}-earth"
			width="10"
			height="10"
			patternUnits="userSpaceOnUse"
			patternTransform="rotate(45)"
		>
			<path d="M0 0V10" />
		</pattern>
	</defs>
	<rect class="earth" x="8" y="331" width="624" height="11" fill="url(#{uid}-earth)" />
	{#each building as stroke, index (index)}
		<path
			class="ln {stroke.kind}"
			d={stroke.d}
			pathLength="1"
			style:--d="{Math.round(delay + index * step)}ms"
		/>
	{/each}
	{#each markup as stroke, index (index)}
		<path
			class="ln mk {stroke.kind}"
			d={stroke.d}
			pathLength="1"
			style:--d="{Math.round(fullDelay + index * markupStep)}ms"
		/>
	{/each}
	<g class="labels" style:--d="{Math.round(fullDelay + markup.length * markupStep * 0.7)}ms">
		<text x="221" y="355" font-size={labelSize(groom, 130)}>{groom}</text>
		<text x="320" y="355" font-size="15">&amp;</text>
		<text x="419" y="355" font-size={labelSize(bride, 130)}>{bride}</text>
		{#if date}<text x="320" y="389" font-size="16">{date}</text>{/if}
		<text x="564" y="205" font-size="15" transform="rotate(-90 564 205)">1 ATAP</text>
		<text class="hand" x="210" y="106" font-size="19">jendela hati</text>
		<text class="tri" x="366" y="113" font-size="11">1</text>
	</g>
</svg>

<style>
	.house {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}

	.earth {
		stroke: rgb(234 242 255 / 0.5);
		opacity: 0;
		transition: opacity 0.6s ease var(--hd);
	}

	pattern path {
		stroke: rgb(234 242 255 / 0.45);
		stroke-width: 1;
	}

	.ln {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
	}

	.s {
		stroke: #f2f7ff;
		stroke-width: 2.1;
	}

	.w {
		stroke: rgb(234 242 255 / 0.78);
		stroke-width: 1.3;
	}

	.f {
		stroke: #f2f7ff;
		stroke-width: 1.4;
		fill: var(--cb-paper, #123c6b);
		fill-opacity: 0;
		transition: fill-opacity 0.4s ease;
	}

	.d {
		stroke: #9ccbff;
		stroke-width: 1.1;
	}

	.r {
		stroke: #ff8a7a;
		stroke-width: 1.7;
	}

	.labels {
		opacity: 0;
		font-family: 'CetakBiru Red Hat Mono', ui-monospace, monospace;
		font-weight: 500;
		letter-spacing: 0.08em;
		fill: #cfe5ff;
		text-anchor: middle;
	}

	.hand {
		font-family: 'CetakBiru Architects Daughter', 'Comic Sans MS', cursive;
		letter-spacing: 0;
		fill: #ff8a7a;
		text-anchor: end;
	}

	.tri {
		fill: #ff8a7a;
		font-weight: 700;
	}

	.on .ln:not(.mk),
	.full .mk {
		animation: house-trace var(--hd) cubic-bezier(0.55, 0.1, 0.3, 1) var(--d) forwards;
	}

	.on .f {
		fill-opacity: 1;
	}

	.on .earth {
		opacity: 1;
	}

	.full .labels {
		animation: house-fade 0.7s ease var(--d) forwards;
	}

	@keyframes house-trace {
		to {
			stroke-dashoffset: 0;
		}
	}

	@keyframes house-fade {
		to {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ln,
		.on .ln:not(.mk),
		.full .mk {
			stroke-dashoffset: 0;
			animation: none;
		}

		.labels,
		.full .labels,
		.earth {
			opacity: 1;
			animation: none;
			transition: none;
		}

		.f {
			fill-opacity: 1;
		}
	}
</style>
