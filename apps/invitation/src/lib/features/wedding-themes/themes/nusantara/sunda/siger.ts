// The Sundanese bridal siger (crown) seen from the front, centred on x = 0 with its lower rim near y = 0.
// About 112 wide and 46 tall (plus the kembang goyang above), drawn at 1 unit = 1px and scaled where used.
import { cubicAt, type Pt } from './geometry.js';

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Outer silhouette: a crescent band whose crest rises to a point, its edge worked into small lobes. */
export const SIGER = (() => {
	const tip: Pt = [-56, 4];
	const half = Array.from({ length: 8 }, (_, i) =>
		cubicAt(tip, [-50, -12], [-22, -26], [0, -44], i / 7)
	);
	const crest = [
		...half,
		...half
			.slice(0, -1)
			.reverse()
			.map(([x, y]): Pt => [-x, y])
	];
	let d = `M${tip[0]} ${tip[1]}`;
	for (let i = 1; i < crest.length; i++) {
		const [x0, y0] = crest[i - 1];
		const [x, y] = crest[i];
		const r = r1(Math.hypot(x - x0, y - y0) * 0.62);
		d += ` A${r} ${r} 0 0 1 ${r1(x)} ${r1(y)}`;
	}
	return `${d} C46 0 30 -10 0 -12 C-30 -10 -46 0 -56 4 Z`;
})();

/** Inner border following the crest, and the gold rim along the lower edge. */
export const SIGER_INNER = 'M-45 -1 C-40 -13 -18 -23 0 -34 C18 -23 40 -13 45 -1';
export const SIGER_RIM = 'M-48 1 C-30 -6 -14 -9 0 -9 C14 -9 30 -6 48 1';
export const SIGER_SCROLLS = 'M-8 -30 C-12 -34 -10 -38 -6 -37 M8 -30 C12 -34 10 -38 6 -37';

/** Kembang goyang: blossoms on fine springy stems fanning above the crown. */
export const KEMBANG = [
	{ fx: -24, fy: -24, x: -30, y: -52, r: 3.6 },
	{ fx: -12, fy: -30, x: -17, y: -62, r: 3.6 },
	{ fx: 0, fy: -34, x: 0, y: -70, r: 4.6 },
	{ fx: 12, fy: -30, x: 17, y: -62, r: 3.6 },
	{ fx: 24, fy: -24, x: 30, y: -52, r: 3.6 }
].map((k) => ({
	...k,
	stem: `M${k.fx} ${k.fy} C${k.fx} ${(k.fy + k.y) / 2} ${k.x} ${(k.fy + k.y) / 2 + 4} ${k.x} ${k.y}`
}));

/** Blossoms set along the crown face: x, y, radius. */
export const BLOSSOMS: [number, number, number][] = [
	[-34, -8, 2.6],
	[-18, -16, 3],
	[0, -22, 4],
	[18, -16, 3],
	[34, -8, 2.6]
];
