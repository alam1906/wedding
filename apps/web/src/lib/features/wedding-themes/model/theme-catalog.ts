import { WEDDING_THEME_KEYS, type WeddingThemeKey } from './wedding-theme.js';

export const THEME_CATEGORIES = [
	{ key: 'all', label: 'Semua' },
	{ key: 'elegan', label: 'Elegan' },
	{ key: 'luxury', label: 'Luxury' },
	{ key: 'floral', label: 'Floral' },
	{ key: 'minimalist', label: 'Minimalist' },
	{ key: 'neubrutalism', label: 'Neobrutalism' },
	{ key: 'playful', label: 'Playful' },
	{ key: 'kreatif', label: 'Kreatif' },
	{ key: '3d', label: '3D' },
	{ key: 'islami', label: 'Islami' },
	{ key: 'adat', label: 'Adat' },
	{ key: 'other', label: 'Lainnya' }
] as const;

export type ThemeCategory = (typeof THEME_CATEGORIES)[number]['key'];

type ThemeMetadata = {
	name: string;
	category: Exclude<ThemeCategory, 'all'>;
};

// Exhaustive by theme key, so new themes cannot silently disappear from the catalog.
const metadata = {
	'post-wedding-1': { name: 'Post Wedding 1', category: 'other' },
	'wedding-anniversary-1': { name: 'Wedding Anniversary 1', category: 'other' },
	'islamic-1': { name: 'Islamic 1', category: 'islami' },
	'islamic-2': { name: 'Islamic 2', category: 'islami' },
	'luxury-2': { name: 'Luxury 2', category: 'luxury' },
	'luxury-1': { name: 'Luxury 1', category: 'luxury' },
	'wedding-shower-1': { name: 'Wedding Shower 1', category: 'other' },
	'bachelorette-1': { name: 'Bachelorette 1', category: 'other' },
	'rehearsal-dinner-1': { name: 'Rehearsal Dinner 1', category: 'other' },
	'overlay-shadow-1': { name: 'Overlay Shadow 1', category: 'other' },
	'overlay-shadow-2': { name: 'Overlay Shadow 2', category: 'other' },
	'overlay-shadow-3': { name: 'Overlay Shadow 3', category: 'other' },
	'sumatera-utara': { name: 'Sumatera Utara', category: 'adat' },
	'sulawesi-selatan': { name: 'Sulawesi Selatan', category: 'adat' },
	'sumatera-barat': { name: 'Sumatera Barat', category: 'adat' },
	jakarta: { name: 'Jakarta', category: 'adat' },
	'jawa-barat': { name: 'Jawa Barat', category: 'adat' },
	'jawa-tengah': { name: 'Jawa Tengah', category: 'adat' },
	'jawa-timur': { name: 'Jawa Timur', category: 'adat' },
	bali: { name: 'Bali', category: 'adat' },
	sunda: { name: 'Sunda', category: 'adat' },
	dayak: { name: 'Dayak', category: 'adat' },
	banjar: { name: 'Banjar', category: 'adat' },
	'minimalist-1': { name: 'Minimalist Galeri', category: 'minimalist' },
	'minimalist-2': { name: 'Minimalist Ma', category: 'minimalist' },
	'minimalist-3': { name: 'Minimalist Garis', category: 'minimalist' },
	'neubrutalism-1': { name: 'Neobrutalism Bento', category: 'neubrutalism' },
	'neubrutalism-2': { name: 'Neobrutalism Desktop', category: 'neubrutalism' },
	'neubrutalism-3': { name: 'Neobrutalism Poster', category: 'neubrutalism' },
	'playful-1': { name: 'Playful Pop', category: 'playful' },
	'playful-2': { name: 'Playful Doodle', category: 'playful' },
	'playful-3': { name: 'Playful Groovy', category: 'playful' },
	'3d-design-1': { name: '3D Origami', category: '3d' },
	'3d-design-2': { name: '3D Samudra', category: '3d' },
	'3d-design-3': { name: '3D Fajar', category: '3d' },
	semesta: { name: 'Semesta 3D', category: '3d' },
	nocturne: { name: 'Nocturne', category: 'other' },
	kinetika: { name: 'Buku Kita', category: 'other' },
	anomali: { name: 'Anomali', category: 'other' },
	selaras: { name: 'Selaras', category: 'other' },
	pramesti: { name: 'Pramesti', category: 'other' },
	seruni: { name: 'Seruni', category: 'other' },
	arsir: { name: 'Arsir', category: 'other' },
	kusuma: { name: 'Kusuma', category: 'other' },
	aurelia: { name: 'Aurelia', category: 'other' },
	arunika: { name: 'Arunika', category: 'other' },
	zamrud: { name: 'Zamrud', category: 'other' },
	cendana: { name: 'Cendana', category: 'other' },
	lentera: { name: 'Lentera', category: 'other' },
	safira: { name: 'Safira', category: 'other' },
	renjana: { name: 'Renjana', category: 'other' },
	monokrom: { name: 'Monokrom', category: 'other' },
	swarna: { name: 'Swarna', category: 'other' },
	sonata: { name: 'Sonata', category: 'other' },
	sakura: { name: 'Sakura', category: 'other' },
	lazuardi: { name: 'Lazuardi', category: 'other' },
	melati: { name: 'Floral Melati', category: 'floral' },
	eukaliptus: { name: 'Floral Eukaliptus', category: 'floral' },
	jingga: { name: 'Floral Jingga', category: 'floral' },
	peony: { name: 'Floral Peony', category: 'floral' },
	gardenia: { name: 'Floral Gardenia', category: 'floral' },
	aster: { name: 'Floral Aster', category: 'floral' },
	'elegan-1': { name: 'Elegan Anggun', category: 'elegan' },
	'elegan-2': { name: 'Elegan Sutra', category: 'elegan' },
	'elegan-3': { name: 'Elegan Porselen', category: 'elegan' },
	'islami-1': { name: 'Islami Sakinah', category: 'islami' },
	'islami-2': { name: 'Islami Andalusia', category: 'islami' },
	'islami-3': { name: 'Islami Hilal', category: 'islami' },
	'floral-1': { name: 'Floral Herbarium', category: 'floral' },
	'floral-2': { name: 'Floral Mekar', category: 'floral' },
	'floral-3': { name: 'Floral Noir', category: 'floral' },
	'luxury-3': { name: 'Luxury Deco', category: 'luxury' },
	'luxury-4': { name: 'Luxury Permata', category: 'luxury' },
	'luxury-5': { name: 'Luxury Marmer', category: 'luxury' },
	'kreatif-1': { name: 'Kreatif Obrolan', category: 'kreatif' },
	'kreatif-2': { name: 'Kreatif Peta', category: 'kreatif' },
	'kreatif-3': { name: 'Kreatif Cetak Biru', category: 'kreatif' }
} as const satisfies Record<WeddingThemeKey, ThemeMetadata>;

export const WEDDING_THEME_CATALOG = WEDDING_THEME_KEYS.map((key) => ({
	key,
	...metadata[key],
	thumbnail: `/images/theme-previews/${key}.webp`
}));

export type ThemeCatalogItem = (typeof WEDDING_THEME_CATALOG)[number];
