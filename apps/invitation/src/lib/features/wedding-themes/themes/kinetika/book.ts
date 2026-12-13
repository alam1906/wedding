/** Helpers for the "Buku Kita" (kinetika) theme: chapter wording, marbled endpapers, barcode, name sizing. */

const WORDS = [
	'Satu',
	'Dua',
	'Tiga',
	'Empat',
	'Lima',
	'Enam',
	'Tujuh',
	'Delapan',
	'Sembilan',
	'Sepuluh'
];
const ORDINALS = ['Pertama', 'Kedua', 'Ketiga', 'Keempat', 'Kelima', 'Keenam'];
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'];

/** "Bab Satu", "Bab Dua", ... */
export function chapterWord(index: number) {
	return `Bab ${WORDS[index] ?? String(index + 1)}`;
}

/** "Pertama", "Kedua", ... (falls back to "ke-7"). */
export function ordinal(index: number) {
	return ORDINALS[index] ?? `ke-${index + 1}`;
}

/** Lower-case roman numeral for front-matter folios. */
export function roman(index: number) {
	return ROMAN[index] ?? String(index + 1);
}

/**
 * Display size for a name set on the cover/title page: short names get the full size, long single words shrink
 * so they never overflow the book block. Returns a CSS length multiplier (1 = full size).
 */
export function nameScale(name: string) {
	const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length), 1);
	const total = name.length;
	if (longestWord > 13 || total > 26) return 0.58;
	if (longestWord > 10 || total > 18) return 0.72;
	if (longestWord > 8 || total > 12) return 0.86;
	return 1;
}

/** Deterministic pseudo random generator so the endpaper looks identical on every render. */
function seeded(seed: number) {
	let state = seed >>> 0 || 1;
	return () => {
		state = (state * 1664525 + 1013904223) >>> 0;
		return state / 4294967296;
	};
}

const MARBLE_COLORS: Array<[number, number, number]> = [
	[31, 59, 51], // cloth green
	[242, 232, 213], // cream
	[184, 146, 74], // ochre gold
	[242, 232, 213],
	[79, 107, 115], // slate blue
	[158, 47, 42], // ribbon red
	[242, 232, 213],
	[31, 59, 51]
];

/**
 * Paints a combed "nonpareil" marbled paper once into a small canvas and returns it as a data URL, so the endpaper
 * is a static image (no live filters during the 3D cover turn). Browser only.
 */
export function marbledPaper(width = 360, height = 520, seed = 7) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	if (!context) return '';
	const random = seeded(seed);
	const phase = Array.from({ length: 6 }, () => random() * Math.PI * 2);
	const image = context.createImageData(width, height);
	const data = image.data;
	const stripe = 7.5;
	const count = MARBLE_COLORS.length;
	for (let y = 0; y < height; y += 1) {
		for (let x = 0; x < width; x += 1) {
			// Stone-like wandering (low frequency) + the comb (higher frequency) + a gentle drift.
			const warp =
				26 * Math.sin(y * 0.021 + phase[0] + 2.2 * Math.sin(x * 0.013 + phase[1])) +
				9 * Math.sin(y * 0.083 + x * 0.006 + phase[2]) +
				4 * Math.sin(x * 0.05 + y * 0.031 + phase[3]);
			const fold = 14 * Math.sin(x * 0.009 + phase[4]) * Math.sin(y * 0.007 + phase[5]);
			const position = (x + warp + fold) / stripe;
			const band = Math.floor(position);
			const within = position - band;
			const color = MARBLE_COLORS[((band % count) + count) % count];
			// Thin dark veins where two colours meet, slightly lighter centres for a soapy sheen.
			const edge = Math.min(within, 1 - within);
			const vein = edge < 0.08 ? 0.62 + edge * 4 : 1;
			const sheen = 1 + 0.06 * Math.sin(within * Math.PI);
			const offset = (y * width + x) * 4;
			data[offset] = Math.min(255, color[0] * vein * sheen);
			data[offset + 1] = Math.min(255, color[1] * vein * sheen);
			data[offset + 2] = Math.min(255, color[2] * vein * sheen);
			data[offset + 3] = 255;
		}
	}
	context.putImageData(image, 0, 0);
	return canvas.toDataURL('image/png');
}

/**
 * Bars for the decorative barcode on the back cover, derived from the wedding date digits (EAN-like rhythm, not a
 * scannable code). Each entry is `[x, width]` in a 0..100 coordinate space.
 */
export function barcode(digits: string) {
	const source = (digits.replace(/\D/g, '') || '20271212').padEnd(12, '0').slice(0, 12);
	const bars: Array<[number, number]> = [];
	let x = 0;
	const guard = () => {
		bars.push([x, 1]);
		x += 2;
		bars.push([x, 1]);
		x += 2;
	};
	guard();
	for (const [index, char] of [...source].entries()) {
		const digit = Number(char);
		const widths = [1 + (digit % 3), 1 + ((digit + index) % 2), 1 + ((digit * 7 + index) % 3)];
		for (const [step, width] of widths.entries()) {
			if (step % 2 === 0) bars.push([x, width * 0.9]);
			x += width + 0.8;
		}
		if (index === 5) guard();
	}
	guard();
	const scale = 100 / x;
	return bars.map(([start, width]) => [start * scale, width * scale] as [number, number]);
}

/** City-ish label for the colophon: the second comma part of an address when it looks like a place name. */
export function placeLabel(address: string) {
	const parts = address
		.split(',')
		.map((part) => part.replace(/\(.*?\)/g, '').trim())
		.filter(Boolean);
	if (parts.length < 2) return '';
	const candidate = parts.length >= 3 ? parts[parts.length - 2] : parts[1];
	return /\d|jl\.?|jalan|no\./i.test(candidate) ? '' : candidate;
}
