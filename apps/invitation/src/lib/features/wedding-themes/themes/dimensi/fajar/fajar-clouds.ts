import {
	BufferAttribute,
	CanvasTexture,
	Color,
	DynamicDrawUsage,
	InstancedBufferAttribute,
	InstancedBufferGeometry,
	LinearFilter,
	Mesh,
	ShaderMaterial,
	Vector3
} from 'three';
import { SKY_GLSL, type SharedUniforms } from './fajar-sky.js';

// Billowy clouds: thousands of camera-facing puffs shaded as soft spheres (wrap light from the
// low sun, lavender self-shadow, golden silver lining when backlit) and sorted back to front.

export type Puff = {
	x: number;
	y: number;
	z: number;
	w: number;
	h: number;
	/** Atlas cell 1..4, negative = mirrored. */
	variant: number;
	/** 0 = shaded base of a heap, 1 = sunlit crown. */
	tone: number;
	alpha: number;
};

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

const TAU = Math.PI * 2;

/** 2x2 atlas of lumpy cauliflower puff silhouettes (density in the red channel). */
export function createPuffAtlas() {
	const size = 512;
	const cell = size / 2;
	const canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	const context = canvas.getContext('2d');
	if (context) {
		context.fillStyle = '#000';
		context.fillRect(0, 0, size, size);
		for (let variant = 0; variant < 4; variant++) {
			const rand = seeded(11 + variant * 37);
			const ox = (variant % 2) * cell;
			const oy = Math.floor(variant / 2) * cell;
			context.save();
			context.beginPath();
			context.rect(ox, oy, cell, cell);
			context.clip();
			context.globalCompositeOperation = 'lighter';
			const blobs = 30;
			for (let i = 0; i < blobs; i++) {
				const angle = rand() * TAU;
				const reach = Math.sqrt(rand()) * 0.36;
				const x = 0.5 + Math.cos(angle) * reach;
				let y = 0.5 + Math.sin(angle) * reach * 0.62;
				// Flatter underside, rounded crown (canvas y grows downward).
				if (y > 0.58) y = 0.58 + (y - 0.58) * 0.35;
				const radius = (0.1 + rand() * 0.13) * (1.1 - reach);
				const px = ox + x * cell;
				const py = oy + y * cell;
				const pr = radius * cell;
				const gradient = context.createRadialGradient(px, py, 0, px, py, pr);
				gradient.addColorStop(0, 'rgba(255,255,255,0.5)');
				gradient.addColorStop(0.55, 'rgba(255,255,255,0.32)');
				gradient.addColorStop(1, 'rgba(255,255,255,0)');
				context.fillStyle = gradient;
				context.fillRect(px - pr, py - pr, pr * 2, pr * 2);
			}
			// Fade everything out well before the cell edge.
			context.globalCompositeOperation = 'multiply';
			const mask = context.createRadialGradient(
				ox + cell / 2,
				oy + cell / 2,
				cell * 0.3,
				ox + cell / 2,
				oy + cell / 2,
				cell * 0.5
			);
			mask.addColorStop(0, '#fff');
			mask.addColorStop(1, '#000');
			context.fillStyle = mask;
			context.fillRect(ox, oy, cell, cell);
			context.restore();
		}
	}
	const texture = new CanvasTexture(canvas);
	texture.minFilter = LinearFilter;
	texture.generateMipmaps = false;
	return texture;
}

