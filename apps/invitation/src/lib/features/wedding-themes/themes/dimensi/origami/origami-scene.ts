import {
	BackSide,
	BoxGeometry,
	BufferAttribute,
	BufferGeometry,
	CatmullRomCurve3,
	Color,
	CylinderGeometry,
	DirectionalLight,
	DoubleSide,
	ExtrudeGeometry,
	Fog,
	Group,
	HemisphereLight,
	IcosahedronGeometry,
	InstancedBufferAttribute,
	InstancedMesh,
	LineBasicMaterial,
	LineSegments,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshDepthMaterial,
	MeshLambertMaterial,
	MeshStandardMaterial,
	NeutralToneMapping,
	Object3D,
	PCFShadowMap,
	PMREMGenerator,
	PerspectiveCamera,
	PlaneGeometry,
	Quaternion,
	Raycaster,
	SRGBColorSpace,
	Scene,
	ShapeGeometry,
	TetrahedronGeometry,
	TextureLoader,
	TubeGeometry,
	Vector2,
	Vector3,
	WebGLRenderer,
	type MeshLambertMaterialParameters,
	type WebGLProgramParametersWithUniforms
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { DimensiScene, DimensiSceneOptions, DimensiStation } from '../dimensi-types.js';
import {
	archGeometry,
	chapelGeometry,
	cloudGeometry,
	craneGeometry,
	cycloramaGeometry,
	foldedHeartGeometry,
	giftBoxGeometry,
	giftLidGeometry,
	hillGeometry,
	paperSheet,
	pegGeometry,
	pennantGeometry,
	petalGeometry,
	plinthGeometry,
	polygonShape,
	ribbonGeometry,
	sealHalfShape,
	sunGeometry,
	treeGeometry,
	type Triple
} from './origami-geometry.js';
import {
	PALETTE,
	bannerTexture,
	cardTexture,
	grainTexture,
	heartTexture,
	linerTexture,
	loadFonts,
	placeCardTexture,
	placeholderTexture,
	popupPageTexture,
	sealTexture,
	tagTexture,
	type PaperTexture
} from './origami-paper.js';

/**
 * A paper-craft diorama laid out along +X. Every invitation section has a set
 * piece at its own spot; the camera glides between them. `side` pushes the set
 * piece away from the text column on wide screens, `lift` raises it (fraction
 * of the visible half-height) and `narrow` scales how far phones pull back.
 */
type Pose = {
	focus: Triple;
	offset: Triple;
	side: number;
	lift: number;
	fov: number;
	narrow: number;
};

const AT = {
	cover: 0,
	couple: 11,
	events: 22,
	stories: 33,
	gallery: 45,
	rsvp: 56,
	wishes: 63,
	gifts: 73,
	footer: 84
} as const;

const POSES: Record<DimensiStation, Pose> = {
	cover: {
		focus: [0, 1.3, -0.3],
		offset: [0, 1.6, 9.4],
		side: 1,
		lift: 0,
		fov: 36,
		narrow: 1
	},
	quote: {
		focus: [0, 2.05, -0.3],
		offset: [0, 2.4, 12.4],
		side: 0,
		lift: 0.42,
		fov: 40,
		narrow: 0.9
	},
	couple: {
		focus: [AT.couple, 1.15, 0],
		offset: [0, 1.25, 9],
		side: 0,
		lift: 0,
		fov: 40,
		narrow: 0.8
	},
	events: {
		focus: [AT.events, 1.45, -0.7],
		offset: [-1.6, 1.9, 8.6],
		side: 1,
		lift: 0,
		fov: 40,
		narrow: 1
	},
	stories: {
		focus: [AT.stories, 0.45, -1.3],
		offset: [2.4, 4, 8.2],
		side: -1,
		lift: 0,
		fov: 42,
		narrow: 1
	},
	gallery: {
		focus: [AT.gallery, 1.85, 0],
		offset: [0, 0.45, 8.6],
		side: 0,
		lift: 0,
		fov: 40,
		narrow: 0.62
	},
	rsvp: {
		focus: [AT.rsvp, 2.3, 0],
		offset: [-1.4, 0.5, 8.8],
		side: 1,
		lift: 0,
		fov: 40,
		narrow: 1
	},
	wishes: {
		focus: [AT.wishes, 2.3, 0],
		offset: [1.4, 0.7, 8.8],
		side: -1,
		lift: 0,
		fov: 40,
		narrow: 1
	},
	gifts: {
		focus: [AT.gifts, 1.0, 0],
		offset: [-1.2, 1.9, 7.2],
		side: 1,
		lift: 0,
		fov: 38,
		narrow: 1
	},
	footer: {
		focus: [AT.footer, 2.3, 0],
		offset: [0, 0.3, 9.8],
		side: 0,
		lift: 0.4,
		fov: 40,
		narrow: 1
	}
};

const TAU = Math.PI * 2;
const UP = new Vector3(0, 1, 0);
const HAZE = '#F7E8E0';
const SUN_OFFSET = new Vector3(-6, 10, 7);

// Envelope dimensions (body-local units, origin at the envelope centre).
const ENV_W = 3.4;
const ENV_H = 2.2;
const FLAP_H = 1.34;
const FLAP_Z = 0.082;
const SEAL_R = 0.3;
const CARD_W = 2.96;
const CARD_H = 1.92;
const CARD_RISE = 1.62;
const REST_LEAN = -0.38;
const REST_YAW = -0.32;
const OPEN_LEAN = -0.1;
const HOVER = 0.32;

const OPEN_SECONDS = 3.3;
const OPEN_FLASH = 0.8;
const OPEN_LAND = 0.9;
const MAX_PHOTOS = 8;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
const smootherstep = (value: number) => {
	const x = clamp01(value);
	return x * x * x * (x * (x * 6 - 15) + 10);
};
const easeInOutSine = (value: number) => -(Math.cos(Math.PI * clamp01(value)) - 1) / 2;
const easeInOutCubic = (value: number) => {
	const x = clamp01(value);
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Wall tint drifts along the diorama: blush → peach → sage → peach → blush → sage → rose. */
const WALL_STOPS: [number, string][] = [
	[-40, '#F7E4DA'],
	[6, '#F8E5DA'],
	[22, '#EBEFE0'],
	[34, '#F4ECDD'],
	[45, '#F9E8DA'],
	[59, '#F7E1DA'],
	[73, '#E9EFE0'],
	[86, '#F7DFD9'],
	[130, '#F7DFD9']
];

function wallColor(x: number, target: Color) {
	for (let i = 1; i < WALL_STOPS.length; i++) {
		const [x1, c1] = WALL_STOPS[i];
		if (x <= x1) {
			const [x0, c0] = WALL_STOPS[i - 1];
			return target.set(c0).lerp(new Color(c1), smootherstep((x - x0) / (x1 - x0)));
		}
	}
	return target.set(WALL_STOPS[WALL_STOPS.length - 1][1]);
}

const CRANE_COLORS = [
	'#FBF3EA',
	PALETTE.blush,
	PALETTE.rose,
	PALETTE.sage,
	PALETTE.terracotta,
	PALETTE.peach
];

type Flower = {
	matrix: Matrix4;
	petal: Color;
	center: Color;
	scale: number;
	/** For flowers fixed to a moving pop-up piece. */
	parent?: Object3D;
	grow?: number;
};

export function createScene(options: DimensiSceneOptions): DimensiScene {
	const { canvas, reducedMotion, text } = options;
	const compact =
		window.matchMedia('(max-width: 760px)').matches || (navigator.hardwareConcurrency || 8) <= 4;
	const shadows = !compact;
	const renderer = new WebGLRenderer({
		canvas,
		antialias: !compact || window.devicePixelRatio < 2,
		powerPreference: 'high-performance'
	});
	let pixelRatio = Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.75);
	renderer.setPixelRatio(pixelRatio);
	renderer.toneMapping = NeutralToneMapping;
	renderer.toneMappingExposure = 1;
	renderer.setClearColor(HAZE, 1);
	renderer.shadowMap.enabled = shadows;
	renderer.shadowMap.type = PCFShadowMap;

	const disposables = new Set<{ dispose: () => void }>();
	const track = <T extends { dispose: () => void }>(item: T): T => {
		disposables.add(item);
		return item;
	};

	const scene = new Scene();
	scene.fog = new Fog(HAZE, 26, 75);
	const camera = new PerspectiveCamera(POSES.cover.fov, 1, 0.1, 160);
	const pmrem = new PMREMGenerator(renderer);
	const room = new RoomEnvironment();
	scene.environment = track(pmrem.fromScene(room, 0.04)).texture;
	scene.environmentIntensity = 0.42;
	room.dispose();
	pmrem.dispose();

	// Morning light from a window on the left; one soft shadow-casting sun.
	scene.add(new HemisphereLight(0xfff4ec, 0xe6d2c6, 1.05));
	const sun = new DirectionalLight(0xfff0dd, 3);
	sun.castShadow = shadows;
	if (shadows) {
		sun.shadow.mapSize.set(1024, 1024);
		const shadowCamera = sun.shadow.camera;
		shadowCamera.left = -9;
		shadowCamera.right = 9;
		shadowCamera.top = 9;
		shadowCamera.bottom = -9;
		shadowCamera.near = 1;
		shadowCamera.far = 40;
		sun.shadow.radius = 6;
		sun.shadow.bias = -0.0006;
		sun.shadow.normalBias = 0.03;
		sun.shadow.intensity = 0.85;
	}
	scene.add(sun, sun.target);
	const fill = new DirectionalLight(0xf8e2e2, 0.55);
	fill.position.set(8, 3, 6);
	scene.add(fill);

	const grain = track(grainTexture());
	const paper = (color: string, extra: MeshLambertMaterialParameters = {}) =>
		track(
			new MeshLambertMaterial({
				color,
				map: grain,
				flatShading: true,
				...extra
			})
		);
	const vertexPaper = paper('#ffffff', { vertexColors: true });
	const vertexPaperDouble = paper('#ffffff', { vertexColors: true, side: DoubleSide });
	const textures: PaperTexture[] = [];
	const lettering = (item: PaperTexture) => {
		textures.push(item);
		track(item.texture);
		item.texture.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
		return item;
	};
	const dummy = new Object3D();
	const scratch = new Matrix4();
	const tmpQuat = new Quaternion();

	// ---------------------------------------------------------------- World
	const tint = new Color();
	const floorColor = new Color('#FAF2E8');
	const backdrop = new Mesh(
		track(
			cycloramaGeometry(-40, 128, (x, height) => {
				wallColor(x, tint);
				const color = floorColor.clone().lerp(tint, smootherstep(height / 5.5));
				if (height > 8) color.lerp(new Color('#F7E4DE'), smootherstep((height - 8) / 14));
				return color;
			})
		),
		track(
			new MeshLambertMaterial({
				vertexColors: true,
				map: grain
			})
		)
	);
	backdrop.receiveShadow = true;
	scene.add(backdrop);

	const hills: [number, number, number, string, number][] = [
		[-4.4, 0.55, 0.5, '#BCCFB2', 1.2],
		[-6, 1.25, 0.85, '#F2D2C8', 3.4],
		[-7.7, 2.1, 1.05, '#F5DDCF', 5.1]
	];
	for (const [z, base, amplitude, color, seed] of hills) {
		const hill = new Mesh(
			track(hillGeometry(-40, 128, base, amplitude, seed)),
			paper(color, { flatShading: false })
		);
		hill.position.z = z;
		hill.castShadow = shadows;
		hill.receiveShadow = true;
		scene.add(hill);
	}

	const paperSun = new Mesh(track(sunGeometry()), vertexPaper);
	paperSun.position.set(3.6, 6.4, -9.85);
	paperSun.scale.setScalar(1.15);
	scene.add(paperSun);

	const cloudSpots: Triple[] = [
		[-6.5, 5.6, -6.6],
		[1, 6.9, -7.2],
		[6.5, 5.4, -6.4],
		[14, 6.3, -7],
		[19.5, 5.2, -6.3],
		[27, 6.6, -7.1],
		[36, 5.5, -6.5],
		[41, 6.8, -7.2],
		[50, 5.6, -6.6],
		[58.5, 6.9, -7.2],
		[66, 5.4, -6.4],
		[77, 6.4, -7],
		[82, 5.3, -6.3],
		[90, 6.6, -7]
	];
	const clouds = new InstancedMesh(track(cloudGeometry()), paper('#FFFDF9'), cloudSpots.length);
	cloudSpots.forEach(([x, y, z], index) => {
		dummy.position.set(x, y, z);
		dummy.rotation.set(0, (index % 3) * 0.12 - 0.12, 0);
		dummy.scale.setScalar(1.1 + (index % 4) * 0.18);
		dummy.updateMatrix();
		clouds.setMatrixAt(index, dummy.matrix);
	});
	clouds.castShadow = shadows;
	scene.add(clouds);

	const treeSpots: [number, number, number, string][] = [
		[-5.6, -2.6, 1.1, PALETTE.sage],
		[-4.4, -3.3, 0.8, '#BFD0B4'],
		[4.6, -2.8, 1, '#BFD0B4'],
		[5.8, -2.2, 0.75, PALETTE.sage],
		[8.2, -3, 1.2, '#9DB596'],
		[14.6, -2.6, 0.9, PALETTE.sage],
		[16, -3.4, 1.15, '#BFD0B4'],
		[26.6, -2.9, 1.05, '#9DB596'],
		[28, -2.2, 0.75, PALETTE.sage],
		[30.4, -4.6, 1.2, '#BFD0B4'],
		[36.4, -3.8, 1, PALETTE.sage],
		[37.6, -1.6, 0.7, '#9DB596'],
		[29.6, 0.6, 0.65, '#BFD0B4'],
		[40.6, -3, 1.1, '#BFD0B4'],
		[51, -2.8, 1, PALETTE.sage],
		[52.4, -3.5, 1.25, '#9DB596'],
		[60, -3.2, 0.9, '#BFD0B4'],
		[67.4, -2.9, 1.1, PALETTE.sage],
		[70, -3.4, 0.85, '#BFD0B4'],
		[77.4, -2.6, 1, '#9DB596'],
		[79, -3.3, 1.2, PALETTE.sage],
		[89.4, -2.8, 1.1, '#BFD0B4']
	];
	const treeCount = compact ? 14 : treeSpots.length;
	const trees = new InstancedMesh(track(treeGeometry()), vertexPaper, treeCount);
	treeSpots.slice(0, treeCount).forEach(([x, z, scale, color], index) => {
		dummy.position.set(x, 0, z);
		dummy.rotation.set(0, index * 1.7, 0);
		dummy.scale.setScalar(scale);
		dummy.updateMatrix();
		trees.setMatrixAt(index, dummy.matrix);
		trees.setColorAt(index, new Color(color));
	});
	trees.castShadow = shadows;
	trees.receiveShadow = true;
	scene.add(trees);

	// ------------------------------------------------------------- Envelope
	const envelope = new Group();
	envelope.rotation.order = 'YXZ';
	envelope.position.set(AT.cover, 0, 0);
	scene.add(envelope);
	const body = new Group();
	body.position.y = ENV_H / 2;
	envelope.add(body);

	const blush = paper(PALETTE.blush);
	const liner = lettering(linerTexture());
	liner.texture.repeat.set(0.85, 0.85);
	const linerMaterial = paper('#ffffff', { map: liner.texture });
	const linerBack = paper('#ffffff', { map: liner.texture, side: BackSide });

	const back = new Mesh(
		track(
			paperSheet(
				polygonShape([
					[-ENV_W / 2, -ENV_H / 2],
					[ENV_W / 2, -ENV_H / 2],
					[ENV_W / 2, ENV_H / 2],
					[-ENV_W / 2, ENV_H / 2]
				]),
				0.03
			).translate(0, 0, -0.03)
		),
		blush
	);
	back.castShadow = shadows;
	back.receiveShadow = true;
	body.add(back);
	const innerGeometry = track(new PlaneGeometry(ENV_W - 0.04, ENV_H - 0.04));
	const innerPosition = innerGeometry.getAttribute('position');
	const innerUv = innerGeometry.getAttribute('uv');
	for (let i = 0; i < innerUv.count; i++)
		innerUv.setXY(i, innerPosition.getX(i), innerPosition.getY(i));
	const inner = new Mesh(innerGeometry, linerMaterial);
	inner.position.z = 0.004;
	body.add(inner);

	const halfW = ENV_W / 2;
	const halfH = ENV_H / 2;
	const pocketParts = [
		{
			points: [
				[-halfW, -halfH],
				[-0.05, 0.04],
				[-halfW, halfH]
			] as [number, number][],
			lift: (x: number) => 0.036 + 0.012 * ((x + halfW) / halfW),
			color: '#F3C3C1'
		},
		{
			points: [
				[halfW, -halfH],
				[halfW, halfH],
				[0.05, 0.04]
			] as [number, number][],
			lift: (x: number) => 0.037 + 0.012 * ((halfW - x) / halfW),
			color: '#E8B0AF'
		},
		{
			points: [
				[-halfW, -halfH],
				[halfW, -halfH],
				[0.16, 0.12],
				[0, 0.2],
				[-0.16, 0.12]
			] as [number, number][],
			lift: (_x: number, y: number) => 0.05 + 0.016 * ((y + halfH) / (0.2 + halfH)),
			color: '#F8D3CF'
		}
	];
	const pocketMaterial = paper('#ffffff', { vertexColors: true });
	for (const part of pocketParts) {
		const geometry = paperSheet(polygonShape(part.points), 0.01, part.lift);
		const colors = new Float32Array(geometry.getAttribute('position').count * 3);
		const color = new Color(part.color);
		for (let i = 0; i < colors.length; i += 3) colors.set([color.r, color.g, color.b], i);
		geometry.setAttribute('color', new BufferAttribute(colors, 3));
		const mesh = new Mesh(track(geometry), pocketMaterial);
		mesh.castShadow = shadows;
		mesh.receiveShadow = true;
		body.add(mesh);
	}

	// Letter card: names printed on the front, slides up out of the pocket.
	const cardPrint = lettering(cardTexture(text));
	const cardEdge = paper('#F4EDE2');
	const card = new Mesh(track(new BoxGeometry(CARD_W, CARD_H, 0.02)), [
		cardEdge,
		cardEdge,
		cardEdge,
		cardEdge,
		track(new MeshLambertMaterial({ map: cardPrint.texture })),
		paper('#FFFAF2')
	]);
	card.castShadow = shadows;
	card.receiveShadow = true;
	body.add(card);

	// Top flap on its hinge, with the liner on the inside.
	const flapPivot = new Group();
	body.add(flapPivot);
	const flapShape = polygonShape([
		[-halfW, 0],
		[halfW, 0],
		[0.14, -FLAP_H + 0.1],
		[0, -FLAP_H],
		[-0.14, -FLAP_H + 0.1]
	]);
	const flap = new Mesh(track(paperSheet(flapShape, 0.012)), paper('#EFBAB8'));
	flap.castShadow = shadows;
	flap.receiveShadow = true;
	const flapLiner = new Mesh(track(new ShapeGeometry(flapShape)), linerBack);
	flapLiner.position.z = -0.002;
	flapPivot.add(flap, flapLiner);

	// Wax seal split along a crack: top half rides the flap, bottom half stays on the pocket.
	const seal = lettering(sealTexture(text.initials));
	const sealSpan = SEAL_R * 1.12 * 2;
	seal.texture.repeat.set(1 / sealSpan, 1 / sealSpan);
	seal.texture.offset.set(0.5, 0.5);
	const wax = track(
		new MeshStandardMaterial({
			color: PALETTE.wax,
			roughness: 0.42,
			metalness: 0,
			flatShading: false
		})
	);
	const sealDecal = track(
		new MeshStandardMaterial({
			map: seal.texture,
			transparent: true,
			roughness: 0.4,
			metalness: 0,
			depthWrite: false,
			polygonOffset: true,
			polygonOffsetFactor: -2
		})
	);
	const sealBevel = 0.018;
	const sealHalf = (half: 1 | -1, depth: number) => {
		const shape = sealHalfShape(half, SEAL_R);
		// Rounded wax: bevelled extrusion of the half outline.
		const mesh = new Mesh(
			track(
				new ExtrudeGeometry(shape, {
					depth,
					bevelEnabled: true,
					bevelThickness: sealBevel,
					bevelSize: sealBevel,
					bevelSegments: 2,
					curveSegments: 8
				})
			),
			wax
		);
		const decal = new Mesh(track(new ShapeGeometry(shape, 8)), sealDecal);
		decal.position.z = depth + sealBevel + 0.0015;
		mesh.add(decal);
		mesh.castShadow = shadows;
		return mesh;
	};
	// Top caps line up: the bottom half sits lower (on the pocket), so it is thicker.
	const sealTop = sealHalf(1, 0.035);
	sealTop.position.set(0, -FLAP_H + 0.04, 0.012);
	flapPivot.add(sealTop);
	const sealBottom = sealHalf(-1, 0.058);
	sealBottom.position.set(0, halfH - FLAP_H + 0.04, 0.071);
	body.add(sealBottom);

	const crumbCount = 9;
	const crumbs = new InstancedMesh(track(new TetrahedronGeometry(0.035)), wax, crumbCount);
	const crumbVelocity = Array.from(
		{ length: crumbCount },
		(_, index) =>
			new Vector3(
				Math.cos((index / crumbCount) * TAU) * (0.6 + (index % 3) * 0.25),
				0.6 + (index % 4) * 0.35,
				0.8 + (index % 2) * 0.5
			)
	);
	crumbs.visible = false;
	body.add(crumbs);

	// ----------------------------------------------------------------- Cranes
	const hanging: [number, number, number, number, number][] = [
		[2.05, 2.75, 0.6, 0.85, 0],
		[-0.45, 3.05, -1, 0.74, 2],
		[0.95, 3.35, 1.35, 0.68, 3],
		[-1.65, 2.55, 0.85, 0.62, 1],
		[3.05, 3.2, -0.9, 0.8, 4],
		[-3.6, 3.75, -1.6, 0.7, 5],
		[-5.6, 3.95, -0.8, 0.6, 3]
	];
	const hangingCount = compact ? 5 : hanging.length;
	const flockCount = compact ? 9 : 15;
	const ringCount = compact ? 5 : 7;
	const craneCount = hangingCount + 2 + flockCount + ringCount;
	const craneGeo = track(craneGeometry());
	const flapAttribute = new InstancedBufferAttribute(new Float32Array(craneCount * 4), 4);
	craneGeo.setAttribute('aFlap', flapAttribute);
	const craneTime = { value: 0 };
	const injectFlap = (shader: WebGLProgramParametersWithUniforms) => {
		shader.uniforms.uCraneTime = craneTime;
		shader.vertexShader = shader.vertexShader
			.replace(
				'#include <common>',
				'#include <common>\nattribute float aWing;\nattribute vec4 aFlap;\nuniform float uCraneTime;'
			)
			.replace(
				'#include <begin_vertex>',
				/* glsl */ `#include <begin_vertex>
				if (abs(aWing) > 0.5) {
					float flapAngle = aWing * (aFlap.w + aFlap.z * sin(uCraneTime * aFlap.y + aFlap.x));
					vec2 pivot = vec2(0.05 * aWing, 0.06);
					vec2 arm = transformed.xy - pivot;
					float c = cos(flapAngle);
					float s = sin(flapAngle);
					transformed.xy = pivot + vec2(arm.x * c - arm.y * s, arm.x * s + arm.y * c);
				}`
			);
	};
	const craneMaterial = paper('#ffffff', { side: DoubleSide });
	craneMaterial.onBeforeCompile = injectFlap;
	const craneDepth = track(new MeshDepthMaterial());
	craneDepth.onBeforeCompile = injectFlap;
	const cranes = new InstancedMesh(craneGeo, craneMaterial, craneCount);
	cranes.customDepthMaterial = craneDepth;
	cranes.castShadow = shadows;
	cranes.frustumCulled = false;
	scene.add(cranes);
	const setFlap = (index: number, phase: number, speed: number, amplitude: number, rest: number) =>
		flapAttribute.setXYZW(index, phase, speed, amplitude, rest);
	let craneIndex = 0;
	const hangingStart = craneIndex;
	for (let i = 0; i < hangingCount; i++, craneIndex++) {
		setFlap(craneIndex, i * 1.3, 1.5 + (i % 3) * 0.3, 0.1, 0.22);
		cranes.setColorAt(craneIndex, new Color(CRANE_COLORS[hanging[i][4]]));
	}
	const coupleStart = craneIndex;
	for (let i = 0; i < 2; i++, craneIndex++) {
		setFlap(craneIndex, i * 2.1, 1.3, 0.12, 0.3);
		cranes.setColorAt(craneIndex, new Color(i ? PALETTE.blush : '#FBF3EA'));
	}
	const flockStart = craneIndex;
	for (let i = 0; i < flockCount; i++, craneIndex++) {
		setFlap(craneIndex, i * 0.9, 6.5 + (i % 4) * 0.6, 0.72, 0.12);
		cranes.setColorAt(craneIndex, new Color(CRANE_COLORS[(i * 5 + 1) % CRANE_COLORS.length]));
	}
	const ringStart = craneIndex;
	for (let i = 0; i < ringCount; i++, craneIndex++) {
		setFlap(craneIndex, i * 1.7, 5.4 + (i % 3) * 0.5, 0.6, 0.15);
		cranes.setColorAt(craneIndex, new Color(CRANE_COLORS[(i + 2) % CRANE_COLORS.length]));
	}
	const threadPositions = new Float32Array((hangingCount + cloudSpots.length) * 6);
	const threadGeometry = track(new BufferGeometry());
	threadGeometry.setAttribute('position', new BufferAttribute(threadPositions, 3));
	cloudSpots.forEach(([x, y, z], index) => {
		const offset = (hangingCount + index) * 6;
		threadPositions.set([x, y + 0.2, z + 0.03, x, 24, z + 0.03], offset);
	});
	const threads = new LineSegments(
		threadGeometry,
		track(new LineBasicMaterial({ color: '#8C7A72', transparent: true, opacity: 0.45 }))
	);
	threads.frustumCulled = false;
	scene.add(threads);

	// ---------------------------------------------------------------- Flowers
	const flowers: Flower[] = [];
	const flowerPalette = [
		[PALETTE.blush, PALETTE.terracotta],
		[PALETTE.rose, PALETTE.butter],
		['#FBF3EA', PALETTE.terracotta],
		[PALETTE.peach, PALETTE.rose],
		[PALETTE.terracotta, PALETTE.butter]
	];
	const addFlower = (
		position: Triple,
		rotation: Triple,
		scale: number,
		paletteIndex: number,
		parent?: Object3D,
		grow?: number
	) => {
		dummy.position.set(...position);
		dummy.rotation.set(...rotation);
		dummy.scale.setScalar(1);
		dummy.updateMatrix();
		const [petal, center] = flowerPalette[paletteIndex % flowerPalette.length];
		flowers.push({
			matrix: dummy.matrix.clone(),
			petal: new Color(petal),
			center: new Color(center),
			scale,
			parent,
			grow
		});
	};
	const floorFlowers: [number, number, number][] = [
		[-2.15, 1.75, 0.95],
		[2.65, 0.95, 0.85],
		[1.7, 2.3, 0.75],
		[-0.9, 1.6, 0.7],
		[-3.7, 0.8, 0.9],
		[3.5, 2, 0.8],
		[0.55, -1.7, 0.8],
		[-2.9, -1.3, 0.85],
		[2.3, -1.9, 0.9],
		// couple
		[AT.couple - 1.2, 1.4, 0.8],
		[AT.couple + 1.3, 1.6, 0.75],
		// stories
		[AT.stories - 2.3, 2.3, 0.8],
		[AT.stories + 2.2, -2.2, 0.85],
		[AT.stories - 1.1, -4.2, 0.75],
		// gifts
		[AT.gifts - 1.5, 1, 0.85],
		[AT.gifts + 1.4, 1.3, 0.8],
		[AT.gifts - 0.4, 1.9, 0.7],
		// footer
		[AT.footer - 1.8, 1.4, 0.9],
		[AT.footer + 1.9, 1.1, 0.85],
		[AT.footer + 0.4, 2.2, 0.75]
	];
	const floorFlowerCount = compact ? 14 : floorFlowers.length;
	floorFlowers
		.filter((_, index) => !compact || index % 3 !== 2)
		.slice(0, floorFlowerCount)
		.forEach(([x, z, scale], index) =>
			addFlower(
				[x, 0.03, z],
				[(index % 3) * 0.08 - 0.08, index * 2.3, (index % 2) * 0.1 - 0.05],
				scale,
				index
			)
		);

	// ---------------------------------------------------------- Hearts (small)
	const heartGeometry = track(foldedHeartGeometry(0.42));
	const coverHearts: [number, number, number, number][] = [
		[-2.5, 0.9, 0.3, 0.4],
		[2.35, 1.65, 1.2, 0.34],
		[-1.25, 2.5, 2.4, 0.3],
		[1.05, 2.75, 0.4, 0.36],
		[3.2, -0.4, 2.8, 0.42],
		[-3.4, -0.7, 1.6, 0.38],
		[0.1, 2, 3.4, 0.28]
	];
	const threadHearts = 5;
	const giftHearts = 6;
	const heartCount = coverHearts.length + threadHearts + giftHearts;
	const hearts = new InstancedMesh(
		heartGeometry,
		paper('#ffffff', { side: DoubleSide }),
		heartCount
	);
	hearts.castShadow = shadows;
	hearts.frustumCulled = false;
	coverHearts.forEach(([x, z, yaw, scale], index) => {
		dummy.position.set(x, 0.04, z);
		dummy.rotation.set(-Math.PI / 2 + 0.12, 0, yaw);
		dummy.scale.setScalar(scale);
		dummy.updateMatrix();
		hearts.setMatrixAt(index, dummy.matrix);
		hearts.setColorAt(index, new Color(index % 2 ? PALETTE.rose : PALETTE.blush));
	});
	const threadHeartStart = coverHearts.length;
	const giftHeartStart = threadHeartStart + threadHearts;
	for (let i = 0; i < threadHearts + giftHearts; i++) {
		hearts.setColorAt(
			threadHeartStart + i,
			new Color([PALETTE.rose, PALETTE.blush, PALETTE.terracotta][i % 3])
		);
	}
	scene.add(hearts);

	// ----------------------------------------------------------------- Couple
	const plinthGeo = track(plinthGeometry());
	const plinths = [0, 1].map(() => {
		const mesh = new Mesh(plinthGeo, vertexPaper);
		mesh.scale.set(0.8, 0.8, 0.8);
		mesh.castShadow = shadows;
		mesh.receiveShadow = true;
		mesh.position.set(AT.couple, 0, 0);
		scene.add(mesh);
		return mesh;
	});
	const tentBack = paper('#FBF4EA', { side: DoubleSide });
	const tentGeometry = track(new PlaneGeometry(1, 0.46).translate(0, 0.23, 0));
	const placeCards = [
		{ role: 'Mempelai Pria', name: text.groom },
		{ role: 'Mempelai Wanita', name: text.bride }
	].map(({ role, name }) => {
		const print = lettering(placeCardTexture(role, name));
		const group = new Group();
		const front = new Mesh(tentGeometry, track(new MeshLambertMaterial({ map: print.texture })));
		front.position.z = 0.07;
		front.rotation.x = -0.3;
		const rear = new Mesh(tentGeometry, tentBack);
		rear.position.z = -0.07;
		rear.rotation.x = 0.3;
		front.castShadow = shadows;
		rear.castShadow = shadows;
		group.add(front, rear);
		scene.add(group);
		return group;
	});
	const redThreadCurve = new CatmullRomCurve3(
		Array.from({ length: 13 }, (_, index) => {
			const x = -1 + index / 6;
			return new Vector3(x, -0.5 * (1 - x * x), 0);
		})
	);
	const redThread = new Mesh(
		track(new TubeGeometry(redThreadCurve, 48, 0.012, 4, false)),
		track(new MeshLambertMaterial({ color: '#C2574E' }))
	);
	scene.add(redThread);

	// ------------------------------------------------------- Events (pop-up)
	const events = new Group();
	events.position.set(AT.events, 0, -0.7);
	events.rotation.y = -0.16;
	scene.add(events);
	const pageCream = paper('#FFF9F1');
	const basePage = new Mesh(track(new BoxGeometry(6.4, 0.05, 3.8)), pageCream);
	basePage.position.y = 0.025;
	basePage.receiveShadow = true;
	basePage.castShadow = shadows;
	events.add(basePage);
	const backPivot = new Group();
	backPivot.position.set(0, 0.05, -1.9);
	events.add(backPivot);
	const pagePrint = lettering(popupPageTexture());
	const backPage = new Mesh(track(new BoxGeometry(6.4, 3.8, 0.05)), [
		pageCream,
		pageCream,
		pageCream,
		pageCream,
		track(new MeshLambertMaterial({ map: pagePrint.texture })),
		pageCream
	]);
	backPage.position.set(0, 1.9, 0.025);
	backPage.receiveShadow = true;
	backPage.castShadow = shadows;
	backPivot.add(backPage);
	const chapelPivot = new Group();
	chapelPivot.position.set(1.25, 0.05, -0.75);
	const chapel = new Mesh(track(chapelGeometry()), vertexPaper);
	chapel.castShadow = shadows;
	chapel.receiveShadow = true;
	chapelPivot.add(chapel);
	events.add(chapelPivot);
	const archPivot = new Group();
	archPivot.position.set(-0.85, 0.05, 0.45);
	const arch = new Mesh(track(archGeometry(1.38, 1.1, 1.35, 0.22)), paper('#B9CCAF'));
	arch.castShadow = shadows;
	arch.receiveShadow = true;
	archPivot.add(arch);
	const bannerPrint = lettering(bannerTexture(text.date));
	bannerPrint.texture.repeat.set(1 / 2.6, 1 / 0.34);
	bannerPrint.texture.offset.set(0.5, 0.5);
	const bannerGeometry = new ShapeGeometry(
		polygonShape([
			[-1.3, -0.17],
			[1.3, -0.17],
			[1.12, 0],
			[1.3, 0.17],
			[-1.3, 0.17],
			[-1.12, 0]
		])
	);
	const bannerPosition = bannerGeometry.getAttribute('position');
	for (let i = 0; i < bannerPosition.count; i++) {
		const x = bannerPosition.getX(i);
		bannerPosition.setZ(i, -x * x * 0.05);
	}
	bannerGeometry.computeVertexNormals();
	const banner = new Mesh(
		track(bannerGeometry),
		track(
			new MeshLambertMaterial({
				map: bannerPrint.texture,
				side: DoubleSide
			})
		)
	);
	banner.position.set(0, 2.42, 0.17);
	banner.castShadow = shadows;
	archPivot.add(banner);
	events.add(archPivot);
	for (let k = 0; k <= 8; k++) {
		const angle = Math.PI * (0.06 + (0.88 * k) / 8);
		addFlower(
			[Math.cos(angle) * 1.24, 1.35 + Math.sin(angle) * 1.24, 0.13],
			[Math.PI / 2, 0, k * 0.7],
			k % 2 ? 0.62 : 0.78,
			k + 1,
			archPivot
		);
	}
	for (const [x, y] of [
		[-1.24, 0.5],
		[1.24, 0.75],
		[-1.24, 1.05]
	]) {
		addFlower([x, y, 0.13], [Math.PI / 2, 0, x], 0.6, 2, archPivot);
	}
	const stemSpots: [number, number, number][] = [
		[-2.75, 1.35, 1.05],
		[-2.3, 1.6, 0.75],
		[-1.85, 1.3, 0.6],
		[2.3, 1.45, 0.7],
		[2.75, 1.25, 1.1],
		[0.6, 1.55, 0.55]
	];
	const stems = new InstancedMesh(
		track(new CylinderGeometry(0.018, 0.024, 1, 5).translate(0, 0.5, 0)),
		paper(PALETTE.sage),
		stemSpots.length
	);
	stems.castShadow = shadows;
	events.add(stems);
	const stemFlowerStart = flowers.length;
	stemSpots.forEach(([x, z], index) =>
		addFlower([x, 0, z], [0.35, index, 0], 0.8, index + 3, events, 0)
	);

	// --------------------------------------------------- Stories (paper path)
	const storyCurve = new CatmullRomCurve3(
		(
			[
				[-3.6, 3.4],
				[-1.6, 2.1],
				[0.8, 1.1],
				[1.6, -0.8],
				[0, -2.4],
				[-1.4, -3.8],
				[-0.4, -5.3],
				[2, -6.4]
			] as [number, number][]
		).map(([x, z]) => new Vector3(AT.stories + x, 0, z)),
		false,
		'centripetal'
	);
	const ribbonSegments = 72;
	const ribbonGeo = track(ribbonGeometry(storyCurve, ribbonSegments, 0.66));
	const ribbon = new Mesh(ribbonGeo, paper(PALETTE.rose, { side: DoubleSide }));
	ribbon.castShadow = shadows;
	ribbon.receiveShadow = true;
	scene.add(ribbon);
	const pennantStops = [0.14, 0.38, 0.62, 0.86];
	const pennants = new InstancedMesh(
		track(pennantGeometry()),
		vertexPaperDouble,
		pennantStops.length
	);
	pennants.castShadow = shadows;
	pennantStops.forEach((_, index) =>
		pennants.setColorAt(
			index,
			new Color([PALETTE.terracotta, PALETTE.sage, PALETTE.rose, '#E9A9A9'][index])
		)
	);
	scene.add(pennants);

	// ---------------------------------------------------- Gallery (clothesline)
	const photoUrls = options.photos.slice(0, MAX_PHOTOS);
	const photoCount = photoUrls.length;
	const spacing = 1.95;
	const lineSpan = Math.max(4, photoCount * spacing + 1.4);
	const lineTop = 3.25;
	const lineSag = 0.36;
	const stringY = (s: number) => lineTop - lineSag * (1 - Math.pow(s / (lineSpan / 2), 2));
	const gallery = new Group();
	gallery.position.set(AT.gallery, 0, 0);
	gallery.visible = photoCount > 0;
	scene.add(gallery);
	const postGeometry = track(new BoxGeometry(0.13, lineTop + 0.25, 0.13));
	for (const side of [-1, 1]) {
		const post = new Mesh(postGeometry, paper(PALETTE.terracotta));
		post.position.set((side * lineSpan) / 2, (lineTop + 0.25) / 2, 0);
		post.castShadow = shadows;
		gallery.add(post);
	}
	const lineCurve = new CatmullRomCurve3(
		Array.from({ length: 21 }, (_, index) => {
			const s = -lineSpan / 2 + (lineSpan * index) / 20;
			return new Vector3(s, stringY(s), 0);
		})
	);
	const line = new Mesh(
		track(new TubeGeometry(lineCurve, 60, 0.014, 4, false)),
		track(new MeshLambertMaterial({ color: '#E9DCCB' }))
	);
	line.castShadow = shadows;
	gallery.add(line);
	const frameGeometry = track(new BoxGeometry(1.44, 1.72, 0.014));
	const photoGeometry = track(new PlaneGeometry(1.26, 1.26));
	const frameMaterial = paper('#FFFDF8', { flatShading: false });
	const placeholder = track(placeholderTexture().texture);
	const holders: Group[] = [];
	const photoMeshes: Mesh[] = [];
	const photoMaterials: MeshBasicMaterial[] = [];
	const loader = new TextureLoader();
	let disposed = false;
	photoUrls.forEach((url, index) => {
		const holder = new Group();
		const frame = new Mesh(frameGeometry, frameMaterial);
		frame.position.y = -0.9;
		frame.castShadow = shadows;
		frame.userData.index = index;
		const material = track(
			new MeshBasicMaterial({ map: placeholder, color: 0xf2ece6, toneMapped: false })
		);
		const photo = new Mesh(photoGeometry, material);
		photo.position.set(0, -0.79, 0.0085);
		photo.userData.index = index;
		holder.add(frame, photo);
		gallery.add(holder);
		holders.push(holder);
		photoMeshes.push(frame, photo);
		photoMaterials.push(material);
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
				// Cover-fit into the square print.
				if (aspect > 1) {
					texture.repeat.set(1 / aspect, 1);
					texture.offset.set((1 - 1 / aspect) / 2, 0);
				} else {
					texture.repeat.set(1, aspect);
					texture.offset.set(0, (1 - aspect) / 2);
				}
				material.map = texture;
				material.color.set(0xf4efea);
				material.needsUpdate = true;
			},
			undefined,
			() => {
				// Keep the printed paper placeholder when the photo cannot be loaded.
			}
		);
	});
	const pegs = new InstancedMesh(track(pegGeometry()), vertexPaper, Math.max(1, photoCount));
	pegs.castShadow = shadows;
	pegs.visible = photoCount > 0;
	pegs.frustumCulled = false;
	scene.add(pegs);
	const pegLocal = new Matrix4().makeTranslation(0, 0.01, 0.012);

	// ----------------------------------------------------------- Gifts
	const gifts = new Group();
	gifts.position.set(AT.gifts, 0, 0);
	gifts.rotation.y = -0.42;
	scene.add(gifts);
	const box = new Mesh(track(giftBoxGeometry(1.3, 1)), vertexPaper);
	box.castShadow = shadows;
	box.receiveShadow = true;
	gifts.add(box);
	const lid = new Mesh(track(giftLidGeometry(1.3)), vertexPaper);
	lid.castShadow = shadows;
	lid.receiveShadow = true;
	lid.position.y = 1;
	gifts.add(lid);
	const tagPrint = lettering(tagTexture(text.initials));
	const tag = new Mesh(
		track(new PlaneGeometry(0.56, 0.35)),
		track(
			new MeshLambertMaterial({
				map: tagPrint.texture,
				side: DoubleSide
			})
		)
	);
	tag.position.set(0.5, 0.62, 0.69);
	tag.rotation.set(0, 0.2, -0.22);
	tag.castShadow = shadows;
	gifts.add(tag);

	// ----------------------------------------------------------- Footer heart
	const bigHeartGeometry = track(foldedHeartGeometry(0.32));
	const heartPrint = lettering(heartTexture(text.initials));
	heartPrint.texture.repeat.set(1 / 1.14, 1 / 1.1);
	heartPrint.texture.offset.set(0.5, 0.455);
	const footerHeart = new Group();
	footerHeart.position.set(AT.footer, 2.3, 0);
	footerHeart.scale.setScalar(1.75);
	const heartFront = new Mesh(
		bigHeartGeometry,
		track(
			new MeshLambertMaterial({
				map: heartPrint.texture,
				flatShading: true
			})
		)
	);
	const heartBack = new Mesh(bigHeartGeometry, paper('#CF8484', { side: BackSide }));
	heartFront.castShadow = shadows;
	footerHeart.add(heartFront, heartBack);
	scene.add(footerHeart);

	// -------------------------------------------------- Flower instancing
	const petalLocals: { matrix: Matrix4; leaf: boolean; scale: number }[] = [];
	const petalLocal = (angle: number, cup: number, scale: number, leaf = false) => {
		const rotation = new Matrix4()
			.makeRotationY(angle)
			.multiply(new Matrix4().makeRotationX(Math.PI / 2 - cup));
		petalLocals.push({
			matrix: rotation.multiply(new Matrix4().makeScale(scale, scale, scale)),
			leaf,
			scale
		});
	};
	for (let i = 0; i < 6; i++) petalLocal((i / 6) * TAU, 0.42, 1);
	for (let i = 0; i < 5; i++) petalLocal((i / 5) * TAU + 0.4, 1.0, 0.64);
	petalLocal(0.9, 0.05, 1.45, true);
	petalLocal(3.6, 0.1, 1.3, true);
	const petalsPerFlower = petalLocals.length;
	const petals = new InstancedMesh(
		track(petalGeometry()),
		paper('#ffffff', { side: DoubleSide }),
		flowers.length * petalsPerFlower
	);
	const centers = new InstancedMesh(
		track(new IcosahedronGeometry(0.06, 0)),
		paper('#ffffff'),
		flowers.length
	);
	petals.castShadow = shadows;
	centers.castShadow = shadows;
	petals.frustumCulled = false;
	centers.frustumCulled = false;
	const leafColor = new Color(PALETTE.sage);
	flowers.forEach((flower, index) => {
		centers.setColorAt(index, flower.center);
		petalLocals.forEach((local, petalIndex) =>
			petals.setColorAt(index * petalsPerFlower + petalIndex, local.leaf ? leafColor : flower.petal)
		);
	});
	scene.add(petals, centers);
	const flowerWorld = new Matrix4();
	const flowerScale = new Matrix4();
	function placeFlower(index: number) {
		const flower = flowers[index];
		const grow = flower.grow === undefined ? 1 : flower.grow;
		flowerWorld.copy(flower.matrix);
		if (flower.parent) flowerWorld.premultiply(flower.parent.matrixWorld);
		const size = flower.scale * Math.max(0.0001, grow);
		flowerScale.makeScale(size, size, size);
		flowerWorld.multiply(flowerScale);
		centers.setMatrixAt(index, flowerWorld);
		for (let p = 0; p < petalsPerFlower; p++) {
			scratch.multiplyMatrices(flowerWorld, petalLocals[p].matrix);
			petals.setMatrixAt(index * petalsPerFlower + p, scratch);
		}
	}
	scene.updateMatrixWorld(true);
	flowers.forEach((_, index) => placeFlower(index));

	// ------------------------------------------------------------------ State
	const camPos = new Vector3();
	const lookPos = new Vector3();
	const focus = new Vector3();
	const offset = new Vector3();
	const targetCam = new Vector3();
	const targetLook = new Vector3();
	const forward = new Vector3();
	const right = new Vector3();
	const upward = new Vector3();
	const shift = new Vector3();
	const parallax = new Vector2();
	const pointer = new Vector2();
	let fov = POSES.cover.fov;
	let time = 0;
	let stations: DimensiStation[] = [];
	let progress = 0;
	let smoothProgress = 0;
	let mode: 'cover' | 'opening' | 'scroll' = 'cover';
	let opened = false;
	let openP = 0;
	let openStart = 0;
	let openFov = fov;
	let openCurve: CatmullRomCurve3 | undefined;
	const openLook = [new Vector3(), new Vector3(), new Vector3()];
	let openFlash: (() => void) | undefined;
	let openResolve: (() => void) | undefined;
	let crumbsStart = -1;
	let envDragYaw = 0;
	let envDragPitch = 0;
	let orbitYaw = 0;
	let orbitPitch = 0;
	let gallerySlide = 0;
	let galleryVelocity = 0;
	let galleryLevel = 0;
	let galleryLimit = 0;
	let worldPerPixel = 0.01;
	let coupleSpread = 3;
	let eventsPop = reducedMotion ? 1 : 0;
	let storiesPop = reducedMotion ? 1 : 0;
	let giftsPop = reducedMotion ? 1 : 0;
	let lastEventsPop = -1;
	let firstFrame = true;
	let frameSamples = 0;
	let frameTotal = 0;
	let last = performance.now();
	let width = 1;
	let height = 1;

	const pose: Pose = {
		...POSES.cover,
		focus: [...POSES.cover.focus],
		offset: [...POSES.cover.offset]
	};
	function blendPose(): Pose {
		const list: DimensiStation[] =
			mode !== 'scroll' ? ['cover'] : stations.length ? stations : ['quote'];
		const value = Math.min(list.length - 1, Math.max(0, progress));
		const index = Math.floor(value);
		const from = POSES[list[index]];
		const to = POSES[list[Math.min(list.length - 1, index + 1)]];
		const t = smootherstep(value - index);
		for (let axis = 0; axis < 3; axis++) {
			pose.focus[axis] = lerp(from.focus[axis], to.focus[axis], t);
			pose.offset[axis] = lerp(from.offset[axis], to.offset[axis], t);
		}
		pose.side = lerp(from.side, to.side, t);
		pose.lift = lerp(from.lift, to.lift, t);
		pose.fov = lerp(from.fov, to.fov, t);
		pose.narrow = lerp(from.narrow, to.narrow, t);
		return pose;
	}
	function weight(name: DimensiStation) {
		if (mode !== 'scroll') return 0;
		const index = stations.indexOf(name);
		return index < 0 ? 0 : clamp01(1 - Math.abs(smoothProgress - index));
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

	/** Evaluates the envelope at a point of the opening timeline (0 closed, 1 open). */
	function poseEnvelope(p: number, wobble: number) {
		const straighten = smootherstep(p / 0.24);
		const crack = smootherstep((p - 0.12) / 0.08);
		const fold = easeInOutCubic((p - 0.17) / 0.27);
		const rise = easeInOutCubic((p - 0.4) / 0.26);
		const shake = p > 0.12 && p < 0.3 ? Math.sin(p * 160) * 0.012 * (1 - (p - 0.12) / 0.18) : 0;
		envelope.rotation.set(
			lerp(REST_LEAN, OPEN_LEAN, straighten) + envDragPitch,
			lerp(REST_YAW, 0, straighten) + envDragYaw + wobble,
			shake
		);
		envelope.position.y = HOVER * straighten;
		flapPivot.rotation.x = -fold * Math.PI * 1.03;
		flapPivot.position.set(0, halfH, FLAP_Z * (1 - smootherstep((fold - 0.2) / 0.5)));
		card.position.set(0, -0.06 + rise * CARD_RISE, 0.022);
		sealBottom.position.y = halfH - FLAP_H + 0.04 - crack * 0.035;
		sealBottom.rotation.z = crack * 0.09;
		sealTop.position.y = -FLAP_H + 0.04 + crack * 0.025;
		sealTop.rotation.z = -crack * 0.07;
	}

	const raycaster = new Raycaster();
	const ndc = new Vector2();
	function photoAt(clientX: number, clientY: number) {
		if (galleryLevel < 0.45 || !photoMeshes.length) return -1;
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
		if (mode === 'opening') return;
		dragging = true;
		dragDistance = 0;
		lastX = event.clientX;
		lastY = event.clientY;
		galleryVelocity = 0;
	};
	const onPointerMove = (event: PointerEvent) => {
		if (event.pointerType === 'mouse' && !reducedMotion) {
			pointer.set(
				(event.clientX / window.innerWidth) * 2 - 1,
				(event.clientY / window.innerHeight) * 2 - 1
			);
		}
		if (dragging && mode !== 'opening') {
			const dx = event.clientX - lastX;
			const dy = event.clientY - lastY;
			dragDistance += Math.abs(dx) + Math.abs(dy);
			lastX = event.clientX;
			lastY = event.clientY;
			if (mode === 'cover') {
				envDragYaw = Math.max(-0.6, Math.min(0.6, envDragYaw + dx * 0.004));
				envDragPitch = Math.max(-0.22, Math.min(0.22, envDragPitch + dy * 0.002));
			} else if (galleryLevel > 0.5) {
				gallerySlide += dx * worldPerPixel;
				galleryVelocity = dx * worldPerPixel * 60;
			} else {
				orbitYaw = Math.max(-0.5, Math.min(0.5, orbitYaw - dx * 0.003));
				orbitPitch = Math.max(-0.16, Math.min(0.16, orbitPitch + dy * 0.0015));
			}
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

	// Names and initials are drawn again once the display fonts have loaded.
	void loadFonts().then(() => {
		if (disposed) return;
		for (const item of textures) item.redraw();
	});

	const cardWorld = new Vector3();
	const cardNormal = new Vector3();
	const envCenter = new Vector3();
	function startOpening() {
		envDragYaw = 0;
		envDragPitch = 0;
		poseEnvelope(1, 0);
		envelope.updateMatrixWorld(true);
		card.getWorldPosition(cardWorld);
		cardNormal.set(0, 0, 1).applyQuaternion(card.getWorldQuaternion(tmpQuat)).normalize();
		body.getWorldPosition(envCenter);
		poseEnvelope(0, 0);
		envelope.updateMatrixWorld(true);
		const aspect = camera.aspect;
		const fit = (w: number, h: number, degrees: number) => {
			const t = Math.tan((degrees * Math.PI) / 360);
			return Math.max(h / 2 / t, w / 2 / (t * aspect));
		};
		const first = envCenter
			.clone()
			.add(new Vector3(0, 0.22, 1).normalize().multiplyScalar(fit(ENV_W * 1.3, 4.2, 36)));
		const second = cardWorld
			.clone()
			.addScaledVector(cardNormal, fit(CARD_W * 1.3, CARD_H * 2, 34))
			.add(new Vector3(0, 0.15, 0));
		const third = cardWorld
			.clone()
			.addScaledVector(cardNormal, fit(CARD_W * 0.5, CARD_H * 0.6, 30));
		openCurve = new CatmullRomCurve3(
			[camera.position.clone(), first, second, third],
			false,
			'centripetal'
		);
		openLook[0].copy(lookPos);
		openLook[1].copy(envCenter).add(new Vector3(0, 0.5, 0));
		openLook[2].copy(cardWorld).add(new Vector3(0, -0.2, 0));
		openFov = fov;
		openStart = performance.now();
		crumbsStart = -1;
		mode = 'opening';
	}

	function updateOpening(now: number) {
		const p = Math.min(1, (now - openStart) / 1000 / OPEN_SECONDS);
		openP = p;
		const travel =
			p < 0.62
				? (2 / 3) * easeInOutSine(p / 0.62)
				: 2 / 3 + (1 / 3) * Math.min(1, Math.pow((p - 0.62) / 0.3, 2));
		if (openCurve) camera.position.copy(openCurve.getPoint(Math.min(1, travel)));
		if (p < 0.31) lookPos.lerpVectors(openLook[0], openLook[1], easeInOutSine(p / 0.31));
		else lookPos.lerpVectors(openLook[1], openLook[2], easeInOutSine((p - 0.31) / 0.31));
		camera.lookAt(lookPos);
		fov =
			p < 0.62
				? lerp(openFov, 34, smootherstep(p / 0.4))
				: lerp(34, 30, smootherstep((p - 0.62) / 0.3));
		camPos.copy(camera.position);
		if (p >= OPEN_FLASH && openFlash) {
			openFlash();
			openFlash = undefined;
		}
		if (p >= OPEN_LAND) {
			mode = 'scroll';
			opened = true;
			openResolve?.();
			openResolve = undefined;
		}
	}

	const flockCurve = new CatmullRomCurve3(
		(
			[
				[49.5, 2.3, 1.4],
				[53.5, 3.7, -1.3],
				[57.5, 2.5, 1.3],
				[61, 3.9, -1.6],
				[66, 2.8, 0.4],
				[63.5, 1.6, 2.5],
				[59, 3.1, 0],
				[54, 1.6, 2.3]
			] as Triple[]
		).map((point) => new Vector3(...point)),
		true,
		'centripetal'
	);
	const flockPoint = new Vector3();
	const flockAhead = new Vector3();
	const beakLeft = new Vector3();
	const beakRight = new Vector3();
	const beakLocal = new Vector3(0, 0.32, 0.64);
	const craneMatrix = new Matrix4();
	const tangentNow = new Vector3();
	const tangentNext = new Vector3();

	function setCrane(index: number, position: Vector3, aim: Vector3, roll: number, scale: number) {
		dummy.position.copy(position);
		dummy.lookAt(aim);
		dummy.rotateZ(roll);
		dummy.scale.setScalar(scale);
		dummy.updateMatrix();
		cranes.setMatrixAt(index, dummy.matrix);
	}

	function updateCranes(halfWidth: number) {
		// Hanging cranes sway and twist on their threads over the envelope.
		for (let i = 0; i < hangingCount; i++) {
			const [x, y, z, scale] = hanging[i];
			const length = 24 - y;
			const swayX = Math.sin(time * 0.55 + i * 1.9) * 0.012;
			const swayZ = Math.cos(time * 0.43 + i * 1.3) * 0.01;
			flockPoint.set(x + swayX * length, y + Math.sin(time * 0.8 + i) * 0.03, z + swayZ * length);
			const yaw = i * 1.1 + Math.sin(time * 0.22 + i * 2.1) * 0.7 + 0.6;
			flockAhead.set(flockPoint.x + Math.sin(yaw), flockPoint.y, flockPoint.z + Math.cos(yaw));
			setCrane(hangingStart + i, flockPoint, flockAhead, swayX * 3, scale);
			threadPositions.set(
				[flockPoint.x, flockPoint.y + 0.09 * scale, flockPoint.z, x, 24, z],
				i * 6
			);
		}
		threadGeometry.getAttribute('position').needsUpdate = true;

		// Couple: two cranes face each other on plinths, joined by a red thread.
		const wide = camera.aspect > 1.15 && width >= 900;
		const spreadTarget = wide
			? Math.min(6.4, Math.max(2.6, halfWidth * 0.8))
			: Math.min(2.6, Math.max(1.15, halfWidth * 0.66));
		coupleSpread += (spreadTarget - coupleSpread) * (reducedMotion ? 1 : 0.08);
		for (let i = 0; i < 2; i++) {
			const side = i ? 1 : -1;
			const x = AT.couple + side * coupleSpread;
			plinths[i].position.set(x, 0, 0);
			plinths[i].rotation.y = side * 0.3;
			placeCards[i].position.set(x - side * 0.05, 0, 0.85);
			placeCards[i].rotation.y = -side * 0.22;
			flockPoint.set(x, 0.4 + 0.16 * 1.35 + Math.sin(time * 1.1 + i) * 0.015, 0);
			const yaw = -side * (Math.PI / 2 - 0.42) + Math.sin(time * 0.5 + i * 2) * 0.05;
			flockAhead.set(flockPoint.x + Math.sin(yaw), flockPoint.y, flockPoint.z + Math.cos(yaw));
			setCrane(coupleStart + i, flockPoint, flockAhead, 0, 1.35);
			cranes.getMatrixAt(coupleStart + i, craneMatrix);
			(i ? beakRight : beakLeft).copy(beakLocal).applyMatrix4(craneMatrix);
		}
		const span = beakRight.x - beakLeft.x;
		redThread.position.set((beakLeft.x + beakRight.x) / 2, (beakLeft.y + beakRight.y) / 2, 0.15);
		redThread.scale.set(Math.max(0.1, span / 2), 1, 1);
		for (let i = 0; i < threadHearts; i++) {
			const u = -0.6 + i * 0.3;
			const swing = Math.sin(time * 1.2 + i * 1.4) * 0.12;
			dummy.position.set(
				redThread.position.x + (u * span) / 2,
				redThread.position.y - 0.5 * (1 - u * u) - 0.17,
				0.15
			);
			dummy.rotation.set(0, Math.sin(time * 0.7 + i) * 0.5, swing);
			dummy.scale.setScalar(0.26);
			dummy.updateMatrix();
			hearts.setMatrixAt(threadHeartStart + i, dummy.matrix);
		}

		// RSVP & wishes: a flock streams along a looping path.
		for (let i = 0; i < flockCount; i++) {
			const u = (((time * 0.011 + (i / flockCount) * 0.7 + (i % 3) * 0.012) % 1) + 1) % 1;
			flockCurve.getPointAt(u, flockPoint);
			flockCurve.getPointAt((u + 0.01) % 1, flockAhead);
			const lateral = Math.sin(i * 2.3) * 0.5;
			flockPoint.x += Math.cos(i * 1.7) * 0.35;
			flockPoint.y += Math.sin(i * 1.3 + time * 0.6) * 0.18 + Math.sin(i * 3.1) * 0.25;
			flockPoint.z += lateral;
			flockAhead.x += Math.cos(i * 1.7) * 0.35;
			flockAhead.y += Math.sin(i * 1.3 + time * 0.6) * 0.18 + Math.sin(i * 3.1) * 0.25;
			flockAhead.z += lateral;
			flockCurve.getTangentAt(u, tangentNow);
			flockCurve.getTangentAt((u + 0.02) % 1, tangentNext);
			const turn = tangentNext.cross(tangentNow).y;
			setCrane(flockStart + i, flockPoint, flockAhead, turn * 9, 0.48 + (i % 4) * 0.06);
		}

		// Footer: cranes circle the folded heart.
		const center = footerHeart.position;
		for (let i = 0; i < ringCount; i++) {
			const angle = time * 0.38 + (i / ringCount) * TAU;
			const radius = 2.35 + Math.sin(i * 1.9) * 0.2;
			flockPoint.set(
				center.x + Math.cos(angle) * radius,
				center.y + Math.sin(angle * 2 + i) * 0.22 + Math.sin(angle) * 0.6,
				center.z + Math.sin(angle) * radius * 0.8
			);
			flockAhead.set(
				center.x + Math.cos(angle + 0.05) * radius,
				center.y + Math.sin((angle + 0.05) * 2 + i) * 0.22 + Math.sin(angle + 0.05) * 0.6,
				center.z + Math.sin(angle + 0.05) * radius * 0.8
			);
			setCrane(ringStart + i, flockPoint, flockAhead, 0.35, 0.5);
		}
		cranes.instanceMatrix.needsUpdate = true;
	}

	function frame(now: number) {
		const dt = Math.min(0.2, Math.max(0, (now - last) / 1000));
		last = now;
		const motion = reducedMotion ? 0 : 1;
		time += dt * motion;
		craneTime.value = time;
		const ease = (rate: number) => (reducedMotion ? 1 : 1 - Math.exp(-rate * dt));

		if (frameSamples < 150 && mode !== 'opening') {
			frameSamples += 1;
			frameTotal += dt;
			if (frameSamples === 150 && frameTotal / frameSamples > 0.026 && pixelRatio > 1) {
				pixelRatio = 1;
				resize();
			}
		}

		smoothProgress += (progress - smoothProgress) * ease(4);
		const target = blendPose();
		const aspect = camera.aspect;
		const wide = aspect > 1.15 && width >= 900;
		const reachBase = aspect < 1.05 ? Math.min(2.3, 0.98 / aspect) : 1;
		const reach = 1 + (reachBase - 1) * target.narrow;
		if (!dragging) {
			const settle = reducedMotion ? 0 : Math.exp(-dt * 1.8);
			envDragYaw *= settle;
			envDragPitch *= settle;
			orbitYaw *= settle;
			orbitPitch *= settle;
		}
		focus.set(...target.focus);
		offset.set(...target.offset).multiplyScalar(reach);
		offset.applyAxisAngle(UP, orbitYaw);
		targetCam.copy(focus).add(offset);
		targetCam.y += orbitPitch * offset.length();
		forward.subVectors(focus, targetCam).normalize();
		right.crossVectors(forward, UP).normalize();
		upward.crossVectors(right, forward);
		const distance = targetCam.distanceTo(focus);
		const halfHeight = Math.tan((target.fov * Math.PI) / 360) * distance;
		const halfWidth = halfHeight * aspect;
		shift
			.copy(right)
			.multiplyScalar(wide ? -target.side * halfWidth * 0.46 : 0)
			.addScaledVector(upward, -target.lift * halfHeight);
		targetCam.add(shift);
		targetLook.copy(focus).add(shift);
		worldPerPixel = (halfWidth * 2) / width;

		if (mode === 'opening') updateOpening(now);
		else {
			camPos.lerp(targetCam, ease(2));
			lookPos.lerp(targetLook, ease(2.6));
			fov += (target.fov - fov) * ease(1.8);
			const hoverWeight = mode === 'cover' ? 1 : 0.55;
			parallax.x +=
				(pointer.x * 0.45 * hoverWeight + Math.sin(time * 0.21) * 0.1 * motion - parallax.x) *
				ease(2.4);
			parallax.y +=
				(-pointer.y * 0.25 * hoverWeight + Math.cos(time * 0.17) * 0.06 * motion - parallax.y) *
				ease(2.4);
			camera.position
				.copy(camPos)
				.addScaledVector(right, parallax.x)
				.addScaledVector(upward, parallax.y);
			camera.lookAt(lookPos);
		}
		if (Math.abs(camera.fov - fov) > 0.01) {
			camera.fov = fov;
			camera.updateProjectionMatrix();
		}

		// Envelope: resting with a slow breath; opening follows the timeline.
		const envelopeP = mode === 'opening' ? openP : opened ? 1 : 0;
		poseEnvelope(envelopeP, Math.sin(time * 0.5) * 0.02);
		if (opened || mode === 'opening') envelope.position.y += Math.sin(time * 0.9) * 0.04;
		const crackTime = mode === 'opening' && openP >= 0.13;
		if (crackTime && crumbsStart < 0) crumbsStart = now;
		const crumbAge = crumbsStart < 0 ? -1 : (now - crumbsStart) / 1000;
		crumbs.visible = !reducedMotion && crumbAge >= 0 && crumbAge < 1.3;
		if (crumbs.visible) {
			for (let i = 0; i < crumbCount; i++) {
				const v = crumbVelocity[i];
				dummy.position.set(
					v.x * crumbAge * 0.7,
					halfH - FLAP_H + 0.04 + v.y * crumbAge - 2.4 * crumbAge * crumbAge,
					0.15 + v.z * crumbAge * 0.6
				);
				dummy.rotation.set(crumbAge * 7 + i, crumbAge * 5, i);
				dummy.scale.setScalar(Math.max(0.001, 1 - crumbAge / 1.3) * (0.7 + (i % 3) * 0.25));
				dummy.updateMatrix();
				crumbs.setMatrixAt(i, dummy.matrix);
			}
			crumbs.instanceMatrix.needsUpdate = true;
		}

		const coupleDistance =
			Math.hypot(...POSES.couple.offset) *
			(1 + ((aspect < 1.05 ? Math.min(2.3, 0.98 / aspect) : 1) - 1) * POSES.couple.narrow);
		updateCranes(Math.tan((POSES.couple.fov * Math.PI) / 360) * coupleDistance * aspect);

		// Pop-up venue unfolds as the events section arrives.
		const popTarget = (name: DimensiStation) =>
			reducedMotion ? 1 : smootherstep((weight(name) - 0.15) / 0.65);
		eventsPop += (popTarget('events') - eventsPop) * ease(3);
		storiesPop += (popTarget('stories') - storiesPop) * ease(2.4);
		giftsPop += (popTarget('gifts') - giftsPop) * ease(3);
		if (Math.abs(eventsPop - lastEventsPop) > 0.0005) {
			lastEventsPop = eventsPop;
			const page = smootherstep(eventsPop / 0.6);
			backPivot.rotation.x = lerp(Math.PI / 2, -0.12, page);
			const building = smootherstep((eventsPop - 0.18) / 0.55);
			chapelPivot.rotation.x = lerp(Math.PI / 2, 0, building);
			chapelPivot.scale.set(1, 1, lerp(0.05, 1, building));
			const rising = smootherstep((eventsPop - 0.32) / 0.55);
			archPivot.rotation.x = lerp(Math.PI / 2, 0, rising);
			const grow = smootherstep((eventsPop - 0.55) / 0.45);
			stemSpots.forEach(([x, z, h], index) => {
				dummy.position.set(x, 0.05, z);
				dummy.rotation.set(0, 0, 0);
				dummy.scale.set(1, Math.max(0.001, grow * h), 1);
				dummy.updateMatrix();
				stems.setMatrixAt(index, dummy.matrix);
				const flower = flowers[stemFlowerStart + index];
				flower.grow = grow;
				dummy.position.set(x, 0.05 + grow * h, z);
				dummy.rotation.set(0.35, index, 0);
				dummy.scale.setScalar(1);
				dummy.updateMatrix();
				flower.matrix.copy(dummy.matrix);
			});
			stems.instanceMatrix.needsUpdate = true;
			events.updateMatrixWorld(true);
			flowers.forEach((flower, index) => {
				if (flower.parent) placeFlower(index);
			});
			petals.instanceMatrix.needsUpdate = true;
			centers.instanceMatrix.needsUpdate = true;
		}

		// Story path unfolds segment by segment.
		const reveal = 0.1 + 0.9 * storiesPop;
		ribbonGeo.setDrawRange(0, Math.max(6, Math.floor(ribbonSegments * reveal) * 6));
		pennantStops.forEach((stop, index) => {
			const up = smootherstep((reveal - stop) / 0.12);
			const point = storyCurve.getPointAt(stop);
			const tangent = storyCurve.getTangentAt(stop);
			const sideSign = index % 2 ? 1 : -1;
			dummy.position.set(
				point.x - tangent.z * 0.55 * sideSign,
				0,
				point.z + tangent.x * 0.55 * sideSign
			);
			dummy.rotation.set(0, Math.sin(time * 0.8 + index) * 0.15 - 0.4, 0);
			dummy.scale.set(1, Math.max(0.001, up), 1);
			dummy.updateMatrix();
			pennants.setMatrixAt(index, dummy.matrix);
		});
		pennants.instanceMatrix.needsUpdate = true;

		// Clothesline gallery: drag slides it, prints swing on their pegs.
		galleryLevel = weight('gallery');
		if (photoCount) {
			galleryLimit = Math.max(0, (photoCount * spacing - halfWidth * 2 * 0.84) / 2);
			if (!dragging) {
				gallerySlide += galleryVelocity * dt;
				galleryVelocity *= Math.exp(-dt * 3.5);
				const overshoot =
					gallerySlide > galleryLimit
						? galleryLimit - gallerySlide
						: gallerySlide < -galleryLimit
							? -galleryLimit - gallerySlide
							: 0;
				gallerySlide += overshoot * ease(6);
			} else {
				gallerySlide = Math.max(-galleryLimit - 0.8, Math.min(galleryLimit + 0.8, gallerySlide));
			}
			gallery.position.x = AT.gallery + gallerySlide;
			const swingFromSlide = Math.max(-0.25, Math.min(0.25, -galleryVelocity * 0.05));
			holders.forEach((holder, index) => {
				const s = (index - (photoCount - 1) / 2) * spacing;
				holder.position.set(s, stringY(s) + 0.02, 0.02);
				holder.rotation.set(
					Math.sin(time * 0.9 + index * 1.3) * 0.05,
					Math.sin(time * 0.4 + index) * 0.06,
					Math.sin(time * 1.15 + index * 1.7) * 0.035 + swingFromSlide + (index % 2 ? 0.03 : -0.03)
				);
			});
			gallery.updateMatrixWorld(true);
			holders.forEach((holder, index) => {
				scratch.multiplyMatrices(holder.matrixWorld, pegLocal);
				pegs.setMatrixAt(index, scratch);
			});
			pegs.instanceMatrix.needsUpdate = true;
		}

		// Gift box lid lifts and paper hearts drift out.
		lid.position.y = 1 + giftsPop * (0.42 + Math.sin(time * 1.6) * 0.04);
		lid.rotation.set(-giftsPop * 0.12, 0, giftsPop * 0.2);
		for (let i = 0; i < giftHearts; i++) {
			const phase = (time * 0.22 + i / giftHearts) % 1;
			dummy.position.set(
				AT.gifts + Math.sin(i * 2.1) * 0.5 * phase,
				0.95 + phase * 2.3,
				Math.cos(i * 1.7) * 0.4 * phase + 0.1
			);
			dummy.rotation.set(0, time * 0.9 + i, Math.sin(time + i) * 0.25);
			dummy.scale.setScalar(Math.max(0.001, giftsPop * Math.sin(phase * Math.PI) * 0.34));
			dummy.updateMatrix();
			hearts.setMatrixAt(giftHeartStart + i, dummy.matrix);
		}
		hearts.instanceMatrix.needsUpdate = true;

		footerHeart.rotation.set(0, Math.sin(time * 0.45) * 0.4, Math.sin(time * 0.6) * 0.04);
		footerHeart.position.y = 2.3 + Math.sin(time * 0.8) * 0.08;

		// The shadow camera follows whatever the camera is looking at.
		sun.target.position.copy(lookPos);
		sun.position.copy(lookPos).add(SUN_OFFSET);

		renderer.render(scene, camera);
		if (firstFrame) {
			firstFrame = false;
			options.onReady();
		}
	}

	camPos.copy(focus.set(...POSES.cover.focus)).add(new Vector3(...POSES.cover.offset));
	lookPos.copy(focus);
	renderer.setAnimationLoop(frame);

	return {
		setStations(next) {
			stations = next;
			if (mode === 'cover' && next.length) {
				mode = 'scroll';
				opened = true;
			}
		},
		setProgress(value) {
			progress = Number.isFinite(value) ? value : 0;
		},
		open(onFlash) {
			if (reducedMotion || mode !== 'cover') {
				if (mode === 'cover') {
					mode = 'scroll';
					opened = true;
				}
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
			for (const mesh of [
				clouds,
				trees,
				crumbs,
				cranes,
				hearts,
				stems,
				pennants,
				pegs,
				petals,
				centers
			])
				mesh.dispose();
			for (const item of disposables) item.dispose();
			renderer.dispose();
			renderer.forceContextLoss();
		}
	};
}
