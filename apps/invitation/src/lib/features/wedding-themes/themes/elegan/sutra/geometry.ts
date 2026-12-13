// Static geometry for the Sutra (silk & pearls) theme. Everything is computed once at module load and
// rendered as plain SVG strings/positions, so nothing here runs per frame.

export type Point = { x: number; y: number };
export type Bead = Point & { r: number; i: number; s: number };

const round = (value: number) => Math.round(value * 10) / 10;

function cubicPoint(p0: Point, p1: Point, p2: Point, p3: Point, t: number): Point {
	const u = 1 - t;
	return {
		x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
		y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y
	};
}

/** Samples a cubic Bézier densely and returns cumulative arc lengths for uniform spacing. */
function sampleCubic(p0: Point, p1: Point, p2: Point, p3: Point, steps = 600) {
	const points: Point[] = [];
	const lengths: number[] = [];
	let total = 0;
	for (let index = 0; index <= steps; index += 1) {
		const point = cubicPoint(p0, p1, p2, p3, index / steps);
		if (index > 0) {
			const previous = points[index - 1];
			total += Math.hypot(point.x - previous.x, point.y - previous.y);
		}
		points.push(point);
		lengths.push(total);
	}
	return { points, lengths, total };
}

function pointAtLength(sample: ReturnType<typeof sampleCubic>, distance: number): Point {
	const { points, lengths } = sample;
	let low = 0;
	let high = lengths.length - 1;
	while (low < high) {
		const middle = (low + high) >> 1;
		if (lengths[middle] < distance) low = middle + 1;
		else high = middle;
	}
	return points[low];
}

/**
 * Graduated pearl strand along a cubic curve: pearls grow from `rMin` at the clasp to `rMax` at the
 * middle, like a classic graduated necklace.
 */
export function strand(
	p0: Point,
	p1: Point,
	p2: Point,
	p3: Point,
	rMin: number,
	rMax: number,
	gap = 0.9
): Bead[] {
	const sample = sampleCubic(p0, p1, p2, p3);
	const beads: Bead[] = [];
	const radius = (distance: number) =>
		rMin + (rMax - rMin) * Math.pow(Math.sin(Math.PI * (distance / sample.total)), 1.6);
	let distance = rMin;
	let index = 0;
	while (distance < sample.total - rMin * 0.5) {
		const r = radius(distance);
		const point = pointAtLength(sample, distance);
		beads.push({
			x: round(point.x),
			y: round(point.y),
			r: round(r),
			i: index,
			s: distance / sample.total
		});
		const next = radius(distance + r * 2);
		distance += r + next + gap;
		index += 1;
	}
	return beads;
}

export function cubicPath(p0: Point, p1: Point, p2: Point, p3: Point) {
	return `M${p0.x} ${p0.y}C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${p3.x} ${p3.y}`;
}

/** Pearls evenly spaced on a circle (used as the bezel of the cover pendant). */
export function ring(cx: number, cy: number, radius: number, count: number, r: number): Bead[] {
	return Array.from({ length: count }, (_, i) => {
		const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
		return {
			x: round(cx + Math.cos(angle) * radius),
			y: round(cy + Math.sin(angle) * radius),
			r,
			i,
			s: i / count
		};
	});
}

/** Pearls evenly spaced on the outline of a stadium (capsule) of the given box. */
export function capsule(
	width: number,
	height: number,
	inset: number,
	r: number,
	gap = 1.2
): Bead[] {
	const w = width - inset * 2;
	const h = height - inset * 2;
	const radius = w / 2;
	const straight = h - w;
	const arc = Math.PI * radius;
	const perimeter = 2 * straight + 2 * arc;
	const count = Math.floor(perimeter / (r * 2 + gap));
	const step = perimeter / count;
	const cx = width / 2;
	const top = inset + radius;
	const bottom = top + straight;
	const beads: Bead[] = [];
	for (let i = 0; i < count; i += 1) {
		let d = i * step;
		let point: Point;
		if (d < arc) {
			const angle = Math.PI + d / radius;
			point = { x: cx + Math.cos(angle) * radius, y: top + Math.sin(angle) * radius };
		} else if ((d -= arc) < straight) {
			point = { x: cx + radius, y: top + d };
		} else if ((d -= straight) < arc) {
			const angle = d / radius;
			point = { x: cx + Math.cos(angle) * radius, y: bottom + Math.sin(angle) * radius };
		} else {
			d -= arc;
			point = { x: cx - radius, y: bottom - d };
		}
		beads.push({ x: round(point.x), y: round(point.y), r, i, s: i / count });
	}
	return beads;
}

/* ------------------------------------------------------------------ satin drapery */

