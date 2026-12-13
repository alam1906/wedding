<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import AnggunCover from './AnggunCover.svelte';
	import AnggunCrest from './AnggunCrest.svelte';
	import AnggunSprig from './AnggunSprig.svelte';
	import { deckledEdge } from './botanical.js';
	import { nameScale, pointerParallax } from './motion.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	/** Ribbon unties, vellum slides off, the suite fans away. */
	const OPEN_DELAY = 1250;
	const ids = {
		couple: `${uid}-couple`,
		events: `${uid}-events`,
		story: `${uid}-story`,
		gallery: `${uid}-gallery`,
		rsvp: `${uid}-rsvp`,
		wishes: `${uid}-wishes`,
		gift: `${uid}-gift`,
		closing: `${uid}-closing`,
		guest: `${uid}-guest`,
		message: `${uid}-message`,
		attendance: `${uid}-attendance`
	};
	const edges = {
		hero: deckledEdge(61, 40, 2.4),
		reply: deckledEdge(5, 44, 2.6),
		closing: deckledEdge(19, 50, 3)
	};
	const scale = $derived(nameScale(kit.groom, kit.bride));
	const initials = $derived([kit.groom.charAt(0), kit.bride.charAt(0)] as const);
	const hasTime = (time: string) => /\d/.test(time);
</script>

