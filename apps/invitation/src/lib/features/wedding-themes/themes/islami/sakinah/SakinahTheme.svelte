<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import {
		BASMALAH,
		DOA_PENGANTIN,
		SALAM_CLOSING,
		SALAM_OPENING,
		matchAyat,
		stripCitation
	} from '../islami-text.js';
	import SakinahCover from './SakinahCover.svelte';
	import SakinahSprig from './SakinahSprig.svelte';
	import SakinahStar from './SakinahStar.svelte';
	import { archPath } from './sakinah-geometry.js';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const ayat = $derived(matchAyat(wedding.quote));
	const quoteText = $derived(wedding.quote ? stripCitation(wedding.quote) : '');
	const heroPhoto = $derived(
		wedding.cover_url || wedding.gallery[0]?.url || wedding.groom_photo_url || ''
	);

	/** Three paper sheets rising into nested arches above the closing (viewBox 0 0 1440 380). */
	const closingArches = [
		{ base: 300, hw: 232, top: 12 },
		{ base: 330, hw: 192, top: 74 },
		{ base: 360, hw: 152, top: 134 }
	].map(
		({ base, hw, top }) =>
			`M0 380V${base}H${720 - hw}` +
			archPath({ cx: 720, top, bottom: base, hw, kind: 'pointed' })
				.replace(/^M[^V]+/, '')
				.replace(/Z$/, '') +
			`H1440V380Z`
	);

	/** Arch cap for paper cards (viewBox 0 0 320 100). */
	const CAP = 'M0 100V74C0 40 96 18 160 0C224 18 320 40 320 74V100Z';
	const CAP_LINE = 'M14 100V76.5C14 47 101 28 160 13.5C219 28 306 47 306 76.5V100';

	/** Scroll-linked depth for the layered hero arch (rAF + passive listener). */
	const depth: Attachment<HTMLElement> = (node) => {
		if (kit.reducedMotion) return;
		let frame = 0;
		const update = () => {
			frame = 0;
			const box = node.getBoundingClientRect();
			const progress = Math.max(-1, Math.min(1, -box.top / window.innerHeight));
			node.style.setProperty('--sy', progress.toFixed(3));
		};
		const onScroll = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		update();
		return () => {
			window.removeEventListener('scroll', onScroll);
			cancelAnimationFrame(frame);
		};
	};
</script>

