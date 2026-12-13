<!--
	Cover: a night sky with a luminous hilal and fanous lanterns. Opening ("moonrise"): the crescent waxes into
	a full moon, its glow blooms and washes the screen in moonlight, then the content mounts under an afterglow.
-->
<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import HilalFrame from './HilalFrame.svelte';
	import HilalLantern from './HilalLantern.svelte';
	import HilalMoon from './HilalMoon.svelte';
	import { crescent, khatam, ticks } from './geometry.js';

	let { kit }: { kit: InvitationKit } = $props();

	/** Waxing (0–750ms) → bloom (550–1150ms) → moonlight wash (900–1250ms). */
	const EXIT_MS = 1300;

	const guest = $derived(kit.recipient || (kit.token ? '' : 'Tamu Undangan'));
	const longest = $derived(Math.max(kit.groom.length, kit.bride.length));
	const star = khatam(12, 12, 10);
	const icon = crescent(10, 5.4, 8.4);
	const halo = ticks(141, 146, 96);
	const haloStars = [0, 1, 2].map((i) => {
		const a = (Math.PI * 2 * i) / 3 - Math.PI / 3;
		return khatam(+(158 * Math.cos(a)).toFixed(2), +(158 * Math.sin(a)).toFixed(2), 5);
	});
</script>

<section
	class="hl-cover"
	class:is-leaving={kit.opening}
	class:is-long={longest > 11}
	aria-label="Sampul undangan"
