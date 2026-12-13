import {
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	Color,
	ConeGeometry,
	CylinderGeometry,
	ExtrudeGeometry,
	Float32BufferAttribute,
	IcosahedronGeometry,
	Shape,
	ShapeGeometry,
	TorusGeometry,
	Vector3,
	type ColorRepresentation
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export type Triple = [number, number, number];

/** Collects loose triangles (non-indexed) so flat shading shows every fold. */
class Soup {
	positions: number[] = [];
	tags: number[] = [];
	tri(a: Triple, b: Triple, c: Triple, tag = 0) {
		this.positions.push(...a, ...b, ...c);
		this.tags.push(tag, tag, tag);
	}
	build(tagName?: string) {
		const geometry = new BufferGeometry();
		const positions = new Float32Array(this.positions);
		geometry.setAttribute('position', new BufferAttribute(positions, 3));
		const uvs = new Float32Array((positions.length / 3) * 2);
		for (let i = 0; i < positions.length / 3; i++) {
			uvs[i * 2] = positions[i * 3] + positions[i * 3 + 2] * 0.5 + 0.5;
			uvs[i * 2 + 1] = positions[i * 3 + 1] + 0.5;
		}
		geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
		if (tagName) geometry.setAttribute(tagName, new Float32BufferAttribute(this.tags, 1));
		geometry.computeVertexNormals();
		return geometry;
	}
}

function spike(soup: Soup, base: Triple, halfWidth: number, depth: number, tip: Triple) {
	const left: Triple = [base[0] - halfWidth, base[1], base[2]];
	const right: Triple = [base[0] + halfWidth, base[1], base[2]];
	const keel: Triple = [base[0], base[1] - depth, base[2] + Math.sign(tip[2]) * 0.03];
	soup.tri(left, keel, tip);
	soup.tri(keel, right, tip);
	soup.tri(right, left, tip);
}

/**
 * Classic origami crane, ~1.4 units nose to tail, facing +Z with wings along ±X.
 * `aWing` is -1/+1 on wing vertices so the vertex shader can flap them around
 * the shoulder hinge.
 */
export function craneGeometry() {
	const soup = new Soup();
	const front: Triple = [0, 0.02, 0.27];
	const back: Triple = [0, 0.02, -0.25];
	const keel: Triple = [0, -0.16, 0];
	const left: Triple = [-0.075, 0.075, 0];
	const right: Triple = [0.075, 0.075, 0];
	soup.tri(front, left, keel);
	soup.tri(back, keel, left);
	soup.tri(front, keel, right);
	soup.tri(back, right, keel);
	soup.tri(front, right, left);
	soup.tri(back, left, right);
	spike(soup, [0, 0, 0.19], 0.024, 0.09, [0, 0.42, 0.5]);
	// Head: the reverse fold at the tip of the neck.
	soup.tri([-0.018, 0.395, 0.48], [0, 0.32, 0.64], [0, 0.44, 0.49]);
	soup.tri([0, 0.44, 0.49], [0, 0.32, 0.64], [0.018, 0.395, 0.48]);
	soup.tri([-0.018, 0.395, 0.48], [0.018, 0.395, 0.48], [0, 0.32, 0.64]);
	spike(soup, [0, 0, -0.18], 0.024, 0.09, [0, 0.38, -0.6]);
	for (const side of [-1, 1]) {
		const rootFront: Triple = [0.05 * side, 0.06, 0.15];
		const rootBack: Triple = [0.05 * side, 0.06, -0.15];
		const crease: Triple = [0.4 * side, 0.08, 0.1];
		const tip: Triple = [0.76 * side, 0.22, -0.12];
		soup.tri(rootFront, crease, rootBack, side);
		soup.tri(crease, tip, rootBack, side);
	}
	return soup.build('aWing');
}

/** One folded petal (a kite creased along its spine), base at the origin, pointing +Y. */
export function petalGeometry() {
	const soup = new Soup();
	const base: Triple = [0, 0, 0];
	const tip: Triple = [0, 0.3, 0];
	soup.tri(base, tip, [-0.1, 0.15, -0.04]);
	soup.tri(base, [0.1, 0.15, -0.04], tip);
	return soup.build();
}

function heartHalf(side: 1 | -1) {
	const shape = new Shape();
	shape.moveTo(0, -0.5);
	shape.lineTo(0, 0.28);
	shape.bezierCurveTo(0.06 * side, 0.47, 0.2 * side, 0.55, 0.3 * side, 0.52);
	shape.bezierCurveTo(0.46 * side, 0.48, 0.56 * side, 0.32, 0.5 * side, 0.14);
	shape.bezierCurveTo(0.43 * side, -0.06, 0.2 * side, -0.26, 0, -0.5);
	return shape;
}

/** Heart folded along its centre line (valley fold), so each half catches light differently. */
export function foldedHeartGeometry(fold = 0.35) {
	const halves = ([1, -1] as const).map((side) => new ShapeGeometry(heartHalf(side), 10));
	const geometry = mergeGeometries(halves.map((half) => half.toNonIndexed()));
	halves.forEach((half) => half.dispose());
	const position = geometry.getAttribute('position');
	for (let i = 0; i < position.count; i++) {
		position.setZ(i, -Math.abs(position.getX(i)) * fold);
	}
	geometry.computeVertexNormals();
	return geometry;
}

/** Paper sheet with a little thickness; `lift` bends it out of plane per vertex. */
export function paperSheet(shape: Shape, depth: number, lift?: (x: number, y: number) => number) {
	const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 6 });
	if (lift) {
		const position = geometry.getAttribute('position');
		for (let i = 0; i < position.count; i++) {
			position.setZ(i, position.getZ(i) + lift(position.getX(i), position.getY(i)));
		}
		geometry.computeVertexNormals();
	}
	return geometry;
}

