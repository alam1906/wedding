// Procedural geometry for the Samudra world: sea floor, scallop shell, corals, rocks, arches,
// seahorses, jellyfish and fish. Everything is generated; no external assets.
import {
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	Color,
	ConeGeometry,
	CylinderGeometry,
	Float32BufferAttribute,
	IcosahedronGeometry,
	LatheGeometry,
	PlaneGeometry,
	Quaternion,
	SphereGeometry,
	TubeGeometry,
	Vector2,
	Vector3
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { TAU, floorHeight, random, smoothstep } from './samudra-world.js';

const UP = new Vector3(0, 1, 0);

function paint(geometry: BufferGeometry, shade: (x: number, y: number, z: number) => Triple3) {
	const position = geometry.getAttribute('position');
	const colors = new Float32Array(position.count * 3);
	for (let i = 0; i < position.count; i++) {
		const [r, g, b] = shade(position.getX(i), position.getY(i), position.getZ(i));
		colors[i * 3] = r;
		colors[i * 3 + 1] = g;
		colors[i * 3 + 2] = b;
	}
	geometry.setAttribute('color', new BufferAttribute(colors, 3));
	return geometry;
}
type Triple3 = [number, number, number];
const gray = (value: number): Triple3 => [value, value, value];

function noise3(x: number, y: number, z: number, seed = 0) {
	return (
		Math.sin(x * 1.7 + seed * 1.3 + Math.sin(z * 1.3 + seed) * 1.1) *
			Math.sin(y * 2.1 + seed * 0.7 + Math.sin(x * 1.1) * 0.9) *
			Math.sin(z * 1.9 + seed * 2.1 + Math.sin(y * 1.5) * 0.8) *
			0.6 +
		Math.sin(x * 4.3 + y * 3.1 + seed) * Math.sin(z * 3.7 - x * 2.3 + seed * 3.0) * 0.25
	);
}

export function terrainGeometry(compact: boolean) {
	const geometry = new PlaneGeometry(72, 134, compact ? 54 : 72, compact ? 100 : 134);
	geometry.rotateX(-Math.PI / 2);
	geometry.translate(0, 0, -48);
	const position = geometry.getAttribute('position');
	for (let i = 0; i < position.count; i++) {
		position.setY(i, floorHeight(position.getX(i), position.getZ(i)));
	}
	geometry.deleteAttribute('uv');
	geometry.computeVertexNormals();
	return geometry;
}

// ---------------------------------------------------------------- scallop shell

export const CLAM = { radius: 1.7, spread: 1.2, ribs: 17, upperHeight: 0.34, lowerHeight: 0.36 };

/**
 * One valve of a ribbed scallop. Hinge at the origin, the fan opens towards +z. The upper
 * valve domes up, the lower valve cups down; both share the zig-zag seam so they close
 * tightly. Group 0 = outer shell, group 1 = nacre interior.
 */
export function clamValveGeometry(upper: boolean) {
	const segU = CLAM.ribs * 8;
	const segV = 40;
	const height = upper ? CLAM.upperHeight : CLAM.lowerHeight;
	const sign = upper ? 1 : -1;
	const positions: number[] = [];
	const colors: number[] = [];
	const indices: number[] = [];
	const pearl = new Color('#f7f2ea');
	const sand = new Color('#e0caa0');
	const coral = new Color('#ff8a80');
	const blush = new Color('#f4b7a8');
	const nacreCool = new Color('#d7e6ee');
	const nacreWarm = new Color('#fbf1ec');
	const nacreRose = new Color('#f5cfd0');
	const tmp = new Color();

	const vertex = (u: number, v: number, inner: boolean) => {
		const theta = (u * 2 - 1) * CLAM.spread;
		const phase = u * CLAM.ribs * TAU;
		const rib = 0.5 + 0.5 * Math.cos(phase + (upper ? 0 : Math.PI));
		const outline = CLAM.radius * Math.cos(theta * 0.62) * (1 + 0.028 * Math.cos(phase));
		const r = v * outline;
		const edgeFade = 1 - 0.45 * (theta / CLAM.spread) ** 2;
		const dome = height * Math.pow(Math.sin(Math.PI * v), 0.8) * edgeFade;
		const ribs =
			0.07 * Math.pow(rib, 1.5) * smoothstep(0.04, 0.45, v) * (1 - smoothstep(0.84, 1, v));
		const seam = 0.055 * Math.cos(phase) * v ** 3;
		let y = sign * (dome + ribs) + seam;
		if (inner) y -= sign * 0.07 * (1 - v * v);
		positions.push(Math.sin(theta) * r, y, Math.cos(theta) * r);
		if (inner) {
			tmp.copy(nacreCool).lerp(nacreWarm, smoothstep(0.05, 0.6, v));
			tmp.lerp(nacreRose, smoothstep(0.7, 1, v) * 0.6);
			const groove = 0.9 + 0.1 * rib;
			colors.push(tmp.r * groove, tmp.g * groove, tmp.b * groove);
		} else {
			tmp.copy(sand).lerp(pearl, smoothstep(0.05, 0.5, v));
			const growth = 0.5 + 0.5 * Math.sin(v * 36 + Math.sin(u * 11) * 0.7);
			tmp.lerp(blush, smoothstep(0.45, 1, v) * Math.pow(growth, 4) * 0.55);
			tmp.lerp(coral, Math.pow(v, 7) * 0.45);
			const shade = 0.78 + 0.22 * rib;
			colors.push(tmp.r * shade, tmp.g * shade, tmp.b * shade);
		}
	};

	const groups: Array<[number, number]> = [];
	for (const inner of [false, true]) {
		const base = positions.length / 3;
		const start = indices.length;
		for (let j = 0; j <= segV; j++) {
			const v = 0.015 + (j / segV) * 0.985;
			for (let i = 0; i <= segU; i++) vertex(i / segU, v, inner);
		}
		const facesUp = upper !== inner;
		for (let j = 0; j < segV; j++) {
			for (let i = 0; i < segU; i++) {
				const a = base + j * (segU + 1) + i;
				const b = a + 1;
				const c = a + segU + 1;
				const d = c + 1;
				if (facesUp) indices.push(a, c, b, b, c, d);
				else indices.push(a, b, c, b, d, c);
			}
		}
		groups.push([start, indices.length - start]);
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('color', new Float32BufferAttribute(colors, 3));
	geometry.setIndex(indices);
	groups.forEach(([start, count], index) => geometry.addGroup(start, count, index));
	geometry.computeVertexNormals();
	return geometry;
}

/** Little wings either side of the hinge (the scallop's auricles). */
export function clamEarGeometry() {
	const geometry = new BufferGeometry();
	const p = [
		0, 0, 0, -0.62, 0.02, 0.05, -0.5, 0.03, 0.42, 0, 0, 0.36, 0.5, 0.03, 0.42, 0.62, 0.02, 0.05
	];
	geometry.setAttribute('position', new Float32BufferAttribute(p, 3));
	geometry.setIndex([0, 2, 1, 0, 3, 2, 0, 4, 3, 0, 5, 4]);
	geometry.computeVertexNormals();
	return paint(geometry, (_x, _y, z) => gray(0.82 + z * 0.3));
}

// ---------------------------------------------------------------- corals and rocks

function segmentGeometry(start: Vector3, end: Vector3, r0: number, r1: number, radial: number) {
	const dir = end.clone().sub(start);
	const length = dir.length();
	const geometry = new CylinderGeometry(r1, r0, length, radial, 1, true);
	geometry.translate(0, length / 2, 0);
	geometry.applyQuaternion(new Quaternion().setFromUnitVectors(UP, dir.normalize()));
	geometry.translate(start.x, start.y, start.z);
	return geometry;
}

function shadeByHeight(geometry: BufferGeometry, low: number, high: number) {
	geometry.computeBoundingBox();
	const top = Math.max(0.01, geometry.boundingBox?.max.y ?? 1);
	return paint(geometry, (_x, y) => gray(low + (high - low) * Math.max(0, y / top)));
}

/** Branching coral (staghorn-like) or, with `planar`, a flat sea fan. */
export function branchingCoralGeometry(
	seed: number,
	{
		depth,
		length,
		radius,
		spread,
		planar
	}: { depth: number; length: number; radius: number; spread: number; planar: boolean }
) {
	const rng = random(seed);
	const parts: BufferGeometry[] = [];
	const radial = planar ? 4 : 6;
	const grow = (start: Vector3, dir: Vector3, size: number, r: number, level: number) => {
		const end = start.clone().addScaledVector(dir, size);
		parts.push(segmentGeometry(start, end, r, r * 0.74, radial));
		if (level === 0) {
			if (!planar) parts.push(new SphereGeometry(r * 1.05, 6, 4).translate(end.x, end.y, end.z));
			return;
		}
		const count = planar ? (rng() < 0.6 ? 2 : 3) : rng() < 0.45 ? 3 : 2;
		for (let c = 0; c < count; c++) {
			const axis = planar
				? new Vector3(0, 0, 1)
				: new Vector3(rng() - 0.5, rng() - 0.5, rng() - 0.5).cross(dir).normalize();
			const side = count === 2 ? (c === 0 ? -1 : 1) : c - 1;
			const angle = spread * (planar ? side * (0.5 + rng() * 0.5) : 0.55 + rng() * 0.6);
			const next = dir
				.clone()
				.applyAxisAngle(axis, angle)
				.lerp(UP, planar ? 0.12 : 0.2)
				.normalize();
			grow(end, next, size * (0.7 + rng() * 0.18), r * 0.72, level - 1);
		}
	};
	grow(new Vector3(0, -0.15, 0), UP.clone(), length, radius, depth);
	const merged = mergeGeometries(parts);
	parts.forEach((part) => part.dispose());
	return shadeByHeight(merged, 0.5, 1.2);
}

/** Brain coral: a hemisphere with meandering ridges. */
export function brainCoralGeometry() {
	const geometry = new SphereGeometry(1, 40, 18, 0, TAU, 0, Math.PI / 2);
	const position = geometry.getAttribute('position');
	const colors = new Float32Array(position.count * 3);
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const y = position.getY(i);
		const z = position.getZ(i);
		const f =
			Math.sin(9 * x + 2 * Math.sin(5 * z)) +
			Math.sin(9 * z + 2 * Math.sin(5 * x)) +
			Math.sin(7 * y);
		const ridge = Math.abs(Math.sin(f * 1.6));
		const scale = 1 + 0.05 * ridge;
		position.setXYZ(i, x * scale, y * scale * 0.68, z * scale);
		colors.fill(0.6 + 0.45 * ridge, i * 3, i * 3 + 3);
	}
	geometry.computeVertexNormals();
	geometry.setAttribute('color', new BufferAttribute(colors, 3));
	return geometry;
}

/** A cluster of open tube sponges. */
export function spongeGeometry(seed: number) {
	const rng = random(seed);
	const parts: BufferGeometry[] = [];
	const tubes = 3 + Math.floor(rng() * 2);
	for (let i = 0; i < tubes; i++) {
		const h = 0.55 + rng() * 0.75;
		const r = 0.13 + rng() * 0.07;
		const profile = [
			new Vector2(r * 0.9, -0.1),
			new Vector2(r, h * 0.4),
			new Vector2(r * 1.12, h * 0.85),
			new Vector2(r * 1.2, h),
			new Vector2(r * 0.95, h + 0.01),
			new Vector2(r * 0.78, h * 0.9),
			new Vector2(r * 0.7, h * 0.3)
		];
		const tube = new LatheGeometry(profile, 14);
		tube.rotateZ((rng() - 0.5) * 0.5);
		tube.rotateX((rng() - 0.5) * 0.4);
		const angle = (i / tubes) * TAU + rng();
		tube.translate(Math.cos(angle) * 0.18 * (i ? 1 : 0), 0, Math.sin(angle) * 0.18 * (i ? 1 : 0));
		parts.push(tube);
	}
	const merged = mergeGeometries(parts);
	parts.forEach((part) => part.dispose());
	return shadeByHeight(merged, 0.55, 1.15);
}

export function rockGeometry(seed: number) {
	const base = new IcosahedronGeometry(1, 2);
	base.deleteAttribute('normal');
	base.deleteAttribute('uv');
	const geometry = mergeVertices(base);
	base.dispose();
	const position = geometry.getAttribute('position');
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const y = position.getY(i);
		const z = position.getZ(i);
		const scale =
			1 +
			0.28 * noise3(x * 1.4, y * 1.4, z * 1.4, seed) +
			0.08 * noise3(x * 4, y * 4, z * 4, seed + 3);
		position.setXYZ(i, x * scale, Math.max(-0.35, y * scale * 0.62), z * scale);
	}
	geometry.computeVertexNormals();
	return paint(geometry, (x, y, z) => {
		const moss = smoothstep(0.1, 0.45, y + 0.15 * noise3(x * 3, y * 3, z * 3, seed + 7));
		return [0.78 + moss * 0.05, 0.82 + moss * 0.25, 0.8 + moss * 0.08];
	});
}

