import {
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	Color,
	ConeGeometry,
	CylinderGeometry,
	LatheGeometry,
	Matrix4,
	Quaternion,
	SphereGeometry,
	SplineCurve,
	TorusGeometry,
	Vector2,
	Vector3
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Hot-air balloons: a lathe-turned envelope with scalloped gores coloured per face, plus a
// wicker gondola (basket, leather rim, cables, burner) merged into one vertex-coloured mesh.

const TAU = Math.PI * 2;
export const GORES = 12;
const PROFILE_POINTS = 30;
/** Throat at y = 0, crown at y ≈ 2.32, widest radius 1. */
const PROFILE = new SplineCurve([
	new Vector2(0.24, 0),
	new Vector2(0.34, 0.14),
	new Vector2(0.54, 0.42),
	new Vector2(0.77, 0.78),
	new Vector2(0.94, 1.14),
	new Vector2(1.0, 1.46),
	new Vector2(0.96, 1.76),
	new Vector2(0.8, 2.04),
	new Vector2(0.5, 2.24),
	new Vector2(0.2, 2.31),
	new Vector2(0, 2.33)
]);
export const BASKET_BOTTOM = -1.2;

function bulge(phi: number, t: number) {
	const gore = Math.pow(Math.abs(Math.sin((phi * GORES) / 2)), 0.75);
	return 1 + 0.04 * gore * Math.sin(Math.PI * Math.min(1, t * 1.08));
}

/** Point on the envelope surface for angle phi and profile parameter t (0 throat … 1 crown). */
export function envelopePoint(phi: number, t: number, lift = 0, target = new Vector3()) {
	const p = PROFILE.getPoint(Math.min(1, Math.max(0, t)));
	const r = Math.max(0, p.x) * bulge(phi, t) * (1 + lift);
	return target.set(r * Math.sin(phi), p.y, r * Math.cos(phi));
}

const hex = (value: number) => new Color(value);
export const PALETTE = {
	coral: 0xff8c7a,
	terracotta: 0xd9734e,
	mint: 0x9ed9c4,
	mustard: 0xe9b949,
	rose: 0xf29ca3,
	blush: 0xffc9c4,
	cream: 0xfff4e6,
	white: 0xfff8f2,
	gold: 0xffd27a,
	lavender: 0xb9a7e8,
	sky: 0x9fd3f5,
	peach: 0xffc9a8,
	plum: 0x8a4f7d
} as const;

/** (gore index, height 0..1) → colour. */
export type Design = (gore: number, band: number) => number;

const P = PALETTE;
export const DESIGNS = {
	hero: (gore, band) => {
		if (band > 0.94) return P.gold;
		if (band < 0.07) return P.terracotta;
		if (band > 0.6 && band < 0.66) return P.gold;
		if (band > 0.66 && band < 0.685) return P.mint;
		return gore % 2 ? P.coral : P.cream;
	},
	groom: (gore, band) => {
		if (band > 0.93) return P.mint;
		if (band < 0.07) return P.sky;
		if (band > 0.58 && band < 0.64) return P.mint;
		return gore % 2 ? P.sky : P.white;
	},
	bride: (gore, band) => {
		if (band > 0.93) return P.gold;
		if (band < 0.07) return P.rose;
		if (band > 0.58 && band < 0.64) return P.gold;
		return gore % 2 ? P.rose : P.white;
	},
	terracotta: (gore, band) => {
		if (band > 0.93 || band < 0.07) return P.terracotta;
		if (band > 0.44 && band < 0.52) return P.cream;
		return gore % 2 ? P.terracotta : P.mustard;
	},
	harlequin: (gore, band) => {
		if (band > 0.93) return P.mint;
		if (band < 0.07) return P.white;
		return (gore + Math.floor(band * 9)) % 2 ? P.mint : P.white;
	},
	rose: (gore, band) => {
		if (band > 0.32 && band < 0.38) return P.coral;
		if (band > 0.93) return P.rose;
		return [P.rose, P.white, P.blush][gore % 3];
	},
	sky: (gore, band) => {
		const tier = Math.min(3, Math.floor(band * 4));
		const base = [P.lavender, P.sky, P.cream, P.sky][tier];
		return gore % 2 && tier !== 2 ? P.white : base;
	},
	rainbow: (gore, band) => {
		if (band > 0.93) return P.cream;
		return [P.coral, P.mustard, P.mint, P.sky, P.lavender, P.rose][gore % 6];
	},
	chevron: (gore, band) => {
		if (band > 0.93 || band < 0.07) return P.terracotta;
		return Math.floor(band * 11 + (gore % 2) * 0.5) % 2 ? P.mustard : P.cream;
	},
	gift: (gore, band) => {
		if (band > 0.93) return P.coral;
		if (band > 0.52 && band < 0.58) return P.coral;
		return gore % 2 ? P.mint : P.cream;
	}
} satisfies Record<string, Design>;
export type DesignName = keyof typeof DESIGNS;

function paint(
	geometry: BufferGeometry,
	color: number | ((triangle: number) => number),
	fabric = 0
) {
	const flat = geometry.index ? geometry.toNonIndexed() : geometry;
	if (flat !== geometry) geometry.dispose();
	flat.deleteAttribute('uv');
	const count = flat.getAttribute('position').count;
	const colors = new Float32Array(count * 3);
	const scratch = new Color();
	for (let v = 0; v < count; v += 3) {
		scratch.set(typeof color === 'number' ? color : color(v / 3));
		for (let k = 0; k < 3; k++) scratch.toArray(colors, (v + k) * 3);
	}
	flat.setAttribute('color', new BufferAttribute(colors, 3));
	flat.setAttribute('fabric', new BufferAttribute(new Float32Array(count).fill(fabric), 1));
	return flat;
}

export function envelopeGeometry(design: Design, segments: number) {
	const points = PROFILE.getPoints(PROFILE_POINTS - 1);
	for (const point of points) point.x = Math.max(0, point.x);
	const lathe = new LatheGeometry(points, segments);
	const position = lathe.getAttribute('position');
	const count = points.length;
	for (let i = 0; i <= segments; i++) {
		const phi = (i / segments) * TAU;
		for (let j = 0; j < count; j++) {
			const index = i * count + j;
			const scale = bulge(phi, j / (count - 1));
			position.setX(index, position.getX(index) * scale);
			position.setZ(index, position.getZ(index) * scale);
		}
	}
	lathe.computeVertexNormals();
	// Weld the seam normals so the first and last gore meet smoothly.
	const normal = lathe.getAttribute('normal');
	for (let j = 0; j < count; j++) {
		const a = j;
		const b = segments * count + j;
		const n = new Vector3(
			normal.getX(a) + normal.getX(b),
			normal.getY(a) + normal.getY(b),
			normal.getZ(a) + normal.getZ(b)
		).normalize();
		normal.setXYZ(a, n.x, n.y, n.z);
		normal.setXYZ(b, n.x, n.y, n.z);
	}
	const perColumn = 2 * (count - 1);
	return paint(
		lathe,
		(triangle) => {
			const i = Math.floor(triangle / perColumn);
			const j = Math.floor((triangle % perColumn) / 2);
			const gore = Math.floor((i * GORES) / segments);
			return design(gore, (j + 0.5) / (count - 1));
		},
		1
	);
}

const up = new Vector3(0, 1, 0);
function rod(from: Vector3, to: Vector3, radius: number, color: number, sides = 4) {
	const direction = to.clone().sub(from);
	const geometry = new CylinderGeometry(radius, radius, direction.length(), sides, 1, true);
	const matrix = new Matrix4().compose(
		from.clone().add(to).multiplyScalar(0.5),
		new Quaternion().setFromUnitVectors(up, direction.normalize()),
		new Vector3(1, 1, 1)
	);
	geometry.applyMatrix4(matrix);
	return paint(geometry, color);
}

function box(w: number, h: number, d: number, x: number, y: number, z: number, color: number) {
	const geometry = new BoxGeometry(w, h, d);
	geometry.translate(x, y, z);
	return paint(geometry, color);
}

/** Basket, leather rim, cables and burner below the throat. */
export function gondolaParts() {
	const basket = new BoxGeometry(0.4, 0.34, 0.4, 4, 3, 4);
	basket.translate(0, BASKET_BOTTOM + 0.17, 0);
	const flat = basket.toNonIndexed();
	basket.dispose();
	const normals = flat.getAttribute('normal');
	const woven = paint(flat, (triangle) => {
		if (normals.getY(triangle * 3) > 0.5) return 0x4b2c1a;
		if (normals.getY(triangle * 3) < -0.5) return 0x6e4426;
		const quad = Math.floor(triangle / 2);
		return (quad + Math.floor(quad / 4)) % 2 ? 0xb07440 : 0x8d5832;
	});
	const top = BASKET_BOTTOM + 0.34;
	const rim = 0x6b3d22;
	const parts = [
		woven,
		box(0.44, 0.05, 0.04, 0, top, 0.2, rim),
		box(0.44, 0.05, 0.04, 0, top, -0.2, rim),
		box(0.04, 0.05, 0.44, 0.2, top, 0, rim),
		box(0.04, 0.05, 0.44, -0.2, top, 0, rim)
	];
	const cable = 0x5e4636;
	for (const [sx, sz] of [
		[1, 1],
		[1, -1],
		[-1, 1],
		[-1, -1]
	]) {
		parts.push(
			rod(
				new Vector3(sx * 0.19, top, sz * 0.19),
				new Vector3(sx * 0.17, 0.03, sz * 0.17),
				0.008,
				cable
			)
		);
		parts.push(
			rod(
				new Vector3(sx * 0.18, top, sz * 0.18),
				new Vector3(sx * 0.05, top + 0.26, sz * 0.05),
				0.009,
				0x6e6a75
			)
		);
	}
	const burner = new CylinderGeometry(0.055, 0.068, 0.11, 10);
	burner.translate(0, top + 0.3, 0);
	parts.push(paint(burner, 0x9a96a3));
	return parts;
}

/** Envelope + gondola as one geometry (fabric attribute 1 on the envelope). */
export function balloonGeometry(design: Design, segments: number) {
	const parts = [envelopeGeometry(design, segments), ...gondolaParts()];
	const merged = mergeGeometries(parts);
	for (const part of parts) part.dispose();
	return merged ?? new BufferGeometry();
}

/** Envelope with cables down to a ribboned gift box instead of a basket. */
export function giftBalloonGeometry(segments: number) {
	const parts: BufferGeometry[] = [envelopeGeometry(DESIGNS.gift, segments)];
	const boxTop = -0.95;
	const size = 0.7;
	const boxHeight = 0.56;
	const cy = boxTop - boxHeight / 2;
	parts.push(box(size, boxHeight, size, 0, cy, 0, PALETTE.coral));
	parts.push(box(size + 0.02, boxHeight + 0.02, 0.12, 0, cy, 0, PALETTE.gold));
	parts.push(box(0.12, boxHeight + 0.02, size + 0.02, 0, cy, 0, PALETTE.gold));
	for (const side of [-1, 1]) {
		const loop = new TorusGeometry(0.13, 0.035, 8, 20);
		loop.scale(1, 0.75, 0.6);
		loop.rotateZ(side * 0.5);
		loop.translate(side * 0.12, boxTop + 0.1, 0);
		parts.push(paint(loop, PALETTE.gold));
	}
	const knot = new SphereGeometry(0.05, 10, 8);
	knot.translate(0, boxTop + 0.05, 0);
	parts.push(paint(knot, PALETTE.mustard));
	for (const [sx, sz] of [
		[1, 1],
		[1, -1],
		[-1, 1],
		[-1, -1]
	]) {
		parts.push(
			rod(
				new Vector3(sx * size * 0.47, boxTop, sz * size * 0.47),
				new Vector3(sx * 0.17, 0.03, sz * 0.17),
				0.008,
				0x5e4636
			)
		);
	}
	const merged = mergeGeometries(parts);
	for (const part of parts) part.dispose();
	return merged ?? new BufferGeometry();
}

/**
 * A patch of the envelope surface (slightly lifted) for a sewn-on medallion texture.
 * Faces +Z when phiCenter = 0.
 */
export function decalGeometry(phiCenter: number, phiHalf: number, t0: number, t1: number) {
	const segU = 18;
	const segV = 14;
	const positions: number[] = [];
	const uvs: number[] = [];
	const point = new Vector3();
	for (let i = 0; i <= segU; i++) {
		const phi = phiCenter - phiHalf + (i / segU) * phiHalf * 2;
		for (let j = 0; j <= segV; j++) {
			const t = t0 + (j / segV) * (t1 - t0);
			envelopePoint(phi, t, 0.012, point);
			positions.push(point.x, point.y, point.z);
			uvs.push(i / segU, j / segV);
		}
	}
	const indices: number[] = [];
	for (let i = 0; i < segU; i++) {
		for (let j = 0; j < segV; j++) {
			const a = i * (segV + 1) + j;
			const b = a + segV + 1;
			indices.push(a, b, a + 1, b + 1, a + 1, b);
		}
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
	geometry.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	return geometry;
}

/** Burner flame: an open cone, base at the origin, tip up. */
export function flameGeometry() {
	const geometry = new ConeGeometry(0.075, 0.5, 14, 6, true);
	geometry.translate(0, 0.25, 0);
	return geometry;
}

export function sandbagGeometry() {
	const parts = [];
	const bag = new SphereGeometry(0.055, 10, 8);
	bag.scale(1, 1.3, 1);
	parts.push(paint(bag, 0xc9a574));
	const tie = new CylinderGeometry(0.014, 0.02, 0.03, 6);
	tie.translate(0, 0.075, 0);
	parts.push(paint(tie, 0x8a6a45));
	parts.push(rod(new Vector3(0, 0.08, 0), new Vector3(0, 0.2, 0), 0.005, 0x5e4636, 3));
	const merged = mergeGeometries(parts);
	for (const part of parts) part.dispose();
	return merged ?? new BufferGeometry();
}

export function colorOf(value: number) {
	return hex(value);
}
