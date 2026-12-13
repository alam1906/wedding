/**
 * Procedural pressed-flower geometry for the Herbarium theme. Everything is computed once at module load
 * from fixed seeds, so server and client render identical SVG paths.
 */

type P = [number, number];

export type Layer = {
	d: string;
	fill?: string;
	stroke?: string;
	width?: number;
	opacity?: number;
};

export type Specimen = { w: number; h: number; layers: Layer[] };

export type SpecimenKind =
	'rose' | 'fern' | 'daisy' | 'lavender' | 'gypsophila' | 'olive' | 'petals' | 'leaf';

// ---------------------------------------------------------------- palette (dried, faded)
const INK = '#5A4632';
const ROSE = ['#CE9A88', '#C08371', '#B06A57', '#9A5646'];
const ROSE_EDGE = '#7E3F31';
const LEAF = '#8A9468';
const LEAF_DRY = '#A3A274';
const LEAF_EDGE = '#5B6641';
const VEIN = '#4C5636';
const STEM = '#6C6444';
const PETAL_CREAM = '#F3EBDA';
const PETAL_EDGE = '#AE9C7C';
const DISC = '#C99A45';
const DISC_SEED = '#87591F';
const LAVENDER = '#8E7998';
const LAVENDER_EDGE = '#665470';

// ---------------------------------------------------------------- helpers
function random(seed: number) {
	let state = seed;
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let t = Math.imul(state ^ (state >>> 15), 1 | state);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const pt = (p: P) => `${r1(p[0])} ${r1(p[1])}`;
const rad = (deg: number) => (deg * Math.PI) / 180;

function place(p: P, origin: P, angle: number): P {
	const a = rad(angle);
	const c = Math.cos(a);
	const s = Math.sin(a);
	return [origin[0] + p[0] * c - p[1] * s, origin[1] + p[0] * s + p[1] * c];
}

function polar(center: P, r: number, angle: number): P {
	const a = rad(angle);
	return [center[0] + r * Math.cos(a), center[1] + r * Math.sin(a)];
}

/** Catmull-Rom spline through the points, as cubic Béziers. */
function smooth(points: P[], closed = false) {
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
		const c1: P = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: P = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += `C${pt(c1)} ${pt(c2)} ${pt(p2)}`;
	}
	return closed ? `${d}Z` : d;
}

function polygon(points: P[]) {
	return `M${points.map(pt).join('L')}Z`;
}

function circle(c: P, r: number) {
	return `M${r1(c[0] - r)} ${r1(c[1])}a${r1(r)} ${r1(r)} 0 1 0 ${r1(r * 2)} 0a${r1(r)} ${r1(r)} 0 1 0 ${r1(-r * 2)} 0`;
}

/** Point on a smooth path given as control points, sampled by linear interpolation between samples. */
function along(points: P[], t: number): { p: P; angle: number } {
	const segments = points.length - 1;
	const x = Math.min(segments - 0.0001, Math.max(0, t * segments));
	const i = Math.floor(x);
	const f = x - i;
	const a = points[i];
	const b = points[i + 1];
	return {
		p: [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f],
		angle: (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI
	};
}

/** Densify control points with the spline so `along()` follows the drawn curve closely. */
function sample(points: P[], steps = 10): P[] {
	const out: P[] = [];
	const n = points.length;
	const get = (i: number) => points[Math.max(0, Math.min(n - 1, i))];
	for (let i = 0; i < n - 1; i++) {
		const p0 = get(i - 1);
		const p1 = get(i);
		const p2 = get(i + 1);
		const p3 = get(i + 2);
		for (let s = 0; s < steps; s++) {
			const t = s / steps;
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

// ---------------------------------------------------------------- leaf
type LeafOptions = {
	length: number;
	width: number;
	angle: number;
	curl?: number;
	serrate?: number;
	veins?: number;
	peak?: number;
	asym?: number;
};

function leaf(base: P, o: LeafOptions) {
	const N = o.serrate ? 34 : 16;
	const peak = o.peak ?? 0.42;
	const power = Math.log(0.5) / Math.log(peak);
	const curl = o.curl ?? 0;
	const mid = (t: number) => curl * o.length * t * t;
	const half = (t: number) =>
		(o.width / 2) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, power))), 0.8);
	const upper: P[] = [];
	const lower: P[] = [];
	for (let i = 0; i <= N; i++) {
		const t = i / N;
		let w = half(t);
		if (o.serrate && i > 1 && i < N - 1) w += (i % 2 ? -0.35 : 1) * o.serrate * w;
		upper.push([o.length * t, mid(t) - w]);
		lower.push([o.length * t, mid(t) + w * (1 + (o.asym ?? 0))]);
	}
	const shape = [...upper, ...lower.slice(1, -1).reverse()].map((p) => place(p, base, o.angle));
	const outline = o.serrate ? polygon(shape) : smooth(shape, true);

	const rib: P[] = [];
	for (let i = 0; i <= 10; i++) {
		const t = (i / 10) * 0.94;
		rib.push(place([o.length * t, mid(t)], base, o.angle));
	}
	let veins = smooth(rib);
	const count = o.veins ?? 4;
	for (let k = 0; k < count; k++) {
		const t = 0.12 + (0.74 * (k + 0.5)) / count;
		const te = Math.min(0.97, t + 0.15);
		for (const side of [-1, 1]) {
			const start = place([o.length * t, mid(t)], base, o.angle);
			const control = place(
				[o.length * (t + 0.05), mid(t) + side * 0.45 * half(te)],
				base,
				o.angle
			);
			const end = place([o.length * te, mid(te) + side * 0.8 * half(te)], base, o.angle);
			veins += `M${pt(start)}Q${pt(control)} ${pt(end)}`;
		}
	}
	return { outline, veins };
}