const CLOUD_VERTEX = /* glsl */ `
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uTime;
attribute vec3 iCenter;
attribute vec3 iShape;
attribute vec2 iTone;
varying vec2 vCorner;
varying vec2 vAtlas;
varying vec3 vWorld;
varying vec3 vToCam;
varying float vTone;
varying float vAlpha;
varying float vDepth;
void main() {
	vec2 corner = position.xy;
	vec3 center = iCenter;
	center.x += sin(uTime * 0.045 + iCenter.z * 0.07) * 0.35;
	vec3 world = center + uCamRight * corner.x * iShape.x + uCamUp * corner.y * iShape.y;
	float variant = abs(iShape.z) - 1.0;
	float mirror = iShape.z < 0.0 ? -1.0 : 1.0;
	vec2 cell = vec2(mod(variant, 2.0), floor(variant / 2.0));
	vAtlas = (cell + (vec2(corner.x * mirror, corner.y) * 0.5 + 0.5)) * 0.5;
	vCorner = corner;
	vWorld = world;
	vToCam = normalize(cameraPosition - center);
	vTone = iTone.x;
	vAlpha = iTone.y;
	vec4 mv = viewMatrix * vec4(world, 1.0);
	vDepth = -mv.z;
	gl_Position = projectionMatrix * mv;
}
`;

const CLOUD_FRAGMENT =
	SKY_GLSL +
	/* glsl */ `
uniform sampler2D uPuff;
uniform vec3 uCamRight;
uniform vec3 uCamUp;
uniform float uFogDist;
uniform float uOpacity;
uniform vec3 uShadowLow;
uniform vec3 uShadowHigh;
uniform vec3 uLit;
uniform vec3 uRim;
uniform vec3 uUnderColor;
uniform float uUnder;
varying vec2 vCorner;
varying vec2 vAtlas;
varying vec3 vWorld;
varying vec3 vToCam;
varying float vTone;
varying float vAlpha;
varying float vDepth;
void main() {
	float density = texture2D(uPuff, vAtlas).r;
	float alpha = smoothstep(0.03, 0.78, density) * vAlpha * uOpacity;
	alpha *= smoothstep(0.4, 3.2, vDepth);
	if (alpha < 0.008) discard;
	vec2 c = vCorner;
	float r2 = min(dot(c, c), 1.0);
	vec3 nView = normalize(vec3(c * 0.9, sqrt(1.0 - r2 * 0.8)));
	vec3 n = normalize(uCamRight * nView.x + uCamUp * nView.y + vToCam * nView.z);
	vec3 s = normalize(uSunDir);
	float wrap = clamp(dot(n, s) * 0.55 + 0.45, 0.0, 1.0);
	float up = clamp(n.y * 0.5 + 0.5, 0.0, 1.0);
	float thick = smoothstep(0.3, 1.0, density);
	vec3 shade = mix(uShadowLow, uShadowHigh, clamp(vTone * 0.65 + up * 0.45, 0.0, 1.0));
	float light = clamp(wrap * 0.6 + up * 0.55 + vTone * 0.28 - 0.12, 0.0, 1.0);
	vec3 col = mix(shade, uLit, light);
	col = mix(col, uUnderColor, uUnder * pow(1.0 - up, 1.5) * 0.75);
	vec3 view = normalize(vWorld - cameraPosition);
	float back = pow(max(dot(view, s), 0.0), 4.0);
	col += uRim * (1.0 - thick) * back * up * up * 0.55;
	col += uRim * back * 0.08;
	vec3 ray = vWorld - cameraPosition;
	float dist = length(ray);
	float fog = 1.0 - exp(-pow(dist / uFogDist, 1.35));
	col = mix(col, fajarSky(ray / max(dist, 1e-4)), fog);
	gl_FragColor = vec4(col, alpha);
}
`;

export type CloudLook = {
	shadowLow: string;
	shadowHigh: string;
	lit: string;
	rim: string;
	underColor: string;
	under: number;
};

export function createCloudMaterial(
	atlas: CanvasTexture,
	shared: SharedUniforms,
	camera: { uCamRight: { value: Vector3 }; uCamUp: { value: Vector3 } },
	look: CloudLook
) {
	// The cloud shader writes sRGB directly, so its colour uniforms stay in sRGB.
	const color = (value: string) => new Color(value).convertLinearToSRGB();
	return new ShaderMaterial({
		transparent: true,
		depthWrite: false,
		uniforms: {
			...shared,
			...camera,
			uPuff: { value: atlas },
			uOpacity: { value: 1 },
			uShadowLow: { value: color(look.shadowLow) },
			uShadowHigh: { value: color(look.shadowHigh) },
			uLit: { value: color(look.lit) },
			uRim: { value: color(look.rim) },
			uUnderColor: { value: color(look.underColor) },
			uUnder: { value: look.under }
		},
		vertexShader: CLOUD_VERTEX,
		fragmentShader: CLOUD_FRAGMENT
	});
}

