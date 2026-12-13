<script lang="ts">
	import type { InvitationKit } from '../../kit/invitation-kit.svelte.js';
	import DecoRule from './DecoRule.svelte';
	import DecoSunburst from './DecoSunburst.svelte';
	import { dialPoint, dialTicks, nameFit, roman, stepped } from './geometry.js';

	/** Exit choreography length (ms): plaque fades, doors slide apart, the lift light floods the screen. */
	const DECO_OPEN_MS = 1400;

	let { kit, month }: { kit: InvitationKit; month: number | null } = $props();
	const uid = $props.id();

	const numerals = Array.from({ length: 12 }, (_, index) => {
		const point = dialPoint(150, 142, 98, (index + 0.5) / 12);
		return { label: roman(index + 1), ...point, value: index + 1 };
	});
	const ticks = dialTicks(150, 142, 122, 48, 4, 4, 9);
	const needle = $derived(month ? -90 + (180 * (month - 0.5)) / 12 : 0);
	const frame = stepped(3);
	const plaque = stepped(2);
</script>

<section
	class="dc"
	class:is-leaving={kit.opening}
	aria-label="Sampul undangan"
	style="--frame: {frame}; --plaque: {plaque}; --needle: {needle}deg"
>
	<div class="dc-light" aria-hidden="true">
		<div class="dc-light-burst"><DecoSunburst count={56} /></div>
	</div>

	{#each ['l', 'r'] as side (side)}
		<div class="dc-door dc-door-{side}" aria-hidden="true">
			<span class="dc-frame"><span class="dc-frame-in"></span></span>
			<span class="dc-edge"></span>
			<svg class="dc-panel" viewBox="0 0 200 520" focusable="false">
				<g fill="none" stroke="#c9a24a">
					<path
						d="M10 512V124H28V96H46V68H64V40H136V68H154V96H172V124H190V512Z"
						stroke-width="1.6"
					/>
					<path
						d="M22 500V136H40V108H58V80H76V52H124V80H142V108H160V136H178V500Z"
						stroke-width="0.8"
						opacity="0.7"
					/>
					<path d="M52 230A48 48 0 0 1 148 230" stroke-width="1.2" />
					<path d="M66 230A34 34 0 0 1 134 230" stroke-width="0.8" />
					<path d="M80 230A20 20 0 0 1 120 230" stroke-width="0.8" />
					<path
						d="M100 230V182M100 230 66 196M100 230 134 196M100 230 56 212M100 230 144 212M100 230 82 185M100 230 118 185"
						stroke-width="0.6"
						opacity="0.8"
					/>
					<path d="M40 230H160M48 238H152" stroke-width="1" />
					<path d="M84 250V430M100 250V448M116 250V430" stroke-width="0.8" opacity="0.75" />
					<path
						d="M40 470 70 452 100 470 130 452 160 470M40 484 70 466 100 484 130 466 160 484"
						stroke-width="1"
					/>
				</g>
				<path d="M100 438 108 448 100 458 92 448Z" fill="#c9a24a" />
				<path d="M100 60 106 68 100 76 94 68Z" fill="#2e5e55" stroke="#c9a24a" />
				<circle cx="100" cy="300" r="7" fill="#0d0d0d" stroke="#c9a24a" />
				<circle cx="100" cy="300" r="3" fill="#2e5e55" />
			</svg>
			<svg class="dc-chevrons" preserveAspectRatio="none" focusable="false">
				<defs>
					<pattern
						id="{uid}-chev-{side}"
						width="28"
						height="22"
						patternUnits="userSpaceOnUse"
						x={side === 'l' ? 0 : 14}
					>
						<path
							d="M0 16 14 4 28 16M0 22 14 10 28 22"
							fill="none"
							stroke="#c9a24a"
							stroke-width="1"
						/>
					</pattern>
				</defs>
				<rect width="100%" height="100%" fill="url(#{uid}-chev-{side})" />
			</svg>
		</div>
	{/each}
	<div class="dc-gleam" aria-hidden="true"></div>

	<div class="dc-transom" aria-hidden="true">
		<span class="dc-streams dc-streams-l"></span>
		<span class="dc-streams dc-streams-r"></span>
		<svg class="dc-dial" viewBox="0 0 300 160" focusable="false">
			<defs>
				<linearGradient id="{uid}-gold" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stop-color="#8c6a2a" />
					<stop offset="0.35" stop-color="#f3dfa0" />
					<stop offset="0.6" stop-color="#b48a35" />
					<stop offset="1" stop-color="#e9cf85" />
				</linearGradient>
			</defs>
			<path class="dc-dial-plate" d="M14 150V142A136 136 0 0 1 286 142V150Z" />
			<path
				d="M14 142A136 136 0 0 1 286 142"
				fill="none"
				stroke="url(#{uid}-gold)"
				stroke-width="2.2"
			/>
			<path d="M28 142A122 122 0 0 1 272 142" fill="none" stroke="#c9a24a" stroke-width="0.8" />
			<path d={ticks} stroke="#c9a24a" stroke-width="0.9" />
			{#each numerals as numeral (numeral.value)}
				<text
					x={numeral.x}
					y={numeral.y}
					class="dc-numeral"
					class:is-current={numeral.value === month}
					text-anchor="middle"
					dominant-baseline="central">{numeral.label}</text
				>
			{/each}
			<g class="dc-needle">
				<path d="M150 34 154.5 136H145.5Z" fill="url(#{uid}-gold)" />
				<path d="M150 46 151.6 130H148.4Z" fill="#0d0d0d" opacity="0.35" />
			</g>
			<circle cx="150" cy="142" r="12" fill="#0d0d0d" stroke="url(#{uid}-gold)" stroke-width="2" />
			<circle cx="150" cy="142" r="4" fill="#2e5e55" stroke="#c9a24a" stroke-width="1" />
			<path d="M0 150H300M22 156H278" stroke="url(#{uid}-gold)" stroke-width="1.4" />
		</svg>
	</div>

	<div class="dc-stage">
		<div class="dc-emblem" aria-hidden="true">
			{#each ['l', 'r'] as side (side)}
				<div class="dc-half dc-half-{side}">
					<div class="dc-seal">
						<div class="dc-seal-burst"><DecoSunburst count={44} /></div>
						<svg class="dc-medal" viewBox="-100 -100 200 200" focusable="false">
							<defs>
								<linearGradient id="{uid}-medal-{side}" x1="0" y1="0" x2="1" y2="1">
									<stop offset="0" stop-color="#8c6a2a" />
									<stop offset="0.4" stop-color="#f3dfa0" />
									<stop offset="0.65" stop-color="#b48a35" />
									<stop offset="1" stop-color="#e9cf85" />
								</linearGradient>
							</defs>
							<circle r="96" fill="#0d0d0d" stroke="url(#{uid}-medal-{side})" stroke-width="4" />
							<circle r="86" fill="none" stroke="#c9a24a" stroke-width="1" />
							<path
								d="M0 -78 20 -72 38 -60 60 -38 72 -20 78 0 72 20 60 38 38 60 20 72 0 78 -20 72 -38 60 -60 38 -72 20 -78 0 -72 -20 -60 -38 -38 -60 -20 -72Z"
								fill="#13221f"
								stroke="#c9a24a"
								stroke-width="1"
							/>
							<path d="M0 -70V70" stroke="url(#{uid}-medal-{side})" stroke-width="1.4" />
							<path d="M0 -12 8 0 0 12 -8 0Z" fill="url(#{uid}-medal-{side})" />
							<text
								x="-34"
								y="4"
								class="dc-initial"
								fill="url(#{uid}-medal-{side})"
								text-anchor="middle"
								dominant-baseline="central">{kit.groom.charAt(0)}</text
							>
							<text
								x="34"
								y="4"
								class="dc-initial"
								fill="url(#{uid}-medal-{side})"
								text-anchor="middle"
								dominant-baseline="central">{kit.bride.charAt(0)}</text
							>
						</svg>
					</div>
				</div>
			{/each}
		</div>

		<div class="dc-plaque">
			<div class="dc-plaque-in">
				<p class="dc-eyebrow">The Wedding of</p>
				<h1 class="dc-names">
					<span class="dc-name" style={nameFit(kit.groom)}>{kit.groom}</span>
					<span class="dc-amp">&amp;</span>
					<span class="dc-name" style={nameFit(kit.bride)}>{kit.bride}</span>
				</h1>
				<DecoRule className="dc-rule" />
				<p class="dc-date">{kit.eventDate.date}</p>
				<p class="dc-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
				{#if kit.recipient}<p class="dc-recipient">{kit.recipient}</p>{/if}
				<button
					type="button"
					class="dc-open"
					onclick={() => kit.open({ delay: DECO_OPEN_MS })}
					disabled={kit.opening}
				>
					<svg viewBox="0 0 28 16" aria-hidden="true" focusable="false">
						<path d="M10 2 3 8 10 14ZM18 2 25 8 18 14Z" fill="currentColor" />
						<path d="M14 1V15" stroke="currentColor" stroke-width="1.4" />
					</svg>
					<span>Buka Undangan</span>
				</button>
			</div>
		</div>
	</div>
</section>

<style>
	.dc {
		--gold: #c9a24a;
		--gold-hi: #f3dfa0;
		--leaf: linear-gradient(
			115deg,
			#8c6a2a 0%,
			#e9cf85 28%,
			#b48a35 50%,
			#f6e3a6 72%,
			#9c7630 100%
		);
		--ease-door: cubic-bezier(0.76, 0, 0.22, 1);
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--transom: clamp(84px, 12.5svh, 150px);
		--dial: min(84vw, 22rem, 34svh);
		--step: clamp(7px, 1.4vmin, 12px);
		position: fixed;
		inset: 0;
		z-index: 60;
		display: grid;
		grid-template-rows: var(--transom) minmax(0, 1fr);
		height: 100svh;
		height: 100dvh;
		overflow: hidden;
		background: #050505;
		color: #f1e9d6;
		isolation: isolate;
	}

	/* ------------------------------------------------------------ light behind the doors */
	.dc-light {
		position: absolute;
		inset: var(--transom) 0 0;
		z-index: 0;
		overflow: hidden;
		background:
			radial-gradient(ellipse 40% 45% at 50% 32%, rgb(246 227 166 / 0.55), transparent 70%),
			radial-gradient(ellipse 90% 80% at 50% 32%, #3d2f12, #0d0d0d 75%);
		opacity: 0;
	}
	.dc-light-burst {
		position: absolute;
		left: 50%;
		top: 32%;
		width: max(150vmax, 1000px);
		aspect-ratio: 1;
		translate: -50% -50%;
		opacity: 0.6;
		transform: scale(0.7);
	}

	/* ------------------------------------------------------------ doors */
	.dc-door {
		position: absolute;
		top: var(--transom);
		bottom: 0;
		z-index: 1;
		width: 50%;
		overflow: hidden;
		background:
			linear-gradient(
				180deg,
				rgb(0 0 0 / 0.55),
				transparent 30%,
				transparent 70%,
				rgb(0 0 0 / 0.6)
			),
			repeating-linear-gradient(
				90deg,
				rgb(201 162 74 / 0.11) 0 1px,
				transparent 1px 11px,
				rgb(201 162 74 / 0.05) 11px 12px,
				transparent 12px 22px
			),
			#0d0d0d;
		will-change: transform;
		animation: dc-door-in 1.2s var(--ease-out) backwards;
	}
	.dc-door-l {
		left: 0;
	}
	.dc-door-r {
		right: 0;
	}
	.dc-frame {
		position: absolute;
		inset: clamp(10px, 2.2vmin, 22px);
		background: var(--leaf);
		clip-path: var(--frame);
		opacity: 0.85;
	}
	.dc-door-l .dc-frame {
		right: clamp(14px, 2.6vmin, 26px);
	}
	.dc-door-r .dc-frame {
		left: clamp(14px, 2.6vmin, 26px);
	}
	.dc-frame-in {
		position: absolute;
		inset: 1px;
		clip-path: var(--frame);
		background:
			radial-gradient(ellipse 120% 50% at 50% 50%, rgb(46 94 85 / 0.16), transparent 70%),
			repeating-linear-gradient(90deg, rgb(201 162 74 / 0.09) 0 1px, transparent 1px 9px), #0b0b0a;
	}
	.dc-frame-in::after {
		content: '';
		position: absolute;
		inset: clamp(6px, 1.2vmin, 10px);
		clip-path: var(--frame);
		border: 1px solid rgb(201 162 74 / 0.4);
	}
	.dc-panel {
		display: none;
		position: absolute;
		top: 50%;
		width: min(calc(50vw - 17rem - 5rem), 15rem, calc((100% - 4rem) * 0.36));
		height: auto;
		max-height: 74%;
		translate: -50% -46%;
		opacity: 0.85;
	}
	.dc-door-l .dc-panel {
		left: calc((50vw - 17rem) / 2);
	}
	.dc-door-r .dc-panel {
		left: calc(17rem + (50vw - 17rem) / 2);
		transform: scaleX(-1);
	}
	@media (min-width: 900px) {
		.dc-panel {
			display: block;
		}
		.dc .dc-seal-burst {
			inset: -130%;
		}
		.dc .dc-chevrons {
			display: none;
		}
	}
	.dc-edge {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 4px;
		background: linear-gradient(180deg, #8c6a2a, #f3dfa0 40%, #b48a35 70%, #8c6a2a);
	}
	.dc-door-l .dc-edge {
		right: 0;
	}
	.dc-door-r .dc-edge {
		left: 0;
	}
	.dc-chevrons {
		position: absolute;
		left: clamp(10px, 2.2vmin, 22px);
		right: clamp(10px, 2.2vmin, 22px);
		bottom: clamp(18px, 4vmin, 40px);
		width: auto;
		height: clamp(44px, 8vmin, 88px);
		opacity: 0.55;
	}
	.dc-gleam {
		position: absolute;
		inset: var(--transom) 0 0;
		z-index: 2;
		pointer-events: none;
		background: linear-gradient(
			105deg,
			transparent 35%,
			rgb(246 227 166 / 0.16) 45%,
			rgb(255 248 225 / 0.3) 50%,
			rgb(246 227 166 / 0.16) 55%,
			transparent 65%
		);
		transform: translate3d(-110%, 0, 0);
		animation: dc-gleam 2.2s 0.7s var(--ease-door) both;
	}

	/* ------------------------------------------------------------ transom + dial */
	.dc-transom {
		position: relative;
		z-index: 4;
		display: grid;
		place-items: end center;
		background: linear-gradient(180deg, #0d0d0d, #14120e), #0d0d0d;
		box-shadow:
			0 1px 0 #c9a24a,
			0 5px 0 #0d0d0d,
			0 6px 0 rgb(201 162 74 / 0.55);
		animation: dc-transom-in 1s var(--ease-out) backwards;
	}
	.dc-dial {
		position: absolute;
		top: 8px;
		left: 50%;
		width: var(--dial);
		height: auto;
		translate: -50% 0;
		overflow: visible;
	}
	.dc-dial-plate {
		fill: #0a0a09;
	}
	.dc-numeral {
		font-family: 'Deco Limelight', 'Limelight', serif;
		font-size: 12px;
		fill: #b8a57d;
	}
	.dc-numeral.is-current {
		fill: #f3dfa0;
	}
	.dc-needle {
		transform-box: view-box;
		transform-origin: 150px 142px;
		transform: rotate(var(--needle));
		animation: dc-needle 2.2s 0.5s cubic-bezier(0.3, 1.25, 0.4, 1) backwards;
	}
	.dc-streams {
		position: absolute;
		top: 50%;
		width: calc(50% - var(--dial) / 2 - 0.75rem);
		height: 13px;
		background:
			linear-gradient(#c9a24a, #c9a24a) 0 0 / 100% 1px no-repeat,
			linear-gradient(#c9a24a, #c9a24a) 0 6px / 100% 1px no-repeat,
			linear-gradient(#c9a24a, #c9a24a) 0 12px / 100% 1px no-repeat;
		opacity: 0.65;
	}
	.dc-streams-l {
		left: 0;
		-webkit-mask-image: linear-gradient(90deg, transparent, #000 40%);
		mask-image: linear-gradient(90deg, transparent, #000 40%);
	}
	.dc-streams-r {
		right: 0;
		-webkit-mask-image: linear-gradient(270deg, transparent, #000 40%);
		mask-image: linear-gradient(270deg, transparent, #000 40%);
	}

	/* ------------------------------------------------------------ stage: emblem + plaque */
	.dc-stage {
		position: relative;
		z-index: 3;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		min-height: 0;
		padding: calc(var(--dial) * 0.534 + 8px - var(--transom) + clamp(0.5rem, 2svh, 1.5rem))
			clamp(1rem, 5vw, 2rem) clamp(1rem, 4svh, 3rem);
	}
	.dc-emblem {
		position: relative;
		min-height: 6rem;
		container-type: size;
	}
	.dc-half {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
		will-change: transform;
	}
	.dc-half-l {
		left: 0;
		clip-path: inset(-100vh 0 -100vh -100vw);
	}
	.dc-half-r {
		right: 0;
		clip-path: inset(-100vh -100vw -100vh 0);
	}
	.dc-seal {
		--m: min(78cqh, 200px, 42vw);
		position: absolute;
		top: 50%;
		width: var(--m);
		aspect-ratio: 1;
		translate: -50% -50%;
	}
	.dc-half-l .dc-seal {
		left: 100%;
	}
	.dc-half-r .dc-seal {
		left: 0;
	}
	.dc-seal-burst {
		position: absolute;
		inset: -95%;
		opacity: 0.75;
		animation: dc-burst-in 1.8s 0.2s var(--ease-out) backwards;
	}
	.dc-medal {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		filter: drop-shadow(0 10px 24px rgb(0 0 0 / 0.6));
		animation: dc-medal-in 1.3s 0.35s var(--ease-out) backwards;
	}
	.dc-initial {
		font-family: 'Deco Limelight', 'Limelight', serif;
		font-size: 64px;
	}

	.dc-plaque {
		position: relative;
		justify-self: center;
		width: min(100%, 34rem);
		padding: 1px;
		background: var(--leaf);
		clip-path: var(--plaque);
		transition:
			opacity 0.4s ease,
			transform 0.45s var(--ease-door);
		animation: dc-rise 1.1s 0.45s var(--ease-out) backwards;
	}
	.dc-plaque-in {
		position: relative;
		display: grid;
		justify-items: center;
		gap: clamp(0.35rem, 1.2svh, 0.8rem);
		padding: clamp(1.1rem, 3.2svh, 2.2rem) clamp(1rem, 5vw, 2.5rem) clamp(1.2rem, 3.4svh, 2.3rem);
		clip-path: var(--plaque);
		background:
			radial-gradient(ellipse 80% 70% at 50% 0%, rgb(46 94 85 / 0.28), transparent 70%),
			rgb(8 8 7 / 0.94);
		text-align: center;
	}
	.dc-plaque-in::before {
		content: '';
		position: absolute;
		inset: 6px;
		clip-path: var(--plaque);
		border: 1px solid rgb(201 162 74 / 0.35);
		pointer-events: none;
	}
	.dc-plaque-in > :global(*) {
		position: relative;
	}
	.dc-eyebrow {
		margin: 0;
		font-family: 'Deco Josefin', 'Josefin Sans', sans-serif;
		font-size: clamp(0.66rem, 1.8vw, 0.78rem);
		font-weight: 600;
		letter-spacing: 0.42em;
		text-transform: uppercase;
		color: #d8bd77;
		padding-left: 0.42em;
	}
	.dc-names {
		display: grid;
		justify-items: center;
		margin: 0;
		font-family: 'Deco Poiret', 'Poiret One', sans-serif;
		font-weight: 400;
		line-height: 0.98;
		color: #f6e9c4;
	}
	.dc-name {
		display: block;
		max-width: 100%;
		font-size: min(
			clamp(2.5rem, 10.5vw, 4.4rem),
			calc((min(100vw, 34rem) - 4rem) / (var(--len) * 0.9))
		);
		letter-spacing: 0.08em;
		padding-left: 0.08em;
		text-transform: uppercase;
		overflow-wrap: anywhere;
		background: linear-gradient(180deg, #fff3cf 10%, #e2c27a 55%, #b8913c 100%);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}
	.dc-amp {
		font-family: 'Deco Italiana', 'Italiana', serif;
		font-size: clamp(1.5rem, 5vw, 2.2rem);
		line-height: 1.1;
		color: #c9a24a;
	}
	.dc-plaque-in :global(.dc-rule) {
		width: min(70%, 12rem);
		color: #c9a24a;
	}
	.dc-date {
		margin: 0;
		font-family: 'Deco Josefin', 'Josefin Sans', sans-serif;
		font-size: clamp(0.82rem, 2.4vw, 0.98rem);
		font-weight: 600;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: #f1e9d6;
	}
	.dc-to {
		margin: 0.3rem 0 0;
		font-family: 'Deco Josefin', 'Josefin Sans', sans-serif;
		font-size: clamp(0.74rem, 2.1vw, 0.86rem);
		letter-spacing: 0.06em;
		color: #bdb39c;
	}
	.dc-recipient {
		margin: 0;
		max-width: 100%;
		font-family: 'Deco Italiana', 'Italiana', serif;
		font-size: clamp(1.35rem, 4.6vw, 1.75rem);
		line-height: 1.15;
		color: #f6e9c4;
		overflow-wrap: anywhere;
	}
	.dc-open {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		margin-top: clamp(0.35rem, 1.4svh, 0.9rem);
		min-height: 3.1rem;
		padding: 0.85rem 1.7rem 0.75rem;
		border: 0;
		background: var(--leaf);
		background-size: 220% 100%;
		background-position: 0% 0;
		color: #0d0d0d;
		font-family: 'Deco Josefin', 'Josefin Sans', sans-serif;
		font-size: 0.8rem;
		font-weight: 700;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		cursor: pointer;
		clip-path: polygon(
			10px 0,
			calc(100% - 10px) 0,
			100% 50%,
			calc(100% - 10px) 100%,
			10px 100%,
			0 50%
		);
		transition:
			background-position 0.8s var(--ease-out),
			transform 0.3s var(--ease-out);
	}
	.dc-open svg {
		width: 1.5rem;
		height: auto;
		margin-top: -0.1rem;
	}
	.dc-open:hover {
		background-position: 100% 0;
	}
	.dc-open:active {
		transform: scale(0.97);
	}
	.dc-open:focus-visible {
		outline: 2px solid #0d0d0d;
		outline-offset: -7px;
	}
	.dc-open:disabled {
		cursor: default;
	}

	/* ------------------------------------------------------------ opening */
	.dc.is-leaving {
		animation: dc-out 0.32s 1.08s ease forwards;
	}
	.dc.is-leaving .dc-plaque {
		opacity: 0;
		transform: translateY(14px) scale(0.98);
	}
	.dc.is-leaving .dc-door,
	.dc.is-leaving .dc-half {
		transition: transform 1s 0.22s var(--ease-door);
	}
	.dc.is-leaving .dc-door-l,
	.dc.is-leaving .dc-half-l {
		transform: translate3d(-50vw, 0, 0);
	}
	.dc.is-leaving .dc-door-r,
	.dc.is-leaving .dc-half-r {
		transform: translate3d(50vw, 0, 0);
	}
	.dc.is-leaving .dc-gleam {
		animation: dc-gleam 0.9s var(--ease-door) both;
	}
	.dc.is-leaving .dc-light {
		opacity: 1;
		transition: opacity 0.8s 0.25s ease;
	}
	.dc.is-leaving .dc-light-burst {
		transform: scale(1.08) rotate(8deg);
		transition: transform 1.4s 0.2s var(--ease-out);
	}
	.dc.is-leaving .dc-transom {
		transform: translate3d(0, calc(-100% - var(--dial) * 0.6), 0);
		transition: transform 0.5s 0.8s var(--ease-door);
	}

	@keyframes dc-out {
		to {
			opacity: 0;
		}
	}
	@keyframes dc-door-in {
		from {
			opacity: 0;
		}
	}
	@keyframes dc-transom-in {
		from {
			transform: translate3d(0, -100%, 0);
		}
	}
	@keyframes dc-needle {
		from {
			transform: rotate(-90deg);
		}
	}
	@keyframes dc-gleam {
		from {
			transform: translate3d(-110%, 0, 0);
		}
		to {
			transform: translate3d(110%, 0, 0);
		}
	}
	@keyframes dc-burst-in {
		from {
			opacity: 0;
			transform: scale(0.6) rotate(-20deg);
		}
	}
	@keyframes dc-medal-in {
		from {
			opacity: 0;
			transform: scale(0.85);
		}
	}
	@keyframes dc-rise {
		from {
			opacity: 0;
			transform: translateY(22px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.dc,
		.dc *,
		.dc :global(*) {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