{#snippet heading(id: string, eyebrow: string, title: string)}
	<header class="ag-head" data-reveal>
		<p class="ag-eyebrow">{eyebrow}</p>
		<h2 {id}>{title}</h2>
		<span class="ag-head__rule" aria-hidden="true"><i></i><b></b><i></i></span>
	</header>
{/snippet}

<main class="ag-theme" style:--ag-name-scale={scale}>
	{#if kit.coverVisible}
		<AnggunCover {kit} openDelay={OPEN_DELAY} />
	{/if}

	{#if kit.opened}
		<div class="ag-content" tabindex="-1" {@attach kit.reveal}>
			<!-- —— Pembuka —— -->
			<section class="ag-hero" aria-label="Pembuka" {@attach pointerParallax}>
				<div class="ag-wrap ag-hero__grid">
					<figure class="ag-hero__visual" data-reveal>
						<div class="ag-hero__vellum" aria-hidden="true"></div>
						<div class="ag-hero__card">
							<div class="ag-hero__paper" aria-hidden="true">
								<span style:clip-path={edges.hero}></span>
							</div>
							<div class="ag-arch">
								<div class="ag-arch__inner">
									{#if wedding.cover_url}
										<img
											src={wedding.cover_url}
											alt={kit.couple}
											width="1200"
											height="800"
											decoding="async"
											fetchpriority="high"
										/>
									{:else}
										<div class="ag-arch__empty">
											<AnggunCrest
												first={initials[0]}
												second={initials[1]}
												sheen={!kit.reducedMotion}
											/>
										</div>
									{/if}
								</div>
							</div>
							<p class="ag-hero__caption" aria-hidden="true">
								{initials[0]}<span>&amp;</span>{initials[1]}
							</p>
						</div>
					</figure>

					<div class="ag-hero__text">
						<p class="ag-eyebrow" data-reveal>Undangan Pernikahan</p>
						<h2 class="ag-hero__names" data-reveal>
							<span class="ag-hero__name">{kit.groom}</span>
							<span class="ag-hero__amp">&amp;</span>
							<span class="ag-hero__name">{kit.bride}</span>
						</h2>
						<p class="ag-hero__lead" data-reveal>
							Dengan memohon rahmat dan ridha Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan
							pernikahan kami pada
						</p>
						<p class="ag-hero__date" data-reveal>{kit.eventDate.date}</p>
						{#if wedding.quote}
							<blockquote class="ag-hero__quote" data-reveal>
								<span class="ag-hero__quote-mark" aria-hidden="true">“</span>
								<p>{wedding.quote}</p>
							</blockquote>
						{/if}
					</div>
				</div>
			</section>

			<div class="ag-divider" aria-hidden="true"><AnggunSprig /></div>

			<!-- —— Mempelai —— -->
			<section class="ag-section ag-couple" aria-labelledby={ids.couple}>
				<div class="ag-wrap">
					{@render heading(ids.couple, 'The Couple', 'Mempelai')}
					<div class="ag-couple__grid">
						{#each kit.people as person, index (person.key)}
							{#if index === 1}
								<span class="ag-couple__amp" aria-hidden="true" data-reveal>&amp;</span>
							{/if}
							<article class="ag-portrait" aria-label={person.role} data-reveal>
								<div class="ag-portrait__mat">
									<div class="ag-portrait__window">
										{#if person.photo}
											<img
												src={person.photo}
												alt={person.name}
												loading="lazy"
												decoding="async"
												width="480"
												height="640"
											/>
										{:else}
											<span class="ag-portrait__initial" aria-hidden="true"
												>{person.name.charAt(0)}</span
											>
										{/if}
									</div>
								</div>
								<p class="ag-eyebrow">{person.role}</p>
								<h3 class="ag-portrait__name">{person.name}</h3>
								{#if person.parents}
									<p class="ag-portrait__parents">
										<em>{person.relationship}</em><br />{person.parents}
									</p>
								{/if}
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- —— Waktu & Tempat —— -->
			<section class="ag-section ag-events" aria-labelledby={ids.events}>
				<div class="ag-wrap">
					{@render heading(ids.events, 'Save the Date', 'Waktu & Tempat')}
					{#if kit.targetDate}
						<div
							class="ag-countdown"
							role="timer"
							aria-label="Hitung mundur hari bahagia"
							data-reveal
						>
							{#each kit.countdownItems as item, index (item.label)}
								{#if index > 0}<span class="ag-countdown__rule" aria-hidden="true"></span>{/if}
								<div class="ag-countdown__unit">
									<strong>{pad(item.value)}</strong><span>{item.label}</span>
								</div>
							{/each}
						</div>
					{/if}
					<div class="ag-details">
						{#each kit.events as event (event.key)}
							<article class="ag-detail" data-reveal>
								<h3 class="ag-detail__title">{event.label}</h3>
								{#if event.calendar}
									<p class="ag-detail__date">
										<span class="ag-detail__weekday">{event.calendar.weekday}</span>
										<span class="ag-detail__day">{event.calendar.day}</span>
										<span class="ag-detail__month">{event.calendar.monthYear}</span>
									</p>
								{:else}
									<p class="ag-detail__plain">{event.date.date}</p>
								{/if}
								<p class="ag-detail__time">
									{hasTime(event.date.time) ? `Pukul ${event.date.time}` : event.date.time}
								</p>
								{#if event.address}
									<p class="ag-detail__address">{event.address}</p>
								{/if}
								{#if event.maps}
									<a
										class="ag-button ag-button--line"
										href={event.maps}
										target="_blank"
										rel="noopener noreferrer">Buka Google Maps</a
									>
								{/if}
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- —— Kisah Kami —— -->
			{#if wedding.stories.length}
				<section class="ag-section ag-story" aria-labelledby={ids.story}>
					<div class="ag-wrap">
						{@render heading(ids.story, 'Our Story', 'Kisah Kami')}
						<ol class="ag-story__list">
							{#each wedding.stories as story, index (story.id)}
								<li
									class="ag-story__item"
									class:is-alt={index % 2 === 1}
									style:--ag-row={index + 1}
									data-reveal
								>
									<span class="ag-story__node" aria-hidden="true"></span>
									<article class="ag-story__card">
										{#if story.image_url}
											<div class="ag-story__photo">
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
										<div class="ag-story__body">
											{#if story.date}
												<p class="ag-story__date">{formatStoryDate(story.date)}</p>
											{/if}
											<h3>{story.title}</h3>
											<p>{story.content}</p>
										</div>
									</article>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			<!-- —— Galeri —— -->
			{#if wedding.gallery.length}
				<section class="ag-section ag-gallery" aria-labelledby={ids.gallery}>
					<div class="ag-wrap">
						{@render heading(ids.gallery, 'Moments', 'Galeri')}
						<div class="ag-gallery__grid">
							{#each wedding.gallery as photo, index (index)}
								<button
									class="ag-gallery__item"
									type="button"
									data-reveal
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<img
										src={photo.url}
										alt={'Foto ' + kit.couple + ' ' + (index + 1)}
										width="600"
										height="800"
										loading="lazy"
										decoding="async"
									/>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/if}

			<!-- —— RSVP & Ucapan —— -->
			<div class="ag-section ag-wrap ag-replies">
				<section class="ag-rsvp" aria-labelledby={ids.rsvp}>
					<div class="ag-reply" data-reveal>
						<div class="ag-reply__paper" aria-hidden="true">
							<span style:clip-path={edges.reply}></span>
						</div>
						<header class="ag-reply__head">
							<p class="ag-eyebrow">R.S.V.P.</p>
							<h2 id={ids.rsvp}>Konfirmasi Kehadiran</h2>
							<p class="ag-reply__ask">
								Mohon konfirmasi kehadiran Bapak/Ibu/Saudara/i pada hari bahagia kami.
							</p>
						</header>

						{#if rsvp.loading}
							<p class="ag-reply__state" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<div class="ag-reply__state">
								<span class="ag-reply__seal" aria-hidden="true"
									>{initials[0]}&amp;{initials[1]}</span
								>
								<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
							</div>
						{:else if !rsvp.guest}
							<div class="ag-reply__state">
								<p role="alert">{rsvp.errorMessage}</p>
								<button class="ag-button ag-button--line" type="button" onclick={rsvp.loadGuest}
									>Coba lagi</button
								>
							</div>
						{:else}
							<form class="ag-form" onsubmit={rsvp.submit}>
								<div class="ag-form__field">
									<label class="ag-form__label" for={ids.guest}>Nama tamu</label>
									<input class="ag-form__name" id={ids.guest} value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="ag-form__choices" disabled={rsvp.sending}>
									<legend class="ag-form__label">Konfirmasi kehadiran</legend>
									<label class="ag-choice" class:chosen={rsvp.attendance === 'attending'}
										><input
											type="radio"
											name={ids.attendance}
											value="attending"
											bind:group={rsvp.attendance}
											required
										/><span>Ya, saya hadir</span></label
									>
									<label class="ag-choice" class:chosen={rsvp.attendance === 'not_attending'}
										><input
											type="radio"
											name={ids.attendance}
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/><span>Maaf, tidak bisa hadir</span></label
									>
								</fieldset>
								<div class="ag-form__field">
									<div class="ag-form__row">
										<label class="ag-form__label" for={ids.message}>Ucapan &amp; Doa</label>
										<span class="ag-form__count">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										class="ag-form__message"
										id={ids.message}
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button class="ag-button ag-button--ink" type="submit" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="ag-form__note" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="ag-form__note" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="ag-wishes" aria-labelledby={ids.wishes}>
					{@render heading(ids.wishes, 'Well Wishes', 'Ucapan & Doa')}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="ag-wishes__viewport"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="ag-note">
								<p class="ag-note__message">{wish.message}</p>
								<footer class="ag-note__by">
									<h3>{wish.name}</h3>
									<span class="ag-note__status" class:is-away={wish.rsvp_status === 'not_attending'}
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</footer>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="ag-wishes__state" role="status">
								Memuat ucapan...
							</p>{/if}
						{#if rsvp.messagesError}
							<p class="ag-wishes__state" role="alert">{rsvp.messagesError}</p>
							<button class="ag-button ag-button--line" type="button" onclick={rsvp.retryMessages}
								>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}
							<p class="ag-wishes__state">Belum ada ucapan.</p>
						{/if}
					</div>
				</section>
			</div>

			<!-- —— Tanda Kasih —— -->
			{#if kit.showGifts}
				<section class="ag-section ag-gift" aria-labelledby={ids.gift}>
					<div class="ag-wrap">
						{@render heading(ids.gift, 'Wedding Gift', 'Tanda Kasih')}
						<p class="ag-intro" data-reveal>
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
						<div class="ag-gift__grid">
							{#each kit.gifts as gift, index (index)}
								<article class="ag-envelope" data-reveal>
									<div class="ag-envelope__back" aria-hidden="true"></div>
									<div class="ag-envelope__card">
										<h3>{gift.provider || gift.name}</h3>
										<p class="ag-envelope__number">{gift.number}</p>
										<p class="ag-envelope__owner">a.n. {gift.owner || gift.name}</p>
									</div>
									<div class="ag-envelope__pocket">
										<div class="ag-envelope__front">
											<button
												class="ag-button ag-button--line"
												type="button"
												onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
											>
										</div>
									</div>
								</article>
							{/each}
						</div>
						<p class="ag-gift__status" role="status">{kit.copyFeedback}</p>
					</div>
				</section>
			{/if}

			<!-- —— Penutup —— -->
			<footer class="ag-closing" aria-labelledby={ids.closing}>
				<div class="ag-closing__card" data-reveal>
					<div class="ag-closing__paper" aria-hidden="true">
						<span style:clip-path={edges.closing}></span>
					</div>
					<div class="ag-closing__crest" aria-hidden="true">
						<AnggunCrest
							first={initials[0]}
							second={initials[1]}
							sheen={!kit.reducedMotion}
							sheenDelay={0.4}
						/>
					</div>
					<h2 id={ids.closing}>Terima Kasih</h2>
					<p class="ag-closing__text">
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<p class="ag-closing__from">Kami yang berbahagia,</p>
					<p class="ag-closing__names">
						<span>{kit.groom}</span> <span class="ag-closing__amp">&amp;</span>
						<span>{kit.bride}</span>
					</p>
					<p class="ag-closing__date">{kit.eventDate.date}</p>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="ag-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="ag-lightbox__bar">
				<p class="ag-lightbox__count">
					{kit.galleryIndex + 1} <span aria-hidden="true">—</span><span class="ag-sr">dari</span>
					{wedding.gallery.length}
				</p>
				<button class="ag-lightbox__button" type="button" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<div class="ag-lightbox__mat">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="ag-lightbox__bar ag-lightbox__bar--nav">
					<button class="ag-lightbox__button" type="button" onclick={kit.previousPhoto}
						>Sebelumnya</button
					>
					<button class="ag-lightbox__button" type="button" onclick={kit.nextPhoto}
						>Berikutnya</button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="ag-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path
						d="M9 17.5V6.2l9-2v11.3M9 17.5a2.5 2.2 0 1 1-5 0a2.5 2.2 0 0 1 5 0Zm9-2a2.5 2.2 0 1 1-5 0a2.5 2.2 0 0 1 5 0Z"
						fill="none"
						stroke="currentColor"
						stroke-width="1.3"
						stroke-linejoin="round"
					/>
				</svg>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Anggun Cormorant';
		src: url('/fonts/elegan/anggun-cormorant-garamond.woff2') format('woff2');
		font-weight: 300 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Anggun Cormorant';
		src: url('/fonts/elegan/anggun-cormorant-garamond-italic.woff2') format('woff2');
		font-weight: 300 700;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Anggun Pinyon';
		src: url('/fonts/elegan/anggun-pinyon-script.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	.ag-theme {
		--ag-linen: #f5efe6;
		--ag-card: #fbf8f2;
		--ag-ink: #3a2f2a;
		--ag-ink-soft: #6b5a50;
		--ag-gold: #a8875a;
		--ag-gold-ink: #7d6139;
		--ag-blush: #d8b7ae;
		--ag-blush-soft: #efe0da;
		--ag-envelope: #ece2d4;
		--ag-serif: 'Anggun Cormorant', 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
		--ag-script: 'Anggun Pinyon', 'Pinyon Script', 'Snell Roundhand', cursive;
		--ag-foil: linear-gradient(
			100deg,
			#7d6139 0%,
			#a8875a 20%,
			#dcc59b 32%,
			#a8875a 44%,
			#86683d 62%,
			#c2a273 80%,
			#8a6b40 100%
		);
		--ag-linen-texture:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='a'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9 0.035' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.28 0 0 0 0 0.2 0.2 0 0 0 -0.06'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23a)'/%3E%3C/svg%3E"),
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='260'%3E%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.035 0.9' numOctaves='2' seed='9' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.36 0 0 0 0 0.28 0 0 0 0 0.2 0.16 0 0 0 -0.05'/%3E%3C/filter%3E%3Crect width='260' height='260' filter='url(%23b)'/%3E%3C/svg%3E"),
			repeating-linear-gradient(0deg, rgb(90 70 50 / 0.022) 0 1px, transparent 1px 3px),
			repeating-linear-gradient(90deg, rgb(90 70 50 / 0.018) 0 1px, transparent 1px 3px);
		--ag-gutter: clamp(1.1rem, 4.5vw, 3rem);
		--ag-ease: cubic-bezier(0.22, 0.7, 0.2, 1);
		--ag-paper-shadow: 0 1px 1px rgb(58 47 42 / 0.07), 0 16px 32px -18px rgb(58 47 42 / 0.32);

		position: relative;
		min-height: 100vh;
		overflow-x: clip;
		background-color: var(--ag-linen);
		background-image: var(--ag-linen-texture);
		color: var(--ag-ink);
		font-family: var(--ag-serif);
		font-size: 1.1875rem;
		font-weight: 500;
		line-height: 1.6;
		font-variant-numeric: lining-nums;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
	}
	.ag-theme :where(h2, h3, p, blockquote, figure, ol) {
		margin: 0;
	}

	.ag-content:focus {
		outline: none;
	}
	.ag-wrap {
		width: min(100% - 2 * var(--ag-gutter), 72rem);
		margin-inline: auto;
	}
	.ag-section {
		padding-block: clamp(3.75rem, 8vw, 6rem);
	}
	.ag-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* —— shared type —— */
	.ag-eyebrow {
		margin: 0 0 0.7rem;
		padding-left: 0.32em;
		font-size: 0.8rem;
		font-weight: 600;
		letter-spacing: 0.32em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--ag-gold-ink);
	}
	.ag-head {
		margin-bottom: clamp(2.5rem, 6vw, 4rem);
		text-align: center;
	}
	.ag-head h2 {
		font-size: clamp(2.6rem, 6.4vw, 4.25rem);
		font-style: italic;
		font-weight: 300;
		line-height: 1.05;
		letter-spacing: -0.005em;
		text-wrap: balance;
	}
	.ag-head__rule {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		margin-top: 1.25rem;
	}
	.ag-head__rule i {
		width: clamp(2.5rem, 8vw, 4.5rem);
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--ag-gold));
	}
	.ag-head__rule i:last-child {
		background: linear-gradient(90deg, var(--ag-gold), transparent);
	}
	.ag-head__rule b {
		width: 0.42rem;
		height: 0.42rem;
		rotate: 45deg;
		border: 1px solid var(--ag-gold);
	}
	.ag-intro {
		max-width: 34rem;
		margin: -1rem auto clamp(2.5rem, 6vw, 3.5rem);
		font-style: italic;
		font-size: 1.2rem;
		text-align: center;
		color: var(--ag-ink-soft);
		text-wrap: pretty;
	}
	.ag-divider {
		padding-inline: var(--ag-gutter);
		opacity: 0.9;
	}

	.ag-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 2.875rem;
		padding: 0.7rem 1.5rem;
		border: 1px solid var(--ag-gold);
		background: transparent;
		color: var(--ag-ink);
		font: inherit;
		font-size: 0.8rem;
		font-weight: 600;
		letter-spacing: 0.22em;
		line-height: 1.3;
		text-align: center;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color 0.35s ease,
			color 0.35s ease,
			border-color 0.35s ease;
	}
	.ag-button--line {
		box-shadow:
			inset 0 0 0 3px var(--ag-card),
			inset 0 0 0 4px rgb(168 135 90 / 0.4);
		background: var(--ag-card);
	}
	.ag-button--line:hover {
		background: var(--ag-ink);
		border-color: var(--ag-ink);
		color: var(--ag-card);
		box-shadow:
			inset 0 0 0 3px var(--ag-ink),
			inset 0 0 0 4px rgb(220 197 155 / 0.6);
	}
	.ag-button--ink {
		width: 100%;
		background: var(--ag-ink);
		border-color: var(--ag-ink);
		color: var(--ag-card);
		box-shadow:
			inset 0 0 0 3px var(--ag-ink),
			inset 0 0 0 4px rgb(220 197 155 / 0.55);
	}
	.ag-button--ink:hover:not(:disabled) {
		background: #2b221e;
	}
	.ag-button:disabled {
		opacity: 0.6;
		cursor: progress;
	}
	.ag-theme :is(a, button, input, textarea, [tabindex='0']):focus-visible {
		outline: 2px solid var(--ag-ink);
		outline-offset: 3px;
	}

	/* —— reveal —— */
	[data-reveal] {
		transition:
			opacity 1s var(--ag-ease) var(--ag-delay, 0s),
			translate 1.15s var(--ag-ease) var(--ag-delay, 0s);
	}
	[data-reveal]:not(.is-in) {
		opacity: 0;
		translate: 0 1.5rem;
	}

	/* —— hero —— */
	.ag-hero {
		--px: 0;
		--py: 0;
		padding-block: clamp(2.75rem, 7vw, 6rem) clamp(3rem, 7vw, 5rem);
	}
	.ag-hero__grid {
		display: grid;
		gap: clamp(2.75rem, 6vw, 5.5rem);
		align-items: center;
	}
	.ag-hero__visual {
		position: relative;
		justify-self: center;
		width: min(100%, 25rem);
		margin-top: 0.75rem;
	}
	.ag-hero__vellum {
		position: absolute;
		inset: -3% 9% 7% 0;
		rotate: -4.5deg;
		background:
			linear-gradient(
				120deg,
				rgb(255 255 255 / 0) 30%,
				rgb(255 255 255 / 0.45) 48%,
				rgb(255 255 255 / 0) 62%
			),
			rgb(252 250 245 / 0.5);
		border: 1px solid rgb(255 255 255 / 0.7);
		box-shadow: 0 10px 24px -16px rgb(58 47 42 / 0.3);
		translate: calc(var(--px) * -14px) calc(var(--py) * -10px);
		transition: translate 1s var(--ag-ease);
	}
	.ag-hero__card {
		position: relative;
		padding: clamp(0.85rem, 3.4vw, 1.35rem) clamp(0.85rem, 3.4vw, 1.35rem) 0;
		rotate: 1.4deg;
		translate: calc(var(--px) * 6px) calc(var(--py) * 5px);
		transition: translate 1s var(--ag-ease);
	}
	.ag-hero__paper {
		position: absolute;
		inset: 0;
		filter: drop-shadow(0 1px 1px rgb(58 47 42 / 0.08))
			drop-shadow(0 22px 30px rgb(58 47 42 / 0.16));
	}
	.ag-hero__paper span,
	.ag-reply__paper span,
	.ag-closing__paper span {
		display: block;
		height: 100%;
		background:
			radial-gradient(ellipse at 25% 0%, rgb(255 255 255 / 0.65), transparent 60%), var(--ag-card);
		box-shadow: inset 0 0 7px rgb(150 120 90 / 0.18);
	}
	.ag-arch {
		position: relative;
		padding: 0.4rem;
		border: 1px solid rgb(168 135 90 / 0.75);
		border-radius: 999px 999px 0 0;
	}
	.ag-arch__inner {
		position: relative;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border: 1px solid rgb(168 135 90 / 0.5);
		border-radius: 999px 999px 0 0;
		background: var(--ag-blush-soft);
	}
	.ag-arch__inner img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 30%;
		scale: 1.001;
		transition: scale 2.4s var(--ag-ease);
	}
	.ag-hero__visual:not(.is-in) .ag-arch__inner img {
		scale: 1.08;
	}
	.ag-arch__empty {
		display: grid;
		place-items: center;
		height: 100%;
		padding: 18%;
		background: radial-gradient(circle at 50% 45%, var(--ag-card), var(--ag-blush-soft));
	}
	.ag-hero__caption {
		position: relative;
		padding: 0.9rem 0 1rem;
		font-style: italic;
		font-weight: 300;
		font-size: 1.35rem;
		line-height: 1;
		text-align: center;
		letter-spacing: 0.06em;
		color: var(--ag-gold-ink);
	}
	.ag-hero__caption span {
		margin-inline: 0.35em;
		font-size: 0.8em;
	}

	.ag-hero__text {
		text-align: center;
	}
	.ag-hero__names {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-block: 0.35rem 1.35rem;
		font-family: var(--ag-script);
		font-weight: 400;
		font-size: clamp(2.1rem, calc(clamp(3.1rem, 7.4vw, 5.6rem) * var(--ag-name-scale)), 5.6rem);
		line-height: 1.12;
		--ag-delay: 0.12s;
	}
	.ag-hero__name {
		max-width: 100%;
		padding-inline: 0.2em;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.ag-hero__amp {
		margin-block: -0.15em -0.05em;
		padding: 0 0.3em;
		font-family: var(--ag-serif);
		font-style: italic;
		font-weight: 300;
		font-size: max(0.5em, 1.6rem);
		background: var(--ag-foil);
		background-size: 220% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		animation: ag-foil-sheen 9s ease-in-out 1.2s infinite;
	}
	.ag-hero__lead {
		max-width: 27rem;
		margin-inline: auto;
		font-style: italic;
		font-size: 1.15rem;
		color: var(--ag-ink-soft);
		text-wrap: balance;
		--ag-delay: 0.22s;
	}
	.ag-hero__date {
		display: inline-block;
		margin-top: 1rem;
		padding: 0.55rem 0.2rem 0.5rem 0.5rem;
		border-block: 1px solid rgb(168 135 90 / 0.55);
		font-size: 0.9rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		--ag-delay: 0.3s;
	}
	.ag-hero__quote {
		position: relative;
		max-width: 31rem;
		margin: clamp(2.25rem, 5vw, 3rem) auto 0;
		padding: 1.4rem clamp(1.25rem, 4vw, 2rem) 1.6rem;
		background: rgb(252 250 245 / 0.62);
		border: 1px solid rgb(255 255 255 / 0.8);
		box-shadow:
			0 1px 0 rgb(168 135 90 / 0.25),
			0 14px 26px -20px rgb(58 47 42 / 0.4);
		--ag-delay: 0.4s;
	}
	.ag-hero__quote p {
		font-style: italic;
		font-size: 1.08rem;
		line-height: 1.65;
		color: var(--ag-ink-soft);
		text-wrap: pretty;
	}
	.ag-hero__quote-mark {
		display: block;
		height: 1.6rem;
		margin-bottom: 0.4rem;
		font-size: 3.4rem;
		font-weight: 300;
		line-height: 1;
		color: var(--ag-gold);
	}

	/* —— couple —— */
	.ag-couple__grid {
		display: grid;
		justify-items: center;
		gap: 1.25rem;
	}
	.ag-couple__amp {
		padding: 0 0.3em;
		font-style: italic;
		font-weight: 300;
		font-size: clamp(3.75rem, 9vw, 6rem);
		line-height: 1;
		background: var(--ag-foil);
		background-size: 220% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		animation: ag-foil-sheen 9s ease-in-out 2s infinite;
	}
	.ag-portrait {
		position: relative;
		width: min(100%, 24rem);
		padding: clamp(1.6rem, 5vw, 2.25rem) clamp(1.25rem, 5vw, 2rem) clamp(1.9rem, 5vw, 2.5rem);
		background: var(--ag-card);
		box-shadow: var(--ag-paper-shadow);
		text-align: center;
	}
	.ag-portrait::before,
	.ag-portrait::after {
		content: '';
		position: absolute;
		pointer-events: none;
		border: 1px solid rgb(168 135 90 / 0.55);
	}
	.ag-portrait::before {
		inset: 0.55rem;
	}
	.ag-portrait::after {
		inset: 0.8rem;
		border-color: rgb(168 135 90 / 0.3);
	}
	.ag-portrait__mat {
		width: min(80%, 15rem);
		margin: 0.6rem auto 1.5rem;
		padding: 0.4rem;
		border: 1px solid rgb(168 135 90 / 0.7);
		border-radius: 50%;
	}
	.ag-portrait__window {
		display: grid;
		place-items: center;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border-radius: 50%;
		background: radial-gradient(circle at 50% 40%, var(--ag-card), var(--ag-blush-soft));
	}
	.ag-portrait__window img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 28%;
		transition: scale 2.2s var(--ag-ease);
	}
	.ag-portrait:not(.is-in) .ag-portrait__window img {
		scale: 1.1;
	}
	.ag-portrait__initial {
		font-style: italic;
		font-weight: 300;
		font-size: clamp(4.5rem, 14vw, 6.5rem);
		line-height: 1;
		color: var(--ag-gold-ink);
	}
	.ag-portrait__name {
		margin-top: -0.15rem;
		padding-inline: 0.15em;
		font-family: var(--ag-script);
		font-weight: 400;
		font-size: clamp(1.9rem, calc(clamp(2.5rem, 5.6vw, 3.25rem) * var(--ag-name-scale)), 3.25rem);
		line-height: 1.2;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.ag-portrait__parents {
		margin-top: 0.85rem;
		font-size: 1.08rem;
		line-height: 1.55;
		color: var(--ag-ink-soft);
		text-wrap: balance;
	}
	.ag-portrait__parents em {
		font-size: 0.98rem;
	}

	/* —— events —— */
	.ag-countdown {
		display: flex;
		justify-content: center;
		align-items: stretch;
		gap: clamp(0.55rem, 3vw, 2.75rem);
		margin: 0 auto clamp(3rem, 7vw, 4.5rem);
	}
	.ag-countdown__unit {
		display: grid;
		justify-items: center;
		gap: 0.35rem;
		min-width: 3.4rem;
	}
	.ag-countdown__unit strong {
		font-size: clamp(2.5rem, 8.6vw, 4.5rem);
		font-weight: 300;
		line-height: 1;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.ag-countdown__unit span {
		font-size: 0.74rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--ag-gold-ink);
		padding-left: 0.26em;
	}
	.ag-countdown__rule {
		width: 1px;
		background: linear-gradient(transparent, var(--ag-gold) 30%, var(--ag-gold) 70%, transparent);
	}
	.ag-details {
		display: grid;
		gap: clamp(1.5rem, 4vw, 2.5rem);
		max-width: 60rem;
		margin-inline: auto;
	}
	.ag-detail {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: clamp(2.4rem, 6vw, 3.4rem) clamp(1.5rem, 5vw, 2.75rem) clamp(2.2rem, 5vw, 3rem);
		background:
			radial-gradient(ellipse at 50% 0%, rgb(255 255 255 / 0.7), transparent 65%), var(--ag-card);
		box-shadow: var(--ag-paper-shadow);
		text-align: center;
		--ag-delay: 0.08s;
	}
	.ag-detail + .ag-detail {
		--ag-delay: 0.2s;
	}
	/* Debossed double rule: shadow on the upper lip, highlight on the lower one. */
	.ag-detail::before,
	.ag-detail::after {
		content: '';
		position: absolute;
		pointer-events: none;
		border: 1px solid rgb(168 135 90 / 0.4);
		box-shadow:
			1px 1px 0 rgb(255 255 255 / 0.95),
			inset 1px 1px 0 rgb(255 255 255 / 0.95);
	}
	.ag-detail::before {
		inset: 0.65rem;
	}
	.ag-detail::after {
		inset: 0.95rem;
		border-color: rgb(168 135 90 / 0.22);
	}
	.ag-detail__title {
		font-size: clamp(2rem, 5vw, 2.6rem);
		font-style: italic;
		font-weight: 300;
		line-height: 1.1;
	}
	.ag-detail__date {
		display: grid;
		justify-items: center;
		margin: 1.25rem 0 0.4rem;
		text-shadow:
			0 1px 0 rgb(255 255 255 / 0.95),
			0 -1px 0 rgb(58 47 42 / 0.1);
	}
	.ag-detail__weekday,
	.ag-detail__month,
	.ag-detail__time {
		font-size: 0.86rem;
		font-weight: 600;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		padding-left: 0.28em;
	}
	.ag-detail__day {
		margin-block: 0.1rem -0.05rem;
		font-size: clamp(4.5rem, 13vw, 6.25rem);
		font-weight: 300;
		line-height: 1;
		color: var(--ag-ink);
	}
	.ag-detail__weekday,
	.ag-detail__month {
		color: var(--ag-gold-ink);
	}
	.ag-detail__plain {
		margin-top: 1.2rem;
		font-size: 1.25rem;
	}
	.ag-detail__time {
		position: relative;
		margin-top: 0.9rem;
		padding-block: 0.85rem 0;
		color: var(--ag-ink);
	}
	.ag-detail__time::before {
		content: '';
		position: absolute;
		top: 0;
		left: 50%;
		width: 2.5rem;
		height: 1px;
		translate: -50% 0;
		background: var(--ag-gold);
	}
	.ag-detail__address {
		max-width: 22rem;
		margin-top: 0.85rem;
		font-style: italic;
		font-size: 1.1rem;
		line-height: 1.5;
		color: var(--ag-ink-soft);
		text-wrap: balance;
	}
	.ag-detail .ag-button {
		margin-top: 1.6rem;
	}

	/* —— story —— */
	.ag-story__list {
		position: relative;
		display: grid;
		gap: clamp(1.75rem, 4vw, 2.75rem);
		max-width: 62rem;
		margin-inline: auto;
		padding: 0;
		list-style: none;
	}
	.ag-story__list::before {
		content: '';
		position: absolute;
		top: 0.5rem;
		bottom: 0.5rem;
		left: 0.6rem;
		width: 3px;
		background: radial-gradient(circle, var(--ag-gold) 1px, transparent 1.4px) center top / 3px 9px
			repeat-y;
	}
	.ag-story__item {
		position: relative;
		padding-left: 2.25rem;
	}
	.ag-story__node {
		position: absolute;
		top: 2.25rem;
		left: calc(0.6rem + 1.5px - 0.4rem);
		width: 0.8rem;
		height: 0.8rem;
		rotate: 45deg;
		border: 1px solid var(--ag-gold);
		background: var(--ag-linen);
		box-shadow: 0 0 0 3px var(--ag-linen);
	}
	.ag-story__node::after {
		content: '';
		position: absolute;
		inset: 2px;
		background: var(--ag-gold);
	}
	.ag-story__card {
		padding: clamp(0.6rem, 2vw, 0.8rem);
		background: var(--ag-card);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.9),
			inset 0 0 0 1px rgb(168 135 90 / 0.14),
			var(--ag-paper-shadow);
	}
	.ag-story__photo {
		aspect-ratio: 3 / 2;
		overflow: hidden;
		outline: 1px solid rgb(168 135 90 / 0.35);
		outline-offset: -1px;
	}
	.ag-story__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 2s var(--ag-ease);
	}
	.ag-story__item:not(.is-in) .ag-story__photo img {
		scale: 1.08;
	}
	.ag-story__body {
		padding: clamp(1.1rem, 3vw, 1.5rem) clamp(0.6rem, 2.4vw, 1.1rem) clamp(0.7rem, 2vw, 1rem);
	}
	.ag-story__date {
		font-style: italic;
		font-size: 1.05rem;
		color: var(--ag-gold-ink);
	}
	.ag-story__body h3 {
		margin: 0.15rem 0 0.5rem;
		font-size: clamp(1.6rem, 4vw, 2rem);
		font-weight: 400;
		line-height: 1.15;
	}
	.ag-story__body p:last-child {
		color: var(--ag-ink-soft);
		font-size: 1.08rem;
		text-wrap: pretty;
	}

	/* —— gallery —— */
	.ag-gallery__grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(0.75rem, 2.6vw, 1.75rem);
	}
	.ag-gallery__item {
		position: relative;
		aspect-ratio: 4 / 5;
		padding: clamp(0.35rem, 1vw, 0.55rem);
		border: 0;
		background: var(--ag-card);
		box-shadow: var(--ag-paper-shadow);
		cursor: zoom-in;
		overflow: hidden;
	}
	.ag-gallery__item:nth-child(3n + 1),
	.ag-gallery__item:last-child:nth-child(3n + 2) {
		grid-column: span 2;
		aspect-ratio: 3 / 2;
	}
	.ag-gallery__item img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		clip-path: inset(0);
		transition:
			clip-path 1.4s var(--ag-ease),
			scale 1.8s var(--ag-ease),
			filter 0.6s ease;
	}
	.ag-gallery__item:not(.is-in) img {
		clip-path: inset(0 0 100% 0);
		scale: 1.06;
	}
	.ag-gallery__item:hover img {
		filter: brightness(1.04) saturate(1.04);
	}
	.ag-gallery__item::after {
		content: '';
		position: absolute;
		inset: clamp(0.35rem, 1vw, 0.55rem);
		pointer-events: none;
		box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.35);
	}

	/* —— RSVP —— */
	.ag-replies {
		display: grid;
		gap: clamp(4rem, 10vw, 5rem);
		align-items: start;
	}
	.ag-reply {
		position: relative;
		isolation: isolate;
		max-width: 36rem;
		margin-inline: auto;
		padding: clamp(2.5rem, 7vw, 3.5rem) clamp(1.5rem, 6vw, 3rem) clamp(2.25rem, 6vw, 3rem);
	}
	.ag-reply__paper,
	.ag-closing__paper {
		position: absolute;
		inset: 0;
		z-index: -1;
		filter: drop-shadow(0 1px 1px rgb(58 47 42 / 0.08))
			drop-shadow(0 18px 28px rgb(58 47 42 / 0.13));
	}
	.ag-reply::before {
		content: '';
		position: absolute;
		inset: 0.7rem;
		z-index: -1;
		pointer-events: none;
		border: 1px solid rgb(168 135 90 / 0.4);
	}
	.ag-reply__head {
		text-align: center;
	}
	.ag-reply__head h2 {
		font-size: clamp(2.1rem, 5.6vw, 2.9rem);
		font-style: italic;
		font-weight: 300;
		line-height: 1.1;
		text-wrap: balance;
	}
	.ag-reply__ask {
		max-width: 24rem;
		margin: 0.75rem auto 0;
		font-style: italic;
		font-size: 1.08rem;
		color: var(--ag-ink-soft);
		text-wrap: balance;
	}
	.ag-reply__state {
		display: grid;
		justify-items: center;
		gap: 1.1rem;
		margin-top: 1.75rem;
		padding-top: 1.6rem;
		border-top: 1px solid rgb(168 135 90 / 0.3);
		text-align: center;
		font-size: 1.1rem;
	}
	.ag-reply__seal {
		display: grid;
		place-items: center;
		width: 4rem;
		height: 4rem;
		border: 1px solid var(--ag-gold);
		border-radius: 50%;
		box-shadow:
			inset 0 0 0 3px var(--ag-card),
			inset 0 0 0 4px rgb(168 135 90 / 0.4);
		font-style: italic;
		font-weight: 300;
		font-size: 1.3rem;
		color: var(--ag-gold-ink);
	}
	.ag-form {
		display: grid;
		gap: 1.6rem;
		margin-top: 1.9rem;
		padding-top: 1.75rem;
		border-top: 1px solid rgb(168 135 90 / 0.3);
	}
	.ag-form__field {
		display: grid;
		gap: 0.35rem;
	}
	.ag-form__label {
		font-size: 0.76rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--ag-gold-ink);
	}
	.ag-form__row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}
	.ag-form__count {
		font-size: 0.85rem;
		font-style: italic;
		color: var(--ag-ink-soft);
		font-variant-numeric: tabular-nums;
	}
	.ag-form__name {
		width: 100%;
		min-height: 2.75rem;
		padding: 0.25rem 0.1rem;
		border: 0;
		border-bottom: 1px solid rgb(168 135 90 / 0.6);
		border-radius: 0;
		background: transparent;
		color: var(--ag-ink);
		font: inherit;
		font-size: 1.35rem;
		font-weight: 500;
	}
	.ag-form__choices {
		display: grid;
		gap: 0.7rem;
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.ag-form__choices legend {
		margin-bottom: 0.6rem;
		padding: 0;
	}
	.ag-choice {
		display: flex;
		align-items: center;
		gap: 0.95rem;
		min-height: 3.1rem;
		padding: 0.55rem 1rem;
		border: 1px solid rgb(168 135 90 / 0.4);
		background: rgb(255 255 255 / 0.35);
		font-size: 1.15rem;
		cursor: pointer;
		transition:
			border-color 0.3s ease,
			background-color 0.3s ease;
	}
	.ag-choice:hover {
		border-color: var(--ag-gold);
	}
	.ag-choice.chosen {
		border-color: var(--ag-ink);
		background: rgb(58 47 42 / 0.035);
	}
	.ag-choice input {
		flex: none;
		appearance: none;
		width: 0.95rem;
		height: 0.95rem;
		margin: 0 0.15rem;
		rotate: 45deg;
		border: 1px solid var(--ag-gold-ink);
		background: transparent;
		transition:
			background-color 0.25s ease,
			box-shadow 0.25s ease;
	}
	.ag-choice input:checked {
		background: var(--ag-ink);
		border-color: var(--ag-ink);
		box-shadow: inset 0 0 0 2px var(--ag-card);
	}
	.ag-form__message {
		width: 100%;
		min-height: 8rem;
		padding: 0 0.2rem;
		border: 0;
		border-radius: 0;
		resize: vertical;
		background: repeating-linear-gradient(
			transparent 0 calc(2.1rem - 1px),
			rgb(168 135 90 / 0.4) calc(2.1rem - 1px) 2.1rem
		);
		background-attachment: local;
		color: var(--ag-ink);
		font: inherit;
		font-style: italic;
		font-size: 1.15rem;
		line-height: 2.1rem;
	}
	.ag-form__note {
		font-style: italic;
		text-align: center;
	}

	/* —— wishes —— */
	.ag-wishes .ag-head {
		margin-bottom: 2rem;
	}
	.ag-wishes .ag-head h2 {
		font-size: clamp(2.1rem, 5.6vw, 2.9rem);
	}
	.ag-wishes__viewport {
		display: grid;
		gap: 1.1rem;
		max-height: min(34rem, 72vh);
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 1rem clamp(0.4rem, 2vw, 1rem) 1.75rem;
		scrollbar-width: thin;
		scrollbar-color: rgb(168 135 90 / 0.6) transparent;
		mask-image: linear-gradient(transparent, #000 1rem, #000 calc(100% - 2rem), transparent);
	}
	.ag-note {
		position: relative;
		padding: 1.3rem 1.4rem 1.1rem;
		background: linear-gradient(transparent 0 calc(100% - 1px), transparent), var(--ag-card);
		box-shadow:
			0 1px 1px rgb(58 47 42 / 0.06),
			0 10px 20px -14px rgb(58 47 42 / 0.35);
		rotate: -0.5deg;
	}
	.ag-note:nth-child(even) {
		rotate: 0.6deg;
		background: #fdfaf5;
	}
	.ag-note::before {
		content: '';
		position: absolute;
		top: -0.35rem;
		left: 50%;
		width: 3.2rem;
		height: 0.8rem;
		translate: -50% 0;
		rotate: -2deg;
		background: rgb(216 183 174 / 0.45);
		box-shadow: 0 1px 1px rgb(58 47 42 / 0.05);
	}
	.ag-note__message {
		font-style: italic;
		font-size: 1.15rem;
		line-height: 1.55;
		overflow-wrap: anywhere;
		text-wrap: pretty;
	}
	.ag-note__by {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem 1rem;
		margin-top: 0.85rem;
	}
	.ag-note__by h3 {
		font-size: 0.8rem;
		font-weight: 600;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ag-gold-ink);
		overflow-wrap: anywhere;
	}
	.ag-note__by h3::before {
		content: '— ';
		letter-spacing: 0;
	}
	.ag-note__status {
		padding: 0.1rem 0.6rem;
		border: 1px solid rgb(168 135 90 / 0.45);
		border-radius: 999px;
		font-size: 0.85rem;
		font-style: italic;
		color: var(--ag-ink-soft);
	}
	.ag-note__status.is-away {
		border-color: rgb(156 111 98 / 0.4);
	}
	.ag-wishes__state {
		font-style: italic;
		text-align: center;
		color: var(--ag-ink-soft);
	}

	/* —— gift —— */
	.ag-gift__grid {
		display: grid;
		grid-template-columns: minmax(0, 25rem);
		justify-content: center;
		gap: clamp(2.5rem, 6vw, 3rem) clamp(1.5rem, 4vw, 3rem);
	}
	.ag-envelope {
		position: relative;
		isolation: isolate;
		display: grid;
		padding-top: 3.75rem;
		--ag-delay: 0.05s;
	}
	.ag-envelope + .ag-envelope {
		--ag-delay: 0.18s;
	}
	.ag-envelope__back {
		position: absolute;
		inset: 8.5rem 0 0;
		z-index: -1;
		background: linear-gradient(#e6d9c7, var(--ag-envelope));
		box-shadow: var(--ag-paper-shadow);
	}
	.ag-envelope__back::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: calc(100% - 1px);
		height: 8rem;
		clip-path: polygon(0 100%, 50% 0, 100% 100%);
		background:
			radial-gradient(circle, rgb(255 255 255 / 0.4) 0.8px, transparent 1.3px) 0 0 / 9px 9px,
			linear-gradient(#e6cfc8, var(--ag-blush));
	}
	.ag-envelope__card {
		position: relative;
		margin-inline: clamp(0.9rem, 4vw, 1.35rem);
		padding: 1.9rem 1.25rem 4rem;
		background: var(--ag-card);
		box-shadow:
			0 -1px 0 rgb(255 255 255 / 0.9),
			0 -6px 16px -10px rgb(58 47 42 / 0.25);
		text-align: center;
	}
	.ag-envelope__card::before {
		content: '';
		position: absolute;
		inset: 0.5rem 0.5rem 0;
		border: 1px solid rgb(168 135 90 / 0.4);
		border-bottom: 0;
		pointer-events: none;
	}
	.ag-envelope__card h3 {
		font-size: 1.6rem;
		font-style: italic;
		font-weight: 400;
		line-height: 1.2;
	}
	.ag-envelope__number {
		margin-top: 0.55rem;
		font-size: clamp(1.45rem, 5.6vw, 1.75rem);
		font-weight: 500;
		letter-spacing: 0.12em;
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: anywhere;
	}
	.ag-envelope__owner {
		margin-top: 0.2rem;
		font-style: italic;
		color: var(--ag-ink-soft);
	}
	.ag-envelope__pocket {
		position: relative;
		margin-top: -3rem;
		filter: drop-shadow(0 -1px 0 rgb(120 96 70 / 0.22)) drop-shadow(0 -3px 5px rgb(58 47 42 / 0.06));
	}
	.ag-envelope__front {
		display: flex;
		justify-content: center;
		padding: 2.9rem 1rem 1.5rem;
		clip-path: polygon(0 0, 50% 2.1rem, 100% 0, 100% 100%, 0 100%);
		background:
			linear-gradient(
					to bottom right,
					transparent 49.8%,
					rgb(150 120 90 / 0.12) 50%,
					transparent 50.3%
				)
				left bottom / 50% 100% no-repeat,
			linear-gradient(
					to bottom left,
					transparent 49.8%,
					rgb(150 120 90 / 0.12) 50%,
					transparent 50.3%
				)
				right bottom / 50% 100% no-repeat,
			linear-gradient(#f1e8dc, #e9ddcc);
	}
	.ag-gift__status {
		min-height: 1.6em;
		margin-top: 1.75rem;
		font-style: italic;
		text-align: center;
		color: var(--ag-ink-soft);
	}

	/* —— closing —— */
	.ag-closing {
		padding: clamp(3rem, 8vw, 5rem) var(--ag-gutter) clamp(5.5rem, 11vw, 8rem);
	}
	.ag-closing__card {
		position: relative;
		isolation: isolate;
		max-width: 40rem;
		margin-inline: auto;
		padding: clamp(2.5rem, 7vw, 4rem) clamp(1.5rem, 6vw, 4rem);
		text-align: center;
	}
	.ag-closing__card::before {
		content: '';
		position: absolute;
		inset: 0.75rem;
		z-index: -1;
		border: 1px solid rgb(168 135 90 / 0.4);
		box-shadow:
			inset 0 0 0 4px var(--ag-card),
			inset 0 0 0 5px rgb(168 135 90 / 0.2);
	}
	.ag-closing__crest {
		width: clamp(8rem, 30vw, 11rem);
		margin: 0 auto 1.5rem;
	}
	.ag-closing h2 {
		font-size: clamp(2.6rem, 7vw, 3.75rem);
		font-style: italic;
		font-weight: 300;
		line-height: 1.05;
	}
	.ag-closing__text {
		max-width: 28rem;
		margin: 1rem auto 0;
		color: var(--ag-ink-soft);
		text-wrap: balance;
	}
	.ag-closing__from {
		margin-top: 1.75rem;
		font-style: italic;
		color: var(--ag-ink-soft);
	}
	.ag-closing__names {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-top: 0.2rem;
		font-family: var(--ag-script);
		font-size: clamp(2rem, calc(clamp(2.6rem, 6.4vw, 3.6rem) * var(--ag-name-scale)), 3.6rem);
		line-height: 1.25;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.ag-closing__names > span {
		max-width: 100%;
		text-wrap: balance;
	}
	.ag-closing__amp {
		margin-block: -0.1em;
		font-family: var(--ag-serif);
		font-style: italic;
		font-weight: 300;
		font-size: max(0.55em, 1.5rem);
		line-height: 1.2;
		color: var(--ag-gold-ink);
	}
	.ag-closing__date {
		margin-top: 0.9rem;
		font-size: 0.82rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--ag-gold-ink);
	}

	/* —— lightbox —— */
	.ag-lightbox {
		width: min(100% - 1.5rem, 64rem);
		max-width: none;
		max-height: none;
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--ag-card);
		font-family: var(--ag-serif);
		overflow: visible;
	}
	.ag-lightbox::backdrop {
		background: rgb(36 28 24 / 0.9);
	}
	.ag-lightbox__bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-block: 0.6rem;
	}
	.ag-lightbox__bar--nav {
		justify-content: center;
	}
	.ag-lightbox__count {
		font-size: 0.85rem;
		font-weight: 600;
		letter-spacing: 0.26em;
	}
	.ag-lightbox__button {
		min-height: 2.75rem;
		padding: 0.5rem 1.15rem;
		border: 1px solid rgb(220 197 155 / 0.6);
		background: transparent;
		color: var(--ag-card);
		font: inherit;
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.ag-lightbox__button:hover {
		background: rgb(251 248 242 / 0.1);
	}
	.ag-lightbox__button:focus-visible {
		outline: 2px solid var(--ag-card);
		outline-offset: 3px;
	}
	.ag-lightbox__mat {
		display: grid;
		place-items: center;
		padding: clamp(0.4rem, 1.2vw, 0.75rem);
		background: var(--ag-card);
		box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.6);
	}
	.ag-lightbox__mat img {
		display: block;
		max-width: 100%;
		max-height: calc(100svh - 10rem);
		object-fit: contain;
	}

	/* —— music —— */
	.ag-music {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		padding: 0;
		border: 1px solid var(--ag-gold);
		border-radius: 50%;
		background: var(--ag-card);
		box-shadow:
			inset 0 0 0 3px var(--ag-card),
			inset 0 0 0 4px rgb(168 135 90 / 0.35),
			var(--ag-paper-shadow);
		color: var(--ag-ink);
		cursor: pointer;
	}
	.ag-music svg {
		width: 1.35rem;
		height: 1.35rem;
	}
	.ag-music::after {
		content: '';
		position: absolute;
		inset: -5px;
		border: 1px dashed rgb(168 135 90 / 0.6);
		border-radius: 50%;
		opacity: 0;
		transition: opacity 0.4s ease;
	}
	.ag-music.is-playing::after {
		opacity: 1;
		animation: ag-turn 14s linear infinite;
	}

	@keyframes ag-foil-sheen {
		0%,
		100% {
			background-position: 0% 50%;
		}
		50% {
			background-position: 100% 50%;
		}
	}
	@keyframes ag-turn {
		to {
			rotate: 360deg;
		}
	}

	/* —— larger screens —— */
	@media (min-width: 36rem) and (max-width: 51.99rem) {
		.ag-story__card {
			display: grid;
			grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
			align-items: center;
		}
		.ag-story__photo {
			aspect-ratio: 4 / 5;
		}
		.ag-story__body {
			padding-inline: clamp(1.1rem, 3vw, 1.75rem);
		}
	}
	@media (min-width: 40rem) {
		.ag-gift__grid:has(> :nth-child(2)) {
			grid-template-columns: repeat(2, minmax(0, 25rem));
		}
	}
	@media (min-width: 45rem) {
		.ag-hero__visual {
			width: min(100%, 27rem);
		}
		.ag-couple__grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			gap: clamp(0.25rem, 1.5vw, 1.5rem);
			max-width: 62rem;
			margin-inline: auto;
		}
		.ag-couple__amp {
			padding: 0 0.1em;
		}
		.ag-portrait {
			align-self: stretch;
			justify-self: end;
			width: min(100%, 26rem);
			rotate: -1deg;
		}
		.ag-portrait:last-child {
			justify-self: start;
			rotate: 1deg;
		}
		.ag-details {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.ag-gallery__grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-auto-rows: clamp(14rem, 30vw, 24rem);
		}
		.ag-gallery__item,
		.ag-gallery__item:nth-child(3n + 1),
		.ag-gallery__item:last-child:nth-child(3n + 2) {
			aspect-ratio: auto;
			grid-column: span 5;
		}
		.ag-gallery__item:nth-child(4n + 1),
		.ag-gallery__item:nth-child(4n + 4) {
			grid-column: span 7;
		}
		.ag-gallery__item:last-child:nth-child(odd) {
			grid-column: 1 / -1;
		}
	}
	@media (min-width: 52rem) {
		.ag-story__list::before {
			left: 50%;
			translate: -50% 0;
		}
		.ag-story__list {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: 5.5rem;
			row-gap: 0;
		}
		.ag-story__item {
			grid-column: 1;
			grid-row: var(--ag-row) / span 2;
			margin-bottom: 2.5rem;
			padding-left: 0;
			rotate: -0.6deg;
		}
		.ag-story__item.is-alt {
			grid-column: 2;
			rotate: 0.6deg;
		}
		.ag-story__node {
			left: auto;
			right: calc(-2.75rem - 0.4rem);
		}
		.ag-story__item.is-alt .ag-story__node {
			right: auto;
			left: calc(-2.75rem - 0.4rem);
		}
	}
	@media (min-width: 62rem) {
		.ag-theme {
			font-size: 1.25rem;
		}
		.ag-hero__grid {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		}
		.ag-hero__text {
			text-align: left;
		}
		.ag-hero__names {
			align-items: flex-start;
		}
		.ag-hero__amp {
			margin-left: 1.6em;
		}
		.ag-hero__lead {
			margin-inline: 0;
		}
		.ag-hero__quote {
			margin-inline: 0;
		}
		.ag-replies {
			grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
			gap: clamp(2.5rem, 5vw, 5rem);
		}
		.ag-wishes {
			padding-top: 1.5rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.ag-theme *,
		.ag-theme *::before,
		.ag-theme *::after {
			animation: none !important;
			transition: none !important;
		}
		[data-reveal]:not(.is-in) {
			opacity: 1;
			translate: none;
		}
		.ag-theme :not(.is-in) img {
			scale: 1;
			clip-path: none;
		}
	}
</style>