// ---------------------------------------------------------------- specimen builder
class Builder {
	layers: Layer[] = [];
	fill(d: string, fill: string, stroke: string, opacity = 0.62, width = 0.7) {
		this.layers.push({ d, fill, stroke, opacity, width });
	}
	line(d: string, stroke: string, width = 1, opacity = 1) {
		this.layers.push({ d, stroke, width, opacity, fill: 'none' });
	}
	leaf(base: P, o: LeafOptions, fill = LEAF, edge = LEAF_EDGE, opacity = 0.62) {
		const shape = leaf(base, o);
		this.fill(shape.outline, fill, edge, opacity, 0.6);
		this.line(shape.veins, VEIN, 0.45, 0.42);
	}
	stem(points: P[], width = 2, color = STEM) {
		this.line(smooth(points), color, width, 0.9);
	}
}

function petal(
	b: Builder,
	center: P,
	angle: number,
	rIn: number,
	rOut: number,
	span: number,
	color: string,
	rand: () => number
) {
	const pts: P[] = [polar(center, rIn, angle - span * 0.4)];
	const steps = 8;
	for (let i = 0; i <= steps; i++) {
		const f = i / steps - 0.5;
		const phi = f * 2 * span;
		const notch = Math.abs(f) < 0.08 ? 0.05 : 0;
		const r = rOut * (0.84 + 0.16 * Math.cos(f * Math.PI) - notch + (rand() - 0.5) * 0.07);
		pts.push(polar(center, r, angle + phi));
	}
	pts.push(polar(center, rIn, angle + span * 0.4));
	b.fill(smooth(pts, true), color, ROSE_EDGE, 0.55, 0.55);
	let veins = '';
	for (const f of [-0.62, -0.32, 0, 0.3, 0.6]) {
		const end = polar(center, rOut * (0.78 + rand() * 0.08), angle + f * span);
		const control = polar(center, (rIn + rOut) * 0.5, angle + f * span * 0.45);
		veins += `M${pt(polar(center, rIn * 1.15, angle))}Q${pt(control)} ${pt(end)}`;
	}
	b.line(veins, ROSE_EDGE, 0.4, 0.28);
}

function bloom(b: Builder, c: P, R: number, seed: number) {
	const rand = random(seed);
	const turn = rand() * 60;
	for (let i = 0; i < 5; i++) {
		b.leaf(
			c,
			{ length: R * 1.18, width: R * 0.26, angle: turn + 36 + i * 72, veins: 2, peak: 0.3 },
			LEAF_DRY,
			LEAF_EDGE,
			0.7
		);
	}
	const rings: [number, number, number, number][] = [
		[5, 1, 44, 0],
		[5, 0.8, 40, 36],
		[6, 0.6, 33, 12],
		[5, 0.4, 38, 50]
	];
	rings.forEach(([count, scale, span, offset], ring) => {
		for (let i = 0; i < count; i++) {
			petal(
				b,
				c,
				turn + offset + (i * 360) / count + (rand() - 0.5) * 10,
				R * 0.12,
				R * scale,
				span,
				ROSE[ring],
				rand
			);
		}
	});
	const swirl: P[] = [];
	for (let i = 0; i < 26; i++) {
		const a = i * 34 + turn;
		swirl.push(polar(c, R * (0.03 + i * 0.0085), a));
	}
	b.fill(circle(c, R * 0.2), '#874536', ROSE_EDGE, 0.55, 0.4);
	b.line(smooth(swirl), '#5E2C22', 0.8, 0.55);
}

