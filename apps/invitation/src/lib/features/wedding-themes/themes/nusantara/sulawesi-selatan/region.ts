import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const sulawesiSelatan: NusantaraRegion = {
	key: 'sulawesi-selatan',
	particles: 6,
	art: { Scene, Pattern, Ornament, Frame, Curtain, Particle },
	copy: {
		label: 'Bugis-Makassar · Sulawesi Selatan',
		greeting: "Tabe'",
		greetingMeaning: 'Permisi, dengan penuh hormat',
		ceremony: 'Mappabotting',
		invitation:
			'Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Bagai Pinisi yang berlayar dengan tujuh layarnya, semoga bahtera rumah tangga kami kokoh mengarungi samudra kehidupan.',
		titles: {
			couple: { local: 'Botting', id: 'Mempelai' },
			events: { local: 'Wettu & Onrong', id: 'Waktu & Tempat' },
			story: { local: 'Lontara', id: 'Kisah Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Kehadiran', id: 'RSVP' },
			wishes: { local: 'Pappaseng', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Kasih', id: 'Hadiah' },
			closing: { local: 'Penutup', id: 'Penutup' }
		},
		closing: "Kurru Sumange'",
		closingMeaning: 'Terima kasih, semoga semangat dan berkah selalu menyertai'
	}
};
