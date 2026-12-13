import type { CeriaTheme } from '../ceria-types.js';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const pop: CeriaTheme = {
	key: 'pop',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Particle },
	copy: {
		label: 'Playful Pop',
		greeting: 'Yeay, Kami Menikah!',
		greetingMeaning: 'Ayo rayakan bersama',
		ceremony: 'Pesta Cinta Paling Manis',
		invitation:
			'Dengan hati yang berbunga-bunga, kami mengundang Bapak/Ibu/Saudara/i untuk ikut merayakan hari paling manis dalam hidup kami. Kehadiran dan doa restu Anda akan membuatnya makin meriah!',
		titles: {
			couple: { local: 'Duo Paling Manis', id: 'Mempelai' },
			events: { local: 'Tandai Kalendermu!', id: 'Waktu & Tempat' },
			story: { local: 'Dari Kenalan Jadi Pasangan', id: 'Kisah Kami' },
			gallery: { local: 'Senyum-Senyum Dulu', id: 'Galeri' },
			rsvp: { local: 'Kamu Datang, Kan?', id: 'RSVP' },
			wishes: { local: 'Kirim Doa & Ucapan', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Sayang', id: 'Hadiah' },
			closing: { local: 'Sampai Jumpa!', id: 'Penutup' }
		},
		closing: 'Terima Kasih Banyak!',
		closingMeaning: 'Sampai bertemu di hari bahagia kami'
	}
};
