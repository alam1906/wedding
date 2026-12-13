// Small geometry helpers for the Priangan scene.

export type Pt = [x: number, y: number];
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Smooth open curve through the points (Catmull-Rom converted to cubic Béziers), no leading M. */
export function smooth(points: Pt[]): string {
	let d = '';
	for (let i = 0; i < points.length - 1; i++) {
		const p0 = points[Math.max(0, i - 1)];
		const p1 = points[i];
		const p2 = points[i + 1];
		const p3 = points[Math.min(points.length - 1, i + 2)];
		const c1: Pt = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
		const c2: Pt = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
		d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
	}
	return d;
}

/**
 * One terrace contour: nearly level across the valley floor, climbing the hillsides toward both
 * edges (more steeply for nearer terraces), with a gentle wobble so no two dikes run parallel.
 */
export function contour(base: number, amp: number, seed: number): Pt[] {
	const valley = 700;
	const xs = Array.from({ length: 25 }, (_, i) => -40 + i * 63);
	return xs.map((x) => {
		const slope =
			x < valley
				? 1.7 * ((valley - x) / valley) ** 2
				: 1.45 * ((x - valley) / (1440 - valley)) ** 2;
		const wobble = 0.16 * Math.sin(x / 140 + seed * 1.7) + 0.08 * Math.sin(x / 61 + seed);
		return [x, base - amp * (slope + wobble)];
	});
}

/** Point on a cubic Bézier. */
export function cubicAt(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
	const u = 1 - t;
	const a = u * u * u;
	const b = 3 * u * u * t;
	const c = 3 * u * t * t;
	const e = t * t * t;
	return [
		a * p0[0] + b * p1[0] + c * p2[0] + e * p3[0],
		a * p0[1] + b * p1[1] + c * p2[1] + e * p3[1]
	];
}

/** Bamboo leaf pointing along +x from the origin, 48 long and slender. */
export const BAMBOO_LEAF = 'M0 0 C8 -3.4 26 -4 48 0 C26 4 8 3.4 0 0 Z';
