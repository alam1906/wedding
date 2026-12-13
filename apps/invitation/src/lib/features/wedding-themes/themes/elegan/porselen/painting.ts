/**
 * Hand-painted cobalt brushwork for Elegan Porselen. Everything is generated once from a seeded PRNG so each
 * leaf, petal and stem is slightly irregular (like a painter's hand) yet renders identically on server and
 * client. Shapes are emitted as ordered layers; every layer has a `kind` that maps to a CSS class:
 *
 * - `pale` / `light` / `mid` — opaque cobalt washes (lightest → strongest), so overlapping petals hide the
 *   outlines behind them like real underglaze painting;
 * - `ink` — filled brush strokes in full cobalt (stems, tendrils, dots) with pressure-varying width;
 * - `line` / `hair` — outlines and veins (stroke only).
 */

export type Pt = readonly [number, number];
export type Kind = 'pale' | 'light' | 'mid' | 'ink' | 'line' | 'hair';
export type Layer = { kind: Kind; d: string };
/** A group of layers that can be animated together; `at` is its position along the band (0…1). */
export type Motif = { at: number; layers: Layer[] };

const fix = (value: number) => Math.round(value * 10) / 10;
const pt = (p: Pt) => `${fix(p[0])} ${fix(p[1])}`;

/** Small deterministic PRNG (mulberry32). */
export function seeded(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Catmull-Rom spline through the points, as cubic Béziers. */
export function smooth(points: Pt[], closed = false) {
	const n = points.length;
	if (n < 2) return '';
	const get = (i: number) =>
		closed ? points[(i + n) % n] : points[Math.max(0, Math.min(n - 1, i))];
	let d = `M${pt(points[0])}`;
	const last = closed ? n : n - 1;
	for (let i = 0; i < last; i++) {
		const p0 = get(i - 1);
		const p1 = get(i);
		const p2 = get(i + 1);
		const p3 = get(i + 2);
		const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
	}
	return closed ? `${d}Z` : d;
}

/** A local frame: `u` runs along `angle`, `v` is perpendicular (screen-clockwise). */
export function frame(origin: Pt, angle: number, scale = 1, mirror = 1) {
	const cos = Math.cos(angle) * scale;
	const sin = Math.sin(angle) * scale;
	return (u: number, v: number): Pt => [
		origin[0] + u * cos - v * mirror * sin,
		origin[1] + u * sin + v * mirror * cos
	];
}

/** Samples a cubic Bézier. */
export function cubic(p0: Pt, p1: Pt, p2: Pt, p3: Pt, steps = 16): Pt[] {
	const out: Pt[] = [];
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		const a = (1 - t) ** 3;
		const b = 3 * (1 - t) ** 2 * t;
		const c = 3 * (1 - t) * t * t;
		const e = t ** 3;
		out.push([
			a * p0[0] + b * p1[0] + c * p2[0] + e * p3[0],
			a * p0[1] + b * p1[1] + c * p2[1] + e * p3[1]
		]);
	}
	return out;
}

/** Brush pressure: a round press at the start, a slight swell, then a long lift to a fine tip. */
export const press = (s: number) =>
	s < 0.14
		? 0.42 + 0.58 * Math.sin((s / 0.14) * (Math.PI / 2))
		: 1 - 0.94 * ((s - 0.14) / 0.86) ** 2.2;
/** Both ends fine, full in the middle (a hairline stroke that swells). */
export const swell = (s: number) => Math.sin(Math.PI * s) ** 0.75 * 0.92 + 0.08;

/** A filled brush stroke along `center` whose width follows `profile(s) * width`. */
export function brush(center: Pt[], width: number, profile: (s: number) => number = press) {
	const n = center.length;
	const left: Pt[] = [];
	const right: Pt[] = [];
	for (let i = 0; i < n; i++) {
		const a = center[Math.max(0, i - 1)];
		const b = center[Math.min(n - 1, i + 1)];
		let tx = b[0] - a[0];
		let ty = b[1] - a[1];
		const length = Math.hypot(tx, ty) || 1;
		tx /= length;
		ty /= length;
		const half = (profile(i / (n - 1)) * width) / 2;
		left.push([center[i][0] - ty * half, center[i][1] + tx * half]);
		right.push([center[i][0] + ty * half, center[i][1] - tx * half]);
	}
	return smooth([...left, ...right.reverse()], true);
}

