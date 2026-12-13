/**
 * Procedural gem facets for the Permata (jewellery box) theme.
 * Every facet carries the direction of its surface normal (`angle`, degrees) so the theme can light it
 * against a moving light direction (`--light`) with CSS trigonometry, and a static `shade` (0..1) for the
 * resting lighting (key light from the upper left).
 */

export type Facet = { points: string; angle: number; shade: number };

const rad = (deg: number) => (deg * Math.PI) / 180;
const KEY_LIGHT = -135;
const fmt = (value: number) => Math.round(value * 100) / 100;
const join = (points: Array<[number, number]>) =>
	points.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');
const polar = (radius: number, deg: number): [number, number] => [
	radius * Math.cos(rad(deg)),
	radius * Math.sin(rad(deg))
];
const lit = (angle: number, flip = 1) => 0.5 + 0.5 * flip * Math.cos(rad(angle - KEY_LIGHT));

/** Round brilliant seen from above, centred on 0,0 with radius `r` (viewBox `-r -r 2r 2r`). */
export function brilliantCut(r = 50) {
	const tableR = r * 0.56;
	const starR = r * 0.8;
	const table = Array.from({ length: 8 }, (_, k) => polar(tableR, k * 45 - 22.5));
	const star = Array.from({ length: 8 }, (_, k) => polar(starR, k * 45));
	const girdle = (deg: number) => polar(r, deg);
	const facets: Facet[] = [];
	for (let k = 0; k < 8; k++) {
		const a = k * 45 - 22.5;
		const next = (k + 1) % 8;
		const previous = (k + 7) % 8;
		// Star facet (between two table corners).
		facets.push({
			points: join([table[k], table[next], star[k]]),
			angle: k * 45,
			shade: lit(k * 45, -1) * 0.8 + 0.2
		});
		// Kite / bezel facet.
		facets.push({
			points: join([table[k], star[k], girdle(a), star[previous]]),
			angle: a,
			shade: lit(a)
		});
		// Two upper-girdle facets.
		facets.push({
			points: join([star[k], girdle(a + 22.5), girdle(a + 11.25), girdle(a)]),
			angle: a + 11.25,
			shade: lit(a + 11.25, -1) * 0.7 + 0.15
		});
		facets.push({
			points: join([star[k], girdle(a + 45), girdle(a + 33.75), girdle(a + 22.5)]),
			angle: a + 33.75,
			shade: lit(a + 33.75) * 0.85
		});
	}
	return { table: join(table), facets };
}

/** Emerald (step) cut rectangle `w`×`h`, top-left at 0,0, with three rows of steps around a flat table. */
export function emeraldCut(w = 100, h = 124, corner = 18, steps = [8, 7, 6]) {
	const octagon = (d: number): Array<[number, number]> => {
		const c = Math.max(corner - 0.586 * d, 2);
		const x0 = d;
		const y0 = d;
		const x1 = w - d;
		const y1 = h - d;
		return [
			[x0 + c, y0],
			[x1 - c, y0],
			[x1, y0 + c],
			[x1, y1 - c],
			[x1 - c, y1],
			[x0 + c, y1],
			[x0, y1 - c],
			[x0, y0 + c]
		];
	};
	const insets = steps.reduce<number[]>((all, step) => [...all, all[all.length - 1] + step], [0]);
	const rings = insets.map(octagon);
	const normals = [-90, -45, 0, 45, 90, 135, 180, 225];
	const facets: Facet[] = [];
	for (let ring = 0; ring < steps.length; ring++) {
		const outer = rings[ring];
		const inner = rings[ring + 1];
		// Step cuts mirror their light row by row, which gives the "hall of mirrors" look.
		const flip = ring % 2 === 0 ? 1 : -1;
		for (let j = 0; j < 8; j++) {
			const n = (j + 1) % 8;
			facets.push({
				points: join([outer[j], outer[n], inner[n], inner[j]]),
				angle: normals[j],
				shade: lit(normals[j], flip) * 0.85 + (ring === 1 ? 0.05 : 0)
			});
		}
	}
	return { outline: join(rings[0]), table: join(rings[rings.length - 1]), facets };
}

/** Side profile of a brilliant (crown + pavilion), girdle centred at 0,0, width 2·`r`. */
export function brilliantProfile(r = 20) {
	const crown = r * 0.42;
	const table = r * 0.56;
	const culet = r * 1.12;
	const g = (t: number): [number, number] => [-r + 2 * r * t, 0];
	const top = (t: number): [number, number] => [-table + 2 * table * t, -crown];
	const facets: Facet[] = [
		{ points: join([g(0), top(0), g(0.22)]), angle: -150, shade: 0.9 },
		{ points: join([top(0), top(0.33), g(0.22)]), angle: -120, shade: 0.55 },
		{ points: join([g(0.22), top(0.33), g(0.5)]), angle: -100, shade: 0.75 },
		{ points: join([top(0.33), top(0.67), g(0.5)]), angle: -90, shade: 0.98 },
		{ points: join([g(0.5), top(0.67), g(0.78)]), angle: -80, shade: 0.5 },
		{ points: join([top(0.67), top(1), g(0.78)]), angle: -60, shade: 0.7 },
		{ points: join([g(0.78), top(1), g(1)]), angle: -30, shade: 0.35 },
		{ points: join([g(0), g(0.22), [0, culet]]), angle: 160, shade: 0.6 },
		{ points: join([g(0.22), g(0.5), [0, culet]]), angle: 120, shade: 0.3 },
		{ points: join([g(0.5), g(0.78), [0, culet]]), angle: 60, shade: 0.85 },
		{ points: join([g(0.78), g(1), [0, culet]]), angle: 20, shade: 0.45 }
	];
	return { facets, outline: join([g(0), top(0), top(1), g(1), [0, culet]]) };
}

export type GemTone = 'diamond' | 'ruby' | 'champagne' | 'rose' | 'sapphire';

/** Five stops from deep to bright per stone. */
export const GEM_TONES: Record<GemTone, string[]> = {
	diamond: ['#4c6470', '#7f9cab', '#bfd7e0', '#e4f0f4', '#ffffff'],
	ruby: ['#4a0718', '#7d1230', '#b0234a', '#dc5272', '#ffc2cf'],
	champagne: ['#5a4020', '#8f6a39', '#c9a46c', '#ecd3a6', '#fff4df'],
	rose: ['#5c2433', '#8f4458', '#c47a8c', '#e8b4bf', '#fff0f2'],
	sapphire: ['#14203f', '#22386b', '#3d5d9e', '#7f9fd6', '#dfe9ff']
};

export function toneAt(tone: GemTone, shade: number) {
	const stops = GEM_TONES[tone];
	const index = Math.max(0, Math.min(stops.length - 1, Math.round(shade * (stops.length - 1))));
	return stops[index];
}
