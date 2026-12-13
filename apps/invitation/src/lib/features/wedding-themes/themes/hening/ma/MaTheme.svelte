<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import Enso from './Enso.svelte';
	import Hanko from './Hanko.svelte';
	import { BAMBOO, BOW, DASH, FIBRE, LEAF, MOUNTAINS, PEBBLES } from './brush.js';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	/** Length of the cover exit: the ink dissolves, then the two paper screens slide apart. */
	const OPEN_DELAY = 1300;

	const verticalDate = $derived(
		kit.calendar
			? `${kit.calendar.weekday}, ${kit.calendar.day} ${kit.calendar.monthYear}`
			: kit.eventDate.date
	);
	/** Longest name length, so long names step down a size instead of escaping the ensō. */
	const nameSize = $derived.by(() => {
		const longest = Math.max(kit.groom.length, kit.bride.length);
		return longest > 16 ? 'is-xlong' : longest > 9 ? 'is-long' : '';
	});
	/** First names only, for the slim vertical running head on desktop. */
	const shortCouple = $derived(`${kit.groom.split(' ')[0]} & ${kit.bride.split(' ')[0]}`);
	const numericDate = $derived.by(() => {
		if (!kit.targetDate) return '';
		const date = new Date(kit.targetDate.replace(' ', 'T'));
		if (Number.isNaN(date.getTime())) return '';
		const parts = new Intl.DateTimeFormat('id-ID', {
			timeZone: 'Asia/Jakarta',
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		}).formatToParts(date);
		const part = (type: string) => parts.find((item) => item.type === type)?.value ?? '';
		return `${part('day')} · ${part('month')} · ${part('year')}`;
	});
</script>

