<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import NoirFrame from './NoirFrame.svelte';
	import NoirPainting from './NoirPainting.svelte';
	import NoirPetals from './NoirPetals.svelte';

	type Props = { kit: InvitationKit; signature: string; year: string };
	let { kit, signature, year }: Props = $props();

	/** Length of the spotlight sweep + zoom into the painting. */
	const EXIT_MS = 1350;
	const uid = $props.id();
</script>

<section class="cv" class:is-leaving={kit.opening} aria-label="Sampul undangan">
	<div class="cv-wall" aria-hidden="true"></div>

	<div class="cv-stage">
		<div class="cv-art">
			<div class="cv-lamp" aria-hidden="true">
				<span class="cv-lamp-bar"></span>
				<span class="cv-lamp-arm cv-lamp-arm-l"></span>
				<span class="cv-lamp-arm cv-lamp-arm-r"></span>
			</div>
			<NoirFrame size="lg" class="cv-frame">
				<div class="cv-canvas">
					<NoirPainting name="grand" {signature} />
					<span class="cv-glow" aria-hidden="true"></span>
					<span class="cv-dark" aria-hidden="true"></span>
				</div>
			</NoirFrame>
			<span class="cv-cone" aria-hidden="true"></span>
		</div>

		<div class="cv-label">
			<p class="cv-eyebrow">
				<span>The Wedding of</span>
				{#if year}<span class="cv-year">{year}</span>{/if}
			</p>
			<div class="cv-plaque">
				<span class="cv-screw cv-screw-l" aria-hidden="true"></span>
				<span class="cv-screw cv-screw-r" aria-hidden="true"></span>
				<h1>
					<span>{kit.groom}</span>
					<span class="cv-amp">&amp;</span>
					<span>{kit.bride}</span>
				</h1>
				<p class="cv-date">{kit.eventDate.date}</p>
			</div>
			<div class="cv-guest">
				<p class="cv-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
				{#if kit.recipient}<p class="cv-recipient">{kit.recipient}</p>{/if}
			</div>
			<button
				type="button"
				class="cv-open"
				onclick={() => kit.open({ delay: EXIT_MS })}
				disabled={kit.opening}
			>
				<span class="cv-open-orn" aria-hidden="true">❦</span>
				<span>Buka Undangan</span>
			</button>
		</div>
	</div>

	<svg class="cv-rope" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
		<defs>
			<linearGradient id="{uid}-rope" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#c2414f" />
				<stop offset="0.45" stop-color="#7d1f2b" />
				<stop offset="1" stop-color="#2a070c" />
			</linearGradient>
			<linearGradient id="{uid}-post" x1="0" y1="0" x2="1" y2="0">
				<stop offset="0" stop-color="#6e4e1e" />
				<stop offset="0.35" stop-color="#f3d996" />
				<stop offset="0.6" stop-color="#b8893c" />
				<stop offset="1" stop-color="#4a3412" />
			</linearGradient>
		</defs>
		<path
			d="M70 22C330 118 670 118 930 22"
			fill="none"
			stroke="url(#{uid}-rope)"
			stroke-width="9"
			stroke-linecap="round"
		/>
		<rect x="62" y="14" width="16" height="106" fill="url(#{uid}-post)" />
		<rect x="922" y="14" width="16" height="106" fill="url(#{uid}-post)" />
		<rect x="56" y="6" width="28" height="12" rx="6" fill="url(#{uid}-post)" />
		<rect x="916" y="6" width="28" height="12" rx="6" fill="url(#{uid}-post)" />
	</svg>
	<NoirPetals count={7} class="cv-petals" />
	<div class="cv-sweep" aria-hidden="true"></div>
	<div class="cv-veil" aria-hidden="true"></div>
</section>

<style>
	.cv {
		--frame-w: min(70vw, 46svh * 0.79, 460px);
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		overflow: hidden auto;
		background: #0a0807;
		color: var(--cream);
	}
	.cv-wall {
		--dado: 93%;
		position: absolute;
		inset: 0;
		background:
			radial-gradient(
				ellipse 70% 55% at var(--light-x, 50%) 30%,
				rgb(84 60 38 / 0.5),
				transparent 70%
			),
			linear-gradient(
				to bottom,
				transparent var(--dado),
				rgb(0 0 0 / 0.5) calc(var(--dado) + 0.2%),
				rgb(0 0 0 / 0.2) 100%
			),
			linear-gradient(
				to bottom,
				transparent calc(var(--dado) - 2px),
				rgb(201 163 91 / 0.22) calc(var(--dado) - 2px) var(--dado),
				transparent var(--dado)
			),
			var(--texture), linear-gradient(180deg, #120e0b, #1b1410 50%, #100c0a);
		animation: cv-wall-in 1.6s ease-out both;
	}
	.cv-stage {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(1.1rem, 3svh, 2.2rem);
		min-height: 100%;
		padding: clamp(2.6rem, 7svh, 4.5rem) 1.25rem clamp(1.4rem, 4svh, 3rem);
	}

	/* ------------------------------------------------------------ the painting */
	.cv-art {
		position: relative;
		width: var(--frame-w);
		transform-origin: 50% 46%;
	}
	.cv-art :global(.cv-frame) {
		width: 100%;
	}
	.cv-canvas {
		position: relative;
		aspect-ratio: 600 / 760;
	}
	.cv-glow,
	.cv-dark {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.cv-glow {
		background: radial-gradient(
			ellipse 55% 45% at 32% 30%,
			rgb(255 214 150 / 0.16),
			transparent 70%
		);
		animation: cv-breathe 6s ease-in-out 2.4s infinite alternate;
	}
	.cv-dark {
		background: #080605;
		animation: cv-emerge 2.4s cubic-bezier(0.4, 0, 0.2, 1) 0.45s both;
	}
	.cv-lamp {
		position: absolute;
		z-index: 3;
		left: 50%;
		top: calc(var(--frame-w) * -0.075);
		width: 46%;
		height: calc(var(--frame-w) * 0.075 + 14px);
		transform: translateX(-50%);
	}
	.cv-lamp-bar {
		position: absolute;
		inset: 0 0 auto;
		height: clamp(9px, 1.6vw, 13px);
		border-radius: 8px;
		background: linear-gradient(180deg, #f6dea0, #a67a32 45%, #5b3f15 100%);
		box-shadow:
			0 6px 18px rgb(255 205 130 / 0.35),
			0 2px 3px rgb(0 0 0 / 0.6);
	}
	.cv-lamp-arm {
		position: absolute;
		top: 6px;
		bottom: 0;
		width: 2px;
		background: linear-gradient(#c99a4b, #6a4a1a);
	}
	.cv-lamp-arm-l {
		left: 22%;
	}
	.cv-lamp-arm-r {
		right: 22%;
	}
	.cv-cone {
		position: absolute;
		z-index: 2;
		left: -18%;
		right: -18%;
		top: calc(var(--frame-w) * -0.05);
		height: 85%;
		pointer-events: none;
		background: radial-gradient(
			ellipse 48% 70% at 50% 0%,
			rgb(255 222 165 / 0.3),
			rgb(255 200 130 / 0.08) 55%,
			transparent 75%
		);
		-webkit-mask-image: linear-gradient(to bottom, transparent, #000 14%);
		mask-image: linear-gradient(to bottom, transparent, #000 14%);
		mix-blend-mode: screen;
		animation: cv-lamp-on 1.5s steps(1, end) 0.25s both;
	}

	/* ------------------------------------------------------------ wall label */
	.cv-label {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.7rem, 2svh, 1.15rem);
		text-align: center;
	}
	.cv-label > * {
		animation: cv-rise 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
	}
	.cv-label > :nth-child(1) {
		animation-delay: 1.3s;
	}
	.cv-label > :nth-child(2) {
		animation-delay: 1.45s;
	}
	.cv-label > :nth-child(3) {
		animation-delay: 1.65s;
	}
	.cv-label > :nth-child(4) {
		animation-delay: 1.85s;
	}
	.cv-eyebrow {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin: 0;
		font-family: var(--caps);
		font-size: 0.68rem;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.cv-year::before {
		content: '';
		display: inline-block;
		width: 1.6rem;
		height: 1px;
		margin-right: 0.8rem;
		vertical-align: middle;
		background: currentColor;
		opacity: 0.6;
	}
	.cv-plaque {
		position: relative;
		max-width: 100%;
		padding: 0.85rem 2.4rem 0.8rem;
		text-align: center;
		border-radius: 3px;
		background: var(--brass);
		color: #23180b;
		box-shadow: var(--brass-shadow);
	}
	.cv-screw {
		position: absolute;
		top: 50%;
		width: 7px;
		height: 7px;
		margin-top: -3.5px;
		border-radius: 50%;
		background:
			linear-gradient(135deg, transparent 44%, rgb(50 32 8 / 0.7) 45% 55%, transparent 56%),
			radial-gradient(circle at 35% 30%, #fff1c8, #a77b34 60%, #5a3d12);
		box-shadow: 0 1px 0 rgb(255 240 200 / 0.5);
	}
	.cv-screw-l {
		left: 0.85rem;
	}
	.cv-screw-r {
		right: 0.85rem;
	}
	.cv h1 {
		margin: 0;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.9rem, 8.4vw, 3.1rem);
		line-height: 1.05;
		letter-spacing: 0.01em;
		text-shadow: 0 1px 0 rgb(255 238 196 / 0.55);
	}
	.cv-amp {
		font-family: var(--serif);
		font-style: italic;
		font-size: 0.8em;
		color: #6b4512;
		margin-inline: 0.08em;
	}
	.cv-date {
		margin: 0.35rem 0 0;
		padding-top: 0.4rem;
		border-top: 1px solid rgb(60 38 10 / 0.35);
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: #3a2710;
	}
	.cv-guest p {
		margin: 0;
	}
	.cv-to {
		font-family: var(--serif);
		font-style: italic;
		font-size: 0.95rem;
		color: var(--muted);
	}
	.cv-recipient {
		margin-top: 0.2rem !important;
		font-family: var(--display);
		font-size: clamp(1.3rem, 5vw, 1.65rem);
		line-height: 1.2;
		color: var(--cream);
		overflow-wrap: anywhere;
	}
	.cv-open {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 3rem;
		padding: 0.8rem 1.8rem;
		border: 1px solid rgb(201 163 91 / 0.75);
		border-radius: 0;
		background: rgb(20 17 15 / 0.55);
		color: var(--gold-hi);
		font-family: var(--caps);
		font-size: 0.78rem;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 3px rgb(20 17 15 / 0.9),
			inset 0 0 0 4px rgb(201 163 91 / 0.35);
		transition:
			background 0.4s ease,
			color 0.4s ease,
			box-shadow 0.4s ease;
	}
	.cv-open-orn {
		font-size: 1.05rem;
		letter-spacing: 0;
		color: var(--gold);
		transition: transform 0.6s ease;
	}
	.cv-open:hover,
	.cv-open:focus-visible {
		background: var(--brass);
		color: #23180b;
		box-shadow:
			inset 0 0 0 3px rgb(255 240 200 / 0.25),
			0 0 40px rgb(255 205 130 / 0.25);
	}
	.cv-open:hover .cv-open-orn,
	.cv-open:focus-visible .cv-open-orn {
		color: #5a3a10;
		transform: rotate(-90deg);
	}
	.cv-open:disabled {
		cursor: default;
	}

	.cv-rope {
		position: absolute;
		z-index: 3;
		left: 4vw;
		right: 4vw;
		bottom: 0;
		display: none;
		width: calc(100% - 8vw);
		height: 15svh;
		pointer-events: none;
		filter: drop-shadow(0 12px 14px rgb(0 0 0 / 0.6));
		animation: cv-rise 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) 1.1s both;
	}
	.cv.is-leaving .cv-rope {
		opacity: 0;
		transition: opacity 0.4s ease;
	}

	/* ------------------------------------------------------------ opening */
	.cv-sweep,
	.cv-veil {
		position: absolute;
		inset: 0;
		z-index: 5;
		pointer-events: none;
		opacity: 0;
	}
	.cv-sweep {
		left: -60vmax;
		right: auto;
		width: 60vmax;
		background: radial-gradient(
			ellipse 50% 60% at 50% 45%,
			rgb(255 226 170 / 0.42),
			rgb(255 200 130 / 0.1) 50%,
			transparent 72%
		);
		mix-blend-mode: screen;
	}
	.cv-veil {
		background: #0a0807;
	}
	.cv.is-leaving .cv-label {
		opacity: 0;
		transform: translateY(14px);
		transition:
			opacity 0.35s ease,
			transform 0.35s ease;
	}
	.cv.is-leaving .cv-sweep {
		animation: cv-sweep 0.9s cubic-bezier(0.45, 0, 0.3, 1) both;
	}
	.cv.is-leaving .cv-wall {
		opacity: 0.35;
		transition: opacity 0.6s ease 0.2s;
	}
	.cv.is-leaving .cv-art {
		animation: cv-zoom 1.35s cubic-bezier(0.7, 0, 0.25, 1) both;
		will-change: transform;
	}
	.cv.is-leaving .cv-veil {
		animation: cv-veil 1.35s ease-in both;
	}
	.cv.is-leaving :global(.cv-petals) {
		opacity: 0;
		transition: opacity 0.4s ease;
	}

	@keyframes cv-wall-in {
		from {
			opacity: 0;
		}
	}
	@keyframes cv-emerge {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes cv-breathe {
		to {
			opacity: 0.45;
		}
	}
	@keyframes cv-lamp-on {
		0% {
			opacity: 0;
		}
		18% {
			opacity: 0.7;
		}
		24% {
			opacity: 0.1;
		}
		34% {
			opacity: 0.9;
		}
		40% {
			opacity: 0.35;
		}
		52%,
		100% {
			opacity: 1;
		}
	}
	@keyframes cv-rise {
		from {
			opacity: 0;
			transform: translateY(16px);
		}
	}
	@keyframes cv-sweep {
		0% {
			opacity: 0;
			transform: translateX(0);
		}
		25% {
			opacity: 1;
		}
		75% {
			opacity: 0.9;
		}
		100% {
			opacity: 0;
			transform: translateX(calc(100vw + 60vmax));
		}
	}
	@keyframes cv-zoom {
		0% {
			transform: scale(1);
		}
		30% {
			transform: scale(1.04);
		}
		100% {
			transform: scale(3.6);
		}
	}
	@keyframes cv-veil {
		0%,
		55% {
			opacity: 0;
		}
		100% {
			opacity: 1;
		}
	}

	/* ------------------------------------------------------------ larger screens */
	@media (min-width: 640px) {
		.cv {
			--frame-w: min(60vw, 50svh * 0.79, 460px);
		}
	}
	@media (min-width: 960px) and (min-height: 560px) {
		.cv {
			--frame-w: min(36vw, 72svh * 0.79, 560px);
		}
		.cv-stage {
			flex-direction: row;
			gap: clamp(3rem, 7vw, 8rem);
			padding-inline: 5vw;
		}
		.cv-label {
			align-items: flex-start;
			max-width: 30rem;
			text-align: left;
			margin-top: 6svh;
		}
		.cv h1 {
			font-size: clamp(2.8rem, 3.9vw, 4rem);
		}
		.cv-plaque {
			padding: 1.1rem 3rem 1rem;
		}
		.cv-wall {
			--dado: 86%;
			--light-x: 34%;
		}
		.cv-rope {
			display: block;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cv-wall,
		.cv-dark,
		.cv-glow,
		.cv-cone,
		.cv-label > *,
		.cv.is-leaving .cv-art,
		.cv.is-leaving .cv-sweep,
		.cv.is-leaving .cv-veil {
			animation: none;
		}
		.cv-dark {
			opacity: 0;
		}
	}
</style>
