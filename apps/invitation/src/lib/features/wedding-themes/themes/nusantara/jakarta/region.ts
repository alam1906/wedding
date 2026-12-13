import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const jakarta: NusantaraRegion = {
	key: 'jakarta',
	particles: 12,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Betawi · DKI Jakarta',
		greeting: 'Selamat Dateng',
		greetingMeaning: 'Selamat datang',
		ceremony: 'Kawinan Adat Betawi',
		invitation:
			'Ondel-ondel jalan berduaan,\ndiiringin tanjidor di tepi kali.\nKami undang sodare dan kawan,\ndateng ye, ramein hari bahagia ini.',
		titles: {
			couple: { local: 'Penganten', id: 'Mempelai' },
			events: { local: 'Kapan & Di Mane', id: 'Waktu & Tempat' },
			story: { local: 'Kisah Kite', id: 'Kisah Kami' },
			gallery: { local: 'Potret Kite', id: 'Galeri' },
			rsvp: { local: 'Bakal Dateng?', id: 'RSVP' },
			wishes: { local: 'Pesen Buat Penganten', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Sayang', id: 'Hadiah' },
			closing: { local: 'Penutup', id: 'Penutup' }
		},
		closing: 'Makasih Banyak Ye!',
		closingMeaning: 'Terima kasih banyak'
	}
};
