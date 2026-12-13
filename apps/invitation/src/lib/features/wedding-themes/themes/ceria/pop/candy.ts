// Shared palette and shape helpers for the candy-pop artwork.

export const CANDY = {
	pink: '#FF8FB8',
	lemon: '#FFE066',
	mint: '#8BE3C9',
	lilac: '#C3A6FF',
	sky: '#8FD3FF',
	cream: '#FFF7EE',
	ink: '#3A2340'
} as const;

export type CandyName = 'pink' | 'lemon' | 'mint' | 'lilac' | 'sky';

/** Glossy shades per candy colour: highlight, body and shadow. */
export const SHADES: { name: CandyName; light: string; base: string; deep: string }[] = [
	{ name: 'pink', light: '#FFE0EC', base: '#FF8FB8', deep: '#EC6A9C' },
	{ name: 'lemon', light: '#FFF8D6', base: '#FFE066', deep: '#F2BE3C' },
	{ name: 'mint', light: '#E2FAF2', base: '#8BE3C9', deep: '#4FC3A1' },
	{ name: 'lilac', light: '#F1EAFF', base: '#C3A6FF', deep: '#9878EE' },
	{ name: 'sky', light: '#E3F5FF', base: '#8FD3FF', deep: '#58B2EC' }
];

/** Plump heart centred on 0,0 (104 wide, -52 to 42 tall). */
export const HEART =
	'M0 42 C-14 30 -52 8 -52 -20 C-52 -40 -38 -52 -24 -52 C-12 -52 -4 -45 0 -36 C4 -45 12 -52 24 -52 C38 -52 52 -40 52 -20 C52 8 14 30 0 42 Z';

/** Soft four-point twinkle, radius 10. */
export const SPARKLE =
	'M0 -10 C1 -2.4 2.4 -1 10 0 C2.4 1 1 2.4 0 10 C-1 2.4 -2.4 1 -10 0 C-2.4 -1 -1 -2.4 0 -10 Z';

/** Wobbly jelly blob of radius ~1, scale it up with a transform. */
export const BLOB =
	'M0.06 -0.98 C0.62 -1.02 1.04 -0.6 0.97 -0.04 C0.92 0.52 0.56 0.98 -0.02 0.95 C-0.6 0.93 -1.02 0.52 -0.97 -0.06 C-0.93 -0.6 -0.5 -0.95 0.06 -0.98 Z';

/** Portrait blob for the frame clip, in objectBoundingBox units. */
export const FRAME_BLOB =
	'M0.52 0.015 C0.7 0.005 0.86 0.06 0.93 0.2 C0.99 0.32 0.965 0.44 0.985 0.58 C1.005 0.74 0.95 0.9 0.8 0.96 C0.66 1.01 0.5 0.975 0.36 0.99 C0.2 1.005 0.06 0.94 0.025 0.78 C-0.005 0.64 0.04 0.52 0.02 0.38 C0 0.22 0.08 0.08 0.24 0.035 C0.34 0.01 0.42 0.02 0.52 0.015 Z';

/** Puffs that make one cloud (cx, cy, r), roughly 180 wide. */
export const PUFFS: [number, number, number][] = [
	[-62, 6, 28],
	[-30, -14, 36],
	[10, -26, 44],
	[52, -8, 34],
	[80, 8, 24]
];

/** Gumdrop dome standing on `base`, half-width `w`, height `h`. */
export function dome(x: number, base: number, w: number, h: number) {
	const c = base - h * 1.33;
	return `M${x - w} ${base} C${x - w} ${c} ${x + w} ${c} ${x + w} ${base} Z`;
}

/** Deterministic sugar crystals scattered inside a dome. */
export function sugar(x: number, base: number, w: number, h: number, seed: number, count = 7) {
	return Array.from({ length: count }, (_, k) => {
		const fx = (((k * 37 + seed * 23) % 100) / 100) * 1.4 - 0.7;
		const fy = ((k * 53 + seed * 17) % 70) / 100 + 0.12;
		return { x: x + fx * w, y: base - fy * h * (1 - fx * fx), r: 1.6 + ((k + seed) % 3) * 0.8 };
	});
}

/** Lollipop swirl: an Archimedean spiral from the centre out to radius `r`. */
export function spiral(r: number, turns = 3.2, steps = 72) {
	const points = Array.from({ length: steps + 1 }, (_, i) => {
		const t = i / steps;
		const a = t * turns * Math.PI * 2;
		return `${(Math.cos(a) * r * t).toFixed(1)} ${(Math.sin(a) * r * t).toFixed(1)}`;
	});
	return `M${points.join(' L')}`;
}

/** Icing that drips over the top of a cake tier. */
export function drip(x: number, y: number, w: number, n: number, seed = 0) {
	const sw = w / n;
	let d = `M${x} ${y + 12} V${y + 8} Q${x} ${y} ${x + 8} ${y} H${x + w - 8} Q${x + w} ${y} ${x + w} ${y + 8} V${y + 12}`;
	for (let i = n - 1; i >= 0; i--) {
		const depth = 5 + ((i * 7 + seed * 3) % 4) * 3.5;
		d += ` A${(sw / 2).toFixed(2)} ${depth} 0 0 1 ${(x + i * sw).toFixed(2)} ${y + 12}`;
	}
	return `${d} Z`;
}

/** Rounded five-point star outline of outer radius `r`. */
export function star(r: number, inner = 0.48) {
	return (
		Array.from({ length: 10 }, (_, i) => {
			const a = (i * Math.PI) / 5 - Math.PI / 2;
			const k = i % 2 ? r * inner : r;
			return `${i ? 'L' : 'M'}${(Math.cos(a) * k).toFixed(2)} ${(Math.sin(a) * k).toFixed(2)}`;
		}).join(' ') + ' Z'
	);
}
