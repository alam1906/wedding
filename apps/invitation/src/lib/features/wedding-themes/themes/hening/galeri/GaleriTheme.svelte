<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';

	type Frame = 'black' | 'oak' | 'white';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	/** Length of the cover's "step into the gallery" exit animation. */
	const OPEN_DELAY = 1250;
	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
	/** Salon hang: aspect ratio (CSS + numeric) and relative height of each work, repeating. */
	const SALON = [
		{ ar: '3 / 4', n: 0.75, h: 1 },
		{ ar: '4 / 3', n: 1.3333, h: 0.74 },
		{ ar: '1 / 1', n: 1, h: 0.84 },
		{ ar: '4 / 5', n: 0.8, h: 0.92 },
		{ ar: '3 / 2', n: 1.5, h: 0.7 },
		{ ar: '1 / 1', n: 1, h: 0.66 }
	];
	const STORY = [
		{ ar: '4 / 5', w: '100%', frame: 'black' as Frame },
		{ ar: '1 / 1', w: '86%', frame: 'oak' as Frame },
		{ ar: '3 / 4', w: '92%', frame: 'white' as Frame }
	];

	const placeParts = $derived(
		wedding.address
			.split(',')
			.map((part) => part.replace(/\(.*?\)/g, '').trim())
			.filter(Boolean)
	);
	const venue = $derived(placeParts.slice(0, 2).join(', '));
	const city = $derived(placeParts[1] ?? '');
	const year = $derived(kit.calendar?.monthYear.split(' ').at(-1) ?? '');
	const runStart = $derived(
		kit.calendar ? `${Number(kit.calendar.day)} ${kit.calendar.monthYear}` : kit.eventDate.date
	);
	/** Longest line of the cover title, used to size the names so long names never overflow. */
	const nameLength = $derived(Math.max(kit.groom.length, kit.bride.length + 2, 5));

	const rooms = $derived([
		'intro',
		'couple',
		'events',
		...(wedding.stories.length ? ['story'] : []),
		...(wedding.gallery.length ? ['gallery'] : []),
		'desk',
		...(kit.showGifts ? ['gift'] : [])
	]);
	const room = (key: string) => ROMAN[rooms.indexOf(key)] ?? '';

	const salonRows = $derived.by(() => {
		const rows: { index: number; ar: string; n: number; h: number }[][] = [];
		const total = wedding.gallery.length;
		let start = 0;
		while (start < total) {
			const left = total - start;
			const take = left <= 3 ? left : left === 4 ? 2 : rows.length % 2 ? 2 : 3;
			rows.push(
				Array.from({ length: take }, (_, offset) => ({
					index: start + offset,
					...SALON[(start + offset) % SALON.length]
				}))
			);
			start += take;
		}
		return rows;
	});
</script>

