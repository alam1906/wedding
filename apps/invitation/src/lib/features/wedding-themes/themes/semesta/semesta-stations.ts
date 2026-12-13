// Kept free of three.js so the theme markup can use it without loading WebGL code.
export const SEMESTA_STATIONS = [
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

export type SemestaStation = (typeof SEMESTA_STATIONS)[number];

export function isSemestaStation(value: string | undefined): value is SemestaStation {
	return SEMESTA_STATIONS.includes(value as SemestaStation);
}
