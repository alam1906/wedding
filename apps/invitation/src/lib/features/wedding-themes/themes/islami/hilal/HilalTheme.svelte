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
	import HilalCover from './HilalCover.svelte';
	import HilalFrame from './HilalFrame.svelte';
	import HilalLantern from './HilalLantern.svelte';
	import HilalMoon from './HilalMoon.svelte';
	import HilalSky from './HilalSky.svelte';
	import { crescent, dust, khatam, ticks } from './geometry.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	const ayat = $derived(matchAyat(wedding.quote));
	const quoteText = $derived(
		wedding.quote ? (ayat ? stripCitation(wedding.quote) : wedding.quote) : ''
	);

	let failed = $state<Record<string, boolean>>({});
	const ok = (key: string, url: string | undefined | null) => Boolean(url) && !failed[key];
	const broken = (key: string) => () => (failed = { ...failed, [key]: true });

	// Geometry ------------------------------------------------------------------------------------
	const star = khatam(12, 12, 11);
	const starSmall = khatam(12, 12, 7);
	const ringTicks = ticks(108, 112, 72);
	const ringMajor = ticks(104, 114, 12, Math.PI / 12);
	const ringStars = [0, 1, 2, 3].map((i) => {
		const a = (Math.PI / 2) * i - Math.PI / 2;
		return khatam(+(122 * Math.cos(a)).toFixed(2), +(122 * Math.sin(a)).toFixed(2), 7);
	});
	const hug = crescent(127, 13, 122);
	const emblem = crescent(10, 5.2, 8.6);
	const storyDust = dust(77, 4);

	/** Countdown moons: each unit's value as a share of its cycle; a day count beyond 30 shows a full moon. */
	const CYCLE: Record<string, number> = { Hari: 30, Jam: 24, Menit: 60, Detik: 60 };
	const phaseOf = (label: string, value: number) =>
		Math.max(0.04, Math.min(1, value / (CYCLE[label] ?? 60)));

	const galleryShape = (index: number, count: number) => {
		if (count === 1) return 'is-solo';
		if (count === 2) return 'is-pair';
		const position = index % 4;
		if (position === 0) return 'is-tall';
		if (position === 3 || index === count - 1) return 'is-wide';
		return '';
	};

	/** The small fixed moon waxes from hilal to purnama as the guest scrolls (rAF + passive listeners). */
	const scrollMoon: Attachment<HTMLElement> = (element) => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const max = document.documentElement.scrollHeight - window.innerHeight;
			const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 1;
			element.style.setProperty('--phase', (0.12 + progress * 0.88).toFixed(3));
			element.style.setProperty('--progress', progress.toFixed(3));
			element.classList.toggle('is-full', progress > 0.985);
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

