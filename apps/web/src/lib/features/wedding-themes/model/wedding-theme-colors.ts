import type { WeddingThemeKey } from './wedding-theme.js';

export type WeddingThemeColors = {
	background: string;
	surface: string;
	text: string;
	primary: string;
	accent: string;
};

export const WEDDING_THEME_COLORS = {
	'post-wedding-1': {
		background: '#FFFFFF',
		surface: '#F8F4EF',
		text: '#574433',
		primary: '#8C6C4A',
		accent: '#B29674'
	},
	'wedding-anniversary-1': {
		background: '#FFFFFF',
		surface: '#F3F3F2',
		text: '#424649',
		primary: '#7B868B',
		accent: '#C47770'
	},
	'islamic-1': {
		background: '#FFFFFF',
		surface: '#FFF9EB',
		text: '#574322',
		primary: '#AA741B',
		accent: '#CD9127'
	},
	'islamic-2': {
		background: '#FFFFFF',
		surface: '#F5F9F6',
		text: '#244C39',
		primary: '#2D7751',
		accent: '#B99143'
	},
	'luxury-2': {
		background: '#F2EDDA',
		surface: '#F8F3E5',
		text: '#59402E',
		primary: '#A7522E',
		accent: '#38685C'
	},
	'luxury-1': {
		background: '#FFFFFF',
		surface: '#F8F4EE',
		text: '#282F3D',
		primary: '#926728',
		accent: '#C7A467'
	},
	'wedding-shower-1': {
		background: '#FFFFFF',
		surface: '#F4F0ED',
		text: '#5C514C',
		primary: '#A56548',
		accent: '#CE8461'
	},
	'bachelorette-1': {
		background: '#FFFFFF',
		surface: '#FFF9F5',
		text: '#253D2D',
		primary: '#CE3931',
		accent: '#6F722F'
	},
	'rehearsal-dinner-1': {
		background: '#FFFFFF',
		surface: '#FAF6F2',
		text: '#263B2C',
		primary: '#626954',
		accent: '#929A84'
	},
	'overlay-shadow-1': {
		background: '#E7D7B7',
		surface: '#F6EEDC',
		text: '#424530',
		primary: '#51573B',
		accent: '#826343'
	},
	'overlay-shadow-2': {
		background: '#E9DAB7',
		surface: '#FFFDF7',
		text: '#29241B',
		primary: '#6E4933',
		accent: '#E4C379'
	},
	'overlay-shadow-3': {
		background: '#DEDCD7',
		surface: '#FAF9F5',
		text: '#4E3027',
		primary: '#794E39',
		accent: '#9E664B'
	},
	'sumatera-utara': {
		background: '#F2ECE2',
		surface: '#FBF8F2',
		text: '#141010',
		primary: '#A51F1B',
		accent: '#A51F1B'
	},
	'sulawesi-selatan': {
		background: '#F4E6C9',
		surface: '#FDF6E7',
		text: '#2A1720',
		primary: '#7A1F3D',
		accent: '#D4A94F'
	},
	'sumatera-barat': {
		background: '#F4E9D6',
		surface: '#FBF4E6',
		text: '#1A1311',
		primary: '#9E1B1B',
		accent: '#B5822A'
	},
	jakarta: {
		background: '#FFF2DC',
		surface: '#FFFAF1',
		text: '#2B1A1F',
		primary: '#C8102E',
		accent: '#F2B705'
	},
	'jawa-barat': {
		background: '#F1EEE6',
		surface: '#FBFAF6',
		text: '#15224A',
		primary: '#2F4F9F',
		accent: '#D3A84E'
	},
	'jawa-tengah': {
		background: '#F3E7CF',
		surface: '#FBF4E4',
		text: '#2A1A0E',
		primary: '#8A5A2B',
		accent: '#C9A04E'
	},
	'jawa-timur': {
		background: '#F4E4D2',
		surface: '#FCF3E8',
		text: '#2B150E',
		primary: '#A64B2A',
		accent: '#D9A441'
	},
	bali: {
		background: '#F7EFE2',
		surface: '#FFFAF2',
		text: '#2E1F19',
		primary: '#8E1B1B',
		accent: '#C9A13B'
	},
	sunda: {
		background: '#F6F1E4',
		surface: '#FDFAF1',
		text: '#1F2E22',
		primary: '#4F7A3A',
		accent: '#D8B25A'
	},
	dayak: {
		background: '#F1E8DA',
		surface: '#FBF7F0',
		text: '#1A1412',
		primary: '#B3261E',
		accent: '#E8B41C'
	},
	banjar: {
		background: '#F8EEDD',
		surface: '#FFFAF0',
		text: '#2B1A2A',
		primary: '#6B2D6B',
		accent: '#E2B007'
	},
	'minimalist-1': {
		background: '#EFEDE8',
		surface: '#FFFFFF',
		text: '#1F1F1D',
		primary: '#4A5560',
		accent: '#D8CFC2'
	},
	'minimalist-2': {
		background: '#EFE8DC',
		surface: '#F7F2EA',
		text: '#2B2622',
		primary: '#9C5B3C',
		accent: '#C9BBA5'
	},
	'minimalist-3': {
		background: '#121614',
		surface: '#1A1F1C',
		text: '#ECE7DD',
		primary: '#E8E1D3',
		accent: '#8FA89A'
	},
	'neubrutalism-1': {
		background: '#FFF4D6',
		surface: '#FFFFFF',
		text: '#111111',
		primary: '#3A5BFF',
		accent: '#FFC53D'
	},
	'neubrutalism-2': {
		background: '#C9B8FF',
		surface: '#FFFDF5',
		text: '#111111',
		primary: '#FF5C8A',
		accent: '#2DD4BF'
	},
	'neubrutalism-3': {
		background: '#D4EBFF',
		surface: '#FFFFFF',
		text: '#111111',
		primary: '#FF5A36',
		accent: '#B9F24A'
	},
	'playful-1': {
		background: '#FFF7EE',
		surface: '#FFFFFF',
		text: '#3A2340',
		primary: '#C8306F',
		accent: '#FFE066'
	},
	'playful-2': {
		background: '#FFFBF0',
		surface: '#FFFFFF',
		text: '#26324F',
		primary: '#E8505B',
		accent: '#FFC93C'
	},
	'playful-3': {
		background: '#FBEBD0',
		surface: '#FFF8EC',
		text: '#5A3A22',
		primary: '#E8743B',
		accent: '#F2B33D'
	},
	'3d-design-1': {
		background: '#FBF6EE',
		surface: '#FFFFFF',
		text: '#3B3330',
		primary: '#D98E8E',
		accent: '#A8BFA0'
	},
	'3d-design-2': {
		background: '#06324A',
		surface: '#0E7C86',
		text: '#F5F1EA',
		primary: '#5FD3C8',
		accent: '#FF8A80'
	},
	'3d-design-3': {
		background: '#FFF8F2',
		surface: '#FFFFFF',
		text: '#4A2B45',
		primary: '#FF8C7A',
		accent: '#FFD27A'
	},
	semesta: {
		background: '#05060F',
		surface: '#1A1738',
		text: '#F7F0E6',
		primary: '#F1C879',
		accent: '#F2A7B8'
	},
	nocturne: {
		background: '#101D23',
		surface: '#192A30',
		text: '#F7F0E1',
		primary: '#D9B77B',
		accent: '#8EADAA'
	},
	kinetika: {
		background: '#E7DFD0',
		surface: '#FBF7EE',
		text: '#2B2622',
		primary: '#1F3B33',
		accent: '#9E2F2A'
	},
	anomali: {
		background: '#F7F4EE',
		surface: '#FFFDF8',
		text: '#233B32',
		primary: '#365446',
		accent: '#A2875E'
	},
	selaras: {
		background: '#F5EFE6',
		surface: '#FFFCF7',
		text: '#39282A',
		primary: '#562F38',
		accent: '#B18565'
	},
	pramesti: {
		background: '#FFF8E6',
		surface: '#FFFAEE',
		text: '#332719',
		primary: '#D4AF37',
		accent: '#F3D778'
	},
	seruni: {
		background: '#FBF6EE',
		surface: '#F7EFE2',
		text: '#3F2F38',
		primary: '#B69ACB',
		accent: '#E6A3A0'
	},
	arsir: {
		background: '#EAE6DC',
		surface: '#111214',
		text: '#1B1C1E',
		primary: '#E0B329',
		accent: '#A33F1D'
	},
	kusuma: {
		background: '#F3E9DF',
		surface: '#F7F7EC',
		text: '#2B3527',
		primary: '#5D7C4E',
		accent: '#ECB7BE'
	},
	aurelia: {
		background: '#F1E3BE',
		surface: '#FBEBCD',
		text: '#3B2F22',
		primary: '#A57935',
		accent: '#C99D99'
	},
	arunika: {
		background: '#FDFBF7',
		surface: '#F4EBE1',
		text: '#4A3F35',
		primary: '#907358',
		accent: '#BAC1A6'
	},
	zamrud: {
		background: '#07140F',
		surface: '#0E2118',
		text: '#F4ECD8',
		primary: '#D2B257',
		accent: '#2F7158'
	},
	cendana: {
		background: '#FBF6EC',
		surface: '#FFFFFF',
		text: '#4A3B2C',
		primary: '#B95F40',
		accent: '#87986C'
	},
	lentera: {
		background: '#F1E6C8',
		surface: '#F5EACB',
		text: '#3B2F1C',
		primary: '#96732C',
		accent: '#243D2C'
	},
	safira: {
		background: '#EDF0F6',
		surface: '#FFFFFF',
		text: '#203B5E',
		primary: '#A18244',
		accent: '#CAD3E2'
	},
	renjana: {
		background: '#E0E7E8',
		surface: '#F3F0E7',
		text: '#304B58',
		primary: '#557C8E',
		accent: '#CCDADF'
	},
	monokrom: {
		background: '#000000',
		surface: '#171717',
		text: '#F4F4F4',
		primary: '#D4D4D8',
		accent: '#77777D'
	},
	swarna: {
		background: '#090909',
		surface: '#131313',
		text: '#F3EDE0',
		primary: '#C0A574',
		accent: '#82745E'
	},
	sonata: {
		background: '#0D0D0B',
		surface: '#211F16',
		text: '#F4EFE2',
		primary: '#FF591C',
		accent: '#D1AE56'
	},
	sakura: {
		background: '#FCF4F7',
		surface: '#FFFFFF',
		text: '#51495D',
		primary: '#A73D60',
		accent: '#D788A1'
	},
	lazuardi: {
		background: '#EAF0FB',
		surface: '#FFFFFF',
		text: '#203781',
		primary: '#294495',
		accent: '#F9E8A4'
	},
	melati: {
		background: '#FFFDF9',
		surface: '#FFFFFF',
		text: '#534738',
		primary: '#926B40',
		accent: '#BCA47C'
	},
	eukaliptus: {
		background: '#FBFDFF',
		surface: '#FFFFFF',
		text: '#233C61',
		primary: '#2B4A78',
		accent: '#C6AB75'
	},
	jingga: {
		background: '#FFFDFB',
		surface: '#FFFFFF',
		text: '#4B3428',
		primary: '#A74929',
		accent: '#F39463'
	},
	peony: {
		background: '#FFFAFB',
		surface: '#FFFFFF',
		text: '#68324A',
		primary: '#793D59',
		accent: '#F2CA83'
	},
	gardenia: {
		background: '#FFFEFA',
		surface: '#FFFFFF',
		text: '#4C483C',
		primary: '#98694D',
		accent: '#D5A27F'
	},
	'elegan-1': {
		background: '#F5EFE6',
		surface: '#FBF8F2',
		text: '#3A2F2A',
		primary: '#A8875A',
		accent: '#D8B7AE'
	},
	'elegan-2': {
		background: '#F4EEEC',
		surface: '#FFFDFB',
		text: '#3D2B33',
		primary: '#7E5A6B',
		accent: '#D9C7C2'
	},
	'elegan-3': {
		background: '#F6F7F9',
		surface: '#FFFFFF',
		text: '#1C2A4A',
		primary: '#1F3F8C',
		accent: '#C9A96A'
	},
	'islami-1': {
		background: '#F4F1EA',
		surface: '#FBF9F4',
		text: '#2F3A33',
		primary: '#5F7A63',
		accent: '#C9A27A'
	},
	'islami-2': {
		background: '#F3EBDD',
		surface: '#FBF6EC',
		text: '#1E2E2A',
		primary: '#0F5C4D',
		accent: '#B5573A'
	},
	'islami-3': {
		background: '#0E1430',
		surface: '#172046',
		text: '#EDE6D3',
		primary: '#D4B06A',
		accent: '#8FA3D9'
	},
	'floral-1': {
		background: '#F3EEE3',
		surface: '#FBF8F1',
		text: '#33302A',
		primary: '#7A5C3E',
		accent: '#B46A55'
	},
	'floral-2': {
		background: '#FFF4E6',
		surface: '#FFFFFF',
		text: '#1F3B2D',
		primary: '#D9472B',
		accent: '#F2B33D'
	},
	'floral-3': {
		background: '#14110F',
		surface: '#1E1915',
		text: '#EFE6D8',
		primary: '#C9A35B',
		accent: '#9C2F3B'
	},
	'luxury-3': {
		background: '#0D0D0D',
		surface: '#171614',
		text: '#F1E9D6',
		primary: '#C9A24A',
		accent: '#2E5E55'
	},
	'luxury-4': {
		background: '#2A0E18',
		surface: '#3A1522',
		text: '#F6EDE4',
		primary: '#E3C79A',
		accent: '#BFD7E0'
	},
	'luxury-5': {
		background: '#F2F0EC',
		surface: '#FFFFFF',
		text: '#1C1C1C',
		primary: '#A98B5D',
		accent: '#3A3A3A'
	},
	'kreatif-1': {
		background: '#EEF1F7',
		surface: '#FFFFFF',
		text: '#1C2333',
		primary: '#5B5BD6',
		accent: '#FF8A65'
	},
	'kreatif-2': {
		background: '#F1E8D4',
		surface: '#FAF4E6',
		text: '#2B3A40',
		primary: '#2F6F7E',
		accent: '#D9583B'
	},
	'kreatif-3': {
		background: '#123C6B',
		surface: '#174A82',
		text: '#EAF2FF',
		primary: '#9CCBFF',
		accent: '#FFC857'
	},
	aster: {
		background: '#FCFAF5',
		surface: '#FFFFFF',
		text: '#63462F',
		primary: '#8D603B',
		accent: '#DCC17D'
	}
} as const satisfies Record<WeddingThemeKey, WeddingThemeColors>;
