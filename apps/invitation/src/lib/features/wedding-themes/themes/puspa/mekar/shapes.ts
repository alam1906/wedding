/**
 * Procedural cut-paper geometry for the Mekar theme. Everything is drawn around (0, 0) so that CSS transforms
 * (with `transform-box: view-box; transform-origin: 0 0`) pivot petals on the flower centre. Shapes are
 * deliberately a little irregular (seeded jitter) so they read as hand-cut paper, not vector clip-art.
 */

/** Small deterministic PRNG (mulberry32). */
export function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

const f = (n: number) => Math.round(n * 10) / 10;

export type PetalShape = 'round' | 'point' | 'broad' | 'notch' | 'spoon';

/** One petal pointing up (towards negative y), its base on the origin. `width` is roughly the half width. */
export function petalPath(shape: PetalShape, length: number, width: number, random: () => number) {
	const j = (amount: number) => 1 + (random() - 0.5) * amount;
	const L = length * j(0.12);
	const W = width * j(0.18);
	const lean = (random() - 0.5) * W * 0.35;
	const a = j(0.2);
	const b = j(0.2);
	switch (shape) {
		case 'point':
			return `M0 0C${f(W * 1.25 * a)} ${f(-L * 0.12)} ${f(W * 0.95 * b)} ${f(-L * 0.7)} ${f(lean)} ${f(-L)}C${f(-W * 0.95 * a)} ${f(-L * 0.7)} ${f(-W * 1.25 * b)} ${f(-L * 0.12)} 0 0Z`;
		case 'broad':
			return `M0 0C${f(W * 1.5 * a)} ${f(-L * 0.02)} ${f(W * 1.55 * b)} ${f(-L * 1.04)} ${f(lean)} ${f(-L)}C${f(-W * 1.55 * a)} ${f(-L * 1.04)} ${f(-W * 1.5 * b)} ${f(-L * 0.02)} 0 0Z`;
		case 'notch':
			return `M0 0C${f(W * 1.05 * a)} ${f(-L * 0.18)} ${f(W * 1.5 * b)} ${f(-L * 0.86)} ${f(W * 0.62)} ${f(-L)}Q${f(W * 0.3)} ${f(-L * 0.93)} ${f(lean)} ${f(-L * 0.83)}Q${f(-W * 0.3)} ${f(-L * 0.93)} ${f(-W * 0.62)} ${f(-L)}C${f(-W * 1.5 * a)} ${f(-L * 0.86)} ${f(-W * 1.05 * b)} ${f(-L * 0.18)} 0 0Z`;
		case 'spoon':
			return `M0 0C${f(W * 0.3 * a)} ${f(-L * 0.45)} ${f(W * 1.7 * b)} ${f(-L * 1.02)} ${f(lean)} ${f(-L)}C${f(-W * 1.7 * a)} ${f(-L * 1.02)} ${f(-W * 0.3 * b)} ${f(-L * 0.45)} 0 0Z`;
		default:
			return `M0 0C${f(W * 1.0 * a)} ${f(-L * 0.15)} ${f(W * 1.55 * b)} ${f(-L * 1.0)} ${f(lean)} ${f(-L)}C${f(-W * 1.55 * a)} ${f(-L * 1.0)} ${f(-W * 1.0 * b)} ${f(-L * 0.15)} 0 0Z`;
	}
}

export type BloomKind = 'dahlia' | 'poppy' | 'cosmos' | 'aster' | 'ranunculus';

type RingSpec = {
	count: number;
	length: number;
	width: number;
	shape: PetalShape;
	/** Indexes into the bloom's colour list, cycled per petal. */
	colors: number[];
	offset?: number;
};

const BLOOMS: Record<BloomKind, { rings: RingSpec[]; center: number; dots: number }> = {
	dahlia: {
		rings: [
			{ count: 13, length: 104, width: 19, shape: 'round', colors: [0] },
			{ count: 11, length: 76, width: 17, shape: 'round', colors: [1], offset: 0.5 },
			{ count: 8, length: 48, width: 15, shape: 'round', colors: [0], offset: 0.25 }
		],
		center: 19,
		dots: 7
	},
	poppy: {
		rings: [
			{ count: 5, length: 102, width: 46, shape: 'broad', colors: [0] },
			{ count: 5, length: 70, width: 34, shape: 'broad', colors: [1], offset: 0.5 }
		],
		center: 23,
		dots: 10
	},
	cosmos: {
		rings: [{ count: 8, length: 104, width: 30, shape: 'notch', colors: [0, 1] }],
		center: 21,
		dots: 8
	},
	aster: {
		rings: [
			{ count: 20, length: 104, width: 9, shape: 'point', colors: [0] },
			{ count: 16, length: 76, width: 9, shape: 'point', colors: [1], offset: 0.5 }
		],
		center: 22,
		dots: 9
	},
	ranunculus: {
		rings: [
			{ count: 7, length: 102, width: 40, shape: 'broad', colors: [0] },
			{ count: 6, length: 78, width: 34, shape: 'broad', colors: [1], offset: 0.4 },
			{ count: 5, length: 52, width: 27, shape: 'broad', colors: [0], offset: 0.15 }
		],
		center: 15,
		dots: 0
	}
};

export type BloomPetal = { angle: number; d: string; color: number };
export type BloomGeometry = {
	rings: BloomPetal[][];
	center: number;
	dots: { x: number; y: number; r: number }[];
};

