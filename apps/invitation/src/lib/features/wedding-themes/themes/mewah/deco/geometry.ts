/** Geometry helpers for the Luxury Deco theme (stepped deco frames, sunbursts, dials). */

type Point = [string, string];

const px = (steps: number, unit: string) => (steps === 0 ? '0px' : `calc(${unit} * ${steps})`);
const fromEnd = (steps: number, unit: string) =>
	steps === 0 ? '100%' : `calc(100% - ${unit} * ${steps})`;

/**
 * A stepped ("ziggurat") corner polygon for `clip-path`. Step size is a CSS length (usually a custom
 * property) so the same polygon can be applied to nested layers to draw an even inset border.
 * `mode: 'top'` steps only the top corners (skyscraper window); `'all'` steps every corner.
 */
export function stepped(steps: number, unit = 'var(--step)', mode: 'top' | 'all' = 'all') {
	const tl: Point[] = [[px(0, unit), px(steps, unit)]];
	for (let i = 1; i <= steps; i++) {
		tl.push([px(i, unit), px(steps - i + 1, unit)]);
		tl.push([px(i, unit), px(steps - i, unit)]);
	}
	const tr: Point[] = [...tl].reverse().map(([x, y]) => [mirror(x, unit), y]);
	let bottom: Point[];
	if (mode === 'top') {
		bottom = [
			['100%', '100%'],
			['0px', '100%']
		];
	} else {
		const br: Point[] = tl.map(([x, y]) => [mirror(x, unit), mirror(y, unit)]);
		const bl: Point[] = [...tl].reverse().map(([x, y]) => [x, mirror(y, unit)]);
		bottom = [...br, ...bl];
	}
	const points = [...tl, ...tr, ...bottom];
	return `polygon(${points.map(([x, y]) => `${x} ${y}`).join(', ')})`;
}

function mirror(value: string, unit: string) {
	if (value === '0px') return '100%';
	const match = value.match(/\* (\d+)\)$/);
	return fromEnd(match ? Number(match[1]) : 0, unit);
}

const round = (value: number) => Math.round(value * 100) / 100;

/** Alternating long/short wedge rays around (0,0), radius 100. */
export function rays(count: number, inner = 14, long = 100, short = 78, spread = 0.36) {
	const step = (Math.PI * 2) / count;
	let d = '';
	for (let i = 0; i < count; i++) {
		const angle = i * step - Math.PI / 2;
		const outer = i % 2 ? short : long;
		const half = (step * spread) / 2;
		const a = [Math.cos(angle - half * 0.25) * inner, Math.sin(angle - half * 0.25) * inner];
		const b = [Math.cos(angle - half) * outer, Math.sin(angle - half) * outer];
		const c = [Math.cos(angle + half) * outer, Math.sin(angle + half) * outer];
		const e = [Math.cos(angle + half * 0.25) * inner, Math.sin(angle + half * 0.25) * inner];
		d += `M${round(a[0])} ${round(a[1])}L${round(b[0])} ${round(b[1])}L${round(c[0])} ${round(c[1])}L${round(e[0])} ${round(e[1])}Z`;
	}
	return d;
}

/** Thin radial lines between `inner` and `outer` (used between the wedge rays). */
export function spokes(count: number, inner: number, outer: number, offset = 0.5) {
	const step = (Math.PI * 2) / count;
	let d = '';
	for (let i = 0; i < count; i++) {
		const angle = (i + offset) * step - Math.PI / 2;
		d += `M${round(Math.cos(angle) * inner)} ${round(Math.sin(angle) * inner)}L${round(Math.cos(angle) * outer)} ${round(Math.sin(angle) * outer)}`;
	}
	return d;
}

/** A point on a semicircular dial; t = 0 → left end, 1 → right end. */
export function dialPoint(cx: number, cy: number, radius: number, t: number) {
	const angle = Math.PI + Math.PI * t;
	return { x: round(cx + Math.cos(angle) * radius), y: round(cy + Math.sin(angle) * radius) };
}

/** Tick marks for a semicircular dial. */
export function dialTicks(
	cx: number,
	cy: number,
	radius: number,
	count: number,
	length: number,
	majorEvery = 0,
	majorLength = length
) {
	let d = '';
	for (let i = 0; i <= count; i++) {
		const t = i / count;
		const len = majorEvery && i % majorEvery === 0 ? majorLength : length;
		const a = dialPoint(cx, cy, radius, t);
		const b = dialPoint(cx, cy, radius - len, t);
		d += `M${a.x} ${a.y}L${b.x} ${b.y}`;
	}
	return d;
}

const ROMAN: [number, string][] = [
	[1000, 'M'],
	[900, 'CM'],
	[500, 'D'],
	[400, 'CD'],
	[100, 'C'],
	[90, 'XC'],
	[50, 'L'],
	[40, 'XL'],
	[10, 'X'],
	[9, 'IX'],
	[5, 'V'],
	[4, 'IV'],
	[1, 'I']
];

export function roman(value: number) {
	let rest = Math.max(0, Math.floor(value));
	let out = '';
	for (const [n, s] of ROMAN) {
		while (rest >= n) {
			out += s;
			rest -= n;
		}
	}
	return out;
}

/** Month (1-12) and year of an ISO-ish date in the event time zone, or null. */
export function monthAndYear(value: string) {
	if (!value) return null;
	const date = new Date(value.replace(' ', 'T'));
	if (Number.isNaN(date.getTime())) return null;
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: 'Asia/Jakarta',
		month: 'numeric',
		year: 'numeric'
	}).formatToParts(date);
	const month = Number(parts.find((part) => part.type === 'month')?.value);
	const year = Number(parts.find((part) => part.type === 'year')?.value);
	return month && year ? { month, year } : null;
}

/** Font-size custom property so long names shrink instead of overflowing. */
export function nameFit(name: string) {
	const longestWord = Math.max(0, ...name.split(/\s+/).map((word) => word.length));
	return `--len: ${Math.max(4, longestWord, Math.ceil(name.length / 2))}`;
}
