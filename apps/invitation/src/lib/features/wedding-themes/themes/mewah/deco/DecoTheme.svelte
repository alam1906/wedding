<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import DecoCover from './DecoCover.svelte';
	import DecoDial from './DecoDial.svelte';
	import DecoFan from './DecoFan.svelte';
	import DecoFrame from './DecoFrame.svelte';
	import DecoFrieze from './DecoFrieze.svelte';
	import DecoRule from './DecoRule.svelte';
	import DecoSunburst from './DecoSunburst.svelte';
	import { monthAndYear, nameFit, roman } from './geometry.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();

	let failed = $state<Record<string, boolean>>({});
	const ok = (key: string, url: string | undefined | null) => Boolean(url) && !failed[key];
	const broken = (key: string) => () => (failed = { ...failed, [key]: true });

	const when = $derived(monthAndYear(wedding.akad || wedding.reception));
	const yearRoman = $derived(when ? roman(when.year) : '');

	/** Every section is a "floor" of the grand lift; numbers follow the sections that are present. */
	const floors = $derived.by(() => {
		const keys = [
			'couple',
			'events',
			...(wedding.stories.length ? ['story'] : []),
			...(wedding.gallery.length ? ['gallery'] : []),
			'rsvp',
			'wishes',
			...(kit.showGifts ? ['gift'] : [])
		];
		return Object.fromEntries(keys.map((key, index) => [key, roman(index + 1)])) as Record<
			string,
			string
		>;
	});

	const dialMax: Record<string, number> = { Hari: 365, Jam: 24, Menit: 60, Detik: 60 };
	const galleryShape = (index: number) => (index % 4 === 0 || index % 4 === 3 ? 'tower' : 'arch');

	/** Scroll-linked gold fill of the story's lift shaft (rAF-throttled, passive). */
	const shaft: Attachment<HTMLElement> = (element) => {
		if (kit.reducedMotion) {
			element.style.setProperty('--p', '1');
			return;
		}
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const progress = (window.innerHeight * 0.62 - rect.top) / Math.max(rect.height, 1);
			element.style.setProperty('--p', Math.min(1, Math.max(0, progress)).toFixed(3));
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	};
</script>

