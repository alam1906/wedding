// Geometry for Dayak curvilinear art: spirals and the kalung paku (fern-curl) tendril.
export type Point = readonly [number, number];

const r1 = (n: number) => Math.round(n * 10) / 10;
const join = (points: readonly Point[]) => points.map(([x, y]) => `${r1(x)} ${r1(y)}`).join(' L');

/**
 * Points of an inward spiral that starts on radius `radius` at angle `start` (radians) and winds
 * `turns` times; `dir` 1 winds clockwise on screen, -1 anticlockwise.
 */
export function spiralPoints(
	cx: number,
	cy: number,
	radius: number,
	turns: number,
	start = 0,
	dir: 1 | -1 = 1,
	inner = 0.14
): Point[] {
	const steps = Math.max(10, Math.round(turns * 30));
	return Array.from({ length: steps + 1 }, (_, i) => {
		const t = i / steps;
		const angle = start + dir * t * turns * Math.PI * 2;
		const r = radius * (1 - t * (1 - inner));
		return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)] as const;
	});
}

export function spiral(
	cx: number,
	cy: number,
	radius: number,
	turns: number,
	start = 0,
	dir: 1 | -1 = 1
): string {
	return `M${join(spiralPoints(cx, cy, radius, turns, start, dir))}`;
}

/**
 * A tendril from `from` that sweeps smoothly into a spiral: the fern curl (kalung paku) that
 * drives Dayak ornament. `bend` sets how far the tendril keeps the spiral's heading.
 */
export function curl(
	from: Point,
	cx: number,
	cy: number,
	radius: number,
	turns: number,
	start: number,
	dir: 1 | -1,
	bend = 0.55
): string {
	const points = spiralPoints(cx, cy, radius, turns, start, dir);
	const [p0, p1] = points;
	const dx = p0[0] - p1[0];
	const dy = p0[1] - p1[1];
	const len = Math.hypot(dx, dy) || 1;
	const reach = Math.hypot(p0[0] - from[0], p0[1] - from[1]) * bend;
	const cx2 = p0[0] + (dx / len) * reach;
	const cy2 = p0[1] + (dy / len) * reach;
	return `M${r1(from[0])} ${r1(from[1])} Q${r1(cx2)} ${r1(cy2)} ${join(points)}`;
}

/** Deterministic pseudo-random number in [0, 1) so server and client markup agree. */
export function noise(i: number, seed = 1): number {
	const v = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
	return v - Math.floor(v);
}

export const DEG = Math.PI / 180;
