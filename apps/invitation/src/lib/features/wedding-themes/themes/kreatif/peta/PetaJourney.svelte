<script lang="ts" module>
	import type { TerrainKind } from './PetaTerrain.svelte';

	const TERRAIN: { kind: TerrainKind; label: string }[] = [
		{ kind: 'mountains', label: 'Bukit Kenangan' },
		{ kind: 'lake', label: 'Danau Tenang' },
		{ kind: 'forest', label: 'Hutan Sabar' },
		{ kind: 'sea', label: 'Selat Rindu' },
		{ kind: 'island', label: 'Pulau Harapan' }
	];
	const DASH = 10;
	const GAP = 8;
</script>

<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { WeddingStoryItem } from '#lib/features/weddings/index.js';
	import { formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import PetaTerrain from './PetaTerrain.svelte';

	type RoutePoint = { x: number; y: number; via: boolean };
	type Props = {
		stories: WeddingStoryItem[];
		groom: string;
		bride: string;
		reducedMotion: boolean;
	};
	let { stories, groom, bride, reducedMotion }: Props = $props();
	const uid = $props.id();

	let board: HTMLElement | undefined = $state();
	let size = $state({ w: 0, h: 0 });
	let legs = $state<string[]>([]);
	let lengths = $state<number[]>([]);
	/** Total route length currently inked, in px. */
	let drawn = $state(0);
	let tip = $state({ x: 0, y: 0, visible: false });
	const legEls: SVGPathElement[] = $state([]);
	let pointsY: number[] = [];
	let target = 0;
	let frame = 0;

	const offsets = $derived(
		lengths.map((_, index) => lengths.slice(0, index).reduce((a, b) => a + b, 0))
	);
	const total = $derived(lengths.reduce((a, b) => a + b, 0));
	/** Route point index of each chapter pin: start, pin, via, pin, via, …, end. */
	const reached = $derived(
		stories.map((_, index) => {
			const at = offsets[1 + 2 * index];
			return at !== undefined && drawn >= at - 4;
		})
	);
	const arrived = $derived(total > 0 && drawn >= total - 4);

	function dashFor(index: number) {
		const length = lengths[index] ?? 0;
		const local = Math.min(Math.max(drawn - (offsets[index] ?? 0), 0), length);
		if (local >= length - 0.5) return `${DASH} ${GAP}`;
		if (local <= 0) return `0 ${length + 40}`;
		const parts: number[] = [];
		let run = 0;
		while (run + DASH + GAP <= local) {
			parts.push(DASH, GAP);
			run += DASH + GAP;
		}
		parts.push(Math.min(DASH, local - run), length + 40);
		return parts.join(' ');
	}

	function targetLength() {
		if (!board || !lengths.length) return 0;
		if (reducedMotion) return total;
		const line = window.innerHeight * 0.62 - board.getBoundingClientRect().top;
		if (line <= pointsY[0]) return 0;
		for (let index = 0; index < lengths.length; index++) {
			const from = pointsY[index];
			const to = pointsY[index + 1];
			if (line < to) {
				const fraction = to > from ? (line - from) / (to - from) : 1;
				return offsets[index] + Math.min(Math.max(fraction, 0), 1) * lengths[index];
			}
		}
		return total;
	}

	function placeTip() {
		if (reducedMotion || drawn <= 0.5 || drawn >= total - 0.5) {
			tip.visible = false;
			return;
		}
		let index = offsets.findIndex((offset, i) => drawn < offset + lengths[i]);
		if (index < 0) index = lengths.length - 1;
		const element = legEls[index];
		if (!element) return;
		const point = element.getPointAtLength(Math.max(drawn - offsets[index], 0));
		tip = { x: point.x, y: point.y, visible: true };
	}

	function step() {
		frame = 0;
		const delta = target - drawn;
		drawn = Math.abs(delta) < 0.6 ? target : drawn + delta * 0.16;
		placeTip();
		if (drawn !== target) frame = requestAnimationFrame(step);
	}

	function schedule() {
		target = targetLength();
		if (!frame && target !== drawn) frame = requestAnimationFrame(step);
	}

	/** Position of an element's centre inside the board, ignoring transforms (reveal offsets). */
	function centreWithin(element: HTMLElement, root: HTMLElement) {
		let x = element.offsetWidth / 2;
		let y = element.offsetHeight / 2;
		let node: HTMLElement | null = element;
		while (node && node !== root) {
			x += node.offsetLeft;
			y += node.offsetTop;
			node = node.offsetParent as HTMLElement | null;
		}
		return { x, y };
	}

	/**
	 * One cubic leg per pair of route points. Pins and the two homes are left/entered vertically,
	 * waypoints inside the terrain vignettes horizontally — so the route swings out like a serpentine.
	 */
	function legPath(from: RoutePoint, to: RoutePoint) {
		const dx = to.x - from.x;
		const dy = to.y - from.y;
		const k = 0.62;
		const c1 = from.via ? [from.x + dx * k, from.y] : [from.x, from.y + dy * k];
		const c2 = to.via ? [to.x - dx * k, to.y] : [to.x, to.y - dy * k];
		const r = (value: number) => Math.round(value * 10) / 10;
		return `M${r(from.x)} ${r(from.y)} C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(to.x)} ${r(to.y)}`;
	}

	async function measure() {
		const root = board;
		if (!root) return;
		const points: RoutePoint[] = Array.from(
			root.querySelectorAll<HTMLElement>('[data-route-point]')
		).map((element) => ({
			...centreWithin(element, root),
			via: element.dataset.routePoint === 'via'
		}));
		size = { w: root.offsetWidth, h: root.offsetHeight };
		pointsY = points.map((point) => point.y);
		legs = points.slice(1).map((point, index) => legPath(points[index], point));
		await tick();
		lengths = legs.map((_, index) => legEls[index]?.getTotalLength() ?? 0);
		if (reducedMotion) drawn = total;
		schedule();
	}

	onMount(() => {
		let pending = 0;
		const remeasure = () => {
			cancelAnimationFrame(pending);
			pending = requestAnimationFrame(() => void measure());
		};
		const observer = new ResizeObserver(remeasure);
		if (board) observer.observe(board);
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', remeasure, { passive: true });
		remeasure();
		return () => {
			observer.disconnect();
			cancelAnimationFrame(pending);
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', remeasure);
		};
	});
</script>

<section class="journey" aria-labelledby="{uid}-title">
	<header class="head" data-reveal>
		<span class="grid-ref" aria-hidden="true">C·3</span>
		<p class="eyebrow">Rute perjalanan kami</p>
		<h2 id="{uid}-title">Kisah Kami</h2>
		<p class="lead">
			Ikuti garis merah putus-putus: dari satu rumah ke rumah yang lain, setiap persinggahan adalah
			babak kecil yang membawa kami ke hari ini.
		</p>
	</header>

	<div class="board" bind:this={board}>
		<svg
			class="route"
			width={size.w}
			height={size.h}
			viewBox="0 0 {Math.max(size.w, 1)} {Math.max(size.h, 1)}"
			aria-hidden="true"
			focusable="false"
		>
			{#each legs as d, index (index)}
				<path {d} class="plan" />
			{/each}
			{#each legs as d, index (index)}
				<path {d} class="ink" stroke-dasharray={dashFor(index)} bind:this={legEls[index]} />
			{/each}
			{#if tip.visible}
				<g class="tip" transform="translate({tip.x} {tip.y})">
					<circle r="13" class="halo" />
					<circle r="6" class="dot" />
				</g>
			{/if}
		</svg>

		<div class="endpoint start" data-reveal>
			<span class="marker" data-route-point="home">
				<svg viewBox="-20 -24 40 30" aria-hidden="true" focusable="false">
					<path d="M-11 4V-8H11V4Z" class="wall" />
					<path d="M-14 -7L0 -21L14 -7Z" class="roof" />
					<path d="M-3 4V-3H3V4" class="door" />
				</svg>
			</span>
			<p><strong>Rumah {groom}</strong><span>Titik berangkat</span></p>
		</div>

		<ol class="chapters">
			{#each stories as story, index (story.id)}
				{@const land = TERRAIN[index % TERRAIN.length]}
				<li class="chapter" class:flip={index % 2 === 1}>
					<span
						class="pin"
						class:is-reached={reached[index]}
						data-route-point="pin"
						aria-hidden="true"
					>
						<svg viewBox="-16 -40 32 42" focusable="false">
							<path d="M0 0 C-5 -10 -14 -16 -14 -26 A14 14 0 1 1 14 -26 C14 -16 5 -10 0 0 Z" />
						</svg>
						<b>{index + 1}</b>
					</span>
					<article class="card" data-reveal>
						{#if story.image_url}
							<figure class="inset">
								<img
									src={story.image_url}
									alt=""
									loading="lazy"
									decoding="async"
									width="640"
									height="480"
								/>
								<figcaption>Gambar {index + 1}</figcaption>
							</figure>
						{/if}
						<p class="meta">
							<span>Persinggahan {pad(index + 1)}</span>
							{#if story.date}<span class="date">{formatStoryDate(story.date)}</span>{/if}
						</p>
						<h3>{story.title}</h3>
						<p class="body">{story.content}</p>
					</article>
					<div class="vignette" aria-hidden="true">
						<PetaTerrain kind={land.kind} label={land.label} />
						<span class="via" data-route-point="via"></span>
					</div>
				</li>
			{/each}
		</ol>

		<div class="endpoint end" class:is-arrived={arrived} data-reveal>
			<span class="marker" data-route-point="home">
				<svg viewBox="-20 -24 40 30" aria-hidden="true" focusable="false">
					<path d="M-11 4V-8H11V4Z" class="wall" />
					<path d="M-14 -7L0 -21L14 -7Z" class="roof" />
					<path
						d="M0 2 C-6 -2 -6 -7 -3 -7 C-1.5 -7 0 -6 0 -5 C0 -6 1.5 -7 3 -7 C6 -7 6 -2 0 2Z"
						class="heart"
					/>
				</svg>
			</span>
			<p><strong>Rumah {bride}</strong><span>Tujuan perjalanan</span></p>
		</div>
	</div>
</section>

<style>
	.journey {
		position: relative;
		padding-block: clamp(4.5rem, 10vw, 8rem) 0;
	}
	.head {
		position: relative;
		max-width: 40rem;
		margin: 0 auto clamp(2.5rem, 6vw, 4rem);
		text-align: center;
	}
	.grid-ref::before {
		content: '';
		position: absolute;
		bottom: calc(100% + 0.5rem);
		left: 50%;
		height: clamp(2rem, 5vw, 3.4rem);
		border-left: 2px dashed var(--peta-red);
		opacity: 0.55;
	}
	.grid-ref {
		position: relative;
		display: inline-grid;
		place-items: center;
		min-width: 2.6rem;
		height: 1.6rem;
		margin-bottom: 0.9rem;
		padding-inline: 0.4rem;
		border: 1px solid var(--peta-ink);
		font-family: var(--peta-display);
		font-size: 0.85rem;
		letter-spacing: 0.12em;
		color: var(--peta-ink);
	}
	.eyebrow {
		margin: 0;
		font-family: var(--peta-hand);
		font-size: clamp(1.35rem, 3.6vw, 1.7rem);
		color: var(--peta-red-ink);
		line-height: 1.1;
	}
	h2 {
		margin: 0.15rem 0 0;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: clamp(2.6rem, 9vw, 4.6rem);
		line-height: 1;
		color: var(--peta-ink);
	}
	@media (min-width: 640px) {
		h2 {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 1.4rem;
		}
		h2::before,
		h2::after {
			content: '';
			flex: 1 1 0;
			max-width: 9rem;
			height: 7px;
			background:
				linear-gradient(var(--peta-ink), var(--peta-ink)) center / 100% 1px no-repeat,
				repeating-linear-gradient(90deg, var(--peta-ink) 0 1px, transparent 1px 12px) center / 100%
					7px no-repeat;
			opacity: 0.45;
		}
	}
	.lead {
		margin: 1.1rem auto 0;
		max-width: 32rem;
		font-size: 1.08rem;
		line-height: 1.6;
		color: var(--peta-ink-soft);
	}

	.board {
		position: relative;
		max-width: 68rem;
		margin-inline: auto;
	}
	.route {
		position: absolute;
		inset: 0;
		z-index: 0;
		overflow: visible;
		pointer-events: none;
	}
	.route path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.plan {
		stroke: var(--peta-ink);
		stroke-width: 1.2;
		stroke-dasharray: 1 6;
		opacity: 0.35;
	}
	.ink {
		stroke: var(--peta-red);
		stroke-width: 3.2;
	}
	.halo {
		fill: var(--peta-red);
		opacity: 0.18;
		transform-box: fill-box;
		transform-origin: center;
		animation: tip-pulse 1.6s ease-out infinite;
	}
	.dot {
		fill: var(--peta-red);
		stroke: var(--peta-paper-2);
		stroke-width: 2.5;
	}
	@keyframes tip-pulse {
		from {
			transform: scale(0.6);
			opacity: 0.45;
		}
		to {
			transform: scale(1.5);
			opacity: 0;
		}
	}

	/* endpoints */
	.endpoint {
		position: relative;
		z-index: 2;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		width: max-content;
		max-width: 100%;
	}
	.endpoint.start {
		margin: 0 0 clamp(3rem, 8vw, 4.5rem) 0.25rem;
	}
	.endpoint.end {
		margin: clamp(1rem, 4vw, 2rem) 0.25rem 0 auto;
		flex-direction: row-reverse;
		text-align: right;
	}
	.marker {
		display: grid;
		place-items: center;
		width: 3.6rem;
		height: 3.6rem;
		flex: none;
		border-radius: 50%;
		background: var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		box-shadow:
			0 0 0 5px var(--peta-paper),
			0 0 0 6px color-mix(in srgb, var(--peta-ink) 35%, transparent);
	}
	.marker svg {
		width: 2.1rem;
		overflow: visible;
	}
	.wall {
		fill: var(--peta-paper-2);
		stroke: var(--peta-ink);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.roof,
	.heart {
		fill: var(--peta-red);
		stroke: var(--peta-ink);
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.heart {
		stroke-width: 0.8;
		transform-box: fill-box;
		transform-origin: center;
	}
	.end.is-arrived .heart {
		animation: heart-beat 1.4s ease-in-out 2;
	}
	@keyframes heart-beat {
		0%,
		100% {
			transform: scale(1);
		}
		30% {
			transform: scale(1.45);
		}
		60% {
			transform: scale(0.95);
		}
	}
	.door {
		fill: none;
		stroke: var(--peta-ink);
		stroke-width: 1.3;
	}
	.endpoint p {
		display: grid;
		margin: 0;
		line-height: 1.15;
		padding: 0.35rem 0.7rem;
		background: color-mix(in srgb, var(--peta-paper) 88%, transparent);
	}
	.endpoint strong {
		font-family: var(--peta-display);
		font-style: italic;
		font-weight: 400;
		font-size: 1.5rem;
	}
	.endpoint span {
		font-family: var(--peta-hand);
		font-size: 1.2rem;
		color: var(--peta-red-ink);
	}

	/* chapters (mobile first: a single column, cards alternately offset) */
	.chapters {
		position: relative;
		z-index: 1;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.chapter {
		position: relative;
		display: grid;
	}
	.card {
		position: relative;
		width: min(88%, 30rem);
		padding: 1.1rem 1.15rem 1.35rem;
		background: var(--peta-paper-2);
		border: 1px solid color-mix(in srgb, var(--peta-ink) 55%, transparent);
		box-shadow:
			0 1px 0 rgba(43, 58, 64, 0.08),
			0 18px 34px -24px rgba(43, 58, 64, 0.55);
		justify-self: end;
	}
	.card::before {
		content: '';
		position: absolute;
		inset: 5px;
		border: 1px solid color-mix(in srgb, var(--peta-ink) 18%, transparent);
		pointer-events: none;
	}
	.flip .card {
		justify-self: start;
	}
	.pin {
		position: absolute;
		z-index: 3;
		top: -1.1rem;
		left: calc(12% - 1.1rem);
		display: grid;
		place-items: center;
		width: 2.2rem;
		height: 2.9rem;
	}
	.flip .pin {
		left: auto;
		right: calc(12% - 1.1rem);
	}
	.pin svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.pin path {
		fill: var(--peta-paper-2);
		stroke: var(--peta-ink);
		stroke-width: 1.6;
		transition: fill 0.4s ease;
	}
	.pin b {
		position: relative;
		margin-top: -0.75rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: 1.05rem;
		color: var(--peta-ink);
		transition: color 0.4s ease;
	}
	.pin.is-reached path {
		fill: var(--peta-red);
	}
	.pin.is-reached b {
		color: var(--peta-paper-2);
	}
	.pin.is-reached {
		animation: pin-drop 0.55s cubic-bezier(0.3, 1.6, 0.5, 1);
	}
	@keyframes pin-drop {
		from {
			transform: translateY(-10px) scale(0.85);
		}
	}
	.inset {
		position: relative;
		margin: 0 0 0.9rem;
		padding: 5px;
		border: 1px solid var(--peta-ink);
		background: var(--peta-paper);
	}
	.inset img {
		display: block;
		width: 100%;
		aspect-ratio: 16 / 10;
		height: auto;
		object-fit: cover;
		filter: sepia(0.22) saturate(0.9) contrast(1.02);
	}
	.inset figcaption {
		position: absolute;
		left: 12px;
		bottom: 12px;
		padding: 0.1rem 0.5rem;
		background: var(--peta-paper-2);
		border: 1px solid var(--peta-ink);
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 0.85rem;
		color: var(--peta-ink);
	}
	.meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.1rem 0.8rem;
		margin: 0;
		font-family: var(--peta-hand);
		font-size: 1.2rem;
		line-height: 1.2;
		color: var(--peta-red-ink);
	}
	.meta .date {
		color: var(--peta-ink-soft);
	}
	h3 {
		margin: 0.35rem 0 0.45rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: clamp(1.6rem, 5.4vw, 2.1rem);
		line-height: 1.08;
		color: var(--peta-ink);
	}
	.body {
		margin: 0;
		font-size: 1.06rem;
		line-height: 1.62;
		color: var(--peta-ink-soft);
	}
	.vignette {
		position: relative;
		width: min(48%, 15rem);
		margin: 0.6rem 0 0.4rem;
		justify-self: start;
		opacity: 0.9;
	}
	.flip .vignette {
		justify-self: end;
	}
	.via {
		position: absolute;
		left: 50%;
		top: 46%;
		width: 2px;
		height: 2px;
	}

	@media (min-width: 640px) {
		.card {
			padding: 1.4rem 1.5rem 1.6rem;
			width: min(78%, 30rem);
		}
		.pin {
			left: calc(22% - 1.1rem);
		}
		.flip .pin {
			right: calc(22% - 1.1rem);
		}
		.chapter .card {
			margin-right: 4%;
		}
		.flip .card {
			margin: 0 0 0 4%;
		}
		.vignette {
			width: 15rem;
			margin-left: 10%;
		}
		.flip .vignette {
			margin: 0.6rem 10% 0.4rem 0;
		}
	}

	/* desktop: two columns around a central lane; the route sweeps through each vignette */
	@media (min-width: 1000px) {
		.endpoint.start {
			margin-inline: auto;
			flex-direction: column;
			text-align: center;
			gap: 0.5rem;
		}
		.endpoint.end {
			margin: 2.5rem auto 0;
			flex-direction: column;
			text-align: center;
			gap: 0.5rem;
		}
		.chapter,
		.flip {
			grid-template-columns: 1fr 9rem 1fr;
			align-items: center;
			min-height: 22rem;
			margin-bottom: 1.5rem;
		}
		.chapter .card {
			grid-column: 1;
			grid-row: 1;
			width: auto;
			max-width: 29rem;
			margin: 0;
			justify-self: end;
		}
		.flip .card {
			grid-column: 3;
			justify-self: start;
		}
		.vignette {
			grid-column: 3;
			grid-row: 1;
			width: min(100%, 19rem);
			margin: 0;
			justify-self: center;
			align-self: end;
		}
		.flip .vignette {
			grid-column: 1;
			margin: 0;
		}
		.via {
			top: 42%;
			left: 16%;
		}
		.flip .via {
			left: 84%;
		}
		.pin,
		.flip .pin {
			top: 50%;
			left: calc(50% - 1.1rem);
			right: auto;
			margin-top: -1.5rem;
		}
	}
</style>
