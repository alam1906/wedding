// Only reviewed marketing pages belong here. Never add account or guest URLs.
export const SITE_URL = 'https://wedez.id';

export const marketingPages = {
	'/': {
		title: 'Undangan Pernikahan Digital dengan RSVP | Wedez',
		description:
			'Buat undangan pernikahan digital di Wedez. Pilih tema, isi detail acara, bagikan tautan personal, dan pantau RSVP tamu. Mulai dengan paket Free.'
	},
	'/tema': {
		title: 'Template Undangan Pernikahan Digital dan Demo | Wedez',
		description:
			'Lihat template undangan digital Wedez: minimalis, adat, floral, hingga neobrutalism. Buka demo dengan data contoh sebelum memilih tema undanganmu.'
	},
	'/panduan/rsvp': {
		title: 'Cara Menggunakan RSVP Undangan Online | Wedez',
		description:
			'Pelajari cara menambahkan tamu, membagikan tautan RSVP personal, dan memantau konfirmasi kehadiran di Wedez. Termasuk solusi jika tamu tidak bisa mengisi.'
	}
} as const;

export type MarketingPath = keyof typeof marketingPages;

export function isMarketingPath(pathname: string): pathname is MarketingPath {
	return Object.hasOwn(marketingPages, pathname);
}

export function serializeJsonLd(value: unknown): string {
	// Unicode escapes survive Svelte text escaping and script raw-text parsing.
	// This also prevents '</script>' from closing the element if copy changes.
	return JSON.stringify(value).replace(/</g, '\\u003c').replace(/&/g, '\\u0026');
}
