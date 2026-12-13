// Numeric references: https://pixelmemori.id/preview.php?template=template{reference}
// Other providers use an explicit URL so their template numbers are not conflated.
// Shared data behavior, distinct compositions and styles in each theme directory.
import type { OccasionVariant } from '../occasions/occasion-types.js';

export type EditionProfile = {
	reference: number | string;
	cover: 'arch' | 'gate' | 'cinematic' | 'photo' | 'album' | 'polaroid' | 'illustration';
	hero: 'none' | 'landscape' | 'arch' | 'record' | 'editorial';
	story: 'cards' | 'medallions' | 'timeline' | 'scrapbook' | 'timeline-cards';
	quotePhoto?: boolean;
	particles?: boolean;
	calendar?: boolean;
	narrow?: boolean;
	concept?: boolean;
	coverIllustration?: string;
	decoration?: 'petals' | 'lights';
	overlayShadow?: 1 | 2 | 3;
	occasion?: OccasionVariant;
	floral?: {
		frame: 'arch' | 'hexagon' | 'corners' | 'garland' | 'facets' | 'rustic';
		ornament: string;
		countdownAtEvents?: boolean;
	};
};
export const EDITION_PROFILES = {
	'post-wedding-1': {
		reference: 'https://demo.invee.net/?template=post-wedding-1&ui=true&cover=image',
		cover: 'photo',
		hero: 'editorial',
		story: 'scrapbook',
		occasion: 'post-wedding-1'
	},
	'wedding-anniversary-1': {
		reference: 'https://demo.invee.net/?template=wedding-anniversary-1&ui=true&cover=image',
		cover: 'photo',
		hero: 'editorial',
		story: 'cards',
		occasion: 'wedding-anniversary-1'
	},
	'islamic-1': {
		reference: 'https://demo.invee.net/?template=islamic-1&ui=true&cover=image',
		cover: 'photo',
		hero: 'editorial',
		story: 'cards',
		occasion: 'islamic-1'
	},
	'islamic-2': {
		reference: 'https://demo.invee.net/?template=islamic-2&ui=true&cover=image',
		cover: 'photo',
		hero: 'editorial',
		story: 'cards',
		occasion: 'islamic-2'
	},
	'luxury-2': {
		reference: 'https://demo.invee.net/?template=luxury-2',
		cover: 'photo',
		hero: 'editorial',
		story: 'scrapbook',
		occasion: 'luxury-2'
	},
	'luxury-1': {
		reference: 'https://demo.invee.net/?template=luxury-1',
		cover: 'photo',
		hero: 'editorial',
		story: 'scrapbook',
		occasion: 'luxury-1'
	},
	'wedding-shower-1': {
		reference: 'https://demo.invee.net/?template=wedding-shower-1',
		cover: 'photo',
		hero: 'editorial',
		story: 'cards',
		occasion: 'wedding-shower-1'
	},
	'bachelorette-1': {
		reference: 'https://demo.invee.net/?template=bachelorette-1',
		cover: 'photo',
		hero: 'editorial',
		story: 'cards',
		occasion: 'bachelorette-1'
	},
	'rehearsal-dinner-1': {
		reference: 'https://demo.invee.net/?template=rehearsal-dinner-1',
		cover: 'photo',
		hero: 'editorial',
		story: 'scrapbook',
		occasion: 'rehearsal-dinner-1'
	},
	'overlay-shadow-1': {
		reference: 'https://demo.invee.net/?template=overlay-shadow-1',
		cover: 'photo',
		hero: 'editorial',
		story: 'cards',
		overlayShadow: 1
	},
	'overlay-shadow-2': {
		reference: 'https://demo.invee.net/?template=overlay-shadow-2',
		cover: 'polaroid',
		hero: 'editorial',
		story: 'scrapbook',
		overlayShadow: 2
	},
	'overlay-shadow-3': {
		reference: 'https://demo.invee.net/?template=overlay-shadow-3',
		cover: 'illustration',
		hero: 'editorial',
		story: 'cards',
		overlayShadow: 3
	},
	arunika: { reference: 8, cover: 'arch', hero: 'none', story: 'cards', quotePhoto: true },
	zamrud: { reference: 9, cover: 'arch', hero: 'landscape', story: 'medallions', particles: true },
	cendana: { reference: 7, cover: 'gate', hero: 'none', story: 'timeline' },
	lentera: {
		reference: 11,
		cover: 'cinematic',
		hero: 'landscape',
		story: 'scrapbook',
		particles: true
	},
	safira: { reference: 12, cover: 'arch', hero: 'none', story: 'timeline', calendar: true },
	renjana: { reference: 13, cover: 'photo', hero: 'arch', story: 'timeline-cards', narrow: true },
	monokrom: { reference: 14, cover: 'photo', hero: 'arch', story: 'timeline-cards', narrow: true },
	swarna: { reference: 15, cover: 'photo', hero: 'arch', story: 'timeline-cards', narrow: true },
	sonata: {
		reference: 16,
		cover: 'album',
		hero: 'record',
		story: 'timeline',
		narrow: true,
		concept: true
	},
	sakura: {
		reference: 28,
		cover: 'arch',
		hero: 'none',
		story: 'cards',
		decoration: 'petals'
	},
	lazuardi: {
		reference: 29,
		cover: 'illustration',
		coverIllustration: '/images/themes/lazuardi/garden.webp',
		hero: 'none',
		story: 'timeline',
		decoration: 'lights'
	},
	melati: {
		reference: 'https://demo.invee.net/?template=floral-1&ui=true&cover=image',
		cover: 'photo',
		hero: 'landscape',
		story: 'cards',
		floral: { frame: 'arch', ornament: '/images/themes/floral/melati.webp' }
	},
	eukaliptus: {
		reference: 'https://demo.invee.net/?template=floral-2&ui=true&cover=image',
		cover: 'photo',
		hero: 'landscape',
		story: 'timeline-cards',
		floral: { frame: 'hexagon', ornament: '/images/themes/floral/eukaliptus.webp' }
	},
	jingga: {
		reference: 'https://demo.invee.net/?template=floral-3&ui=true&cover=image',
		cover: 'photo',
		hero: 'landscape',
		story: 'medallions',
		floral: { frame: 'corners', ornament: '/images/themes/floral/jingga.webp' }
	},
	peony: {
		reference: 'https://demo.invee.net/?template=floral-4&ui=true&cover=image',
		cover: 'photo',
		hero: 'landscape',
		story: 'timeline',
		floral: { frame: 'garland', ornament: '/images/themes/floral/peony.webp' }
	},
	gardenia: {
		reference: 'https://demo.invee.net/?template=floral-5&ui=true&cover=image',
		cover: 'photo',
		hero: 'landscape',
		story: 'scrapbook',
		floral: {
			frame: 'facets',
			ornament: '/images/themes/floral/gardenia.webp',
			countdownAtEvents: true
		}
	},
	aster: {
		reference: 'https://demo.invee.net/?template=floral-6&ui=true&cover=image',
		cover: 'photo',
		hero: 'landscape',
		story: 'timeline-cards',
		floral: {
			frame: 'rustic',
			ornament: '/images/themes/floral/aster.webp',
			countdownAtEvents: true
		}
	}
} satisfies Record<string, EditionProfile>;
export type EditionKey = keyof typeof EDITION_PROFILES;