type Sink = Layer[];
const add = (sink: Sink, kind: Kind, d: string) => {
	const previous = sink[sink.length - 1];
	if (previous && previous.kind === kind) previous.d += d;
	else sink.push({ kind, d });
};

/** Merge consecutive same-kind layers (fewer DOM nodes). */
function compact(layers: Layer[]) {
	const out: Layer[] = [];
	for (const layer of layers) add(out, layer.kind, layer.d);
	return out;
}

/**
 * An outlined, washed leaf from `base` toward `angle`. `bend` curves it sideways; the shaded half gets a
 * deeper wash like a painter's second pass.
 */
export function leaf(
	sink: Sink,
	random: () => number,
	base: Pt,
	angle: number,
	length: number,
	width: number,
	bend = 0.18
) {
	const at = frame(base, angle);
	const upper: Pt[] = [];
	const lower: Pt[] = [];
	const steps = 9;
	const wobble = (random() - 0.5) * 0.16;
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		const spine = bend * length * Math.sin(Math.PI * t) * (0.6 + t * 0.4);
		const w = width * Math.sin(Math.PI * t ** 0.85) ** 0.9 * (1 - 0.12 * t);
		upper.push(at(t * length, spine - w * (1 + wobble)));
		lower.push(at(t * length, spine + w * (1 - wobble) * 0.92));
	}
	const outline = smooth([...upper, ...lower.slice(1, -1).reverse()], true);
	add(sink, 'light', outline);
	const shade: Pt[] = [];
	for (let i = 1; i < steps; i++) {
		const t = i / steps;
		const spine = bend * length * Math.sin(Math.PI * t) * (0.6 + t * 0.4);
		const w = width * Math.sin(Math.PI * t ** 0.85) ** 0.9 * (1 - 0.12 * t);
		shade.push(at(t * length, spine + w * 0.78 * (1 - wobble) * 0.92));
	}
	const rib: Pt[] = [];
	for (let i = 0; i <= 6; i++) {
		const t = (i / 6) * 0.9;
		rib.push(at(t * length, bend * length * Math.sin(Math.PI * t) * (0.6 + t * 0.4)));
	}
	add(sink, 'mid', smooth([...rib.slice(1), ...shade.reverse()], true));
	add(sink, 'line', outline);
	add(sink, 'hair', smooth(rib));
	for (const t of [0.34, 0.56]) {
		const spine = bend * length * Math.sin(Math.PI * t) * (0.6 + t * 0.4);
		const w = width * 0.62;
		add(sink, 'hair', `M${pt(at(t * length, spine))}L${pt(at((t + 0.14) * length, spine - w))}`);
	}
}

/** A curling tendril (spiral), painted as one tapering brush stroke. */
export function tendril(
	sink: Sink,
	random: () => number,
	base: Pt,
	angle: number,
	size: number,
	turn = 1
) {
	const points: Pt[] = [];
	const at = frame(base, angle, 1, turn);
	const turns = 1.15 + random() * 0.35;
	const steps = 22;
	// Runs out, then spirals inward.
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		if (t < 0.35) {
			const k = t / 0.35;
			points.push(at(k * size * 0.9, -Math.sin(k * Math.PI * 0.5) * size * 0.12));
		} else {
			const k = (t - 0.35) / 0.65;
			const theta = -Math.PI / 2 + k * turns * Math.PI * 2;
			const r = size * 0.42 * (1 - k * 0.78);
			points.push(
				at(size * 0.9 + Math.cos(theta) * r, -size * 0.12 + size * 0.42 + Math.sin(theta) * r)
			);
		}
	}
	add(
		sink,
		'ink',
		brush(points, size * 0.1, (s) => (1 - s) ** 0.9 * 0.9 + 0.1)
	);
}