{#snippet heading(id: string, floor: string, eyebrow: string, title: string)}
	<header class="d-head" data-reveal>
		<DecoFan className="d-head-fan" />
		<p class="d-head-eyebrow"><span class="d-head-floor">{floor}</span>{eyebrow}</p>
		<h2 {id}>{title}</h2>
		<DecoRule className="d-head-rule" />
	</header>
{/snippet}

<main class="deco-theme" class:is-open={kit.opened}>
	{#if kit.coverVisible}
		<DecoCover {kit} month={when?.month ?? null} />
	{/if}

	{#if kit.opened}
		<div class="d-content" tabindex="-1" {@attach kit.reveal}>
			<!-- ================================================================ hero -->
			<section class="d-hero" aria-label="Pembuka">
				<div class="d-hero-burst" aria-hidden="true">
					<div class="d-hero-burst-spin"><DecoSunburst count={64} /></div>
				</div>
				<span class="d-pilaster d-pilaster-l" aria-hidden="true"></span>
				<span class="d-pilaster d-pilaster-r" aria-hidden="true"></span>

				<p class="d-hero-eyebrow">
					<span>The Wedding of</span>{#if yearRoman}<span class="d-dot" aria-hidden="true"
						></span><span>{yearRoman}</span>{/if}
				</p>

				<div class="d-hero-stage">
					<figure class="d-window">
						<DecoFrame shape="tower" steps={4} className="d-window-frame">
							{#if ok('cover', wedding.cover_url)}
								<img
									src={wedding.cover_url}
									alt={kit.couple}
									width="1200"
									height="800"
									onerror={broken('cover')}
								/>
							{:else}
								<div class="d-fallback d-fallback-hero" aria-hidden="true">
									<span>{kit.groom.charAt(0)}</span><i>&amp;</i><span>{kit.bride.charAt(0)}</span>
								</div>
							{/if}
						</DecoFrame>
					</figure>
					<h2 class="d-hero-names">
						<span class="d-hero-name d-hero-groom" style={nameFit(kit.groom)}>{kit.groom}</span>
						<span class="d-hero-amp"><span>&amp;</span></span>
						<span class="d-hero-name d-hero-bride" style={nameFit(kit.bride)}>{kit.bride}</span>
					</h2>
				</div>

				{#if kit.calendar}
					<p class="d-hero-date">
						<span>{kit.calendar.weekday}</span>
						<strong>{kit.calendar.day}</strong>
						<span>{kit.calendar.monthYear}</span>
					</p>
				{:else}
					<p class="d-hero-date d-hero-date-text"><span>{kit.eventDate.date}</span></p>
				{/if}
				<p class="d-hero-note">
					Dengan memohon rahmat Tuhan Yang Maha Esa, kami mengundang Bapak/Ibu/Saudara/i untuk
					merayakan hari bahagia kami.
				</p>
				<span class="d-cue" aria-hidden="true"><span></span></span>
			</section>

			<!-- ================================================================ quote -->
			{#if wedding.quote}
				<section class="d-quote" aria-label="Kutipan">
					<figure class="d-quote-figure" data-reveal>
						<DecoFrame shape="card" steps={3} className="d-quote-frame">
							<div class="d-quote-in">
								<DecoFan className="d-quote-fan" />
								<blockquote>
									<p>{wedding.quote}</p>
								</blockquote>
								<DecoRule className="d-quote-rule" />
							</div>
						</DecoFrame>
					</figure>
				</section>
			{/if}

			<!-- ================================================================ couple -->
			<section class="d-section d-couple" aria-labelledby="{uid}-couple">
				{@render heading(`${uid}-couple`, floors.couple, 'The Couple', 'Mempelai')}
				<p class="d-lede" data-reveal>
					Dengan penuh rasa syukur, kami mempersembahkan kedua mempelai yang akan mengikat janji
					suci.
				</p>
				<div class="d-wrap d-couple-grid">
					{#each kit.people as person, index (person.key)}
						<article class="d-person d-person-{person.key}" aria-label={person.role} data-reveal>
							<div class="d-portrait">
								<DecoFrame shape="tower" steps={3} className="d-portrait-frame">
									{#if ok(person.key, person.photo)}
										<img
											src={person.photo}
											alt={person.name}
											loading="lazy"
											decoding="async"
											width="480"
											height="640"
											onerror={broken(person.key)}
										/>
									{:else}
										<div class="d-fallback" aria-hidden="true">
											<span>{person.name.charAt(0)}</span>
										</div>
									{/if}
								</DecoFrame>
								<span class="d-portrait-badge" aria-hidden="true">{roman(index + 1)}</span>
							</div>
							<p class="d-role">{person.role}</p>
							<h3 class="d-person-name" style={nameFit(person.name)}>{person.name}</h3>
							{#if person.parents}
								<p class="d-parents">
									<span>{person.relationship}</span>
									{person.parents}
								</p>
							{/if}
						</article>
						{#if index === 0}
							<div class="d-couple-and" aria-hidden="true">
								<span class="d-couple-line"></span>
								<span class="d-couple-amp">&amp;</span>
								<span class="d-couple-line"></span>
							</div>
						{/if}
					{/each}
				</div>
			</section>

			<!-- ================================================================ events -->
			<section class="d-section d-events" aria-labelledby="{uid}-events">
				<div class="d-frieze-top"><DecoFrieze /></div>
				{@render heading(`${uid}-events`, floors.events, 'The Celebration', 'Waktu & Tempat')}

				{#if kit.targetDate}
					<div class="d-band" data-reveal>
						<p class="d-band-title">Menuju Hari Bahagia</p>
						<div class="d-timer" role="timer" aria-label="Hitung mundur hari bahagia">
							{#each kit.countdownItems as item (item.label)}
								<div class="d-gauge">
									<DecoDial value={item.value} max={Math.max(dialMax[item.label], item.value)} />
									<strong>{pad(item.value)}</strong>
									<span>{item.label}</span>
								</div>
							{/each}
						</div>
					</div>
				{/if}

				<div class="d-wrap d-event-grid">
					{#each kit.events as event, index (event.key)}
						<article class="d-event" data-reveal>
							<DecoFrame shape="card" steps={2} className="d-event-frame">
								<div class="d-event-in">
									<DecoFan className="d-event-fan" />
									<p class="d-event-no">Acara {roman(index + 1)}</p>
									<h3>{event.label}</h3>
									{#if event.calendar}
										<p class="d-cal">
											<span>{event.calendar.weekday}</span>
											<strong>{event.calendar.day}</strong>
											<span>{event.calendar.monthYear}</span>
										</p>
										<p class="d-event-time">Pukul {event.date.time}</p>
									{:else}
										<p class="d-event-time">{event.date.date}</p>
									{/if}
									{#if event.address}<p class="d-event-address">{event.address}</p>{/if}
									{#if event.maps}
										<a
											class="d-btn d-btn-line"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer"
										>
											<svg viewBox="0 0 16 20" aria-hidden="true" focusable="false">
												<path
													d="M8 1C4.1 1 1 4 1 7.8 1 12.6 8 19 8 19s7-6.4 7-11.2C15 4 11.9 1 8 1Z"
													fill="none"
													stroke="currentColor"
													stroke-width="1.4"
												/>
												<path d="M8 4.6 10.6 7.6 8 10.6 5.4 7.6Z" fill="currentColor" />
											</svg>
											Buka Google Maps
										</a>
									{/if}
								</div>
							</DecoFrame>
						</article>
					{/each}
				</div>
			</section>

			<!-- ================================================================ story -->
			{#if wedding.stories.length}
				<section class="d-section d-story" aria-labelledby="{uid}-story">
					{@render heading(`${uid}-story`, floors.story, 'Our Story', 'Kisah Kami')}
					<div class="d-wrap d-story-body" {@attach shaft}>
						<span class="d-shaft" aria-hidden="true"><span class="d-shaft-fill"></span></span>
						<ol class="d-chapters">
							{#each wedding.stories as story, index (story.id)}
								<li class="d-chapter" class:has-photo={Boolean(story.image_url)} data-reveal>
									<span class="d-floor" aria-hidden="true">{roman(index + 1)}</span>
									{#if story.image_url && ok(`story-${story.id}`, story.image_url)}
										<div class="d-chapter-photo">
											<DecoFrame shape="arch" className="d-chapter-frame">
												<img
													src={story.image_url}
													alt=""
													loading="lazy"
													decoding="async"
													width="640"
													height="480"
													onerror={broken(`story-${story.id}`)}
												/>
											</DecoFrame>
										</div>
									{/if}
									<div class="d-chapter-text">
										{#if story.date}<p class="d-chapter-date">{formatStoryDate(story.date)}</p>{/if}
										<h3>{story.title}</h3>
										<p>{story.content}</p>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			<!-- ================================================================ gallery -->
			{#if wedding.gallery.length}
				<section class="d-section d-gallery" aria-labelledby="{uid}-gallery">
					{@render heading(`${uid}-gallery`, floors.gallery, 'The Gallery', 'Galeri')}
					<div class="d-wrap d-gallery-grid">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="d-shot d-shot-{galleryShape(index)}"
								data-reveal
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<DecoFrame shape={galleryShape(index)} steps={3} className="d-shot-frame">
									<img
										src={photo.url}
										alt={'Foto ' + kit.couple + ' ' + (index + 1)}
										width="600"
										height="800"
										loading="lazy"
										decoding="async"
										class:is-broken={failed[`gallery-${index}`]}
										onerror={broken(`gallery-${index}`)}
									/>
									{#if failed[`gallery-${index}`]}
										<div class="d-fallback" aria-hidden="true"><span>{kit.initials}</span></div>
									{/if}
									<span class="d-shot-sheen" aria-hidden="true"></span>
								</DecoFrame>
								<span class="d-shot-no" aria-hidden="true">{pad(index + 1)}</span>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ================================================================ rsvp + wishes -->
			<div class="d-guest">
				<div class="d-frieze-top d-frieze-span"><DecoFrieze /></div>
				<section class="d-section d-rsvp" aria-labelledby="{uid}-rsvp">
					{@render heading(`${uid}-rsvp`, floors.rsvp, 'R.S.V.P.', 'Konfirmasi Kehadiran')}
					<div class="d-panel" data-reveal>
						<DecoFrame shape="card" steps={2} className="d-panel-frame">
							<div class="d-panel-in">
								{#if rsvp.loading}
									<p class="d-state" role="status">Memuat data tamu...</p>
								{:else if !rsvp.token}
									<p class="d-state">Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
								{:else if !rsvp.guest}
									<p class="d-state" role="alert">{rsvp.errorMessage}</p>
									<button type="button" class="d-btn d-btn-line" onclick={rsvp.loadGuest}
										>Coba lagi</button
									>
								{:else}
									<form class="d-form" onsubmit={rsvp.submit}>
										<div class="d-field">
											<label for="{uid}-guest-name">Nama tamu</label>
											<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
										</div>
										<fieldset class="d-choices" disabled={rsvp.sending}>
											<legend>Konfirmasi kehadiran</legend>
											<label class="d-choice" class:chosen={rsvp.attendance === 'attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="attending"
													bind:group={rsvp.attendance}
													required
												/><span>Ya, saya hadir</span></label
											>
											<label class="d-choice" class:chosen={rsvp.attendance === 'not_attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="not_attending"
													bind:group={rsvp.attendance}
													required
												/><span>Maaf, tidak bisa hadir</span></label
											>
										</fieldset>
										<div class="d-field">
											<div class="d-field-row">
												<label for="{uid}-message">Ucapan &amp; Doa</label>
												<span class="d-count">{rsvp.message.length}/1000</span>
											</div>
											<textarea
												id="{uid}-message"
												rows="4"
												maxlength="1000"
												bind:value={rsvp.message}
												disabled={rsvp.sending}
												placeholder="Tuliskan ucapan dan doa terbaik Anda"></textarea>
										</div>
										<button type="submit" class="d-btn d-btn-gold" disabled={rsvp.sending}
											>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
										>
										{#if rsvp.errorMessage}<p class="d-alert" role="alert">
												{rsvp.errorMessage}
											</p>{/if}
										{#if rsvp.feedback}<p class="d-feedback" role="status">{rsvp.feedback}</p>{/if}
									</form>
								{/if}
							</div>
						</DecoFrame>
					</div>
				</section>

				<section class="d-section d-wishes-sec" aria-labelledby="{uid}-wishes">
					{@render heading(`${uid}-wishes`, floors.wishes, 'Guest Book', 'Ucapan & Doa')}
					<div class="d-panel" data-reveal>
						<DecoFrame shape="card" steps={2} className="d-panel-frame">
							<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
							<div
								class="d-wishes"
								tabindex="0"
								role="region"
								aria-label="Daftar ucapan dan doa"
								{@attach rsvp.wishes}
							>
								{#each rsvp.messages as wish, index (index)}
									<article class="d-wish">
										<div class="d-wish-head">
											<h3>{wish.name}</h3>
											<span
												class="d-chip"
												class:is-yes={wish.rsvp_status === 'attending'}
												class:is-no={wish.rsvp_status === 'not_attending'}
												>{attendanceLabel(wish.rsvp_status)}</span
											>
										</div>
										<p>{wish.message}</p>
									</article>
								{/each}
								{#if rsvp.messagesLoading}<p class="d-state" role="status">Memuat ucapan...</p>{/if}
								{#if rsvp.messagesError}<p class="d-state" role="alert">{rsvp.messagesError}</p>
									<button type="button" class="d-btn d-btn-line" onclick={rsvp.retryMessages}
										>Coba lagi</button
									>
								{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="d-state">
										Belum ada ucapan.
									</p>{/if}
							</div>
						</DecoFrame>
					</div>
				</section>
			</div>

			<!-- ================================================================ gifts -->
			{#if kit.showGifts}
				<section class="d-section d-gift" aria-labelledby="{uid}-gift">
					<div class="d-frieze-top"><DecoFrieze /></div>
					{@render heading(`${uid}-gift`, floors.gift, 'Wedding Gift', 'Tanda Kasih')}
					<p class="d-lede" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="d-wrap d-gift-grid">
						{#each kit.gifts as gift, index (index)}
							<article class="d-card" data-reveal>
								<DecoFrame shape="card" steps={2} className="d-card-frame">
									<div class="d-card-in">
										<div class="d-card-top">
											<h3>{gift.provider || gift.name}</h3>
											<svg
												class="d-card-chip"
												viewBox="0 0 40 30"
												aria-hidden="true"
												focusable="false"
											>
												<rect
													x="1"
													y="1"
													width="38"
													height="28"
													rx="3"
													fill="none"
													stroke="currentColor"
												/>
												<path
													d="M1 10H14M1 20H14M26 10H39M26 20H39M14 1V29M26 1V29"
													stroke="currentColor"
												/>
											</svg>
										</div>
										<p class="d-card-number">{gift.number}</p>
										<div class="d-card-foot">
											<p class="d-card-owner">
												<span>Atas nama</span>
												{gift.owner || gift.name}
											</p>
											<button
												type="button"
												class="d-btn d-btn-line d-btn-small"
												onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
											>
										</div>
									</div>
								</DecoFrame>
							</article>
						{/each}
					</div>
					<p class="d-feedback d-copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ================================================================ closing -->
			<footer class="d-close" aria-labelledby="{uid}-closing" data-reveal>
				<div class="d-close-burst" aria-hidden="true"><DecoSunburst count={60} /></div>
				<div class="d-close-in">
					<DecoFan className="d-close-fan" />
					<h2 id="{uid}-closing">Terima Kasih</h2>
					<p>
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<DecoRule className="d-close-rule" />
					<p class="d-close-names">{kit.couple}</p>
					{#if yearRoman}<p class="d-close-year">{yearRoman}</p>{/if}
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="d-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="d-lightbox-bar">
				<p class="d-lightbox-count">
					{pad(kit.galleryIndex + 1)} <span>/</span>
					{pad(wedding.gallery.length)}
				</p>
				<button type="button" class="d-lightbox-close" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<div class="d-lightbox-stage">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="d-lightbox-nav">
					<button type="button" onclick={kit.previousPhoto}>
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"
							><path
								d="M10 2 4 8 10 14"
								fill="none"
								stroke="currentColor"
								stroke-width="1.6"
							/></svg
						>
						Sebelumnya
					</button>
					<button type="button" onclick={kit.nextPhoto}>
						Berikutnya
						<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"
							><path d="M6 2 12 8 6 14" fill="none" stroke="currentColor" stroke-width="1.6" /></svg
						>
					</button>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="d-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><span class="d-music-burst"><DecoSunburst count={20} /></span><svg
					class="d-music-icon"
					viewBox="0 0 20 20"
					aria-hidden="true"
					focusable="false"
					>{#if kit.playing}<path d="M6 4H9V16H6ZM11 4H14V16H11Z" fill="currentColor" />{:else}<path
							d="M6 3.5 16 10 6 16.5Z"
							fill="currentColor"
						/>{/if}</svg
				></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Deco Poiret';
		src: url('/fonts/mewah/deco-poiret-one.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Deco Limelight';
		src: url('/fonts/mewah/deco-limelight.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Deco Italiana';
		src: url('/fonts/mewah/deco-italiana.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Deco Josefin';
		src: url('/fonts/mewah/deco-josefin-sans.woff2') format('woff2');
		font-weight: 300 700;
		font-style: normal;
		font-display: swap;
	}

	.deco-theme {
		--bg: #0d0d0d;
		--surface: #171614;
		--ink: #f1e9d6;
		--muted: #bdb39c;
		--gold: #c9a24a;
		--gold-hi: #f3dfa0;
		--gold-deep: #8c6a2a;
		--jade: #2e5e55;
		--jade-deep: #15302b;
		--jade-hi: #9fd0c1;
		--hair: rgb(201 162 74 / 0.32);
		--leaf: linear-gradient(
			115deg,
			#8c6a2a 0%,
			#e9cf85 28%,
			#b48a35 50%,
			#f6e3a6 72%,
			#9c7630 100%
		);
		--leaf-text: linear-gradient(180deg, #fff3cf 8%, #e2c27a 55%, #b38b38 100%);
		--display: 'Deco Poiret', 'Poiret One', 'Josefin Sans', sans-serif;
		--numeral: 'Deco Limelight', 'Limelight', Georgia, serif;
		--serif: 'Deco Italiana', 'Italiana', Didot, Georgia, serif;
		--sans: 'Deco Josefin', 'Josefin Sans', 'Futura', 'Century Gothic', system-ui, sans-serif;
		--ease-out: cubic-bezier(0.16, 1, 0.3, 1);
		--ease-io: cubic-bezier(0.76, 0, 0.22, 1);
		--gutter: clamp(1.25rem, 5vw, 4rem);
		--fans: radial-gradient(
			circle at 50% 100%,
			#100f0d 0 7px,
			rgb(201 162 74 / 0.16) 7px 8px,
			#100f0d 8px 15px,
			rgb(201 162 74 / 0.12) 15px 16px,
			#100f0d 16px 23px,
			rgb(201 162 74 / 0.1) 23px 24px,
			#100f0d 24px 31px,
			rgb(201 162 74 / 0.2) 31px 32px,
			transparent 32px
		);
		position: relative;
		min-height: 100vh;
		background: var(--bg);
		color: var(--ink);
		font-family: var(--sans);
		font-size: 1rem;
		line-height: 1.65;
		-webkit-font-smoothing: antialiased;
		overflow-x: clip;
	}
	.deco-theme :global(*),
	.deco-theme :global(*::before),
	.deco-theme :global(*::after) {
		box-sizing: border-box;
	}
	.deco-theme :global(:focus-visible) {
		outline: 2px solid var(--gold-hi);
		outline-offset: 3px;
	}
	.deco-theme :global(img) {
		display: block;
		max-width: 100%;
	}
	.d-content {
		position: relative;
		background: var(--bg);
	}
	.d-content:focus {
		outline: none;
	}
	.d-wrap {
		width: min(100% - 2 * var(--gutter), 72rem);
		margin-inline: auto;
	}

	/* reveal ------------------------------------------------------------------ */
	.deco-theme :global([data-reveal]) {
		transition:
			opacity 1.1s var(--ease-out),
			transform 1.1s var(--ease-out);
	}
	.deco-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translate3d(0, 28px, 0);
	}

	/* section heading ------------------------------------------------------------ */
	.d-section {
		position: relative;
		padding-block: clamp(4.5rem, 9vw, 7rem);
	}
	.d-frieze-top {
		margin: calc(-1 * clamp(4.5rem, 9vw, 7rem)) 0 clamp(3.5rem, 7vw, 5rem);
		transform: translateY(-16px);
	}
	.d-frieze-span {
		grid-column: 1 / -1;
		margin: 0;
	}
	.d-head {
		display: grid;
		justify-items: center;
		gap: 0.6rem;
		width: min(100% - 2 * var(--gutter), 46rem);
		margin: 0 auto clamp(2.5rem, 6vw, 4rem);
		text-align: center;
	}
	.d-head :global(.d-head-fan) {
		width: clamp(4.5rem, 12vw, 6rem);
		color: var(--gold);
	}
	.d-head-eyebrow {
		display: inline-flex;
		align-items: center;
		gap: 0.85rem;
		margin: 0.4rem 0 0;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.38em;
		text-transform: uppercase;
		color: #d4bb7c;
	}
	.d-head-floor {
		display: inline-grid;
		place-items: center;
		min-width: 2.1rem;
		height: 2.1rem;
		padding: 0.2rem 0.4rem 0;
		border: 1px solid var(--gold);
		border-radius: 999px;
		font-family: var(--numeral);
		font-size: 0.85rem;
		letter-spacing: 0.04em;
		color: var(--gold-hi);
	}
	.d-head h2 {
		margin: 0;
		font-family: var(--display);
		font-size: clamp(2.3rem, 7.4vw, 4.4rem);
		font-weight: 400;
		line-height: 1.08;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		background: var(--leaf-text);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		padding-inline: 0.06em 0;
		text-wrap: balance;
	}
	.d-head :global(.d-head-rule) {
		margin-top: 0.4rem;
		color: var(--gold);
	}
	.d-lede {
		width: min(100% - 2 * var(--gutter), 36rem);
		margin: -1rem auto clamp(2.5rem, 6vw, 3.5rem);
		text-align: center;
		color: var(--muted);
		font-size: clamp(1rem, 2.4vw, 1.08rem);
		text-wrap: pretty;
	}

	/* hero ----------------------------------------------------------------------- */
	.d-hero {
		--ww: min(68vw, 18rem);
		--step: clamp(8px, 1.1vw, 14px);
		position: relative;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: clamp(1.1rem, 3svh, 1.8rem);
		min-height: 100svh;
		padding: clamp(4.5rem, 11svh, 7rem) var(--gutter) clamp(4rem, 10svh, 6rem);
		overflow: hidden;
		text-align: center;
		background:
			radial-gradient(ellipse 70% 46% at 50% 40%, rgb(201 162 74 / 0.2), transparent 70%),
			radial-gradient(ellipse 120% 60% at 50% 100%, rgb(46 94 85 / 0.22), transparent 70%),
			var(--bg);
	}
	.d-hero-burst {
		position: absolute;
		left: 50%;
		top: 40%;
		width: max(150vmax, 1100px);
		aspect-ratio: 1;
		translate: -50% -50%;
		opacity: 0.34;
		pointer-events: none;
		-webkit-mask-image: radial-gradient(circle, #000 8%, rgb(0 0 0 / 0.55) 22%, transparent 44%);
		mask-image: radial-gradient(circle, #000 8%, rgb(0 0 0 / 0.55) 22%, transparent 44%);
		animation: d-burst-in 2.4s var(--ease-out) both;
	}
	.d-hero-burst-spin {
		width: 100%;
		height: 100%;
	}
	.d-pilaster {
		position: absolute;
		top: 0;
		bottom: 0;
		width: clamp(1.25rem, 4vw, 4.5rem);
		background:
			linear-gradient(90deg, transparent 0 18%, var(--gold) 18% calc(18% + 1px), transparent 0),
			linear-gradient(90deg, transparent 0 46%, var(--gold) 46% calc(46% + 1px), transparent 0),
			linear-gradient(90deg, transparent 0 74%, var(--gold) 74% calc(74% + 1px), transparent 0);
		opacity: 0.4;
		-webkit-mask-image: linear-gradient(180deg, transparent, #000 25%, #000 75%, transparent);
		mask-image: linear-gradient(180deg, transparent, #000 25%, #000 75%, transparent);
		animation: d-fade 1.6s 0.4s ease both;
	}
	.d-pilaster-l {
		left: clamp(0.5rem, 2vw, 2.5rem);
	}
	.d-pilaster-r {
		right: clamp(0.5rem, 2vw, 2.5rem);
		transform: scaleX(-1);
	}
	.d-hero-eyebrow {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 0.9rem;
		margin: 0;
		font-size: clamp(0.68rem, 1.8vw, 0.8rem);
		font-weight: 600;
		letter-spacing: 0.44em;
		text-transform: uppercase;
		color: #dcc488;
		padding-left: 0.44em;
		animation: d-up 1.2s 0.2s var(--ease-out) both;
	}
	.d-dot {
		width: 0.45rem;
		height: 0.45rem;
		background: var(--gold);
		transform: rotate(45deg);
	}
	.d-hero-stage {
		position: relative;
		display: grid;
		justify-items: center;
		gap: clamp(1rem, 3svh, 1.6rem);
		width: 100%;
	}
	.d-window {
		position: relative;
		width: var(--ww);
		margin: 0;
		animation: d-window-in 1.6s 0.1s var(--ease-out) both;
	}
	.d-window :global(.d-window-frame) {
		aspect-ratio: 3 / 4;
		--df-outer: 3px;
		--df-gap: 7px;
		filter: drop-shadow(0 30px 60px rgb(0 0 0 / 0.65));
	}
	.d-window img,
	.d-portrait img,
	.d-chapter-photo img,
	.d-shot img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.d-fallback {
		display: grid;
		place-items: center;
		height: 100%;
		min-height: 100%;
		background:
			radial-gradient(circle at 50% 42%, rgb(46 94 85 / 0.55), transparent 62%),
			var(--fans) 0 0 / 64px 32px,
			var(--fans) 32px 16px / 64px 32px,
			#100f0d;
	}
	.d-fallback span,
	.d-fallback i {
		font-family: var(--numeral);
		font-size: clamp(4rem, 14vw, 7rem);
		font-style: normal;
		line-height: 1;
		background: var(--leaf-text);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}
	.d-portrait .d-fallback span {
		font-size: clamp(5rem, 22vw, 8rem);
	}
	.d-fallback-hero {
		grid-auto-flow: column;
		place-content: center;
		gap: 0.4rem;
	}
	.d-fallback-hero i {
		font-family: var(--serif);
		font-size: clamp(2rem, 6vw, 3rem);
	}
	.d-hero-names {
		position: relative;
		display: grid;
		justify-items: center;
		margin: 0;
		font-family: var(--display);
		font-weight: 400;
		line-height: 1;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.d-hero-name {
		display: block;
		max-width: 100%;
		padding-left: 0.08em;
		font-size: min(13vw, 4.6rem, calc((100vw - 2.5rem) / (var(--len) * 0.9)));
		background: var(--leaf-text);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
		overflow-wrap: anywhere;
		animation: d-name-in 1.6s var(--ease-out) both;
	}
	.d-hero-groom {
		animation-delay: 0.35s;
	}
	.d-hero-bride {
		animation-delay: 0.55s;
	}
	.d-hero-amp {
		display: grid;
		place-items: center;
		width: 3.2rem;
		height: 3.2rem;
		margin-block: 0.35rem;
		border: 1px solid var(--gold);
		border-radius: 50%;
		background: var(--bg);
		box-shadow:
			0 0 0 4px var(--bg),
			0 0 0 5px rgb(201 162 74 / 0.5);
		font-family: var(--serif);
		font-size: 1.7rem;
		letter-spacing: 0;
		text-transform: none;
		color: var(--gold-hi);
		animation: d-fade 1.2s 0.5s ease both;
	}
	.d-hero-amp span {
		translate: 0 0.06em;
	}
	.d-hero-date {
		position: relative;
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: clamp(0.8rem, 3vw, 1.6rem);
		width: min(100%, 30rem);
		margin: 0;
		font-size: clamp(0.7rem, 2vw, 0.84rem);
		font-weight: 600;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--ink);
		animation: d-up 1.2s 0.8s var(--ease-out) both;
	}
	.d-hero-date span {
		padding-block: 0.55rem 0.4rem;
		border-block: 1px solid var(--hair);
	}
	.d-hero-date span:first-child {
		text-align: right;
	}
	.d-hero-date span:last-child {
		text-align: left;
	}
	.d-hero-date strong {
		font-family: var(--numeral);
		font-size: clamp(2.4rem, 7vw, 3.4rem);
		font-weight: 400;
		line-height: 1;
		letter-spacing: 0.02em;
		color: var(--gold-hi);
	}
	.d-hero-date-text {
		display: block;
		text-align: center;
	}
	.d-hero-date-text span:first-child {
		display: inline-block;
		text-align: center;
	}
	.d-hero-note {
		position: relative;
		max-width: 30rem;
		margin: 0;
		color: var(--muted);
		font-size: clamp(0.95rem, 2.3vw, 1.05rem);
		text-wrap: balance;
		animation: d-up 1.2s 1s var(--ease-out) both;
	}
	.d-cue {
		position: absolute;
		left: 50%;
		bottom: clamp(1rem, 3svh, 2rem);
		width: 1px;
		height: 2.8rem;
		background: linear-gradient(var(--gold), transparent);
		translate: -50% 0;
		animation: d-fade 1s 1.4s ease both;
	}
	.d-cue span {
		position: absolute;
		left: -3px;
		top: 0;
		width: 7px;
		height: 7px;
		background: var(--gold-hi);
		transform: rotate(45deg);
		animation: d-cue 2.4s 1.6s var(--ease-io) infinite;
	}

	/* quote ---------------------------------------------------------------------- */
	.d-quote {
		position: relative;
		padding: clamp(4rem, 9vw, 7rem) var(--gutter);
		background:
			linear-gradient(180deg, var(--bg), transparent 18%, transparent 82%, var(--bg)),
			var(--fans) 0 0 / 64px 32px,
			var(--fans) 32px 16px / 64px 32px,
			#100f0d;
	}
	.d-quote-figure {
		width: min(100%, 50rem);
		margin: 0 auto;
	}
	.d-quote-figure :global(.d-quote-frame) {
		--step: clamp(9px, 1.4vw, 14px);
		--df-bg:
			radial-gradient(ellipse 80% 60% at 50% 0%, rgb(46 94 85 / 0.35), transparent 70%), #0d0d0d;
	}
	.d-quote-in {
		display: grid;
		justify-items: center;
		gap: 1.4rem;
		padding: clamp(2.5rem, 7vw, 4.5rem) clamp(1.4rem, 6vw, 4.5rem);
		text-align: center;
	}
	.d-quote-in :global(.d-quote-fan) {
		width: 5.5rem;
		color: var(--gold);
	}
	.d-quote blockquote {
		margin: 0;
	}
	.d-quote blockquote p {
		margin: 0;
		font-family: var(--sans);
		font-size: clamp(1.125rem, 2.4vw, 1.3rem);
		font-weight: 400;
		line-height: 1.75;
		letter-spacing: 0.01em;
		color: #f8f1e1;
		text-wrap: pretty;
	}
	.d-quote-in :global(.d-quote-rule) {
		color: var(--gold);
	}

	/* couple ---------------------------------------------------------------------- */
	.d-couple-grid {
		display: grid;
		gap: 2.5rem;
		justify-items: center;
	}
	.d-person {
		display: grid;
		justify-items: center;
		gap: 0.55rem;
		width: min(100%, 22rem);
		text-align: center;
	}
	.d-portrait {
		--step: clamp(9px, 1.2vw, 13px);
		position: relative;
		width: min(78vw, 19rem);
		margin-bottom: 1.4rem;
	}
	.d-portrait :global(.d-portrait-frame) {
		aspect-ratio: 3 / 4;
	}
	.d-person-groom img {
		object-position: 30% 40%;
	}
	.d-person-bride img {
		object-position: 70% 40%;
	}
	.d-portrait-badge {
		position: absolute;
		left: 50%;
		bottom: -1.3rem;
		display: grid;
		place-items: center;
		width: 2.7rem;
		height: 2.7rem;
		padding-top: 0.15rem;
		translate: -50% 0;
		border: 1px solid var(--gold);
		border-radius: 50%;
		background: var(--bg);
		box-shadow:
			0 0 0 4px var(--bg),
			0 0 0 5px rgb(201 162 74 / 0.45);
		font-family: var(--numeral);
		font-size: 0.95rem;
		color: var(--gold-hi);
	}
	.d-role {
		margin: 0.6rem 0 0;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.36em;
		text-transform: uppercase;
		color: var(--jade-hi);
	}
	.d-person-name {
		margin: 0;
		font-family: var(--display);
		font-size: min(clamp(2.2rem, 8vw, 3.3rem), calc((100vw - 3rem) / (var(--len) * 0.9)));
		font-weight: 400;
		line-height: 1.05;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--gold-hi);
		overflow-wrap: anywhere;
	}
	.d-parents {
		margin: 0.2rem 0 0;
		color: var(--muted);
		font-size: 1rem;
		line-height: 1.6;
	}
	.d-parents span {
		display: block;
		font-family: var(--serif);
		font-size: 1.15rem;
		color: var(--ink);
	}
	.d-couple-and {
		display: flex;
		align-items: center;
		gap: 1rem;
		width: min(100%, 18rem);
	}
	.d-couple-line {
		flex: 1;
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--gold));
	}
	.d-couple-line:last-child {
		background: linear-gradient(90deg, var(--gold), transparent);
	}
	.d-couple-amp {
		font-family: var(--serif);
		font-size: 3rem;
		line-height: 1;
		color: var(--gold);
	}

	/* events --------------------------------------------------------------------- */
	.d-band {
		position: relative;
		margin-bottom: clamp(3rem, 7vw, 5rem);
		padding: clamp(2.2rem, 5vw, 3.5rem) var(--gutter);
		background:
			repeating-linear-gradient(135deg, rgb(201 162 74 / 0.05) 0 1px, transparent 1px 14px),
			repeating-linear-gradient(45deg, rgb(201 162 74 / 0.05) 0 1px, transparent 1px 14px),
			linear-gradient(180deg, #1d3f39, var(--jade-deep));
		box-shadow:
			inset 0 1px 0 var(--gold),
			inset 0 5px 0 var(--jade-deep),
			inset 0 6px 0 rgb(201 162 74 / 0.5),
			inset 0 -1px 0 var(--gold),
			inset 0 -5px 0 var(--jade-deep),
			inset 0 -6px 0 rgb(201 162 74 / 0.5);
	}
	.d-band-title {
		margin: 0 0 1.6rem;
		text-align: center;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.4em;
		text-transform: uppercase;
		color: var(--gold-hi);
	}
	.d-timer {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.8rem 1rem;
		width: min(100%, 60rem);
		margin-inline: auto;
	}
	.d-gauge {
		display: grid;
		justify-items: center;
		gap: 0.2rem;
		color: var(--gold);
	}
	.d-gauge :global(.deco-dial) {
		width: min(100%, 10rem);
	}
	.d-gauge strong {
		margin-top: 0.4rem;
		font-family: var(--numeral);
		font-size: clamp(2rem, 7vw, 2.8rem);
		font-weight: 400;
		line-height: 1;
		color: var(--ink);
		font-variant-numeric: tabular-nums;
	}
	.d-gauge span {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--jade-hi);
		padding-left: 0.34em;
	}
	.d-event-grid {
		display: grid;
		gap: clamp(1.5rem, 4vw, 2.5rem);
	}
	.d-event :global(.d-event-frame) {
		--step: 11px;
		height: 100%;
		--df-bg:
			radial-gradient(ellipse 90% 55% at 50% 0%, rgb(201 162 74 / 0.12), transparent 70%), #121110;
	}
	.d-event {
		height: 100%;
	}
	.d-event-in {
		display: grid;
		justify-items: center;
		align-content: start;
		gap: 0.7rem;
		height: 100%;
		padding: clamp(2.2rem, 6vw, 3.2rem) clamp(1.4rem, 5vw, 2.6rem);
		text-align: center;
	}
	.d-event-in :global(.d-event-fan) {
		width: 4.5rem;
		color: var(--gold);
	}
	.d-event-no {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.36em;
		text-transform: uppercase;
		color: var(--jade-hi);
	}
	.d-event h3 {
		margin: 0;
		font-family: var(--display);
		font-size: clamp(2rem, 6vw, 2.7rem);
		font-weight: 400;
		line-height: 1.1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--gold-hi);
	}
	.d-cal {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		width: 100%;
		margin: 0.6rem 0 0;
		font-size: 0.76rem;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}
	.d-cal span {
		padding-block: 0.5rem 0.35rem;
		border-block: 1px solid var(--hair);
	}
	.d-cal span:first-child {
		text-align: right;
	}
	.d-cal span:last-child {
		text-align: left;
	}
	.d-cal strong {
		font-family: var(--numeral);
		font-size: 3.2rem;
		font-weight: 400;
		line-height: 1;
		color: var(--ink);
	}
	.d-event-time {
		margin: 0.2rem 0 0;
		font-family: var(--serif);
		font-size: 1.3rem;
		color: var(--ink);
	}
	.d-event-address {
		max-width: 26rem;
		margin: 0;
		color: var(--muted);
		text-wrap: balance;
	}

	/* buttons -------------------------------------------------------------------- */
	.d-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		min-height: 3rem;
		padding: 0.85rem 1.5rem 0.7rem;
		border: 0;
		font-family: var(--sans);
		font-size: 0.76rem;
		font-weight: 700;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		clip-path: polygon(9px 0, calc(100% - 9px) 0, 100% 50%, calc(100% - 9px) 100%, 9px 100%, 0 50%);
		transition:
			background-position 0.8s var(--ease-out),
			background-color 0.3s ease,
			color 0.3s ease,
			transform 0.2s ease;
	}
	.d-btn svg {
		width: 0.9rem;
		height: auto;
		margin-top: -0.15rem;
	}
	.d-btn:focus-visible {
		outline: 2px solid currentColor;
		outline-offset: -7px;
	}
	.d-btn:active {
		transform: scale(0.97);
	}
	.d-btn:disabled {
		cursor: default;
		opacity: 0.6;
	}
	.d-btn-line {
		margin-top: 0.6rem;
		background:
			linear-gradient(var(--bg), var(--bg)) padding-box,
			var(--leaf);
		background-color: transparent;
		color: var(--gold-hi);
		position: relative;
		isolation: isolate;
	}
	.d-btn-line::before {
		content: '';
		position: absolute;
		inset: 1px;
		z-index: -1;
		background: #0f0e0c;
		clip-path: polygon(
			8.6px 0,
			calc(100% - 8.6px) 0,
			100% 50%,
			calc(100% - 8.6px) 100%,
			8.6px 100%,
			0 50%
		);
		transition: background-color 0.3s ease;
	}
	.d-btn-line {
		background: var(--leaf);
	}
	.d-btn-line:hover::before {
		background: var(--jade-deep);
	}
	.d-btn-gold {
		background: var(--leaf);
		background-size: 220% 100%;
		color: #0d0d0d;
	}
	.d-btn-gold:hover {
		background-position: 100% 0;
	}
	.d-btn-small {
		min-height: 2.6rem;
		padding: 0.7rem 1.1rem 0.55rem;
		font-size: 0.68rem;
		letter-spacing: 0.16em;
	}

	/* story ---------------------------------------------------------------------- */
	.d-story {
		background:
			linear-gradient(180deg, var(--bg), transparent 12%, transparent 88%, var(--bg)),
			var(--fans) 0 0 / 64px 32px,
			var(--fans) 32px 16px / 64px 32px,
			#100f0d;
	}
	.d-story-body {
		position: relative;
		--axis: 1.45rem;
	}
	.d-shaft {
		position: absolute;
		top: 0.5rem;
		bottom: 0.5rem;
		left: var(--axis);
		width: 2px;
		translate: -50% 0;
		background: rgb(201 162 74 / 0.18);
	}
	.d-shaft-fill {
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, var(--gold-hi), var(--gold) 60%, var(--gold-deep));
		transform-origin: top;
		transform: scaleY(var(--p, 0));
	}
	.d-chapters {
		display: grid;
		gap: clamp(3rem, 8vw, 5rem);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.d-chapter {
		position: relative;
		display: grid;
		gap: 1.3rem;
		padding-left: calc(var(--axis) * 2 + 0.6rem);
	}
	.d-floor {
		position: absolute;
		left: var(--axis);
		top: 0;
		display: grid;
		place-items: center;
		width: 2.9rem;
		height: 2.9rem;
		padding-top: 0.15rem;
		translate: -50% 0;
		border: 1px solid var(--gold);
		border-radius: 50%;
		background: var(--bg);
		box-shadow:
			0 0 0 4px var(--bg),
			0 0 0 5px rgb(201 162 74 / 0.4);
		font-family: var(--numeral);
		font-size: 0.92rem;
		color: var(--gold-hi);
		transition:
			background-color 0.6s 0.3s ease,
			color 0.6s 0.3s ease,
			box-shadow 0.6s 0.3s ease;
	}
	.d-chapter:global(.is-in) .d-floor {
		background: var(--gold);
		color: #0d0d0d;
		box-shadow:
			0 0 0 4px var(--bg),
			0 0 0 5px rgb(201 162 74 / 0.6),
			0 0 26px rgb(243 223 160 / 0.45);
	}
	.d-chapter-photo {
		width: min(100%, 22rem);
	}
	.d-chapter-photo :global(.d-chapter-frame) {
		aspect-ratio: 4 / 4.6;
	}
	.d-chapter-text {
		max-width: 30rem;
	}
	.d-chapter-date {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--jade-hi);
	}
	.d-chapter h3 {
		margin: 0.3rem 0 0.6rem;
		font-family: var(--display);
		font-size: clamp(1.8rem, 5vw, 2.5rem);
		font-weight: 400;
		line-height: 1.1;
		letter-spacing: 0.05em;
		text-transform: uppercase;
		color: var(--gold-hi);
	}
	.d-chapter-text p:last-child {
		margin: 0;
		color: var(--muted);
	}

	/* gallery -------------------------------------------------------------------- */
	.d-gallery-grid {
		--step: clamp(8px, 1vw, 12px);
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: clamp(1rem, 2.6vw, 2rem) clamp(0.75rem, 2.4vw, 2rem);
	}
	.d-shot {
		position: relative;
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
		color: inherit;
	}
	.d-shot :global(.d-shot-frame) {
		aspect-ratio: 3 / 4;
		--df-gap: 5px;
	}
	.d-shot img {
		transition: transform 1.2s var(--ease-out);
	}
	.d-shot img.is-broken {
		visibility: hidden;
	}
	.d-shot .d-fallback {
		position: absolute;
		inset: 0;
	}
	.d-shot .d-fallback span {
		font-size: clamp(1.6rem, 5vw, 2.6rem);
	}
	.d-shot-sheen {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			110deg,
			transparent 35%,
			rgb(255 245 215 / 0.28) 50%,
			transparent 65%
		);
		transform: translate3d(-120%, 0, 0);
		transition: transform 1.1s var(--ease-io);
		pointer-events: none;
	}
	.d-shot:hover img,
	.d-shot:focus-visible img {
		transform: scale(1.06);
	}
	.d-shot:hover .d-shot-sheen,
	.d-shot:focus-visible .d-shot-sheen {
		transform: translate3d(120%, 0, 0);
	}
	.d-shot-no {
		display: block;
		margin-top: 0.7rem;
		font-family: var(--numeral);
		font-size: 0.85rem;
		letter-spacing: 0.2em;
		text-align: center;
		color: var(--gold);
	}

	/* lightbox ------------------------------------------------------------------- */
	.d-lightbox {
		width: 100vw;
		max-width: 100vw;
		height: 100dvh;
		max-height: 100dvh;
		margin: 0;
		padding: clamp(0.75rem, 3vw, 2rem);
		border: 0;
		background: rgb(6 6 5 / 0.97);
		color: var(--ink);
	}
	.d-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 1rem;
	}
	.d-lightbox::backdrop {
		background: rgb(0 0 0 / 0.85);
	}
	.d-lightbox-bar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.d-lightbox-count {
		margin: 0;
		font-family: var(--numeral);
		font-size: 1.1rem;
		letter-spacing: 0.12em;
		color: var(--gold-hi);
	}
	.d-lightbox-count span {
		color: var(--gold);
	}
	.d-lightbox button {
		min-height: 2.75rem;
		padding: 0.7rem 1.2rem 0.55rem;
		border: 1px solid var(--gold);
		background: #0f0e0c;
		color: var(--gold-hi);
		font-family: var(--sans);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
		transition: background-color 0.3s ease;
	}
	.d-lightbox button:hover {
		background: var(--jade-deep);
	}
	.d-lightbox-stage {
		position: relative;
		min-height: 0;
	}
	.d-lightbox-stage img {
		position: absolute;
		inset: 0;
		margin: auto;
		width: auto;
		height: auto;
		max-width: calc(100% - 12px);
		max-height: calc(100% - 12px);
		object-fit: contain;
		padding: 6px;
		border: 1px solid var(--gold);
		outline: 1px solid rgb(201 162 74 / 0.4);
		outline-offset: 5px;
		background: #0d0d0d;
	}
	.d-lightbox-nav {
		display: flex;
		justify-content: center;
		gap: 0.75rem;
	}
	.d-lightbox-nav button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
	}
	.d-lightbox-nav svg {
		width: 0.8rem;
		margin-top: -0.15rem;
	}

	/* rsvp + wishes -------------------------------------------------------------- */
	.d-guest {
		background:
			radial-gradient(ellipse 60% 40% at 50% 0%, rgb(46 94 85 / 0.2), transparent 70%), var(--bg);
	}
	.d-panel {
		width: min(100% - 2 * var(--gutter), 38rem);
		margin-inline: auto;
	}
	.d-panel :global(.d-panel-frame) {
		--step: 10px;
		--df-bg: #121110;
	}
	.d-panel-in {
		padding: clamp(1.6rem, 5vw, 2.6rem);
	}
	.d-state {
		margin: 0;
		color: var(--muted);
		text-align: center;
	}
	.d-form {
		display: grid;
		gap: 1.5rem;
	}
	.d-field {
		display: grid;
		gap: 0.5rem;
	}
	.d-field-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}
	.d-form label,
	.d-choices legend {
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: #d4bb7c;
	}
	.d-count {
		font-family: var(--numeral);
		font-size: 0.8rem;
		color: var(--muted);
	}
	.d-form input:not([type='radio']),
	.d-form textarea {
		width: 100%;
		padding: 0.9rem 1rem 0.75rem;
		border: 1px solid rgb(201 162 74 / 0.45);
		border-radius: 0;
		background: #0a0a09;
		color: var(--ink);
		font-family: var(--sans);
		font-size: 1rem;
		line-height: 1.5;
		transition: border-color 0.3s ease;
	}
	.d-form input[readonly] {
		font-family: var(--serif);
		font-size: 1.3rem;
		color: var(--gold-hi);
		border-style: solid none;
		background: transparent;
		text-align: center;
	}
	.d-form textarea {
		resize: vertical;
		min-height: 8rem;
	}
	.d-form textarea::placeholder {
		color: #8a8273;
	}
	.d-form input:focus-visible,
	.d-form textarea:focus-visible {
		border-color: var(--gold-hi);
		outline: 1px solid var(--gold-hi);
		outline-offset: 0;
	}
	.d-choices {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.d-choices legend {
		margin-bottom: 0.6rem;
		padding: 0;
	}
	.d-form .d-choice {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		padding: 0.95rem 1rem 0.85rem;
		border: 1px solid rgb(201 162 74 / 0.35);
		background: #0f0e0c;
		font-family: var(--sans);
		font-size: 1rem;
		font-weight: 400;
		letter-spacing: 0.02em;
		text-transform: none;
		color: var(--ink);
		cursor: pointer;
		transition:
			border-color 0.3s ease,
			background-color 0.3s ease;
	}
	.d-form .d-choice:hover {
		border-color: var(--gold);
	}
	.d-form .d-choice.chosen {
		border-color: var(--gold);
		background: linear-gradient(90deg, rgb(46 94 85 / 0.55), rgb(21 48 43 / 0.6));
	}
	.d-choice input {
		flex: none;
		appearance: none;
		width: 1.5rem;
		height: 1.5rem;
		margin: -0.15rem 0 0;
		border: 1.5px solid var(--gold);
		border-radius: 50%;
		background: radial-gradient(circle, #1a1814 40%, #0a0a09);
		cursor: pointer;
		transition:
			background 0.3s ease,
			box-shadow 0.3s ease;
	}
	.d-choice input:checked {
		background: radial-gradient(circle at 40% 35%, #fff3cf, var(--gold) 60%, var(--gold-deep));
		box-shadow:
			inset 0 0 0 3px #0d0d0d,
			0 0 14px rgb(243 223 160 / 0.5);
	}
	.d-choice input:focus-visible {
		outline: 2px solid var(--gold-hi);
		outline-offset: 3px;
	}
	.d-form .d-btn-gold {
		justify-self: stretch;
		min-height: 3.3rem;
	}
	.d-alert {
		margin: 0;
		padding: 0.8rem 1rem;
		border-left: 2px solid #e0806d;
		background: rgb(224 128 109 / 0.1);
		color: #f3c0b4;
	}
	.d-feedback {
		margin: 0;
		color: var(--jade-hi);
		text-align: center;
	}
	.d-feedback:empty {
		display: none;
	}
	.d-wishes {
		max-height: 30rem;
		overflow-y: auto;
		padding: 0.6rem clamp(1.2rem, 4vw, 2rem) 1.2rem;
		scrollbar-color: var(--gold) transparent;
		scrollbar-width: thin;
		overscroll-behavior: contain;
	}
	.d-wishes:focus-visible {
		outline-offset: -4px;
	}
	.d-wish {
		position: relative;
		padding: 1.3rem 0 1.2rem;
		border-bottom: 1px solid rgb(201 162 74 / 0.18);
	}
	.d-wish:last-of-type {
		border-bottom: 0;
	}
	.d-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem 1rem;
		margin-bottom: 0.45rem;
	}
	.d-wish h3 {
		margin: 0;
		font-family: var(--display);
		font-size: 1.35rem;
		font-weight: 400;
		letter-spacing: 0.04em;
		color: var(--gold-hi);
		overflow-wrap: anywhere;
	}
	.d-chip {
		padding: 0.3rem 0.7rem 0.2rem;
		border: 1px solid rgb(201 162 74 / 0.4);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.d-chip.is-yes {
		border-color: rgb(159 208 193 / 0.5);
		background: rgb(46 94 85 / 0.5);
		color: #cbe8df;
	}
	.d-chip.is-no {
		color: #d9c9a8;
	}
	.d-wish p {
		margin: 0;
		color: var(--ink);
		opacity: 0.88;
		overflow-wrap: anywhere;
	}
	.d-wishes > .d-state {
		padding: 1rem 0;
	}

	/* gifts ---------------------------------------------------------------------- */
	.d-gift-grid {
		display: grid;
		gap: 1.5rem;
		justify-content: center;
		grid-template-columns: minmax(0, 28rem);
	}
	.d-card :global(.d-card-frame) {
		--step: 10px;
		--df-gap-bg: #0d0d0d;
		--df-bg:
			repeating-linear-gradient(135deg, rgb(201 162 74 / 0.07) 0 1px, transparent 1px 10px),
			repeating-linear-gradient(45deg, rgb(201 162 74 / 0.07) 0 1px, transparent 1px 10px),
			radial-gradient(ellipse 120% 90% at 0% 0%, #3a7468, #1f4740 55%, #142f2a);
	}
	.d-card-in {
		display: grid;
		gap: 1.1rem;
		padding: clamp(1.5rem, 5vw, 2.2rem);
		min-height: 15rem;
	}
	.d-card-top {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: 1rem;
	}
	.d-card h3 {
		margin: 0;
		font-family: var(--display);
		font-size: clamp(1.5rem, 5vw, 1.9rem);
		font-weight: 400;
		line-height: 1.1;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--gold-hi);
	}
	.d-card-chip {
		flex: none;
		width: 2.6rem;
		color: var(--gold);
	}
	.d-card-number {
		margin: 0;
		font-family: var(--sans);
		font-size: clamp(1.35rem, 5.4vw, 1.75rem);
		font-weight: 600;
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.16em;
		color: var(--ink);
		overflow-wrap: anywhere;
	}
	.d-card-foot {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 0.8rem 1rem;
	}
	.d-card-owner {
		margin: 0;
		font-family: var(--serif);
		font-size: 1.2rem;
		line-height: 1.3;
		color: var(--ink);
	}
	.d-card-owner span {
		display: block;
		font-family: var(--sans);
		font-size: 0.66rem;
		font-weight: 600;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: #cbe8df;
	}
	.d-card .d-btn-line {
		margin-top: 0;
	}
	.d-card .d-btn-line::before {
		background: #10241f;
	}
	.d-copy-status {
		margin-top: 1.5rem;
	}

	/* closing -------------------------------------------------------------------- */
	.d-close {
		position: relative;
		display: grid;
		place-items: center;
		min-height: min(90svh, 46rem);
		padding: clamp(6rem, 14vw, 9rem) var(--gutter) clamp(8rem, 18vw, 12rem);
		overflow: hidden;
		text-align: center;
		background:
			radial-gradient(ellipse 70% 50% at 50% 100%, rgb(201 162 74 / 0.28), transparent 70%),
			var(--bg);
	}
	.d-close-burst {
		position: absolute;
		left: 50%;
		bottom: 0;
		width: max(120vw, 900px);
		aspect-ratio: 1;
		translate: -50% 50%;
		opacity: 0.5;
		pointer-events: none;
	}
	.d-close-in {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 1rem;
		max-width: 40rem;
		padding: clamp(2rem, 5vw, 3rem) clamp(1.2rem, 4vw, 3rem);
		background: radial-gradient(ellipse at center, rgb(13 13 13 / 0.85) 40%, transparent 72%);
	}
	.d-close-in :global(.d-close-fan) {
		width: 6rem;
		color: var(--gold);
	}
	.d-close h2 {
		margin: 0;
		font-family: var(--display);
		font-size: clamp(2.6rem, 9vw, 5rem);
		font-weight: 400;
		line-height: 1.05;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		background: var(--leaf-text);
		-webkit-background-clip: text;
		background-clip: text;
		-webkit-text-fill-color: transparent;
	}
	.d-close-in > p:not([class]) {
		margin: 0;
		color: var(--ink);
		font-size: clamp(1rem, 2.4vw, 1.1rem);
		text-wrap: balance;
	}
	.d-close-in :global(.d-close-rule) {
		color: var(--gold);
	}
	.d-close-names {
		margin: 0;
		font-family: var(--serif);
		font-size: clamp(1.8rem, 6vw, 2.6rem);
		color: var(--gold-hi);
	}
	.d-close-year {
		margin: 0;
		font-family: var(--numeral);
		font-size: 0.9rem;
		letter-spacing: 0.4em;
		color: var(--gold);
		padding-left: 0.4em;
	}

	/* music ---------------------------------------------------------------------- */
	.d-music {
		position: fixed;
		right: clamp(0.9rem, 3vw, 1.75rem);
		bottom: clamp(0.9rem, 3vw, 1.75rem);
		z-index: 40;
		display: grid;
		place-items: center;
		width: 3.3rem;
		height: 3.3rem;
		padding: 0;
		border: 1px solid var(--gold);
		border-radius: 50%;
		background: #0d0d0d;
		box-shadow:
			0 0 0 3px #0d0d0d,
			0 0 0 4px rgb(201 162 74 / 0.5),
			0 10px 30px rgb(0 0 0 / 0.5);
		color: var(--gold-hi);
		cursor: pointer;
		overflow: hidden;
	}
	.d-music-burst {
		position: absolute;
		inset: -10%;
		opacity: 0.45;
	}
	.d-music.is-playing .d-music-burst {
		animation: d-spin 12s linear infinite;
	}
	.d-music-icon {
		position: relative;
		width: 1.1rem;
		height: 1.1rem;
	}

	/* keyframes ------------------------------------------------------------------ */
	@keyframes d-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes d-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes d-up {
		from {
			opacity: 0;
			transform: translate3d(0, 18px, 0);
		}
	}
	@keyframes d-burst-in {
		from {
			opacity: 0.15;
			transform: scale(1.18);
		}
	}
	@keyframes d-window-in {
		from {
			opacity: 0;
			transform: translate3d(0, 40px, 0) scale(0.96);
		}
	}
	@keyframes d-name-in {
		from {
			opacity: 0;
			letter-spacing: 0.4em;
		}
	}
	@keyframes d-cue {
		0% {
			transform: translateY(0) rotate(45deg);
			opacity: 0;
		}
		20% {
			opacity: 1;
		}
		80% {
			opacity: 1;
		}
		100% {
			transform: translateY(2.4rem) rotate(45deg);
			opacity: 0;
		}
	}

	/* tablet + desktop ----------------------------------------------------------- */
	@media (min-width: 600px) {
		.d-timer {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.d-choices {
			grid-template-columns: 1fr 1fr;
		}
		.d-choices legend {
			grid-column: 1 / -1;
		}
		.d-gift-grid {
			grid-template-columns: repeat(auto-fit, minmax(0, 26rem));
		}
	}

	@media (min-width: 760px) {
		.d-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			gap: clamp(1rem, 3vw, 3rem);
		}
		.d-couple-and {
			flex-direction: column;
			align-self: stretch;
			width: auto;
			padding-block: 2rem 6rem;
		}
		.d-couple-line {
			width: 1px;
			height: auto;
			background: linear-gradient(180deg, transparent, var(--gold));
		}
		.d-couple-line:last-child {
			background: linear-gradient(180deg, var(--gold), transparent);
		}
		.d-portrait {
			width: min(100%, 19rem);
		}
		.d-person-name {
			font-size: min(3.3rem, calc((44vw - 3rem) / (var(--len) * 0.9)));
		}
		.d-event-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: stretch;
		}
		.d-event h3 {
			font-size: clamp(1.8rem, 3.4vw + 0.2rem, 2.7rem);
		}
		.d-story-body {
			--axis: 50%;
		}
		.d-chapter {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: center;
			gap: 0 clamp(4.5rem, 10vw, 8rem);
			padding-left: 0;
		}
		.d-floor {
			top: 50%;
			translate: -50% -50%;
		}
		.d-chapter-photo {
			justify-self: end;
		}
		.d-chapter-text {
			justify-self: start;
		}
		.d-chapter:nth-child(even) .d-chapter-photo {
			grid-column: 2;
			grid-row: 1;
			justify-self: start;
		}
		.d-chapter:nth-child(even) .d-chapter-text {
			grid-column: 1;
			grid-row: 1;
			justify-self: end;
			text-align: right;
		}
		.d-chapter:not(.has-photo) .d-chapter-text {
			grid-column: 2;
		}
		.d-chapter:not(.has-photo):nth-child(even) .d-chapter-text {
			grid-column: 1;
		}
	}

	@media (min-width: 1000px) {
		.d-hero {
			--ww: clamp(17rem, 25vw, 24rem);
			gap: clamp(1rem, 2.6svh, 1.8rem);
		}
		.d-hero-stage {
			grid-template-columns: minmax(0, 1fr) var(--ww) minmax(0, 1fr);
			align-items: center;
			gap: 0;
			max-width: 90rem;
		}
		.d-window {
			grid-column: 2;
			grid-row: 1;
		}
		.d-hero-names {
			grid-column: 1 / -1;
			grid-row: 1;
			grid-template-columns: subgrid;
			align-items: center;
			align-self: stretch;
			pointer-events: none;
		}
		.d-hero-name {
			font-size: min(7vw, 8rem, calc((50vw - var(--ww) / 2 - 3rem) / (var(--len) * 0.9)));
		}
		.d-hero-groom {
			grid-column: 1;
			justify-self: end;
			text-align: right;
			padding-right: clamp(1.5rem, 3vw, 3rem);
		}
		.d-hero-bride {
			grid-column: 3;
			justify-self: start;
			text-align: left;
			padding-left: clamp(1.5rem, 3vw, 3rem);
		}
		.d-hero-amp {
			grid-column: 2;
			grid-row: 1;
			align-self: end;
			margin-bottom: -1.6rem;
			width: 3.6rem;
			height: 3.6rem;
			font-size: 2rem;
		}
		.d-hero-date {
			margin-top: 1.4rem;
		}
		.d-guest {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: start;
			gap: 0 clamp(1.5rem, 3vw, 3rem);
			padding-inline: var(--gutter);
		}
		.d-guest .d-panel {
			width: min(100%, 38rem);
		}
		.d-guest .d-head {
			width: min(100%, 46rem);
		}
		.d-gallery-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.d-shot-arch {
			margin-top: clamp(2rem, 5vw, 4rem);
		}
		.d-guest .d-head h2 {
			font-size: clamp(1.9rem, 2.8vw, 2.8rem);
		}
		.d-person {
			width: min(100%, 26rem);
		}
		.d-portrait {
			width: min(100%, 24rem);
		}
		.d-gauge :global(.deco-dial) {
			width: min(100%, 12.5rem);
		}
		.d-gauge strong {
			font-size: 3.2rem;
		}
	}

	/* reduced motion ------------------------------------------------------------- */
	@media (prefers-reduced-motion: reduce) {
		.deco-theme :global([data-reveal]),
		.deco-theme :global([data-reveal]:not(.is-in)) {
			opacity: 1;
			transform: none;
			transition: none;
		}
		.d-content *,
		.d-content :global(*),
		.d-music-burst {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
