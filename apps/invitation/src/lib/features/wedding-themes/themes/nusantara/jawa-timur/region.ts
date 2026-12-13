import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const jawaTimur: NusantaraRegion = {
	key: 'jawa-timur',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Majapahit · Jawa Timur',
		greeting: 'Monggo Pinarak',
		greetingMeaning: 'Silakan singgah',
		ceremony: 'Temu Manten',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti Surya Majapahit yang memancar ke delapan penjuru, semoga kebahagiaan ini menghangatkan semua yang hadir.',
		titles: {
			couple: { local: 'Manten', id: 'Mempelai' },
			events: { local: 'Wektu lan Panggonan', id: 'Waktu & Tempat' },
			story: { local: 'Lakon Tresna', id: 'Kisah Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Rawuh', id: 'RSVP' },
			wishes: { local: 'Donga Pangestu', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Tresna', id: 'Hadiah' },
			closing: { local: 'Panutup', id: 'Penutup' }
		},
		closing: 'Matur Nuwun Sanget',
		closingMeaning: 'Terima kasih banyak'
	}
};
