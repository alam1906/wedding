<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import AnggunCrest from './AnggunCrest.svelte';
	import AnggunSprig from './AnggunSprig.svelte';
	import { deckledEdge } from './botanical.js';
	import { pointerParallax } from './motion.js';

	type Props = {
		kit: InvitationKit;
		/** Milliseconds of the opening choreography (passed to `kit.open`). */
		openDelay: number;
	};

	let { kit, openDelay }: Props = $props();
	const uid = $props.id();
	const edge = deckledEdge(31, 52, 3);
	const replyEdge = deckledEdge(47, 30, 2.2);
</script>

<section
	class="ag-cover"
	class:is-leaving={kit.opening}
	aria-label="Sampul undangan"
	{@attach pointerParallax}
>
	<div class="ag-cover__stage">
		<div class="ag-cover__suite">
			<!-- Supporting pieces of the stationery suite, peeking from under the invitation. -->
			<div class="ag-piece ag-piece--envelope" aria-hidden="true">
				<div class="ag-env">
					<span class="ag-env__flap"></span>
					<span class="ag-env__fold"></span>
				</div>
			</div>
			<div class="ag-piece ag-piece--detail" aria-hidden="true">
				<div class="ag-mini ag-mini--blush">
					<span class="ag-mini__label">Akad &amp; Resepsi</span>
					<span class="ag-mini__rule"></span>
					<span class="ag-mini__line"></span>
					<span class="ag-mini__line ag-mini__line--short"></span>
				</div>
			</div>
			<div class="ag-piece ag-piece--reply" aria-hidden="true">
				<div class="ag-mini" style:clip-path={replyEdge}>
					<span class="ag-mini__script">Kindly reply</span>
					<span class="ag-mini__line"></span>
					<span class="ag-mini__line"></span>
					<span class="ag-mini__box"><i></i>Hadir</span>
					<span class="ag-mini__box"><i></i>Berhalangan</span>
				</div>
			</div>
			<div class="ag-piece ag-piece--branch" aria-hidden="true">
				<AnggunSprig variant="branch" />
			</div>

			<div class="ag-card">
				<div class="ag-card__shadow" aria-hidden="true">
					<div class="ag-card__paper" style:clip-path={edge}></div>
				</div>

				<p class="ag-card__eyebrow">The Wedding of</p>
				<h1 class="ag-card__names">
					<span class="ag-card__name">{kit.groom}</span>
					<span class="ag-card__amp">&amp;</span>
					<span class="ag-card__name">{kit.bride}</span>
				</h1>

				<div class="ag-ribbon" aria-hidden="true">
					<span class="ag-ribbon__half ag-ribbon__half--start"></span>
					<span class="ag-ribbon__half ag-ribbon__half--end"></span>
					<svg class="ag-bow" viewBox="0 0 96 44">
						<defs>
							<linearGradient id="{uid}-silk" x1="0" y1="0" x2="0" y2="1">
								<stop offset="0" stop-color="#e9d2cb" />
								<stop offset="0.5" stop-color="#d8b7ae" />
								<stop offset="1" stop-color="#c39d92" />
							</linearGradient>
						</defs>
						<g fill="none" stroke="url(#{uid}-silk)" stroke-linecap="round">
							<path
								class="ag-bow__tail ag-bow__tail--start"
								d="M45 21C41 29 34 36 25 42"
								stroke-width="4"
								pathLength="100"
							/>
							<path
								class="ag-bow__tail ag-bow__tail--end"
								d="M51 21C55 29 62 36 71 42"
								stroke-width="4"
								pathLength="100"
							/>
							<path
								class="ag-bow__loop"
								d="M46 18C36 4 12 2 12 15C12 27 34 25 46 19"
								stroke-width="3.4"
								pathLength="100"
							/>
							<path
								class="ag-bow__loop"
								d="M50 18C60 4 84 2 84 15C84 27 62 25 50 19"
								stroke-width="3.4"
								pathLength="100"
							/>
						</g>
						<g fill="none" stroke="#fbf1ec" stroke-linecap="round" opacity="0.75">
							<path
								class="ag-bow__loop"
								d="M45 16.5C36 6 16 5 15.5 14"
								stroke-width="0.8"
								pathLength="100"
							/>
							<path
								class="ag-bow__loop"
								d="M51 16.5C60 6 80 5 80.5 14"
								stroke-width="0.8"
								pathLength="100"
							/>
						</g>
						<rect
							class="ag-bow__knot"
							x="43.5"
							y="13.5"
							width="9"
							height="10"
							rx="3.5"
							fill="url(#{uid}-silk)"
						/>
					</svg>
				</div>

				{#if kit.calendar}
					<p class="ag-card__date">
						<span>{kit.calendar.weekday}</span>
						<span class="ag-card__rule" aria-hidden="true"></span>
						<span class="ag-card__day">{kit.calendar.day}</span>
						<span class="ag-card__rule" aria-hidden="true"></span>
						<span>{kit.calendar.monthYear}</span>
					</p>
				{:else}
					<p class="ag-card__date"><span>{kit.eventDate.date}</span></p>
				{/if}

				<!-- Foil-printed vellum jacket: the crest lives on it and slides away with it. -->
				<div class="ag-vellum" aria-hidden="true">
					<div class="ag-vellum__crest">
						<AnggunCrest
							first={kit.groom.charAt(0)}
							second={kit.bride.charAt(0)}
							sheen={!kit.reducedMotion}
							sheenDelay={2.2}
						/>
					</div>
				</div>

				<div class="ag-card__guest">
					<p class="ag-card__to">Kepada Bapak/Ibu/Saudara/i</p>
					{#if kit.recipient}<p class="ag-card__recipient">{kit.recipient}</p>{/if}
				</div>

				<button
					class="ag-card__open"
					type="button"
					onclick={() => kit.open({ delay: openDelay })}
					disabled={kit.opening}
				>
					<span class="ag-card__open-mark" aria-hidden="true"></span>
					Buka Undangan
					<span class="ag-card__open-mark" aria-hidden="true"></span>
				</button>
			</div>
		</div>
	</div>
</section>

<style>
	.ag-cover {
		--px: 0;
		--py: 0;
		--ease-paper: cubic-bezier(0.22, 0.7, 0.2, 1);
		position: fixed;
		inset: 0;
		z-index: 40;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		background-color: var(--ag-linen);
		background-image: var(--ag-linen-texture);
		color: var(--ag-ink);
	}
	.ag-cover::before {
		content: '';
		position: fixed;
		inset: 0;
		pointer-events: none;
		background:
			radial-gradient(ellipse 70% 60% at 50% 42%, rgb(255 252 246 / 0.7), transparent 70%),
			radial-gradient(ellipse 120% 90% at 50% 50%, transparent 55%, rgb(120 96 70 / 0.12));
	}
	.ag-cover.is-leaving {
		animation: ag-cover-fade 0.42s ease 0.92s both;
	}

	.ag-cover__stage {
		position: relative;
		display: grid;
		place-items: center;
		min-height: 100%;
		padding: clamp(0.75rem, 3svh, 2.5rem) clamp(0.85rem, 4vw, 2rem);
	}
	.ag-cover__suite {
		position: relative;
		width: min(100%, max(26rem, 56svh), 38rem);
	}

	/* —— supporting pieces —— */
	.ag-piece {
		position: absolute;
		translate: calc(var(--px) * var(--depth, 6px)) calc(var(--py) * var(--depth, 6px));
		transition: translate 0.9s var(--ease-paper);
		animation: ag-settle 1.2s var(--ease-paper) var(--in, 0.1s) backwards;
		filter: drop-shadow(0 1px 1px rgb(58 47 42 / 0.08)) drop-shadow(0 10px 18px rgb(58 47 42 / 0.1));
	}
	.ag-piece--envelope {
		--depth: -10px;
		--in: 0.05s;
		inset: 7% 4% -3% -9%;
		rotate: -5deg;
	}
	.ag-env {
		position: relative;
		width: 100%;
		height: 100%;
		background:
			linear-gradient(160deg, rgb(255 255 255 / 0.35), transparent 40%),
			linear-gradient(#eee4d6, #e8dccb);
	}
	.ag-env__flap {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 100%;
		height: 46%;
		clip-path: polygon(0 100%, 50% 0, 100% 100%);
		background:
			radial-gradient(circle, rgb(255 255 255 / 0.38) 0.8px, transparent 1.3px) 0 0 / 9px 9px,
			linear-gradient(#e2c9c1, #d6b4aa);
	}
	.ag-env__fold {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(
					to top right,
					transparent 49.6%,
					rgb(150 120 90 / 0.18) 50%,
					transparent 50.4%
				)
				left bottom / 50% 62% no-repeat,
			linear-gradient(to top left, transparent 49.6%, rgb(150 120 90 / 0.18) 50%, transparent 50.4%)
				right bottom / 50% 62% no-repeat;
	}
	.ag-piece--detail {
		--depth: -4px;
		--in: 0.22s;
		left: 12%;
		bottom: -4%;
		width: 64%;
		height: 26%;
		rotate: 3.5deg;
	}
	.ag-piece--reply {
		--depth: 12px;
		--in: 0.34s;
		display: none;
		right: -11%;
		top: 13%;
		width: 54%;
		height: 38%;
		rotate: 7deg;
	}
	.ag-mini {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.7rem;
		width: 100%;
		height: 100%;
		padding: 1.1rem 1.2rem;
		background: var(--ag-card);
		box-shadow:
			inset 0 0 0 0.45rem var(--ag-card),
			inset 0 0 0 calc(0.45rem + 1px) rgb(168 135 90 / 0.45);
	}
	.ag-mini--blush {
		justify-content: flex-end;
		align-items: center;
		background: #efe0da;
		box-shadow:
			inset 0 0 0 0.45rem #efe0da,
			inset 0 0 0 calc(0.45rem + 1px) rgb(156 111 98 / 0.35);
	}
	.ag-mini__label {
		font-size: 0.62rem;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: rgb(125 97 57 / 0.75);
	}
	.ag-mini__script {
		font-style: italic;
		font-weight: 300;
		font-size: 1.5rem;
		line-height: 1.2;
		color: var(--ag-gold);
		align-self: flex-end;
	}
	.ag-mini__rule {
		width: 2.2rem;
		height: 1px;
		background: rgb(168 135 90 / 0.6);
	}
	.ag-mini__line {
		width: 70%;
		height: 1px;
		background: rgb(58 47 42 / 0.18);
	}
	.ag-mini__line--short {
		width: 44%;
	}
	.ag-mini__box {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.7rem;
		font-style: italic;
		color: rgb(58 47 42 / 0.6);
	}
	.ag-mini__box i {
		width: 0.6rem;
		height: 0.6rem;
		border: 1px solid rgb(168 135 90 / 0.7);
	}
	.ag-piece--branch {
		--depth: 18px;
		--in: 0.5s;
		display: none;
		top: -8%;
		right: -27%;
		width: 20%;
		rotate: 24deg;
		filter: drop-shadow(0 6px 6px rgb(58 47 42 / 0.12));
	}

	/* —— main invitation card —— */
	.ag-card {
		--pad: clamp(1.15rem, 5.5vw, 2.75rem);
		position: relative;
		z-index: 2;
		display: grid;
		grid-template-columns: var(--pad) minmax(0, 1fr) var(--pad);
		grid-template-rows:
			clamp(1rem, 3.2svh, 2.25rem)
			auto auto auto auto auto
			clamp(0.6rem, 2svh, 1.2rem) clamp(0.6rem, 2svh, 1.2rem)
			auto auto clamp(1rem, 3.4svh, 2.25rem);
		text-align: center;
		translate: calc(var(--px) * 3px) calc(var(--py) * 3px);
		transition: translate 0.9s var(--ease-paper);
		animation: ag-settle 1.3s var(--ease-paper) 0.42s backwards;
	}
	.ag-card__shadow {
		grid-row: 1 / -1;
		grid-column: 1 / -1;
		filter: drop-shadow(0 1px 1px rgb(58 47 42 / 0.1)) drop-shadow(0 18px 30px rgb(58 47 42 / 0.14));
	}
	.ag-card__paper {
		height: 100%;
		background:
			radial-gradient(ellipse at 30% 10%, rgb(255 255 255 / 0.6), transparent 60%), var(--ag-card);
		box-shadow: inset 0 0 7px rgb(150 120 90 / 0.2);
	}
	.ag-card__eyebrow {
		grid-column: 2;
		grid-row: 3;
		z-index: 1;
		margin: clamp(0.3rem, 1.4svh, 0.9rem) 0 0;
		font-style: italic;
		font-size: clamp(1rem, 2.2svh, 1.25rem);
		color: var(--ag-gold-ink);
		animation: ag-rise 1s var(--ease-paper) 0.9s backwards;
	}
	.ag-card__names {
		grid-column: 2;
		grid-row: 4;
		z-index: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: clamp(0.1rem, 0.8svh, 0.5rem) 0 0;
		font-family: var(--ag-script);
		font-weight: 400;
		font-size: clamp(1.85rem, calc(min(13vw, 6.6svh, 4.8rem) * var(--ag-name-scale, 1)), 4.8rem);
		line-height: 1.12;
		color: var(--ag-ink);
		animation: ag-rise 1.1s var(--ease-paper) 1s backwards;
	}
	.ag-card__name {
		max-width: 100%;
		padding-inline: 0.2em;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.ag-card__amp {
		margin-block: -0.12em;
		font-family: var(--ag-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(1.35rem, 3.4svh, 2.1rem);
		line-height: 1.2;
		color: var(--ag-gold);
	}

	.ag-ribbon {
		grid-row: 5;
		grid-column: 1 / -1;
		position: relative;
		z-index: 3;
		height: clamp(2.2rem, 5.4svh, 2.9rem);
		margin-inline: -2px;
		margin-top: clamp(0.35rem, 1.4svh, 0.9rem);
	}
	.ag-ribbon__half {
		position: absolute;
		top: 38%;
		height: 0.34rem;
		width: 50%;
		background: linear-gradient(#e8d0c9, #d8b7ae 45%, #c8a196 60%, #dcbfb7);
		box-shadow: 0 1px 2px rgb(120 80 70 / 0.2);
		animation: ag-ribbon-in 0.9s var(--ease-paper) 1.35s backwards;
	}
	.ag-ribbon__half--start {
		left: 0;
		transform-origin: left center;
	}
	.ag-ribbon__half--end {
		right: 0;
		transform-origin: right center;
	}
	.ag-bow {
		position: absolute;
		left: 50%;
		top: 38%;
		width: clamp(4.6rem, 11svh, 5.8rem);
		height: auto;
		translate: -50% -38%;
		overflow: visible;
		filter: drop-shadow(0 2px 2px rgb(120 80 70 / 0.18));
	}
	.ag-bow__loop {
		stroke-dasharray: 100;
		stroke-dashoffset: 0;
		animation: ag-bow-tie 0.8s var(--ease-paper) 1.9s backwards;
	}
	.ag-bow__tail {
		transform-box: fill-box;
		transform-origin: top center;
		stroke-dasharray: 100;
		animation: ag-bow-tie 0.7s var(--ease-paper) 2.15s backwards;
	}
	.ag-bow__knot {
		transform-box: fill-box;
		transform-origin: center;
		animation: ag-knot 0.4s var(--ease-paper) 1.85s backwards;
	}

	.ag-card__date {
		grid-column: 2;
		grid-row: 6;
		z-index: 1;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.15rem clamp(0.55rem, 2.6vw, 1rem);
		margin: clamp(0.2rem, 1svh, 0.6rem) 0 0;
		font-size: clamp(0.78rem, 1.7svh, 0.92rem);
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--ag-ink);
		animation: ag-rise 1s var(--ease-paper) 1.25s backwards;
	}
	.ag-card__date > span:not(.ag-card__rule) {
		margin-right: -0.26em;
	}
	.ag-card__day {
		font-size: 2.15em;
		font-weight: 400;
		letter-spacing: 0.02em;
		line-height: 1;
		font-variant-numeric: lining-nums;
	}
	.ag-card__rule {
		width: 1px;
		height: 1.9em;
		background: linear-gradient(transparent, var(--ag-gold), transparent);
	}

	/* —— vellum jacket —— */
	.ag-vellum {
		grid-row: 1 / 8;
		grid-column: 1 / -1;
		position: relative;
		z-index: 2;
		display: grid;
		grid-template-rows: subgrid;
		grid-template-columns: subgrid;
		pointer-events: none;
		translate: calc(var(--px) * 6px) calc(var(--py) * 6px);
		transition: translate 0.9s var(--ease-paper);
		animation: ag-vellum-in 1.3s var(--ease-paper) 0.75s backwards;
	}
	.ag-vellum::before {
		content: '';
		position: absolute;
		inset: -0.6rem -0.4rem 0;
		background:
			linear-gradient(
				115deg,
				rgb(255 255 255 / 0) 30%,
				rgb(255 255 255 / 0.22) 44%,
				rgb(255 255 255 / 0) 58%
			),
			rgb(252 250 245 / 0.1);
		border: 1px solid rgb(255 255 255 / 0.55);
		border-bottom-color: rgb(168 135 90 / 0.35);
		box-shadow:
			0 1px 0 rgb(58 47 42 / 0.06),
			0 6px 14px -8px rgb(58 47 42 / 0.25);
	}
	.ag-vellum::after {
		/* a printed hairline frame on the vellum */
		content: '';
		position: absolute;
		inset: 0.2rem 0.5rem 0.65rem;
		border: 1px solid rgb(168 135 90 / 0.28);
	}
	.ag-vellum__crest {
		grid-row: 2;
		grid-column: 2;
		position: relative;
		z-index: 1;
		justify-self: center;
		width: clamp(5.2rem, 17svh, 11rem);
	}

	.ag-card__guest {
		grid-column: 2;
		grid-row: 9;
		z-index: 1;
		animation: ag-rise 1s var(--ease-paper) 1.45s backwards;
	}
	.ag-card__to {
		margin: 0;
		font-style: italic;
		font-size: clamp(0.98rem, 2svh, 1.1rem);
		color: var(--ag-ink-soft);
	}
	.ag-card__recipient {
		display: inline-block;
		max-width: 100%;
		margin: 0.25rem 0 0;
		padding: 0 0.6rem 0.2rem;
		font-size: clamp(1.25rem, 2.9svh, 1.6rem);
		font-weight: 500;
		line-height: 1.25;
		overflow-wrap: anywhere;
		background: radial-gradient(circle, var(--ag-gold) 0.6px, transparent 0.9px) bottom / 5px 2px
			repeat-x;
	}
	.ag-card__open {
		grid-column: 2;
		grid-row: 10;
		z-index: 1;
		justify-self: center;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		min-height: 3rem;
		margin-top: clamp(0.8rem, 2.6svh, 1.5rem);
		padding: 0.7rem 1.6rem;
		border: 1px solid var(--ag-gold);
		background: transparent;
		box-shadow:
			inset 0 0 0 3px var(--ag-card),
			inset 0 0 0 4px rgb(168 135 90 / 0.5);
		color: var(--ag-ink);
		font: inherit;
		font-size: 0.86rem;
		font-weight: 600;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 0.4s ease,
			color 0.4s ease,
			box-shadow 0.4s ease;
		animation: ag-rise 1s var(--ease-paper) 1.6s backwards;
	}
	.ag-card__open:hover {
		background-color: var(--ag-ink);
		color: var(--ag-card);
		box-shadow:
			inset 0 0 0 3px var(--ag-ink),
			inset 0 0 0 4px rgb(216 190 150 / 0.7);
	}
	.ag-card__open:focus-visible {
		outline: 2px solid var(--ag-ink);
		outline-offset: 4px;
	}
	.ag-card__open:disabled {
		cursor: default;
	}
	.ag-card__open-mark {
		width: 0.32rem;
		height: 0.32rem;
		rotate: 45deg;
		background: var(--ag-gold);
	}

	/* —— opening choreography (≈1.25s) —— */
	.is-leaving .ag-bow__loop {
		animation: ag-bow-untie 0.38s cubic-bezier(0.5, 0, 0.75, 0) both;
	}
	.is-leaving .ag-bow__tail {
		animation: ag-tail-fall 0.42s cubic-bezier(0.5, 0, 0.75, 0) 0.08s both;
	}
	.is-leaving .ag-bow__knot {
		animation: ag-knot-out 0.25s ease-in 0.22s both;
	}
	.is-leaving .ag-ribbon__half {
		animation: ag-ribbon-out 0.5s cubic-bezier(0.6, 0, 0.3, 1) 0.2s both;
	}
	.is-leaving .ag-vellum {
		animation: ag-vellum-out 0.78s cubic-bezier(0.55, 0, 0.25, 1) 0.32s both;
	}
	.is-leaving .ag-card {
		animation: ag-card-out 0.6s cubic-bezier(0.45, 0, 0.2, 1) 0.68s both;
	}
	.is-leaving .ag-piece--envelope {
		animation: ag-fan-envelope 0.75s cubic-bezier(0.45, 0, 0.2, 1) 0.5s both;
	}
	.is-leaving .ag-piece--reply {
		animation: ag-fan-reply 0.75s cubic-bezier(0.45, 0, 0.2, 1) 0.45s both;
	}
	.is-leaving .ag-piece--detail {
		animation: ag-fan-detail 0.75s cubic-bezier(0.45, 0, 0.2, 1) 0.55s both;
	}
	.is-leaving .ag-piece--branch {
		animation: ag-fan-reply 0.7s cubic-bezier(0.45, 0, 0.2, 1) 0.4s both;
	}

	@keyframes ag-settle {
		from {
			opacity: 0;
			transform: translateY(-1.1rem) scale(1.02);
			filter: drop-shadow(0 0 0 transparent);
		}
	}
	@keyframes ag-rise {
		from {
			opacity: 0;
			transform: translateY(0.6rem);
		}
	}
	@keyframes ag-vellum-in {
		from {
			opacity: 0;
			transform: translateY(-1.6rem);
		}
	}
	@keyframes ag-ribbon-in {
		from {
			transform: scaleX(0);
		}
	}
	@keyframes ag-bow-tie {
		from {
			stroke-dashoffset: 100;
		}
	}
	@keyframes ag-knot {
		from {
			opacity: 0;
			transform: scale(0.4);
		}
	}
	@keyframes ag-bow-untie {
		to {
			stroke-dashoffset: -100;
		}
	}
	@keyframes ag-tail-fall {
		to {
			opacity: 0;
			transform: translateY(0.5rem) rotate(6deg);
			stroke-dashoffset: 100;
		}
	}
	@keyframes ag-knot-out {
		to {
			opacity: 0;
			transform: scale(0.3);
		}
	}
	@keyframes ag-ribbon-out {
		to {
			transform: scaleX(0);
		}
	}
	@keyframes ag-vellum-out {
		to {
			opacity: 0;
			transform: translateY(-108%) rotate(-2.5deg);
		}
	}
	@keyframes ag-card-out {
		to {
			opacity: 0;
			transform: translateY(-1.5rem) scale(1.035);
		}
	}
	@keyframes ag-fan-envelope {
		to {
			opacity: 0;
			transform: translate(-16%, 5%) rotate(-9deg);
		}
	}
	@keyframes ag-fan-reply {
		to {
			opacity: 0;
			transform: translate(20%, -6%) rotate(9deg);
		}
	}
	@keyframes ag-fan-detail {
		to {
			opacity: 0;
			transform: translate(-4%, 16%) rotate(-6deg);
		}
	}
	@keyframes ag-cover-fade {
		to {
			opacity: 0;
		}
	}

	@media (min-width: 48rem) {
		.ag-piece--envelope {
			inset: 9% 10% -2% -26%;
		}
		.ag-piece--reply {
			right: -30%;
			top: 16%;
			width: 50%;
			height: 36%;
		}
		.ag-piece--detail {
			left: 22%;
			bottom: -6%;
		}
	}
	@media (min-width: 64rem) {
		.ag-piece--branch,
		.ag-piece--reply {
			display: block;
		}
		.ag-piece--envelope {
			inset: 10% 14% 0 -40%;
		}
		.ag-piece--reply {
			right: -42%;
			top: 22%;
			width: 54%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ag-cover *,
		.ag-cover::before,
		.ag-cover {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
