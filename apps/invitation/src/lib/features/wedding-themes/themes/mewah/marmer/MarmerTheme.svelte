<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import MarmerCover from './MarmerCover.svelte';
	import MarmerHeading from './MarmerHeading.svelte';
	import {
		fitWords,
		loadMarble,
		romanDate,
		romanYear,
		toRoman,
		type MarbleKind
	} from './marble.js';
	import { parallax } from './parallax.js';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	// Procedural stone, rasterised once per kind (see marble.ts); CSS fallbacks show until each is ready.
	let textures = $state<Partial<Record<MarbleKind, string>>>({});
	onMount(() => {
		let alive = true;
		void (async () => {
			for (const kind of ['calacatta', 'nero', 'statuario'] as const) {
				try {
					const url = await loadMarble(kind);
					if (!alive) return;
					textures[kind] = url;
				} catch {
					// Keep the gradient fallback stone.
				}
			}
		})();
		return () => {
			alive = false;
		};
	});
	const textureVars = $derived(
		Object.entries(textures)
			.map(([kind, url]) => `--tex-${kind}: url("${url}")`)
			.join('; ')
	);

	const mainDate = $derived(wedding.akad || wedding.reception);
	const roman = $derived(romanDate(mainDate));
	const year = $derived(romanYear(mainDate));
	const longest = $derived(Math.max(kit.groom.length, kit.bride.length));
	const heroSize = $derived(
		fitWords(
			`${kit.groom} ${kit.bride}`,
			longest <= 6 ? 21 : longest <= 9 ? 15 : longest <= 13 ? 11 : 8.4,
			96
		)
	);

	// Museum room numbers follow the sections that are actually shown.
	const order = $derived(
		[
			'couple',
			'events',
			wedding.stories.length ? 'story' : '',
			wedding.gallery.length ? 'gallery' : '',
			'rsvp',
			'wishes',
			kit.showGifts ? 'gift' : ''
		].filter(Boolean)
	);
	const room = (key: string) => toRoman(order.indexOf(key) + 1);
</script>

<main
	class="marmer-theme"
	class:tex-calacatta={!!textures.calacatta}
	class:tex-nero={!!textures.nero}
	class:tex-statuario={!!textures.statuario}
	style={textureVars}
