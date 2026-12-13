<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import SutraPearls from './SutraPearls.svelte';
	import SutraSatin from './SutraSatin.svelte';
	import { cubicPath, fit, ring, strand } from './geometry.js';

	let { kit, photo }: { kit: InvitationKit; photo: string } = $props();

	/** Length of the silk pull-away + falling pearls before the content mounts. */
	const EXIT_MS = 1150;

	const inner = strand(
		{ x: -14, y: -16 },
		{ x: 68, y: 252 },
		{ x: 332, y: 252 },
		{ x: 414, y: -16 },
		3.4,
		6.4
	);
	const outer = strand(
		{ x: -30, y: -16 },
		{ x: 26, y: 338 },
		{ x: 374, y: 338 },
		{ x: 430, y: -16 },
		3,
		5.4
	);
	const innerThread = cubicPath(
		{ x: -14, y: -16 },
		{ x: 68, y: 252 },
		{ x: 332, y: 252 },
		{ x: 414, y: -16 }
	);
	const outerThread = cubicPath(
		{ x: -30, y: -16 },
		{ x: 26, y: 338 },
		{ x: 374, y: 338 },
		{ x: 430, y: -16 }
	);
	const bezel = ring(100, 100, 95.5, 48, 3.3);

	const uid = $props.id();
	let cover: HTMLElement | undefined = $state();
	let photoFailed = $state(false);
	const showPhoto = $derived(Boolean(photo) && !photoFailed);
	const monogram = $derived(kit.initials.replace(' & ', ''));
	const guest = $derived(kit.recipient || (kit.token ? '' : 'Tamu Undangan'));

	// Soft pointer parallax on fine pointers only; one rAF per frame at most, cleaned up on destroy.
	$effect(() => {
		const element = cover;
		if (!element || kit.reducedMotion) return;
		const media = window.matchMedia('(hover: hover) and (pointer: fine)');
		if (!media.matches) return;
		let frame = 0;
		let x = 0;
		let y = 0;
		const move = (event: PointerEvent) => {
			x = event.clientX / window.innerWidth - 0.5;
			y = event.clientY / window.innerHeight - 0.5;
			if (frame) return;
			frame = requestAnimationFrame(() => {
				frame = 0;
				element.style.setProperty('--px', x.toFixed(3));
				element.style.setProperty('--py', y.toFixed(3));
			});
		};
		window.addEventListener('pointermove', move, { passive: true });
		return () => {
			window.removeEventListener('pointermove', move);
			cancelAnimationFrame(frame);
		};
	});
</script>

