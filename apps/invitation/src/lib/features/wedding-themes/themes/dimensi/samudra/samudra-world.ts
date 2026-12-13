// World layout for the Samudra dive: one continuous seascape that descends along -z.
// Shallow sand shelf (cover clam) -> sunlit shallows overhead (quote/couple) -> reef garden
// (events) -> sunken coral arches (stories) -> drop-off with bubble gallery -> lantern jellyfish
// (rsvp/wishes) -> pearl ledge (gifts) -> twilight zone (footer).
import type { DimensiStation } from '../dimensi-types.js';

export type Triple = [number, number, number];

export const TAU = Math.PI * 2;
export const SURFACE_Y = 14;

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const smoothstep = (edge0: number, edge1: number, value: number) => {
	const t = clamp01((value - edge0) / (edge1 - edge0));
	return t * t * (3 - 2 * t);
};
export const smootherstep = (value: number) => {
	const x = clamp01(value);
	return x * x * x * (x * (x * 6 - 15) + 10);
};
export const easeInOutSine = (value: number) => -(Math.cos(Math.PI * clamp01(value)) - 1) / 2;
export const easeOutCubic = (value: number) => 1 - Math.pow(1 - clamp01(value), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Deterministic PRNG so the reef looks the same on every visit. */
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

/** Smooth step down while travelling towards -z (from `start` to `end`). */
const descend = (z: number, start: number, end: number) =>
	smoothstep(0, 1, (start - z) / (start - end));

// Flat pads keep the clams, the sand writing and the rock ledge on level ground.
const PADS: Array<[number, number, number]> = [
	[0, 0.4, 3.6],
	[2.2, -13.2, 2.6],
	[3, -74, 2.6]
];

export const COVER_CLAM: Triple = [0, 0, 0];
export const NAME_WRITING = { x: 0, z: 2.55, width: 4.6, depth: 1.25 };
export const DATE_WRITING = { x: 2.2, z: -13.2, width: 4.2, depth: 1.1 };
export const REEF_CENTER: Triple = [3, -1.8, -18];
export const ARCHES: Array<{ position: Triple; span: number; height: number; yaw: number }> = [
	{ position: [-2.6, 0, -27.5], span: 6.4, height: 4.6, yaw: 0.12 },
	{ position: [-3.1, 0, -32.5], span: 5.6, height: 4.1, yaw: -0.1 },
	{ position: [-2.4, 0, -37.2], span: 4.8, height: 3.5, yaw: 0.18 }
];
export const GALLERY_CENTER: Triple = [0, -6.4, -49.6];
export const JELLY_FIELD = { center: [0, -13, -61] as Triple, size: [13, 12, 9] as Triple };
export const GIFT_ROCK: Triple = [3, 0, -74];
export const HEART_CENTER: Triple = [0, -23.9, -92];
export const COUPLE_CENTER: Triple = [0, 7.45, -6];

export function floorHeight(x: number, z: number) {
	let y =
		-1.8 * descend(z, -4, -12) -
		3 * descend(z, -22, -28) -
		1.0 * descend(z, -30, -37) -
		10 * descend(z, -37, -47) -
		5 * descend(z, -52, -62) -
		13 * descend(z, -76, -86);
	const side = Math.abs(x);
	y +=
		7.5 * smoothstep(8.5, 26, side) + 0.8 * Math.sin(z * 0.21 + x * 0.05) * smoothstep(8, 18, side);
	let pad = 0;
	for (const [px, pz, radius] of PADS) {
		const d = Math.hypot(x - px, z - pz);
		pad = Math.max(pad, 1 - smoothstep(radius * 0.55, radius, d));
	}
	const dunes =
		0.24 * Math.sin(x * 0.42 + z * 0.31) +
		0.16 * Math.sin(x * 0.93 - z * 0.57 + 1.3) +
		0.09 * Math.sin(x * 1.71 + z * 1.27 + 0.4);
	return y + dunes * (1 - pad);
}

/**
 * One camera composition per invitation section. `side` is where the subject should sit on
 * wide screens (-1 left, +1 right) so it stays clear of the text column. `school` is where the
 * fish school circles; `arc` lifts the camera mid-transition so it swims over the reef.
 */
export type Pose = {
	cam: Triple;
	look: Triple;
	fov: number;
	side: number;
	reach: number;
	school: Triple;
	schoolRadius: number;
	arc: number;
};

export const POSES: Record<DimensiStation, Pose> = {
	cover: {
		cam: [0, 1.95, 6.7],
		look: [0, 0.95, 0],
		fov: 40,
		side: -1,
		reach: 0.5,
		school: [-1.6, 2.7, -3.2],
		schoolRadius: 2.4,
		arc: 0
	},
	quote: {
		cam: [0, 8.3, 3.4],
		look: [0, 12.8, -5.5],
		fov: 46,
		side: 0,
		reach: 0.85,
		school: [-1.2, 10.6, -6.5],
		schoolRadius: 3.6,
		arc: 0
	},
	couple: {
		cam: [0, 7.35, 1.6],
		look: [0, 7.55, -6],
		fov: 42,
		side: 0,
		reach: 0.75,
		school: [3, 11.8, -14],
		schoolRadius: 3.6,
		arc: 0.6
	},
	events: {
		cam: [-2.4, 1.5, -8.6],
		look: [2.4, -0.7, -17.5],
		fov: 42,
		side: 1,
		reach: 1,
		school: [3.5, 1.1, -19],
		schoolRadius: 3.8,
		arc: 1.4
	},
	stories: {
		cam: [2.6, -1.4, -23.4],
		look: [-2.7, -2.9, -32],
		fov: 42,
		side: -1,
		reach: 1,
		school: [-3, -1.2, -33],
		schoolRadius: 3.2,
		arc: 0.8
	},
	gallery: {
		cam: [0, -6.1, -41],
		look: [0, -6.4, -49.6],
		fov: 42,
		side: 0,
		reach: 0.35,
		school: [0, -2.8, -58],
		schoolRadius: 5,
		arc: 0.3
	},
	rsvp: {
		cam: [-3.4, -12.2, -51.8],
		look: [1.8, -12, -61],
		fov: 42,
		side: 1,
		reach: 0.9,
		school: [5, -9.5, -63],
		schoolRadius: 3,
		arc: 0
	},
	wishes: {
		cam: [3.4, -14.2, -54.6],
		look: [-1.9, -13.6, -63.6],
		fov: 42,
		side: -1,
		reach: 0.9,
		school: [-4.5, -12.5, -65],
		schoolRadius: 3,
		arc: 0.4
	},
	gifts: {
		cam: [-1.2, -17.6, -66.6],
		look: [2.9, -19.9, -74],
		fov: 40,
		side: 1,
		reach: 1,
		school: [3.4, -18.2, -75.5],
		schoolRadius: 3,
		arc: 1.6
	},
	footer: {
		cam: [0, -25.5, -82.6],
		look: [0, -25.5, -92],
		fov: 42,
		side: 0,
		reach: 0.9,
		school: [7, -19, -110],
		schoolRadius: 5,
		arc: 0
	}
};

/** Underwater colour by camera height: turquoise shallows -> deep sea -> abyss. */
export const DEPTH_STOPS: Array<{ y: number; fog: string; top: string; density: number }> = [
	{ y: 10, fog: '#1d9ea1', top: '#86e6da', density: 0.03 },
	{ y: 3, fog: '#0f7682', top: '#46c0bb', density: 0.034 },
	{ y: -3, fog: '#0a5a6c', top: '#2595a0', density: 0.038 },
	{ y: -9, fog: '#07405a', top: '#136a80', density: 0.041 },
	{ y: -15, fog: '#06324a', top: '#0d4c66', density: 0.044 },
	{ y: -21, fog: '#04213a', top: '#0a3150', density: 0.047 },
	{ y: -26, fog: '#03142a', top: '#071f38', density: 0.05 }
];
