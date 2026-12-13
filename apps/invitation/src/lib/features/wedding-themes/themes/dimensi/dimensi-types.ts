// Contract between the shared 3D invitation shell and each theme's three.js scene.
// Kept free of three.js imports so the shell can render before WebGL code loads.

export const DIMENSI_STATIONS = [
	'cover',
	'quote',
	'couple',
	'events',
	'stories',
	'gallery',
	'rsvp',
	'wishes',
	'gifts',
	'footer'
] as const;

export type DimensiStation = (typeof DIMENSI_STATIONS)[number];

export function isDimensiStation(value: string | undefined): value is DimensiStation {
	return DIMENSI_STATIONS.includes(value as DimensiStation);
}

export type DimensiSceneOptions = {
	canvas: HTMLCanvasElement;
	/** Gallery photo URLs (may be cross-origin; textures must fail gracefully). */
	photos: string[];
	/** For drawing names into textures (letters, banners, ribbons...). */
	text: { groom: string; bride: string; date: string; initials: string };
	reducedMotion: boolean;
	onPhotoSelect: (index: number) => void;
	/** Call once after the first frame has rendered. */
	onReady: () => void;
	onContextLost: () => void;
};

export type DimensiScene = {
	/** Ordered list of sections present on the page (cover is implied before opening). */
	setStations: (stations: DimensiStation[]) => void;
	/** Continuous index into the stations list, e.g. 2.4 = 40% from station 2 to 3. */
	setProgress: (value: number) => void;
	/** Cinematic opening; call onFlash at the visual climax, resolve when content may appear. */
	open: (onFlash: () => void) => Promise<void>;
	destroy: () => void;
};

export type DimensiSceneModule = {
	createScene: (options: DimensiSceneOptions) => DimensiScene;
};

export type DimensiTitle = { eyebrow: string; title: string };

export type DimensiSide = 'left' | 'right' | 'center';

export type DimensiConfig = {
	/** Theme key, also used as data-d3 attribute for scoped CSS. */
	key: string;
	copy: {
		/** Small line above the names on the cover. */
		eyebrow: string;
		/** Interaction hint on the cover (e.g. "Seret untuk memutar"). */
		hint: string;
		titles: Record<
			'couple' | 'events' | 'stories' | 'gallery' | 'rsvp' | 'wishes' | 'gifts',
			DimensiTitle
		>;
		galleryHint: string;
		footerEyebrow: string;
	};
	/** Cover text placement on wide screens. */
	cover: 'left' | 'right' | 'center';
	/** Wide-screen column placement per section so the 3D subject has room. */
	sides: Partial<Record<DimensiStation, DimensiSide>>;
	loadScene: () => Promise<DimensiSceneModule>;
};
