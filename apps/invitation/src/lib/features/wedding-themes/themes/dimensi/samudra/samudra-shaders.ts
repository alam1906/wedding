// GLSL for the Samudra underwater world. Colours are computed in linear space and finished
// with three's tone-mapping + colour-space chunks so they sit with the physical materials.

const OUTPUT = /* glsl */ `
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
`;

/** Shared fragment helpers: noise, caustics, light absorption with depth, fog. */
export const SEA_COMMON = /* glsl */ `
	uniform float uTime;
	uniform vec3 uFogColor;
	uniform float uFogDensity;
	uniform vec3 uSunDir;
	uniform float uCaustic;
	#define SURFACE_Y 14.0

	float seaHash(vec2 p) {
		p = fract(p * vec2(123.34, 456.21));
		p += dot(p, p + 45.32);
		return fract(p.x * p.y);
	}
	float seaNoise(vec2 p) {
		vec2 i = floor(p);
		vec2 f = fract(p);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(seaHash(i), seaHash(i + vec2(1.0, 0.0)), f.x),
			mix(seaHash(i + vec2(0.0, 1.0)), seaHash(i + vec2(1.0, 1.0)), f.x),
			f.y
		);
	}
	// Iterated-domain caustic network (after joltz0r's "water turbulence").
	float caustics(vec2 uv, float t) {
		vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
		vec2 i = p;
		float c = 1.0;
		float inten = 0.005;
		for (int n = 0; n < 4; n++) {
			float tt = t * (1.0 - (3.5 / float(n + 1)));
			i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
			c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
		}
		c /= 4.0;
		c = 1.17 - pow(c, 1.4);
		return clamp(pow(abs(c), 8.0), 0.0, 1.4);
	}
	float causticsAt(vec3 wp) {
		vec2 warp = vec2(seaNoise(wp.xz * 0.09), seaNoise(wp.xz * 0.09 + 17.0));
		return caustics(wp.xz * 0.17 + warp * 0.32, uTime * 0.5 + 23.0);
	}
	vec3 waterTransmit(float y) {
		float depth = max(0.0, SURFACE_Y - y);
		return exp(-depth * vec3(0.036, 0.017, 0.011));
	}
	vec3 seaLight(vec3 albedo, vec3 n, vec3 wp, float causticAmount) {
		vec3 trans = waterTransmit(wp.y);
		float up = n.y * 0.5 + 0.5;
		vec3 ambient = mix(vec3(0.03, 0.085, 0.11), vec3(0.3, 0.56, 0.58), up) * (0.32 + 0.68 * trans.g);
		float sun = max(dot(n, uSunDir), 0.0);
		float c = 0.0;
		if (causticAmount > 0.0) c = causticsAt(wp) * smoothstep(-0.1, 0.85, n.y) * causticAmount * uCaustic;
		vec3 direct = vec3(1.0, 0.96, 0.86) * (sun * 0.78 + c * 2.1) * trans;
		return albedo * (ambient + direct);
	}
	float seaFogFactor(float depth) {
		return 1.0 - exp(-uFogDensity * uFogDensity * depth * depth);
	}
	vec3 seaFog(vec3 color, float depth) {
		return mix(color, uFogColor, seaFogFactor(depth));
	}
`;

