// Shared, deterministic geometry helpers for the Betawi artwork (SSR-safe).
export const BETAWI = {
	red: '#c8102e',
	green: '#00785a',
	yellow: '#f2b705',
	orange: '#f07e26',
	cream: '#fff6e5',
	deep: '#2b1a1f'
};

export const FESTIVE = [BETAWI.red, BETAWI.yellow, BETAWI.green, BETAWI.orange];

const round = (n: number) => Math.round(n * 10) / 10;

export type HangPoint = { x: number; y: number; angle: number };

/** Points along a string hung between two posts (a parabola), with the local slope angle. */
export function hangingPoints(x1: number, x2: number, y: number, sag: number, step: number) {
	const n = Math.max(2, Math.round((x2 - x1) / step));
	return Array.from({ length: n - 1 }, (_, k): HangPoint => {
		const t = (k + 1) / n;
		const slope = (4 * sag * (1 - 2 * t)) / (x2 - x1);
		return {
			x: round(x1 + (x2 - x1) * t),
			y: round(y + 4 * sag * t * (1 - t)),
			angle: round((Math.atan(slope) * 180) / Math.PI)
		};
	});
}

export const hangingPath = (x1: number, x2: number, y: number, sag: number) =>
	`M${x1} ${y} Q${(x1 + x2) / 2} ${y + 2 * sag} ${x2} ${y}`;

/** A row of gigi balang teeth (pointing down) with their punched holes, as two path strings. */
export function teethRow(
	x1: number,
	y1: number,
	x2: number,
	y2: number,
	width: number,
	depth: number
) {
	const length = Math.hypot(x2 - x1, y2 - y1);
	const count = Math.max(1, Math.round(length / width));
	const dx = (x2 - x1) / count;
	const dy = (y2 - y1) / count;
	let teeth = '';
	let holes = '';
	const r = Math.max(1.6, width * 0.14);
	for (let i = 0; i < count; i++) {
		const ax = x1 + dx * i;
		const ay = y1 + dy * i;
		const mx = ax + dx / 2;
		const my = ay + dy / 2;
		teeth += `M${round(ax)} ${round(ay)} L${round(ax + dx)} ${round(ay + dy)} L${round(mx)} ${round(my + depth)} Z `;
		const hy = my + depth * 0.3;
		holes += `M${round(mx - r)} ${round(hy)} a${r} ${r} 0 1 0 ${round(2 * r)} 0 a${r} ${r} 0 1 0 ${round(-2 * r)} 0 `;
	}
	return { teeth: teeth.trim(), holes: holes.trim() };
}

export type Spray = {
	strands: string;
	blooms: { x: number; y: number; r: number; color: string }[];
};

/** A kembang kelapa: paper flowers on springy bamboo strands bursting from one point. */
export function spray(
	cx: number,
	cy: number,
	radius: number,
	count: number,
	from = -172,
	to = -8,
	seed = 0
): Spray {
	let strands = '';
	const blooms: Spray['blooms'] = [];
	for (let i = 0; i < count; i++) {
		const a = ((from + ((to - from) * i) / (count - 1)) * Math.PI) / 180;
		const length = radius * (0.78 + (((i + seed) * 37) % 23) / 100);
		const droop = radius * 0.22 * Math.abs(Math.cos(a));
		const ex = cx + Math.cos(a) * length;
		const ey = cy + Math.sin(a) * length + droop;
		const qx = cx + Math.cos(a) * length * 0.55;
		const qy = cy + Math.sin(a) * length * 0.62 - radius * 0.1;
		strands += `M${cx} ${cy} Q${round(qx)} ${round(qy)} ${round(ex)} ${round(ey)} `;
		blooms.push({
			x: round(ex),
			y: round(ey),
			r: round(radius * (0.075 + ((i + seed) % 3) * 0.012)),
			color: FESTIVE[(i + seed) % FESTIVE.length]
		});
	}
	return { strands: strands.trim(), blooms };
}

/** Scallops along a quadratic curve (used for collars and trims). */
export function scallops(
	start: [number, number],
	control: [number, number],
	end: [number, number],
	count: number,
	bulge: number
) {
	const at = (t: number): [number, number] => {
		const u = 1 - t;
		return [
			u * u * start[0] + 2 * u * t * control[0] + t * t * end[0],
			u * u * start[1] + 2 * u * t * control[1] + t * t * end[1]
		];
	};
	let d = '';
	for (let i = 0; i < count; i++) {
		const a = at(i / count);
		const b = at((i + 1) / count);
		const m = at((i + 0.5) / count);
		const nx = -(b[1] - a[1]);
		const ny = b[0] - a[0];
		const length = Math.hypot(nx, ny) || 1;
		if (i === 0) d += `M${round(a[0])} ${round(a[1])} `;
		d += `Q${round(m[0] + (nx / length) * bulge)} ${round(m[1] + (ny / length) * bulge)} ${round(b[0])} ${round(b[1])} `;
	}
	return d.trim();
}
