import type { DimensiConfig } from '../dimensi-types.js';

export const config: DimensiConfig = {
	key: 'samudra',
	cover: 'right',
	sides: {
		quote: 'center',
		couple: 'center',
		events: 'left',
		stories: 'right',
		rsvp: 'left',
		wishes: 'right',
		gifts: 'left',
		footer: 'center'
	},
	copy: {
		eyebrow: 'Undangan Pernikahan',
		hint: 'Seret untuk berenang melihat sekeliling',
		titles: {
			couple: { eyebrow: 'Dua Arus, Satu Samudra', title: 'Mempelai' },
			events: { eyebrow: 'Menyelam ke Hari Bahagia', title: 'Waktu & Tempat' },
			stories: { eyebrow: 'Jejak di Dasar Laut', title: 'Kisah Kami' },
			gallery: { eyebrow: 'Gelembung Kenangan', title: 'Galeri' },
			rsvp: { eyebrow: 'Kirim Kabar', title: 'RSVP' },
			wishes: { eyebrow: 'Pesan dalam Botol', title: 'Ucapan & Doa' },
			gifts: { eyebrow: 'Mutiara Kasih', title: 'Hadiah Pernikahan' }
		},
		galleryHint: 'Seret untuk mendorong gelembung · Ketuk foto untuk memperbesar',
		footerEyebrow: 'Kami yang berbahagia'
	},
	loadScene: () => import('./samudra-scene.js')
};
