import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const sunda: NusantaraRegion = {
	key: 'sunda',
	particles: 10,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Sunda Priangan · Jawa Barat',
		greeting: 'Sampurasun',
		greetingMeaning: 'Salam hormat — dijawab "Rampes"',
		ceremony: 'Rendengan',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Silih asah, silih asih, silih asuh — semoga rumah tangga kami saling menajamkan, saling mengasihi, dan saling membimbing.',
		titles: {
			couple: { local: 'Panganten', id: 'Mempelai' },
			events: { local: 'Waktos & Tempat', id: 'Waktu & Tempat' },
			story: { local: 'Lalakon Urang', id: 'Kisah Kami' },
			gallery: { local: 'Pangeling-ngeling', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Sumping', id: 'RSVP' },
			wishes: { local: "Du'a & Pangjurung", id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Asih', id: 'Hadiah' },
			closing: { local: 'Panutup', id: 'Penutup' }
		},
		closing: 'Hatur Nuhun Kasumpinganana',
		closingMeaning: 'Terima kasih atas kehadirannya'
	}
};
