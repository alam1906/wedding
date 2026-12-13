<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import PermataGem from './PermataGem.svelte';
	import PermataRing from './PermataRing.svelte';

	type Props = { kit: InvitationKit; exit: number };
	let { kit, exit }: Props = $props();
</script>

<section class="pm-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
	<div class="cv-backdrop" aria-hidden="true">
		<span class="cv-spot"></span>
		{#each [0, 1, 2, 3, 4, 5, 6] as dot (dot)}<span class="cv-dust" style:--k={dot}></span>{/each}
	</div>

	<p class="cv-eyebrow cv-in" style:--i="0">
		<span>Maison Permata</span>
		<span class="cv-eyebrow-gem"><PermataGem tone="ruby" /></span>
		<span>The Wedding of</span>
	</p>

	<div class="cv-stage">
		<h1 class="cv-names">
			<span class="cv-name cv-name-a cv-in" style:--i="1">{kit.groom}</span>
			<span class="cv-amp cv-in" style:--i="2">&amp;</span>
			<span class="cv-name cv-name-b cv-in" style:--i="3">{kit.bride}</span>
		</h1>

		<div class="cv-scene" aria-hidden="true">
			<div class="cv-float">
				<div class="cv-box">
					<!-- base -->
					<div class="f velvet base-back"></div>
					<div class="f velvet base-left"></div>
					<div class="f velvet base-right"></div>
					<div class="f satin floor"></div>
					<div class="f glow"></div>
					<div class="f ring"><PermataRing /></div>
					<div class="f velvet base-front"><span class="base-band"></span></div>
					<!-- Separate leaf planes: overflowing children inside a face upset Chrome's 3D depth sort. -->
					<div class="f seam"></div>
					<!-- lid -->
					<div class="cv-lid">
						<div class="f velvet lid-back"></div>
						<div class="f satin lid-top-in"></div>
						<div class="f velvet lid-left"></div>
						<div class="f velvet lid-right"></div>
						<div class="f velvet lid-top">
							<span class="plaque"
								><span>{kit.groom.charAt(0)}</span><i>&amp;</i><span>{kit.bride.charAt(0)}</span
								></span
							>
						</div>
						<div class="f velvet lid-front"></div>
						<div class="f clasp"><PermataGem tone="ruby" /></div>
					</div>
				</div>
			</div>
			<div class="cv-rays"></div>
			<div class="cv-shadow"></div>
		</div>
	</div>

	<div class="cv-meta">
		<p class="cv-date cv-in" style:--i="4">{kit.eventDate.date}</p>
		<div class="cv-guest cv-in" style:--i="5">
			<p class="cv-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
			{#if kit.recipient}<p class="cv-recipient">{kit.recipient}</p>{/if}
		</div>
		<button
			class="cv-open cv-in"
			style:--i="6"
			type="button"
			onclick={() => kit.open({ delay: exit })}
			disabled={kit.opening}
		>
			<span class="cv-open-gem"><PermataGem tone="diamond" /></span>
			<span>Buka Undangan</span>
		</button>
	</div>

	<div class="cv-flash" aria-hidden="true"></div>
</section>

<style>
	.pm-cover {
		--bw: clamp(214px, 74vw, 300px);
		--bd: calc(var(--bw) * 0.62);
		--bh: calc(var(--bw) * 0.4);
		--lh: calc(var(--bw) * 0.19);
		--fd: calc(var(--bw) * 0.3);
		--t: calc(var(--bw) * 0.035);
		--ease-lid: cubic-bezier(0.55, 0, 0.18, 1);
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		grid-template-rows: auto 1fr auto;
		grid-template-columns: minmax(0, 1fr);
		justify-items: center;
		align-items: center;
		gap: clamp(0.5rem, 2.2svh, 1.5rem);
		padding: clamp(1.25rem, 5svh, 3rem) 1.25rem clamp(1.5rem, 5svh, 3.25rem);
		overflow: hidden;
		color: var(--ivory);
		background: var(--velvet);
		text-align: center;
	}
	.cv-backdrop {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(70% 46% at 50% 52%, rgb(156 64 92 / 0.42), transparent 72%),
			radial-gradient(120% 80% at 50% 120%, rgb(8 1 4 / 0.85), transparent 60%),
			radial-gradient(120% 70% at 50% -20%, rgb(8 1 4 / 0.7), transparent 60%), var(--grain),
			var(--velvet);
		background-size:
			auto,
			auto,
			auto,
			180px 180px,
			auto;
	}

	.cv-spot {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(22% 70% at 50% 0%, rgb(255 225 232 / 0.13), transparent 100%),
			radial-gradient(40% 30% at 50% 62%, rgb(255 200 215 / 0.08), transparent 100%);
	}
	.cv-dust {
		position: absolute;
		left: calc(10% + var(--k) * 13%);
		top: calc(16% + mod(var(--k) * 37, 62) * 1%);
		width: 18px;
		height: 18px;
		background:
			linear-gradient(90deg, transparent 47%, #fff6e0 50%, transparent 53%),
			linear-gradient(0deg, transparent 47%, #fff6e0 50%, transparent 53%),
			radial-gradient(circle, rgb(255 246 224 / 0.9) 0 6%, transparent 22%);
		mask: radial-gradient(circle, #000 0 10%, transparent 60%);
		opacity: 0;
		animation: cv-dust 6s ease-in-out infinite;
		animation-delay: calc(var(--k) * -0.85s);
	}
	@keyframes cv-dust {
		0%,
		60%,
		100% {
			opacity: 0;
			transform: scale(0.4);
		}
		75% {
			opacity: 0.85;
			transform: scale(1.3) rotate(45deg);
		}
	}

	/* ---------- type ---------- */
	.cv-eyebrow {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.cv-eyebrow-gem {
		width: 0.85rem;
		height: 0.85rem;
	}
	.cv-stage {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: clamp(0.25rem, 1.5svh, 1rem);
		width: 100%;
		height: 100%;
		min-height: 0;
	}
	.cv-names {
		position: relative;
		z-index: 3;
		margin: 0;
		max-width: 22ch;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(2.1rem, min(13vw, calc(120vw / var(--word, 6))), 3.8rem);
		line-height: 1.02;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}
	.cv-name {
		display: inline-block;
	}
	.cv-amp {
		display: inline-block;
		margin-inline: 0.12em;
		font-style: italic;
		font-weight: 300;
		color: var(--gold);
	}
	.cv-meta {
		position: relative;
		z-index: 3;
		display: grid;
		justify-items: center;
		gap: clamp(0.75rem, 2.2svh, 1.25rem);
	}
	.cv-date {
		margin: 0;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(1.05rem, 4.4vw, 1.3rem);
		color: var(--gold);
	}
	.cv-guest {
		display: grid;
		gap: 0.2rem;
	}
	.cv-to {
		margin: 0;
		font-size: 0.78rem;
		letter-spacing: 0.08em;
		color: var(--ivory-soft);
	}
	.cv-recipient {
		margin: 0;
		font-family: var(--serif);
		font-size: clamp(1.2rem, 5vw, 1.5rem);
		font-weight: 400;
		color: var(--ivory);
	}
	.cv-open {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 3.1rem;
		padding: 0.55rem 1.7rem 0.55rem 0.7rem;
		border: 0;
		border-radius: 999px;
		background: var(--gold-metal);
		background-size: 220% 100%;
		color: #2a0e18;
		font: 600 0.78rem/1 var(--sans);
		letter-spacing: 0.24em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow:
			0 0 0 1px rgb(255 244 220 / 0.5) inset,
			0 10px 30px -8px rgb(0 0 0 / 0.7),
			0 0 40px -6px rgb(227 199 154 / 0.35);
		transition:
			background-position 0.8s var(--ease-out),
			transform 0.3s var(--ease-out);
	}
	.cv-open:hover {
		background-position: 100% 0;
		transform: translateY(-1px);
	}
	.cv-open:focus-visible {
		outline: 2px solid var(--ice);
		outline-offset: 4px;
	}
	.cv-open:disabled {
		cursor: default;
	}
	.cv-open-gem {
		display: grid;
		place-items: center;
		width: 2.05rem;
		height: 2.05rem;
		padding: 0.3rem;
		border-radius: 50%;
		background: radial-gradient(circle at 40% 35%, #5a1c30, #2a0e18);
		box-shadow: 0 0 0 1px rgb(42 14 24 / 0.4);
	}

	/* ---------- 3D jewellery box ---------- */
	.cv-scene {
		position: relative;
		width: min(calc(var(--bw) * 1.5), 100%);
		height: calc(var(--bw) * 0.82);
		perspective: 1300px;
		perspective-origin: 50% 20%;
		z-index: 2;
		transition: transform 0.75s cubic-bezier(0.6, 0, 0.3, 1) 0.68s;
		/* Opacity lives here, never on the preserve-3d chain (it would flatten the box). */
		animation: cv-fade 1.2s ease 0.15s both;
	}
	@keyframes cv-fade {
		from {
			opacity: 0;
		}
	}
	.cv-float {
		position: absolute;
		inset: 0;
		transform-style: preserve-3d;
		animation:
			cv-arrive 1.5s var(--ease-out) 0.15s both,
			cv-hover 9s ease-in-out 1.65s infinite;
	}
	.cv-box {
		position: absolute;
		left: 50%;
		top: 60%;
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		transform: translateY(calc((var(--lh) - var(--bh)) / 2))
			rotateX(calc(-27deg + var(--py, 0) * 5deg)) rotateY(calc(var(--px, 0) * 12deg));
	}
	.f {
		position: absolute;
		left: calc(var(--w) / -2);
		top: calc(var(--h) / -2);
		width: var(--w);
		height: var(--h);
		backface-visibility: hidden;
	}
	/* Shading via an overlay: filters on faces break Chrome's 3D depth sorting. */
	.f::after {
		content: '';
		position: absolute;
		inset: 0;
		background: rgb(14 2 7 / var(--dim, 0));
		pointer-events: none;
	}
	.glow::after,
	.ring::after {
		content: none;
	}
	/* Walls show their velvet inside too (no separate inner faces: they upset Chrome's depth sort). */
	.base-left,
	.base-right,
	.base-back,
	.lid-left,
	.lid-right,
	.lid-front {
		backface-visibility: visible;
	}
	.velvet {
		background:
			radial-gradient(140% 120% at 50% 0%, rgb(255 190 210 / 0.08), transparent 55%), var(--grain),
			linear-gradient(180deg, #5b1e33, #3a0f1f 70%, #2a0a16);
		background-size:
			auto,
			180px 180px,
			auto;
		box-shadow:
			inset 0 0 0 1.5px rgb(227 199 154 / 0.75),
			inset 0 0 0 4px rgb(42 10 22 / 0.9),
			inset 0 0 0 5px rgb(227 199 154 / 0.25),
			inset 0 0 22px rgb(0 0 0 / 0.5);
	}
	.satin {
		background:
			repeating-linear-gradient(45deg, transparent 0 14px, rgb(160 110 100 / 0.22) 14px 15px),
			repeating-linear-gradient(-45deg, transparent 0 14px, rgb(160 110 100 / 0.22) 14px 15px),
			linear-gradient(115deg, #e9d6c4 0%, #fbf3ea 28%, #dcc3ae 48%, #fff7ee 64%, #e2cbb6 100%);
	}
	.base-front {
		--w: var(--bw);
		--h: var(--bh);
		transform: translate3d(0, calc(var(--bh) / 2), calc(var(--bd) / 2));
	}
	.base-back {
		--w: var(--bw);
		--h: var(--bh);
		transform: translate3d(0, calc(var(--bh) / 2), calc(var(--bd) / -2)) rotateY(180deg);
	}
	.base-left {
		--w: var(--bd);
		--h: var(--bh);
		transform: translate3d(calc(var(--bw) / -2), calc(var(--bh) / 2), 0) rotateY(-90deg);
		--dim: 0.3;
	}
	.base-right {
		--w: var(--bd);
		--h: var(--bh);
		transform: translate3d(calc(var(--bw) / 2), calc(var(--bh) / 2), 0) rotateY(90deg);
		--dim: 0.3;
	}
	.floor {
		--w: calc(var(--bw) - 2 * var(--t));
		--h: calc(var(--bd) - 2 * var(--t));
		transform: translate3d(0, var(--fd), 0) rotateX(90deg);
		--dim: 0.25;
	}
	.glow {
		--w: calc(var(--bw) * 1.3);
		--h: calc(var(--bw) * 0.9);
		backface-visibility: visible;
		transform: translate3d(0, calc(var(--bw) * -0.08), calc(var(--bd) * 0.1));
		background: radial-gradient(
			50% 50% at 50% 60%,
			rgb(255 252 240 / 0.95),
			rgb(255 230 190 / 0.45) 40%,
			transparent 72%
		);
		opacity: 0;
		transition: opacity 0.5s ease 0.2s;
	}
	.ring {
		--w: calc(var(--bw) * 0.62);
		--h: calc(var(--bw) * 0.682);
		backface-visibility: visible;
		transform: translate3d(0, calc(var(--fd) * 0.7 - var(--h) / 2 + var(--bw) * 0.32), 0);
		opacity: 0;
		transition:
			transform 0.8s var(--ease-out) 0.25s,
			opacity 0.25s ease 0.2s;
	}
	.seam {
		--w: calc(var(--bw) * 0.94);
		--h: 26px;
		transform: translate3d(0, 0, calc(var(--bd) / 2 + 1px));
		background:
			linear-gradient(90deg, transparent, #fff6df 30%, #fff 50%, #fff6df 70%, transparent) 50% 50% /
				100% 2px no-repeat,
			radial-gradient(50% 50% at 50% 50%, rgb(255 232 190 / 0.55), transparent 100%);
		animation: cv-seam 3.6s ease-in-out 1.4s infinite;
		opacity: 0;
	}
	.base-band {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 14%;
		height: 3px;
		background: var(--gold-metal);
		opacity: 0.85;
	}

	.cv-lid {
		position: absolute;
		left: 0;
		top: 0;
		width: 0;
		height: 0;
		transform-style: preserve-3d;
		transform-origin: 0 0 calc(var(--bd) / -2);
		transition: transform 0.95s var(--ease-lid) 0.05s;
	}
	.lid-top {
		--w: var(--bw);
		--h: var(--bd);
		display: grid;
		place-items: center;
		transform: translate3d(0, calc(var(--lh) * -1), 0) rotateX(90deg);
		background:
			radial-gradient(70% 70% at 50% 45%, rgb(255 190 210 / 0.14), transparent 70%), var(--grain),
			linear-gradient(180deg, #4a1528, #66233a 55%, #4a1528);
		background-size:
			auto,
			180px 180px,
			auto;
	}
	.lid-top-in {
		--w: calc(var(--bw) - 2 * var(--t));
		--h: calc(var(--bd) - 2 * var(--t));
		transform: translate3d(0, calc(var(--lh) * -1 + var(--t)), 0) rotateX(-90deg);
	}
	.lid-front {
		--w: var(--bw);
		--h: var(--lh);
		transform: translate3d(0, calc(var(--lh) / -2), calc(var(--bd) / 2));
	}
	.lid-back {
		--w: var(--bw);
		--h: var(--lh);
		transform: translate3d(0, calc(var(--lh) / -2), calc(var(--bd) / -2)) rotateY(180deg);
	}
	.lid-left {
		--w: var(--bd);
		--h: var(--lh);
		transform: translate3d(calc(var(--bw) / -2), calc(var(--lh) / -2), 0) rotateY(-90deg);
		--dim: 0.28;
	}
	.lid-right {
		--w: var(--bd);
		--h: var(--lh);
		transform: translate3d(calc(var(--bw) / 2), calc(var(--lh) / -2), 0) rotateY(90deg);
		--dim: 0.28;
	}
	.plaque {
		display: inline-flex;
		align-items: baseline;
		gap: 0.08em;
		padding: 0.2em 0.9em 0.25em;
		border: 1px solid rgb(227 199 154 / 0.8);
		border-radius: 50%;
		outline: 1px solid rgb(227 199 154 / 0.35);
		outline-offset: 4px;
		font-family: var(--serif);
		font-size: calc(var(--bw) * 0.16);
		line-height: 1;
		font-weight: 300;
		color: transparent;
		background: var(--gold-metal);
		background-clip: text;
		-webkit-background-clip: text;
	}
	.plaque i {
		font-size: 0.7em;
	}
	.clasp {
		--w: calc(var(--bw) * 0.13);
		--h: calc(var(--bw) * 0.13);
		transform: translate3d(0, calc(var(--bw) * 0.025), calc(var(--bd) / 2 + 2px));
		padding: calc(var(--bw) * 0.018);
		border-radius: 30% 30% 50% 50%;
		background: var(--gold-metal);
		box-shadow: inset 0 -3px 6px rgb(90 60 30 / 0.5);
	}
	.clasp::after {
		content: none;
	}

	.cv-rays {
		position: absolute;
		left: 50%;
		bottom: calc(var(--bw) * 0.433);
		width: calc(var(--bw) * 2.6);
		height: calc(var(--bw) * 2.4);
		translate: -50% 0;
		transform-origin: 50% 100%;
		transform: scaleY(0.15) scaleX(0.5);
		opacity: 0;
		pointer-events: none;
		mix-blend-mode: screen;
		background:
			radial-gradient(40% 18% at 50% 100%, rgb(255 250 235 / 0.95), transparent 70%),
			repeating-conic-gradient(
				from -60deg at 50% 100%,
				rgb(255 236 200 / 0.75) 0deg 3deg,
				transparent 3deg 11deg,
				rgb(191 215 224 / 0.5) 11deg 13deg,
				transparent 13deg 22deg
			);
		mask: radial-gradient(60% 100% at 50% 100%, #000 10%, transparent 75%);
		transition:
			opacity 0.5s ease 0.3s,
			transform 0.9s var(--ease-out) 0.3s;
		z-index: 4;
	}
	.cv-shadow {
		position: absolute;
		left: 50%;
		bottom: 2%;
		width: calc(var(--bw) * 1.35);
		height: calc(var(--bw) * 0.22);
		translate: -50% 0;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgb(6 0 3 / 0.75), transparent);
		z-index: -1;
	}
	.cv-flash {
		position: absolute;
		inset: 0;
		z-index: 10;
		pointer-events: none;
		opacity: 0;
		background:
			radial-gradient(60% 50% at 50% 50%, #fffaf0, transparent 75%),
			radial-gradient(circle at 50% 50%, #f3e2c6, #e3c79a);
		transition: opacity 0.5s ease 0.85s;
	}

	/* ---------- opening ---------- */
	.is-leaving .cv-lid {
		transform: rotateX(112deg);
	}
	.is-leaving .ring {
		opacity: 1;
		transform: translate3d(0, calc(var(--fd) * 0.55 - var(--h) / 2 - var(--bw) * 0.08), 0);
	}
	.is-leaving .glow {
		opacity: 1;
	}
	.is-leaving .cv-rays {
		opacity: 1;
		transform: none;
	}
	.is-leaving .seam {
		animation: none;
		opacity: 0;
	}
	.is-leaving .cv-scene {
		transform: translateY(8%) scale(2.7);
	}
	.is-leaving .cv-float {
		animation-play-state: paused;
	}
	.is-leaving .cv-flash {
		opacity: 1;
	}
	.is-leaving .cv-in {
		opacity: 0;
		transform: translateY(-10px);
		transition:
			opacity 0.45s ease,
			transform 0.45s ease;
		animation: none;
	}

	/* ---------- load-in ---------- */
	.cv-in {
		animation: cv-rise 1.1s var(--ease-out) both;
		animation-delay: calc(0.45s + var(--i) * 0.12s);
	}
	@keyframes cv-rise {
		from {
			opacity: 0;
			transform: translateY(14px);
			filter: blur(4px);
		}
		to {
			opacity: 1;
			transform: none;
			filter: blur(0);
		}
	}
	@keyframes cv-arrive {
		from {
			transform: translateY(40px) scale(0.92) rotateY(-40deg);
		}
		to {
			transform: translateY(0) rotateY(-9deg);
		}
	}
	@keyframes cv-hover {
		0%,
		100% {
			transform: translateY(0) rotateY(-9deg);
		}
		50% {
			transform: translateY(-7px) rotateY(9deg);
		}
	}
	@keyframes cv-seam {
		0%,
		100% {
			opacity: 0.3;
		}
		50% {
			opacity: 1;
		}
	}

	/* ---------- larger screens ---------- */
	@media (max-width: 1023px) {
		.cv-scene {
			margin-bottom: clamp(0.5rem, 3svh, 2rem);
		}
	}
	@media (min-width: 600px) {
		.pm-cover {
			--bw: clamp(270px, 46vw, 390px);
		}
		.cv-names {
			font-size: clamp(3.4rem, 8vw, 4.6rem);
		}
		.cv-eyebrow {
			font-size: 0.74rem;
		}
	}
	@media (min-width: 1024px) {
		.pm-cover {
			--bw: clamp(300px, 27vw, 440px);
			padding-inline: clamp(2rem, 5vw, 6rem);
		}
		.cv-stage {
			grid-template-areas: 'stack';
		}
		/* Names flank the box: the heading is a three-column row laid over the scene. */
		.cv-names,
		.cv-scene {
			grid-area: stack;
		}
		.cv-names {
			display: grid;
			grid-template-columns: 1fr calc(var(--bw) * 1.45) 1fr;
			align-items: center;
			width: 100%;
			max-width: none;
			height: 100%;
			pointer-events: none;
		}
		.cv-name {
			grid-row: 1;
			font-size: clamp(2.6rem, min(7.2vw, calc(44vw / var(--word, 6))), 8.5rem);
			line-height: 0.95;
			max-width: 100%;
			overflow-wrap: anywhere;
		}
		.cv-name-a {
			grid-column: 1;
			justify-self: end;
			text-align: right;
		}
		.cv-name-b {
			grid-column: 3;
			justify-self: start;
			text-align: left;
		}
		.cv-amp {
			grid-column: 2;
			grid-row: 1;
			justify-self: center;
			margin: 0;
			translate: 0 calc(var(--bw) * -0.56);
			font-size: clamp(2.6rem, 3.8vw, 4rem);
		}
		.cv-meta {
			gap: 1rem;
		}
	}
	@media (min-width: 1024px) and (max-height: 760px) {
		.pm-cover {
			--bw: clamp(260px, 22vw, 340px);
		}
	}
	@media (max-height: 700px) and (max-width: 1023px) {
		.pm-cover {
			--bw: clamp(190px, 50vw, 230px);
		}
		.cv-names {
			font-size: clamp(2.2rem, 10vw, 3rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cv-in,
		.cv-scene,
		.cv-float,
		.seam,
		.cv-dust {
			animation: none;
		}
		.cv-float {
			transform: rotateY(-9deg);
		}
		.seam {
			opacity: 0.6;
		}
		.cv-scene,
		.cv-lid,
		.ring,
		.cv-rays,
		.cv-flash {
			transition: none;
		}
	}
</style>
