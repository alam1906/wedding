<script lang="ts">
	import type { InvitationKit } from '../kit/invitation-kit.svelte.js';
	import KinetikaFleuron from './KinetikaFleuron.svelte';
	import { nameScale } from './book.js';

	let { kit, endpaper }: { kit: InvitationKit; endpaper: string } = $props();

	/** Length of the scripted opening (band slides off, board swings open, camera moves into the title page). */
	const OPEN_DELAY = 1400;

	const year = $derived(kit.calendar?.monthYear.split(' ').pop() ?? '');
	const groomScale = $derived(nameScale(kit.groom));
	const brideScale = $derived(nameScale(kit.bride));
</script>

<section
	class="kc"
	class:is-opening={kit.opening}
	aria-label="Sampul undangan"
	style:--endpaper={endpaper ? `url(${endpaper})` : 'none'}
>
	<div class="kc-light" aria-hidden="true"></div>

	<div class="kc-stage">
		<div class="kc-book">
			<!-- The page block and the title page that the board reveals when it swings open. -->
			<div class="kc-block" aria-hidden="true">
				<div class="kc-title-page">
					<p class="kc-tp-kicker">Buku Kita</p>
					<KinetikaFleuron />
					<p class="kc-tp-names">
						{kit.groom}<br /><span>&amp;</span><br />{kit.bride}
					</p>
					<p class="kc-tp-date">{kit.eventDate.date}</p>
				</div>
			</div>

			<div class="kc-board">
				<div class="kc-face kc-front">
					<span class="kc-spine" aria-hidden="true"></span>
					<div class="kc-frame" aria-hidden="true"></div>
					<div class="kc-front-inner">
						<p class="kc-series">Buku Kita <span aria-hidden="true">·</span> Edisi Pertama</p>
						<div class="kc-ornament" aria-hidden="true"><KinetikaFleuron tone="gold" /></div>
						<h1 class="kc-names">
							<span class="kc-name" style:--s={groomScale}>{kit.groom}</span>
							<span class="kc-amp">&amp;</span>
							<span class="kc-name" style:--s={brideScale}>{kit.bride}</span>
						</h1>
						<p class="kc-subtitle">Sebuah kisah tentang dua hati</p>
						<p class="kc-date">{kit.eventDate.date}</p>
					</div>
				</div>
				<div class="kc-face kc-inside" aria-hidden="true">
					<div class="kc-bookplate">
						<p>Ex Libris</p>
						<strong>{kit.recipient || 'Tamu Kehormatan'}</strong>
					</div>
				</div>
			</div>

			<div class="kc-band">
				<p class="kc-band-label">Kepada Yth. Bapak/Ibu/Saudara/i</p>
				{#if kit.recipient}<p class="kc-band-name">{kit.recipient}</p>{/if}
			</div>
		</div>
	</div>

	<div class="kc-side">
		<p class="kc-side-kicker">Undangan Pernikahan{year ? ` · ${year}` : ''}</p>
		<p class="kc-side-text">
			Sebuah buku kecil berisi kisah kami, dan satu halaman kosong yang kami simpan untuk Anda.
		</p>
		<button
			type="button"
			class="kc-open"
			onclick={() => kit.open({ delay: OPEN_DELAY })}
			disabled={kit.opening}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true"
				><path d="M3 5.5c3-1.2 6-1.2 9 .8 3-2 6-2 9-.8v13c-3-1.2-6-1.2-9 .8-3-2-6-2-9-.8z" /><path
					d="M12 6.3v13"
				/></svg
			>
			<span>Buka Undangan</span>
		</button>
	</div>
</section>

<style>
	.kc {
		--cloth: #1f3b33;
		--cloth-deep: #142822;
		--gold-1: #f3dfa6;
		--gold-2: #c99f52;
		--gold-3: #8e6a2c;
		--paper: #fbf7ee;
		--ink: #2b2622;
		--bh: min(64svh, 620px, calc(80vw * 1.42));
		--bw: calc(var(--bh) / 1.42);
		position: fixed;
		inset: 0;
		z-index: 30;
		display: grid;
		grid-template-rows: 1fr auto;
		justify-items: center;
		align-items: center;
		gap: clamp(12px, 3svh, 28px);
		padding: clamp(18px, 4svh, 40px) 20px clamp(22px, 5svh, 44px);
		overflow-x: hidden;
		overflow-y: auto;
		background: radial-gradient(120% 80% at 50% 18%, #f6f0e4 0%, #e7dfd0 46%, #d5cab6 100%);
		color: var(--ink);
		perspective: 1800px;
	}

	.kc-light {
		position: absolute;
		inset: -20% -10% auto auto;
		width: 70vmax;
		height: 70vmax;
		background: radial-gradient(closest-side, rgb(255 250 236 / 0.75), transparent 70%);
		pointer-events: none;
		animation: kc-breathe 9s ease-in-out infinite alternate;
	}

	.kc-stage {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		min-height: var(--bh);
		perspective: 2200px;
	}

	.kc-book {
		position: relative;
		width: var(--bw);
		height: var(--bh);
		transform-style: preserve-3d;
		animation: kc-arrive 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}

	/* Page block: stacked page edges on the right and bottom, plus the title page underneath the board. */
	.kc-block {
		position: absolute;
		inset: 1.2% 0 0 2.2%;
		border-radius: 2px 6px 6px 2px;
		transform: translateZ(-4px);
		background: var(--paper);
		box-shadow:
			1px 1px 0 #e6dcc8,
			2px 2px 0 var(--paper),
			3px 3px 0 #e0d5bf,
			4px 4px 0 var(--paper),
			5px 5px 0 #d8ccb4,
			6px 6px 0 #c9bca2,
			0 30px 60px -18px rgb(43 38 34 / 0.45);
		overflow: hidden;
	}

	.kc-title-page {
		position: absolute;
		inset: 0;
		display: grid;
		align-content: center;
		justify-items: center;
		gap: calc(var(--bh) * 0.022);
		padding: 12%;
		text-align: center;
		background:
			linear-gradient(90deg, rgb(43 38 34 / 0.14), transparent 9%),
			radial-gradient(120% 90% at 60% 40%, #fffdf7, var(--paper) 70%);
	}

	.kc-tp-kicker {
		margin: 0;
		font:
			600 calc(var(--bh) * 0.018) / 1 'Kinetika Literata',
			Georgia,
			serif;
		letter-spacing: 0.4em;
		text-transform: uppercase;
		color: #7a6a55;
	}

	.kc-tp-names {
		margin: 0;
		font:
			italic 400 calc(var(--bh) * 0.052) / 1.1 'Kinetika Literata',
			Georgia,
			serif;
		font-variation-settings: 'opsz' 72;
		overflow-wrap: anywhere;
	}

	.kc-tp-names span {
		color: #9e2f2a;
	}

	.kc-tp-date {
		margin: 0;
		font:
			400 calc(var(--bh) * 0.02) / 1.3 'Kinetika Literata',
			Georgia,
			serif;
		color: #6d5e4b;
	}

	/* ---------------------------------------------------------------- the hard board */
	.kc-board {
		position: absolute;
		inset: 0;
		transform-origin: 0 50%;
		transform-style: preserve-3d;
		transition: transform 0.95s cubic-bezier(0.55, 0.05, 0.3, 1) 0.18s;
	}

	.kc-face {
		position: absolute;
		inset: 0;
		border-radius: 3px 8px 8px 3px;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}

	.kc-front {
		overflow: hidden;
		background-color: var(--cloth);
		background-image:
			radial-gradient(130% 90% at 30% 12%, rgb(255 255 255 / 0.13), transparent 55%),
			radial-gradient(90% 70% at 80% 110%, rgb(0 0 0 / 0.35), transparent 60%),
			repeating-linear-gradient(0deg, rgb(255 255 255 / 0.035) 0 1px, transparent 1px 3px),
			repeating-linear-gradient(90deg, rgb(0 0 0 / 0.08) 0 1px, transparent 1px 3px);
		box-shadow:
			inset 0 0 0 1px rgb(255 255 255 / 0.05),
			inset -10px 0 18px -12px rgb(0 0 0 / 0.5),
			0 30px 70px -20px rgb(20 30 26 / 0.65),
			0 8px 18px -8px rgb(20 30 26 / 0.45);
	}

	.kc-spine {
		position: absolute;
		inset: 0 auto 0 0;
		width: 9%;
		background:
			linear-gradient(
				90deg,
				rgb(0 0 0 / 0.42),
				rgb(255 255 255 / 0.08) 38%,
				rgb(0 0 0 / 0.18) 62%,
				rgb(0 0 0 / 0.3) 100%
			),
			var(--cloth-deep);
		box-shadow: 1px 0 0 rgb(255 255 255 / 0.06);
	}

	.kc-frame {
		position: absolute;
		inset: 6% 6% 6% 14%;
		border: 1px solid rgb(201 159 82 / 0.75);
		outline: 1px solid rgb(201 159 82 / 0.35);
		outline-offset: 5px;
		border-radius: 2px;
		box-shadow: inset 0 1px 0 rgb(0 0 0 / 0.35);
	}

	.kc-front-inner {
		position: absolute;
		inset: 9% 9% 25% 17%;
		display: grid;
		grid-template-rows: auto auto 1fr auto auto;
		gap: calc(var(--bh) * 0.012);
		justify-items: center;
		align-items: center;
		text-align: center;
	}

	.kc-series,
	.kc-subtitle,
	.kc-date,
	.kc-names {
		background: linear-gradient(
				100deg,
				var(--gold-3) 0%,
				var(--gold-2) 22%,
				var(--gold-1) 34%,
				var(--gold-2) 46%,
				var(--gold-3) 62%,
				var(--gold-2) 82%,
				var(--gold-1) 100%
			)
			0 0 / 260% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		filter: drop-shadow(0 1px 0 rgb(0 0 0 / 0.45));
		animation: kc-foil 3.2s ease-in-out 0.9s both;
	}

	.kc-series {
		margin: 0;
		font:
			600 calc(var(--bh) * 0.017) / 1.2 'Kinetika Literata',
			Georgia,
			serif;
		letter-spacing: 0.32em;
		text-transform: uppercase;
	}

	.kc-ornament {
		width: 34%;
		margin-top: calc(var(--bh) * 0.03);
		opacity: 0.9;
	}

	.kc-names {
		display: grid;
		gap: calc(var(--bh) * 0.004);
		margin: 0;
		font-family: 'Kinetika Literata', Georgia, serif;
		font-weight: 500;
		font-variation-settings: 'opsz' 72;
	}

	.kc-name {
		display: block;
		font-size: calc(var(--bh) * 0.085 * var(--s, 1));
		line-height: 1.02;
		letter-spacing: -0.01em;
		overflow-wrap: anywhere;
	}

	.kc-amp {
		font-style: italic;
		font-weight: 400;
		font-size: calc(var(--bh) * 0.05);
		line-height: 1;
	}

	.kc-subtitle {
		margin: 0;
		font:
			italic 400 calc(var(--bh) * 0.024) / 1.3 'Kinetika Literata',
			Georgia,
			serif;
	}

	.kc-date {
		margin: 0;
		font:
			500 calc(var(--bh) * 0.019) / 1.2 'Kinetika Literata',
			Georgia,
			serif;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	/* Inside of the board: marbled endpaper with a bookplate. */
	.kc-inside {
		transform: rotateY(180deg);
		display: grid;
		place-items: center;
		background:
			linear-gradient(270deg, rgb(0 0 0 / 0.28), transparent 12%),
			var(--endpaper) center / cover,
			#3b4f4a;
		box-shadow: inset 0 0 0 6px var(--paper);
	}

	.kc-bookplate {
		width: 58%;
		padding: 9% 6%;
		background: var(--paper);
		border: 1px solid #b8924a;
		outline: 3px double #b8924a;
		outline-offset: -8px;
		text-align: center;
		color: var(--ink);
		box-shadow: 0 4px 12px rgb(0 0 0 / 0.25);
	}

	.kc-bookplate p {
		margin: 0 0 0.4em;
		font:
			italic 400 calc(var(--bh) * 0.03) / 1 'Kinetika Literata',
			Georgia,
			serif;
		color: #9e2f2a;
	}

	.kc-bookplate strong {
		font:
			400 calc(var(--bh) * 0.04) / 1.1 'Kinetika Script',
			cursive;
		overflow-wrap: anywhere;
	}

	/* ---------------------------------------------------------------- belly band */
	.kc-band {
		position: absolute;
		left: -3.5%;
		right: -3.5%;
		bottom: 8%;
		display: grid;
		justify-items: center;
		gap: 0.15em;
		padding: calc(var(--bh) * 0.022) 8% calc(var(--bh) * 0.024);
		background:
			repeating-linear-gradient(90deg, rgb(43 38 34 / 0.025) 0 1px, transparent 1px 4px), #f3e9d6;
		border-block: 1px solid rgb(184 146 74 / 0.6);
		box-shadow:
			0 10px 18px -10px rgb(0 0 0 / 0.55),
			0 -1px 0 rgb(255 255 255 / 0.6) inset;
		text-align: center;
		transform: translateZ(2px);
		transition:
			transform 0.42s cubic-bezier(0.5, 0, 0.75, 0),
			opacity 0.42s ease;
		animation: kc-band 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) 0.55s both;
	}

	.kc-band::before,
	.kc-band::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 3.5%;
		background: #d9ccb3;
	}

	.kc-band::before {
		left: 0;
		clip-path: polygon(0 0, 100% 10%, 100% 90%, 0 100%);
	}

	.kc-band::after {
		right: 0;
		clip-path: polygon(0 10%, 100% 0, 100% 100%, 0 90%);
	}

	.kc-band-label {
		margin: 0;
		max-width: 100%;
		font:
			600 clamp(9px, calc(var(--bh) * 0.017), 13px) / 1.35 'Kinetika Literata',
			Georgia,
			serif;
		letter-spacing: 0.12em;
		text-wrap: balance;
		text-transform: uppercase;
		color: #6d5e4b;
	}

	.kc-band-name {
		margin: 0;
		max-width: 100%;
		font:
			400 max(26px, calc(var(--bh) * 0.056)) / 1.15 'Kinetika Script',
			cursive;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	/* ---------------------------------------------------------------- side copy + button */
	.kc-side {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 12px;
		max-width: 34ch;
		text-align: center;
		animation: kc-rise 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) 0.8s both;
	}

	.kc-side-kicker {
		margin: 0;
		font:
			600 11px/1.3 'Kinetika Literata',
			Georgia,
			serif;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: #7a6a55;
	}

	.kc-side-text {
		display: none;
		margin: 0;
		font:
			italic 400 17px/1.55 'Kinetika Literata',
			Georgia,
			serif;
		color: #4d4238;
	}

	.kc-open {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		min-height: 50px;
		padding: 0 26px 0 20px;
		border: 0;
		border-radius: 999px;
		background:
			repeating-linear-gradient(90deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 3px), var(--cloth);
		color: var(--gold-1);
		font:
			600 13px/1 'Kinetika Literata',
			Georgia,
			serif;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 1px rgb(201 159 82 / 0.55),
			0 12px 24px -12px rgb(20 40 34 / 0.75);
		transition:
			transform 0.25s ease,
			box-shadow 0.25s ease;
	}

	.kc-open svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linejoin: round;
	}

	.kc-open:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow:
			inset 0 0 0 1px rgb(201 159 82 / 0.8),
			0 16px 28px -12px rgb(20 40 34 / 0.8);
	}

	.kc-open:focus-visible {
		outline: 2px solid #9e2f2a;
		outline-offset: 4px;
	}

	.kc-open:disabled {
		cursor: default;
	}

	/* ---------------------------------------------------------------- opening sequence */
	.is-opening .kc-band {
		opacity: 0;
		transform: translate3d(0, 46px, 2px);
		animation: none;
	}

	.is-opening .kc-board {
		transform: rotateY(-172deg);
	}

	.is-opening .kc-book {
		animation: kc-dive 0.72s cubic-bezier(0.6, 0, 0.35, 1) 0.68s forwards;
	}

	.is-opening .kc-side {
		animation: kc-fade 0.4s ease forwards;
	}

	.is-opening::after {
		content: '';
		position: absolute;
		inset: 0;
		background: var(--paper);
		animation: kc-wash 0.4s ease 1s both;
		pointer-events: none;
	}

	@keyframes kc-arrive {
		from {
			opacity: 0;
			transform: translateY(36px) rotateX(14deg) scale(0.94);
		}
	}

	@keyframes kc-band {
		from {
			opacity: 0;
			transform: translate3d(0, -26px, 2px);
		}
	}

	@keyframes kc-rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	@keyframes kc-fade {
		to {
			opacity: 0;
			transform: translateY(10px);
		}
	}

	@keyframes kc-foil {
		from {
			background-position: 100% 0;
		}
		to {
			background-position: 0 0;
		}
	}

	@keyframes kc-dive {
		to {
			transform: translateX(-18%) scale(1.75);
		}
	}

	@keyframes kc-wash {
		from {
			opacity: 0;
		}
	}

	@keyframes kc-breathe {
		to {
			transform: translate(-6%, 6%) scale(1.08);
		}
	}

	/* ---------------------------------------------------------------- layout */
	@media (min-width: 900px) and (min-height: 560px),
		(min-width: 640px) and (orientation: landscape) {
		.kc {
			--bh: min(78svh, 700px);
			grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
			grid-template-rows: 1fr;
			gap: clamp(24px, 5vw, 96px);
			padding: 40px clamp(32px, 6vw, 120px);
		}

		.kc-stage {
			justify-self: end;
		}

		.kc-side {
			justify-self: start;
			justify-items: start;
			text-align: left;
			gap: 18px;
		}

		.kc-side-text {
			display: block;
		}
	}

	@media (max-height: 640px) and (max-width: 899px) and (orientation: portrait) {
		.kc {
			--bh: min(56svh, calc(78vw * 1.42));
		}
	}

	@media (max-height: 559px) and (orientation: landscape) {
		.kc {
			--bh: min(84svh, 520px);
			padding-block: 16px;
		}

		.kc-subtitle {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.kc-light,
		.kc-book,
		.kc-band,
		.kc-side,
		.kc-series,
		.kc-subtitle,
		.kc-date,
		.kc-names {
			animation: none;
		}

		.kc-board,
		.kc-band {
			transition: none;
		}
	}
</style>
