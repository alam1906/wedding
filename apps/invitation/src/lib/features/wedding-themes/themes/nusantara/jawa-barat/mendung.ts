// Geometry for Cirebon's Mega Mendung clouds and wadasan rocks.
// Outlines are wound clockwise. They are drawn with *inward* bands: the shape is clipped to
// itself and stroked from a wide pale band down to a narrow dark one, so the silhouette (lobes,
// curling tails, rock ledges) stays exact and every band follows it like a batik contour.

type Point = [x: number, y: number, bulge?: number];
const fmt = (x: number, y: number) => `${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`;

/** Arcs through `points` (starting from the current point = points[0]), each bulging outward. */
function arcs(points: Point[], bulge = 0.56): string {
	let d = '';
	for (let i = 1; i < points.length; i++) {
		const [x0, y0] = points[i - 1];
		const [x, y, b] = points[i];
		const r = Math.round(Math.hypot(x - x0, y - y0) * (b ?? bulge) * 10) / 10;
		d += ` A${r} ${r} 0 0 1 ${fmt(x, y)}`;
	}
	return d;
}

// The curling tail that hangs from the right end of a cloud, as offsets from that end point.
const HOOK: [number, number][] = [
	[22, 16],
	[24, 54],
	[-8, 62],
	[-34, 68],
	[-52, 52],
	[-44, 38],
	[-38, 28],
	[-22, 32],
	[-26, 42],
	[-18, 36],
	[-14, 28],
	[-18, 20]
];

function hookRight(x: number, y: number, s: number): string {
	const p = HOOK.map(([dx, dy]) => fmt(x + dx * s, y + dy * s));
	return ` C${p[0]} ${p[1]} ${p[2]} C${p[3]} ${p[4]} ${p[5]} C${p[6]} ${p[7]} ${p[8]} C${p[9]} ${p[10]} ${p[11]}`;
}

function hookLeft(x: number, y: number, s: number): string {
	const p = HOOK.map(([dx, dy]) => fmt(x - dx * s, y + dy * s));
	return ` C${p[10]} ${p[9]} ${p[8]} C${p[7]} ${p[6]} ${p[5]} C${p[4]} ${p[3]} ${p[2]} C${p[1]} ${p[0]} ${fmt(x, y)}`;
}

/**
 * A Mega Mendung cloud: lobes across the top from the left end to the right end, a curling tail
 * under each end, and a scalloped underside through `under` (right to left).
 */
export function megaMendung(top: Point[], under: Point[], hook = 1): string {
	const [lx, ly] = top[0];
	const [rx, ry] = top[top.length - 1];
	const right: Point = [rx - 18 * hook, ry + 20 * hook];
	const left: Point = [lx + 18 * hook, ly + 20 * hook, 0.8];
	return (
		`M${fmt(lx, ly)}` +
		arcs(top) +
		hookRight(rx, ry, hook) +
		arcs([right, ...under, left], 0.8) +
		hookLeft(lx, ly, hook) +
		' Z'
	);
}

/** Wide cloud, about 360 x 140. */
export const CLOUD_WIDE = megaMendung(
	[
		[-168, -2],
		[-130, -38],
		[-68, -66],
		[4, -74],
		[72, -58],
		[128, -30],
		[168, -2]
	],
	[
		[60, 30],
		[-60, 30]
	]
);

/** Tall, rounder cloud, about 240 x 160. */
export const CLOUD_TALL = megaMendung(
	[
		[-100, 4],
		[-96, -40],
		[-54, -80],
		[8, -92],
		[64, -70],
		[98, -32],
		[100, 4]
	],
	[[0, 34]],
	0.9
);

/** Small cloud, about 180 x 100. */
export const CLOUD_SMALL = megaMendung(
	[
		[-80, 4],
		[-56, -30],
		[-6, -48],
		[46, -34],
		[80, 4]
	],
	[[0, 28]],
	0.72
);

/** Wadasan: rounded boulders with hooked ledges, base on y = 0 (about 340 x 150). */
export const WADASAN =
	'M-170 0 C-172 -30 -160 -52 -134 -54 C-136 -74 -120 -90 -98 -88 C-104 -70 -96 -60 -82 -62 ' +
	'C-84 -96 -60 -118 -30 -114 C-36 -100 -30 -90 -18 -92 C-14 -128 14 -150 46 -142 ' +
	'C38 -132 40 -120 52 -118 C70 -136 100 -132 112 -112 C100 -108 96 -98 104 -92 ' +
	'C128 -96 148 -80 146 -58 C136 -60 128 -54 130 -46 C152 -44 168 -26 168 0 Z';

/** A lower wadasan outcrop (about 240 x 100). */
export const WADASAN_LOW =
	'M-120 0 C-122 -26 -104 -44 -80 -42 C-82 -64 -62 -80 -38 -76 C-42 -64 -36 -56 -26 -58 ' +
	'C-20 -84 6 -98 32 -90 C26 -80 30 -70 40 -70 C62 -82 90 -70 92 -46 C84 -46 78 -40 80 -34 ' +
	'C100 -32 116 -18 116 0 Z';

/** Mega Mendung tones from the outer band (deep indigo) to the pale core. */
export const SKY_TONES = [
	'#0b1736',
	'#1b2f5b',
	'#2a4a86',
	'#3f68a8',
	'#6990c6',
	'#8fb4d9',
	'#d4e3f2'
];
export const RELIEF_TONES = ['#0b1736', '#1b2f5b', '#2f4f9f', '#5c84c4', '#8fb4d9', '#f4f1ea'];
export const ROCK_TONES = ['#2b100a', '#4f1c11', '#742a19', '#9a3a24', '#b8553a', '#c98d4a'];
/** Muted tones for distant clouds near the horizon. */
export const FAR_TONES = ['#142a5c', '#1f3a70', '#2e4f8a', '#4467a0', '#5f82b6', '#86a5cc'];
