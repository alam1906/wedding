// Hand-drawn path helpers for the Playful Doodle theme. Every wobble is seeded, so server
// and client render identical markup.

export const INK = {
	paper: '#FFFBF0',
	grid: '#C9DDF2',
	ink: '#26324F',
	red: '#E8505B',
	yellow: '#FFC93C',
	sky: '#4FA3E0',
	leaf: '#5BBF7A',
	pink: '#FF9EB5'
} as const;

export type Crayon = 'red' | 'yellow' | 'sky' | 'leaf' | 'pink';
export const CRAYONS: Crayon[] = ['red', 'yellow', 'sky', 'leaf', 'pink'];

export type Pt = [number, number];

/** Small deterministic PRNG (mulberry32). */
export function random(seed: number) {
	let a = (seed * 2654435761) >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const n = (value: number) => Math.round(value * 10) / 10;

/** Catmull-Rom spline through the points, written as cubic Béziers. */
export function spline(points: Pt[], closed = false): string {
	const count = points.length;
	if (count < 2) return '';
	const at = (i: number) =>
		closed ? points[(i + count) % count] : points[Math.max(0, Math.min(count - 1, i))];
	let d = `M${n(points[0][0])} ${n(points[0][1])}`;
	const segments = closed ? count : count - 1;
	for (let i = 0; i < segments; i++) {
		const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
		d += `C${n(p1[0] + (p2[0] - p0[0]) / 6)} ${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)} ${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])} ${n(p2[1])}`;
	}
	return closed ? `${d}Z` : d;
}

/** Splits long edges so a wobble has enough points to bend. */
function densify(points: Pt[], step: number, closed: boolean): Pt[] {
	const out: Pt[] = [];
	const last = closed ? points.length : points.length - 1;
	for (let i = 0; i < last; i++) {
		const a = points[i];
		const b = points[(i + 1) % points.length];
		const parts = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / step));
		for (let k = 0; k < parts; k++) {
			const t = k / parts;
			out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
		}
	}
	if (!closed) out.push(points[points.length - 1]);
	return out;
}

type WobbleOptions = { amp?: number; step?: number; closed?: boolean };

/** A smooth, slightly shaky marker line through the points. */
export function wobble(points: Pt[], seed: number, options: WobbleOptions = {}): string {
	const { amp = 1.6, step = 26, closed = false } = options;
	const rand = random(seed);
	const shaky = densify(points, step, closed).map(([x, y]): Pt => [
		x + (rand() - 0.5) * 2 * amp,
		y + (rand() - 0.5) * 2 * amp
	]);
	return spline(shaky, closed);
}

/** Straight-edged sketch (stars, flags, roofs): corners stay sharp, edges shake a little. */
export function jag(points: Pt[], seed: number, amp = 1.4, closed = true): string {
	const rand = random(seed);
	const shaky = points.map(([x, y]) => [
		n(x + (rand() - 0.5) * 2 * amp),
		n(y + (rand() - 0.5) * 2 * amp)
	]);
	return `M${shaky.map((p) => p.join(' ')).join('L')}${closed ? 'Z' : ''}`;
}

/**
 * A loop drawn in one go: it starts slightly inside, goes round once and overshoots past
 * its start, so the ends never quite meet (like a circle drawn quickly with a marker).
 */
export function ring(
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	seed: number,
	{ amp = 1.2, turns = 1.12, start = -2.2, points = 22 } = {}
): string {
	const rand = random(seed);
	const total = Math.max(8, Math.round(points * turns));
	const pts: Pt[] = [];
	for (let i = 0; i <= total; i++) {
		const t = i / total;
		const angle = start + t * turns * Math.PI * 2;
		const grow = 0.96 + t * 0.08;
		pts.push([
			cx + Math.cos(angle) * rx * grow + (rand() - 0.5) * 2 * amp,
			cy + Math.sin(angle) * ry * grow + (rand() - 0.5) * 2 * amp
		]);
	}
	return spline(pts);
}