/** Front-facing peony: scalloped outer petals, deeper inner petals, a dotted heart. */
export function peony(sink: Sink, random: () => number, center: Pt, radius: number, rotate = 0) {
	const petal = (count: number, r: number, inner: number, offset: number, kind: Kind) => {
		for (let k = 0; k < count; k++) {
			const phi = rotate + offset + (k / count) * Math.PI * 2 + (random() - 0.5) * 0.12;
			const span = (Math.PI / count) * 1.08;
			const reach = r * (0.92 + random() * 0.12);
			const points: Pt[] = [];
			points.push([
				center[0] + Math.cos(phi - span * 0.7) * inner,
				center[1] + Math.sin(phi - span * 0.7) * inner
			]);
			const edges = 13;
			for (let i = 0; i <= edges; i++) {
				const t = i / edges;
				const a = phi - span + t * span * 2;
				const scallop = 0.86 + 0.14 * Math.abs(Math.sin(t * Math.PI * 3));
				const round = Math.sin(Math.PI * (0.1 + t * 0.8)) ** 0.35;
				const rr = reach * scallop * round;
				points.push([center[0] + Math.cos(a) * rr, center[1] + Math.sin(a) * rr]);
			}
			points.push([
				center[0] + Math.cos(phi + span * 0.7) * inner,
				center[1] + Math.sin(phi + span * 0.7) * inner
			]);
			const d = smooth(points, true);
			add(sink, kind, d);
			add(sink, 'line', d);
			// A vein from the heart outward.
			add(
				sink,
				'hair',
				`M${pt([center[0] + Math.cos(phi) * inner * 1.2, center[1] + Math.sin(phi) * inner * 1.2])}L${pt(
					[
						center[0] + Math.cos(phi + 0.05) * reach * 0.62,
						center[1] + Math.sin(phi + 0.05) * reach * 0.62
					]
				)}`
			);
		}
	};
	petal(6, radius, radius * 0.22, 0, 'pale');
	petal(5, radius * 0.66, radius * 0.16, Math.PI / 5, 'light');
	// Heart: a deep wash with a ring of stamens.
	const heart: Pt[] = [];
	for (let i = 0; i < 9; i++) {
		const a = (i / 9) * Math.PI * 2;
		const r = radius * (0.24 + (random() - 0.5) * 0.04);
		heart.push([center[0] + Math.cos(a) * r, center[1] + Math.sin(a) * r]);
	}
	const heartPath = smooth(heart, true);
	add(sink, 'mid', heartPath);
	add(sink, 'line', heartPath);
	let dots = '';
	for (let i = 0; i < 7; i++) {
		const a = rotate + (i / 7) * Math.PI * 2;
		const r = radius * 0.13;
		const x = center[0] + Math.cos(a) * r;
		const y = center[1] + Math.sin(a) * r;
		const s = radius * 0.045;
		dots += `M${fix(x - s)} ${fix(y)}a${fix(s)} ${fix(s)} 0 1 0 ${fix(s * 2)} 0a${fix(s)} ${fix(s)} 0 1 0 ${fix(-s * 2)} 0Z`;
	}
	add(sink, 'ink', dots);
}

/** A side-view lotus pointing along `angle` from its `base`. */
export function lotus(sink: Sink, random: () => number, base: Pt, angle: number, height: number) {
	const at = frame(base, angle);
	const petal = (tip: Pt, width: number, root: Pt, kind: Kind, veins: number) => {
		const left: Pt[] = [];
		const right: Pt[] = [];
		const dx = tip[0] - root[0];
		const dy = tip[1] - root[1];
		const length = Math.hypot(dx, dy);
		const nx = -dy / length;
		const ny = dx / length;
		const steps = 10;
		for (let i = 0; i <= steps; i++) {
			const t = i / steps;
			const w = width * Math.sin(Math.PI * Math.min(1, t ** 0.72)) ** 0.85 * (1 - t * 0.2);
			const sway = Math.sin(Math.PI * t) * width * 0.12;
			const cx = root[0] + dx * t + nx * sway;
			const cy = root[1] + dy * t + ny * sway;
			left.push([cx + nx * w, cy + ny * w]);
			right.push([cx - nx * w, cy - ny * w]);
		}
		const d = smooth([...left, ...right.slice(1, -1).reverse()], true);
		add(sink, kind, d);
		add(sink, 'line', d);
		for (let v = 0; v < veins; v++) {
			const off = (v - (veins - 1) / 2) * width * 0.36;
			const from: Pt = [root[0] + dx * 0.12 + nx * off * 0.4, root[1] + dy * 0.12 + ny * off * 0.4];
			const to: Pt = [root[0] + dx * 0.72 + nx * off, root[1] + dy * 0.72 + ny * off];
			add(sink, 'hair', `M${pt(from)}L${pt(to)}`);
		}
	};
	const h = height;
	const j = () => (random() - 0.5) * h * 0.05;
	// Back to front: outer curls, side petals, centre petal.
	petal(at(h * 0.42 + j(), -h * 0.62), h * 0.15, at(h * 0.08, -h * 0.1), 'mid', 0);
	petal(at(h * 0.42 + j(), h * 0.62), h * 0.15, at(h * 0.08, h * 0.1), 'mid', 0);
	petal(at(h * 0.86 + j(), -h * 0.34), h * 0.19, at(h * 0.06, -h * 0.05), 'light', 1);
	petal(at(h * 0.86 + j(), h * 0.34), h * 0.19, at(h * 0.06, h * 0.05), 'light', 1);
	petal(at(h + j(), 0), h * 0.22, at(h * 0.04, 0), 'pale', 2);
	// Receptacle cup and sepal under the flower.
	const cup = smooth(
		[
			at(-h * 0.02, -h * 0.26),
			at(-h * 0.16, -h * 0.12),
			at(-h * 0.2, 0),
			at(-h * 0.16, h * 0.12),
			at(-h * 0.02, h * 0.26),
			at(h * 0.04, 0)
		],
		true
	);
	add(sink, 'mid', cup);
	add(sink, 'line', cup);
}

