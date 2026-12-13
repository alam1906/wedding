import type { DimensiConfig } from '../dimensi-types.js';

export const config: DimensiConfig = {
	key: 'origami',
	// The paper envelope rests on the right; the cover copy takes the left column.
	cover: 'left',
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
		hint: 'Seret untuk melihat sekeliling',
		titles: {
			couple: { eyebrow: 'Dua Lipatan, Satu Bentuk', title: 'Mempelai' },
			events: { eyebrow: 'Catat Tanggalnya', title: 'Waktu & Tempat' },
			stories: { eyebrow: 'Lembar demi Lembar', title: 'Kisah Kami' },
			gallery: { eyebrow: 'Tali Kenangan', title: 'Galeri' },
			rsvp: { eyebrow: 'Balas Undangan', title: 'RSVP' },
			wishes: { eyebrow: 'Pesan di Atas Kertas', title: 'Ucapan & Doa' },
			gifts: { eyebrow: 'Tanda Kasih', title: 'Hadiah Pernikahan' }
		},
		galleryHint: 'Seret untuk menggeser · Ketuk foto untuk memperbesar',
		footerEyebrow: 'Dengan cinta, kami yang berbahagia'
	},
	loadScene: () => import('./origami-scene.js')
};