{#snippet heading(id: string, title: string, eyebrow: string)}
	<div class="hl-heading" data-reveal>
		<svg class="hl-emblem" viewBox="-14 -14 28 28" aria-hidden="true" focusable="false">
			<path d={emblem} transform="rotate(-30)" />
			<path d={starSmall} transform="translate(-0.5 -7.5) scale(0.42)" />
		</svg>
		<p class="hl-eyebrow" lang="en">{eyebrow}</p>
		<h2 {id}>{title}</h2>
		<span class="hl-rule" aria-hidden="true"
			><i></i><svg viewBox="0 0 24 24"><path d={star} /></svg><i></i></span
		>
	</div>
{/snippet}

<main class="hilal-theme" class:is-open={kit.opened}>
	<HilalSky />

	{#if kit.coverVisible}
		<HilalCover {kit} />
	{/if}

	{#if kit.opened}
		<div class="hl-content" tabindex="-1" {@attach kit.reveal}>
			{#if !kit.reducedMotion}<span class="hl-afterglow" aria-hidden="true"></span>{/if}

			<div class="hl-scrollmoon" aria-hidden="true" {@attach scrollMoon}>
				<svg class="hl-scrollmoon-ring" viewBox="0 0 48 48" focusable="false">
					<circle cx="24" cy="24" r="22.5" pathLength="100" />
					<circle class="hl-scrollmoon-track" cx="24" cy="24" r="22.5" pathLength="100" />
				</svg>
				<span class="hl-scrollmoon-disc"><HilalMoon tilt={-28} detail={false} /></span>
			</div>

			<!-- ============================================================ hero -->
			<section class="hl-hero" aria-label="Pembuka">
				<HilalLantern class="hl-hero-lantern hl-hl-1" size={40} chain={36} sway={5.6} delay={-1} />
				<HilalLantern
					class="hl-hero-lantern hl-hl-2"
					size={48}
					chain={92}
					variant="globe"
					sway={6.4}
					delay={-3}
				/>
				<HilalLantern class="hl-hero-lantern hl-hl-3" size={34} chain={150} sway={5} delay={-2} />

				<p class="hl-basmalah hl-enter" lang="ar" dir="rtl">{BASMALAH}</p>

				<div class="hl-hero-stage">
					<div class="hl-portal hl-enter">
						<span class="hl-portal-glow"></span>
						<svg class="hl-portal-ring" viewBox="-130 -130 260 260" aria-hidden="true">
							<circle r="124" fill="none" stroke="#d4b06a" stroke-opacity="0.35" />
							<circle
								r="117"
								fill="none"
								stroke="#e6d3a3"
								stroke-width="1.6"
								stroke-linecap="round"
								stroke-dasharray="0 6.13"
							/>
							<g stroke="#d4b06a" stroke-opacity="0.55" stroke-width="0.7">
								{#each ringTicks as t, i (i)}<line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />{/each}
							</g>
							<g stroke="#e6d3a3" stroke-width="1.2">
								{#each ringMajor as t, i (i)}<line x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />{/each}
							</g>
							<circle r="103" fill="none" stroke="#d4b06a" stroke-width="1.2" />
							{#each ringStars as s, i (i)}<path d={s} fill="#0e1430" stroke="#e6d3a3" />{/each}
						</svg>
						<svg class="hl-portal-hug" viewBox="-130 -130 260 260" aria-hidden="true">
							<defs>
								<linearGradient id="{uid}-hug" x1="0" y1="0" x2="1" y2="1">
									<stop offset="0" stop-color="#f6e2a8" />
									<stop offset="0.6" stop-color="#d4b06a" />
									<stop offset="1" stop-color="#8a6a2c" />
								</linearGradient>
							</defs>
							<path d={hug} fill="url(#{uid}-hug)" transform="rotate(-50)" />
						</svg>
						<div class="hl-portal-photo">
							{#if ok('cover', wedding.cover_url)}
								<img
									src={wedding.cover_url}
									alt={kit.couple}
									width="1200"
									height="800"
									decoding="async"
									onerror={broken('cover')}
								/>
							{:else}
								<span class="hl-portal-monogram" aria-hidden="true"
									>{kit.groom.charAt(0)}<i>&amp;</i>{kit.bride.charAt(0)}</span
								>
							{/if}
						</div>
					</div>
					<h2 class="hl-hero-names hl-enter">
						<span class="hl-hero-name hl-hero-groom">{kit.groom}</span>
						<span class="hl-hero-amp">&amp;</span>
						<span class="hl-hero-name hl-hero-bride">{kit.bride}</span>
					</h2>
				</div>

				<p class="hl-hero-date hl-enter">
					{#if kit.calendar}
						<span>{kit.calendar.weekday}</span>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d={starSmall} /></svg>
						<span>{kit.calendar.day} {kit.calendar.monthYear}</span>
					{:else}
						<span>{kit.eventDate.date}</span>
					{/if}
				</p>
				<span class="hl-hero-cue hl-enter" aria-hidden="true"><i></i>Gulir</span>
			</section>

			<!-- ============================================================ salam -->
			<section class="hl-salam" aria-label="Salam pembuka">
				<div class="hl-salam-card" data-reveal>
					<HilalFrame corner={52} />
					<p class="hl-ar hl-salam-ar" lang="ar" dir="rtl">{SALAM_OPENING.arabic}</p>
					<p class="hl-salam-latin">{SALAM_OPENING.latin}</p>
					<span class="hl-rule" aria-hidden="true"
						><i></i><svg viewBox="0 0 24 24"><path d={star} /></svg><i></i></span
					>
					<p class="hl-salam-intro">
						Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud menyelenggarakan pernikahan
						putra-putri kami:
					</p>
				</div>
			</section>

			<!-- ============================================================ couple -->
			<section class="hl-section hl-couple" aria-labelledby="hl-couple">
				{@render heading('hl-couple', 'Mempelai', 'The Bride & Groom')}
				<div class="hl-couple-grid">
					{#each kit.people as person, index (person.key)}
						{#if index === 1}
							<div class="hl-couple-amp" aria-hidden="true" data-reveal>
								<span>&amp;</span>
							</div>
						{/if}
						<article class="hl-person hl-person-{person.key}" aria-label={person.role} data-reveal>
							<div class="hl-person-hang" aria-hidden="true">
								<i></i>
								<svg viewBox="0 0 24 24"><path d={star} /></svg>
							</div>
							<div class="hl-person-frame">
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
									<span class="hl-person-initial" aria-hidden="true">{person.name.charAt(0)}</span>
								{/if}
							</div>
							<p class="hl-person-role">{person.role}</p>
							<h3>{person.name}</h3>
							{#if person.parents}
								<p class="hl-person-parents">
									<span>{person.relationship}</span>
									{person.parents}
								</p>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<!-- ============================================================ ayat / quote -->
			{#if quoteText}
				<section class="hl-ayat" aria-label="Kutipan ayat">
					<figure class="hl-ayat-card" data-reveal>
						<HilalFrame corner={60} />
						<span class="hl-ayat-moon" aria-hidden="true"
							><HilalMoon phase={0.2} tilt={-28} detail={false} /></span
						>
						{#if ayat}
							<p class="hl-ar hl-ayat-ar" lang="ar" dir="rtl">{ayat.arabic}</p>
						{/if}
						<blockquote class="hl-ayat-quote">
							<p>{quoteText}</p>
						</blockquote>
						{#if ayat}
							<figcaption class="hl-ayat-source">
								<svg viewBox="0 0 24 24" aria-hidden="true"><path d={starSmall} /></svg>
								{ayat.source}
								<svg viewBox="0 0 24 24" aria-hidden="true"><path d={starSmall} /></svg>
							</figcaption>
						{/if}
					</figure>
				</section>
			{/if}

			<!-- ============================================================ events -->
			<section class="hl-section hl-events" aria-labelledby="hl-events">
				{@render heading('hl-events', 'Waktu & Tempat', 'Save the Date')}
				<p class="hl-lead" data-reveal>Insya Allah acara akan diselenggarakan pada:</p>

				{#if kit.targetDate}
					<div
						class="hl-countdown"
						role="timer"
						aria-label="Hitung mundur hari bahagia"
						data-reveal
					>
						{#each kit.countdownItems as item (item.label)}
							<div class="hl-phase">
								<span class="hl-phase-moon" aria-hidden="true">
									<HilalMoon phase={phaseOf(item.label, item.value)} tilt={180} detail={false} />
								</span>
								<strong>{pad(item.value)}</strong>
								<span class="hl-phase-label">{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}

				<div class="hl-event-grid">
					{#each kit.events as event (event.key)}
						<article class="hl-event" data-reveal>
							<HilalFrame corner={40} />
							<span class="hl-event-emblem" aria-hidden="true">
								<HilalMoon phase={event.key === 'akad' ? 0.22 : 1} tilt={-28} detail={false} />
							</span>
							<h3>{event.label}</h3>
							<p class="hl-event-sub">
								{event.key === 'akad' ? 'Ijab & Qabul' : 'Walimatul ’Ursy'}
							</p>
							{#if event.calendar}
								<div class="hl-event-cal">
									<span>{event.calendar.weekday}</span>
									<strong>{event.calendar.day}</strong>
									<span>{event.calendar.monthYear}</span>
								</div>
							{:else if event.date.date}
								<p class="hl-event-date">{event.date.date}</p>
							{/if}
							{#if event.date.time}<p class="hl-event-time">Pukul {event.date.time}</p>{/if}
							{#if event.address}
								<p class="hl-event-address">
									<svg viewBox="0 0 24 24" aria-hidden="true"
										><path
											d="M12 2.5a7 7 0 0 0-7 7c0 5.2 7 12 7 12s7-6.8 7-12a7 7 0 0 0-7-7Zm0 9.6a2.6 2.6 0 1 1 0-5.2 2.6 2.6 0 0 1 0 5.2Z"
										/></svg
									>
									<span>{event.address}</span>
								</p>
							{/if}
							{#if event.maps}
								<a
									class="hl-btn hl-btn-ghost"
									href={event.maps}
									target="_blank"
									rel="noopener noreferrer">Buka Google Maps</a
								>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<!-- ============================================================ story -->
			{#if wedding.stories.length}
				<section class="hl-section hl-story" aria-labelledby="hl-story">
					{@render heading('hl-story', 'Kisah Kami', 'Our Constellation')}
					<ol class="hl-story-list">
						{#each wedding.stories as story, index (story.id)}
							{@const x1 = index % 2 ? 70 : 30}
							{@const x2 = index % 2 ? 30 : 70}
							<li
								class="hl-story-item"
								class:is-alt={index % 2 === 1}
								class:has-media={ok('story-' + story.id, story.image_url)}
								data-reveal
							>
								<div class="hl-story-spine" aria-hidden="true">
									{#if index < wedding.stories.length - 1}
										<svg class="hl-story-link" viewBox="0 0 100 100" preserveAspectRatio="none">
											<line {x1} y1="0" {x2} y2="100" vector-effect="non-scaling-stroke" />
										</svg>
										{#each storyDust as d, i (i)}
											<span
												class="hl-story-dust"
												style="left:{(d.x * 0.8 + 10).toFixed(1)}%;top:{(d.y * 0.7 + 20).toFixed(
													1
												)}%;width:{d.r * 2}px;height:{d.r * 2}px"
											></span>
										{/each}
									{/if}
									<svg class="hl-story-node" viewBox="0 0 24 24" style="left:{x1}%">
										<path d={star} />
									</svg>
								</div>
								{#if ok('story-' + story.id, story.image_url)}
									<div class="hl-story-media">
										<img
											src={story.image_url}
											alt=""
											loading="lazy"
											decoding="async"
											width="640"
											height="480"
											onerror={broken('story-' + story.id)}
										/>
									</div>
								{/if}
								<div class="hl-story-text">
									{#if story.date}<p class="hl-story-date">{formatStoryDate(story.date)}</p>{/if}
									<h3>{story.title}</h3>
									<p>{story.content}</p>
								</div>
							</li>
						{/each}
					</ol>
				</section>
			{/if}

			<!-- ============================================================ gallery -->
			{#if wedding.gallery.length}
				<section class="hl-section hl-gallery" aria-labelledby="hl-gallery">
					{@render heading('hl-gallery', 'Galeri', 'Moments')}
					<div class="hl-gallery-grid">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="hl-shot {galleryShape(index, wedding.gallery.length)}"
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
								<span class="hl-shot-index" aria-hidden="true">{pad(index + 1)}</span>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ============================================================ rsvp + wishes -->
			<div class="hl-duo">
				<section class="hl-section hl-rsvp" aria-labelledby="hl-rsvp">
					{@render heading('hl-rsvp', 'Konfirmasi Kehadiran', 'RSVP')}
					<div class="hl-panel" data-reveal>
						<HilalFrame corner={44} />
						{#if rsvp.loading}
							<p class="hl-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<div class="hl-private">
								<HilalLantern class="hl-private-lantern" size={34} chain={40} sway={5} fade />
								<p class="hl-private-title">Undangan Pribadi</p>
								<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
								<p class="hl-private-hint">
									Tautan tersebut dikirimkan langsung oleh keluarga mempelai kepada setiap tamu.
								</p>
							</div>
						{:else if !rsvp.guest}
							<div class="hl-private">
								<p role="alert">{rsvp.errorMessage}</p>
								<button class="hl-btn hl-btn-ghost" type="button" onclick={rsvp.loadGuest}
									>Coba lagi</button
								>
							</div>
						{:else}
							<form class="hl-form" onsubmit={rsvp.submit}>
								<div class="hl-field">
									<label for="hl-guest-name">Nama tamu</label>
									<input id="hl-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="hl-choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="hl-choice" class:chosen={rsvp.attendance === 'attending'}
										><input
											type="radio"
											name="hl-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/><span class="hl-choice-moon is-full" aria-hidden="true"></span>Ya, saya hadir</label
									>
									<label class="hl-choice" class:chosen={rsvp.attendance === 'not_attending'}
										><input
											type="radio"
											name="hl-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/><span class="hl-choice-moon" aria-hidden="true"></span>Maaf, tidak bisa hadir</label
									>
								</fieldset>
								<div class="hl-field">
									<div class="hl-field-top">
										<label for="hl-message">Ucapan &amp; Doa</label>
										<span class="hl-count">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="hl-message"
										rows="4"
										maxlength="1000"
										placeholder="Tuliskan doa terbaik untuk kedua mempelai"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button class="hl-btn hl-btn-gold" type="submit" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="hl-form-msg is-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="hl-form-msg" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="hl-section hl-wishes" aria-labelledby="hl-wishes">
					{@render heading('hl-wishes', 'Ucapan & Doa', 'Wishes')}
					<div class="hl-wishes-shell" data-reveal>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="hl-wishes-list"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="hl-wish">
									<svg class="hl-wish-star" viewBox="0 0 24 24" aria-hidden="true"
										><path d={starSmall} /></svg
									>
									<div class="hl-wish-head">
										<h3>{wish.name}</h3>
										<span class="hl-wish-status" class:is-yes={wish.rsvp_status === 'attending'}
											>{attendanceLabel(wish.rsvp_status)}</span
										>
									</div>
									<p>{wish.message}</p>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="hl-note" role="status">Memuat ucapan...</p>{/if}
							{#if rsvp.messagesError}<p class="hl-note" role="alert">{rsvp.messagesError}</p>
								<button class="hl-btn hl-btn-ghost" type="button" onclick={rsvp.retryMessages}
									>Coba lagi</button
								>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="hl-note">
									Belum ada ucapan.
								</p>{/if}
						</div>
					</div>
				</section>
			</div>

			<!-- ============================================================ gifts -->
			{#if kit.showGifts}
				<section class="hl-section hl-gifts" aria-labelledby="hl-gift">
					{@render heading('hl-gift', 'Tanda Kasih', 'Wedding Gift')}
					<p class="hl-lead" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="hl-gift-grid">
						{#each kit.gifts as gift, index (index)}
							<article class="hl-gift" data-reveal>
								<span class="hl-gift-seal" aria-hidden="true">
									<svg viewBox="-14 -14 28 28"><path d={emblem} transform="rotate(-30)" /></svg>
								</span>
								<h3>{gift.provider || gift.name}</h3>
								<p class="hl-gift-number">{gift.number}</p>
								<p class="hl-gift-owner">a.n. {gift.owner || gift.name}</p>
								<button
									class="hl-btn hl-btn-ghost"
									type="button"
									onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
								>
							</article>
						{/each}
					</div>
					<p class="hl-copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ============================================================ closing -->
			<footer class="hl-closing" aria-labelledby="hl-closing">
				<div class="hl-closing-inner">
					<figure class="hl-doa" data-reveal>
						<p class="hl-ar hl-doa-ar" lang="ar" dir="rtl">{DOA_PENGANTIN.arabic}</p>
						<blockquote><p>&ldquo;{DOA_PENGANTIN.translation}&rdquo;</p></blockquote>
						<figcaption>{DOA_PENGANTIN.source}</figcaption>
					</figure>
					<div class="hl-heading" data-reveal>
						<svg class="hl-emblem" viewBox="-14 -14 28 28" aria-hidden="true" focusable="false">
							<path d={emblem} transform="rotate(-30)" />
							<path d={starSmall} transform="translate(-0.5 -7.5) scale(0.42)" />
						</svg>
						<h2 id="hl-closing">Terima Kasih</h2>
					</div>
					<p class="hl-closing-text" data-reveal>
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<div class="hl-closing-salam" data-reveal>
						<p class="hl-ar" lang="ar" dir="rtl">{SALAM_CLOSING.arabic}</p>
						<p class="hl-salam-latin">{SALAM_CLOSING.latin}</p>
					</div>
					<p class="hl-closing-sign" data-reveal>Kami yang berbahagia,</p>
					<p class="hl-closing-names" data-reveal>
						<span>{kit.groom}</span>
						<span class="hl-closing-amp">&amp;</span>
						<span>{kit.bride}</span>
					</p>
				</div>
				<div class="hl-horizon" aria-hidden="true">
					<HilalLantern class="hl-horizon-lantern hl-hz-1" size={36} chain={70} sway={5.2} fade />
					<HilalLantern
						class="hl-horizon-lantern hl-hz-2"
						size={44}
						chain={96}
						variant="globe"
						sway={6.2}
						delay={-2}
						fade
					/>
					<span class="hl-horizon-glow"></span>
					<span class="hl-horizon-moon"><HilalMoon phase={1} tilt={-20} /></span>
					<svg class="hl-horizon-dunes" viewBox="0 0 1440 200" preserveAspectRatio="none">
						<path
							d="M0 110C200 70 380 70 560 100S900 140 1080 96 1340 66 1440 80V200H0Z"
							fill="#141c4a"
						/>
						<path
							d="M0 150C240 112 440 116 660 140S1040 176 1220 140 1390 122 1440 128V200H0Z"
							fill="#080c24"
						/>
					</svg>
					<p class="hl-colophon">{kit.couple} &middot; {kit.eventDate.date}</p>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="hl-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="hl-lb-bar">
				<p class="hl-lb-count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" class="hl-lb-btn" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<div class="hl-lb-stage">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="hl-lb-nav">
					<button type="button" class="hl-lb-btn" onclick={kit.previousPhoto}>Sebelumnya</button>
					<button type="button" class="hl-lb-btn" onclick={kit.nextPhoto}>Berikutnya</button>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="hl-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M15 4.5v9.3a3 3 0 1 1-1.6-2.65V7.2L9 8.3v7.5a3 3 0 1 1-1.6-2.65V6.9Z" /></svg
				></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Hilal DM Serif';
		src: url('/fonts/islami/hilal-dm-serif-display.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Hilal DM Serif';
		src: url('/fonts/islami/hilal-dm-serif-display-italic.woff2') format('woff2');
		font-weight: 400;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Hilal Hanken';
		src: url('/fonts/islami/hilal-hanken-grotesk.woff2') format('woff2');
		font-weight: 300 600;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Hilal Amiri';
		src: url('/fonts/islami/hilal-amiri-arabic.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	.hilal-theme {
		--bg: #0e1430;
		--surface: #172046;
		--ink: #ede6d3;
		--muted: #b7bdd8;
		--moon: #f7f0dc;
		--gold: #d4b06a;
		--gold-soft: #e6d3a3;
		--blue: #8fa3d9;
		--line: rgb(212 176 106 / 0.32);
		--display: 'Hilal DM Serif', 'DM Serif Display', Georgia, serif;
		--sans: 'Hilal Hanken', 'Hanken Grotesk', 'Helvetica Neue', system-ui, sans-serif;
		--arabic: 'Hilal Amiri', 'Amiri', 'Traditional Arabic', 'Geeza Pro', serif;
		--ease-out: cubic-bezier(0.2, 0.75, 0.2, 1);
		--gutter: clamp(1.25rem, 5.5vw, 4.5rem);
		position: relative;
		min-height: 100svh;
		background: var(--bg);
		color: var(--ink);
		font-family: var(--sans);
		font-weight: 400;
		font-size: 1rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
		isolation: isolate;
	}
	.hilal-theme :global(*),
	.hilal-theme :global(*::before),
	.hilal-theme :global(*::after) {
		box-sizing: border-box;
	}
	.hilal-theme :global(:focus-visible) {
		outline: 2px solid var(--gold-soft);
		outline-offset: 3px;
	}
	.hilal-theme :global([data-reveal]) {
		transition:
			opacity 1s var(--ease-out),
			transform 1s var(--ease-out);
	}
	.hilal-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translateY(22px);
	}

	.hl-content {
		position: relative;
		z-index: 1;
	}
	.hl-content:focus {
		outline: none;
	}
	.hl-afterglow {
		position: fixed;
		inset: 0;
		z-index: 60;
		background: radial-gradient(circle at 50% 30%, #fffaf0, #f1e8d4 60%, #dfe3f2);
		pointer-events: none;
		animation: hl-afterglow 1.4s cubic-bezier(0.4, 0, 0.2, 1) forwards;
	}
	@keyframes hl-afterglow {
		to {
			opacity: 0;
			visibility: hidden;
		}
	}

	/* ------------------------------------------------------------------ shared type */
	.hl-ar {
		margin: 0;
		font-family: var(--arabic);
		font-weight: 400;
		line-height: 2.1;
		color: var(--gold-soft);
		text-align: center;
		overflow-wrap: break-word;
		text-wrap: balance;
	}
	.hl-heading {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		margin-bottom: clamp(2.2rem, 6vw, 3.6rem);
	}
	.hl-emblem {
		width: 30px;
		height: 30px;
		fill: var(--gold);
		filter: drop-shadow(0 0 8px rgb(212 176 106 / 0.5));
	}
	.hl-eyebrow {
		margin: 0.9rem 0 0;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--blue);
	}
	.hl-heading h2 {
		margin: 0.35rem 0 0;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(2.3rem, 8.4vw, 4rem);
		line-height: 1.08;
		letter-spacing: -0.005em;
		color: var(--moon);
		text-wrap: balance;
	}
	.hl-rule {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin-top: 1.1rem;
		color: var(--gold);
	}
	.hl-rule i {
		display: block;
		width: clamp(2.5rem, 10vw, 4.5rem);
		height: 1px;
		background: linear-gradient(90deg, transparent, var(--gold));
	}
	.hl-rule i:last-child {
		background: linear-gradient(90deg, var(--gold), transparent);
	}
	.hl-rule svg {
		width: 12px;
		height: 12px;
		fill: currentColor;
	}
	.hl-lead {
		max-width: 34rem;
		margin: -1rem auto clamp(2rem, 5vw, 3rem);
		text-align: center;
		color: var(--muted);
		font-size: 1.02rem;
	}
	.hl-note {
		margin: 0;
		text-align: center;
		color: var(--muted);
	}
	.hl-section {
		position: relative;
		width: min(100% - 2 * var(--gutter), 1180px);
		margin-inline: auto;
		padding-block: clamp(4.5rem, 11vw, 8.5rem);
	}

	/* ------------------------------------------------------------------ buttons */
	.hl-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 48px;
		padding: 0 1.5rem;
		border-radius: 999px;
		font: inherit;
		font-size: 0.74rem;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color 0.3s,
			color 0.3s,
			border-color 0.3s,
			transform 0.3s var(--ease-out);
	}
	.hl-btn-ghost {
		border: 1px solid rgb(212 176 106 / 0.6);
		background: rgb(212 176 106 / 0.06);
		color: var(--gold-soft);
	}
	.hl-btn-ghost:hover {
		background: rgb(212 176 106 / 0.16);
		border-color: var(--gold);
		color: var(--moon);
	}
	.hl-btn-gold {
		border: 1px solid #f0d89c;
		background: linear-gradient(135deg, #f1d999 0%, #d4b06a 55%, #b48c45 100%);
		color: #141a3d;
		box-shadow: 0 10px 30px rgb(212 176 106 / 0.22);
	}
	.hl-btn-gold:hover:not(:disabled) {
		transform: translateY(-2px);
	}
	.hl-btn:disabled {
		opacity: 0.6;
		cursor: default;
	}

	/* ------------------------------------------------------------------ scroll moon */
	.hl-scrollmoon {
		--phase: 0.12;
		--progress: 0;
		position: fixed;
		top: max(0.85rem, env(safe-area-inset-top));
		right: max(0.85rem, env(safe-area-inset-right));
		z-index: 30;
		width: 46px;
		height: 46px;
		border-radius: 50%;
		background: radial-gradient(circle, rgb(14 20 48 / 0.85) 55%, rgb(14 20 48 / 0) 72%);
		pointer-events: none;
	}
	.hl-scrollmoon-ring {
		position: absolute;
		inset: 0;
		transform: rotate(-90deg);
		overflow: visible;
	}
	.hl-scrollmoon-ring circle {
		fill: none;
		stroke: rgb(143 163 217 / 0.28);
		stroke-width: 1;
	}
	.hl-scrollmoon-ring .hl-scrollmoon-track {
		stroke: var(--gold);
		stroke-width: 1.5;
		stroke-linecap: round;
		stroke-dasharray: 100;
		stroke-dashoffset: calc(100 - var(--progress) * 100);
	}
	.hl-scrollmoon-disc {
		position: absolute;
		inset: 8px;
		transition: filter 0.6s;
		filter: drop-shadow(0 0 calc(2px + var(--phase) * 9px) rgb(255 236 190 / 0.6));
	}
	.hl-scrollmoon-disc :global(.hl-moon) {
		--phase-duration: 0.25s;
	}

	/* ------------------------------------------------------------------ hero */
	.hl-hero {
		--portal: min(76vw, 42svh, 400px);
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 100svh;
		padding: clamp(3.4rem, 9svh, 5rem) var(--gutter) clamp(2.5rem, 6svh, 4rem);
		text-align: center;
	}
	.hl-hero :global(.hl-hero-lantern) {
		z-index: 0;
	}
	.hl-hero :global(.hl-hl-1) {
		left: 6%;
	}
	.hl-hero :global(.hl-hl-2) {
		left: 82%;
		display: none;
	}
	.hl-hero :global(.hl-hl-3) {
		left: 90%;
	}
	.hl-basmalah {
		position: relative;
		z-index: 1;
		margin: 0;
		font-family: var(--arabic);
		font-size: clamp(1.75rem, 7.6vw, 3.2rem);
		line-height: 2;
		color: var(--gold-soft);
		text-shadow: 0 0 22px rgb(212 176 106 / 0.35);
		max-width: 100%;
	}
	.hl-hero-stage {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: 100%;
		margin-top: clamp(0.4rem, 2svh, 1.4rem);
	}
	.hl-portal {
		position: relative;
		width: var(--portal);
		aspect-ratio: 1;
	}
	.hl-portal-glow {
		position: absolute;
		inset: -28%;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgb(255 238 196 / 0.24) 0%,
			rgb(143 163 217 / 0.12) 42%,
			transparent 68%
		);
	}
	.hl-portal-ring,
	.hl-portal-hug {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.hl-portal-ring {
		animation: hl-spin 240s linear infinite;
	}
	.hl-portal-hug {
		filter: drop-shadow(0 0 10px rgb(255 226 160 / 0.45));
	}
	.hl-portal-photo {
		position: absolute;
		inset: 11.54%;
		border-radius: 50%;
		overflow: hidden;
		background: radial-gradient(circle at 38% 36%, #fffcf1, #f1dfae 60%, #cfae6a);
		box-shadow:
			0 0 0 1px rgb(255 246 220 / 0.25),
			0 0 60px rgb(255 236 190 / 0.25);
	}
	.hl-portal-photo::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		box-shadow: inset 0 0 50px rgb(14 20 48 / 0.55);
		background: radial-gradient(circle at 30% 25%, rgb(255 244 214 / 0.16), transparent 55%);
	}
	.hl-portal-photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	.hl-portal-monogram {
		display: grid;
		place-items: center;
		grid-auto-flow: column;
		height: 100%;
		font-family: var(--display);
		font-size: calc(var(--portal) * 0.24);
		font-style: italic;
		color: #2a2f5a;
	}
	.hl-portal-monogram i {
		font-size: 0.5em;
		margin-inline: 0.15em;
		color: #8a6a2c;
	}
	.hl-hero-names {
		position: relative;
		z-index: 2;
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0 0.3em;
		margin: clamp(0.6rem, 2svh, 1.2rem) 0 0;
		font-family: var(--display);
		font-style: italic;
		font-weight: 400;
		font-size: clamp(2.5rem, 11.5vw, 4.4rem);
		line-height: 1.04;
		color: var(--moon);
		text-shadow: 0 0 30px rgb(255 236 190 / 0.25);
		overflow-wrap: anywhere;
	}
	.hl-hero-amp {
		font-size: 0.62em;
		color: var(--gold);
	}
	.hl-hero-date {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: center;
		gap: 0.3rem 0.8rem;
		margin: 0.9rem 0 0;
		font-size: 0.76rem;
		font-weight: 500;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--gold-soft);
	}
	.hl-hero-date svg {
		width: 10px;
		height: 10px;
		fill: var(--gold);
	}
	.hl-hero-cue {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
		margin-top: clamp(1.2rem, 4svh, 2.6rem);
		font-size: 0.62rem;
		letter-spacing: 0.4em;
		text-transform: uppercase;
		color: var(--blue);
	}
	.hl-hero-cue i {
		display: block;
		width: 1px;
		height: 38px;
		background: linear-gradient(180deg, transparent, var(--gold));
		transform-origin: top;
		animation: hl-cue 2.6s var(--ease-out) infinite;
	}
	.hl-enter {
		animation: hl-rise 1.4s var(--ease-out) both;
	}
	.hl-basmalah.hl-enter {
		animation-delay: 0.25s;
	}
	.hl-portal.hl-enter {
		animation: hl-portal-in 1.8s var(--ease-out) 0.1s both;
	}
	.hl-hero-names.hl-enter {
		animation-delay: 0.55s;
	}
	.hl-hero-date.hl-enter {
		animation-delay: 0.75s;
	}
	.hl-hero-cue.hl-enter {
		animation-delay: 1.1s;
	}

	/* ------------------------------------------------------------------ salam */
	.hl-salam {
		position: relative;
		width: min(100% - 2 * var(--gutter), 760px);
		margin-inline: auto;
		padding-block: clamp(2rem, 6vw, 4rem) clamp(1rem, 4vw, 2rem);
	}
	.hl-salam-card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: clamp(2.6rem, 8vw, 4.2rem) clamp(1.4rem, 6vw, 4rem);
		text-align: center;
		background:
			radial-gradient(80% 60% at 50% 0%, rgb(143 163 217 / 0.12), transparent 70%),
			linear-gradient(180deg, rgb(23 32 70 / 0.82), rgb(14 20 48 / 0.82));
		border-radius: 4px;
	}
	.hl-salam-ar {
		font-size: clamp(1.55rem, 6vw, 2.3rem);
	}
	.hl-salam-latin {
		margin: 0.4rem 0 0;
		font-family: var(--display);
		font-style: italic;
		font-size: clamp(1.1rem, 4.2vw, 1.35rem);
		line-height: 1.4;
		color: var(--moon);
	}
	.hl-salam-intro {
		max-width: 30rem;
		margin: 0;
		color: var(--muted);
		font-size: 1.02rem;
	}

	/* ------------------------------------------------------------------ couple */
	.hl-couple-grid {
		display: grid;
		justify-items: center;
		gap: 1.5rem;
	}
	.hl-person {
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		max-width: 24rem;
	}
	.hl-person-hang {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: 9px;
	}
	.hl-person-hang i {
		display: block;
		width: 1px;
		height: 44px;
		background: linear-gradient(180deg, transparent, var(--gold));
	}
	.hl-person-hang svg {
		position: relative;
		z-index: 2;
		width: 16px;
		height: 16px;
		fill: var(--gold-soft);
		filter: drop-shadow(0 0 6px rgb(212 176 106 / 0.6));
	}
	.hl-person-frame {
		position: relative;
		width: min(62vw, 250px);
		aspect-ratio: 5 / 8;
		border-radius: 999px;
		background:
			radial-gradient(circle at 50% 30%, rgb(143 163 217 / 0.35), transparent 70%),
			linear-gradient(180deg, #1d2a63, #121a45);
		box-shadow:
			0 30px 80px rgb(3 6 20 / 0.6),
			0 0 90px rgb(143 163 217 / 0.2);
	}
	.hl-person-frame::before,
	.hl-person-frame::after {
		content: '';
		position: absolute;
		border-radius: inherit;
		pointer-events: none;
	}
	.hl-person-frame::before {
		inset: -10px;
		border: 1px solid rgb(212 176 106 / 0.75);
	}
	.hl-person-frame::after {
		inset: -17px;
		border: 1px dashed rgb(212 176 106 / 0.3);
	}
	.hl-person-frame img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: inherit;
	}
	.hl-person-groom img {
		object-position: 30% 30%;
	}
	.hl-person-bride img {
		object-position: 70% 30%;
	}
	.hl-person-initial {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-family: var(--display);
		font-style: italic;
		font-size: 6rem;
		color: var(--gold-soft);
	}
	.hl-person-role {
		margin: 1.8rem 0 0;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--blue);
	}
	.hl-person h3 {
		margin: 0.3rem 0 0;
		font-family: var(--display);
		font-style: italic;
		font-weight: 400;
		font-size: clamp(2.3rem, 9vw, 3.2rem);
		line-height: 1.1;
		color: var(--moon);
		overflow-wrap: anywhere;
	}
	.hl-person-parents {
		margin: 0.7rem 0 0;
		color: var(--muted);
		font-size: 0.98rem;
		line-height: 1.6;
	}
	.hl-person-parents span {
		display: block;
		font-size: 0.8rem;
		letter-spacing: 0.08em;
		color: var(--gold-soft);
	}
	.hl-couple-amp {
		position: relative;
		display: grid;
		place-items: center;
		width: 78px;
		height: 78px;
		margin-block: 1rem;
		border-radius: 50%;
		background: radial-gradient(circle at 38% 34%, #fffcf1, #f1dfae 58%, #cfae6a);
		box-shadow:
			0 0 0 8px rgb(14 20 48 / 0.7),
			0 0 0 9px rgb(212 176 106 / 0.45),
			0 0 50px rgb(255 236 190 / 0.45);
		font-family: var(--display);
		font-style: italic;
		font-size: 2.3rem;
		line-height: 1;
		color: #26305f;
	}
	.hl-couple-amp span {
		margin-top: -0.08em;
	}

	/* ------------------------------------------------------------------ ayat */
	.hl-ayat {
		position: relative;
		width: min(100% - 2 * var(--gutter), 980px);
		margin-inline: auto;
		padding-block: clamp(2rem, 6vw, 4rem);
	}
	.hl-ayat-card {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: 0;
		padding: clamp(3.2rem, 9vw, 5.5rem) clamp(1.3rem, 7vw, 5.5rem) clamp(2.8rem, 8vw, 4.5rem);
		text-align: center;
		background:
			radial-gradient(70% 55% at 50% 0%, rgb(212 176 106 / 0.1), transparent 70%),
			linear-gradient(180deg, rgb(23 32 70 / 0.9), rgb(11 16 40 / 0.9));
		border-radius: 4px;
	}
	.hl-ayat-moon {
		width: 54px;
		height: 54px;
		margin-bottom: 1.2rem;
		filter: drop-shadow(0 0 12px rgb(255 236 190 / 0.45));
	}
	.hl-ayat-ar {
		font-size: clamp(1.45rem, 5.4vw, 2.1rem);
		line-height: 2.15;
		max-width: 44rem;
	}
	.hl-ayat-quote {
		max-width: 42rem;
		margin: 1.4rem 0 0;
	}
	.hl-ayat-quote p {
		margin: 0;
		font-family: var(--display);
		font-style: italic;
		font-size: clamp(1.08rem, 3.9vw, 1.35rem);
		line-height: 1.65;
		color: var(--ink);
	}
	.hl-ayat-source {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin-top: 1.6rem;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.hl-ayat-source svg {
		width: 10px;
		height: 10px;
		fill: currentColor;
	}

	/* ------------------------------------------------------------------ events */
	.hl-countdown {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.4rem;
		width: min(100%, 40rem);
		margin: 0 auto clamp(2.6rem, 7vw, 4rem);
		padding: 1.3rem 0.6rem 1.1rem;
		border-block: 1px solid var(--line);
		background: linear-gradient(90deg, transparent, rgb(23 32 70 / 0.7), transparent);
	}
	.hl-phase {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}
	.hl-phase-moon {
		width: clamp(34px, 10vw, 50px);
		height: clamp(34px, 10vw, 50px);
		margin-bottom: 0.45rem;
		filter: drop-shadow(0 0 8px rgb(255 236 190 / 0.35));
	}
	.hl-phase strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.7rem, 7vw, 2.5rem);
		line-height: 1;
		color: var(--moon);
		font-variant-numeric: tabular-nums;
	}
	.hl-phase-label {
		font-size: 0.64rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--blue);
	}
	.hl-event-grid {
		display: grid;
		gap: 1.5rem;
	}
	.hl-event {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: clamp(2.6rem, 8vw, 3.6rem) clamp(1.4rem, 6vw, 3rem) clamp(2.4rem, 7vw, 3.2rem);
		text-align: center;
		background:
			radial-gradient(90% 50% at 50% 0%, rgb(143 163 217 / 0.14), transparent 70%),
			linear-gradient(180deg, rgb(25 35 78 / 0.92), rgb(14 20 48 / 0.92));
		border-radius: 4px;
	}
	.hl-event-emblem {
		width: 48px;
		height: 48px;
		filter: drop-shadow(0 0 12px rgb(255 236 190 / 0.5));
	}
	.hl-event h3 {
		margin: 1rem 0 0;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.9rem, 7vw, 2.4rem);
		line-height: 1.1;
		color: var(--moon);
	}
	.hl-event-sub {
		margin: 0.35rem 0 0;
		font-size: 0.68rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.hl-event-cal {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		width: min(100%, 20rem);
		margin-top: 1.6rem;
		padding-block: 0.7rem;
		border-block: 1px solid var(--line);
	}
	.hl-event-cal span {
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--gold-soft);
	}
	.hl-event-cal span:first-child {
		text-align: right;
	}
	.hl-event-cal span:last-child {
		text-align: left;
	}
	.hl-event-cal strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: 3.4rem;
		line-height: 1;
		color: var(--moon);
	}
	.hl-event-date {
		margin: 1.4rem 0 0;
		color: var(--gold-soft);
	}
	.hl-event-time {
		margin: 1rem 0 0;
		font-size: 1.05rem;
		font-weight: 500;
		color: var(--ink);
	}
	.hl-event-address {
		display: flex;
		gap: 0.5rem;
		align-items: flex-start;
		max-width: 22rem;
		margin: 0.7rem 0 1.6rem;
		color: var(--muted);
		font-size: 0.95rem;
		line-height: 1.6;
		text-align: left;
	}
	.hl-event-address svg {
		flex: none;
		width: 16px;
		height: 16px;
		margin-top: 0.25rem;
		fill: var(--gold);
	}

	/* ------------------------------------------------------------------ story */
	.hl-story-list {
		--gap: clamp(2.4rem, 7vw, 4rem);
		display: grid;
		gap: var(--gap);
		margin: 0 auto;
		padding: 0;
		max-width: 1040px;
		list-style: none;
	}
	.hl-story-item {
		position: relative;
		display: grid;
		grid-template-columns: 48px minmax(0, 1fr);
		column-gap: 0.9rem;
		row-gap: 1.1rem;
		align-content: start;
	}
	.hl-story-spine {
		position: relative;
		grid-column: 1;
		grid-row: 1 / span 2;
	}
	.hl-story-node {
		position: absolute;
		top: 0.2rem;
		width: 22px;
		height: 22px;
		translate: -50% 0;
		fill: var(--gold-soft);
		filter: drop-shadow(0 0 8px rgb(255 226 160 / 0.8));
	}
	.hl-story-link {
		position: absolute;
		left: 0;
		top: calc(0.2rem + 11px);
		width: 100%;
		height: calc(100% + var(--gap));
		overflow: visible;
		stroke: rgb(230 211 163 / 0.55);
		stroke-width: 1;
		stroke-dasharray: 3 5;
		clip-path: inset(0 0 100% 0);
		transition: clip-path 1.6s var(--ease-out) 0.3s;
	}
	.hl-story-item:global(.is-in) .hl-story-link {
		clip-path: inset(0 0 0 0);
	}
	.hl-story-dust {
		position: absolute;
		border-radius: 50%;
		background: #dfe7ff;
		opacity: 0.6;
	}
	.hl-story-media {
		grid-column: 2;
		position: relative;
		overflow: hidden;
		border-radius: 14px;
		aspect-ratio: 4 / 3;
		box-shadow:
			0 0 0 1px rgb(212 176 106 / 0.45),
			0 24px 60px rgb(3 6 20 / 0.5);
	}
	.hl-story-media::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(180deg, transparent 55%, rgb(14 20 48 / 0.45));
	}
	.hl-story-media img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.hl-story-text {
		grid-column: 2;
	}
	.hl-story-date {
		margin: 0;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.hl-story-text h3 {
		margin: 0.35rem 0 0;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.7rem, 6vw, 2.3rem);
		line-height: 1.15;
		color: var(--moon);
	}
	.hl-story-text p:last-child {
		margin: 0.6rem 0 0;
		color: var(--muted);
	}

	/* ------------------------------------------------------------------ gallery */
	.hl-gallery-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-rows: clamp(150px, 44vw, 220px);
		grid-auto-flow: dense;
		gap: 0.7rem;
	}
	.hl-shot {
		position: relative;
		display: block;
		padding: 0;
		border: 0;
		border-radius: 12px;
		overflow: hidden;
		background: var(--surface);
		cursor: zoom-in;
		box-shadow: 0 0 0 1px rgb(212 176 106 / 0.35);
	}
	.hl-shot.is-tall {
		grid-row: span 2;
	}
	.hl-shot.is-wide,
	.hl-shot.is-solo {
		grid-column: 1 / -1;
	}
	.hl-shot.is-solo {
		grid-row: span 2;
	}
	.hl-shot.is-pair {
		grid-row: span 2;
	}
	.hl-shot img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 1.2s var(--ease-out);
	}
	.hl-shot::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			120deg,
			transparent 30%,
			rgb(255 244 214 / 0.18) 50%,
			transparent 70%
		);
		transform: translateX(-100%);
		transition: transform 1.1s var(--ease-out);
	}
	.hl-shot:hover img,
	.hl-shot:focus-visible img {
		transform: scale(1.05);
	}
	.hl-shot:hover::after,
	.hl-shot:focus-visible::after {
		transform: translateX(100%);
	}
	.hl-shot-index {
		position: absolute;
		left: 0.8rem;
		bottom: 0.6rem;
		z-index: 1;
		font-family: var(--display);
		font-style: italic;
		font-size: 1.1rem;
		color: var(--moon);
		text-shadow: 0 2px 12px rgb(0 0 0 / 0.6);
	}

	/* ------------------------------------------------------------------ rsvp + wishes */
	.hl-duo {
		width: min(100% - 2 * var(--gutter), 1180px);
		margin-inline: auto;
	}
	.hl-duo > .hl-section {
		width: 100%;
	}
	.hl-panel {
		position: relative;
		max-width: 40rem;
		margin-inline: auto;
		padding: clamp(2.2rem, 7vw, 3.2rem) clamp(1.3rem, 6vw, 2.8rem);
		background:
			radial-gradient(90% 40% at 50% 0%, rgb(143 163 217 / 0.12), transparent 70%),
			linear-gradient(180deg, rgb(25 35 78 / 0.94), rgb(14 20 48 / 0.94));
		border-radius: 4px;
	}
	.hl-private {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.2rem;
		text-align: center;
	}
	.hl-private p {
		margin: 0;
		max-width: 24rem;
		color: var(--ink);
		font-size: 1.02rem;
	}
	.hl-private :global(.hl-private-lantern) {
		position: relative;
		margin: -1rem auto 1rem;
	}
	.hl-private .hl-private-title {
		margin-bottom: 0.4rem;
		font-family: var(--display);
		font-style: italic;
		font-size: 1.7rem;
		color: var(--moon);
	}
	.hl-private .hl-private-hint {
		margin-top: 0.8rem;
		font-size: 0.88rem;
		color: var(--muted);
	}
	.hl-private .hl-btn {
		margin-top: 1rem;
	}
	.hl-form {
		display: grid;
		gap: 1.4rem;
	}
	.hl-field {
		display: grid;
		gap: 0.45rem;
	}
	.hl-field-top {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.hl-field label,
	.hl-choices legend {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--gold-soft);
	}
	.hl-count {
		font-size: 0.75rem;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}
	.hl-field input,
	.hl-field textarea {
		width: 100%;
		padding: 0.85rem 1rem;
		border: 1px solid rgb(143 163 217 / 0.35);
		border-radius: 10px;
		background: rgb(8 12 36 / 0.55);
		color: var(--moon);
		font: inherit;
		font-size: 1rem;
		transition:
			border-color 0.3s,
			background-color 0.3s;
	}
	.hl-field textarea {
		resize: vertical;
		min-height: 8rem;
	}
	.hl-field textarea::placeholder {
		color: #8890b4;
	}
	.hl-field input[readonly] {
		border-style: dashed;
		color: var(--gold-soft);
	}
	.hl-field input:focus-visible,
	.hl-field textarea:focus-visible {
		outline: none;
		border-color: var(--gold);
		background: rgb(8 12 36 / 0.8);
		box-shadow: 0 0 0 3px rgb(212 176 106 / 0.25);
	}
	.hl-choices {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.hl-choices legend {
		padding: 0;
		margin-bottom: 0.5rem;
	}
	.hl-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-height: 54px;
		padding: 0.7rem 1rem;
		border: 1px solid rgb(143 163 217 / 0.35);
		border-radius: 999px;
		background: rgb(8 12 36 / 0.45);
		color: var(--ink);
		cursor: pointer;
		transition:
			border-color 0.3s,
			background-color 0.3s;
	}
	.hl-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.hl-choice:hover {
		border-color: rgb(212 176 106 / 0.7);
	}
	.hl-choice:has(input:focus-visible) {
		outline: 2px solid var(--gold-soft);
		outline-offset: 3px;
	}
	.hl-choice.chosen {
		border-color: var(--gold);
		background: rgb(212 176 106 / 0.14);
		color: var(--moon);
	}
	.hl-choice-moon {
		flex: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		background: #26316a;
		box-shadow: inset 0 0 0 1px rgb(143 163 217 / 0.5);
		transition:
			background 0.4s,
			box-shadow 0.4s;
	}
	.hl-choice-moon.is-full {
		background: radial-gradient(circle at 70% 50%, #26316a 52%, transparent 53%), #f1dfae;
	}
	.chosen .hl-choice-moon {
		background: radial-gradient(circle at 36% 36%, #fffcf1, #e8d197 70%, #cfae6a);
		box-shadow: 0 0 12px rgb(255 236 190 / 0.6);
	}
	.chosen .hl-choice-moon:not(.is-full) {
		background:
			radial-gradient(circle at 70% 50%, #26316a 46%, transparent 47%),
			radial-gradient(circle at 36% 36%, #fffcf1, #cfae6a);
	}
	.hl-form .hl-btn-gold {
		justify-self: stretch;
		min-height: 52px;
	}
	.hl-form-msg {
		margin: 0;
		padding: 0.8rem 1rem;
		border-radius: 10px;
		background: rgb(143 163 217 / 0.12);
		color: var(--moon);
		text-align: center;
	}
	.hl-form-msg.is-error {
		background: rgb(220 120 110 / 0.16);
		color: #ffd9d2;
	}
	.hl-wishes-shell {
		position: relative;
		max-width: 40rem;
		margin-inline: auto;
		border-radius: 4px;
		border: 1px solid var(--line);
		background: linear-gradient(180deg, rgb(23 32 70 / 0.75), rgb(11 16 40 / 0.85));
	}
	.hl-wishes-list {
		max-height: 30rem;
		overflow-y: auto;
		padding: 1.2rem clamp(1rem, 4vw, 1.6rem);
		scrollbar-width: thin;
		scrollbar-color: rgb(212 176 106 / 0.5) transparent;
	}
	.hl-wishes-list:focus-visible {
		outline-offset: -3px;
	}
	.hl-wish {
		position: relative;
		padding: 1.1rem 0 1.1rem 1.8rem;
		border-bottom: 1px solid rgb(143 163 217 / 0.16);
	}
	.hl-wish:last-of-type {
		border-bottom: 0;
	}
	.hl-wish-star {
		position: absolute;
		left: 0;
		top: 1.45rem;
		width: 12px;
		height: 12px;
		fill: var(--gold);
	}
	.hl-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.3rem 0.7rem;
	}
	.hl-wish h3 {
		margin: 0;
		font-family: var(--display);
		font-weight: 400;
		font-size: 1.25rem;
		line-height: 1.3;
		color: var(--moon);
	}
	.hl-wish-status {
		padding: 0.1rem 0.6rem;
		border-radius: 999px;
		border: 1px solid rgb(143 163 217 / 0.4);
		font-size: 0.66rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--blue);
	}
	.hl-wish-status.is-yes {
		border-color: rgb(212 176 106 / 0.55);
		color: var(--gold-soft);
	}
	.hl-wish p {
		margin: 0.4rem 0 0;
		color: var(--muted);
		font-size: 0.97rem;
		overflow-wrap: anywhere;
	}
	.hl-wishes-list > .hl-btn {
		display: flex;
		margin: 1rem auto 0;
	}

	/* ------------------------------------------------------------------ gifts */
	.hl-gift-grid {
		display: grid;
		gap: 1.2rem;
		max-width: 52rem;
		margin-inline: auto;
	}
	.hl-gift {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 2.6rem 1.4rem 2rem;
		text-align: center;
		border-radius: 18px;
		background:
			linear-gradient(135deg, rgb(212 176 106 / 0.12), transparent 40%),
			linear-gradient(180deg, rgb(25 35 78 / 0.95), rgb(14 20 48 / 0.95));
		box-shadow:
			inset 0 0 0 1px rgb(212 176 106 / 0.4),
			inset 0 0 0 6px rgb(14 20 48 / 0.6),
			inset 0 0 0 7px rgb(212 176 106 / 0.16);
	}
	.hl-gift-seal {
		position: absolute;
		top: -22px;
		display: grid;
		place-items: center;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #f6e2a8, #d4b06a 55%, #8a6a2c);
		box-shadow: 0 6px 18px rgb(0 0 0 / 0.4);
	}
	.hl-gift-seal svg {
		width: 24px;
		height: 24px;
		fill: #141a3d;
	}
	.hl-gift h3 {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 600;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--gold-soft);
	}
	.hl-gift-number {
		margin: 0.6rem 0 0;
		font-family: var(--display);
		font-size: clamp(1.7rem, 7vw, 2.2rem);
		line-height: 1.2;
		letter-spacing: 0.06em;
		color: var(--moon);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.hl-gift-owner {
		margin: 0.3rem 0 1.4rem;
		color: var(--muted);
	}
	.hl-copy-status {
		min-height: 1.6em;
		margin: 1.2rem 0 0;
		text-align: center;
		color: var(--gold-soft);
	}

	/* ------------------------------------------------------------------ closing */
	.hl-closing {
		position: relative;
		padding-top: clamp(4.5rem, 11vw, 8rem);
		text-align: center;
	}
	.hl-closing-inner {
		position: relative;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		width: min(100% - 2 * var(--gutter), 760px);
		margin-inline: auto;
	}
	.hl-doa {
		margin: 0 0 clamp(3rem, 8vw, 4.5rem);
	}
	.hl-doa-ar {
		font-size: clamp(1.5rem, 5.8vw, 2.2rem);
	}
	.hl-doa blockquote {
		margin: 0.8rem 0 0;
	}
	.hl-doa blockquote p {
		margin: 0;
		font-family: var(--display);
		font-style: italic;
		font-size: clamp(1.05rem, 3.8vw, 1.28rem);
		line-height: 1.6;
		color: var(--ink);
	}
	.hl-doa figcaption {
		margin-top: 0.9rem;
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.hl-closing .hl-heading {
		margin-bottom: 1.2rem;
	}
	.hl-closing-text {
		max-width: 32rem;
		margin: 0;
		color: var(--muted);
		font-size: 1.04rem;
	}
	.hl-closing-salam {
		margin-top: 2rem;
	}
	.hl-closing-salam .hl-ar {
		font-size: clamp(1.4rem, 5.4vw, 2rem);
	}
	.hl-closing-sign {
		margin: 2.4rem 0 0;
		font-size: 0.72rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--blue);
	}
	.hl-closing-names {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		align-items: baseline;
		gap: 0 0.3em;
		margin: 0.5rem 0 0;
		font-family: var(--display);
		font-style: italic;
		font-size: clamp(2.6rem, 11vw, 4.6rem);
		line-height: 1.1;
		color: var(--moon);
		text-shadow: 0 0 30px rgb(255 236 190 / 0.25);
	}
	.hl-closing-amp {
		font-size: 0.6em;
		color: var(--gold);
	}
	.hl-horizon {
		position: relative;
		height: clamp(300px, 70vw, 460px);
		margin-top: clamp(-1rem, -2vw, 0rem);
		overflow: hidden;
	}
	.hl-horizon :global(.hl-horizon-lantern) {
		z-index: 1;
	}
	.hl-horizon :global(.hl-hz-1) {
		left: 12%;
	}
	.hl-horizon :global(.hl-hz-2) {
		left: 80%;
	}
	.hl-horizon-glow {
		position: absolute;
		left: 50%;
		bottom: 8%;
		width: min(150vw, 1300px);
		aspect-ratio: 1;
		translate: -50% 50%;
		border-radius: 50%;
		background: radial-gradient(
			circle,
			rgb(255 238 196 / 0.3) 0%,
			rgb(143 163 217 / 0.16) 26%,
			transparent 52%
		);
	}
	.hl-horizon-moon {
		position: absolute;
		left: 50%;
		bottom: 22%;
		width: clamp(150px, 40vw, 280px);
		aspect-ratio: 1;
		translate: -50% 0;
		filter: drop-shadow(0 0 40px rgb(255 236 190 / 0.5));
	}
	.hl-horizon-dunes {
		position: absolute;
		left: 0;
		bottom: 0;
		width: 100%;
		height: 42%;
	}
	.hl-colophon {
		position: absolute;
		left: 0;
		right: 0;
		bottom: max(1.2rem, env(safe-area-inset-bottom));
		z-index: 2;
		margin: 0;
		padding-inline: 4.5rem;
		font-size: 0.64rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: rgb(183 189 216 / 0.85);
	}

	/* ------------------------------------------------------------------ lightbox */
	.hl-lightbox {
		width: 100vw;
		max-width: 100vw;
		height: 100dvh;
		max-height: 100dvh;
		margin: 0;
		padding: max(0.75rem, env(safe-area-inset-top)) 1rem max(1rem, env(safe-area-inset-bottom));
		border: 0;
		background: transparent;
		color: var(--moon);
		font-family: var(--sans);
	}
	.hl-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 0.75rem;
	}
	.hl-lightbox::backdrop {
		background: radial-gradient(circle at 50% 35%, rgb(24 33 82 / 0.985), rgb(5 9 25 / 0.99));
	}
	.hl-lb-bar,
	.hl-lb-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}
	.hl-lb-nav {
		justify-content: center;
	}
	.hl-lb-count {
		margin: 0;
		font-family: var(--display);
		font-style: italic;
		font-size: 1.2rem;
		color: var(--gold-soft);
	}
	.hl-lb-stage {
		display: grid;
		place-items: center;
		min-height: 0;
	}
	.hl-lb-stage img {
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
		border-radius: 12px;
		box-shadow:
			0 0 0 1px rgb(212 176 106 / 0.4),
			0 30px 90px rgb(0 0 0 / 0.55);
	}
	.hl-lb-btn {
		min-height: 46px;
		min-width: 46px;
		padding: 0 1.3rem;
		border-radius: 999px;
		border: 1px solid rgb(212 176 106 / 0.55);
		background: rgb(212 176 106 / 0.08);
		color: var(--moon);
		font: inherit;
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.hl-lb-btn:hover {
		background: rgb(212 176 106 / 0.2);
	}

	/* ------------------------------------------------------------------ music */
	.hl-music {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border: 1px solid rgb(240 216 156 / 0.8);
		border-radius: 50%;
		background: radial-gradient(circle at 35% 30%, #2b3876, #0e1430 75%);
		color: var(--gold-soft);
		box-shadow:
			0 0 0 5px rgb(212 176 106 / 0.1),
			0 10px 30px rgb(0 0 0 / 0.45);
		cursor: pointer;
	}
	.hl-music svg {
		width: 22px;
		height: 22px;
		fill: currentColor;
	}
	.hl-music.is-playing {
		animation: hl-pulse 2.4s ease-in-out infinite;
	}

	/* ------------------------------------------------------------------ keyframes */
	@keyframes hl-rise {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}
	@keyframes hl-portal-in {
		from {
			opacity: 0;
			transform: scale(0.86);
		}
	}
	@keyframes hl-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes hl-cue {
		0% {
			transform: scaleY(0);
			opacity: 0;
		}
		40% {
			transform: scaleY(1);
			opacity: 1;
		}
		100% {
			transform: scaleY(1) translateY(16px);
			opacity: 0;
		}
	}
	@keyframes hl-pulse {
		0%,
		100% {
			box-shadow:
				0 0 0 5px rgb(212 176 106 / 0.1),
				0 10px 30px rgb(0 0 0 / 0.45);
		}
		50% {
			box-shadow:
				0 0 0 10px rgb(212 176 106 / 0.18),
				0 10px 30px rgb(0 0 0 / 0.45);
		}
	}

	/* ------------------------------------------------------------------ tablet */
	@media (min-width: 640px) {
		.hl-hero :global(.hl-hl-2) {
			display: block;
		}
		.hl-hero :global(.hl-hl-3) {
			left: 92%;
		}
		.hl-countdown {
			gap: 1rem;
			padding-inline: 1.5rem;
		}
		.hl-gift-grid {
			grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		}
		.hl-gallery-grid {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			grid-auto-rows: clamp(170px, 22vw, 250px);
			gap: 0.9rem;
		}
		.hl-shot.is-tall {
			grid-column: span 2;
		}
		.hl-shot.is-wide {
			grid-column: span 2;
		}
		.hl-shot.is-pair {
			grid-column: span 2;
		}
		.hl-choices {
			grid-template-columns: 1fr 1fr;
		}
		.hl-choices legend {
			grid-column: 1 / -1;
		}
		.hl-story-item {
			grid-template-columns: 64px minmax(0, 1fr);
			column-gap: 1.4rem;
		}
	}
	@media (min-width: 760px) {
		.hl-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			gap: 1rem;
		}
		.hl-couple-grid {
			max-width: 980px;
			margin-inline: auto;
		}
		.hl-couple-amp {
			align-self: start;
			margin-top: calc(30px + min(26vw, 270px) * 0.8);
		}
		.hl-person-frame {
			width: min(26vw, 270px);
		}
		.hl-event-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			max-width: 64rem;
			margin-inline: auto;
		}
	}

	/* ------------------------------------------------------------------ desktop */
	@media (min-width: 1024px) {
		.hl-hero {
			--portal: min(32vw, 52svh, 500px);
			padding-top: clamp(3rem, 7svh, 4.5rem);
		}
		.hl-hero :global(.hl-hl-1) {
			left: 5%;
		}
		.hl-hero :global(.hl-hl-2) {
			left: 88%;
		}
		.hl-hero :global(.hl-hl-3) {
			left: 14%;
		}
		.hl-hero-stage {
			display: grid;
			grid-template-columns: minmax(0, 1fr) var(--portal) minmax(0, 1fr);
			align-items: center;
			width: min(100%, 1320px);
		}
		.hl-portal {
			grid-column: 2;
			grid-row: 1;
		}
		.hl-hero-names {
			grid-column: 1 / -1;
			grid-row: 1;
			display: grid;
			grid-template-columns: minmax(0, 1fr) var(--portal) minmax(0, 1fr);
			align-items: center;
			align-self: stretch;
			margin: 0;
			font-size: clamp(3.6rem, 6vw, 6.4rem);
			pointer-events: none;
		}
		.hl-hero-groom {
			grid-column: 1;
			text-align: right;
			padding-right: clamp(1.5rem, 3vw, 3.5rem);
		}
		.hl-hero-bride {
			grid-column: 3;
			text-align: left;
			padding-left: clamp(1.5rem, 3vw, 3.5rem);
		}
		.hl-hero-amp {
			grid-column: 2;
			grid-row: 1;
			align-self: end;
			justify-self: center;
			display: grid;
			place-items: center;
			width: 2.1em;
			height: 2.1em;
			margin-bottom: -0.5em;
			border-radius: 50%;
			background: radial-gradient(circle at 40% 35%, #1d2a63, #0e1430 70%);
			box-shadow:
				0 0 0 1px rgb(212 176 106 / 0.7),
				0 0 0 6px rgb(14 20 48 / 0.7),
				0 0 0 7px rgb(212 176 106 / 0.3);
			font-size: 0.42em;
			line-height: 1;
			padding-bottom: 0.08em;
		}
		.hl-hero-date {
			margin-top: 2.2rem;
		}

		.hl-story-item {
			grid-template-columns: minmax(0, 1fr) 160px minmax(0, 1fr);
			column-gap: 2rem;
			align-items: center;
		}
		.hl-story-spine {
			grid-column: 2;
			grid-row: 1;
			align-self: stretch;
		}
		.hl-story-node {
			top: 50%;
			translate: -50% -50%;
		}
		.hl-story-link {
			top: 50%;
		}
		.hl-story-media {
			grid-column: 1;
			grid-row: 1;
		}
		.hl-story-text {
			grid-column: 3;
			grid-row: 1;
		}
		.hl-story-item.is-alt .hl-story-media {
			grid-column: 3;
		}
		.hl-story-item.is-alt .hl-story-text {
			grid-column: 1;
			text-align: right;
		}
		.hl-story-item:not(.has-media) .hl-story-text {
			grid-column: 3;
			text-align: left;
		}
		.hl-story-item.is-alt:not(.has-media) .hl-story-text {
			grid-column: 1;
			text-align: right;
		}

		.hl-duo {
			display: grid;
			grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);
			gap: clamp(2rem, 4vw, 4rem);
			align-items: start;
		}
		.hl-duo .hl-heading h2 {
			font-size: clamp(2.3rem, 3.3vw, 3.1rem);
		}
		.hl-duo .hl-panel,
		.hl-duo .hl-wishes-shell {
			max-width: none;
		}
		.hl-wishes-list {
			max-height: 34rem;
		}
		.hl-horizon {
			height: clamp(380px, 34vw, 520px);
		}
		.hl-horizon :global(.hl-hz-1) {
			left: 18%;
		}
		.hl-horizon :global(.hl-hz-2) {
			left: 76%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.hilal-theme :global([data-reveal]) {
			transition: opacity 0.4s linear;
		}
		.hilal-theme :global([data-reveal]:not(.is-in)) {
			transform: none;
		}
		.hl-enter,
		.hl-portal.hl-enter,
		.hl-portal-ring,
		.hl-hero-cue i,
		.hl-music.is-playing {
			animation: none;
		}
		.hl-story-link {
			clip-path: none;
			transition: none;
		}
		.hl-shot img,
		.hl-shot::after {
			transition: none;
		}
	}
</style>
