import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const jawaBarat: NusantaraRegion = {
	key: 'jawa-barat',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Keraton Cirebon · Jawa Barat',
		greeting: 'Wilujeng Sumping',
		greetingMeaning: 'Selamat datang',
		ceremony: 'Pernikahan Adat Cirebonan',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti Mega Mendung yang meneduhkan, semoga cinta kami membawa kesabaran dan kesejukan bagi semua.',
		titles: {
			couple: { local: 'Sang Penganten', id: 'Mempelai' },
			events: { local: 'Waktu & Panggonan', id: 'Waktu & Tempat' },
			story: { local: 'Lalakon', id: 'Kisah Kami' },
			gallery: { local: 'Gambaran', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Rawuh', id: 'RSVP' },
			wishes: { local: 'Dunga & Pangestu', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Asih', id: 'Hadiah' },
			closing: { local: 'Panutup', id: 'Penutup' }
		},
		closing: 'Kesuwun Sanget',
		closingMeaning: 'Terima kasih banyak'
	}
};
