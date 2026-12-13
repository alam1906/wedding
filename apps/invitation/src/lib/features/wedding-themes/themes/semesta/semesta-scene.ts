import {
	ACESFilmicToneMapping,
	AdditiveBlending,
	AmbientLight,
	BackSide,
	BufferAttribute,
	BufferGeometry,
	CanvasTexture,
	CatmullRomCurve3,
	Color,
	CylinderGeometry,
	DirectionalLight,
	DoubleSide,
	Euler,
	Group,
	InstancedMesh,
	LatheGeometry,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	Object3D,
	PMREMGenerator,
	PerspectiveCamera,
	PlaneGeometry,
	PointLight,
	Points,
	Raycaster,
	SRGBColorSpace,
	Scene,
	ShaderMaterial,
	Shape,
	ShapeGeometry,
	SphereGeometry,
	Sprite,
	SpriteMaterial,
	TextureLoader,
	TorusGeometry,
	Vector2,
	Vector3,
	WebGLRenderer
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SemestaStation } from './semesta-stations.js';

export type { SemestaStation };

type Triple = [number, number, number];

/**
 * One camera/ring composition per invitation section. `side` moves the rings
 * away from the text column on wide screens; `lift` is a fraction of the
 * visible half-height. Scroll position blends between neighbouring poses.
 */
type Pose = {
	cam: Triple;
	look: Triple;
	side: number;
	lift: number;
	split: number;
	scale: number;
	carousel: number;
	glow: number;
	fov: number;
};

const POSES: Record<SemestaStation, Pose> = {
	cover: {
		cam: [0, 0.35, 6.4],
		look: [0, 0.05, 0],
		side: 1,
		lift: 0.05,
		split: 0,
		scale: 0.8,
		carousel: 0,
		glow: 1,
		fov: 38
	},
	quote: {
		cam: [0, 2.8, 11],
		look: [0, 0.4, 0],
		side: 0,
		lift: 0.52,
		split: 0,
		scale: 0.72,
		carousel: 0,
		glow: 1.15,
		fov: 42
	},
	couple: {
		cam: [0, 0.5, 8.6],
		look: [0, 0, 0],
		side: 0,
		lift: 0.06,
		split: 1,
		scale: 0.9,
		carousel: 0,
		glow: 0.85,
		fov: 40
	},
	events: {
		cam: [-2.6, 1, 7.6],
		look: [0, 0, 0],
		side: 1,
		lift: 0,
		split: 0,
		scale: 0.95,
		carousel: 0,
		glow: 1,
		fov: 40
	},
	stories: {
		cam: [2.4, -0.8, 7.8],
		look: [0, 0.1, 0],
		side: -1,
		lift: 0,
		split: 0.3,
		scale: 0.85,
		carousel: 0,
		glow: 0.85,
		fov: 40
	},
	gallery: {
		cam: [0, 2.1, 10.4],
		look: [0, 0.15, 0],
		side: 0,
		lift: 0,
		split: 0,
		scale: 0.5,
		carousel: 1,
		glow: 0.7,
		fov: 42
	},
	rsvp: {
		cam: [-1.8, 1.5, 8.2],
		look: [0, 0, 0],
		side: 1,
		lift: 0,
		split: 0,
		scale: 0.95,
		carousel: 0,
		glow: 1,
		fov: 40
	},
	wishes: {
		cam: [2, 0.3, 8],
		look: [0, 0, 0],
		side: -1,
		lift: 0,
		split: 0.15,
		scale: 0.9,
		carousel: 0,
		glow: 0.9,
		fov: 40
	},
	gifts: {
		cam: [-1.2, -0.6, 7.4],
		look: [0, 0, 0],
		side: 1,
		lift: 0,
		split: 0,
		scale: 1,
		carousel: 0,
		glow: 1.05,
		fov: 40
	},
	footer: {
		cam: [0, 0.2, 6],
		look: [0, 0, 0],
		side: 0,
		lift: 0.44,
		split: 0,
		scale: 0.66,
		carousel: 0,
		glow: 1.35,
		fov: 38
	}
};

export type SemestaSceneOptions = {
	canvas: HTMLCanvasElement;
	photos: string[];
	reducedMotion: boolean;
	onPhotoSelect: (index: number) => void;
	onReady: () => void;
	onContextLost: () => void;
};

export type SemestaScene = {
	setStations: (stations: SemestaStation[]) => void;
	setProgress: (value: number) => void;
	/** Flies the camera through the gold ring; resolves once it lands in the content. */
	open: (onFlash: () => void) => Promise<void>;
	destroy: () => void;
};

const TAU = Math.PI * 2;
const RING_RADIUS = 1;
const RING_TUBE = 0.11;
// Ring B lies in a plane containing the X axis, so the two rings are genuinely linked.
const LINK_ANGLE = -1.12;
const BASE_TILT_X = 0.32;
const BASE_TILT_Z = 0.42;
const DIVE_SECONDS = 2.9;
const DIVE_FLASH = 0.78;
const DIVE_LAND = 0.9;
const MAX_CAROUSEL_PHOTOS = 8;