/** A five-petal plum blossom (prunus), face on: notched petals, a ring of stamens with dotted tips. */
export function blossom(sink: Sink, random: () => number, center: Pt, radius: number) {
	const turn = random() * Math.PI;
	for (let k = 0; k < 5; k++) {
		const a = turn + (k / 5) * Math.PI * 2 + (random() - 0.5) * 0.12;
		const c: Pt = [center[0] + Math.cos(a) * radius * 0.5, center[1] + Math.sin(a) * radius * 0.5];
		const r = radius * (0.5 + random() * 0.05);
		const points: Pt[] = [];
		for (let i = 0; i < 14; i++) {
			const b = a + Math.PI + (i / 14) * Math.PI * 2;
			let delta = Math.atan2(Math.sin(b - a), Math.cos(b - a));
			delta = Math.abs(delta);
			const notch = 1 - 0.16 * Math.exp(-(delta * delta) / 0.05);
			const squash = 1 - 0.22 * Math.max(0, -Math.cos(b - a));
			points.push([
				c[0] + Math.cos(b) * r * notch * squash,
				c[1] + Math.sin(b) * r * notch * squash
			]);
		}
		const d = smooth(points, true);
		add(sink, 'pale', d);
		add(sink, 'line', d);
	}
	const heart: Pt[] = [];
	for (let i = 0; i < 7; i++) {
		const b = (i / 7) * Math.PI * 2;
		heart.push([center[0] + Math.cos(b) * radius * 0.2, center[1] + Math.sin(b) * radius * 0.2]);
	}
	add(sink, 'light', smooth(heart, true));
	let stamens = '';
	let tips = '';
	for (let k = 0; k < 9; k++) {
		const a = turn + (k / 9) * Math.PI * 2 + (random() - 0.5) * 0.2;
		const reach = radius * (0.5 + random() * 0.14);
		const x = center[0] + Math.cos(a) * reach;
		const y = center[1] + Math.sin(a) * reach;
		stamens += `M${pt([center[0] + Math.cos(a) * radius * 0.12, center[1] + Math.sin(a) * radius * 0.12])}L${pt([x, y])}`;
		const s = Math.max(0.9, radius * 0.06);
		tips += `M${fix(x - s)} ${fix(y)}a${fix(s)} ${fix(s)} 0 1 0 ${fix(s * 2)} 0a${fix(s)} ${fix(s)} 0 1 0 ${fix(-s * 2)} 0Z`;
	}
	add(sink, 'hair', stamens);
	add(sink, 'ink', tips);
}