<section class="cv" class:is-leaving={kit.opening} aria-label="Sampul undangan" bind:this={cover}>
	<div class="cv-lining" aria-hidden="true"></div>
	<div class="cv-cloth" aria-hidden="true">
		<div class="cv-cloth-flip"><SutraSatin variant="cover" /></div>
		<div class="cv-pool"></div>
		<div class="cv-edge"></div>
	</div>

	<div class="cv-necklace" aria-hidden="true">
		<svg class="cv-strands" viewBox="0 0 400 320" overflow="visible">
			<path class="cv-thread" d={outerThread} />
			<path class="cv-thread" d={innerThread} />
			<g class="cv-strand cv-strand-outer"><SutraPearls beads={outer} tone="blush" /></g>
			<g class="cv-strand cv-strand-inner"><SutraPearls beads={inner} shimmer /></g>
		</svg>
		<div class="cv-pendant">
			<div class="cv-swing">
				<svg class="cv-bail" viewBox="0 0 40 34">
					<defs>
						<linearGradient id="{uid}-silver" x1="0" y1="0" x2="1" y2="1">
							<stop offset="0" stop-color="#f4f2f4" />
							<stop offset="0.45" stop-color="#b5aeb6" />
							<stop offset="1" stop-color="#ebe6ea" />
						</linearGradient>
					</defs>
					<ellipse
						cx="20"
						cy="11"
						rx="7"
						ry="9"
						fill="none"
						stroke="url(#{uid}-silver)"
						stroke-width="3"
					/>
					<path d="M14 19 Q20 34 26 19" fill="url(#{uid}-silver)" />
				</svg>
				<div class="cv-frame">
					<div class="cv-cameo">
						{#if showPhoto}
							<img
								src={photo}
								alt=""
								width="600"
								height="600"
								decoding="async"
								onerror={() => (photoFailed = true)}
							/>
						{:else}
							<span class="cv-monogram">{monogram.charAt(0)}<i>&amp;</i>{monogram.charAt(1)}</span>
						{/if}
					</div>
					<svg class="cv-bezel" viewBox="0 0 200 200">
						<circle
							cx="100"
							cy="100"
							r="99"
							fill="none"
							stroke="#fffdfb"
							stroke-opacity="0.7"
							stroke-width="1"
						/>
						<SutraPearls beads={bezel} shadow={false} />
					</svg>
				</div>
			</div>
		</div>
	</div>

	<div class="cv-copy">
		<p class="cv-eyebrow">The Wedding of</p>
		<h1 class="cv-names">
			<span class="cv-name" style={fit(kit.groom)}>{kit.groom}</span>
			<span class="cv-amp">&amp;</span>
			<span class="cv-name" style={fit(kit.bride)}>{kit.bride}</span>
		</h1>
		<p class="cv-date">{kit.eventDate.date}</p>
		<div class="cv-guest">
			<p class="cv-to">Kepada Bapak/Ibu/Saudara/i</p>
			{#if guest}<p class="cv-recipient">{guest}</p>{/if}
		</div>
		<button
			class="cv-open"
			type="button"
			onclick={() => kit.open({ delay: EXIT_MS })}
			disabled={kit.opening}
		>
			<span class="cv-open-pearl" aria-hidden="true"></span>
			<span>Buka Undangan</span>
		</button>
	</div>
</section>

<style>
	@property --sutra-sweep {
		syntax: '<percentage>';
		inherits: true;
		initial-value: 0%;
	}
	.cv {
		--px: 0;
		--py: 0;
		--ease-silk: cubic-bezier(0.65, 0, 0.25, 1);
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		overflow: hidden;
		color: #3d2b33;
		isolation: isolate;
	}
	.cv-lining {
		position: absolute;
		inset: 0;
		z-index: -2;
		background:
			radial-gradient(120% 70% at 50% 0%, #fffdfb 0%, transparent 70%),
			linear-gradient(180deg, #f8f3f1, #f4eeec);
	}

	/* ---------------------------------------------------------------- satin cloth */
	.cv-cloth {
		position: absolute;
		inset: 0 0 -16% -12%;
		z-index: -1;
		transform-origin: 100% 0;
		animation: cv-cloth-in 1.6s var(--ease-silk) backwards;
		/* Feathered diagonal mask parked off-canvas; sliding it sweeps the cloth's soft trailing edge
		   across the screen when the invitation opens. */
		--sutra-sweep: 0%;
		mask-image: linear-gradient(
			to top right,
			transparent 0 calc(var(--sutra-sweep) - 10%),
			#000 var(--sutra-sweep)
		);
	}
	.cv-cloth-flip {
		position: absolute;
		inset: -3%;
		transform: translate3d(calc(var(--px) * -14px), calc(var(--py) * -10px), 0);
		transition: transform 1.2s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	@keyframes cv-cloth-in {
		from {
			opacity: 0;
			transform: scale(1.08) rotate(-1.5deg);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	/* A pool of soft light where the type sits, so the folds never fight the names. */
	.cv-pool {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(
				70% 38% at 50% 72%,
				rgb(255 253 251 / 0.9) 0%,
				rgb(255 253 251 / 0.66) 46%,
				transparent 100%
			),
			linear-gradient(180deg, transparent 52%, rgb(255 251 249 / 0.35));
	}
	/* The rolled edge of the silk catching the light, riding just inside the mask's feather. */
	.cv-edge {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top right,
			transparent 0 calc(var(--sutra-sweep) - 1%),
			rgb(255 255 255 / 0.95) calc(var(--sutra-sweep) + 1.2%),
			rgb(255 246 246 / 0.45) calc(var(--sutra-sweep) + 2.6%),
			rgb(110 74 91 / 0.26) calc(var(--sutra-sweep) + 4.4%),
			transparent calc(var(--sutra-sweep) + 8%)
		);
	}

	/* ---------------------------------------------------------------- necklace */
	.cv-necklace {
		--pendant: min(46vw, 30svh, 330px);
		--nw: min(118vw, 560px);
		--lift: 0.1;
		position: relative;
		width: var(--nw);
		aspect-ratio: 400 / 320;
		justify-self: center;
		/* The pendant hangs below the box: reserve its overhang so it never sits on the names. */
		margin-top: calc(var(--nw) * var(--lift) * -1);
		margin-bottom: max(0.5rem, calc(var(--pendant) * 1.17 - var(--nw) * 0.364 + 0.6rem));
		transform: translate3d(calc(var(--px) * 10px), calc(var(--py) * 6px), 0);
		transition: transform 1.1s cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.cv-strands {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.cv-thread {
		fill: none;
		stroke: #b7aab0;
		stroke-width: 0.6;
		opacity: 0.6;
		transition: opacity 0.3s ease;
	}
	.cv-strand :global(.sp-pearl circle),
	.cv-strand :global(.sp-drops ellipse) {
		animation: cv-bead-in 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) backwards;
		animation-delay: calc(0.5s + var(--i) * 28ms);
	}
	.cv-strand-outer :global(.sp-pearl circle),
	.cv-strand-outer :global(.sp-drops ellipse) {
		animation-delay: calc(0.7s + var(--i) * 26ms);
	}
	.cv-strand :global(.sp-pearl) {
		transition:
			transform 0.8s cubic-bezier(0.45, 0, 0.9, 0.55),
			opacity 0.3s ease;
	}
	.cv-strand :global(.sp-drops) {
		transition: opacity 0.3s ease;
	}
	@keyframes cv-bead-in {
		from {
			opacity: 0;
			transform: translate3d(0, -14px, 0);
		}
	}
	.cv-pendant {
		position: absolute;
		left: 50%;
		top: 54.5%;
		width: var(--pendant);
		margin-left: calc(var(--pendant) / -2);
	}
	.cv-swing {
		transform-origin: 50% 0;
		animation:
			cv-pendant-in 1.4s 0.35s var(--ease-silk) backwards,
			cv-sway 7s 1.8s ease-in-out infinite alternate;
	}
	@keyframes cv-pendant-in {
		from {
			opacity: 0;
			transform: translate3d(0, -26px, 0) rotate(-3deg);
		}
	}
	@keyframes cv-sway {
		from {
			transform: rotate(-1.1deg);
		}
		to {
			transform: rotate(1.1deg);
		}
	}
	.cv-bail {
		display: block;
		width: calc(var(--pendant) * 0.13);
		margin: 0 auto -2px;
		overflow: visible;
	}
	.cv-frame {
		position: relative;
		aspect-ratio: 1;
		border-radius: 50%;
		background: radial-gradient(circle at 30% 24%, #ffffff, #efe8ea 38%, #cfc4cb 72%, #ece5e8 100%);
		box-shadow:
			0 22px 40px -14px rgb(61 43 51 / 0.45),
			inset 0 0 0 1px rgb(255 255 255 / 0.8);
	}
	.cv-cameo {
		position: absolute;
		inset: 5.5%;
		border-radius: 50%;
		overflow: hidden;
		background: radial-gradient(circle at 35% 30%, #fffdfb, #ead9d9 60%, #c9aab5);
		box-shadow:
			inset 0 0 0 1px rgb(255 255 255 / 0.6),
			inset 0 -10px 30px rgb(61 43 51 / 0.18);
	}
	.cv-cameo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.cv-cameo::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: radial-gradient(circle at 32% 22%, rgb(255 255 255 / 0.32), transparent 42%);
		mix-blend-mode: soft-light;
	}
	.cv-monogram {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		grid-auto-flow: column;
		place-content: center;
		font-family: 'Sutra Bodoni', 'Bodoni Moda', Didot, serif;
		font-size: calc(var(--pendant) * 0.3);
		line-height: 1;
		color: #5c3f4d;
		letter-spacing: -0.02em;
	}
	.cv-monogram i {
		font-style: italic;
		font-size: 0.5em;
		color: #7e5a6b;
		margin: 0 0.08em;
	}
	.cv-bezel {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}

	/* ---------------------------------------------------------------- copy */
	.cv-copy {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(0.5rem, 1.6svh, 1rem);
		padding: 0.5rem 1.5rem max(1.5rem, env(safe-area-inset-bottom));
		text-align: center;
		container-type: inline-size;
		transform: translate3d(calc(var(--px) * -4px), 0, 0);
	}
	.cv-copy > * {
		animation: cv-rise 1.3s var(--ease-silk) backwards;
	}
	.cv-copy > :nth-child(1) {
		animation-delay: 0.55s;
	}
	.cv-copy > :nth-child(2) {
		animation-delay: 0.7s;
	}
	.cv-copy > :nth-child(3) {
		animation-delay: 0.9s;
	}
	.cv-copy > :nth-child(4) {
		animation-delay: 1.02s;
	}
	.cv-copy > :nth-child(5) {
		animation-delay: 1.15s;
	}
	@keyframes cv-rise {
		from {
			opacity: 0;
			transform: translate3d(0, 18px, 0);
		}
	}
	.cv-eyebrow,
	.cv-date,
	.cv-to {
		margin: 0;
		font-family: 'Sutra Jost', 'Jost', system-ui, sans-serif;
		font-weight: 400;
		text-transform: uppercase;
		letter-spacing: 0.42em;
		margin-right: -0.42em;
		font-size: 0.68rem;
		color: #6e4f5e;
	}
	.cv-names {
		margin: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		font-family: 'Sutra Bodoni', 'Bodoni Moda', Didot, serif;
		font-weight: 400;
		line-height: 0.92;
		letter-spacing: -0.015em;
		color: #3d2b33;
		max-width: 100%;
	}
	.cv-name {
		--max: clamp(3.2rem, 15vw, 5.6rem);
		font-size: min(calc(var(--max) * var(--k)), calc(100cqi / (var(--w) * 0.6)));
		text-wrap: balance;
		overflow-wrap: anywhere;
		max-width: 100%;
	}
	.cv-amp {
		font-style: italic;
		font-size: clamp(1.8rem, 8vw, 3rem);
		color: #7e5a6b;
		line-height: 1;
		margin: 0.06em 0 0.02em;
	}
	.cv-date {
		font-size: 0.72rem;
		color: #3d2b33;
		font-weight: 500;
		padding-top: 0.15rem;
	}
	.cv-guest {
		display: grid;
		gap: 0.3rem;
		padding-top: clamp(0.25rem, 1svh, 0.75rem);
	}
	.cv-to {
		font-size: 0.6rem;
		letter-spacing: 0.32em;
		margin-right: -0.32em;
	}
	.cv-recipient {
		margin: 0;
		font-family: 'Sutra Bodoni', 'Bodoni Moda', Didot, serif;
		font-style: italic;
		font-size: clamp(1.25rem, 5.4vw, 1.6rem);
		line-height: 1.2;
		color: #3d2b33;
		overflow-wrap: anywhere;
	}
	.cv-open {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.85rem;
		min-height: 52px;
		margin-top: clamp(0.25rem, 1.2svh, 0.9rem);
		padding: 0 1.9rem 0 0.75rem;
		border: 0;
		border-radius: 999px;
		overflow: hidden;
		cursor: pointer;
		font-family: 'Sutra Jost', 'Jost', system-ui, sans-serif;
		font-weight: 500;
		font-size: 0.72rem;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: #fffaf8;
		background:
			linear-gradient(172deg, rgb(255 255 255 / 0.26), transparent 46%),
			linear-gradient(100deg, #6a4859, #8c6879 42%, #6d4b5c 70%, #7e5a6b);
		box-shadow:
			0 14px 30px -12px rgb(61 43 51 / 0.55),
			inset 0 1px 0 rgb(255 255 255 / 0.35);
		transition:
			transform 0.5s var(--ease-silk),
			box-shadow 0.5s ease;
	}
	.cv-open::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			105deg,
			transparent 30%,
			rgb(255 255 255 / 0.38) 50%,
			transparent 70%
		);
		transform: translateX(-110%);
		animation: cv-glide 5.5s 2.4s ease-in-out infinite;
	}
	@keyframes cv-glide {
		0% {
			transform: translateX(-110%);
		}
		28%,
		100% {
			transform: translateX(110%);
		}
	}
	.cv-open-pearl {
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: radial-gradient(
			circle at 34% 30%,
			#fff 0 12%,
			#fbf4f2 22%,
			#e6d6d6 58%,
			#b79fa8 88%,
			#977f8b
		);
		box-shadow: 0 3px 6px rgb(40 20 30 / 0.35);
		flex: none;
	}
	.cv-open:hover {
		transform: translateY(-2px);
		box-shadow:
			0 20px 36px -14px rgb(61 43 51 / 0.6),
			inset 0 1px 0 rgb(255 255 255 / 0.35);
	}
	.cv-open:focus-visible {
		outline: 2px solid #3d2b33;
		outline-offset: 4px;
	}
	.cv-open:disabled {
		cursor: default;
	}

	/* ---------------------------------------------------------------- short phones */
	@media (max-height: 700px) and (max-width: 899px) {
		.cv-necklace {
			--pendant: min(38vw, 25svh);
			--nw: min(100vw, 440px);
			--lift: 0.17;
		}
		.cv-name {
			--max: clamp(2.6rem, 13vw, 4rem);
		}
		.cv-amp {
			font-size: 1.6rem;
		}
	}
	/* ---------------------------------------------------------------- tablet portrait */
	@media (min-width: 700px) and (max-width: 899px), (min-width: 700px) and (orientation: portrait) {
		.cv-necklace {
			--pendant: min(34vw, 26svh, 340px);
			--nw: min(84vw, 680px);
			--lift: 0.14;
		}
		.cv-name {
			--max: clamp(4rem, 11vw, 6.6rem);
		}
		.cv-copy {
			padding-inline: 4rem;
		}
		.cv-eyebrow,
		.cv-date {
			font-size: 0.8rem;
		}
	}

	/* ---------------------------------------------------------------- desktop: editorial split */
	@media (min-width: 900px) and (orientation: landscape) {
		.cv {
			grid-template-rows: 1fr;
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
		}
		.cv-cloth-flip {
			transform: scaleX(-1) translate3d(calc(var(--px) * 14px), calc(var(--py) * -10px), 0);
		}
		.cv-pool {
			background:
				radial-gradient(
					52% 70% at 28% 55%,
					rgb(255 253 251 / 0.92) 0%,
					rgb(255 253 251 / 0.62) 50%,
					transparent 100%
				),
				linear-gradient(90deg, rgb(255 251 249 / 0.4), transparent 60%);
		}
		.cv-necklace {
			--pendant: min(28vw, 44svh, 440px);
			--nw: min(48vw, 860px);
			--lift: 0.04;
			grid-column: 2;
			grid-row: 1;
			align-self: start;
			justify-self: center;
			margin-bottom: 0;
		}
		.cv-copy {
			grid-column: 1;
			grid-row: 1;
			align-items: flex-start;
			text-align: left;
			padding: 0 2rem 0 clamp(3rem, 8vw, 9rem);
			gap: clamp(0.6rem, 1.8svh, 1.2rem);
		}
		.cv-names {
			align-items: flex-start;
		}
		.cv-name {
			--max: clamp(4.5rem, 9vw, 11.5rem);
		}
		.cv-amp {
			font-size: clamp(2.4rem, 4vw, 4rem);
			margin-left: 0.6em;
		}
		.cv-eyebrow,
		.cv-date {
			font-size: 0.78rem;
			margin-right: 0;
		}
		.cv-to {
			margin-right: 0;
		}
		.cv-recipient {
			font-size: 1.75rem;
		}
	}
	@media (min-width: 900px) and (orientation: landscape) and (max-height: 800px) {
		.cv-name {
			--max: clamp(4rem, 8vw, 7rem);
		}
	}

	/* ---------------------------------------------------------------- the silk is pulled away */
	.cv.is-leaving .cv-copy {
		opacity: 0;
		transform: translate3d(0, -14px, 0);
		transition:
			opacity 0.5s ease,
			transform 0.7s var(--ease-silk);
	}
	.cv.is-leaving .cv-thread,
	.cv.is-leaving .cv-strand :global(.sp-drops) {
		opacity: 0;
	}
	/* The strand gives way: pearls slip off from one clasp to the other and fall. */
	.cv.is-leaving .cv-strand :global(.sp-pearl) {
		opacity: 0;
		transform: translate3d(calc((var(--s) - 0.5) * 90px), 560px, 0);
		transition-delay: calc(var(--s) * 200ms), calc(0.55s + var(--s) * 200ms);
	}
	.cv.is-leaving .cv-pendant {
		opacity: 0;
		transform: translate3d(0, 65svh, 0) rotate(8deg);
		transition:
			transform 0.85s 0.05s cubic-bezier(0.5, 0, 0.9, 0.5),
			opacity 0.3s 0.6s ease;
	}
	.cv.is-leaving .cv-cloth {
		transform: translate3d(6%, -9%, 0) rotate(-2deg) skewX(-3deg) scale(1.04, 0.97);
		--sutra-sweep: 112%;
		transition:
			transform 1s 0.08s cubic-bezier(0.55, 0, 0.3, 1),
			--sutra-sweep 1s 0.08s cubic-bezier(0.6, 0, 0.35, 1);
	}

	@media (prefers-reduced-motion: reduce) {
		.cv-cloth,
		.cv-swing,
		.cv-copy > *,
		.cv-strand :global(.sp-pearl circle),
		.cv-strand :global(.sp-drops ellipse),
		.cv-open::after {
			animation: none !important;
		}
		.cv-cloth-flip,
		.cv-necklace,
		.cv-copy {
			transition: none;
		}
		.cv.is-leaving .cv-pendant,
		.cv.is-leaving .cv-strand :global(.sp-pearl) {
			transform: none;
		}
		.cv.is-leaving .cv-cloth {
			transform: none;
			opacity: 0;
			transition: opacity 0.3s ease;
		}
	}
</style>
