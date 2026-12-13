<script lang="ts">
	import { onMount } from 'svelte';
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import SakinahStar from './SakinahStar.svelte';
	import { archPath, sheetPath, starPath, type Arch } from './sakinah-geometry.js';

	/** Milliseconds of the fly-through exit; passed to `kit.open`. */
	const OPEN_MS = 1350;

	let { kit, photo }: { kit: InvitationKit; photo: string } = $props();
	const uid = $props.id();

	let width = $state(390);
	let height = $state(844);
	let cover: HTMLElement | undefined = $state();
	/** Paper layers stay hidden until the real viewport is measured (avoids an SSR-geometry flash). */
	let ready = $state(false);
	onMount(() => {
		if (cover) {
			width = cover.clientWidth;
			height = cover.clientHeight;
		}
		ready = true;
	});

	/** Landscape screens get the side-by-side composition: text left, arch stack right. */
	const side = $derived(width / height > 1.05 && (width >= 860 || height < 560));
	const PAD = 72;

	const geometry = $derived.by(() => {
		const w = Math.max(width, 280);
		const h = Math.max(height, 360);
		let cx: number;
		let top: number;
		let bottom: number;
		let hw: number;
		if (side) {
			cx = w * (w > 1600 ? 0.63 : 0.64);
			top = h * 0.085;
			bottom = h * 0.915;
			hw = Math.min(h * 0.25, w * 0.17);
		} else {
			cx = w / 2;
			top = h * 0.07 + 6;
			bottom = h * (h < 700 ? 0.505 : w >= 600 ? 0.6 : 0.525);
			hw = Math.min(w * 0.37, (bottom - top) * 0.39);
		}
		const step = hw * 0.15;
		const arches: Arch[] = [0, 1, 2, 3].map((i) => ({
			cx,
			top: top + i * step * 1.35,
			bottom: bottom - i * step * 0.42,
			hw: hw - i * step,
			kind: i % 2 === 0 ? 'pointed' : 'ogee'
		}));
		const inner = arches[3];
		const window = arches[2];
		const originY = (inner.top + inner.bottom) / 2;
		const starR = Math.max(7, hw * 0.055);
		const starY = top - starR - Math.max(10, h * 0.018);
		return {
			w,
			h,
			cx,
			originY,
			arches,
			window,
			inner,
			starR,
			starY,
			// photo box spans the second-deepest window so the fly-through reveals more of it
			photoBox: {
				x: window.cx - window.hw,
				y: window.top,
				width: window.hw * 2,
				height: window.bottom - window.top
			},
			textLeft: side ? Math.max(w * 0.07, 40) : 0,
			textWidth: side ? cx - hw - Math.max(w * 0.07, 40) - Math.max(w * 0.05, 36) : w,
			textTop: side ? 0 : bottom + Math.max(12, h * 0.02)
		};
	});

	const view = $derived(`${-PAD} ${-PAD} ${geometry.w + PAD * 2} ${geometry.h + PAD * 2}`);
	const frame = $derived(sheetPath(-PAD, -PAD, geometry.w + PAD * 2, geometry.h + PAD * 2));
	const sheets = $derived(
		geometry.arches
			.map((arch, i) => ({
				i,
				arch: archPath(arch),
				// the front sheet also carries a small star cut above its arch
				d:
					frame +
					archPath(arch) +
					(i === 0 ? starPath(geometry.cx, geometry.starY, geometry.starR) : ''),
				outline:
					i === 0
						? archPath({
								...arch,
								hw: arch.hw + Math.max(9, arch.hw * 0.05),
								top: arch.top - Math.max(11, arch.hw * 0.06),
								bottom: arch.bottom + Math.max(9, arch.hw * 0.05)
							})
						: ''
			}))
			.reverse()
	);
	const fills = ['#f7f2e8', '#e9dcc6', '#bcc6b0', '#83997f'];
	const edges = ['#fffdf8', '#f6ecdc', '#dde4d3', '#a9b9a3'];

	// gentle pointer parallax (desktop pointers only), smoothed with rAF
	let target = { x: 0, y: 0 };
	let current = { x: 0, y: 0 };
	let frameId = 0;
	function step() {
		current.x += (target.x - current.x) * 0.075;
		current.y += (target.y - current.y) * 0.075;
		cover?.style.setProperty('--mx', current.x.toFixed(4));
		cover?.style.setProperty('--my', current.y.toFixed(4));
		const settled =
			Math.abs(target.x - current.x) < 0.0008 && Math.abs(target.y - current.y) < 0.0008;
		frameId = settled ? 0 : requestAnimationFrame(step);
	}
	function onpointermove(event: PointerEvent) {
		if (event.pointerType !== 'mouse' || kit.reducedMotion || kit.opening) return;
		target = {
			x: (event.clientX / geometry.w - 0.5) * 2,
			y: (event.clientY / geometry.h - 0.5) * 2
		};
		if (!frameId) frameId = requestAnimationFrame(step);
	}
	function onpointerleave() {
		target = { x: 0, y: 0 };
		if (!frameId) frameId = requestAnimationFrame(step);
	}
	$effect(() => () => cancelAnimationFrame(frameId));

	const openInvitation = () => kit.open({ delay: OPEN_MS });
