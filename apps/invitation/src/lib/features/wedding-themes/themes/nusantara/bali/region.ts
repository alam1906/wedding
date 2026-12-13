import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const bali: NusantaraRegion = {
	key: 'bali',
	particles: 10,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Bali',
		greeting: 'Rahajeng Rauh',
		greetingMeaning: 'Selamat datang',
		ceremony: 'Pawiwahan',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti penjor yang melengkung penuh syukur, kami bersukacita menyambut hari bahagia ini bersama Anda.',
		titles: {
			couple: { local: 'Sane Mapawiwahan', id: 'Mempelai' },
			events: { local: 'Galah & Genah', id: 'Waktu & Tempat' },
			story: { local: 'Satua Tresna', id: 'Kisah Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Rauh', id: 'RSVP' },
			wishes: { local: 'Pangapti', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Tresna', id: 'Hadiah' },
			closing: { local: 'Suksma', id: 'Penutup' }
		},
		closing: 'Matur Suksma',
		closingMeaning: 'Terima kasih'
	}
};