/** Generic lit vertex shader: instancing, vertex/instance colours and a gentle current sway. */
export const LIT_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform float uSway;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying vec3 vTint;
	varying float vFogDepth;
	varying float vHeight;
	void main() {
		vec4 local = vec4(position, 1.0);
		vec3 n = normal;
		#ifdef USE_INSTANCING
			local = instanceMatrix * local;
			n = mat3(instanceMatrix) * n;
		#endif
		vec4 world = modelMatrix * local;
		float h = max(position.y, 0.0);
		float sway = uSway * h * h;
		world.x += sin(uTime * 0.9 + world.z * 0.35 + world.x * 0.2) * sway;
		world.z += cos(uTime * 0.7 + world.x * 0.3) * sway * 0.6;
		vWorld = world.xyz;
		vNormalW = normalize(mat3(modelMatrix) * n);
		vTint = vec3(1.0);
		#ifdef USE_COLOR
			vTint *= color;
		#endif
		#ifdef USE_INSTANCING_COLOR
			vTint *= instanceColor;
		#endif
		vHeight = position.y;
		vec4 mv = viewMatrix * world;
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const LIT_FRAGMENT = /* glsl */ `
	${SEA_COMMON}
	uniform vec3 uColor;
	uniform vec3 uEmissive;
	uniform float uCausticAmount;
	uniform float uRim;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying vec3 vTint;
	varying float vFogDepth;
	varying float vHeight;
	void main() {
		vec3 n = normalize(vNormalW);
		if (!gl_FrontFacing) n = -n;
		vec3 albedo = uColor * vTint;
		vec3 color = seaLight(albedo, n, vWorld, uCausticAmount);
		vec3 v = normalize(cameraPosition - vWorld);
		float rim = pow(1.0 - max(dot(n, v), 0.0), 3.0);
		color += rim * uRim * (uFogColor * 0.7 + albedo * 0.25);
		color += uEmissive * vTint;
		gl_FragColor = vec4(seaFog(color, vFogDepth), 1.0);
		${OUTPUT}
	}
`;

export const FLOOR_VERTEX = /* glsl */ `
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vFogDepth;
	void main() {
		vec4 world = modelMatrix * vec4(position, 1.0);
		vWorld = world.xyz;
		vNormalW = normalize(mat3(modelMatrix) * normal);
		vec4 mv = viewMatrix * world;
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const FLOOR_FRAGMENT = /* glsl */ `
	${SEA_COMMON}
	uniform sampler2D uWriteA;
	uniform vec4 uRectA;
	uniform sampler2D uWriteB;
	uniform vec4 uRectB;
	uniform vec4 uBlobA;
	uniform vec4 uBlobB;
	uniform vec3 uSand;
	uniform vec3 uSandDark;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vFogDepth;

	vec2 writing(sampler2D map, vec4 rect, vec2 p) {
		vec2 uv = (p - rect.xy) / rect.zw + 0.5;
		if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec2(0.0);
		vec2 st = vec2(uv.x, 1.0 - uv.y);
		float groove = texture2D(map, st).r;
		float lit = texture2D(map, st + vec2(-0.004, 0.012)).r;
		return vec2(groove, lit - groove);
	}
	float blob(vec4 b, vec2 p) {
		float d = length((p - b.xy) / b.zw);
		return mix(0.5, 1.0, smoothstep(0.3, 1.0, d));
	}
	void main() {
		vec2 p = vWorld.xz;
		float warp = seaNoise(p * 0.32) * 3.2;
		vec2 k1 = vec2(0.55, 0.83) * 5.4;
		vec2 k2 = vec2(-0.72, 0.69) * 9.1;
		float r1 = sin(dot(p, k1) + warp);
		float r2 = sin(dot(p, k2) + warp * 1.7);
		vec2 grad = k1 * cos(dot(p, k1) + warp) * 0.016 + k2 * cos(dot(p, k2) + warp * 1.7) * 0.006;
		vec3 n = normalize(vNormalW + vec3(grad.x, 0.0, grad.y));
		float grain = seaHash(floor(p * 38.0));
		float blotch = seaNoise(p * 0.18);
		vec3 albedo = mix(uSandDark, uSand, 0.55 + 0.2 * r1 + 0.08 * r2 + 0.12 * grain + 0.2 * (blotch - 0.5));
		vec2 wa = writing(uWriteA, uRectA, p);
		vec2 wb = writing(uWriteB, uRectB, p);
		float groove = max(wa.x, wb.x);
		float ridge = wa.y + wb.y;
		albedo *= 1.0 - groove * 0.42;
		albedo += max(ridge, 0.0) * 0.38 * uSand - max(-ridge, 0.0) * 0.2 * uSand;
		albedo *= blob(uBlobA, p) * blob(uBlobB, p);
		vec3 color = seaLight(albedo, n, vWorld, 1.0);
		gl_FragColor = vec4(seaFog(color, vFogDepth), 1.0);
		${OUTPUT}
	}
`;

export const SKY_VERTEX = /* glsl */ `
	varying vec3 vDir;
	void main() {
		vDir = position;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

export const SKY_FRAGMENT = /* glsl */ `
	uniform float uTime;
	uniform vec3 uTop;
	uniform vec3 uHorizon;
	uniform vec3 uBottom;
	uniform vec3 uSunDir;
	uniform float uSunGlow;
	varying vec3 vDir;
	float skyHash(float n) { return fract(sin(n) * 43758.5453); }
	float skyNoise(float x) {
		float i = floor(x);
		float f = fract(x);
		f = f * f * (3.0 - 2.0 * f);
		return mix(skyHash(i), skyHash(i + 1.0), f);
	}
	void main() {
		vec3 d = normalize(vDir);
		float h = d.y;
		vec3 color = mix(uBottom, uHorizon, smoothstep(-0.8, 0.02, h));
		color = mix(color, uTop, smoothstep(0.05, 0.95, h));
		float s = max(dot(d, uSunDir), 0.0);
		color += uTop * (pow(s, 5.0) * 0.32 + pow(s, 48.0) * 0.7) * uSunGlow;
		vec3 q = normalize(d - uSunDir * dot(d, uSunDir) + vec3(1e-4));
		float angle = atan(q.x, q.z) * 1.6;
		float streak = skyNoise(angle * 7.0 + uTime * 0.05) * skyNoise(angle * 17.0 - uTime * 0.07 + 4.0);
		color += uTop * streak * smoothstep(-0.05, 0.6, h) * 0.22 * uSunGlow;
		gl_FragColor = vec4(color, 1.0);
		${OUTPUT}
	}
`;

/** The water surface seen from below: Snell's window with shimmering refraction. */
export const SURFACE_FRAGMENT = /* glsl */ `
	${SEA_COMMON}
	uniform vec3 uTop;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vFogDepth;
	void main() {
		vec3 v = normalize(vWorld - cameraPosition);
		vec2 p = vWorld.xz;
		float t = uTime;
		vec2 g = vec2(0.8, 0.3) * cos(dot(p, vec2(0.8, 0.3)) * 0.9 + t * 0.9);
		g += vec2(-0.4, 0.9) * cos(dot(p, vec2(-0.4, 0.9)) * 1.4 + t * 1.15) * 0.7;
		g += vec2(0.6, -0.7) * cos(dot(p, vec2(0.6, -0.7)) * 2.3 + t * 1.7) * 0.4;
		vec3 n = normalize(vec3(g.x * 0.14, 1.0, g.y * 0.14));
		float cosT = clamp(dot(v, n), 0.0, 1.0);
		float window = smoothstep(0.6, 0.74, cosT);
		float c = caustics(p * 0.06 + g * 0.05, t * 0.55 + 7.0);
		vec3 sky = mix(uTop * 1.5, vec3(1.25, 1.22, 1.12), pow(cosT, 5.0));
		sky += vec3(0.9, 1.0, 0.96) * c * 0.55;
		vec3 reflected = uFogColor * 0.95 + uTop * 0.18 * c;
		vec3 color = mix(reflected, sky, window);
		gl_FragColor = vec4(seaFog(color, vFogDepth * 0.62), 1.0);
		${OUTPUT}
	}
`;

/** Axis-aligned billboard light shafts (instanced), additive. */
export const RAY_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform vec3 uRayDir;
	attribute vec3 aTop;
	attribute vec4 aShape;
	varying vec2 vUv;
	varying float vSeed;
	varying float vFade;
	varying float vFogDepth;
	void main() {
		float seed = aShape.z;
		vec3 top = aTop + vec3(sin(uTime * 0.13 + seed * 6.28) * 0.7, 0.0, cos(uTime * 0.11 + seed * 4.0) * 0.45);
		vec3 axis = uRayDir;
		float along = 0.5 - position.y;
		vec3 mid = top + axis * aShape.y * 0.5;
		vec3 toCam = cameraPosition - mid;
		vec3 side = normalize(cross(axis, normalize(toCam)));
		float widen = mix(0.65, 1.7, along);
		vec3 wp = top + axis * along * aShape.y + side * position.x * aShape.x * widen;
		vec3 rel = cameraPosition - top;
		float distAxis = length(rel - axis * dot(rel, axis));
		float facing = abs(dot(normalize(toCam), axis));
		vFade = (1.0 - facing * facing) * smoothstep(1.2, 4.5, distAxis) * aShape.w;
		vUv = vec2(position.x + 0.5, along);
		vSeed = seed;
		vec4 mv = viewMatrix * vec4(wp, 1.0);
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const RAY_FRAGMENT = /* glsl */ `
	uniform float uTime;
	uniform float uIntensity;
	uniform vec3 uRayColor;
	uniform float uFogDensity;
	varying vec2 vUv;
	varying float vSeed;
	varying float vFade;
	varying float vFogDepth;
	void main() {
		float edge = 1.0 - abs(vUv.x * 2.0 - 1.0);
		edge = edge * edge * (3.0 - 2.0 * edge);
		float len = smoothstep(0.0, 0.14, vUv.y) * pow(1.0 - vUv.y, 1.4);
		float streak = 0.62 + 0.38 * sin(vUv.x * 13.0 + vSeed * 21.0 + uTime * 0.35);
		float flicker = 0.6 + 0.4 * sin(uTime * (0.45 + vSeed * 0.5) + vSeed * 31.0) * sin(uTime * 0.23 + vSeed * 12.0);
		float fog = exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth * 0.35);
		float a = edge * len * streak * flicker * vFade * uIntensity * fog;
		gl_FragColor = vec4(uRayColor * a, 1.0);
		${OUTPUT}
	}
`;

/** Marine snow that always surrounds the camera (wrapped in a box), plus deep bioluminescence. */
export const SNOW_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform vec3 uBox;
	uniform float uSize;
	uniform float uScale;
	uniform float uGlow;
	attribute float aSeed;
	varying float vAlpha;
	varying float vGlow;
	void main() {
		vec3 p = position + vec3(
			sin(uTime * 0.21 + aSeed * 31.0) * 0.45,
			-uTime * (0.04 + aSeed * 0.07),
			cos(uTime * 0.17 + aSeed * 19.0) * 0.45
		);
		vec3 rel = mod(p - cameraPosition + uBox * 0.5, uBox) - uBox * 0.5;
		vec3 wp = cameraPosition + rel;
		vec4 mv = viewMatrix * vec4(wp, 1.0);
		float dist = -mv.z;
		vec3 q = abs(rel) / uBox;
		float edge = 1.0 - smoothstep(0.36, 0.5, max(max(q.x, q.y), q.z));
		float glow = step(0.86, aSeed) * uGlow;
		float twinkle = 0.5 + 0.5 * sin(uTime * (1.2 + aSeed * 2.0) + aSeed * 40.0);
		vGlow = glow * twinkle;
		vAlpha = edge * smoothstep(0.4, 1.6, dist);
		float size = uSize * (0.45 + aSeed * 0.9) * (1.0 + vGlow * 1.6);
		gl_PointSize = clamp(size * uScale / max(dist, 0.1), 1.0, 26.0);
		gl_Position = projectionMatrix * mv;
	}
`;

export const SNOW_FRAGMENT = /* glsl */ `
	uniform vec3 uSnowColor;
	uniform vec3 uGlowColor;
	uniform float uOpacity;
	varying float vAlpha;
	varying float vGlow;
	void main() {
		float d = length(gl_PointCoord - 0.5);
		float core = smoothstep(0.5, 0.0, d);
		float a = pow(core, 2.2) * vAlpha * uOpacity * (0.55 + vGlow * 1.4);
		if (a < 0.004) discard;
		vec3 color = mix(uSnowColor, uGlowColor * 1.6, clamp(vGlow, 0.0, 1.0));
		gl_FragColor = vec4(color * a, 1.0);
		${OUTPUT}
	}
`;

/** Rising bubbles as camera-facing instanced quads. BURST variant powers the opening. */
export const BUBBLE_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform float uBurstTime;
	uniform float uSizeScale;
	attribute vec3 aOrigin;
	attribute vec4 aParams;
	attribute vec3 aDrift;
	varying vec2 vUv;
	varying float vAlpha;
	void main() {
		float k;
		vec3 wp = aOrigin;
		float size;
		#ifdef BURST
			float age = uBurstTime - aParams.x;
			k = clamp(age / 3.6, 0.0, 1.0);
			float alive = step(0.0, age) * step(age, 3.6);
			vec3 spread = aDrift * (1.0 - exp(-age * 2.4));
			wp += spread + vec3(0.0, age * aParams.y + age * age * 0.9, 0.0);
			wp.x += sin(age * 4.0 + aParams.x * 30.0) * 0.06;
			size = aParams.z * (0.8 + 0.6 * k) * alive;
			vAlpha = smoothstep(0.0, 0.05, k) * (1.0 - smoothstep(0.7, 1.0, k)) * alive;
		#else
			float life = aParams.w / aParams.y;
			float age = mod(uTime + aParams.x * life, life);
			k = age / life;
			wp.y += age * aParams.y;
			wp.x += sin(age * 3.1 + aParams.x * 20.0) * 0.09 * (0.4 + k) + aDrift.x * k;
			wp.z += cos(age * 2.6 + aParams.x * 13.0) * 0.09 * (0.4 + k) + aDrift.z * k;
			size = aParams.z * (0.7 + 0.5 * k);
			vAlpha = smoothstep(0.0, 0.08, k) * (1.0 - smoothstep(0.8, 1.0, k));
		#endif
		vec4 mv = viewMatrix * vec4(wp, 1.0);
		mv.xy += position.xy * size * uSizeScale;
		vAlpha *= smoothstep(0.35, 1.1, -mv.z);
		vUv = position.xy + 0.5;
		gl_Position = projectionMatrix * mv;
	}
`;

export const BUBBLE_FRAGMENT = /* glsl */ `
	uniform vec3 uTint;
	uniform float uOpacity;
	varying vec2 vUv;
	varying float vAlpha;
	void main() {
		vec2 c = vUv * 2.0 - 1.0;
		float r = length(c);
		if (r > 1.0 || vAlpha < 0.003) discard;
		float rim = smoothstep(0.6, 0.93, r) * (1.0 - smoothstep(0.93, 1.0, r));
		float hl = smoothstep(0.34, 0.0, length(c - vec2(-0.36, 0.4)));
		float low = smoothstep(0.5, 0.0, length(c - vec2(0.3, -0.45))) * 0.3;
		float a = (rim * 0.9 + hl + low + 0.06) * vAlpha * uOpacity;
		vec3 color = mix(uTint, vec3(1.0), hl);
		gl_FragColor = vec4(color * a, 1.0);
		${OUTPUT}
	}
`;

/** Swaying sea grass and kelp blades (instanced, double sided, translucent tips). */
export const GRASS_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform vec3 uCurrent;
	attribute vec3 aBase;
	attribute vec4 aBlade;
	attribute vec3 aColor;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vFogDepth;
	varying float vT;
	varying float vEdge;
	varying vec3 vTint;
	void main() {
		float t = position.y;
		float h = aBlade.x;
		float w = aBlade.y * (1.0 - pow(t, 1.7) * 0.86);
		float c = cos(aBlade.z);
		float s = sin(aBlade.z);
		vec3 sideDir = vec3(c, 0.0, s);
		vec3 faceN = vec3(-s, 0.0, c);
		float phase = aBlade.w * 6.2831;
		float sway = sin(uTime * 1.05 + phase + aBase.x * 0.35 + aBase.z * 0.22) * 0.5
			+ sin(uTime * 2.2 + phase * 1.7) * 0.12;
		vec3 bend = (uCurrent * 0.5 + faceN * sway * 0.55 + sideDir * sway * 0.22) * t * t * min(h, 2.2) * 0.5;
		vec3 wp = aBase + sideDir * position.x * w + vec3(0.0, t * h, 0.0) + bend;
		wp.y -= length(bend) * 0.35 * t;
		vWorld = wp;
		vNormalW = normalize(faceN + vec3(0.0, 0.25, 0.0));
		vT = t;
		vEdge = position.x * 2.0;
		vTint = aColor;
		vec4 mv = viewMatrix * vec4(wp, 1.0);
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const GRASS_FRAGMENT = /* glsl */ `
	${SEA_COMMON}
	uniform vec3 uBase;
	uniform vec3 uTip;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vFogDepth;
	varying float vT;
	varying float vEdge;
	varying vec3 vTint;
	void main() {
		vec3 v = normalize(cameraPosition - vWorld);
		vec3 n = normalize(vNormalW);
		if (dot(n, v) < 0.0) n = -n;
		vec3 albedo = mix(uBase, uTip, smoothstep(0.0, 1.0, vT)) * vTint;
		albedo *= 1.0 - vEdge * vEdge * 0.25;
		vec3 color = seaLight(albedo, n, vWorld, 0.35);
		float back = pow(max(dot(-v, uSunDir), 0.0), 3.0) + 0.35 * max(-dot(v, vec3(0.0, -1.0, 0.0)), 0.0);
		color += uTip * vTint * back * vT * 0.35 * waterTransmit(vWorld.y);
		gl_FragColor = vec4(seaFog(color, vFogDepth), 1.0);
		${OUTPUT}
	}
`;

/** Jellyfish bell: pulsing lathe with glowing rim and radial canals (additive). */
export const BELL_VERTEX = /* glsl */ `
	uniform float uTime;
	attribute float aPhase;
	varying vec3 vNormalW;
	varying vec3 vView;
	varying float vT;
	varying float vAround;
	varying float vFogDepth;
	varying vec3 vTint;
	void main() {
		float t = uv.y;
		float pulse = 0.5 + 0.5 * sin(uTime * 1.55 + aPhase * 6.2831);
		float contract = pulse * pulse;
		vec3 p = position;
		p.xz *= 1.0 - 0.2 * contract * smoothstep(0.15, 1.0, t);
		p.y *= 1.0 + 0.13 * contract;
		p.y += sin(uv.x * 6.2831 * 8.0 + uTime * 2.0 + aPhase * 9.0) * 0.018 * t * t;
		vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
		vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
		vView = cameraPosition - world.xyz;
		vT = t;
		vAround = uv.x;
		vTint = vec3(1.0);
		#ifdef USE_INSTANCING_COLOR
			vTint = instanceColor;
		#endif
		vec4 mv = viewMatrix * world;
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const BELL_FRAGMENT = /* glsl */ `
	uniform float uGlow;
	uniform float uFogDensity;
	varying vec3 vNormalW;
	varying vec3 vView;
	varying float vT;
	varying float vAround;
	varying float vFogDepth;
	varying vec3 vTint;
	void main() {
		vec3 n = normalize(vNormalW);
		vec3 v = normalize(vView);
		float ndv = abs(dot(n, v));
		float rim = pow(1.0 - ndv, 2.0);
		float canals = pow(abs(sin(vAround * 3.14159 * 8.0)), 14.0) * 0.45 * (1.0 - vT);
		float margin = smoothstep(0.8, 1.0, vT) * 0.7;
		float core = smoothstep(0.55, 0.0, vT) * 0.12;
		float glow = rim * 0.8 + canals + margin + core + 0.025;
		float fog = exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth * 0.6) * smoothstep(0.8, 3.0, vFogDepth);
		vec3 color = vTint * glow * uGlow * fog;
		gl_FragColor = vec4(color, 1.0);
		${OUTPUT}
	}
`;

/** Jellyfish tentacles: screen-aligned ribbons that trail and wave (additive). */
export const TENTACLE_VERTEX = /* glsl */ `
	uniform float uTime;
	attribute vec3 aRoot;
	attribute vec4 aInfo;
	attribute float aPhase;
	varying float vT;
	varying float vSide;
	varying float vKind;
	varying float vFogDepth;
	varying vec3 vTint;
	vec3 spine(float t) {
		float seed = aInfo.z;
		float kind = aInfo.w;
		float len = mix(1.7, 0.95, kind) * (0.7 + 0.6 * fract(seed * 7.13));
		float pulse = 0.5 + 0.5 * sin(uTime * 1.55 + aPhase * 6.2831);
		vec3 root = aRoot;
		root.xz *= 1.0 - 0.2 * pulse * pulse * (1.0 - kind);
		float w = uTime * 1.3 + seed * 12.0 + aPhase * 6.2831;
		vec3 p = root + vec3(0.0, -t * len, 0.0);
		p.x += sin(w - t * 5.0) * 0.13 * t + sin(w * 0.7 - t * 9.0) * 0.04 * t;
		p.z += cos(w * 0.9 - t * 4.0) * 0.13 * t;
		p.xz += normalize(root.xz + vec2(1e-4)) * t * 0.1 * (1.0 - kind);
		p.y += pulse * 0.06 * t;
		return p;
	}
	void main() {
		float t = aInfo.x;
		vec3 a = spine(t);
		vec3 b = spine(min(t + 0.04, 1.0));
		if (t > 0.95) b = a + (a - spine(t - 0.04));
		mat4 m = modelViewMatrix * instanceMatrix;
		vec4 ma = m * vec4(a, 1.0);
		vec4 mb = m * vec4(b, 1.0);
		vec2 dir = normalize(mb.xy - ma.xy + vec2(1e-5, 0.0));
		vec2 side = vec2(-dir.y, dir.x);
		float scale = length(instanceMatrix[0].xyz);
		float width = mix(0.012, 0.045, aInfo.w) * (1.0 - t * 0.65) * scale;
		ma.xy += side * aInfo.y * width;
		vT = t;
		vSide = aInfo.y;
		vKind = aInfo.w;
		vTint = vec3(1.0);
		#ifdef USE_INSTANCING_COLOR
			vTint = instanceColor;
		#endif
		vFogDepth = -ma.z;
		gl_Position = projectionMatrix * ma;
	}
`;

export const TENTACLE_FRAGMENT = /* glsl */ `
	uniform float uTime;
	uniform float uGlow;
	uniform float uFogDensity;
	varying float vT;
	varying float vSide;
	varying float vKind;
	varying float vFogDepth;
	varying vec3 vTint;
	void main() {
		float across = 1.0 - vSide * vSide;
		float fade = pow(1.0 - vT, 1.3);
		float beads = 0.75 + 0.25 * sin(vT * 46.0 - uTime * 2.0);
		float a = across * fade * beads * mix(0.55, 0.42, vKind);
		float fog = exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth * 0.6) * smoothstep(0.8, 3.0, vFogDepth);
		gl_FragColor = vec4(vTint * a * uGlow * fog, 1.0);
		${OUTPUT}
	}
`;

/** Schooling fish: body wiggle along the spine, counter-shading and silver sheen. */
export const FISH_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform float uSwim;
	attribute float aAlong;
	attribute float aPhase;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vLocalY;
	varying float vAlong;
	varying float vFogDepth;
	varying vec3 vTint;
	void main() {
		vec3 p = position;
		float w = uTime * (8.0 + uSwim * 6.0) + aPhase * 6.2831;
		p.z += sin(w - aAlong * 4.2) * 0.055 * aAlong * aAlong * (1.0 + uSwim * 0.8);
		vec4 world = modelMatrix * instanceMatrix * vec4(p, 1.0);
		vWorld = world.xyz;
		vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
		vLocalY = position.y;
		vAlong = aAlong;
		vTint = vec3(1.0);
		#ifdef USE_INSTANCING_COLOR
			vTint = instanceColor;
		#endif
		vec4 mv = viewMatrix * world;
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const FISH_FRAGMENT = /* glsl */ `
	${SEA_COMMON}
	uniform vec3 uBack;
	uniform vec3 uBelly;
	uniform vec3 uFin;
	varying vec3 vWorld;
	varying vec3 vNormalW;
	varying float vLocalY;
	varying float vAlong;
	varying float vFogDepth;
	varying vec3 vTint;
	void main() {
		vec3 n = normalize(vNormalW);
		if (!gl_FrontFacing) n = -n;
		vec3 v = normalize(cameraPosition - vWorld);
		vec3 albedo = mix(uBelly, uBack * vTint, smoothstep(-0.01, 0.035, vLocalY));
		albedo = mix(albedo, uFin, smoothstep(0.62, 0.8, vAlong));
		float stripe = smoothstep(0.012, 0.0, abs(vLocalY - 0.006)) * (1.0 - smoothstep(0.5, 0.62, vAlong));
		albedo = mix(albedo, uFin * 1.2, stripe * 0.7);
		vec3 color = seaLight(albedo, n, vWorld, 0.0);
		float spec = pow(max(dot(reflect(-v, n), uSunDir), 0.0), 18.0);
		float rim = pow(1.0 - max(dot(n, v), 0.0), 2.5);
		color += (spec * 0.9 + rim * 0.35) * vec3(0.85, 1.0, 0.98) * waterTransmit(vWorld.y);
		gl_FragColor = vec4(seaFog(color, vFogDepth), 1.0);
		${OUTPUT}
	}
`;

/** Translucent fluttering fins (seahorse dorsal fins). */
export const FIN_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform float uPhase;
	varying vec2 vUv;
	varying float vFogDepth;
	void main() {
		vec3 p = position;
		float reach = uv.x;
		p.z += sin(uTime * 15.0 + uPhase + p.y * 34.0) * 0.035 * reach;
		vUv = uv;
		vec4 mv = modelViewMatrix * vec4(p, 1.0);
		vFogDepth = -mv.z;
		gl_Position = projectionMatrix * mv;
	}
`;

export const FIN_FRAGMENT = /* glsl */ `
	uniform vec3 uColor;
	uniform float uFogDensity;
	uniform vec3 uFogColor;
	varying vec2 vUv;
	varying float vFogDepth;
	void main() {
		float rays = 0.55 + 0.45 * pow(abs(sin(vUv.y * 3.14159 * 9.0)), 6.0);
		float a = (0.25 + 0.5 * vUv.x) * rays * 0.85;
		float f = 1.0 - exp(-uFogDensity * uFogDensity * vFogDepth * vFogDepth);
		vec3 color = mix(uColor * (0.9 + 0.5 * vUv.x), uFogColor, f);
		gl_FragColor = vec4(color, a);
		${OUTPUT}
	}
`;

/** Gallery bubble shell: thin-film iridescent fresnel rim with highlights. */
export const SHELL_VERTEX = /* glsl */ `
	varying vec3 vNormalW;
	varying vec3 vView;
	varying vec3 vTint;
	void main() {
		vec4 world = modelMatrix * instanceMatrix * vec4(position, 1.0);
		vNormalW = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
		vView = cameraPosition - world.xyz;
		vTint = vec3(1.0);
		#ifdef USE_INSTANCING_COLOR
			vTint = instanceColor;
		#endif
		gl_Position = projectionMatrix * viewMatrix * world;
	}
`;

export const SHELL_FRAGMENT = /* glsl */ `
	uniform float uTime;
	uniform float uOpacity;
	uniform vec3 uRimColor;
	varying vec3 vNormalW;
	varying vec3 vView;
	varying vec3 vTint;
	void main() {
		vec3 n = normalize(vNormalW);
		vec3 v = normalize(vView);
		float ndv = clamp(dot(n, v), 0.0, 1.0);
		float fres = pow(1.0 - ndv, 2.6);
		vec3 film = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + fres * 1.3 + n.y * 0.22 + uTime * 0.04));
		vec3 color = mix(uRimColor, film, 0.6) * (fres * 1.1 + 0.03) * vTint;
		vec3 r = reflect(-v, n);
		float spec = pow(max(dot(r, normalize(vec3(-0.45, 0.8, 0.4))), 0.0), 70.0);
		float spec2 = pow(max(dot(r, normalize(vec3(0.5, -0.35, 0.6))), 0.0), 16.0) * 0.25;
		color += vec3(1.0) * (spec * 1.8 + spec2);
		gl_FragColor = vec4(color * uOpacity, 1.0);
		${OUTPUT}
	}
`;

/** Bioluminescent heart-shaped swirl (footer). */
export const HEART_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform float uSize;
	uniform float uScale;
	uniform float uRadius;
	attribute vec4 aHeart;
	attribute vec3 aColor;
	varying float vAlpha;
	varying vec3 vColor;
	vec2 heart(float s) {
		float a = s * 6.2831;
		float sa = sin(a);
		float x = 16.0 * sa * sa * sa;
		float y = 13.0 * cos(a) - 5.0 * cos(2.0 * a) - 2.0 * cos(3.0 * a) - cos(4.0 * a);
		return vec2(x, y + 2.0) / 17.0;
	}
	void main() {
		float seed = aHeart.w;
		float s = fract(aHeart.x + uTime * aHeart.z);
		float swirl = fract(seed * 3.7 + uTime * 0.04);
		float outline = step(seed, 0.6);
		float layer = mix(mix(1.3, 0.12, swirl), 1.0, outline);
		vec2 h = heart(s) * layer;
		float ang = uTime * 0.7 + seed * 40.0;
		h += vec2(cos(ang), sin(ang)) * aHeart.y * mix(0.16, 0.06, outline);
		float twist = (1.0 - layer) * 1.4 * (1.0 - outline);
		h = mat2(cos(twist), -sin(twist), sin(twist), cos(twist)) * h;
		vec3 local = vec3(h * uRadius, sin(seed * 50.0 + uTime * 0.5) * 0.3);
		vec4 mv = modelViewMatrix * vec4(local, 1.0);
		float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + seed * 2.5) + seed * 60.0);
		vAlpha = twinkle * mix(smoothstep(0.0, 0.2, swirl) * (1.0 - smoothstep(0.8, 1.0, swirl)), 1.0, outline);
		vColor = aColor;
		gl_PointSize = clamp(uSize * (0.5 + fract(seed * 13.0)) * uScale / max(-mv.z, 0.1), 1.0, 30.0);
		gl_Position = projectionMatrix * mv;
	}
`;

export const HEART_FRAGMENT = /* glsl */ `
	uniform float uLevel;
	varying float vAlpha;
	varying vec3 vColor;
	void main() {
		float d = length(gl_PointCoord - 0.5);
		float core = smoothstep(0.5, 0.0, d);
		float a = (pow(core, 3.0) * 1.2 + pow(core, 1.2) * 0.25) * vAlpha * uLevel;
		if (a < 0.004) discard;
		gl_FragColor = vec4(vColor * a, 1.0);
		${OUTPUT}
	}
`;