{#snippet heading(id: string, eyebrow: string, title: string)}
	<header class="sk-head" data-reveal>
		<SakinahStar class="sk-head__star" />
		<p class="sk-head__eyebrow">{eyebrow}</p>
		<h2 {id} class="sk-head__title">{title}</h2>
	</header>
{/snippet}

{#snippet cap()}
	<svg class="sk-paper__cap" viewBox="0 0 320 100" aria-hidden="true" focusable="false">
		<path class="sk-paper__cap-fill" d={CAP} />
		<path class="sk-paper__cap-line" d={CAP_LINE} />
		<path
			class="sk-paper__cap-star"
			d="M160 30l2.3 5.5 5.5-2.3-2.3 5.5 5.5 2.3-5.5 2.3 2.3 5.5-5.5-2.3-2.3 5.5-2.3-5.5-5.5 2.3 2.3-5.5-5.5-2.3 5.5-2.3-2.3-5.5 5.5 2.3z"
		/>
	</svg>
{/snippet}

{#snippet archPhoto(src: string, alt: string, fallback: string, eager: boolean)}
	<div class="sk-arch">
		<svg
			class="sk-arch__incise"
			viewBox="0 0 300 400"
			preserveAspectRatio="none"
			aria-hidden="true"
			focusable="false"><path d="M0 400V152C0 76 81 30 150 0C219 30 300 76 300 152V400" /></svg
		>
		<span class="sk-arch__layer sk-arch__layer--back" aria-hidden="true"><span></span></span>
		<span class="sk-arch__layer sk-arch__layer--mid" aria-hidden="true"><span></span></span>
		<span class="sk-arch__layer sk-arch__layer--photo">
			<span class="sk-arch__window">
				{#if src}
					<img
						{src}
						{alt}
						width="480"
						height="640"
						loading={eager ? 'eager' : 'lazy'}
						decoding="async"
					/>
				{:else}
					<span class="sk-arch__initial" aria-hidden="true">{fallback}</span>
				{/if}
			</span>
		</span>
	</div>
{/snippet}

<main class="sakinah-theme" style:--sk-arch="url(#{uid}-arch)" style:--sk-ogee="url(#{uid}-ogee)">
	<svg class="sk-defs" width="0" height="0" aria-hidden="true" focusable="false">
		<clipPath id="{uid}-arch" clipPathUnits="objectBoundingBox">
			<path d="M0 1V0.38C0 0.19 0.27 0.075 0.5 0C0.73 0.075 1 0.19 1 0.38V1Z" />
		</clipPath>
		<clipPath id="{uid}-ogee" clipPathUnits="objectBoundingBox">
			<path
				d="M0 1V0.4C0 0.28 0.12 0.22 0.29 0.16C0.4 0.12 0.47 0.07 0.5 0C0.53 0.07 0.6 0.12 0.71 0.16C0.88 0.22 1 0.28 1 0.4V1Z"
			/>
		</clipPath>
	</svg>

	{#if kit.coverVisible}
		<SakinahCover {kit} photo={heroPhoto} />
	{/if}

	{#if kit.opened}
		<div class="sk-content" tabindex="-1" {@attach kit.reveal}>
			<!-- ============================================================ Pembuka -->
			<section class="sk-hero" aria-label="Pembuka" {@attach depth}>
				<div class="sk-hero__intro">
					<p class="sk-basmalah" lang="ar" dir="rtl" data-reveal>{BASMALAH}</p>
					<div class="sk-salam" data-reveal>
						<p class="sk-salam__ar" lang="ar" dir="rtl">{SALAM_OPENING.arabic}</p>
						<p class="sk-salam__latin">{SALAM_OPENING.latin}</p>
					</div>
				</div>
				<div class="sk-hero__visual" data-reveal>
					{@render archPhoto(heroPhoto, kit.couple, kit.initials, true)}
					<SakinahSprig class="sk-hero__sprig" />
				</div>
				<div class="sk-hero__title" data-reveal>
					<p class="sk-hero__eyebrow">Walimatul 'Ursy</p>
					<h2 class="sk-hero__names">
						<span>{kit.groom}</span>
						<span class="sk-hero__amp">&amp;</span>
						<span>{kit.bride}</span>
					</h2>
					<p class="sk-hero__date">{kit.eventDate.date}</p>
					<SakinahStar variant="rule" class="sk-hero__rule" />
				</div>
			</section>

			<!-- ============================================================ Mempelai -->
			<section class="sk-section sk-couple" aria-labelledby="sk-couple">
				{@render heading('sk-couple', 'The Bride & Groom', 'Mempelai')}
				<p class="sk-lead" data-reveal>
					Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud menyelenggarakan pernikahan
					putra-putri kami:
				</p>
				<div class="sk-couple__grid">
					{#each kit.people as person, index (person.key)}
						<article class="sk-person" aria-label={person.role} data-reveal>
							<div class="sk-person__photo">
								{@render archPhoto(person.photo, person.name, person.name.charAt(0), false)}
								<SakinahSprig class="sk-person__sprig" flip={index === 0} />
							</div>
							<p class="sk-person__role">{person.role}</p>
							<h3 class="sk-person__name">{person.name}</h3>
							{#if person.parents}<p class="sk-person__parents">
									<span>{person.relationship}</span>
									{person.parents}
								</p>{/if}
						</article>
						{#if index === 0}
							<div class="sk-couple__and" aria-hidden="true">
								<SakinahStar class="sk-couple__and-star" />
								<span>&amp;</span>
							</div>
						{/if}
					{/each}
				</div>
			</section>

			<!-- ============================================================ Ayat -->
			{#if wedding.quote}
				<section class="sk-quote" aria-label="Kutipan">
					<div class="sk-quote__arches" aria-hidden="true">
						<span></span><span></span><span></span>
					</div>
					<div class="sk-paper sk-quote__card" data-reveal>
						{@render cap()}
						<div class="sk-paper__body">
							{#if ayat}
								<p class="sk-quote__ar" lang="ar" dir="rtl">{ayat.arabic}</p>
								<SakinahStar variant="rule" class="sk-quote__rule" />
							{/if}
							<blockquote class="sk-quote__text">
								<p>{ayat ? quoteText : wedding.quote}</p>
							</blockquote>
							{#if ayat}<p class="sk-quote__source"><cite>{ayat.source}</cite></p>{/if}
						</div>
					</div>
				</section>
			{/if}

			<!-- ============================================================ Acara -->
			<section class="sk-section sk-band sk-events" aria-labelledby="sk-events">
				{@render heading('sk-events', 'The Day', 'Waktu & Tempat')}
				<p class="sk-lead" data-reveal>Insya Allah acara akan diselenggarakan pada:</p>
				{#if kit.targetDate}
					<div
						class="sk-countdown"
						role="timer"
						aria-label="Hitung mundur hari bahagia"
						data-reveal
					>
						{#each kit.countdownItems as item (item.label)}
							<div class="sk-countdown__item">
								<strong>{pad(item.value)}</strong><span>{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				<div class="sk-events__grid">
					{#each kit.events as event, index (event.key)}
						<article class="sk-paper sk-event" data-reveal>
							{@render cap()}
							<div class="sk-paper__body">
								<p class="sk-event__index">0{index + 1}</p>
								<h3 class="sk-event__title">{event.label}</h3>
								{#if event.key === 'reception'}<p class="sk-event__sub">Walimatul 'Ursy</p>{/if}
								{#if event.calendar}
									<div class="sk-event__cal">
										<span class="sk-event__weekday">{event.calendar.weekday}</span>
										<span class="sk-event__day">{event.calendar.day}</span>
										<span class="sk-event__month">{event.calendar.monthYear}</span>
									</div>
								{:else}
									<p class="sk-event__date">{event.date.date}</p>
								{/if}
								<p class="sk-event__time">
									<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"
										><circle cx="10" cy="10" r="8" /><path d="M10 5.5V10l3 2" /></svg
									>{event.date.time}
								</p>
								{#if event.address}<p class="sk-event__address">{event.address}</p>{/if}
								{#if event.maps}<a
										class="sk-button sk-button--ghost"
										href={event.maps}
										target="_blank"
										rel="noopener noreferrer"
										><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"
											><path d="M10 18s6-5.4 6-10a6 6 0 0 0-12 0c0 4.6 6 10 6 10Z" /><circle
												cx="10"
												cy="8"
												r="2.2"
											/></svg
										>Buka Google Maps</a
									>{/if}
							</div>
						</article>
					{/each}
				</div>
			</section>

			<!-- ============================================================ Kisah -->
			{#if wedding.stories.length}
				<section class="sk-section sk-story" aria-labelledby="sk-story">
					{@render heading('sk-story', 'Our Journey', 'Kisah Kami')}
					<ol class="sk-story__list">
						{#each wedding.stories as story, index (story.id)}
							<li class="sk-story__item" class:is-alt={index % 2 === 1} data-reveal>
								<span class="sk-story__node" aria-hidden="true"><SakinahStar /></span>
								{#if story.image_url}
									<div class="sk-story__photo">
										<img
											src={story.image_url}
											alt=""
											loading="lazy"
											decoding="async"
											width="640"
											height="480"
										/>
									</div>
								{/if}
								<div class="sk-story__text">
									{#if story.date}<p class="sk-story__date">{formatStoryDate(story.date)}</p>{/if}
									<h3 class="sk-story__title">{story.title}</h3>
									<p class="sk-story__body">{story.content}</p>
								</div>
							</li>
						{/each}
					</ol>
				</section>
			{/if}

			<!-- ============================================================ Galeri -->
			{#if wedding.gallery.length}
				<section class="sk-section sk-gallery" aria-labelledby="sk-gallery">
					{@render heading('sk-gallery', 'Moments', 'Galeri')}
					<div class="sk-gallery__grid">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="sk-gallery__item"
								data-reveal
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<span class="sk-gallery__frame">
									<img
										src={photo.url}
										alt={'Foto ' + kit.couple + ' ' + (index + 1)}
										width="600"
										height="800"
										loading="lazy"
										decoding="async"
									/>
								</span>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ============================================================ RSVP + Ucapan -->
			<div class="sk-band sk-respond">
				<section class="sk-section sk-rsvp" aria-labelledby="sk-rsvp">
					{@render heading('sk-rsvp', 'RSVP', 'Konfirmasi Kehadiran')}
					<div class="sk-paper sk-rsvp__card" data-reveal>
						{@render cap()}
						<div class="sk-paper__body">
							{#if rsvp.loading}<p class="sk-note" role="status">Memuat data tamu...</p>
							{:else if !rsvp.token}
								<div class="sk-empty">
									<svg
										class="sk-empty__icon"
										viewBox="0 0 48 40"
										aria-hidden="true"
										focusable="false"
									>
										<rect x="3" y="7" width="42" height="30" rx="3" />
										<path d="M4 9l20 15L44 9" />
										<path d="M24 3.5l1.6 3.4 3.4-1.4-1.4 3.4" class="sk-empty__spark" />
									</svg>
									<p class="sk-empty__text">
										Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
									</p>
									<p class="sk-empty__hint">
										Tautan pribadi dikirimkan langsung oleh keluarga mempelai.
									</p>
								</div>
							{:else if !rsvp.guest}
								<div class="sk-empty">
									<p class="sk-empty__text" role="alert">{rsvp.errorMessage}</p>
									<button type="button" class="sk-button sk-button--ghost" onclick={rsvp.loadGuest}
										>Coba lagi</button
									>
								</div>
							{:else}
								<form class="sk-form" onsubmit={rsvp.submit}>
									<div class="sk-field">
										<label class="sk-label" for="sk-guest-name">Nama tamu</label>
										<input
											class="sk-input sk-input--readonly"
											id="sk-guest-name"
											value={rsvp.guest.name}
											readonly
										/>
									</div>
									<fieldset class="sk-choices" disabled={rsvp.sending}>
										<legend class="sk-label">Konfirmasi kehadiran</legend>
										<label class="sk-choice" class:chosen={rsvp.attendance === 'attending'}
											><input
												type="radio"
												name="sk-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/><span class="sk-choice__mark" aria-hidden="true"></span>Ya, saya hadir</label
										>
										<label class="sk-choice" class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="sk-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span class="sk-choice__mark" aria-hidden="true"></span>Maaf, tidak bisa
											hadir</label
										>
									</fieldset>
									<div class="sk-field">
										<div class="sk-field__row">
											<label class="sk-label" for="sk-message">Ucapan &amp; Doa</label>
											<span class="sk-count">{rsvp.message.length}/1000</span>
										</div>
										<textarea
											class="sk-input sk-textarea"
											id="sk-message"
											rows="4"
											maxlength="1000"
											bind:value={rsvp.message}
											disabled={rsvp.sending}></textarea>
									</div>
									<button class="sk-button" type="submit" disabled={rsvp.sending}
										>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
									>
									{#if rsvp.errorMessage}<p class="sk-note sk-note--error" role="alert">
											{rsvp.errorMessage}
										</p>{/if}
									{#if rsvp.feedback}<p class="sk-note sk-note--ok" role="status">
											{rsvp.feedback}
										</p>{/if}
								</form>
							{/if}
						</div>
					</div>
				</section>

				<section class="sk-section sk-wishes" aria-labelledby="sk-wishes">
					{@render heading('sk-wishes', 'Wishes', 'Ucapan & Doa')}
					<div class="sk-wishes__panel" data-reveal>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="sk-wishes__list"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="sk-wish">
									<div class="sk-wish__head">
										<h3 class="sk-wish__name">{wish.name}</h3>
										<span
											class="sk-wish__status"
											class:is-yes={wish.rsvp_status === 'attending'}
											class:is-no={wish.rsvp_status === 'not_attending'}
											>{attendanceLabel(wish.rsvp_status)}</span
										>
									</div>
									<p class="sk-wish__text">{wish.message}</p>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="sk-note" role="status">Memuat ucapan...</p>{/if}
							{#if rsvp.messagesError}<p class="sk-note sk-note--error" role="alert">
									{rsvp.messagesError}
								</p>
								<button
									type="button"
									class="sk-button sk-button--ghost"
									onclick={rsvp.retryMessages}>Coba lagi</button
								>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="sk-note">
									Belum ada ucapan.
								</p>{/if}
						</div>
					</div>
				</section>
			</div>

			<!-- ============================================================ Tanda Kasih -->
			{#if kit.showGifts}
				<section class="sk-section sk-gift" aria-labelledby="sk-gift">
					{@render heading('sk-gift', 'Wedding Gift', 'Tanda Kasih')}
					<p class="sk-lead" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="sk-gift__grid">
						{#each kit.gifts as gift, index (index)}
							<article class="sk-paper sk-gift__card" data-reveal>
								{@render cap()}
								<div class="sk-paper__body">
									<h3 class="sk-gift__provider">{gift.provider || gift.name}</h3>
									<p class="sk-gift__number">{gift.number}</p>
									<p class="sk-gift__owner">{gift.owner || gift.name}</p>
									<button
										type="button"
										class="sk-button sk-button--ghost"
										onclick={() => kit.copyAccount(gift.number)}
										><svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"
											><rect x="6.5" y="6.5" width="10" height="11" rx="2" /><path
												d="M13.5 6.5V4.5a2 2 0 0 0-2-2h-6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"
											/></svg
										>Salin nomor rekening</button
									>
								</div>
							</article>
						{/each}
					</div>
					<p class="sk-note sk-gift__feedback" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ============================================================ Penutup -->
			<footer class="sk-closing" aria-labelledby="sk-closing">
				<svg
					class="sk-closing__hills"
					viewBox="0 0 1440 380"
					preserveAspectRatio="xMidYMax slice"
					aria-hidden="true"
					focusable="false"
				>
					{#each closingArches as arch, index (index)}
						<path class="sk-closing__hill sk-closing__hill--{index + 1}" d={arch} />
					{/each}
				</svg>
				<div class="sk-closing__inner">
					<div class="sk-closing__doa" data-reveal>
						<SakinahSprig kind="palm" class="sk-closing__sprig" />
						<p class="sk-closing__ar" lang="ar" dir="rtl">{DOA_PENGANTIN.arabic}</p>
						<p class="sk-closing__translation">“{DOA_PENGANTIN.translation}”</p>
						<p class="sk-closing__source">{DOA_PENGANTIN.source}</p>
					</div>
					<SakinahStar variant="rule" class="sk-closing__rule" />
					<div class="sk-closing__thanks" data-reveal>
						<h2 id="sk-closing" class="sk-closing__title">Terima Kasih</h2>
						<p class="sk-closing__text">
							Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
							hadir dan memberikan doa restu.
						</p>
					</div>
					<div class="sk-closing__salam" data-reveal>
						<p class="sk-closing__salam-ar" lang="ar" dir="rtl">{SALAM_CLOSING.arabic}</p>
						<p class="sk-closing__salam-latin">{SALAM_CLOSING.latin}</p>
					</div>
					<div class="sk-closing__sign" data-reveal>
						<p class="sk-closing__signoff">Kami yang berbahagia,</p>
						<p class="sk-closing__names">{kit.couple}</p>
					</div>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="sk-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="sk-lightbox__bar">
				<p class="sk-lightbox__count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" class="sk-lightbox__btn" onclick={kit.closePhoto}>
					<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"
						><path d="M5 5l10 10M15 5L5 15" /></svg
					>Tutup</button
				>
			</div>
			<div class="sk-lightbox__stage">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="sk-lightbox__nav">
					<button type="button" class="sk-lightbox__btn" onclick={kit.previousPhoto}>
						<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"
							><path d="M12.5 4.5L7 10l5.5 5.5" /></svg
						>Sebelumnya</button
					>
					<button type="button" class="sk-lightbox__btn" onclick={kit.nextPhoto}
						>Berikutnya<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"
							><path d="M7.5 4.5L13 10l-5.5 5.5" /></svg
						></button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="sk-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<span class="sk-music__bars" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Sakinah Newsreader';
		src: url('/fonts/islami/sakinah-newsreader.woff2') format('woff2');
		font-weight: 200 600;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Sakinah Newsreader';
		src: url('/fonts/islami/sakinah-newsreader-italic.woff2') format('woff2');
		font-weight: 200 600;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Sakinah Outfit';
		src: url('/fonts/islami/sakinah-outfit.woff2') format('woff2');
		font-weight: 100 900;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Sakinah Reem Kufi';
		src: url('/fonts/islami/sakinah-reem-kufi-arabic.woff2') format('woff2');
		font-weight: 400 700;
		font-style: normal;
		font-display: swap;
		unicode-range:
			U+0600-06FF, U+0750-077F, U+0870-088E, U+0890-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E,
			U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC;
	}

	.sakinah-theme {
		--sk-ivory: #f4f1ea;
		--sk-paper: #fbf9f4;
		--sk-sand: #e9dcc6;
		--sk-sand-soft: #efe8da;
		--sk-sage: #5f7a63;
		--sk-sage-deep: #4a6150;
		--sk-sage-ink: #34463a;
		--sk-sage-light: #bcc6b0;
		--sk-gold: #b08657;
		--sk-gold-soft: #c9a27a;
		--sk-ink: #2f3a33;
		--sk-muted: #5b675d;
		--sk-hair: rgb(95 122 99 / 0.22);
		--sk-serif: 'Sakinah Newsreader', 'Newsreader', Georgia, 'Times New Roman', serif;
		--sk-sans: 'Sakinah Outfit', 'Outfit', 'Avenir Next', system-ui, sans-serif;
		--sk-arabic: 'Sakinah Reem Kufi', 'Reem Kufi', 'Geeza Pro', 'Noto Kufi Arabic', sans-serif;
		--sk-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
		--sk-gutter: clamp(1.25rem, 5vw, 4rem);
		--sk-shadow: 0 1px 1.5px rgb(43 50 39 / 0.16), 0 10px 26px -14px rgb(43 50 39 / 0.4);
		--sk-grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .32 0 0 0 0 .27 0 0 0 0 .2 0 0 0 .11 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		position: relative;
		min-height: 100svh;
		background: var(--sk-grain), var(--sk-ivory);
		color: var(--sk-ink);
		font-family: var(--sk-sans);
		font-weight: 300;
		font-size: 1rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
		-webkit-tap-highlight-color: transparent;
	}
	.sakinah-theme :global(*),
	.sakinah-theme :global(*::before),
	.sakinah-theme :global(*::after) {
		box-sizing: border-box;
	}
	.sakinah-theme :global(:focus-visible) {
		outline: 2px solid var(--sk-sage-deep);
		outline-offset: 3px;
	}
	.sakinah-theme :global([lang='ar']) {
		font-family: var(--sk-arabic);
		font-style: normal;
		letter-spacing: 0;
		line-height: 2.05;
		text-wrap: balance;
	}
	.sk-defs {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
	}
	.sk-content {
		position: relative;
	}
	.sk-content:focus {
		outline: none;
	}
	.sk-content img {
		max-width: 100%;
	}

	/* ------------------------------------------------------------------ reveal */
	.sakinah-theme :global([data-reveal]) {
		transition:
			opacity 1.1s var(--sk-ease),
			transform 1.1s var(--sk-ease);
	}
	.sakinah-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translate3d(0, 22px, 0);
	}
	@media (prefers-reduced-motion: reduce) {
		.sakinah-theme :global([data-reveal]),
		.sakinah-theme :global([data-reveal]:not(.is-in)) {
			opacity: 1;
			transform: none;
			transition: none;
		}
	}

	/* ------------------------------------------------------------------ shared type */
	.sk-section {
		position: relative;
		width: min(100% - 2 * var(--sk-gutter), 72rem);
		margin-inline: auto;
		padding-block: clamp(4.5rem, 11vw, 8.5rem);
	}
	.sk-head {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.35rem;
		margin-bottom: clamp(1.6rem, 4vw, 2.75rem);
		text-align: center;
	}
	.sk-head :global(.sk-head__star) {
		font-size: 0.95rem;
		color: var(--sk-gold-soft);
		margin-bottom: 0.4rem;
	}
	.sk-head__eyebrow {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--sk-sage);
	}
	.sk-head__title {
		margin: 0;
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(2.3rem, 7vw, 3.9rem);
		line-height: 1.05;
		letter-spacing: -0.015em;
		color: var(--sk-ink);
	}
	.sk-lead {
		max-width: 34rem;
		margin: 0 auto clamp(2.2rem, 5vw, 3.5rem);
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: clamp(1.05rem, 2.4vw, 1.25rem);
		line-height: 1.6;
		text-align: center;
		color: var(--sk-muted);
		text-wrap: pretty;
	}
	.sk-note {
		margin: 0;
		font-size: 0.9rem;
		color: var(--sk-muted);
		text-align: center;
	}
	.sk-note--error {
		color: #9a3f2c;
	}
	.sk-note--ok {
		color: var(--sk-sage-deep);
	}
	.sk-note:empty {
		display: none;
	}

	/* ------------------------------------------------------------------ buttons */
	.sk-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55rem;
		min-height: 3rem;
		padding: 0.75rem 1.6rem;
		border: 0;
		border-radius: 999px;
		background: linear-gradient(180deg, #6a866e, #536d58);
		color: #fbf9f4;
		font: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-decoration: none;
		cursor: pointer;
		box-shadow:
			0 1px 0 rgb(255 255 255 / 0.22) inset,
			0 10px 22px -12px rgb(47 58 51 / 0.6);
		transition:
			transform 0.3s var(--sk-ease),
			background-color 0.3s ease,
			box-shadow 0.3s ease;
	}
	.sk-button:hover {
		transform: translateY(-1px);
	}
	.sk-button:disabled {
		opacity: 0.6;
		cursor: default;
		transform: none;
	}
	.sk-button svg {
		width: 1.05rem;
		height: 1.05rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.sk-button--ghost {
		background: transparent;
		color: var(--sk-sage-deep);
		box-shadow: inset 0 0 0 1px rgb(74 97 80 / 0.45);
	}
	.sk-button--ghost:hover {
		background: rgb(95 122 99 / 0.08);
	}

	/* ------------------------------------------------------------------ paper cards with arch caps */
	.sk-paper {
		position: relative;
		margin: 0;
		filter: drop-shadow(0 1px 1px rgb(43 50 39 / 0.14)) drop-shadow(0 14px 18px rgb(43 50 39 / 0.1));
	}
	.sk-paper__cap {
		display: block;
		width: 100%;
		height: auto;
		margin-bottom: -1px;
		overflow: visible;
	}
	.sk-paper__cap-fill {
		fill: var(--sk-paper);
	}
	.sk-paper__cap-line {
		fill: none;
		stroke: var(--sk-gold-soft);
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
		opacity: 0.75;
	}
	.sk-paper__cap-star {
		fill: var(--sk-gold-soft);
		opacity: 0.8;
	}
	.sk-paper__body {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 0 clamp(1.4rem, 7%, 3rem) clamp(1.8rem, 6%, 2.8rem);
		margin-top: -1px;
		background: var(--sk-paper);
		text-align: center;
	}
	.sk-paper__body::before {
		content: '';
		position: absolute;
		inset: 0 4.375% 0.9rem;
		border: 1px solid var(--sk-gold-soft);
		border-top: 0;
		opacity: 0.75;
		pointer-events: none;
	}
	.sk-paper__body > :global(*) {
		position: relative;
	}
	.sk-paper__body > :global(:first-child) {
		margin-top: -11%;
	}

	/* ------------------------------------------------------------------ layered arch photo */
	.sk-arch {
		--g: clamp(0.85rem, 3.6vw, 1.6rem);
		position: relative;
		width: 100%;
		aspect-ratio: 3 / 4;
	}
	.sk-arch__incise {
		position: absolute;
		inset: calc(var(--g) * -3.1) calc(var(--g) * -3) calc(var(--g) * -0.9);
		width: calc(100% + var(--g) * 6);
		height: calc(100% + var(--g) * 4);
		overflow: visible;
		pointer-events: none;
		translate: 0 calc(var(--sy, 0) * -20px);
	}
	.sk-arch__incise path {
		fill: none;
		stroke: var(--sk-gold-soft);
		stroke-width: 1;
		stroke-dasharray: 1 5;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}
	.sk-arch__layer {
		position: absolute;
		inset: 0;
		filter: drop-shadow(0 1px 1px rgb(43 50 39 / 0.22)) drop-shadow(0 8px 12px rgb(43 50 39 / 0.16));
		translate: 0 calc(var(--sy, 0) * var(--k, 0) * 1px);
	}
	.sk-arch__layer > span {
		position: absolute;
		inset: 0;
		clip-path: var(--sk-arch);
	}
	.sk-arch__layer--back {
		inset: calc(var(--g) * -2) calc(var(--g) * -2) 0;
		--k: -14;
	}
	.sk-arch__layer--back > span {
		background: linear-gradient(170deg, #f1e6d3, var(--sk-sand));
	}
	.sk-arch__layer--mid {
		inset: calc(var(--g) * -1) calc(var(--g) * -1) 0;
		--k: -6;
	}
	.sk-arch__layer--mid > span {
		background: linear-gradient(170deg, #d4dbc9, var(--sk-sage-light));
	}
	.sk-arch__window {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		clip-path: var(--sk-arch);
		background: linear-gradient(180deg, #e5e8db, #c7d0bd);
		overflow: hidden;
	}
	.sk-arch__window img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.sk-arch__initial {
		font-family: var(--sk-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(3rem, 12vw, 5.5rem);
		color: var(--sk-sage-deep);
		padding-top: 18%;
	}

	/* ------------------------------------------------------------------ hero */
	.sk-hero {
		--sy: 0;
		display: grid;
		grid-template-areas: 'intro' 'visual' 'title';
		justify-items: center;
		gap: clamp(1.75rem, 5vw, 2.5rem);
		width: min(100% - 2 * var(--sk-gutter), 76rem);
		min-height: 100svh;
		margin-inline: auto;
		padding-block: clamp(3.5rem, 9vw, 6rem) clamp(3rem, 8vw, 5rem);
		text-align: center;
	}
	.sk-hero__intro {
		grid-area: intro;
		display: grid;
		gap: 1.1rem;
		justify-items: center;
		max-width: 36rem;
	}
	.sk-basmalah {
		margin: 0;
		font-size: clamp(1.8rem, 8vw, 3.4rem);
		font-weight: 500;
		line-height: 2 !important;
		color: var(--sk-sage-deep);
	}
	.sk-salam {
		display: grid;
		gap: 0.15rem;
	}
	.sk-salam__ar {
		margin: 0;
		font-size: clamp(1.15rem, 4.6vw, 1.55rem);
		color: var(--sk-ink);
	}
	.sk-salam__latin {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: clamp(0.98rem, 3.6vw, 1.12rem);
		color: var(--sk-muted);
	}
	.sk-hero__visual {
		grid-area: visual;
		position: relative;
		width: min(70vw, 21rem);
		margin-top: 2.25rem;
	}
	.sk-hero__visual :global(.sk-hero__sprig) {
		position: absolute;
		right: -18%;
		bottom: -1.2rem;
		width: 58%;
		z-index: 2;
	}
	.sk-hero__title {
		grid-area: title;
		display: grid;
		justify-items: center;
		gap: 0.55rem;
	}
	.sk-hero__eyebrow {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--sk-sage);
	}
	.sk-hero__names {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		column-gap: 0.25em;
		margin: 0;
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(2.8rem, 13vw, 6.2rem);
		line-height: 1;
		letter-spacing: -0.02em;
		color: var(--sk-ink);
	}
	.sk-hero__amp {
		font-style: italic;
		color: var(--sk-gold);
		font-size: 0.8em;
	}
	.sk-hero__date {
		margin: 0.35rem 0 0;
		font-size: 0.95rem;
		font-weight: 400;
		letter-spacing: 0.1em;
		color: var(--sk-sage-ink);
	}
	.sk-hero__title :global(.sk-hero__rule) {
		margin-top: 0.4rem;
	}

	@media (min-width: 960px) {
		.sk-hero {
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			grid-template-rows: 1fr auto auto 1fr;
			grid-template-areas: 'visual .' 'visual intro' 'visual title' 'visual .';
			column-gap: clamp(3rem, 7vw, 7rem);
			row-gap: 2.6rem;
			align-items: center;
			justify-items: start;
			padding-block: 6rem;
			text-align: left;
		}
		.sk-hero__intro,
		.sk-hero__title {
			justify-items: start;
		}
		.sk-hero__intro {
			max-width: none;
		}
		.sk-hero__intro [lang='ar'] {
			text-align: right;
			justify-self: start;
		}
		.sk-hero__visual {
			width: min(100%, 27rem, 58svh);
			margin-top: 3rem;
			justify-self: end;
		}
		.sk-hero__names {
			justify-content: flex-start;
			font-size: clamp(4.4rem, 6.8vw, 7rem);
		}
		.sk-hero__title :global(.sk-hero__rule) {
			justify-content: flex-start;
		}
	}

	/* ------------------------------------------------------------------ couple */
	.sk-couple__grid {
		display: grid;
		justify-items: center;
		gap: 1.25rem;
	}
	.sk-person {
		display: grid;
		justify-items: center;
		gap: 0.3rem;
		width: min(100%, 22rem);
		text-align: center;
	}
	.sk-person__photo {
		position: relative;
		width: min(64vw, 15.5rem);
		margin: 2rem 0 1.6rem;
	}
	.sk-person__photo .sk-arch__incise {
		display: none;
	}
	.sk-person__photo :global(.sk-person__sprig) {
		position: absolute;
		bottom: -1.1rem;
		width: 62%;
		z-index: 2;
	}
	.sk-person:first-child .sk-person__photo :global(.sk-person__sprig) {
		left: -22%;
	}
	.sk-person:last-child .sk-person__photo :global(.sk-person__sprig) {
		right: -22%;
	}
	.sk-person__role {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--sk-sage);
	}
	.sk-person__name {
		margin: 0;
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(2.2rem, 8vw, 3rem);
		line-height: 1.1;
		color: var(--sk-ink);
		overflow-wrap: anywhere;
	}
	.sk-person__parents {
		display: grid;
		margin: 0.35rem 0 0;
		font-size: 0.95rem;
		line-height: 1.55;
		color: var(--sk-muted);
	}
	.sk-person__parents span {
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: 1rem;
	}
	.sk-couple__and {
		position: relative;
		display: grid;
		place-items: center;
		width: 4.5rem;
		height: 4.5rem;
		margin-block: 1rem;
		color: var(--sk-gold-soft);
	}
	.sk-couple__and :global(.sk-couple__and-star) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.sk-couple__and span {
		position: relative;
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: 1.7rem;
		color: var(--sk-gold);
		line-height: 1;
	}
	@media (min-width: 760px) {
		.sk-couple__grid {
			grid-template-columns: 1fr auto 1fr;
			align-items: center;
			column-gap: clamp(1.5rem, 4vw, 4rem);
		}
		.sk-person__photo {
			width: min(100% - 3.5rem, 19.5rem);
		}
	}

	/* ------------------------------------------------------------------ quote */
	.sk-quote {
		position: relative;
		padding: clamp(4.5rem, 12vw, 8rem) var(--sk-gutter);
		background:
			radial-gradient(60rem 30rem at 50% 0%, rgb(255 255 255 / 0.08), transparent 70%),
			linear-gradient(180deg, #5b765f, #4a6150);
		overflow: hidden;
	}
	.sk-quote__arches {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: end center;
		pointer-events: none;
	}
	.sk-quote__arches span {
		grid-area: 1 / 1;
		width: calc(min(100%, 46rem) + var(--n) * 9rem);
		height: calc(88% + var(--n) * 4rem);
		border: 1px solid rgb(233 220 198 / 0.18);
		border-bottom: 0;
		border-radius: 50% 50% 0 0 / 28% 28% 0 0;
	}
	.sk-quote__arches span:nth-child(1) {
		--n: 0;
	}
	.sk-quote__arches span:nth-child(2) {
		--n: 1;
		opacity: 0.7;
	}
	.sk-quote__arches span:nth-child(3) {
		--n: 2;
		opacity: 0.4;
	}
	.sk-quote__card {
		width: min(100%, 44rem);
		margin-inline: auto;
		filter: drop-shadow(0 2px 2px rgb(20 30 22 / 0.25)) drop-shadow(0 24px 30px rgb(20 30 22 / 0.3));
	}
	.sk-quote__ar {
		margin: 0 0 0.6rem;
		font-size: clamp(1.25rem, 4.2vw, 1.75rem);
		line-height: 2.15 !important;
		color: var(--sk-sage-deep);
	}
	.sk-quote__card :global(.sk-quote__rule) {
		margin-bottom: 1.2rem;
	}
	.sk-quote__text {
		margin: 0;
	}
	.sk-quote__source cite {
		font-style: normal;
	}
	.sk-quote__text p {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(1.05rem, 2.6vw, 1.3rem);
		line-height: 1.65;
		color: var(--sk-ink);
		text-wrap: pretty;
	}
	.sk-quote__source {
		margin: 1.1rem 0 0;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--sk-gold);
	}

	/* ------------------------------------------------------------------ sand bands with a paper arcade edge */
	.sk-band {
		position: relative;
		background: var(--sk-grain), var(--sk-sand-soft);
	}
	.sk-band::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 100%;
		height: 24px;
		background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='34' height='24'%3E%3Cpath d='M0 0H34V24H0ZM11 19.5V12C11 9 14.2 6.6 17 3.8C19.8 6.6 23 9 23 12V19.5Z' fill='%23efe8da' fill-rule='evenodd'/%3E%3C/svg%3E")
			center bottom / 34px 24px repeat-x;
		filter: drop-shadow(0 -1px 0.5px rgb(43 50 39 / 0.12));
	}
	.sk-events.sk-section {
		width: 100%;
		padding-inline: var(--sk-gutter);
	}

	/* ------------------------------------------------------------------ countdown */
	.sk-countdown {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.5rem, 2.4vw, 1.25rem);
		width: min(100%, 34rem);
		margin: 0 auto clamp(3rem, 7vw, 4.5rem);
	}
	.sk-countdown__item {
		display: grid;
		justify-items: center;
		align-content: end;
		gap: 0.1rem;
		aspect-ratio: 3 / 4;
		padding-bottom: 0.9rem;
		clip-path: var(--sk-ogee);
		background: linear-gradient(180deg, var(--sk-paper), #f5efe3);
	}
	.sk-countdown__item strong {
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(1.7rem, 7vw, 2.6rem);
		line-height: 1;
		color: var(--sk-sage-deep);
		font-variant-numeric: tabular-nums lining-nums;
	}
	.sk-countdown__item span {
		font-size: 0.64rem;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--sk-muted);
	}
	.sk-countdown {
		filter: drop-shadow(0 1px 1px rgb(43 50 39 / 0.14)) drop-shadow(0 10px 14px rgb(43 50 39 / 0.1));
	}

	/* ------------------------------------------------------------------ events */
	.sk-events__grid {
		display: grid;
		gap: clamp(2.5rem, 6vw, 3rem);
		width: min(100%, 60rem);
		margin-inline: auto;
	}
	@media (min-width: 760px) {
		.sk-events__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: clamp(1.5rem, 3vw, 2.5rem);
		}
	}
	.sk-event__index {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: 0.95rem;
		color: var(--sk-gold);
	}
	.sk-event__title {
		margin: 0.2rem 0 0;
		font-family: var(--sk-serif);
		font-weight: 400;
		font-size: clamp(1.8rem, 6vw, 2.3rem);
		line-height: 1.1;
		color: var(--sk-ink);
	}
	.sk-event__sub {
		margin: 0.25rem 0 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--sk-sage);
	}
	.sk-event__cal {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		width: 100%;
		margin: 1.4rem 0 1rem;
		padding-block: 0.6rem;
		border-block: 1px solid var(--sk-hair);
	}
	.sk-event__weekday,
	.sk-event__month {
		font-size: 0.78rem;
		font-weight: 500;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--sk-sage-ink);
	}
	.sk-event__weekday {
		text-align: right;
	}
	.sk-event__month {
		text-align: left;
	}
	.sk-event__day {
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(3.2rem, 12vw, 4.2rem);
		line-height: 1;
		color: var(--sk-sage-deep);
		font-variant-numeric: lining-nums;
	}
	.sk-event__date {
		margin: 1.2rem 0 0.6rem;
		font-family: var(--sk-serif);
		font-size: 1.2rem;
	}
	.sk-event__time {
		display: inline-flex;
		align-items: center;
		gap: 0.45rem;
		margin: 0;
		font-weight: 400;
		color: var(--sk-ink);
	}
	.sk-event__time svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: var(--sk-gold);
		stroke-width: 1.4;
		stroke-linecap: round;
	}
	.sk-event__address {
		max-width: 22rem;
		margin: 0.6rem 0 1.4rem;
		font-size: 0.95rem;
		line-height: 1.6;
		color: var(--sk-muted);
		text-wrap: pretty;
	}

	/* ------------------------------------------------------------------ story */
	.sk-story__list {
		position: relative;
		display: grid;
		gap: clamp(3rem, 8vw, 4.5rem);
		margin: 0;
		padding: 0 0 0 2.4rem;
		list-style: none;
	}
	.sk-story__list::before {
		content: '';
		position: absolute;
		top: 0.4rem;
		bottom: 0.4rem;
		left: 0.6rem;
		width: 1px;
		background: linear-gradient(
			180deg,
			transparent,
			var(--sk-sage-light) 8%,
			var(--sk-sage-light) 92%,
			transparent
		);
	}
	.sk-story__item {
		position: relative;
		display: grid;
		gap: 1.2rem;
	}
	.sk-story__node {
		position: absolute;
		top: 0.2rem;
		left: -2.4rem;
		display: grid;
		place-items: center;
		width: 1.2rem;
		height: 1.2rem;
		background: var(--sk-ivory);
		color: var(--sk-gold);
		font-size: 1.05rem;
	}
	.sk-story__photo {
		width: min(100%, 17rem);
		aspect-ratio: 4 / 5;
		clip-path: var(--sk-arch);
		background: var(--sk-sand);
	}
	.sk-story__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.sk-story__date {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--sk-gold);
	}
	.sk-story__title {
		margin: 0.2rem 0 0.5rem;
		font-family: var(--sk-serif);
		font-weight: 400;
		font-size: clamp(1.6rem, 5vw, 2.1rem);
		line-height: 1.15;
	}
	.sk-story__body {
		margin: 0;
		max-width: 30rem;
		color: var(--sk-muted);
		text-wrap: pretty;
	}
	@media (min-width: 860px) {
		.sk-story__list {
			padding: 0;
			gap: 5rem;
		}
		.sk-story__list::before {
			left: 50%;
		}
		.sk-story__item {
			grid-template-columns: 1fr 1fr;
			column-gap: 6rem;
			align-items: center;
		}
		.sk-story__node {
			top: 50%;
			left: 50%;
			translate: -50% -50%;
			width: 1.6rem;
			height: 1.6rem;
			font-size: 1.4rem;
		}
		.sk-story__photo {
			justify-self: end;
			width: min(100%, 19rem);
		}
		.sk-story__item.is-alt .sk-story__photo {
			grid-column: 2;
			grid-row: 1;
			justify-self: start;
		}
		.sk-story__item.is-alt .sk-story__text {
			grid-column: 1;
			grid-row: 1;
			text-align: right;
			justify-self: end;
		}
		.sk-story__item.is-alt .sk-story__body {
			margin-left: auto;
		}
		.sk-story__item:not(:has(.sk-story__photo)) .sk-story__text {
			grid-column: 2;
		}
	}

	/* ------------------------------------------------------------------ gallery */
	.sk-gallery__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(0.9rem, 3vw, 2rem);
		align-items: start;
	}
	.sk-gallery__item {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: 0.5rem;
		background: none;
		cursor: zoom-in;
		filter: drop-shadow(0 1px 1px rgb(43 50 39 / 0.16))
			drop-shadow(0 12px 16px rgb(43 50 39 / 0.12));
	}
	.sk-gallery__item:nth-child(even) {
		margin-top: clamp(2.5rem, 9vw, 4.5rem);
	}
	.sk-gallery__frame {
		display: block;
		aspect-ratio: 3 / 4;
		clip-path: var(--sk-arch);
		background: var(--sk-sand);
		overflow: hidden;
	}
	.sk-gallery__item:nth-child(3n + 2) .sk-gallery__frame {
		clip-path: var(--sk-ogee);
	}
	.sk-gallery__frame img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 1.2s var(--sk-ease);
	}
	.sk-gallery__item:hover img {
		transform: scale(1.05);
	}
	@media (min-width: 860px) {
		.sk-gallery__grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.sk-gallery__item:nth-child(even) {
			margin-top: 0;
		}
		.sk-gallery__item:nth-child(4n + 2),
		.sk-gallery__item:nth-child(4n + 4) {
			margin-top: 4.5rem;
		}
	}

	/* ------------------------------------------------------------------ RSVP + wishes */
	.sk-respond {
		padding-inline: var(--sk-gutter);
	}
	.sk-respond .sk-section {
		width: min(100%, 36rem);
	}
	@media (min-width: 1000px) {
		.sk-respond {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 34rem));
			justify-content: center;
			column-gap: clamp(2.5rem, 5vw, 5rem);
			align-items: start;
		}
		.sk-respond .sk-section {
			width: 100%;
		}
	}
	@media (max-width: 999px) {
		.sk-wishes.sk-section {
			padding-top: 0;
		}
	}
	.sk-rsvp__card .sk-paper__body {
		align-items: stretch;
		text-align: left;
	}
	.sk-empty {
		display: grid;
		justify-items: center;
		gap: 0.7rem;
		padding: 0.5rem 0 0.75rem;
		text-align: center;
	}
	.sk-empty__icon {
		width: 3rem;
		height: 2.5rem;
		fill: none;
		stroke: var(--sk-sage);
		stroke-width: 1.3;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.sk-empty__spark {
		stroke: var(--sk-gold);
	}
	.sk-empty__text {
		margin: 0;
		max-width: 22rem;
		font-family: var(--sk-serif);
		font-size: 1.2rem;
		line-height: 1.45;
		color: var(--sk-ink);
	}
	.sk-empty__hint {
		margin: 0;
		font-size: 0.86rem;
		color: var(--sk-muted);
	}
	.sk-form {
		display: grid;
		gap: 1.3rem;
	}
	.sk-field {
		display: grid;
		gap: 0.45rem;
	}
	.sk-field__row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.sk-label {
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--sk-sage-ink);
	}
	.sk-count {
		font-size: 0.75rem;
		color: var(--sk-muted);
		font-variant-numeric: tabular-nums;
	}
	.sk-input {
		width: 100%;
		padding: 0.8rem 1rem;
		border: 1px solid rgb(95 122 99 / 0.3);
		border-radius: 0.75rem;
		background: #fffefb;
		color: var(--sk-ink);
		font: inherit;
		font-size: 1rem;
		font-weight: 400;
		transition:
			border-color 0.25s ease,
			box-shadow 0.25s ease;
	}
	.sk-input:focus {
		outline: none;
		border-color: var(--sk-sage);
		box-shadow: 0 0 0 3px rgb(95 122 99 / 0.18);
	}
	.sk-input--readonly {
		background: transparent;
		border-style: dashed;
		font-family: var(--sk-serif);
		font-size: 1.15rem;
	}
	.sk-textarea {
		min-height: 7.5rem;
		resize: vertical;
		line-height: 1.6;
	}
	.sk-choices {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.sk-choices legend {
		margin-bottom: 0.45rem;
		padding: 0;
	}
	.sk-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3.1rem;
		padding: 0.7rem 1rem;
		border: 1px solid rgb(95 122 99 / 0.28);
		border-radius: 0.75rem;
		background: #fffefb;
		font-weight: 400;
		cursor: pointer;
		transition:
			border-color 0.25s ease,
			background-color 0.25s ease;
	}
	.sk-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.sk-choice__mark {
		flex: none;
		position: relative;
		width: 1.05rem;
		height: 1.3rem;
		clip-path: var(--sk-arch);
		background: rgb(95 122 99 / 0.35);
	}
	.sk-choice__mark::after {
		content: '';
		position: absolute;
		inset: 1.5px;
		clip-path: var(--sk-arch);
		background: #fffefb;
		transition: background-color 0.25s ease;
	}
	.sk-choice.chosen {
		border-color: var(--sk-sage);
		background: rgb(95 122 99 / 0.08);
	}
	.sk-choice.chosen .sk-choice__mark {
		background: var(--sk-sage);
	}
	.sk-choice.chosen .sk-choice__mark::after {
		inset: 3.5px;
		background: var(--sk-sage);
		box-shadow: inset 0 0 0 2px #fffefb;
	}
	.sk-choice:has(input:focus-visible) {
		outline: 2px solid var(--sk-sage-deep);
		outline-offset: 2px;
	}
	.sk-form .sk-button {
		justify-self: stretch;
	}

	.sk-wishes__panel {
		position: relative;
		padding: 0.5rem;
		border-radius: 999px 999px 1.5rem 1.5rem / 9rem 9rem 1.5rem 1.5rem;
		background: var(--sk-paper);
		box-shadow: var(--sk-shadow);
	}
	.sk-wishes__panel::before {
		content: '';
		position: absolute;
		inset: 0.6rem;
		border: 1px solid rgb(201 162 122 / 0.6);
		border-radius: inherit;
		pointer-events: none;
	}
	.sk-wishes__list {
		position: relative;
		display: grid;
		gap: 0;
		max-height: 30rem;
		padding: 3.5rem 1.4rem 1.5rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: var(--sk-sage-light) transparent;
		border-radius: inherit;
	}
	.sk-wishes__list:focus-visible {
		outline-offset: -4px;
	}
	.sk-wish {
		padding: 1.1rem 0.3rem;
		border-bottom: 1px solid var(--sk-hair);
	}
	.sk-wish:last-of-type {
		border-bottom: 0;
	}
	.sk-wish__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem 0.8rem;
	}
	.sk-wish__name {
		margin: 0;
		font-family: var(--sk-serif);
		font-weight: 400;
		font-size: 1.15rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.sk-wish__status {
		padding: 0.18rem 0.65rem;
		border-radius: 999px;
		background: rgb(201 162 122 / 0.18);
		color: #7a5a35;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.sk-wish__status.is-yes {
		background: rgb(95 122 99 / 0.14);
		color: var(--sk-sage-ink);
	}
	.sk-wish__status.is-no {
		background: rgb(47 58 51 / 0.08);
		color: var(--sk-muted);
	}
	.sk-wish__text {
		margin: 0.45rem 0 0;
		font-size: 0.95rem;
		color: var(--sk-muted);
		overflow-wrap: anywhere;
		white-space: pre-line;
	}

	/* ------------------------------------------------------------------ gifts */
	.sk-gift__grid {
		display: grid;
		gap: 2.5rem;
		width: min(100%, 50rem);
		margin-inline: auto;
	}
	@media (min-width: 720px) {
		.sk-gift__grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 2rem;
		}
	}
	.sk-gift__provider {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--sk-sage);
	}
	.sk-gift__number {
		margin: 0.6rem 0 0.2rem;
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(1.7rem, 6vw, 2.1rem);
		letter-spacing: 0.06em;
		font-variant-numeric: tabular-nums lining-nums;
		color: var(--sk-ink);
		overflow-wrap: anywhere;
	}
	.sk-gift__owner {
		margin: 0 0 1.3rem;
		font-family: var(--sk-serif);
		font-style: italic;
		color: var(--sk-muted);
	}
	.sk-gift__feedback {
		margin-top: 1.5rem;
	}

	/* ------------------------------------------------------------------ closing */
	.sk-closing {
		position: relative;
		margin-top: clamp(2rem, 6vw, 4rem);
		color: #f3eee2;
		text-align: center;
	}
	.sk-closing__hills {
		display: block;
		width: 100%;
		height: clamp(11rem, 26vw, 19rem);
		margin-bottom: -1px;
		overflow: visible;
	}
	.sk-closing__hill {
		filter: drop-shadow(0 -2px 4px rgb(43 50 39 / 0.16));
	}
	.sk-closing__hill--1 {
		fill: #e3d3b8;
	}
	.sk-closing__hill--2 {
		fill: #a9b79f;
	}
	.sk-closing__hill--3 {
		fill: #445a4a;
	}
	.sk-closing__inner {
		position: relative;
		display: grid;
		justify-items: center;
		gap: clamp(2.2rem, 6vw, 3.2rem);
		padding: clamp(1rem, 3vw, 2rem) var(--sk-gutter) clamp(4.5rem, 10vw, 7rem);
		background:
			radial-gradient(50rem 26rem at 50% 0%, rgb(255 255 255 / 0.06), transparent 70%), #445a4a;
	}
	.sk-closing__inner::before {
		content: '';
		position: absolute;
		top: clamp(1rem, 4vw, 3rem);
		bottom: clamp(1.5rem, 4vw, 3rem);
		left: 50%;
		width: min(100% - 2.5rem, 52rem);
		translate: -50% 0;
		border: 1px solid rgb(233 220 198 / 0.16);
		border-bottom: 0;
		border-radius: 50% 50% 0 0 / clamp(6rem, 18vw, 16rem) clamp(6rem, 18vw, 16rem) 0 0;
		pointer-events: none;
	}
	.sk-closing__inner > * {
		position: relative;
	}
	.sk-closing__doa {
		display: grid;
		justify-items: center;
		gap: 0.8rem;
		max-width: 40rem;
	}
	.sk-closing__doa :global(.sk-closing__sprig) {
		width: 7.5rem;
		color: #c8d2bd;
		--sk-gold: #d9bb93;
	}
	.sk-closing__ar {
		margin: 0;
		font-size: clamp(1.35rem, 5vw, 2rem);
		line-height: 2.1 !important;
		color: #f6efe0;
	}
	.sk-closing__translation {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: clamp(1.02rem, 2.6vw, 1.2rem);
		line-height: 1.6;
		color: #e6e9dc;
		text-wrap: pretty;
	}
	.sk-closing__source {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: #e0c49d;
	}
	.sk-closing :global(.sk-closing__rule) {
		--sk-gold: #d9bb93;
		color: #d9bb93;
	}
	.sk-closing__thanks {
		display: grid;
		justify-items: center;
		gap: 0.9rem;
		max-width: 34rem;
	}
	.sk-closing__title {
		margin: 0;
		font-family: var(--sk-serif);
		font-weight: 300;
		font-size: clamp(2.4rem, 8vw, 4rem);
		line-height: 1.05;
		color: #fbf9f4;
	}
	.sk-closing__text {
		margin: 0;
		color: #dfe4d6;
		text-wrap: pretty;
	}
	.sk-closing__salam {
		display: grid;
		gap: 0.2rem;
	}
	.sk-closing__salam-ar {
		margin: 0;
		font-size: clamp(1.15rem, 4.4vw, 1.5rem);
		color: #f6efe0;
	}
	.sk-closing__salam-latin {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		color: #dfe4d6;
	}
	.sk-closing__sign {
		display: grid;
		gap: 0.3rem;
	}
	.sk-closing__signoff {
		margin: 0;
		font-size: 0.75rem;
		font-weight: 500;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: #c8d2bd;
	}
	.sk-closing__names {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(2rem, 7vw, 3.2rem);
		line-height: 1.15;
		color: #f3e4cb;
	}
	.sk-closing :global(:focus-visible) {
		outline-color: #f3e4cb;
	}

	/* ------------------------------------------------------------------ lightbox */
	.sk-lightbox {
		width: min(100vw, 72rem);
		max-width: 100vw;
		height: 100dvh;
		max-height: 100dvh;
		margin: auto;
		padding: max(0.75rem, env(safe-area-inset-top)) 1rem max(1rem, env(safe-area-inset-bottom));
		border: 0;
		background: transparent;
		color: var(--sk-ink);
		font-family: var(--sk-sans);
	}
	.sk-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 0.75rem;
	}
	.sk-lightbox::backdrop {
		background: rgb(244 241 234 / 0.94);
		backdrop-filter: blur(6px);
	}
	.sk-lightbox__bar,
	.sk-lightbox__nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.sk-lightbox__nav {
		justify-content: center;
	}
	.sk-lightbox__count {
		margin: 0;
		font-family: var(--sk-serif);
		font-style: italic;
		font-size: 1.05rem;
		color: var(--sk-sage-deep);
	}
	.sk-lightbox__stage {
		display: grid;
		place-items: center;
		min-height: 0;
	}
	.sk-lightbox__stage img {
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
		border-radius: 0.4rem;
		box-shadow: 0 30px 60px -30px rgb(43 50 39 / 0.55);
	}
	.sk-lightbox__btn {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		min-height: 2.75rem;
		padding: 0.55rem 1.1rem;
		border: 0;
		border-radius: 999px;
		background: var(--sk-paper);
		color: var(--sk-sage-ink);
		font: inherit;
		font-size: 0.85rem;
		font-weight: 500;
		letter-spacing: 0.06em;
		cursor: pointer;
		box-shadow: var(--sk-shadow);
	}
	.sk-lightbox__btn svg {
		width: 1rem;
		height: 1rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* ------------------------------------------------------------------ music */
	.sk-music {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3.4rem;
		padding: 0.9rem 0 0.55rem;
		border: 0;
		border-radius: 999px 999px 0.9rem 0.9rem / 1.6rem 1.6rem 0.9rem 0.9rem;
		background: var(--sk-paper);
		color: var(--sk-sage-deep);
		cursor: pointer;
		box-shadow: var(--sk-shadow);
	}
	.sk-music__bars {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 1rem;
	}
	.sk-music__bars i {
		width: 2px;
		height: 35%;
		border-radius: 2px;
		background: currentColor;
	}
	.sk-music.is-playing .sk-music__bars i {
		animation: sk-bar 1.1s ease-in-out infinite alternate;
	}
	.sk-music__bars i:nth-child(2) {
		animation-delay: -0.4s !important;
		height: 70%;
	}
	.sk-music__bars i:nth-child(3) {
		animation-delay: -0.7s !important;
		height: 50%;
	}
	.sk-music__bars i:nth-child(4) {
		animation-delay: -0.2s !important;
	}
	@keyframes sk-bar {
		from {
			transform: scaleY(0.4);
		}
		to {
			transform: scaleY(1.9);
		}
	}
	.sk-music__bars i {
		transform-origin: bottom;
	}
	@media (prefers-reduced-motion: reduce) {
		.sk-music.is-playing .sk-music__bars i {
			animation: none;
		}
		.sk-gallery__frame img {
			transition: none;
		}
		.sk-arch__layer {
			translate: none;
		}
	}
</style>