const STAR_VERTEX = /* glsl */ `
	uniform float uTime;
	uniform float uSize;
	uniform float uScale;
	attribute vec3 aColor;
	attribute float aSize;
	attribute float aPhase;
	varying vec3 vColor;
	varying float vTwinkle;
	void main() {
		vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
		gl_Position = projectionMatrix * mvPosition;
		float twinkle = 0.55 + 0.45 * sin(uTime * (0.8 + aPhase * 1.6) + aPhase * 6.2831);
		vTwinkle = twinkle;
		vColor = aColor;
		gl_PointSize = max(1.0, uSize * aSize * uScale * (0.75 + 0.25 * twinkle) / max(0.1, -mvPosition.z));
	}
`;

const STAR_FRAGMENT = /* glsl */ `
	uniform float uOpacity;
	varying vec3 vColor;
	varying float vTwinkle;
	void main() {
		float d = length(gl_PointCoord - 0.5);
		float core = smoothstep(0.5, 0.0, d);
		float glow = pow(core, 2.6);
		float alpha = glow * uOpacity * (0.45 + 0.55 * vTwinkle);
		if (alpha < 0.004) discard;
		gl_FragColor = vec4(vColor * (0.7 + glow * 0.9), alpha);
	}
`;

const NEBULA_VERTEX = /* glsl */ `
	varying vec3 vDirection;
	void main() {
		vDirection = position;
		gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
	}
`;

const NEBULA_FRAGMENT = /* glsl */ `
	uniform float uTime;
	varying vec3 vDirection;
	float hash(vec3 p) {
		p = fract(p * 0.3183099 + 0.1);
		p *= 17.0;
		return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
	}
	float noise(vec3 x) {
		vec3 i = floor(x);
		vec3 f = fract(x);
		f = f * f * (3.0 - 2.0 * f);
		return mix(
			mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), f.x),
				mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
			mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), f.x),
				mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
			f.z
		);
	}
	float fbm(vec3 p) {
		float value = 0.0;
		float amplitude = 0.5;
		for (int i = 0; i < 4; i++) {
			value += amplitude * noise(p);
			p = p * 2.03 + vec3(1.7, 9.2, 3.1);
			amplitude *= 0.5;
		}
		return value;
	}
	void main() {
		vec3 d = normalize(vDirection);
		float h = d.y * 0.5 + 0.5;
		vec3 color = mix(vec3(0.012, 0.014, 0.045), vec3(0.045, 0.036, 0.11), smoothstep(0.0, 1.0, h));
		float n = fbm(d * 2.6 + vec3(0.0, uTime * 0.012, 0.0));
		float m = fbm(d * 5.0 + vec3(uTime * 0.01, 0.0, 4.0));
		color += vec3(0.30, 0.07, 0.26) * smoothstep(0.42, 0.82, n) * 0.6;
		color += vec3(0.08, 0.10, 0.36) * smoothstep(0.45, 0.85, m) * 0.55;
		color += vec3(0.42, 0.24, 0.12) * pow(max(0.0, 1.0 - abs(d.y + 0.15) * 2.2), 4.0) * 0.12;
		gl_FragColor = vec4(color, 1.0);
	}
`;

type Rgb = readonly [number, number, number];

function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
	return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function signedPow(power: number) {
	return Math.pow(Math.random(), power) * (Math.random() < 0.5 ? -1 : 1);
}

function pointGeometry(
	count: number,
	place: (index: number) => { position: Triple; color: Rgb; size: number }
) {
	const positions = new Float32Array(count * 3);
	const colors = new Float32Array(count * 3);
	const sizes = new Float32Array(count);
	const phases = new Float32Array(count);
	for (let i = 0; i < count; i++) {
		const { position, color, size } = place(i);
		positions.set(position, i * 3);
		colors.set(color, i * 3);
		sizes[i] = size;
		phases[i] = Math.random();
	}
	const geometry = new BufferGeometry();
	geometry.setAttribute('position', new BufferAttribute(positions, 3));
	geometry.setAttribute('aColor', new BufferAttribute(colors, 3));
	geometry.setAttribute('aSize', new BufferAttribute(sizes, 1));
	geometry.setAttribute('aPhase', new BufferAttribute(phases, 1));
	return geometry;
}

function galaxyGeometry(count: number) {
	const inner: Rgb = [1, 0.86, 0.66];
	const middle: Rgb = [0.96, 0.6, 0.76];
	const outer: Rgb = [0.5, 0.47, 1];
	return pointGeometry(count, (index) => {
		const radius = 0.4 + Math.pow(Math.random(), 1.5) * 11;
		const branch = ((index % 3) / 3) * TAU;
		const curl = radius * 0.52;
		const spread = 0.35 + radius * 0.09;
		const t = radius / 11.4;
		const color = t < 0.5 ? mixRgb(inner, middle, t * 2) : mixRgb(middle, outer, (t - 0.5) * 2);
		return {
			position: [
				Math.cos(branch + curl) * radius + signedPow(2.6) * spread * 1.8,
				signedPow(2.6) * spread * 0.6,
				Math.sin(branch + curl) * radius + signedPow(2.6) * spread * 1.8
			],
			color,
			size: 0.45 + Math.random() * Math.random() * 2.6
		};
	});
}

