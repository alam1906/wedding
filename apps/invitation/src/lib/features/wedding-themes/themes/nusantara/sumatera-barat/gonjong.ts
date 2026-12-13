// Geometry for Minangkabau art: gonjong roof horns, kaluak paku curls and suntiang blossoms.
type P = [number, number];

const f = (n: number) => Math.round(n * 10) / 10;
const pt = ([x, y]: P) => `${f(x)} ${f(y)}`;

export type Gonjong = {
	/** Closed outline of one roof segment (two horns, sagging ridge, slightly sagging eave). */
	outline: string;
	/** Just the ridge, horn tip to horn tip. */
	ridge: string;
	/** Thatch courses between ridge and eave (clip them to `outline`). */
	courses: string[];
	tips: P[];
};

/**
 * One gonjong roof segment centred on `cx`: horn tips at cx±tx (height ty), ridge sagging to `ry`,
 * eave corners at cx±ex (height ey). The end edges rise almost vertically then flare into slender horns.
 */
export function gonjong(
	cx: number,
	tx: number,
	ty: number,
	ry: number,
	ex: number,
	ey: number
): Gonjong {
	const h = ey - ty;
	const half = (s: 1 | -1) => {
		const a: P = [cx + s * ex, ey];
		const t: P = [cx + s * tx, ty];
		// The end edge sweeps outwards from the eave, then turns upwards into the horn like a buffalo horn.
		const c1: P = [a[0] + s * (tx - ex) * 0.75, ey - h * 0.1];
		const c2: P = [t[0] + s * (tx - ex) * 0.04, ty + h * 0.46];
		// The ridge drops steeply from the horn, then sags long and low across the middle.
		const c3: P = [t[0] - s * tx * 0.05, ty + (ry - ty) * 0.88];
		const c4: P = [cx + s * tx * 0.55, ry];
		return { a, t, c1, c2, c3, c4 };
	};
	const L = half(-1);
	const R = half(1);
	const d: P = [cx, ry];
	const ridgePts: P[] = [L.t, L.c3, L.c4, d, R.c4, R.c3, R.t];
	const eavePts: P[] = [
		L.a,
		[cx - ex * 0.66, ey + 3],
		[cx - ex * 0.33, ey + 5],
		[cx, ey + 5],
		[cx + ex * 0.33, ey + 5],
		[cx + ex * 0.66, ey + 3],
		R.a
	];
	const curve = (c: P[]) =>
		`M${pt(c[0])} C${pt(c[1])} ${pt(c[2])} ${pt(c[3])} C${pt(c[4])} ${pt(c[5])} ${pt(c[6])}`;
	const outline =
		`M${pt(L.a)} C${pt(L.c1)} ${pt(L.c2)} ${pt(L.t)}` +
		` C${pt(L.c3)} ${pt(L.c4)} ${pt(d)} C${pt(R.c4)} ${pt(R.c3)} ${pt(R.t)}` +
		` C${pt(R.c2)} ${pt(R.c1)} ${pt(R.a)}` +
		` C${pt(eavePts[5])} ${pt(eavePts[4])} ${pt(eavePts[3])} C${pt(eavePts[2])} ${pt(eavePts[1])} ${pt(L.a)} Z`;
	const courses = [0.16, 0.32, 0.48, 0.64, 0.8].map((k) =>
		curve(
			ridgePts.map(([x, y], i): P => [x + (eavePts[i][0] - x) * k, y + (eavePts[i][1] - y) * k])
		)
	);
	return { outline, ridge: curve(ridgePts), courses, tips: [L.t, R.t] };
}

/** Kaluak paku: a fern-tip curl around (cx, cy), traced from its eye outwards to end at `end` degrees. */
export function curl(cx: number, cy: number, r: number, turns: number, end: number, flip = false) {
	const total = turns * 360;
	const points: P[] = [];
	for (let a = 0; a <= total + 0.01; a += 15) {
		const theta = ((end - total + a) * Math.PI) / 180;
		const radius = r * (0.15 + 0.85 * (a / total));
		points.push([cx + (flip ? -1 : 1) * radius * Math.cos(theta), cy + radius * Math.sin(theta)]);
	}
	return 'M' + points.map(pt).join(' L');
}

/** A five-petalled blossom outline centred on (cx, cy). */
export function blossom(cx: number, cy: number, r: number, turn = 0) {
	const points: P[] = [];
	for (let i = 0; i < 30; i++) {
		const theta = (i / 30) * Math.PI * 2 + turn;
		const radius = r * (0.45 + 0.55 * Math.abs(Math.cos((5 * theta) / 2)));
		points.push([cx + radius * Math.sin(theta), cy - radius * Math.cos(theta)]);
	}
	return 'M' + points.map(pt).join(' L') + ' Z';
}

/**
 * The outer half of a gonjong segment (one horn), closed off at `inner` behind whatever overlaps it.
 * `s` is -1 for a horn pointing left, 1 for one pointing right.
 */
export function wing(
	cx: number,
	tx: number,
	ty: number,
	ry: number,
	ex: number,
	ey: number,
	s: 1 | -1,
	inner: number
) {
	const h = ey - ty;
	const a: P = [cx + s * ex, ey];
	const t: P = [cx + s * tx, ty];
	const c1: P = [a[0] + s * (tx - ex) * 0.75, ey - h * 0.1];
	const c2: P = [t[0] + s * (tx - ex) * 0.04, ty + h * 0.46];
	const c3: P = [t[0] - s * tx * 0.05, ty + (ry - ty) * 0.88];
	const c4: P = [cx + s * tx * 0.55, ry];
	const outline = `M${pt(a)} C${pt(c1)} ${pt(c2)} ${pt(t)} C${pt(c3)} ${pt(c4)} ${f(cx)} ${f(ry)} L${f(inner)} ${f(ry)} L${f(inner)} ${f(ey)} Z`;
	const courses = [0.18, 0.36, 0.54, 0.72].map((k) => {
		const lerp = (p: P, q: P): P => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
		const s0 = lerp(t, a);
		return `M${pt(s0)} C${pt(lerp(c3, [cx + s * ex * 0.6, ey]))} ${pt(lerp(c4, [cx + s * ex * 0.3, ey]))} ${pt(lerp([cx, ry], [cx, ey]))} L${f(inner)} ${f(ry + (ey - ry) * k)}`;
	});
	return {
		outline,
		ridge: `M${pt(t)} C${pt(c3)} ${pt(c4)} ${f(cx)} ${f(ry)} L${f(inner)} ${f(ry)}`,
		courses,
		tip: t
	};
}