export function polygonShape(points: [number, number][]) {
	const shape = new Shape();
	points.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
	shape.closePath();
	return shape;
}

/** Irregular wax blob outline radius at an angle. */
export function waxRadius(angle: number, radius: number) {
	return radius * (1 + 0.07 * Math.sin(angle * 5 + 1.3) + 0.045 * Math.sin(angle * 9 + 0.4));
}

/** One half of the wax seal, split along a jagged crack (top = 1, bottom = -1). */
export function sealHalfShape(half: 1 | -1, radius: number) {
	const crack: [number, number][] = [];
	const steps = 9;
	for (let i = 0; i <= steps; i++) {
		const t = i / steps;
		const x = -radius * 1.2 + t * radius * 2.4;
		const y = i === 0 || i === steps ? 0 : (i % 2 ? 1 : -1) * radius * 0.07 + radius * 0.02;
		crack.push([x, y]);
	}
	const shape = new Shape();
	// Outline from the right crack end around the half, back to the left crack end.
	const outline: [number, number][] = [];
	const segments = 28;
	for (let i = 0; i <= segments; i++) {
		const angle = half > 0 ? (i / segments) * Math.PI : Math.PI + (i / segments) * Math.PI;
		const r = waxRadius(angle, radius);
		outline.push([Math.cos(angle) * r, Math.sin(angle) * r]);
	}
	// Clip the crack points to the outline's horizontal extent.
	const right = outline[0][0];
	const left = outline[segments][0];
	const inner = crack
		.filter(([x]) => x > Math.min(left, right) * 0.98 && x < Math.max(left, right) * 0.98)
		.map(([x, y]) => [x, y] as [number, number]);
	const path = half > 0 ? [...outline, ...inner] : [...outline, ...inner.reverse()];
	path.forEach(([x, y], index) => (index ? shape.lineTo(x, y) : shape.moveTo(x, y)));
	shape.closePath();
	return shape;
}

