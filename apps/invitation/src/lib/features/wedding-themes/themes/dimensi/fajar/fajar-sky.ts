import {
	BackSide,
	Mesh,
	PlaneGeometry,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	Vector3,
	type Material,
	type WebGLProgramParametersWithUniforms
} from 'three';

// Sunrise sky shared by the dome, the endless cloud floor, the cloud puffs and the
// fog of every lit material, so distant things melt into the same dawn haze.

export type SharedUniforms = {
	uSunDir: { value: Vector3 };
	uWarm: { value: number };
	uTime: { value: number };
	uFogDist: { value: number };
};

export function createSharedUniforms(): SharedUniforms {
	return {
		uSunDir: { value: new Vector3(0.2, 0.04, -1).normalize() },
		uWarm: { value: 0.3 },
		uTime: { value: 0 },
		uFogDist: { value: 230 }
	};
}

export const NOISE_GLSL = /* glsl */ `
float fajarHash(vec2 p) {
	p = fract(p * vec2(123.34, 456.21));
	p += dot(p, p + 45.32);
	return fract(p.x * p.y);
}
float fajarNoise(vec2 p) {
	vec2 i = floor(p);
	vec2 f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	float a = fajarHash(i);
	float b = fajarHash(i + vec2(1.0, 0.0));
	float c = fajarHash(i + vec2(0.0, 1.0));
	float d = fajarHash(i + vec2(1.0, 1.0));
	return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fajarFbm(vec2 p) {
	float v = 0.0;
	float a = 0.5;
	for (int i = 0; i < 4; i++) {
		v += a * fajarNoise(p);
		p = p * 2.07 + vec2(3.1, 1.7);
		a *= 0.5;
	}
	return v;
}
`;

/** Sky colour for a view direction, without the sun disc (also used as fog colour). */
export const SKY_GLSL =
	NOISE_GLSL +
	/* glsl */ `
uniform vec3 uSunDir;
uniform float uWarm;
uniform float uTime;
const vec3 F_ZENITH = vec3(0.435, 0.659, 0.910);
const vec3 F_SKY = vec3(0.624, 0.827, 0.961);
const vec3 F_LAV = vec3(0.725, 0.655, 0.910);
const vec3 F_PEACH = vec3(1.0, 0.788, 0.659);
const vec3 F_CORAL = vec3(1.0, 0.549, 0.478);
const vec3 F_GOLD = vec3(1.0, 0.824, 0.478);
const vec3 F_BLUSH = vec3(1.0, 0.89, 0.87);
const vec3 F_HAZE = vec3(0.99, 0.94, 0.93);
vec3 fajarSky(vec3 d) {
	vec3 s = normalize(uSunDir);
	float e = d.y;
	float cosSun = dot(d, s);
	float az = dot(normalize(d.xz + vec2(1e-4)), normalize(s.xz + vec2(1e-4))) * 0.5 + 0.5;
	float toward = smoothstep(0.2, 1.0, az);
	vec3 horizonAway = mix(F_BLUSH, F_LAV, 0.22);
	vec3 horizonSun = mix(F_PEACH, F_GOLD, 0.25 + 0.4 * uWarm);
	vec3 horizon = mix(horizonAway, horizonSun, toward);
	float h = max(e, 0.0);
	vec3 col = mix(horizon, F_SKY, smoothstep(0.01, 0.3, h + (1.0 - toward) * 0.03));
	col = mix(col, F_ZENITH, smoothstep(0.3, 1.0, h));
	col = mix(col, F_CORAL, pow(toward, 6.0) * exp(-h * 16.0) * (0.3 - 0.1 * uWarm));
	float below = smoothstep(0.0, -0.2, e);
	col = mix(col, mix(horizon, F_HAZE, 0.6), below);
	col = mix(col, col * vec3(1.05, 0.96, 0.82) + F_GOLD * 0.08, uWarm * 0.55 * (1.0 - smoothstep(0.1, 0.8, h)));
	float glow = max(cosSun, 0.0);
	col += F_GOLD * pow(glow, 5.0) * (0.2 + 0.32 * uWarm);
	col += vec3(1.0, 0.9, 0.72) * pow(glow, 42.0) * (0.42 + 0.35 * uWarm);
	return col;
}
`;

const DOME_VERTEX = /* glsl */ `
varying vec3 vDir;
void main() {
	vDir = position;
	vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	gl_Position = p.xyww;
}
`;

