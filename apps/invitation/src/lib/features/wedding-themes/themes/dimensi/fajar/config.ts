import type { DimensiConfig } from '../dimensi-types.js';

// "3D Fajar": hot-air balloons rising over a sea of clouds at sunrise.
export const config: DimensiConfig = {
	key: 'fajar',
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
		hint: 'Seret untuk memandang langit',
		titles: {
			couple: { eyebrow: 'Terbang Bersama', title: 'Mempelai' },
			events: { eyebrow: 'Jadwal Penerbangan Cinta', title: 'Waktu & Tempat' },
			stories: { eyebrow: 'Catatan Perjalanan', title: 'Kisah Kami' },
			gallery: { eyebrow: 'Kartu Pos dari Langit', title: 'Galeri' },
			rsvp: { eyebrow: 'Konfirmasi Keberangkatan', title: 'RSVP' },
			wishes: { eyebrow: 'Pesan Terbang', title: 'Ucapan & Doa' },
			gifts: { eyebrow: 'Bekal Perjalanan', title: 'Hadiah Pernikahan' }
		},
		galleryHint: 'Seret untuk menggeser · Ketuk kartu pos untuk memperbesar',
		footerEyebrow: 'Sampai jumpa di hari bahagia'
	},
	loadScene: () => import('./fajar-scene.js')
};