/** Curved paper cyclorama: floor sweeping up into the back wall, coloured per vertex. */
export function cycloramaGeometry(
	x0: number,
	x1: number,
	tint: (x: number, height: number) => Color
) {
	const profile: [number, number][] = [];
	for (let i = 0; i <= 8; i++) profile.push([30 - i * 4.25, 0]);
	const radius = 6;
	for (let i = 1; i <= 14; i++) {
		const angle = (i / 14) * (Math.PI / 2);
		profile.push([-4 - Math.sin(angle) * radius, radius - Math.cos(angle) * radius]);
	}
	for (let i = 1; i <= 5; i++) profile.push([-10, radius + i * 5]);
	const columns = 72;
	const rows = profile.length;
	const positions = new Float32Array((columns + 1) * rows * 3);
	const uvs = new Float32Array((columns + 1) * rows * 2);
	const colors = new Float32Array((columns + 1) * rows * 3);
	const lengths: number[] = [0];
	for (let j = 1; j < rows; j++) {
		const [az, ay] = profile[j - 1];
		const [bz, by] = profile[j];
		lengths.push(lengths[j - 1] + Math.hypot(bz - az, by - ay));
	}
	for (let i = 0; i <= columns; i++) {
		const x = x0 + ((x1 - x0) * i) / columns;
		for (let j = 0; j < rows; j++) {
			const index = i * rows + j;
			const [z, y] = profile[j];
			positions.set([x, y, z], index * 3);
			uvs.set([x * 0.18, lengths[j] * 0.18], index * 2);
			const color = tint(x, y);
			colors.set([color.r, color.g, color.b], index * 3);
		}
	}
	const indices: number[] = [];
	for (let i = 0; i < columns; i++)
		for (let j = 0; j < rows - 1; j++) {
			const a = i * rows + j;
			const b = (i + 1) * rows + j;
			indices.push(a, b, a + 1, b, b + 1, a + 1);
		}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(positions, 3));
	geometry.setAttribute('uv', new BufferAttribute(uvs, 2));
	geometry.setAttribute('color', new BufferAttribute(colors, 3));
	geometry.setIndex(indices);
	geometry.computeVertexNormals();
	return geometry;
}

/** A long paper-cut strip of rolling hills with a visible cut edge. */
export function hillGeometry(
	x0: number,
	x1: number,
	base: number,
	amplitude: number,
	seed: number
) {
	const shape = new Shape();
	shape.moveTo(x0, -0.1);
	for (let x = x0; x <= x1; x += 0.3) {
		const y =
			base +
			amplitude *
				(0.55 * Math.sin(x * 0.23 + seed) +
					0.3 * Math.sin(x * 0.61 + seed * 2.1) +
					0.15 * Math.sin(x * 1.37 + seed * 3.7));
		shape.lineTo(x, Math.max(0.2, y));
	}
	shape.lineTo(x1, -0.1);
	shape.closePath();
	const geometry = new ExtrudeGeometry(shape, { depth: 0.05, bevelEnabled: false });
	const uv = geometry.getAttribute('uv');
	for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.2, uv.getY(i) * 0.2);
	return geometry;
}

/** Scalloped paper cloud (union of circles), extruded so its edge shows. */
export function cloudGeometry() {
	const bumps: [number, number, number][] = [
		[-0.62, 0.16, 0.28],
		[-0.25, 0.36, 0.38],
		[0.2, 0.42, 0.42],
		[0.6, 0.2, 0.3]
	];
	const shape = new Shape();
	shape.moveTo(-0.9, 0);
	for (let x = -0.9; x <= 0.9; x += 0.05) {
		let y = 0;
		for (const [cx, cy, r] of bumps) {
			const dx = x - cx;
			if (Math.abs(dx) < r) y = Math.max(y, cy + Math.sqrt(r * r - dx * dx));
		}
		shape.lineTo(x, y);
	}
	shape.lineTo(0.9, 0);
	shape.closePath();
	const geometry = new ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
	geometry.translate(0, -0.3, -0.03);
	return geometry;
}

/** Faceted arch (legs + semicircle) cut from thick card. */
export function archGeometry(outer: number, inner: number, legs: number, depth: number) {
	const shape = new Shape();
	shape.moveTo(-outer, 0);
	shape.lineTo(-outer, legs);
	shape.absarc(0, legs, outer, Math.PI, 0, true);
	shape.lineTo(outer, 0);
	shape.lineTo(inner, 0);
	shape.lineTo(inner, legs);
	shape.absarc(0, legs, inner, 0, Math.PI, false);
	shape.lineTo(-inner, 0);
	shape.closePath();
	const geometry = new ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 9 });
	geometry.translate(0, 0, -depth / 2);
	return geometry;
}