/** A closed plum bud: a washed teardrop held by a dark calyx. */
function bud(sink: Sink, base: Pt, angle: number, size: number) {
	const at = frame(base, angle);
	const body = smooth(
		[
			at(size * 0.25, 0),
			at(size * 0.45, -size * 0.36),
			at(size * 0.85, -size * 0.3),
			at(size * 1.05, 0),
			at(size * 0.85, size * 0.3),
			at(size * 0.45, size * 0.36)
		],
		true
	);
	add(sink, 'light', body);
	add(sink, 'line', body);
	add(
		sink,
		'ink',
		brush(
			[at(0, 0), at(size * 0.2, 0), at(size * 0.42, 0)],
			size * 0.5,
			(s) => 0.4 + 0.6 * Math.sin(Math.PI * s)
		)
	);
}

type BandMap = (s: number, t: number) => Pt;

/**
 * A scrolling peony–lotus vine running along a band. `map(s, t)` turns band coordinates (s along, t across,
 * positive = outward/up) into SVG coordinates, so the same painter draws round plate rims and straight bands.
 */
export function scrollBand(options: {
	map: BandMap;
	length: number;
	halfWaves: number;
	amplitude: number;
	flower: number;
	seed?: number;
}): Motif[] {
	const { map, length, halfWaves, amplitude: A, flower, seed = 11 } = options;
	const random = seeded(seed);
	const half = length / halfWaves;
	const stemT = (s: number) => A * Math.cos((Math.PI * s) / half);
	const local = (s: number, t: number) => {
		const o = map(s, t);
		const a = map(s + 0.5, t);
		return { o, angle: Math.atan2(a[1] - o[1], a[0] - o[0]) };
	};
	const outward = (s: number, t: number) => {
		const o = map(s, t);
		const b = map(s, t + 0.5);
		return Math.atan2(b[1] - o[1], b[0] - o[0]);
	};
	const motifs: Motif[] = [];
	for (let k = 0; k < halfWaves; k++) {
		const sink: Sink = [];
		const s0 = k * half;
		const crestOut = k % 2 === 0;
		const side = crestOut ? -1 : 1; // where the open space (and the flower) is
		// Stem stroke for this half-wave (slight overlap with the next one).
		const stem: Pt[] = [];
		const from = s0 - half * 0.04;
		const to = s0 + half * (1.02 + random() * 0.04);
		for (let i = 0; i <= 20; i++) {
			const s = from + ((to - from) * i) / 20;
			stem.push(map(s, stemT(s) + (random() - 0.5) * 0.6));
		}
		add(sink, 'ink', brush(stem, flower * 0.12, press));

		// Leaves along the stem, pointing away from the neighbouring flowers.
		const leafAt = (fraction: number, dir: number, size: number) => {
			const s = s0 + half * fraction;
			const t = stemT(s);
			const { o, angle } = local(s, t);
			const lean = outward(s, t) - angle; // ±π/2 in screen space
			const toward = angle + Math.sign(Math.sin(lean)) * dir * (0.62 + random() * 0.2);
			leaf(sink, random, o, toward, size * flower, size * flower * 0.3, 0.16 * dir);
		};
		leafAt(0.3, -side, 0.7 + random() * 0.08);
		leafAt(0.5, side, 0.6 + random() * 0.08);
		leafAt(0.72, -side, 0.56 + random() * 0.08);

		// A tendril between the leaves.
		{
			const s = s0 + half * 0.62;
			const t = stemT(s);
			const { o, angle } = local(s, t);
			const lean = outward(s, t) - angle;
			const dirSign = Math.sign(Math.sin(lean)) * side;
			tendril(sink, random, o, angle + dirSign * 0.9, flower * 0.55, dirSign);
		}

		// The flower sits in the open space under (or over) the crest, on a short stalk.
		const crestS = s0;
		const flowerT = crestOut ? -A * 0.45 : A * 0.62;
		const stalkStart = map(crestS + half * 0.2, stemT(crestS + half * 0.2));
		const flowerCenter = map(crestS, flowerT);
		const stalkMid = map(crestS + half * 0.14, (stemT(crestS) + flowerT) * 0.52);
		add(
			sink,
			'ink',
			brush(cubic(stalkStart, stalkMid, stalkMid, flowerCenter, 12), flower * 0.1, swell)
		);
		// Two calyx leaves cradle the flower where the stalk arrives.
		{
			const cradleT = crestOut ? flowerT + flower * 0.34 : flowerT - flower * 0.5;
			const { o, angle } = local(crestS, cradleT);
			const away = crestOut ? -1 : 1;
			for (const dir of [-1, 1]) {
				const toward = angle + (dir < 0 ? Math.PI : 0) + dir * away * -0.5;
				leaf(sink, random, o, toward, flower * 0.5, flower * 0.15, 0.2 * dir * away);
			}
		}
		if (crestOut) {
			peony(sink, random, flowerCenter, flower * 0.5, random() * Math.PI);
		} else {
			// The lotus stands in the outer space, its base toward the stem.
			const baseT = flowerT - flower * 0.45 * side;
			const base = map(crestS, baseT);
			lotus(sink, random, base, outward(crestS, baseT) + (side > 0 ? 0 : Math.PI), flower * 0.78);
		}
		// Two little "comma" brush accents in the open space, like a painter's flick.
		for (const offset of [-0.34, 0.38]) {
			const sAt = crestS + half * offset;
			const tAt = flowerT * (0.7 + random() * 0.25);
			const { o, angle } = local(sAt, tAt);
			const at = frame(o, angle + (random() - 0.5) * 0.8);
			const c = flower * 0.13;
			add(
				sink,
				'ink',
				brush(
					cubic(at(-c, 0), at(-c * 0.3, -c * 0.5), at(c * 0.3, -c * 0.4), at(c, 0.1 * c), 8),
					flower * 0.07,
					press
				)
			);
		}
		motifs.push({ at: s0 / length, layers: compact(sink) });
	}
	return motifs;
}

