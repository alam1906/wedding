import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const banjar: NusantaraRegion = {
	key: 'banjar',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Banjar · Kalimantan Selatan',
		greeting: 'Salamat Datang',
		greetingMeaning: 'Selamat datang',
		ceremony: 'Bakawinan',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti jukung yang beriringan di sungai, semoga kami selalu seiring mengayuh bahtera kehidupan.',
		titles: {
			couple: { local: 'Pangantin', id: 'Mempelai' },
			events: { local: 'Wayah & Wadah', id: 'Waktu & Tempat' },
			story: { local: 'Kisah Kami', id: 'Perjalanan Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Datang', id: 'RSVP' },
			wishes: { local: 'Doa & Ucapan', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Kasih', id: 'Hadiah' },
			closing: { local: 'Penutup', id: 'Penutup' }
		},
		closing: 'Tarima Kasih Banar',
		closingMeaning: 'Terima kasih banyak'
	}
};
