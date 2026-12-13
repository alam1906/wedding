import {
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	Color,
	DirectionalLight,
	DoubleSide,
	DynamicDrawUsage,
	Group,
	InstancedMesh,
	LineBasicMaterial,
	LineSegments,
	Mesh,
	MeshBasicMaterial,
	MeshStandardMaterial,
	NoToneMapping,
	Object3D,
	PerspectiveCamera,
	PlaneGeometry,
	PMREMGenerator,
	Raycaster,
	SRGBColorSpace,
	Scene,
	ShaderMaterial,
	SphereGeometry,
	Sprite,
	SpriteMaterial,
	TextureLoader,
	TubeGeometry,
	Vector2,
	Vector3,
	WebGLRenderer,
	type Material
} from 'three';
import type { DimensiScene, DimensiSceneOptions, DimensiStation } from '../dimensi-types.js';
import { DIMENSI_STATIONS } from '../dimensi-types.js';
import { config } from './config.js';
import {
	BASKET_BOTTOM,
	DESIGNS,
	balloonGeometry,
	decalGeometry,
	flameGeometry,
	giftBalloonGeometry,
	sandbagGeometry,
	type DesignName
} from './fajar-balloons.js';
import {
	addHeap,
	createCloudDeck,
	createCloudMaterial,
	createPuffAtlas,
	seeded,
	type Puff
} from './fajar-clouds.js';
import {
	birdGeometry,
	birdMaterial,
	createRibbon,
	heartGeometry,
	paperPlaneGeometry,
	sagPoints
} from './fajar-props.js';
import {
	createCloudFloor,
	createEnvironmentScene,
	createSharedUniforms,
	createSkyDome,
	patchMaterial,
	type FabricUniforms
} from './fajar-sky.js';
import {
	drawBanner,
	drawGiftTag,
	drawGlow,
	drawMonogram,
	drawPhotoPlaceholder,
	drawPostcard,
	fontsReady,
	paintedTexture,
	type Painted
} from './fajar-text.js';

type Triple = [number, number, number];

/**
 * One camera composition per section. `side` shifts the lens so the subject sits opposite the
 * text column on wide screens, `lift` raises the subject (fraction of the half height), `hero`
 * is where the couple's balloon drifts, `sun` the sun elevation in degrees, `warm` the golden
 * light amount and `narrow` how much the camera may pull back on portrait screens.
 */
type Pose = {
	cam: Triple;
	look: Triple;
	fov: number;
	side: number;
	lift: number;
	hero: Triple;
	heroYaw: number;
	sun: number;
	warm: number;
	narrow: number;
};

const sideOf = (station: DimensiStation, fallback = 0) => {
	const value = station === 'cover' ? config.cover : config.sides[station];
	return value === 'left' ? 1 : value === 'right' ? -1 : value === 'center' ? 0 : fallback;
};

const COVER_HERO: Triple = [2.6, 2.8, 6.2];
const COUPLE_CENTER = new Vector3(20, 19, -4.5);
const COUPLE_SPREAD = 8.9;
const STORY_CENTER = new Vector3(56, 12.6, -9);
const GALLERY_CENTER = new Vector3(76, 22.6, -2);
const GIFT_POSITION = new Vector3(123.6, 26.4, -1.5);
const OPENING_PATCH = new Vector3(3.6, 12, 4);

const POSES: Record<DimensiStation, Pose> = {
	cover: {
		cam: [0.6, 3.7, 15.6],
		look: [2.3, 3.3, 4],
		fov: 42,
		side: sideOf('cover', 1),
		lift: 0,
		hero: COVER_HERO,
		heroYaw: 0.18,
		sun: 3.6,
		warm: 0.35,
		narrow: 0.82
	},
	quote: {
		cam: [3.4, 16.2, 15.5],
		look: [4.2, 19.6, 0],
		fov: 46,
		side: sideOf('quote'),
		lift: 0.12,
		hero: [4.4, 19.6, -1.2],
		heroYaw: 0.1,
		sun: 3,
		warm: 0.3,
		narrow: 0.85
	},
	couple: {
		cam: [20, 19.4, 13.5],
		look: [20, 19.4, -4.5],
		fov: 42,
		side: sideOf('couple'),
		lift: 0,
		hero: [15, 26, -46],
		heroYaw: 0.2,
		sun: 3.5,
		warm: 0.25,
		narrow: 0.75
	},
	events: {
		cam: [37, 20.4, 13],
		look: [45, 21, -10],
		fov: 44,
		side: sideOf('events', 1),
		lift: 0,
		hero: [52, 25, -26],
		heroYaw: 0.4,
		sun: 4.5,
		warm: 0.2,
		narrow: 1
	},
	stories: {
		cam: [61, 19.5, 10],
		look: [56, 13.6, -8],
		fov: 44,
		side: sideOf('stories', -1),
		lift: 0,
		hero: [47, 26, -36],
		heroYaw: -0.2,
		sun: 5,
		warm: 0.25,
		narrow: 1
	},
	gallery: {
		cam: [76, 21.5, 5.6],
		look: [76, 21.35, -2],
		fov: 42,
		side: 0,
		lift: 0,
		hero: [69, 31, -42],
		heroYaw: 0.2,
		sun: 5.5,
		warm: 0.25,
		narrow: 0.62
	},
	rsvp: {
		cam: [91, 23.3, 12],
		look: [94.5, 23.7, -4],
		fov: 44,
		side: sideOf('rsvp', 1),
		lift: 0,
		hero: [104, 31, -46],
		heroYaw: 0.3,
		sun: 6,
		warm: 0.3,
		narrow: 1
	},
	wishes: {
		cam: [107, 24.3, 12],
		look: [103.5, 24.7, -4],
		fov: 44,
		side: sideOf('wishes', -1),
		lift: 0,
		hero: [96, 32, -46],
		heroYaw: -0.1,
		sun: 6.5,
		warm: 0.38,
		narrow: 1
	},
	gifts: {
		cam: [118.6, 25.6, 12],
		look: [123, 26, -3],
		fov: 44,
		side: sideOf('gifts', 1),
		lift: 0,
		hero: [131, 34, -48],
		heroYaw: 0.2,
		sun: 7,
		warm: 0.55,
		narrow: 1
	},
	footer: {
		cam: [136, 27.6, 9.6],
		look: [136.4, 28.9, -2.5],
		fov: 40,
		side: sideOf('footer'),
		lift: 0.34,
		hero: [136.5, 28.7, -2.5],
		heroYaw: 0.05,
		sun: 8,
		warm: 1,
		narrow: 0.9
	}
};

type FleetBalloon = { design: DesignName; position: Triple; scale: number; compact: boolean };

