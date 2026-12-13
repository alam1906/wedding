<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import { SEAM_LEFT, SEAM_POINTS, SEAM_RIGHT, fitWords } from './marble.js';

	/** Exit choreography length (ms): seam ignites, then the halves glide apart. */
	const OPEN_DELAY = 1350;

	let { kit, roman }: { kit: InvitationKit; roman: string } = $props();

	const longest = $derived(Math.max(kit.groom.length, kit.bride.length));
	// Container-relative size so long names stay inside the slab at every width.
	const nameSize = $derived(
		fitWords(
			`${kit.groom} ${kit.bride}`,
			longest <= 6 ? 17 : longest <= 9 ? 12.5 : longest <= 13 ? 9.2 : 7.6,
			80
		)
	);
</script>

{#snippet face(copy: boolean)}
	<div class="mc-face">
		<div class="mc-face-tex"></div>
		<div class="mc-face-veil"></div>
		<svg class="mc-vein" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
			<polyline points={SEAM_POINTS} pathLength="1" />
		</svg>
		<div class="mc-sheen"></div>
		<div class="mc-inner" style:--name-size="{nameSize}cqi">
			<div class="mc-top">
				<p class="mc-eyebrow mx-eyebrow">The Wedding of</p>
				<span class="mc-diamond"><i></i></span>
			</div>
			<div class="mc-mid">
				<svelte:element this={copy ? 'p' : 'h1'} class="mc-names">
					<span class="mc-name mx-carve">{kit.groom}</span>
					<span class="mc-amp mx-gild">&amp;</span>
					<span class="mc-name mx-carve">{kit.bride}</span>
				</svelte:element>
				{#if roman}<p class="mc-roman">{roman}</p>{/if}
				<p class="mc-date">{kit.eventDate.date}</p>
			</div>
			<div class="mc-bottom">
				<p class="mc-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
				{#if kit.recipient}<p class="mc-recipient">{kit.recipient}</p>{/if}
				{#if copy}
					<span class="mc-open"><span>Buka Undangan</span><span class="mc-arrow"></span></span>
				{:else}
					<button
						type="button"
						class="mc-open"
						onclick={() => kit.open({ delay: OPEN_DELAY })}
						disabled={kit.opening}
						><span>Buka Undangan</span><span class="mc-arrow" aria-hidden="true"></span></button
					>
				{/if}
			</div>
		</div>
	</div>
{/snippet}

<section
	class="mc"
	class:is-leaving={kit.opening}
	aria-label="Sampul undangan"
	style:--seam-left={SEAM_LEFT}
	style:--seam-right={SEAM_RIGHT}
>
	<div class="mc-wall" aria-hidden="true">
		<div class="mc-wall-tex"></div>
		<div class="mc-spot"></div>
	</div>
	<div class="mc-light" aria-hidden="true"></div>

	{#if roman}
		<p class="mc-mark" aria-hidden="true">{roman}</p>
	{/if}
	<div class="mc-label" aria-hidden="true">
		<span class="mc-label-no">No. I</span>
		<strong>{kit.couple}</strong>
		<span>Marmer Calacatta, urat emas</span>
		<span>{kit.eventDate.date}</span>
	</div>

	<div class="mc-stage">
		<div class="mc-slab">
			<div class="mc-shadow" aria-hidden="true"></div>
			<div class="mc-half mc-half--a">{@render face(false)}</div>
			<div class="mc-half mc-half--b" aria-hidden="true" inert>{@render face(true)}</div>
			<svg class="mc-seam" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
				<polyline class="mc-seam-glow" points={SEAM_POINTS} pathLength="1" />
				<polyline class="mc-seam-fire" points={SEAM_POINTS} pathLength="1" />
			</svg>
		</div>
	</div>
</section>

<style>
	.mc {
		--ease-stone: cubic-bezier(0.7, 0, 0.18, 1);
		--ease-rise: cubic-bezier(0.16, 1, 0.3, 1);
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		place-items: center;
		overflow: hidden auto;
		overscroll-behavior: contain;
		background: #f2f0ec;
		isolation: isolate;
	}

	/* ---------- wall: Nero Marquina gallery ---------- */
	.mc-wall {
		position: fixed;
		inset: 0;
		z-index: -2;
		background: radial-gradient(120% 80% at 50% 0%, #262422 0%, #121212 55%, #0b0b0b 100%), #111;
		animation: mc-fade 1.1s ease-out both;
	}
	.mc-wall-tex {
		position: absolute;
		inset: 0;
		background: var(--tex-nero) 50% 50% / cover no-repeat;
		opacity: 0;
		transition: opacity 1.4s ease;
	}
	:global(.tex-nero) .mc-wall-tex {
		opacity: 0.9;
	}
	.mc-spot {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(42% 60% at 50% 36%, rgb(255 243 220 / 0.16), transparent 72%),
			radial-gradient(120% 95% at 50% 45%, transparent 30%, rgb(0 0 0 / 0.8) 100%);
	}
	.mc-light {
		position: fixed;
		inset: -10%;
		z-index: -1;
		background: radial-gradient(
			34% 70% at 50% 50%,
			#fffdf8 0%,
			rgb(255 250 238 / 0.85) 40%,
			rgb(255 246 226 / 0.3) 65%,
			transparent 80%
		);
		opacity: 0;
		transform: scaleX(0.05);
		pointer-events: none;
	}

	/* ---------- museum furniture (desktop) ---------- */
	.mc-mark,
	.mc-label {
		display: none;
	}
	@media (min-width: 1100px) {
		.mc-mark {
			display: block;
			position: fixed;
			left: clamp(2.5rem, 6vw, 7rem);
			top: 50%;
			margin: 0;
			transform: translateY(-50%) rotate(180deg);
			writing-mode: vertical-rl;
			font-family: var(--mx-display);
			font-size: 0.8rem;
			letter-spacing: 0.6em;
			color: #b59a6b;
			animation: mc-fade 1.6s 1.2s ease-out both;
		}
		.mc-mark::before,
		.mc-mark::after {
			content: '';
			display: inline-block;
			width: 1px;
			height: 4.5rem;
			margin: 1.4rem 0;
			background: linear-gradient(transparent, #a98b5d, transparent);
			vertical-align: middle;
		}
		.mc-label {
			display: grid;
			gap: 0.25rem;
			position: fixed;
			right: clamp(2.5rem, 6vw, 7rem);
			bottom: clamp(2.5rem, 9vh, 6rem);
			width: 15rem;
			padding-top: 1rem;
			border-top: 1px solid rgb(169 139 93 / 0.7);
			font-family: var(--mx-sans);
			font-size: 0.78rem;
			line-height: 1.5;
			color: #b9b2a6;
			animation: mc-fade 1.6s 1.5s ease-out both;
		}
		.mc-label strong {
			font-family: var(--mx-display);
			font-weight: 400;
			font-size: 1rem;
			letter-spacing: 0.08em;
			color: #ece6da;
		}
		.mc-label-no {
			font-size: 0.68rem;
			letter-spacing: 0.3em;
			text-transform: uppercase;
			color: #c4a876;
		}
	}

	/* ---------- the monolith ---------- */
	.mc-stage {
		display: grid;
		justify-items: center;
		padding: 2.25rem 1.25rem;
		animation: mc-rise 1.5s 0.15s var(--ease-rise) both;
	}
	.mc-slab {
		position: relative;
		width: min(100vw - 2.5rem, 27rem);
		height: clamp(34rem, 100svh - 4.5rem, 47rem);
	}
	@media (min-width: 1024px) {
		.mc-slab {
			width: clamp(27rem, 31vw, 36rem);
			height: clamp(36rem, 100svh - 8rem, 56rem);
		}
	}
	.mc-shadow {
		position: absolute;
		left: 6%;
		right: 6%;
		bottom: -1.6rem;
		height: 3rem;
		background: radial-gradient(closest-side, rgb(0 0 0 / 0.75), transparent);
	}
	.mc-half {
		position: absolute;
		inset: 0;
	}
	.mc-half--b {
		visibility: hidden;
	}
	.mc-face {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: linear-gradient(160deg, #faf8f4, #ebe7e0 70%, #e2ddd5);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.95),
			inset 1px 0 0 rgb(255 255 255 / 0.6),
			inset -1px 0 0 rgb(0 0 0 / 0.08),
			inset 0 -3px 0 rgb(0 0 0 / 0.1),
			0 2px 0 #9c968d,
			0 50px 90px -40px rgb(0 0 0 / 0.9),
			0 30px 60px -30px rgb(0 0 0 / 0.6);
	}
	.mc-face-tex {
		position: absolute;
		inset: 0;
		background: var(--tex-calacatta) 38% 30% / cover no-repeat;
		opacity: 0;
		transition: opacity 1.2s ease;
	}
	:global(.tex-calacatta) .mc-face-tex {
		opacity: 1;
	}
	.mc-face-veil {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(70% 34% at 50% 46%, rgb(251 250 247 / 0.82), transparent 100%),
			radial-gradient(80% 22% at 50% 88%, rgb(251 250 247 / 0.7), transparent 100%),
			linear-gradient(180deg, rgb(255 255 255 / 0.15), transparent 30%, rgb(0 0 0 / 0.04));
	}
	.mc-sheen {
		position: absolute;
		inset: -20% -60%;
		background: linear-gradient(
			105deg,
			transparent 38%,
			rgb(255 255 255 / 0.55) 48%,
			rgb(255 250 235 / 0.2) 52%,
			transparent 62%
		);
		transform: translateX(-70%);
		animation: mc-sheen 2.4s 1s cubic-bezier(0.45, 0, 0.2, 1) both;
		pointer-events: none;
	}
	.mc-inner {
		position: relative;
		height: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: clamp(2rem, 5svh, 3rem) 1.5rem clamp(1.6rem, 4svh, 2.4rem);
		container-type: inline-size;
	}
	.mc-top,
	.mc-bottom {
		display: grid;
		justify-items: center;
		gap: 0.7rem;
	}
	.mc-mid {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 0.2rem;
		width: 100%;
		min-height: 0;
	}
	.mc-eyebrow {
		margin: 0;
		color: #6f5a36;
		animation: mc-up 1s 0.9s var(--ease-rise) both;
	}
	.mc-diamond {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		animation: mc-up 1s 1s var(--ease-rise) both;
	}
	.mc-diamond::before,
	.mc-diamond::after {
		content: '';
		width: 2.6rem;
		height: 1px;
		background: linear-gradient(90deg, transparent, #a98b5d);
	}
	.mc-diamond::after {
		transform: scaleX(-1);
	}
	.mc-diamond i {
		width: 0.42rem;
		height: 0.42rem;
		transform: rotate(45deg);
		background: linear-gradient(135deg, #f1dfb3, #a98b5d 55%, #7d6338);
		box-shadow: 0 1px 0 rgb(255 255 255 / 0.8);
	}
	.mc-names {
		margin: 0;
		display: grid;
		justify-items: center;
		width: 100%;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(1.35rem, var(--name-size), 5.2rem);
		line-height: 1;
		letter-spacing: 0.04em;
		overflow-wrap: anywhere;
	}
	.mc-name {
		display: block;
		max-width: 100%;
		padding: 0.06em 0.02em 0;
		animation: mc-carve 1.3s var(--ease-rise) both;
	}
	.mc-name:first-child {
		animation-delay: 1.05s;
	}
	.mc-name:last-child {
		animation-delay: 1.3s;
	}
	.mc-amp {
		display: block;
		margin: 0.12em 0 0.04em;
		padding: 0 0.1em;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 0.52em;
		line-height: 1;
		letter-spacing: 0;
		animation: mc-up 1.1s 1.2s var(--ease-rise) both;
	}
	.mc-roman {
		margin: clamp(1rem, 3svh, 1.6rem) 0 0;
		font-family: var(--mx-display);
		font-size: 0.86rem;
		letter-spacing: 0.32em;
		padding-left: 0.32em;
		color: #6f5a36;
		text-shadow: 0 1px 0 rgb(255 255 255 / 0.9);
		animation: mc-up 1s 1.45s var(--ease-rise) both;
	}
	.mc-date {
		margin: 0.35rem 0 0;
		font-family: var(--mx-sans);
		font-size: 0.92rem;
		letter-spacing: 0.04em;
		color: #3e3a35;
		animation: mc-up 1s 1.55s var(--ease-rise) both;
	}
	.mc-bottom {
		gap: 0.3rem;
		width: 100%;
		animation: mc-up 1s 1.7s var(--ease-rise) both;
	}
	.mc-to {
		margin: 0;
		font-family: var(--mx-sans);
		font-size: 0.74rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: #57524b;
	}
	.mc-recipient {
		margin: 0.1rem 0 0;
		max-width: 100%;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: clamp(1.25rem, 6cqi, 1.6rem);
		line-height: 1.25;
		color: #1c1c1c;
		overflow-wrap: anywhere;
	}
	.mc-open {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.85rem;
		min-height: 3.3rem;
		margin: 1.1rem 0 0;
		padding: 0 1.6rem 0 1.9rem;
		border: 1px solid #a98b5d;
		border-radius: 0;
		background: linear-gradient(180deg, #232323, #121212);
		box-shadow:
			inset 0 0 0 3px #121212,
			inset 0 0 0 4px rgb(169 139 93 / 0.55),
			0 14px 28px -14px rgb(0 0 0 / 0.7);
		color: #eedcb0;
		font: 500 0.76rem/1 var(--mx-sans);
		letter-spacing: 0.26em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			color 0.4s ease,
			background 0.4s ease,
			transform 0.4s var(--ease-rise);
	}
	button.mc-open:hover {
		background: linear-gradient(180deg, #2c2a27, #171615);
		color: #fff3d6;
		transform: translateY(-2px);
	}
	button.mc-open:focus-visible {
		outline: 2px solid #a98b5d;
		outline-offset: 4px;
	}
	button.mc-open:disabled {
		cursor: default;
	}
	.mc-arrow {
		position: relative;
		width: 1.4rem;
		height: 1px;
		background: currentColor;
		transition: transform 0.4s var(--ease-rise);
	}
	.mc-arrow::after {
		content: '';
		position: absolute;
		right: 0;
		top: -3px;
		width: 7px;
		height: 7px;
		border-top: 1px solid currentColor;
		border-right: 1px solid currentColor;
		transform: rotate(45deg);
	}
	button.mc-open:hover .mc-arrow {
		transform: translateX(4px);
	}

	/* ---------- the gold seam ---------- */
	.mc-seam {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
	.mc-seam polyline {
		fill: none;
		vector-effect: non-scaling-stroke;
		stroke-linejoin: round;
		stroke-dasharray: 1;
	}
	/* The idle seam is just a gold vein in the stone, lying under the carved letters. */
	.mc-vein {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.mc-vein polyline {
		fill: none;
		stroke: #b39457;
		stroke-width: 1.2;
		stroke-linejoin: round;
		vector-effect: non-scaling-stroke;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		opacity: 0.55;
		animation: mc-draw 2.4s 1.1s cubic-bezier(0.5, 0, 0.2, 1) forwards;
	}
	.mc-seam-glow,
	.mc-seam-fire {
		stroke-dashoffset: 1;
		opacity: 0;
	}
	.mc-seam-glow {
		stroke: rgb(255 226 160 / 0.45);
		stroke-width: 9;
	}
	.mc-seam-fire {
		stroke: #fff1cc;
		stroke-width: 2.2;
	}

	/* ---------- opening: split along the seam ---------- */
	.is-leaving .mc-half--a {
		clip-path: var(--seam-left);
		animation: mc-part-left 0.95s 0.4s var(--ease-stone) forwards;
	}
	.is-leaving .mc-half--b {
		visibility: visible;
		clip-path: var(--seam-right);
		animation: mc-part-right 0.95s 0.4s var(--ease-stone) forwards;
	}
	.is-leaving .mc-shadow {
		animation: mc-out 0.5s 0.35s ease forwards;
	}
	.is-leaving .mc-seam-glow,
	.is-leaving .mc-seam-fire {
		animation:
			mc-ignite 0.45s cubic-bezier(0.4, 0, 0.2, 1) forwards,
			mc-out 0.3s 0.5s ease forwards;
	}
	.is-leaving .mc-light {
		animation: mc-light 1s 0.38s cubic-bezier(0.3, 0, 0.2, 1) forwards;
	}
	.is-leaving .mc-wall {
		animation: mc-out 0.5s 0.82s ease-in forwards;
	}
	.is-leaving .mc-mark,
	.is-leaving .mc-label {
		animation: mc-out 0.4s ease forwards;
	}

	@keyframes mc-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes mc-out {
		to {
			opacity: 0;
		}
	}
	@keyframes mc-rise {
		from {
			opacity: 0;
			transform: translateY(7vh);
		}
	}
	@keyframes mc-up {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
	@keyframes mc-carve {
		from {
			opacity: 0;
			transform: translateY(0.25em) scale(0.985);
		}
	}
	@keyframes mc-sheen {
		to {
			transform: translateX(70%);
		}
	}
	@keyframes mc-draw {
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes mc-ignite {
		from {
			opacity: 1;
			stroke-dashoffset: 1;
		}
		to {
			opacity: 1;
			stroke-dashoffset: 0;
		}
	}
	@keyframes mc-part-left {
		to {
			transform: translate3d(-64vw, 1.5vh, 0) rotate(-3deg);
		}
	}
	@keyframes mc-part-right {
		to {
			transform: translate3d(64vw, 1.5vh, 0) rotate(3deg);
		}
	}
	@keyframes mc-light {
		0% {
			opacity: 0;
			transform: scaleX(0.05);
		}
		12% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: scaleX(3.2);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mc *,
		.mc-stage,
		.mc-wall {
			animation-duration: 0.01ms !important;
			animation-delay: 0s !important;
			transition-duration: 0.01ms !important;
		}
		.mc-vein polyline {
			stroke-dashoffset: 0;
		}
		.mc-sheen {
			display: none;
		}
	}
</style>
