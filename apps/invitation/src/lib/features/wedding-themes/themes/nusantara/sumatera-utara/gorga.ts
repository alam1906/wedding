// Geometry helpers for Batak Toba gorga carving: simeol-meol coils and ipon-ipon teeth.
type Point = [number, number];

const f = (n: number) => Math.round(n * 10) / 10;
const join = (points: Point[]) => points.map(([x, y]) => `${f(x)} ${f(y)}`).join(' L');

/** An Archimedean coil around (cx, cy) traced from its eye outwards, ending at `end` degrees (clockwise on screen). */
function coil(cx: number, cy: number, r: number, turns: number, end: number): Point[] {
	const total = turns * 360;
	const points: Point[] = [];
	for (let a = 0; a <= total + 0.01; a += 14) {
		const theta = ((end - total + a) * Math.PI) / 180;
		const radius = r * (0.14 + 0.86 * (a / total));
		points.push([cx + radius * Math.cos(theta), cy + radius * Math.sin(theta)]);
	}
	return points;
}

/** Simeol-meol: two coils linked into a horizontal S, point-symmetric about (cx, cy). */
export function sSpiral(cx: number, cy: number, gap: number, r: number, turns = 1.5): string {
	const left = coil(cx - gap, cy, r, turns, 270);
	const right = left.map(([x, y]): Point => [2 * cx - x, 2 * cy - y]).reverse();
	const [lx, ly] = left[left.length - 1];
	const [rx, ry] = right[0];
	const k = gap * 0.95;
	return `M${join(left)} C${f(lx + k)} ${f(ly)} ${f(rx - k)} ${f(ry)} ${f(rx)} ${f(ry)} L${join(right.slice(1))}`;
}

/** A single coil whose tail runs off towards (tx, ty): a curling tendril. */
export function tendril(
	cx: number,
	cy: number,
	r: number,
	turns: number,
	end: number,
	tx: number,
	ty: number
): string {
	const points = coil(cx, cy, r, turns, end);
	const [ex, ey] = points[points.length - 1];
	const rad = (end * Math.PI) / 180;
	// Continue along the coil's tangent before bending towards the tail.
	const k = r * 1.4;
	return `M${join(points)} C${f(ex - Math.sin(rad) * k)} ${f(ey + Math.cos(rad) * k)} ${f(tx)} ${f(ty)} ${f(tx)} ${f(ty)}`;
}

/** Ipon-ipon: a row of `count` triangles on the segment (x0,y0)-(x1,y1), apexes offset by `depth` along the left normal. */
export function teeth(
	x0: number,
	y0: number,
	x1: number,
	y1: number,
	count: number,
	depth: number,
	from = 0,
	every = 1
): string {
	const dx = (x1 - x0) / count;
	const dy = (y1 - y0) / count;
	const length = Math.hypot(dx, dy) || 1;
	const nx = (dy / length) * depth;
	const ny = (-dx / length) * depth;
	let d = '';
	for (let i = from; i < count; i += every) {
		const ax = x0 + dx * i;
		const ay = y0 + dy * i;
		d += `M${f(ax)} ${f(ay)} L${f(ax + dx)} ${f(ay + dy)} L${f(ax + dx / 2 + nx)} ${f(ay + dy / 2 + ny)} Z`;
	}
	return d;
}
