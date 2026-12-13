/**
 * Procedural Moorish geometry for the Andalusia theme: horseshoe arches with striped voussoirs, 8-fold zellige
 * stars, polylobed (multifoil) arches, muqarnas cells and lobed fountain basins. Everything returns SVG path data.
 */

const TAU = Math.PI * 2;
const n = (value: number) => Math.round(value * 100) / 100;
const at = (cx: number, cy: number, r: number, angle: number) =>
	`${n(cx + r * Math.cos(angle))} ${n(cy + r * Math.sin(angle))}`;

/** Theme colours (also the registered palette: background, surface, text, primary, accent). */
export const INK = {
	plaster: '#F3EBDD',
	surface: '#FBF6EC',
	shade: '#E9DCC4',
	text: '#1E2E2A',
	emerald: '#0F5C4D',
	deep: '#0A3B33',
	terracotta: '#B5573A',
	brick: '#94432B',
	cobalt: '#27488F',
	saffron: '#D7A23F',
	cream: '#F6EAD3'
} as const;

/**
 * Star outline with `points` tips on radius `outer` and concave corners on radius `inner`.
 * With 8 points and inner = outer × 0.7654 it is the khatam (two overlapping squares).
 */
export function star(cx: number, cy: number, outer: number, inner: number, points = 8, rotate = 0) {
	const step = TAU / points;
	let d = '';
	for (let i = 0; i < points; i++) {
		const a = rotate + i * step;
		d += `${i ? 'L' : 'M'}${at(cx, cy, outer, a)}L${at(cx, cy, inner, a + step / 2)}`;
	}
	return `${d}Z`;
}

/** Ratio that turns `star()` into the 8-point khatam made of two squares. */
export const KHATAM = 0.7654;

/** Star polygon {count/skip} as one or more closed strokes (single path when gcd = 1, ideal for line drawing). */
export function starPolygon(
	cx: number,
	cy: number,
	r: number,
	count: number,
	skip: number,
	rotate = -Math.PI / 2
) {
	const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
	const loops = gcd(count, skip);
	let d = '';
	for (let loop = 0; loop < loops; loop++) {
		const steps = count / loops;
		for (let i = 0; i <= steps; i++) {
			const index = loop + i * skip;
			d += `${i ? 'L' : 'M'}${at(cx, cy, r, rotate + (index * TAU) / count)}`;
		}
		d += 'Z';
	}
	return d;
}

/** Circle as a path (so it can be stroke-drawn with pathLength). Starts at the top. */
export function circle(cx: number, cy: number, r: number) {
	return `M${n(cx)} ${n(cy - r)}A${n(r)} ${n(r)} 0 1 1 ${n(cx)} ${n(cy + r)}A${n(r)} ${n(r)} 0 1 1 ${n(cx)} ${n(cy - r)}Z`;
}

/** Rosette of `count` semicircular lobes around radius `r` (fountain basin, polylobed medallion). */
export function lobed(cx: number, cy: number, r: number, count: number, depth = 0.18) {
	const step = TAU / count;
	const lobe = r * Math.sin(step / 2) * (1 + depth);
	let d = '';
	for (let i = 0; i < count; i++) {
		const a0 = -Math.PI / 2 + i * step;
		d += `${i ? '' : `M${at(cx, cy, r, a0)}`}A${n(lobe)} ${n(lobe)} 0 0 1 ${at(cx, cy, r, a0 + step)}`;
	}
	return `${d}Z`;
}

export type Horseshoe = {
	/** Centre of the arch circle. */
	cx: number;
	cy: number;
	/** Intrados (opening) radius and extrados (outer voussoir) radius. */
	r: number;
	R: number;
	/** How far below the horizontal diameter the arch springs (radians). */
	alpha: number;
};

/** Springing points (where the horseshoe meets the jambs). */
export function springing(arch: Horseshoe, radius = arch.r) {
	return {
		y: arch.cy + radius * Math.sin(arch.alpha),
		half: radius * Math.cos(arch.alpha)
	};
}