function prng(seed: number) {
	let a = seed;
	return () => {
		a |= 0;
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

type Band = { d: string; opacity: number };

/** A tapered band that follows a centre curve `centre(s)` with width `width(s)`. */
function band(
	centre: (s: number) => Point,
	width: (s: number) => number,
	offset: (s: number) => number,
	steps = 28
) {
	const left: Point[] = [];
	const right: Point[] = [];
	for (let i = 0; i <= steps; i += 1) {
		const s = i / steps;
		const a = centre(Math.max(0, s - 0.005));
		const b = centre(Math.min(1, s + 0.005));
		const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
		const nx = -(b.y - a.y) / length;
		const ny = (b.x - a.x) / length;
		const c = centre(s);
		const w = width(s) / 2;
		const o = offset(s);
		left.push({ x: c.x + nx * (o + w), y: c.y + ny * (o + w) });
		right.push({ x: c.x + nx * (o - w), y: c.y + ny * (o - w) });
	}
	const all = [...left, ...right.reverse()];
	return 'M' + all.map((p) => `${Math.round(p.x)} ${Math.round(p.y)}`).join('L') + 'Z';
}

export type Drape = { shadows: Band[]; glows: Band[]; lights: Band[]; deep: Band[] };

/**
 * Satin folds fanning out from a gathered corner (top-left, outside a 1000×1000 box) — like a length of
 * silk pinned at one corner and left to fall. The folds share one undulation (with a drifting phase) so the
 * cloth flows as a whole. Shadows are wide and soft; highlights have a soft glow plus a narrow bright core
 * right on the crest next to each shadow, which is what makes the surface read as satin.
 */
function drape(seed: number, folds: number, amplitude: number, frequency: number): Drape {
	const random = prng(seed);
	const gather = { x: -170, y: -230 };
	const basePhase = random() * Math.PI * 2;
	const shadows: Band[] = [];
	const glows: Band[] = [];
	const lights: Band[] = [];
	const deep: Band[] = [];
	for (let i = 0; i < folds; i += 1) {
		const t = (i + 0.5) / folds;
		const angle = ((10 + t * 78 + (random() - 0.5) * 5) * Math.PI) / 180;
		const ux = Math.cos(angle);
		const uy = Math.sin(angle);
		const length = 2100;
		const swing = amplitude * (0.65 + random() * 0.7);
		const phase = basePhase + t * 2.4 + (random() - 0.5) * 0.6;
		const centre = (s: number) => {
			const wave = Math.sin(Math.PI * frequency * s + phase) * swing * Math.pow(s, 1.15);
			return {
				x: gather.x + ux * length * s - uy * wave,
				y: gather.y + uy * length * s + ux * wave
			};
		};
		const spread = 0.55 + random() * 0.9;
		shadows.push({
			d: band(
				centre,
				(s) => 10 + 175 * spread * s,
				(s) => 30 + 78 * spread * s
			),
			opacity: round(0.3 + random() * 0.3)
		});
		glows.push({
			d: band(
				centre,
				(s) => 8 + 95 * spread * s,
				(s) => -8 * s
			),
			opacity: round(0.3 + random() * 0.3)
		});
		lights.push({
			d: band(
				centre,
				(s) => 2 + 17 * spread * s,
				() => 0
			),
			opacity: round(0.7 + random() * 0.3)
		});
		if (i % 2 === 0) {
			deep.push({
				d: band(
					centre,
					(s) => 40 + 400 * s,
					(s) => 150 + 170 * s
				),
				opacity: round(0.14 + random() * 0.12)
			});
		}
	}
	return { shadows, glows, lights, deep };
}

export const coverDrape = drape(7, 12, 210, 1.9);
export const closingDrape = drape(23, 10, 200, 1.8);

/* ------------------------------------------------------------------ twisting satin ribbon */

export type RibbonSegment = { d: string; face: boolean };

/**
 * An S-curving satin ribbon across a `width × height` box that twists `twists` times; segments alternate
 * between the glossy face and the duller back of the satin, and narrow to a sliver at each twist.
 */
export function ribbon(width: number, height: number, thickness: number, twists: number, seed = 1) {
	const random = prng(seed);
	const phase = random() * Math.PI;
	const amplitude = height * 0.3;
	const centre = (s: number) => ({
		x: -40 + (width + 80) * s,
		y: height / 2 + Math.sin(Math.PI * 2 * 1.15 * s + phase) * amplitude
	});
	const halfWidth = (s: number) => {
		const c = Math.abs(Math.cos(Math.PI * twists * s));
		return thickness * (0.08 + 0.92 * Math.pow(c, 0.7));
	};
	const segments: RibbonSegment[] = [];
	const cuts = [0];
	for (let k = 0; k < twists; k += 1) cuts.push((2 * k + 1) / (2 * twists));
	cuts.push(1);
	for (let k = 0; k < cuts.length - 1; k += 1) {
		const from = cuts[k];
		const to = cuts[k + 1];
		const local = (s: number) => from + (to - from) * s;
		segments.push({
			d: band(
				(s) => centre(local(s)),
				(s) => halfWidth(local(s)) * 2,
				() => 0,
				36
			),
			face: k % 2 === 0
		});
	}
	const spine: string[] = [];
	for (let i = 0; i <= 80; i += 1) {
		const p = centre(i / 80);
		spine.push(`${round(p.x)} ${round(p.y)}`);
	}
	return { segments, spine: 'M' + spine.join('L') };
}

/** Vertical silk ribbon that winds down the story timeline (stretched with non-scaling strokes). */
export function storyPath(width: number, height: number, waves: number) {
	const middle = width / 2;
	const amplitude = width * 0.34;
	const step = height / waves;
	let d = `M${middle} 0`;
	for (let i = 0; i < waves; i += 1) {
		const y = i * step;
		const side = i % 2 === 0 ? 1 : -1;
		d += `C${middle + amplitude * side} ${round(y + step * 0.3)} ${middle + amplitude * side} ${round(y + step * 0.7)} ${middle} ${round(y + step)}`;
	}
	return d;
}

/** Name-fitting variables for display type: longest word and total length drive the size. */
export function fit(name: string) {
	const longest = Math.max(...name.split(/\s+/).map((word) => word.length), 1);
	const total = name.length;
	const k = total <= 9 ? 1 : total <= 14 ? 0.84 : total <= 22 ? 0.7 : 0.6;
	return `--w:${Math.max(longest, 4)};--k:${k}`;
}
