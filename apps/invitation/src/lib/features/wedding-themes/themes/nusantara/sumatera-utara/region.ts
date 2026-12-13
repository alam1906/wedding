import type { NusantaraRegion } from '../nusantara-types.js';
import Curtain from './Curtain.svelte';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const sumateraUtara: NusantaraRegion = {
	key: 'sumatera-utara',
	particles: 0,
	art: { Scene, Pattern, Ornament, Frame, Curtain },
	copy: {
		label: 'Batak Toba · Sumatera Utara',
		greeting: 'Horas!',
		greetingMeaning: 'Salam sejahtera',
		ceremony: 'Pesta Unjuk',
		invitation:
			'Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu pada hari bahagia kami. Seperti ulos yang menghangatkan, semoga kasih ini mempersatukan dua keluarga besar.',
		titles: {
			couple: { local: 'Na Marbagas', id: 'Mempelai' },
			events: { local: 'Ulaon', id: 'Waktu & Tempat' },
			story: { local: 'Turi-turian', id: 'Kisah Kami' },
			gallery: { local: 'Kenangan', id: 'Galeri' },
			rsvp: { local: 'Konfirmasi Kehadiran', id: 'RSVP' },
			wishes: { local: 'Tangiang & Pasu-pasu', id: 'Ucapan & Doa' },
			gift: { local: 'Tanda Holong', id: 'Hadiah' },
			closing: { local: 'Mauliate', id: 'Penutup' }
		},
		closing: 'Horas Jala Gabe!',
		closingMeaning: 'Sehat dan sejahtera selalu'
	}
};
