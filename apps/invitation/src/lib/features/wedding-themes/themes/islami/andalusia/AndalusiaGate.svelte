<script lang="ts">
	import type { Snippet } from 'svelte';
	import {
		INK,
		KHATAM,
		horseshoeArc,
		horseshoeLeaf,
		horseshoeOpening,
		lobed,
		springing,
		star,
		voussoirs,
		type Horseshoe
	} from './geometry.js';

	type Props = {
		/** True while the doors swing open and the camera pushes into the courtyard. */
		leaving: boolean;
		/**
		 * Cover text. `plaque` = hung in front of the doors (phones, tablets, short screens);
		 * `wings` = the wall either side of the gate is wide enough to carry the text (desktop).
		 */
		children: Snippet<[layout: 'plaque' | 'wings']>;
	};

	let { leaving, children }: Props = $props();
	const uid = $props.id();

	let boxW = $state(0);
	let boxH = $state(0);

	const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
	const n = (value: number) => Math.round(value * 100) / 100;
	const DEG = Math.PI / 180;

	/** The whole portal is laid out in real pixels of the available box, so it fits any viewport exactly. */
	const g = $derived.by(() => {
		const W = boxW || 390;
		const H = boxH || 780;
		const portrait = W / H < 0.75;
		const gw = Math.min(W, H * (portrait ? 0.62 : 0.6));
		const x0 = (W - gw) / 2;
		const band = clamp(gw * 0.042, 10, 24);
		const margin = gw * 0.036;
		const R = gw / 2 - band - margin;
		const r = R / 1.24;
		const arch: Horseshoe = { cx: gw / 2, cy: band + margin * 1.7 + R, r, R, alpha: 27 * DEG };
		const inner = springing(arch);
		const outer = springing(arch, R);
		const step = clamp(H * 0.028, 10, 24);
		const sill = H - step;
		const alfizBottom = outer.y + band * 0.9;
		const dado = clamp(H * 0.13, 54, 124);
		const column = clamp(gw * 0.024, 6, 13);
		const top = arch.cy - r;
		const frame = clamp(r * 0.085, 8, 18);
		const lattice = clamp(r * 0.15, 16, 28);
		return {
			W,
			H,
			gw,
			x0,
			band,
			arch,
			inner,
			outer,
			sill,
			step,
			alfizBottom,
			dado,
			column,
			top,
			frame,
			lattice,
			doorH: sill - top,
			wings: W - gw >= 520
		};
	});

	const stones = $derived(voussoirs(g.arch, g.gw < 420 ? 17 : 21));
	const opening = $derived(horseshoeOpening(g.arch, g.sill));
	/** Same opening in the local coordinates of the door/glow box (origin = opening's top-left). */
	const localArch = $derived({ ...g.arch, cx: g.arch.r, cy: g.arch.r });
	const localOpening = $derived(horseshoeOpening(localArch, g.doorH));
	const spandrel = $derived(
		`M${n(g.band)} ${n(g.band)}H${n(g.gw - g.band)}V${n(g.alfizBottom)}H${n(g.band)}Z` +
			horseshoeOpening(g.arch, g.alfizBottom, g.arch.R + 1)
	);
	const alfiz = $derived(
		`M0 0H${n(g.gw)}V${n(g.alfizBottom)}H${n(g.gw - g.band)}V${n(g.band)}H${n(g.band)}V${n(g.alfizBottom)}H0Z`
	);

	// Courtyard seen through the gate: far pavilion, long reflecting pool flanked by myrtle hedges, fountain.
	const court = $derived.by(() => {
		const { cx, r } = g.arch;
		const horizon = g.inner.y + (g.sill - g.inner.y) * 0.3;
		const poolTop = r * 0.16;
		const pavW = r * 1.05;
		const bays = 5;
		const bay = pavW / bays;
		const pavH = r * 0.36;
		const arches = Array.from({ length: bays }, (_, i) => {
			const a: Horseshoe = {
				cx: cx - pavW / 2 + bay * (i + 0.5),
				cy: horizon - pavH * 0.55,
				r: bay * 0.34,
				R: bay * 0.4,
				alpha: 22 * DEG
			};
			return horseshoeOpening(a, horizon);
		});
		const basinY = g.sill - (g.sill - horizon) * 0.2;
		return {
			horizon,
			pool: `M${n(cx - poolTop)} ${n(horizon)}L${n(cx + poolTop)} ${n(horizon)}L${n(cx + r * 0.78)} ${n(g.sill)}L${n(cx - r * 0.78)} ${n(g.sill)}Z`,
			hedges: [-1, 1].map(
				(s) =>
					`M${n(cx + s * poolTop * 1.25)} ${n(horizon)}L${n(cx + s * poolTop * 1.7)} ${n(horizon)}L${n(cx + s * r * 1.3)} ${n(g.sill)}L${n(cx + s * r * 0.9)} ${n(g.sill)}Z`
			),
			pavilion: { x: cx - pavW / 2 - bay * 0.2, y: horizon - pavH, w: pavW + bay * 0.4, h: pavH },
			arches,
			basin: { x: cx, y: basinY, rx: r * 0.2, ry: r * 0.06 },
			jet: `M${n(cx)} ${n(basinY)}C${n(cx)} ${n(basinY - r * 0.3)} ${n(cx)} ${n(basinY - r * 0.3)} ${n(cx)} ${n(basinY - r * 0.34)}`
		};
	});

	const studs = $derived.by(() => {
		const list: number[] = [];
		const gap = clamp(g.doorH / 22, 16, 30);
		for (let y = g.inner.y + gap; y < g.sill - gap * 0.6; y += gap) list.push(n(y));
		return list;
	});

	/** Blind arcade on the flanking wall (desktop), standing on the zellige dado. */
	const wallBase = $derived(g.sill - g.dado - 14);
	const wallArch = $derived.by((): Horseshoe => {
		const height = Math.min(250, wallBase * 0.55);
		return { cx: 60, cy: wallBase - height + 42, r: 34, R: 42, alpha: 24 * DEG };
	});
	const t = $derived(g.dado * 0.5);
	const hh = $derived(t / 4);
	const hb = $derived(g.band / 2);

	const rails = $derived([g.inner.y - g.frame * 0.3, g.inner.y + (g.sill - g.inner.y) * 0.56]);
