/** Small path helpers for the Cetak Biru (blueprint) drawings. Every drawing traces itself with
 * `pathLength="1"` + `stroke-dasharray: 1`, so shapes are expressed as paths (not circles/rects). */

/** A closed circle as a path (two half arcs). */
export function circle(cx: number, cy: number, r: number) {
	return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
}

/** A hand-drawn style revision cloud around a rectangle (scallops bulging outward). */
export function cloud(x: number, y: number, w: number, h: number, bump = 12) {
	const corners: Array<[number, number]> = [
		[x, y],
		[x + w, y],
		[x + w, y + h],
		[x, y + h],
		[x, y]
	];
	let d = `M${x} ${y}`;
	for (let side = 0; side < 4; side++) {
		const [ax, ay] = corners[side];
		const [bx, by] = corners[side + 1];
		const length = Math.hypot(bx - ax, by - ay);
		const count = Math.max(2, Math.round(length / bump));
		for (let step = 1; step <= count; step++) {
			const px = ax + ((bx - ax) * step) / count;
			const py = ay + ((by - ay) * step) / count;
			const r = (length / count) * 0.62;
			d += `A${r.toFixed(2)} ${r.toFixed(2)} 0 0 1 ${px.toFixed(2)} ${py.toFixed(2)}`;
		}
	}
	return d;
}

/** Architectural 45° tick for a dimension line end at (x, y). */
export function tick(x: number, y: number, size = 5) {
	return `M${x - size} ${y + size}L${x + size} ${y - size}`;
}

/** Construction stage (1–4) reached by story `index` out of `count` stories. */
export function stageFor(index: number, count: number) {
	if (count <= 0 || index < 0) return 0;
	return Math.min(4, Math.max(1, Math.round(((index + 1) * 4) / count)));
}

export const STAGES = ['Fondasi', 'Dinding', 'Rangka Atap', 'Ruang Keluarga'] as const;

/** First word of a name, upper-cased, for small drawing labels. */
export function shortName(name: string) {
	return (name.trim().split(/\s+/)[0] ?? name).toUpperCase();
}

/** `dd.mm.yyyy` in Jakarta time, or '' when the value is not a date. */
export function dateCode(value: string) {
	if (!value) return '';
	const date = new Date(value.replace(' ', 'T'));
	if (Number.isNaN(date.getTime())) return '';
	return new Intl.DateTimeFormat('en-GB', {
		timeZone: 'Asia/Jakarta',
		day: '2-digit',
		month: '2-digit',
		year: 'numeric'
	})
		.format(date)
		.replaceAll('/', '.');
}
