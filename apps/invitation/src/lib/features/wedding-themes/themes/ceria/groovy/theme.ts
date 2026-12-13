import type { CeriaTheme } from '../ceria-types.js';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const groovy: CeriaTheme = {
	key: 'groovy',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Particle },
	copy: {
		label: 'Playful Groovy',
		greeting: 'Asyik, Kami Menikah!',
		greetingMeaning: 'Mari bergoyang bersama',
		ceremony: 'Pesta Cinta Bergaya Retro',
		invitation:
			'Seperti lagu favorit yang selalu diputar ulang, cinta kami akhirnya menemukan nadanya. Kami mengundang Bapak/Ibu/Saudara/i untuk hadir, berbahagia, dan berdansa bersama kami.',
		titles: {
			couple: { local: 'Duet Sepanjang Masa', id: 'Mempelai' },
			events: { local: 'Catat Jadwal Pestanya', id: 'Waktu & Tempat' },
			story: { local: 'Lagu Perjalanan Kami', id: 'Kisah Kami' },
			gallery: { local: 'Album Kenangan', id: 'Galeri' },
			rsvp: { local: 'Ikut Bergoyang?', id: 'RSVP' },
			wishes: { local: 'Titip Pesan Manis', id: 'Ucapan & Doa' },
			gift: { local: 'Kado Penuh Cinta', id: 'Hadiah' },
			closing: { local: 'Lagu Penutup', id: 'Penutup' }
		},
		closing: 'Terima Kasih, Sampai Jumpa!',
		closingMeaning: 'Tetap bersinar dan penuh cinta'
	}
};
