/**
 * Procedural marble for the Marmer theme, drawn the way stone actually looks:
 *
 * - a near-uniform base with very soft, elongated cloudy tonal drifts;
 * - a FEW long veins that wander gently (low-frequency heading changes), with crisp thin cores whose width
 *   swells, thins and fades in and out, occasionally forking into finer branches and hairlines;
 * - a soft halo around the main veins, and a rare gold vein.
 *
 * Veins are filled polygon ribbons on a 2D canvas (seeded, deterministic). Halos and clouds are painted on
 * tiny canvases and upscaled, which blurs them for free — no SVG filters, no per-pixel loops. Each slab is
 * rendered ONCE into a bitmap (blob URL) shared through a CSS custom property; parallax only moves bitmaps.
 */

export type MarbleKind = 'calacatta' | 'statuario' | 'nero';

type Rgb = [number, number, number];

type MarbleRecipe = {
	seed: number;
	/** Main vein direction in degrees (0 = left→right, positive = downwards). */
	angle: number;
	base: Rgb;
	glow: Rgb;
	cloudDark: Rgb;
	cloudLight: Rgb;
	vein: Rgb;
	halo: Rgb;
	gold: Rgb;
	mains: number;
	/** Main vein core width (px at 1000px sheet). */
	width: number;
	hairlines: number;
	golds: number;
	/** Forks per 1000px of main vein. */
	forks: number;
	veinAlpha: number;
	hairAlpha: number;
	haloAlpha: number;
	cloudAlpha: number;
	goldAlpha: number;
};

const RECIPES: Record<MarbleKind, MarbleRecipe> = {
	calacatta: {
		seed: 7,
		angle: -36,
		base: [244, 242, 237],
		glow: [252, 251, 248],
		cloudDark: [222, 218, 210],
		cloudLight: [255, 255, 253],
		vein: [92, 88, 83],
		halo: [140, 135, 128],
		gold: [184, 160, 118],
		mains: 3,
		width: 10,
		hairlines: 9,
		golds: 1,
		forks: 2.2,
		veinAlpha: 0.82,
		hairAlpha: 0.42,
		haloAlpha: 1,
		cloudAlpha: 0.75,
		goldAlpha: 0.55
	},
	statuario: {
		seed: 23,
		angle: 32,
		base: [245, 244, 240],
		glow: [252, 252, 250],
		cloudDark: [226, 223, 217],
		cloudLight: [255, 255, 254],
		vein: [126, 123, 118],
		halo: [170, 166, 159],
		gold: [190, 170, 132],
		mains: 3,
		width: 5,
		hairlines: 8,
		golds: 1,
		forks: 1.4,
		veinAlpha: 0.7,
		hairAlpha: 0.36,
		haloAlpha: 0.6,
		cloudAlpha: 0.65,
		goldAlpha: 0.45
	},
	nero: {
		seed: 11,
		angle: 26,
		base: [19, 19, 19],
		glow: [29, 28, 27],
		cloudDark: [10, 10, 10],
		cloudLight: [44, 43, 41],
		vein: [226, 221, 211],
		halo: [112, 108, 102],
		gold: [176, 144, 92],
		mains: 4,
		width: 3.6,
		hairlines: 7,
		golds: 1,
		forks: 1.4,
		veinAlpha: 0.85,
		hairAlpha: 0.38,
		haloAlpha: 0.5,
		cloudAlpha: 0.8,
		goldAlpha: 0.4
	}
};