const DOME_FRAGMENT =
	SKY_GLSL +
	/* glsl */ `
uniform float uEnv;
varying vec3 vDir;
void main() {
	vec3 d = normalize(vDir);
	vec3 s = normalize(uSunDir);
	float cosSun = dot(d, s);
	vec3 col = fajarSky(d);
	if (uEnv > 0.5) {
		// Environment capture: a bright cloud floor below and a strong sun lobe.
		col = mix(col, vec3(0.99, 0.94, 0.94), smoothstep(0.02, -0.25, d.y));
		col += vec3(1.0, 0.85, 0.62) * pow(max(cosSun, 0.0), 120.0) * 3.0;
		gl_FragColor = vec4(col, 1.0);
		return;
	}
	if (d.y > 0.0) {
		vec2 p = d.xz / (d.y + 0.12);
		float n = fajarFbm(vec2(p.x * 0.5 + uTime * 0.004, p.y * 1.7));
		float wisps = smoothstep(0.52, 0.82, n) * smoothstep(0.02, 0.15, d.y) * (1.0 - smoothstep(0.45, 0.9, d.y));
		vec3 wc = mix(vec3(1.0, 0.85, 0.8), vec3(1.0, 0.97, 0.95), smoothstep(0.0, 0.45, d.y));
		wc += F_GOLD * pow(max(cosSun, 0.0), 6.0) * 0.45;
		col = mix(col, wc, wisps * 0.55);
	}
	vec3 t1 = normalize(cross(s, vec3(0.0, 1.0, 0.0)));
	vec3 t2 = cross(t1, s);
	vec3 q = d - s * cosSun;
	float ang = atan(dot(q, t2), dot(q, t1));
	float rays = pow(0.5 + 0.5 * sin(ang * 11.0 + uTime * 0.05), 3.0) * (0.55 + 0.45 * sin(ang * 5.0 - uTime * 0.035 + 1.7));
	float rayMask = pow(max(cosSun, 0.0), 12.0) * smoothstep(-0.02, 0.05, d.y) * (1.0 - pow(max(cosSun, 0.0), 2000.0));
	col += F_GOLD * rays * rayMask * (0.16 + 0.14 * uWarm);
	float disc = smoothstep(0.99895, 0.9993, cosSun);
	col = mix(col, vec3(1.0, 0.98, 0.9), disc);
	col += vec3(1.0, 0.9, 0.7) * pow(max(cosSun, 0.0), 700.0) * 0.5;
	col += (fajarHash(gl_FragCoord.xy) - 0.5) / 255.0;
	gl_FragColor = vec4(col, 1.0);
}
`;

const FLOOR_VERTEX = /* glsl */ `
varying vec3 vWorld;
void main() {
	vec4 world = modelMatrix * vec4(position, 1.0);
	vWorld = world.xyz;
	gl_Position = projectionMatrix * viewMatrix * world;
}
`;

const FLOOR_FRAGMENT =
	SKY_GLSL +
	/* glsl */ `
uniform float uFogDist;
varying vec3 vWorld;
void main() {
	vec2 p = vWorld.xz * 0.028;
	float n = fajarFbm(p + vec2(uTime * 0.003, 0.0));
	float m = fajarFbm(p * 3.3 + vec2(7.0, 1.0));
	float height = n * 0.72 + m * 0.28;
	float lit = smoothstep(0.32, 0.78, height);
	vec3 s = normalize(uSunDir);
	vec3 shade = mix(vec3(0.83, 0.79, 0.93), vec3(1.0, 0.96, 0.94), lit);
	shade += vec3(1.0, 0.8, 0.55) * pow(lit, 3.0) * 0.08;
	vec3 ray = vWorld - cameraPosition;
	float dist = length(ray);
	vec3 dir = ray / max(dist, 1e-4);
	float back = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(s.x, 0.0, s.z))), 0.0), 4.0);
	shade += vec3(1.0, 0.82, 0.6) * back * lit * 0.12;
	float fog = 1.0 - exp(-pow(dist / (uFogDist * 1.25), 1.25));
	vec3 col = mix(shade, fajarSky(dir), fog);
	gl_FragColor = vec4(col, 1.0);
}
`;

const FOG_APPLY = /* glsl */ `
{
	vec3 fajarRay = vFajarWorld - cameraPosition;
	float fajarDist = length(fajarRay);
	float fajarFog = 1.0 - exp(-pow(fajarDist / uFogDist, 1.5));
	gl_FragColor.rgb = mix(gl_FragColor.rgb, fajarSky(fajarRay / max(fajarDist, 1e-4)), fajarFog);
}
`;