/** The plate rim scroll: a closed peony–lotus vine around a ring of radius `radius`. */
export function ringScroll(
	radius: number,
	options: { halfWaves?: number; amplitude?: number; flower?: number; seed?: number } = {}
) {
	const { halfWaves = 10, amplitude = 36, flower = 80, seed = 11 } = options;
	const length = Math.PI * 2 * radius;
	return scrollBand({
		map: (s, t) => {
			const theta = s / radius;
			const r = radius + t;
			return [Math.sin(theta) * r, -Math.cos(theta) * r];
		},
		length,
		halfWaves,
		amplitude,
		flower,
		seed
	});
}

/** A straight scroll band (for section borders), `periods` full waves long, centred on y = 0. */
export function lineScroll(
	periods: number,
	options: { amplitude?: number; flower?: number; period?: number; seed?: number } = {}
) {
	const { amplitude = 16, flower = 36, period = 220, seed = 5 } = options;
	return scrollBand({
		map: (s, t) => [s, -t],
		length: period * periods,
		halfWaves: periods * 2,
		amplitude,
		flower,
		seed
	});
}

/** A ring of radiating lotus-petal lappets (the classic border around a medallion). */
export function lappetRing(inner: number, outer: number, count: number, seed = 3): Layer[] {
	const random = seeded(seed);
	const sink: Sink = [];
	for (let k = 0; k < count; k++) {
		const a = (k / count) * Math.PI * 2;
		const span = (Math.PI / count) * 0.94;
		const shape = (r0: number, r1: number, s: number) => {
			const points: Pt[] = [];
			const steps = 8;
			for (let i = 0; i <= steps; i++) {
				const t = i / steps;
				const b = a - span * s + t * span * 2 * s;
				points.push([Math.sin(b) * r0, -Math.cos(b) * r0]);
			}
			// Pointed ogee tip.
			const mid = (r0 + r1) / 2;
			points.push([Math.sin(a + span * s * 0.82) * mid, -Math.cos(a + span * s * 0.82) * mid]);
			points.push([
				Math.sin(a + span * s * 0.3) * (r1 - (r1 - r0) * 0.12),
				-Math.cos(a + span * s * 0.3) * (r1 - (r1 - r0) * 0.12)
			]);
			points.push([Math.sin(a) * r1, -Math.cos(a) * r1]);
			points.push([
				Math.sin(a - span * s * 0.3) * (r1 - (r1 - r0) * 0.12),
				-Math.cos(a - span * s * 0.3) * (r1 - (r1 - r0) * 0.12)
			]);
			points.push([Math.sin(a - span * s * 0.82) * mid, -Math.cos(a - span * s * 0.82) * mid]);
			return smooth(points, true);
		};
		const outerShape = shape(inner, outer, 1);
		add(sink, 'pale', outerShape);
		add(sink, 'line', outerShape);
		const innerShape = shape(inner + (outer - inner) * 0.1, outer - (outer - inner) * 0.24, 0.58);
		add(sink, 'light', innerShape);
		add(sink, 'hair', innerShape);
		// A deeper wash at the heart of each lappet and a single dot above it.
		const heart = shape(inner + (outer - inner) * 0.12, inner + (outer - inner) * 0.5, 0.3);
		add(sink, 'mid', heart);
		const dot = (outer - inner) * 0.045 * (0.9 + random() * 0.2);
		const r = inner + (outer - inner) * 0.66;
		const x = Math.sin(a) * r;
		const y = -Math.cos(a) * r;
		add(
			sink,
			'ink',
			`M${fix(x - dot)} ${fix(y)}a${fix(dot)} ${fix(dot)} 0 1 0 ${fix(dot * 2)} 0a${fix(dot)} ${fix(dot)} 0 1 0 ${fix(-dot * 2)} 0Z`
		);
	}
	return compact(sink);
}