// [design, x, y, z, scale, keep on compact]
const FLEET: [DesignName, number, number, number, number, boolean][] = [
	['sky', 6.2, 9.6, -17, 0.95, true],
	['harlequin', 24, 7.2, -50, 1.3, true],
	['rose', 9.2, 7.8, -10, 1, true],
	['rainbow', -2.6, 9.6, -26, 1.3, true],
	['terracotta', 15.5, 4.8, -30, 1.4, true],
	['chevron', -2, 4.4, -96, 2, true],
	['sky', 28, 11, -58, 1.9, false],
	['rose', 42, 6, -72, 2, false],
	['harlequin', 6, 3.6, -72, 2.1, true],
	['terracotta', 12, 14.5, -56, 1.6, false],
	// Balloon festival around the events section.
	['rainbow', 47.5, 18.6, -6, 1, true],
	['chevron', 53, 23, -16, 1.2, true],
	['harlequin', 44, 15, -22, 1.25, true],
	['rose', 60, 19.5, -28, 1.4, true],
	['sky', 50, 28, -34, 1.5, true],
	['terracotta', 68, 24, -40, 1.6, true],
	['rainbow', 57, 13, -46, 1.7, false],
	['harlequin', 76, 30, -56, 1.9, true],
	['chevron', 64, 17, -66, 2.1, false],
	['rose', 84, 21, -78, 2.3, true],
	['sky', 46, 33, -60, 2, false],
	['terracotta', 90, 14, -96, 2.6, false],
	['rainbow', 38, 25, -80, 2.4, true],
	['harlequin', 72, 36, -100, 2.8, false],
	// Path background and section companions.
	['chevron', 24, 30, -60, 2.2, true],
	['rose', 99.5, 22.2, -12, 1.1, true],
	['sky', 100.2, 24.6, -10.5, 1, true],
	['rose', 112, 34, -70, 2.4, false],
	['sky', 118, 18, -60, 2.2, true],
	['rainbow', 128.5, 30.5, -28, 1.3, true],
	['terracotta', 146, 33, -40, 1.6, true],
	['harlequin', 112, 44, -110, 3, false],
	['chevron', 142, 16, -110, 3, false],
	['sky', 160, 40, -95, 3, false]
];

const TAU = Math.PI * 2;
const OPEN_SECONDS = 3.25;
const OPEN_FLASH = 0.8;
const OPEN_LAND = 0.9;
const MAX_PHOTOS = 8;
const CARD_W = 1.2;
const CARD_H = 1.5;
const WINDOW_MARGIN = 0.07;
const WINDOW_H = 1.12;
const CARD_SPACING = 1.62;

const smootherstep = (value: number) => {
	const x = Math.min(1, Math.max(0, value));
	return x * x * x * (x * (x * 6 - 15) + 10);
};
const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

