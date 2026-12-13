/**
 * Procedural still-life flora for the Floral Noir theme.
 *
 * Every flower is built from petals in its own local space and then transformed into the painting's
 * global coordinates here (not with SVG transforms), so that each petal's `objectBoundingBox` gradient keeps
 * the single warm light source in the upper-left of the canvas — the chiaroscuro look of a Dutch still life.
 * Everything is deterministic (seeded) so server and client render identical markup.
 */

type Mat = [number, number, number, number, number, number];

export type Shape = {
	d: string;
	/** Gradient key (resolved to `url(#uid-key)`) or a literal colour. */
	fill?: string;
	stroke?: string;
	sw?: number;
	o?: number;
	/** Stroke opacity. */
	so?: number;
	clip?: string;
};

export type Painting = {
	viewBox: string;
	width: number;
	height: number;
	shapes: Shape[];
	clips: { key: string; d: string }[];
	/** Light source in viewBox fractions (for the chiaroscuro overlay). */
	light: [number, number];
	backdrop: boolean;
};

export type Tone = 'cream' | 'blush' | 'crimson' | 'coral' | 'butter' | 'ivory';

/** hi / mid / lo stops for each flower tone. */
export const TONES: Record<Tone, [string, string, string]> = {
	cream: ['#fff6e8', '#e9cfae', '#6f5038'],
	blush: ['#fbe0d6', '#d99a90', '#5a2629'],
	crimson: ['#e0646a', '#9c2f3b', '#2e0a10'],
	coral: ['#ffc08c', '#de6f45', '#561a0f'],
	butter: ['#fff0b8', '#dcb65a', '#5f4212'],
	ivory: ['#fffaf0', '#e6d6bf', '#6e5a45']
};

export const LEAVES: Record<'leaf' | 'leafDark' | 'sage', [string, string]> = {
	leaf: ['#5a6a2a', '#0c1105'],
	leafDark: ['#36421b', '#060904'],
	sage: ['#62704a', '#0c100a']
};

const round = (n: number) => Math.round(n * 10) / 10;
const rad = (deg: number) => (deg * Math.PI) / 180;

function mul(a: Mat, b: Mat): Mat {
	return [
		a[0] * b[0] + a[2] * b[1],
		a[1] * b[0] + a[3] * b[1],
		a[0] * b[2] + a[2] * b[3],
		a[1] * b[2] + a[3] * b[3],
		a[0] * b[4] + a[2] * b[5] + a[4],
		a[1] * b[4] + a[3] * b[5] + a[5]
	];
}

/** Translate · rotate · scale (scale applied first, in the local frame). */
function frame(x: number, y: number, rot = 0, sx = 1, sy = 1): Mat {
	const c = Math.cos(rad(rot));
	const s = Math.sin(rad(rot));
	return [c * sx, s * sx, -s * sy, c * sy, x, y];
}

class Pen {
	#m: Mat;
	#out: string[] = [];
	constructor(m: Mat) {
		this.#m = m;
	}
	#p(x: number, y: number) {
		const [a, b, c, d, e, f] = this.#m;
		return `${round(a * x + c * y + e)} ${round(b * x + d * y + f)}`;
	}
	M(x: number, y: number) {
		this.#out.push(`M${this.#p(x, y)}`);
		return this;
	}
	L(x: number, y: number) {
		this.#out.push(`L${this.#p(x, y)}`);
		return this;
	}
	Q(x1: number, y1: number, x: number, y: number) {
		this.#out.push(`Q${this.#p(x1, y1)} ${this.#p(x, y)}`);
		return this;
	}
	C(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
		this.#out.push(`C${this.#p(x1, y1)} ${this.#p(x2, y2)} ${this.#p(x, y)}`);
		return this;
	}
	Z() {
		this.#out.push('Z');
		return this.toString();
	}
	toString() {
		return this.#out.join('');
	}
}