function skyGeometry(count: number) {
	const tints: Rgb[] = [
		[0.85, 0.9, 1],
		[1, 0.92, 0.8],
		[1, 0.8, 0.88]
	];
	return pointGeometry(count, (index) => {
		const radius = 34 + Math.random() * 30;
		const theta = Math.random() * TAU;
		const phi = Math.acos(2 * Math.random() - 1);
		return {
			position: [
				radius * Math.sin(phi) * Math.cos(theta),
				radius * Math.cos(phi),
				radius * Math.sin(phi) * Math.sin(theta)
			],
			color: tints[index % tints.length],
			size: 0.6 + Math.random() * Math.random() * 3.2
		};
	});
}

function sparkleGeometry(count: number) {
	const gold: Rgb = [1, 0.84, 0.55];
	const white: Rgb = [1, 0.97, 0.92];
	return pointGeometry(count, () => {
		const radius = 1.5 + Math.random() * 1.4;
		const theta = Math.random() * TAU;
		return {
			position: [Math.cos(theta) * radius, signedPow(1.6) * 1.1, Math.sin(theta) * radius * 0.7],
			color: Math.random() < 0.6 ? gold : white,
			size: 0.3 + Math.random() * 0.9
		};
	});
}

function canvasTexture(size: number, draw: (context: CanvasRenderingContext2D) => void) {
	const canvas = document.createElement('canvas');
	canvas.width = size;
	canvas.height = size;
	const context = canvas.getContext('2d');
	if (context) draw(context);
	const texture = new CanvasTexture(canvas);
	texture.colorSpace = SRGBColorSpace;
	return texture;
}

function roundedMask(width: number, height: number, radius: number) {
	const canvas = document.createElement('canvas');
	canvas.width = width;
	canvas.height = height;
	const context = canvas.getContext('2d');
	if (context) {
		context.fillStyle = '#000';
		context.fillRect(0, 0, width, height);
		context.fillStyle = '#fff';
		context.beginPath();
		context.moveTo(radius, 0);
		context.arcTo(width, 0, width, height, radius);
		context.arcTo(width, height, 0, height, radius);
		context.arcTo(0, height, 0, 0, radius);
		context.arcTo(0, 0, width, 0, radius);
		context.closePath();
		context.fill();
	}
	return new CanvasTexture(canvas);
}

function petalGeometry() {
	const shape = new Shape();
	shape.moveTo(0, 0);
	shape.bezierCurveTo(0.13, 0.07, 0.14, 0.27, 0, 0.36);
	shape.bezierCurveTo(-0.14, 0.27, -0.13, 0.07, 0, 0);
	const geometry = new ShapeGeometry(shape, 10);
	const position = geometry.getAttribute('position');
	for (let i = 0; i < position.count; i++) {
		const x = position.getX(i);
		const y = position.getY(i);
		position.setZ(i, x * x * 2.4 + (y - 0.18) * (y - 0.18) * 0.5);
	}
	geometry.center();
	geometry.computeVertexNormals();
	return geometry;
}

const smootherstep = (value: number) => {
	const x = Math.min(1, Math.max(0, value));
	return x * x * x * (x * (x * 6 - 15) + 10);
};
const easeInOutSine = (value: number) => -(Math.cos(Math.PI * value) - 1) / 2;
const nearestTurn = (angle: number) => Math.round(angle / TAU) * TAU;

