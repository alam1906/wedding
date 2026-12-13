<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { DimensiSide, DimensiTitle } from './dimensi-types.js';
	import {
		getPublicGuestRsvp,
		getPublicRsvpMessages,
		submitPublicGuestRsvp,
		PublicRsvpError,
		type PublicRsvpGuest,
		type PublicRsvpMessage,
		type PublicRsvpStatus
	} from '#lib/features/guests/index.js';

	let {
		slug,
		token,
		rsvpTitle,
		wishesTitle,
		rsvpSide,
		wishesSide,
		onLayoutChange
	}: {
		slug: string;
		token: string;
		rsvpTitle: DimensiTitle;
		wishesTitle: DimensiTitle;
		rsvpSide: DimensiSide;
		wishesSide: DimensiSide;
		onLayoutChange: () => void;
	} = $props();
	let guest = $state<PublicRsvpGuest | null>(null);
	let attendance = $state<PublicRsvpStatus | ''>('');
	let message = $state('');
	let loading = $state(true);
	let sending = $state(false);
	let errorMessage = $state('');
	let feedback = $state('');
	let messages = $state<PublicRsvpMessage[]>([]);
	let messagesLoading = $state(false);
	let messagesError = $state('');
	let hasMore = $state(true);
	let messagePage = 1;
	let messageRequest = 0;
	let disposed = false;
	let wishesViewport = $state<HTMLDivElement>();
	let wishesList = $state<HTMLDivElement>();
	let wishesMaxHeight = $state<number>();
	let resizeObserver: ResizeObserver | undefined;

	function measureWishes() {
		if (!wishesList || disposed) return;
		const visible = Array.from(wishesList.querySelectorAll<HTMLElement>('.d3-wish')).slice(0, 5);
		wishesMaxHeight =
			visible.length === 5
				? Math.ceil(visible.reduce((sum, row) => sum + row.offsetHeight, 0))
				: undefined;
	}

	onMount(() => {
		void loadGuest();
		void loadMessages();
		resizeObserver = new ResizeObserver(measureWishes);
		if (wishesList) resizeObserver.observe(wishesList);
		void document.fonts.ready.then(measureWishes);
		return () => {
			disposed = true;
			resizeObserver?.disconnect();
			messageRequest += 1;
		};
	});

	async function layoutChanged() {
		await tick();
		if (!disposed) onLayoutChange();
	}
	function errorText(error: unknown) {
		return error instanceof PublicRsvpError
			? error.message
			: 'Belum dapat diproses. Silakan coba kembali.';
	}
	async function loadGuest() {
		if (!token) {
			loading = false;
			return;
		}
		loading = true;
		errorMessage = '';
		try {
			const result = await getPublicGuestRsvp(slug, token);
			if (disposed) return;
			guest = result;
			attendance = result.rsvp_status === 'pending' ? '' : result.rsvp_status;
			message = result.message;
		} catch (error) {
			if (!disposed) errorMessage = errorText(error);
		} finally {
			if (!disposed) {
				loading = false;
				void layoutChanged();
			}
		}
	}
	async function loadMessages(reset = false) {
		if (!reset && (messagesLoading || !hasMore)) return;
		const request = ++messageRequest;
		if (reset) {
			messagePage = 1;
			hasMore = true;
		}
		messagesLoading = true;
		messagesError = '';
		try {
			const result = await getPublicRsvpMessages(slug, messagePage);
			if (disposed || request !== messageRequest) return;
			messages = reset ? result.items : [...messages, ...result.items];
			hasMore = result.has_more && result.items.length > 0;
			messagePage += 1;
		} catch (error) {
			if (!disposed && request === messageRequest) messagesError = errorText(error);
		} finally {
			if (!disposed && request === messageRequest) {
				messagesLoading = false;
				await layoutChanged();
				if (!disposed && request === messageRequest) {
					measureWishes();
					if (
						!messagesError &&
						hasMore &&
						(messages.length < 6 ||
							(wishesViewport && wishesViewport.scrollHeight <= wishesViewport.clientHeight + 1))
					)
						void loadMessages();
				}
			}
		}
	}
	function messagesScrolled(event: Event) {
		const viewport = event.currentTarget as HTMLElement;
		const remaining = viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight;
		if (remaining <= 80 && !messagesError) void loadMessages();
	}
	async function submit(event: SubmitEvent) {
		event.preventDefault();
		if (sending || !guest) return;
		if (!attendance) {
			errorMessage = 'Pilih konfirmasi kehadiran terlebih dahulu.';
			return;
		}
		sending = true;
		errorMessage = '';
		feedback = '';
		try {
			const result = await submitPublicGuestRsvp({ slug, token, rsvp_status: attendance, message });
			if (disposed) return;
			guest = result;
			message = result.message;
			feedback = 'Jawaban dan ucapan Anda sudah tersimpan.';
			void loadMessages(true);
		} catch (error) {
			if (!disposed) errorMessage = errorText(error);
		} finally {
			if (!disposed) {
				sending = false;
				void layoutChanged();
			}
		}
	}
