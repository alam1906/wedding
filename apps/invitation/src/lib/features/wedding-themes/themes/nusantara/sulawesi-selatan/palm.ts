// Deterministic coconut-palm geometry (SSR-safe) for the Bugis shore scene.
type Point = [number, number];

const round = (n: number) => Math.round(n * 10) / 10;
const join = (points: Point[]) => points.map((p) => `${round(p[0])} ${round(p[1])}`).join(' L');

function bezier(s: Point, c: Point, e: Point, t: number): Point {
	const u = 1 - t;
	return [
		u * u * s[0] + 2 * u * t * c[0] + t * t * e[0],
		u * u * s[1] + 2 * u * t * c[1] + t * t * e[1]
	];
}

function unitNormal(s: Point, c: Point, e: Point, t: number): { tx: number; ty: number } {
	const dx = 2 * (1 - t) * (c[0] - s[0]) + 2 * t * (e[0] - c[0]);
	const dy = 2 * (1 - t) * (c[1] - s[1]) + 2 * t * (e[1] - c[1]);
	const length = Math.hypot(dx, dy) || 1;
	return { tx: dx / length, ty: dy / length };
}

/** A feathery, drooping frond from (x, y). Angle in degrees: 0 = right, -90 = up. */
export function frond(
	x: number,
	y: number,
	angle: number,
	length: number,
	droop: number,
	width: number
): string {
	const a = (angle * Math.PI) / 180;
	const s: Point = [x, y];
	const c: Point = [
		x + Math.cos(a) * length * 0.55,
		y + Math.sin(a) * length * 0.55 - length * 0.14
	];
	const e: Point = [x + Math.cos(a) * length, y + Math.sin(a) * length + droop];
	const count = 14;
	const upper: Point[] = [];
	const lower: Point[] = [];
	for (let k = 1; k <= count; k++) {
		const t = k / (count + 1);
		const p = bezier(s, c, e, t);
		const notch = bezier(s, c, e, t - 0.5 / (count + 1));
		const { tx, ty } = unitNormal(s, c, e, t);
		const leaf = width * Math.pow(Math.sin(Math.PI * Math.min(t * 1.12, 1)), 0.55) * (1 - 0.3 * t);
		for (const side of [1, -1]) {
			const target = side === 1 ? upper : lower;
			target.push([notch[0] - ty * side * leaf * 0.1, notch[1] + tx * side * leaf * 0.1]);
			target.push([
				p[0] - ty * side * leaf + tx * leaf * 0.5,
				p[1] + tx * side * leaf + ty * leaf * 0.5 + leaf * 0.6
			]);
		}
	}
	return `M${join([s, ...upper, e, ...lower.reverse()])} Z`;
}

const CROWN = [
	{ a: -176, l: 1, d: 0.62 },
	{ a: -148, l: 0.92, d: 0.42 },
	{ a: -120, l: 0.78, d: 0.22 },
	{ a: -92, l: 0.66, d: 0.1 },
	{ a: -62, l: 0.8, d: 0.24 },
	{ a: -34, l: 0.94, d: 0.44 },
	{ a: -6, l: 1, d: 0.64 },
	{ a: 24, l: 0.82, d: 0.6 },
	{ a: 156, l: 0.82, d: 0.6 }
];

export type Palm = { body: string; rings: string; fronds: string[]; crown: Point };

/** A curved, tapering trunk from (x, y) rising `height` and leaning `lean`, with a frond crown. */
export function palm(x: number, y: number, height: number, lean: number, size: number): Palm {
	const s: Point = [x, y];
	const e: Point = [x + lean, y - height];
	const c: Point = [x + lean * 0.1, y - height * 0.6];
	const base = size * 0.075;
	const top = size * 0.042;
	const left: Point[] = [];
	const right: Point[] = [];
	let rings = '';
	for (let i = 0; i <= 14; i++) {
		const t = i / 14;
		const p = bezier(s, c, e, t);
		const { tx, ty } = unitNormal(s, c, e, t);
		const w = base + (top - base) * t;
		left.push([p[0] + ty * w, p[1] - tx * w]);
		right.push([p[0] - ty * w, p[1] + tx * w]);
	}
	for (let t = 0.05; t < 0.96; t += 0.045) {
		const p = bezier(s, c, e, t);
		const { tx, ty } = unitNormal(s, c, e, t);
		const w = base + (top - base) * t;
		rings += `M${round(p[0] + ty * w)} ${round(p[1] - tx * w)} Q${round(p[0] + tx * 3)} ${round(p[1] + ty * 3 + 2)} ${round(p[0] - ty * w)} ${round(p[1] + tx * w)} `;
	}
	const fronds = CROWN.map((f) =>
		frond(e[0], e[1], f.a + lean * 0.04, size * f.l, size * f.d, size * 0.17)
	);
	return {
		body: `M${join([...left, ...right.reverse()])} Z`,
		rings: rings.trim(),
		fronds,
		crown: e
	};
}