/** Accordion-folded paper ribbon following a curve along the floor. */
export function ribbonGeometry(curve: CatmullRomCurve3, segments: number, width: number) {
	const positions: number[] = [];
	const uvs: number[] = [];
	const up = new Vector3(0, 1, 0);
	const side = new Vector3();
	const points: { left: Vector3; right: Vector3 }[] = [];
	for (let i = 0; i <= segments; i++) {
		const t = i / segments;
		const point = curve.getPointAt(t);
		const tangent = curve.getTangentAt(t);
		side.crossVectors(up, tangent).normalize();
		const fold = i % 2 ? 0.07 : 0.015;
		const tilt = i % 2 ? 0.025 : -0.025;
		points.push({
			left: point
				.clone()
				.addScaledVector(side, width / 2)
				.setY(fold + tilt),
			right: point
				.clone()
				.addScaledVector(side, -width / 2)
				.setY(fold - tilt)
		});
	}
	for (let i = 0; i < segments; i++) {
		const a = points[i];
		const b = points[i + 1];
		const quad = [a.left, a.right, b.left, a.right, b.right, b.left];
		quad.forEach((vertex, index) => {
			positions.push(vertex.x, vertex.y, vertex.z);
			const v = (i + (index === 2 || index === 4 || index === 5 ? 1 : 0)) / 4;
			uvs.push(index === 1 || index === 3 || index === 4 ? 1 : 0, v);
		});
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
	geometry.setAttribute('uv', new Float32BufferAttribute(uvs, 2));
	geometry.computeVertexNormals();
	return geometry;
}

/** Paints a whole geometry one colour (vertex colours) and prepares it for merging. */
export function tinted(geometry: BufferGeometry, color: ColorRepresentation) {
	const flat = geometry.index ? geometry.toNonIndexed() : geometry;
	if (flat !== geometry) geometry.dispose();
	flat.clearGroups();
	const value = new Color(color);
	const count = flat.getAttribute('position').count;
	const colors = new Float32Array(count * 3);
	for (let i = 0; i < count; i++) colors.set([value.r, value.g, value.b], i * 3);
	flat.setAttribute('color', new BufferAttribute(colors, 3));
	for (const name of Object.keys(flat.attributes)) {
		if (!['position', 'normal', 'uv', 'color'].includes(name)) flat.deleteAttribute(name);
	}
	if (!flat.getAttribute('normal')) flat.computeVertexNormals();
	return flat;
}

export function merged(parts: BufferGeometry[]) {
	const geometry = mergeGeometries(parts, false);
	parts.forEach((part) => part.dispose());
	return geometry;
}

/** Paper morning sun: zig-zag rays around a disc. */
export function sunGeometry() {
	const rays: [number, number][] = [];
	for (let i = 0; i < 36; i++) {
		const angle = (i / 36) * Math.PI * 2;
		const radius = i % 2 ? 1 : 1.32;
		rays.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
	}
	const disc = new Shape();
	disc.absarc(0, 0, 0.86, 0, Math.PI * 2, false);
	const outer = tinted(paperSheet(polygonShape(rays), 0.04), '#F7E2B4');
	const inner = tinted(paperSheet(disc, 0.04).translate(0, 0, 0.05), '#F5D29A');
	return merged([outer, inner]);
}

/** Two stacked folded cones on a short trunk. Crown white so instance colour tints it. */
export function treeGeometry() {
	const trunk = tinted(new CylinderGeometry(0.06, 0.08, 0.5, 5).translate(0, 0.25, 0), '#9d8268');
	const lower = tinted(new ConeGeometry(0.55, 1.0, 7).translate(0, 0.85, 0), '#ffffff');
	const upper = tinted(new ConeGeometry(0.4, 0.8, 7).rotateY(0.45).translate(0, 1.4, 0), '#f4f8f0');
	return merged([trunk, lower, upper]);
}

/** Hexagonal paper plinth the couple cranes stand on. */
export function plinthGeometry() {
	const body = tinted(new CylinderGeometry(0.62, 0.7, 0.5, 6).translate(0, 0.25, 0), '#FBF3EA');
	const band = tinted(new CylinderGeometry(0.705, 0.705, 0.08, 6).translate(0, 0.08, 0), '#E9B8B4');
	return merged([body, band]);
}

/** Small paper chapel for the pop-up venue (origin at the front-bottom edge). */
export function chapelGeometry() {
	const parts: BufferGeometry[] = [];
	parts.push(tinted(new BoxGeometry(1.7, 1.15, 1).translate(0, 0.575, -0.5), '#FDF7EF'));
	const roof = new Shape();
	roof.moveTo(-1.02, 0);
	roof.lineTo(0, 0.78);
	roof.lineTo(1.02, 0);
	roof.closePath();
	parts.push(
		tinted(
			new ExtrudeGeometry(roof, { depth: 1.16, bevelEnabled: false }).translate(0, 1.13, -1.08),
			'#C9785B'
		)
	);
	const door = new Shape();
	door.moveTo(-0.22, 0);
	door.lineTo(-0.22, 0.42);
	door.absarc(0, 0.42, 0.22, Math.PI, 0, true);
	door.lineTo(0.22, 0);
	door.closePath();
	parts.push(tinted(new ShapeGeometry(door, 6).translate(0, 0.01, 0.006), '#D98E8E'));
	for (const x of [-0.56, 0.56]) {
		parts.push(tinted(new BoxGeometry(0.26, 0.3, 0.02).translate(x, 0.66, 0.006), '#A8BFA0'));
	}
	const rose = new Shape();
	rose.absarc(0, 0, 0.13, 0, Math.PI * 2, false);
	parts.push(tinted(new ShapeGeometry(rose, 8).translate(0, 1.38, 0.09), '#F2C4C4'));
	parts.push(tinted(new BoxGeometry(0.06, 0.34, 0.06).translate(0, 2.05, -0.5), '#C9785B'));
	parts.push(tinted(new BoxGeometry(0.2, 0.06, 0.06).translate(0, 2.1, -0.5), '#C9785B'));
	return merged(parts);
}

/** Folded paper gift box body (origin at the bottom centre). */
export function giftBoxGeometry(size: number, height: number) {
	const parts = [
		tinted(new BoxGeometry(size, height, size).translate(0, height / 2, 0), '#A8BFA0'),
		tinted(
			new BoxGeometry(0.22, height + 0.004, size + 0.012).translate(0, height / 2, 0),
			'#D98E8E'
		),
		tinted(
			new BoxGeometry(size + 0.012, height + 0.004, 0.22).translate(0, height / 2, 0),
			'#D98E8E'
		)
	];
	return merged(parts);
}

/** Lid with ribbon and a faceted paper bow (origin at the lid's bottom centre). */
export function giftLidGeometry(size: number) {
	const lid = size + 0.1;
	const parts: BufferGeometry[] = [
		tinted(new BoxGeometry(lid, 0.26, lid).translate(0, 0.13, 0), '#BBCDB3'),
		tinted(new BoxGeometry(0.23, 0.266, lid + 0.012).translate(0, 0.13, 0), '#D98E8E'),
		tinted(new BoxGeometry(lid + 0.012, 0.266, 0.23).translate(0, 0.13, 0), '#D98E8E')
	];
	for (const side of [-1, 1]) {
		const loop = new TorusGeometry(0.26, 0.07, 4, 8);
		loop.scale(1, 0.62, 0.45);
		loop.rotateZ(side * 0.5);
		loop.translate(side * 0.25, 0.4, 0);
		parts.push(tinted(loop, '#D98E8E'));
		const tail = new BoxGeometry(0.12, 0.42, 0.02);
		tail.rotateZ(side * 0.55);
		tail.rotateX(-0.9);
		tail.translate(side * 0.16, 0.33, 0.2);
		parts.push(tinted(tail, '#C77B7B'));
	}
	parts.push(
		tinted(new IcosahedronGeometry(0.1, 0).scale(1, 0.8, 0.8).translate(0, 0.36, 0), '#C77B7B')
	);
	return merged(parts);
}

/** Polaroid wooden peg: two halves with a tiny gap, origin at the clip point. */
export function pegGeometry() {
	const parts = [
		tinted(new BoxGeometry(0.07, 0.3, 0.035).translate(0, 0.02, 0.022), '#C49A70'),
		tinted(new BoxGeometry(0.07, 0.3, 0.035).translate(0, 0.02, -0.022), '#B48a62'),
		tinted(new BoxGeometry(0.075, 0.035, 0.08).translate(0, 0.07, 0), '#8f9aa0')
	];
	return merged(parts);
}

/** Pennant flag on a stick for the story path milestones (origin at the foot). */
export function pennantGeometry() {
	const stick = tinted(
		new CylinderGeometry(0.018, 0.018, 0.95, 5).translate(0, 0.475, 0),
		'#B79270'
	);
	const flag = new Shape();
	flag.moveTo(0, 0);
	flag.lineTo(0.42, -0.12);
	flag.lineTo(0, -0.26);
	flag.closePath();
	const cloth = tinted(paperSheet(flag, 0.01).translate(0.018, 0.92, 0), '#ffffff');
	return merged([stick, cloth]);
}
