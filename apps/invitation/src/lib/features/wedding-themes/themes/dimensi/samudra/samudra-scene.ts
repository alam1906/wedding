// Samudra: a luminous underwater world. Scroll is a dive from a pearl clam on sunlit sand,
// up into the bright shallows, down past a reef garden, sunken coral arches, a drop-off where
// photos float in bubbles, a column of lantern jellyfish, a second pearl clam, and finally the
// twilight zone where bioluminescence draws a heart around the couple's initials.
import {
	AdditiveBlending,
	BufferGeometry,
	BackSide,
	CatmullRomCurve3,
	Color,
	DirectionalLight,
	DoubleSide,
	Euler,
	Float32BufferAttribute,
	FogExp2,
	Group,
	HemisphereLight,
	InstancedBufferAttribute,
	InstancedBufferGeometry,
	InstancedMesh,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	NeutralToneMapping,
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
	Sphere,
	SphereGeometry,
	Sprite,
	SpriteMaterial,
	TextureLoader,
	Vector2,
	Vector3,
	Vector4,
	WebGLRenderer,
	type IUniform,
	type Material,
	type Texture
} from 'three';
import type { DimensiScene, DimensiSceneOptions, DimensiStation } from '../dimensi-types.js';
import {
	CLAM,
	archGeometry,
	brainCoralGeometry,
	branchingCoralGeometry,
	clamEarGeometry,
	clamValveGeometry,
	fishGeometry,
	jellyBellGeometry,
	jellyTentacleGeometry,
	rockGeometry,
	seahorseFinGeometry,
	seahorseGeometry,
	spongeGeometry,
	terrainGeometry
} from './samudra-models.js';
import {
	BELL_FRAGMENT,
	BELL_VERTEX,
	BUBBLE_FRAGMENT,
	BUBBLE_VERTEX,
	FIN_FRAGMENT,
	FIN_VERTEX,
	FISH_FRAGMENT,
	FISH_VERTEX,
	FLOOR_FRAGMENT,
	FLOOR_VERTEX,
	GRASS_FRAGMENT,
	GRASS_VERTEX,
	HEART_FRAGMENT,
	HEART_VERTEX,
	LIT_FRAGMENT,
	LIT_VERTEX,
	RAY_FRAGMENT,
	RAY_VERTEX,
	SHELL_FRAGMENT,
	SHELL_VERTEX,
	SKY_FRAGMENT,
	SKY_VERTEX,
	SNOW_FRAGMENT,
	SNOW_VERTEX,
	SURFACE_FRAGMENT,
	TENTACLE_FRAGMENT,
	TENTACLE_VERTEX
} from './samudra-shaders.js';
import {
	bloomTexture,
	glowTexture,
	initialsTexture,
	placeholderTexture,
	sandWritingTexture,
	softDiscMask
} from './samudra-textures.js';
import {
	ARCHES,
	COUPLE_CENTER,
	COVER_CLAM,
	DATE_WRITING,
	DEPTH_STOPS,
	GALLERY_CENTER,
	GIFT_ROCK,
	HEART_CENTER,
	JELLY_FIELD,
	NAME_WRITING,
	POSES,
	REEF_CENTER,
	SURFACE_Y,
	TAU,
	clamp01,
	easeInOutSine,
	floorHeight,
	lerp,
	random,
	smoothstep,
	smootherstep,
	type Triple
} from './samudra-world.js';

const DEG = Math.PI / 180;
const UP = new Vector3(0, 1, 0);
const OPEN_SECONDS = 3.2;
const OPEN_FLASH = 0.8;
const OPEN_RESOLVE = 0.9;
const MAX_PHOTOS = 8;
const COVER_LIST: DimensiStation[] = ['cover'];
const CLAM_SCALE = 1.3;

