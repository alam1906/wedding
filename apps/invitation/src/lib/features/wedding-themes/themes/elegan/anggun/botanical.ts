/**
 * Engraved botanical line-art for Elegan Anggun. Every drawing is generated once from a seeded PRNG so the
 * leaves look hand-placed (slightly irregular) yet render identically on server and client.
 */

type Point = readonly [number, number];

export type BotanicalArt = {
	/** Stems and leaf outlines (stroke only). */
	lines: string;
	/** Mid-ribs and engraved hatching (thinner stroke). */
	hatch: string;
	/** Small berries: `[cx, cy, r]`. */
	berries: (readonly [number, number, number])[];
};

const fix = (value: number) => Math.round(value * 100) / 100;

/** Small deterministic PRNG (mulberry32). */
export function seeded(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

type Sink = { lines: string[]; hatch: string[]; berries: (readonly [number, number, number])[] };

/** An almond leaf with a mid-rib and three engraved hatch strokes on its shaded side. */
function leaf(sink: Sink, base: Point, angle: number, length: number, width: number, flip = 1) {
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const p = (u: number, v: number) =>
		`${fix(base[0] + u * cos - v * flip * sin)} ${fix(base[1] + u * sin + v * flip * cos)}`;
	const l = length;
	const w = width;
	sink.lines.push(
		`M${p(0, 0)}C${p(l * 0.22, -w * 1.08)} ${p(l * 0.72, -w * 0.9)} ${p(l, 0)}C${p(l * 0.72, w * 0.82)} ${p(l * 0.22, w * 0.98)} ${p(0, 0)}Z`
	);
	sink.hatch.push(`M${p(l * 0.06, 0)}Q${p(l * 0.5, -w * 0.12)} ${p(l * 0.86, 0)}`);
	for (const t of [0.28, 0.46, 0.64]) {
		const edge = w * 0.78 * Math.pow(Math.sin(Math.PI * (t + 0.1)), 0.7);
		sink.hatch.push(`M${p(l * t, w * 0.1)}L${p(l * (t + 0.1), edge * 0.82)}`);
	}
}

const finish = (sink: Sink): BotanicalArt => ({
	lines: sink.lines.join(''),
	hatch: sink.hatch.join(''),
	berries: sink.berries
});

/** Open laurel wreath (two branches crossing at the bottom), for the monogram crest. */
export function laurelWreath(cx: number, cy: number, radius: number, seed = 7): BotanicalArt {
	const random = seeded(seed);
	const sink: Sink = { lines: [], hatch: [], berries: [] };
	for (const side of [1, -1]) {
		// side 1 = right branch (grows counter-clockwise from the bottom), -1 = left branch.
		const start = Math.PI / 2 + side * 0.26;
		const end = -Math.PI / 2 + side * 0.62 + (side === -1 ? Math.PI * 2 : 0);
		const at = (t: number) => start + (end - start) * t;
		const point = (theta: number, r = radius): Point => [
			cx + r * Math.cos(theta),
			cy + r * Math.sin(theta)
		];
		const [sx, sy] = point(start, radius + 2);
		const [ex, ey] = point(end);
		const sweep = side === 1 ? 0 : 1;
		sink.lines.push(
			`M${fix(sx)} ${fix(sy)}A${radius} ${radius} 0 0 ${sweep} ${fix(ex)} ${fix(ey)}`
		);
		const count = 10;
		for (let i = 0; i < count; i++) {
			const t = 0.08 + (i / (count - 1)) * 0.86;
			const theta = at(t);
			const outward: Point = [Math.cos(theta), Math.sin(theta)];
			// Growth direction along the branch.
			const tangent: Point = [side * Math.sin(theta), -side * Math.cos(theta)];
			const size = (19 - t * 8.5) * (0.92 + random() * 0.16);
			for (const lean of [1, -1]) {
				const offset = lean === 1 ? 0 : 0.035;
				const base = point(at(Math.min(t + offset, 0.99)));
				const tilt = 0.62 + random() * 0.14;
				const dir: Point = [
					tangent[0] * Math.cos(tilt) + lean * outward[0] * Math.sin(tilt),
					tangent[1] * Math.cos(tilt) + lean * outward[1] * Math.sin(tilt)
				];
				const angle = Math.atan2(dir[1], dir[0]);
				const scale = lean === 1 ? 1 : 0.86;
				leaf(sink, base, angle, size * scale, size * scale * 0.34, lean * side);
			}
			if (i % 3 === 1) {
				const stalkBase = point(at(t + 0.02), radius + 1);
				const berry = point(at(t + 0.045), radius + 9 + random() * 3);
				sink.lines.push(
					`M${fix(stalkBase[0])} ${fix(stalkBase[1])}L${fix(berry[0])} ${fix(berry[1])}`
				);
				sink.berries.push([fix(berry[0]), fix(berry[1]), 2]);
			}
		}
		// Tip leaf continuing the branch.
		const tipTangent: Point = [side * Math.sin(end), -side * Math.cos(end)];
		leaf(sink, [ex, ey], Math.atan2(tipTangent[1], tipTangent[0]), 13, 4.4, side);
	}
	// Ribbon knot where the stems cross.
	const by = cy + radius + 4;
	sink.lines.push(
		`M${cx} ${by}C${cx - 6} ${by - 7} ${cx - 16} ${by - 6} ${cx - 15} ${by}C${cx - 14} ${by + 5} ${cx - 6} ${by + 4} ${cx} ${by}Z`,
		`M${cx} ${by}C${cx + 6} ${by - 7} ${cx + 16} ${by - 6} ${cx + 15} ${by}C${cx + 14} ${by + 5} ${cx + 6} ${by + 4} ${cx} ${by}Z`,
		`M${cx - 1} ${by + 1}C${cx - 4} ${by + 8} ${cx - 9} ${by + 13} ${cx - 13} ${by + 16}`,
		`M${cx + 1} ${by + 1}C${cx + 4} ${by + 8} ${cx + 9} ${by + 13} ${cx + 13} ${by + 16}`
	);
	return finish(sink);
}

/** Horizontal sprig divider in a 240×36 box: a small rosette with two tapering branches. */
export function sprigDivider(seed = 11): BotanicalArt {
	const random = seeded(seed);
	const sink: Sink = { lines: [], hatch: [], berries: [] };
	const cx = 120;
	const cy = 18;
	for (const side of [1, -1]) {
		const x0 = cx + side * 9;
		const x1 = cx + side * 112;
		const curve = (t: number): Point => [x0 + (x1 - x0) * t, cy - Math.sin(Math.PI * t) * 3.2];
		sink.lines.push(`M${x0} ${cy}Q${fix(x0 + (x1 - x0) * 0.5)} ${cy - 6.4} ${fix(x1)} ${cy}`);
		const count = 7;
		for (let i = 0; i < count; i++) {
			const t = 0.06 + (i / count) * 0.86;
			const base = curve(t);
			const size = (15 - t * 8) * (0.9 + random() * 0.2);
			const up = i % 2 === 0 ? -1 : 1;
			const angle = side === 1 ? -up * 0.7 : Math.PI + up * 0.7;
			leaf(sink, base, angle, size, size * 0.34, side * -up);
			if (i === 2 || i === 5) {
				const berry: Point = [base[0] + side * 4, base[1] + up * -9];
				sink.lines.push(`M${fix(base[0])} ${fix(base[1])}L${fix(berry[0])} ${fix(berry[1])}`);
				sink.berries.push([fix(berry[0]), fix(berry[1]), 1.6]);
			}
		}
		leaf(sink, [x1, cy], side === 1 ? 0 : Math.PI, 9, 3, side);
	}
	// Four-petal rosette in the middle.
	for (let i = 0; i < 4; i++) {
		leaf(sink, [cx, cy], (Math.PI / 2) * i + Math.PI / 4, 8, 3.2);
	}
	sink.berries.push([cx, cy, 1.4]);
	return finish(sink);
}

/** A loose olive/laurel branch lying diagonally, in a 140×320 box (decoration on the linen). */
export function looseBranch(seed = 23): BotanicalArt {
	const random = seeded(seed);
	const sink: Sink = { lines: [], hatch: [], berries: [] };
	const p0: Point = [70, 316];
	const c1: Point = [34, 220];
	const c2: Point = [104, 120];
	const p1: Point = [76, 10];
	const bez = (t: number): Point => {
		const u = 1 - t;
		return [
			u * u * u * p0[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * p1[0],
			u * u * u * p0[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * p1[1]
		];
	};
	sink.lines.push(`M${p0.join(' ')}C${c1.join(' ')} ${c2.join(' ')} ${p1.join(' ')}`);
	const count = 13;
	for (let i = 0; i < count; i++) {
		const t = 0.1 + (i / count) * 0.86;
		const a = bez(t);
		const b = bez(t + 0.01);
		const heading = Math.atan2(b[1] - a[1], b[0] - a[0]);
		const side = i % 2 === 0 ? 1 : -1;
		const size = (34 - t * 16) * (0.88 + random() * 0.24);
		leaf(sink, a, heading + side * (0.55 + random() * 0.2), size, size * 0.3, side);
		if (i % 4 === 2) {
			const berry: Point = [a[0] - side * 14, a[1] - 6];
			sink.lines.push(`M${fix(a[0])} ${fix(a[1])}L${fix(berry[0])} ${fix(berry[1])}`);
			sink.berries.push([fix(berry[0]), fix(berry[1]), 3]);
		}
	}
	const tip = bez(1);
	leaf(sink, tip, -Math.PI / 2 + 0.1, 20, 6);
	return finish(sink);
}

/**
 * Deckled (hand-torn) paper edge as a CSS `clip-path` polygon. Amplitude is in px so the edge looks the same on
 * a phone card and on a large desktop card.
 */
export function deckledEdge(seed: number, perSide = 46, amplitude = 2.8): string {
	const random = seeded(seed);
	const phase = random() * 6;
	const jitter = (i: number) =>
		fix(amplitude * (0.35 + 0.3 * Math.sin(i * 0.9 + phase)) + random() * amplitude * 0.45);
	const points: string[] = [];
	const step = 100 / perSide;
	for (let i = 0; i < perSide; i++) points.push(`${fix(i * step)}% ${jitter(i)}px`);
	for (let i = 0; i < perSide; i++)
		points.push(`calc(100% - ${jitter(i + 50)}px) ${fix(i * step)}%`);
	for (let i = 0; i < perSide; i++)
		points.push(`${fix(100 - i * step)}% calc(100% - ${jitter(i + 100)}px)`);
	for (let i = 0; i < perSide; i++) points.push(`${jitter(i + 150)}px ${fix(100 - i * step)}%`);
	return `polygon(${points.join(',')})`;
}
