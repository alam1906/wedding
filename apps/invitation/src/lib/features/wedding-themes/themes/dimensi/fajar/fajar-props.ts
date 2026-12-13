import {
	BufferAttribute,
	BufferGeometry,
	Color,
	DoubleSide,
	DynamicDrawUsage,
	ShaderMaterial,
	Shape,
	ExtrudeGeometry,
	Vector3
} from 'three';
import { SKY_GLSL, type SharedUniforms } from './fajar-sky.js';

// Small flying things and soft goods: birds, paper planes, ribbons and the heart charm.

const BIRD_VERTEX = /* glsl */ `
uniform float uTime;
varying vec3 vWorld;
varying float vShade;
void main() {
	vec3 p = position;
	vec4 local = vec4(p, 1.0);
	#ifdef USE_INSTANCING
		float phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
		float glide = instanceMatrix[3].y * 0.11;
	#else
		float phase = 0.0;
		float glide = 0.0;
	#endif
	float flap = sin(uTime * 6.5 + phase * 6.2831) * (0.55 + 0.45 * sin(uTime * 0.6 + glide));
	float span = abs(p.x);
	p.y += flap * (span * 0.45 + span * span * 0.7);
	local = vec4(p, 1.0);
	#ifdef USE_INSTANCING
		local = instanceMatrix * local;
	#endif
	vec4 world = modelMatrix * local;
	vWorld = world.xyz;
	vShade = 0.9 + 0.1 * flap;
	gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const BIRD_FRAGMENT =
	SKY_GLSL +
	/* glsl */ `
uniform float uFogDist;
uniform vec3 uColor;
varying vec3 vWorld;
varying float vShade;
void main() {
	vec3 col = uColor * vShade;
	vec3 ray = vWorld - cameraPosition;
	float dist = length(ray);
	float fog = 1.0 - exp(-pow(dist / uFogDist, 1.5));
	col = mix(col, fajarSky(ray / max(dist, 1e-4)), fog * 0.8);
	gl_FragColor = vec4(col, 1.0);
}
`;

export function birdMaterial(shared: SharedUniforms) {
	return new ShaderMaterial({
		side: DoubleSide,
		uniforms: {
			...shared, // Raw shader output is sRGB, so keep the uniform in sRGB too.
			uColor: { value: new Color(0x7d6380).convertLinearToSRGB() }
		},
		vertexShader: BIRD_VERTEX,
		fragmentShader: BIRD_FRAGMENT
	});
}

function triangles(points: number[][]) {
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(new Float32Array(points.flat()), 3));
	geometry.computeVertexNormals();
	return geometry;
}

/** Gull-like silhouette, forward = +Z, wings along X. */
export function birdGeometry() {
	const rootFront = [0, 0, 0.09];
	const rootBack = [0, 0, -0.1];
	const tri: number[][] = [];
	for (const side of [-1, 1]) {
		const elbow = [side * 0.3, 0.05, 0.0];
		const tip = [side * 0.66, -0.02, -0.16];
		tri.push(rootFront, elbow, rootBack, elbow, tip, rootBack);
	}
	tri.push([0, 0.01, 0.24], [0.045, 0, 0], [-0.045, 0, 0]);
	tri.push([0.04, 0, 0], [0, 0.01, -0.2], [-0.04, 0, 0]);
	tri.push([0, 0, -0.14], [0.08, 0, -0.32], [-0.08, 0, -0.32]);
	return triangles(tri);
}

/** Folded paper dart, forward = +Z. */
export function paperPlaneGeometry() {
	const nose = [0, 0, 0.42];
	const tailL = [-0.27, 0.04, -0.3];
	const tailR = [0.27, 0.04, -0.3];
	const tailC = [0, 0, -0.3];
	const keel = [0, -0.11, -0.3];
	return triangles([nose, tailL, tailC, nose, tailC, tailR, nose, tailC, keel, nose, keel, tailC]);
}

/** Flat ribbon strip along a moving polyline; call `update(points)` each frame. */
export function createRibbon(segments: number, width: number) {
	const count = (segments + 1) * 2;
	const positions = new Float32Array(count * 3);
	const geometry = new BufferGeometry();
	const position = new BufferAttribute(positions, 3);
	position.setUsage(DynamicDrawUsage);
	geometry.setAttribute('position', position);
	const indices: number[] = [];
	for (let i = 0; i < segments; i++) {
		const a = i * 2;
		indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
	}
	geometry.setIndex(indices);
	const tangent = new Vector3();
	const side = new Vector3();
	const upward = new Vector3(0, 1, 0);
	const twist = new Vector3();
	function update(points: Vector3[], time: number) {
		for (let i = 0; i <= segments; i++) {
			const p = points[i];
			const next = points[Math.min(segments, i + 1)];
			const prev = points[Math.max(0, i - 1)];
			tangent.subVectors(next, prev).normalize();
			side.crossVectors(tangent, upward).normalize();
			const angle = Math.sin(i * 0.35 + time * 1.4) * 0.6;
			twist.copy(side).multiplyScalar(Math.cos(angle)).addScaledVector(upward, Math.sin(angle));
			positions[i * 6] = p.x + twist.x * width;
			positions[i * 6 + 1] = p.y + twist.y * width;
			positions[i * 6 + 2] = p.z + twist.z * width;
			positions[i * 6 + 3] = p.x - twist.x * width;
			positions[i * 6 + 4] = p.y - twist.y * width;
			positions[i * 6 + 5] = p.z - twist.z * width;
		}
		position.needsUpdate = true;
		geometry.computeVertexNormals();
		geometry.computeBoundingSphere();
	}
	return { geometry, update };
}

/** Sagging rope between two points (parabolic catenary approximation). */
export function sagPoints(a: Vector3, b: Vector3, sag: number, segments: number, out: Vector3[]) {
	for (let i = 0; i <= segments; i++) {
		const t = i / segments;
		const point = out[i] ?? (out[i] = new Vector3());
		point.lerpVectors(a, b, t);
		point.y -= sag * 4 * t * (1 - t);
	}
	return out;
}

export function heartGeometry(size: number, depth: number) {
	const shape = new Shape();
	shape.moveTo(0, -size);
	shape.bezierCurveTo(-size * 1.6, -size * 0.1, -size * 0.85, size * 1.1, 0, size * 0.42);
	shape.bezierCurveTo(size * 0.85, size * 1.1, size * 1.6, -size * 0.1, 0, -size);
	const geometry = new ExtrudeGeometry(shape, {
		depth,
		bevelEnabled: true,
		bevelThickness: depth * 0.4,
		bevelSize: depth * 0.4,
		bevelSegments: 3,
		curveSegments: 16
	});
	geometry.center();
	return geometry;
}