/**
 * A corner spray for square tiles: a quarter peony in the corner with leaves and tendrils along both edges.
 * Drawn for the top-left corner of a `size` box; mirror it with CSS for the other corners.
 */
export function cornerSpray(size = 120, seed = 21): Layer[] {
	const random = seeded(seed);
	const sink: Sink = [];
	const s = size;
	// Two arching stems along the edges.
	for (const flip of [0, 1]) {
		const p = (x: number, y: number): Pt => (flip ? [y, x] : [x, y]);
		const stem = cubic(
			p(s * 0.12, s * 0.2),
			p(s * 0.38, s * 0.04),
			p(s * 0.62, s * 0.2),
			p(s * 0.94, s * 0.08),
			18
		);
		add(sink, 'ink', brush(stem, s * 0.03, press));
		const a1 = flip ? Math.PI / 2 + 0.55 : -0.55;
		leaf(
			sink,
			random,
			p(s * 0.42, s * 0.11),
			flip ? Math.PI / 2 - 0.5 : 0.5 - 0,
			s * 0.24,
			s * 0.07,
			0.14
		);
		leaf(sink, random, p(s * 0.66, s * 0.16), a1 + (flip ? 0 : 0), s * 0.2, s * 0.06, -0.14);
		tendril(
			sink,
			random,
			p(s * 0.82, s * 0.12),
			flip ? Math.PI / 2 + 0.2 : -0.2,
			s * 0.16,
			flip ? -1 : 1
		);
	}
	peony(sink, random, [s * 0.02, s * 0.02], s * 0.3, 0.4);
	return compact(sink);
}

/** A symmetrical sprig divider: a centre blossom with stems, leaves and curls to both sides. */
export function sprig(width = 280, seed = 8): Layer[] {
	const random = seeded(seed);
	const sink: Sink = [];
	const half = width / 2;
	for (const dir of [-1, 1]) {
		const p = (x: number, y: number): Pt => [x * dir, y];
		const stem = cubic(p(14, 2), p(half * 0.35, -10), p(half * 0.62, 10), p(half * 0.96, -2), 22);
		add(sink, 'ink', brush(stem, 3.2, press));
		leaf(sink, random, p(half * 0.3, -3), dir > 0 ? -0.5 : Math.PI + 0.5, 30, 9, 0.16 * dir);
		leaf(sink, random, p(half * 0.52, 2), dir > 0 ? 0.55 : Math.PI - 0.55, 26, 8, -0.16 * dir);
		tendril(sink, random, p(half * 0.74, 3), dir > 0 ? -0.6 : Math.PI + 0.6, 18, dir);
		let dots = '';
		for (const [x, y] of [
			[half * 0.86, 8],
			[half * 0.92, -8]
		]) {
			const c = p(x, y);
			dots += `M${fix(c[0] - 1.8)} ${fix(c[1])}a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z`;
		}
		add(sink, 'ink', dots);
	}
	peony(sink, random, [0, 0], 18, 0.2);
	return compact(sink);
}