function bud(b: Builder, base: P, angle: number, size: number) {
	b.leaf(
		base,
		{ length: size, width: size * 0.62, angle: angle - 6, peak: 0.55, veins: 3 },
		ROSE[2],
		ROSE_EDGE,
		0.6
	);
	b.leaf(
		base,
		{ length: size * 0.92, width: size * 0.5, angle: angle + 8, peak: 0.55, veins: 2 },
		ROSE[3],
		ROSE_EDGE,
		0.5
	);
	for (const da of [-24, 0, 22]) {
		b.leaf(
			base,
			{ length: size * 0.7, width: size * 0.16, angle: angle + da, peak: 0.3, veins: 1 },
			LEAF,
			LEAF_EDGE,
			0.75
		);
	}
}

function compoundLeaf(b: Builder, base: P, angle: number, size: number, curl: number) {
	const rachis: P[] = [];
	for (let i = 0; i <= 6; i++) {
		const t = i / 6;
		rachis.push(place([size * 1.5 * t, curl * size * t * t], base, angle));
	}
	b.stem(rachis, 1.1);
	const dense = sample(rachis, 6);
	const tip = rachis[rachis.length - 1];
	const tipAngle = along(dense, 0.99).angle;
	b.leaf(tip, { length: size, width: size * 0.6, angle: tipAngle, serrate: 0.11, veins: 5 });
	for (const [t, scale] of [
		[0.72, 0.85],
		[0.38, 0.7]
	]) {
		const { p, angle: a } = along(dense, t);
		b.leaf(p, {
			length: size * scale,
			width: size * scale * 0.6,
			angle: a - 58,
			serrate: 0.11,
			veins: 4,
			curl: -0.05
		});
		b.leaf(p, {
			length: size * scale,
			width: size * scale * 0.6,
			angle: a + 58,
			serrate: 0.11,
			veins: 4,
			curl: 0.05
		});
	}
}

// ---------------------------------------------------------------- specimens
function rose(): Specimen {
	const b = new Builder();
	const stem: P[] = [
		[142, 548],
		[150, 470],
		[138, 380],
		[124, 290],
		[118, 200],
		[122, 140]
	];
	const dense = sample(stem, 8);
	b.stem(stem, 2.6);
	// thorns
	let thorns = '';
	for (const t of [0.12, 0.27, 0.46, 0.61, 0.79]) {
		const { p, angle } = along(dense, t);
		const side = t * 100 > 40 ? 1 : -1;
		const a = place([0, side * 1.5], p, angle);
		const tip = place([-7, side * 6], p, angle);
		const c = place([5, side * 1.5], p, angle);
		thorns += `M${pt(a)}L${pt(tip)}L${pt(c)}Z`;
	}
	b.fill(thorns, '#7A5E3E', '#5E4428', 0.8, 0.4);
	// side shoot with a bud
	const shoot: P[] = [
		[127, 330],
		[92, 296],
		[56, 262],
		[34, 236]
	];
	b.stem(shoot, 1.6);
	bud(b, [36, 238], -128, 42);
	compoundLeaf(b, along(dense, 0.2).p, -18, 34, 0.12);
	compoundLeaf(b, along(dense, 0.4).p, 196, 30, -0.1);
	compoundLeaf(b, along(dense, 0.64).p, -40, 27, 0.1);
	bloom(b, [122, 122], 78, 7);
	return { w: 260, h: 560, layers: b.layers };
}

