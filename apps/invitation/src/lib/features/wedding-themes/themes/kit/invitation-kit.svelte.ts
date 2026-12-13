import { page } from '$app/state';
import { tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { getPublicGuestRsvp } from '#lib/features/guests/index.js';
import type { WeddingData } from '#lib/features/weddings/index.js';
import {
	calculateCountdown,
	formatEventCalendarDate,
	formatEventDate,
	formatPersonName,
	formatStoryDate,
	getEventLocation
} from '../../shared/theme-utils.js';

export { formatStoryDate };

export type KitOpenOptions = {
	/** Milliseconds the theme's exit animation needs before the cover unmounts (skipped for reduced motion). */
	delay?: number;
};

/**
 * Headless state shared by the minimalist and neobrutalism themes. Each theme owns all of its markup and
 * styling; the kit only derives the wedding data and runs the behaviour every invitation needs (scroll lock
 * on the cover, guest name, countdown, music, gallery lightbox, account copy, reveal-on-scroll).
 *
 * Usage inside a theme component:
 * ```svelte
 * const kit = new InvitationKit(() => wedding);
 * onMount(() => kit.mount());
 * ...
 * {#if kit.coverVisible}<section>...<button onclick={() => kit.open({ delay: 700 })}>...{/if}
 * {#if kit.opened}<div {@attach kit.reveal}>... [data-reveal] elements get `.is-in` ...</div>{/if}
 * <dialog {@attach kit.lightbox}>  <audio {@attach kit.music} src=...>
 * ```
 */
export class InvitationKit {
	#source: () => WeddingData;
	#disposed = false;
	#releaseScroll = () => {};
	#galleryOverflow: string | undefined;
	#photoOrigin: HTMLElement | undefined;
	#audio: HTMLAudioElement | undefined;
	#dialog: HTMLDialogElement | undefined;

	opened = $state(false);
	opening = $state(false);
	coverVisible = $state(true);
	recipient = $state('');
	playing = $state(false);
	galleryIndex = $state(0);
	copyFeedback = $state('');
	reducedMotion = $state(false);
	countdown = $state(calculateCountdown(''));

	constructor(wedding: () => WeddingData) {
		this.#source = wedding;
	}

	wedding = $derived.by(() => this.#source());
	token = $derived(page.url.searchParams.get('rsvp')?.trim() ?? '');
	groom = $derived(formatPersonName(this.wedding.groom_name) || 'Mempelai Pria');
	bride = $derived(formatPersonName(this.wedding.bride_name) || 'Mempelai Wanita');
	couple = $derived(`${this.groom} & ${this.bride}`);
	/** Initials, e.g. "R & A". */
	initials = $derived(`${this.groom.charAt(0)} & ${this.bride.charAt(0)}`);
	targetDate = $derived(this.wedding.akad || this.wedding.reception || '');
	/** Main date shown on cover/closing: `{ date: 'Sabtu, 12 Desember 2026', time: '09.00 WIB' }`. */
	eventDate = $derived(formatEventDate(this.wedding.reception || this.wedding.akad));
	/** `{ day: '12', weekday: 'Sabtu', monthYear: 'Desember 2026' }` or null. */
	calendar = $derived(formatEventCalendarDate(this.wedding.akad || this.wedding.reception));
	people = $derived([
		{
			key: 'groom' as const,
			name: this.groom,
			photo: this.wedding.groom_photo_url,
			role: 'Mempelai Pria',
			relationship: 'Putra dari',
			parents: [this.wedding.groom_father_name, this.wedding.groom_mother_name]
				.filter(Boolean)
				.map(formatPersonName)
				.join(' & ')
		},
		{
			key: 'bride' as const,
			name: this.bride,
			photo: this.wedding.bride_photo_url,
			role: 'Mempelai Wanita',
			relationship: 'Putri dari',
			parents: [this.wedding.bride_father_name, this.wedding.bride_mother_name]
				.filter(Boolean)
				.map(formatPersonName)
				.join(' & ')
		}
	]);
	events = $derived([
		{
			key: 'akad' as const,
			label: 'Akad Nikah',
			...getEventLocation(this.wedding, 'akad'),
			date: formatEventDate(this.wedding.akad),
			calendar: formatEventCalendarDate(this.wedding.akad)
		},
		{
			key: 'reception' as const,
			label: 'Resepsi',
			...getEventLocation(this.wedding, 'reception'),
			date: formatEventDate(this.wedding.reception),
			calendar: formatEventCalendarDate(this.wedding.reception)
		}
	]);
	gifts = $derived(
		[
			{
				name: this.groom,
				provider: this.wedding.groom_payment_provider,
				number: this.wedding.groom_payment_number,
				owner: this.wedding.groom_payment_account_name
			},
			{
				name: this.bride,
				provider: this.wedding.bride_payment_provider,
				number: this.wedding.bride_payment_number,
				owner: this.wedding.bride_payment_account_name
			}
		].filter((gift) => gift.number)
	);
	showGifts = $derived(this.wedding.gift_enabled && this.gifts.length > 0);
	countdownItems = $derived([
		{ value: this.countdown.days, label: 'Hari' },
		{ value: this.countdown.hours, label: 'Jam' },
		{ value: this.countdown.minutes, label: 'Menit' },
		{ value: this.countdown.seconds, label: 'Detik' }
	]);

	/** Call from `onMount(() => kit.mount())`. Locks scrolling until the cover is opened. */
	mount() {
		this.#disposed = false;
		const html = document.documentElement;
		const body = document.body;
		const previous = {
			html: html.style.overflow,
			body: body.style.overflow,
			behavior: html.style.scrollBehavior,
			restoration: history.scrollRestoration
		};
		let locked = true;
		this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		html.style.scrollBehavior = 'auto';
		history.scrollRestoration = 'manual';
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		html.style.overflow = 'hidden';
		body.style.overflow = 'hidden';
		this.#releaseScroll = () => {
			if (!locked) return;
			locked = false;
			html.style.overflow = previous.html;
			body.style.overflow = previous.body;
		};
		const { slug } = this.wedding;
		const token = this.token;
		if (token) {
			void getPublicGuestRsvp(slug, token)
				.then((guest) => {
					if (!this.#disposed) this.recipient = guest.name;
				})
				.catch(() => {});
		}
		this.countdown = calculateCountdown(this.targetDate);
		const interval = window.setInterval(() => {
			this.countdown = calculateCountdown(this.targetDate);
		}, 1000);
		return () => {
			this.#disposed = true;
			window.clearInterval(interval);
			this.#audio?.pause();
			if (this.#galleryOverflow !== undefined) body.style.overflow = this.#galleryOverflow;
			this.#releaseScroll();
			html.style.scrollBehavior = previous.behavior;
			history.scrollRestoration = previous.restoration;
		};
	}

	/** Opens the invitation: starts music, waits for the cover exit animation, then reveals the content. */
	open = async ({ delay = 0 }: KitOpenOptions = {}) => {
		if (this.opening || this.opened) return;
		this.opening = true;
		void this.#playMusic();
		if (delay > 0 && !this.reducedMotion) {
			await new Promise((resolve) => window.setTimeout(resolve, delay));
			if (this.#disposed) return;
		}
		this.opened = true;
		this.coverVisible = false;
		this.#releaseScroll();
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		await tick();
		if (this.#disposed) return;
		this.opening = false;
	};

	async #playMusic() {
		try {
			await this.#audio?.play();
		} catch {
			if (!this.#disposed) this.playing = false;
		}
	}

	toggleMusic = () => {
		if (this.#audio?.paused) void this.#playMusic();
		else this.#audio?.pause();
	};

	copyAccount = async (number: string) => {
		try {
			await navigator.clipboard.writeText(number);
			if (!this.#disposed) this.copyFeedback = 'Nomor rekening berhasil disalin.';
		} catch {
			if (!this.#disposed)
				this.copyFeedback =
					'Nomor belum dapat disalin. Silakan salin nomor rekening secara manual.';
		}
	};

	/** Opens the lightbox at `index` (wraps around). Pass the clicked button to restore focus on close. */
	showPhoto = (index: number, origin?: HTMLElement) => {
		const count = this.wedding.gallery.length;
		const dialog = this.#dialog;
		if (!dialog || !count) return;
		this.galleryIndex = (index + count) % count;
		if (!dialog.open) {
			this.#photoOrigin = origin;
			this.#galleryOverflow = document.body.style.overflow;
			document.body.style.overflow = 'hidden';
			dialog.showModal();
		}
	};

	closePhoto = () => this.#dialog?.close();
	nextPhoto = () => this.showPhoto(this.galleryIndex + 1);
	previousPhoto = () => this.showPhoto(this.galleryIndex - 1);

	/** Attach to the music `<audio>` element. */
	music: Attachment<HTMLAudioElement> = (audio) => {
		this.#audio = audio;
		const play = () => (this.playing = true);
		const stop = () => (this.playing = false);
		audio.addEventListener('play', play);
		audio.addEventListener('pause', stop);
		audio.addEventListener('error', stop);
		return () => {
			audio.removeEventListener('play', play);
			audio.removeEventListener('pause', stop);
			audio.removeEventListener('error', stop);
			if (this.#audio === audio) this.#audio = undefined;
		};
	};

	/** Attach to the gallery `<dialog>`; handles closing, focus return and arrow-key navigation. */
	lightbox: Attachment<HTMLDialogElement> = (dialog) => {
		this.#dialog = dialog;
		const close = () => {
			if (this.#galleryOverflow !== undefined) {
				document.body.style.overflow = this.#galleryOverflow;
				this.#galleryOverflow = undefined;
			}
			this.#photoOrigin?.focus({ preventScroll: true });
		};
		const keys = (event: KeyboardEvent) => {
			if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
			event.preventDefault();
			this.showPhoto(this.galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
		};
		dialog.addEventListener('close', close);
		dialog.addEventListener('keydown', keys);
		return () => {
			dialog.removeEventListener('close', close);
			dialog.removeEventListener('keydown', keys);
			if (this.#dialog === dialog) this.#dialog = undefined;
		};
	};

	/**
	 * Attach to the opened content wrapper. Every descendant `[data-reveal]` receives `.is-in` once it scrolls
	 * into view (immediately when IntersectionObserver is missing). Elements rendered later (RSVP form after
	 * loading, live-preview edits) are picked up too. The element is focused for screen readers.
	 */
	reveal: Attachment<HTMLElement> = (element) => {
		element.focus({ preventScroll: true });
		const collect = () =>
			element.querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in):not([data-reveal-watch])');
		if (!('IntersectionObserver' in window)) {
			const showAll = () => collect().forEach((target) => target.classList.add('is-in'));
			showAll();
			const mutations = new MutationObserver(showAll);
			mutations.observe(element, { childList: true, subtree: true });
			return () => mutations.disconnect();
		}
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					entry.target.classList.add('is-in');
					entry.target.removeAttribute('data-reveal-watch');
					observer.unobserve(entry.target);
				}
			},
			{ rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
		);
		const watch = () =>
			collect().forEach((target) => {
				target.setAttribute('data-reveal-watch', '');
				observer.observe(target);
			});
		watch();
		const mutations = new MutationObserver(watch);
		mutations.observe(element, { childList: true, subtree: true });
		return () => {
			mutations.disconnect();
			observer.disconnect();
		};
	};
}

/** Two-digit zero padding for countdown numbers. */
export function pad(value: number) {
	return String(value).padStart(2, '0');
}
