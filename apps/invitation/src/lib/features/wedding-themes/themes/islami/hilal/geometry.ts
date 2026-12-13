/** Deterministic geometry for the Hilal theme: starfields, 8-point stars, crescents. */

/** Small seeded PRNG (mulberry32) so the sky looks the same on every render (SSR + hydration safe). */
export function random(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

export type Star = { x: number; y: number; size: number; tint: string };

const TINTS = ['#ffffff', '#fff4d8', '#dfe7ff', '#f3e3b6'];

/** One twinkling star layer: positions in %, size in px. `bias` > 1 pushes stars toward the top of the sky. */
export function starLayer(seed: number, count: number, min: number, max: number, bias = 1.35) {
	const rand = random(seed);
	const stars: Star[] = [];
	for (let i = 0; i < count; i++) {
		stars.push({
			x: +(rand() * 100).toFixed(2),
			y: +(Math.pow(rand(), bias) * 100).toFixed(2),
			size: +(min + rand() * (max - min)).toFixed(2),
			tint: TINTS[Math.floor(rand() * TINTS.length)]
		});
	}
	return stars;
}

export type Glint = { x: number; y: number; size: number; delay: number; duration: number };

/** Four-point sparkles that slowly pulse. */
export function glints(seed: number, count: number): Glint[] {
	const rand = random(seed);
	return Array.from({ length: count }, () => ({
		x: +(4 + rand() * 92).toFixed(2),
		y: +(Math.pow(rand(), 1.6) * 88 + 3).toFixed(2),
		size: Math.round(9 + rand() * 12),
		delay: +(rand() * -9).toFixed(2),
		duration: +(4.5 + rand() * 4).toFixed(2)
	}));
}

const f = (value: number) => +value.toFixed(2);

/** Eight-point star (khatam) made of two squares, centred on (cx, cy). */
export function khatam(cx: number, cy: number, r: number) {
	const inner = r * 0.7654;
	const points: string[] = [];
	for (let i = 0; i < 16; i++) {
		const radius = i % 2 === 0 ? r : inner;
		const angle = (Math.PI / 8) * i - Math.PI / 2;
		points.push(`${f(cx + radius * Math.cos(angle))} ${f(cy + radius * Math.sin(angle))}`);
	}
	return `M${points.join('L')}Z`;
}

/** Four-point sparkle path centred on (cx, cy). */
export function sparkle(cx: number, cy: number, r: number, waist = 0.18) {
	const w = r * waist;
	return `M${cx} ${f(cy - r)}C${f(cx + w)} ${f(cy - w)} ${f(cx + w)} ${f(cy - w)} ${f(cx + r)} ${cy}C${f(cx + w)} ${f(cy + w)} ${f(cx + w)} ${f(cy + w)} ${cx} ${f(cy + r)}C${f(cx - w)} ${f(cy + w)} ${f(cx - w)} ${f(cy + w)} ${f(cx - r)} ${cy}C${f(cx - w)} ${f(cy - w)} ${f(cx - w)} ${f(cy - w)} ${cx} ${f(cy - r)}Z`;
}

/** Points on a circle, e.g. for tick marks of the astrolabe ring. */
export function ticks(r1: number, r2: number, count: number, offset = 0) {
	return Array.from({ length: count }, (_, i) => {
		const a = (Math.PI * 2 * i) / count + offset;
		return {
			x1: f(r1 * Math.cos(a)),
			y1: f(r1 * Math.sin(a)),
			x2: f(r2 * Math.cos(a)),
			y2: f(r2 * Math.sin(a))
		};
	});
}

/**
 * Crescent: the outer circle (radius r, centred on 0,0) minus an inner circle (radius `inner`) shifted right by
 * `offset`. Lit side faces left, horns point right. Exact arcs, so no mask is needed.
 */
export function crescent(r: number, offset: number, inner = r * 0.86) {
	const x = (r * r - inner * inner + offset * offset) / (2 * offset);
	const y = Math.sqrt(Math.max(0, r * r - x * x));
	const innerLarge = x > offset ? 1 : 0;
	return `M${f(x)} ${f(-y)}A${r} ${r} 0 1 0 ${f(x)} ${f(y)}A${f(inner)} ${f(inner)} 0 ${innerLarge} 1 ${f(x)} ${f(-y)}Z`;
}

/** Scattered tiny stars around the constellation spine of the story timeline. */
export function dust(seed: number, count: number) {
	const rand = random(seed);
	return Array.from({ length: count }, () => ({
		x: +(rand() * 100).toFixed(1),
		y: +(rand() * 100).toFixed(1),
		r: +(0.6 + rand() * 1.1).toFixed(2)
	}));
}