</script>

{#snippet leaf(side: -1 | 1)}
	{@const { cx, r } = g.arch}
	{@const x = side < 0 ? cx - r : cx}
	{@const panel = { ...g.arch, r: r - g.frame }}
	{@const h = g.lattice / 4}
	{@const id = `${uid}-${side < 0 ? 'l' : 'r'}`}
	<svg
		viewBox="{n(x)} {n(g.top)} {n(r)} {n(g.doorH)}"
		width="100%"
		height="100%"
		preserveAspectRatio="none"
		aria-hidden="true"
		focusable="false"
	>
		<defs>
			<clipPath id="{id}-leaf"><path d={horseshoeLeaf(g.arch, g.sill, side)} /></clipPath>
			<clipPath id="{id}-panel"><path d={horseshoeOpening(panel, g.sill - g.frame)} /></clipPath>
			<pattern
				id="{id}-holes"
				width={g.lattice}
				height={g.lattice}
				patternUnits="userSpaceOnUse"
				patternTransform="translate({n(cx)} {n(g.inner.y)})"
			>
				<rect width={g.lattice} height={g.lattice} fill="#fff" />
				{#each [[0, 0], [g.lattice, 0], [0, g.lattice], [g.lattice, g.lattice], [g.lattice / 2, g.lattice / 2]] as [sx, sy], index (index)}
					<path d={star(sx, sy, h * 1.08, h * 1.08 * KHATAM)} fill="#000" />
				{/each}
				<path d={star(g.lattice / 2, 0, h * 0.42, h * 0.2, 4)} fill="#000" />
				<path d={star(0, g.lattice / 2, h * 0.42, h * 0.2, 4)} fill="#000" />
			</pattern>
			<mask
				id="{id}-mask"
				maskUnits="userSpaceOnUse"
				x={x - 2}
				y={g.top - 2}
				width={r + 4}
				height={g.doorH + 4}
			>
				<rect x={x - 2} y={g.top - 2} width={r + 4} height={g.doorH + 4} fill="#fff" />
				<g clip-path="url(#{id}-panel)">
					<rect
						x={side < 0 ? x : cx + g.frame * 0.55}
						y={g.top}
						width={r - g.frame * 0.55}
						height={g.doorH}
						fill="url(#{id}-holes)"
					/>
				</g>
				{#each rails as y (y)}
					<rect {x} {y} width={r} height={g.frame * 0.6} fill="#fff" />
				{/each}
			</mask>
			<linearGradient
				id="{id}-wood"
				x1={side < 0 ? '0' : '1'}
				y1="0"
				x2={side < 0 ? '1' : '0'}
				y2="0"
			>
				<stop offset="0" stop-color="#0B3F35" />
				<stop offset="0.8" stop-color="#0E4C40" />
				<stop offset="1" stop-color="#125849" />
			</linearGradient>
		</defs>
		<g clip-path="url(#{id}-leaf)">
			<rect
				{x}
				y={g.top}
				width={r}
				height={g.doorH}
				fill="url(#{id}-wood)"
				mask="url(#{id}-mask)"
			/>
			<path
				d={horseshoeArc(panel, panel.r)}
				fill="none"
				stroke={INK.saffron}
				stroke-opacity="0.75"
				stroke-width="1"
			/>
			{#each rails as y (y)}
				<rect {x} {y} width={r} height="0.8" fill={INK.saffron} opacity="0.55" />
				<rect
					{x}
					y={y + g.frame * 0.6 - 0.8}
					width={r}
					height="0.8"
					fill={INK.saffron}
					opacity="0.4"
				/>
			{/each}
			<!-- brass studs along the hinge stile and the meeting stile -->
			{#each studs as y (y)}
				<circle
					cx={side < 0 ? cx - g.inner.half + g.frame * 0.45 : cx + g.inner.half - g.frame * 0.45}
					cy={y}
					r={Math.max(1.4, g.frame * 0.16)}
					fill={INK.saffron}
				/>
				<circle
					cx={cx + side * g.frame * 0.3}
					cy={y}
					r={Math.max(1.4, g.frame * 0.16)}
					fill={INK.saffron}
				/>
			{/each}
			<rect
				x={side < 0 ? cx - 1.2 : cx}
				y={g.top}
				width="1.2"
				height={g.doorH}
				fill={INK.saffron}
				opacity="0.8"
			/>
		</g>
		<path d={horseshoeLeaf(g.arch, g.sill, side)} fill="none" stroke="#062A24" stroke-width="1.5" />
	</svg>
{/snippet}

<div
	class="an-gate"
	class:is-ready={boxW > 0}
	class:is-leaving={leaving}
	bind:clientWidth={boxW}
	bind:clientHeight={boxH}
	style:--ox="{n(g.x0 + g.arch.cx)}px"
	style:--oy="{n((g.top + g.sill) / 2)}px"
>
	<!-- flanking wall: blind arcade, zellige dado, floor -->
	<svg class="an-gate-wall" width="100%" height="100%" aria-hidden="true" focusable="false">
		<defs>
			<pattern
				id="{uid}-arcade"
				width="120"
				height={g.sill - g.dado}
				patternUnits="userSpaceOnUse"
				patternTransform="translate({n(g.x0 % 120)} 0)"
			>
				<path
					d={horseshoeOpening(wallArch, wallBase, wallArch.R)}
					fill={INK.shade}
					stroke={INK.brick}
					stroke-opacity="0.25"
				/>
				<path d={horseshoeOpening(wallArch, wallBase)} fill="#E4D3B5" />
				<path d={horseshoeOpening(wallArch, wallBase)} fill="url(#{uid}-sebka)" opacity="0.9" />
				<rect x="0" y={wallBase} width="120" height="14" fill={INK.shade} />
			</pattern>
			<pattern id="{uid}-sebka" width="18" height="26" patternUnits="userSpaceOnUse">
				<path
					d="M0 13 L9 0 L18 13 L9 26Z"
					fill="none"
					stroke={INK.emerald}
					stroke-opacity="0.45"
					stroke-width="0.9"
				/>
				<circle cx="9" cy="13" r="1.3" fill={INK.terracotta} fill-opacity="0.6" />
			</pattern>
			<pattern
				id="{uid}-dado"
				width={g.dado * 0.5}
				height={g.dado * 0.5}
				patternUnits="userSpaceOnUse"
				patternTransform="translate({n(g.x0 + g.gw / 2)} {n(g.sill - g.dado)})"
			>
				<rect width={t} height={t} fill={INK.terracotta} />
				{#each [[0, 0, INK.emerald], [t, 0, INK.emerald], [0, t, INK.emerald], [t, t, INK.emerald], [t / 2, t / 2, INK.cobalt]] as [sx, sy, fill], index (index)}
					<path
						d={star(Number(sx), Number(sy), hh * Math.SQRT2, hh * Math.SQRT2 * KHATAM)}
						fill={String(fill)}
						stroke={INK.cream}
						stroke-width={hh * 0.14}
					/>
					<path
						d={star(Number(sx), Number(sy), hh * 0.6, hh * 0.6 * KHATAM, 8, Math.PI / 8)}
						fill={INK.saffron}
					/>
				{/each}
			</pattern>
			<linearGradient id="{uid}-floor" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="#D9C7A6" />
				<stop offset="1" stop-color="#CDB892" />
			</linearGradient>
		</defs>
		{#if g.x0 >= 110}<rect width="100%" height={g.sill - g.dado} fill="url(#{uid}-arcade)" />{/if}
		<rect y={g.sill - g.dado} width="100%" height={g.dado} fill="url(#{uid}-dado)" />
		<rect y={g.sill - g.dado - 3} width="100%" height="3" fill={INK.emerald} />
		<rect y={g.sill - 2} width="100%" height="2" fill={INK.deep} />
		<rect y={g.sill} width="100%" height={g.step} fill="url(#{uid}-floor)" />
	</svg>

	<div class="an-gate-portal" style:left="{n(g.x0)}px" style:width="{n(g.gw)}px">
		<svg
			class="an-gate-svg"
			viewBox="0 0 {n(g.gw)} {n(g.H)}"
			width="100%"
			height="100%"
			aria-hidden="true"
			focusable="false"
		>
			<defs>
				<pattern
					id="{uid}-alfiz"
					width={g.band * 2}
					height={g.band * 2}
					patternUnits="userSpaceOnUse"
				>
					<rect width={g.band * 2} height={g.band * 2} fill={INK.terracotta} />
					{#each [[0, 0], [g.band * 2, 0], [0, g.band * 2], [g.band * 2, g.band * 2], [g.band, g.band]] as [sx, sy], index (index)}
						<path
							d={star(sx, sy, hb * Math.SQRT2, hb * Math.SQRT2 * KHATAM)}
							fill={index === 4 ? INK.cobalt : INK.emerald}
							stroke={INK.cream}
							stroke-width={Math.max(0.7, hb * 0.16)}
						/>
						<path
							d={star(sx, sy, hb * 0.55, hb * 0.55 * KHATAM, 8, Math.PI / 8)}
							fill={INK.saffron}
						/>
					{/each}
				</pattern>
				<radialGradient id="{uid}-sky" cx="0.5" cy="0.46" r="0.62">
					<stop offset="0" stop-color="#FFF8E6" />
					<stop offset="0.45" stop-color="#F8E4B8" />
					<stop offset="1" stop-color="#E7BE80" />
				</radialGradient>
				<linearGradient id="{uid}-water" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stop-color="#CFE3D7" />
					<stop offset="0.45" stop-color="#6FA898" />
					<stop offset="1" stop-color="#1F6B5A" />
				</linearGradient>
				<linearGradient id="{uid}-stone" x1="0" y1="0" x2="1" y2="0">
					<stop offset="0" stop-color="#E6D5B7" />
					<stop offset="0.5" stop-color="#EFE2CA" />
					<stop offset="1" stop-color="#E6D5B7" />
				</linearGradient>
				<clipPath id="{uid}-opening"><path d={opening} /></clipPath>
			</defs>

			<!-- stone portal -->
			<rect width={g.gw} height={g.sill} fill="url(#{uid}-stone)" />
			<path d={spandrel} fill="url(#{uid}-sebka)" fill-rule="evenodd" />
			<path class="an-gate-alfiz" d={alfiz} fill="url(#{uid}-alfiz)" />
			<path
				d="M{g.band} {g.alfizBottom}V{g.band}H{g.gw - g.band}V{g.alfizBottom}"
				fill="none"
				stroke={INK.deep}
				stroke-width="1.5"
			/>
			<path
				d="M0.75 {g.alfizBottom}V0.75H{g.gw - 0.75}V{g.alfizBottom}"
				fill="none"
				stroke={INK.deep}
				stroke-width="1.5"
			/>
			<rect y={g.alfizBottom} width={g.gw} height="2" fill={INK.deep} />
			<!-- dado on the piers -->
			<rect y={g.sill - g.dado} width={g.gw} height={g.dado} fill="url(#{uid}-dado)" />
			<rect y={g.sill - g.dado - 3} width={g.gw} height="3" fill={INK.emerald} />

			<!-- the courtyard behind the doors -->
			<g clip-path="url(#{uid}-opening)">
				<rect
					x={g.arch.cx - g.arch.r}
					y={g.top}
					width={g.arch.r * 2}
					height={g.doorH}
					fill="url(#{uid}-sky)"
				/>
				<rect
					x={g.arch.cx - g.arch.r}
					y={court.horizon}
					width={g.arch.r * 2}
					height={g.sill - court.horizon}
					fill="#E9D3A8"
				/>
				<rect
					x={court.pavilion.x}
					y={court.pavilion.y}
					width={court.pavilion.w}
					height={court.pavilion.h}
					fill="#F6E9CB"
				/>
				<rect
					x={court.pavilion.x}
					y={court.pavilion.y - 3}
					width={court.pavilion.w}
					height="3"
					fill={INK.terracotta}
					opacity="0.6"
				/>
				{#each court.arches as d, index (index)}
					<path {d} fill="#D9B77D" opacity="0.85" />
				{/each}
				{#each court.hedges as d, index (index)}
					<path {d} fill="#3F6B45" opacity="0.85" />
				{/each}
				<path d={court.pool} fill="url(#{uid}-water)" />
				<g opacity="0.22" transform="translate(0 {n(court.horizon * 2)}) scale(1 -1)">
					{#each court.arches as d, index (index)}
						<path {d} fill="#F6E9CB" />
					{/each}
				</g>
				<ellipse
					cx={court.basin.x}
					cy={court.basin.y}
					rx={court.basin.rx}
					ry={court.basin.ry}
					fill="#F4E6C8"
					stroke="#B08A55"
					stroke-width="1"
				/>
				<path
					d={court.jet}
					stroke="#fff"
					stroke-width="1.6"
					stroke-linecap="round"
					opacity="0.85"
				/>
			</g>

			<!-- engaged colonnettes -->
			{#each [-1, 1] as side (side)}
				{@const x = g.arch.cx + side * (g.inner.half + g.column / 2)}
				<rect
					x={x - g.column / 2}
					y={g.inner.y}
					width={g.column}
					height={g.sill - g.inner.y}
					fill={INK.cream}
					stroke={INK.brick}
					stroke-opacity="0.45"
				/>
				<rect
					x={x - g.column * 0.95}
					y={g.inner.y - g.column * 0.4}
					width={g.column * 1.9}
					height={g.column * 1.4}
					fill={INK.emerald}
				/>
				<rect
					x={x - g.column * 0.8}
					y={g.sill - g.column * 0.9}
					width={g.column * 1.6}
					height={g.column * 0.9}
					fill={INK.emerald}
				/>
			{/each}

			<!-- striped voussoirs -->
			{#each stones as d, index (index)}
				<path
					class="an-gate-stone"
					{d}
					fill={index % 2 ? INK.cream : INK.terracotta}
					stroke={INK.brick}
					stroke-opacity="0.55"
					stroke-width="0.8"
					style:--i={Math.abs(index - (stones.length - 1) / 2)}
				/>
			{/each}
			<path
				d={horseshoeArc(g.arch, g.arch.R + 3)}
				fill="none"
				stroke={INK.emerald}
				stroke-width="2"
			/>
			<path
				d={horseshoeArc(g.arch, g.arch.R + 7)}
				fill="none"
				stroke={INK.saffron}
				stroke-width="1"
				stroke-dasharray="1 5"
				stroke-linecap="round"
			/>
			<path d={horseshoeArc(g.arch, g.arch.r)} fill="none" stroke={INK.deep} stroke-width="1.6" />
			<!-- keystone medallion -->
			<path
				d={lobed(g.arch.cx, g.arch.cy - g.arch.R - g.band * 0.1, g.band * 0.75, 8, 0.3)}
				fill={INK.surface}
				stroke={INK.emerald}
				stroke-width="1.2"
			/>
			<path
				d={star(
					g.arch.cx,
					g.arch.cy - g.arch.R - g.band * 0.1,
					g.band * 0.5,
					g.band * 0.5 * KHATAM
				)}
				fill={INK.emerald}
			/>
			<!-- threshold -->
			<rect y={g.sill} width={g.gw} height={g.step} fill="#D6C29E" />
			<rect y={g.sill} width={g.gw} height="1.5" fill={INK.deep} opacity="0.5" />
		</svg>

		<div
			class="an-gate-doors"
			style:left="{n(g.arch.cx - g.arch.r)}px"
			style:top="{n(g.top)}px"
			style:width="{n(g.arch.r * 2)}px"
			style:height="{n(g.doorH)}px"
		>
			<div class="an-gate-glow" style:clip-path="path('{localOpening}')"></div>
			<div class="an-gate-door is-left">{@render leaf(-1)}</div>
			<div class="an-gate-door is-right">{@render leaf(1)}</div>
		</div>
	</div>

	{#if g.wings}
		<div
			class="an-gate-wings"
			style:--gate-w="{n(g.gw)}px"
			style:height="{n(
				g.H < 560 ? g.H : Math.max(g.alfizBottom + 40, wallArch.cy - wallArch.R - 12)
			)}px"
		>
			{@render children('wings')}
		</div>
	{:else}
		<div
			class="an-gate-plaque"
			style:left="{n(g.x0 + g.arch.cx)}px"
			style:top="{n(g.inner.y + (g.sill - g.inner.y) * 0.45)}px"
			style:--plaque-w="{n(Math.min(g.gw - g.band * 2 - 12, 400))}px"
		>
			{@render children('plaque')}
		</div>
	{/if}
</div>

<style>
	.an-gate {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		transform-origin: var(--ox) var(--oy);
		visibility: hidden;
	}
	.an-gate.is-ready {
		visibility: visible;
	}
	.an-gate-wall {
		position: absolute;
		inset: 0;
		display: block;
	}
	.an-gate-portal {
		position: absolute;
		top: 0;
		bottom: 0;
		filter: drop-shadow(0 18px 30px rgb(30 46 42 / 0.18));
	}
	.an-gate-svg {
		display: block;
		position: absolute;
		inset: 0;
	}
	.an-gate-doors {
		position: absolute;
		perspective: 1300px;
		perspective-origin: 50% 45%;
	}
	.an-gate-glow {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(ellipse 60% 42% at 50% 34%, #fffaf0, transparent 70%),
			linear-gradient(180deg, #fbeccb, #f1d7a2 55%, #e2bd7c);
		opacity: 0.94;
		pointer-events: none;
	}
	.an-gate-door {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50%;
		backface-visibility: visible;
		will-change: transform;
	}
	.an-gate-door :global(svg) {
		display: block;
	}
	.an-gate-door.is-left {
		left: 0;
		transform-origin: 0 50%;
	}
	.an-gate-door.is-right {
		right: 0;
		transform-origin: 100% 50%;
	}
	.an-gate-wings {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 2;
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--gate-w) minmax(0, 1fr);
		align-items: center;
	}
	.an-gate-plaque {
		position: absolute;
		width: var(--plaque-w);
		transform: translate(-50%, -50%);
		z-index: 2;
	}

	/* ——— entrance on load ——— */
	.an-gate.is-ready .an-gate-portal {
		animation: an-gate-rise 1.2s cubic-bezier(0.2, 0.7, 0.2, 1) both;
	}
	.an-gate.is-ready .an-gate-stone {
		animation: an-stone 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
		animation-delay: calc(0.35s + (10 - var(--i)) * 0.045s);
	}
	.an-gate.is-ready .an-gate-door {
		animation: an-door-in 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.25s both;
	}
	.an-gate.is-ready .an-gate-glow {
		animation: an-glow 4.5s ease-in-out 1.2s infinite alternate;
	}
	.an-gate.is-ready .an-gate-plaque {
		animation: an-plaque-in 1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.75s both;
	}
	.an-gate.is-ready .an-gate-wings {
		animation: an-stone 1.2s ease 0.7s both;
	}
	@keyframes an-gate-rise {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}
	@keyframes an-stone {
		from {
			opacity: 0;
		}
	}
	@keyframes an-door-in {
		from {
			opacity: 0;
		}
	}
	@keyframes an-glow {
		to {
			opacity: 1;
		}
	}
	@keyframes an-plaque-in {
		from {
			opacity: 0;
			transform: translate(-50%, calc(-50% + 22px));
		}
	}

	/* ——— opening: the doors swing inward, light floods out, we step into the courtyard ——— */
	.an-gate.is-leaving .an-gate-plaque {
		animation: none;
		opacity: 0;
		transform: translate(-50%, calc(-50% + 30px)) scale(0.96);
		transition:
			opacity 0.35s ease,
			transform 0.45s cubic-bezier(0.5, 0, 0.75, 0);
	}
	.an-gate.is-leaving .an-gate-wings {
		animation: none;
		opacity: 0;
		transition: opacity 0.35s ease;
	}
	.an-gate.is-leaving .an-gate-door {
		transition: transform 1s cubic-bezier(0.62, 0.02, 0.24, 1) 0.16s;
	}
	.an-gate.is-leaving .an-gate-door.is-left {
		transform: rotateY(104deg);
	}
	.an-gate.is-leaving .an-gate-door.is-right {
		transform: rotateY(-104deg);
	}
	.an-gate.is-leaving .an-gate-glow {
		animation: none;
		opacity: 0;
		transition: opacity 0.7s ease 0.25s;
	}
	.an-gate.is-leaving {
		transform: scale(3.1);
		transition: transform 0.8s cubic-bezier(0.7, 0, 0.84, 0) 0.55s;
	}

	@media (prefers-reduced-motion: reduce) {
		.an-gate.is-ready .an-gate-portal,
		.an-gate.is-ready .an-gate-stone,
		.an-gate.is-ready .an-gate-door,
		.an-gate.is-ready .an-gate-plaque,
		.an-gate.is-ready .an-gate-wings,
		.an-gate.is-ready .an-gate-glow {
			animation: none;
		}
		.an-gate.is-leaving,
		.an-gate.is-leaving .an-gate-door,
		.an-gate.is-leaving .an-gate-plaque {
			transition: none;
		}
	}
</style>