</script>

<section
	class="d3-section"
	data-station="rsvp"
	data-side={rsvpSide}
	aria-labelledby="d3-rsvp-title"
>
	<div class="d3-column">
		<header class="d3-heading" data-reveal>
			<p class="d3-eyebrow">{rsvpTitle.eyebrow}</p>
			<h2 id="d3-rsvp-title">{rsvpTitle.title}</h2>
		</header>
		<div class="d3-response d3-panel" data-reveal>
			{#if loading}<p role="status">Memuat data tamu...</p>
			{:else if !token}<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
			{:else if !guest}
				<p role="alert">{errorMessage}</p>
				<button type="button" class="d3-button is-ghost" onclick={loadGuest}>Coba lagi</button>
			{:else}
				<form onsubmit={submit}>
					<label for="d3-guest-name">Nama tamu</label>
					<input id="d3-guest-name" value={guest.name} readonly />
					<fieldset disabled={sending}>
						<legend>Konfirmasi kehadiran</legend>
						<div class="d3-attendance">
							<label class:chosen={attendance === 'attending'}
								><input
									type="radio"
									name="d3-attendance"
									value="attending"
									bind:group={attendance}
									required
								/>Ya, saya hadir</label
							>
							<label class:chosen={attendance === 'not_attending'}
								><input
									type="radio"
									name="d3-attendance"
									value="not_attending"
									bind:group={attendance}
									required
								/>Maaf, tidak bisa hadir</label
							>
						</div>
					</fieldset>
					<div class="d3-field-label">
						<label for="d3-message">Ucapan &amp; Doa</label><span>{message.length}/1000</span>
					</div>
					<textarea
						id="d3-message"
						rows="4"
						maxlength="1000"
						bind:value={message}
						disabled={sending}></textarea>
					<button class="d3-button" type="submit" disabled={sending}
						>{sending ? 'Mengirim...' : 'Kirim RSVP'}</button
					>
					{#if errorMessage}<p class="d3-error" role="alert">{errorMessage}</p>{/if}
					{#if feedback}<p role="status">{feedback}</p>{/if}
				</form>
			{/if}
		</div>
	</div>
</section>

<section
	class="d3-section"
	data-station="wishes"
	data-side={wishesSide}
	aria-labelledby="d3-wishes-title"
>
	<div class="d3-column">
		<header class="d3-heading" data-reveal>
			<p class="d3-eyebrow">{wishesTitle.eyebrow}</p>
			<h2 id="d3-wishes-title">{wishesTitle.title}</h2>
		</header>
		<div class="d3-panel d3-wishes-card" data-reveal>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
			<div
				class="d3-wishes"
				tabindex="0"
				bind:this={wishesViewport}
				style:max-height={wishesMaxHeight ? `${wishesMaxHeight}px` : undefined}
				role="region"
				aria-label="Daftar ucapan dan doa"
				onscroll={messagesScrolled}
			>
				<div class="d3-wishes-list" bind:this={wishesList}>
					{#each messages as wish, index (index)}
						<article class="d3-wish">
							<div>
								<h3>{wish.name}</h3>
								<span class="d3-attendance-status"
									>{wish.rsvp_status === 'attending'
										? 'Hadir'
										: wish.rsvp_status === 'not_attending'
											? 'Tidak hadir'
											: 'Menunggu konfirmasi'}</span
								>
							</div>
							<p>{wish.message}</p>
						</article>
					{/each}
				</div>
				<div class="d3-messages-state">
					{#if messagesLoading}<p role="status">Memuat ucapan...</p>{/if}
					{#if messagesError}<p class="d3-error" role="alert">{messagesError}</p>
						<button class="d3-button is-ghost" type="button" onclick={() => loadMessages()}
							>Coba lagi</button
						>
					{:else if !messagesLoading && !messages.length}<p>Belum ada ucapan.</p>{/if}
				</div>
			</div>
		</div>
	</div>
</section>