/** Sunken stone arch encrusted with coral; returns surface samples for polyps. */
export function archGeometry(span: number, height: number, seed: number) {
	const rng = random(seed);
	const points: Vector3[] = [];
	for (let k = 0; k <= 12; k++) {
		const a = (k / 12) * Math.PI;
		points.push(
			new Vector3(
				-Math.cos(a) * span * 0.5,
				Math.sin(a) * height - 0.7 + (rng() - 0.5) * 0.25,
				Math.sin(a * 2) * 0.35 * (rng() - 0.5)
			)
		);
	}
	const curve = new CatmullRomCurve3(points);
	const tubular = 96;
	const radial = 12;
	const geometry = new TubeGeometry(curve, tubular, 1, radial, false);
	const position = geometry.getAttribute('position');
	const center = new Vector3();
	const offset = new Vector3();
	const samples: Array<{ position: Vector3; normal: Vector3 }> = [];
	const encrust = new Float32Array(position.count);
	const tint = new Float32Array(position.count);
	for (let i = 0; i <= tubular; i++) {
		const t = i / tubular;
		curve.getPointAt(t, center);
		const thickness = 0.95 - 0.42 * Math.sin(Math.PI * t);
		for (let j = 0; j <= radial; j++) {
			const index = i * (radial + 1) + j;
			offset.set(position.getX(index), position.getY(index), position.getZ(index)).sub(center);
			const px = position.getX(index);
			const py = position.getY(index);
			const pz = position.getZ(index);
			const n =
				noise3(px * 1.2, py * 1.2, pz * 1.2, seed) * 0.3 +
				noise3(px * 3.4, py * 3.4, pz * 3.4, seed + 5) * 0.1;
			offset.multiplyScalar(thickness * (1 + n));
			position.setXYZ(index, center.x + offset.x, center.y + offset.y, center.z + offset.z);
			encrust[index] = smoothstep(0.05, 0.3, noise3(px * 2.2, py * 2.2, pz * 2.2, seed + 9));
			tint[index] = smoothstep(0.0, 0.35, noise3(px * 1.1, py * 1.6, pz * 1.1, seed + 13));
			if (j < radial && rng() < 0.16 && offset.y > -0.2) {
				samples.push({
					position: new Vector3(center.x + offset.x, center.y + offset.y, center.z + offset.z),
					normal: offset.clone().normalize()
				});
			}
		}
	}
	geometry.deleteAttribute('uv');
	geometry.computeVertexNormals();
	const rock = new Color('#6f8f92');
	const coral = new Color('#ff9a8e');
	const lilac = new Color('#b98ad0');
	const tmp = new Color();
	const colors = new Float32Array(position.count * 3);
	for (let i = 0; i < position.count; i++) {
		tmp
			.copy(rock)
			.lerp(coral, encrust[i] * 0.75)
			.lerp(lilac, encrust[i] * tint[i] * 0.7);
		colors.set([tmp.r, tmp.g, tmp.b], i * 3);
	}
	geometry.setAttribute('color', new BufferAttribute(colors, 3));
	return { geometry, samples };
}