type Uniforms = Record<string, IUniform>;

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
	renderer.toneMapping = NeutralToneMapping;
	renderer.toneMappingExposure = 1.02;

	const disposables = new Set<{ dispose: () => void }>();
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.add(item);
		return item;
	};
	const rng = random(20271212);
	const counts = (value: number) => Math.max(1, Math.round(value * (compact ? 0.55 : 1)));

	const scene = new Scene();
	const fog = new FogExp2(0x0f7682, 0.034);
	scene.fog = fog;
	const camera = new PerspectiveCamera(POSES.cover.fov, 1, 0.1, 260);

	const shared = {
		uTime: { value: 0 },
		uFogColor: { value: new Color('#0f7682') },
		uFogDensity: { value: 0.034 },
		uSunDir: { value: new Vector3(0.28, 1, 0.16).normalize() },
		uCaustic: { value: 1 }
	};
	const shader = (
		vertexShader: string,
		fragmentShader: string,
		uniforms: Uniforms,
		params: ConstructorParameters<typeof ShaderMaterial>[0] = {}
	) =>
		track(
			new ShaderMaterial({
				vertexShader,
				fragmentShader,
				uniforms: { ...shared, ...uniforms },
				...params
			})
		);
	const additive = {
		transparent: true,
		depthWrite: false,
		blending: AdditiveBlending,
		toneMapped: false
	};

	// Underwater image-based lighting: bright aqua above, deep teal below.
	{
		const envScene = new Scene();
		const envMaterial = new ShaderMaterial({
			side: BackSide,
			vertexShader: SKY_VERTEX,
			fragmentShader: SKY_FRAGMENT,
			uniforms: {
				uTime: { value: 0 },
				uTop: { value: new Color('#c4f5ec') },
				uHorizon: { value: new Color('#1b8f96') },
				uBottom: { value: new Color('#06283a') },
				uSunDir: shared.uSunDir,
				uSunGlow: { value: 2.4 }
			}
		});
		const envGeometry = new SphereGeometry(20, 32, 16);
		envScene.add(new Mesh(envGeometry, envMaterial));
		const pmrem = new PMREMGenerator(renderer);
		scene.environment = track(pmrem.fromScene(envScene, 0.035)).texture;
		pmrem.dispose();
		envMaterial.dispose();
		envGeometry.dispose();
	}

	const hemi = new HemisphereLight(0xaef3ea, 0x2c6a70, 1.3);
	const sun = new DirectionalLight(0xfff2d8, 2.2);
	sun.position.set(5, 14, 4);
	scene.add(hemi, sun);

	// ------------------------------------------------------------ sky dome, surface, floor
	const skyUniforms = {
		uTop: { value: new Color('#46c0bb') },
		uHorizon: shared.uFogColor,
		uBottom: { value: new Color('#05303a') },
		uSunGlow: { value: 1 }
	};
	const sky = new Mesh(
		track(new SphereGeometry(180, 48, 24)),
		shader(SKY_VERTEX, SKY_FRAGMENT, skyUniforms, { side: BackSide, depthWrite: false })
	);
	sky.renderOrder = -10;
	sky.frustumCulled = false;
	scene.add(sky);

	const surface = new Mesh(
		track(new PlaneGeometry(360, 360)),
		shader(FLOOR_VERTEX, SURFACE_FRAGMENT, { uTop: skyUniforms.uTop }, { depthWrite: false })
	);
	surface.rotation.x = Math.PI / 2;
	surface.position.y = SURFACE_Y;
	surface.renderOrder = -9;
	surface.frustumCulled = false;
	scene.add(surface);

	const nameWriting = sandWritingTexture(
		`${text.groom} & ${text.bride}`,
		true,
		NAME_WRITING.width / NAME_WRITING.depth
	);
	const dateWriting = sandWritingTexture(text.date, false, DATE_WRITING.width / DATE_WRITING.depth);
	track(nameWriting.texture);
	track(dateWriting.texture);
	const floor = new Mesh(
		track(terrainGeometry(compact)),
		shader(FLOOR_VERTEX, FLOOR_FRAGMENT, {
			uWriteA: { value: nameWriting.texture },
			uRectA: {
				value: new Vector4(NAME_WRITING.x, NAME_WRITING.z, NAME_WRITING.width, NAME_WRITING.depth)
			},
			uWriteB: { value: dateWriting.texture },
			uRectB: {
				value: new Vector4(DATE_WRITING.x, DATE_WRITING.z, DATE_WRITING.width, DATE_WRITING.depth)
			},
			uBlobA: { value: new Vector4(COVER_CLAM[0], COVER_CLAM[2] + 0.2, 2.5, 2.0) },
			uBlobB: { value: new Vector4(GIFT_ROCK[0], GIFT_ROCK[2] + 0.2, 2.1, 1.7) },
			uSand: { value: new Color('#ecdcb6') },
			uSandDark: { value: new Color('#b49c76') }
		})
	);
	floor.frustumCulled = false;
	scene.add(floor);

	// ------------------------------------------------------------ instanced quad helper
	const quad = track(new PlaneGeometry(1, 1));
	function instancedFrom(
		base: BufferGeometry,
		attributes: Record<string, [Float32Array, number]>,
		count: number
	) {
		const geometry = new InstancedBufferGeometry();
		geometry.index = base.index;
		geometry.setAttribute('position', base.getAttribute('position'));
		if (base.getAttribute('uv')) geometry.setAttribute('uv', base.getAttribute('uv'));
		for (const [name, [array, size]] of Object.entries(attributes)) {
			geometry.setAttribute(name, new InstancedBufferAttribute(array, size));
		}
		geometry.instanceCount = count;
		return track(geometry);
	}

	// ------------------------------------------------------------ god rays
	const rayDir = new Vector3(-0.2, -1, -0.1).normalize();
	const rayClusters = [
		{ x: -0.5, z: -1.5, sx: 13, sz: 9, count: 12, strength: 1 },
		{ x: 0, z: -7, sx: 14, sz: 10, count: 7, strength: 0.85 },
		{ x: 3, z: -18, sx: 12, sz: 9, count: 11, strength: 1 },
		{ x: -2, z: -31, sx: 10, sz: 10, count: 6, strength: 0.6 },
		{ x: 0, z: -48, sx: 12, sz: 8, count: 4, strength: 0.32 }
	];
	const rayTops: number[] = [];
	const rayShapes: number[] = [];
	for (const cluster of rayClusters) {
		for (let k = 0; k < counts(cluster.count); k++) {
			const x = cluster.x + (rng() - 0.5) * cluster.sx;
			const z = cluster.z + (rng() - 0.5) * cluster.sz;
			const bottom = new Vector3(x, floorHeight(x, z) - 0.5, z);
			const length = (SURFACE_Y - bottom.y) / -rayDir.y;
			const top = bottom.addScaledVector(rayDir, -length);
			rayTops.push(top.x, top.y, top.z);
			rayShapes.push(0.7 + rng() * 2, length, rng(), cluster.strength * (0.45 + rng() * 0.55));
		}
	}
	const rayMaterial = shader(
		RAY_VERTEX,
		RAY_FRAGMENT,
		{
			uRayDir: { value: rayDir },
			uIntensity: { value: 0.5 },
			uRayColor: { value: new Color('#d6fff4') }
		},
		{ ...additive, side: DoubleSide }
	);
	const rays = new Mesh(
		instancedFrom(
			quad,
			{ aTop: [new Float32Array(rayTops), 3], aShape: [new Float32Array(rayShapes), 4] },
			rayTops.length / 3
		),
		rayMaterial
	);
	rays.frustumCulled = false;
	rays.renderOrder = 6;
	scene.add(rays);

	// ------------------------------------------------------------ marine snow
	const snowCount = compact ? 700 : 1500;
	const snowBox = new Vector3(30, 20, 30);
	const snowPositions = new Float32Array(snowCount * 3);
	const snowSeeds = new Float32Array(snowCount);
	for (let i = 0; i < snowCount; i++) {
		snowPositions.set([rng() * snowBox.x, rng() * snowBox.y, rng() * snowBox.z], i * 3);
		snowSeeds[i] = rng();
	}
	const snowGeometry = track(new BufferGeometry());
	snowGeometry.setAttribute('position', new Float32BufferAttribute(snowPositions, 3));
	snowGeometry.setAttribute('aSeed', new Float32BufferAttribute(snowSeeds, 1));
	const snowMaterial = shader(
		SNOW_VERTEX,
		SNOW_FRAGMENT,
		{
			uBox: { value: snowBox },
			uSize: { value: 24 },
			uScale: { value: 1 },
			uGlow: { value: 0 },
			uSnowColor: { value: new Color('#e6fbf5') },
			uGlowColor: { value: new Color('#5fe8ff') },
			uOpacity: { value: 0.6 }
		},
		additive
	);
	const snow = new Points(snowGeometry, snowMaterial);
	snow.frustumCulled = false;
	scene.add(snow);

	// ------------------------------------------------------------ bubbles
	const onFloor = (x: number, z: number, lift = 0.1): Triple => [x, floorHeight(x, z) + lift, z];
	const emitters: Array<{
		at: Triple;
		count: number;
		height: number;
		spread: number;
		size: number;
	}> = [
		{ at: [-1.3, 0.55, 1.1], count: 9, height: 7, spread: 0.1, size: 0.05 },
		{ at: [1.5, 0.55, 0.9], count: 7, height: 7, spread: 0.1, size: 0.045 },
		{ at: onFloor(-3.4, -1.2), count: 6, height: 6, spread: 0.3, size: 0.035 },
		{ at: onFloor(3.2, -2.4), count: 6, height: 6, spread: 0.3, size: 0.035 },
		{
			at: [COUPLE_CENTER[0], COUPLE_CENTER[1] - 2.2, COUPLE_CENTER[2]],
			count: 16,
			height: 6,
			spread: 0.45,
			size: 0.05
		},
		{ at: onFloor(1.6, -15.5), count: 10, height: 10, spread: 0.15, size: 0.05 },
		{ at: onFloor(5.2, -19.5), count: 10, height: 10, spread: 0.15, size: 0.05 },
		{ at: onFloor(2.6, -21.5), count: 8, height: 9, spread: 0.15, size: 0.045 },
		{ at: onFloor(-2.8, -30), count: 8, height: 8, spread: 0.6, size: 0.045 },
		{
			at: [GALLERY_CENTER[0], GALLERY_CENTER[1] - 4, GALLERY_CENTER[2]],
			count: 18,
			height: 8,
			spread: 4.5,
			size: 0.04
		},
		{
			at: [JELLY_FIELD.center[0], JELLY_FIELD.center[1] - 6, JELLY_FIELD.center[2]],
			count: 14,
			height: 11,
			spread: 5,
			size: 0.04
		},
		{
			at: onFloor(GIFT_ROCK[0] - 0.9, GIFT_ROCK[2] + 0.6, 0.4),
			count: 12,
			height: 6,
			spread: 0.12,
			size: 0.045
		}
	];
	const bubbleOrigins: number[] = [];
	const bubbleParams: number[] = [];
	const bubbleDrift: number[] = [];
	for (const emitter of emitters) {
		for (let i = 0; i < counts(emitter.count); i++) {
			const a = rng() * TAU;
			const r = Math.sqrt(rng()) * emitter.spread;
			bubbleOrigins.push(
				emitter.at[0] + Math.cos(a) * r,
				emitter.at[1],
				emitter.at[2] + Math.sin(a) * r
			);
			bubbleParams.push(
				rng(),
				0.45 + rng() * 0.55,
				emitter.size * (0.55 + rng() * 0.9),
				emitter.height * (0.7 + rng() * 0.4)
			);
			bubbleDrift.push((rng() - 0.5) * 0.6, 0, (rng() - 0.5) * 0.6);
		}
	}
	const bubbleTint = new Color('#dffcf6');
	const bubbleMaterial = shader(
		BUBBLE_VERTEX,
		BUBBLE_FRAGMENT,
		{
			uBurstTime: { value: -10 },
			uSizeScale: { value: 1 },
			uTint: { value: bubbleTint },
			uOpacity: { value: 0.85 }
		},
		additive
	);
	const bubbles = new Mesh(
		instancedFrom(
			quad,
			{
				aOrigin: [new Float32Array(bubbleOrigins), 3],
				aParams: [new Float32Array(bubbleParams), 4],
				aDrift: [new Float32Array(bubbleDrift), 3]
			},
			bubbleOrigins.length / 3
		),
		bubbleMaterial
	);
	bubbles.frustumCulled = false;
	bubbles.renderOrder = 7;
	scene.add(bubbles);

	// ------------------------------------------------------------ sea grass and kelp
	const blade = track(new PlaneGeometry(1, 1, 1, 6).translate(0, 0.5, 0));
	const grassBase: number[] = [];
	const grassBlade: number[] = [];
	const grassColor: number[] = [];
	const clumps: Array<[number, number, number, number, number]> = [
		[-3.3, -1.0, 0.9, 36, 1],
		[3.5, -0.6, 0.8, 30, 1],
		[-2.3, -3.0, 0.8, 26, 1.1],
		[2.4, -3.3, 0.9, 30, 1.1],
		[-5.0, 1.2, 1.1, 34, 0.9],
		[4.9, 1.6, 1.0, 30, 0.9],
		[-0.8, -3.9, 0.7, 22, 1.2],
		[1.0, -4.6, 0.7, 20, 1.2],
		[-6.8, -2.5, 1.2, 30, 1.3],
		[6.6, -3.2, 1.2, 30, 1.3],
		[-3.8, 3.4, 0.8, 18, 0.7],
		[4.1, 3.8, 0.8, 18, 0.7],
		[-1.2, -14.5, 1.0, 26, 1],
		[0.2, -19.5, 0.9, 22, 1],
		[7.5, -15, 1.0, 26, 1.1],
		[6.2, -21.5, 1.0, 24, 1],
		[3.2, -23.5, 1.0, 24, 1.1],
		[-0.6, -23, 0.9, 20, 1],
		[-6.2, -28.5, 0.9, 22, 1],
		[0.9, -30, 0.8, 18, 1],
		[-6.4, -34, 0.9, 20, 1],
		[1.1, -35.5, 0.8, 18, 1],
		[1.2, -72.4, 0.6, 14, 0.8],
		[4.9, -75.4, 0.6, 14, 0.8]
	];
	const addBlade = (x: number, z: number, height: number, width: number, tint: Triple) => {
		grassBase.push(x, floorHeight(x, z) - 0.05, z);
		grassBlade.push(height, width, rng() * TAU, rng());
		grassColor.push(...tint);
	};
	for (const [cx, cz, radius, count, scale] of clumps) {
		for (let i = 0; i < counts(count); i++) {
			const a = rng() * TAU;
			const r = Math.sqrt(rng()) * radius;
			const v = 0.85 + rng() * 0.3;
			addBlade(
				cx + Math.cos(a) * r,
				cz + Math.sin(a) * r,
				(0.5 + rng() * 0.8) * scale,
				0.05 + rng() * 0.035,
				[v, v * (0.95 + rng() * 0.1), v]
			);
		}
	}
	const kelp: Array<[number, number]> = [
		[-7.5, -5],
		[-6, -7.8],
		[7.2, -6],
		[5.8, -8.6],
		[-8.6, 0],
		[8.3, -1],
		[-3.6, -21],
		[9, -18],
		[-7.2, -31],
		[2.2, -33]
	];
	for (const [kx, kz] of kelp) {
		for (let i = 0; i < 4; i++) {
			addBlade(
				kx + (rng() - 0.5) * 0.8,
				kz + (rng() - 0.5) * 0.8,
				3.6 + rng() * 3.4,
				0.2 + rng() * 0.12,
				[1.35, 1.12, 0.55]
			);
		}
	}
	const grassMaterial = shader(
		GRASS_VERTEX,
		GRASS_FRAGMENT,
		{
			uCurrent: { value: new Vector3(0.35, 0, 0.15) },
			uBase: { value: new Color('#0b4a45') },
			uTip: { value: new Color('#73d9b4') }
		},
		{ side: DoubleSide }
	);
	const grass = new Mesh(
		instancedFrom(
			blade,
			{
				aBase: [new Float32Array(grassBase), 3],
				aBlade: [new Float32Array(grassBlade), 4],
				aColor: [new Float32Array(grassColor), 3]
			},
			grassBase.length / 3
		),
		grassMaterial
	);
	grass.frustumCulled = false;
	scene.add(grass);

	// ------------------------------------------------------------ corals, rocks, arches
	const dummy = new Object3D();
	const tint = new Color();
	type Placement = {
		x: number;
		z: number;
		y?: number;
		scale: number;
		yaw: number;
		tilt: number;
		sink: number;
		color: string;
	};
	const coralKinds = {
		branchA: {
			geometry: branchingCoralGeometry(11, {
				depth: 4,
				length: 0.5,
				radius: 0.07,
				spread: 0.6,
				planar: false
			}),
			sway: 0.012
		},
		branchB: {
			geometry: branchingCoralGeometry(37, {
				depth: 3,
				length: 0.62,
				radius: 0.09,
				spread: 0.75,
				planar: false
			}),
			sway: 0.01
		},
		fan: {
			geometry: branchingCoralGeometry(5, {
				depth: 6,
				length: 0.42,
				radius: 0.035,
				spread: 0.55,
				planar: true
			}),
			sway: 0.05
		},
		brain: { geometry: brainCoralGeometry(), sway: 0 },
		sponge: { geometry: spongeGeometry(23), sway: 0.015 },
		rock: { geometry: rockGeometry(3), sway: 0 }
	};
	type CoralKind = keyof typeof coralKinds;
	const placements: Record<CoralKind, Placement[]> = {
		branchA: [],
		branchB: [],
		fan: [],
		brain: [],
		sponge: [],
		rock: []
	};
	const palette: Record<CoralKind, string[]> = {
		branchA: ['#ff8a80', '#ff9e7a', '#f27294', '#ffb38a'],
		branchB: ['#ff7f72', '#ffa48a', '#e86a8a', '#f7c08a'],
		fan: ['#c4508a', '#ff7a6b', '#9a62c8', '#e9a03b'],
		brain: ['#d8c27a', '#b9d36c', '#c98fb3', '#e6b38c'],
		sponge: ['#8a63c9', '#ff8a5b', '#e2557a', '#f2b45c'],
		rock: ['#8a9a90', '#7a8f8a', '#9aa596', '#839488']
	};
	const scales: Record<CoralKind, [number, number]> = {
		branchA: [0.9, 1.5],
		branchB: [0.8, 1.3],
		fan: [1.2, 2.0],
		brain: [0.35, 0.75],
		sponge: [0.8, 1.3],
		rock: [0.4, 1.1]
	};
	const avoidCover = (x: number, z: number) =>
		Math.hypot(x, z) < 2.7 || (z > -0.6 && Math.abs(x) < 3.4) || Math.hypot(x - 0, z - 6) < 4;
	const avoidReef = (x: number, z: number) =>
		Math.abs(x - DATE_WRITING.x) < 2.6 && Math.abs(z - DATE_WRITING.z) < 1.0;
	const avoidGift = (x: number, z: number) => Math.hypot(x - GIFT_ROCK[0], z - GIFT_ROCK[2]) < 1.9;
	function scatter(
		kind: CoralKind,
		count: number,
		[cx, cz]: [number, number],
		[rx, rz]: [number, number],
		avoid: (x: number, z: number) => boolean = () => false
	) {
		let placed = 0;
		for (let attempt = 0; attempt < count * 12 && placed < counts(count); attempt++) {
			const x = cx + (rng() * 2 - 1) * rx;
			const z = cz + (rng() * 2 - 1) * rz;
			if (avoid(x, z)) continue;
			const [low, high] = scales[kind];
			placements[kind].push({
				x,
				z,
				scale: low + rng() * (high - low),
				yaw: rng() * TAU,
				tilt: (rng() - 0.5) * 0.25,
				sink: kind === 'rock' ? 0.15 : 0.05,
				color: palette[kind][Math.floor(rng() * palette[kind].length)]
			});
			placed += 1;
		}
	}
	// Cover: corals frame the clam from behind and the sides.
	scatter('branchA', 5, [0, -3.5], [6.5, 3], avoidCover);
	scatter('branchB', 4, [0, -2], [7, 3.5], avoidCover);
	scatter('fan', 4, [0, -4.5], [7, 2], avoidCover);
	scatter('brain', 5, [0, -1], [6, 4], avoidCover);
	scatter('sponge', 3, [0, -3], [6, 3], avoidCover);
	scatter('rock', 8, [0, -1], [7, 5], avoidCover);
	// Reef garden.
	scatter('branchA', 12, [REEF_CENTER[0] + 0.5, REEF_CENTER[2]], [5, 4], avoidReef);
	scatter('branchB', 9, [REEF_CENTER[0] + 0.5, REEF_CENTER[2]], [5, 4], avoidReef);
	scatter('fan', 9, [REEF_CENTER[0] + 1, REEF_CENTER[2] - 2], [5, 3], avoidReef);
	scatter('brain', 10, [REEF_CENTER[0], REEF_CENTER[2]], [5.5, 4.5], avoidReef);
	scatter('sponge', 8, [REEF_CENTER[0] + 1, REEF_CENTER[2]], [5, 4], avoidReef);
	scatter('rock', 10, [REEF_CENTER[0], REEF_CENTER[2]], [6, 5], avoidReef);
	// Sunken path: rocks lining both sides, corals at the arch feet.
	for (let z = -25.5; z > -39; z -= 1.4) {
		for (const side of [-6.6, 1.2]) {
			placements.rock.push({
				x: side + (rng() - 0.5) * 0.8,
				z: z + (rng() - 0.5) * 0.6,
				scale: 0.5 + rng() * 0.5,
				yaw: rng() * TAU,
				tilt: 0,
				sink: 0.15,
				color: palette.rock[Math.floor(rng() * 4)]
			});
		}
		placements.rock.push({
			x: -2.7 + (rng() - 0.5) * 0.6,
			z,
			scale: 0.42 + rng() * 0.12,
			yaw: rng() * TAU,
			tilt: 0,
			sink: 0.24,
			color: '#6d8784'
		});
	}
	scatter('fan', 6, [-2.7, -32.5], [4.4, 5.5], (x) => Math.abs(x + 2.7) < 2.4);
	scatter('branchA', 5, [-2.7, -32.5], [4.6, 5.5], (x) => Math.abs(x + 2.7) < 2.4);
	scatter('sponge', 4, [-2.7, -32.5], [4.6, 5.5], (x) => Math.abs(x + 2.7) < 2.4);
	scatter('brain', 3, [-2.7, -32.5], [4.6, 5.5], (x) => Math.abs(x + 2.7) < 2.4);
	// Pearl clearing in the deep.
	scatter('branchA', 3, [GIFT_ROCK[0], GIFT_ROCK[2] - 1.5], [3, 1.8], avoidGift);
	scatter('fan', 3, [GIFT_ROCK[0], GIFT_ROCK[2] - 2.2], [3.2, 1.2], avoidGift);
	scatter('brain', 2, [GIFT_ROCK[0], GIFT_ROCK[2]], [2.6, 2.6], avoidGift);
	scatter('sponge', 2, [GIFT_ROCK[0], GIFT_ROCK[2] - 1], [3, 2], avoidGift);
	scatter('rock', 6, [GIFT_ROCK[0], GIFT_ROCK[2]], [3, 2.6], avoidGift);

	const litMaterial = (
		color: string,
		extra: Uniforms = {},
		params: ConstructorParameters<typeof ShaderMaterial>[0] = {}
	) =>
		shader(
			LIT_VERTEX,
			LIT_FRAGMENT,
			{
				uColor: { value: new Color(color) },
				uEmissive: { value: new Color(0x000000) },
				uCausticAmount: { value: 0.8 },
				uRim: { value: 0.5 },
				uSway: { value: 0 },
				...extra
			},
			{ vertexColors: true, ...params }
		);
	const instancedMeshes: InstancedMesh[] = [];
	for (const kind of Object.keys(coralKinds) as CoralKind[]) {
		const list = placements[kind];
		const { geometry, sway } = coralKinds[kind];
		track(geometry);
		const mesh = new InstancedMesh(
			geometry,
			litMaterial(
				'#ffffff',
				{
					uSway: { value: sway },
					uEmissive: { value: new Color(kind === 'rock' ? 0x000000 : 0x1a0a0a) },
					uRim: { value: kind === 'rock' ? 0.25 : 0.6 }
				},
				kind === 'fan' ? { side: DoubleSide } : {}
			),
			Math.max(1, list.length)
		);
		list.forEach((item, index) => {
			const y = item.y ?? floorHeight(item.x, item.z) - item.sink * item.scale;
			dummy.position.set(item.x, y, item.z);
			dummy.rotation.set(item.tilt, item.yaw, item.tilt * 0.6);
			if (kind === 'fan') dummy.rotation.set(item.tilt * 0.4, item.yaw, 0);
			dummy.scale.setScalar(item.scale);
			if (kind === 'rock') dummy.scale.set(item.scale * 1.2, item.scale, item.scale);
			dummy.updateMatrix();
			mesh.setMatrixAt(index, dummy.matrix);
			mesh.setColorAt(index, tint.set(item.color));
		});
		mesh.count = list.length;
		mesh.computeBoundingSphere();
		instancedMeshes.push(mesh);
		scene.add(mesh);
	}

	const archParts: BufferGeometry[] = [];
	const polypSpots: Array<{ position: Vector3; normal: Vector3 }> = [];
	ARCHES.forEach((arch, index) => {
		const { geometry, samples } = archGeometry(arch.span, arch.height, 70 + index * 13);
		const [ax, , az] = arch.position;
		const ay = floorHeight(ax, az);
		dummy.position.set(ax, ay, az);
		dummy.rotation.set(0, arch.yaw, 0);
		dummy.scale.setScalar(1);
		dummy.updateMatrix();
		geometry.applyMatrix4(dummy.matrix);
		for (const sample of samples) {
			sample.position.applyMatrix4(dummy.matrix);
			sample.normal.applyAxisAngle(UP, arch.yaw);
			polypSpots.push(sample);
		}
		archParts.push(geometry);
	});
	const archMeshes = archParts.map((geometry) => {
		const mesh = new Mesh(
			track(geometry),
			litMaterial('#ffffff', { uRim: { value: 0.45 }, uCausticAmount: { value: 0.9 } })
		);
		scene.add(mesh);
		return mesh;
	});
	const polyps = new InstancedMesh(
		track(new SphereGeometry(1, 8, 6)),
		litMaterial(
			'#ffffff',
			{ uEmissive: { value: new Color('#2a0c12') }, uRim: { value: 0.8 } },
			{ vertexColors: false }
		),
		Math.max(1, polypSpots.length)
	);
	const polypColors = ['#ff8a80', '#ffb38a', '#e86a8a', '#b98ad0', '#f5f1ea'];
	polypSpots.forEach((spot, index) => {
		dummy.position.copy(spot.position).addScaledVector(spot.normal, 0.04);
		dummy.rotation.set(0, 0, 0);
		dummy.scale.setScalar(0.06 + rng() * 0.1);
		dummy.updateMatrix();
		polyps.setMatrixAt(index, dummy.matrix);
		polyps.setColorAt(index, tint.set(polypColors[index % polypColors.length]));
	});
	polyps.count = polypSpots.length;
	polyps.computeBoundingSphere();
	instancedMeshes.push(polyps);
	scene.add(polyps);

	// ------------------------------------------------------------ pearl clams
	const clamOuter = track(
		new MeshPhysicalMaterial({
			vertexColors: true,
			roughness: 0.5,
			metalness: 0,
			sheen: 0.6,
			sheenColor: new Color('#ffc4b8'),
			sheenRoughness: 0.5,
			clearcoat: 0.35,
			clearcoatRoughness: 0.4,
			emissive: new Color('#5c4a44'),
			emissiveIntensity: 0.22,
			side: DoubleSide
		})
	);
	const clamInner = track(
		new MeshPhysicalMaterial({
			vertexColors: true,
			roughness: 0.3,
			metalness: 0.02,
			envMapIntensity: 0.7,
			iridescence: 1,
			iridescenceIOR: 1.55,
			iridescenceThicknessMinimum: 180,
			iridescenceThicknessMaximum: 720,
			clearcoat: 0.5,
			clearcoatRoughness: 0.2,
			emissive: new Color('#ffd9cc'),
			emissiveIntensity: 0.12
		})
	);
	const upperGeometry = track(clamValveGeometry(true));
	const lowerGeometry = track(clamValveGeometry(false));
	const earGeometry = track(clamEarGeometry());
	const pearlGeometry = track(new SphereGeometry(0.33, 48, 32));
	const glowMap = track(
		glowTexture([
			[0, 'rgba(255,244,232,0.95)'],
			[0.22, 'rgba(255,206,196,0.5)'],
			[0.55, 'rgba(120,230,220,0.12)'],
			[1, 'rgba(0,0,0,0)']
		])
	);
	const bloomMap = track(bloomTexture());

	function buildClam(x: number, z: number, scale: number, yaw: number) {
		const root = new Group();
		root.position.set(x, floorHeight(x, z) + 0.5 * scale, z);
		root.rotation.set(0.04, yaw, 0);
		root.scale.setScalar(scale);
		const body = new Group();
		body.position.z = -CLAM.radius * 0.5;
		root.add(body);
		body.add(new Mesh(lowerGeometry, [clamOuter, clamInner]));
		const hinge = new Group();
		hinge.add(new Mesh(upperGeometry, [clamOuter, clamInner]));
		body.add(hinge);
		const ears = new Mesh(earGeometry, clamOuter);
		ears.position.set(0, 0.01, -0.16);
		body.add(ears);
		const pearlMaterial = track(
			new MeshPhysicalMaterial({
				color: '#fff9f2',
				roughness: 0.14,
				iridescence: 0.7,
				iridescenceIOR: 1.4,
				sheen: 1,
				sheenColor: new Color('#ffd6e0'),
				clearcoat: 1,
				clearcoatRoughness: 0.05,
				emissive: new Color('#ffeee2'),
				emissiveIntensity: 0.25
			})
		);
		const pearl = new Mesh(pearlGeometry, pearlMaterial);
		pearl.position.set(0, -0.06, 0.8);
		body.add(pearl);
		const glowMaterial = track(
			new SpriteMaterial({ map: glowMap, ...additive, opacity: 0.5, fog: false })
		);
		const glow = new Sprite(glowMaterial);
		glow.position.set(0, 0.05, 0.85);
		glow.scale.setScalar(1.8);
		body.add(glow);
		const light = new PointLight(0xffe2cc, 2, 6 * scale, 2);
		light.position.set(0, 0.35, 0.85);
		body.add(light);
		scene.add(root);
		return { root, hinge, pearl, pearlMaterial, glow, glowMaterial, light };
	}
	const coverClam = buildClam(COVER_CLAM[0], COVER_CLAM[2] + 0.2, CLAM_SCALE, 0);
	const giftClam = buildClam(GIFT_ROCK[0], GIFT_ROCK[2], 1.05, -0.35);
	giftClam.hinge.rotation.x = -1.0;
	giftClam.pearlMaterial.emissiveIntensity = 0.9;
	giftClam.glowMaterial.opacity = 0.85;
	giftClam.glow.scale.setScalar(2.4);
	giftClam.light.intensity = 9;
	const bloomMaterial = track(
		new SpriteMaterial({ map: bloomMap, ...additive, opacity: 0, fog: false })
	);
	const bloom = new Sprite(bloomMaterial);
	bloom.renderOrder = 9;
	scene.add(bloom);
	scene.updateMatrixWorld(true);
	const coverPearl = coverClam.pearl.getWorldPosition(new Vector3());

	// Opening burst of bubbles from the pearl.
	const burstCount = compact ? 80 : 150;
	const burstOrigins = new Float32Array(burstCount * 3);
	const burstParams = new Float32Array(burstCount * 4);
	const burstDrift = new Float32Array(burstCount * 3);
	for (let i = 0; i < burstCount; i++) {
		const a = rng() * TAU;
		const r = rng() * 0.45;
		burstOrigins.set(
			[coverPearl.x + Math.cos(a) * r, coverPearl.y + 0.1, coverPearl.z + Math.sin(a) * r],
			i * 3
		);
		burstParams.set([rng() * 0.9, 1.1 + rng() * 1.5, 0.04 + rng() * 0.1, 0], i * 4);
		const spread = 0.4 + rng() * 1.6;
		burstDrift.set([Math.cos(a) * spread, 0, Math.sin(a) * spread * 0.7], i * 3);
	}
	const burstMaterial = shader(
		BUBBLE_VERTEX,
		BUBBLE_FRAGMENT,
		{
			uBurstTime: { value: -10 },
			uSizeScale: { value: 1 },
			uTint: { value: bubbleTint },
			uOpacity: { value: 1 }
		},
		{ ...additive, defines: { BURST: '' } }
	);
	const burst = new Mesh(
		instancedFrom(
			quad,
			{ aOrigin: [burstOrigins, 3], aParams: [burstParams, 4], aDrift: [burstDrift, 3] },
			burstCount
		),
		burstMaterial
	);
	burst.frustumCulled = false;
	burst.renderOrder = 8;
	scene.add(burst);

	// ------------------------------------------------------------ seahorses (couple)
	const horseGeometry = track(seahorseGeometry());
	const finGeometry = track(seahorseFinGeometry());
	const seahorses = ['#ff8a80', '#f0cf8e'].map((hex, index) => {
		const holder = new Group();
		const color = new Color(hex);
		const body = new Mesh(
			horseGeometry,
			litMaterial(hex, {
				uEmissive: { value: color.clone().multiplyScalar(0.12) },
				uCausticAmount: { value: 0.6 },
				uRim: { value: 1.1 }
			})
		);
		const fin = new Mesh(
			finGeometry,
			shader(
				FIN_VERTEX,
				FIN_FRAGMENT,
				{
					uColor: { value: color.clone().lerp(new Color('#ffffff'), 0.45) },
					uPhase: { value: index * 2.1 }
				},
				{ transparent: true, side: DoubleSide, depthWrite: false }
			)
		);
		holder.add(body, fin);
		holder.scale.setScalar(1.3);
		scene.add(holder);
		return { holder, phase: index * 1.7, side: index === 0 ? -1 : 1 };
	});

	// ------------------------------------------------------------ jellyfish
	type Jelly = {
		home: Vector3;
		position: Vector3;
		size: number;
		phase: number;
		ascend: boolean;
		color: string;
	};
	const jellies: Jelly[] = [];
	const addJelly = (home: Triple, size: number, color: string, ascend = false) =>
		jellies.push({
			home: new Vector3(...home),
			position: new Vector3(...home),
			size,
			phase: rng(),
			ascend,
			color
		});
	addJelly([-3.2, 3.0, -4.6], 1.15, '#ffa6b6');
	addJelly([2.4, 3.7, -6.8], 1.3, '#ffc6ac');
	addJelly([4.8, 2.5, -3.6], 0.85, '#8fe8e0');
	addJelly([-6.6, 2.4, -9.8], 1.0, '#ffd6e6');
	addJelly([-3.6, 9.8, -9], 1.1, '#9ff0e6');
	addJelly([3.9, 10.6, -10], 0.9, '#ffd2dc');
	const [fx, fy, fz] = JELLY_FIELD.center;
	const [sx, sy, sz] = JELLY_FIELD.size;
	const lanternColors = ['#ff9a5c', '#ff7468', '#ffbf6e', '#ffd2b0', '#ff8f9c', '#ff8a50'];
	for (let i = 0; i < counts(12); i++) {
		addJelly(
			[fx + (rng() - 0.5) * sx, fy + (rng() - 0.5) * sy, fz + (rng() - 0.5) * sz],
			0.7 + rng() * 0.55,
			lanternColors[i % lanternColors.length],
			true
		);
	}
	addJelly([-3.6, -23, -95], 1.1, '#7f8cff');
	addJelly([3.9, -26.4, -96], 0.9, '#6fe3ff');
	addJelly([1.6, -21.6, -99], 0.8, '#b48cff');
	const jellyPhases = new Float32Array(jellies.map((jelly) => jelly.phase));
	const bellGeometry = track(jellyBellGeometry());
	bellGeometry.setAttribute('aPhase', new InstancedBufferAttribute(jellyPhases, 1));
	const tentacleGeometry = track(jellyTentacleGeometry(9));
	tentacleGeometry.setAttribute('aPhase', new InstancedBufferAttribute(jellyPhases.slice(), 1));
	const bellMaterial = shader(
		BELL_VERTEX,
		BELL_FRAGMENT,
		{ uGlow: { value: 1 } },
		{ ...additive, side: DoubleSide }
	);
	const tentacleMaterial = shader(
		TENTACLE_VERTEX,
		TENTACLE_FRAGMENT,
		{ uGlow: { value: 1 } },
		{ ...additive, side: DoubleSide }
	);
	const bells = new InstancedMesh(bellGeometry, bellMaterial, jellies.length);
	const tentacles = new InstancedMesh(tentacleGeometry, tentacleMaterial, jellies.length);
	jellies.forEach((jelly, index) => {
		bells.setColorAt(index, tint.set(jelly.color));
		tentacles.setColorAt(index, tint.set(jelly.color));
	});
	bells.frustumCulled = false;
	tentacles.frustumCulled = false;
	bells.renderOrder = 4;
	tentacles.renderOrder = 4;
	instancedMeshes.push(bells, tentacles);
	scene.add(bells, tentacles);

	// ------------------------------------------------------------ fish school
	const fishCount = compact ? 22 : 38;
	const fishGeo = track(fishGeometry());
	const fishPhases = new Float32Array(fishCount);
	const fishState = Array.from({ length: fishCount }, (_, index) => {
		fishPhases[index] = rng();
		return {
			lead: (rng() - 0.5) * 1.5,
			radial: rng() * 2 - 1,
			dy: (rng() - 0.5) * 0.7,
			phase: rng() * TAU,
			scale: 0.8 + rng() * 0.45
		};
	});
	fishGeo.setAttribute('aPhase', new InstancedBufferAttribute(fishPhases, 1));
	const fishMaterial = shader(
		FISH_VERTEX,
		FISH_FRAGMENT,
		{
			uSwim: { value: 0 },
			uBack: { value: new Color('#3cb3b2') },
			uBelly: { value: new Color('#f5f1ea') },
			uFin: { value: new Color('#ff8a80') }
		},
		{ side: DoubleSide }
	);
	const fish = new InstancedMesh(fishGeo, fishMaterial, fishCount);
	fishState.forEach((_, index) =>
		fish.setColorAt(index, tint.setHSL(0.48 + rng() * 0.06, 0.5, 0.55 + rng() * 0.15))
	);
	fish.frustumCulled = false;
	instancedMeshes.push(fish);
	scene.add(fish);

	// ------------------------------------------------------------ gallery bubbles
	const photoUrls = options.photos.slice(0, MAX_PHOTOS);
	const placeholder = track(placeholderTexture());
	const discMask = track(softDiscMask());
	const discGeometry = track(new SphereGeometry(1, 40, 28));
	const photoGeometry = track(new PlaneGeometry(2, 2));
	const shellMaterial = shader(
		SHELL_VERTEX,
		SHELL_FRAGMENT,
		{ uOpacity: { value: 0.9 }, uRimColor: { value: new Color('#c9fbf3') } },
		additive
	);
	const shells = new InstancedMesh(discGeometry, shellMaterial, Math.max(1, photoUrls.length));
	shells.count = photoUrls.length;
	shells.renderOrder = 3;
	shells.frustumCulled = false;
	instancedMeshes.push(shells);
	scene.add(shells);
	const galleryGroup = new Group();
	scene.add(galleryGroup);
	const loader = new TextureLoader();
	let disposed = false;
	type Bubble = {
		rest: Vector3;
		pos: Vector3;
		vel: Vector3;
		render: Vector3;
		radius: number;
		size: number;
		hover: number;
		mesh: Mesh;
		material: MeshBasicMaterial;
		offset: Vector3;
	};
	const galleryBubbles: Bubble[] = photoUrls.map((url) => {
		const material = track(
			new MeshBasicMaterial({
				map: placeholder,
				alphaMap: discMask,
				transparent: true,
				// The square plane's clear corners must not hide the bubble rim behind them.
				alphaTest: 0.02,
				depthWrite: false,
				toneMapped: false,
				fog: false
			})
		);
		const mesh = new Mesh(photoGeometry, material);
		mesh.renderOrder = 2;
		galleryGroup.add(mesh);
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
				const aspect = image?.width && image.height ? image.width / image.height : 1;
				if (aspect > 1) {
					texture.repeat.set(1 / aspect, 1);
					texture.offset.set((1 - 1 / aspect) / 2, 0);
				} else {
					texture.repeat.set(1, aspect);
					texture.offset.set(0, (1 - aspect) / 2);
				}
				material.map = texture;
				material.needsUpdate = true;
			},
			undefined,
			() => {
				// Cross-origin or missing photo: keep the lagoon placeholder inside the bubble.
			}
		);
		return {
			rest: new Vector3(...GALLERY_CENTER),
			pos: new Vector3(...GALLERY_CENTER),
			vel: new Vector3(),
			render: new Vector3(...GALLERY_CENTER),
			radius: 0.8,
			size: 0.9 + rng() * 0.16,
			hover: 0,
			mesh,
			material,
			offset: new Vector3((rng() - 0.5) * 0.5, (rng() - 0.5) * 0.4, (rng() - 0.5) * 1.1)
		};
	});
	let layoutAspect = 0;
	function layoutGallery(aspect: number) {
		layoutAspect = aspect;
		const count = galleryBubbles.length;
		if (!count) return;
		const pose = POSES.gallery;
		const narrow = clamp01((1.05 - aspect) / 0.6);
		const fovG = pose.fov + narrow * 15;
		const reachG = 1 + narrow * 0.6 * pose.reach;
		const distance =
			Math.hypot(
				pose.cam[0] - pose.look[0],
				pose.cam[1] - pose.look[1],
				pose.cam[2] - pose.look[2]
			) * reachG;
		const halfH = Math.tan((fovG * DEG) / 2) * distance;
		const halfW = halfH * aspect;
		const wideLayout = aspect > 1.1;
		const cols = Math.min(count, wideLayout ? 4 : count > 4 ? 3 : 2);
		const rows = Math.ceil(count / cols);
		const boxW = Math.min(halfW * (wideLayout ? 0.8 : 0.9), 4.8);
		const boxH = halfH * (wideLayout ? 0.48 : 0.42);
		const cellW = (boxW * 2) / cols;
		const cellH = (boxH * 2) / rows;
		const radius = Math.min(1.15, Math.min(cellW, cellH) * 0.5);
		galleryBubbles.forEach((bubble, index) => {
			const row = Math.floor(index / cols);
			const inRow = Math.min(cols, count - row * cols);
			const col = index - row * cols;
			const stagger = rows > 1 ? (row % 2 ? 0.2 : -0.2) * cellW : 0;
			const x = (col - (inRow - 1) / 2) * cellW + stagger + bubble.offset.x * radius;
			const y = ((rows - 1) / 2) * cellH - row * cellH - halfH * 0.05 + bubble.offset.y * radius;
			bubble.rest.set(
				GALLERY_CENTER[0] + x,
				GALLERY_CENTER[1] + y,
				GALLERY_CENTER[2] + bubble.offset.z
			);
			bubble.radius = radius * bubble.size;
			if (!bubble.pos.lengthSq() || bubble.pos.equals(new Vector3(...GALLERY_CENTER)))
				bubble.pos.copy(bubble.rest);
		});
	}

	// ------------------------------------------------------------ footer: heart swirl + initials
	const heartCount = compact ? 900 : 1700;
	const heartInfo = new Float32Array(heartCount * 4);
	const heartColors = new Float32Array(heartCount * 3);
	const heartPalette = ['#5fd3c8', '#8ff3ff', '#f5f1ea', '#ff9a90', '#7fb8ff'].map(
		(hex) => new Color(hex)
	);
	for (let i = 0; i < heartCount; i++) {
		heartInfo.set([rng(), rng(), 0.006 + rng() * 0.012, rng()], i * 4);
		const color = heartPalette[i % 7 === 0 ? 3 : Math.floor(rng() * heartPalette.length)];
		heartColors.set([color.r, color.g, color.b], i * 3);
	}
	const heartGeometry = track(new BufferGeometry());
	heartGeometry.setAttribute(
		'position',
		new Float32BufferAttribute(new Float32Array(heartCount * 3), 3)
	);
	heartGeometry.setAttribute('aHeart', new Float32BufferAttribute(heartInfo, 4));
	heartGeometry.setAttribute('aColor', new Float32BufferAttribute(heartColors, 3));
	const heartMaterial = shader(
		HEART_VERTEX,
		HEART_FRAGMENT,
		{ uSize: { value: 30 }, uScale: { value: 1 }, uRadius: { value: 2.3 }, uLevel: { value: 1 } },
		additive
	);
	const heart = new Points(heartGeometry, heartMaterial);
	heart.position.set(...HEART_CENTER);
	heart.frustumCulled = false;
	scene.add(heart);
	const initials = initialsTexture(text.initials, text.date);
	track(initials.texture);
	const initialsMaterial = track(
		new MeshBasicMaterial({ map: initials.texture, ...additive, fog: false })
	);
	const initialsMesh = new Mesh(track(new PlaneGeometry(3.6, 1.8)), initialsMaterial);
	initialsMesh.position.set(HEART_CENTER[0], HEART_CENTER[1] + 0.05, HEART_CENTER[2] + 0.4);
	scene.add(initialsMesh);

	if (document.fonts?.load) {
		void Promise.all([
			document.fonts.load('400 120px "Dimensi Beau Rivage"'),
			document.fonts.load('italic 500 120px "Dimensi Cormorant Garamond"'),
			document.fonts.load('600 60px "Dimensi Cormorant Garamond"')
		])
			.then(() => {
				if (disposed) return;
				nameWriting.draw();
				dateWriting.draw();
				initials.draw();
			})
			.catch(() => {});
	}

	// ------------------------------------------------------------ depth colours
	const stops = DEPTH_STOPS.map((stop) => ({
		...stop,
		fogColor: new Color(stop.fog),
		topColor: new Color(stop.top)
	}));
	let rayDepth = 1;
	function updateWater(y: number) {
		let index = 0;
		while (index < stops.length - 2 && y < stops[index + 1].y) index += 1;
		const a = stops[index];
		const b = stops[index + 1];
		const t = clamp01((a.y - y) / (a.y - b.y));
		shared.uFogColor.value.lerpColors(a.fogColor, b.fogColor, t);
		skyUniforms.uTop.value.lerpColors(a.topColor, b.topColor, t);
		skyUniforms.uBottom.value.copy(shared.uFogColor.value).multiplyScalar(0.32);
		const density = lerp(a.density, b.density, t);
		shared.uFogDensity.value = density;
		fog.density = density;
		fog.color.copy(shared.uFogColor.value);
		renderer.setClearColor(shared.uFogColor.value, 1);
		const deep = clamp01((4 - y) / 28);
		hemi.intensity = lerp(1.35, 0.3, deep);
		sun.intensity = lerp(2.3, 0.22, deep);
		shared.uCaustic.value = lerp(1, 0.1, deep);
		skyUniforms.uSunGlow.value = lerp(1.15, 0.2, deep);
		scene.environmentIntensity = lerp(1, 0.35, deep);
		snowMaterial.uniforms.uGlow.value = smoothstep(-8, -20, y);
		rayDepth = lerp(1, 0.3, deep);
		bellMaterial.uniforms.uGlow.value = lerp(0.5, 0.95, deep);
		tentacleMaterial.uniforms.uGlow.value = lerp(0.55, 1, deep);
	}

	// ------------------------------------------------------------ poses
	const pose = {
		cam: [0, 0, 0] as Triple,
		look: [0, 0, 0] as Triple,
		school: [0, 0, 0] as Triple,
		fov: 40,
		side: 0,
		reach: 1,
		schoolRadius: 3,
		gallery: 0,
		footer: 0
	};
	let stations: DimensiStation[] = [];
	let progress = 0;
	let mode: 'cover' | 'opening' | 'scroll' = 'cover';
	function blendPose() {
		const list = mode !== 'scroll' || !stations.length ? COVER_LIST : stations;
		const value = Math.min(list.length - 1, Math.max(0, progress));
		const index = Math.floor(value);
		const fromName = list[index];
		const toName = list[Math.min(list.length - 1, index + 1)];
		const from = POSES[fromName];
		const to = POSES[toName];
		const t = smootherstep(value - index);
		for (let axis = 0; axis < 3; axis++) {
			pose.cam[axis] = lerp(from.cam[axis], to.cam[axis], t);
			pose.look[axis] = lerp(from.look[axis], to.look[axis], t);
			pose.school[axis] = lerp(from.school[axis], to.school[axis], t);
		}
		const arc = Math.sin(Math.PI * t) * from.arc;
		pose.cam[1] += arc;
		pose.look[1] += arc * 0.6;
		pose.fov = lerp(from.fov, to.fov, t);
		pose.side = lerp(from.side, to.side, t);
		pose.reach = lerp(from.reach, to.reach, t);
		pose.schoolRadius = lerp(from.schoolRadius, to.schoolRadius, t);
		const weight = (name: DimensiStation) =>
			(fromName === name ? 1 - t : 0) + (toName === name ? t : 0);
		pose.gallery = Math.min(1, weight('gallery'));
		pose.footer = Math.min(1, weight('footer'));
		return pose;
	}

	// ------------------------------------------------------------ sizing
	let width = 1;
	let height = 1;
	function resize() {
		width = Math.max(1, canvas.clientWidth);
		height = Math.max(1, canvas.clientHeight);
		renderer.setPixelRatio(pixelRatio);
		renderer.setSize(width, height, false);
		camera.aspect = width / height;
		camera.updateProjectionMatrix();
		const pointScale = pixelRatio * Math.min(1.4, Math.max(0.6, height / 900));
		snowMaterial.uniforms.uScale.value = pointScale;
		heartMaterial.uniforms.uScale.value = pointScale;
		if (Math.abs(camera.aspect - layoutAspect) > 0.01) layoutGallery(camera.aspect);
	}
	resize();
	const resizeObserver = new ResizeObserver(resize);
	resizeObserver.observe(canvas);

	// ------------------------------------------------------------ interaction
	const raycaster = new Raycaster();
	const ndc = new Vector2();
	const hitSphere = new Sphere();
	const hitPoint = new Vector3();
	let galleryLevel = 0;
	function photoAt(clientX: number, clientY: number) {
		if (galleryLevel < 0.5 || !galleryBubbles.length) return -1;
		const rect = canvas.getBoundingClientRect();
		ndc.set(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		raycaster.setFromCamera(ndc, camera);
		let best = -1;
		let bestDistance = Infinity;
		galleryBubbles.forEach((bubble, index) => {
			hitSphere.set(bubble.render, bubble.radius * (1 + bubble.hover * 0.08));
			if (raycaster.ray.intersectSphere(hitSphere, hitPoint)) {
				const distance = hitPoint.distanceTo(raycaster.ray.origin);
				if (distance < bestDistance) {
					bestDistance = distance;
					best = index;
				}
			}
		});
		return best;
	}
	const pushRight = new Vector3();
	const pushUp = new Vector3();
	const planePoint = new Vector3();
	function pushBubbles(clientX: number, clientY: number, dx: number, dy: number) {
		const rect = canvas.getBoundingClientRect();
		ndc.set(
			((clientX - rect.left) / rect.width) * 2 - 1,
			-((clientY - rect.top) / rect.height) * 2 + 1
		);
		raycaster.setFromCamera(ndc, camera);
		const ray = raycaster.ray;
		const along = (GALLERY_CENTER[2] - ray.origin.z) / (ray.direction.z || -1e-4);
		planePoint.copy(ray.origin).addScaledVector(ray.direction, Math.max(0, along));
		const distance = camera.position.distanceTo(planePoint);
		const perPixel = (2 * Math.tan((camera.fov * DEG) / 2) * distance) / height;
		pushRight.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(dx * perPixel);
		pushUp.setFromMatrixColumn(camera.matrixWorld, 1).multiplyScalar(-dy * perPixel);
		for (const bubble of galleryBubbles) {
			const d = bubble.render.distanceTo(planePoint) / (bubble.radius * 2.4);
			const falloff = Math.exp(-d * d) + 0.12;
			bubble.vel.addScaledVector(pushRight, falloff * 7).addScaledVector(pushUp, falloff * 7);
		}
	}

	const pointer = new Vector2();
	let dragging = false;
	let dragDistance = 0;
	let lastX = 0;
	let lastY = 0;
	let yaw = 0;
	let yawVelocity = 0;
	let swirl = 0;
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
			if (galleryLevel > 0.5) pushBubbles(event.clientX, event.clientY, dx, dy);
			else {
				yawVelocity -= dx * 0.0016;
				swirl = Math.min(2.6, swirl + Math.abs(dx) * 0.004);
			}
		}
		if (event.pointerType === 'mouse') {
			const overCanvas = event.target === canvas;
			const hover = overCanvas ? photoAt(event.clientX, event.clientY) : -1;
			hovered = hover;
			canvas.style.cursor = hover >= 0 ? 'pointer' : overCanvas ? 'grab' : '';
		}
	};
	let hovered = -1;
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
	let last = performance.now();
	const onVisibility = () => {
		if (document.hidden) renderer.setAnimationLoop(null);
		else {
			last = performance.now();
			renderer.setAnimationLoop(frame);
		}
	};
	document.addEventListener('visibilitychange', onVisibility);

	// ------------------------------------------------------------ animated state
	const camPos = new Vector3(...POSES.cover.cam);
	const lookPos = new Vector3(...POSES.cover.look);
	const targetCam = new Vector3();
	const targetLook = new Vector3();
	const right = new Vector3();
	const shift = new Vector3();
	const orbit = new Vector3();
	const parallax = new Vector2();
	const schoolCenter = new Vector3(...POSES.cover.school);
	const schoolTarget = new Vector3();
	let schoolRadius = POSES.cover.schoolRadius;
	let schoolAngle = 0;
	let fov = POSES.cover.fov;
	let time = 0;
	let clamOpen = 0;
	let pearlPower = 0;
	let bloomLevel = 0;
	let scatterLevel = 0;
	let burstStart = -1;
	let firstFrame = true;
	let frameSamples = 0;
	let frameTotal = 0;
	let openStart = 0;
	let openCurve: CatmullRomCurve3 | undefined;
	const openLookStart = new Vector3();
	const openLookUp = new Vector3();
	const openLook = new Vector3();
	let openFovStart = 40;
	let openFlash: (() => void) | undefined;
	let openResolve: (() => void) | undefined;
	const fishEuler = new Euler(0, 0, 0, 'YZX');
	const fishPoint = new Vector3();
	const fishNext = new Vector3();

	function schoolPoint(angle: number, radius: number, lift: number, target: Vector3) {
		return target.set(
			schoolCenter.x + Math.cos(angle) * radius,
			schoolCenter.y + Math.sin(angle * 2 + 0.6) * 0.35 + lift,
			schoolCenter.z + Math.sin(angle) * radius * 0.72
		);
	}

	function startOpening() {
		openStart = performance.now();
		mode = 'opening';
		const narrow = clamp01((1.05 - camera.aspect) / 0.6);
		const back = 1 + narrow * 0.7;
		const end = new Vector3(...POSES.quote.cam);
		openCurve = new CatmullRomCurve3(
			[
				camera.position.clone(),
				new Vector3(coverPearl.x, coverPearl.y + 1.5 * back, coverPearl.z + 4.9 * back),
				new Vector3(coverPearl.x, coverPearl.y + 3.2, coverPearl.z + 3 * back),
				new Vector3(0, 5.6, 2.8),
				end
			],
			false,
			'centripetal'
		);
		openLookStart.copy(lookPos);
		openLookUp.set(...POSES.quote.look);
		openFovStart = fov;
	}

	function updateOpening(now: number) {
		const t = clamp01((now - openStart) / 1000 / OPEN_SECONDS);
		const travel =
			t < 0.32 ? 0.2 * easeInOutSine(t / 0.32) : 0.2 + 0.8 * easeInOutSine((t - 0.32) / 0.68);
		if (openCurve) camera.position.copy(openCurve.getPointAt(Math.min(1, travel)));
		openLook
			.lerpVectors(openLookStart, coverPearl, smootherstep(t / 0.3))
			.lerp(openLookUp, smootherstep((t - 0.4) / 0.5));
		camera.lookAt(openLook);
		const narrowAdd = clamp01((1.05 - camera.aspect) / 0.6) * 15;
		fov =
			openFovStart -
			5 * smootherstep(t / 0.3) +
			(POSES.quote.fov + narrowAdd + 5 - openFovStart) * smootherstep((t - 0.38) / 0.55);
		clamOpen = easeInOutSine((t - 0.03) / 0.42);
		pearlPower = smoothstep(0.08, 0.7, t);
		bloomLevel = t < OPEN_FLASH ? smoothstep(0.4, OPEN_FLASH, t) : 1 - smoothstep(OPEN_FLASH, 1, t);
		scatterLevel = smoothstep(0.1, 0.5, t);
		if (t >= 0.3 && burstStart < 0) burstStart = time;
		if (t >= OPEN_FLASH && openFlash) {
			openFlash();
			openFlash = undefined;
		}
		if (t >= OPEN_RESOLVE && openResolve) {
			openResolve();
			openResolve = undefined;
		}
		if (t >= 1 && stations.length) {
			mode = 'scroll';
			camPos.copy(camera.position);
			lookPos.copy(openLook);
			parallax.set(0, 0);
			yaw = 0;
		}
	}

	function updateGallery(dt: number, motion: number) {
		const near = camera.position.distanceTo(galleryCenterVec) < 36;
		galleryGroup.visible = near;
		shells.visible = near && galleryBubbles.length > 0;
		if (!near) return;
		const step = Math.min(dt, 0.05);
		for (let i = 0; i < galleryBubbles.length; i++) {
			const bubble = galleryBubbles[i];
			bubble.vel.addScaledVector(orbit.subVectors(bubble.rest, bubble.pos), 3.2 * step);
			bubble.vel.multiplyScalar(Math.exp(-1.9 * step));
			for (let j = i + 1; j < galleryBubbles.length; j++) {
				const other = galleryBubbles[j];
				orbit.subVectors(bubble.pos, other.pos);
				const distance = orbit.length() || 1e-4;
				const min = (bubble.radius + other.radius) * 1.04;
				if (distance < min) {
					orbit.multiplyScalar(((min - distance) * 0.5) / distance);
					bubble.pos.add(orbit);
					other.pos.sub(orbit);
				}
			}
		}
		galleryBubbles.forEach((bubble, index) => {
			bubble.pos.addScaledVector(bubble.vel, step);
			bubble.hover += ((hovered === index ? 1 : 0) - bubble.hover) * (1 - Math.exp(-dt * 8));
			bubble.render.set(
				bubble.pos.x + Math.sin(time * 0.7 + index * 1.9) * 0.1 * motion,
				bubble.pos.y + Math.cos(time * 0.55 + index * 1.3) * 0.14 * motion,
				bubble.pos.z
			);
			const wobble = Math.sin(time * 1.8 + index * 2.3) * 0.018 * motion;
			const radius = bubble.radius * (1 + bubble.hover * 0.08);
			dummy.position.copy(bubble.render);
			dummy.rotation.set(0, time * 0.1 + index, 0);
			dummy.scale.set(radius * (1 + wobble), radius * (1 - wobble), radius * (1 + wobble * 0.5));
			dummy.updateMatrix();
			shells.setMatrixAt(index, dummy.matrix);
			shells.setColorAt(index, tint.setScalar(1 + bubble.hover * 0.6));
			bubble.mesh.position.copy(bubble.render);
			bubble.mesh.quaternion.copy(camera.quaternion);
			bubble.mesh.scale.setScalar(radius * 0.86);
		});
		shells.instanceMatrix.needsUpdate = true;
		if (shells.instanceColor) shells.instanceColor.needsUpdate = true;
	}
	const galleryCenterVec = new Vector3(...GALLERY_CENTER);
	const heartCenterVec = new Vector3(...HEART_CENTER);

	function updateCreatures(dt: number, motion: number, ease: (rate: number) => number) {
		// Fish school follows the active station and swirls when dragged.
		schoolTarget.set(...pose.school);
		schoolCenter.lerp(schoolTarget, ease(mode === 'cover' ? 2 : 0.8));
		schoolRadius += (pose.schoolRadius - schoolRadius) * ease(0.8);
		swirl *= Math.exp(-dt * 1.1);
		schoolAngle += dt * motion * (0.34 + swirl * 0.9 + scatterLevel * 0.8);
		fishMaterial.uniforms.uSwim.value = Math.min(1.5, swirl * 0.7 + scatterLevel);
		for (let i = 0; i < fishState.length; i++) {
			const f = fishState[i];
			const angle = schoolAngle + f.lead + Math.sin(time * 0.4 + f.phase) * 0.05;
			const radius = schoolRadius * (1 + f.radial * 0.14 + scatterLevel * 1.3);
			const lift = f.dy + Math.sin(time * 1.3 + f.phase) * 0.06;
			schoolPoint(angle, radius, lift, fishPoint);
			schoolPoint(angle + 0.02, radius, lift, fishNext);
			fishNext.sub(fishPoint).normalize();
			fishEuler.set(
				0,
				Math.atan2(-fishNext.z, fishNext.x),
				Math.asin(Math.max(-1, Math.min(1, fishNext.y)))
			);
			dummy.position.copy(fishPoint);
			dummy.rotation.copy(fishEuler);
			dummy.scale.setScalar(f.scale * 1.15);
			dummy.updateMatrix();
			fish.setMatrixAt(i, dummy.matrix);
		}
		fish.instanceMatrix.needsUpdate = true;

		// Jellyfish: drifting in the shallows, rising like lanterns in the jelly column.
		const bottom = fy - sy / 2;
		const top = fy + sy / 2;
		jellies.forEach((jelly, index) => {
			const pulse = 0.5 + 0.5 * Math.sin(time * 1.55 + jelly.phase * TAU);
			let fade = 1;
			if (jelly.ascend) {
				jelly.position.y += dt * motion * (0.22 + 0.5 * pulse * pulse) * (0.7 + jelly.phase * 0.5);
				if (jelly.position.y > top) jelly.position.y = bottom;
				jelly.position.x = jelly.home.x + Math.sin(time * 0.13 + jelly.phase * 9) * 0.6;
				jelly.position.z = jelly.home.z + Math.cos(time * 0.11 + jelly.phase * 7) * 0.5;
				fade =
					smoothstep(bottom, bottom + 1.6, jelly.position.y) *
					(1 - smoothstep(top - 1.8, top, jelly.position.y));
			} else {
				jelly.position.set(
					jelly.home.x + Math.sin(time * 0.11 + jelly.phase * 3) * 0.5,
					jelly.home.y + Math.sin(time * 0.25 + jelly.phase * 6) * 0.4 + pulse * 0.12,
					jelly.home.z + Math.cos(time * 0.09 + jelly.phase * 5) * 0.4
				);
			}
			dummy.position.copy(jelly.position);
			dummy.rotation.set(
				Math.sin(time * 0.4 + jelly.phase * 7) * 0.13,
				jelly.phase * 6,
				Math.cos(time * 0.35 + jelly.phase * 4) * 0.13
			);
			dummy.scale.setScalar(Math.max(0.001, jelly.size * fade));
			dummy.updateMatrix();
			bells.setMatrixAt(index, dummy.matrix);
			tentacles.setMatrixAt(index, dummy.matrix);
		});
		bells.instanceMatrix.needsUpdate = true;
		tentacles.instanceMatrix.needsUpdate = true;

		// Seahorses face each other beside the couple cards.
		const coupleDistance = 7.6 * (1 + clamp01((1.05 - camera.aspect) / 0.6) * 0.45);
		const halfW = Math.tan((camera.fov * DEG) / 2) * coupleDistance * camera.aspect;
		const separation = Math.min(3.35, Math.max(0.95, halfW * 0.74));
		for (const horse of seahorses) {
			horse.holder.visible = camera.position.y > 3.2;
			horse.holder.position.set(
				COUPLE_CENTER[0] + horse.side * separation,
				COUPLE_CENTER[1] - 1.05 + Math.sin(time * 0.9 + horse.phase) * 0.12,
				COUPLE_CENTER[2]
			);
			horse.holder.rotation.set(
				0,
				horse.side < 0 ? -0.4 : Math.PI + 0.4,
				Math.sin(time * 0.7 + horse.phase) * 0.05
			);
		}
	}

	function frame(now: number) {
		const elapsed = Math.max(0, (now - last) / 1000);
		const dt = Math.min(0.1, elapsed);
		// Camera damping stays time-based on slow devices so stations still settle in time.
		const settleDt = Math.min(0.3, elapsed);
		last = now;
		const motion = reducedMotion ? 0 : 1;
		time += dt * motion;
		shared.uTime.value = time;
		const ease = (rate: number) => (reducedMotion ? 1 : 1 - Math.exp(-rate * settleDt));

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
		const narrow = clamp01((1.05 - aspect) / 0.6);
		const targetFov = target.fov + narrow * 15;
		const reach = 1 + narrow * 0.6 * target.reach;
		targetLook.set(...target.look);
		targetCam
			.set(...target.cam)
			.sub(targetLook)
			.multiplyScalar(reach)
			.add(targetLook);
		if (wide && Math.abs(target.side) > 0.001) {
			const distance = targetCam.distanceTo(targetLook);
			const halfW = Math.tan((targetFov * DEG) / 2) * distance * aspect;
			right.subVectors(targetLook, targetCam).cross(UP).normalize();
			shift.copy(right).multiplyScalar(-target.side * halfW * 0.4);
			targetCam.add(shift);
			targetLook.add(shift);
		}
		targetCam.y = Math.max(targetCam.y, floorHeight(targetCam.x, targetCam.z) + 1.1);

		if (mode === 'opening') updateOpening(now);
		else {
			camPos.lerp(targetCam, ease(2));
			lookPos.lerp(targetLook, ease(2.4));
			fov += (targetFov - fov) * ease(1.8);
			yaw += yawVelocity;
			yawVelocity *= Math.exp(-dt * 3.2);
			if (!dragging) yaw *= Math.exp(-dt * 0.7);
			yaw = Math.max(-0.6, Math.min(0.6, yaw));
			const hoverWeight = mode === 'cover' ? 1 : 0.55;
			parallax.x +=
				(pointer.x * 0.45 * hoverWeight + Math.sin(time * 0.21) * 0.12 * motion - parallax.x) *
				ease(2.5);
			parallax.y +=
				(-pointer.y * 0.28 * hoverWeight + Math.cos(time * 0.17) * 0.08 * motion - parallax.y) *
				ease(2.5);
			orbit.subVectors(camPos, lookPos).applyAxisAngle(UP, yaw);
			camera.position.copy(lookPos).add(orbit);
			right.subVectors(lookPos, camera.position).cross(UP).normalize();
			camera.position.addScaledVector(right, parallax.x);
			camera.position.y += parallax.y;
			camera.position.y = Math.max(
				camera.position.y,
				floorHeight(camera.position.x, camera.position.z) + 0.7
			);
			camera.lookAt(lookPos);
			if (mode === 'scroll') {
				pearlPower += (0.55 - pearlPower) * ease(0.5);
				bloomLevel *= Math.exp(-dt * 3);
				scatterLevel *= Math.exp(-dt * 1.2);
			}
		}
		if (Math.abs(camera.fov - fov) > 0.01) {
			camera.fov = fov;
			camera.updateProjectionMatrix();
		}
		galleryLevel += (target.gallery - galleryLevel) * ease(3);

		updateWater(camera.position.y);
		sky.position.copy(camera.position);
		surface.position.x = camera.position.x;
		surface.position.z = camera.position.z;

		// Cover clam breathes, then opens wide during the opening.
		const breathe = Math.sin(time * 0.7) * 0.035 * (1 - clamOpen);
		coverClam.hinge.rotation.x = -(lerp(0.3, 1.22, clamOpen) + breathe);
		giftClam.hinge.rotation.x = -(1.0 + Math.sin(time * 0.6 + 1) * 0.04);
		coverClam.pearlMaterial.emissiveIntensity = 0.3 + pearlPower * 0.6 + bloomLevel * 0.5;
		coverClam.glowMaterial.opacity = Math.min(1, 0.45 + pearlPower * 0.45);
		coverClam.glow.scale.setScalar(1.7 + pearlPower * 1.4 + bloomLevel * 2);
		coverClam.light.intensity = 2.5 + pearlPower * 14 + bloomLevel * 30;
		coverClam.pearl.position.y = -0.06 + pearlPower * 0.12;
		bloom.position.copy(coverPearl).add(orbit.set(0, 0.2 + pearlPower * 0.12, 0));
		bloom.scale.setScalar(1.5 + bloomLevel * 18);
		bloomMaterial.opacity = bloomLevel;
		bloom.visible = bloomLevel > 0.002;
		rayMaterial.uniforms.uIntensity.value =
			0.5 * rayDepth * (1 + bloomLevel * 1.6 + pearlPower * 0.2);
		burstMaterial.uniforms.uBurstTime.value = burstStart >= 0 ? time - burstStart : -10;
		burst.visible = burstStart >= 0 && time - burstStart < 5;

		updateCreatures(dt, motion, ease);
		updateGallery(dt, motion);

		const footerNear = camera.position.distanceTo(heartCenterVec) < 40;
		heart.visible = footerNear;
		initialsMesh.visible = footerNear;
		if (footerNear) {
			heart.rotation.z = Math.sin(time * 0.2) * 0.05;
			initialsMaterial.opacity = 0.82 + Math.sin(time * 1.2) * 0.15;
		}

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
				clamOpen = 1;
				pearlPower = 1;
			}
		},
		setProgress(value) {
			progress = Number.isFinite(value) ? value : 0;
		},
		open(onFlash) {
			if (reducedMotion || mode !== 'cover') {
				if (mode === 'cover') mode = 'scroll';
				clamOpen = 1;
				pearlPower = 1;
				return Promise.resolve();
			}
			return new Promise<void>((resolve) => {
				openFlash = onFlash;
				openResolve = resolve;
				startOpening();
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
			for (const mesh of instancedMeshes) mesh.dispose();
			for (const mesh of archMeshes) mesh.geometry.dispose();
			for (const item of disposables) item.dispose();
			disposeUnknown(scene);
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}

/** Safety net: dispose anything attached to the scene that was not explicitly tracked. */
function disposeUnknown(root: Object3D) {
	root.traverse((object) => {
		const mesh = object as Partial<Mesh>;
		mesh.geometry?.dispose();
		const material = mesh.material as Material | Material[] | undefined;
		const list = Array.isArray(material) ? material : material ? [material] : [];
		for (const item of list) {
			for (const value of Object.values(item)) {
				if ((value as Texture | null)?.isTexture) (value as Texture).dispose();
			}
			item.dispose();
		}
	});
}