>
	<div class="hl-cover-frame"><HilalFrame corner={56} /></div>

	<div class="hl-cover-lanterns">
		<HilalLantern class="hl-cl hl-cl-1" size={38} chain={54} sway={5.4} delay={-1.2} />
		<HilalLantern
			class="hl-cl hl-cl-2"
			size={50}
			chain={118}
			variant="globe"
			sway={6.6}
			delay={-3.1}
		/>
		<HilalLantern class="hl-cl hl-cl-3" size={34} chain={30} sway={4.8} delay={-0.4} />
		<HilalLantern
			class="hl-cl hl-cl-4"
			size={44}
			chain={170}
			variant="globe"
			sway={7.2}
			delay={-2.2}
		/>
		<HilalLantern class="hl-cl hl-cl-5" size={56} chain={96} sway={6.1} delay={-4} />
	</div>

	<div class="hl-cover-moon">
		<span class="hl-cover-glow"></span>
		<svg class="hl-cover-halo" viewBox="-170 -170 340 340" aria-hidden="true" focusable="false">
			<circle r="128" fill="none" stroke="#8fa3d9" stroke-opacity="0.22" />
			<circle r="158" fill="none" stroke="#d4b06a" stroke-opacity="0.3" stroke-dasharray="1 5" />
			<g stroke="#d4b06a" stroke-opacity="0.38" stroke-width="0.8">
				{#each halo as t, i (i)}<line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />{/each}
			</g>
			<circle r="167" fill="none" stroke="#d4b06a" stroke-opacity="0.16" />
			{#each haloStars as s, i (i)}<path d={s} fill="#e6d3a3" />{/each}
		</svg>
		<div class="hl-cover-disc">
			<HilalMoon phase={kit.opening ? 1 : 0.17} tilt={-28} />
		</div>
		<span class="hl-cover-bloom"></span>
	</div>

	<div class="hl-cover-copy">
		<p class="hl-cover-eyebrow">
			<span>Walimatul &rsquo;Ursy</span>
			<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d={star} /></svg>
			<span lang="en">The Wedding of</span>
		</p>
		<h1 class="hl-cover-names">
			<span class="hl-cover-name">{kit.groom}</span>
			<span class="hl-cover-amp">&amp;</span>
			<span class="hl-cover-name">{kit.bride}</span>
		</h1>
		<p class="hl-cover-date">{kit.eventDate.date}</p>
		<div class="hl-cover-guest">
			<p class="hl-cover-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
			{#if guest}<p class="hl-cover-recipient">{guest}</p>{/if}
		</div>
		<button
			class="hl-cover-open"
			type="button"
			onclick={() => kit.open({ delay: EXIT_MS })}
			disabled={kit.opening}
		>
			<svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
				<path d={icon} />
			</svg>
			<span>Buka Undangan</span>
		</button>
	</div>

	<svg class="hl-cover-dunes" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true">
		<path
			d="M0 120C180 70 330 64 520 104S860 150 1040 98 1330 60 1440 84V220H0Z"
			fill="#141c4a"
			opacity="0.85"
		/>
		<path
			d="M0 160C220 118 420 120 640 150S1020 186 1200 150 1380 128 1440 136V220H0Z"
			fill="#0c1233"
		/>
		<path
			d="M0 160C220 118 420 120 640 150S1020 186 1200 150 1380 128 1440 136"
			fill="none"
			stroke="#8fa3d9"
			stroke-opacity="0.35"
			stroke-width="1.2"
			vector-effect="non-scaling-stroke"
		/>
	</svg>

	<span class="hl-cover-wash" aria-hidden="true"></span>
</section>

<style>
	.hl-cover {
		--ease-out: cubic-bezier(0.2, 0.75, 0.2, 1);
		--ease-in-out: cubic-bezier(0.6, 0, 0.25, 1);
		--moon: min(46vw, 25svh, 250px);
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		justify-items: center;
		padding: calc(1.1rem + env(safe-area-inset-top)) 1.5rem
			calc(1.25rem + env(safe-area-inset-bottom));
		overflow: hidden auto;
		overscroll-behavior: contain;
		color: #ede6d3;
		text-align: center;
		isolation: isolate;
	}

	/* ------------------------------------------------------------------ frame + lanterns */
	.hl-cover-frame {
		position: fixed;
		inset: 10px;
		z-index: 2;
		pointer-events: none;
		animation: hl-fade 1.6s var(--ease-out) 0.2s both;
	}
	.hl-cover-lanterns {
		position: fixed;
		inset: 0 0 auto;
		height: 0;
		z-index: 1;
	}
	.hl-cover-lanterns :global(.hl-cl) {
		animation: hl-drop 1.8s var(--ease-out) both;
	}
	.hl-cover-lanterns :global(.hl-cl-1) {
		left: 7%;
		animation-delay: 0.35s;
	}
	.hl-cover-lanterns :global(.hl-cl-2) {
		left: 78%;
		animation-delay: 0.55s;
	}
	.hl-cover-lanterns :global(.hl-cl-3) {
		left: 22%;
		animation-delay: 0.75s;
		display: none;
	}
	.hl-cover-lanterns :global(.hl-cl-4) {
		left: 60%;
		display: none;
		animation-delay: 0.95s;
	}
	.hl-cover-lanterns :global(.hl-cl-5) {
		left: 88%;
		display: none;
		animation-delay: 0.45s;
	}

	/* ------------------------------------------------------------------ moon */
	.hl-cover-moon {
		position: relative;
		z-index: 1;
		width: var(--moon);
		aspect-ratio: 1;
		margin-top: clamp(1.6rem, 5svh, 3.4rem);
	}
	.hl-cover-disc {
		position: absolute;
		inset: 0;
		animation: hl-moonrise 2.2s var(--ease-out) 0.1s both;
		transition: transform 0.85s var(--ease-in-out);
	}
	.hl-cover-disc :global(.hl-moon) {
		--phase-duration: 0.8s;
		filter: drop-shadow(0 0 18px rgb(255 238 196 / 0.55));
	}
	.hl-cover-glow {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 280%;
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgb(255 240 205 / 0.3) 0%,
			rgb(143 163 217 / 0.16) 30%,
			rgb(143 163 217 / 0.05) 52%,
			transparent 70%
		);
		animation: hl-fade 2.6s var(--ease-out) 0.3s both;
		transition:
			transform 0.9s var(--ease-in-out),
			opacity 0.9s;
	}
	.hl-cover-halo {
		position: absolute;
		inset: -26%;
		width: 152%;
		height: 152%;
		overflow: visible;
		animation:
			hl-fade 2.4s var(--ease-out) 0.6s both,
			hl-turn 200s linear infinite;
		transition: opacity 0.5s;
	}
	.is-leaving .hl-cover-halo {
		opacity: 0;
	}
	@keyframes hl-turn {
		to {
			rotate: 360deg;
		}
	}
	.hl-cover-bloom {
		position: absolute;
		left: 50%;
		top: 50%;
		width: 100vmax;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			#fffaf0 0%,
			#f8eed6 26%,
			rgb(226 230 246 / 0.92) 46%,
			rgb(182 196 236 / 0.45) 60%,
			rgb(143 163 217 / 0) 72%
		);
		opacity: 0;
		transform: translate(-50%, -50%) scale(0.08);
		pointer-events: none;
	}

	/* ------------------------------------------------------------------ copy */
	.hl-cover-copy {
		position: relative;
		z-index: 3;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: min(100%, 34rem);
		padding-block: clamp(0.8rem, 3svh, 2rem) clamp(3.2rem, 9svh, 6rem);
	}
	.hl-cover-copy > * {
		animation: hl-rise 1.3s var(--ease-out) both;
	}
	.hl-cover-eyebrow {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin: 0;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: #d4b06a;
		animation-delay: 0.7s;
	}
	.hl-cover-eyebrow span[lang='en'] {
		color: #a9b8e3;
	}
	.hl-cover-eyebrow svg {
		width: 0.8rem;
		fill: #d4b06a;
		flex: none;
	}
	.hl-cover-names {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: clamp(0.6rem, 2svh, 1.1rem) 0 0;
		font-family: var(--display);
		font-style: italic;
		font-weight: 400;
		font-size: clamp(2.9rem, 13.5vw, 4.6rem);
		line-height: 0.98;
		letter-spacing: -0.01em;
		color: #f7f0dc;
		text-shadow: 0 0 28px rgb(255 236 190 / 0.28);
		animation-delay: 0.85s;
		overflow-wrap: anywhere;
	}
	.is-long .hl-cover-names {
		font-size: clamp(2.1rem, 9.5vw, 3.6rem);
	}
	.hl-cover-amp {
		margin: 0.04em 0 0.02em;
		font-size: 0.56em;
		color: #d4b06a;
		text-shadow: none;
	}
	.hl-cover-date {
		margin: clamp(0.8rem, 2.4svh, 1.4rem) 0 0;
		padding-block: 0.45rem;
		border-block: 1px solid rgb(212 176 106 / 0.38);
		font-size: 0.74rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: #e6d3a3;
		animation-delay: 1s;
	}
	.hl-cover-guest {
		margin-top: clamp(1rem, 3.2svh, 2rem);
		animation-delay: 1.15s;
	}
	.hl-cover-to {
		margin: 0;
		font-size: 0.82rem;
		color: #b9c3e4;
	}
	.hl-cover-recipient {
		margin: 0.3rem 0 0;
		font-family: var(--display);
		font-size: clamp(1.35rem, 5.6vw, 1.75rem);
		line-height: 1.2;
		color: #f7f0dc;
		overflow-wrap: anywhere;
	}
	.hl-cover-open {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		margin-top: clamp(1.1rem, 3.4svh, 2rem);
		min-height: 52px;
		padding: 0 1.7rem 0 1.35rem;
		border: 1px solid #f0d89c;
		border-radius: 999px;
		background: linear-gradient(135deg, #f1d999 0%, #d4b06a 52%, #b48c45 100%);
		box-shadow:
			0 0 0 5px rgb(212 176 106 / 0.12),
			0 10px 34px rgb(212 176 106 / 0.28),
			inset 0 1px 0 rgb(255 255 255 / 0.5);
		color: #141a3d;
		font: inherit;
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		cursor: pointer;
		animation-delay: 1.3s;
		transition:
			transform 0.3s var(--ease-out),
			box-shadow 0.3s;
	}
	.hl-cover-open svg {
		width: 1.05rem;
		fill: #141a3d;
		transform: rotate(-28deg);
	}
	.hl-cover-open:hover:not(:disabled) {
		transform: translateY(-2px);
		box-shadow:
			0 0 0 7px rgb(212 176 106 / 0.16),
			0 16px 44px rgb(212 176 106 / 0.36),
			inset 0 1px 0 rgb(255 255 255 / 0.5);
	}
	.hl-cover-open:focus-visible {
		outline: 2px solid #f7f0dc;
		outline-offset: 4px;
	}
	.hl-cover-open:disabled {
		cursor: default;
	}

	/* ------------------------------------------------------------------ dunes + wash */
	.hl-cover-dunes {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 0;
		width: 100%;
		height: clamp(70px, 12svh, 170px);
		animation: hl-fade 1.4s var(--ease-out) both;
	}
	.hl-cover-wash {
		position: fixed;
		inset: 0;
		z-index: 6;
		background: radial-gradient(circle at 50% 30%, #fffaf0, #f1e8d4 60%, #dfe3f2);
		opacity: 0;
		pointer-events: none;
	}

	/* ------------------------------------------------------------------ opening */
	.is-leaving .hl-cover-copy > *,
	.is-leaving .hl-cover-frame {
		animation: hl-leave 0.55s var(--ease-in-out) both;
	}
	.is-leaving .hl-cover-copy > :nth-child(2) {
		animation-delay: 0.05s;
	}
	.is-leaving .hl-cover-copy > :nth-child(n + 3) {
		animation-delay: 0.1s;
	}
	.is-leaving .hl-cover-lanterns :global(.hl-cl) {
		animation: hl-lift 1s var(--ease-in-out) both;
	}
	.is-leaving .hl-cover-disc {
		transform: scale(1.14);
	}
	.is-leaving .hl-cover-glow {
		transform: scale(1.5);
	}
	.is-leaving .hl-cover-bloom {
		animation: hl-bloom 0.75s cubic-bezier(0.5, 0, 0.3, 1) 0.5s forwards;
	}
	.is-leaving .hl-cover-wash {
		animation: hl-wash 0.4s ease-in 0.9s forwards;
	}

	@keyframes hl-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes hl-rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
	@keyframes hl-moonrise {
		from {
			opacity: 0;
			transform: translateY(28%) scale(0.9);
		}
	}
	@keyframes hl-drop {
		from {
			opacity: 0;
			transform: translateY(-110%);
		}
	}
	@keyframes hl-leave {
		to {
			opacity: 0;
			transform: translateY(-14px);
		}
	}
	@keyframes hl-lift {
		to {
			opacity: 0;
			transform: translateY(-60%);
		}
	}
	@keyframes hl-bloom {
		0% {
			opacity: 0;
			transform: translate(-50%, -50%) scale(0.08);
		}
		25% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: translate(-50%, -50%) scale(3.4);
		}
	}
	@keyframes hl-wash {
		to {
			opacity: 1;
		}
	}

	/* ------------------------------------------------------------------ larger screens */
	@media (min-width: 560px) {
		.hl-cover-lanterns :global(.hl-cl-3),
		.hl-cover-lanterns :global(.hl-cl-5) {
			display: block;
		}
		.hl-cover-lanterns :global(.hl-cl-2) {
			left: 72%;
		}
	}
	@media (min-width: 1024px) {
		.hl-cover {
			--moon: min(36vw, 62svh, 560px);
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-template-rows: minmax(0, 1fr);
			align-items: center;
			padding-inline: clamp(3rem, 7vw, 8rem);
			text-align: left;
		}
		.hl-cover-moon {
			grid-column: 2;
			grid-row: 1;
			margin: 0 0 4svh;
			justify-self: center;
		}
		.hl-cover-copy {
			grid-column: 1;
			grid-row: 1;
			align-items: flex-start;
			justify-self: start;
			padding-block: 0 4svh;
		}
		.hl-cover-names {
			align-items: flex-start;
			font-size: clamp(4.4rem, 7vw, 7.4rem);
		}
		.is-long .hl-cover-names {
			font-size: clamp(3.2rem, 5vw, 5.4rem);
		}
		.hl-cover-amp {
			margin-left: 0.5em;
		}
		.hl-cover-guest {
			padding-left: 1.1rem;
			border-left: 1px solid rgb(212 176 106 / 0.5);
		}
		.hl-cover-lanterns :global(.hl-cl-1) {
			left: 4%;
		}
		.hl-cover-lanterns :global(.hl-cl-3) {
			left: 41%;
		}
		.hl-cover-lanterns :global(.hl-cl-4) {
			display: block;
			left: 56%;
		}
		.hl-cover-lanterns :global(.hl-cl-2) {
			left: 82%;
		}
		.hl-cover-lanterns :global(.hl-cl-5) {
			left: 92%;
		}
	}
	@media (min-width: 1024px) and (max-height: 760px) {
		.hl-cover-names {
			font-size: clamp(3.6rem, 6vw, 5.6rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hl-cover-copy > *,
		.hl-cover-frame,
		.hl-cover-disc,
		.hl-cover-glow,
		.hl-cover-halo,
		.hl-cover-dunes,
		.hl-cover-lanterns :global(.hl-cl) {
			animation: none;
		}
	}
</style>