function rng(seed: number) {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/* ------------------------------------------------------------------ petal primitives (local, pointing up) */

function cupPetal(m: Mat, len: number, wid: number, notch = 0) {
	return new Pen(m)
		.M(0, 0)
		.C(-wid * 0.95, -len * 0.08, -wid * 1.08, -len * 0.74, -wid * 0.46, -len * 0.97)
		.Q(0, -len * (1.05 - notch), wid * 0.46, -len * 0.97)
		.C(wid * 1.08, -len * 0.74, wid * 0.95, -len * 0.08, 0, 0)
		.Z();
}

function rufflePetal(m: Mat, len: number, wid: number, rand: () => number) {
	const pen = new Pen(m)
		.M(0, 0)
		.C(-wid * 0.9, -len * 0.18, -wid * 1.12, -len * 0.66, -wid * 0.82, -len * 0.9);
	const bumps = 4;
	let x = -wid * 0.82;
	let y = -len * 0.9;
	for (let i = 1; i <= bumps; i++) {
		const nx = -wid * 0.82 + (wid * 1.64 * i) / bumps;
		const arc = Math.sin((Math.PI * i) / bumps - Math.PI / (2 * bumps));
		const ny = -len * (0.9 + 0.08 * arc);
		const peak = -len * (0.98 + 0.06 * arc + rand() * 0.06);
		pen.Q((x + nx) / 2, peak, nx, ny);
		x = nx;
		y = ny;
	}
	void y;
	return pen.C(wid * 1.12, -len * 0.66, wid * 0.9, -len * 0.18, 0, 0).Z();
}

/** A tapered crescent hugging a circle — used for the rose's spiral lips. */
function crescent(m: Mat, cx: number, cy: number, rho: number, a0: number, a1: number, t: number) {
	const steps = 14;
	const pen = new Pen(m);
	for (let i = 0; i <= steps; i++) {
		const u = i / steps;
		const a = rad(a0 + (a1 - a0) * u);
		const x = cx + Math.cos(a) * rho;
		const y = cy + Math.sin(a) * rho;
		if (i === 0) pen.M(x, y);
		else pen.L(x, y);
	}
	for (let i = steps; i >= 0; i--) {
		const u = i / steps;
		const a = rad(a0 + (a1 - a0) * u);
		const r = rho - t * Math.sin(Math.PI * u);
		pen.L(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
	}
	return pen.Z();
}

function ellipse(m: Mat, cx: number, cy: number, rx: number, ry: number) {
	const k = 0.5523;
	return new Pen(m)
		.M(cx - rx, cy)
		.C(cx - rx, cy - ry * k, cx - rx * k, cy - ry, cx, cy - ry)
		.C(cx + rx * k, cy - ry, cx + rx, cy - ry * k, cx + rx, cy)
		.C(cx + rx, cy + ry * k, cx + rx * k, cy + ry, cx, cy + ry)
		.C(cx - rx * k, cy + ry, cx - rx, cy + ry * k, cx - rx, cy)
		.Z();
}

/* ------------------------------------------------------------------ flowers */

const edge = (tone: Tone, so = 0.55) => ({ stroke: TONES[tone][2], sw: 0.7, so });

function rose(x: number, y: number, r: number, rot: number, tone: Tone, squash = 0.86): Shape[] {
	const base = frame(x, y, rot, 1, squash);
	const out: Shape[] = [];
	for (let i = 0; i < 5; i++) {
		out.push({
			d: cupPetal(mul(base, frame(0, 0, i * 72 + 18)), r, r * 0.64, 0.05),
			fill: tone,
			...edge(tone)
		});
	}
	for (let i = 0; i < 5; i++) {
		out.push({
			d: cupPetal(mul(base, frame(0, 0, i * 72 + 54)), r * 0.8, r * 0.52, 0.04),
			fill: tone,
			...edge(tone, 0.45)
		});
	}
	// the bowl and its shadowed opening
	out.push({ d: ellipse(base, 0, r * 0.02, r * 0.56, r * 0.52), fill: tone, ...edge(tone, 0.4) });
	out.push({ d: ellipse(base, -r * 0.02, -r * 0.1, r * 0.4, r * 0.3), fill: `${tone}-in` });
	// spiral lips, tightening towards the heart
	const lips: [number, number, number, number, number][] = [
		[0, -0.06, 0.42, 160, 380],
		[0.03, -0.1, 0.3, 300, 520],
		[-0.02, -0.12, 0.2, 60, 290],
		[0.01, -0.12, 0.11, 200, 430]
	];
	for (const [ox, oy, rho, a0, a1] of lips) {
		out.push({
			d: crescent(base, ox * r, oy * r, rho * r, a0, a1, rho * r * 0.42),
			fill: tone,
			...edge(tone, 0.6)
		});
	}
	out.push({ d: ellipse(base, 0, -r * 0.12, r * 0.04, r * 0.03), fill: TONES[tone][2], o: 0.8 });
	return out;
}

function peony(x: number, y: number, r: number, rot: number, tone: Tone, seed: number): Shape[] {
	const rand = rng(seed);
	const base = frame(x, y, rot, 1, 0.8);
	const out: Shape[] = [];
	const rings: [number, number, number, number][] = [
		[9, 1, 0.44, 0],
		[8, 0.82, 0.4, 20],
		[7, 0.62, 0.36, 8]
	];
	for (const [n, len, wid, off] of rings) {
		for (let i = 0; i < n; i++) {
			const a = off + (360 / n) * i + (rand() - 0.5) * 14;
			const l = r * len * (0.92 + rand() * 0.14);
			out.push({
				d: rufflePetal(mul(base, frame(0, 0, a)), l, r * wid, rand),
				fill: tone,
				...edge(tone, 0.4)
			});
		}
	}
	// crumpled heart
	out.push({ d: ellipse(base, 0, -r * 0.05, r * 0.26, r * 0.22), fill: `${tone}-in`, o: 0.5 });
	for (let i = 0; i < 14; i++) {
		const a = rand() * 360;
		const ox = (rand() - 0.5) * r * 0.24;
		const oy = (rand() - 0.6) * r * 0.22;
		out.push({
			d: rufflePetal(mul(base, frame(ox, oy, a)), r * (0.2 + rand() * 0.2), r * 0.16, rand),
			fill: tone,
			...edge(tone, 0.5)
		});
	}
	return out;
}

function ranunculus(x: number, y: number, r: number, rot: number, tone: Tone): Shape[] {
	const base = frame(x, y, rot, 1, 0.84);
	const out: Shape[] = [];
	for (let i = 0; i < 6; i++) {
		out.push({
			d: cupPetal(mul(base, frame(0, 0, i * 60 + 10)), r, r * 0.6, 0.02),
			fill: tone,
			...edge(tone, 0.5)
		});
	}
	// tightly packed inner layers, each a ring of small cupped petals
	const layers: [number, number, number][] = [
		[8, 0.8, 0.5],
		[7, 0.64, 0.46],
		[6, 0.5, 0.42],
		[5, 0.36, 0.4],
		[4, 0.24, 0.38]
	];
	layers.forEach(([n, len, wid], k) => {
		for (let i = 0; i < n; i++) {
			out.push({
				d: cupPetal(
					mul(base, frame(0, -k * r * 0.05, i * (360 / n) + k * 17)),
					r * len,
					r * len * wid * 1.6,
					0.06
				),
				fill: tone,
				...edge(tone, 0.5)
			});
		}
	});
	out.push({ d: ellipse(base, 0, -r * 0.22, r * 0.07, r * 0.06), fill: '#3c4a1f', o: 0.9 });
	return out;
}

function tulip(
	x: number,
	y: number,
	h: number,
	rot: number,
	tone: Tone,
	flame: Tone | null,
	key: string,
	seed: number
): { shapes: Shape[]; clips: { key: string; d: string }[] } {
	const m = frame(x, y, rot);
	const w = h * 0.66;
	const rand = rng(seed);
	const shapes: Shape[] = [];
	const clips: { key: string; d: string }[] = [];
	// sepal/base knot
	shapes.push({ d: ellipse(m, 0, -h * 0.02, w * 0.12, h * 0.06), fill: 'leafDark' });
	// inner back petal (shadowed)
	shapes.push({
		d: new Pen(m)
			.M(-w * 0.42, -h * 0.38)
			.C(-w * 0.52, -h * 0.82, -w * 0.16, -h * 1.02, 0, -h * 1.04)
			.C(w * 0.16, -h * 1.02, w * 0.52, -h * 0.82, w * 0.42, -h * 0.38)
			.Z(),
		fill: `${tone}-in`,
		...edge(tone, 0.6)
	});
	const petals = [
		new Pen(m)
			.M(0, 0)
			.C(-w * 0.62, -h * 0.02, -w * 0.66, -h * 0.6, -w * 0.36, -h * 0.97)
			.C(-w * 0.2, -h * 0.8, w * 0.04, -h * 0.62, w * 0.1, -h * 0.4)
			.C(w * 0.12, -h * 0.2, w * 0.08, -h * 0.05, 0, 0)
			.Z(),
		new Pen(m)
			.M(0, 0)
			.C(w * 0.62, -h * 0.02, w * 0.66, -h * 0.6, w * 0.36, -h * 0.97)
			.C(w * 0.2, -h * 0.8, -w * 0.04, -h * 0.62, -w * 0.1, -h * 0.4)
			.C(-w * 0.12, -h * 0.2, -w * 0.08, -h * 0.05, 0, 0)
			.Z(),
		new Pen(m)
			.M(0, 0)
			.C(-w * 0.5, -h * 0.05, -w * 0.46, -h * 0.68, 0, -h * 0.99)
			.C(w * 0.46, -h * 0.68, w * 0.5, -h * 0.05, 0, 0)
			.Z()
	];
	petals.forEach((d, index) => {
		shapes.push({ d, fill: tone, ...edge(tone, 0.6) });
		if (!flame) return;
		const clip = `${key}-${index}`;
		clips.push({ key: clip, d });
		const cx = index === 0 ? -w * 0.25 : index === 1 ? w * 0.25 : 0;
		for (let f = 0; f < 6; f++) {
			const spread = (f - 2.5) / 2.5;
			const x0 = cx + spread * w * 0.08;
			const x1 = cx + spread * w * 0.34 + (rand() - 0.5) * w * 0.08;
			const y1 = -h * (0.78 + rand() * 0.22);
			const width = w * (0.035 + rand() * 0.05);
			const pen = new Pen(m).M(x0 - width * 0.3, -h * 0.12);
			pen.Q(x0 + (x1 - x0) * 0.3 - width, y1 * 0.55, x1, y1);
			pen.Q(x0 + (x1 - x0) * 0.3 + width, y1 * 0.55, x0 + width * 0.3, -h * 0.12);
			shapes.push({ d: pen.Z(), fill: TONES[flame][1], o: 0.88, clip });
		}
	});
	// sheen along the front petal
	shapes.push({
		d: new Pen(m)
			.M(-w * 0.3, -h * 0.2)
			.Q(-w * 0.36, -h * 0.62, -w * 0.08, -h * 0.9)
			.toString(),
		stroke: TONES[tone][0],
		sw: 1.6,
		o: 0.5
	});
	return { shapes, clips };
}

function bud(x: number, y: number, s: number, rot: number, tone: Tone): Shape[] {
	const m = frame(x, y, rot);
	return [
		{
			d: new Pen(m)
				.M(0, 0)
				.C(-s * 0.55, -s * 0.2, -s * 0.4, -s * 0.85, 0, -s * 1.1)
				.C(s * 0.4, -s * 0.85, s * 0.55, -s * 0.2, 0, 0)
				.Z(),
			fill: tone,
			...edge(tone, 0.6)
		},
		{
			d: new Pen(m)
				.M(0, 0)
				.C(-s * 0.5, -s * 0.12, -s * 0.5, -s * 0.5, -s * 0.18, -s * 0.78)
				.C(-s * 0.22, -s * 0.4, -s * 0.05, -s * 0.15, 0, 0)
				.Z(),
			fill: 'leaf'
		},
		{
			d: new Pen(m)
				.M(0, 0)
				.C(s * 0.5, -s * 0.12, s * 0.5, -s * 0.5, s * 0.2, -s * 0.7)
				.C(s * 0.22, -s * 0.4, s * 0.05, -s * 0.15, 0, 0)
				.Z(),
			fill: 'leafDark'
		}
	];
}

/** Small jasmine (melati) star blossom. */
function blossom(x: number, y: number, r: number, rot: number): Shape[] {
	const out: Shape[] = [];
	for (let i = 0; i < 6; i++) {
		out.push({
			d: cupPetal(frame(x, y, rot + i * 60, 1, 1), r, r * 0.42, 0.1),
			fill: 'ivory',
			...edge('ivory', 0.35)
		});
	}
	out.push({ d: ellipse(frame(x, y), 0, 0, r * 0.16, r * 0.16), fill: '#c9a35b' });
	return out;
}

function leaf(
	x: number,
	y: number,
	len: number,
	w: number,
	rot: number,
	bend: number,
	tone: keyof typeof LEAVES
): Shape[] {
	const m = frame(x, y, rot);
	const b = bend;
	const blade = new Pen(m)
		.M(0, 0)
		.C(w * 1.1 + b * 0.3, -len * 0.25, w * 0.9 + b, -len * 0.7, b * 1.2, -len)
		.C(-w * 0.9 + b, -len * 0.7, -w * 1.1 + b * 0.3, -len * 0.25, 0, 0)
		.Z();
	const half = new Pen(m)
		.M(0, 0)
		.Q(b * 0.6, -len * 0.5, b * 1.2, -len)
		.C(w * 0.9 + b, -len * 0.7, w * 1.1 + b * 0.3, -len * 0.25, 0, 0)
		.Z();
	const rib = new Pen(m)
		.M(0, 0)
		.Q(b * 0.6, -len * 0.5, b * 1.2, -len)
		.toString();
	const veins: Shape[] = [];
	for (let i = 1; i <= 4; i++) {
		const u = i / 5;
		const px = b * 1.2 * u * u + b * 0.6 * 2 * u * (1 - u);
		const py = -len * u;
		const reach = w * 0.72 * Math.sin(Math.PI * (u * 0.85 + 0.05));
		for (const side of [-1, 1]) {
			veins.push({
				d: new Pen(m)
					.M(px, py)
					.Q(px + side * reach * 0.55, py - len * 0.03, px + side * reach, py - len * 0.09)
					.toString(),
				stroke: LEAVES[tone][0],
				sw: 0.6,
				o: 0.35
			});
		}
	}
	return [
		{ d: blade, fill: tone },
		{ d: half, fill: '#000', o: 0.22 },
		{ d: rib, stroke: LEAVES[tone][0], sw: 0.9, o: 0.55 },
		...veins
	];
}

function stem(d: string, sw = 3.2): Shape {
	return { d, stroke: '#26301a', sw, o: 1 };
}

/** A fallen petal lying on the ledge, seen at a grazing angle. */
function fallenPetal(x: number, y: number, s: number, rot: number, tone: Tone): Shape[] {
	return [
		{ d: cupPetal(frame(x, y, rot, 1, 0.42), s, s * 0.62, 0.08), fill: tone, ...edge(tone, 0.6) }
	];
}

function butterfly(x: number, y: number, s: number, rot: number): Shape[] {
	const m = frame(x, y, rot);
	const wing = (dir: 1 | -1): Shape[] => [
		{
			d: new Pen(m)
				.M(0, -s * 0.05)
				.C(dir * s * 0.4, -s * 0.9, dir * s * 1.1, -s * 0.85, dir * s * 1.0, -s * 0.35)
				.C(dir * s * 0.92, -s * 0.12, dir * s * 0.4, -s * 0.05, 0, 0)
				.Z(),
			fill: '#2a1a10',
			stroke: '#5a3a22',
			sw: 0.5,
			o: 1
		},
		{
			d: new Pen(m)
				.M(dir * s * 0.28, -s * 0.48)
				.Q(dir * s * 0.62, -s * 0.66, dir * s * 0.86, -s * 0.42)
				.Q(dir * s * 0.6, -s * 0.38, dir * s * 0.28, -s * 0.48)
				.Z(),
			fill: '#d0552d'
		},
		{ d: ellipse(m, dir * s * 0.88, -s * 0.7, s * 0.05, s * 0.05), fill: '#f3ead8' },
		{
			d: new Pen(m)
				.M(0, 0)
				.C(dir * s * 0.5, s * 0.05, dir * s * 0.78, s * 0.4, dir * s * 0.52, s * 0.6)
				.C(dir * s * 0.32, s * 0.58, dir * s * 0.12, s * 0.3, 0, 0)
				.Z(),
			fill: '#2c1c12',
			stroke: '#5a3a22',
			sw: 0.5
		},
		{
			d: new Pen(m)
				.M(dir * s * 0.42, s * 0.5)
				.Q(dir * s * 0.62, s * 0.46, dir * s * 0.6, s * 0.3)
				.toString(),
			stroke: '#d0552d',
			sw: s * 0.08
		}
	];
	return [
		...wing(-1),
		...wing(1),
		{ d: ellipse(m, 0, s * 0.05, s * 0.06, s * 0.32), fill: '#0d0805' },
		{
			d: new Pen(m)
				.M(0, -s * 0.22)
				.Q(-s * 0.1, -s * 0.5, -s * 0.22, -s * 0.6)
				.M(0, -s * 0.22)
				.Q(s * 0.1, -s * 0.5, s * 0.22, -s * 0.6)
				.toString(),
			stroke: '#0d0805',
			sw: 0.6
		}
	];
}

/* ------------------------------------------------------------------ compositions */

function ledge(width: number, top: number, height: number): Shape[] {
	return [
		{ d: `M0 ${top}H${width}V${top + 24}H0Z`, fill: 'ledgeTop' },
		{ d: `M0 ${top + 24}H${width}V${height}H0Z`, fill: 'ledgeFront' },
		{ d: `M0 ${top + 24}H${width}`, stroke: '#7a6248', sw: 0.8, o: 0.45 },
		{ d: `M0 ${top + 0.5}H${width}`, stroke: '#000', sw: 1, o: 0.5 }
	];
}

function vase(cx: number, top: number, k = 1): Shape[] {
	const p = (dx: number, dy: number) => `${round(cx + dx * k)} ${round(top + dy * k)}`;
	const body = `M${p(-62, 3)}C${p(-54, 25)} ${p(-50, 21)} ${p(-64, 43)}C${p(-90, 78)} ${p(-82, 115)} ${p(-38, 128)}L${p(-46, 139)}L${p(46, 139)}L${p(38, 128)}C${p(82, 115)} ${p(90, 78)} ${p(64, 43)}C${p(50, 21)} ${p(54, 25)} ${p(62, 3)}Z`;
	return [
		{ d: body, fill: 'vase' },
		{
			d: `M${p(-58, 60)}C${p(-64, 84)} ${p(-56, 104)} ${p(-38, 116)}`,
			stroke: '#f5d9a8',
			sw: 2.4,
			o: 0.28
		},
		{
			d: `M${p(-80, 82)}Q${p(0, 98)} ${p(80, 82)}`,
			stroke: 'gold',
			sw: 1.6,
			o: 0.9
		},
		{
			d: `M${p(-76, 92)}Q${p(0, 108)} ${p(76, 92)}`,
			stroke: 'gold',
			sw: 0.7,
			o: 0.7
		},
		{
			d: ellipse(frame(cx, top + 3 * k), 0, 0, 62 * k, 9 * k),
			fill: '#0c0806',
			stroke: 'gold',
			sw: 1.4
		}
	];
}

function grand(): Painting {
	const shapes: Shape[] = [];
	const clips: { key: string; d: string }[] = [];
	const add = (s: Shape[]) => shapes.push(...s);
	const tul = (...args: Parameters<typeof tulip>) => {
		const t = tulip(...args);
		shapes.push(...t.shapes);
		clips.push(...t.clips);
	};
	add(ledge(600, 700, 760));
	// stems
	shapes.push(
		stem('M300 575C296 450 304 300 292 192'),
		stem('M305 575C330 450 440 340 500 276'),
		stem('M290 575C250 500 160 450 100 444'),
		stem('M296 575C276 400 222 250 196 168', 2.6),
		stem('M302 575C320 400 360 220 372 130', 2.2),
		stem('M310 575C400 560 500 530 540 500', 2.4),
		stem('M312 575C420 590 500 600 548 640', 2)
	);
	// back leaves
	add(leaf(300, 560, 270, 14, -4, -28, 'sage'));
	add(leaf(300, 330, 170, 38, -40, 12, 'leafDark'));
	add(leaf(330, 300, 160, 34, 40, -12, 'leafDark'));
	add(leaf(430, 300, 150, 30, 26, 10, 'leaf'));
	add(leaf(200, 320, 150, 30, -28, -10, 'leaf'));
	add(leaf(250, 250, 130, 26, -8, -12, 'leafDark'));
	add(leaf(262, 440, 180, 40, -74, 16, 'leaf'));
	add(leaf(360, 420, 180, 38, 80, -14, 'sage'));
	add(leaf(470, 470, 140, 30, 104, 12, 'leafDark'));
	add(leaf(160, 470, 130, 30, -104, -10, 'leafDark'));
	add(leaf(420, 220, 120, 26, 60, 8, 'sage'));
	// tulips and buds (furthest back)
	tul(292, 192, 100, 2, 'ivory', 'crimson', 'ta', 11);
	tul(500, 276, 90, 50, 'butter', 'coral', 'tb', 23);
	tul(100, 444, 86, -112, 'blush', 'crimson', 'tc', 37);
	tul(196, 168, 78, -24, 'crimson', 'butter', 'td', 41);
	add(bud(372, 130, 28, 14, 'cream'));
	add(bud(540, 500, 26, 66, 'blush'));
	add(peony(440, 214, 72, 12, 'blush', 19));
	// blossoms
	add(blossom(470, 140, 13, 8));
	add(blossom(492, 118, 10, 30));
	add(blossom(446, 122, 9, -10));
	add(blossom(540, 360, 11, 14));
	add(blossom(556, 336, 8, 40));
	add(blossom(552, 636, 10, 20));
	add(blossom(534, 652, 8, 50));
	add(vase(300, 545, 1.2));
	// main flowers, back to front
	add(ranunculus(138, 296, 46, -12, 'coral'));
	add(ranunculus(470, 412, 44, 14, 'butter'));
	add(rose(408, 318, 66, 10, 'cream'));
	add(ranunculus(96, 372, 30, -30, 'blush'));
	add(rose(380, 504, 60, 22, 'blush'));
	add(peony(262, 352, 114, -10, 'cream', 7));
	add(rose(180, 490, 64, -16, 'crimson'));
	add(ranunculus(292, 536, 34, 8, 'coral'));
	add(blossom(124, 568, 11, 14));
	add(blossom(148, 590, 9, 40));
	// front leaves draping over the rim
	add(leaf(262, 560, 160, 36, -118, -22, 'leaf'));
	add(leaf(336, 560, 150, 32, 124, 24, 'sage'));
	add(leaf(226, 540, 130, 28, -86, 10, 'leafDark'));
	add(leaf(380, 548, 130, 26, 90, -12, 'leaf'));
	add(leaf(304, 566, 104, 22, 174, 12, 'leafDark'));
	// on the ledge
	add(fallenPetal(430, 712, 30, 70, 'crimson'));
	add(fallenPetal(470, 720, 24, 112, 'crimson'));
	add(fallenPetal(398, 724, 20, 20, 'blush'));
	add(bud(520, 714, 24, 96, 'crimson'));
	add(butterfly(112, 690, 34, -14));
	return {
		viewBox: '0 0 600 760',
		width: 600,
		height: 760,
		shapes,
		clips,
		light: [0.3, 0.28],
		backdrop: true
	};
}

function spray(): Painting {
	const shapes: Shape[] = [];
	const clips: { key: string; d: string }[] = [];
	const add = (s: Shape[]) => shapes.push(...s);
	shapes.push(stem('M120 150C220 160 420 160 560 140', 2.6));
	add(leaf(250, 150, 140, 28, -64, -12, 'leafDark'));
	add(leaf(390, 150, 140, 28, 66, 12, 'leafDark'));
	add(leaf(300, 150, 120, 24, -100, 18, 'leaf'));
	add(leaf(350, 152, 124, 26, 104, -16, 'sage'));
	add(leaf(320, 160, 90, 20, 170, 8, 'leaf'));
	add(leaf(220, 166, 110, 22, -120, -10, 'sage'));
	add(leaf(430, 160, 110, 22, 118, 10, 'leaf'));
	const t = tulip(150, 150, 74, -78, 'ivory', 'crimson', 'sa', 5);
	shapes.push(...t.shapes);
	clips.push(...t.clips);
	add(bud(540, 140, 24, 76, 'blush'));
	add(blossom(470, 100, 10, 0));
	add(blossom(490, 120, 8, 30));
	add(blossom(176, 100, 9, 12));
	add(ranunculus(446, 136, 36, 10, 'coral'));
	add(peony(218, 128, 56, -8, 'cream', 3));
	add(rose(322, 134, 50, 6, 'crimson'));
	return {
		viewBox: '0 0 640 250',
		width: 640,
		height: 250,
		shapes,
		clips,
		light: [0.32, 0.2],
		backdrop: false
	};
}

function single(): Painting {
	const shapes: Shape[] = [];
	const clips: { key: string; d: string }[] = [];
	const add = (s: Shape[]) => shapes.push(...s);
	shapes.push(stem('M112 410C104 330 124 230 108 132', 3));
	add(leaf(110, 400, 230, 22, -14, -30, 'sage'));
	add(leaf(114, 380, 170, 20, 18, 24, 'leaf'));
	const t = tulip(108, 134, 96, -6, 'ivory', 'crimson', 'si', 17);
	shapes.push(...t.shapes);
	clips.push(...t.clips);
	return {
		viewBox: '0 0 220 420',
		width: 220,
		height: 420,
		shapes,
		clips,
		light: [0.25, 0.15],
		backdrop: false
	};
}

export const PAINTINGS = { grand: grand(), spray: spray(), single: single() };
export type PaintingName = keyof typeof PAINTINGS;