// ---------------------------------------------------------------- creatures

const SEAHORSE_SPINE: Array<[number, number]> = [
	[-0.05, 1.46],
	[-0.03, 1.3],
	[0.03, 1.12],
	[0.12, 0.93],
	[0.15, 0.68],
	[0.09, 0.42],
	[-0.03, 0.22],
	[-0.07, 0.02],
	[0.0, -0.15],
	[0.13, -0.18],
	[0.19, -0.07],
	[0.13, 0.02],
	[0.07, -0.02]
];
const SEAHORSE_RADIUS: Array<[number, number]> = [
	[0, 0.085],
	[0.08, 0.07],
	[0.2, 0.125],
	[0.31, 0.15],
	[0.42, 0.12],
	[0.55, 0.075],
	[0.72, 0.045],
	[0.88, 0.026],
	[1, 0.012]
];

function profileAt(table: Array<[number, number]>, t: number) {
	for (let i = 1; i < table.length; i++) {
		if (t <= table[i][0]) {
			const [t0, v0] = table[i - 1];
			const [t1, v1] = table[i];
			const k = (t - t0) / (t1 - t0);
			return v0 + (v1 - v0) * (k * k * (3 - 2 * k));
		}
	}
	return table[table.length - 1][1];
}

/** Seahorse facing +x: ringed, laterally compressed body with a curled tail, head and snout. */
export function seahorseGeometry() {
	const curve = new CatmullRomCurve3(
		SEAHORSE_SPINE.map(([x, y]) => new Vector3(x, y, 0)),
		false,
		'centripetal'
	);
	const tubular = 140;
	const radial = 12;
	const body = new TubeGeometry(curve, tubular, 1, radial, false);
	const position = body.getAttribute('position');
	const center = new Vector3();
	const offset = new Vector3();
	const shades = new Float32Array(position.count);
	for (let i = 0; i <= tubular; i++) {
		const t = i / tubular;
		curve.getPointAt(t, center);
		const rings = Math.sin(t * TAU * 24);
		const r = profileAt(SEAHORSE_RADIUS, t) * (1 + 0.07 * Math.max(0, rings));
		for (let j = 0; j <= radial; j++) {
			const index = i * (radial + 1) + j;
			offset.set(position.getX(index), position.getY(index), position.getZ(index)).sub(center);
			offset.z *= 0.78;
			const front = offset.x;
			offset.multiplyScalar(r);
			position.setXYZ(index, center.x + offset.x, center.y + offset.y, center.z + offset.z);
			shades[index] = 0.78 + 0.26 * front - (rings < -0.3 ? 0.08 : 0);
		}
	}
	body.computeVertexNormals();
	const bodyColors = new Float32Array(position.count * 3);
	shades.forEach((shade, index) => bodyColors.fill(shade, index * 3, index * 3 + 3));
	body.setAttribute('color', new BufferAttribute(bodyColors, 3));

	const head = new SphereGeometry(1, 18, 12);
	head.scale(0.15, 0.1, 0.085);
	head.rotateZ(-0.3);
	head.translate(0.05, 1.39, 0);
	paint(head, (x) => gray(0.85 + (x - 0.05) * 0.8));
	const snout = new CylinderGeometry(0.046, 0.033, 0.3, 10);
	snout.rotateZ(-Math.PI / 2 - 0.22);
	snout.translate(0.3, 1.33, 0);
	paint(snout, () => gray(0.92));
	const crown = new ConeGeometry(0.05, 0.13, 8);
	crown.rotateZ(0.45);
	crown.translate(-0.06, 1.51, 0);
	paint(crown, () => gray(1.05));
	const eyes = [0.074, -0.074].map((z) => {
		const eye = new SphereGeometry(0.03, 10, 8);
		eye.translate(0.11, 1.41, z);
		return paint(eye, () => [0.04, 0.05, 0.08]);
	});
	const parts = [body, head, snout, crown, ...eyes];
	const merged = mergeGeometries(parts);
	parts.forEach((part) => part.dispose());
	return merged;
}