/** One instanced draw call per cloud deck; `sort` keeps puffs back-to-front for the camera. */
export function createCloudDeck(puffs: Puff[], material: ShaderMaterial) {
	const count = Math.max(1, puffs.length);
	const geometry = new InstancedBufferGeometry();
	geometry.setAttribute(
		'position',
		new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)
	);
	geometry.setIndex([0, 1, 2, 0, 2, 3]);
	const centers = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
	const shapes = new InstancedBufferAttribute(new Float32Array(count * 3), 3);
	const tones = new InstancedBufferAttribute(new Float32Array(count * 2), 2);
	centers.setUsage(DynamicDrawUsage);
	shapes.setUsage(DynamicDrawUsage);
	tones.setUsage(DynamicDrawUsage);
	geometry.setAttribute('iCenter', centers);
	geometry.setAttribute('iShape', shapes);
	geometry.setAttribute('iTone', tones);
	geometry.instanceCount = puffs.length;
	const mesh = new Mesh(geometry, material);
	mesh.frustumCulled = false;
	const order = puffs.map((_, index) => index);
	const distance = new Float32Array(count);
	const lastSort = new Vector3(1e9, 1e9, 1e9);

	function sort(camera: Vector3, force = false) {
		if (!force && camera.distanceToSquared(lastSort) < 0.36) return;
		lastSort.copy(camera);
		for (let i = 0; i < puffs.length; i++) {
			const puff = puffs[i];
			const dx = puff.x - camera.x;
			const dy = puff.y - camera.y;
			const dz = puff.z - camera.z;
			distance[i] = dx * dx + dy * dy + dz * dz;
		}
		order.sort((a, b) => distance[b] - distance[a]);
		const c = centers.array as Float32Array;
		const s = shapes.array as Float32Array;
		const t = tones.array as Float32Array;
		for (let k = 0; k < order.length; k++) {
			const puff = puffs[order[k]];
			c[k * 3] = puff.x;
			c[k * 3 + 1] = puff.y;
			c[k * 3 + 2] = puff.z;
			s[k * 3] = puff.w;
			s[k * 3 + 1] = puff.h;
			s[k * 3 + 2] = puff.variant;
			t[k * 2] = puff.tone;
			t[k * 2 + 1] = puff.alpha;
		}
		centers.needsUpdate = true;
		shapes.needsUpdate = true;
		tones.needsUpdate = true;
	}

	return { mesh, geometry, sort };
}

/** A cumulus heap: big shaded puffs at the base, smaller sunlit ones on the crown. */
export function addHeap(
	out: Puff[],
	rand: () => number,
	cx: number,
	cz: number,
	baseY: number,
	radius: number,
	count: number,
	size: number,
	height: number,
	flat = 1
) {
	for (let i = 0; i < count; i++) {
		const angle = rand() * TAU;
		const reach = Math.sqrt(rand());
		const centre = 1 - reach;
		const y = baseY + centre * height * (0.45 + rand() * 0.7);
		const scale = size * (0.7 + rand() * 0.6) * (0.75 + centre * 0.45);
		const variant = (1 + Math.floor(rand() * 4)) * (rand() < 0.5 ? -1 : 1);
		out.push({
			x: cx + Math.cos(angle) * reach * radius * 1.35,
			y,
			z: cz + Math.sin(angle) * reach * radius * 0.8,
			w: scale * (1.2 + rand() * 0.35) * flat,
			h: scale,
			variant,
			tone: Math.min(1, Math.max(0, centre * 0.55 + ((y - baseY) / Math.max(0.1, height)) * 0.6)),
			alpha: 0.82 + rand() * 0.18
		});
	}
}
