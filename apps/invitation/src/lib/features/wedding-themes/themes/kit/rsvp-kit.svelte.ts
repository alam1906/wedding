import { tick } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import {
	getPublicGuestRsvp,
	getPublicRsvpMessages,
	submitPublicGuestRsvp,
	PublicRsvpError,
	type PublicRsvpGuest,
	type PublicRsvpMessage,
	type PublicRsvpStatus
} from '#lib/features/guests/index.js';

export type { PublicRsvpMessage };

/** Indonesian label for a wish's attendance status. */
export function attendanceLabel(status: PublicRsvpMessage['rsvp_status']) {
	return status === 'attending'
		? 'Hadir'
		: status === 'not_attending'
			? 'Tidak hadir'
			: 'Menunggu konfirmasi';
}

/**
 * Headless RSVP + guest-wishes state shared by the minimalist and neobrutalism themes.
 *
 * ```svelte
 * const rsvp = new RsvpKit(() => wedding.slug, () => kit.token);
 * onMount(() => rsvp.mount());
 * <form onsubmit={rsvp.submit}> ... bind:group={rsvp.attendance} ... bind:value={rsvp.message}
 * <div class="wishes" {@attach rsvp.wishes}> {#each rsvp.messages as wish} ... </div>
 * ```
 * States to render: `loading` → "Memuat data tamu...", `!token` → ask for the personal link,
 * `!guest` → `errorMessage` + retry `loadGuest`, otherwise the form.
 */
export class RsvpKit {
	#slug: () => string;
	#token: () => string;
	#disposed = false;
	#page = 1;
	#request = 0;
	#viewport: HTMLElement | undefined;

	guest = $state<PublicRsvpGuest | null>(null);
	attendance = $state<PublicRsvpStatus | ''>('');
	message = $state('');
	loading = $state(true);
	sending = $state(false);
	errorMessage = $state('');
	feedback = $state('');
	messages = $state<PublicRsvpMessage[]>([]);
	messagesLoading = $state(false);
	messagesError = $state('');
	hasMore = $state(true);

	constructor(slug: () => string, token: () => string) {
		this.#slug = slug;
		this.#token = token;
	}

	token = $derived.by(() => this.#token());

	/** Call from `onMount(() => rsvp.mount())`. */
	mount() {
		this.#disposed = false;
		void this.loadGuest();
		void this.loadMessages();
		return () => {
			this.#disposed = true;
			this.#request += 1;
		};
	}

	#errorText(error: unknown) {
		return error instanceof PublicRsvpError
			? error.message
			: 'Belum dapat diproses. Silakan coba kembali.';
	}

	loadGuest = async () => {
		const token = this.#token();
		if (!token) {
			this.loading = false;
			return;
		}
		this.loading = true;
		this.errorMessage = '';
		try {
			const result = await getPublicGuestRsvp(this.#slug(), token);
			if (this.#disposed) return;
			this.guest = result;
			this.attendance = result.rsvp_status === 'pending' ? '' : result.rsvp_status;
			this.message = result.message;
		} catch (error) {
			if (!this.#disposed) this.errorMessage = this.#errorText(error);
		} finally {
			if (!this.#disposed) this.loading = false;
		}
	};

	loadMessages = async (reset = false) => {
		if (!reset && (this.messagesLoading || !this.hasMore)) return;
		const request = ++this.#request;
		if (reset) {
			this.#page = 1;
			this.hasMore = true;
		}
		this.messagesLoading = true;
		this.messagesError = '';
		try {
			const result = await getPublicRsvpMessages(this.#slug(), this.#page);
			if (this.#disposed || request !== this.#request) return;
			this.messages = reset ? result.items : [...this.messages, ...result.items];
			this.hasMore = result.has_more && result.items.length > 0;
			this.#page += 1;
		} catch (error) {
			if (!this.#disposed && request === this.#request) this.messagesError = this.#errorText(error);
		} finally {
			if (!this.#disposed && request === this.#request) {
				this.messagesLoading = false;
				await tick();
				const viewport = this.#viewport;
				// Keep loading while the list is too short to scroll, so infinite scroll can start.
				if (
					!this.#disposed &&
					request === this.#request &&
					!this.messagesError &&
					this.hasMore &&
					(this.messages.length < 6 ||
						(viewport && viewport.scrollHeight <= viewport.clientHeight + 1))
				)
					void this.loadMessages();
			}
		}
	};

	retryMessages = () => void this.loadMessages();

	submit = async (event: SubmitEvent) => {
		event.preventDefault();
		if (this.sending || !this.guest) return;
		if (!this.attendance) {
			this.errorMessage = 'Pilih konfirmasi kehadiran terlebih dahulu.';
			return;
		}
		this.sending = true;
		this.errorMessage = '';
		this.feedback = '';
		try {
			const result = await submitPublicGuestRsvp({
				slug: this.#slug(),
				token: this.#token(),
				rsvp_status: this.attendance,
				message: this.message
			});
			if (this.#disposed) return;
			this.guest = result;
			this.message = result.message;
			this.feedback = 'Jawaban dan ucapan Anda sudah tersimpan.';
			void this.loadMessages(true);
		} catch (error) {
			if (!this.#disposed) this.errorMessage = this.#errorText(error);
		} finally {
			if (!this.#disposed) this.sending = false;
		}
	};

	/**
	 * Attach to the scrollable wishes viewport (give it a CSS max-height + `overflow-y: auto`, `tabindex="0"`,
	 * `role="region"` and an aria-label). Loads the next page near the bottom.
	 */
	wishes: Attachment<HTMLElement> = (viewport) => {
		this.#viewport = viewport;
		const scrolled = () => {
			const remaining = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
			if (remaining <= 80 && !this.messagesError) void this.loadMessages();
		};
		viewport.addEventListener('scroll', scrolled, { passive: true });
		return () => {
			viewport.removeEventListener('scroll', scrolled);
			if (this.#viewport === viewport) this.#viewport = undefined;
		};
	};
}