{#snippet artwork(
	src: string | null | undefined,
	alt: string,
	fallback: string,
	frame: Frame,
	ratio: string,
	eager: boolean = false
)}
	<span class="ga-art ga-art--{frame}" style:--ar={ratio}>
		<span class="ga-art__light" aria-hidden="true"></span>
		<span class="ga-art__frame">
			<span class="ga-art__mat">
				<span class="ga-art__window">
					{#if src}
						<img
							{src}
							{alt}
							loading={eager ? 'eager' : 'lazy'}
							decoding="async"
							width="800"
							height="1000"
						/>
					{:else}
						<span
							class="ga-art__blank"
							class:is-word={fallback.length > 5}
							style:--chars={Math.max(fallback.length, 2)}
							aria-hidden="true"
						>
							<span>{fallback}</span>
						</span>
					{/if}
					<span class="ga-art__veil" aria-hidden="true"></span>
				</span>
			</span>
		</span>
	</span>
{/snippet}

{#snippet roomHead(no: string, title: string, sub: string, id: string)}
	<header class="ga-head" data-reveal>
		<p class="ga-head__no">Ruang {no}</p>
		<h2 {id}>{title}</h2>
		<p class="ga-head__sub">{sub}</p>
	</header>
{/snippet}

<main class="galeri-theme" style:--name-len={nameLength}>
	{#if kit.coverVisible}
		<section class="ga-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
			<div class="ga-cover__stage">
				<div class="ga-cover__top ga-anim" style:--d="300">
					<span>Sebuah Pameran Pernikahan</span>
					<span>{city || year}</span>
				</div>

				<div class="ga-cover__grid">
					<div class="ga-cover__title">
						<p class="ga-eyebrow ga-anim" style:--d="500">Pameran Tunggal Dua Hati</p>
						<h1 class="ga-cover__names ga-anim" style:--d="650">
							<span class="ga-cover__name">{kit.groom}</span>
							<span class="ga-cover__name"
								><span class="ga-amp">&amp;</span>
								{kit.bride}</span
							>
						</h1>
						<p class="ga-cover__run ga-anim" style:--d="850">
							<span>{runStart}</span>
							<span class="ga-cover__dash" aria-hidden="true"></span>
							<span>Selamanya</span>
						</p>
						{#if venue}<p class="ga-cover__venue ga-anim" style:--d="950">{venue}</p>{/if}
					</div>

					<div class="ga-cover__work ga-anim" style:--d="400">
						<div class="ga-cover__art">
							{@render artwork(wedding.cover_url, kit.couple, kit.initials, 'white', '4 / 5', true)}
						</div>
						<p class="ga-plaque ga-cover__label">
							<span class="ga-plaque__title"
								><i>{wedding.cover_url ? 'Potret Bersama' : 'Tanpa Judul'}</i>{year
									? `, ${year}`
									: ''}</span
							>
							<span class="ga-plaque__meta"
								>{wedding.cover_url
									? 'Koleksi pribadi mempelai'
									: 'Bingkai untuk kenangan berikutnya'}</span
							>
						</p>
					</div>

					<div class="ga-cover__guest ga-anim" style:--d="1100">
						<p class="ga-cover__to">Kepada Bapak/Ibu/Saudara/i</p>
						{#if kit.recipient}<p class="ga-cover__recipient">{kit.recipient}</p>{/if}
						<button
							type="button"
							class="ga-enter"
							onclick={() => kit.open({ delay: OPEN_DELAY })}
							disabled={kit.opening}
						>
							<span>Buka Undangan</span>
							<span class="ga-enter__arrow" aria-hidden="true"></span>
						</button>
					</div>
				</div>
			</div>
			<div class="ga-cover__dim" aria-hidden="true"></div>
			<div class="ga-cover__glow" aria-hidden="true"></div>
			<div class="ga-cover__wash" aria-hidden="true"></div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="ga-content" tabindex="-1" {@attach kit.reveal}>
			<!-- Ruang I: pengantar -->
			<section class="ga-intro" aria-labelledby="{uid}-intro">
				<div class="ga-intro__grid">
					<header class="ga-intro__head" data-reveal>
						<p class="ga-head__no">Ruang {room('intro')} · Pengantar</p>
						<h2 id="{uid}-intro" class="ga-intro__names">
							<span>{kit.groom}</span>
							<span><span class="ga-amp">&amp;</span> {kit.bride}</span>
						</h2>
						<p class="ga-intro__date">{kit.eventDate.date}</p>
					</header>

					<figure class="ga-intro__work" data-reveal>
						<div class="ga-intro__art">
							{@render artwork(wedding.cover_url, kit.couple, kit.initials, 'black', '2 / 3', true)}
						</div>
						<figcaption class="ga-plaque ga-intro__label">
							<span class="ga-plaque__artist">{kit.couple}</span>
							<span class="ga-plaque__title"><i>Dua Hati</i>{year ? `, ${year}` : ''}</span>
							<span class="ga-plaque__meta">Doa, cinta, dan kesabaran di atas waktu</span>
							<span class="ga-plaque__rule" aria-hidden="true"></span>
							<span class="ga-plaque__credit">Dipersembahkan atas restu kedua keluarga</span>
						</figcaption>
					</figure>

					<p class="ga-intro__lead" data-reveal>
						Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk berkunjung ke sebuah
						pameran kecil tentang perjalanan dua hati &mdash; dan menjadi saksi ketika keduanya
						dipersatukan dalam ikatan pernikahan.
					</p>
				</div>

				{#if wedding.quote}
					<div class="ga-walltext" data-reveal>
						<p class="ga-eyebrow">Teks Dinding</p>
						<blockquote>{wedding.quote}</blockquote>
					</div>
				{/if}
			</section>

			<!-- Ruang II: mempelai -->
			<section class="ga-room ga-room--alt ga-couple" aria-labelledby="{uid}-couple">
				<div class="ga-inner">
					{@render roomHead(
						room('couple'),
						'Mempelai',
						'Dua potret, satu pameran',
						`${uid}-couple`
					)}
					<div class="ga-couple__wall">
						{#each kit.people as person, index (person.key)}
							<article
								class="ga-person"
								class:is-second={index === 1}
								aria-label={person.role}
								data-reveal
							>
								<div class="ga-person__art">
									{@render artwork(
										person.photo,
										person.name,
										person.name.charAt(0),
										index ? 'oak' : 'black',
										'3 / 4'
									)}
								</div>
								<div class="ga-plaque ga-person__label">
									<p class="ga-plaque__artist">{person.role}</p>
									<h3 class="ga-person__name">{person.name}</h3>
									{#if person.parents}<p class="ga-plaque__meta">
											{person.relationship}<br />{person.parents}
										</p>{/if}
								</div>
							</article>
							{#if index === 0}<p class="ga-couple__amp" aria-hidden="true">&amp;</p>{/if}
						{/each}
					</div>
				</div>
			</section>

			<!-- Ruang III: jadwal -->
			<section class="ga-room ga-events" aria-labelledby="{uid}-events">
				<div class="ga-inner">
					{@render roomHead(
						room('events'),
						'Waktu & Tempat',
						'Jadwal pameran dan alamat galeri',
						`${uid}-events`
					)}
					{#if kit.targetDate}
						<div
							class="ga-countdown"
							role="timer"
							aria-label="Hitung mundur hari bahagia"
							data-reveal
						>
							<p class="ga-countdown__title">Menuju hari pembukaan</p>
							<div class="ga-countdown__cells">
								{#each kit.countdownItems as item (item.label)}
									<div class="ga-countdown__cell">
										<strong>{pad(item.value)}</strong><span>{item.label}</span>
									</div>
								{/each}
							</div>
						</div>
					{/if}
					<div class="ga-events__list">
						{#each kit.events as event (event.key)}
							<article class="ga-event" data-reveal>
								<div class="ga-event__top">
									<h3>{event.label}</h3>
									{#if event.calendar}
										<p class="ga-event__cal">
											<span class="ga-event__day">{event.calendar.day}</span>
											<span class="ga-event__month"
												>{event.calendar.weekday}<br />{event.calendar.monthYear}</span
											>
										</p>
									{/if}
								</div>
								<dl class="ga-event__rows">
									<div>
										<dt>Tanggal</dt>
										<dd>{event.date.date}</dd>
									</div>
									<div>
										<dt>Waktu</dt>
										<dd>{event.date.time}</dd>
									</div>
									{#if event.address}
										<div>
											<dt>Tempat</dt>
											<dd>{event.address}</dd>
										</div>
									{/if}
								</dl>
								{#if event.maps}
									<a class="ga-link" href={event.maps} target="_blank" rel="noopener noreferrer"
										>Buka Google Maps <span aria-hidden="true">↗</span></a
									>
								{/if}
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- Ruang IV: kisah -->
			{#if wedding.stories.length}
				<section class="ga-room ga-room--alt ga-story" aria-labelledby="{uid}-story">
					<div class="ga-inner">
						{@render roomHead(
							room('story'),
							'Kisah Kami',
							'Karya-karya dari perjalanan kami',
							`${uid}-story`
						)}
						<ol class="ga-story__list">
							{#each wedding.stories as story, index (story.id)}
								{@const look = STORY[index % STORY.length]}
								<li class="ga-story__item" class:is-alt={index % 2 === 1} data-reveal>
									<div class="ga-story__work" style:--w={look.w}>
										{@render artwork(story.image_url, '', story.title, look.frame, look.ar)}
									</div>
									<div class="ga-plaque ga-story__label">
										<p class="ga-plaque__artist">Karya {ROMAN[index] ?? index + 1}</p>
										<h3 class="ga-story__title">{story.title}</h3>
										{#if story.date}<p class="ga-plaque__date">
												{formatStoryDate(story.date)}
											</p>{/if}
										<p class="ga-plaque__meta">
											{story.image_url ? 'Fotografi dan kenangan' : 'Kata-kata di atas dinding'}
										</p>
										<span class="ga-plaque__rule" aria-hidden="true"></span>
										<p class="ga-story__text">{story.content}</p>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			<!-- Ruang V: galeri -->
			{#if wedding.gallery.length}
				<section class="ga-room ga-gallery" aria-labelledby="{uid}-gallery">
					<div class="ga-inner">
						{@render roomHead(
							room('gallery'),
							'Galeri',
							'Dinding salon — sentuh sebuah karya untuk melihat lebih dekat',
							`${uid}-gallery`
						)}
						<div class="ga-salon">
							{#each salonRows as row, rowIndex (rowIndex)}
								<div
									class="ga-salon__row"
									class:is-shift={rowIndex % 2 === 1}
									data-count={row.length}
								>
									{#each row as work (work.index)}
										<button
											type="button"
											class="ga-salon__item"
											class:is-right={work.index % 2 === 1}
											class:is-wide={work.n > 1}
											style:--arn={work.n}
											style:--h={work.h}
											data-reveal
											aria-label={'Lihat foto galeri ' + (work.index + 1)}
											onclick={(event) => kit.showPhoto(work.index, event.currentTarget)}
										>
											{@render artwork(
												wedding.gallery[work.index].url,
												`Foto ${kit.couple} ${work.index + 1}`,
												kit.initials,
												work.index % 3 === 1 ? 'oak' : work.index % 3 === 2 ? 'white' : 'black',
												work.ar
											)}
											<span class="ga-salon__cap" aria-hidden="true">
												<i>Tanpa Judul No. {work.index + 1}</i>{year ? `, ${year}` : ''}
											</span>
										</button>
									{/each}
								</div>
							{/each}
						</div>
						<p class="ga-plaque ga-salon__key" data-reveal>
							<span class="ga-plaque__artist">{kit.couple}</span>
							<span class="ga-plaque__title"
								><i>Dinding Salon</i>, {wedding.gallery.length} karya</span
							>
							<span class="ga-plaque__meta">Fotografi. Dibaca dari kiri ke kanan.</span>
						</p>
					</div>
				</section>
			{/if}

			<!-- Ruang VI: meja tamu -->
			<div class="ga-room ga-room--alt ga-desk">
				<div class="ga-inner">
					<p class="ga-head__no ga-desk__no" data-reveal>Ruang {room('desk')} · Meja Tamu</p>
					<div class="ga-desk__grid">
						<section class="ga-desk__col" aria-labelledby="{uid}-rsvp">
							<header class="ga-desk__head" data-reveal>
								<h2 id="{uid}-rsvp">Konfirmasi Kehadiran</h2>
								<p class="ga-head__sub">Mohon kabarkan kehadiran Anda di meja resepsionis</p>
							</header>
							<div class="ga-desk__card" data-reveal>
								{#if rsvp.loading}
									<p class="ga-desk__state" role="status">Memuat data tamu...</p>
								{:else if !rsvp.token}
									<div class="ga-desk__notice">
										<svg viewBox="0 0 48 48" aria-hidden="true" class="ga-desk__icon">
											<path d="M8 14h32v22H8z" />
											<path d="M8 14l16 12 16-12" />
										</svg>
										<p class="ga-eyebrow">Buku Tamu Pribadi</p>
										<p class="ga-desk__message">
											Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
										</p>
										<p class="ga-desk__hint">
											Setiap tamu menerima tautan tersendiri dari keluarga mempelai.
										</p>
									</div>
								{:else if !rsvp.guest}
									<div class="ga-desk__notice">
										<p class="ga-desk__message" role="alert">{rsvp.errorMessage}</p>
										<button type="button" class="ga-btn ga-btn--ghost" onclick={rsvp.loadGuest}
											>Coba lagi</button
										>
									</div>
								{:else}
									<form class="ga-form" onsubmit={rsvp.submit}>
										<div class="ga-form__field">
											<label for="{uid}-guest-name">Nama tamu</label>
											<input
												id="{uid}-guest-name"
												class="ga-form__guest"
												value={rsvp.guest.name}
												readonly
											/>
										</div>
										<fieldset class="ga-form__choices" disabled={rsvp.sending}>
											<legend>Konfirmasi kehadiran</legend>
											<label class:chosen={rsvp.attendance === 'attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="attending"
													bind:group={rsvp.attendance}
													required
												/><span>Ya, saya hadir</span></label
											>
											<label class:chosen={rsvp.attendance === 'not_attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="not_attending"
													bind:group={rsvp.attendance}
													required
												/><span>Maaf, tidak bisa hadir</span></label
											>
										</fieldset>
										<div class="ga-form__field">
											<div class="ga-form__labelrow">
												<label for="{uid}-message">Ucapan &amp; Doa</label>
												<span class="ga-form__count">{rsvp.message.length}/1000</span>
											</div>
											<textarea
												id="{uid}-message"
												rows="4"
												maxlength="1000"
												bind:value={rsvp.message}
												disabled={rsvp.sending}></textarea>
										</div>
										<button type="submit" class="ga-btn" disabled={rsvp.sending}
											>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
										>
										{#if rsvp.errorMessage}<p class="ga-form__note is-error" role="alert">
												{rsvp.errorMessage}
											</p>{/if}
										{#if rsvp.feedback}<p class="ga-form__note" role="status">
												{rsvp.feedback}
											</p>{/if}
									</form>
								{/if}
							</div>
						</section>

						<section class="ga-desk__col" aria-labelledby="{uid}-wishes">
							<header class="ga-desk__head" data-reveal>
								<h2 id="{uid}-wishes">Ucapan &amp; Doa</h2>
								<p class="ga-head__sub">Halaman buku tamu pameran</p>
							</header>
							<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
							<div
								class="ga-book"
								tabindex="0"
								role="region"
								aria-label="Daftar ucapan dan doa"
								data-reveal
								{@attach rsvp.wishes}
							>
								{#each rsvp.messages as wish, index (index)}
									<article class="ga-book__entry">
										<div class="ga-book__meta">
											<h3>{wish.name}</h3>
											<span>{attendanceLabel(wish.rsvp_status)}</span>
										</div>
										<p>{wish.message}</p>
									</article>
								{/each}
								{#if rsvp.messagesLoading}<p class="ga-book__state" role="status">
										Memuat ucapan...
									</p>{/if}
								{#if rsvp.messagesError}
									<p class="ga-book__state" role="alert">{rsvp.messagesError}</p>
									<button type="button" class="ga-btn ga-btn--ghost" onclick={rsvp.retryMessages}
										>Coba lagi</button
									>
								{:else if !rsvp.messagesLoading && !rsvp.messages.length}
									<p class="ga-book__state ga-book__empty">
										Belum ada ucapan.<br /><span>Halaman pertama menanti tulisan Anda.</span>
									</p>
								{/if}
							</div>
						</section>
					</div>
				</div>
			</div>

			<!-- Ruang VII: tanda kasih -->
			{#if kit.showGifts}
				<section class="ga-room ga-gift" aria-labelledby="{uid}-gift">
					<div class="ga-inner ga-gift__grid">
						<div class="ga-gift__intro">
							{@render roomHead(
								room('gift'),
								'Tanda Kasih',
								'Untuk yang ingin menitipkan apresiasi',
								`${uid}-gift`
							)}
							<p class="ga-gift__text" data-reveal>
								Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
								melalui:
							</p>
						</div>
						<div class="ga-gift__cards">
							{#each kit.gifts as gift, index (index)}
								<article class="ga-gift__card" data-reveal>
									<h3>{gift.provider || gift.name}</h3>
									<p class="ga-gift__number">{gift.number}</p>
									<p class="ga-gift__owner">{gift.owner || gift.name}</p>
									<button
										type="button"
										class="ga-btn ga-btn--ghost"
										onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
									>
								</article>
							{/each}
							<p class="ga-gift__status" role="status">{kit.copyFeedback}</p>
						</div>
					</div>
				</section>
			{/if}

			<footer class="ga-closing" aria-labelledby="{uid}-closing" data-reveal>
				<div class="ga-closing__inner">
					<p class="ga-head__no">Akhir Pameran</p>
					<h2 id="{uid}-closing">Terima Kasih</h2>
					<p class="ga-closing__text">
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<p class="ga-closing__couple">{kit.couple}</p>
					<p class="ga-closing__colophon">
						{kit.eventDate.date}{#if venue}<span class="ga-closing__dot" aria-hidden="true">·</span
							>{venue}{/if}
					</p>
				</div>
				<div class="ga-closing__floor" aria-hidden="true"></div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="ga-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="ga-lightbox__inner">
				<div class="ga-lightbox__bar">
					<p class="ga-lightbox__count">
						Karya {kit.galleryIndex + 1} / {wedding.gallery.length}
					</p>
					<button type="button" class="ga-textbtn" onclick={kit.closePhoto}>
						Tutup <span class="ga-lightbox__x" aria-hidden="true"></span>
					</button>
				</div>
				<figure class="ga-lightbox__work">
					<span class="ga-lightbox__frame">
						{#key kit.galleryIndex}
							<img
								src={wedding.gallery[kit.galleryIndex]?.url}
								alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
							/>
						{/key}
					</span>
					<figcaption class="ga-lightbox__label">
						<span class="ga-plaque__artist">{kit.couple}</span>
						<span class="ga-plaque__title"
							><i>Tanpa Judul No. {kit.galleryIndex + 1}</i>{year ? `, ${year}` : ''}</span
						>
					</figcaption>
				</figure>
				{#if wedding.gallery.length > 1}
					<div class="ga-lightbox__nav">
						<button type="button" class="ga-textbtn" onclick={kit.previousPhoto}
							><span aria-hidden="true">←</span> Sebelumnya</button
						>
						<button type="button" class="ga-textbtn" onclick={kit.nextPhoto}
							>Berikutnya <span aria-hidden="true">→</span></button
						>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="ga-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true">
					<path class="ga-music__body" d="M4 9.5h3.2L12 5.5v13l-4.8-4H4z" />
					<path class="ga-music__wave" d="M15.5 9.2a4 4 0 0 1 0 5.6" />
					<path class="ga-music__wave is-far" d="M18 6.8a7.4 7.4 0 0 1 0 10.4" />
				</svg>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Galeri Spectral';
		src: url('/fonts/hening/galeri-spectral-light.woff2') format('woff2');
		font-weight: 300;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Galeri Spectral';
		src: url('/fonts/hening/galeri-spectral-light-italic.woff2') format('woff2');
		font-weight: 300;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Galeri Albert Sans';
		src: url('/fonts/hening/galeri-albert-sans.woff2') format('woff2');
		font-weight: 300 600;
		font-style: normal;
		font-display: swap;
	}

	/* ------------------------------------------------------------------ base */
	.galeri-theme {
		--ga-wall: #efede8;
		--ga-wall-alt: #f3f1ec;
		--ga-surface: #ffffff;
		--ga-mat: #fbfaf7;
		--ga-ink: #1f1f1d;
		--ga-muted: #615f59;
		--ga-primary: #4a5560;
		--ga-accent: #d8cfc2;
		--ga-line: rgb(31 31 29 / 0.14);
		--ga-line-soft: rgb(31 31 29 / 0.08);
		--ga-serif: 'Galeri Spectral', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		--ga-sans: 'Galeri Albert Sans', 'Helvetica Neue', Arial, sans-serif;
		--ga-pad: clamp(1.25rem, 5.5vw, 4.5rem);
		--ga-max: 74rem;
		--ga-ease: cubic-bezier(0.22, 0.61, 0.21, 1);
		--ga-shadow:
			0 1px 1px rgb(38 30 22 / 0.08), 0 8px 14px -6px rgb(38 30 22 / 0.2),
			0 30px 46px -24px rgb(38 30 22 / 0.34);
		--ga-shadow-soft: 0 1px 2px rgb(38 30 22 / 0.06), 0 10px 24px -14px rgb(38 30 22 / 0.22);
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		background: var(--ga-wall);
		color: var(--ga-ink);
		font-family: var(--ga-sans);
		font-size: 1rem;
		font-weight: 400;
		line-height: 1.65;
		overflow-x: clip;
		font-synthesis: none;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
	}
	.galeri-theme *,
	.galeri-theme *::before,
	.galeri-theme *::after {
		box-sizing: border-box;
	}
	.galeri-theme :where(h1, h2, h3, p, blockquote, figure, ol, dl, dd, fieldset) {
		margin: 0;
	}
	.galeri-theme :where(button, input, textarea) {
		font: inherit;
		color: inherit;
	}
	.galeri-theme :focus-visible {
		outline: 2px solid var(--ga-primary);
		outline-offset: 4px;
	}
	.galeri-theme i {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
	}

	.ga-eyebrow,
	.ga-head__no {
		font-family: var(--ga-sans);
		font-size: 0.6875rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--ga-muted);
	}
	.ga-head__no {
		display: flex;
		align-items: center;
		gap: 0.85rem;
	}
	.ga-head__no::before {
		content: '';
		width: 1.75rem;
		height: 1px;
		background: currentColor;
		opacity: 0.55;
	}
	.ga-amp {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		color: var(--ga-primary);
	}

	/* ------------------------------------------------------------- artwork */
	.ga-art {
		position: relative;
		display: block;
		width: 100%;
		isolation: isolate;
	}
	.ga-art__light {
		position: absolute;
		z-index: -1;
		inset: -26% -38% 18%;
		background: radial-gradient(
			closest-side at 50% 42%,
			rgb(255 253 248 / 0.92),
			rgb(255 253 248 / 0.5) 45%,
			rgb(255 253 248 / 0) 100%
		);
		pointer-events: none;
		transition: opacity 2.4s var(--ga-ease) 0.25s;
	}
	.ga-art__frame {
		position: relative;
		display: block;
		padding: var(--frame, clamp(5px, 0.8vw, 9px));
		box-shadow: var(--ga-shadow);
	}
	.ga-art--black .ga-art__frame {
		background: linear-gradient(160deg, #34322e, #1b1a18 55%, #2a2825);
	}
	.ga-art--oak .ga-art__frame {
		background: linear-gradient(135deg, #d6c4a4, #b99f7b 38%, #cdb796 66%, #a98e6a);
	}
	.ga-art--white .ga-art__frame {
		--frame: clamp(4px, 0.6vw, 7px);
		background: linear-gradient(160deg, #ffffff, #f1efea);
		box-shadow:
			var(--ga-shadow),
			inset 0 0 0 1px rgb(31 31 29 / 0.06);
	}
	.ga-art__mat {
		display: block;
		padding: var(--mat, 11%);
		background: var(--ga-mat);
		box-shadow:
			inset 0 0 0 1px rgb(31 31 29 / 0.05),
			inset 0 3px 6px -2px rgb(31 31 29 / 0.14);
	}
	.ga-art--white .ga-art__mat {
		--mat: 13%;
		box-shadow: inset 0 3px 8px -3px rgb(31 31 29 / 0.16);
	}
	.ga-art__window {
		position: relative;
		display: block;
		aspect-ratio: var(--ar, 4 / 5);
		overflow: hidden;
		background: #e7e3dc;
		container-type: inline-size;
	}
	.ga-art__window::after {
		content: '';
		position: absolute;
		inset: 0;
		box-shadow:
			inset 0 0 0 1px rgb(31 31 29 / 0.1),
			inset 1px 2px 3px rgb(31 31 29 / 0.16);
		pointer-events: none;
	}
	.ga-art--white .ga-art__window {
		overflow: visible;
		box-shadow:
			0 2px 4px rgb(31 31 29 / 0.12),
			0 10px 18px -8px rgb(31 31 29 / 0.28);
	}
	.ga-art--white .ga-art__window::after {
		box-shadow: inset 0 0 0 1px rgb(31 31 29 / 0.06);
	}
	.ga-art__window img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.ga-art__blank {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		padding: 10%;
		background: linear-gradient(160deg, #f7f5f0, #ebe7df);
		color: var(--ga-primary);
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: min(34cqi, calc(88cqi / var(--chars, 2)));
		line-height: 1;
		text-align: center;
		white-space: nowrap;
	}
	.ga-art__blank.is-word {
		font-size: clamp(1rem, 11cqi, 2.6rem);
		line-height: 1.15;
		white-space: normal;
	}
	.ga-art__veil {
		position: absolute;
		inset: 0;
		background: rgb(46 38 30 / 0.24);
		opacity: 0;
		pointer-events: none;
		transition: opacity 1.9s var(--ga-ease) 0.2s;
	}
	[data-reveal]:not(:global(.is-in)) .ga-art__veil {
		opacity: 1;
	}
	[data-reveal]:not(:global(.is-in)) .ga-art__light {
		opacity: 0;
	}

	.ga-head,
	.ga-intro__head,
	.ga-intro__lead,
	.ga-cover__title,
	.ga-cover__guest,
	.ga-desk__head,
	.ga-plaque {
		position: relative;
		z-index: 1;
	}

	/* museum wall label */
	.ga-plaque {
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
		width: fit-content;
		max-width: 19rem;
		padding: 0.95rem 1.1rem 1rem;
		background: var(--ga-surface);
		box-shadow: var(--ga-shadow-soft);
		font-size: 0.78rem;
		line-height: 1.5;
		color: var(--ga-ink);
	}
	.ga-plaque__artist {
		font-size: 0.6875rem;
		font-weight: 600;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.ga-plaque__title {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.0625rem;
		line-height: 1.3;
	}
	.ga-plaque__meta,
	.ga-plaque__date,
	.ga-plaque__credit {
		color: var(--ga-muted);
	}
	.ga-plaque__credit {
		font-size: 0.72rem;
	}
	.ga-plaque__rule {
		display: block;
		width: 1.5rem;
		height: 1px;
		margin: 0.45rem 0 0.35rem;
		background: var(--ga-ink);
		opacity: 0.35;
	}

	/* ----------------------------------------------------------- buttons */
	.ga-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		min-height: 3rem;
		padding: 0.8rem 1.6rem;
		border: 1px solid var(--ga-ink);
		border-radius: 0;
		background: var(--ga-ink);
		color: var(--ga-wall);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 0.4s var(--ga-ease),
			color 0.4s var(--ga-ease);
	}
	.ga-btn:hover:not(:disabled) {
		background: var(--ga-primary);
		border-color: var(--ga-primary);
	}
	.ga-btn:disabled {
		opacity: 0.55;
		cursor: default;
	}
	.ga-btn--ghost {
		background: transparent;
		color: var(--ga-ink);
	}
	.ga-btn--ghost:hover:not(:disabled) {
		color: var(--ga-surface);
	}
	.ga-textbtn {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		min-height: 2.75rem;
		padding: 0.4rem 0.2rem;
		border: 0;
		background: none;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.ga-link {
		display: inline-flex;
		gap: 0.5rem;
		align-items: center;
		color: var(--ga-primary);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		text-decoration: none;
		background: linear-gradient(currentColor, currentColor) 0 100% / 100% 1px no-repeat;
		padding: 0.35rem 0 0.3rem;
		transition: background-size 0.5s var(--ga-ease);
	}
	.ga-link:hover {
		background-size: 30% 1px;
	}

	/* -------------------------------------------------------------- cover */
	.ga-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		background:
			radial-gradient(70% 60% at 72% -6%, rgb(255 253 248 / 0.9), rgb(255 253 248 / 0) 70%),
			linear-gradient(to bottom, #f1efea, var(--ga-wall) 55%, #e8e5de);
	}
	.ga-cover__stage {
		position: relative;
		display: flex;
		flex-direction: column;
		--floor: clamp(2.75rem, 8svh, 5.5rem);
		min-height: 100%;
		padding: clamp(1.1rem, 3vw, 2.1rem) var(--ga-pad)
			calc(var(--floor) + clamp(1.5rem, 4svh, 2.5rem));
		transform-origin: 58% 42%;
	}
	.ga-cover__stage::after {
		content: '';
		position: absolute;
		inset: auto 0 0;
		height: var(--floor);
		border-top: 1px solid rgb(31 31 29 / 0.1);
		background: linear-gradient(to bottom, #e2ded6, #d9d4ca);
		box-shadow: inset 0 6px 0 -5px rgb(255 255 255 / 0.6);
		animation: ga-fade-in 1.6s var(--ga-ease) 0.2s both;
	}
	.ga-cover__top {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding-bottom: 0.9rem;
		border-bottom: 1px solid var(--ga-line);
		font-size: 0.65rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--ga-muted);
	}
	.ga-cover__grid {
		flex: 1;
		display: grid;
		grid-template-areas: 'title' 'work' 'guest';
		align-content: center;
		gap: clamp(1.6rem, 4.2svh, 2.5rem);
		padding-top: clamp(1.25rem, 4svh, 2.5rem);
	}
	.ga-cover__title {
		grid-area: title;
		display: grid;
		gap: 0.9rem;
		min-width: 0;
	}
	.ga-cover__names {
		display: flex;
		flex-direction: column;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: min(4.25rem, calc((100vw - 2 * var(--ga-pad)) / (var(--name-len) * 0.56)));
		line-height: 1.02;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.ga-cover__name + .ga-cover__name {
		padding-left: 0.5em;
	}
	.ga-cover__run {
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		gap: 0.5rem 0.85rem;
		margin-top: 0.4rem;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.15rem;
	}
	.ga-cover__dash {
		width: 2rem;
		height: 1px;
		background: var(--ga-ink);
		opacity: 0.5;
	}
	.ga-cover__venue {
		font-size: 0.8rem;
		color: var(--ga-muted);
		letter-spacing: 0.02em;
	}
	.ga-cover__work {
		grid-area: work;
		display: flex;
		align-items: flex-end;
		gap: 1rem;
	}
	.ga-cover__art {
		flex: 0 0 auto;
		width: min(52vw, 28svh, 15rem);
	}
	.ga-cover__label {
		max-width: 11rem;
		margin-bottom: 0.5rem;
		padding: 0.7rem 0.8rem;
		font-size: 0.7rem;
	}
	.ga-cover__label .ga-plaque__title {
		font-size: 0.9rem;
	}
	.ga-cover__guest {
		grid-area: guest;
		display: grid;
		justify-items: start;
		gap: 0.35rem;
	}
	.ga-cover__to {
		font-size: 0.8rem;
		color: var(--ga-muted);
	}
	.ga-cover__recipient {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.5rem;
		line-height: 1.25;
		overflow-wrap: anywhere;
	}
	.ga-enter {
		display: inline-flex;
		align-items: center;
		gap: 1rem;
		min-height: 3.25rem;
		margin-top: 0.9rem;
		padding: 0.9rem 1.5rem 0.9rem 1.75rem;
		border: 1px solid var(--ga-ink);
		background: var(--ga-ink);
		color: var(--ga-wall);
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 0.5s var(--ga-ease),
			border-color 0.5s var(--ga-ease);
	}
	.ga-enter:hover:not(:disabled) {
		background: var(--ga-primary);
		border-color: var(--ga-primary);
	}
	.ga-enter:disabled {
		cursor: default;
	}
	.ga-enter__arrow {
		position: relative;
		width: 1.6rem;
		height: 1px;
		background: currentColor;
		transition: transform 0.5s var(--ga-ease);
	}
	.ga-enter__arrow::after {
		content: '';
		position: absolute;
		right: 0;
		top: -3px;
		width: 7px;
		height: 7px;
		border-top: 1px solid currentColor;
		border-right: 1px solid currentColor;
		transform: rotate(45deg);
		transform-origin: 100% 0;
	}
	.ga-enter:hover .ga-enter__arrow {
		transform: translateX(4px);
	}

	/* cover: lights come on */
	.ga-anim {
		animation: ga-rise 1.5s var(--ga-ease) both;
		animation-delay: calc(var(--d, 0) * 1ms);
	}
	.ga-cover .ga-art__light {
		animation: ga-fade-in 2.6s var(--ga-ease) 0.7s both;
	}
	.ga-cover .ga-art__veil {
		opacity: 0;
		animation: ga-fade-out 2.2s var(--ga-ease) 0.6s both;
	}
	.ga-cover__dim,
	.ga-cover__glow,
	.ga-cover__wash {
		position: fixed;
		inset: 0;
		pointer-events: none;
	}
	.ga-cover__dim {
		background: #2b2723;
		opacity: 0;
		animation: ga-lights-on 2s var(--ga-ease) 0.15s both;
	}
	.ga-cover__glow {
		background: radial-gradient(55% 60% at 60% 40%, #fffdf8, rgb(255 253 248 / 0) 75%);
		opacity: 0;
	}
	.ga-cover__wash {
		background: var(--ga-wall);
		opacity: 0;
	}
	/* opening: step forward into the lit gallery */
	.ga-cover.is-leaving .ga-cover__stage {
		animation: ga-step 1.15s cubic-bezier(0.55, 0, 0.3, 1) forwards;
	}
	.ga-cover.is-leaving .ga-cover__glow {
		animation: ga-glow 1.25s ease-in-out forwards;
	}
	.ga-cover.is-leaving .ga-cover__wash {
		animation: ga-fade-in 0.55s ease-in 0.7s forwards;
	}

	@keyframes ga-rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes ga-fade-in {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}
	@keyframes ga-fade-out {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
		}
	}
	@keyframes ga-lights-on {
		0% {
			opacity: 0.5;
		}
		100% {
			opacity: 0;
		}
	}
	@keyframes ga-step {
		0% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: scale(1.12) translateY(-1.5%);
		}
	}
	@keyframes ga-glow {
		0% {
			opacity: 0;
		}
		50% {
			opacity: 1;
		}
		100% {
			opacity: 0.6;
		}
	}

	/* ------------------------------------------------------------ content */
	.ga-content:focus {
		outline: none;
	}
	.ga-content [data-reveal] {
		transition:
			opacity 1.3s var(--ga-ease),
			transform 1.3s var(--ga-ease);
	}
	.ga-content [data-reveal]:not(:global(.is-in)) {
		opacity: 0;
		transform: translateY(18px);
	}

	.ga-room {
		position: relative;
		padding: clamp(5rem, 13vw, 9.5rem) var(--ga-pad);
	}
	.ga-room--alt {
		background:
			linear-gradient(to bottom, rgb(31 31 29 / 0.035), rgb(31 31 29 / 0) 3rem), var(--ga-wall-alt);
	}
	.ga-inner {
		width: 100%;
		max-width: var(--ga-max);
		margin-inline: auto;
	}
	.ga-head {
		display: grid;
		gap: 0.9rem;
		max-width: 40rem;
		margin-bottom: clamp(3rem, 8vw, 5.5rem);
	}
	.ga-head h2,
	.ga-desk__head h2,
	.ga-closing h2 {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: clamp(2.6rem, 6vw, 4.5rem);
		line-height: 1.02;
		letter-spacing: -0.02em;
	}
	.ga-head__sub {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(1.1rem, 1.7vw, 1.3rem);
		line-height: 1.4;
		color: var(--ga-muted);
	}

	/* intro */
	.ga-intro {
		padding: clamp(2.5rem, 8vw, 4rem) var(--ga-pad) clamp(5rem, 12vw, 9rem);
		background: radial-gradient(
			80% 50% at 70% 0%,
			rgb(255 253 248 / 0.85),
			rgb(255 253 248 / 0) 70%
		);
	}
	.ga-intro__grid {
		display: grid;
		grid-template-areas: 'head' 'work' 'lead';
		gap: clamp(2.5rem, 7vw, 3.5rem);
		max-width: var(--ga-max);
		margin-inline: auto;
	}
	.ga-intro__head {
		grid-area: head;
		display: grid;
		gap: 1rem;
	}
	.ga-intro__names {
		display: flex;
		flex-direction: column;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: min(3.5rem, calc((100vw - 2 * var(--ga-pad)) / (var(--name-len) * 0.56)));
		line-height: 1.04;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.ga-intro__names > span + span {
		padding-left: 0.5em;
	}
	.ga-intro__date {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: 1.15rem;
		color: var(--ga-muted);
	}
	.ga-intro__work {
		grid-area: work;
		display: grid;
		gap: 1.5rem;
		justify-items: center;
	}
	.ga-intro__art {
		width: min(100%, 22rem);
		padding-top: 1rem;
	}
	.ga-intro__label {
		justify-self: end;
		margin-right: 4%;
	}
	.ga-intro__lead {
		grid-area: lead;
		max-width: 34rem;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: clamp(1.2rem, 2.2vw, 1.45rem);
		line-height: 1.6;
	}
	.ga-walltext {
		display: grid;
		gap: 1.5rem;
		max-width: 46rem;
		margin: clamp(5rem, 13vw, 9rem) auto 0;
		padding-top: 2rem;
		border-top: 1px solid var(--ga-line);
	}
	.ga-walltext blockquote {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(1.25rem, 2.6vw, 1.75rem);
		line-height: 1.55;
		text-wrap: pretty;
	}

	/* couple */
	.ga-couple__wall {
		display: grid;
		gap: 2rem;
	}
	.ga-person {
		display: grid;
		gap: 1.6rem;
		justify-items: start;
	}
	.ga-person.is-second {
		justify-items: end;
	}
	.ga-person__art {
		width: min(76%, 22rem);
	}
	.ga-person__label {
		max-width: min(84%, 19rem);
	}
	.ga-person__name {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.6rem;
		line-height: 1.15;
		margin: 0.2rem 0 0.35rem;
	}
	.ga-couple__amp {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: 3.5rem;
		line-height: 1;
		color: var(--ga-primary);
		text-align: center;
		opacity: 0.8;
	}

	/* events */
	.ga-countdown {
		display: grid;
		gap: 1.1rem;
		margin-bottom: clamp(2.5rem, 6vw, 4rem);
		padding: 1.4rem 0;
		border-block: 1px solid var(--ga-line);
	}
	.ga-countdown__title {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: 1.1rem;
		color: var(--ga-muted);
	}
	.ga-countdown__cells {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
	.ga-countdown__cell {
		display: grid;
		gap: 0.2rem;
		padding-left: 0.9rem;
		border-left: 1px solid var(--ga-line);
	}
	.ga-countdown__cell:first-child {
		padding-left: 0;
		border-left: 0;
	}
	.ga-countdown__cell strong {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: clamp(2rem, 6vw, 3.25rem);
		line-height: 1;
		font-variant-numeric: lining-nums tabular-nums;
	}
	.ga-countdown__cell span {
		font-size: 0.65rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ga-muted);
	}
	.ga-events__list {
		display: grid;
		gap: 1.5rem;
	}
	.ga-event {
		display: grid;
		gap: 1.5rem;
		align-content: start;
		padding: clamp(1.5rem, 4vw, 2.5rem);
		background: var(--ga-surface);
		box-shadow: var(--ga-shadow-soft);
	}
	.ga-event__top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		padding-bottom: 1.25rem;
		border-bottom: 1px solid var(--ga-line);
	}
	.ga-event h3 {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: clamp(1.75rem, 3.5vw, 2.25rem);
		line-height: 1.1;
	}
	.ga-event__cal {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-shrink: 0;
	}
	.ga-event__day {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 2.6rem;
		line-height: 1;
		color: var(--ga-primary);
		font-variant-numeric: lining-nums;
	}
	.ga-event__month {
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		line-height: 1.5;
		color: var(--ga-muted);
	}
	.ga-event__rows {
		display: grid;
		gap: 0.85rem;
	}
	.ga-event__rows > div {
		display: grid;
		grid-template-columns: 5.5rem minmax(0, 1fr);
		gap: 1rem;
		align-items: baseline;
	}
	.ga-event__rows dt {
		font-size: 0.65rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ga-muted);
	}
	.ga-event__rows dd {
		font-size: 0.95rem;
		line-height: 1.55;
	}
	.ga-event .ga-link {
		justify-self: start;
	}

	/* story */
	.ga-story__list {
		display: grid;
		gap: clamp(4.5rem, 12vw, 8rem);
		padding: 0;
		list-style: none;
	}
	.ga-story__item {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 1.75rem;
	}
	.ga-story__item.is-alt {
		align-items: flex-end;
	}
	.ga-story__work {
		width: calc(var(--w, 100%) * 0.8);
	}
	.ga-story__label {
		max-width: min(88%, 21rem);
	}
	.ga-story__title {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: 1.45rem;
		line-height: 1.2;
		margin: 0.15rem 0 0.1rem;
	}
	.ga-story__text {
		font-size: 0.86rem;
		line-height: 1.65;
	}

	/* gallery: salon hang */
	.ga-salon {
		display: flex;
		flex-direction: column;
		gap: 3.25rem;
		container-type: inline-size;
	}
	.ga-salon__row {
		display: contents;
	}
	.ga-salon__item {
		display: grid;
		gap: 0.9rem;
		width: 78%;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
		cursor: zoom-in;
		-webkit-tap-highlight-color: transparent;
	}
	.ga-salon__item.is-wide {
		width: 90%;
	}
	.ga-salon__item.is-right {
		align-self: flex-end;
		justify-items: end;
	}
	.ga-salon__item .ga-art__frame {
		transition:
			transform 0.7s var(--ga-ease),
			box-shadow 0.7s var(--ga-ease);
	}
	.ga-salon__cap {
		font-size: 0.78rem;
		color: var(--ga-muted);
	}
	.ga-salon__cap i {
		font-size: 0.95rem;
		color: var(--ga-ink);
	}
	.ga-salon__key {
		margin-top: clamp(3rem, 7vw, 4.5rem);
	}

	/* guest desk */
	.ga-desk__no {
		margin-bottom: clamp(2.25rem, 6vw, 3.5rem);
	}
	.ga-desk__grid {
		display: grid;
		gap: clamp(4rem, 10vw, 5rem);
	}
	.ga-desk__col {
		display: grid;
		grid-template-rows: auto 1fr;
		gap: 2rem;
		min-width: 0;
	}
	.ga-desk__head {
		display: grid;
		gap: 0.75rem;
	}
	.ga-desk__head h2 {
		font-size: clamp(2.2rem, 4.6vw, 3.25rem);
	}
	.ga-desk__card {
		display: grid;
		align-content: center;
		padding: clamp(1.5rem, 4.5vw, 2.5rem);
		background: var(--ga-surface);
		box-shadow: var(--ga-shadow-soft);
	}
	.ga-desk__state {
		font-family: var(--ga-serif);
		font-style: italic;
		color: var(--ga-muted);
	}
	.ga-desk__notice {
		display: grid;
		justify-items: center;
		gap: 0.9rem;
		padding: 1rem 0 0.5rem;
		text-align: center;
	}
	.ga-desk__icon {
		width: 2.75rem;
		height: 2.75rem;
		margin-bottom: 0.4rem;
		fill: none;
		stroke: var(--ga-primary);
		stroke-width: 1;
		stroke-linejoin: round;
	}
	.ga-desk__message {
		max-width: 22rem;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.35rem;
		line-height: 1.45;
	}
	.ga-desk__hint {
		max-width: 22rem;
		font-size: 0.8rem;
		color: var(--ga-muted);
	}

	.ga-form {
		display: grid;
		gap: 1.75rem;
	}
	.ga-form__field {
		display: grid;
		gap: 0.5rem;
	}
	.ga-form label,
	.ga-form legend {
		font-size: 0.65rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ga-muted);
	}
	.ga-form__labelrow {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.ga-form__count {
		font-size: 0.72rem;
		color: var(--ga-muted);
		font-variant-numeric: tabular-nums;
	}
	.ga-form__guest,
	.ga-form textarea {
		width: 100%;
		border: 0;
		border-bottom: 1px solid var(--ga-line);
		border-radius: 0;
		background: transparent;
		padding: 0.5rem 0;
	}
	.ga-form__guest {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.5rem;
	}
	.ga-form textarea {
		resize: vertical;
		min-height: 7rem;
		padding: 0.6rem 0;
		font-size: 0.95rem;
		line-height: 2rem;
		background: repeating-linear-gradient(
			to bottom,
			transparent 0,
			transparent calc(2rem - 1px),
			var(--ga-line-soft) calc(2rem - 1px),
			var(--ga-line-soft) 2rem
		);
		background-position: 0 0.6rem;
	}
	.ga-form__guest:focus-visible,
	.ga-form textarea:focus-visible {
		outline: none;
		border-bottom-color: var(--ga-primary);
		box-shadow: 0 1px 0 var(--ga-primary);
	}
	.ga-form__choices {
		display: grid;
		gap: 0.6rem;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.ga-form__choices legend {
		margin-bottom: 0.75rem;
		padding: 0;
	}
	.ga-form__choices label {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.85rem;
		padding: 0.9rem 1rem;
		border: 1px solid var(--ga-line);
		font-size: 0.95rem;
		font-weight: 400;
		letter-spacing: 0;
		text-transform: none;
		color: var(--ga-ink);
		cursor: pointer;
		transition:
			border-color 0.4s var(--ga-ease),
			background-color 0.4s var(--ga-ease);
	}
	.ga-form__choices label.chosen {
		border-color: var(--ga-primary);
		background: rgb(74 85 96 / 0.06);
	}
	.ga-form__choices input {
		appearance: none;
		flex: 0 0 auto;
		width: 1rem;
		height: 1rem;
		margin: 0;
		border: 1px solid var(--ga-ink);
		border-radius: 50%;
		display: grid;
		place-items: center;
	}
	.ga-form__choices input::after {
		content: '';
		width: 0.5rem;
		height: 0.5rem;
		border-radius: 50%;
		background: var(--ga-primary);
		transform: scale(0);
		transition: transform 0.35s var(--ga-ease);
	}
	.ga-form__choices input:checked::after {
		transform: scale(1);
	}
	.ga-form__choices label:has(input:focus-visible) {
		outline: 2px solid var(--ga-primary);
		outline-offset: 3px;
	}
	.ga-form__choices input:focus-visible {
		outline: none;
	}
	.ga-form .ga-btn {
		justify-self: start;
	}
	.ga-form__note {
		font-size: 0.88rem;
		color: var(--ga-primary);
	}
	.ga-form__note.is-error {
		color: #8a3b2e;
	}

	.ga-book {
		max-height: 30rem;
		overflow-y: auto;
		padding: 0.5rem clamp(1.25rem, 4vw, 2.25rem);
		background: var(--ga-mat);
		box-shadow:
			var(--ga-shadow-soft),
			inset 3px 0 0 var(--ga-accent);
		scrollbar-width: thin;
		scrollbar-color: var(--ga-accent) transparent;
	}
	.ga-book__entry {
		display: grid;
		gap: 0.5rem;
		padding: 1.4rem 0;
		border-bottom: 1px solid var(--ga-line-soft);
	}
	.ga-book__entry:last-of-type {
		border-bottom: 0;
	}
	.ga-book__meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.25rem 1rem;
	}
	.ga-book__meta h3 {
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: 1.25rem;
		line-height: 1.25;
		overflow-wrap: anywhere;
	}
	.ga-book__meta span {
		font-size: 0.62rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ga-primary);
	}
	.ga-book__entry p {
		font-size: 0.92rem;
		line-height: 1.65;
		overflow-wrap: anywhere;
	}
	.ga-book__state {
		padding: 1.5rem 0;
		font-family: var(--ga-serif);
		font-style: italic;
		color: var(--ga-muted);
	}
	.ga-book__empty {
		padding: 3.5rem 0;
		text-align: center;
		font-size: 1.25rem;
		color: var(--ga-ink);
	}
	.ga-book__empty span {
		font-size: 0.95rem;
		color: var(--ga-muted);
	}
	.ga-book > .ga-btn {
		margin-bottom: 1.5rem;
	}

	/* gifts */
	.ga-gift__grid {
		display: grid;
		gap: 0;
	}
	.ga-gift__text {
		max-width: 28rem;
		margin-top: -1.5rem;
		margin-bottom: 3rem;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: 1.2rem;
		line-height: 1.6;
	}
	.ga-gift__cards {
		display: grid;
		gap: 1.25rem;
	}
	.ga-gift__card {
		display: grid;
		gap: 0.35rem;
		justify-items: start;
		padding: clamp(1.5rem, 4vw, 2.25rem);
		background: var(--ga-surface);
		box-shadow: var(--ga-shadow-soft);
	}
	.ga-gift__card h3 {
		font-size: 0.68rem;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--ga-primary);
	}
	.ga-gift__number {
		margin-top: 0.4rem;
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: clamp(1.6rem, 4vw, 2rem);
		letter-spacing: 0.04em;
		font-variant-numeric: lining-nums;
		overflow-wrap: anywhere;
	}
	.ga-gift__owner {
		font-size: 0.88rem;
		color: var(--ga-muted);
	}
	.ga-gift__card .ga-btn {
		margin-top: 1.1rem;
		min-height: 2.75rem;
		padding: 0.6rem 1.2rem;
	}
	.ga-gift__status {
		min-height: 1.5rem;
		font-size: 0.88rem;
		color: var(--ga-primary);
	}

	/* closing */
	.ga-closing {
		position: relative;
		padding: clamp(6rem, 16vw, 11rem) var(--ga-pad) 0;
		background: radial-gradient(
			60% 50% at 50% 0%,
			rgb(255 253 248 / 0.9),
			rgb(255 253 248 / 0) 75%
		);
		text-align: center;
	}
	.ga-closing__inner {
		display: grid;
		justify-items: center;
		gap: 1.4rem;
		max-width: 38rem;
		margin: 0 auto;
		padding-bottom: clamp(5rem, 12vw, 8rem);
	}
	.ga-closing .ga-head__no::after {
		content: '';
		width: 1.75rem;
		height: 1px;
		background: currentColor;
		opacity: 0.55;
	}
	.ga-closing__text {
		font-family: var(--ga-serif);
		font-weight: 300;
		font-size: clamp(1.15rem, 2vw, 1.35rem);
		line-height: 1.65;
	}
	.ga-closing__couple {
		margin-top: 1rem;
		font-family: var(--ga-serif);
		font-style: italic;
		font-weight: 300;
		font-size: clamp(1.8rem, 4vw, 2.5rem);
		color: var(--ga-primary);
	}
	.ga-closing__dot {
		margin-inline: 0.6em;
	}
	.ga-closing__colophon {
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		color: var(--ga-muted);
	}
	.ga-closing__floor {
		height: clamp(4.5rem, 12vw, 7rem);
		margin: 0 calc(-1 * var(--ga-pad));
		border-top: 1px solid rgb(31 31 29 / 0.1);
		background: linear-gradient(to bottom, #e2ded6, #d9d4ca);
		box-shadow: inset 0 6px 0 -5px rgb(255 255 255 / 0.6);
	}

	/* lightbox */
	.ga-lightbox {
		width: 100vw;
		max-width: none;
		height: 100vh;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background:
			radial-gradient(60% 50% at 50% 0%, rgb(255 253 248 / 0.9), rgb(255 253 248 / 0) 75%),
			var(--ga-wall);
		color: var(--ga-ink);
		font-family: var(--ga-sans);
	}
	.ga-lightbox::backdrop {
		background: rgb(239 237 232 / 0.92);
	}
	.ga-lightbox__inner {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 1rem;
		height: 100%;
		padding: 0.75rem var(--ga-pad) 1rem;
	}
	.ga-lightbox__bar,
	.ga-lightbox__nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}
	.ga-lightbox__bar {
		border-bottom: 1px solid var(--ga-line);
	}
	.ga-lightbox__count {
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ga-muted);
	}
	.ga-lightbox__x {
		position: relative;
		width: 0.9rem;
		height: 0.9rem;
	}
	.ga-lightbox__x::before,
	.ga-lightbox__x::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 50%;
		width: 1rem;
		height: 1px;
		background: currentColor;
		transform: translate(-50%, -50%) rotate(45deg);
	}
	.ga-lightbox__x::after {
		transform: translate(-50%, -50%) rotate(-45deg);
	}
	.ga-lightbox__work {
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: 1.25rem;
		min-height: 0;
	}
	.ga-lightbox__frame {
		display: block;
		flex: 0 1 auto;
		max-width: 100%;
		padding: clamp(0.6rem, 2.5vw, 1.75rem);
		background: var(--ga-mat);
		box-shadow: var(--ga-shadow);
	}
	.ga-lightbox__frame img {
		display: block;
		width: auto;
		height: auto;
		max-width: min(100%, 70rem);
		max-height: calc(100dvh - 18.5rem);
		animation: ga-fade-in 0.7s var(--ga-ease);
	}
	.ga-lightbox__label {
		display: grid;
		justify-items: center;
		gap: 0.15rem;
		text-align: center;
		font-size: 0.78rem;
	}
	.ga-lightbox__nav {
		border-top: 1px solid var(--ga-line);
	}

	/* music */
	.ga-music {
		position: fixed;
		right: clamp(1rem, 3vw, 2rem);
		bottom: clamp(1rem, 3vw, 2rem);
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		padding: 0;
		border: 1px solid var(--ga-line);
		border-radius: 50%;
		background: rgb(255 255 255 / 0.92);
		box-shadow: var(--ga-shadow-soft);
		color: var(--ga-ink);
		cursor: pointer;
	}
	.ga-music svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.ga-music__wave {
		opacity: 0.25;
		transition: opacity 0.5s var(--ga-ease);
	}
	.ga-music.is-playing .ga-music__wave {
		opacity: 1;
		animation: ga-breathe 2.4s ease-in-out infinite;
	}
	.ga-music.is-playing .ga-music__wave.is-far {
		animation-delay: 0.4s;
	}
	@keyframes ga-breathe {
		50% {
			opacity: 0.35;
		}
	}

	/* ----------------------------------------------------- tablet (≥ 700) */
	@media (min-width: 700px) {
		.ga-cover__grid {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
			grid-template-areas:
				'title work'
				'guest work';
			align-content: center;
			align-items: end;
			column-gap: clamp(2.5rem, 7vw, 8rem);
			row-gap: clamp(2rem, 5svh, 3.5rem);
		}
		.ga-cover__names {
			font-size: min(8rem, 15svh + 2rem, calc(44vw / (var(--name-len) * 0.56)));
			line-height: 0.98;
		}
		.ga-cover__guest {
			align-self: start;
		}
		.ga-cover__work {
			align-self: center;
			flex-direction: column;
			align-items: center;
			gap: 1.75rem;
		}
		.ga-cover__art {
			width: min(100%, 22rem, 44svh);
		}
		.ga-cover__label {
			align-self: flex-end;
			margin: 0;
		}
		.ga-intro__names {
			font-size: min(5.5rem, calc((100vw - 2 * var(--ga-pad)) / (var(--name-len) * 0.56)));
		}
		.ga-couple__wall {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			gap: clamp(1.5rem, 3vw, 3rem);
		}
		.ga-person,
		.ga-person.is-second {
			justify-items: center;
		}
		.ga-person__art {
			width: min(100%, 23rem);
		}
		.ga-person__label {
			justify-self: center;
			width: min(100%, 23rem);
			max-width: none;
		}
		.ga-couple__amp {
			align-self: start;
			margin-top: 13vw;
			font-size: 4rem;
		}
		.ga-events__list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.ga-story__work {
			width: calc(var(--w, 100%) * 0.66);
		}
		.ga-salon {
			gap: clamp(2rem, 5cqi, 4rem);
		}
		.ga-salon__row {
			--row: min(25rem, 31cqi);
			display: flex;
			justify-content: center;
			align-items: center;
			gap: 4cqi;
		}
		.ga-salon__row[data-count='2'] {
			--row: min(31rem, 38cqi);
		}
		.ga-salon__row[data-count='1'] {
			--row: min(34rem, 46cqi);
		}
		.ga-salon__row.is-shift {
			transform: translateX(3cqi);
		}
		.ga-salon__item,
		.ga-salon__item.is-wide {
			width: calc(var(--row) * var(--h) * var(--arn));
			flex: 0 0 auto;
		}
		.ga-salon__item.is-right {
			align-self: auto;
		}
		.ga-salon__cap {
			display: none;
		}
		.ga-salon__key {
			margin-inline: auto;
		}
		.ga-salon__item:hover .ga-art__frame {
			transform: translateY(-4px);
			box-shadow:
				0 1px 1px rgb(38 30 22 / 0.08),
				0 14px 20px -8px rgb(38 30 22 / 0.22),
				0 40px 60px -26px rgb(38 30 22 / 0.38);
		}
		.ga-gift__cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.ga-gift__status {
			grid-column: 1 / -1;
		}
	}

	/* ---------------------------------------------------- desktop (≥ 1000) */
	@media (min-width: 1000px) {
		.ga-cover__names {
			font-size: min(10rem, 15svh + 2rem, calc(50vw / (var(--name-len) * 0.56)));
		}
		.ga-cover__run {
			font-size: 1.4rem;
		}
		.ga-cover__art {
			width: min(100%, 28rem, 50svh);
		}

		.ga-intro {
			padding-top: clamp(2rem, 5vw, 3.5rem);
		}
		.ga-intro__grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			grid-template-areas:
				'head work'
				'lead work';
			column-gap: clamp(3rem, 7vw, 7rem);
			row-gap: 2.5rem;
			align-items: end;
			min-height: min(calc(100svh - 6rem), 56rem);
		}
		.ga-intro__head {
			align-self: end;
		}
		.ga-intro__names {
			font-size: min(6.5rem, calc(40vw / (var(--name-len) * 0.56)));
		}
		.ga-intro__lead {
			align-self: start;
		}
		.ga-intro__work {
			align-self: center;
			grid-template-columns: minmax(0, 1fr) auto;
			align-items: end;
			gap: 2rem;
		}
		.ga-intro__art {
			width: min(100%, 30rem, calc((100svh - 12rem) * 0.6));
			justify-self: end;
			padding-top: 0;
		}
		.ga-intro__label {
			justify-self: start;
			margin: 0 0 2.5rem;
			max-width: 13rem;
		}

		.ga-head {
			margin-bottom: 5.5rem;
		}
		.ga-couple__amp {
			margin-top: min(13rem, 15vw);
			font-size: 5rem;
		}

		.ga-story__item,
		.ga-story__item.is-alt {
			display: grid;
			grid-template-columns: repeat(12, minmax(0, 1fr));
			column-gap: clamp(1.5rem, 3vw, 3rem);
			align-items: end;
		}
		.ga-story__work {
			grid-row: 1;
			grid-column: 2 / 7;
			width: var(--w, 100%);
			justify-self: end;
		}
		.ga-story__label {
			grid-row: 1;
			grid-column: 7 / 11;
			margin-bottom: 3rem;
		}
		.ga-story__item.is-alt .ga-story__work {
			grid-column: 7 / 12;
			justify-self: start;
		}
		.ga-story__item.is-alt .ga-story__label {
			grid-column: 3 / 7;
			justify-self: end;
		}

		.ga-desk__grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: clamp(3rem, 6vw, 6rem);
		}

		.ga-gift__grid {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
			column-gap: clamp(3rem, 6vw, 6rem);
			align-items: start;
		}
		.ga-gift__text {
			margin-bottom: 0;
		}
		.ga-gift__cards {
			grid-template-columns: minmax(0, 1fr);
			padding-top: 2rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.galeri-theme *,
		.galeri-theme *::before,
		.galeri-theme *::after {
			animation-duration: 1ms !important;
			animation-delay: 0ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 1ms !important;
			transition-delay: 0ms !important;
		}
		.ga-content [data-reveal]:not(:global(.is-in)) {
			opacity: 1;
			transform: none;
		}
		[data-reveal]:not(:global(.is-in)) .ga-art__veil {
			opacity: 0;
		}
		[data-reveal]:not(:global(.is-in)) .ga-art__light {
			opacity: 1;
		}
		.ga-salon__row.is-shift {
			transform: none;
		}
	}
</style>