export function createSemestaScene(options: SemestaSceneOptions): SemestaScene {
	const { canvas, reducedMotion } = options;
	const compact =
		window.matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: !compact || window.devicePixelRatio < 2,
		powerPreference: 'high-performance'
	});
	let pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.75);
	renderer.setPixelRatio(pixelRatio);
	renderer.toneMapping = ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.08;
	renderer.setClearColor(0x05060f, 1);

	const disposables = new Set<{ dispose: () => void }>();
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.add(item);
		return item;
	};

	const scene = new Scene();
	const camera = new PerspectiveCamera(POSES.cover.fov, 1, 0.1, 180);
	const pmrem = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	scene.environment = track(pmrem.fromScene(room, 0.04)).texture;
	scene.environmentIntensity = 1.1;
	room.dispose();
	pmrem.dispose();

	scene.add(new AmbientLight(0x6b5a8e, 0.4));
	const keyLight = new DirectionalLight(0xffe2b8, 2.6);
	keyLight.position.set(4, 6, 5);
	scene.add(keyLight);
	const rimLight = new PointLight(0xff8fb3, 34, 22, 2);
	scene.add(rimLight);
	const coolLight = new PointLight(0x7f9bff, 22, 22, 2);
	coolLight.position.set(-5, -2, 3);
	scene.add(coolLight);

	// Sky: procedural nebula dome that follows the camera, plus layered star fields.
	const nebulaMaterial = track(
		new ShaderMaterial({
			side: BackSide,
			depthWrite: false,
			uniforms: { uTime: { value: 0 } },
			vertexShader: NEBULA_VERTEX,
			fragmentShader: NEBULA_FRAGMENT
		})
	);
	const nebula = new Mesh(track(new SphereGeometry(90, 48, 32)), nebulaMaterial);
	nebula.renderOrder = -10;
	scene.add(nebula);

	const starMaterials: ShaderMaterial[] = [];
	const createStars = (geometry: BufferGeometry, size: number, opacity: number) => {
		const material = track(
			new ShaderMaterial({
				transparent: true,
				depthWrite: false,
				blending: AdditiveBlending,
				uniforms: {
					uTime: { value: 0 },
					uSize: { value: size },
					uScale: { value: 1 },
					uOpacity: { value: opacity }
				},
				vertexShader: STAR_VERTEX,
				fragmentShader: STAR_FRAGMENT
			})
		);
		starMaterials.push(material);
		return new Points(track(geometry), material);
	};

	scene.add(createStars(skyGeometry(compact ? 900 : 1600), 70, 0.9));
	const galaxy = new Group();
	galaxy.position.set(0, -2.4, -10);
	galaxy.rotation.set(-1.18, 0, 0.18);
	const galaxySpin = new Group();
	const galaxyStars = createStars(galaxyGeometry(compact ? 2200 : 4200), 34, 0.95);
	galaxySpin.add(galaxyStars);
	galaxy.add(galaxySpin);
	scene.add(galaxy);

	// The interlocked rings: groom (yellow gold) and bride (rose gold with a solitaire).
	const anchor = new Group();
	const tilt = new Group();
	anchor.add(tilt);
	scene.add(anchor);

	const ringGeometry = track(new TorusGeometry(RING_RADIUS, RING_TUBE, 48, 180));
	const goldMaterial = track(
		new MeshPhysicalMaterial({
			color: 0xf3c46e,
			metalness: 1,
			roughness: 0.16,
			clearcoat: 0.6,
			clearcoatRoughness: 0.1,
			envMapIntensity: 1.25
		})
	);
	const roseMaterial = track(
		new MeshPhysicalMaterial({
			color: 0xf2ae95,
			metalness: 1,
			roughness: 0.2,
			clearcoat: 0.6,
			clearcoatRoughness: 0.12,
			envMapIntensity: 1.2
		})
	);
	const ringA = new Mesh(ringGeometry, goldMaterial);
	tilt.add(ringA);

	const ringB = new Group();
	ringB.add(new Mesh(ringGeometry, roseMaterial));
	const setting = new Mesh(track(new CylinderGeometry(0.06, 0.1, 0.14, 20)), roseMaterial);
	setting.position.set(RING_RADIUS + RING_TUBE * 0.5 + 0.06, 0, 0);
	setting.rotation.z = -Math.PI / 2;
	ringB.add(setting);
	const diamond = new Mesh(
		track(
			new LatheGeometry(
				[
					new Vector2(0.001, -0.19),
					new Vector2(0.165, -0.02),
					new Vector2(0.17, 0),
					new Vector2(0.105, 0.075),
					new Vector2(0.001, 0.075)
				],
				10
			)
		),
		track(
			new MeshPhysicalMaterial({
				color: 0xe6efff,
				metalness: 0.88,
				roughness: 0.03,
				flatShading: true,
				iridescence: 1,
				iridescenceIOR: 1.9,
				iridescenceThicknessMinimum: 180,
				iridescenceThicknessMaximum: 820,
				clearcoat: 1,
				envMapIntensity: 3.2
			})
		)
	);
	diamond.position.set(RING_RADIUS + RING_TUBE + 0.27, 0, 0);
	diamond.rotation.z = -Math.PI / 2;
	ringB.add(diamond);
	const glintMaterial = track(
		new SpriteMaterial({
			map: track(
				canvasTexture(128, (context) => {
					const core = context.createRadialGradient(64, 64, 0, 64, 64, 64);
					core.addColorStop(0, 'rgba(255,255,255,1)');
					core.addColorStop(0.18, 'rgba(255,240,220,0.6)');
					core.addColorStop(1, 'rgba(255,220,200,0)');
					context.fillStyle = core;
					context.fillRect(0, 0, 128, 128);
					const ray = context.createLinearGradient(0, 64, 128, 64);
					ray.addColorStop(0, 'rgba(255,255,255,0)');
					ray.addColorStop(0.5, 'rgba(255,255,255,0.95)');
					ray.addColorStop(1, 'rgba(255,255,255,0)');
					context.fillStyle = ray;
					context.fillRect(0, 62, 128, 4);
					context.save();
					context.translate(64, 64);
					context.rotate(Math.PI / 2);
					context.translate(-64, -64);
					context.fillRect(0, 62, 128, 4);
					context.restore();
				})
			),
			blending: AdditiveBlending,
			depthWrite: false,
			transparent: true
		})
	);
	const glint = new Sprite(glintMaterial);
	glint.position.set(RING_RADIUS + RING_TUBE + 0.36, 0, 0);
	ringB.add(glint);
	tilt.add(ringB);

	const sparkles = createStars(sparkleGeometry(compact ? 90 : 160), 26, 0.9);
	tilt.add(sparkles);

	const glowMaterial = track(
		new SpriteMaterial({
			map: track(
				canvasTexture(256, (context) => {
					const gradient = context.createRadialGradient(128, 128, 0, 128, 128, 128);
					gradient.addColorStop(0, 'rgba(255,214,160,0.85)');
					gradient.addColorStop(0.35, 'rgba(242,140,180,0.28)');
					gradient.addColorStop(0.7, 'rgba(110,90,220,0.08)');
					gradient.addColorStop(1, 'rgba(0,0,0,0)');
					context.fillStyle = gradient;
					context.fillRect(0, 0, 256, 256);
				})
			),
			blending: AdditiveBlending,
			depthWrite: false,
			transparent: true,
			opacity: 0.45
		})
	);
	const glow = new Sprite(glowMaterial);
	glow.position.z = -1.4;
	glow.scale.setScalar(7.5);
	anchor.add(glow);

	// Rose petals drifting through the whole volume.
	const petalCount = reducedMotion ? 0 : compact ? 36 : 72;
	const petals = new InstancedMesh(
		track(petalGeometry()),
		track(
			new MeshStandardMaterial({
				color: 0xffffff,
				roughness: 0.62,
				metalness: 0,
				side: DoubleSide,
				emissive: 0x3a0c1f,
				emissiveIntensity: 0.35,
				envMapIntensity: 0.45
			})
		),
		Math.max(1, petalCount)
	);
	petals.visible = petalCount > 0;
	const petalState = Array.from({ length: petalCount }, () => ({
		position: new Vector3(
			(Math.random() - 0.5) * 18,
			(Math.random() - 0.5) * 14,
			-8 + Math.random() * 10.5
		),
		rotation: new Euler(Math.random() * TAU, Math.random() * TAU, Math.random() * TAU),
		spin: new Vector3(
			(Math.random() - 0.5) * 1.6,
			(Math.random() - 0.5) * 1.6,
			(Math.random() - 0.5) * 1.2
		),
		speed: 0.25 + Math.random() * 0.4,
		phase: Math.random() * TAU,
		scale: 0.4 + Math.random() * 0.5
	}));
	const petalPalette = ['#ee9ab2', '#e27a99', '#f5bccb', '#f0b08e', '#d9668a'].map(
		(value) => new Color(value)
	);
	petalState.forEach((_, index) =>
		petals.setColorAt(index, petalPalette[index % petalPalette.length])
	);
	scene.add(petals);
	const dummy = new Object3D();

	// Photo carousel that orbits the rings in the gallery section.
	const carousel = new Group();
	const carouselSpin = new Group();
	carousel.add(carouselSpin);
	scene.add(carousel);
	const photoUrls = options.photos.slice(0, MAX_CAROUSEL_PHOTOS);
	const photoMask = track(roundedMask(96, 128, 10));
	const frameMask = track(roundedMask(100, 131, 12));
	const frameMaterial = track(
		new MeshStandardMaterial({
			color: 0xe9bf7a,
			metalness: 1,
			roughness: 0.28,
			alphaMap: frameMask,
			transparent: true,
			side: DoubleSide
		})
	);
	const photoMaterials: MeshBasicMaterial[] = [];
	const photoMeshes: Mesh[] = [];
	const carouselRadius = Math.max(3.3, (photoUrls.length * 1.75) / TAU);
	const photoGeometry = track(new PlaneGeometry(1.35, 1.8));
	const frameGeometry = track(new PlaneGeometry(1.43, 1.88));
	const loader = new TextureLoader();
	let disposed = false;
	photoUrls.forEach((url, index) => {
		const angle = (index / photoUrls.length) * TAU;
		const holder = new Group();
		holder.position.set(Math.sin(angle) * carouselRadius, 0, Math.cos(angle) * carouselRadius);
		holder.rotation.y = angle;
		const frame = new Mesh(frameGeometry, frameMaterial);
		frame.position.z = -0.012;
		const material = track(
			new MeshBasicMaterial({
				color: 0x2b2448,
				alphaMap: photoMask,
				transparent: true,
				toneMapped: false
			})
		);
		const photo = new Mesh(photoGeometry, material);
		photo.userData.index = index;
		holder.add(frame, photo);
		carouselSpin.add(holder);
		photoMaterials.push(material);
		photoMeshes.push(photo);
		loader.load(
			url,
			(texture) => {
				if (disposed) {
					texture.dispose();
					return;
				}
				track(texture);
				texture.colorSpace = SRGBColorSpace;
				texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
				const image = texture.image as { width?: number; height?: number } | undefined;
				const imageAspect = image?.width && image.height ? image.width / image.height : 0.75;
				const planeAspect = 1.35 / 1.8;
				if (imageAspect > planeAspect) {
					texture.repeat.set(planeAspect / imageAspect, 1);
					texture.offset.set((1 - texture.repeat.x) / 2, 0);
				} else {
					texture.repeat.set(1, imageAspect / planeAspect);
					texture.offset.set(0, (1 - texture.repeat.y) / 2);
				}
				material.map = texture;
				material.color.set(0xffffff);
				material.needsUpdate = true;
			},
			undefined,
			() => {
				// Cross-origin or missing photos keep the dusk-coloured placeholder card.
			}
		);
	});

	// Animated state (all damped towards the current pose).
	const camPos = new Vector3(...POSES.cover.cam);
	const lookPos = new Vector3(...POSES.cover.look);
	const anchorPos = new Vector3();
	const targetCam = new Vector3();
	const targetLook = new Vector3();
	const targetAnchor = new Vector3();
	const parallax = new Vector2();
	const pointer = new Vector2();
	let fov = POSES.cover.fov;
	let ringScale = POSES.cover.scale;
	let split = 0;
	let splitReach = 1.75;
	let carouselLevel = 0;
	let glowLevel = 1;
	let tiltX = BASE_TILT_X;
	let spinAngle = -0.55;
	let spinVelocity = 0;
	let carouselAngle = 0;
	let carouselVelocity = 0;
	let time = 0;
	let stations: SemestaStation[] = [];
	let progress = 0;
	let mode: 'cover' | 'diving' | 'scroll' = 'cover';
	let pendingLanding = false;
	let firstFrame = true;
	let diveStart = 0;
	let diveCurve: CatmullRomCurve3 | undefined;
	let diveLookEnd = new Vector3();
	let diveLookStart = new Vector3();
	let diveFlash: (() => void) | undefined;
	let diveResolve: (() => void) | undefined;
	let frameSamples = 0;
	let frameTotal = 0;
	let last = performance.now();
	let width = 1;
	let height = 1;

	const pose: Pose = { ...POSES.cover, cam: [...POSES.cover.cam], look: [...POSES.cover.look] };
	function blendPose(): Pose {
		const list: SemestaStation[] = mode === 'cover' || !stations.length ? ['cover'] : stations;
		const value = Math.min(list.length - 1, Math.max(0, progress));
		const index = Math.floor(value);
		const from = POSES[list[index]];
		const to = POSES[list[Math.min(list.length - 1, index + 1)]];
		const t = smootherstep(value - index);
		for (let axis = 0; axis < 3; axis++) {
			pose.cam[axis] = from.cam[axis] + (to.cam[axis] - from.cam[axis]) * t;
			pose.look[axis] = from.look[axis] + (to.look[axis] - from.look[axis]) * t;
		}
		pose.side = from.side + (to.side - from.side) * t;
		pose.lift = from.lift + (to.lift - from.lift) * t;
		pose.split = from.split + (to.split - from.split) * t;
		pose.scale = from.scale + (to.scale - from.scale) * t;
		pose.carousel = from.carousel + (to.carousel - from.carousel) * t;
		pose.glow = from.glow + (to.glow - from.glow) * t;
		pose.fov = from.fov + (to.fov - from.fov) * t;
		return pose;
	}

	function resize() {
		width = Math.max(1, canvas.clientWidth);
		height = Math.max(1, canvas.clientHeight);
		renderer.setPixelRatio(pixelRatio);
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		const pointScale = pixelRatio * Math.min(1.4, Math.max(0.6, height / 900));
		for (const material of starMaterials) material.uniforms.uScale.value = pointScale;
	}
	resize();
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);

	const raycaster = new Raycaster();
	const ndc = new Vector2();
	function photoAt(clientX: number, clientY: number) {
		if (carouselLevel < 0.6 || !photoMeshes.length) return -1;
		const rect = canvas.getBoundingClientRect();
		ndc.set(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		raycaster.setFromCamera(ndc, camera);
		const hit = raycaster.intersectObjects(photoMeshes, false)[0];
		return typeof hit?.object.userData.index === 'number'
			? (hit.object.userData.index as number)
			: -1;
	}

	let dragging = false;
	let dragDistance = 0;
	let lastX = 0;
	let lastY = 0;
	const onPointerDown = (event: PointerEvent) => {
		if (mode === 'diving') return;
		dragging = true;
		dragDistance = 0;
		lastX = event.clientX;
		lastY = event.clientY;
	};
	const onPointerMove = (event: PointerEvent) => {
		if (event.pointerType === 'mouse' && !reducedMotion) {
			pointer.set(
				(event.clientX / window.innerWidth) * 2 - 1,
				(event.clientY / window.innerHeight) * 2 - 1
			);
		}
		if (dragging) {
			const dx = event.clientX - lastX;
			dragDistance += Math.abs(dx) + Math.abs(event.clientY - lastY);
			lastX = event.clientX;
			lastY = event.clientY;
			if (carouselLevel > 0.5) carouselVelocity += dx * 0.0022;
			else spinVelocity += dx * 0.0035;
		}
		if (event.pointerType === 'mouse') {
			const overCanvas = event.target === canvas;
			const hover = overCanvas ? photoAt(event.clientX, event.clientY) : -1;
			canvas.style.cursor = hover >= 0 ? 'pointer' : overCanvas ? 'grab' : '';
		}
	};
	const onPointerUp = (event: PointerEvent) => {
		if (!dragging) return;
		dragging = false;
		if (dragDistance < 8 && event.target === canvas) {
			const index = photoAt(event.clientX, event.clientY);
			if (index >= 0) options.onPhotoSelect(index);
		}
	};
	const onPointerCancel = () => {
		dragging = false;
	};
	canvas.addEventListener('pointerdown', onPointerDown);
	window.addEventListener('pointermove', onPointerMove, { passive: true });
	window.addEventListener('pointerup', onPointerUp);
	window.addEventListener('pointercancel', onPointerCancel);

	const onContextLost = (event: Event) => {
		event.preventDefault();
		renderer.setAnimationLoop(null);
		options.onContextLost();
	};
	canvas.addEventListener('webglcontextlost', onContextLost);

	const onVisibility = () => {
		if (document.hidden) renderer.setAnimationLoop(null);
		else {
			last = performance.now();
			renderer.setAnimationLoop(frame);
		}
	};
	document.addEventListener('visibilitychange', onVisibility);

	const presentation = new Euler();
	const ringACenter = new Vector3();
	const ringAAxis = new Vector3();
	function startDive() {
		// Face ring A towards the camera, then fly straight through its centre.
		presentation.set(0.05, nearestTurn(spinAngle), BASE_TILT_Z);
		ringACenter.set(-0.5, 0, 0).applyEuler(presentation).multiplyScalar(ringScale).add(anchorPos);
		ringAAxis.set(0, 0, 1).applyEuler(presentation).normalize();
		diveCurve = new CatmullRomCurve3(
			[
				camera.position.clone(),
				ringACenter.clone().addScaledVector(ringAAxis, 2.3),
				ringACenter.clone(),
				ringACenter.clone().addScaledVector(ringAAxis, -3.4)
			],
			false,
			'centripetal'
		);
		spinVelocity = 0;
		diveLookStart = lookPos.clone();
		diveLookEnd = ringACenter.clone().addScaledVector(ringAAxis, -12);
		diveStart = performance.now();
		mode = 'diving';
	}

	function frame(now: number) {
		const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
		last = now;
		const motion = reducedMotion ? 0 : 1;
		time += dt * motion;
		const ease = (rate: number) => (reducedMotion ? 1 : 1 - Math.exp(-rate * dt));

		if (frameSamples < 150 && mode !== 'diving') {
			frameSamples += 1;
			frameTotal += dt;
			if (frameSamples === 150 && frameTotal / frameSamples > 1 / 38 && pixelRatio > 1) {
				pixelRatio = 1;
				resize();
			}
		}

		const target = blendPose();
		const aspect = camera.aspect;
		const wide = aspect > 1.15 && width >= 900;
		// Narrow screens pull the camera back so the rings fit; the photo carousel stays closer.
		const reach = aspect < 1.05 ? Math.min(2.3, 0.96 / aspect) * (1 - 0.38 * target.carousel) : 1;
		targetLook.set(...target.look);
		targetCam
			.set(...target.cam)
			.sub(targetLook)
			.multiplyScalar(reach)
			.add(targetLook);
		const distance = targetCam.distanceTo(targetLook);
		const halfHeight = Math.tan((target.fov * Math.PI) / 360) * distance;
		const halfWidth = halfHeight * aspect;
		targetAnchor.set(
			wide ? target.side * halfWidth * 0.46 : 0,
			target.lift * halfHeight + Math.sin(time * 0.8) * 0.06,
			0
		);
		const targetReach = wide
			? Math.max(1.75, (halfWidth * 0.8) / Math.max(0.4, target.scale) - 0.5)
			: 2.1;

		if (pendingLanding && stations.length) {
			// Hidden behind the flash: land close to the rings, then ease out into the first section.
			pendingLanding = false;
			camPos.copy(targetLook).addScaledVector(targetCam.clone().sub(targetLook), 0.32);
			camPos.y += 0.6;
			lookPos.copy(targetLook);
			fov = 72;
		}

		anchorPos.lerp(targetAnchor, ease(2.4));
		ringScale += (target.scale - ringScale) * ease(2.4);
		split += (target.split - split) * ease(2);
		splitReach += (targetReach - splitReach) * ease(2);
		carouselLevel += (target.carousel - carouselLevel) * ease(2.2);
		glowLevel += (target.glow - glowLevel) * ease(2);

		// Idle spin slows to a stop, aligned to face the camera, while the rings are apart.
		const settle = mode === 'diving' ? 1 : split;
		spinAngle += dt * motion * 0.24 * (1 - settle) + spinVelocity;
		spinAngle += (nearestTurn(spinAngle) - spinAngle) * (1 - Math.exp(-dt * 6 * settle));
		spinVelocity *= Math.exp(-dt * 3.2);
		const targetTiltX = mode === 'diving' ? 0.05 : BASE_TILT_X * (1 - split * 0.8);
		tiltX += (targetTiltX - tiltX) * (mode === 'diving' ? 1 - Math.exp(-dt * 7) : ease(2));
		tilt.rotation.set(tiltX, spinAngle, BASE_TILT_Z * (1 - split));

		ringA.position.set(-0.5 - split * splitReach, split * 0.1, split * 0.2);
		ringA.rotation.set(0, split * 0.35, 0);
		ringB.position.set(0.5 + split * splitReach, -split * 0.1, split * 0.2);
		ringB.rotation.set(LINK_ANGLE * (1 - split * 0.55), -split * 0.35, 0);
		anchor.position.copy(anchorPos);
		anchor.scale.setScalar(ringScale);
		sparkles.rotation.y = -time * 0.18;
		glint.scale.setScalar(0.25 + 0.55 * Math.pow(Math.sin(time * 1.3) * 0.5 + 0.5, 8));

		if (mode === 'diving' && diveCurve) {
			const t = Math.min(1, (now - diveStart) / 1000 / DIVE_SECONDS);
			const travel =
				t < 0.35 ? 0.3 * easeInOutSine(t / 0.35) : 0.3 + 0.7 * Math.pow((t - 0.35) / 0.65, 2);
			camera.position.copy(diveCurve.getPointAt(Math.min(1, travel)));
			lookPos.lerpVectors(diveLookStart, diveLookEnd, smootherstep(travel / 0.32));
			camera.lookAt(lookPos);
			fov = POSES.cover.fov + (80 - POSES.cover.fov) * smootherstep((travel - 0.35) / 0.65);
			glowMaterial.opacity = 0.45 + travel * 0.5;
			if (t >= DIVE_FLASH && diveFlash) {
				diveFlash();
				diveFlash = undefined;
			}
			if (t >= DIVE_LAND) {
				mode = 'scroll';
				pendingLanding = true;
				camPos.copy(camera.position);
				diveResolve?.();
				diveResolve = undefined;
			}
		} else {
			camPos.lerp(targetCam, ease(2.1));
			lookPos.lerp(targetLook, ease(2.6));
			fov += (target.fov - fov) * ease(1.8);
			const hoverWeight = mode === 'cover' ? 1 : 0.6;
			const drift = reducedMotion ? 0 : 1;
			parallax.x +=
				(pointer.x * 0.5 * hoverWeight + Math.sin(time * 0.21) * 0.12 * drift - parallax.x) *
				ease(2.5);
			parallax.y +=
				(-pointer.y * 0.3 * hoverWeight + Math.cos(time * 0.17) * 0.08 * drift - parallax.y) *
				ease(2.5);
			camera.position.copy(camPos);
			camera.position.x += parallax.x;
			camera.position.y += parallax.y;
			camera.lookAt(lookPos);
			glowMaterial.opacity = 0.42 * glowLevel;
		}
		if (Math.abs(camera.fov - fov) > 0.01) {
			camera.fov = fov;
			camera.updateProjectionMatrix();
		}

		carousel.visible = carouselLevel > 0.01 && photoMeshes.length > 0;
		if (carousel.visible) {
			carousel.position.copy(anchorPos);
			carousel.position.y += 0.3 + (1 - carouselLevel) * -2.4;
			carousel.scale.setScalar(0.55 + carouselLevel * 0.33);
			carouselAngle += dt * motion * 0.16 + carouselVelocity;
			carouselVelocity *= Math.exp(-dt * 2.6);
			carouselSpin.rotation.y = carouselAngle;
			// Every card turns towards the viewer (cover-flow style); cards behind dim slightly.
			const cameraYaw = Math.atan2(
				camera.position.x - carousel.position.x,
				camera.position.z - carousel.position.z
			);
			carouselSpin.children.forEach((holder, index) => {
				const worldAngle = (index / photoMeshes.length) * TAU + carouselAngle;
				const x = carousel.position.x + Math.sin(worldAngle) * carouselRadius * carousel.scale.x;
				const z = carousel.position.z + Math.cos(worldAngle) * carouselRadius * carousel.scale.x;
				holder.rotation.y =
					Math.atan2(camera.position.x - x, camera.position.z - z) - carouselAngle;
				holder.position.y = Math.sin(time * 0.9 + index * 1.3) * 0.1;
				const material = photoMaterials[index];
				if (material.map)
					material.color.setScalar(0.42 + 0.58 * (Math.cos(worldAngle - cameraYaw) * 0.5 + 0.5));
			});
			frameMaterial.opacity = carouselLevel;
			for (const material of photoMaterials) material.opacity = carouselLevel;
		}

		for (let i = 0; i < petalState.length; i++) {
			const petal = petalState[i];
			petal.position.y -= petal.speed * dt;
			petal.position.x += Math.sin(time * 0.6 + petal.phase) * 0.28 * dt;
			if (petal.position.y < -7.5) {
				petal.position.set((Math.random() - 0.5) * 18, 7.5, -8 + Math.random() * 10.5);
			}
			petal.rotation.x += petal.spin.x * dt;
			petal.rotation.y += petal.spin.y * dt;
			petal.rotation.z += petal.spin.z * dt;
			dummy.position.copy(petal.position);
			dummy.rotation.copy(petal.rotation);
			dummy.scale.setScalar(petal.scale);
			dummy.updateMatrix();
			petals.setMatrixAt(i, dummy.matrix);
		}
		if (petalState.length) petals.instanceMatrix.needsUpdate = true;

		galaxySpin.rotation.y = time * 0.025;
		nebula.position.copy(camera.position);
		nebulaMaterial.uniforms.uTime.value = time;
		for (const material of starMaterials) material.uniforms.uTime.value = time;
		rimLight.position.set(
			anchorPos.x + Math.cos(time * 0.5) * 4,
			2 + Math.sin(time * 0.7),
			Math.sin(time * 0.5) * 4
		);

		renderer.render(scene, camera);
		if (firstFrame) {
			firstFrame = false;
			options.onReady();
		}
	}
	renderer.setAnimationLoop(frame);

	return {
		setStations(next) {
			stations = next;
			if (mode === 'cover' && next.length) {
				mode = 'scroll';
				pendingLanding = !reducedMotion;
			}
		},
		setProgress(value) {
			progress = Number.isFinite(value) ? value : 0;
		},
		open(onFlash) {
			if (reducedMotion || mode !== 'cover') {
				if (mode === 'cover') mode = 'scroll';
				return Promise.resolve();
			}
			return new Promise<void>((resolve) => {
				diveFlash = onFlash;
				diveResolve = resolve;
				startDive();
			});
		},
		destroy() {
			if (disposed) return;
			disposed = true;
			diveResolve?.();
			renderer.setAnimationLoop(null);
			resizeObserver.disconnect();
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('webglcontextlost', onContextLost);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('pointerup', onPointerUp);
			window.removeEventListener('pointercancel', onPointerCancel);
			document.removeEventListener('visibilitychange', onVisibility);
			petals.dispose();
			for (const item of disposables) item.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
