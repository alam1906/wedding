<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import HerbariumSpecimen from './HerbariumSpecimen.svelte';

	let { kit, accession, place }: { kit: InvitationKit; accession: string; place: string } =
		$props();

	/** Exit choreography length: untie → open the board → lift the vellum → fade. */
	const EXIT_MS = 1400;
</script>

<section class="hc" class:is-leaving={kit.opening} aria-label="Sampul undangan">
	<div class="hc-desk" aria-hidden="true">
		<div class="hc-loose hc-loose-olive"><HerbariumSpecimen kind="olive" /></div>
		<div class="hc-loose hc-loose-petals"><HerbariumSpecimen kind="petals" /></div>
		<div class="hc-loose hc-loose-leaf"><HerbariumSpecimen kind="leaf" /></div>
		<div class="hc-loose hc-loose-gyps"><HerbariumSpecimen kind="gypsophila" /></div>
		<p class="hc-desk-note hc-desk-note-a">untuk dibuka perlahan &mdash;</p>
		<p class="hc-desk-note hc-desk-note-b">dipetik dengan doa, disimpan dengan cinta</p>
	</div>

	<div class="hc-stage">
		<div class="hc-folder">
			<div class="hc-back" aria-hidden="true">
				<div class="hc-sheet">
					<div class="hc-sheet-rose"><HerbariumSpecimen kind="rose" /></div>
					<span class="hc-sheet-tape hc-sheet-tape-a"></span>
					<span class="hc-sheet-tape hc-sheet-tape-b"></span>
					<p class="hc-sheet-label">No. 001 &middot; <i>Rosa conjugalis</i></p>
				</div>
				<div class="hc-vellum"></div>
			</div>

			<div class="hc-peek" aria-hidden="true"><HerbariumSpecimen kind="fern" /></div>

			<div class="hc-front">
				<div class="hc-face">
					<p class="hc-imprint">
						<span>Herbarium</span>
						<span class="hc-imprint-sub"
							>Koleksi Pernikahan{#if place}&nbsp;&middot; {place}{/if}</span
						>
					</p>
					<div class="hc-plate">
						<p class="hc-plate-no">No. {accession}</p>
						<p class="hc-kicker">The Wedding of</p>
						<h1 class="hc-names">
							<span class="hc-name">{kit.groom}</span>
							<span class="hc-amp">&amp;</span>
							<span class="hc-name">{kit.bride}</span>
						</h1>
						<p class="hc-date">{kit.eventDate.date}</p>
					</div>
				</div>
				<div class="hc-inside" aria-hidden="true">
					<p>Ex herbario {kit.initials}</p>
				</div>
			</div>

			<div class="hc-strands" aria-hidden="true">
				<span class="hc-strand hc-strand-a"></span>
				<span class="hc-strand hc-strand-b"></span>
			</div>
			<svg class="hc-bow" viewBox="0 0 120 92" aria-hidden="true" focusable="false">
				<g class="hc-bow-under">
					<path
						d="M60 40C40 8 6 12 13 34c6 19 33 13 47 6M60 40c20-32 54-28 47-6-6 19-33 13-47 6M60 40c-8 16-15 30-26 48M60 40c7 18 16 30 30 44"
					/>
				</g>
				<g class="hc-bow-top">
					<path
						d="M60 40C40 8 6 12 13 34c6 19 33 13 47 6M60 40c20-32 54-28 47-6-6 19-33 13-47 6M60 40c-8 16-15 30-26 48M60 40c7 18 16 30 30 44"
					/>
				</g>
				<ellipse cx="60" cy="40" rx="6.5" ry="5" class="hc-knot" />
			</svg>

			<div class="hc-tag-wrap">
				<span class="hc-tag-string" aria-hidden="true"></span>
				<div class="hc-tag">
					<p class="hc-tag-to">Kepada Yth.</p>
					<p class="hc-tag-guest">Bapak/Ibu/Saudara/i</p>
					{#if kit.recipient}<p class="hc-tag-name">{kit.recipient}</p>{/if}
				</div>
			</div>
		</div>

		<button
			class="hc-open"
			type="button"
			onclick={() => kit.open({ delay: EXIT_MS })}
			disabled={kit.opening}
		>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
				<path
					d="M12 12c-3-5-8-5-8-2s5 3 8 2Zm0 0c3-5 8-5 8-2s-5 3-8 2Zm0 0c-1 3-3 6-5 9m5-9c1 3 3 6 5 9"
				/>
			</svg>
			<span>Buka Undangan</span>
		</button>
	</div>
</section>

<style>
	.hc {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		place-items: center;
		overflow: hidden;
		background:
			radial-gradient(120% 90% at 50% 40%, transparent 40%, rgba(92, 66, 38, 0.16) 100%),
			var(--hb-grain), linear-gradient(180deg, #ece3d1, #e4d8c2);
		color: var(--hb-ink);
		transition: opacity 260ms ease 1140ms;
	}
	.hc.is-leaving {
		opacity: 0;
		pointer-events: none;
	}

	/* ------------------------------------------------------------ desk */
	.hc-desk {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.hc-loose {
		position: absolute;
		opacity: 0.85;
		animation: hc-drift 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) backwards;
	}
	.hc-loose-olive {
		width: clamp(90px, 15vw, 210px);
		left: -24px;
		top: 6%;
		transform: rotate(-22deg);
	}
	.hc-loose-petals {
		width: clamp(90px, 12vw, 170px);
		right: -10px;
		top: 2%;
		transform: rotate(18deg);
		animation-delay: 120ms;
	}
	.hc-loose-leaf {
		width: clamp(90px, 12vw, 180px);
		left: 1%;
		bottom: -2%;
		transform: rotate(-8deg);
		animation-delay: 220ms;
	}
	.hc-loose-gyps {
		display: none;
		width: clamp(160px, 16vw, 260px);
		right: 3%;
		bottom: 6%;
		transform: rotate(12deg);
		animation-delay: 300ms;
	}
	.hc-desk-note {
		display: none;
		position: absolute;
		margin: 0;
		font-family: var(--hb-script);
		color: var(--hb-pencil);
		font-size: 1.35rem;
		animation: hc-fade 1s ease 1.4s backwards;
	}
	.hc-desk-note-a {
		left: 7%;
		top: 44%;
		transform: rotate(-6deg);
	}
	.hc-desk-note-b {
		right: 5%;
		top: 30%;
		max-width: 13rem;
		text-align: right;
		transform: rotate(5deg);
	}

	/* ------------------------------------------------------------ stage + folder */
	.hc-stage {
		position: relative;
		display: grid;
		justify-items: center;
		gap: clamp(1.1rem, 3svh, 2rem);
		padding-block: 1rem;
	}
	.hc-folder {
		--fw: min(88vw, 540px, calc((100svh - 150px) * 0.74));
		--knot: 75%;
		position: relative;
		width: var(--fw);
		aspect-ratio: 0.74;
		perspective: 2400px;
		container-type: inline-size;
		animation: hc-rise 1.1s cubic-bezier(0.2, 0.75, 0.2, 1) backwards;
	}

	.hc-back,
	.hc-front {
		position: absolute;
		inset: 0;
		border-radius: 3px 6px 6px 3px;
	}
	.hc-back {
		background: var(--hb-grain), linear-gradient(160deg, #b8946a, #a58158);
		box-shadow:
			0 30px 60px -28px rgba(60, 38, 16, 0.55),
			0 6px 14px -6px rgba(60, 38, 16, 0.35);
		transform: translate(5px, 6px);
	}
	.hc-sheet {
		position: absolute;
		inset: 4.5% 5% 4.5% 4%;
		background: var(--hb-grain), #fbf8f1;
		box-shadow: 0 1px 3px rgba(60, 38, 16, 0.25);
	}
	.hc-sheet-rose {
		position: absolute;
		width: 52%;
		left: 22%;
		top: 6%;
		transform: rotate(-8deg);
	}
	.hc-sheet-tape {
		position: absolute;
		width: 18%;
		height: 4.5%;
		background: rgba(226, 214, 186, 0.78);
		box-shadow: 0 1px 1px rgba(60, 38, 16, 0.12);
	}
	.hc-sheet-tape-a {
		left: 40%;
		top: 55%;
		transform: rotate(-24deg);
	}
	.hc-sheet-tape-b {
		left: 47%;
		top: 78%;
		transform: rotate(14deg);
	}
	.hc-sheet-label {
		position: absolute;
		right: 6%;
		bottom: 5%;
		margin: 0;
		padding: 0.5em 0.8em;
		border: 1px solid rgba(90, 70, 50, 0.5);
		font-family: var(--hb-mono);
		font-size: 3.2cqi;
		color: var(--hb-ink);
		background: #fdfbf6;
	}
	.hc-vellum {
		position: absolute;
		inset: 2.5% 3% 34% 2%;
		background:
			linear-gradient(
				115deg,
				rgba(255, 255, 255, 0.42),
				rgba(255, 255, 255, 0.12) 40%,
				rgba(255, 255, 255, 0.36)
			),
			rgba(246, 242, 232, 0.6);
		border: 1px solid rgba(255, 255, 255, 0.7);
		box-shadow: 0 2px 6px rgba(60, 38, 16, 0.12);
		transform-origin: 50% 0;
	}

	.hc-peek {
		position: absolute;
		width: 34%;
		right: -15%;
		top: 18%;
		transform: rotate(58deg);
		transform-origin: 20% 80%;
	}

	.hc-front {
		transform-origin: 0 50%;
		transform-style: preserve-3d;
		transition: transform 640ms cubic-bezier(0.55, 0.05, 0.25, 1) 500ms;
	}
	.hc-face,
	.hc-inside {
		position: absolute;
		inset: 0;
		border-radius: inherit;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
	}
	.hc-face {
		display: grid;
		grid-template-rows: auto 1fr;
		justify-items: center;
		padding: 7cqi 8cqi 6cqi 11cqi;
		background:
			linear-gradient(
				90deg,
				#6f523a 0 4.2cqi,
				rgba(0, 0, 0, 0.18) 4.2cqi 4.6cqi,
				transparent 4.6cqi
			),
			var(--hb-fibre), var(--hb-grain),
			linear-gradient(165deg, #d1b083 0%, #c49f71 55%, #b99364 100%);
		box-shadow:
			inset 0 0 0 1px rgba(80, 55, 30, 0.25),
			inset -10px 0 18px -14px rgba(60, 38, 16, 0.5),
			0 30px 60px -30px rgba(60, 38, 16, 0.6),
			0 4px 10px -4px rgba(60, 38, 16, 0.35);
		color: #3f2c19;
	}
	.hc-inside {
		display: grid;
		place-items: end center;
		padding-bottom: 10cqi;
		transform: rotateY(180deg);
		background: var(--hb-grain), linear-gradient(195deg, #d9c19c, #c9ab80);
		box-shadow: inset 0 0 0 1px rgba(80, 55, 30, 0.25);
	}
	.hc-inside p {
		margin: 0;
		font-family: var(--hb-script);
		font-size: 6cqi;
		color: rgba(63, 44, 25, 0.7);
		transform: rotate(-4deg);
	}

	.hc-imprint {
		margin: 0;
		display: grid;
		justify-items: center;
		gap: 0.4em;
		font-family: var(--hb-mono);
		text-transform: uppercase;
		letter-spacing: 0.42em;
		font-size: 3.4cqi;
		animation: hc-fade 0.9s ease 0.5s backwards;
	}
	.hc-imprint > span:first-child {
		font-family: var(--hb-serif);
		letter-spacing: 0.3em;
		font-size: 6.4cqi;
		padding-left: 0.3em;
	}
	.hc-imprint-sub {
		font-size: 2.7cqi;
		letter-spacing: 0.34em;
		opacity: 0.8;
	}

	.hc-plate {
		align-self: start;
		margin-top: 6cqi;
		width: 100%;
		display: grid;
		justify-items: center;
		text-align: center;
		padding: 5.2cqi 5cqi 5.6cqi;
		background: var(--hb-grain), #f7f0e1;
		outline: 1px solid rgba(90, 64, 38, 0.6);
		outline-offset: -2.2cqi;
		box-shadow:
			0 0 0 1px rgba(90, 64, 38, 0.18),
			0 1px 2px rgba(60, 38, 16, 0.3);
		animation: hc-fade 0.9s ease 0.65s backwards;
	}
	.hc-plate-no {
		margin: 0 0 2.4cqi;
		font-family: var(--hb-mono);
		font-size: 2.8cqi;
		letter-spacing: 0.18em;
		color: var(--hb-sepia);
	}
	.hc-kicker {
		margin: 0;
		font-family: var(--hb-serif);
		font-style: italic;
		font-size: 4.2cqi;
		color: var(--hb-sepia);
	}
	.hc-names {
		margin: 1.2cqi 0 0;
		display: grid;
		justify-items: center;
		font-family: var(--hb-serif);
		font-weight: 400;
		font-size: 12.5cqi;
		line-height: 0.95;
		color: var(--hb-ink);
		overflow-wrap: anywhere;
	}
	.hc-amp {
		font-style: italic;
		font-size: 0.56em;
		line-height: 1.15;
		color: var(--hb-rose-ink);
	}
	.hc-date {
		margin: 3.2cqi 0 0;
		padding-top: 2.6cqi;
		border-top: 1px solid rgba(90, 64, 38, 0.35);
		font-family: var(--hb-mono);
		font-size: 3.1cqi;
		letter-spacing: 0.06em;
	}
	/* ------------------------------------------------------------ string + bow + tag */
	.hc-strands {
		position: absolute;
		left: -5px;
		right: -5px;
		top: var(--knot);
		height: 12px;
		pointer-events: none;
	}
	.hc-strand {
		position: absolute;
		left: 0;
		right: 0;
		height: 3px;
		border-radius: 2px;
		background: repeating-linear-gradient(118deg, #f1e8d4 0 3px, #bda47b 3px 4.4px);
		box-shadow: 0 1.5px 1.5px rgba(60, 38, 16, 0.4);
		transform-origin: 50% 50%;
		animation: hc-strand 700ms cubic-bezier(0.3, 0.7, 0.2, 1) 0.75s backwards;
		transition:
			transform 420ms cubic-bezier(0.5, 0, 0.75, 0) 220ms,
			opacity 320ms ease 300ms;
	}
	.hc-strand-a {
		top: 2px;
	}
	.hc-strand-b {
		top: 8px;
		transform: rotate(-0.6deg);
	}
	.hc-bow {
		position: absolute;
		left: 50%;
		top: var(--knot);
		width: clamp(84px, 26cqi, 140px);
		transform: translate(-50%, -38%);
		overflow: visible;
		animation: hc-bow 700ms cubic-bezier(0.3, 1.4, 0.4, 1) 1.05s backwards;
		transition:
			transform 380ms cubic-bezier(0.5, 0, 0.75, 0),
			opacity 300ms ease 80ms;
	}
	.hc-bow path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.hc-bow-under path {
		stroke: #8c7556;
		stroke-width: 4.6;
	}
	.hc-bow-top path {
		stroke: #efe5cf;
		stroke-width: 3;
		stroke-dasharray: 2.6 1.6;
	}
	.hc-knot {
		fill: #e4d7bb;
		stroke: #8c7556;
		stroke-width: 1.4;
	}
	.hc-tag-wrap {
		position: absolute;
		left: 50%;
		top: calc(var(--knot) + 4px);
		width: clamp(160px, 48cqi, 236px);
		margin-left: -18px;
		transform-origin: 18px 0;
		transform: rotate(-7deg);
		animation: hc-swing 1.6s cubic-bezier(0.3, 0.6, 0.3, 1) 1.15s backwards;
		transition:
			transform 460ms cubic-bezier(0.55, 0, 0.8, 0.3),
			opacity 380ms ease 60ms;
	}
	.hc-tag-string {
		position: absolute;
		left: 18px;
		top: 0;
		width: 2px;
		height: 22px;
		background: repeating-linear-gradient(180deg, #efe5cf 0 3px, #a88f69 3px 4.4px);
	}
	.hc-tag {
		position: relative;
		margin-top: 18px;
		padding: 2.3em 0.9em 0.95em 1em;
		background: var(--hb-grain), linear-gradient(180deg, #f5ecd9, #eee2c9);
		clip-path: polygon(12px 0, 100% 0, 100% 100%, 0 100%, 0 12px);
		filter: drop-shadow(0 2px 2px rgba(60, 38, 16, 0.25));
		font-family: var(--hb-mono);
		color: var(--hb-ink);
	}
	.hc-tag::before {
		content: '';
		position: absolute;
		left: 10px;
		top: 6px;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			#a58158 0 3.5px,
			#e2d3b4 4px 7px,
			rgba(120, 90, 55, 0.6) 7.5px 8px
		);
	}
	.hc-tag p {
		margin: 0;
	}
	.hc-tag-to {
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hc-tag-guest {
		margin-top: 0.2em;
		font-size: 0.74rem;
		white-space: nowrap;
	}
	.hc-tag-name {
		margin-top: 0.35em !important;
		font-family: var(--hb-script);
		font-size: 1.32rem;
		line-height: 1.15;
		color: var(--hb-ink);
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	/* ------------------------------------------------------------ button */
	.hc-open {
		display: inline-flex;
		align-items: center;
		gap: 0.7em;
		min-height: 48px;
		padding: 0.85em 1.7em 0.85em 1.35em;
		border: 1px solid var(--hb-sepia);
		border-radius: 2px;
		background: var(--hb-sepia);
		color: #fbf8f1;
		font-family: var(--hb-mono);
		font-size: 0.86rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow:
			0 0 0 4px #ece3d1,
			0 0 0 5px rgba(122, 92, 62, 0.45),
			0 10px 22px -12px rgba(60, 38, 16, 0.6);
		animation: hc-fade 0.8s ease 1.5s backwards;
		transition:
			background-color 200ms ease,
			transform 200ms ease,
			opacity 200ms ease;
	}
	.hc-open svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.hc-open:hover {
		background: #634a31;
		transform: translateY(-1px);
	}
	.hc-open:focus-visible {
		outline: 2px dashed var(--hb-rose-ink);
		outline-offset: 8px;
	}

	/* ------------------------------------------------------------ leaving */
	.is-leaving .hc-open {
		opacity: 0;
	}
	.is-leaving .hc-tag-wrap {
		transform: translateY(60px) rotate(24deg);
		opacity: 0;
	}
	.is-leaving .hc-bow {
		transform: translate(-50%, -38%) scale(0.2) rotate(140deg);
		opacity: 0;
	}
	.is-leaving .hc-strand-a {
		transform: translateX(115%);
		opacity: 0;
	}
	.is-leaving .hc-strand-b {
		transform: translateX(-115%) rotate(-0.6deg);
		opacity: 0;
	}
	.is-leaving .hc-front {
		transform: rotateY(-176deg);
	}
	.is-leaving .hc-peek {
		transition: transform 600ms cubic-bezier(0.4, 0, 0.2, 1) 560ms;
		transform: rotate(48deg) translateX(-6%);
	}
	.is-leaving .hc-vellum {
		transition:
			transform 420ms cubic-bezier(0.5, 0, 0.3, 1) 900ms,
			opacity 380ms ease 960ms;
		transform: translateY(-38%) rotateX(38deg);
		opacity: 0;
	}

	/* ------------------------------------------------------------ keyframes */
	@keyframes hc-rise {
		from {
			opacity: 0;
			transform: translateY(36px) rotate(-2.4deg) scale(0.97);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes hc-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes hc-drift {
		from {
			opacity: 0;
			translate: 0 24px;
		}
	}
	@keyframes hc-strand {
		from {
			transform: scaleX(0);
		}
	}
	@keyframes hc-bow {
		from {
			opacity: 0;
			transform: translate(-50%, -38%) scale(0.3) rotate(-60deg);
		}
	}
	@keyframes hc-swing {
		0% {
			opacity: 0;
			transform: rotate(-38deg);
		}
		35% {
			opacity: 1;
			transform: rotate(9deg);
		}
		65% {
			transform: rotate(-11deg);
		}
		100% {
			transform: rotate(-7deg);
		}
	}

	/* ------------------------------------------------------------ larger screens */
	@media (min-width: 900px) {
		.hc-loose-gyps,
		.hc-desk-note {
			display: block;
		}
		.hc-loose-olive {
			left: 6%;
			top: 10%;
		}
		.hc-loose-petals {
			right: 7%;
			top: 5%;
		}
		.hc-loose-leaf {
			left: 12%;
			bottom: 8%;
		}
		.hc-tag-name {
			font-size: 1.5rem;
		}
	}
	@media (max-aspect-ratio: 4 / 5) {
		.hc-folder {
			--fw: min(90vw, 480px, calc((100svh - 150px) * 0.66));
			--knot: 69%;
			aspect-ratio: 0.66;
		}
	}
	@media (max-height: 640px) and (max-width: 899px) {
		.hc-tag {
			padding-top: 2em;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hc,
		.hc *,
		.hc-loose,
		.hc-strand,
		.hc-bow,
		.hc-tag-wrap,
		.hc-folder {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