function fern(): Specimen {
	const b = new Builder();
	const control: P[] = [
		[128, 520],
		[124, 430],
		[112, 320],
		[104, 220],
		[112, 120],
		[140, 34]
	];
	const dense = sample(control, 12);
	b.stem(control, 2.2, '#6A6A44');
	const pairs = 20;
	for (let i = 0; i < pairs; i++) {
		const t = 0.1 + (0.88 * i) / pairs;
		const len = 68 * Math.pow(1 - t, 0.62) * Math.min(1, 0.45 + t * 4);
		for (const side of [-1, 1]) {
			const tt = Math.min(0.99, t + (side > 0 ? 0.018 : 0));
			const { p, angle } = along(dense, tt);
			b.leaf(
				p,
				{
					length: len,
					width: len * 0.3,
					angle: angle + side * (66 - t * 18),
					serrate: 0.22,
					veins: Math.max(2, Math.round(len / 12)),
					curl: side * -0.08,
					peak: 0.3
				},
				i % 3 === 0 ? '#7F8E5D' : '#8B9866',
				'#56653E',
				0.58
			);
		}
	}
	return { w: 250, h: 530, layers: b.layers };
}

function daisy(): Specimen {
	const b = new Builder();
	const rand = random(21);
	const stems: { pts: P[]; head: P; r: number }[] = [
		{
			pts: [
				[120, 470],
				[118, 380],
				[100, 260],
				[84, 150]
			],
			head: [84, 128],
			r: 46
		},
		{
			pts: [
				[122, 470],
				[132, 400],
				[160, 320],
				[184, 250]
			],
			head: [188, 232],
			r: 36
		}
	];
	for (const s of stems) b.stem(s.pts, 1.7, '#6E6A46');
	const leafAt: [number, number, number, number][] = [
		[0, 0.3, -64, 66],
		[0, 0.55, 230, 54],
		[1, 0.35, -40, 50]
	];
	for (const [si, t, angle, len] of leafAt) {
		const { p } = along(sample(stems[si].pts, 6), t);
		b.leaf(
			p,
			{ length: len, width: len * 0.2, angle, peak: 0.55, veins: 3, curl: 0.06 },
			LEAF,
			LEAF_EDGE,
			0.6
		);
	}
	for (const s of stems) {
		const n = 21;
		for (let i = 0; i < n; i++) {
			const a = (i * 360) / n + rand() * 6;
			const base = polar(s.head, s.r * 0.24, a);
			const shape = leaf(base, {
				length: s.r * (0.78 + rand() * 0.14),
				width: s.r * 0.2,
				angle: a,
				peak: 0.6,
				veins: 1
			});
			b.fill(shape.outline, PETAL_CREAM, PETAL_EDGE, 0.95, 0.6);
			b.line(shape.veins, PETAL_EDGE, 0.35, 0.4);
		}
		b.fill(circle(s.head, s.r * 0.3), DISC, '#8F6526', 0.9, 0.5);
		let seeds = '';
		for (let i = 1; i < 70; i++) {
			const r = s.r * 0.03 * Math.sqrt(i);
			if (r > s.r * 0.28) break;
			seeds += circle(polar(s.head, r, i * 137.5), s.r * 0.018);
		}
		b.fill(seeds, DISC_SEED, 'none', 0.7, 0);
	}
	return { w: 260, h: 480, layers: b.layers };
}

function lavender(): Specimen {
	const b = new Builder();
	const stems: P[][] = [
		[
			[100, 470],
			[96, 340],
			[84, 200],
			[70, 40]
		],
		[
			[104, 470],
			[108, 340],
			[116, 200],
			[128, 60]
		],
		[
			[102, 470],
			[102, 330],
			[100, 190],
			[100, 24]
		]
	];
	for (const s of stems) {
		b.stem(s, 1.3, '#737052');
		const dense = sample(s, 10);
		for (let i = 0; i < 20; i++) {
			const t = 0.58 + (i / 20) * 0.4;
			const { p, angle } = along(dense, t);
			const size = 13 - i * 0.32;
			for (const side of [-1, 1]) {
				const shape = leaf(p, {
					length: size,
					width: size * 0.62,
					angle: angle + side * 30,
					peak: 0.55,
					veins: 0
				});
				b.fill(shape.outline, LAVENDER, LAVENDER_EDGE, 0.78, 0.45);
			}
		}
		const { p, angle } = along(dense, 0.3);
		b.leaf(
			p,
			{ length: 40, width: 5, angle: angle - 24, veins: 0, peak: 0.5 },
			'#909872',
			LEAF_EDGE,
			0.6
		);
	}
	return { w: 200, h: 480, layers: b.layers };
}