/** Dorsal fin fan on the seahorse's back; uv.x = reach from the body, uv.y = along base. */
export function seahorseFinGeometry() {
	const rows = 10;
	const cols = 4;
	const positions: number[] = [];
	const uvs: number[] = [];
	const indices: number[] = [];
	const a = new Vector2(-0.04, 0.76);
	const b = new Vector2(-0.08, 0.46);
	const out = new Vector2(-1, 0.18).normalize();
	for (let j = 0; j <= rows; j++) {
		const s = j / rows;
		const base = a.clone().lerp(b, s);
		const reach = 0.19 * Math.pow(Math.sin(Math.PI * s), 0.7);
		for (let i = 0; i <= cols; i++) {
			const k = i / cols;
			positions.push(base.x + out.x * reach * k, base.y + out.y * reach * k, 0);
			uvs.push(k, s);
		}
	}
	for (let j = 0; j < rows; j++) {
		for (let i = 0; i < cols; i++) {
			const p = j * (cols + 1) + i;
			indices.push(p, p + 1, p + cols + 1, p + 1, p + cols + 2, p + cols + 1);
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
	geometry.setIndex(indices);
	return geometry;
}

export function jellyBellGeometry() {
	const points: Vector2[] = [];
	const steps = 14;
	for (let k = 0; k <= steps; k++) {
		const a = (k / steps) * (Math.PI / 2);
		points.push(
			new Vector2(Math.max(0.001, 0.5 * Math.sin(a)), 0.44 * Math.pow(Math.cos(a), 0.72))
		);
	}
	points.push(new Vector2(0.5, -0.04), new Vector2(0.47, -0.07), new Vector2(0.41, -0.05));
	return new LatheGeometry(points, 32);
}

/** Marginal tentacles plus frilly oral arms as ribbons; the vertex shader animates them. */
export function jellyTentacleGeometry(seed: number) {
	const rng = random(seed);
	const strands: Array<{ root: Triple3; kind: number }> = [];
	const marginal = 14;
	for (let k = 0; k < marginal; k++) {
		const a = (k / marginal) * TAU;
		strands.push({ root: [Math.cos(a) * 0.44, -0.04, Math.sin(a) * 0.44], kind: 0 });
	}
	for (let k = 0; k < 4; k++) {
		const a = (k / 4) * TAU + 0.4;
		strands.push({ root: [Math.cos(a) * 0.08, -0.03, Math.sin(a) * 0.08], kind: 1 });
	}
	const segments = 22;
	const positions: number[] = [];
	const roots: number[] = [];
	const info: number[] = [];
	const indices: number[] = [];
	for (const strand of strands) {
		const base = positions.length / 3;
		const strandSeed = rng();
		for (let j = 0; j <= segments; j++) {
			const t = j / segments;
			for (const side of [-1, 1]) {
				positions.push(strand.root[0], strand.root[1] - t * 1.5, strand.root[2]);
				roots.push(...strand.root);
				info.push(t, side, strandSeed, strand.kind);
			}
		}
		for (let j = 0; j < segments; j++) {
			const a = base + j * 2;
			indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('aRoot', new Float32BufferAttribute(roots, 3));
	geometry.setAttribute('aInfo', new Float32BufferAttribute(info, 4));
	geometry.setIndex(indices);
	return geometry;
}

/** Small reef fish facing +x with forked tail and dorsal fin; aAlong drives the swim wiggle. */
export function fishGeometry() {
	const body = new SphereGeometry(1, 14, 10);
	const position = body.getAttribute('position');
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const taper = x < 0 ? 1 + x * 0.55 : 1 - x * x * 0.25;
		position.setXYZ(i, x * 0.15, position.getY(i) * 0.054 * taper, position.getZ(i) * 0.03 * taper);
	}
	body.computeVertexNormals();
	const fin = (points: number[], order: number[]) => {
		const geometry = new BufferGeometry();
		geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
		const count = points.length / 3;
		geometry.setAttribute(
			'normal',
			new Float32BufferAttribute(new Array(count).fill([0, 0, 1]).flat(), 3)
		);
		geometry.setAttribute('uv', new Float32BufferAttribute(new Array(count * 2).fill(0), 2));
		geometry.setIndex(order);
		return geometry;
	};
	const tail = fin(
		[-0.11, 0, 0, -0.25, 0.08, 0, -0.205, 0, 0, -0.25, -0.08, 0],
		[0, 1, 2, 0, 2, 3]
	);
	const dorsal = fin([0.04, 0.045, 0, -0.05, 0.088, 0, -0.07, 0.035, 0], [0, 1, 2]);
	const merged = mergeGeometries([body, tail, dorsal]);
	[body, tail, dorsal].forEach((part) => part.dispose());
	const mergedPosition = merged.getAttribute('position');
	const along = new Float32Array(mergedPosition.count);
	for (let i = 0; i < mergedPosition.count; i++) {
		along[i] = Math.min(1, Math.max(0, (0.15 - mergedPosition.getX(i)) / 0.4));
	}
	merged.setAttribute('aAlong', new BufferAttribute(along, 1));
	return merged;
}