/** mulberry32: tiny seeded PRNG so every visitor sees the same slab. */
function random(seed: number) {
	let state = seed >>> 0;
	return () => {
		state = (state + 0x6d2b79f5) >>> 0;
		let t = state;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

/** Smooth 1D value noise in [-1, 1] (cosine-interpolated lattice). */
function noise1d(rand: () => number) {
	const lattice = Array.from({ length: 256 }, () => rand() * 2 - 1);
	return (x: number) => {
		const i = Math.floor(x);
		const f = x - i;
		const a = lattice[((i % 256) + 256) % 256];
		const b = lattice[(((i + 1) % 256) + 256) % 256];
		const t = (1 - Math.cos(f * Math.PI)) / 2;
		return a + (b - a) * t;
	};
}

const smoothstep = (edge0: number, edge1: number, x: number) => {
	const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
	return t * t * (3 - 2 * t);
};

type VeinPoint = { x: number; y: number; heading: number; width: number };

type Walk = {
	x: number;
	y: number;
	heading: number;
	length: number;
	width: number;
	/** Max heading deviation (radians) — kept low so veins wander, never wobble. */
	wander: number;
	/** Taper the start too (branches grow out of their parent at full width). */
	taperStart: boolean;
};

/** A gently wandering vein: heading follows slow noise, width swells, thins and fades in and out. */
function walkVein(rand: () => number, walk: Walk, unit: number): VeinPoint[] {
	const heading = noise1d(rand);
	const drift = noise1d(rand);
	const crinkle = noise1d(rand);
	const swell = noise1d(rand);
	const pinch = noise1d(rand);
	const presence = noise1d(rand);
	const step = 4 * unit;
	const points: VeinPoint[] = [];
	let { x, y } = walk;
	for (let distance = 0; distance <= walk.length; distance += step) {
		const along = distance / unit;
		// Three scales of direction change: long sweeps, mid bends, and a little stone-like irregularity.
		const angle =
			walk.heading +
			walk.wander * heading(along / 420) +
			walk.wander * 0.45 * drift(along / 120) +
			walk.wander * 0.16 * crinkle(along / 34);
		const progress = distance / walk.length;
		const taper =
			(walk.taperStart ? smoothstep(0, 0.1, progress) : 1) * smoothstep(1, 0.82, progress);
		const body =
			(0.35 + 0.65 * (0.5 + 0.5 * swell(along / 260))) *
			(0.7 + 0.3 * smoothstep(-0.6, 0.4, pinch(along / 60)));
		const visible = smoothstep(-0.85, -0.25, presence(along / 700));
		points.push({ x, y, heading: angle, width: walk.width * body * taper * visible });
		x += Math.cos(angle) * step;
		y += Math.sin(angle) * step;
	}
	return points;
}

/** Fills a vein as one ribbon polygon (no overlapping joints), scaled by `scale`, widened by `grow`. */
function fillRibbon(
	context: CanvasRenderingContext2D,
	points: VeinPoint[],
	scale: number,
	grow = 1,
	extra = 0
) {
	if (points.length < 2) return;
	context.beginPath();
	for (const point of points) {
		const half = (point.width * grow + extra * Math.min(1, point.width / 2)) / 2;
		context.lineTo(
			(point.x - Math.sin(point.heading) * half) * scale,
			(point.y + Math.cos(point.heading) * half) * scale
		);
	}
	for (let index = points.length - 1; index >= 0; index--) {
		const point = points[index];
		const half = (point.width * grow + extra * Math.min(1, point.width / 2)) / 2;
		context.lineTo(
			(point.x + Math.sin(point.heading) * half) * scale,
			(point.y - Math.cos(point.heading) * half) * scale
		);
	}
	context.closePath();
	context.fill();
}

const rgb = ([r, g, b]: Rgb, alpha = 1) => `rgb(${r} ${g} ${b} / ${alpha})`;

function layer(width: number, height: number) {
	const canvas = document.createElement('canvas');
	canvas.width = Math.max(1, Math.round(width));
	canvas.height = Math.max(1, Math.round(height));
	const context = canvas.getContext('2d');
	if (!context) throw new Error('Canvas unavailable');
	return { canvas, context };
}

async function rasterise(kind: MarbleKind): Promise<string> {
	const recipe = RECIPES[kind];
	const rand = random(recipe.seed);
	// One fixed, modest bitmap per stone regardless of device pixel ratio. Wide screens get a square sheet
	// (their sections are landscape-ish), phones a tall one (their sections are tall).
	const wide = window.innerWidth >= 1024;
	const width = wide ? 1280 : 640;
	const height = wide ? 1280 : 1300;
	const unit = Math.max(width, height) / 1000;
	const diagonal = Math.hypot(width, height);
	const direction = (recipe.angle * Math.PI) / 180;

	// ---- vein geometry -------------------------------------------------------------------------------
	const mains: VeinPoint[][] = [];
	const branches: VeinPoint[][] = [];
	const hairlines: VeinPoint[][] = [];
	const golds: VeinPoint[][] = [];
	const across = { x: -Math.sin(direction), y: Math.cos(direction) };
	const along = { x: Math.cos(direction), y: Math.sin(direction) };
	const span = Math.abs(width * across.x) + Math.abs(height * across.y);
	const start = (offset: number, back: number) => ({
		x: width / 2 + across.x * offset - along.x * back,
		y: height / 2 + across.y * offset - along.y * back
	});

	for (let index = 0; index < recipe.mains; index++) {
		const offset = ((index + 0.25 + rand() * 0.5) / recipe.mains - 0.5) * span * 1.05;
		const length = diagonal * (1.05 + rand() * 0.35);
		const origin = start(offset, length * (0.42 + rand() * 0.16));
		const vein = walkVein(
			rand,
			{
				...origin,
				heading: direction + (rand() - 0.5) * 0.3,
				length,
				width: recipe.width * unit * (0.7 + rand() * 0.6),
				wander: 0.32,
				taperStart: true
			},
			unit
		);
		mains.push(vein);
		// Forks: split off at a shallow angle, thin out, sometimes sprout a hairline of their own.
		const forks = Math.round((length / unit / 1000) * recipe.forks + rand());
		for (let fork = 0; fork < forks; fork++) {
			const at = vein[Math.floor((0.12 + rand() * 0.7) * vein.length)];
			if (!at || at.width < 0.3 * unit) continue;
			const side = rand() < 0.5 ? -1 : 1;
			const branch = walkVein(
				rand,
				{
					x: at.x,
					y: at.y,
					heading: at.heading + side * (0.22 + rand() * 0.38),
					length: diagonal * (0.14 + rand() * 0.3),
					width: at.width * (0.45 + rand() * 0.25),
					wander: 0.42,
					taperStart: false
				},
				unit
			);
			branches.push(branch);
			if (rand() < 0.6) {
				const twig = branch[Math.floor((0.2 + rand() * 0.5) * branch.length)];
				if (twig)
					hairlines.push(
						walkVein(
							rand,
							{
								x: twig.x,
								y: twig.y,
								heading: twig.heading - side * (0.3 + rand() * 0.4),
								length: diagonal * (0.08 + rand() * 0.18),
								width: 0.9 * unit,
								wander: 0.5,
								taperStart: false
							},
							unit
						)
					);
			}
		}
	}
	for (let index = 0; index < recipe.hairlines; index++) {
		const length = diagonal * (0.35 + rand() * 0.7);
		hairlines.push(
			walkVein(
				rand,
				{
					...start((rand() - 0.5) * span * 1.1, length * rand()),
					heading: direction + (rand() - 0.5) * 0.55,
					length,
					width: (0.7 + rand() * 0.6) * unit,
					wander: 0.4,
					taperStart: true
				},
				unit
			)
		);
	}
	for (let index = 0; index < recipe.golds; index++) {
		const length = diagonal * (0.8 + rand() * 0.4);
		golds.push(
			walkVein(
				rand,
				{
					...start((rand() - 0.5) * span * 0.7, length * 0.5),
					heading: direction + (rand() - 0.5) * 0.25,
					length,
					width: recipe.width * 0.4 * unit,
					wander: 0.3,
					taperStart: true
				},
				unit
			)
		);
	}

	// ---- paint ---------------------------------------------------------------------------------------
	const { canvas, context } = layer(width, height);
	context.imageSmoothingEnabled = true;
	context.imageSmoothingQuality = 'low';

	// Base with light pooling in the upper left.
	const light = context.createRadialGradient(
		width * 0.3,
		height * 0.2,
		0,
		width * 0.3,
		height * 0.2,
		diagonal * 0.8
	);
	light.addColorStop(0, rgb(recipe.glow));
	light.addColorStop(1, rgb(recipe.base));
	context.fillStyle = light;
	context.fillRect(0, 0, width, height);

	// Clouds: big elongated soft blobs on a 1/12 canvas, upscaled = very soft tonal drift.
	const cloudScale = 1 / 12;
	const clouds = layer(width * cloudScale, height * cloudScale);
	for (let index = 0; index < 26; index++) {
		const x = rand() * width * cloudScale;
		const y = rand() * height * cloudScale;
		const radius = (0.12 + rand() * 0.28) * diagonal * cloudScale;
		const tone = rand() < 0.55 ? recipe.cloudDark : recipe.cloudLight;
		clouds.context.save();
		clouds.context.translate(x, y);
		clouds.context.rotate(direction + (rand() - 0.5) * 0.4);
		clouds.context.scale(1, 0.32 + rand() * 0.3);
		const blob = clouds.context.createRadialGradient(0, 0, 0, 0, 0, radius);
		blob.addColorStop(0, rgb(tone, 0.22 + rand() * 0.2));
		blob.addColorStop(1, rgb(tone, 0));
		clouds.context.fillStyle = blob;
		clouds.context.fillRect(-radius, -radius, radius * 2, radius * 2);
		clouds.context.restore();
	}
	context.globalAlpha = recipe.cloudAlpha;
	context.drawImage(clouds.canvas, 0, 0, width, height);

	// Halos: a wide soft one (1/10 canvas) and a tighter shoulder (1/3 canvas) around main veins & forks.
	const paintHalo = (
		scale: number,
		grow: number,
		extra: number,
		tone: Rgb,
		alpha: number,
		veins: VeinPoint[][]
	) => {
		const halo = layer(width * scale, height * scale);
		// Stacked, widening translucent passes give a soft falloff; the upscale smooths the steps.
		const passes = 6;
		halo.context.fillStyle = rgb(tone, 0.24);
		for (let pass = 1; pass <= passes; pass++) {
			const share = pass / passes;
			for (const vein of veins)
				fillRibbon(halo.context, vein, scale, 1 + (grow - 1) * share, extra * unit * share);
		}
		context.globalAlpha = alpha;
		context.drawImage(halo.canvas, 0, 0, width, height);
	};
	paintHalo(1 / 10, 6, 60, recipe.halo, recipe.haloAlpha * 0.5, [...mains, ...branches]);
	paintHalo(1 / 4, 2.4, 8, recipe.halo, recipe.haloAlpha * 0.6, [...mains, ...branches]);
	paintHalo(1 / 6, 3, 14, recipe.halo, recipe.haloAlpha * 0.25, hairlines);
	paintHalo(1 / 8, 3, 22, recipe.gold, recipe.goldAlpha * 0.4, golds);

	// Hairlines, then crisp cores.
	const ink = (veins: VeinPoint[][], tone: Rgb, alpha: number) => {
		context.fillStyle = rgb(tone, alpha);
		for (const vein of veins) fillRibbon(context, vein, 1);
	};
	context.globalAlpha = 1;
	ink(hairlines, recipe.vein, recipe.hairAlpha);
	ink([...mains, ...branches], recipe.vein, recipe.veinAlpha);
	ink(golds, recipe.gold, recipe.goldAlpha);
	context.globalAlpha = 1;

	const blob = await new Promise<Blob | null>((resolve) =>
		canvas.toBlob(resolve, 'image/webp', 0.9)
	);
	if (!blob) throw new Error('Marble raster failed');
	return URL.createObjectURL(blob);
}

const cache = new Map<MarbleKind, Promise<string>>();

/** Shared, memoised blob URL for a marble slab. On failure callers keep their CSS fallback stone. */
export function loadMarble(kind: MarbleKind): Promise<string> {
	let job = cache.get(kind);
	if (!job) {
		job = rasterise(kind);
		job.catch(() => cache.delete(kind));
		cache.set(kind, job);
	}
	return job;
}

/**
 * Container-relative font size (cqi) for carved capitals: the tier size `max`, shrunk so that the longest
 * single word still fits on one line (`budget` ≈ usable % of the container divided by the cap width).
 */
export function fitWords(text: string, max: number, budget = 80) {
	const longestWord = Math.max(1, ...text.split(/\s+/).map((word) => word.length));
	return +Math.min(max, budget / longestWord).toFixed(2);
}

const NUMERALS: [number, string][] = [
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

export function toRoman(value: number) {
	let rest = Math.floor(value);
	if (rest <= 0 || rest >= 4000) return String(value);
	let result = '';
	for (const [amount, numeral] of NUMERALS) {
		while (rest >= amount) {
			result += numeral;
			rest -= amount;
		}
	}
	return result;
}

/** Inscription date, e.g. "XII · XII · MMXXVII" (Asia/Jakarta), or '' when the date is missing. */
export function romanDate(value: string) {
	if (!value) return '';
	const date = new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone: 'Asia/Jakarta',
		day: 'numeric',
		month: 'numeric',
		year: 'numeric'
	}).formatToParts(date);
	const part = (type: string) => Number(parts.find((item) => item.type === type)?.value ?? 0);
	return [part('day'), part('month'), part('year')].map(toRoman).join(' · ');
}

/** Roman year only, e.g. "MMXXVII". */
export function romanYear(value: string) {
	return romanDate(value).split(' · ')[2] ?? '';
}

/**
 * The gold seam the cover monolith splits along: a jagged line from top to bottom, as percentages of the
 * slab box. Deterministic so server and client agree.
 */
export const SEAM: [number, number][] = [
	[56, -1],
	[53.5, 9],
	[57, 17],
	[51, 27],
	[54.5, 36],
	[47.5, 47],
	[51.5, 56],
	[45, 66],
	[49, 75],
	[43.5, 85],
	[47, 93],
	[44, 101]
];

const point = ([x, y]: [number, number]) => `${x}% ${y}%`;

/** clip-path polygons for the two halves of the split slab. */
export const SEAM_LEFT = `polygon(-20% -20%, ${SEAM[0][0]}% -20%, ${SEAM.map(point).join(', ')}, ${SEAM[SEAM.length - 1][0]}% 130%, -20% 130%)`;
export const SEAM_RIGHT = `polygon(120% -20%, ${SEAM[0][0]}% -20%, ${SEAM.map(point).join(', ')}, ${SEAM[SEAM.length - 1][0]}% 130%, 120% 130%)`;
/** SVG polyline points in a 100×100 viewBox. */
export const SEAM_POINTS = SEAM.map(([x, y]) => `${x},${y}`).join(' ');
