<script lang="ts" module>
	import { KHATAM } from './geometry.js';

	/** Khatam (8-point star) as a CSS polygon, for the countdown tiles and the music button. */
	const khatamPolygon = (() => {
		const points: string[] = [];
		for (let i = 0; i < 16; i++) {
			const a = -Math.PI / 2 + (i * Math.PI) / 8;
			const r = i % 2 ? 50 * KHATAM : 50;
			points.push(`${(50 + r * Math.cos(a)).toFixed(2)}% ${(50 + r * Math.sin(a)).toFixed(2)}%`);
		}
		return `polygon(${points.join(', ')})`;
	})();
</script>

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
	import AndalusiaArch from './AndalusiaArch.svelte';
	import AndalusiaGate from './AndalusiaGate.svelte';
	import AndalusiaMedallion from './AndalusiaMedallion.svelte';
	import AndalusiaMuqarnas from './AndalusiaMuqarnas.svelte';
	import AndalusiaZellige from './AndalusiaZellige.svelte';
	import { INK, lobed, polylobed, star } from './geometry.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	/** Doors swing (≈1.16s) while the camera pushes through the arch; the cover fades at the end. */
	const OPEN_MS = 1350;

	const ayat = $derived(matchAyat(wedding.quote));
	/** Arcade bays per row on tablet/desktop: keep rows full where possible (3 or 4 bays). */
	const arcadeCols = $derived.by(() => {
		const count = wedding.gallery.length;
		if (count <= 4) return Math.max(count, 2);
		if (count % 4 === 0) return 4;
		if (count % 3 === 0) return 3;
		return 4;
	});
	const quoteText = $derived(wedding.quote ? stripCitation(wedding.quote) : '');

	const CROWN = { w: 320, h: 128 };
	const crownOuter = polylobed(CROWN.w, CROWN.h, 9, 1, 1.6);
	const crownInner = polylobed(CROWN.w, CROWN.h, 7, 20, 1.25);
	const basin = lobed(20, 20, 15, 12, 0.32);

	/** Fills the story's water channel as the section scrolls by (rAF + passive scroll, no re-render). */
	const channel: Attachment<HTMLElement> = (element) => {
		if (kit.reducedMotion) {
			element.style.setProperty('--fill', '1');
			return;
		}
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const progress = (window.innerHeight * 0.72 - rect.top) / Math.max(1, rect.height);
			element.style.setProperty('--fill', Math.min(1, Math.max(0, progress)).toFixed(3));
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

{#snippet rule(tone: 'light' | 'dark' = 'light')}
	<svg class="an-rule" viewBox="0 0 160 20" aria-hidden="true" focusable="false">
		<path
			d="M0 10H58M102 10H160"
			stroke={tone === 'dark' ? INK.saffron : INK.emerald}
			stroke-width="1"
		/>
		<path
			d={star(52, 10, 3, 1.4, 4, Math.PI / 4)}
			fill={tone === 'dark' ? INK.saffron : INK.terracotta}
		/>
		<path
			d={star(108, 10, 3, 1.4, 4, Math.PI / 4)}
			fill={tone === 'dark' ? INK.saffron : INK.terracotta}
		/>
		<path
			d={star(80, 10, 9.5, 9.5 * KHATAM)}
			fill="none"
			stroke={tone === 'dark' ? INK.saffron : INK.emerald}
			stroke-width="1.2"
		/>
		<path
			d={star(80, 10, 4.5, 4.5 * KHATAM, 8, Math.PI / 8)}
			fill={tone === 'dark' ? INK.cream : INK.terracotta}
		/>
	</svg>
{/snippet}

{#snippet heading(id: string, title: string, eyebrow: string, tone: 'light' | 'dark' = 'light')}
	<header class={['an-head', tone === 'dark' && 'is-dark']} data-reveal>
		<p class="an-eyebrow">{eyebrow}</p>
		<h2 {id}>{title}</h2>
		{@render rule(tone)}
	</header>
{/snippet}

{#snippet openButton()}
	<button
		type="button"
		class="an-open"
		onclick={() => kit.open({ delay: OPEN_MS })}
		disabled={kit.opening}
	>
		<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false">
			<path d={star(10, 10, 8, 8 * KHATAM)} fill="none" stroke="currentColor" />
			<circle cx="10" cy="10" r="2.2" fill="currentColor" />
		</svg>
		Buka Undangan
	</button>
{/snippet}

{#snippet monogram(letter: string)}
	<div class="an-monogram" aria-hidden="true">
		<AndalusiaZellige height={44} tone="quiet" class="an-monogram-tiles" />
		<span>{letter}</span>
	</div>
{/snippet}

<main class="andalusia-theme">
	{#if kit.coverVisible}
		<section class="an-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
			<AndalusiaMuqarnas height={44} class="an-cover-cornice" />
			<div class="an-cover-stage">
				<AndalusiaGate leaving={kit.opening}>
					{#snippet children(layout)}
						{#if layout === 'wings'}
							<div class="an-wing is-left">
								<p class="an-plaque-eyebrow">Walimatul ‘Ursy</p>
								<h1 class="an-plaque-names">
									<span>{kit.groom}</span>
									<span class="an-amp">&amp;</span>
									<span>{kit.bride}</span>
								</h1>
							</div>
							<div class="an-wing is-right">
								<p class="an-wing-date">{kit.eventDate.date}</p>
								{@render rule()}
								<p class="an-plaque-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
								{#if kit.recipient}<p class="an-plaque-recipient">{kit.recipient}</p>{/if}
								{@render openButton()}
							</div>
						{:else}
							<div class="an-plaque">
								<AndalusiaZellige height={14} class="an-plaque-tiles" />
								<p class="an-plaque-eyebrow">Walimatul ‘Ursy</p>
								<h1 class="an-plaque-names">
									<span>{kit.groom}</span>
									<span class="an-amp">&amp;</span>
									<span>{kit.bride}</span>
								</h1>
								<p class="an-plaque-date">{kit.eventDate.date}</p>
								{@render rule()}
								<p class="an-plaque-to">Kepada Yth. Bapak/Ibu/Saudara/i</p>
								{#if kit.recipient}<p class="an-plaque-recipient">{kit.recipient}</p>{/if}
								{@render openButton()}
							</div>
						{/if}
					{/snippet}
				</AndalusiaGate>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="an-content" tabindex="-1" {@attach kit.reveal}>
			<!-- ——— Courtyard: basmalah, salam, the couple reflected in the pool ——— -->
			<section class="an-hero" aria-label="Pembuka">
				<AndalusiaMuqarnas height={58} class="an-hero-cornice" />
				<div class="an-hero-inner">
					<div class="an-inscription" data-reveal>
						<p class="an-basmalah" lang="ar" dir="rtl">{BASMALAH}</p>
					</div>
					<div class="an-salam" data-reveal>
						<p class="an-salam-ar" lang="ar" dir="rtl">{SALAM_OPENING.arabic}</p>
						<p class="an-salam-latin">{SALAM_OPENING.latin}</p>
					</div>

					<div class="an-hero-grid">
						<div class="an-hero-text">
							<p class="an-intro" data-reveal>
								Dengan memohon rahmat dan ridha Allah SWT, kami bermaksud menyelenggarakan
								pernikahan putra-putri kami:
							</p>
							<div class="an-hero-names" data-reveal>
								<p class="an-eyebrow">Walimatul ‘Ursy</p>
								<h2>
									<span>{kit.groom}</span>
									<span class="an-amp">&amp;</span>
									<span>{kit.bride}</span>
								</h2>
								{@render rule()}
								<p class="an-hero-date">{kit.eventDate.date}</p>
							</div>
						</div>

						<figure class="an-hero-figure" data-reveal>
							<AndalusiaArch width={300} height={400} stones={21}>
								{#if wedding.cover_url}
									<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
								{:else}
									{@render monogram(kit.initials)}
								{/if}
							</AndalusiaArch>
							<div class="an-pool" aria-hidden="true">
								<div class="an-pool-mirror">
									<AndalusiaArch width={300} height={400} stones={21}>
										{#if wedding.cover_url}
											<img src={wedding.cover_url} alt="" width="1200" height="800" />
										{:else}
											{@render monogram(kit.initials)}
										{/if}
									</AndalusiaArch>
								</div>
							</div>
						</figure>
					</div>
				</div>
				<div class="an-hero-water" aria-hidden="true">
					<svg class="an-pool-ripples is-band" viewBox="0 0 600 100" preserveAspectRatio="none">
						{#each [18, 36, 54, 72, 88] as y, index (y)}
							<path
								d="M0 {y}q25 -4 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0"
								fill="none"
								stroke="#F6EAD3"
								stroke-opacity={0.32 - index * 0.04}
								stroke-width="1"
							/>
						{/each}
					</svg>
				</div>
			</section>

			{#if wedding.quote}
				<section class="an-ayat" aria-labelledby="{uid}-ayat">
					<AndalusiaZellige height={26} />
					<div class="an-ayat-inner">
						<h2 id="{uid}-ayat" class="an-sr">{ayat ? 'Firman Allah' : 'Kutipan'}</h2>
						<AndalusiaMedallion size="clamp(7.5rem, 26vw, 10.5rem)" />
						{#if ayat}
							<p class="an-ayat-ar" lang="ar" dir="rtl" data-reveal>{ayat.arabic}</p>
						{/if}
						<blockquote class="an-ayat-quote" data-reveal>
							<p>{ayat ? quoteText : wedding.quote}</p>
							{#if ayat}<footer><cite>{ayat.source}</cite></footer>{/if}
						</blockquote>
					</div>
					<AndalusiaZellige height={26} />
				</section>
			{/if}

			<!-- ——— The couple ——— -->
			<section class="an-couple" aria-labelledby="{uid}-couple">
				{@render heading(`${uid}-couple`, 'Mempelai', 'Yang Berbahagia')}
				<div class="an-couple-grid">
					{#each kit.people as person, index (person.key)}
						{#if index === 1}
							<div
								class="an-couple-and"
								aria-hidden="true"
								data-reveal
								style:clip-path={khatamPolygon}
							>
								<span class="an-couple-and-face" style:clip-path={khatamPolygon}>&amp;</span>
							</div>
						{/if}
						<article class="an-person" aria-label={person.role} data-reveal>
							<div class="an-person-arch">
								<AndalusiaArch
									width={300}
									height={400}
									stones={19}
									tone={index ? 'emerald' : 'stripe'}
								>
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
										{@render monogram(person.name.charAt(0))}
									{/if}
								</AndalusiaArch>
							</div>
							<p class="an-eyebrow">{person.role}</p>
							<h3>{person.name}</h3>
							{#if person.parents}
								<p class="an-person-parents">
									{person.relationship}<br /><strong>{person.parents}</strong>
								</p>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<!-- ——— Events ——— -->
			<section class="an-events" aria-labelledby="{uid}-events">
				<AndalusiaZellige height={22} tone="terracotta" />
				<div class="an-events-inner">
					{@render heading(`${uid}-events`, 'Waktu & Tempat', 'Insya Allah')}
					<p class="an-events-intro" data-reveal>Insya Allah acara akan diselenggarakan pada:</p>
					{#if kit.targetDate}
						<div
							class="an-countdown"
							role="timer"
							aria-label="Hitung mundur hari bahagia"
							data-reveal
						>
							{#each kit.countdownItems as item, index (item.label)}
								<div class="an-count" style:--i={index}>
									<span class="an-count-tile" style:clip-path={khatamPolygon}>
										<span class="an-count-face" style:clip-path={khatamPolygon}>
											<strong>{pad(item.value)}</strong>
										</span>
									</span>
									<span class="an-count-label">{item.label}</span>
								</div>
							{/each}
						</div>
					{/if}
					<div class="an-events-grid">
						{#each kit.events as event, index (event.key)}
							<article class="an-event" data-reveal style:--i={index}>
								<div class="an-event-crown">
									<svg viewBox="0 0 {CROWN.w} {CROWN.h}" aria-hidden="true" focusable="false">
										<defs>
											<pattern
												id="{uid}-crown-{index}"
												width="32"
												height="32"
												patternUnits="userSpaceOnUse"
											>
												<rect width="32" height="32" fill={INK.emerald} />
												{#each [[0, 0], [32, 0], [0, 32], [32, 32], [16, 16]] as [x, y], i (i)}
													<path
														d={star(x, y, 11.3, 11.3 * KHATAM)}
														fill={i === 4 ? INK.cobalt : '#0C4E41'}
														stroke={INK.saffron}
														stroke-opacity="0.55"
														stroke-width="0.8"
													/>
												{/each}
											</pattern>
										</defs>
										<path
											d={crownOuter}
											fill={INK.surface}
											stroke={INK.emerald}
											stroke-width="1.6"
										/>
										<path
											d={crownInner}
											fill="url(#{uid}-crown-{index})"
											stroke={INK.saffron}
											stroke-width="1.2"
										/>
									</svg>
									{#if event.calendar}
										<span class="an-event-day">{event.calendar.day}</span>
									{/if}
								</div>
								<div class="an-event-body">
									<h3>{event.label}</h3>
									{#if event.key === 'reception'}<p class="an-event-sub">Walimatul ‘Ursy</p>{/if}
									{#if event.calendar}
										<p class="an-event-date">
											{event.calendar.weekday}, {event.calendar.day}
											{event.calendar.monthYear}
										</p>
									{:else}
										<p class="an-event-date">{event.date.date}</p>
									{/if}
									{#if event.date.time}<p class="an-event-time">{event.date.time}</p>{/if}
									{#if event.address}<p class="an-event-address">{event.address}</p>{/if}
									{#if event.maps}
										<a
											class="an-button is-ghost"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer">Buka Google Maps</a
										>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- ——— Story: the reflecting-water channel ——— -->
			{#if wedding.stories.length}
				<section class="an-story" aria-labelledby="{uid}-story" {@attach channel}>
					{@render heading(`${uid}-story`, 'Kisah Kami', 'Perjalanan')}
					<div class="an-story-body">
						<div class="an-channel" aria-hidden="true">
							<svg class="an-fountain" viewBox="0 0 40 40">
								<path d={basin} fill={INK.surface} stroke={INK.emerald} stroke-width="1.2" />
								<path
									d={lobed(20, 20, 9, 8, 0.3)}
									fill="#8EC1B2"
									stroke={INK.emerald}
									stroke-width="0.8"
								/>
								<circle class="an-ripple" cx="20" cy="20" r="6" fill="none" stroke="#fff" />
								<circle cx="20" cy="20" r="1.8" fill="#fff" />
							</svg>
							<span class="an-channel-bed"><span class="an-channel-water"></span></span>
						</div>
						<ol class="an-story-list">
							{#each wedding.stories as story, index (story.id)}
								<li class={['an-story-item', index % 2 ? 'is-right' : 'is-left']} data-reveal>
									<span class="an-story-basin" aria-hidden="true">
										<svg viewBox="0 0 40 40">
											<path d={basin} fill={INK.surface} stroke={INK.emerald} stroke-width="1.4" />
											<path
												d={star(20, 20, 7, 7 * KHATAM)}
												fill={index % 2 ? INK.terracotta : INK.emerald}
											/>
										</svg>
									</span>
									<div class="an-story-card">
										{#if story.image_url}
											<div class="an-story-photo">
												<AndalusiaArch width={320} height={250} stones={17} tone="line">
													<img
														src={story.image_url}
														alt=""
														loading="lazy"
														decoding="async"
														width="640"
														height="480"
													/>
												</AndalusiaArch>
											</div>
										{/if}
										{#if story.date}<p class="an-story-date">{formatStoryDate(story.date)}</p>{/if}
										<h3>{story.title}</h3>
										<p class="an-story-text">{story.content}</p>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			<!-- ——— Gallery: an arcade ——— -->
			{#if wedding.gallery.length}
				<section class="an-gallery" aria-labelledby="{uid}-gallery">
					<AndalusiaZellige height={26} />
					<div class="an-gallery-inner">
						{@render heading(`${uid}-gallery`, 'Galeri', 'Kenangan', 'dark')}
						<div class="an-arcade" style:--cols={arcadeCols}>
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									class="an-arcade-bay"
									data-reveal
									style:--i={index % 4}
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<AndalusiaArch
										width={300}
										height={420}
										stones={17}
										tone={index % 2 ? 'emerald' : 'stripe'}
									>
										<img
											src={photo.url}
											alt={'Foto ' + kit.couple + ' ' + (index + 1)}
											width="600"
											height="800"
											loading="lazy"
											decoding="async"
										/>
									</AndalusiaArch>
								</button>
							{/each}
						</div>
					</div>
					<AndalusiaZellige height={26} />
				</section>
			{/if}

			<!-- ——— RSVP + wishes ——— -->
			<div class="an-guestbook">
				<section class="an-rsvp" aria-labelledby="{uid}-rsvp">
					{@render heading(`${uid}-rsvp`, 'Konfirmasi Kehadiran', 'Reservasi')}
					<div class="an-panel" data-reveal>
						{#if rsvp.loading}<p class="an-panel-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<div class="an-panel-empty">
								<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
									<path
										d={star(32, 32, 30, 30 * KHATAM)}
										fill={INK.surface}
										stroke={INK.emerald}
										stroke-width="1.4"
									/>
									<path
										d={star(32, 32, 20, 20 * KHATAM, 8, Math.PI / 8)}
										fill="none"
										stroke={INK.terracotta}
									/>
									<circle cx="32" cy="28" r="4.5" fill={INK.emerald} />
									<path d="M29.5 31h5l1.4 10h-7.8z" fill={INK.emerald} />
								</svg>
								<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
							</div>
						{:else if !rsvp.guest}
							<p class="an-panel-note" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="an-button" onclick={rsvp.loadGuest}>Coba lagi</button>
						{:else}
							<form class="an-form" onsubmit={rsvp.submit}>
								<div class="an-field">
									<label for="{uid}-guest">Nama tamu</label>
									<input id="{uid}-guest" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="an-choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="an-choice" class:chosen={rsvp.attendance === 'attending'}
										><input
											type="radio"
											name="{uid}-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/><span class="an-choice-mark" aria-hidden="true"></span>Ya, saya hadir</label
									>
									<label class="an-choice" class:chosen={rsvp.attendance === 'not_attending'}
										><input
											type="radio"
											name="{uid}-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/><span class="an-choice-mark" aria-hidden="true"></span>Maaf, tidak bisa hadir</label
									>
								</fieldset>
								<div class="an-field">
									<span class="an-field-row">
										<label for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="an-counter">{rsvp.message.length}/1000</span>
									</span>
									<textarea
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button type="submit" class="an-button" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="an-form-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="an-form-ok" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="an-wishes" aria-labelledby="{uid}-wishes">
					{@render heading(`${uid}-wishes`, 'Ucapan & Doa', 'Doa Restu')}
					<div class="an-panel is-list" data-reveal>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="an-wishes-list"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="an-wish">
									<div class="an-wish-head">
										<h3>{wish.name}</h3>
										<span class={['an-wish-status', wish.rsvp_status]}
											>{attendanceLabel(wish.rsvp_status)}</span
										>
									</div>
									<p>{wish.message}</p>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="an-panel-note" role="status">
									Memuat ucapan...
								</p>{/if}
							{#if rsvp.messagesError}<p class="an-panel-note" role="alert">{rsvp.messagesError}</p>
								<button type="button" class="an-button is-ghost" onclick={rsvp.retryMessages}
									>Coba lagi</button
								>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="an-panel-note">
									Belum ada ucapan.
								</p>{/if}
						</div>
					</div>
				</section>
			</div>

			<!-- ——— Gifts ——— -->
			{#if kit.showGifts}
				<section class="an-gift" aria-labelledby="{uid}-gift">
					{@render heading(`${uid}-gift`, 'Tanda Kasih', 'Hadiah')}
					<p class="an-gift-intro" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="an-gift-grid">
						{#each kit.gifts as gift, index (index)}
							<article class="an-gift-card" data-reveal style:--i={index}>
								<AndalusiaZellige height={18} tone={index % 2 ? 'terracotta' : 'tile'} />
								<div class="an-gift-body">
									<h3>{gift.provider || gift.name}</h3>
									<p class="an-gift-number">{gift.number}</p>
									<p class="an-gift-owner">{gift.owner || gift.name}</p>
									<button
										type="button"
										class="an-button is-ghost"
										onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
									>
								</div>
							</article>
						{/each}
					</div>
					<p class="an-gift-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ——— Closing ——— -->
			<footer class="an-closing" aria-labelledby="{uid}-closing">
				<AndalusiaZellige height={26} />
				<div class="an-closing-inner">
					<AndalusiaMedallion size="clamp(6.5rem, 22vw, 8.5rem)" />
					<div class="an-doa" data-reveal>
						<p class="an-eyebrow">Doa untuk Mempelai</p>
						<p class="an-doa-ar" lang="ar" dir="rtl">{DOA_PENGANTIN.arabic}</p>
						<p class="an-doa-id">“{DOA_PENGANTIN.translation}”</p>
						<p class="an-doa-source">{DOA_PENGANTIN.source}</p>
					</div>
					<div class="an-closing-thanks" data-reveal>
						<h2 id="{uid}-closing">Terima Kasih</h2>
						{@render rule('dark')}
						<p>
							Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
							hadir dan memberikan doa restu.
						</p>
						<p class="an-salam-ar is-closing" lang="ar" dir="rtl">{SALAM_CLOSING.arabic}</p>
						<p class="an-salam-latin is-closing">{SALAM_CLOSING.latin}</p>
						<p class="an-closing-sign">Kami yang berbahagia,</p>
						<p class="an-closing-names">{kit.couple}</p>
					</div>
				</div>
				<div class="an-closing-arcade" aria-hidden="true">
					<AndalusiaMuqarnas height={40} />
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="an-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="an-lightbox-frame">
				<div class="an-lightbox-bar">
					<p>{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
					<button type="button" class="an-lightbox-btn" onclick={kit.closePhoto}>Tutup</button>
				</div>
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
				{#if wedding.gallery.length > 1}
					<div class="an-lightbox-nav">
						<button type="button" class="an-lightbox-btn" onclick={kit.previousPhoto}
							>Sebelumnya</button
						>
						<button type="button" class="an-lightbox-btn" onclick={kit.nextPhoto}>Berikutnya</button
						>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="an-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				style:clip-path={khatamPolygon}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					{#if kit.playing}
						<path d="M8 6h3v12H8zM13 6h3v12h-3z" fill="currentColor" />
					{:else}
						<path d="M9 6.5v11l9-5.5z" fill="currentColor" />
					{/if}
				</svg>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Andalusia Marcellus';
		src: url('/fonts/islami/andalusia-marcellus.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Andalusia Alegreya';
		src: url('/fonts/islami/andalusia-alegreya.woff2') format('woff2');
		font-weight: 400 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Andalusia Ruqaa';
		src: url('/fonts/islami/andalusia-aref-ruqaa-arabic.woff2') format('woff2');
		font-weight: 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Andalusia Amiri';
		src: url('/fonts/islami/andalusia-amiri-arabic.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	.andalusia-theme {
		--an-bg: #f3ebdd;
		--an-surface: #fbf6ec;
		--an-shade: #ece0ca;
		--an-text: #1e2e2a;
		--an-muted: #475850;
		--an-emerald: #0f5c4d;
		--an-deep: #0a3b33;
		--an-terracotta: #b5573a;
		--an-brick: #93432b;
		--an-saffron: #d7a23f;
		--an-cream: #f6ead3;
		--an-display: 'Andalusia Marcellus', 'Iowan Old Style', Georgia, serif;
		--an-text-font: 'Andalusia Alegreya', Georgia, 'Times New Roman', serif;
		--an-ruqaa: 'Andalusia Ruqaa', 'Andalusia Amiri', 'Noto Naskh Arabic', serif;
		--an-naskh: 'Andalusia Amiri', 'Noto Naskh Arabic', 'Geeza Pro', serif;
		--an-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
		--an-gutter: clamp(1.25rem, 5vw, 3rem);

		position: relative;
		min-height: 100dvh;
		background-color: var(--an-bg);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.36 0 0 0 0 0.22 0 0 0 0.07 0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23p)'/%3E%3C/svg%3E");
		color: var(--an-text);
		font-family: var(--an-text-font);
		font-size: 1.0625rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
	}
	.andalusia-theme :global(*),
	.andalusia-theme :global(*::before),
	.andalusia-theme :global(*::after) {
		box-sizing: border-box;
	}
	.andalusia-theme :global(:focus-visible) {
		outline: 3px solid var(--an-saffron);
		outline-offset: 3px;
	}
	.andalusia-theme :global(:where(h1, h2, h3, p, figure, blockquote, ol)) {
		margin: 0;
	}
	.andalusia-theme img {
		max-width: 100%;
	}
	.an-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.an-content:focus {
		outline: none;
	}
	[lang='ar'] {
		font-feature-settings: normal;
		letter-spacing: 0;
		overflow: visible;
	}

	/* ——— shared atoms ——— */
	.an-eyebrow {
		font-family: var(--an-text-font);
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-rule {
		display: block;
		width: 9.5rem;
		height: 1.2rem;
		margin-inline: auto;
	}
	.an-amp {
		display: block;
		font-size: 0.62em;
		line-height: 1.1;
		color: var(--an-terracotta);
	}
	.an-head {
		display: grid;
		justify-items: center;
		gap: 0.55rem;
		text-align: center;
		margin-bottom: clamp(2rem, 5vw, 3.25rem);
	}
	.an-head h2 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(2.05rem, 7.2vw, 3.4rem);
		line-height: 1.1;
		color: var(--an-emerald);
		letter-spacing: 0.01em;
		text-wrap: balance;
	}
	.an-head.is-dark h2 {
		color: var(--an-cream);
	}
	.an-head.is-dark .an-eyebrow {
		color: var(--an-saffron);
	}
	.an-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 3rem;
		padding: 0.7rem 1.6rem;
		border: 1px solid var(--an-emerald);
		border-radius: 1.6rem 1.6rem 0.35rem 0.35rem;
		background: var(--an-emerald);
		color: var(--an-cream);
		font-family: var(--an-display);
		font-size: 0.95rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 3px var(--an-emerald),
			inset 0 0 0 4px rgb(215 162 63 / 0.7);
		transition:
			background-color 0.25s ease,
			color 0.25s ease,
			transform 0.25s var(--an-ease);
	}
	.an-button:hover {
		background: var(--an-deep);
		transform: translateY(-1px);
	}
	.an-button:disabled {
		opacity: 0.6;
		cursor: progress;
		transform: none;
	}
	.an-button.is-ghost {
		background: transparent;
		color: var(--an-emerald);
		box-shadow: none;
	}
	.an-button.is-ghost:hover {
		background: var(--an-emerald);
		color: var(--an-cream);
	}
	.an-monogram {
		position: relative;
		display: grid;
		place-items: center;
		background: var(--an-deep);
		overflow: hidden;
	}
	.an-monogram :global(.an-monogram-tiles) {
		position: absolute;
		inset: 0;
		height: 100%;
		opacity: 0.9;
	}
	.an-monogram span {
		position: relative;
		font-family: var(--an-display);
		font-size: clamp(3rem, 14vw, 5.5rem);
		color: var(--an-cream);
		text-shadow: 0 2px 18px rgb(0 0 0 / 0.35);
		white-space: nowrap;
	}

	/* ——— reveal ——— */
	.andalusia-theme :global([data-reveal]) {
		transition:
			opacity 1s var(--an-ease),
			transform 1s var(--an-ease);
		transition-delay: calc(var(--i, 0) * 0.12s);
	}
	.andalusia-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translateY(26px);
	}

	/* ——— cover ——— */
	.an-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: flex;
		flex-direction: column;
		height: 100dvh;
		overflow: hidden;
		background: inherit;
		background-color: var(--an-bg);
	}
	.an-cover :global(.an-cover-cornice) {
		flex: none;
		position: relative;
		z-index: 3;
		animation: an-drop 0.9s var(--an-ease) both;
	}
	.an-cover-stage {
		position: relative;
		flex: 1;
		min-height: 0;
	}
	.an-cover.is-leaving {
		opacity: 0;
		transition: opacity 0.32s ease 1.02s;
		pointer-events: none;
	}
	.an-cover.is-leaving :global(.an-cover-cornice) {
		transform: translateY(-100%);
		transition: transform 0.6s cubic-bezier(0.5, 0, 0.75, 0) 0.45s;
	}
	@keyframes an-drop {
		from {
			transform: translateY(-100%);
		}
	}
	.an-plaque {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.35rem;
		padding: 1.9rem clamp(1rem, 5vw, 2rem) clamp(1.4rem, 4vw, 1.9rem);
		background:
			radial-gradient(ellipse at 50% 0%, rgb(255 255 255 / 0.65), transparent 70%),
			var(--an-surface);
		text-align: center;
		clip-path: polygon(
			12px 0,
			calc(100% - 12px) 0,
			100% 12px,
			100% calc(100% - 12px),
			calc(100% - 12px) 100%,
			12px 100%,
			0 calc(100% - 12px),
			0 12px
		);
		box-shadow:
			inset 0 0 0 1px var(--an-emerald),
			inset 0 0 0 5px var(--an-surface),
			inset 0 0 0 6px rgb(181 87 58 / 0.65);
	}
	.an-plaque::before,
	.an-plaque::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		border: 1px solid var(--an-emerald);
		clip-path: inherit;
	}
	.an-plaque::after {
		inset: 6px;
		border-color: rgb(181 87 58 / 0.5);
	}
	.an-plaque :global(.an-plaque-tiles) {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
	}
	.an-plaque-eyebrow {
		margin-top: 0.4rem;
		font-size: 0.74rem;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-plaque-names {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(2.2rem, 10.5vw, 3.5rem);
		line-height: 1.04;
		color: var(--an-emerald);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.an-plaque-names span {
		display: block;
	}
	.an-plaque-date {
		font-size: 1rem;
		font-weight: 500;
		color: var(--an-text);
		letter-spacing: 0.02em;
	}
	.an-plaque .an-rule {
		margin-block: 0.35rem 0.2rem;
	}
	.an-plaque-to {
		font-size: 0.86rem;
		color: var(--an-muted);
	}
	.an-plaque-recipient {
		font-family: var(--an-display);
		font-size: 1.3rem;
		line-height: 1.25;
		color: var(--an-text);
		overflow-wrap: anywhere;
	}
	.an-open {
		margin-top: 0.85rem;
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 3.1rem;
		padding: 0.75rem 1.6rem 0.7rem;
		border: 0;
		border-radius: 1.75rem 1.75rem 0.4rem 0.4rem;
		background: linear-gradient(180deg, #146a59, var(--an-emerald) 55%, var(--an-deep));
		color: var(--an-cream);
		font-family: var(--an-display);
		font-size: 0.98rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 3px var(--an-emerald),
			inset 0 0 0 4px rgb(215 162 63 / 0.8),
			0 10px 24px -10px rgb(10 59 51 / 0.7);
		transition: transform 0.3s var(--an-ease);
	}
	.an-open {
		white-space: nowrap;
	}
	.an-open svg {
		width: 1.15rem;
		height: 1.15rem;
		color: var(--an-saffron);
		transition: transform 0.8s var(--an-ease);
	}
	.an-open:hover {
		transform: translateY(-2px);
	}
	.an-open:hover svg {
		transform: rotate(45deg);
	}
	.an-open:disabled {
		cursor: progress;
	}

	/* ——— hero: a courtyard whose long pool reflects the couple's arch ——— */
	.an-hero {
		--fig-w: min(100vw - 2 * var(--an-gutter), 20rem);
		--pool-h: calc(var(--fig-w) * 0.3933);
		position: relative;
		isolation: isolate;
	}
	.an-hero-inner {
		width: min(100% - 2 * var(--an-gutter), 74rem);
		margin-inline: auto;
		padding-top: clamp(1.75rem, 5vw, 2.5rem);
		text-align: center;
	}
	.an-inscription {
		position: relative;
		display: grid;
		place-items: center;
	}
	.an-basmalah {
		font-family: var(--an-ruqaa);
		font-weight: 700;
		font-size: clamp(2.15rem, 10.5vw, 4.1rem);
		line-height: 2;
		color: var(--an-emerald);
		text-wrap: balance;
	}
	.an-salam {
		display: grid;
		gap: 0.1rem;
	}
	.an-salam-ar {
		font-family: var(--an-ruqaa);
		font-weight: 700;
		font-size: clamp(1.45rem, 5.6vw, 2.05rem);
		line-height: 2.05;
		color: var(--an-terracotta);
	}
	.an-salam-latin {
		font-size: 0.84rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		font-weight: 600;
		color: var(--an-muted);
	}
	.an-hero-grid {
		display: grid;
		gap: clamp(2.5rem, 6vw, 3rem);
		margin-top: clamp(2rem, 6vw, 2.5rem);
	}
	.an-hero-text {
		display: grid;
		gap: clamp(1.75rem, 4vw, 2.25rem);
		justify-items: center;
	}
	.an-intro {
		max-width: 30rem;
		font-size: clamp(1.05rem, 2.6vw, 1.2rem);
		color: var(--an-text);
		text-wrap: pretty;
	}
	.an-hero-names {
		display: grid;
		gap: 0.55rem;
		justify-items: center;
	}
	.an-hero-names h2 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(3rem, 14vw, 5.6rem);
		line-height: 0.98;
		color: var(--an-emerald);
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.an-hero-names h2 span {
		display: block;
	}
	.an-hero-names .an-rule {
		margin-top: 0.4rem;
	}
	.an-hero-date {
		font-family: var(--an-display);
		font-size: clamp(1.05rem, 3.4vw, 1.35rem);
		letter-spacing: 0.08em;
		color: var(--an-text);
	}
	.an-hero-figure {
		position: relative;
		z-index: 1;
		width: var(--fig-w);
		margin-inline: auto;
	}
	.an-hero-figure > :global(.an-arch) {
		filter: drop-shadow(0 -6px 30px rgb(255 248 226 / 0.7));
	}
	.an-pool {
		position: relative;
		height: var(--pool-h);
		overflow: hidden;
	}
	.an-pool-mirror {
		position: absolute;
		top: 7px;
		left: 0;
		right: 0;
		transform: scaleY(-1);
		opacity: 0.4;
		mask-image: linear-gradient(0deg, #000, transparent 32%);
		-webkit-mask-image: linear-gradient(0deg, #000, transparent 32%);
	}
	.an-hero-water {
		position: relative;
		z-index: 0;
		height: var(--pool-h);
		margin-top: calc(-1 * var(--pool-h));
		background:
			linear-gradient(180deg, #e9dcc0 0 7px, transparent 7px),
			linear-gradient(180deg, #4f9483 7px, #23705e 45%, #0d4d41);
		box-shadow: inset 0 8px 0 -1px rgb(30 46 42 / 0.18);
		overflow: hidden;
	}
	.an-pool-ripples {
		position: absolute;
		inset: 7px 0 0;
		width: 200%;
		height: calc(100% - 7px);
		animation: an-ripple 14s linear infinite;
	}
	@keyframes an-ripple {
		to {
			transform: translateX(-50%);
		}
	}

	/* ——— cover wings (wide screens): text on the wall either side of the gate ——— */
	.an-wing {
		display: grid;
		gap: 0.6rem;
		padding-inline: clamp(1rem, 2.6vw, 3.5rem);
	}
	.an-wing.is-left {
		grid-column: 1;
		justify-items: end;
		text-align: right;
	}
	.an-wing.is-right {
		grid-column: 3;
		justify-items: start;
		text-align: left;
	}
	.an-wing .an-plaque-names {
		font-size: clamp(3rem, 5.2vw, 5.4rem);
	}
	.an-wing.is-right .an-rule {
		margin-inline: 0;
	}
	.an-wing-date {
		font-family: var(--an-display);
		font-size: clamp(1.25rem, 1.8vw, 1.6rem);
		line-height: 1.3;
		color: var(--an-emerald);
	}
	.an-wing .an-plaque-to {
		margin-top: 0.4rem;
		font-size: 0.95rem;
	}
	.an-wing .an-open {
		padding-inline: clamp(1.1rem, 1.6vw, 1.6rem);
		letter-spacing: 0.1em;
	}
	.an-wing .an-plaque-recipient {
		font-size: 1.55rem;
	}

	/* ——— ayat ——— */
	.an-ayat,
	.an-closing,
	.an-gallery {
		position: relative;
		background-color: var(--an-deep);
		background-image:
			radial-gradient(ellipse 70% 60% at 50% 40%, rgb(255 255 255 / 0.07), transparent 70%),
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64'%3E%3Cg fill='none' stroke='%23D7A23F' stroke-opacity='0.09'%3E%3Cpath d='M32 9l6.6 16.4L55 32l-16.4 6.6L32 55l-6.6-16.4L9 32l16.4-6.6z'/%3E%3Cpath d='M15.7 15.7L32 22.4l16.3-6.7-6.7 16.3 6.7 16.3L32 41.6l-16.3 6.7 6.7-16.3z'/%3E%3C/g%3E%3C/svg%3E");
		color: var(--an-cream);
	}
	.an-ayat-inner {
		display: grid;
		gap: clamp(1.5rem, 4vw, 2.25rem);
		justify-items: center;
		width: min(100% - 2 * var(--an-gutter), 48rem);
		margin-inline: auto;
		padding-block: clamp(3.5rem, 9vw, 6rem);
		text-align: center;
	}
	.an-ayat-ar {
		font-family: var(--an-naskh);
		font-size: clamp(1.45rem, 4.8vw, 2.05rem);
		line-height: 2.2;
		color: #fff8e9;
		text-wrap: pretty;
	}
	.an-ayat-quote {
		display: grid;
		gap: 1rem;
		max-width: 40rem;
	}
	.an-ayat-quote p {
		font-size: clamp(1.02rem, 2.6vw, 1.15rem);
		line-height: 1.8;
		color: rgb(246 234 211 / 0.9);
		text-wrap: pretty;
	}
	.an-ayat-quote cite {
		font-style: normal;
		font-family: var(--an-display);
		letter-spacing: 0.16em;
		text-transform: uppercase;
		font-size: 0.85rem;
		color: var(--an-saffron);
	}

	/* ——— couple ——— */
	.an-couple {
		padding: clamp(4rem, 10vw, 7rem) var(--an-gutter);
	}
	.an-couple-grid {
		display: grid;
		gap: clamp(1.75rem, 5vw, 2.5rem);
		justify-items: center;
		max-width: 64rem;
		margin-inline: auto;
	}
	.an-person {
		display: grid;
		justify-items: center;
		gap: 0.45rem;
		text-align: center;
		width: 100%;
	}
	.an-person-arch {
		width: min(78%, 17rem);
		margin-bottom: 1.1rem;
		filter: drop-shadow(0 18px 26px rgb(30 46 42 / 0.16));
	}
	.an-person h3 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(1.9rem, 6.5vw, 2.6rem);
		line-height: 1.15;
		color: var(--an-emerald);
		overflow-wrap: anywhere;
	}
	.an-person-parents {
		color: var(--an-muted);
		font-size: 1rem;
	}
	.an-person-parents strong {
		color: var(--an-text);
		font-weight: 600;
	}
	.an-couple-and {
		display: grid;
		place-items: center;
		width: 5.4rem;
		aspect-ratio: 1;
		background: var(--an-saffron);
	}
	.an-couple-and-face {
		display: grid;
		place-items: center;
		width: calc(100% - 6px);
		aspect-ratio: 1;
		background: radial-gradient(circle at 50% 35%, #157160, var(--an-emerald) 60%, var(--an-deep));
	}
	.an-couple-and-face {
		font-family: var(--an-display);
		font-size: 2.3rem;
		color: var(--an-cream);
		line-height: 1;
	}

	/* ——— events ——— */
	.an-events {
		background-color: var(--an-shade);
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='32'%3E%3Cpath d='M0 16L11 0l11 16-11 16z' fill='none' stroke='%230F5C4D' stroke-opacity='0.08'/%3E%3C/svg%3E");
	}
	.an-events-inner {
		padding: clamp(4rem, 10vw, 6.5rem) var(--an-gutter);
		max-width: 72rem;
		margin-inline: auto;
	}
	.an-events-intro {
		text-align: center;
		text-wrap: balance;
		font-size: 1.1rem;
		color: var(--an-text);
		margin: -1rem auto 2rem;
	}
	.an-countdown {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 5.6rem));
		justify-content: center;
		gap: clamp(0.5rem, 3vw, 1.5rem);
		margin-bottom: clamp(2.75rem, 7vw, 4rem);
	}
	.an-count {
		display: grid;
		justify-items: center;
		gap: 0.5rem;
	}
	.an-count-tile {
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 1;
		background: var(--an-saffron);
	}
	.an-count-face {
		display: grid;
		place-items: center;
		width: calc(100% - 6px);
		aspect-ratio: 1;
		background: radial-gradient(circle at 50% 35%, #157160, var(--an-emerald) 60%, var(--an-deep));
	}
	.an-count-face strong {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(1.25rem, 5.2vw, 1.75rem);
		color: var(--an-cream);
		font-variant-numeric: tabular-nums;
		letter-spacing: 0.02em;
	}
	.an-count-label {
		font-size: 0.74rem;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-events-grid {
		display: grid;
		gap: clamp(1.75rem, 4vw, 2.5rem);
		justify-content: center;
		grid-template-columns: minmax(0, 26rem);
	}
	.an-event {
		position: relative;
		display: flex;
		flex-direction: column;
		filter: drop-shadow(0 16px 24px rgb(30 46 42 / 0.12));
	}
	.an-event-crown {
		position: relative;
	}
	.an-event-crown svg {
		display: block;
		width: 100%;
		height: auto;
		margin-bottom: -1px;
	}
	.an-event-day {
		position: absolute;
		left: 50%;
		bottom: 4%;
		transform: translateX(-50%);
		display: grid;
		place-items: center;
		width: 4.4rem;
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--an-surface);
		box-shadow:
			0 0 0 2px var(--an-saffron),
			0 0 0 5px var(--an-surface),
			0 0 0 6px var(--an-emerald);
		font-family: var(--an-display);
		font-size: 1.9rem;
		color: var(--an-emerald);
		line-height: 1;
	}
	.an-event-body {
		flex: 1;
		display: grid;
		align-content: start;
		justify-items: center;
		gap: 0.4rem;
		padding: 1.5rem clamp(1.25rem, 5vw, 2rem) 2rem;
		background: var(--an-surface);
		border: 1.5px solid var(--an-emerald);
		border-top: 0;
		text-align: center;
		box-shadow:
			inset 0 -5px 0 var(--an-surface),
			inset 0 -6px 0 rgb(181 87 58 / 0.55);
	}
	.an-event-body h3 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(1.7rem, 5.5vw, 2.1rem);
		line-height: 1.15;
		color: var(--an-emerald);
	}
	.an-event-sub {
		margin-top: -0.3rem;
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-event-date {
		margin-top: 0.4rem;
		font-weight: 600;
		font-size: 1.08rem;
	}
	.an-event-time {
		font-family: var(--an-display);
		font-size: 1.15rem;
		letter-spacing: 0.08em;
		color: var(--an-brick);
	}
	.an-event-address {
		max-width: 22rem;
		color: var(--an-muted);
		text-wrap: pretty;
	}
	.an-event-body .an-button {
		margin-top: 0.85rem;
	}

	/* ——— story ——— */
	.an-story {
		--fill: 0;
		padding: clamp(4rem, 10vw, 7rem) var(--an-gutter);
	}
	.an-story-body {
		position: relative;
		max-width: 64rem;
		margin-inline: auto;
		--channel-x: 1.25rem;
	}
	.an-channel {
		position: absolute;
		top: -1.25rem;
		bottom: 0;
		left: var(--channel-x);
		width: 2.5rem;
		transform: translateX(-50%);
		display: grid;
		grid-template-rows: auto 1fr;
		justify-items: center;
	}
	.an-fountain {
		width: 2.5rem;
		height: 2.5rem;
		position: relative;
		z-index: 1;
	}
	.an-ripple {
		transform-origin: 20px 20px;
		animation: an-ripple-out 3.2s ease-out infinite;
	}
	@keyframes an-ripple-out {
		from {
			transform: scale(0.4);
			opacity: 0.9;
		}
		to {
			transform: scale(1.5);
			opacity: 0;
		}
	}
	.an-channel-bed {
		position: relative;
		width: 0.85rem;
		margin-top: -0.4rem;
		background: #e2d2b3;
		box-shadow:
			inset 0 0 0 1px rgb(15 92 77 / 0.35),
			0 0 0 3px var(--an-surface),
			0 0 0 4px rgb(15 92 77 / 0.25);
		overflow: hidden;
		border-radius: 0 0 0.4rem 0.4rem;
	}
	.an-channel-water {
		position: absolute;
		inset: 0;
		background:
			repeating-linear-gradient(180deg, rgb(255 255 255 / 0.22) 0 2px, transparent 2px 18px),
			linear-gradient(180deg, #4f9a87, #1d6b59);
		transform: scaleY(var(--fill));
		transform-origin: 50% 0;
		transition: transform 0.25s linear;
	}
	.an-story-list {
		list-style: none;
		padding: 0;
		display: grid;
		gap: clamp(2.5rem, 7vw, 4rem);
	}
	.an-story-item {
		position: relative;
		padding-left: 3.4rem;
	}
	.an-story-basin {
		position: absolute;
		left: var(--channel-x);
		top: 0.2rem;
		width: 2.4rem;
		height: 2.4rem;
		transform: translateX(-50%);
	}
	.an-story-basin svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.an-story-card {
		display: grid;
		gap: 0.45rem;
	}
	.an-story-photo {
		width: min(100%, 20rem);
		margin-bottom: 0.75rem;
	}
	.an-story-date {
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-story-card h3 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(1.55rem, 5vw, 2rem);
		line-height: 1.2;
		color: var(--an-emerald);
	}
	.an-story-text {
		color: var(--an-text);
		max-width: 30rem;
		text-wrap: pretty;
	}

	/* ——— gallery ——— */
	.an-gallery-inner {
		padding: clamp(4rem, 10vw, 6.5rem) var(--an-gutter);
	}
	.an-arcade {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: clamp(1rem, 3vw, 1.75rem) clamp(0.75rem, 3vw, 1.75rem);
		max-width: 76rem;
		margin-inline: auto;
	}
	.an-arcade-bay {
		flex: 0 1 calc(50% - 0.75rem);
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
		border-radius: 50% 50% 0 0 / 30% 30% 0 0;
	}
	.an-arcade-bay :global(img) {
		transition: transform 0.9s var(--an-ease);
	}
	.an-arcade-bay:hover :global(img),
	.an-arcade-bay:focus-visible :global(img) {
		transform: scale(1.05);
	}

	/* ——— rsvp + wishes ——— */
	.an-guestbook {
		display: grid;
		gap: clamp(4rem, 9vw, 5rem);
		padding: clamp(4rem, 10vw, 7rem) var(--an-gutter);
		max-width: 76rem;
		margin-inline: auto;
	}
	.an-panel {
		position: relative;
		max-width: 34rem;
		margin-inline: auto;
		padding: clamp(1.5rem, 5vw, 2.25rem);
		background: var(--an-surface);
		border: 1px solid rgb(15 92 77 / 0.55);
		box-shadow:
			inset 0 0 0 5px var(--an-surface),
			inset 0 0 0 6px rgb(181 87 58 / 0.4),
			0 20px 40px -28px rgb(30 46 42 / 0.45);
	}
	.an-panel-note {
		text-align: center;
		color: var(--an-muted);
	}
	.an-panel > .an-button {
		display: flex;
		margin: 1rem auto 0;
	}
	.an-panel-empty {
		display: grid;
		justify-items: center;
		gap: 1rem;
		text-align: center;
		padding-block: 0.75rem;
	}
	.an-panel-empty svg {
		width: 4.25rem;
		height: 4.25rem;
	}
	.an-panel-empty p {
		max-width: 20rem;
		font-size: 1.08rem;
		color: var(--an-text);
	}
	.an-form {
		display: grid;
		gap: 1.35rem;
	}
	.an-field {
		display: grid;
		gap: 0.4rem;
	}
	.an-field label,
	.an-choices legend {
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-field-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
	}
	.an-counter {
		font-size: 0.8rem;
		color: var(--an-muted);
		font-variant-numeric: tabular-nums;
	}
	.an-field input,
	.an-field textarea {
		width: 100%;
		padding: 0.75rem 0.9rem;
		border: 1px solid rgb(15 92 77 / 0.4);
		border-radius: 0.3rem;
		background: #fffdf8;
		color: var(--an-text);
		font: inherit;
		font-size: 1rem;
	}
	.an-field input[readonly] {
		background: var(--an-bg);
		font-family: var(--an-display);
		font-size: 1.1rem;
	}
	.an-field textarea {
		resize: vertical;
		min-height: 7rem;
	}
	.an-field input:focus-visible,
	.an-field textarea:focus-visible {
		outline: 2px solid var(--an-emerald);
		outline-offset: 1px;
		border-color: var(--an-emerald);
	}
	.an-choices {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.an-choices legend {
		padding: 0;
		margin-bottom: 0.5rem;
	}
	.an-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-height: 3.1rem;
		padding: 0.6rem 1rem;
		border: 1px solid rgb(15 92 77 / 0.35);
		border-radius: 0.3rem;
		background: #fffdf8;
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			border-color 0.25s ease,
			color 0.25s ease;
	}
	.an-choice input {
		position: absolute;
		opacity: 0;
		inset: 0;
		margin: 0;
		cursor: pointer;
	}
	.an-choice:has(input:focus-visible) {
		outline: 3px solid var(--an-saffron);
		outline-offset: 2px;
	}
	.an-choice-mark {
		flex: none;
		width: 1.25rem;
		height: 1.25rem;
		background: rgb(15 92 77 / 0.25);
		clip-path: polygon(
			50% 0%,
			64.6% 14.6%,
			85.4% 14.6%,
			85.4% 35.4%,
			100% 50%,
			85.4% 64.6%,
			85.4% 85.4%,
			64.6% 85.4%,
			50% 100%,
			35.4% 85.4%,
			14.6% 85.4%,
			14.6% 64.6%,
			0% 50%,
			14.6% 35.4%,
			14.6% 14.6%,
			35.4% 14.6%
		);
		transition:
			background-color 0.25s ease,
			transform 0.4s var(--an-ease);
	}
	.an-choice.chosen {
		background: var(--an-emerald);
		border-color: var(--an-emerald);
		color: var(--an-cream);
	}
	.an-choice.chosen .an-choice-mark {
		background: var(--an-saffron);
		transform: rotate(22.5deg);
	}
	.an-form > .an-button {
		justify-self: stretch;
	}
	.an-form-error {
		color: #9b2c1c;
		font-weight: 600;
	}
	.an-form-ok {
		color: var(--an-emerald);
		font-weight: 600;
	}
	.an-panel.is-list {
		padding: 0.5rem;
	}
	.an-wishes-list {
		display: grid;
		gap: 0.75rem;
		max-height: 27rem;
		overflow-y: auto;
		padding: clamp(0.75rem, 3vw, 1.25rem);
		overscroll-behavior: contain;
		scrollbar-width: thin;
		scrollbar-color: rgb(15 92 77 / 0.5) transparent;
	}
	.an-wishes-list:focus-visible {
		outline-offset: -3px;
	}
	.an-wish {
		position: relative;
		padding: 1rem 1.1rem 1.05rem 1.1rem;
		background: #fffdf8;
		border: 1px solid rgb(15 92 77 / 0.18);
		border-left: 3px solid var(--an-terracotta);
	}
	.an-wish:nth-child(even) {
		border-left-color: var(--an-emerald);
	}
	.an-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.25rem 0.75rem;
		margin-bottom: 0.3rem;
	}
	.an-wish h3 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: 1.15rem;
		color: var(--an-emerald);
		overflow-wrap: anywhere;
	}
	.an-wish-status {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--an-muted);
	}
	.an-wish-status.attending {
		color: var(--an-emerald);
	}
	.an-wish-status.not_attending {
		color: var(--an-brick);
	}
	.an-wish p {
		font-size: 0.98rem;
		overflow-wrap: anywhere;
	}
	.an-wishes .an-panel-note {
		padding: 0.5rem;
	}

	/* ——— gift ——— */
	.an-gift {
		padding: 0 var(--an-gutter) clamp(4rem, 10vw, 7rem);
	}
	.an-gift-intro {
		max-width: 32rem;
		margin: -1rem auto 2.25rem;
		text-align: center;
		color: var(--an-text);
		text-wrap: pretty;
	}
	.an-gift-grid {
		display: grid;
		gap: 1.5rem;
		grid-template-columns: minmax(0, 24rem);
		justify-content: center;
	}
	.an-gift-card {
		background: var(--an-surface);
		border: 1px solid rgb(15 92 77 / 0.5);
		box-shadow: 0 18px 36px -26px rgb(30 46 42 / 0.5);
	}
	.an-gift-body {
		display: grid;
		justify-items: center;
		gap: 0.35rem;
		padding: 1.6rem 1.25rem 1.75rem;
		text-align: center;
	}
	.an-gift-body h3 {
		font-size: 0.8rem;
		font-weight: 600;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--an-brick);
	}
	.an-gift-number {
		font-family: var(--an-display);
		font-size: clamp(1.5rem, 6vw, 1.9rem);
		letter-spacing: 0.1em;
		color: var(--an-emerald);
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.an-gift-owner {
		color: var(--an-muted);
	}
	.an-gift-body .an-button {
		margin-top: 0.75rem;
	}
	.an-gift-status {
		min-height: 1.7em;
		margin-top: 1.25rem;
		text-align: center;
		color: var(--an-emerald);
		font-weight: 600;
	}

	/* ——— closing ——— */
	.an-closing-inner {
		display: grid;
		justify-items: center;
		gap: clamp(2rem, 5vw, 2.75rem);
		width: min(100% - 2 * var(--an-gutter), 46rem);
		margin-inline: auto;
		padding-block: clamp(3.5rem, 9vw, 6rem) clamp(3rem, 7vw, 4.5rem);
		text-align: center;
	}
	.an-doa,
	.an-closing-thanks {
		display: grid;
		justify-items: center;
		gap: 0.8rem;
	}
	.an-closing .an-eyebrow {
		color: var(--an-saffron);
	}
	.an-doa-ar {
		font-family: var(--an-naskh);
		font-size: clamp(1.55rem, 5.4vw, 2.2rem);
		line-height: 2.15;
		color: #fff8e9;
		text-wrap: balance;
	}
	.an-doa-id {
		max-width: 34rem;
		color: rgb(246 234 211 / 0.9);
		font-size: 1.05rem;
		text-wrap: pretty;
	}
	.an-doa-source {
		font-family: var(--an-display);
		font-size: 0.82rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--an-saffron);
	}
	.an-closing-thanks h2 {
		font-family: var(--an-display);
		font-weight: 400;
		font-size: clamp(2.2rem, 8vw, 3.4rem);
		line-height: 1.1;
		color: var(--an-cream);
	}
	.an-closing-thanks > p:not([lang]) {
		max-width: 34rem;
		color: rgb(246 234 211 / 0.9);
		text-wrap: pretty;
	}
	.an-salam-ar.is-closing {
		margin-top: 0.75rem;
		color: var(--an-saffron);
	}
	.an-salam-latin.is-closing {
		color: rgb(246 234 211 / 0.82);
	}
	.an-closing-sign {
		margin-top: 1.25rem;
		font-style: normal;
	}
	.an-closing-names {
		font-family: var(--an-display);
		font-size: clamp(1.9rem, 7vw, 2.8rem);
		line-height: 1.2;
		color: var(--an-cream) !important;
		overflow-wrap: anywhere;
	}
	.an-closing-arcade {
		transform: scaleY(-1);
		opacity: 0.95;
	}

	/* ——— lightbox ——— */
	.an-lightbox {
		width: min(100vw - 1.5rem, 64rem);
		max-width: none;
		max-height: calc(100dvh - 1.5rem);
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--an-cream);
	}
	.an-lightbox::backdrop {
		background: rgb(6 36 31 / 0.92);
	}
	.an-lightbox-frame {
		display: grid;
		gap: 0.75rem;
		padding: clamp(0.75rem, 2vw, 1.25rem);
		background: var(--an-deep);
		border: 1px solid rgb(215 162 63 / 0.6);
		box-shadow:
			inset 0 0 0 5px var(--an-deep),
			inset 0 0 0 6px rgb(215 162 63 / 0.35);
	}
	.an-lightbox-bar,
	.an-lightbox-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}
	.an-lightbox-bar p {
		font-family: var(--an-display);
		letter-spacing: 0.14em;
	}
	.an-lightbox img {
		display: block;
		width: 100%;
		max-height: calc(100dvh - 10rem);
		object-fit: contain;
		background: rgb(0 0 0 / 0.2);
	}
	.an-lightbox-btn {
		min-height: 2.75rem;
		padding: 0.5rem 1.2rem;
		border: 1px solid rgb(215 162 63 / 0.7);
		border-radius: 1.4rem 1.4rem 0.3rem 0.3rem;
		background: transparent;
		color: var(--an-cream);
		font-family: var(--an-display);
		font-size: 0.85rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.an-lightbox-btn:hover {
		background: rgb(215 162 63 / 0.18);
	}

	/* ——— music ——— */
	.an-music {
		position: fixed;
		right: clamp(0.9rem, 3vw, 1.75rem);
		bottom: clamp(0.9rem, 3vw, 1.75rem);
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3.4rem;
		height: 3.4rem;
		border: 0;
		background: var(--an-emerald);
		color: var(--an-cream);
		cursor: pointer;
	}
	.an-music svg {
		width: 1.25rem;
		height: 1.25rem;
	}
	.an-music.is-playing {
		animation: an-spin 16s linear infinite;
	}
	.an-music.is-playing svg {
		animation: an-spin 16s linear infinite reverse;
	}
	@keyframes an-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ——— tablet ——— */
	@media (min-width: 700px) {
		.an-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
		}
		.an-person-arch {
			width: min(86%, 19.5rem);
		}
		.an-events-grid {
			grid-template-columns: repeat(2, minmax(0, 24rem));
		}
		.an-gift-grid {
			grid-template-columns: repeat(auto-fit, minmax(0, 22rem));
		}
		.an-story-body {
			--channel-x: 50%;
		}
		.an-story-item {
			width: 50%;
			padding-left: 0;
		}
		.an-story-item.is-left {
			padding-right: 3.5rem;
			text-align: right;
		}
		.an-story-item.is-left .an-story-card {
			justify-items: end;
		}
		.an-story-item.is-right {
			margin-left: 50%;
			padding-left: 3.5rem;
		}
		.an-story-item.is-left .an-story-basin {
			left: 100%;
		}
		.an-story-item.is-right .an-story-basin {
			left: 0;
		}
		.an-story-list {
			gap: 1rem;
		}
		.an-arcade-bay {
			flex-basis: calc(100% / var(--cols) - 1.4rem);
			max-width: 19rem;
		}
	}

	/* ——— desktop ——— */
	@media (min-width: 1000px) {
		.an-hero {
			--fig-w: 18.5rem;
		}
		.an-hero-grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			gap: clamp(3rem, 6vw, 6rem);
		}
		.an-hero-figure {
			grid-column: 1;
			grid-row: 1;
			align-self: end;
			justify-self: end;
			margin-right: clamp(0rem, 3vw, 3rem);
		}
		.an-hero-text {
			grid-column: 2;
			grid-row: 1;
			align-self: center;
			justify-items: start;
			text-align: left;
			padding-bottom: var(--pool-h);
		}
		.an-hero-names {
			justify-items: start;
		}
		.an-hero-names .an-rule {
			margin-inline: 0;
		}

		.an-guestbook {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			align-items: start;
		}
		.an-panel {
			max-width: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.andalusia-theme :global([data-reveal]),
		.andalusia-theme :global([data-reveal]:not(.is-in)) {
			opacity: 1;
			transform: none;
			transition: none;
		}
		.an-cover :global(.an-cover-cornice),
		.an-pool-ripples,
		.an-ripple,
		.an-music.is-playing,
		.an-music.is-playing svg {
			animation: none;
		}
		.an-cover.is-leaving,
		.an-cover.is-leaving :global(.an-cover-cornice),
		.an-channel-water {
			transition: none;
		}
	}
</style>
