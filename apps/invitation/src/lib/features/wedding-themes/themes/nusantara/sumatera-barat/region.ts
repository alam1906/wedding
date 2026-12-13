import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const sumateraBarat: NusantaraRegion = {
	key: 'sumatera-barat',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Minangkabau · Sumatera Barat',
		greeting: 'Salamaik Datang',
		greetingMeaning: 'Selamat datang',
		ceremony: 'Baralek Gadang',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Bak songket yang ditenun benang emas, semoga ikatan ini indah dan kokoh selamanya.',
		titles: {
			couple: { local: 'Marapulai & Anak Daro', id: 'Mempelai' },
			events: { local: 'Alek', id: 'Waktu & Tempat' },
			story: { local: 'Kaba Kito', id: 'Kisah Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Kehadiran', id: 'RSVP' },
			wishes: { local: 'Doa jo Pasan', id: 'Ucapan & Doa' },
			gift: { local: 'Tando Kasiah', id: 'Hadiah' },
			closing: { local: 'Panutuik', id: 'Penutup' }
		},
		closing: 'Tarimo Kasih Banyak',
		closingMeaning: 'Terima kasih banyak'
	}
};