/** Opening shape: jambs from `bottom` up to the springing, then the horseshoe arc over the top. */
export function horseshoeOpening(arch: Horseshoe, bottom: number, radius = arch.r) {
	const { y, half } = springing(arch, radius);
	const { cx } = arch;
	return `M${n(cx - half)} ${n(bottom)}L${n(cx - half)} ${n(y)}A${n(radius)} ${n(radius)} 0 1 1 ${n(cx + half)} ${n(y)}L${n(cx + half)} ${n(bottom)}Z`;
}

/** One half of the opening (`side` -1 = left door leaf, 1 = right leaf). */
export function horseshoeLeaf(arch: Horseshoe, bottom: number, side: -1 | 1) {
	const { y, half } = springing(arch);
	const { cx, cy, r } = arch;
	const top = `${n(cx)} ${n(cy - r)}`;
	return side < 0
		? `M${n(cx - half)} ${n(bottom)}L${n(cx - half)} ${n(y)}A${n(r)} ${n(r)} 0 0 1 ${top}L${n(cx)} ${n(bottom)}Z`
		: `M${top}A${n(r)} ${n(r)} 0 0 1 ${n(cx + half)} ${n(y)}L${n(cx + half)} ${n(bottom)}L${n(cx)} ${n(bottom)}Z`;
}

/** Striped voussoirs between intrados and extrados (alternate them terracotta / cream, as in Córdoba). */
export function voussoirs(arch: Horseshoe, count: number) {
	const { cx, cy, r, R, alpha } = arch;
	const start = Math.PI - alpha;
	const span = Math.PI + 2 * alpha;
	return Array.from({ length: count }, (_, i) => {
		const a0 = start + (span * i) / count;
		const a1 = start + (span * (i + 1)) / count;
		return `M${at(cx, cy, r, a0)}L${at(cx, cy, R, a0)}A${n(R)} ${n(R)} 0 0 1 ${at(cx, cy, R, a1)}L${at(cx, cy, r, a1)}A${n(r)} ${n(r)} 0 0 0 ${at(cx, cy, r, a0)}Z`;
	});
}

/** Horseshoe arc only (open path), e.g. for mouldings. */
export function horseshoeArc(arch: Horseshoe, radius: number) {
	const { y, half } = springing(arch, radius);
	return `M${n(arch.cx - half)} ${n(y)}A${n(radius)} ${n(radius)} 0 1 1 ${n(arch.cx + half)} ${n(y)}`;
}

/**
 * Polylobed (multifoil) arch crown in a `width × height` box: `lobes` small arcs along a semicircle-ish curve,
 * closed down to the bottom edge. Used as the crown of event cards.
 */
export function polylobed(width: number, height: number, lobes = 7, inset = 0, bulge = 1.45) {
	const cx = width / 2;
	const rx = width / 2 - inset;
	const ry = height - inset;
	const base = height;
	const points: [number, number][] = [];
	for (let i = 0; i <= lobes; i++) {
		const a = Math.PI + (Math.PI * i) / lobes;
		points.push([cx + rx * Math.cos(a), base + ry * Math.sin(a)]);
	}
	let d = `M${n(points[0][0])} ${n(base)}`;
	for (let i = 1; i < points.length; i++) {
		const [x0, y0] = points[i - 1];
		const [x1, y1] = points[i];
		const chord = Math.hypot(x1 - x0, y1 - y0) / 2;
		d += `A${n(chord * bulge)} ${n(chord * bulge)} 0 0 1 ${n(x1)} ${n(y1)}`;
	}
	return `${d}Z`;
}

/** Arch-shaped `mask-image` (SVG data URI) for a `width × height` frame whose opening is a horseshoe. */
export function horseshoeMask(width: number, height: number, arch: Horseshoe) {
	const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}' preserveAspectRatio='none'><path d='${horseshoeOpening(arch, height)}' fill='black'/></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** Standard horseshoe frame used by the photo arches: opening fits a `width × height` box. */
export function frameArch(width: number, height: number, band = 0.17): Horseshoe {
	const alpha = (24 * Math.PI) / 180;
	const R = width / 2 - 1;
	const r = R / (1 + band);
	return { cx: width / 2, cy: R + 1, r, R, alpha };
}