export function createScene(options: DimensiSceneOptions): DimensiScene {
	const { canvas, reducedMotion, text } = options;
	const compact =
		window.matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: !compact || window.devicePixelRatio < 2,
		powerPreference: 'high-performance'
	});
	let pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.75);
	renderer.setPixelRatio(pixelRatio);
	renderer.toneMapping = NoToneMapping;
	renderer.outputColorSpace = SRGBColorSpace;
	renderer.setClearColor(0xffd9c4, 1);

	const disposables = new Set<{ dispose: () => void }>();
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.add(item);
		return item;
	};
	const instanced: InstancedMesh[] = [];
	const painted: Painted[] = [];
	const paint = (...args: Parameters<typeof paintedTexture>) => {
		const result = paintedTexture(...args);
		track(result.texture);
		painted.push(result);
		return result;
	};

	const scene = new Scene();
	const camera = new PerspectiveCamera(POSES.cover.fov, 1, 0.1, 1800);
	const shared = createSharedUniforms();
	const sunDir = shared.uSunDir.value;
	const setSun = (elevationDeg: number) => {
		const elevation = (elevationDeg * Math.PI) / 180;
		const azimuth = 0.2;
		sunDir
			.set(
				Math.sin(azimuth) * Math.cos(elevation),
				Math.sin(elevation),
				-Math.cos(azimuth) * Math.cos(elevation)
			)
			.normalize();
	};
	setSun(POSES.cover.sun);

	// Bake the dawn sky into an environment map so the balloon fabric is lit by it.
	const pmrem = new PMREMGenerator(renderer);
	const environment = createEnvironmentScene(shared);
	scene.environment = track(pmrem.fromScene(environment.scene, 0.02, 0.1, 200)).texture;
	scene.environmentIntensity = 0.85;
	environment.dispose();
	pmrem.dispose();

	const sunLight = new DirectionalLight(0xffd6ab, 2.3);
	scene.add(sunLight);
	const fillLight = new DirectionalLight(0xffe9df, 1.05);
	fillLight.position.set(-0.4, 0.7, 1);
	scene.add(fillLight);

	const sky = createSkyDome(shared);
	track(sky.geometry);
	track(sky.material as Material);
	scene.add(sky);
	const floor = createCloudFloor(shared, -2.6);
	track(floor.geometry);
	track(floor.material as Material);
	scene.add(floor);

	// --- Clouds -------------------------------------------------------------------------------
	const cameraBasis = {
		uCamRight: { value: new Vector3(1, 0, 0) },
		uCamUp: { value: new Vector3(0, 1, 0) }
	};
	const atlas = track(createPuffAtlas());
	const density = compact ? 1.45 : 1;
	const lowerPuffs: Puff[] = [];
	const rand = seeded(2024);
	const zone = (
		x0: number,
		x1: number,
		z0: number,
		z1: number,
		step: number,
		perHeap: number,
		size: number,
		radius: number,
		height: number,
		base: number
	) => {
		const s = step * density;
		for (let x = x0; x <= x1; x += s) {
			for (let z = z0; z <= z1; z += s) {
				addHeap(
					lowerPuffs,
					rand,
					x + (rand() - 0.5) * s * 0.9,
					z + (rand() - 0.5) * s * 0.9,
					base + (rand() - 0.5) * 0.8,
					radius * (0.75 + rand() * 0.5),
					Math.max(3, Math.round(perHeap / Math.sqrt(density))),
					size,
					height * (0.7 + rand() * 0.6)
				);
			}
		}
	};
	zone(-34, 34, -36, 12, 6.5, 7, 2.9, 3.6, 1.8, -2.2);
	zone(36, 172, -46, 6, 11, 6, 3.8, 5, 2.4, -2.4);
	zone(-90, 240, -124, -48, 18, 5, 6, 8, 2.6, -4.2);
	zone(-180, 340, -320, -128, 36, 4, 11, 16, 3, -9);

	const upperPuffs: Puff[] = [];
	const upperRand = seeded(77);
	addHeap(
		upperPuffs,
		upperRand,
		OPENING_PATCH.x,
		OPENING_PATCH.z,
		10.8,
		5.2,
		compact ? 18 : 28,
		3.4,
		2.2,
		1.25
	);
	addHeap(
		upperPuffs,
		upperRand,
		STORY_CENTER.x - 2,
		STORY_CENTER.z + 1,
		10.4,
		8,
		compact ? 18 : 30,
		3,
		1.6,
		1.3
	);
	addHeap(
		upperPuffs,
		upperRand,
		STORY_CENTER.x + 9,
		STORY_CENTER.z - 9,
		10.6,
		6,
		compact ? 8 : 14,
		3.4,
		1.6,
		1.3
	);
	const patches = compact ? 34 : 58;
	const coverEye = new Vector3(...POSES.cover.cam);
	for (let i = 0; i < patches; i++) {
		const x = -80 + upperRand() * 300;
		const z = -170 + upperRand() * 190;
		const distance = Math.hypot(x - coverEye.x, z - coverEye.z);
		// Keep the rising sun clear from the cover, and the section cameras' foregrounds open.
		const bearing = Math.atan2(x - coverEye.x, -(z - coverEye.z));
		if (distance > 40 && Math.abs(bearing - 0.2) < 0.16) continue;
		if (z > -14 && x > 10) continue;
		const far = Math.min(1, Math.max(0, (distance - 30) / 140));
		addHeap(
			upperPuffs,
			upperRand,
			x,
			z,
			10 + upperRand() * 3,
			4 + far * 10,
			compact ? 4 : 6,
			3 + far * 6,
			1.2 + far * 2,
			1.5
		);
	}

	const lowerMaterial = track(
		createCloudMaterial(atlas, shared, cameraBasis, {
			shadowLow: '#b4a6d8',
			shadowHigh: '#efdde8',
			lit: '#fffbf6',
			rim: '#ffd9a6',
			underColor: '#c8b6e4',
			under: 0.2
		})
	);
	const upperMaterial = track(
		createCloudMaterial(atlas, shared, cameraBasis, {
			shadowLow: '#c4b2dc',
			shadowHigh: '#f5e0e6',
			lit: '#fffbf7',
			rim: '#ffd2a0',
			underColor: '#ffbaa2',
			under: 0.4
		})
	);
	const lowerDeck = createCloudDeck(lowerPuffs, lowerMaterial);
	const upperDeck = createCloudDeck(upperPuffs, upperMaterial);
	track(lowerDeck.geometry);
	track(upperDeck.geometry);
	lowerDeck.mesh.renderOrder = 2;
	upperDeck.mesh.renderOrder = 3;
	scene.add(lowerDeck.mesh, upperDeck.mesh);

	// --- Balloons -----------------------------------------------------------------------------
	const segments = compact ? 36 : 48;
	const sunView = { value: new Vector3() };
	const fleetFabric: FabricUniforms = {
		uFlare: { value: 0 },
		uGlow: { value: 1 },
		uSunView: sunView
	};
	const fabricMaterial = (fabric: FabricUniforms) => {
		const material = track(
			new MeshStandardMaterial({
				vertexColors: true,
				roughness: 0.82,
				metalness: 0,
				side: DoubleSide
			})
		);
		patchMaterial(material, shared, fabric);
		return material;
	};
	const litMaterial = <T extends Material>(material: T) => {
		patchMaterial(material, shared);
		return track(material);
	};
	const fleetMaterial = fabricMaterial(fleetFabric);
	const geometries = new Map<DesignName, BufferGeometry>();
	const designGeometry = (name: DesignName) => {
		let geometry = geometries.get(name);
		if (!geometry) {
			geometry = track(balloonGeometry(DESIGNS[name], segments));
			geometries.set(name, geometry);
		}
		return geometry;
	};

	const fleet: (FleetBalloon & {
		mesh: InstancedMesh;
		slot: number;
		phase: number;
		spin: number;
	})[] = [];
	const fleetSpecs = FLEET.filter((entry) => !compact || entry[5]).map(
		([design, x, y, z, scale, keep]): FleetBalloon => ({
			design,
			position: [x, y, z],
			scale,
			compact: keep
		})
	);
	const byDesign = new Map<DesignName, FleetBalloon[]>();
	for (const spec of fleetSpecs)
		byDesign.set(spec.design, [...(byDesign.get(spec.design) ?? []), spec]);
	for (const [design, specs] of byDesign) {
		const mesh = new InstancedMesh(designGeometry(design), fleetMaterial, specs.length);
		mesh.instanceMatrix.setUsage(DynamicDrawUsage);
		mesh.frustumCulled = false;
		instanced.push(mesh);
		scene.add(mesh);
		specs.forEach((spec, slot) =>
			fleet.push({
				...spec,
				mesh,
				slot,
				phase: rand() * TAU,
				spin: (rand() < 0.5 ? -1 : 1) * (0.04 + rand() * 0.07)
			})
		);
	}

	// The couple's balloon: monogram, burner flame, sandbags and the trailing name banner.
	const heroFabric: FabricUniforms = {
		uFlare: { value: 0 },
		uGlow: { value: 1 },
		uSunView: sunView
	};
	const heroRoot = new Group();
	const heroBody = new Group();
	heroRoot.add(heroBody);
	scene.add(heroRoot);
	heroBody.add(new Mesh(designGeometry('hero'), fabricMaterial(heroFabric)));
	const monogram = paint(512, 512, (context, size) => drawMonogram(context, size, text.initials));
	const decalMaterial = litMaterial(
		new MeshStandardMaterial({
			map: monogram.texture,
			alphaTest: 0.5,
			roughness: 0.8,
			polygonOffset: true,
			polygonOffsetFactor: -2,
			polygonOffsetUnits: -2,
			emissive: new Color(0x3a2010),
			emissiveIntensity: 0.15
		})
	);
	const decal = track(decalGeometry(0, 0.42, 0.42, 0.78));
	heroBody.add(new Mesh(decal, decalMaterial));

	const flameMaterial = track(
		new ShaderMaterial({
			transparent: true,
			depthWrite: false,
			uniforms: { uTime: shared.uTime, uFlare: heroFabric.uFlare },
			vertexShader: /* glsl */ `
				uniform float uTime;
				uniform float uFlare;
				varying float vH;
				varying float vRim;
				void main() {
					vec3 p = position;
					float h = clamp(p.y / 0.5, 0.0, 1.0);
					p.xz *= 1.0 + 0.3 * sin(uTime * 23.0 + h * 9.0) * h;
					p.y *= 0.35 + 1.1 * uFlare + 0.12 * sin(uTime * 17.0);
					vH = h;
					vec4 mv = modelViewMatrix * vec4(p, 1.0);
					vec3 n = normalize(normalMatrix * normal);
					vRim = abs(dot(n, normalize(-mv.xyz)));
					gl_Position = projectionMatrix * mv;
				}
			`,
			fragmentShader: /* glsl */ `
				uniform float uFlare;
				varying float vH;
				varying float vRim;
				void main() {
					vec3 col = mix(vec3(1.0, 0.96, 0.72), vec3(1.0, 0.45, 0.12), smoothstep(0.0, 0.9, vH));
					float a = clamp(uFlare * 1.4, 0.0, 1.0) * pow(vRim, 0.6) * (1.0 - smoothstep(0.55, 1.0, vH));
					gl_FragColor = vec4(col, a);
				}
			`
		})
	);
	const flame = new Mesh(track(flameGeometry()), flameMaterial);
	flame.position.y = BASKET_BOTTOM + 0.34 + 0.36;
	flame.renderOrder = 5;
	heroBody.add(flame);
	const glowTexture = paint(128, 128, (context, size) =>
		drawGlow(context, size, [
			[0, 'rgba(255,236,190,1)'],
			[0.25, 'rgba(255,170,90,0.75)'],
			[0.6, 'rgba(255,120,70,0.22)'],
			[1, 'rgba(255,110,80,0)']
		])
	);
	const glowMaterial = track(
		new SpriteMaterial({
			map: glowTexture.texture,
			transparent: true,
			depthWrite: false,
			opacity: 0
		})
	);
	const glow = new Sprite(glowMaterial);
	glow.position.y = 0.05;
	glow.renderOrder = 6;
	heroBody.add(glow);

	const sandbagGeo = track(sandbagGeometry());
	const bags: { mesh: Mesh; velocity: Vector3; spin: Vector3; dropped: boolean; delay: number }[] =
		[];
	[
		[1, 1],
		[-1, 1],
		[1, -1],
		[-1, -1]
	].forEach(([sx, sz], index) => {
		const mesh = new Mesh(sandbagGeo, fleetMaterial);
		mesh.position.set(sx * 0.235, BASKET_BOTTOM + 0.12, sz * 0.235);
		heroBody.add(mesh);
		bags.push({
			mesh,
			velocity: new Vector3(sx * 0.7, 0.4, sz * 0.7),
			spin: new Vector3(rand() * 4 - 2, rand() * 4 - 2, rand() * 4 - 2),
			dropped: false,
			delay: index * 0.035
		});
	});

	const BANNER_W = 2.5;
	const BANNER_H = 0.6;
	const BANNER_TOP = BASKET_BOTTOM - 0.42;
	const bannerTexture = paint(1024, 248, (context, w, h) => drawBanner(context, w, h, text));
	bannerTexture.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
	const bannerGeometry = track(new PlaneGeometry(BANNER_W, BANNER_H, 30, 4));
	bannerGeometry.translate(0, -BANNER_H / 2, 0);
	const bannerBase = Float32Array.from(bannerGeometry.getAttribute('position').array);
	const banner = new Mesh(
		bannerGeometry,
		litMaterial(
			new MeshStandardMaterial({
				map: bannerTexture.texture,
				alphaTest: 0.5,
				side: DoubleSide,
				roughness: 0.9
			})
		)
	);
	banner.position.y = BANNER_TOP;
	heroBody.add(banner);
	const ropeGeometry = track(new BufferGeometry());
	ropeGeometry.setAttribute(
		'position',
		new BufferAttribute(
			new Float32Array([
				-0.19,
				BASKET_BOTTOM,
				0.05,
				-BANNER_W / 2 + 0.06,
				BANNER_TOP,
				0,
				0.19,
				BASKET_BOTTOM,
				0.05,
				BANNER_W / 2 - 0.06,
				BANNER_TOP,
				0,
				0,
				BASKET_BOTTOM,
				0.05,
				0,
				BANNER_TOP,
				0
			]),
			3
		)
	);
	const ropeMaterial = track(new LineBasicMaterial({ color: 0x6b4a3a }));
	heroBody.add(new LineSegments(ropeGeometry, ropeMaterial));

	// --- Couple: two balloons tethered by a ribbon with a heart charm --------------------------
	const groomInitial = text.groom.charAt(0) || 'R';
	const brideInitial = text.bride.charAt(0) || 'L';
	const coupleBalloons = (['groom', 'bride'] as const).map((design, index) => {
		const root = new Group();
		root.add(new Mesh(designGeometry(design), fleetMaterial));
		const badge = paint(256, 256, (context, size) =>
			drawMonogram(
				context,
				size,
				index ? brideInitial : groomInitial,
				index ? '#ffd27a' : '#9ed9c4'
			)
		);
		const badgeMesh = new Mesh(
			decal,
			litMaterial(
				new MeshStandardMaterial({
					map: badge.texture,
					alphaTest: 0.5,
					roughness: 0.8,
					polygonOffset: true,
					polygonOffsetFactor: -2,
					polygonOffsetUnits: -2
				})
			)
		);
		root.add(badgeMesh);
		root.scale.setScalar(1.05);
		scene.add(root);
		return root;
	});
	const ribbonSegments = 48;
	const ribbon = createRibbon(ribbonSegments, 0.055);
	track(ribbon.geometry);
	const ribbonMesh = new Mesh(
		ribbon.geometry,
		litMaterial(
			new MeshStandardMaterial({
				color: 0xf28e9a,
				roughness: 0.45,
				metalness: 0.05,
				side: DoubleSide
			})
		)
	);
	ribbonMesh.frustumCulled = false;
	scene.add(ribbonMesh);
	const heartMaterial = litMaterial(
		new MeshStandardMaterial({
			color: 0xff7f6e,
			roughness: 0.35,
			metalness: 0.15,
			emissive: new Color(0x5a1408),
			emissiveIntensity: 0.25
		})
	);
	const charm = new Mesh(track(heartGeometry(0.22, 0.08)), heartMaterial);
	scene.add(charm);
	const ribbonPoints: Vector3[] = [];
	const ribbonA = new Vector3();
	const ribbonB = new Vector3();

	// --- Stories: dotted flight path curling through a cloud patch ------------------------------
	const S = STORY_CENTER;
	const pathCurve = new CatmullRomCurve3(
		[
			[-12, 1.2, 6],
			[-7.5, 0.4, 3],
			[-3.6, 1.2, 0.4],
			[-1.4, 3.1, -1.2],
			[1.2, 3.5, -0.4],
			[2.1, 1.7, 1],
			[0.4, 0.5, 1],
			[-0.7, 1.5, -0.4],
			[2.2, 2.8, -2.6],
			[6, 3.6, -5],
			[10, 2.6, -8],
			[14, 3.8, -12]
		].map(([x, y, z]) => new Vector3(S.x + x, S.y + y, S.z + z)),
		false,
		'centripetal'
	);
	const dotCount = compact ? 100 : 160;
	const dots = new InstancedMesh(
		track(new SphereGeometry(0.075, 8, 6)),
		track(new MeshBasicMaterial({ color: 0xff7f6e })),
		dotCount
	);
	dots.frustumCulled = false;
	const dummy = new Object3D();
	for (let i = 0; i < dotCount; i++) {
		dummy.position.copy(pathCurve.getPointAt(i / (dotCount - 1)));
		dummy.scale.setScalar(i % 3 === 0 ? 1.25 : 0.85);
		dummy.updateMatrix();
		dots.setMatrixAt(i, dummy.matrix);
	}
	dots.count = 0;
	instanced.push(dots);
	scene.add(dots);
	const pins = [0.2, 0.5, 0.8].map((t) => {
		const pin = new Mesh(charm.geometry, heartMaterial);
		pin.position.copy(pathCurve.getPointAt(t)).add(new Vector3(0, 0.45, 0));
		pin.scale.setScalar(1.2);
		pin.visible = false;
		scene.add(pin);
		return { pin, t };
	});

	// --- Paper planes (RSVP) and birds (cover + wishes) ---------------------------------------
	const planeMaterial = litMaterial(
		new MeshStandardMaterial({
			side: DoubleSide,
			flatShading: true,
			roughness: 0.85,
			color: 0xffffff
		})
	);
	const planeCount = compact ? 6 : 10;
	const planes = new InstancedMesh(track(paperPlaneGeometry()), planeMaterial, planeCount);
	planes.instanceMatrix.setUsage(DynamicDrawUsage);
	planes.frustumCulled = false;
	const planeTints = [0xfff8f2, 0xffd9c9, 0xd8f0e6, 0xfff1c9, 0xe3dcf7, 0xffe0e3].map(
		(value) => new Color(value)
	);
	const planeState = Array.from({ length: planeCount }, (_, index) => ({
		offset: index / planeCount + rand() * 0.05,
		speed: 0.045 + rand() * 0.02,
		y: 20.6 + rand() * 2.4,
		z: -3.5 + rand() * 6,
		wobble: rand() * TAU
	}));
	planeState.forEach((_, index) => planes.setColorAt(index, planeTints[index % planeTints.length]));
	instanced.push(planes);
	scene.add(planes);
	const pathHead = new Mesh(planes.geometry, planeMaterial);
	pathHead.scale.setScalar(1.1);
	scene.add(pathHead);

	const coverBirds = compact ? 5 : 8;
	const sweepBirds = compact ? 8 : 13;
	const birds = new InstancedMesh(
		track(birdGeometry()),
		track(birdMaterial(shared)),
		coverBirds + sweepBirds
	);
	birds.instanceMatrix.setUsage(DynamicDrawUsage);
	birds.frustumCulled = false;
	instanced.push(birds);
	scene.add(birds);
	const birdState = Array.from({ length: coverBirds + sweepBirds }, (_, index) => ({
		cover: index < coverBirds,
		dx: (rand() - 0.5) * (index < coverBirds ? 9 : 6),
		dy: (rand() - 0.5) * (index < coverBirds ? 2.4 : 2),
		dz: (rand() - 0.5) * (index < coverBirds ? 6 : 4),
		phase: rand() * TAU
	}));

	// --- Gifts: a balloon carrying a wrapped gift box -------------------------------------------
	const giftRoot = new Group();
	giftRoot.add(new Mesh(track(giftBalloonGeometry(segments)), fleetMaterial));
	const tagTexture = paint(256, 128, (context, w, h) =>
		drawGiftTag(context, w, h, { initials: text.initials, date: text.date })
	);
	const tag = new Mesh(
		track(new PlaneGeometry(0.62, 0.31)),
		litMaterial(
			new MeshStandardMaterial({
				map: tagTexture.texture,
				alphaTest: 0.4,
				side: DoubleSide,
				roughness: 0.9
			})
		)
	);
	tag.geometry.translate(0.31, 0, 0);
	tag.position.set(0.36, -1.32, 0.37);
	giftRoot.add(tag);
	giftRoot.scale.setScalar(1.45);
	giftRoot.position.copy(GIFT_POSITION);
	scene.add(giftRoot);

	// --- Gallery: postcards pegged along bunting between two balloons ---------------------------
	const loader = new TextureLoader();
	let disposed = false;
	const photoUrls = options.photos.slice(0, MAX_PHOTOS);
	const gallery = new Group();
	gallery.position.copy(GALLERY_CENTER);
	scene.add(gallery);
	const span = Math.max(7.4, (Math.max(1, photoUrls.length) - 1) * CARD_SPACING + 3.8);
	const sag = 0.45 + span * 0.025;
	const anchorL = new Vector3(-span / 2, 0, 0);
	const anchorR = new Vector3(span / 2, 0, 0);
	const stringPoints = sagPoints(anchorL, anchorR, sag, 48, []);
	const stringY = (x: number) => {
		const t = (x + span / 2) / span;
		return -sag * 4 * t * (1 - t);
	};
	const stringMaterial = litMaterial(new MeshStandardMaterial({ color: 0x7d5a48, roughness: 0.9 }));
	gallery.add(
		new Mesh(
			track(new TubeGeometry(new CatmullRomCurve3(stringPoints), 96, 0.014, 5)),
			stringMaterial
		)
	);
	for (const [index, design] of (['rainbow', 'harlequin'] as const).entries()) {
		const balloon = new Mesh(designGeometry(design), fleetMaterial);
		const x = index ? span / 2 + 0.05 : -span / 2 - 0.05;
		balloon.position.set(x, -BASKET_BOTTOM * 1.05, 0);
		balloon.scale.setScalar(1.05);
		balloon.rotation.y = index ? -0.5 : 0.4;
		gallery.add(balloon);
	}
	const postcard = paint(512, 640, (context, w, h) =>
		drawPostcard(context, w, h, text, (WINDOW_MARGIN + WINDOW_H + 0.02) / CARD_H)
	);
	const placeholder = paint(256, 272, (context, w, h) =>
		drawPhotoPlaceholder(context, w, h, text.initials)
	);
	const paperMaterial = litMaterial(
		new MeshStandardMaterial({ map: postcard.texture, roughness: 0.92, side: DoubleSide })
	);
	const cardGeometry = track(new PlaneGeometry(CARD_W, CARD_H));
	cardGeometry.translate(0, -CARD_H / 2 - 0.06, 0);
	const windowW = CARD_W - WINDOW_MARGIN * 2;
	const photoGeometry = track(new PlaneGeometry(windowW, WINDOW_H));
	photoGeometry.translate(0, -0.06 - WINDOW_MARGIN - WINDOW_H / 2, 0.006);
	const cards: { pivot: Group; x: number; phase: number }[] = [];
	const pickables: Mesh[] = [];
	const pegCount = Math.max(1, photoUrls.length);
	const pegs = new InstancedMesh(
		track(new BoxGeometry(0.06, 0.16, 0.04)),
		litMaterial(new MeshStandardMaterial({ color: 0xd9a878, roughness: 0.7 })),
		pegCount
	);
	pegs.instanceMatrix.setUsage(DynamicDrawUsage);
	pegs.count = photoUrls.length;
	instanced.push(pegs);
	gallery.add(pegs);
	photoUrls.forEach((url, index) => {
		const x = (index - (photoUrls.length - 1) / 2) * CARD_SPACING;
		const pivot = new Group();
		pivot.position.set(x, stringY(x), 0);
		const paper = new Mesh(cardGeometry, paperMaterial);
		const material = track(new MeshBasicMaterial({ map: placeholder.texture, toneMapped: false }));
		const photo = new Mesh(photoGeometry, material);
		paper.userData.index = index;
		photo.userData.index = index;
		pivot.add(paper, photo);
		gallery.add(pivot);
		pickables.push(paper, photo);
		cards.push({ pivot, x, phase: rand() * TAU });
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
				const planeAspect = windowW / WINDOW_H;
				if (imageAspect > planeAspect) {
					texture.repeat.set(planeAspect / imageAspect, 1);
					texture.offset.set((1 - texture.repeat.x) / 2, 0);
				} else {
					texture.repeat.set(1, imageAspect / planeAspect);
					texture.offset.set(0, (1 - texture.repeat.y) / 2);
				}
				material.map = texture;
				material.needsUpdate = true;
			},
			undefined,
			() => {
				// Cross-origin or missing photos keep the painted sky placeholder.
			}
		);
	});
	const flagColors = [0xff8c7a, 0xe9b949, 0x9ed9c4, 0x9fd3f5, 0xb9a7e8, 0xf29ca3].map(
		(value) => new Color(value)
	);
	const flagXs: number[] = [];
	for (let x = -span / 2 + 0.35; x < span / 2 - 0.2; x += 0.27) {
		const nearCard = cards.some((card) => Math.abs(card.x - x) < CARD_W / 2 + 0.08);
		if (!nearCard) flagXs.push(x);
	}
	const flagGeometry = track(new BufferGeometry());
	flagGeometry.setAttribute(
		'position',
		new BufferAttribute(new Float32Array([-0.11, 0, 0, 0.11, 0, 0, 0, -0.3, 0]), 3)
	);
	flagGeometry.computeVertexNormals();
	const flags = new InstancedMesh(
		flagGeometry,
		litMaterial(new MeshStandardMaterial({ side: DoubleSide, roughness: 0.85 })),
		Math.max(1, flagXs.length)
	);
	flags.count = flagXs.length;
	flags.instanceMatrix.setUsage(DynamicDrawUsage);
	flagXs.forEach((_, index) => flags.setColorAt(index, flagColors[index % flagColors.length]));
	instanced.push(flags);
	gallery.add(flags);

	// --- Animated state ----------------------------------------------------------------------
	type Mode = 'cover' | 'opening' | 'scroll';
	const camPos = new Vector3(...POSES.cover.cam);
	const lookPos = new Vector3(...POSES.cover.look);
	const heroPos = new Vector3(...COVER_HERO);
	const targetCam = new Vector3();
	const targetLook = new Vector3();
	const parallax = new Vector2();
	const pointer = new Vector2();
	let fov = POSES.cover.fov;
	let sideNow = POSES.cover.side;
	let liftNow = 0;
	let heroYaw = POSES.cover.heroYaw;
	let sunNow = POSES.cover.sun;
	let warmNow = POSES.cover.warm;
	let yaw = 0;
	let yawVelocity = 0;
	let pitch = 0;
	let galleryLevel = 0;
	let storiesLevel = 0;
	let galleryPan = 0;
	let galleryVelocity = 0;
	let galleryHalfWidth = 4;
	let time = 0;
	let stations: DimensiStation[] = [];
	let progress = 0;
	let mode: Mode = 'cover';
	let firstFrame = true;
	let openStart = 0;
	let openFlash: (() => void) | undefined;
	let openResolve: (() => void) | undefined;
	const openFrom = { cam: new Vector3(), look: new Vector3() };
	let frameSamples = 0;
	let frameTotal = 0;
	let last = performance.now();
	let width = 1;
	let height = 1;
	const defaultStations = DIMENSI_STATIONS.filter((station) => station !== 'cover');

	const pose: Pose = {
		...POSES.cover,
		cam: [...POSES.cover.cam],
		look: [...POSES.cover.look],
		hero: [...POSES.cover.hero]
	};
	function activeStations(): DimensiStation[] {
		if (mode === 'cover') return ['cover'];
		return stations.length ? stations : defaultStations;
	}
	function blendPose(): Pose {
		const list = activeStations();
		const value = Math.min(list.length - 1, Math.max(0, progress));
		const index = Math.floor(value);
		const from = POSES[list[index]];
		const to = POSES[list[Math.min(list.length - 1, index + 1)]];
		const t = smootherstep(value - index);
		for (let axis = 0; axis < 3; axis++) {
			pose.cam[axis] = from.cam[axis] + (to.cam[axis] - from.cam[axis]) * t;
			pose.look[axis] = from.look[axis] + (to.look[axis] - from.look[axis]) * t;
			pose.hero[axis] = from.hero[axis] + (to.hero[axis] - from.hero[axis]) * t;
		}
		pose.fov = from.fov + (to.fov - from.fov) * t;
		pose.side = from.side + (to.side - from.side) * t;
		pose.lift = from.lift + (to.lift - from.lift) * t;
		pose.heroYaw = from.heroYaw + (to.heroYaw - from.heroYaw) * t;
		pose.sun = from.sun + (to.sun - from.sun) * t;
		pose.warm = from.warm + (to.warm - from.warm) * t;
		pose.narrow = from.narrow + (to.narrow - from.narrow) * t;
		return pose;
	}
	function levelOf(station: DimensiStation) {
		if (mode === 'cover') return 0;
		const index = activeStations().indexOf(station);
		return index < 0 ? 0 : clamp01(1 - Math.abs(progress - index));
	}

	function resize() {
		width = Math.max(1, canvas.clientWidth);
		height = Math.max(1, canvas.clientHeight);
		renderer.setPixelRatio(pixelRatio);
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
	}
	resize();
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);

	// --- Input -------------------------------------------------------------------------------
	const raycaster = new Raycaster();
	const ndc = new Vector2();
	function photoAt(clientX: number, clientY: number) {
		if (galleryLevel < 0.55 || !pickables.length) return -1;
		const rect = canvas.getBoundingClientRect();
		ndc.set(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		raycaster.setFromCamera(ndc, camera);
		const hit = raycaster.intersectObjects(pickables, false)[0];
		return typeof hit?.object.userData.index === 'number'
			? (hit.object.userData.index as number)
			: -1;
	}
	let dragging = false;
	let dragDistance = 0;
	let lastX = 0;
	let lastY = 0;
	const onPointerDown = (event: PointerEvent) => {
		if (mode === 'opening') return;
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
			const dy = event.clientY - lastY;
			dragDistance += Math.abs(dx) + Math.abs(dy);
			lastX = event.clientX;
			lastY = event.clientY;
			if (galleryLevel > 0.5) galleryVelocity -= (dx / width) * 2 * galleryHalfWidth * 0.9;
			else {
				yawVelocity -= dx * 0.0011;
				pitch = Math.max(-0.12, Math.min(0.16, pitch - dy * 0.0006));
			}
		}
		if (event.pointerType === 'mouse') {
			const overCanvas = event.target === canvas;
			const hover = overCanvas ? photoAt(event.clientX, event.clientY) : -1;
			canvas.style.cursor =
				hover >= 0 ? 'pointer' : overCanvas ? (dragging ? 'grabbing' : 'grab') : '';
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
		else if (!disposed) {
			last = performance.now();
			renderer.setAnimationLoop(frame);
		}
	};
	document.addEventListener('visibilitychange', onVisibility);

	void fontsReady().then(() => {
		if (disposed) return;
		for (const item of painted) item.redraw();
	});

	// --- Frame -------------------------------------------------------------------------------
	const direction = new Vector3();
	const right = new Vector3();
	const upAxis = new Vector3(0, 1, 0);
	const tmp = new Vector3();
	const tmp2 = new Vector3();
	const followOffset = new Vector3(-1.3, -3.3, 8.6);

	function updateBanner() {
		const position = bannerGeometry.getAttribute('position');
		const array = position.array as Float32Array;
		for (let i = 0; i < position.count; i++) {
			const x = bannerBase[i * 3];
			const y = bannerBase[i * 3 + 1];
			const depth = -y / BANNER_H;
			const amplitude = 0.02 + 0.07 * depth;
			array[i * 3 + 2] =
				Math.sin(x * 2.3 - time * 2.1 + depth * 1.4) * amplitude -
				depth * 0.12 +
				Math.sin(time * 0.7 + x) * 0.015;
		}
		position.needsUpdate = true;
		bannerGeometry.computeVertexNormals();
	}

	function placeFleet() {
		for (const balloon of fleet) {
			const [x, y, z] = balloon.position;
			dummy.position.set(x, y + Math.sin(time * 0.45 + balloon.phase) * 0.2 * balloon.scale, z);
			dummy.rotation.set(
				Math.sin(time * 0.3 + balloon.phase) * 0.025,
				balloon.phase + time * balloon.spin,
				0
			);
			dummy.scale.setScalar(balloon.scale);
			dummy.updateMatrix();
			balloon.mesh.setMatrixAt(balloon.slot, dummy.matrix);
		}
		for (const mesh of byDesignMeshes) mesh.instanceMatrix.needsUpdate = true;
	}
	const byDesignMeshes = Array.from(new Set(fleet.map((balloon) => balloon.mesh)));

	function placeCouple() {
		coupleBalloons.forEach((root, index) => {
			const sign = index ? 1 : -1;
			root.position.set(
				COUPLE_CENTER.x + sign * COUPLE_SPREAD + Math.sin(time * 0.35 + index) * 0.15,
				COUPLE_CENTER.y + Math.sin(time * 0.5 + index * 2.1) * 0.22,
				COUPLE_CENTER.z
			);
			root.rotation.y = -sign * 0.35 + Math.sin(time * 0.2 + index) * 0.08;
			root.rotation.z = Math.sin(time * 0.4 + index) * 0.02;
		});
		ribbonA.set(0, BASKET_BOTTOM + 0.05, 0.15).applyMatrix4(coupleBalloons[0].matrixWorld);
		ribbonB.set(0, BASKET_BOTTOM + 0.05, 0.15).applyMatrix4(coupleBalloons[1].matrixWorld);
		sagPoints(ribbonA, ribbonB, 1.5 + Math.sin(time * 0.6) * 0.06, ribbonSegments, ribbonPoints);
		for (let i = 0; i <= ribbonSegments; i++)
			ribbonPoints[i].z += Math.sin((i / ribbonSegments) * Math.PI) * 0.5;
		ribbon.update(ribbonPoints, time);
		const middle = ribbonPoints[ribbonSegments / 2];
		charm.position.set(middle.x, middle.y - 0.26, middle.z);
		charm.rotation.set(0, Math.sin(time * 0.8) * 0.5, Math.sin(time * 1.1) * 0.08);
	}

	function placeBirds() {
		birdState.forEach((bird, index) => {
			if (bird.cover) {
				const loop = ((time * 1.1 + bird.phase * 0.3) % 120) - 60;
				dummy.position.set(
					-6 + loop + bird.dx,
					10.5 + bird.dy + Math.sin(time * 0.4 + bird.phase) * 0.4,
					-62 + bird.dz
				);
				dummy.rotation.set(0, Math.PI / 2, Math.sin(time * 0.5 + bird.phase) * 0.15);
				dummy.scale.setScalar(2.2);
			} else {
				const cycle = ((time * 0.085 + 0.35) % 1) * 34;
				const along = 118 - cycle;
				dummy.position.set(
					along + bird.dx + Math.abs(bird.dz) * 1.2,
					24.8 + bird.dy + Math.sin(time * 0.8 + bird.phase) * 0.35,
					-2.5 + bird.dz
				);
				dummy.rotation.set(0, -Math.PI / 2 + 0.2, Math.sin(time * 0.9 + bird.phase) * 0.18);
				dummy.scale.setScalar(1.35);
			}
			dummy.updateMatrix();
			birds.setMatrixAt(index, dummy.matrix);
		});
		birds.instanceMatrix.needsUpdate = true;
	}

	function placePlanes() {
		planeState.forEach((plane, index) => {
			const u = (plane.offset + time * plane.speed) % 1;
			const x = 79 + u * 36;
			const y = plane.y + Math.sin(u * TAU * 1.5 + plane.wobble) * 0.7;
			const z = plane.z + Math.sin(u * TAU + plane.wobble) * 1.6;
			tmp.set(x, y, z);
			tmp2.set(
				x + 0.5,
				plane.y + Math.sin((u + 0.014) * TAU * 1.5 + plane.wobble) * 0.7,
				plane.z + Math.sin((u + 0.014) * TAU + plane.wobble) * 1.6
			);
			dummy.position.copy(tmp);
			dummy.lookAt(tmp2);
			dummy.rotateZ(Math.sin(u * TAU * 1.5 + plane.wobble) * 0.45);
			dummy.rotateX(0.18);
			dummy.scale.setScalar(2.4);
			dummy.updateMatrix();
			planes.setMatrixAt(index, dummy.matrix);
		});
		planes.instanceMatrix.needsUpdate = true;
	}

	function placeGallery() {
		gallery.position.set(
			GALLERY_CENTER.x,
			GALLERY_CENTER.y + Math.sin(time * 0.5) * 0.08,
			GALLERY_CENTER.z
		);
		gallery.rotation.z = Math.sin(time * 0.33) * 0.008;
		const wind = Math.sin(time * 0.7) * 0.5 + 0.5;
		cards.forEach((card, index) => {
			card.pivot.rotation.set(
				Math.sin(time * 1.3 + card.phase) * 0.1 + wind * 0.08,
				Math.sin(time * 0.8 + card.phase) * 0.12,
				Math.sin(time * 1.1 + card.phase * 1.7) * 0.05
			);
			dummy.position.set(card.x, stringY(card.x) - 0.02, 0.03);
			dummy.rotation.set(0, 0, 0);
			dummy.scale.setScalar(1);
			dummy.updateMatrix();
			pegs.setMatrixAt(index, dummy.matrix);
		});
		pegs.instanceMatrix.needsUpdate = true;
		flagXs.forEach((x, index) => {
			dummy.position.set(x, stringY(x), 0);
			dummy.rotation.set(Math.sin(time * 2.1 + index * 0.9) * 0.28 + wind * 0.15, 0, 0);
			dummy.scale.setScalar(1);
			dummy.updateMatrix();
			flags.setMatrixAt(index, dummy.matrix);
		});
		flags.instanceMatrix.needsUpdate = true;
	}

	function placeStories() {
		const reveal = smootherstep((storiesLevel - 0.15) / 0.75);
		dots.count = Math.round(dotCount * reveal);
		dots.visible = dots.count > 0;
		const head = reveal > 0.02 ? Math.min(reveal, 0.999) * (0.94 + 0.06 * Math.sin(time * 0.6)) : 0;
		pathHead.visible = head > 0;
		if (pathHead.visible) {
			pathHead.position.copy(pathCurve.getPointAt(head));
			pathHead.lookAt(tmp.copy(pathCurve.getPointAt(Math.min(1, head + 0.01))));
		}
		for (const { pin, t } of pins) {
			pin.visible = reveal > t;
			pin.rotation.y = time * 1.2 + t * 6;
		}
	}

	function placeGift() {
		giftRoot.position.set(
			GIFT_POSITION.x,
			GIFT_POSITION.y + Math.sin(time * 0.55) * 0.2,
			GIFT_POSITION.z
		);
		giftRoot.rotation.y = -0.45 + Math.sin(time * 0.22) * 0.25;
		tag.rotation.set(0, Math.sin(time * 1.2) * 0.4, Math.sin(time * 1.6) * 0.1);
	}

	function frame(now: number) {
		const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
		last = now;
		const motion = reducedMotion ? 0 : 1;
		time += dt * motion;
		shared.uTime.value = time;
		const ease = (rate: number) => (reducedMotion ? 1 : 1 - Math.exp(-rate * dt));

		if (frameSamples < 150 && mode !== 'opening') {
			frameSamples += 1;
			frameTotal += dt;
			if (frameSamples === 150 && frameTotal / frameSamples > 0.026 && pixelRatio > 1) {
				pixelRatio = 1;
				resize();
			}
		}

		const target = blendPose();
		const aspect = camera.aspect;
		const wide = aspect > 1.15 && width >= 900;
		const pullBack = aspect < 1.05 ? Math.min(2.25, 1.04 / aspect) : 1;
		const reach = 1 + (pullBack - 1) * target.narrow;
		targetLook.set(...target.look);
		targetCam
			.set(...target.cam)
			.sub(targetLook)
			.multiplyScalar(reach)
			.add(targetLook);

		galleryLevel += (levelOf('gallery') - galleryLevel) * ease(3);
		storiesLevel += (levelOf('stories') - storiesLevel) * ease(2);
		const galleryDistance = POSES.gallery.cam[2] - POSES.gallery.look[2];
		galleryHalfWidth =
			Math.tan((POSES.gallery.fov * Math.PI) / 360) *
			galleryDistance *
			(1 + (pullBack - 1) * POSES.gallery.narrow) *
			aspect;
		const maxPan = Math.max(0, span / 2 - galleryHalfWidth * 0.72);
		galleryPan += galleryVelocity;
		galleryVelocity *= Math.exp(-dt * 6);
		if (galleryPan > maxPan) galleryPan += (maxPan - galleryPan) * ease(8);
		if (galleryPan < -maxPan) galleryPan += (-maxPan - galleryPan) * ease(8);
		targetCam.x += galleryPan * galleryLevel;
		targetLook.x += galleryPan * galleryLevel;

		sunNow += (target.sun - sunNow) * ease(1.2);
		warmNow += (target.warm - warmNow) * ease(1.2);
		setSun(sunNow);
		shared.uWarm.value = warmNow;
		sunLight.position.copy(sunDir).multiplyScalar(100);

		let flare: number;
		if (mode === 'opening') {
			const u = Math.min(1, (now - openStart) / 1000 / OPEN_SECONDS);
			const lift = smootherstep((u - 0.18) / 0.82);
			const drift = smootherstep((u - 0.1) / 0.9);
			heroPos.set(
				COVER_HERO[0] + (OPENING_PATCH.x - COVER_HERO[0]) * drift,
				COVER_HERO[1] + 15.8 * lift,
				COVER_HERO[2] + (OPENING_PATCH.z - 1 - COVER_HERO[2]) * drift
			);
			flare = smootherstep(u / 0.12) * (1 - 0.55 * smootherstep((u - 0.62) / 0.3));
			const follow = smootherstep(u / 0.4);
			tmp.copy(heroPos).add(followOffset);
			camPos.lerpVectors(openFrom.cam, tmp, follow);
			tmp.copy(heroPos).add(tmp2.set(0, 0.9, 0));
			lookPos.lerpVectors(openFrom.look, tmp, smootherstep(u / 0.3));
			fov = POSES.cover.fov + 10 * Math.sin(Math.PI * clamp01((u - 0.4) / 0.6));
			for (const bag of bags) {
				if (!bag.dropped && u > 0.16 + bag.delay) {
					bag.dropped = true;
					scene.attach(bag.mesh);
				}
				if (bag.dropped) {
					bag.velocity.y -= 9.8 * dt;
					bag.mesh.position.addScaledVector(bag.velocity, dt);
					bag.mesh.rotation.x += bag.spin.x * dt;
					bag.mesh.rotation.z += bag.spin.z * dt;
					if (bag.mesh.position.y < -3) bag.mesh.visible = false;
				}
			}
			if (u >= OPEN_FLASH && openFlash) {
				openFlash();
				openFlash = undefined;
			}
			if (u >= OPEN_LAND) {
				mode = 'scroll';
				for (const bag of bags) bag.mesh.visible = false;
				openResolve?.();
				openResolve = undefined;
			}
		} else {
			camPos.lerp(targetCam, ease(1.9));
			lookPos.lerp(targetLook, ease(2.3));
			fov += (target.fov - fov) * ease(1.8);
			if (mode === 'cover') heroPos.set(...COVER_HERO);
			else heroPos.lerp(tmp.set(...target.hero), ease(1.1));
			// Idle burner puffs on the cover, a steady glow when the couple's balloon is close.
			const puff = Math.max(0, Math.sin(time * 1.05)) ** 24;
			flare = mode === 'cover' ? puff * 0.55 : levelOf('footer') * (0.25 + puff * 0.4);
		}
		heroFabric.uFlare.value = flare;
		glowMaterial.opacity = Math.min(1, flare * 1.1);
		glow.scale.setScalar(0.6 + flare * 1.3);
		flame.visible = flare > 0.02;

		heroYaw += (target.heroYaw - heroYaw) * ease(1.5);
		heroRoot.position.copy(heroPos);
		heroRoot.rotation.y = heroYaw + Math.sin(time * 0.25) * 0.08;
		heroBody.position.y = Math.sin(time * 0.6) * 0.1;
		heroBody.rotation.z = Math.sin(time * 0.5) * 0.02;

		// Wide screens: lens shift moves the subject opposite the text column.
		sideNow += ((wide ? target.side : 0) - sideNow) * ease(2.2);
		liftNow += (target.lift - liftNow) * ease(2.2);

		// Drag turns the view; it drifts back to the composed pose when released.
		yaw += yawVelocity;
		yawVelocity *= Math.exp(-dt * 4);
		if (!dragging) {
			yaw *= Math.exp(-dt * 0.45);
			pitch *= Math.exp(-dt * 0.6);
		}
		yaw = Math.max(-0.9, Math.min(0.9, yaw));

		const hoverWeight = mode === 'cover' ? 1 : 0.5;
		const drift = reducedMotion ? 0 : 1;
		parallax.x +=
			(pointer.x * 0.45 * hoverWeight + Math.sin(time * 0.19) * 0.15 * drift - parallax.x) *
			ease(2.5);
		parallax.y +=
			(-pointer.y * 0.25 * hoverWeight + Math.cos(time * 0.15) * 0.1 * drift - parallax.y) *
			ease(2.5);

		camera.position.copy(camPos);
		direction.subVectors(lookPos, camPos);
		right.crossVectors(direction, upAxis).normalize();
		if (mode !== 'opening') {
			camera.position.addScaledVector(right, parallax.x);
			camera.position.y += parallax.y;
		}
		direction.applyAxisAngle(upAxis, yaw);
		direction.applyAxisAngle(right, pitch);
		camera.lookAt(tmp.copy(camera.position).add(direction));
		if (Math.abs(camera.fov - fov) > 0.01) camera.fov = fov;
		camera.setViewOffset(
			width,
			height,
			-sideNow * width * 0.2,
			liftNow * height * 0.5,
			width,
			height
		);
		camera.updateMatrixWorld();

		cameraBasis.uCamRight.value.setFromMatrixColumn(camera.matrixWorld, 0);
		cameraBasis.uCamUp.value.setFromMatrixColumn(camera.matrixWorld, 1);
		sunView.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);
		lowerDeck.sort(camera.position);
		upperDeck.sort(camera.position);
		const aboveUpper = camera.position.y > 12;
		lowerDeck.mesh.renderOrder = aboveUpper ? 2 : 3;
		upperDeck.mesh.renderOrder = aboveUpper ? 3 : 2;
		floor.position.x = camera.position.x;
		floor.position.z = camera.position.z;

		placeFleet();
		placeCouple();
		placeBirds();
		placePlanes();
		placeGallery();
		placeStories();
		placeGift();
		if (!reducedMotion || firstFrame) updateBanner();

		renderer.render(scene, camera);
		if (firstFrame) {
			firstFrame = false;
			options.onReady();
		}
	}
	renderer.setAnimationLoop(frame);

	return {
		setStations(next) {
			stations = next.filter((station) => station !== 'cover');
			if (mode === 'cover' && stations.length) mode = 'scroll';
		},
		setProgress(value) {
			progress = Number.isFinite(value) ? value : 0;
		},
		open(onFlash) {
			if (reducedMotion || mode !== 'cover') {
				if (mode === 'cover') mode = 'scroll';
				for (const bag of bags) bag.mesh.visible = false;
				return Promise.resolve();
			}
			return new Promise<void>((resolve) => {
				openFlash = onFlash;
				openResolve = resolve;
				openFrom.cam.copy(camPos);
				openFrom.look.copy(lookPos);
				yawVelocity = 0;
				openStart = performance.now();
				mode = 'opening';
			});
		},
		destroy() {
			if (disposed) return;
			disposed = true;
			openResolve?.();
			openResolve = undefined;
			renderer.setAnimationLoop(null);
			resizeObserver.disconnect();
			canvas.removeEventListener('pointerdown', onPointerDown);
			canvas.removeEventListener('webglcontextlost', onContextLost);
			window.removeEventListener('pointermove', onPointerMove);
			window.removeEventListener('pointerup', onPointerUp);
			window.removeEventListener('pointercancel', onPointerCancel);
			document.removeEventListener('visibilitychange', onVisibility);
			for (const mesh of instanced) mesh.dispose();
			for (const item of disposables) item.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