/** A closed wobbly ellipse (used for crayon fills under a ring outline). */
export function blob(cx: number, cy: number, rx: number, ry: number, seed: number, amp = 1.6) {
	const rand = random(seed);
	const pts: Pt[] = Array.from({ length: 18 }, (_, i) => {
		const angle = (i / 18) * Math.PI * 2;
		return [
			cx + Math.cos(angle) * rx + (rand() - 0.5) * 2 * amp,
			cy + Math.sin(angle) * ry + (rand() - 0.5) * 2 * amp
		];
	});
	return spline(pts, true);
}

/** Points of a heart centred on (cx, cy), `size` wide. */
export function heartPoints(cx: number, cy: number, size: number): Pt[] {
	const scale = size / 32;
	return Array.from({ length: 26 }, (_, i) => {
		const t = (i / 26) * Math.PI * 2;
		return [
			cx + 16 * Math.sin(t) ** 3 * scale,
			cy - (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * scale
		];
	});
}

/** A wobbly heart outline (closed). */
export function heart(cx: number, cy: number, size: number, seed: number, amp = size / 40) {
	const rand = random(seed);
	return spline(
		heartPoints(cx, cy, size).map(([x, y]) => [
			x + (rand() - 0.5) * 2 * amp,
			y + (rand() - 0.5) * 2 * amp
		]),
		true
	);
}

/** Points of a five-pointed star. */
export function starPoints(cx: number, cy: number, r: number, inner = 0.48, tips = 5): Pt[] {
	return Array.from({ length: tips * 2 }, (_, i) => {
		const angle = -Math.PI / 2 + (i * Math.PI) / tips;
		const radius = i % 2 ? r * inner : r;
		return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
	});
}

/** Scalloped cartoon cloud (flat-ish bottom) or a bushy tree crown when `round` is set. */
export function cloud(
	cx: number,
	cy: number,
	rx: number,
	ry: number,
	seed: number,
	{ bumps = 5, round = false, amp = 1.4 } = {}
): string {
	const rand = random(seed);
	const count = 64;
	const pts: Pt[] = [];
	for (let i = 0; i < count; i++) {
		const angle = (i / count) * Math.PI * 2;
		const top = round || Math.sin(angle) < 0;
		const bulge = top ? 1 + 0.17 * Math.abs(Math.sin(angle * bumps * 0.5 + seed)) : 1;
		pts.push([
			cx + Math.cos(angle) * rx * bulge * 0.92 + (rand() - 0.5) * amp,
			cy + Math.sin(angle) * ry * (top ? bulge : 0.42) + (rand() - 0.5) * amp
		]);
	}
	return spline(pts, true);
}

/** A spiral scribble from the centre outwards. */
export function spiral(cx: number, cy: number, r: number, turns: number, seed: number) {
	const rand = random(seed);
	const total = Math.round(turns * 16);
	return spline(
		Array.from({ length: total + 1 }, (_, i): Pt => {
			const t = i / total;
			const angle = t * turns * Math.PI * 2;
			return [
				cx + Math.cos(angle) * r * t + (rand() - 0.5) * 1.2,
				cy + Math.sin(angle) * r * t + (rand() - 0.5) * 1.2
			];
		})
	);
}

/** Back-and-forth crayon scribble that fills a box (clip it to a shape). */
export function scribble(
	x: number,
	y: number,
	w: number,
	h: number,
	seed: number,
	gap = 7
): string {
	const rand = random(seed);
	const rows = Math.max(2, Math.ceil(h / gap));
	const pts: Pt[] = [];
	for (let i = 0; i <= rows; i++) {
		const yy = y + (i / rows) * h;
		pts.push([i % 2 ? x + w + rand() * 4 : x - rand() * 4, yy + (rand() - 0.5) * gap * 0.5]);
	}
	return jag(pts, seed, 0.6, false);
}
