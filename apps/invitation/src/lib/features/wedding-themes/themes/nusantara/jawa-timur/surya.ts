// Geometry for the Surya Majapahit: an eight-pointed sun of main rays, finer rays and rings.
// All paths are centred on (0, 0); angles are in degrees with 0 pointing up.
export const polar = (r: number, deg: number) => {
	const t = ((deg - 90) * Math.PI) / 180;
	return `${(r * Math.cos(t)).toFixed(1)} ${(r * Math.sin(t)).toFixed(1)}`;
};

export const EIGHT = [0, 45, 90, 135, 180, 225, 270, 315];

/** Pointed kite-shaped rays: base radius, shoulder radius, tip radius, half-angles at base/shoulder. */
export const rays = (
	angles: number[],
	base: number,
	shoulder: number,
	tip: number,
	baseHalf: number,
	shoulderHalf: number
) =>
	angles
		.map(
			(a) =>
				`M${polar(base, a - baseHalf)} L${polar(shoulder, a - shoulderHalf)} L${polar(tip, a)} L${polar(shoulder, a + shoulderHalf)} L${polar(base, a + baseHalf)} Z`
		)
		.join(' ');

/** A ring of thin needle rays. */
export const needles = (count: number, base: number, long: number, short: number, half: number) =>
	Array.from({ length: count }, (_, i) => {
		const a = (i * 360) / count;
		return `M${polar(base, a - half)} L${polar(i % 2 ? short : long, a)} L${polar(base, a + half)} Z`;
	}).join(' ');

/** Eight-pointed star (two interlaced squares). */
export const star8 = (outer: number, inner: number) =>
	'M' +
	Array.from({ length: 16 }, (_, i) => polar(i % 2 ? inner : outer, i * 22.5)).join(' L') +
	' Z';
