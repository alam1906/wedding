import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const jawaTengah: NusantaraRegion = {
	key: 'jawa-tengah',
	particles: 14,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Keraton Jawa · Jawa Tengah',
		greeting: 'Sugeng Rawuh',
		greetingMeaning: 'Selamat datang',
		ceremony: 'Pahargyan Pawiwahan',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti truntum yang terus bersemi, semoga cinta kami tumbuh tanpa henti.',
		titles: {
			couple: { local: 'Sang Temanten', id: 'Mempelai' },
			events: { local: 'Titi Wanci', id: 'Waktu & Tempat' },
			story: { local: 'Lelampahan', id: 'Kisah Kami' },
			gallery: { local: 'Pangeling-eling', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Rawuh', id: 'RSVP' },
			wishes: { local: 'Donga Pangestu', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Katresnan', id: 'Hadiah' },
			closing: { local: 'Panutup', id: 'Penutup' }
		},
		closing: 'Matur Sembah Nuwun',
		closingMeaning: 'Terima kasih yang setulus-tulusnya'
	}
};