function gypsophila(): Specimen {
	const b = new Builder();
	const rand = random(5);
	let branches = '';
	let florets = '';
	let centres = '';
	const grow = (p: P, angle: number, len: number, depth: number) => {
		const end = polar(p, len, angle);
		const bend = polar(p, len * 0.5, angle + (rand() - 0.5) * 14);
		branches += `M${pt(p)}Q${pt(bend)} ${pt(end)}`;
		if (depth === 0) {
			for (let k = 0; k < 5; k++) florets += circle(polar(end, 3.2, k * 72 + angle), 2.8);
			centres += circle(end, 1.3);
			return;
		}
		const spread = 22 + rand() * 18;
		grow(end, angle - spread, len * (0.62 + rand() * 0.12), depth - 1);
		grow(end, angle + spread, len * (0.62 + rand() * 0.12), depth - 1);
		if (depth > 1 && rand() > 0.5) grow(end, angle + (rand() - 0.5) * 10, len * 0.5, depth - 2);
	};
	grow([150, 360], -90, 120, 4);
	grow([150, 360], -112, 90, 3);
	grow([150, 360], -66, 96, 3);
	b.line(branches, '#7A7454', 0.9, 0.85);
	b.fill(florets, '#FBF7EE', '#A99A7E', 1, 0.5);
	b.fill(centres, '#B79D6B', 'none', 0.8, 0);
	return { w: 300, h: 360, layers: b.layers };
}

function olive(): Specimen {
	const b = new Builder();
	const control: P[] = [
		[60, 340],
		[70, 260],
		[90, 180],
		[100, 100],
		[96, 20]
	];
	const dense = sample(control, 10);
	b.stem(control, 1.5, '#6F6A48');
	for (let i = 0; i < 9; i++) {
		const t = 0.12 + i * 0.1;
		const { p, angle } = along(dense, t);
		const len = 54 - i * 3.2;
		for (const side of [-1, 1]) {
			b.leaf(
				p,
				{
					length: len,
					width: len * 0.24,
					angle: angle + side * 46,
					peak: 0.5,
					veins: 3,
					curl: side * 0.06
				},
				i % 2 ? '#8F9A73' : '#98A07A',
				'#5E6845',
				0.6
			);
		}
	}
	b.leaf(
		control[4],
		{ length: 26, width: 7, angle: -84, peak: 0.5, veins: 2 },
		'#8F9A73',
		'#5E6845',
		0.6
	);
	return { w: 170, h: 350, layers: b.layers };
}

function petals(): Specimen {
	const b = new Builder();
	const rand = random(11);
	const spots: [P, number, number][] = [
		[[40, 40], 30, 20],
		[[120, 70], 26, 140],
		[[70, 130], 22, 250],
		[[150, 150], 28, 320]
	];
	spots.forEach(([c, r, a], i) =>
		petal(b, [c[0] - r * 0.6, c[1]], a, r * 0.1, r * 1.1, 42, ROSE[i % 4], rand)
	);
	return { w: 200, h: 200, layers: b.layers };
}

function single(): Specimen {
	const b = new Builder();
	b.stem(
		[
			[20, 180],
			[40, 150],
			[58, 128]
		],
		1.3
	);
	b.leaf(
		[56, 130],
		{ length: 130, width: 62, angle: -52, serrate: 0.1, veins: 7, curl: 0.05 },
		LEAF_DRY,
		LEAF_EDGE,
		0.6
	);
	return { w: 180, h: 190, layers: b.layers };
}

export const SPECIMENS: Record<SpecimenKind, Specimen> = {
	rose: rose(),
	fern: fern(),
	daisy: daisy(),
	lavender: lavender(),
	gypsophila: gypsophila(),
	olive: olive(),
	petals: petals(),
	leaf: single()
};

/** Ink colour used by annotations, exported for components that draw pencil marks. */
export const SEPIA = INK;

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/** Herbarium-style collection date, e.g. `12.XII.2027` (Asia/Jakarta for event times, UTC for stories). */
export function herbariumDate(value: string, timeZone = 'Asia/Jakarta') {
	if (!value) return '';
	const date = new Date(value.replace(' ', 'T'));
	if (Number.isNaN(date.getTime())) return '';
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		day: 'numeric',
		month: 'numeric',
		year: 'numeric'
	}).formatToParts(date);
	const get = (type: string) => Number(parts.find((part) => part.type === type)?.value ?? 0);
	return `${get('day')}.${ROMAN[get('month') - 1] ?? ''}.${get('year')}`;
}
