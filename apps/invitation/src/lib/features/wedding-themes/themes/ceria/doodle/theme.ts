import type { CeriaTheme } from '../ceria-types.js';
import Frame from './Frame.svelte';
import Ornament from './Ornament.svelte';
import Particle from './Particle.svelte';
import Pattern from './Pattern.svelte';
import Scene from './Scene.svelte';

export const doodle: CeriaTheme = {
	key: 'doodle',
	particles: 8,
	art: { Scene, Pattern, Ornament, Frame, Particle },
	copy: {
		label: 'Playful Doodle',
		greeting: 'Halo, Teman!',
		greetingMeaning: 'Ada kabar bahagia nih',
		ceremony: 'Catatan Hari Bahagia',
		invitation:
			'Di halaman baru buku cerita kami, ada satu hari yang ingin kami lingkari dengan spidol paling tebal. Kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan memberikan doa restu.',
		titles: {
			couple: { local: 'Tokoh Utama', id: 'Mempelai' },
			events: { local: 'Jangan Sampai Lupa', id: 'Waktu & Tempat' },
			story: { local: 'Coretan Perjalanan', id: 'Kisah Kami' },
			gallery: { local: 'Tempelan Kenangan', id: 'Galeri' },
			rsvp: { local: 'Isi Absen Dulu', id: 'RSVP' },
			wishes: { local: 'Tulis Pesanmu', id: 'Ucapan & Doa' },
			gift: { local: 'Kado Kecil', id: 'Hadiah' },
			closing: { local: 'Halaman Terakhir', id: 'Penutup' }
		},
		closing: 'Makasih Sudah Mampir!',
		closingMeaning: 'Sampai jumpa di hari bahagia'
	}
};
