/** Cut-paper colours of the Mekar theme (kept in sync with the CSS custom properties on `.mekar-theme`). */
export const MEKAR = {
	cream: '#FFF4E6',
	paper: '#FFFFFF',
	green: '#1F3B2D',
	leaf: '#2F6B47',
	sprout: '#5E9A5F',
	mint: '#D4E6C3',
	coral: '#D9472B',
	coralInk: '#B23A20',
	marigold: '#F2B33D',
	marigoldLight: '#F8CF74',
	blush: '#F6BFB3',
	blushLight: '#FBDCD3',
	fuchsia: '#C02A68',
	rose: '#E36A92'
} as const;

/** Paper grain, rasterised once per tile by the browser (no animated filters). */
export const GRAIN =
	"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .24 -.09'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";
