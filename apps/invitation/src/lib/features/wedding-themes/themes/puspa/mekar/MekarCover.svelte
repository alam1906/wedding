<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import MekarBloom from './MekarBloom.svelte';
	import MekarFrond from './MekarFrond.svelte';
	import { nameMeasure, petalPath, rng, starPath } from './shapes.js';
	import { MEKAR } from './palette.js';

	type Props = {
		kit: InvitationKit;
		/** Called with the bud's head position (viewport px) so the burst can unfurl from it. */
		onopen: (origin: { x: number; y: number }) => void;
	};

	let { kit, onopen }: Props = $props();
	const uid = $props.id();

	const VIEW = { width: 400, height: 620, headX: 200, headY: 228 };
	const BASE = { x: 200, y: 352 };

	const random = rng(20);
	const petals = [
		{ a: -21, o: -104, length: 246, width: 64, color: MEKAR.fuchsia },
		{ a: 21, o: 104, length: 246, width: 64, color: MEKAR.fuchsia },
		{ a: -9, o: -62, length: 272, width: 66, color: MEKAR.blush },
		{ a: 9, o: 62, length: 272, width: 66, color: MEKAR.blush },
		{ a: 0, o: 0, length: 252, width: 60, color: MEKAR.coral }
	].map((petal, index) => ({
		...petal,
		index,
		d: petalPath('point', petal.length, petal.width, random)
	}));
	const sepals = [
		{ a: -46, d: petalPath('point', 92, 20, random) },
		{ a: 46, d: petalPath('point', 92, 20, random) },
		{ a: -24, d: petalPath('point', 84, 22, random) },
		{ a: 24, d: petalPath('point', 84, 22, random) }
	];
	const leaves = [
		{ x: 192, y: 532, a: -56, d: petalPath('point', 196, 38, random), color: MEKAR.sprout },
		{ x: 194, y: 458, a: 50, d: petalPath('point', 176, 34, random), color: MEKAR.leaf }
	];
	const stars = [
		{ x: 52, y: 120, r: 16, seed: 1, color: MEKAR.marigold },
		{ x: 352, y: 74, r: 11, seed: 2, color: MEKAR.cream },
		{ x: 340, y: 330, r: 14, seed: 3, color: MEKAR.blush },
		{ x: 66, y: 392, r: 10, seed: 4, color: MEKAR.cream }
	].map((star) => ({ ...star, d: starPath(star.seed, star.r, 5 + (star.seed % 3)) }));

	/* A darker cut sliver gives the front petals a folded, layered-paper edge. */
	const folds = petals.map((petal) =>
		petalPath('point', petal.length * 0.96, petal.width * 0.42, random)
	);

	let budSvg: SVGSVGElement | undefined = $state();
	const nameLength = $derived(nameMeasure(kit.groom, kit.bride));

	function open() {
		if (kit.opening || kit.opened) return;
		const rect = budSvg?.getBoundingClientRect();
		if (!rect || !rect.width) {
			onopen({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
			return;
		}
		const scale = Math.min(rect.width / VIEW.width, rect.height / VIEW.height);
		const offsetX = (rect.width - VIEW.width * scale) / 2;
		onopen({
			x: rect.left + offsetX + VIEW.headX * scale,
			y: rect.top + VIEW.headY * scale
		});
	}
</script>

<section
	class="cover"
	class:is-leaving={kit.opening}
	aria-label="Sampul undangan"
	style="--len:{nameLength}"
>
	<div class="ground" aria-hidden="true">
		<div class="g g-frond-a">
			<MekarFrond color={MEKAR.coral} seed={4} lobes={6} reveal={false} />
		</div>
		<div class="g g-frond-b">
			<MekarFrond color={MEKAR.sprout} seed={9} lobes={5} bend={-30} reveal={false} />
		</div>
		<div class="g g-frond-c">
			<MekarFrond color={MEKAR.blush} seed={13} lobes={4} width={70} reveal={false} />
		</div>
		<div class="g g-poppy">
			<MekarBloom
				kind="poppy"
				colors={[MEKAR.fuchsia, MEKAR.rose, MEKAR.marigold, MEKAR.green]}
				seed={15}
				reveal={false}
			/>
		</div>
		<div class="g g-bloom">
			<MekarBloom
				kind="aster"
				colors={[MEKAR.marigold, MEKAR.marigoldLight, MEKAR.coral, MEKAR.cream]}
				seed={6}
				reveal={false}
			/>
		</div>
	</div>

	<div class="copy">
		<p class="eyebrow">Undangan Pernikahan</p>
		<h1>
			<span class="n1">{kit.groom}</span>
			<span class="n2"><span class="amp">&amp;</span>&nbsp;{kit.bride}</span>
		</h1>
		{#if kit.eventDate.date}<p class="date">{kit.eventDate.date}</p>{/if}
	</div>

	<div class="bud">
		<svg
			class="bud-back"
			viewBox="0 0 {VIEW.width} {VIEW.height}"
			preserveAspectRatio="xMidYMin meet"
			aria-hidden="true"
			focusable="false"
		>
			<circle class="sun" cx={VIEW.headX} cy={VIEW.headY - 6} r="150" />
			{#each stars as star (star.seed)}
				<path
					class="star"
					d={star.d}
					fill={star.color}
					style="--x:{star.x}px;--y:{star.y}px;--i:{star.seed}"
				/>
			{/each}
		</svg>
		<div class="sway">
			<svg
				bind:this={budSvg}
				viewBox="0 0 {VIEW.width} {VIEW.height}"
				preserveAspectRatio="xMidYMin meet"
				aria-hidden="true"
				focusable="false"
			>
				<path class="stem" d="M200 346C206 430 180 520 192 640" pathLength="1" />
				{#each leaves as leaf, index (index)}
					<g class="leaf" style="--x:{leaf.x}px;--y:{leaf.y}px;--a:{leaf.a}deg;--i:{index}">
						<path class="shade" d={leaf.d} />
						<path d={leaf.d} fill={leaf.color} />
					</g>
				{/each}
				{#each sepals as sepal, index (index)}
					<path
						class="sepal"
						d={sepal.d}
						style="--x:{BASE.x}px;--y:{BASE.y - 6}px;--a:{sepal.a}deg;--i:{index}"
					/>
				{/each}
				{#each petals as petal (petal.index)}
					<g
						class="petal"
						style="--x:{BASE.x}px;--y:{BASE.y}px;--a:{petal.a}deg;--o:{petal.o}deg;--i:{petal.index}"
					>
						<path class="shade" d={petal.d} />
						<path d={petal.d} fill={petal.color} />
						{#if petal.index >= 2}
							<clipPath id="{uid}-petal-{petal.index}"><path d={petal.d} /></clipPath>
							<g clip-path="url(#{uid}-petal-{petal.index})">
								<path
									d={folds[petal.index]}
									transform="translate({petal.index === 2 ? -30 : 30} 4)"
									fill={petal.index === 4 ? MEKAR.coralInk : MEKAR.rose}
								/>
							</g>
						{/if}
					</g>
				{/each}
			</svg>
		</div>
	</div>

	<div class="card">
		<p class="to">Kepada Yth.</p>
		<p class="guest">Bapak/Ibu/Saudara/i</p>
		{#if kit.recipient}<p class="recipient">{kit.recipient}</p>{/if}
		<button type="button" onclick={open} disabled={kit.opening}>
			<svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
				<g>
					{#each [0, 72, 144, 216, 288] as angle (angle)}
						<ellipse cx="0" cy="-5.6" rx="3.6" ry="5.6" transform="rotate({angle})" />
					{/each}
				</g>
				<circle r="3" class="dot" />
			</svg>
			<span>Buka Undangan</span>
		</button>
	</div>
</section>

<style>
	.cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-rows: auto minmax(15rem, 1fr) auto;
		grid-template-areas: 'copy' 'bud' 'card';
		padding: max(1.6rem, env(safe-area-inset-top)) 1.25rem max(1.25rem, env(safe-area-inset-bottom));
		overflow: hidden auto;
		overscroll-behavior: contain;
		background: var(--mekar-grain), var(--m-green);
		color: var(--m-cream);
		isolation: isolate;
	}

	/* ---------- ground decorations ---------- */
	.ground {
		position: absolute;
		inset: 0;
		z-index: -1;
		overflow: hidden;
		pointer-events: none;
	}
	.g {
		position: absolute;
		animation: g-in 1.3s cubic-bezier(0.2, 1.2, 0.4, 1) 0.25s backwards;
	}
	.g-frond-a {
		width: clamp(7rem, 30vw, 13rem);
		top: 36%;
		left: -3.25rem;
		rotate: 62deg;
		--from: 20deg;
	}
	.g-frond-b {
		width: clamp(8rem, 30vw, 13rem);
		bottom: -5rem;
		left: -3rem;
		rotate: 28deg;
		--from: -10deg;
	}
	.g-frond-c {
		width: clamp(7rem, 30vw, 13rem);
		top: 28%;
		right: -3.5rem;
		rotate: -64deg;
		--from: -20deg;
	}
	.g-poppy {
		display: none;
		--from: 40deg;
	}
	.g-bloom {
		width: clamp(9rem, 42vw, 18rem);
		bottom: -4.5rem;
		right: -4rem;
		--from: -60deg;
	}
	@keyframes g-in {
		from {
			opacity: 0;
			rotate: var(--from);
			scale: 0.6;
		}
	}

	/* ---------- copy ---------- */
	.copy {
		grid-area: copy;
		position: relative;
		z-index: 2;
		text-align: center;
		container-type: inline-size;
	}
	.eyebrow {
		margin: 0 0 0.9rem;
		font-family: 'Mekar Syne', 'Avenir Next', sans-serif;
		font-weight: 700;
		font-size: 0.74rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--m-marigold);
		animation: rise 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.15s backwards;
	}
	h1 {
		margin: 0;
		font-family: 'Mekar Young Serif', Georgia, serif;
		font-weight: 400;
		font-size: min(clamp(3.2rem, 20cqi, 9.5rem), calc(100cqi / (var(--len) * 0.68 + 0.55)));
		line-height: 0.92;
		letter-spacing: -0.025em;
		color: var(--m-cream);
	}
	h1 > span {
		display: block;
		animation: name-in 1s cubic-bezier(0.2, 1.1, 0.3, 1) backwards;
	}
	.n1 {
		animation-delay: 0.25s !important;
	}
	.n2 {
		animation-delay: 0.42s !important;
	}
	.amp {
		display: inline-block;
		color: var(--m-marigold);
		font-size: 0.78em;
		margin-right: 0.04em;
	}
	.date {
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		margin: 1.1rem 0 0;
		font-family: 'Mekar Syne', 'Avenir Next', sans-serif;
		font-weight: 600;
		font-size: 0.82rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		animation: rise 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.65s backwards;
	}
	.date::before,
	.date::after {
		content: '';
		width: 1.6rem;
		height: 3px;
		border-radius: 3px;
		background: var(--m-marigold);
	}

	/* ---------- bud ---------- */
	.bud {
		grid-area: bud;
		grid-row: 2 / -1;
		position: relative;
		min-height: 0;
		margin-inline: -1.25rem;
		margin-bottom: calc(-1 * max(1.25rem, env(safe-area-inset-bottom)));
		pointer-events: none;
	}
	.bud svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.sway {
		position: absolute;
		inset: 0;
		transform-origin: 50% 100%;
		animation: sway 7s ease-in-out 2.2s infinite alternate;
		will-change: transform;
	}
	.sun {
		fill: var(--m-marigold);
		transform-box: fill-box;
		transform-origin: center;
		animation: sun-in 1.1s cubic-bezier(0.2, 1.3, 0.4, 1) 0.1s backwards;
	}
	.star {
		transform-box: view-box;
		transform-origin: 0 0;
		transform: translate(var(--x), var(--y));
		animation: star-in 0.7s cubic-bezier(0.3, 1.6, 0.5, 1) backwards;
		animation-delay: calc(0.9s + var(--i) * 90ms);
	}
	.stem {
		fill: none;
		stroke: var(--m-leaf);
		stroke-width: 15;
		stroke-linecap: round;
		stroke-dasharray: 1;
		animation: draw 0.9s cubic-bezier(0.5, 0, 0.2, 1) 0.2s backwards;
	}
	.shade {
		fill: rgb(10 24 17 / 0.32);
		transform: translate(5px, 7px);
	}
	.leaf,
	.sepal,
	.petal {
		transform-box: view-box;
		transform-origin: 0 0;
		transform: translate(var(--x), var(--y)) rotate(var(--a));
	}
	.leaf {
		animation: unfold 0.9s cubic-bezier(0.25, 1.4, 0.45, 1) backwards;
		animation-delay: calc(0.55s + var(--i) * 0.12s);
	}
	.sepal {
		fill: var(--m-sprout);
		animation: unfold 0.7s cubic-bezier(0.25, 1.4, 0.45, 1) backwards;
		animation-delay: calc(0.7s + var(--i) * 0.05s);
	}
	.petal {
		animation: unfold 0.95s cubic-bezier(0.25, 1.5, 0.45, 1) backwards;
		animation-delay: calc(0.85s + var(--i) * 0.08s);
		transition: transform 0.5s cubic-bezier(0.3, 0.9, 0.3, 1.2);
	}
	.is-leaving .petal {
		transform: translate(var(--x), var(--y)) rotate(var(--o)) scale(1.35);
	}
	.is-leaving .sway {
		animation: none;
	}

	/* ---------- card ---------- */
	.card {
		grid-area: card;
		position: relative;
		z-index: 2;
		justify-self: center;
		width: min(100%, 22.5rem);
		margin-top: 0.75rem;
		padding: 1.2rem 1.25rem 1.25rem;
		border-radius: 1.75rem 1.75rem 1.75rem 0.5rem;
		background: var(--m-cream);
		color: var(--m-green);
		text-align: center;
		box-shadow: 0.45rem 0.6rem 0 rgb(8 20 14 / 0.38);
		animation: rise 0.9s cubic-bezier(0.2, 1.1, 0.3, 1) 1s backwards;
	}
	.to {
		margin: 0;
		font-family: 'Mekar Syne', 'Avenir Next', sans-serif;
		font-weight: 700;
		font-size: 0.72rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--m-coral-ink);
	}
	.guest {
		margin: 0.25rem 0 0;
		font-size: 0.95rem;
	}
	.recipient {
		margin: 0.4rem 0 0;
		font-family: 'Mekar Young Serif', Georgia, serif;
		font-size: 1.55rem;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}
	button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		width: 100%;
		min-height: 3.4rem;
		margin-top: 1rem;
		padding: 0.8rem 1.4rem;
		border: 2.5px solid var(--m-green);
		border-radius: 999px;
		background: var(--m-marigold);
		color: var(--m-green);
		font:
			700 0.86rem/1 'Mekar Syne',
			'Avenir Next',
			sans-serif;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow: 0 0.3rem 0 var(--m-green);
		transition:
			transform 0.2s ease,
			box-shadow 0.2s ease,
			background-color 0.2s ease;
	}
	button svg {
		width: 1.35rem;
		height: 1.35rem;
		fill: var(--m-coral);
		transition: transform 0.6s cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	button .dot {
		fill: var(--m-green);
	}
	button:hover {
		background: var(--m-marigold-light);
	}
	button:hover svg {
		transform: rotate(72deg) scale(1.12);
	}
	button:active {
		transform: translateY(0.25rem);
		box-shadow: 0 0.05rem 0 var(--m-green);
	}
	button:focus-visible {
		outline: 3px solid var(--m-coral);
		outline-offset: 4px;
	}
	button:disabled {
		cursor: default;
	}

	.is-leaving .copy,
	.is-leaving .card {
		transition:
			opacity 0.35s ease,
			transform 0.45s cubic-bezier(0.5, 0, 0.75, 0);
		opacity: 0;
		transform: translateY(1.5rem) scale(0.94);
	}

	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(1.4rem);
		}
	}
	@keyframes name-in {
		from {
			opacity: 0;
			transform: translateY(0.5em) rotate(-4deg);
		}
	}
	@keyframes sun-in {
		from {
			transform: scale(0.2);
			opacity: 0;
		}
	}
	@keyframes star-in {
		from {
			transform: translate(var(--x), var(--y)) rotate(-120deg) scale(0);
		}
	}
	@keyframes draw {
		from {
			stroke-dashoffset: 1;
		}
	}
	@keyframes unfold {
		from {
			transform: translate(var(--x), var(--y)) rotate(calc(var(--a) * 0.2)) scale(0);
		}
	}
	@keyframes sway {
		from {
			transform: rotate(-1.6deg);
		}
		to {
			transform: rotate(1.8deg);
		}
	}

	/* Short screens (landscape phones): keep everything reachable. */
	@media (max-height: 640px) and (max-width: 899px) {
		.cover {
			grid-template-rows: auto 15rem auto;
		}
	}

	@media (min-width: 900px) {
		.cover {
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
			grid-template-rows: 1fr auto auto 1fr;
			grid-template-areas: '. bud' 'copy bud' 'card bud' '. bud';
			column-gap: clamp(1rem, 3vw, 4rem);
			padding: 2.5rem clamp(2.5rem, 6vw, 7rem);
		}
		.copy {
			text-align: left;
		}
		h1 {
			font-size: min(9.5rem, 17cqi, calc(100cqi / (var(--len) * 0.68 + 0.55)));
		}
		.n2 {
			padding-left: 0.55em;
		}
		.bud {
			grid-row: 1 / -1;
			margin: -2.5rem calc(-1 * clamp(2.5rem, 6vw, 7rem)) -2.5rem 0;
		}
		.card {
			justify-self: start;
			margin-top: 2.2rem;
			text-align: left;
			width: min(100%, 24rem);
		}
		.g-poppy {
			display: block;
			width: clamp(14rem, 24vw, 30rem);
			left: 33vw;
			bottom: clamp(-15rem, -11vw, -7rem);
		}
		.g-frond-a {
			width: clamp(10rem, 13vw, 16rem);
			left: 30vw;
			top: -9rem;
			rotate: 172deg;
			--from: 140deg;
		}
		.g-frond-b {
			width: clamp(10rem, 13vw, 16rem);
			left: -3.5rem;
			bottom: -7rem;
			rotate: 58deg;
		}
		.g-frond-c {
			width: clamp(12rem, 18vw, 22rem);
			top: -3rem;
			right: -5rem;
			rotate: -146deg;
			--from: -110deg;
		}
		.g-bloom {
			width: clamp(13rem, 20vw, 26rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cover *,
		.cover {
			animation: none !important;
			transition: opacity 0.2s ease !important;
		}
		.is-leaving .copy,
		.is-leaving .card {
			transform: none;
		}
		.is-leaving .petal {
			transform: translate(var(--x), var(--y)) rotate(var(--a));
		}
	}
</style>