export function bloomGeometry(kind: BloomKind, seed: number): BloomGeometry {
	const random = rng(seed * 7919 + kind.length);
	const spec = BLOOMS[kind];
	const start = random() * 360;
	const rings = spec.rings.map((ring) =>
		Array.from({ length: ring.count }, (_, index) => ({
			angle: f(start + ((index + (ring.offset ?? 0)) * 360) / ring.count + (random() - 0.5) * 6),
			d: petalPath(ring.shape, ring.length, ring.width, random),
			color: ring.colors[index % ring.colors.length]
		}))
	);
	const dots = Array.from({ length: spec.dots }, (_, index) => {
		const angle = (index / spec.dots) * Math.PI * 2 + random() * 0.4;
		const distance = spec.center * (0.5 + random() * 0.18);
		return {
			x: f(Math.cos(angle) * distance),
			y: f(Math.sin(angle) * distance),
			r: f(spec.center * (0.11 + random() * 0.05))
		};
	});
	return { rings, center: spec.center, dots };
}

/** Closed Catmull-Rom spline through the points, as cubic Béziers. */
function smoothClosed(points: [number, number][]) {
	const n = points.length;
	let d = `M${f(points[0][0])} ${f(points[0][1])}`;
	for (let i = 0; i < n; i++) {
		const p0 = points[(i - 1 + n) % n];
		const p1 = points[i];
		const p2 = points[(i + 1) % n];
		const p3 = points[(i + 2) % n];
		d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
	}
	return d + 'Z';
}

/**
 * A Matisse "algue" frond: a curved axis with rounded lobes cut alternately on both sides. Grows from the
 * origin upwards; the base is a short stalk.
 */
export function frondPath(
	seed: number,
	{
		length = 300,
		width = 60,
		lobes = 5,
		bend = 40
	}: Partial<Record<'length' | 'width' | 'lobes' | 'bend', number>> = {}
) {
	const random = rng(seed * 104729 + 11);
	const steps = lobes * 7;
	const phase = 0.35 + random() * 0.3;
	const right: [number, number][] = [];
	const left: [number, number][] = [];
	for (let s = 0; s <= steps; s++) {
		const t = s / steps;
		const x = bend * t * t;
		const y = -length * t;
		const dx = 2 * bend * t;
		const dy = -length;
		const size = Math.hypot(dx, dy);
		const nx = -dy / size;
		const ny = dx / size;
		const envelope = Math.sin(Math.PI * Math.min(1, Math.pow(t, 0.75))) * width;
		const lobeRight = 0.42 + 0.58 * Math.abs(Math.sin(t * lobes * Math.PI));
		const lobeLeft = 0.42 + 0.58 * Math.abs(Math.sin((t + phase / lobes) * lobes * Math.PI));
		const wr = envelope * lobeRight * (0.92 + random() * 0.12) + 3;
		const wl = envelope * lobeLeft * (0.92 + random() * 0.12) + 3;
		right.push([x + nx * wr, y + ny * wr]);
		left.push([x - nx * wl, y - ny * wl]);
	}
	const tip: [number, number] = [bend * 1.02, -length * 1.03];
	const points: [number, number][] = [
		[3, 26],
		...right.slice(1, -1),
		tip,
		...left.slice(1, -1).reverse(),
		[-3, 26]
	];
	return smoothClosed(points);
}

/** Scalloped badge outline (a flat paper rosette) centred on the origin. */
export function scallopPath(radius: number, bumps: number, depth = 0.1) {
	const points: string[] = [];
	const steps = bumps * 12;
	for (let i = 0; i < steps; i++) {
		const angle = (i / steps) * Math.PI * 2;
		const r = radius * (1 - depth + depth * Math.abs(Math.cos((bumps * angle) / 2)));
		points.push(`${f(Math.cos(angle) * r)} ${f(Math.sin(angle) * r)}`);
	}
	return `M${points.join('L')}Z`;
}

/** Matisse "Jazz" star: an irregular cut-paper star with `rays` uneven points. */
export function starPath(seed: number, radius = 50, rays = 6) {
	const random = rng(seed * 31337 + 5);
	const points: string[] = [];
	for (let i = 0; i < rays * 2; i++) {
		const angle = (i / (rays * 2)) * Math.PI * 2 + (random() - 0.5) * 0.35;
		const r = i % 2 ? radius * (0.32 + random() * 0.12) : radius * (0.82 + random() * 0.2);
		points.push(`${f(Math.cos(angle) * r)} ${f(Math.sin(angle) * r)}`);
	}
	return `M${points.join('L')}Z`;
}

/**
 * Character count of the widest line the stacked names can produce ("Groom" / "& Bride"). Names may wrap at
 * spaces, so only the longest word counts; the bride's first word shares its line with the ampersand.
 */
export function nameMeasure(groom: string, bride: string) {
	const words = (name: string) => name.split(/\s+/).filter(Boolean);
	const longest = (name: string) => Math.max(0, ...words(name).map((word) => word.length));
	const brideFirst = (words(bride)[0] ?? '').length + 2;
	return Math.max(longest(groom), longest(bride), brideFirst, 5);
}

/** Longest word of a single name, for fitting display headings without breaking words. */
export function longestWord(name: string) {
	return Math.max(4, ...name.split(/\s+/).map((word) => word.length));
}