>
	{#if kit.coverVisible}
		<MarmerCover {kit} {roman} />
	{/if}

	{#if kit.opened}
		<div class="mx-content" tabindex="-1" {@attach kit.reveal} {@attach parallax}>
			<!-- ============ I. Hero: names carved into a Calacatta wall ============ -->
			<section class="mx-hero" aria-label="Pembuka">
				<div class="mx-hero-stage">
					<div class="mx-layer" aria-hidden="true">
						<div class="mx-tex is-cal" data-depth="-0.1"></div>
					</div>
					<div class="mx-hero-veil" aria-hidden="true"></div>
					<div class="mx-wrap mx-hero-grid">
						<div class="mx-hero-text" style:--hero-size="{heroSize}cqi">
							<p class="mx-eyebrow mx-hero-eyebrow mx-enter" style:--d="0.1s">
								Undangan Pernikahan
							</p>
							<h2 class="mx-hero-names">
								<span class="mx-hero-name mx-carve mx-enter" style:--d="0.25s">{kit.groom}</span>
								<span class="mx-hero-row">
									<span class="mx-hero-amp mx-gild mx-enter" style:--d="0.45s">&amp;</span>
									<span class="mx-hero-name mx-carve mx-enter" style:--d="0.55s">{kit.bride}</span>
								</span>
							</h2>
							<span class="mx-inlay mx-inlay--long mx-enter" style:--d="0.8s" aria-hidden="true"
							></span>
							{#if roman}<p class="mx-hero-roman mx-enter" style:--d="0.9s">{roman}</p>{/if}
							<p class="mx-hero-date mx-enter" style:--d="1s">{kit.eventDate.date}</p>
						</div>
						<figure class="mx-hero-art mx-enter" style:--d="0.5s">
							<div class="mx-hero-pillar" aria-hidden="true">
								<div class="mx-layer"><div class="mx-tex is-nero"></div></div>
							</div>
							<div class="mx-frame">
								<div class="mx-frame-window">
									{#if wedding.cover_url}
										<img
											src={wedding.cover_url}
											alt={kit.couple}
											width="1200"
											height="800"
											data-depth="-0.05"
										/>
									{:else}
										<div class="mx-frame-mono" aria-hidden="true">
											<div class="mx-layer"><div class="mx-tex is-nero"></div></div>
											<span class="mx-gild">{kit.initials}</span>
										</div>
									{/if}
								</div>
							</div>
							<figcaption class="mx-label">
								<span class="mx-label-no">No. I{year ? ' · ' + year : ''}</span>
								<strong>{kit.couple}</strong>
								<span>Potret pernikahan</span>
							</figcaption>
						</figure>
					</div>
					<div class="mx-cue" aria-hidden="true"><span></span></div>
				</div>

				{#if wedding.quote}
					<div class="mx-quote">
						<div class="mx-layer" aria-hidden="true">
							<div class="mx-tex is-nero" data-depth="0.08"></div>
						</div>
						<figure class="mx-wrap mx-quote-inner" data-reveal>
							<span class="mx-diamond" aria-hidden="true"><i></i></span>
							<blockquote>{wedding.quote}</blockquote>
							<span class="mx-inlay" aria-hidden="true"></span>
						</figure>
					</div>
				{/if}
			</section>

			<!-- ============ Couple: two stelae ============ -->
			<section class="mx-sec mx-couple" aria-labelledby="{uid}-couple">
				<div class="mx-wrap">
					<MarmerHeading
						id="{uid}-couple"
						numeral={room('couple')}
						eyebrow="The Couple"
						title="Mempelai"
					/>
					<div class="mx-couple-grid">
						{#each kit.people as person, index (person.key)}
							{#if index === 1}
								<div class="mx-couple-amp" aria-hidden="true">
									<span class="mx-gild">&amp;</span>
								</div>
							{/if}
							<article class="mx-stele" aria-label={person.role} data-reveal>
								<div class="mx-layer" aria-hidden="true"><div class="mx-tex is-sta"></div></div>
								<div class="mx-stele-body">
									<div class="mx-niche">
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
											<span class="mx-niche-initial mx-carve" aria-hidden="true"
												>{person.name.charAt(0)}</span
											>
										{/if}
									</div>
									<p class="mx-eyebrow mx-stele-role">{person.role}</p>
									<h3
										class="mx-stele-name mx-carve"
										style:--name-size="{fitWords(person.name, 11, 72)}cqi"
									>
										{person.name}
									</h3>
									<span class="mx-inlay" aria-hidden="true"></span>
									{#if person.parents}
										<p class="mx-stele-parents">
											{person.relationship}<br /><span>{person.parents}</span>
										</p>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- ============ Events: stone plaques on a Nero wall ============ -->
			<section class="mx-sec mx-dark mx-events" aria-labelledby="{uid}-events">
				<div class="mx-layer" aria-hidden="true">
					<div class="mx-tex is-nero" data-depth="0.06"></div>
				</div>
				<div class="mx-wrap">
					<MarmerHeading
						id="{uid}-events"
						numeral={room('events')}
						eyebrow="The Ceremony"
						title="Waktu &amp; Tempat"
						dark
					/>
					{#if kit.targetDate}
						<div class="mx-count" role="timer" aria-label="Hitung mundur hari bahagia" data-reveal>
							{#each kit.countdownItems as item (item.label)}
								<div class="mx-cube">
									<div class="mx-layer" aria-hidden="true"><div class="mx-tex is-cal"></div></div>
									<strong class="mx-carve">{pad(item.value)}</strong>
									<span>{item.label}</span>
								</div>
							{/each}
						</div>
					{/if}
					<div class="mx-plaques">
						{#each kit.events as event, index (event.key)}
							<article class="mx-plaque" data-reveal style:--i={index}>
								<div class="mx-layer" aria-hidden="true"><div class="mx-tex is-sta"></div></div>
								<div class="mx-plaque-body">
									<p class="mx-plaque-no" aria-hidden="true">{toRoman(index + 1)}</p>
									<h3 class="mx-plaque-title mx-carve">{event.label}</h3>
									{#if event.calendar}
										<p class="mx-plaque-cal">
											<span class="mx-plaque-wd">{event.calendar.weekday}</span>
											<span class="mx-plaque-day mx-carve">{event.calendar.day}</span>
											<span class="mx-plaque-my">{event.calendar.monthYear}</span>
										</p>
									{/if}
									<span class="mx-inlay" aria-hidden="true"></span>
									<p class="mx-plaque-date">{event.date.date}</p>
									<p class="mx-plaque-time">{event.date.time}</p>
									{#if event.address}<p class="mx-plaque-addr">{event.address}</p>{/if}
									{#if event.maps}
										<a class="mx-btn" href={event.maps} target="_blank" rel="noopener noreferrer"
											>Buka Google Maps</a
										>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- ============ Story: exhibition chapters ============ -->
			{#if wedding.stories.length}
				<section class="mx-sec mx-story" aria-labelledby="{uid}-story">
					<div class="mx-layer" aria-hidden="true">
						<div class="mx-tex is-cal" data-depth="-0.05"></div>
					</div>
					<div class="mx-veil" aria-hidden="true"></div>
					<div class="mx-wrap">
						<MarmerHeading
							id="{uid}-story"
							numeral={room('story')}
							eyebrow="Our Story"
							title="Kisah Kami"
						/>
						<ol class="mx-chapters">
							{#each wedding.stories as story, index (story.id)}
								<li class="mx-chapter" class:has-art={!!story.image_url} data-reveal>
									{#if story.image_url}
										<figure class="mx-chapter-art">
											<div class="mx-chapter-frame">
												<img
													src={story.image_url}
													alt=""
													loading="lazy"
													decoding="async"
													width="640"
													height="480"
												/>
											</div>
										</figure>
									{/if}
									<div class="mx-chapter-text">
										<span class="mx-chapter-no mx-gild" aria-hidden="true"
											>{toRoman(index + 1)}</span
										>
										{#if story.date}<p class="mx-eyebrow mx-chapter-date">
												{formatStoryDate(story.date)}
											</p>{/if}
										<h3 class="mx-chapter-title mx-carve">{story.title}</h3>
										<p class="mx-chapter-copy">{story.content}</p>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			<!-- ============ Gallery: an exhibition hang ============ -->
			{#if wedding.gallery.length}
				<section class="mx-sec mx-gallery" aria-labelledby="{uid}-gallery">
					<div class="mx-wrap">
						<MarmerHeading
							id="{uid}-gallery"
							numeral={room('gallery')}
							eyebrow="The Exhibition"
							title="Galeri"
						/>
						<div class="mx-hang">
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									class="mx-work"
									data-reveal
									style:--i={index % 4}
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<span class="mx-work-light" aria-hidden="true"></span>
									<span class="mx-work-frame">
										<span class="mx-work-mat">
											<img
												src={photo.url}
												alt={'Foto ' + kit.couple + ' ' + (index + 1)}
												width="600"
												height="800"
												loading="lazy"
												decoding="async"
											/>
										</span>
									</span>
									<span class="mx-work-label" aria-hidden="true">
										<span>No. {pad(index + 1)}</span>
										<span>{kit.couple}{year ? ', ' + year : ''}</span>
									</span>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/if}

			<!-- ============ RSVP + wishes: the guest book ============ -->
			<div class="mx-guestbook">
				<div class="mx-layer" aria-hidden="true">
					<div class="mx-tex is-cal" data-depth="-0.05"></div>
				</div>
				<div class="mx-veil" aria-hidden="true"></div>
				<div class="mx-wrap mx-guestbook-grid">
					<section class="mx-rsvp" aria-labelledby="{uid}-rsvp">
						<MarmerHeading
							id="{uid}-rsvp"
							numeral={room('rsvp')}
							eyebrow="Répondez s'il vous plaît"
							title="Konfirmasi Kehadiran"
						/>
						<div class="mx-tablet" data-reveal>
							{#if rsvp.loading}
								<p class="mx-note" role="status">Memuat data tamu...</p>
							{:else if !rsvp.token}
								<p class="mx-note">Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
							{:else if !rsvp.guest}
								<p class="mx-note mx-error" role="alert">{rsvp.errorMessage}</p>
								<button type="button" class="mx-btn mx-btn--ink" onclick={rsvp.loadGuest}
									>Coba lagi</button
								>
							{:else}
								<form class="mx-form" onsubmit={rsvp.submit}>
									<div class="mx-field">
										<label for="{uid}-guest-name">Nama tamu</label>
										<input
											id="{uid}-guest-name"
											class="mx-input"
											value={rsvp.guest.name}
											readonly
										/>
									</div>
									<fieldset class="mx-choices" disabled={rsvp.sending}>
										<legend>Konfirmasi kehadiran</legend>
										<label class="mx-choice" class:chosen={rsvp.attendance === 'attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/><span class="mx-choice-mark" aria-hidden="true"></span><span
												>Ya, saya hadir</span
											></label
										>
										<label class="mx-choice" class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span class="mx-choice-mark" aria-hidden="true"></span><span
												>Maaf, tidak bisa hadir</span
											></label
										>
									</fieldset>
									<div class="mx-field">
										<div class="mx-field-row">
											<label for="{uid}-message">Ucapan &amp; Doa</label>
											<span class="mx-counter">{rsvp.message.length}/1000</span>
										</div>
										<textarea
											id="{uid}-message"
											class="mx-input"
											rows="4"
											maxlength="1000"
											bind:value={rsvp.message}
											disabled={rsvp.sending}></textarea>
									</div>
									<button type="submit" class="mx-btn mx-btn--ink" disabled={rsvp.sending}
										>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
									>
									{#if rsvp.errorMessage}<p class="mx-note mx-error" role="alert">
											{rsvp.errorMessage}
										</p>{/if}
									{#if rsvp.feedback}<p class="mx-note mx-ok" role="status">{rsvp.feedback}</p>{/if}
								</form>
							{/if}
						</div>
					</section>

					<section class="mx-wishes" aria-labelledby="{uid}-wishes">
						<MarmerHeading
							id="{uid}-wishes"
							numeral={room('wishes')}
							eyebrow="The Guest Book"
							title="Ucapan &amp; Doa"
						/>
						<div class="mx-ledger" data-reveal>
							<div class="mx-layer" aria-hidden="true"><div class="mx-tex is-nero"></div></div>
							<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
							<div
								class="mx-ledger-scroll"
								tabindex="0"
								role="region"
								aria-label="Daftar ucapan dan doa"
								{@attach rsvp.wishes}
							>
								{#each rsvp.messages as wish, index (index)}
									<article class="mx-wish">
										<div class="mx-wish-head">
											<h3>{wish.name}</h3>
											<span class="mx-wish-status" class:is-yes={wish.rsvp_status === 'attending'}
												>{attendanceLabel(wish.rsvp_status)}</span
											>
										</div>
										<p>{wish.message}</p>
									</article>
								{/each}
								{#if rsvp.messagesLoading}<p class="mx-ledger-note" role="status">
										Memuat ucapan...
									</p>{/if}
								{#if rsvp.messagesError}<p class="mx-ledger-note" role="alert">
										{rsvp.messagesError}
									</p>
									<button type="button" class="mx-btn" onclick={rsvp.retryMessages}
										>Coba lagi</button
									>
								{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="mx-ledger-note">
										Belum ada ucapan.
									</p>{/if}
							</div>
						</div>
					</section>
				</div>
			</div>

			<!-- ============ Gifts ============ -->
			{#if kit.showGifts}
				<section class="mx-sec mx-dark mx-gifts" aria-labelledby="{uid}-gift">
					<div class="mx-layer" aria-hidden="true">
						<div class="mx-tex is-nero" data-depth="0.06"></div>
					</div>
					<div class="mx-wrap">
						<MarmerHeading
							id="{uid}-gift"
							numeral={room('gift')}
							eyebrow="With Gratitude"
							title="Tanda Kasih"
							dark
						/>
						<p class="mx-gift-intro" data-reveal>
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
						<div class="mx-gift-grid">
							{#each kit.gifts as gift, index (index)}
								<article class="mx-gift" data-reveal>
									<div class="mx-layer" aria-hidden="true"><div class="mx-tex is-nero"></div></div>
									<div class="mx-gift-body">
										<h3 class="mx-eyebrow mx-gift-provider">{gift.provider || gift.name}</h3>
										<p class="mx-gift-number mx-gild">{gift.number}</p>
										<p class="mx-gift-owner">{gift.owner || gift.name}</p>
										<button
											type="button"
											class="mx-btn"
											onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
										>
									</div>
								</article>
							{/each}
						</div>
						<p class="mx-gift-status" role="status">{kit.copyFeedback}</p>
					</div>
				</section>
			{/if}

			<!-- ============ Closing: a Nero monolith ============ -->
			<footer class="mx-closing" aria-labelledby="{uid}-closing">
				<div class="mx-layer" aria-hidden="true">
					<div class="mx-tex is-cal" data-depth="-0.08"></div>
				</div>
				<div class="mx-veil mx-veil--soft" aria-hidden="true"></div>
				<div class="mx-closing-slab" data-reveal>
					<div class="mx-layer" aria-hidden="true"><div class="mx-tex is-nero"></div></div>
					<div class="mx-closing-body">
						<p class="mx-closing-mono mx-gild" aria-hidden="true">{kit.initials}</p>
						<h2 id="{uid}-closing" class="mx-closing-title mx-carve-light">Terima Kasih</h2>
						<span class="mx-inlay" aria-hidden="true"></span>
						<p class="mx-closing-copy">
							Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
							hadir dan memberikan doa restu.
						</p>
						<p class="mx-closing-couple">{kit.couple}</p>
						{#if roman}<p class="mx-closing-roman">{roman}</p>{/if}
					</div>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="mx-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="mx-lb-bar">
				<p class="mx-lb-count">
					<span>No. {pad(kit.galleryIndex + 1)}</span> / {pad(wedding.gallery.length)}
				</p>
				<button type="button" class="mx-lb-btn" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<figure class="mx-lb-figure">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
				<figcaption>{kit.couple}{year ? ' · ' + year : ''}</figcaption>
			</figure>
			{#if wedding.gallery.length > 1}
				<div class="mx-lb-nav">
					<button type="button" class="mx-lb-btn" onclick={kit.previousPhoto}
						><span class="mx-lb-arrow is-prev" aria-hidden="true"></span>Sebelumnya</button
					>
					<button type="button" class="mx-lb-btn" onclick={kit.nextPhoto}
						>Berikutnya<span class="mx-lb-arrow" aria-hidden="true"></span></button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="mx-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><span class="mx-music-ring" aria-hidden="true"></span><svg
					viewBox="0 0 24 24"
					aria-hidden="true"
					><path
						d="M9 17.5V6.2l9-2v11.3"
						fill="none"
						stroke="currentColor"
						stroke-width="1.4"
						stroke-linejoin="round"
					/><circle cx="6.8" cy="17.6" r="2.2" fill="currentColor" /><circle
						cx="15.8"
						cy="15.6"
						r="2.2"
						fill="currentColor"
					/></svg
				></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Marmer Castoro Titling';
		src: url('/fonts/mewah/marmer-castoro-titling.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Marmer Castoro';
		src: url('/fonts/mewah/marmer-castoro-italic.woff2') format('woff2');
		font-weight: 400;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Marmer Inter Tight';
		src: url('/fonts/mewah/marmer-inter-tight.woff2') format('woff2');
		font-weight: 300 600;
		font-style: normal;
		font-display: swap;
	}

	/* ================= tokens ================= */
	.marmer-theme {
		--mx-paper: #f2f0ec;
		--mx-surface: #ffffff;
		--mx-ink: #1c1c1c;
		--mx-muted: #55504a;
		--mx-gold: #a98b5d;
		--mx-gold-ink: #75603a;
		--mx-gold-pale: #e6d2a4;
		--mx-nero: #141414;
		--mx-accent: #3a3a3a;
		--mx-leaf: linear-gradient(
			100deg,
			#7a5f34 0%,
			#b8995f 20%,
			#ecd8a8 36%,
			#a98b5d 52%,
			#dcc18a 68%,
			#8c6f40 100%
		);
		--mx-display: 'Marmer Castoro Titling', 'Trajan Pro', 'Cinzel', Georgia, serif;
		--mx-italic: 'Marmer Castoro', 'Iowan Old Style', Georgia, serif;
		--mx-sans: 'Marmer Inter Tight', 'Helvetica Neue', Arial, system-ui, sans-serif;
		--mx-gutter: clamp(1.25rem, 5.5vw, 4.5rem);
		--mx-ease: cubic-bezier(0.16, 1, 0.3, 1);
		position: relative;
		min-height: 100svh;
		background: var(--mx-paper);
		color: var(--mx-ink);
		font-family: var(--mx-sans);
		font-weight: 350;
		font-size: 1rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}
	.marmer-theme :global(*),
	.marmer-theme :global(*::before),
	.marmer-theme :global(*::after) {
		box-sizing: border-box;
	}
	.marmer-theme :global(:focus-visible) {
		outline: 2px solid var(--mx-gold);
		outline-offset: 3px;
	}
	.marmer-theme :global(img) {
		display: block;
		max-width: 100%;
	}

	/* ================= shared stone vocabulary ================= */
	.marmer-theme :global(.mx-eyebrow) {
		font-family: var(--mx-sans);
		font-weight: 500;
		font-size: 0.7rem;
		line-height: 1.4;
		letter-spacing: 0.34em;
		text-transform: uppercase;
	}
	/* Letters cut into pale stone: shadowed upper wall, lit lower lip. */
	.marmer-theme :global(.mx-carve) {
		color: #34312d;
		text-shadow:
			0 -1px 0 rgb(0 0 0 / 0.22),
			0 1px 0 rgb(255 255 255 / 0.95),
			0 2px 3px rgb(255 255 255 / 0.4);
	}
	/* Letters cut into Nero: the cut shows the paler stone beneath. */
	.marmer-theme :global(.mx-carve-light) {
		color: #e4ddd0;
		text-shadow:
			0 -1px 0 rgb(0 0 0 / 0.9),
			0 1px 0 rgb(255 255 255 / 0.12);
	}
	/* Gold leaf pressed into the cut. */
	.marmer-theme :global(.mx-gild) {
		background: var(--mx-leaf);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		filter: drop-shadow(0 -1px 0 rgb(60 42 14 / 0.45)) drop-shadow(0 1px 0 rgb(255 255 255 / 0.5));
	}
	.marmer-theme :global(.mx-inlay) {
		display: block;
		width: 4.5rem;
		height: 2px;
		background:
			repeating-linear-gradient(90deg, rgb(255 255 255 / 0.18) 0 1px, transparent 1px 3px),
			var(--mx-leaf);
		box-shadow:
			0 1px 0 rgb(255 255 255 / 0.55),
			0 -1px 0 rgb(0 0 0 / 0.12);
	}
	.marmer-theme :global(.mx-diamond) {
		display: flex;
		align-items: center;
		gap: 0.7rem;
	}
	.marmer-theme :global(.mx-diamond::before),
	.marmer-theme :global(.mx-diamond::after) {
		content: '';
		width: 3rem;
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--mx-gold));
	}
	.marmer-theme :global(.mx-diamond::after) {
		transform: scaleX(-1);
	}
	.marmer-theme :global(.mx-diamond i) {
		width: 0.5rem;
		height: 0.5rem;
		transform: rotate(45deg);
		background: linear-gradient(135deg, #f1dfb3, #a98b5d 55%, #7d6338);
	}
	.mx-inlay--long {
		width: min(12rem, 40%) !important;
	}

	.mx-layer {
		position: absolute;
		inset: 0;
		overflow: hidden;
		pointer-events: none;
	}
	.mx-tex {
		position: absolute;
		inset: -14% 0;
		background: center / cover no-repeat;
		opacity: 0;
		transition: opacity 1.4s ease;
	}
	.tex-calacatta .mx-tex.is-cal {
		background-image: var(--tex-calacatta);
		opacity: 0.92;
	}
	.tex-statuario .mx-tex.is-sta {
		background-image: var(--tex-statuario);
		opacity: 0.85;
	}
	.tex-calacatta .mx-cube .mx-tex.is-cal {
		opacity: 1;
	}
	.tex-nero .mx-tex.is-nero {
		background-image: var(--tex-nero);
		opacity: 0.78;
	}
	.tex-nero .mx-hero-pillar .mx-tex.is-nero,
	.tex-nero .mx-closing-slab .mx-tex.is-nero,
	.tex-nero .mx-frame-mono .mx-tex.is-nero {
		opacity: 0.92;
	}
	/* Whole Nero walls carry running text: keep their veins quiet. */
	.tex-nero .mx-dark > .mx-layer .mx-tex.is-nero,
	.tex-nero .mx-quote > .mx-layer .mx-tex.is-nero {
		opacity: 0.62;
	}

	.mx-content {
		position: relative;
		background: var(--mx-paper);
	}
	.mx-content:focus {
		outline: none;
	}
	.mx-wrap {
		position: relative;
		width: min(100% - 2 * var(--mx-gutter), 1240px);
		margin-inline: auto;
	}
	.mx-sec {
		position: relative;
		padding-block: clamp(5.5rem, 13vw, 10.5rem);
		overflow: clip;
	}
	/* Brushed brass strip between slabs. */
	.mx-sec::before,
	.mx-guestbook::before,
	.mx-closing::before,
	.mx-quote::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		z-index: 2;
		height: 3px;
		background:
			repeating-linear-gradient(90deg, rgb(255 255 255 / 0.16) 0 1px, transparent 1px 4px),
			var(--mx-leaf);
		background-size:
			auto,
			60rem 100%;
		box-shadow: 0 1px 0 rgb(0 0 0 / 0.18);
	}
	.mx-veil {
		position: absolute;
		inset: 0;
		background: rgb(242 240 236 / 0.62);
		pointer-events: none;
	}
	.mx-veil--soft {
		background: radial-gradient(60% 70% at 50% 50%, rgb(242 240 236 / 0.2), rgb(242 240 236 / 0.5));
	}
	.mx-dark {
		background: radial-gradient(120% 70% at 50% 0%, #232120, #121212 60%, #0d0d0d);
		color: #e8e2d6;
	}

	/* ================= reveal ================= */
	.marmer-theme :global([data-reveal]) {
		transition:
			opacity 1.2s var(--mx-ease),
			transform 1.4s var(--mx-ease);
	}
	.marmer-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translate3d(0, 2.2rem, 0);
	}
	.mx-enter {
		animation: mx-enter 1.5s var(--d, 0s) var(--mx-ease) both;
	}
	@keyframes mx-enter {
		from {
			opacity: 0;
			transform: translate3d(0, 1.6rem, 0);
		}
	}

	/* ================= hero ================= */
	.mx-hero-stage {
		position: relative;
		display: flex;
		align-items: center;
		min-height: 100svh;
		padding: clamp(4.5rem, 12vw, 7rem) 0 clamp(5rem, 10vw, 7rem);
		background: linear-gradient(165deg, #f8f6f2, #e9e5de);
		overflow: clip;
	}
	.mx-hero-veil {
		position: absolute;
		inset: 0;
		background:
			radial-gradient(70% 45% at 50% 28%, rgb(248 246 242 / 0.86), transparent 100%),
			linear-gradient(180deg, rgb(248 246 242 / 0.35), rgb(248 246 242 / 0.1));
		pointer-events: none;
	}
	.mx-hero-pillar {
		display: none;
	}
	.mx-hero-grid {
		display: grid;
		gap: clamp(3rem, 9vw, 4.5rem);
		justify-items: center;
		text-align: center;
	}
	.mx-hero-text {
		display: grid;
		justify-items: center;
		width: 100%;
		container-type: inline-size;
	}
	.mx-hero-eyebrow {
		margin: 0 0 1.6rem;
		color: var(--mx-gold-ink);
	}
	.mx-hero-names {
		margin: 0;
		display: grid;
		justify-items: center;
		width: 100%;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(1.6rem, var(--hero-size), 9.5rem);
		line-height: 0.98;
		letter-spacing: 0.035em;
		overflow-wrap: anywhere;
	}
	.mx-hero-name {
		display: block;
		max-width: 100%;
	}
	.mx-hero-row {
		display: grid;
		justify-items: center;
	}
	.mx-hero-amp {
		display: block;
		padding: 0.05em 0.12em 0;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 0.5em;
		line-height: 1.1;
		letter-spacing: 0;
	}
	.mx-hero-text > .mx-inlay {
		margin: clamp(1.6rem, 4vw, 2.4rem) 0 1.3rem;
	}
	.mx-hero-roman {
		margin: 0;
		font-family: var(--mx-display);
		font-size: 0.95rem;
		letter-spacing: 0.34em;
		padding-left: 0.34em;
		color: var(--mx-gold-ink);
	}
	.mx-hero-date {
		margin: 0.4rem 0 0;
		font-size: 0.98rem;
		letter-spacing: 0.03em;
		color: var(--mx-muted);
	}

	.mx-hero-art {
		margin: 0;
		width: min(100%, 25rem);
	}
	/* Nero frame, gold fillet, deep reveal. */
	.mx-frame {
		position: relative;
		padding: clamp(0.8rem, 2.6vw, 1.15rem);
		background:
			linear-gradient(135deg, rgb(255 255 255 / 0.08), transparent 40%),
			var(--tex-nero, none) center / 300% auto,
			#151515;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.12),
			inset 0 -2px 0 rgb(0 0 0 / 0.6),
			0 40px 70px -35px rgb(20 16 10 / 0.75),
			0 18px 30px -20px rgb(20 16 10 / 0.45);
	}
	.mx-frame-window {
		position: relative;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		outline: 1px solid rgb(201 170 116 / 0.85);
		outline-offset: 4px;
		box-shadow: inset 0 0 0 1px rgb(0 0 0 / 0.4);
		background: #1b1a19;
	}
	.mx-frame-window img {
		position: absolute;
		left: 0;
		top: -7%;
		width: 100%;
		height: 114%;
		object-fit: cover;
	}
	.mx-frame-mono {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-family: var(--mx-display);
		font-size: clamp(3rem, 14vw, 5.5rem);
		letter-spacing: 0.06em;
	}
	.mx-label {
		display: grid;
		gap: 0.15rem;
		margin: 1.6rem auto 0;
		padding-top: 0.85rem;
		width: min(100%, 17rem);
		border-top: 1px solid rgb(169 139 93 / 0.6);
		text-align: left;
		font-size: 0.8rem;
		line-height: 1.5;
		color: var(--mx-muted);
	}
	.mx-label strong {
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: 0.95rem;
		letter-spacing: 0.06em;
		color: var(--mx-ink);
	}
	.mx-label-no {
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--mx-gold-ink);
	}
	.mx-cue {
		position: absolute;
		left: 50%;
		bottom: 1.4rem;
		width: 1px;
		height: 3.2rem;
		overflow: hidden;
		background: rgb(169 139 93 / 0.25);
	}
	.mx-cue span {
		position: absolute;
		inset: 0;
		background: linear-gradient(transparent, var(--mx-gold));
		animation: mx-cue 2.6s 1.6s cubic-bezier(0.6, 0, 0.3, 1) infinite;
		transform: translateY(-100%);
	}
	@keyframes mx-cue {
		to {
			transform: translateY(100%);
		}
	}

	@media (min-width: 768px) {
		.mx-hero-art {
			width: min(100%, 27rem);
		}
	}
	@media (min-width: 1024px) {
		.mx-hero-stage {
			padding-block: 7rem;
		}
		/* A black marble pier the portrait straddles, running off the right edge and the bottom. */
		.mx-hero-pillar {
			display: block;
			position: absolute;
			z-index: -1;
			top: 12%;
			bottom: -100vh;
			left: 44%;
			right: -50vw;
			background: #141414;
			box-shadow:
				inset 1px 0 0 rgb(255 255 255 / 0.1),
				-30px 0 60px -40px rgb(0 0 0 / 0.5);
			animation: mx-pillar 1.6s 0.1s var(--mx-ease) both;
		}
		.mx-hero-pillar::after {
			content: '';
			position: absolute;
			left: 0;
			right: 0;
			top: 0;
			height: 3px;
			background: var(--mx-leaf);
		}
		.mx-hero-grid {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			align-items: center;
			justify-items: start;
			text-align: left;
			gap: clamp(3rem, 5vw, 6rem);
		}
		.mx-hero-text {
			justify-items: start;
		}
		.mx-hero-names {
			justify-items: start;
			font-size: clamp(1.8rem, var(--hero-size), 10.5rem);
		}
		.mx-hero-row {
			display: flex;
			flex-wrap: wrap;
			align-items: baseline;
			gap: 0.18em;
			padding-left: 0.7em;
		}
		.mx-hero-amp {
			padding: 0;
			font-size: 0.62em;
		}
		.mx-hero-veil {
			background:
				radial-gradient(55% 60% at 26% 50%, rgb(248 246 242 / 0.88), transparent 100%),
				linear-gradient(90deg, rgb(248 246 242 / 0.45), rgb(248 246 242 / 0.2) 60%);
		}
		.mx-hero-art {
			position: relative;
			z-index: 0;
			justify-self: center;
			width: min(100%, 26rem);
		}
		.mx-label {
			margin-left: calc(44% + 1.6rem);
			width: auto;
			color: #c8c1b4;
		}
		.mx-label strong {
			color: #efe9de;
		}
		.mx-label-no {
			color: #cdb17e;
		}
	}
	@media (min-width: 1600px) {
		.mx-hero-grid {
			width: min(100% - 2 * var(--mx-gutter), 1480px);
		}
		.mx-hero-art {
			width: min(100%, 30rem);
		}
	}
	@keyframes mx-pillar {
		from {
			transform: translate3d(0, 12%, 0);
			opacity: 0;
		}
	}

	/* ================= quote ================= */
	.mx-quote {
		position: relative;
		padding-block: clamp(5.5rem, 14vw, 10rem);
		background: radial-gradient(120% 90% at 50% 0%, #252321, #121212 65%);
		color: #ece6da;
		overflow: clip;
	}
	.mx-quote-inner {
		margin-block: 0;
		display: grid;
		justify-items: center;
		text-align: center;
		max-width: 50rem;
	}
	.mx-quote blockquote {
		margin: 2rem 0 2.2rem;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: clamp(1.18rem, 3.2vw, 1.7rem);
		line-height: 1.6;
		color: #ece6da;
		text-wrap: pretty;
	}

	/* ================= couple ================= */
	.mx-couple {
		background: radial-gradient(90% 60% at 50% 0%, #faf9f6, transparent 70%), var(--mx-paper);
	}
	.mx-couple-grid {
		display: grid;
		gap: 1.25rem;
		justify-items: center;
	}
	.mx-couple-amp {
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: clamp(3.5rem, 14vw, 6rem);
		line-height: 1;
	}
	.mx-stele {
		position: relative;
		width: min(100%, 27rem);
		background: linear-gradient(170deg, #fbfaf7, #ebe7e0);
		box-shadow:
			inset 0 1px 0 #fff,
			inset 0 -3px 0 rgb(0 0 0 / 0.07),
			0 2px 0 #cfc9bf,
			0 40px 60px -40px rgb(40 30 20 / 0.45);
	}
	.mx-stele::after {
		content: '';
		position: absolute;
		inset: 0.7rem;
		border: 1px solid rgb(169 139 93 / 0.55);
		pointer-events: none;
	}
	.mx-stele-body {
		position: relative;
		display: grid;
		justify-items: center;
		text-align: center;
		padding: clamp(1.6rem, 6vw, 2.4rem) clamp(1.4rem, 6vw, 2.4rem) clamp(2rem, 7vw, 2.8rem);
		background: radial-gradient(80% 45% at 50% 78%, rgb(251 250 247 / 0.85), transparent 100%);
		container-type: inline-size;
	}
	.mx-niche {
		position: relative;
		width: 100%;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		background:
			linear-gradient(180deg, rgb(60 50 40 / 0.12), rgb(255 255 255 / 0.1)),
			var(--tex-statuario, none) 30% 40% / 260% auto,
			linear-gradient(180deg, #d9d4cb, #ebe7e0);
		box-shadow:
			inset 0 10px 18px -6px rgb(0 0 0 / 0.45),
			inset 0 -1px 0 rgb(255 255 255 / 0.8),
			0 1px 0 rgb(255 255 255 / 0.9),
			0 -1px 0 rgb(0 0 0 / 0.15);
		display: grid;
		place-items: center;
	}
	.mx-niche img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		mix-blend-mode: normal;
	}
	.mx-niche::after {
		content: '';
		position: absolute;
		inset: 0;
		box-shadow:
			inset 0 12px 20px -10px rgb(0 0 0 / 0.55),
			inset 0 0 0 1px rgb(0 0 0 / 0.12);
		pointer-events: none;
	}
	.mx-niche-initial {
		font-family: var(--mx-display);
		font-size: clamp(6rem, 30vw, 9rem);
		line-height: 1;
	}
	.mx-stele-role {
		margin: 1.8rem 0 0.6rem;
		color: var(--mx-gold-ink);
	}
	.mx-stele-name {
		margin: 0 0 1rem;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(1.3rem, var(--name-size, 11cqi), 2.7rem);
		line-height: 1.08;
		letter-spacing: 0.05em;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.mx-stele-parents {
		margin: 1.1rem 0 0;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--mx-muted);
	}
	.mx-stele-parents span {
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 1.12rem;
		color: var(--mx-ink);
	}
	@media (min-width: 768px) {
		.mx-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			gap: clamp(1rem, 3vw, 3rem);
		}
		.mx-stele:last-child {
			transform: translateY(4rem);
		}
	}

	/* ================= events ================= */
	.mx-count {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.5rem, 2vw, 1.25rem);
		width: min(100%, 40rem);
		margin: 0 auto clamp(3.5rem, 8vw, 5.5rem);
	}
	.mx-cube {
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: 0.2rem;
		aspect-ratio: 1;
		background: linear-gradient(160deg, #f8f6f2, #e3ded6);
		box-shadow:
			inset 0 1px 0 #fff,
			inset 0 -4px 0 rgb(0 0 0 / 0.12),
			0 24px 40px -24px rgb(0 0 0 / 0.9);
	}
	.mx-cube::before {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(closest-side, rgb(250 249 246 / 0.75), transparent);
	}
	.mx-cube strong {
		position: relative;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(1.6rem, 7vw, 2.9rem);
		line-height: 1;
		letter-spacing: 0.04em;
		font-variant-numeric: tabular-nums;
	}
	.mx-cube span {
		position: relative;
		font-size: clamp(0.58rem, 2vw, 0.7rem);
		font-weight: 500;
		letter-spacing: 0.24em;
		padding-left: 0.24em;
		text-transform: uppercase;
		color: #4e4943;
	}
	.mx-plaques {
		display: grid;
		gap: clamp(1.5rem, 4vw, 2.5rem);
		justify-items: center;
	}
	.mx-plaque {
		position: relative;
		width: min(100%, 30rem);
		color: var(--mx-ink);
		background: linear-gradient(170deg, #faf9f6, #e7e2da);
		/* chamfered corners like a cut stone tablet */
		clip-path: polygon(
			1.1rem 0,
			calc(100% - 1.1rem) 0,
			100% 1.1rem,
			100% calc(100% - 1.1rem),
			calc(100% - 1.1rem) 100%,
			1.1rem 100%,
			0 calc(100% - 1.1rem),
			0 1.1rem
		);
		transition-delay: calc(var(--i, 0) * 0.15s);
	}
	.mx-plaque::after {
		content: '';
		position: absolute;
		inset: 0.75rem;
		border: 1px solid rgb(169 139 93 / 0.7);
		clip-path: inherit;
		pointer-events: none;
	}
	.mx-plaque-body {
		position: relative;
		display: grid;
		justify-items: center;
		text-align: center;
		padding: clamp(2.4rem, 8vw, 3.4rem) clamp(1.5rem, 7vw, 3rem);
		background: radial-gradient(75% 55% at 50% 45%, rgb(251 250 247 / 0.88), transparent 100%);
	}
	.mx-plaque-no {
		margin: 0 0 0.5rem;
		font-family: var(--mx-display);
		font-size: 0.85rem;
		letter-spacing: 0.3em;
		color: var(--mx-gold-ink);
	}
	.mx-plaque-title {
		margin: 0;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(1.6rem, 6.5vw, 2.2rem);
		letter-spacing: 0.08em;
		line-height: 1.15;
	}
	.mx-plaque-cal {
		display: grid;
		justify-items: center;
		margin: 1.2rem 0 1.1rem;
		line-height: 1.2;
	}
	.mx-plaque-wd,
	.mx-plaque-my {
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		padding-left: 0.3em;
		text-transform: uppercase;
		color: var(--mx-muted);
	}
	.mx-plaque-day {
		font-family: var(--mx-display);
		font-size: clamp(4.2rem, 18vw, 5.8rem);
		line-height: 1;
		margin: 0.1rem 0 0.05rem;
	}
	.mx-plaque-date {
		margin: 1.2rem 0 0;
		font-weight: 500;
		font-size: 1rem;
	}
	.mx-plaque-time {
		margin: 0.1rem 0 0;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 1.15rem;
		color: var(--mx-gold-ink);
	}
	.mx-plaque-addr {
		margin: 0.9rem 0 0;
		max-width: 22rem;
		font-size: 0.94rem;
		line-height: 1.6;
		color: var(--mx-muted);
	}
	.mx-plaque .mx-btn {
		margin-top: 1.6rem;
	}
	.mx-dark .mx-plaque .mx-btn:not(:hover) {
		color: var(--mx-gold-ink);
	}
	@media (min-width: 768px) {
		.mx-plaques {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: stretch;
			gap: clamp(1.5rem, 3vw, 3rem);
		}
		.mx-plaque {
			width: 100%;
			max-width: 32rem;
		}
		.mx-plaque:first-child {
			justify-self: end;
		}
		.mx-plaque:last-child {
			justify-self: start;
		}
		.mx-plaque-body {
			height: 100%;
			align-content: start;
		}
	}

	/* ================= buttons ================= */
	.mx-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.7rem;
		min-height: 3rem;
		padding: 0 1.6rem;
		border: 1px solid var(--mx-gold);
		border-radius: 0;
		background: transparent;
		color: var(--mx-gold-ink);
		font: 500 0.72rem/1.2 var(--mx-sans);
		letter-spacing: 0.24em;
		text-transform: uppercase;
		text-decoration: none;
		text-align: center;
		cursor: pointer;
		transition:
			background 0.35s ease,
			color 0.35s ease,
			border-color 0.35s ease;
	}
	.mx-btn:hover {
		background: var(--mx-leaf);
		color: #1c1c1c;
		border-color: transparent;
	}
	.mx-dark .mx-btn:not(:hover),
	.mx-ledger .mx-btn:not(:hover) {
		color: var(--mx-gold-pale);
	}
	.mx-btn--ink {
		background: linear-gradient(180deg, #262626, #121212);
		color: #eedcb0;
		box-shadow:
			inset 0 0 0 3px #141414,
			inset 0 0 0 4px rgb(169 139 93 / 0.5);
	}
	.mx-btn--ink:hover {
		background: linear-gradient(180deg, #2e2c29, #171615);
		color: #fff3d6;
		border-color: var(--mx-gold);
	}
	.mx-btn:disabled {
		opacity: 0.6;
		cursor: default;
	}

	/* ================= story ================= */
	.mx-story {
		background: linear-gradient(170deg, #f6f4f0, #e9e5de);
	}
	.mx-chapters {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: clamp(4.5rem, 12vw, 8rem);
	}
	.mx-chapter {
		display: grid;
		gap: 2rem;
	}
	.mx-chapter-art {
		margin: 0;
	}
	.mx-chapter-frame {
		position: relative;
		aspect-ratio: 4 / 3;
		padding: 0.55rem;
		background: #151515;
		box-shadow: 0 34px 60px -34px rgb(20 16 10 / 0.6);
	}
	.mx-chapter-frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		outline: 1px solid rgb(201 170 116 / 0.7);
		outline-offset: -0.35rem;
	}
	.mx-chapter-text {
		position: relative;
		padding-top: 0.5rem;
	}
	.mx-chapter-no {
		display: block;
		font-family: var(--mx-display);
		font-size: clamp(3.4rem, 14vw, 6.5rem);
		line-height: 0.9;
		letter-spacing: 0.04em;
		margin-bottom: 1rem;
	}
	.mx-chapter-date {
		margin: 0 0 0.7rem;
		color: var(--mx-gold-ink);
	}
	.mx-chapter-title {
		margin: 0 0 1rem;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(1.6rem, 6.4vw, 2.5rem);
		line-height: 1.12;
		letter-spacing: 0.05em;
	}
	.mx-chapter-copy {
		margin: 0;
		max-width: 34rem;
		font-size: 1.02rem;
		line-height: 1.8;
		color: #3c3833;
	}
	@media (min-width: 768px) {
		.mx-chapter.has-art {
			grid-template-columns: minmax(0, 6fr) minmax(0, 5fr);
			align-items: center;
			gap: clamp(2.5rem, 6vw, 6rem);
		}
		.mx-chapter.has-art:nth-child(even) .mx-chapter-art {
			order: 2;
		}
		.mx-chapter:not(.has-art) {
			max-width: 40rem;
			margin-inline: auto;
		}
		.mx-chapter.has-art:nth-child(odd) .mx-chapter-frame {
			margin-right: clamp(0rem, 3vw, 3rem);
		}
		.mx-chapter.has-art:nth-child(even) .mx-chapter-frame {
			margin-left: clamp(0rem, 3vw, 3rem);
		}
	}

	/* ================= gallery ================= */
	.mx-gallery {
		background: linear-gradient(180deg, #f6f4f0, #ece9e3);
	}
	.mx-hang {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 2.6rem 1rem;
		align-items: end;
	}
	.mx-work {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.9rem;
		padding: 1.4rem 0 0;
		border: 0;
		background: none;
		color: inherit;
		font: inherit;
		text-align: left;
		cursor: zoom-in;
		transition-delay: calc(var(--i, 0) * 0.1s);
	}
	.mx-work:first-child {
		grid-column: 1 / -1;
	}
	.mx-work-light {
		position: absolute;
		top: 0;
		left: 50%;
		width: 34%;
		height: 4px;
		translate: -50% 0;
		background: var(--mx-leaf);
		border-radius: 2px;
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.3);
	}
	.mx-work-light::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 3px;
		width: 260%;
		height: 9rem;
		translate: -50% 0;
		background: radial-gradient(50% 100% at 50% 0%, rgb(255 246 222 / 0.75), transparent 100%);
		pointer-events: none;
	}
	.mx-work-frame {
		position: relative;
		display: block;
		width: 100%;
		padding: 0.4rem;
		background: #171717;
		box-shadow:
			0 26px 40px -26px rgb(20 16 10 / 0.65),
			0 4px 10px -4px rgb(20 16 10 / 0.3);
		transition: transform 0.7s var(--mx-ease);
	}
	.mx-work-mat {
		display: block;
		padding: clamp(0.6rem, 3vw, 1.4rem);
		background: #fbfaf7;
		box-shadow: inset 0 2px 5px rgb(0 0 0 / 0.18);
	}
	.mx-work-mat img {
		width: 100%;
		aspect-ratio: 3 / 4;
		object-fit: cover;
		box-shadow: 0 0 0 1px rgb(0 0 0 / 0.08);
	}
	.mx-work:first-child .mx-work-mat img {
		aspect-ratio: 4 / 3;
	}
	/* first work spans the row, so an even count would leave the last one alone: let it span too */
	@media (max-width: 767.98px) {
		.mx-work:last-child:nth-child(even) {
			grid-column: 1 / -1;
		}
		.mx-work:last-child:nth-child(even) .mx-work-mat img {
			aspect-ratio: 4 / 3;
		}
	}
	.mx-work-label {
		display: grid;
		gap: 0.1rem;
		justify-self: start;
		padding-left: 0.6rem;
		border-left: 1px solid var(--mx-gold);
		font-size: 0.72rem;
		line-height: 1.45;
		color: var(--mx-muted);
	}
	.mx-work-label span:first-child {
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--mx-gold-ink);
	}
	.mx-work:hover .mx-work-frame {
		transform: translateY(-4px);
	}
	.mx-work:focus-visible {
		outline-offset: 6px;
	}
	/* Salon hang: works of different sizes centred on one eye-level axis. */
	@media (min-width: 768px) {
		.mx-hang {
			display: flex;
			flex-wrap: wrap;
			justify-content: center;
			align-items: center;
			gap: 3.5rem clamp(1.25rem, 2.2vw, 2.4rem);
		}
		.mx-work,
		.mx-work:first-child {
			grid-column: auto;
			width: calc(var(--w, 40) * 1%);
		}
		.mx-work:nth-child(4n + 1),
		.mx-work:nth-child(4n) {
			--w: 46;
		}
		.mx-work:nth-child(4n + 2),
		.mx-work:nth-child(4n + 3) {
			--w: 37;
		}
		.mx-work:first-child .mx-work-mat img,
		.mx-work:nth-child(4n + 1) .mx-work-mat img,
		.mx-work:nth-child(4n) .mx-work-mat img {
			aspect-ratio: 4 / 5;
		}
		.mx-work:nth-child(4n + 3) .mx-work-mat img {
			aspect-ratio: 1;
		}
	}
	@media (min-width: 1440px) {
		.mx-gallery .mx-wrap {
			width: min(100% - 2 * var(--mx-gutter), 1480px);
		}
	}
	@media (min-width: 1024px) {
		.mx-stele {
			width: min(100%, 30rem);
		}
		.mx-work:nth-child(4n + 1) {
			--w: 29;
		}
		.mx-work:nth-child(4n + 2) {
			--w: 20;
		}
		.mx-work:nth-child(4n + 3) {
			--w: 23;
		}
		.mx-work:nth-child(4n) {
			--w: 18.5;
		}
	}

	/* ================= guest book ================= */
	.mx-guestbook {
		position: relative;
		padding-block: clamp(5.5rem, 13vw, 10.5rem);
		background: linear-gradient(170deg, #f6f4f0, #e8e4dd);
		overflow: clip;
	}
	.mx-guestbook-grid {
		display: grid;
		gap: clamp(5.5rem, 13vw, 8rem);
	}
	.mx-tablet {
		position: relative;
		width: min(100%, 34rem);
		margin-inline: auto;
		padding: clamp(1.8rem, 6vw, 2.8rem) clamp(1.3rem, 6vw, 2.6rem);
		background: rgb(255 255 255 / 0.94);
		box-shadow:
			inset 0 0 0 1px rgb(169 139 93 / 0.5),
			inset 0 0 0 6px #fff,
			inset 0 0 0 7px rgb(169 139 93 / 0.25),
			0 40px 70px -45px rgb(40 30 20 / 0.55);
	}
	.mx-form {
		display: grid;
		gap: 1.6rem;
	}
	.mx-field {
		display: grid;
		gap: 0.5rem;
	}
	.mx-field label,
	.mx-choices legend {
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--mx-gold-ink);
	}
	.mx-field-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
	}
	.mx-counter {
		font-size: 0.75rem;
		color: var(--mx-muted);
		font-variant-numeric: tabular-nums;
	}
	.mx-input {
		width: 100%;
		min-height: 3rem;
		padding: 0.75rem 0.9rem;
		border: 1px solid #c9c2b6;
		border-radius: 0;
		background: #faf9f6;
		box-shadow: inset 0 2px 4px rgb(0 0 0 / 0.06);
		color: var(--mx-ink);
		font: 400 1rem/1.55 var(--mx-sans);
	}
	.mx-input[readonly] {
		background: #f1eee9;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 1.12rem;
	}
	textarea.mx-input {
		resize: vertical;
		min-height: 8rem;
	}
	.mx-input:focus-visible {
		outline: 2px solid var(--mx-gold);
		outline-offset: 1px;
		border-color: var(--mx-gold);
	}
	.mx-choices {
		margin: 0;
		padding: 0;
		border: 0;
		display: grid;
		gap: 0.6rem;
		min-width: 0;
	}
	.mx-choices legend {
		padding: 0;
		margin-bottom: 0.55rem;
	}
	.mx-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.9rem;
		min-height: 3.3rem;
		padding: 0.7rem 1rem;
		border: 1px solid #d3cdc2;
		background: linear-gradient(170deg, #fbfaf8, #f0ede7);
		cursor: pointer;
		font-size: 1rem;
		transition:
			border-color 0.3s ease,
			background 0.3s ease,
			color 0.3s ease;
	}
	.mx-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.mx-choice-mark {
		flex: none;
		width: 0.85rem;
		height: 0.85rem;
		transform: rotate(45deg);
		border: 1px solid var(--mx-gold);
		transition: background 0.3s ease;
	}
	.mx-choice.chosen {
		border-color: var(--mx-gold);
		background: linear-gradient(180deg, #232323, #141414);
		color: #f1e7d0;
	}
	.mx-choice.chosen .mx-choice-mark {
		background: var(--mx-leaf);
		border-color: transparent;
	}
	.mx-choice:has(input:focus-visible) {
		outline: 2px solid var(--mx-gold);
		outline-offset: 2px;
	}
	.mx-form .mx-btn {
		justify-self: stretch;
		min-height: 3.3rem;
	}
	.mx-note {
		margin: 0;
		text-align: center;
		color: var(--mx-muted);
		line-height: 1.65;
	}
	.mx-tablet > .mx-btn {
		display: flex;
		margin: 1.2rem auto 0;
	}
	.mx-error {
		color: #8a2f22;
	}
	.mx-ok {
		color: #3d5a3a;
	}

	.mx-ledger {
		position: relative;
		width: min(100%, 34rem);
		margin-inline: auto;
		background: #141414;
		color: #e6e0d4;
		box-shadow:
			inset 0 0 0 1px rgb(169 139 93 / 0.6),
			0 40px 70px -40px rgb(20 16 10 / 0.8);
	}
	.mx-ledger::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, rgb(20 20 20 / 0.55), rgb(20 20 20 / 0.75));
		pointer-events: none;
	}
	.mx-ledger-scroll {
		position: relative;
		z-index: 1;
		max-height: 30rem;
		overflow-y: auto;
		padding: 0.6rem clamp(1.3rem, 5vw, 2.2rem);
		scrollbar-width: thin;
		scrollbar-color: #a98b5d transparent;
	}
	.mx-ledger-scroll:focus-visible {
		outline-offset: -4px;
	}
	.mx-wish {
		padding: 1.4rem 0;
		border-bottom: 1px solid rgb(169 139 93 / 0.28);
	}
	.mx-wish:last-of-type {
		border-bottom: 0;
	}
	.mx-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.3rem 1rem;
		margin-bottom: 0.45rem;
	}
	.mx-wish h3 {
		margin: 0;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: 1.05rem;
		letter-spacing: 0.06em;
		color: #e9d7ad;
		overflow-wrap: anywhere;
	}
	.mx-wish-status {
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: #aaa397;
	}
	.mx-wish-status.is-yes {
		color: #d2bb8c;
	}
	.mx-wish p {
		margin: 0;
		font-size: 0.97rem;
		line-height: 1.7;
		color: #ddd6c9;
		overflow-wrap: anywhere;
	}
	.mx-ledger-note {
		margin: 1.4rem 0;
		text-align: center;
		color: #bdb6a9;
	}
	.mx-ledger-scroll > .mx-btn {
		display: flex;
		margin: 0 auto 1.4rem;
	}
	@media (min-width: 1024px) {
		.mx-guestbook-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			grid-template-rows: auto auto;
			align-items: start;
			gap: 0 clamp(3rem, 6vw, 6rem);
		}
		/* Subgrid keeps both tablets on one baseline even when a heading wraps. */
		.mx-rsvp,
		.mx-wishes {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
			align-items: end;
		}
		.mx-tablet,
		.mx-ledger {
			align-self: start;
		}
		.mx-guestbook-grid :global(.mh-title) {
			font-size: clamp(2.1rem, 3.4vw, 3.3rem);
		}
		.mx-ledger-scroll {
			max-height: 36rem;
		}
	}

	/* ================= gifts ================= */
	.mx-gift-intro {
		margin: -1.5rem auto clamp(2.5rem, 6vw, 3.5rem);
		max-width: 34rem;
		text-align: center;
		font-size: 1.02rem;
		line-height: 1.75;
		color: #d6cfc2;
	}
	.mx-gift-grid {
		display: grid;
		gap: 1.5rem;
		justify-items: center;
	}
	.mx-gift {
		position: relative;
		width: min(100%, 27rem);
		background: #1a1a1a;
		box-shadow:
			inset 0 0 0 1px rgb(169 139 93 / 0.75),
			inset 0 0 0 6px #161616,
			inset 0 0 0 7px rgb(169 139 93 / 0.3),
			0 30px 50px -30px rgb(0 0 0 / 0.9);
	}
	.mx-gift > .mx-layer {
		opacity: 0.55;
		transform: scaleX(-1);
	}
	.mx-gift-body {
		position: relative;
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 0.4rem;
		padding: clamp(2rem, 7vw, 2.8rem) 1.5rem;
	}
	.mx-gift-provider {
		margin: 0;
		color: #cdb382;
	}
	.mx-gift-number {
		margin: 0.4rem 0 0;
		font-family: var(--mx-display);
		font-size: clamp(1.5rem, 7vw, 2.1rem);
		letter-spacing: 0.12em;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.mx-gift-owner {
		margin: 0;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 1.1rem;
		color: #e2dbce;
	}
	.mx-gift .mx-btn {
		margin-top: 1.2rem;
	}
	.mx-gift-status {
		min-height: 1.6em;
		margin: 1.6rem 0 0;
		text-align: center;
		color: #d8c39a;
	}
	@media (min-width: 768px) {
		.mx-gift-grid {
			grid-template-columns: repeat(auto-fit, minmax(0, 27rem));
			justify-content: center;
			gap: 2rem;
		}
	}

	/* ================= closing ================= */
	.mx-closing {
		position: relative;
		display: grid;
		place-items: center;
		padding: clamp(5rem, 14vw, 10rem) var(--mx-gutter) clamp(6rem, 14vw, 10rem);
		background: linear-gradient(170deg, #f6f4f0, #e6e2da);
		overflow: clip;
	}
	.mx-closing-slab {
		position: relative;
		width: min(100%, 31rem);
		/* a monolith: echo of the cover, inverted (Nero on Calacatta) */
		min-height: min(44rem, 100svh - 6rem);
		display: grid;
		align-items: center;
		background: #141414;
		color: #e8e2d6;
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.12),
			inset 0 -3px 0 rgb(0 0 0 / 0.6),
			0 2px 0 #000,
			0 60px 90px -50px rgb(20 16 10 / 0.9);
	}
	.mx-closing-slab::after {
		content: '';
		position: absolute;
		inset: 0.8rem;
		border: 1px solid rgb(169 139 93 / 0.55);
		pointer-events: none;
	}
	.mx-closing-body {
		position: relative;
		display: grid;
		justify-items: center;
		text-align: center;
		padding: clamp(3rem, 12vw, 4.8rem) clamp(1.6rem, 8vw, 3.2rem);
		background: radial-gradient(70% 50% at 50% 50%, rgb(20 20 20 / 0.6), transparent 100%);
	}
	.mx-closing-mono {
		margin: 0 0 1.4rem;
		font-family: var(--mx-display);
		font-size: clamp(3rem, 15vw, 5rem);
		line-height: 1;
		letter-spacing: 0.08em;
		white-space: nowrap;
	}
	.mx-closing-title {
		margin: 0 0 1.2rem;
		font-family: var(--mx-display);
		font-weight: 400;
		font-size: clamp(2rem, 8vw, 3rem);
		letter-spacing: 0.08em;
		line-height: 1.1;
	}
	.mx-closing-copy {
		margin: 1.4rem 0 0;
		max-width: 24rem;
		font-size: 1rem;
		line-height: 1.75;
		color: #d8d1c4;
	}
	.mx-closing-couple {
		margin: 1.8rem 0 0;
		font-family: var(--mx-italic);
		font-style: italic;
		font-size: 1.4rem;
		color: #efe6d2;
	}
	.mx-closing-roman {
		margin: 0.5rem 0 0;
		font-family: var(--mx-display);
		font-size: 0.82rem;
		letter-spacing: 0.32em;
		padding-left: 0.32em;
		color: #c9ad78;
	}

	@media (min-width: 1024px) {
		.mx-closing-slab {
			width: 36rem;
			min-height: min(50rem, 100svh - 8rem);
		}
		.mx-closing-mono {
			font-size: 5.6rem;
		}
	}

	/* ================= lightbox ================= */
	.mx-lightbox {
		width: 100vw;
		max-width: 100vw;
		height: 100dvh;
		max-height: 100dvh;
		margin: 0;
		padding: clamp(0.8rem, 3vw, 2rem);
		border: 0;
		background: #0f0f0f;
		color: #e8e2d6;
		font-family: var(--mx-sans);
	}
	.mx-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 1rem;
	}
	.mx-lightbox::backdrop {
		background: rgb(10 10 10 / 0.92);
	}
	.mx-lb-bar,
	.mx-lb-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.mx-lb-count {
		margin: 0;
		font-size: 0.78rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: #aaa397;
	}
	.mx-lb-count span {
		color: #d8bf8d;
	}
	.mx-lb-figure {
		margin: 0;
		min-height: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 1rem;
	}
	.mx-lb-figure img {
		max-width: 100%;
		max-height: calc(100dvh - 12rem);
		min-height: 0;
		object-fit: contain;
		outline: 1px solid rgb(169 139 93 / 0.6);
		outline-offset: 6px;
	}
	.mx-lb-figure figcaption {
		font-family: var(--mx-display);
		font-size: 0.85rem;
		letter-spacing: 0.14em;
		color: #cfc7b9;
	}
	.mx-lb-btn {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 2.9rem;
		min-width: 2.9rem;
		padding: 0 1.1rem;
		border: 1px solid rgb(169 139 93 / 0.6);
		background: transparent;
		color: #eedcb0;
		font: 500 0.72rem/1 var(--mx-sans);
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
		transition: background 0.3s ease;
	}
	.mx-lb-btn:hover {
		background: rgb(169 139 93 / 0.18);
	}
	.mx-lb-arrow {
		position: relative;
		width: 1.1rem;
		height: 1px;
		background: currentColor;
	}
	.mx-lb-arrow::after {
		content: '';
		position: absolute;
		right: 0;
		top: -3px;
		width: 7px;
		height: 7px;
		border-top: 1px solid currentColor;
		border-right: 1px solid currentColor;
		transform: rotate(45deg);
	}
	.mx-lb-arrow.is-prev {
		transform: scaleX(-1);
	}

	/* ================= music ================= */
	.mx-music {
		position: fixed;
		right: clamp(1rem, 3vw, 2rem);
		bottom: clamp(1rem, 3vw, 2rem);
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #3a3836, #121212 70%);
		box-shadow:
			inset 0 1px 0 rgb(255 255 255 / 0.15),
			0 12px 24px -10px rgb(0 0 0 / 0.6);
		color: #e9d3a0;
		cursor: pointer;
	}
	.mx-music svg {
		width: 1.3rem;
		height: 1.3rem;
	}
	.mx-music-ring {
		position: absolute;
		inset: 3px;
		border-radius: 50%;
		border: 1px solid rgb(169 139 93 / 0.8);
		border-top-color: #f0dcae;
		border-right-color: transparent;
	}
	.mx-music.is-playing .mx-music-ring {
		animation: mx-spin 6s linear infinite;
	}
	@keyframes mx-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ================= reduced motion ================= */
	@media (prefers-reduced-motion: reduce) {
		.marmer-theme :global([data-reveal]),
		.marmer-theme :global([data-reveal]:not(.is-in)) {
			transform: none !important;
			transition: opacity 0.4s ease;
		}
		.marmer-theme :global([data-reveal]:not(.is-in)) {
			opacity: 1;
		}
		.mx-enter,
		.mx-hero-pillar,
		.mx-cue span,
		.mx-music.is-playing .mx-music-ring {
			animation: none;
		}
		.mx-work-frame {
			transition: none;
		}
	}
</style>