</script>

<section
	class="sk-cover"
	class:is-side={side}
	class:is-ready={ready}
	class:is-leaving={kit.opening}
	aria-label="Sampul undangan"
	bind:this={cover}
	bind:clientWidth={width}
	bind:clientHeight={height}
	{onpointermove}
	{onpointerleave}
	style:--ox="{geometry.cx}px"
	style:--oy="{geometry.originY}px"
>
	<div class="sk-cover__layer sk-cover__sky" style:--d="2" style:--i="4" aria-hidden="true">
		<svg
			class="sk-cover__art"
			viewBox={view}
			preserveAspectRatio="xMidYMid slice"
			focusable="false"
		>
			<defs>
				<clipPath id="{uid}-window">
					<path d={archPath(geometry.window)} />
				</clipPath>
				<linearGradient id="{uid}-dawn" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#f3eee2" />
					<stop offset="0.55" stop-color="#e7e9dc" />
					<stop offset="1" stop-color="#cdd6c4" />
				</linearGradient>
				<filter id="{uid}-lift" x="-20%" y="-20%" width="140%" height="140%">
					<feDropShadow
						dx="0"
						dy="10"
						stdDeviation="14"
						flood-color="#2b3227"
						flood-opacity="0.28"
					/>
				</filter>
				<linearGradient id="{uid}-haze" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0.45" stop-color="#2f3a33" stop-opacity="0" />
					<stop offset="1" stop-color="#2f3a33" stop-opacity="0.28" />
				</linearGradient>
			</defs>
			<path d={archPath(geometry.window)} fill="#f4f1ea" filter="url(#{uid}-lift)" />
			<g clip-path="url(#{uid}-window)">
				<rect
					x={geometry.photoBox.x}
					y={geometry.photoBox.y}
					width={geometry.photoBox.width}
					height={geometry.photoBox.height}
					fill="url(#{uid}-dawn)"
				/>
				{#if photo}
					<image
						href={photo}
						x={geometry.photoBox.x}
						y={geometry.photoBox.y}
						width={geometry.photoBox.width}
						height={geometry.photoBox.height}
						preserveAspectRatio="xMidYMid slice"
					/>
					<rect
						x={geometry.photoBox.x}
						y={geometry.photoBox.y}
						width={geometry.photoBox.width}
						height={geometry.photoBox.height}
						fill="url(#{uid}-haze)"
					/>
				{:else}
					<circle
						cx={geometry.cx + geometry.inner.hw * 0.12}
						cy={geometry.inner.top + geometry.inner.hw * 0.95}
						r={geometry.inner.hw * 0.42}
						fill="#c9a27a"
						opacity="0.35"
					/>
					<circle
						cx={geometry.cx + geometry.inner.hw * 0.28}
						cy={geometry.inner.top + geometry.inner.hw * 0.86}
						r={geometry.inner.hw * 0.38}
						fill="url(#{uid}-dawn)"
					/>
					<text
						class="sk-cover__monogram"
						x={geometry.cx}
						y={geometry.inner.bottom - (geometry.inner.bottom - geometry.inner.top) * 0.24}
						text-anchor="middle"
						font-size={geometry.inner.hw * 0.62}>{kit.initials}</text
					>
				{/if}
			</g>
		</svg>
	</div>

	{#each sheets as sheet (sheet.i)}
		<div
			class="sk-cover__layer sk-cover__sheet"
			class:is-front={sheet.i === 0}
			class:is-last={sheet.i === 3}
			style:--d={[16, 10, 6, 3][sheet.i]}
			style:--i={sheet.i}
			aria-hidden="true"
		>
			<svg class="sk-cover__art" viewBox={view} focusable="false">
				<defs>
					<linearGradient id="{uid}-paper-{sheet.i}" x1="0" y1="0" x2="0.35" y2="1">
						<stop offset="0" stop-color={edges[sheet.i]} />
						<stop offset="0.55" stop-color={fills[sheet.i]} />
						<stop offset="1" stop-color={fills[sheet.i]} />
					</linearGradient>
					<filter
						id="{uid}-depth-{sheet.i}"
						x="-5%"
						y="-5%"
						width="110%"
						height="110%"
						color-interpolation-filters="sRGB"
					>
						<feGaussianBlur in="SourceAlpha" stdDeviation={8 + sheet.i * 1.5} result="blur" />
						<feOffset in="blur" dy={7} result="soft" />
						<feFlood flood-color="#2b3227" flood-opacity="0.3" />
						<feComposite in2="soft" operator="in" result="softShadow" />
						<feGaussianBlur in="SourceAlpha" stdDeviation="1.4" result="tight" />
						<feOffset in="tight" dy="1.5" result="tightOff" />
						<feFlood flood-color="#2b3227" flood-opacity="0.32" />
						<feComposite in2="tightOff" operator="in" result="tightShadow" />
						<feTurbulence
							type="fractalNoise"
							baseFrequency="0.85"
							numOctaves="2"
							seed={sheet.i + 3}
							result="noise"
						/>
						<feColorMatrix
							in="noise"
							type="matrix"
							values="0 0 0 0 0.36  0 0 0 0 0.31  0 0 0 0 0.24  0.16 0 0 0 -0.045"
							result="grainTint"
						/>
						<feComposite in="grainTint" in2="SourceGraphic" operator="in" result="grain" />
						<feMerge>
							<feMergeNode in="softShadow" />
							<feMergeNode in="tightShadow" />
							<feMergeNode in="SourceGraphic" />
							<feMergeNode in="grain" />
						</feMerge>
					</filter>
				</defs>
				<path
					d={sheet.d}
					fill="url(#{uid}-paper-{sheet.i})"
					fill-rule="evenodd"
					filter="url(#{uid}-depth-{sheet.i})"
				/>
				<path class="sk-cover__edge" d={sheet.arch} stroke={edges[sheet.i]} />
				{#if sheet.outline}
					<path class="sk-cover__incise" d={sheet.outline} />
				{/if}
			</svg>
		</div>
	{/each}

	<div
		class="sk-cover__layer sk-cover__text"
		style:--d="16"
		style:--i="0"
		style:left="{geometry.textLeft}px"
		style:width="{geometry.textWidth}px"
		style:top="{geometry.textTop}px"
	>
		<div class="sk-cover__copy">
			<p class="sk-cover__eyebrow">
				<span class="sk-cover__walimah">Walimatul 'Ursy</span>
				<span class="sk-cover__en">The Wedding of</span>
			</p>
			<h1 class="sk-cover__names">
				<span class="sk-cover__name">{kit.groom}</span>
				<span class="sk-cover__amp">&amp;</span>
				<span class="sk-cover__name">{kit.bride}</span>
			</h1>
			<p class="sk-cover__date">
				<SakinahStar class="sk-cover__date-star" />
				<span>{kit.eventDate.date}</span>
				<SakinahStar class="sk-cover__date-star" />
			</p>
			<div class="sk-cover__guest">
				<p class="sk-cover__to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
				{#if kit.recipient}<p class="sk-cover__recipient">{kit.recipient}</p>{/if}
			</div>
			<button class="sk-cover__open" type="button" onclick={openInvitation} disabled={kit.opening}>
				<svg viewBox="0 0 20 24" aria-hidden="true" focusable="false">
					<path
						d="M2 23V11.5C2 6.6 6.2 3.4 10 1c3.8 2.4 8 5.6 8 10.5V23"
						fill="none"
						stroke="currentColor"
						stroke-width="1.4"
						stroke-linecap="round"
					/>
					<path
						d="M6.5 23v-8.2C6.5 12.6 8.3 11 10 9.8c1.7 1.2 3.5 2.8 3.5 5V23"
						fill="currentColor"
					/>
				</svg>
				<span>Buka Undangan</span>
			</button>
		</div>
	</div>
</section>

<style>
	.sk-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		overflow: hidden;
		background: #f4f1ea;
		color: #2f3a33;
		--mx: 0;
		--my: 0;
		--fly-ease: cubic-bezier(0.62, 0, 0.82, 0.28);
	}
	.sk-cover:not(.is-ready) .sk-cover__layer {
		visibility: hidden;
	}
	.sk-cover__layer {
		position: absolute;
		inset: 0;
		translate: calc(var(--mx) * var(--d) * -1px) calc(var(--my) * var(--d) * -1px);
		transform-origin: var(--ox) var(--oy);
		will-change: transform, translate;
	}
	.sk-cover__art {
		position: absolute;
		top: -72px;
		left: -72px;
		width: calc(100% + 144px);
		height: calc(100% + 144px);
		overflow: visible;
		pointer-events: none;
	}
	.sk-cover__edge {
		fill: none;
		stroke-width: 1.2;
		opacity: 0.85;
	}
	.sk-cover__incise {
		fill: none;
		stroke: #c9a27a;
		stroke-width: 0.9;
		stroke-dasharray: 1 5;
		stroke-linecap: round;
		opacity: 0.9;
	}
	.sk-cover__monogram {
		font-family: var(--sk-serif);
		font-style: italic;
		font-weight: 300;
		fill: #4a6150;
		letter-spacing: 0.02em;
	}

	/* ------------------------------------------------------------------ text block */
	.sk-cover__text {
		bottom: 0;
		right: auto;
		display: grid;
		place-items: center;
		padding: 0 1.25rem max(1.1rem, env(safe-area-inset-bottom));
		pointer-events: none;
	}
	.sk-cover__copy {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: clamp(0.35rem, 1.3vh, 0.9rem);
		max-width: 34rem;
		text-align: center;
		pointer-events: auto;
	}
	.sk-cover__eyebrow {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.1rem;
		margin: 0;
	}
	.sk-cover__walimah {
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: clamp(1rem, 2.3vh, 1.25rem);
		color: #4a6150;
	}
	.sk-cover__en {
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: #6b7a6c;
	}
	.sk-cover__names {
		margin: 0;
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(2.3rem, min(11vw, 6.4vh), 4.2rem);
		line-height: 1;
		letter-spacing: -0.015em;
		color: #2f3a33;
		text-wrap: balance;
	}
	.sk-cover__name {
		white-space: nowrap;
	}
	.sk-cover__amp {
		display: inline-block;
		margin-inline: 0.18em;
		font-style: italic;
		font-weight: 300;
		color: #b08657;
	}
	.sk-cover__date {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin: 0;
		font-size: clamp(0.8rem, 1.9vh, 0.95rem);
		font-weight: 400;
		letter-spacing: 0.08em;
		color: #3f4f43;
	}
	.sk-cover__date :global(.sk-cover__date-star) {
		flex: none;
		font-size: 0.7rem;
		color: #b08657;
	}
	.sk-cover__guest {
		display: grid;
		gap: 0.2rem;
		margin-top: clamp(0.1rem, 0.8vh, 0.5rem);
	}
	.sk-cover__to {
		margin: 0;
		font-size: 0.74rem;
		letter-spacing: 0.06em;
		color: #5c6a5e;
	}
	.sk-cover__recipient {
		margin: 0;
		font-family: var(--sk-serif);
		font-size: clamp(1.15rem, 2.8vh, 1.5rem);
		font-weight: 400;
		line-height: 1.25;
		color: #2f3a33;
		overflow-wrap: anywhere;
	}
	.sk-cover__open {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 3rem;
		margin-top: clamp(0.2rem, 1vh, 0.7rem);
		padding: 0.8rem 1.6rem 0.8rem 1.35rem;
		border: 0;
		border-radius: 999px;
		background: linear-gradient(180deg, #6a866e, #536d58);
		color: #fbf9f4;
		font: inherit;
		font-size: 0.86rem;
		font-weight: 500;
		letter-spacing: 0.12em;
		cursor: pointer;
		box-shadow:
			0 1px 0 rgb(255 255 255 / 0.25) inset,
			0 10px 24px -10px rgb(47 58 51 / 0.55),
			0 2px 6px -2px rgb(47 58 51 / 0.3);
		transition:
			transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
			box-shadow 0.35s ease,
			background 0.35s ease;
	}
	.sk-cover__open svg {
		width: 0.95rem;
		height: 1.15rem;
		color: #e9d6bb;
	}
	.sk-cover__open:hover {
		transform: translateY(-2px);
		box-shadow:
			0 1px 0 rgb(255 255 255 / 0.25) inset,
			0 16px 30px -12px rgb(47 58 51 / 0.6),
			0 2px 6px -2px rgb(47 58 51 / 0.3);
	}
	.sk-cover__open:focus-visible {
		outline: 2px solid #4a6150;
		outline-offset: 4px;
	}
	.sk-cover__open:disabled {
		cursor: default;
	}

	/* side (landscape) composition */
	.sk-cover.is-side .sk-cover__text {
		top: 0;
		padding: 2rem 0;
		place-items: center;
	}
	.sk-cover.is-side .sk-cover__copy {
		align-items: flex-start;
		text-align: left;
		max-width: 40rem;
		gap: clamp(0.6rem, 2vh, 1.3rem);
	}
	.sk-cover.is-side .sk-cover__eyebrow {
		align-items: flex-start;
	}
	.sk-cover.is-side .sk-cover__names {
		display: flex;
		flex-direction: column;
		font-size: clamp(3rem, min(6.6vw, 11vh), 7.6rem);
		line-height: 0.98;
	}
	.sk-cover.is-side .sk-cover__amp {
		margin: 0.02em 0 0.04em 0.9em;
		font-size: 0.62em;
	}
	.sk-cover.is-side .sk-cover__date {
		font-size: clamp(0.85rem, 1.15vw, 1.05rem);
	}
	.sk-cover.is-side .sk-cover__guest {
		margin-top: clamp(0.4rem, 2.5vh, 1.6rem);
		padding-left: 1rem;
		border-left: 1px solid #c9a27a;
	}
	.sk-cover.is-side .sk-cover__walimah {
		font-size: clamp(1.15rem, 1.6vw, 1.5rem);
	}

	/* ------------------------------------------------------------------ motion */
	@media (prefers-reduced-motion: no-preference) {
		.sk-cover__art {
			animation: sk-rise-in 1.5s cubic-bezier(0.2, 0.7, 0.2, 1) both;
			animation-delay: calc(0.12s + var(--i) * 0.16s);
			transform-origin: calc(var(--ox) + 72px) calc(var(--oy) + 72px);
		}
		.sk-cover__sheet.is-front .sk-cover__art {
			animation-name: sk-front-in;
		}
		.sk-cover__copy > :global(*) {
			animation: sk-copy-in 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		}
		.sk-cover__copy > :global(:nth-child(1)) {
			animation-delay: 0.85s;
		}
		.sk-cover__copy > :global(:nth-child(2)) {
			animation-delay: 0.97s;
		}
		.sk-cover__copy > :global(:nth-child(3)) {
			animation-delay: 1.09s;
		}
		.sk-cover__copy > :global(:nth-child(4)) {
			animation-delay: 1.21s;
		}
		.sk-cover__copy > :global(:nth-child(5)) {
			animation-delay: 1.33s;
		}

		/* signature: the camera flies through the arch windows */
		.sk-cover.is-leaving .sk-cover__layer {
			scale: 4.6;
			opacity: 0;
			transition:
				scale 0.86s var(--fly-ease) calc(var(--i) * 0.11s),
				opacity 0.32s ease calc(var(--i) * 0.11s + 0.5s);
		}
		/* the deepest sheet and its photo window arrive together, then dissolve into the hero */
		.sk-cover.is-leaving .sk-cover__sky,
		.sk-cover.is-leaving .sk-cover__sheet.is-last {
			scale: 1.16;
			transition:
				scale 1s cubic-bezier(0.25, 0.6, 0.3, 1) 0.3s,
				opacity 0.5s ease 0.82s;
		}
		.sk-cover.is-leaving .sk-cover__text {
			transition:
				scale 0.86s var(--fly-ease),
				opacity 0.28s ease;
		}
	}
	.sk-cover.is-leaving {
		pointer-events: none;
	}

	@keyframes sk-rise-in {
		from {
			opacity: 0;
			transform: scale(0.9);
		}
	}
	@keyframes sk-front-in {
		from {
			opacity: 0;
			transform: scale(1.04);
		}
	}
	@keyframes sk-copy-in {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
</style>
