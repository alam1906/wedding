/**
 * Hand-drawn ink geometry for the "Minimalist Ma" theme. Every shape is generated once, deterministically
 * (seeded noise), so the server and the browser render exactly the same brush marks.
 */

type Point = { x: number; y: number };

const round = (value: number) => Math.round(value * 10) / 10;

/** Small seeded PRNG so the dry-brush streaks look random but never change between renders. */
function seeded(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

function normals(points: Point[]) {
	return points.map((_, index) => {
		const a = points[Math.max(0, index - 1)];
		const b = points[Math.min(points.length - 1, index + 1)];
		const dx = b.x - a.x;
		const dy = b.y - a.y;
		const length = Math.hypot(dx, dy) || 1;
		return { x: -dy / length, y: dx / length };
	});
}

/** Closed, smoothed outline (quadratic curves through midpoints). */
function smoothClosed(points: Point[]) {
	const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
	const first = mid(points[0], points[1]);
	let d = `M${round(first.x)} ${round(first.y)}`;
	for (let index = 1; index <= points.length; index++) {
		const point = points[index % points.length];
		const next = mid(point, points[(index + 1) % points.length]);
		d += `Q${round(point.x)} ${round(point.y)} ${round(next.x)} ${round(next.y)}`;
	}
	return `${d}Z`;
}

/** Turns a centre line + a width per point into a filled calligraphic stroke. */
function brushOutline(points: Point[], widths: number[]) {
	const n = normals(points);
	const left = points.map((p, i) => ({
		x: p.x + (n[i].x * widths[i]) / 2,
		y: p.y + (n[i].y * widths[i]) / 2
	}));
	const right = points.map((p, i) => ({
		x: p.x - (n[i].x * widths[i]) / 2,
		y: p.y - (n[i].y * widths[i]) / 2
	}));
	return smoothClosed([...left, ...right.reverse()]);
}

function polyline(points: Point[]) {
	return points.map((p, index) => `${index ? 'L' : 'M'}${round(p.x)} ${round(p.y)}`).join('');
}

/**
 * Dry-brush streaks ("kasure"): fine hairlines inside the stroke, sized relative to the local brush width and
 * denser towards the end where the brush runs out of ink. Drawn black inside the mask, so they become paper.
 */
function streaks(
	points: Point[],
	widths: number[],
	count: number,
	seed: number,
	options: { from: number; rel: [number, number]; length: [number, number] }
) {
	const random = seeded(seed);
	const n = normals(points);
	const last = points.length - 1;
	const result: { d: string; w: number }[] = [];
	for (let k = 0; k < count; k++) {
		const offset = (random() - 0.5) * 1.5;
		const start = options.from + (1 - options.from) * Math.sqrt(random());
		const length =
			(options.length[0] + random() * (options.length[1] - options.length[0])) * (0.4 + start);
		const a = Math.round(start * last);
		const b = Math.min(last, Math.round((start + length) * last));
		if (b - a < 2) continue;
		const segment: Point[] = [];
		let narrowest = Infinity;
		for (let i = a; i <= b; i++) {
			const h = (widths[i] / 2) * offset;
			narrowest = Math.min(narrowest, widths[i]);
			segment.push({ x: points[i].x + n[i].x * h, y: points[i].y + n[i].y * h });
		}
		const rel = options.rel[0] + random() * (options.rel[1] - options.rel[0]) * (0.6 + start);
		result.push({ d: polyline(segment), w: Math.max(0.3, round(narrowest * rel * 10) / 10) });
	}
	return result;
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** The ensō, drawn counter-clockwise from about one o'clock, in a 400 × 400 box. */
export const ENSO = (() => {
	const count = 200;
	const start = (-50 * Math.PI) / 180;
	const sweep = (-336 * Math.PI) / 180;
	const points: Point[] = [];
	const widths: number[] = [];
	for (let i = 0; i < count; i++) {
		const t = i / (count - 1);
		const angle = start + sweep * t;
		const radius = 150 + 4.5 * Math.sin(t * Math.PI * 2.3 + 0.7) - 15 * t * t;
		points.push({ x: 200 + radius * Math.cos(angle), y: 202 + radius * Math.sin(angle) });
		let width: number;
		if (t < 0.05) width = 5 + 31 * Math.sin((Math.PI / 2) * easeOut(t / 0.05));
		else if (t < 0.74) width = 36 - 12 * ((t - 0.05) / 0.69) + 2.2 * Math.sin(t * 19);
		else width = 1.8 + 22.2 * Math.max(0, 1 - (t - 0.74) / 0.26) ** 0.85;
		widths.push(width);
	}
	return {
		body: brushOutline(points, widths),
		spine: polyline(points),
		streaks: streaks(points, widths, 110, 17, {
			from: 0.18,
			rel: [0.02, 0.07],
			length: [0.015, 0.09]
		})
	};
})();

/** A short dry horizontal brush dash used beside section headings (60 × 14 box). */
export const DASH = (() => {
	const count = 48;
	const points: Point[] = [];
	const widths: number[] = [];
	for (let i = 0; i < count; i++) {
		const t = i / (count - 1);
		points.push({ x: 3 + 54 * t, y: 7.6 - 1.6 * Math.sin(t * Math.PI) + 0.5 * t });
		widths.push(
			t < 0.12 ? 3 + 3.4 * easeOut(t / 0.12) : 6.4 * Math.max(0, 1 - (t - 0.12) / 0.88) ** 0.7 + 0.6
		);
	}
	return {
		body: brushOutline(points, widths),
		streaks: streaks(points, widths, 14, 5, { from: 0.3, rel: [0.05, 0.12], length: [0.08, 0.3] })
	};
})();

/** Smooth open curve (Catmull-Rom → cubic Bézier) through the given points. */
function curve(points: [number, number][]) {
	let d = `M${points[0][0]} ${points[0][1]}`;
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[Math.max(0, i - 1)];
		const p1 = points[i];
		const p2 = points[i + 1];
		const p3 = points[Math.min(points.length - 1, i + 2)];
		const c1x = p1[0] + (p2[0] - p0[0]) / 6;
		const c1y = p1[1] + (p2[1] - p0[1]) / 6;
		const c2x = p2[0] - (p3[0] - p1[0]) / 6;
		const c2y = p2[1] - (p3[1] - p1[1]) / 6;
		d += `C${round(c1x)} ${round(c1y)} ${round(c2x)} ${round(c2y)} ${p2[0]} ${p2[1]}`;
	}
	return d;
}

/** Ink-wash mountain ridges (600 × 180 box): far, middle, near. */
export const MOUNTAINS = [
	`${curve([
		[0, 128],
		[48, 112],
		[96, 118],
		[150, 86],
		[196, 64],
		[236, 88],
		[282, 96],
		[330, 74],
		[372, 52],
		[414, 80],
		[470, 96],
		[528, 88],
		[600, 106]
	])}L600 180L0 180Z`,
	`${curve([
		[0, 150],
		[62, 136],
		[118, 112],
		[160, 120],
		[214, 132],
		[268, 108],
		[318, 92],
		[364, 116],
		[430, 128],
		[488, 112],
		[548, 126],
		[600, 134]
	])}L600 180L0 180Z`,
	`${curve([
		[0, 170],
		[80, 160],
		[150, 150],
		[220, 162],
		[300, 154],
		[380, 164],
		[460, 150],
		[540, 158],
		[600, 154]
	])}L600 180L0 180Z`
];

/** A sumi-e bamboo sprig (220 × 150 box): a jointed stem and two clusters of tapered leaves. */
export const BAMBOO = (() => {
	const stroke = (
		from: Point,
		angle: number,
		length: number,
		width: number,
		bend: number,
		profile: (t: number) => number
	) => {
		const a = (angle * Math.PI) / 180;
		const dir = { x: Math.cos(a), y: Math.sin(a) };
		const points: Point[] = [];
		const widths: number[] = [];
		for (let i = 0; i < 24; i++) {
			const t = i / 23;
			const side = bend * Math.sin(Math.PI * t);
			points.push({
				x: from.x + dir.x * length * t - dir.y * side,
				y: from.y + dir.y * length * t + dir.x * side
			});
			widths.push(Math.max(0.2, width * profile(t)));
		}
		return brushOutline(points, widths);
	};
	const leafProfile = (t: number) => Math.sin(Math.PI * Math.min(1, t ** 0.62)) ** 0.9;
	const stemProfile = (t: number) => 1 - 0.35 * t;
	const leaf = (x: number, y: number, angle: number, length: number, width: number, bend: number) =>
		stroke({ x, y }, angle, length, width, bend, leafProfile);
	return {
		stem: [
			stroke({ x: 214, y: 6 }, 160, 62, 3.2, 1.5, stemProfile),
			stroke({ x: 155, y: 28 }, 158, 58, 2.7, -1.2, stemProfile),
			stroke({ x: 101, y: 50 }, 150, 52, 2.2, 1, stemProfile),
			stroke({ x: 155, y: 28 }, 118, 26, 1.2, 2, stemProfile)
		],
		leaves: [
			leaf(152, 31, 104, 52, 6.6, 3),
			leaf(151, 31, 138, 66, 7.4, -5),
			leaf(150, 30, 172, 58, 6.8, -4),
			leaf(97, 54, 96, 56, 6.8, -4),
			leaf(96, 55, 128, 72, 7.6, 6),
			leaf(95, 55, 160, 64, 7, -5),
			leaf(95, 54, 194, 44, 5.6, -3)
		]
	};
})();

/** A single willow leaf, centred on 0,0 (used for the rare falling leaf). */
export const LEAF = 'M0 -13C5 -7 5.5 4 0 13C-5.5 4 -5 -7 0 -13Z';

/** A mizuhiki bow (loops + tails only, 64 × 32 box); the straight cord is drawn in CSS. */
export const BOW =
	'M32 14C25 4 13 3 12 10C11 18 24 19 32 14C40 9 52 10 52 17C52 25 39 24 32 14M32 14C29 20 24 25 19 30M32 14C35 20 40 25 45 30';

/**
 * Pebble silhouettes in objectBoundingBox units (0–1), used to clip gallery photos and to draw the raked
 * ripples around them. A softly squared ellipse with a few low harmonics, so every stone is irregular.
 */
export const PEBBLES = [
	[0.7, 1.9, 4.1, 0.07, 0.04],
	[2.3, 0.4, 1.2, 0.05, 0.05],
	[4.0, 2.8, 5.5, 0.08, 0.03],
	[1.1, 5.2, 2.6, 0.06, 0.045],
	[3.3, 1.4, 0.3, 0.075, 0.035]
].map(([p1, p2, p3, a2, a3]) => {
	const count = 56;
	const raw: Point[] = [];
	for (let i = 0; i < count; i++) {
		const theta = (i / count) * Math.PI * 2;
		const r =
			1 +
			a2 * Math.sin(2 * theta + p1) +
			a3 * Math.sin(3 * theta + p2) +
			0.018 * Math.sin(5 * theta + p3);
		const c = Math.cos(theta);
		const sn = Math.sin(theta);
		raw.push({
			x: Math.sign(c) * Math.abs(c) ** 0.86 * r,
			y: Math.sign(sn) * Math.abs(sn) ** 0.86 * r
		});
	}
	const xs = raw.map((p) => p.x);
	const ys = raw.map((p) => p.y);
	const [minX, maxX, minY, maxY] = [
		Math.min(...xs),
		Math.max(...xs),
		Math.min(...ys),
		Math.max(...ys)
	];
	const points = raw.map((p) => ({
		x: Math.round(((p.x - minX) / (maxX - minX)) * 1000) / 1000,
		y: Math.round(((p.y - minY) / (maxY - minY)) * 1000) / 1000
	}));
	const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
	const f = (n: number) => Math.round(n * 1000) / 1000;
	const first = mid(points[0], points[1]);
	let d = `M${f(first.x)} ${f(first.y)}`;
	for (let i = 1; i <= count; i++) {
		const point = points[i % count];
		const next = mid(point, points[(i + 1) % count]);
		d += `Q${point.x} ${point.y} ${f(next.x)} ${f(next.y)}`;
	}
	return `${d}Z`;
});

/** Washi: soft cloudy formation, sparse long kozo fibres in every direction and a fine grain (320px tile). */
const fibreSvg = (() => {
	const random = seeded(29);
	let fibres = '';
	for (let k = 0; k < 64; k++) {
		const x = random() * 320;
		const y = random() * 320;
		const angle = random() * Math.PI * 2;
		const length = 18 + random() * 70;
		const bend = (random() - 0.5) * length * 0.5;
		const ex = x + Math.cos(angle) * length;
		const ey = y + Math.sin(angle) * length;
		const cx = (x + ex) / 2 - Math.sin(angle) * bend;
		const cy = (y + ey) / 2 + Math.cos(angle) * bend;
		const opacity = round((0.05 + random() * 0.09) * 100) / 100;
		const width = round(0.35 + random() * 0.55);
		fibres += `<path d='M${round(x)} ${round(y)}Q${round(cx)} ${round(cy)} ${round(ex)} ${round(ey)}' stroke-opacity='${opacity}' stroke-width='${width}'/>`;
	}
	const tiles = [-320, 0, 320]
		.flatMap((dx) => [-320, 0, 320].map((dy) => `<use href='#f' x='${dx}' y='${dy}'/>`))
		.join('');
	return `<svg xmlns='http://www.w3.org/2000/svg' width='320' height='320'><filter id='c' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.011' numOctaves='3' seed='5' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .42 0 0 0 0 .36 0 0 0 0 .28 0 0 0 .5 -.2'/></filter><filter id='g' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .3 0 0 0 0 .25 0 0 0 0 .2 .16 0 0 0 -.05'/></filter><rect width='320' height='320' filter='url(#c)' opacity='.5'/><rect width='320' height='320' filter='url(#g)'/><g id='f' fill='none' stroke='#5c5046' stroke-linecap='round'>${fibres}</g>${tiles.replace("<use href='#f' x='0' y='0'/>", '')}</svg>`;
})();

/** Washi fibre texture as a tiling CSS background image. */
export const FIBRE = `url("data:image/svg+xml,${encodeURIComponent(fibreSvg)}")`;