export function createSkyDome(shared: SharedUniforms, env = false) {
	const material = new ShaderMaterial({
		side: BackSide,
		depthWrite: false,
		uniforms: { ...shared, uEnv: { value: env ? 1 : 0 } },
		vertexShader: DOME_VERTEX,
		fragmentShader: DOME_FRAGMENT
	});
	const geometry = new SphereGeometry(env ? 40 : 600, 48, 24);
	const mesh = new Mesh(geometry, material);
	mesh.renderOrder = -10;
	mesh.frustumCulled = false;
	return mesh;
}

/** Scene used once to bake a sunrise environment map for the balloons. */
export function createEnvironmentScene(shared: SharedUniforms) {
	const scene = new Scene();
	const dome = createSkyDome(shared, true);
	scene.add(dome);
	return {
		scene,
		dispose() {
			dome.geometry.dispose();
			(dome.material as Material).dispose();
		}
	};
}

export function createCloudFloor(shared: SharedUniforms, y: number) {
	const material = new ShaderMaterial({
		uniforms: shared,
		vertexShader: FLOOR_VERTEX,
		fragmentShader: FLOOR_FRAGMENT
	});
	const geometry = new PlaneGeometry(2600, 2600, 1, 1);
	geometry.rotateX(-Math.PI / 2);
	const mesh = new Mesh(geometry, material);
	mesh.position.y = y;
	mesh.frustumCulled = false;
	mesh.renderOrder = -9;
	return mesh;
}

export type FabricUniforms = {
	uFlare: { value: number };
	uGlow: { value: number };
	uSunView: { value: Vector3 };
};

/**
 * Adds the dawn-haze fog (and optionally sun-through-fabric translucency plus the burner glow)
 * to a built-in lit material.
 */
export function patchMaterial(material: Material, shared: SharedUniforms, fabric?: FabricUniforms) {
	material.onBeforeCompile = (shader: WebGLProgramParametersWithUniforms) => {
		shader.uniforms.uSunDir = shared.uSunDir;
		shader.uniforms.uWarm = shared.uWarm;
		shader.uniforms.uTime = shared.uTime;
		shader.uniforms.uFogDist = shared.uFogDist;
		if (fabric) {
			shader.uniforms.uFlare = fabric.uFlare;
			shader.uniforms.uGlow = fabric.uGlow;
			shader.uniforms.uSunView = fabric.uSunView;
		}
		shader.vertexShader = shader.vertexShader
			.replace(
				'#include <common>',
				`#include <common>
varying vec3 vFajarWorld;
${fabric ? 'attribute float fabric;\nvarying float vFabric;\nvarying float vLocalY;' : ''}`
			)
			.replace(
				'#include <begin_vertex>',
				`#include <begin_vertex>
${fabric ? 'vFabric = fabric;\nvLocalY = position.y;' : ''}`
			)
			.replace(
				'#include <worldpos_vertex>',
				`#include <worldpos_vertex>
vec4 fajarWorld = vec4(transformed, 1.0);
#ifdef USE_INSTANCING
	fajarWorld = instanceMatrix * fajarWorld;
#endif
vFajarWorld = (modelMatrix * fajarWorld).xyz;`
			);
		shader.fragmentShader = shader.fragmentShader
			.replace(
				'#include <common>',
				`#include <common>
${SKY_GLSL}
uniform float uFogDist;
varying vec3 vFajarWorld;
${fabric ? 'uniform float uFlare;\nuniform float uGlow;\nuniform vec3 uSunView;\nvarying float vFabric;\nvarying float vLocalY;' : ''}`
			)
			.replace('#include <fog_fragment>', FOG_APPLY);
		if (fabric) {
			shader.fragmentShader = shader.fragmentShader.replace(
				'#include <emissivemap_fragment>',
				`#include <emissivemap_fragment>
float fajarBack = pow(max(dot(normalize(-vViewPosition), uSunView), 0.0), 3.0);
totalEmissiveRadiance += diffuseColor.rgb * vFabric * (0.08 + uGlow * fajarBack * 0.8);
totalEmissiveRadiance += vec3(1.0, 0.52, 0.2) * vFabric * uFlare * smoothstep(1.55, 0.05, vLocalY) * 1.5;`
			);
		}
	};
	material.customProgramCacheKey = () => (fabric ? 'fajar-fabric' : 'fajar-lit');
}
