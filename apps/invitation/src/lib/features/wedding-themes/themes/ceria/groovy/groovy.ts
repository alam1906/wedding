// Shared 70s palette and geometry helpers for the Playful Groovy artwork.
export const GROOVY = {
	mustard: '#F2B33D',
	orange: '#E8743B',
	tomato: '#D9483B',
	olive: '#7A8B3A',
	cream: '#FBEBD0',
	choc: '#5A3A22',
	pink: '#F4A9A8',
	paper: '#FFF7E9'
} as const;

/** The classic stripe stack, top to bottom. */
export const STRIPES = [GROOVY.tomato, GROOVY.orange, GROOVY.mustard, GROOVY.pink, GROOVY.olive];

/** Confetti colours, cycled by index. */
export const CONFETTI = [GROOVY.tomato, GROOVY.mustard, GROOVY.orange, GROOVY.pink, GROOVY.olive];

const n = (value: number) => Number(value.toFixed(2));

/**
 * A smooth sine-like wave from x0 to x1 built from mirrored cubic segments, so
 * it tiles seamlessly whenever (x1 - x0) is a multiple of the period.
 */
export function wave(x0: number, x1: number, y: number, amp: number, period: number) {
	const h = period / 2;
	let d = `M${n(x0)} ${n(y)} C${n(x0 + h / 3)} ${n(y - amp)} ${n(x0 + (2 * h) / 3)} ${n(y - amp)} ${n(x0 + h)} ${n(y)}`;
	let sign = 1;
	for (let x = x0 + h; x < x1 - 0.01; x += h) {
		d += ` S${n(x + (2 * h) / 3)} ${n(y + sign * amp)} ${n(x + h)} ${n(y)}`;
		sign = -sign;
	}
	return d;
}

/** A daisy: petal ellipses around a centre, returned as transforms. */
export function petals(count: number, offset = 0) {
	return Array.from({ length: count }, (_, i) => offset + (360 / count) * i);
}

/** Four-point sparkle (disco glint) centred at 0,0 with radius 1. */
export const GLINT =
	'M0 -1 C0.1 -0.2 0.2 -0.1 1 0 C0.2 0.1 0.1 0.2 0 1 C-0.1 0.2 -0.2 0.1 -1 0 C-0.2 -0.1 -0.1 -0.2 0 -1 Z';
