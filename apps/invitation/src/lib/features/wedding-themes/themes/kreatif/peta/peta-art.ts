/**
 * Procedural pen-and-ink map glyphs for the Peta theme. Every helper returns SVG path data in the
 * caller's user space, so the same mountains, trees and waves are drawn identically on the folded
 * cover sheet, the hero chart and the small terrain vignettes.
 */

const r1 = (value: number) => Math.round(value * 10) / 10;

/** Deterministic pseudo random generator (mulberry32) so SSR and client markup match. */
export function seeded(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export type Mountain = { outline: string; hatch: string; snow: string };

/** A hand-engraved peak: slightly concave flanks, hatching on the shaded (east) flank. */
export function mountain(x: number, y: number, w: number, h: number): Mountain {
	const half = w / 2;
	const peakX = x + w * 0.04;
	const peakY = y - h;
	const outline =
		`M${r1(x - half)} ${r1(y)} ` +
		`Q${r1(x - half * 0.45)} ${r1(y - h * 0.42)} ${r1(peakX)} ${r1(peakY)} ` +
		`Q${r1(x + half * 0.42)} ${r1(y - h * 0.5)} ${r1(x + half)} ${r1(y)}`;
	const lines: string[] = [];
	const count = Math.max(4, Math.round(w / 9));
	for (let index = 1; index <= count; index++) {
		const t = index / (count + 1);
		// point on the east flank (approximate the quadratic with a lerp — fine at this scale)
		const fx = peakX + (x + half - peakX) * t;
		const fy = peakY + (y - peakY) * (t * 0.86 + 0.06);
		const length = (y - fy) * (0.55 + 0.35 * (1 - t));
		lines.push(`M${r1(fx - 1.5)} ${r1(fy + 2)} L${r1(fx - 3 - length * 0.12)} ${r1(fy + length)}`);
	}
	const snow =
		`M${r1(peakX - w * 0.13)} ${r1(peakY + h * 0.26)} ` +
		`l${r1(w * 0.05)} ${r1(-h * 0.06)} l${r1(w * 0.05)} ${r1(h * 0.07)} l${r1(w * 0.06)} ${r1(-h * 0.08)}`;
	return { outline, hatch: lines.join(' '), snow };
}

/** Round-crowned tree: crown outline, a shading crescent and the trunk. */
export function tree(x: number, y: number, size: number) {
	const r = size / 2;
	const crown =
		`M${r1(x - r)} ${r1(y)} ` +
		`C${r1(x - r)} ${r1(y - r * 1.35)} ${r1(x + r)} ${r1(y - r * 1.35)} ${r1(x + r)} ${r1(y)} ` +
		`C${r1(x + r)} ${r1(y + r * 0.7)} ${r1(x - r)} ${r1(y + r * 0.7)} ${r1(x - r)} ${r1(y)} Z`;
	const shade = `M${r1(x + r * 0.55)} ${r1(y - r * 0.5)} Q${r1(x + r * 0.8)} ${r1(y + r * 0.05)} ${r1(x + r * 0.2)} ${r1(y + r * 0.42)}`;
	const trunk = `M${r1(x)} ${r1(y + r * 0.5)} L${r1(x)} ${r1(y + r * 1.25)}`;
	return { crown, shade, trunk };
}

/** Conifer: a stacked, slightly ragged triangle. */
export function pine(x: number, y: number, size: number) {
	const h = size;
	const w = size * 0.62;
	const crown =
		`M${r1(x)} ${r1(y - h)} L${r1(x + w * 0.28)} ${r1(y - h * 0.62)} L${r1(x + w * 0.16)} ${r1(y - h * 0.62)} ` +
		`L${r1(x + w * 0.5)} ${r1(y - h * 0.18)} L${r1(x - w * 0.5)} ${r1(y - h * 0.18)} ` +
		`L${r1(x - w * 0.16)} ${r1(y - h * 0.62)} L${r1(x - w * 0.28)} ${r1(y - h * 0.62)} Z`;
	const trunk = `M${r1(x)} ${r1(y - h * 0.18)} L${r1(x)} ${r1(y)}`;
	return { crown, trunk };
}

/** A little row of engraved wave strokes ("︶︶"). */
export function wave(x: number, y: number, size: number) {
	const s = size / 2;
	return `M${r1(x - size)} ${r1(y)} q${r1(s / 2)} ${r1(-s * 0.7)} ${r1(s)} 0 q${r1(s / 2)} ${r1(-s * 0.7)} ${r1(s)} 0 q${r1(s / 2)} ${r1(-s * 0.7)} ${r1(s)} 0 q${r1(s / 2)} ${r1(-s * 0.7)} ${r1(s)} 0`;
}

/** Small gabled house; returns the walls and the (red) roof separately. */
export function house(x: number, y: number, size: number) {
	const s = size;
	const walls = `M${r1(x - s * 0.42)} ${r1(y)} V${r1(y - s * 0.5)} H${r1(x + s * 0.42)} V${r1(y)} Z`;
	const roof = `M${r1(x - s * 0.56)} ${r1(y - s * 0.46)} L${r1(x)} ${r1(y - s * 0.98)} L${r1(x + s * 0.56)} ${r1(y - s * 0.46)} Z`;
	const door = `M${r1(x - s * 0.09)} ${r1(y)} V${r1(y - s * 0.26)} H${r1(x + s * 0.09)} V${r1(y)}`;
	return { walls, roof, door };
}

/** Pinisi-style sailing boat: hull, two masts and their sails. */
export function boat(x: number, y: number, size: number) {
	const s = size;
	const hull = `M${r1(x - s * 0.55)} ${r1(y - s * 0.12)} Q${r1(x)} ${r1(y + s * 0.16)} ${r1(x + s * 0.62)} ${r1(y - s * 0.2)} L${r1(x + s * 0.45)} ${r1(y - s * 0.02)} Q${r1(x)} ${r1(y + s * 0.1)} ${r1(x - s * 0.42)} ${r1(y)} Z`;
	const masts = `M${r1(x - s * 0.12)} ${r1(y - s * 0.06)} V${r1(y - s * 0.85)} M${r1(x + s * 0.22)} ${r1(y - s * 0.1)} V${r1(y - s * 0.72)}`;
	const sails =
		`M${r1(x - s * 0.1)} ${r1(y - s * 0.8)} Q${r1(x + s * 0.12)} ${r1(y - s * 0.5)} ${r1(x - s * 0.1)} ${r1(y - s * 0.18)} Z ` +
		`M${r1(x + s * 0.24)} ${r1(y - s * 0.68)} Q${r1(x + s * 0.44)} ${r1(y - s * 0.45)} ${r1(x + s * 0.24)} ${r1(y - s * 0.2)} Z ` +
		`M${r1(x - s * 0.14)} ${r1(y - s * 0.74)} L${r1(x - s * 0.5)} ${r1(y - s * 0.2)} L${r1(x - s * 0.14)} ${r1(y - s * 0.2)} Z`;
	return { hull, masts, sails };
}
