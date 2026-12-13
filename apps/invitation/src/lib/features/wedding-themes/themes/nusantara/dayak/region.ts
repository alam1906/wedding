import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const dayak: NusantaraRegion = {
	key: 'dayak',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Dayak · Kalimantan',
		greeting: "Adil Ka' Talino",
		greetingMeaning: 'Adil kepada sesama — salam persaudaraan Dayak',
		ceremony: 'Pernikahan Adat Dayak',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti Batang Garing, pohon kehidupan yang menaungi, semoga rumah tangga kami tumbuh kokoh dan memberi keteduhan.',
		titles: {
			couple: { local: 'Satu Betang', id: 'Mempelai' },
			events: { local: 'Hari Bahagia', id: 'Waktu & Tempat' },
			story: { local: 'Jejak Langkah', id: 'Kisah Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Kehadiran', id: 'RSVP' },
			wishes: { local: 'Doa & Restu', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Kasih', id: 'Hadiah' },
			closing: { local: 'Penutup', id: 'Terima Kasih' }
		},
		closing: 'Arus! Arus! Arus!',
		closingMeaning: 'Semoga demikian adanya'
	}
};
