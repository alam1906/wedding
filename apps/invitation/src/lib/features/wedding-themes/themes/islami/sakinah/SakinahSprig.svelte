<script lang="ts">
	/**
	 * Fine line-drawn botanical sprig (olive branch or date-palm frond). It draws itself once its nearest
	 * `[data-reveal]` ancestor receives `.is-in`.
	 */
	let {
		kind = 'olive',
		flip = false,
		class: className = ''
	}: { kind?: 'olive' | 'palm'; flip?: boolean; class?: string } = $props();

	type Point = [number, number];
	const r = (n: number) => Math.round(n * 10) / 10;

	const art = $derived.by(() => {
		const stem: [Point, Point, Point, Point] =
			kind === 'olive'
				? [
						[6, 50],
						[44, 47],
						[92, 34],
						[154, 10]
					]
				: [
						[8, 54],
						[52, 50],
						[104, 34],
						[156, 8]
					];

		function at(t: number): Point {
			const u = 1 - t;
			const [a, b, c, d] = stem;
			return [
				u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
				u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
			];
		}
		function angleAt(t: number) {
			const [x1, y1] = at(Math.max(0, t - 0.01));
			const [x2, y2] = at(Math.min(1, t + 0.01));
			return (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
		}

		const stemPath = `M${stem[0].join(' ')}C${stem[1].join(' ')} ${stem[2].join(' ')} ${stem[3].join(' ')}`;

		const leaves =
			kind === 'olive'
				? [0.12, 0.22, 0.33, 0.43, 0.53, 0.63, 0.72, 0.81, 0.9].map((t, index) => {
						const [x, y] = at(t);
						const side = index % 2 === 0 ? -1 : 1;
						const length = 20 - t * 7;
						return {
							transform: `translate(${r(x)} ${r(y)}) rotate(${r(angleAt(t) + side * 38)})`,
							d: `M0 0C${r(length * 0.3)} ${r(-length * 0.24)} ${r(length * 0.72)} ${r(-length * 0.2)} ${r(length)} 0C${r(length * 0.72)} ${r(length * 0.2)} ${r(length * 0.3)} ${r(length * 0.24)} 0 0Z`,
							rib: `M1 0H${r(length * 0.82)}`
						};
					})
				: [];
		const olives =
			kind === 'olive'
				? [0.28, 0.58].map((t, index) => {
						const [x, y] = at(t);
						const side = index % 2 === 0 ? 1 : -1;
						return { cx: r(x + 3), cy: r(y + side * 7) };
					})
				: [];
		const fronds =
			kind === 'palm'
				? Array.from({ length: 15 }, (_, index) => {
						const t = 0.08 + index * 0.062;
						const [x, y] = at(t);
						const base = angleAt(t);
						const length = 26 - index * 1.25;
						return [-1, 1].map((side) => {
							const a = ((base + side * 58) * Math.PI) / 180;
							const ex = x + Math.cos(a) * length;
							const ey = y + Math.sin(a) * length;
							const bend = ((base + side * 30) * Math.PI) / 180;
							const qx = x + Math.cos(bend) * length * 0.55;
							const qy = y + Math.sin(bend) * length * 0.55;
							return `M${r(x)} ${r(y)}Q${r(qx)} ${r(qy)} ${r(ex)} ${r(ey)}`;
						});
					}).flat()
				: [];
		return { stemPath, leaves, olives, fronds };
	});
</script>

<svg
	class="sk-sprig {className}"
	class:is-flip={flip}
	viewBox="0 0 160 64"
	aria-hidden="true"
	focusable="false"
>
	<path class="sk-sprig__stem" d={art.stemPath} pathLength="1" />
	{#each art.leaves as leaf, index (index)}
		<g transform={leaf.transform}>
			<path class="sk-sprig__leaf" d={leaf.d} pathLength="1" style:--i={index} />
			<path class="sk-sprig__rib" d={leaf.rib} pathLength="1" style:--i={index} />
		</g>
	{/each}
	{#each art.fronds as frond, index (index)}
		<path class="sk-sprig__frond" d={frond} pathLength="1" style:--i={index / 2} />
	{/each}
	{#each art.olives as olive, index (index)}
		<ellipse class="sk-sprig__olive" cx={olive.cx} cy={olive.cy} rx="3.1" ry="3.9" />
	{/each}
</svg>

<style>
	.sk-sprig {
		display: block;
		width: 9rem;
		height: auto;
		overflow: visible;
		color: var(--sk-sage, #5f7a63);
	}
	.sk-sprig.is-flip {
		transform: scaleX(-1);
	}
	path {
		fill: none;
		stroke: currentColor;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 0;
	}
	.sk-sprig__stem {
		stroke-width: 1.1;
	}
	.sk-sprig__leaf {
		stroke-width: 0.95;
		fill: color-mix(in srgb, currentColor 7%, transparent);
	}
	.sk-sprig__rib {
		stroke-width: 0.5;
		opacity: 0.7;
	}
	.sk-sprig__frond {
		stroke-width: 0.8;
	}
	.sk-sprig__olive {
		fill: var(--sk-gold, #b88f5f);
		opacity: 0.75;
		transition: opacity 0.8s ease 1.4s;
	}

	@media (prefers-reduced-motion: no-preference) {
		:global([data-reveal]:not(.is-in)) .sk-sprig path {
			stroke-dashoffset: 1;
		}
		:global([data-reveal]:not(.is-in)) .sk-sprig__olive {
			opacity: 0;
		}
		path {
			transition: stroke-dashoffset 1.6s cubic-bezier(0.45, 0, 0.2, 1);
		}
		.sk-sprig__leaf,
		.sk-sprig__rib,
		.sk-sprig__frond {
			transition-delay: calc(0.5s + var(--i, 0) * 70ms);
			transition-duration: 0.9s;
		}
	}
</style>