{#snippet dash(extra = '')}
	<svg class={['ma-dash', extra]} viewBox="0 0 60 14" aria-hidden="true" focusable="false">
		<g filter="url(#{uid}-rough)">
			<path d={DASH.body} fill="currentColor" mask="url(#{uid}-dash-dry)" />
		</g>
	</svg>
{/snippet}

{#snippet heading(id: string, title: string, index: string, lede = '')}
	<header class="ma-head" data-reveal>
		<p class="ma-head__meta" aria-hidden="true">
			<span class="ma-head__no">{index}</span>{@render dash()}
		</p>
		<h2 {id}>{title}</h2>
		{#if lede}<p class="ma-head__lede">{lede}</p>{/if}
	</header>
{/snippet}

{#snippet mountains(extra = '', fit = 'xMidYMax slice')}
	<svg
		class={['ma-mountains', extra]}
		viewBox="0 0 600 180"
		preserveAspectRatio={fit}
		aria-hidden="true"
		focusable="false"
	>
		<g filter="url(#{uid}-wash)">
			<path d={MOUNTAINS[0]} fill="url(#{uid}-far)" />
			<path d={MOUNTAINS[1]} fill="url(#{uid}-mid)" />
			<path d={MOUNTAINS[2]} fill="url(#{uid}-near)" />
		</g>
	</svg>
{/snippet}

{#snippet cord()}
	<span class="ma-cord" aria-hidden="true">
		<svg viewBox="0 0 100 40" preserveAspectRatio="none" focusable="false">
			<path d="M50 1L3 40M50 1L97 40" vector-effect="non-scaling-stroke" />
		</svg>
		<i class="ma-cord__nail"></i>
	</span>
{/snippet}

<main class="ma-theme" class:is-open={kit.opened} style:--ma-fibre={FIBRE}>
	<!-- Shared ink filters and gradients (ids are unique per instance). -->
	<svg class="ma-defs" aria-hidden="true" focusable="false">
		<defs>
			<filter id="{uid}-rough" x="-10%" y="-30%" width="120%" height="160%">
				<feTurbulence type="fractalNoise" baseFrequency="0.4" numOctaves="2" seed="3" result="n" />
				<feDisplacementMap in="SourceGraphic" in2="n" scale="1.4" />
			</filter>
			<filter id="{uid}-wash" x="-5%" y="-10%" width="110%" height="120%">
				<feTurbulence
					type="fractalNoise"
					baseFrequency="0.035"
					numOctaves="3"
					seed="6"
					result="n"
				/>
				<feDisplacementMap in="SourceGraphic" in2="n" scale="9" result="d" />
				<feGaussianBlur in="d" stdDeviation="1.6" />
			</filter>
			<mask id="{uid}-dash-dry" maskUnits="userSpaceOnUse" x="0" y="0" width="60" height="14">
				<rect width="60" height="14" fill="#fff" />
				<g fill="none" stroke="#000" stroke-linecap="round">
					{#each DASH.streaks as streak, index (index)}
						<path d={streak.d} stroke-width={streak.w} />
					{/each}
				</g>
			</mask>
			{#each PEBBLES as pebble, index (index)}
				<clipPath id="{uid}-pebble-{index}" clipPathUnits="objectBoundingBox">
					<path d={pebble} />
				</clipPath>
			{/each}
			<linearGradient id="{uid}-far" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0.3" stop-color="#2b2622" stop-opacity="0.13" />
				<stop offset="0.95" stop-color="#2b2622" stop-opacity="0" />
			</linearGradient>
			<linearGradient id="{uid}-mid" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0.45" stop-color="#2b2622" stop-opacity="0.2" />
				<stop offset="1" stop-color="#2b2622" stop-opacity="0" />
			</linearGradient>
			<linearGradient id="{uid}-near" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0.8" stop-color="#2b2622" stop-opacity="0.16" />
				<stop offset="1" stop-color="#2b2622" stop-opacity="0.02" />
			</linearGradient>
		</defs>
	</svg>

	{#if kit.coverVisible}
		<section class="ma-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
			<div class="ma-cover__panel ma-cover__panel--l" aria-hidden="true"></div>
			<div class="ma-cover__panel ma-cover__panel--r" aria-hidden="true"></div>
			<div class="ma-cover__stage">
				<span class="ma-mist ma-mist--cover-a" aria-hidden="true"></span>
				<span class="ma-mist ma-mist--cover-b" aria-hidden="true"></span>
				{@render mountains('ma-cover__mountains')}
				<p class="ma-cover__eyebrow">Undangan Pernikahan</p>
				{#if numericDate}<p class="ma-cover__numeric" aria-hidden="true">{numericDate}</p>{/if}

				<div class="ma-cover__enso">
					<div class="ma-cover__ink">
						<Enso draw="load" class="ma-cover__sharp" />
						<Enso soft class="ma-cover__soft" />
					</div>
					<h1 class={['ma-cover__names', nameSize]}>
						<span class="ma-cover__name">{kit.groom}</span>
						<span class="ma-cover__amp">&amp;</span>
						<span class="ma-cover__name">{kit.bride}</span>
					</h1>
					<div class="ma-cover__seal"><Hanko initials={kit.initials} /></div>
				</div>

				<p class="ma-cover__vertical">
					<span class="ma-cover__rule" aria-hidden="true"></span>
					<span class="ma-cover__date">{verticalDate}</span>
				</p>

				<div class="ma-cover__guest">
					<p class="ma-label">Kepada Bapak/Ibu/Saudara/i</p>
					{#if kit.recipient}<p class="ma-cover__recipient">{kit.recipient}</p>{/if}
					<p class="ma-cover__note">
						Dengan memohon rahmat dan rida-Nya, kami mengundang Anda untuk hadir di hari bahagia
						kami.
					</p>
					<button
						class="ma-open"
						type="button"
						onclick={() => kit.open({ delay: OPEN_DELAY })}
						disabled={kit.opening}
					>
						<span class="ma-open__ring" aria-hidden="true"></span>
						<span class="ma-open__text">Buka Undangan</span>
					</button>
				</div>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="ma-content" tabindex="-1" {@attach kit.reveal}>
			<p class="ma-rail" aria-hidden="true">
				<span>{shortCouple}</span><span class="ma-rail__line"></span><span>{numericDate}</span>
			</p>
			<div class="ma-leaf" aria-hidden="true">
				<span class="ma-leaf__sway">
					<svg viewBox="-8 -15 16 30" focusable="false">
						<path d={LEAF} />
						<path d="M0 -11V12" class="ma-leaf__vein" />
					</svg>
				</span>
			</div>

			<!-- Pembuka -->
			<section class="ma-hero" aria-label="Pembuka">
				<span class="ma-mist ma-mist--hero" aria-hidden="true"></span>
				<div class="ma-hero__watermark" aria-hidden="true"><Enso /></div>
				<div class="ma-hero__grid">
					<div class="ma-hero__text" data-reveal>
						<p class="ma-label">Pernikahan</p>
						<h2 class={['ma-hero__names', nameSize]}>
							<span>{kit.groom}</span>
							<span class="ma-hero__amp">&amp;</span>
							<span>{kit.bride}</span>
						</h2>
						<p class="ma-hero__when">
							<span>{kit.eventDate.date}</span>
							<span class="ma-hero__time">{kit.eventDate.time}</span>
						</p>
					</div>
					<figure class="ma-hero__frame" data-reveal>
						<div class="ma-swing">
							{@render cord()}
							<div class="ma-arch">
								{#if wedding.cover_url}
									<img src={wedding.cover_url} alt={kit.couple} width="1200" height="1600" />
								{:else}
									<div class="ma-arch__empty" aria-hidden="true">
										<Enso />
										<span>{kit.initials}</span>
									</div>
								{/if}
							</div>
						</div>
						<div class="ma-hero__seal"><Hanko initials={kit.initials} /></div>
					</figure>
					<p class="ma-hero__vertical" aria-hidden="true">
						<span>{verticalDate}</span>
					</p>
				</div>

				{#if wedding.quote}
					<div class="ma-quote" data-reveal>
						{@render dash('ma-quote__dash')}
						<blockquote>{wedding.quote}</blockquote>
						{@render mountains('ma-quote__mountains')}
					</div>
				{/if}
			</section>

			<!-- Mempelai -->
			<section class="ma-section ma-couple" aria-labelledby="{uid}-couple">
				<svg
					class="ma-branch"
					viewBox="0 0 220 150"
					aria-hidden="true"
					focusable="false"
					data-reveal
				>
					<g filter="url(#{uid}-rough)" fill="currentColor">
						{#each BAMBOO.stem as stem, index (index)}<path d={stem} />{/each}
						{#each BAMBOO.leaves as leaf, index (index)}
							<path d={leaf} class="ma-branch__leaf" />
						{/each}
					</g>
				</svg>
				{@render heading(`${uid}-couple`, 'Mempelai', '01', 'Dua langkah yang memilih satu arah.')}
				<div class="ma-couple__list">
					{#each kit.people as person, index (person.key)}
						<article class="ma-person ma-person--{person.key}" aria-label={person.role} data-reveal>
							<div class="ma-swing ma-swing--slow">
								{@render cord()}
								<div class="ma-scroll">
									<span class="ma-scroll__rod" aria-hidden="true"></span>
									<div class="ma-scroll__paper">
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
											<span class="ma-scroll__initial" aria-hidden="true"
												>{person.name.charAt(0)}</span
											>
										{/if}
									</div>
									<span class="ma-scroll__rod ma-scroll__rod--bottom" aria-hidden="true"></span>
								</div>
							</div>
							<div class="ma-person__text">
								<p class="ma-label">{person.role}</p>
								<h3>{person.name}</h3>
								{#if person.parents}
									<p class="ma-person__parents">
										<span>{person.relationship}</span><br />{person.parents}
									</p>
								{/if}
							</div>
						</article>
						{#if index === 0}<p class="ma-couple__amp" aria-hidden="true">&amp;</p>{/if}
					{/each}
				</div>
			</section>

			<!-- Waktu & Tempat -->
			<section class="ma-section ma-events" aria-labelledby="{uid}-events">
				<span class="ma-mist ma-mist--events" aria-hidden="true"></span>
				<div class="ma-events__intro">
					{@render heading(
						`${uid}-events`,
						'Waktu & Tempat',
						'02',
						'Satu hari yang kami nantikan.'
					)}
					{#if kit.targetDate}
						<div class="ma-count" role="timer" aria-label="Hitung mundur hari bahagia" data-reveal>
							{#each kit.countdownItems as item (item.label)}
								<div class="ma-count__cell">
									<strong>{pad(item.value)}</strong><span>{item.label}</span>
								</div>
							{/each}
						</div>
					{/if}
				</div>
				<div class="ma-events__list">
					{#each kit.events as event (event.key)}
						<article class="ma-fold" data-reveal>
							<div class="ma-fold__top">
								<div>
									<p class="ma-label">{event.key === 'akad' ? 'Pagi' : 'Siang'}</p>
									<h3>{event.label}</h3>
								</div>
								{#if event.calendar}
									<p class="ma-fold__cal">
										<span class="ma-fold__day">{event.calendar.day}</span>
										<span class="ma-fold__month"
											>{event.calendar.weekday} · {event.calendar.monthYear}</span
										>
									</p>
								{/if}
							</div>
							<div class="ma-fold__bottom">
								<p class="ma-fold__date">{event.date.date}</p>
								<p class="ma-fold__time">{event.date.time}</p>
								{#if event.address}<p class="ma-fold__address">{event.address}</p>{/if}
								{#if event.maps}
									<a class="ma-link" href={event.maps} target="_blank" rel="noopener noreferrer"
										>Buka Google Maps <span aria-hidden="true">→</span></a
									>
								{/if}
							</div>
						</article>
					{/each}
				</div>
			</section>

			<!-- Kisah Kami -->
			{#if wedding.stories.length}
				<section class="ma-section ma-story" aria-labelledby="{uid}-story">
					{@render heading(
						`${uid}-story`,
						'Kisah Kami',
						'03',
						'Perjalanan kecil yang membawa kami ke sini.'
					)}
					<div class="ma-story__scroll" data-reveal>
						{@render cord()}
						<span class="ma-scroll__rod" aria-hidden="true"></span>
						<ol class="ma-story__list">
							{#each wedding.stories as story (story.id)}
								<li class="ma-story__item" data-reveal>
									<span class="ma-story__knot" aria-hidden="true"></span>
									{#if story.date}<p class="ma-story__date">{formatStoryDate(story.date)}</p>{/if}
									<div class="ma-story__body" class:has-image={!!story.image_url}>
										{#if story.image_url}
											<img
												src={story.image_url}
												alt=""
												loading="lazy"
												decoding="async"
												width="640"
												height="480"
											/>
										{/if}
										<div>
											<h3>{story.title}</h3>
											<p>{story.content}</p>
										</div>
									</div>
								</li>
							{/each}
						</ol>
						<span class="ma-scroll__rod ma-scroll__rod--bottom" aria-hidden="true"></span>
					</div>
				</section>
			{/if}

			<!-- Galeri -->
			{#if wedding.gallery.length}
				<section class="ma-section ma-gallery" aria-labelledby="{uid}-gallery">
					{@render heading(
						`${uid}-gallery`,
						'Galeri',
						'04',
						'Potongan waktu yang ingin kami simpan.'
					)}
					<div class="ma-garden">
						{#each wedding.gallery as photo, index (index)}
							<button
								class="ma-stone"
								type="button"
								data-reveal
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<svg
									class="ma-stone__rings"
									viewBox="0 0 1 1"
									preserveAspectRatio="none"
									aria-hidden="true"
									focusable="false"
								>
									<path
										class="ma-stone__ring is-outer"
										d={PEBBLES[index % PEBBLES.length]}
										vector-effect="non-scaling-stroke"
									/>
									<path
										class="ma-stone__ring is-mid"
										d={PEBBLES[index % PEBBLES.length]}
										vector-effect="non-scaling-stroke"
									/>
									<path
										class="ma-stone__ring is-inner"
										d={PEBBLES[index % PEBBLES.length]}
										vector-effect="non-scaling-stroke"
									/>
								</svg>
								<span class="ma-stone__body">
									<span
										class="ma-stone__rock"
										style:clip-path="url(#{uid}-pebble-{index % PEBBLES.length})"
									>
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
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<div class="ma-duo">
				<!-- Konfirmasi Kehadiran -->
				<section class="ma-section ma-rsvp" aria-labelledby="{uid}-rsvp">
					{@render heading(`${uid}-rsvp`, 'Konfirmasi Kehadiran', '05', 'Kabarkan kehadiran Anda.')}
					<div class="ma-rsvp__body" data-reveal>
						{#if rsvp.loading}
							<p class="ma-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<div class="ma-note">
								<div class="ma-note__seal" aria-hidden="true">
									<Hanko initials={kit.initials} />
								</div>
								<p class="ma-note__text">
									Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
								</p>
								<p class="ma-note__hint">
									Tautan tersebut dikirimkan langsung oleh kedua mempelai kepada setiap tamu.
								</p>
							</div>
						{:else if !rsvp.guest}
							<div class="ma-note">
								<p class="ma-note__text" role="alert">{rsvp.errorMessage}</p>
								<button class="ma-button" type="button" onclick={rsvp.loadGuest}>Coba lagi</button>
							</div>
						{:else}
							<form class="ma-form" onsubmit={rsvp.submit}>
								<div class="ma-field">
									<label for="{uid}-guest-name">Nama tamu</label>
									<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="ma-choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="ma-choice" class:chosen={rsvp.attendance === 'attending'}>
										<input
											type="radio"
											name="{uid}-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/>
										<span class="ma-choice__mark" aria-hidden="true"></span>
										<span>Ya, saya hadir</span>
									</label>
									<label class="ma-choice" class:chosen={rsvp.attendance === 'not_attending'}>
										<input
											type="radio"
											name="{uid}-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/>
										<span class="ma-choice__mark" aria-hidden="true"></span>
										<span>Maaf, tidak bisa hadir</span>
									</label>
								</fieldset>
								<div class="ma-field">
									<div class="ma-field__row">
										<label for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="ma-field__count">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button class="ma-button" type="submit" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="ma-form__msg is-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="ma-form__msg" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<!-- Ucapan & Doa -->
				<section class="ma-section ma-wishes" aria-labelledby="{uid}-wishes">
					{@render heading(
						`${uid}-wishes`,
						'Ucapan & Doa',
						'06',
						'Untaian doa dari sahabat dan keluarga.'
					)}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="ma-wishes__list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						data-reveal
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="ma-wish">
								<div class="ma-wish__head">
									<h3>{wish.name}</h3>
									<span class="ma-wish__status" class:is-yes={wish.rsvp_status === 'attending'}
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</div>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="ma-wishes__state" role="status">
								Memuat ucapan...
							</p>{/if}
						{#if rsvp.messagesError}
							<p class="ma-wishes__state" role="alert">{rsvp.messagesError}</p>
							<button class="ma-button is-quiet" type="button" onclick={rsvp.retryMessages}
								>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}
							<p class="ma-wishes__state">Belum ada ucapan.</p>
						{/if}
					</div>
				</section>
			</div>

			<!-- Tanda Kasih -->
			{#if kit.showGifts}
				<section class="ma-section ma-gifts" aria-labelledby="{uid}-gift">
					{@render heading(`${uid}-gift`, 'Tanda Kasih', '07')}
					<p class="ma-gifts__intro" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="ma-gifts__list">
						{#each kit.gifts as gift, index (index)}
							<article class="ma-envelope" data-reveal>
								<div class="ma-envelope__cord" aria-hidden="true">
									<svg viewBox="0 0 64 32" focusable="false">
										<path d={BOW} />
										<path d={BOW} class="is-second" transform="translate(0 1.8)" />
									</svg>
								</div>
								<h3>{gift.provider || gift.name}</h3>
								<p class="ma-envelope__number">{gift.number}</p>
								<p class="ma-envelope__owner">{gift.owner || gift.name}</p>
								<button
									class="ma-button is-quiet"
									type="button"
									onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
								>
							</article>
						{/each}
					</div>
					<p class="ma-gifts__status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- Terima Kasih -->
			<footer class="ma-closing" aria-labelledby="{uid}-closing" data-reveal>
				<div class="ma-closing__mark">
					<Enso draw="reveal" />
					<div class="ma-closing__seal"><Hanko initials={kit.initials} /></div>
				</div>
				<h2 id="{uid}-closing">Terima Kasih</h2>
				<p class="ma-closing__text">
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="ma-closing__couple">{kit.couple}</p>
				{#if numericDate}<p class="ma-closing__date">{numericDate}</p>{/if}
				{@render mountains('ma-closing__mountains', 'none')}
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="ma-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="ma-lightbox__bar">
				<p class="ma-lightbox__count">
					{pad(kit.galleryIndex + 1)} <span>/ {pad(wedding.gallery.length)}</span>
				</p>
				<button class="ma-lightbox__btn" type="button" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<div class="ma-lightbox__stage">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="ma-lightbox__nav">
					<button class="ma-lightbox__btn" type="button" onclick={kit.previousPhoto}
						><span aria-hidden="true">←</span> Sebelumnya</button
					>
					<button class="ma-lightbox__btn" type="button" onclick={kit.nextPhoto}
						>Berikutnya <span aria-hidden="true">→</span></button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}
			<button
				class="ma-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<span class="ma-music__bars" aria-hidden="true"><i></i><i></i><i></i></span>
			</button>
		{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Ma Shippori Mincho';
		src: url('/fonts/hening/ma-shippori-mincho-b1-400.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Ma Zen Kaku Gothic';
		src: url('/fonts/hening/ma-zen-kaku-gothic-new-400.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	/* ───────────── Root ───────────── */
	.ma-theme {
		--paper: #efe8dc;
		--sheet: #f7f2ea;
		--ink: #2b2622;
		--ink-2: #5a5148;
		--clay: #9c5b3c;
		--clay-deep: #84492d;
		--stone: #c9bba5;
		--hair: rgba(43, 38, 34, 0.16);
		--serif: 'Ma Shippori Mincho', 'Shippori Mincho B1', 'Hiragino Mincho ProN', Georgia, serif;
		--sans: 'Ma Zen Kaku Gothic', 'Zen Kaku Gothic New', 'Hiragino Sans', system-ui, sans-serif;
		--pad: clamp(24px, 6.4vw, 112px);
		--slow: cubic-bezier(0.22, 0.61, 0.2, 1);
		--ma-seal: #9c5b3c;
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		background-color: var(--paper);
		background-image: var(--ma-fibre);
		background-size: 320px 320px;
		color: var(--ink);
		font-family: var(--sans);
		font-weight: 400;
		font-size: 1rem;
		line-height: 1.85;
		letter-spacing: 0.01em;
		-webkit-font-smoothing: antialiased;
		overflow-x: clip;
		transition: background-color 1.1s ease;
	}
	.ma-theme:not(.is-open) {
		background-color: #ddd1be;
	}
	.ma-theme,
	.ma-theme * {
		box-sizing: border-box;
	}
	.ma-theme :where(h1, h2, h3, p, ol, figure, blockquote) {
		margin: 0;
		padding: 0;
	}
	.ma-theme :where(img) {
		display: block;
		max-width: 100%;
	}
	.ma-open,
	.ma-stone,
	.ma-button,
	.ma-lightbox__btn,
	.ma-music {
		font: inherit;
		color: inherit;
	}
	.ma-theme :focus-visible {
		outline: 1.5px solid var(--clay);
		outline-offset: 5px;
	}
	.ma-defs {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
	}
	.ma-label {
		font-family: var(--sans);
		font-size: 0.6875rem;
		font-weight: 400;
		line-height: 1.6;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--ink-2);
	}

	/* Mist: slow ink-wash clouds */
	.ma-mist {
		position: absolute;
		pointer-events: none;
		border-radius: 50%;
		background: radial-gradient(
			closest-side,
			rgba(201, 187, 165, 0.55),
			rgba(201, 187, 165, 0.18) 55%,
			transparent
		);
		animation: ma-drift 34s ease-in-out infinite alternate;
	}
	@keyframes ma-drift {
		from {
			transform: translate3d(-6%, 0, 0) scale(1);
		}
		to {
			transform: translate3d(8%, -4%, 0) scale(1.12);
		}
	}

	/* ───────────── Cover ───────────── */
	.ma-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		overflow: hidden;
	}
	.ma-cover__panel {
		position: absolute;
		top: 0;
		bottom: 0;
		width: 50.5%;
		background-color: var(--sheet);
		background-image:
			var(--ma-fibre),
			radial-gradient(120% 80% at 50% 40%, rgba(255, 252, 246, 0.9), rgba(255, 252, 246, 0) 70%);
		background-size:
			320px 320px,
			100% 100%;
		transition:
			transform 700ms cubic-bezier(0.7, 0, 0.24, 1) 600ms,
			box-shadow 300ms ease 450ms;
	}
	/* The shōji lattice (kumiko) and frame stile only surface as the screens begin to move. */
	.ma-cover__panel::after {
		content: '';
		position: absolute;
		inset: 0;
		background:
			repeating-linear-gradient(
				90deg,
				transparent 0 calc(25% - 1px),
				rgba(43, 38, 34, 0.09) calc(25% - 1px) 25%
			),
			repeating-linear-gradient(
				180deg,
				transparent 0 calc(16.66% - 1px),
				rgba(43, 38, 34, 0.09) calc(16.66% - 1px) 16.66%
			);
		opacity: 0;
		transition: opacity 360ms ease 260ms;
	}
	.ma-cover__panel--l::after {
		border-right: 5px solid #cfc1aa;
	}
	.ma-cover__panel--r::after {
		border-left: 5px solid #cfc1aa;
	}
	.is-leaving .ma-cover__panel::after {
		opacity: 1;
	}
	.ma-cover__panel--l {
		left: 0;
		background-position:
			0 0,
			0 0;
		background-size:
			320px 320px,
			200% 100%;
	}
	.ma-cover__panel--r {
		right: 0;
		background-position:
			-49.5vw 0,
			100% 0;
		background-size:
			320px 320px,
			200% 100%;
	}
	.is-leaving .ma-cover__panel--l {
		transform: translate3d(-101%, 0, 0);
		box-shadow:
			inset -1px 0 0 rgba(43, 38, 34, 0.18),
			18px 0 40px rgba(43, 38, 34, 0.12);
	}
	.is-leaving .ma-cover__panel--r {
		transform: translate3d(101%, 0, 0);
		box-shadow:
			inset 1px 0 0 rgba(43, 38, 34, 0.18),
			-18px 0 40px rgba(43, 38, 34, 0.12);
	}
	.ma-cover__stage {
		--enso: min(84vw, 50svh, 440px);
		position: absolute;
		inset: 0;
		transition: opacity 280ms ease;
	}
	.ma-cover__stage > :not(.ma-cover__enso) {
		transition: opacity 380ms ease;
	}
	.is-leaving .ma-cover__stage > :not(.ma-cover__enso) {
		opacity: 0;
	}
	.is-leaving .ma-cover__stage {
		opacity: 0;
		transition-delay: 640ms;
	}
	.ma-mist--cover-a {
		width: 120vw;
		height: 60vw;
		left: -40vw;
		top: 52%;
	}
	.ma-mist--cover-b {
		width: 90vw;
		height: 50vw;
		right: -30vw;
		top: 6%;
		animation-duration: 42s;
		animation-direction: alternate-reverse;
	}
	.ma-mountains {
		mask-image: linear-gradient(90deg, transparent, #000 18%, #000 82%, transparent);
	}
	.ma-cover__mountains {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 100%;
		height: 18svh;
		opacity: 0.8;
		animation: ma-fade 2.4s 0.6s ease backwards;
	}
	.ma-cover__eyebrow {
		position: absolute;
		top: max(28px, env(safe-area-inset-top));
		left: var(--pad);
		font-size: 0.6875rem;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--ink-2);
		animation: ma-fade 1.2s 0.2s ease backwards;
	}
	.ma-cover__numeric {
		display: none;
	}
	.ma-cover__enso {
		position: absolute;
		top: 11svh;
		left: calc(var(--pad) - 10px);
		width: var(--enso);
		aspect-ratio: 1;
		display: grid;
		place-items: center;
	}
	.ma-cover__ink {
		position: absolute;
		inset: 0;
		color: var(--ink);
	}
	.ma-cover__ink :global(.ma-enso) {
		position: absolute;
		inset: 0;
		transition:
			opacity 560ms ease,
			transform 900ms cubic-bezier(0.2, 0.7, 0.2, 1);
	}
	.ma-cover__ink :global(.ma-cover__soft) {
		opacity: 0;
		color: #6b6157;
	}
	.is-leaving .ma-cover__ink :global(.ma-cover__sharp) {
		opacity: 0;
		transform: scale(1.1) rotate(-4deg);
	}
	.is-leaving .ma-cover__ink :global(.ma-cover__soft) {
		animation: ma-bleed 900ms cubic-bezier(0.2, 0.7, 0.2, 1) forwards;
	}
	@keyframes ma-bleed {
		0% {
			opacity: 0;
			transform: scale(1);
		}
		30% {
			opacity: 0.5;
		}
		100% {
			opacity: 0;
			transform: scale(1.45) rotate(-8deg);
		}
	}
	.ma-cover__names {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.1em;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.9rem, 8.4vw, 2.5rem);
		line-height: 1.12;
		letter-spacing: 0.04em;
		text-align: center;
		max-width: 64%;
		transition:
			opacity 450ms ease,
			transform 900ms var(--slow);
	}
	.ma-cover__name {
		display: block;
		overflow-wrap: anywhere;
		animation: ma-rise 1.4s 1.2s var(--slow) backwards;
	}
	.ma-cover__name:last-child {
		animation-delay: 1.45s;
	}
	.ma-cover__amp {
		font-size: 0.5em;
		color: var(--clay);
		letter-spacing: 0;
		animation: ma-fade 1.2s 1.35s ease backwards;
	}
	.is-leaving .ma-cover__names {
		opacity: 0;
		transform: translateY(-8px);
	}
	.ma-cover__seal {
		position: absolute;
		right: 2%;
		bottom: 7%;
		width: clamp(44px, 12vw, 58px);
		transform: rotate(-4deg);
		animation: ma-stamp 520ms 2.15s cubic-bezier(0.3, 0.9, 0.4, 1) backwards;
		transition: opacity 400ms ease;
		filter: drop-shadow(0 1px 0 rgba(43, 38, 34, 0.08));
	}
	.is-leaving .ma-cover__seal {
		opacity: 0;
	}
	@keyframes ma-stamp {
		0% {
			opacity: 0;
			transform: scale(1.35) rotate(-10deg);
		}
		60% {
			opacity: 1;
			transform: scale(0.96) rotate(-4deg);
		}
		100% {
			opacity: 1;
			transform: scale(1) rotate(-4deg);
		}
	}
	.ma-cover__vertical {
		position: absolute;
		top: calc(11svh + 10px);
		right: calc(var(--pad) - 8px);
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 14px;
		writing-mode: vertical-rl;
		font-family: var(--serif);
		font-size: 0.8125rem;
		letter-spacing: 0.26em;
		color: var(--ink);
	}
	.ma-cover__rule {
		display: block;
		inline-size: 56px;
		block-size: 1px;
		background: var(--ink);
		opacity: 0.5;
		transform-origin: top;
		animation: ma-grow-y 1.2s 0.7s var(--slow) backwards;
	}
	.ma-cover__date {
		animation: ma-fade 1.4s 1.1s ease backwards;
	}
	.ma-cover__guest {
		position: absolute;
		left: var(--pad);
		right: var(--pad);
		bottom: max(30px, env(safe-area-inset-bottom));
		display: grid;
		justify-items: start;
		gap: 6px;
		animation: ma-rise 1.2s 2.2s var(--slow) backwards;
	}
	.ma-cover__recipient {
		font-family: var(--serif);
		font-size: 1.45rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.ma-cover__note {
		max-width: 30ch;
		margin-bottom: 18px;
		font-family: var(--serif);
		font-size: 0.9375rem;
		line-height: 1.85;
		color: var(--ink-2);
		order: -1;
	}
	.ma-open {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 14px;
		margin-top: 18px;
		padding: 10px 26px 10px 10px;
		border: 1px solid rgba(43, 38, 34, 0.5);
		border-radius: 999px;
		background: rgba(247, 242, 234, 0.6);
		font-size: 0.75rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 500ms ease,
			color 500ms ease,
			border-color 500ms ease;
	}
	.ma-open__ring {
		position: relative;
		width: 30px;
		height: 30px;
		border-radius: 50%;
		background: var(--clay);
		transition: transform 600ms var(--slow);
	}
	.ma-open__ring::after {
		content: '';
		position: absolute;
		inset: 9px;
		border-radius: 50%;
		border: 1px solid #f4ece0;
	}
	.ma-open:hover {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--sheet);
	}
	.ma-open:hover .ma-open__ring {
		transform: scale(0.8);
	}
	.ma-open:disabled {
		cursor: default;
	}

	@keyframes ma-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes ma-rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}
	@keyframes ma-grow-y {
		from {
			transform: scaleY(0);
		}
	}

	/* ───────────── Content shell ───────────── */
	.ma-content {
		position: relative;
		outline: none;
	}
	.ma-content [data-reveal] {
		transition:
			opacity 1.3s var(--slow),
			transform 1.5s var(--slow);
	}
	.ma-content [data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translateY(22px);
	}
	.ma-section {
		position: relative;
		padding: clamp(96px, 16vw, 200px) var(--pad) 0;
		max-width: 1440px;
		margin: 0 auto;
	}
	.ma-head {
		position: relative;
		display: grid;
		gap: 18px;
		margin-bottom: clamp(48px, 9vw, 96px);
	}
	.ma-head__meta {
		display: flex;
		align-items: center;
		gap: 14px;
		color: var(--ink);
	}
	.ma-head__no {
		font-family: var(--serif);
		font-size: 0.8125rem;
		letter-spacing: 0.12em;
		color: var(--clay-deep);
	}
	.ma-dash {
		display: block;
		width: 60px;
		height: 14px;
		overflow: visible;
		clip-path: inset(0 0 0 0);
		transition: clip-path 1.2s 0.25s cubic-bezier(0.6, 0, 0.3, 1);
	}
	.ma-head:not(.is-in) .ma-dash {
		clip-path: inset(0 100% 0 0);
	}
	.ma-head h2 {
		font-family: var(--serif);
		font-weight: 400;
		font-size: 0.9375rem;
		letter-spacing: 0.36em;
		text-transform: uppercase;
		line-height: 1.6;
	}
	.ma-head__lede {
		font-family: var(--serif);
		font-size: clamp(1.75rem, 6.6vw, 3rem);
		line-height: 1.32;
		letter-spacing: 0.01em;
		max-width: 15ch;
		text-wrap: balance;
	}

	/* Hanging cord + nail */
	.ma-cord {
		position: absolute;
		top: 0;
		left: 14%;
		right: 14%;
		height: 48px;
		pointer-events: none;
	}
	.ma-cord svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.ma-cord path {
		fill: none;
		stroke: var(--ink);
		stroke-width: 0.8;
		opacity: 0.55;
	}
	.ma-cord__nail {
		position: absolute;
		top: -3px;
		left: 50%;
		width: 7px;
		height: 7px;
		margin-left: -3.5px;
		border-radius: 50%;
		background: var(--ink);
		box-shadow: 0 1px 2px rgba(43, 38, 34, 0.3);
	}
	.ma-swing {
		position: relative;
		padding-top: 46px;
		transform-origin: 50% 0;
		animation: ma-swing 9s ease-in-out infinite alternate;
	}
	.ma-swing--slow {
		animation-duration: 11s;
	}
	@keyframes ma-swing {
		from {
			transform: rotate(-0.7deg);
		}
		to {
			transform: rotate(0.7deg);
		}
	}

	/* Rail + falling leaf */
	.ma-rail {
		display: none;
	}
	.ma-leaf {
		position: fixed;
		top: -40px;
		left: 68%;
		z-index: 5;
		width: 16px;
		pointer-events: none;
		color: var(--clay);
		animation: ma-fall 24s linear 3s infinite backwards;
	}
	.ma-leaf__sway {
		display: block;
		animation: ma-sway 3.4s ease-in-out infinite alternate;
	}
	.ma-leaf svg {
		display: block;
		width: 16px;
		height: 30px;
		fill: currentColor;
		opacity: 0.55;
	}
	.ma-leaf__vein {
		fill: none;
		stroke: var(--paper);
		stroke-width: 0.8;
	}
	@keyframes ma-fall {
		0% {
			transform: translate3d(0, 0, 0);
			opacity: 0;
		}
		3% {
			opacity: 1;
		}
		40% {
			transform: translate3d(-22vw, 112vh, 0);
			opacity: 1;
		}
		40.1%,
		100% {
			transform: translate3d(-22vw, 112vh, 0);
			opacity: 0;
		}
	}
	@keyframes ma-sway {
		from {
			transform: translateX(-26px) rotate(-38deg);
		}
		to {
			transform: translateX(26px) rotate(34deg);
		}
	}

	/* ───────────── Hero ───────────── */
	.ma-hero {
		position: relative;
		padding: clamp(72px, 12vw, 120px) var(--pad) 0;
		max-width: 1440px;
		margin: 0 auto;
	}
	.ma-mist--hero {
		width: 130vw;
		height: 80vw;
		left: -30vw;
		top: 10%;
	}
	.ma-hero__watermark {
		position: absolute;
		top: 40px;
		right: -22vw;
		width: 92vw;
		color: var(--stone);
		opacity: 0.4;
		pointer-events: none;
	}
	.ma-hero__grid {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		column-gap: 18px;
	}
	.ma-hero__frame {
		grid-column: 1;
		grid-row: 1;
		position: relative;
		width: min(84%, 340px);
	}
	.ma-arch {
		padding: 10px;
		border-radius: 999px 999px 8px 8px;
		background-color: var(--sheet);
		box-shadow:
			0 0 0 1px rgba(43, 38, 34, 0.07),
			0 28px 50px -30px rgba(43, 38, 34, 0.45);
	}
	.ma-arch img,
	.ma-arch__empty {
		width: 100%;
		aspect-ratio: 3 / 4.1;
		object-fit: cover;
		border-radius: 999px 999px 3px 3px;
		filter: saturate(0.82) sepia(0.08);
	}
	.ma-arch__empty {
		position: relative;
		display: grid;
		place-items: center;
		background: var(--paper);
		color: var(--stone);
		filter: none;
	}
	.ma-arch__empty :global(.ma-enso) {
		position: absolute;
		width: 78%;
		height: auto;
	}
	.ma-arch__empty span {
		position: relative;
		font-family: var(--serif);
		font-size: 2.2rem;
		color: var(--ink);
		letter-spacing: 0.08em;
	}
	.ma-hero__seal {
		position: absolute;
		right: -14px;
		bottom: 26px;
		width: 50px;
		transform: rotate(5deg);
	}
	.ma-hero__vertical {
		grid-column: 2;
		grid-row: 1;
		align-self: start;
		margin-top: 76px;
		writing-mode: vertical-rl;
		font-family: var(--serif);
		font-size: 0.8125rem;
		letter-spacing: 0.26em;
		color: var(--ink-2);
	}
	.ma-hero__vertical::before {
		content: '';
		display: inline-block;
		inline-size: 40px;
		block-size: 1px;
		margin-block-end: 14px;
		background: var(--ink);
		opacity: 0.5;
		vertical-align: middle;
	}
	.ma-hero__text {
		grid-column: 1 / -1;
		grid-row: 2;
		margin-top: 44px;
		transition-delay: 0.25s;
	}
	.ma-hero__names {
		display: grid;
		margin-top: 14px;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(2.75rem, 13vw, 6.75rem);
		line-height: 1.02;
		letter-spacing: 0.01em;
	}
	.ma-hero__names span {
		overflow-wrap: anywhere;
	}
	.ma-hero__names span:last-child {
		padding-left: 1.1em;
	}
	.ma-hero__amp {
		font-size: 0.42em;
		line-height: 1.4;
		color: var(--clay);
		padding-left: 0.4em;
	}
	.ma-hero__when {
		display: grid;
		gap: 2px;
		margin-top: 26px;
		font-size: 0.9375rem;
		color: var(--ink-2);
	}
	.ma-hero__time {
		font-family: var(--serif);
		color: var(--ink);
	}

	.ma-quote {
		position: relative;
		display: grid;
		justify-items: center;
		margin: clamp(110px, 18vw, 220px) auto 0;
		max-width: 40rem;
		text-align: center;
		color: var(--ink);
	}
	.ma-quote__dash {
		margin-bottom: 30px;
	}
	.ma-quote blockquote {
		font-family: var(--serif);
		font-size: clamp(1.06rem, 3.9vw, 1.375rem);
		line-height: 2.05;
		letter-spacing: 0.02em;
		text-wrap: pretty;
	}
	.ma-quote__mountains {
		display: block;
		width: min(100%, 460px);
		height: auto;
		aspect-ratio: 600 / 180;
		margin-top: 48px;
		opacity: 0.9;
	}

	/* ───────────── Couple ───────────── */
	.ma-branch {
		position: absolute;
		top: clamp(60px, 12vw, 150px);
		right: calc(var(--pad) - 18px);
		width: clamp(120px, 30vw, 230px);
		color: var(--ink);
		overflow: visible;
		transition-delay: 0.4s;
	}
	.ma-branch__leaf {
		opacity: 0.86;
	}
	.ma-branch__leaf:nth-child(3n + 1) {
		opacity: 0.62;
	}
	.ma-couple__list {
		display: grid;
		gap: 24px;
	}
	.ma-person {
		position: relative;
		display: grid;
		gap: 26px;
	}
	.ma-person .ma-swing {
		width: min(68%, 300px);
	}
	.ma-person--bride {
		justify-items: end;
		text-align: right;
	}
	.ma-person--bride .ma-swing {
		animation-delay: -4s;
	}
	.ma-scroll {
		position: relative;
		filter: drop-shadow(0 24px 22px rgba(43, 38, 34, 0.16));
	}
	.ma-scroll__rod {
		position: relative;
		z-index: 1;
		display: block;
		height: 7px;
		margin: 0 -6px;
		border-radius: 4px;
		background: linear-gradient(#4b423b, var(--ink));
	}
	.ma-scroll__rod--bottom {
		height: 11px;
		margin: 0 -14px;
		border-radius: 6px;
	}
	.ma-scroll__rod--bottom::before,
	.ma-scroll__rod--bottom::after {
		content: '';
		position: absolute;
		top: -2px;
		width: 10px;
		height: 15px;
		border-radius: 3px;
		background: var(--ink);
	}
	.ma-scroll__rod--bottom::before {
		left: -6px;
	}
	.ma-scroll__rod--bottom::after {
		right: -6px;
	}
	/* Kakejiku: silk mounting, the two fūtai strips hanging from the top rod, the artwork inset. */
	.ma-scroll__paper {
		position: relative;
		padding: 58px 18px 78px;
		background-color: #e2d7c5;
		background-image: var(--ma-fibre);
		background-size: 320px 320px;
	}
	.ma-scroll__paper::before,
	.ma-scroll__paper::after {
		content: '';
		position: absolute;
		top: 0;
		width: 9px;
		height: 50px;
		background: #d3c5ae;
		box-shadow:
			inset 0 -3px 0 rgba(43, 38, 34, 0.5),
			0 1px 2px rgba(43, 38, 34, 0.12);
	}
	.ma-scroll__paper::before {
		left: 30%;
	}
	.ma-scroll__paper::after {
		right: 30%;
	}
	.ma-scroll__paper img,
	.ma-scroll__initial {
		display: block;
		width: 100%;
		aspect-ratio: 3 / 4.2;
		object-fit: cover;
		border: 6px solid var(--sheet);
		box-shadow: 0 0 0 1px rgba(43, 38, 34, 0.08);
		filter: saturate(0.8) sepia(0.08);
	}
	.ma-scroll__initial {
		display: grid;
		place-items: center;
		background: var(--paper);
		font-family: var(--serif);
		font-size: clamp(4rem, 20vw, 7rem);
		color: var(--clay);
		filter: none;
	}
	.ma-person h3 {
		margin-top: 8px;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(2rem, 8vw, 2.75rem);
		line-height: 1.15;
		overflow-wrap: anywhere;
	}
	.ma-person__parents {
		margin-top: 14px;
		font-size: 0.9375rem;
		line-height: 1.75;
		color: var(--ink-2);
	}
	.ma-person__parents span {
		font-size: 0.8125rem;
		letter-spacing: 0.06em;
	}
	.ma-couple__amp {
		justify-self: center;
		font-family: var(--serif);
		font-size: 3.25rem;
		line-height: 1;
		color: var(--clay);
		opacity: 0.85;
	}

	/* ───────────── Events ───────────── */
	.ma-mist--events {
		width: 110vw;
		height: 70vw;
		right: -40vw;
		top: 30%;
		animation-direction: alternate-reverse;
	}
	.ma-count {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin: -24px 0 56px;
		border-top: 1px solid var(--hair);
		border-bottom: 1px solid var(--hair);
	}
	.ma-count__cell {
		display: grid;
		justify-items: center;
		gap: 2px;
		padding: 18px 4px 16px;
	}
	.ma-count__cell + .ma-count__cell {
		border-left: 1px solid var(--hair);
	}
	.ma-count strong {
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.75rem, 7.6vw, 2.5rem);
		line-height: 1.1;
		font-variant-numeric: tabular-nums;
	}
	.ma-count span {
		font-size: 0.625rem;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.ma-events__list {
		display: grid;
		align-items: start;
		gap: 36px;
	}
	.ma-fold {
		position: relative;
		background-color: var(--sheet);
		box-shadow:
			0 0 0 1px rgba(43, 38, 34, 0.05),
			0 40px 50px -40px rgba(43, 38, 34, 0.5);
	}
	.ma-fold::after {
		content: '';
		position: absolute;
		top: 0;
		right: 0;
		width: 34px;
		height: 34px;
		background: linear-gradient(225deg, var(--paper) 50%, #e3d9ca 50%, #ece4d7 100%);
		box-shadow: -3px 3px 6px rgba(43, 38, 34, 0.08);
	}
	.ma-fold__top {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: end;
		gap: 18px;
		padding: 34px 26px 26px;
		border-bottom: 1px solid rgba(255, 255, 255, 0.9);
	}
	.ma-fold h3 {
		margin-top: 6px;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.75rem, 7vw, 2.25rem);
		line-height: 1.15;
	}
	.ma-fold__cal {
		display: flex;
		align-items: flex-end;
		gap: 10px;
	}
	.ma-fold__day {
		font-family: var(--serif);
		font-size: 3.5rem;
		line-height: 0.82;
		color: var(--clay);
	}
	.ma-fold__month {
		writing-mode: vertical-rl;
		transform: rotate(180deg);
		font-size: 0.625rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.ma-fold__bottom {
		display: grid;
		gap: 4px;
		padding: 24px 26px 30px;
		background: linear-gradient(rgba(43, 38, 34, 0.07), rgba(43, 38, 34, 0) 28px);
	}
	.ma-fold__date {
		font-size: 0.9375rem;
	}
	.ma-fold__time {
		font-family: var(--serif);
		font-size: 1.25rem;
	}
	.ma-fold__address {
		margin-top: 12px;
		font-size: 0.9375rem;
		line-height: 1.7;
		color: var(--ink-2);
	}
	.ma-link {
		justify-self: start;
		margin-top: 16px;
		padding-bottom: 3px;
		border-bottom: 1px solid currentColor;
		color: var(--clay-deep);
		font-size: 0.75rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		text-decoration: none;
		transition: color 400ms ease;
	}
	.ma-link span {
		display: inline-block;
		transition: transform 500ms var(--slow);
	}
	.ma-link:hover {
		color: var(--ink);
	}
	.ma-link:hover span {
		transform: translateX(4px);
	}

	/* ───────────── Story: a hanging scroll ───────────── */
	.ma-story__scroll {
		position: relative;
		max-width: 780px;
		margin: 0 auto;
		padding-top: 46px;
		filter: drop-shadow(0 30px 30px rgba(43, 38, 34, 0.12));
	}
	.ma-story__scroll .ma-cord {
		left: 30%;
		right: 30%;
	}
	.ma-story__list {
		position: relative;
		list-style: none;
		display: grid;
		gap: 64px;
		padding: 56px 22px 64px 64px;
		background-color: var(--sheet);
	}
	.ma-story__list::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: 38px;
		width: 1px;
		background: linear-gradient(
			transparent,
			rgba(43, 38, 34, 0.32) 6%,
			rgba(43, 38, 34, 0.32) 94%,
			transparent
		);
	}
	.ma-story__item {
		position: relative;
		display: grid;
		gap: 14px;
	}
	.ma-story__knot {
		position: absolute;
		top: 8px;
		left: -31px;
		width: 11px;
		height: 11px;
		border-radius: 50%;
		background: var(--clay);
		box-shadow: 0 0 0 5px var(--sheet);
		transition: transform 900ms 300ms cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.ma-story__item:not(.is-in) .ma-story__knot {
		transform: scale(0);
	}
	.ma-story__date {
		font-size: 0.6875rem;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--clay-deep);
	}
	.ma-story__body {
		display: grid;
		gap: 20px;
	}
	.ma-story__body img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 3px;
		filter: saturate(0.8) sepia(0.08);
	}
	.ma-story__body h3 {
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.5rem, 6vw, 2rem);
		line-height: 1.25;
	}
	.ma-story__body p {
		margin-top: 10px;
		font-size: 0.96875rem;
		color: var(--ink-2);
	}

	/* ───────────── Gallery: karesansui ───────────── */
	.ma-gallery {
		overflow-x: clip;
	}
	.ma-garden {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		row-gap: 40px;
		padding: 34px 0 64px;
	}
	/* Raked gravel: fine parallel lines the stones interrupt with their own ripples. */
	.ma-garden::before {
		content: '';
		position: absolute;
		inset: 0 calc(var(--pad) * -1);
		background: repeating-linear-gradient(rgba(43, 38, 34, 0.085) 0 1px, transparent 1px 11px);
		mask-image:
			linear-gradient(transparent, #000 14%, #000 86%, transparent),
			linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
		mask-composite: intersect;
		pointer-events: none;
	}
	.ma-stone {
		position: relative;
		z-index: 1;
		flex: none;
		width: 54%;
		margin-left: 2%;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
	}
	.ma-stone__rings {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}
	.ma-stone__ring {
		fill: none;
		stroke: rgba(43, 38, 34, 0.2);
		stroke-width: 1;
		transform-box: view-box;
		transform-origin: 50% 50%;
		transition: transform 1.6s var(--slow);
	}
	.ma-stone__ring.is-outer {
		fill: var(--paper);
		stroke: rgba(43, 38, 34, 0.12);
		transform: scale(1.3);
	}
	.ma-stone__ring.is-mid {
		transform: scale(1.19);
		stroke: rgba(43, 38, 34, 0.15);
	}
	.ma-stone__ring.is-inner {
		transform: scale(1.085);
	}
	.ma-stone__body {
		display: block;
		filter: drop-shadow(0 18px 18px rgba(43, 38, 34, 0.2));
	}
	.ma-stone__rock {
		display: block;
		aspect-ratio: 4 / 5;
		background: var(--stone);
	}
	.ma-stone__rock img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: saturate(0.8) sepia(0.08);
		transition: transform 1.6s var(--slow);
	}
	.ma-stone:hover img {
		transform: scale(1.04);
	}
	.ma-stone:focus-visible {
		outline: none;
	}
	.ma-stone:focus-visible .ma-stone__ring:not(.is-outer) {
		stroke: var(--clay);
		stroke-width: 2;
	}
	.ma-stone:hover .is-outer {
		transform: scale(1.34);
	}
	.ma-stone:hover .is-mid {
		transform: scale(1.22);
	}
	.ma-stone:hover .is-inner {
		transform: scale(1.1);
	}
	.ma-stone:nth-child(4n + 2) {
		width: 32%;
		margin: 46% 2% 0 0;
	}
	.ma-stone:nth-child(4n + 2) .ma-stone__rock {
		aspect-ratio: 1;
	}
	.ma-stone:nth-child(4n + 3) {
		width: 40%;
		margin: 4% 0 0 10%;
	}
	.ma-stone:nth-child(4n + 3) .ma-stone__rock {
		aspect-ratio: 1 / 1.08;
	}
	.ma-stone:nth-child(4n + 4) {
		width: 36%;
		margin: 22% 4% 0 0;
	}
	.ma-stone:nth-child(4n + 4) .ma-stone__rock {
		aspect-ratio: 1.12;
	}

	/* ───────────── RSVP + wishes ───────────── */
	.ma-duo {
		max-width: 1440px;
		margin: 0 auto;
	}
	.ma-note {
		position: relative;
		display: grid;
		gap: 14px;
		padding: 40px 28px 34px;
		background-color: var(--sheet);
		box-shadow:
			0 0 0 1px rgba(43, 38, 34, 0.05),
			0 30px 44px -36px rgba(43, 38, 34, 0.5);
	}
	.ma-note__seal {
		position: absolute;
		top: -18px;
		right: 22px;
		width: 46px;
		transform: rotate(6deg);
	}
	.ma-note__text {
		font-family: var(--serif);
		font-size: clamp(1.25rem, 5vw, 1.5rem);
		line-height: 1.55;
		max-width: 22ch;
	}
	.ma-note__hint {
		font-size: 0.875rem;
		color: var(--ink-2);
		max-width: 34ch;
	}
	.ma-form {
		display: grid;
		gap: 30px;
	}
	.ma-field {
		display: grid;
		gap: 8px;
	}
	.ma-field label,
	.ma-choices legend {
		font-size: 0.6875rem;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.ma-field__row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.ma-field__count {
		font-size: 0.75rem;
		color: var(--ink-2);
		font-variant-numeric: tabular-nums;
	}
	.ma-field input,
	.ma-field textarea {
		width: 100%;
		padding: 10px 0;
		border: 0;
		border-bottom: 1px solid rgba(43, 38, 34, 0.35);
		border-radius: 0;
		background: transparent;
		color: var(--ink);
		font: inherit;
		font-family: var(--serif);
		font-size: 1.125rem;
		line-height: 1.7;
		resize: vertical;
		transition: border-color 400ms ease;
	}
	.ma-field textarea {
		padding: 12px 14px;
		border: 1px solid rgba(43, 38, 34, 0.25);
		background: rgba(247, 242, 234, 0.7);
		font-size: 1rem;
	}
	.ma-field input:focus-visible,
	.ma-field textarea:focus-visible {
		outline: none;
		border-color: var(--clay);
	}
	.ma-choices {
		display: grid;
		gap: 12px;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.ma-choices legend {
		margin-bottom: 12px;
		padding: 0;
	}
	.ma-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 16px;
		padding: 16px 18px;
		border: 1px solid rgba(43, 38, 34, 0.2);
		background: rgba(247, 242, 234, 0.6);
		font-family: var(--serif);
		font-size: 1.0625rem;
		cursor: pointer;
		transition:
			border-color 400ms ease,
			background-color 400ms ease;
	}
	.ma-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.ma-choice:has(input:focus-visible) {
		outline: 1.5px solid var(--clay);
		outline-offset: 4px;
	}
	.ma-choice__mark {
		position: relative;
		flex: none;
		width: 22px;
		height: 22px;
		border-radius: 50%;
		border: 1px solid rgba(43, 38, 34, 0.5);
	}
	.ma-choice__mark::after {
		content: '';
		position: absolute;
		inset: 4px;
		border-radius: 50%;
		background: var(--clay);
		transform: scale(0);
		transition: transform 500ms cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.ma-choice.chosen {
		border-color: var(--ink);
		background: var(--sheet);
	}
	.ma-choice.chosen .ma-choice__mark::after {
		transform: scale(1);
	}
	.ma-button {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		gap: 10px;
		padding: 14px 30px;
		border: 1px solid var(--ink);
		border-radius: 999px;
		background: var(--ink);
		color: var(--sheet);
		font-size: 0.75rem;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 400ms ease,
			color 400ms ease;
	}
	.ma-button:hover:not(:disabled) {
		background: var(--clay-deep);
		border-color: var(--clay-deep);
	}
	.ma-button.is-quiet {
		background: transparent;
		color: var(--ink);
	}
	.ma-button.is-quiet:hover:not(:disabled) {
		background: var(--ink);
		border-color: var(--ink);
		color: var(--sheet);
	}
	.ma-button:disabled {
		opacity: 0.55;
		cursor: progress;
	}
	.ma-form__msg {
		font-size: 0.9375rem;
		color: var(--ink-2);
	}
	.ma-form__msg.is-error {
		color: var(--clay-deep);
	}

	.ma-wishes__list {
		display: grid;
		gap: 0;
		max-height: 30rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding-right: 8px;
		border-top: 1px solid var(--hair);
		scrollbar-width: thin;
		scrollbar-color: var(--stone) transparent;
	}
	.ma-wish {
		display: grid;
		gap: 8px;
		padding: 24px 0;
		border-bottom: 1px solid var(--hair);
	}
	.ma-wish__head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 14px;
	}
	.ma-wish h3 {
		font-family: var(--serif);
		font-weight: 400;
		font-size: 1.1875rem;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	.ma-wish__status {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		font-size: 0.6875rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.ma-wish__status::before {
		content: '';
		width: 6px;
		height: 6px;
		border-radius: 50%;
		border: 1px solid currentColor;
	}
	.ma-wish__status.is-yes {
		color: var(--clay-deep);
	}
	.ma-wish__status.is-yes::before {
		background: currentColor;
	}
	.ma-wish p {
		font-size: 0.9375rem;
		line-height: 1.8;
		color: var(--ink-2);
		overflow-wrap: anywhere;
	}
	.ma-wishes__state {
		padding: 22px 0;
		font-family: var(--serif);
		color: var(--ink-2);
	}

	/* ───────────── Gifts: envelopes with a mizuhiki cord ───────────── */
	.ma-gifts .ma-head,
	.ma-gifts__intro {
		justify-items: center;
		text-align: center;
	}
	.ma-gifts .ma-head {
		margin-bottom: 28px;
	}
	.ma-gifts__intro {
		max-width: 32rem;
		margin: 0 auto 56px;
		font-family: var(--serif);
		font-size: 1.0625rem;
		line-height: 1.9;
	}
	.ma-gifts__list {
		display: grid;
		align-items: start;
		gap: 32px;
		justify-content: center;
		grid-template-columns: minmax(0, 340px);
	}
	.ma-envelope {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 8px;
		padding: 36px 26px 34px;
		text-align: center;
		background-color: var(--sheet);
		box-shadow:
			0 0 0 1px rgba(43, 38, 34, 0.05),
			0 36px 44px -36px rgba(43, 38, 34, 0.5);
	}
	.ma-envelope__cord {
		position: relative;
		display: grid;
		place-items: center;
		align-self: stretch;
		height: 40px;
		margin: 0 -26px 16px;
	}
	.ma-envelope__cord::before,
	.ma-envelope__cord::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 13px;
		height: 1.4px;
		background: var(--clay);
	}
	.ma-envelope__cord::after {
		top: 15.6px;
		height: 1px;
		background: var(--ink);
		opacity: 0.6;
	}
	.ma-envelope__cord svg {
		position: relative;
		width: 84px;
		height: 42px;
		margin-top: 2px;
		overflow: visible;
	}
	.ma-envelope__cord path {
		fill: none;
		stroke: var(--clay);
		stroke-width: 1.3;
		stroke-linecap: round;
	}
	.ma-envelope__cord .is-second {
		stroke: var(--ink);
		stroke-width: 0.9;
		opacity: 0.6;
	}
	.ma-envelope h3 {
		font-size: 0.75rem;
		font-weight: 400;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--ink-2);
	}
	.ma-envelope__number {
		font-family: var(--serif);
		font-size: 1.75rem;
		letter-spacing: 0.08em;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.ma-envelope__owner {
		margin-bottom: 14px;
		font-size: 0.9375rem;
		color: var(--ink-2);
	}
	.ma-envelope .ma-button {
		justify-self: center;
	}
	.ma-gifts__status {
		min-height: 1.8em;
		margin-top: 22px;
		text-align: center;
		font-size: 0.9375rem;
		color: var(--clay-deep);
	}

	/* ───────────── Closing ───────────── */
	.ma-closing {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 22px;
		padding: clamp(120px, 20vw, 240px) var(--pad) 0;
		text-align: center;
		overflow: hidden;
	}
	.ma-closing__mark {
		position: relative;
		width: clamp(150px, 42vw, 280px);
		margin-bottom: 18px;
		color: var(--ink);
	}
	.ma-closing__seal {
		position: absolute;
		right: -4px;
		bottom: 6px;
		width: 44px;
		transform: rotate(-5deg);
		transition:
			opacity 500ms ease 2.4s,
			transform 600ms cubic-bezier(0.3, 0.9, 0.4, 1) 2.4s;
	}
	.ma-closing:not(.is-in) .ma-closing__seal {
		opacity: 0;
		transform: scale(1.3) rotate(-12deg);
	}
	.ma-closing h2 {
		font-family: var(--serif);
		font-weight: 400;
		font-size: 0.9375rem;
		letter-spacing: 0.36em;
		text-transform: uppercase;
	}
	.ma-closing__text {
		max-width: 30rem;
		font-family: var(--serif);
		font-size: clamp(1.0625rem, 4vw, 1.3125rem);
		line-height: 1.95;
		text-wrap: pretty;
	}
	.ma-closing__couple {
		margin-top: 14px;
		font-family: var(--serif);
		font-size: clamp(2rem, 8vw, 3.25rem);
		line-height: 1.2;
	}
	.ma-closing__date {
		font-size: 0.75rem;
		letter-spacing: 0.32em;
		color: var(--ink-2);
	}
	.ma-closing__mountains {
		display: block;
		width: calc(100% + var(--pad) * 2);
		height: clamp(120px, 26vw, 260px);
		margin: 40px calc(var(--pad) * -1) 0;
	}

	/* ───────────── Lightbox ───────────── */
	.ma-lightbox {
		width: 100%;
		height: 100%;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background-color: var(--paper);
		background-image: var(--ma-fibre);
		background-size: 320px 320px;
		color: var(--ink);
	}
	.ma-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
	}
	.ma-lightbox::backdrop {
		background: rgba(239, 232, 220, 0.96);
	}
	.ma-lightbox__bar,
	.ma-lightbox__nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 20px;
		padding: 18px var(--pad);
	}
	.ma-lightbox__count {
		font-family: var(--serif);
		font-size: 1.25rem;
		letter-spacing: 0.08em;
	}
	.ma-lightbox__count span {
		color: var(--ink-2);
		font-size: 0.875rem;
	}
	.ma-lightbox__btn {
		padding: 10px 4px;
		border: 0;
		border-bottom: 1px solid currentColor;
		background: none;
		font-size: 0.75rem;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.ma-lightbox__btn:hover {
		color: var(--clay-deep);
	}
	.ma-lightbox__stage {
		min-height: 0;
		padding: 8px var(--pad);
	}
	.ma-lightbox__stage img {
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: contain;
		filter: drop-shadow(0 30px 30px rgba(43, 38, 34, 0.28));
	}

	/* ───────────── Music ───────────── */
	.ma-music {
		position: fixed;
		right: 18px;
		bottom: 18px;
		z-index: 30;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border: 1px solid rgba(43, 38, 34, 0.35);
		border-radius: 50%;
		background: rgba(247, 242, 234, 0.85);
		backdrop-filter: blur(6px);
		cursor: pointer;
	}
	.ma-music__bars {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 14px;
	}
	.ma-music__bars i {
		display: block;
		width: 2px;
		height: 100%;
		background: var(--ink);
		transform-origin: bottom;
		transform: scaleY(0.35);
	}
	.ma-music.is-playing .ma-music__bars i {
		animation: ma-bars 1.1s ease-in-out infinite alternate;
	}
	.ma-music.is-playing .ma-music__bars i:nth-child(2) {
		animation-delay: -0.4s;
	}
	.ma-music.is-playing .ma-music__bars i:nth-child(3) {
		animation-delay: -0.8s;
	}
	@keyframes ma-bars {
		from {
			transform: scaleY(0.3);
		}
		to {
			transform: scaleY(1);
		}
	}

	/* ───────────── Tablet ───────────── */
	@media (min-width: 760px) {
		.ma-events__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 28px;
		}
		.ma-events__list > :nth-child(2) {
			margin-top: 72px;
		}
		.ma-gifts__list {
			grid-template-columns: repeat(auto-fit, minmax(260px, 340px));
			gap: 40px;
		}
		.ma-gifts__list > :nth-child(2) {
			margin-top: 48px;
		}
		.ma-story__list {
			padding: 72px 56px 80px 120px;
		}
		.ma-story__list::before {
			left: 72px;
		}
		.ma-story__knot {
			left: -54px;
		}
		.ma-story__body.has-image {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
			align-items: center;
			gap: 36px;
		}
		.ma-story__item:nth-child(even) .ma-story__body.has-image img {
			order: 2;
		}
	}

	/* ───────────── Desktop ───────────── */
	@media (min-width: 1080px) {
		.ma-cover__stage {
			--enso: min(70vh, 44vw, 700px);
		}
		.ma-mist--cover-a {
			width: 80vw;
			height: 40vw;
			left: -20vw;
			top: 46%;
		}
		.ma-mist--cover-b {
			width: 60vw;
			height: 34vw;
			right: -14vw;
			top: -6%;
		}
		.ma-cover__eyebrow {
			top: 7vh;
			left: 8vw;
		}
		.ma-cover__numeric {
			display: block;
			position: absolute;
			top: 7vh;
			right: 7vw;
			font-family: var(--serif);
			font-size: 0.8125rem;
			letter-spacing: 0.3em;
			color: var(--ink-2);
			animation: ma-fade 1.2s 0.3s ease backwards;
		}
		.ma-cover__enso {
			top: 50%;
			left: 9vw;
			margin-top: calc(var(--enso) / -2);
		}
		.ma-cover__names {
			font-size: clamp(2.75rem, 4.4vw, 4.25rem);
		}
		.ma-cover__seal {
			width: clamp(58px, 5vw, 76px);
		}
		.ma-cover__vertical {
			top: calc(50% - var(--enso) / 2 + 2vh);
			right: auto;
			left: calc(9vw + var(--enso) + 5vw);
			font-size: 0.875rem;
		}
		.ma-cover__rule {
			inline-size: 90px;
		}
		.ma-cover__mountains {
			mask-image: linear-gradient(90deg, transparent, #000 35%);
			left: auto;
			width: 58vw;
			height: 30vh;
		}
		.ma-cover__guest {
			left: auto;
			right: 7vw;
			bottom: 11vh;
			width: min(30vw, 400px);
			gap: 10px;
		}
		.ma-cover__recipient {
			font-size: 1.75rem;
		}
		.ma-cover__note {
			order: 0;
			margin: 8px 0 0;
			font-family: var(--serif);
			font-size: 1rem;
			line-height: 1.9;
			color: var(--ink-2);
		}
		.ma-open {
			margin-top: 26px;
		}

		.ma-rail {
			position: fixed;
			top: 50%;
			left: 26px;
			z-index: 4;
			display: flex;
			align-items: center;
			gap: 18px;
			writing-mode: vertical-rl;
			white-space: nowrap;
			transform: translateY(-50%) rotate(180deg);
			font-size: 0.625rem;
			letter-spacing: 0.34em;
			text-transform: uppercase;
			color: var(--ink-2);
			animation: ma-fade 1.6s 0.8s ease backwards;
		}
		.ma-rail__line {
			display: block;
			inline-size: 48px;
			block-size: 1px;
			background: currentColor;
			opacity: 0.6;
		}

		.ma-head {
			margin-bottom: 110px;
		}
		.ma-head__lede {
			font-size: clamp(2.5rem, 3.4vw, 3.25rem);
		}

		/* Hero */
		.ma-hero {
			min-height: 100vh;
			padding-top: 13vh;
		}
		.ma-hero__watermark {
			top: 4vh;
			right: 2vw;
			width: min(54vw, 760px);
		}
		.ma-hero__grid {
			grid-template-columns: minmax(0, 6fr) minmax(0, 0.7fr) minmax(0, 4fr) minmax(0, 0.6fr);
			align-items: center;
			min-height: 74vh;
		}
		.ma-hero__text {
			grid-column: 1;
			grid-row: 1;
			margin-top: 0;
			padding-left: 2vw;
		}
		.ma-hero__vertical {
			grid-column: 2;
			justify-self: center;
			align-self: center;
			margin-top: 0;
		}
		.ma-hero__frame {
			grid-column: 3;
			width: 100%;
			max-width: 400px;
			justify-self: center;
			transition-delay: 0.1s;
		}
		.ma-hero__seal {
			width: 62px;
			right: -22px;
		}
		.ma-quote {
			max-width: 46rem;
		}

		/* Couple */
		.ma-couple .ma-head {
			margin-left: 8%;
		}
		.ma-branch {
			right: 12%;
		}
		.ma-couple__list {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			gap: 0 4vw;
			padding: 0 6%;
		}
		.ma-person .ma-swing {
			width: min(100%, 340px);
		}
		.ma-person--groom {
			justify-items: start;
		}
		.ma-person--bride {
			margin-top: 200px;
		}
		.ma-couple__amp {
			align-self: center;
			margin-top: 120px;
			font-size: 4.5rem;
		}

		/* Events */
		.ma-events {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
			gap: 0 6vw;
			align-items: start;
		}
		.ma-events__intro {
			position: sticky;
			top: 14vh;
			padding-left: 4%;
		}
		.ma-count {
			margin-top: -50px;
		}
		.ma-events__list > :nth-child(2) {
			margin-top: 140px;
		}

		/* Story */
		.ma-story .ma-head {
			justify-items: center;
			text-align: center;
		}
		.ma-story .ma-head__lede {
			max-width: 20ch;
		}

		/* Gallery */
		.ma-gallery .ma-head {
			justify-items: end;
			text-align: right;
			margin-right: 8%;
		}
		.ma-garden {
			padding: 60px 6% 100px;
			row-gap: 0;
		}
		.ma-stone,
		.ma-stone:nth-child(n) {
			margin: 0;
		}
		.ma-stone:nth-child(5n + 1) {
			width: 30%;
		}
		.ma-stone:nth-child(5n + 1) .ma-stone__rock {
			aspect-ratio: 4 / 5;
		}
		.ma-stone:nth-child(5n + 2) {
			width: 19%;
			margin-top: 19%;
		}
		.ma-stone:nth-child(5n + 2) .ma-stone__rock {
			aspect-ratio: 1;
		}
		.ma-stone:nth-child(5n + 3) {
			width: 25%;
			margin-top: 3%;
		}
		.ma-stone:nth-child(5n + 3) .ma-stone__rock {
			aspect-ratio: 1 / 1.1;
		}
		.ma-stone:nth-child(5n + 4) {
			width: 27%;
			margin: 8% 0 0 22%;
		}
		.ma-stone:nth-child(5n + 4) .ma-stone__rock {
			aspect-ratio: 1.22;
		}
		.ma-stone:nth-child(5n + 5) {
			width: 21%;
			margin: 9% 6% 0 0;
		}
		.ma-stone:nth-child(5n + 5) .ma-stone__rock {
			aspect-ratio: 1;
		}

		/* RSVP + wishes */
		.ma-duo {
			display: grid;
			grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
			gap: 0 5vw;
			padding: 0 var(--pad);
		}
		.ma-duo .ma-section {
			padding-left: 0;
			padding-right: 0;
			margin: 0;
		}
		.ma-duo .ma-wishes {
			margin-top: 160px;
		}
	}

	@media (min-width: 1600px) {
		.ma-cover__names {
			font-size: 4.5rem;
		}
	}

	/* Long names step down so they stay inside the ensō and the column. */
	.ma-cover__names.is-long {
		font-size: clamp(1.5rem, 6.4vw, 3rem);
	}
	.ma-cover__names.is-xlong {
		font-size: clamp(1.05rem, 4.5vw, 2.2rem);
		max-width: 66%;
	}
	.ma-hero__names.is-long {
		font-size: clamp(2.2rem, 9.5vw, 4.75rem);
	}
	.ma-hero__names.is-xlong {
		font-size: clamp(1.8rem, 7.4vw, 3.6rem);
	}

	/* ───────────── Reduced motion ───────────── */
	@media (prefers-reduced-motion: reduce) {
		.ma-theme *,
		.ma-theme *::before,
		.ma-theme *::after {
			animation: none !important;
			transition-duration: 0.01ms !important;
			transition-delay: 0s !important;
		}
		.ma-leaf {
			display: none;
		}
		.ma-content [data-reveal]:not(.is-in) {
			opacity: 1;
			transform: none;
		}
		.ma-head:not(.is-in) .ma-dash {
			clip-path: none;
		}
		.ma-story__item:not(.is-in) .ma-story__knot {
			transform: none;
		}
		.ma-closing:not(.is-in) .ma-closing__seal {
			opacity: 1;
			transform: rotate(-5deg);
		}
	}
</style>