/** Samples a Catmull-Rom spline through the points (so brush strokes bend smoothly at every node). */
function densify(points: Pt[], steps = 8): Pt[] {
	const n = points.length;
	const get = (i: number) => points[Math.max(0, Math.min(n - 1, i))];
	const out: Pt[] = [];
	for (let i = 0; i < n - 1; i++) {
		const p0 = get(i - 1);
		const p1 = get(i);
		const p2 = get(i + 1);
		const p3 = get(i + 2);
		for (let k = 0; k < steps; k++) {
			const t = k / steps;
			const t2 = t * t;
			const t3 = t2 * t;
			const f = (a: number, b: number, c: number, d: number) =>
				0.5 *
				(2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
			out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
		}
	}
	out.push(points[n - 1]);
	return out;
}

/**
 * A flowering plum branch for quiet corners: a gnarled main limb (one pressure stroke, fine at the tip),
 * twigs, open blossoms and buds. Drawn in a 400 × 340 box growing from the bottom-left corner.
 */
export function plumBranch(seed = 31): Layer[] {
	const random = seeded(seed);
	const sink: Sink = [];
	const limb = (points: Pt[], width: number, end = 0.12) =>
		add(
			sink,
			'ink',
			brush(densify(points), width, (s) => 1 - (1 - end) * s ** 1.15)
		);
	limb(
		[
			[-14, 352],
			[40, 318],
			[78, 296],
			[112, 262],
			[160, 238],
			[200, 204],
			[256, 182],
			[300, 150],
			[352, 130],
			[404, 98]
		],
		17
	);
	limb(
		[
			[112, 264],
			[100, 226],
			[116, 188],
			[104, 150]
		],
		7
	);
	limb(
		[
			[200, 206],
			[196, 160],
			[222, 120],
			[214, 74],
			[228, 40]
		],
		7
	);
	limb(
		[
			[256, 184],
			[292, 204],
			[330, 212],
			[362, 236]
		],
		5.5
	);
	limb(
		[
			[300, 152],
			[312, 112],
			[346, 84],
			[352, 50]
		],
		5
	);
	limb(
		[
			[160, 240],
			[176, 270],
			[212, 282]
		],
		4.5
	);
	for (const [x, y, r] of [
		[228, 42, 22],
		[104, 150, 19],
		[364, 236, 20],
		[352, 52, 17],
		[216, 118, 16],
		[160, 236, 15],
		[318, 152, 14],
		[212, 282, 13]
	] as const)
		blossom(sink, random, [x, y], r);
	for (const [x, y, a, size] of [
		[118, 190, -1.4, 13],
		[406, 96, -0.5, 12],
		[332, 212, -0.2, 11],
		[196, 160, -2.1, 11],
		[80, 296, -1.9, 10],
		[300, 110, -1.9, 9]
	] as const)
		bud(sink, [x, y], a, size);
	return compact(sink);
}

/** Plate outline helpers. */
export function foliateRim(radius: number, lobes: number, depth: number) {
	const points: Pt[] = [];
	const steps = lobes * 8;
	for (let i = 0; i < steps; i++) {
		const a = (i / steps) * Math.PI * 2;
		const r = radius * (1 - depth * (1 - Math.abs(Math.cos((lobes * a) / 2))) ** 1.6);
		points.push([Math.sin(a) * r, -Math.cos(a) * r]);
	}
	return smooth(points, true);
}

/** Small round medallion blossoms (alternating peony and plum) for timeline milestones. */
export function milestoneBlossoms(): Layer[][] {
	const out: Layer[][] = [];
	for (let i = 0; i < 3; i++) {
		const random = seeded(40 + i);
		const sink: Sink = [];
		if (i === 1) blossom(sink, random, [0, 0], 19);
		else peony(sink, random, [0, 0], 21, i * 0.7);
		out.push(compact(sink));
	}
	return out;
}

/** A small hanging spray for the story vine: two leaves and a curl on a short stem (in a 60 × 90 box). */
export function vineSpray(seed = 50): Layer[] {
	const random = seeded(seed);
	const sink: Sink = [];
	add(
		sink,
		'ink',
		brush(
			densify([
				[30, 0],
				[33, 30],
				[28, 58],
				[31, 86]
			]),
			3.2,
			swell
		)
	);
	leaf(sink, random, [32, 24], -0.35, 26, 7.5, 0.16);
	leaf(sink, random, [29, 46], Math.PI + 0.4, 24, 7, -0.16);
	tendril(sink, random, [30, 66], 0.5, 16, 1);
	return compact(sink);
}
