<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import HerbariumCover from './HerbariumCover.svelte';
	import HerbariumSpecimen from './HerbariumSpecimen.svelte';
	import { herbariumDate } from './botany.js';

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

	const accession = $derived(herbariumDate(kit.targetDate) || kit.initials);
	const year = $derived(kit.calendar?.monthYear.split(' ').pop() ?? '');
	const place = $derived.by(() => {
		const parts = (wedding.address || '')
			.replace(/\(.*?\)/g, '')
			.split(',')
			.map((part) => part.trim())
			.filter(Boolean);
		// Only a multi-part address has a city segment ("Venue, City, Province"); otherwise omit it.
		return parts.length > 1 ? parts[1] : '';
	});
	const herbDate = $derived(herbariumDate(kit.targetDate));
	/** Optional label rows: shown only when the wedding data provides them. */
	const collected = $derived(
		[
			['Tanggal', herbDate],
			['Lokasi', place]
		].filter((row): row is [string, string] => Boolean(row[1]))
	);
	const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x', 'xi', 'xii'];
	const roman = (n: number) => ROMAN[n] ?? String(n + 1);
	const ARROWS = {
		down: 'M6 6c18 2 36 10 44 34m-9-6 9 7 3-11',
		left: 'M74 10C54 4 26 8 12 30m1-12-2 13 12 1',
		up: 'M8 44c14-4 34-12 46-36m-10 3 10-4 2 11'
	};

	/** Scroll-linked growth of the story stem (rAF-throttled, passive). */
	const growOnScroll: Attachment<HTMLElement> = (element) => {
		if (kit.reducedMotion) {
			element.style.setProperty('--draw', '1');
			return;
		}
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const progress = (window.innerHeight * 0.72 - rect.top) / Math.max(rect.height, 1);
			element.style.setProperty('--draw', Math.min(1, Math.max(0, progress)).toFixed(3));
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

{#snippet head(no: string, title: string)}
	<div class="hb-head" aria-hidden="true">
		<span>Herbarium {kit.initials}</span>
		<span class="hb-head-title">{title}</span>
		<span>Lembar {no}</span>
	</div>
{/snippet}

{#snippet label(no: string, latin: string, rows: [string, string][])}
	<div class="hb-label">
		<p class="hb-label-top"><span>Herbarium</span><span>No. {no}</span></p>
		<p class="hb-label-latin hb-type" style="--i:0"><i>{latin}</i></p>
		<dl>
			{#each rows as [key, value], index (key)}
				<div class="hb-type" style="--i:{index + 1}">
					<dt>{key}</dt>
					<dd>{value}</dd>
				</div>
			{/each}
		</dl>
	</div>
{/snippet}

{#snippet arrow(kind: keyof typeof ARROWS)}
	<svg class="hb-arrow hb-arrow-{kind}" viewBox="0 0 80 50" aria-hidden="true" focusable="false">
		<path pathLength="1" d={ARROWS[kind]} />
	</svg>
{/snippet}

{#snippet stamp(word: string, id: string)}
	<svg class="hb-stamp" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
		<defs>
			<path id="{uid}-{id}" d="M60 60m-45 0a45 45 0 1 1 90 0a45 45 0 1 1-90 0" />
		</defs>
		<circle cx="60" cy="60" r="56" />
		<circle cx="60" cy="60" r="34" />
		<text class="hb-stamp-ring"
			><textPath href="#{uid}-{id}" textLength="276" lengthAdjust="spacing"
				>HERBARIUM · {kit.initials} · {year || accession} · KOLEKSI PRIBADI ·</textPath
			></text
		>
		<text class="hb-stamp-word" x="60" y="64" text-anchor="middle">{word}</text>
	</svg>
{/snippet}

{#snippet bow()}
	<svg class="hb-bow" viewBox="0 0 120 92" aria-hidden="true" focusable="false">
		<path
			class="hb-bow-under"
			d="M60 40C40 8 6 12 13 34c6 19 33 13 47 6M60 40c20-32 54-28 47-6-6 19-33 13-47 6M60 40c-8 16-15 30-26 48M60 40c7 18 16 30 30 44"
		/>
		<path
			class="hb-bow-top"
			d="M60 40C40 8 6 12 13 34c6 19 33 13 47 6M60 40c20-32 54-28 47-6-6 19-33 13-47 6M60 40c-8 16-15 30-26 48M60 40c7 18 16 30 30 44"
		/>
		<ellipse cx="60" cy="40" rx="6.5" ry="5" />
	</svg>
{/snippet}

<main class="herbarium-theme" class:is-open={kit.opened}>
	{#if kit.coverVisible}
		<HerbariumCover {kit} {accession} {place} />
	{/if}

	{#if kit.opened}
		<div class="hb-content" tabindex="-1" {@attach kit.reveal}>
			<!-- ============================================================ 01 hero -->
			<section class="hb-sheet hb-hero" aria-label="Pembuka">
				<div class="hb-tuck hb-tuck-hero" aria-hidden="true">
					<HerbariumSpecimen kind="olive" />
				</div>
				<div class="hb-tuck hb-tuck-hero-b" aria-hidden="true">
					<HerbariumSpecimen kind="petals" />
				</div>
				{@render head('01', 'Lembar Pembuka')}
				<div class="hb-hero-grid">
					<div class="hb-hero-plate" data-reveal>
						<div class="hb-hero-gyps hb-grow"><HerbariumSpecimen kind="gypsophila" /></div>
						<figure class="hb-mount hb-hero-photo">
							{#if ok('cover', wedding.cover_url)}
								<img
									src={wedding.cover_url}
									alt={kit.couple}
									width="1200"
									height="1500"
									onerror={broken('cover')}
								/>
							{:else}
								<div class="hb-fallback"><span>{kit.initials}</span></div>
							{/if}
							<span class="hb-tape hb-tape-tl" aria-hidden="true"></span>
							<span class="hb-tape hb-tape-br" aria-hidden="true"></span>
						</figure>
						<div class="hb-hero-rose hb-grow"><HerbariumSpecimen kind="rose" /></div>
					</div>

					<div class="hb-hero-copy" data-reveal>
						<div class="hb-hero-stamp">{@render stamp('No. 001', 'hero')}</div>
						<p class="hb-eyebrow">Specimen No. 001 &middot; Undangan Pernikahan</p>
						<h2 class="hb-hero-names">
							<span>{kit.groom}</span>
							<span class="hb-amp">&amp;</span>
							<span>{kit.bride}</span>
						</h2>
						<p class="hb-latin"><i>Rosa conjugalis</i> &mdash; var. {kit.initials}</p>
						<div class="hb-hero-date">
							<p class="hb-note hb-hero-note">hari yang kami nantikan</p>
							{@render arrow('down')}
							<p class="hb-hero-day">{kit.eventDate.date}</p>
						</div>
						<p class="hb-hero-intro">
							Dengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk turut menyaksikan dan
							mendoakan hari pernikahan kami.
						</p>
					</div>

					<div class="hb-hero-label" data-reveal>
						{@render label('001', 'Rosa conjugalis', [
							['Famili', kit.couple],
							['Dikumpulkan', 'oleh kedua keluarga'],
							...collected
						])}
					</div>
				</div>
			</section>

			<!-- ============================================================ 02 quote -->
			{#if wedding.quote}
				<section class="hb-sheet hb-quote" aria-label="Kutipan">
					{@render head('02', 'Catatan')}
					<div class="hb-quote-grid">
						<div class="hb-quote-fern" data-reveal aria-hidden="true">
							<div class="hb-grow"><HerbariumSpecimen kind="fern" /></div>
							<div class="hb-glassine"></div>
							<span class="hb-tape hb-tape-stem"></span>
						</div>
						<figure class="hb-quote-text" data-reveal>
							<p class="hb-eyebrow">Catatan No. 002 &middot; Ayat yang kami pegang</p>
							<blockquote>{wedding.quote}</blockquote>
							<figcaption class="hb-note">disalin dengan tangan, untuk selalu diingat</figcaption>
						</figure>
					</div>
				</section>
			{/if}

			<!-- ============================================================ 03 couple -->
			<section class="hb-sheet hb-couple" aria-labelledby="hb-couple-title">
				{@render head('03', 'Dua Spesimen')}
				<header class="hb-section-head hb-center" data-reveal>
					<p class="hb-eyebrow">Specimina duo &middot; No. 003</p>
					<h2 id="hb-couple-title">Mempelai</h2>
					<p class="hb-lede">
						Dua insan yang tumbuh di taman yang berbeda, kini disatukan dalam satu lembar kehidupan.
					</p>
				</header>
				<div class="hb-couple-grid">
					{#each kit.people as person, index (person.key)}
						<article class="hb-person hb-person-{person.key}" aria-label={person.role} data-reveal>
							<div class="hb-person-plate">
								<figure class="hb-mount hb-person-photo">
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
										<div class="hb-fallback"><span>{person.name.charAt(0)}</span></div>
									{/if}
									<span class="hb-tape hb-tape-top" aria-hidden="true"></span>
								</figure>
								<div class="hb-person-sprig hb-grow" aria-hidden="true">
									<HerbariumSpecimen kind={index ? 'daisy' : 'olive'} />
								</div>
							</div>
							<p class="hb-person-no">
								No. 003-{index ? 'B' : 'A'} &middot;
								<i>{index ? 'Bellis sponsa' : 'Olea sponsus'}</i>
							</p>
							<p class="hb-person-role">{person.role}</p>
							<h3>{person.name}</h3>
							{#if person.parents}
								<p class="hb-person-parents">
									{person.relationship}<br />{person.parents}
								</p>
							{/if}
						</article>
						{#if index === 0}
							<p class="hb-couple-amp" aria-hidden="true">&amp;</p>
						{/if}
					{/each}
				</div>
			</section>

			<!-- ============================================================ 04 events -->
			<section class="hb-sheet hb-events" aria-labelledby="hb-events-title">
				<div class="hb-tuck hb-tuck-events" aria-hidden="true">
					<HerbariumSpecimen kind="leaf" />
				</div>
				{@render head('04', 'Catatan Lapangan')}
				<div class="hb-events-sprig hb-grow" data-reveal aria-hidden="true">
					<HerbariumSpecimen kind="lavender" />
					<span class="hb-tape hb-tape-stem"></span>
				</div>
				<header class="hb-section-head" data-reveal>
					<p class="hb-eyebrow">Tempus et locus &middot; No. 004</p>
					<h2 id="hb-events-title">Waktu &amp; Tempat</h2>
					<p class="hb-lede">Dengan hormat, kami menantikan kehadiran Anda pada:</p>
				</header>

				{#if kit.targetDate}
					<div class="hb-count-wrap" data-reveal>
						<div class="hb-count" role="timer" aria-label="Hitung mundur hari bahagia">
							{#each kit.countdownItems as item, index (item.label)}
								<div class="hb-packet" style="--i:{index}">
									<strong>{pad(item.value)}</strong>
									<span>{item.label}</span>
								</div>
							{/each}
						</div>
						<p class="hb-note hb-count-note">menghitung hari, satu per satu</p>
					</div>
				{/if}

				<div class="hb-cards">
					{#each kit.events as event, index (event.key)}
						<article class="hb-card" data-reveal style="--i:{index}">
							<header class="hb-card-head">
								<h3>{event.label}</h3>
								<span>Kartu {index + 1}/2</span>
							</header>
							{#if event.calendar}
								<p class="hb-card-day">
									<strong>{event.calendar.day}</strong>
									<span>{event.calendar.weekday}<br />{event.calendar.monthYear}</span>
								</p>
							{/if}
							<dl class="hb-card-rows">
								{#if !event.calendar}
									<div>
										<dt>Tanggal</dt>
										<dd>{event.date.date}</dd>
									</div>
								{/if}
								<div>
									<dt>Pukul</dt>
									<dd class="hb-card-time">{event.date.time}</dd>
								</div>
								{#if event.address}
									<div>
										<dt>Tempat</dt>
										<dd>{event.address}</dd>
									</div>
								{/if}
							</dl>
							{#if event.maps}
								<a class="hb-link" href={event.maps} target="_blank" rel="noopener noreferrer">
									Buka Google Maps <span aria-hidden="true">&rarr;</span>
								</a>
							{/if}
							<span class="hb-card-hole" aria-hidden="true"></span>
						</article>
					{/each}
				</div>
			</section>

			<!-- ============================================================ 05 story -->
			{#if wedding.stories.length}
				<section class="hb-sheet hb-story" aria-labelledby="hb-story-title">
					<div class="hb-tuck hb-tuck-story" aria-hidden="true">
						<HerbariumSpecimen kind="fern" />
					</div>
					{@render head('05', 'Jurnal')}
					<header class="hb-section-head hb-center" data-reveal>
						<p class="hb-eyebrow">Diarium &middot; No. 005</p>
						<h2 id="hb-story-title">Kisah Kami</h2>
						<p class="hb-lede">Dicatat perlahan, seperti bunga yang ditekan di antara halaman.</p>
					</header>
					<div class="hb-story-wrap" {@attach growOnScroll}>
						<span class="hb-stem" aria-hidden="true"></span>
						<ol class="hb-story-list">
							{#each wedding.stories as story, index (story.id)}
								<li class="hb-entry" class:is-flip={index % 2 === 1} data-reveal>
									<span class="hb-node" aria-hidden="true">
										<svg viewBox="0 0 64 40" focusable="false">
											<path
												class="hb-node-leaf"
												d="M32 22C24 8 10 6 2 10c6 10 18 14 30 12ZM32 22c8-14 22-16 30-12-6 10-18 14-30 12Z"
											/>
											<path
												class="hb-node-vein"
												d="M32 22C22 14 12 11 4 10M32 22c10-8 20-11 28-12"
											/>
											<circle cx="32" cy="22" r="4" />
										</svg>
									</span>
									<div class="hb-entry-media">
										{#if ok(story.id, story.image_url)}
											<figure class="hb-mount hb-entry-photo">
												<img
													src={story.image_url}
													alt=""
													loading="lazy"
													decoding="async"
													width="640"
													height="480"
													onerror={broken(story.id)}
												/>
												<span class="hb-tape hb-tape-tl" aria-hidden="true"></span>
												<span class="hb-tape hb-tape-br" aria-hidden="true"></span>
											</figure>
										{:else}
											<div class="hb-entry-sprig hb-grow" aria-hidden="true">
												<HerbariumSpecimen kind={index % 2 ? 'leaf' : 'olive'} />
											</div>
										{/if}
									</div>
									<div class="hb-entry-text">
										<p class="hb-entry-date">
											<span class="hb-entry-no">{roman(index)}.</span>
											{#if story.date}
												<span>{herbariumDate(story.date, 'UTC')}</span>
												<span class="hb-entry-long">{formatStoryDate(story.date)}</span>
											{/if}
										</p>
										<h3>{story.title}</h3>
										<p class="hb-entry-body">{story.content}</p>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			<!-- ============================================================ 06 gallery -->
			{#if wedding.gallery.length}
				<section class="hb-sheet hb-gallery" aria-labelledby="hb-gallery-title">
					{@render head('06', 'Lampiran Foto')}
					<header class="hb-section-head" data-reveal>
						<p class="hb-eyebrow">Tabulae &middot; No. 006</p>
						<h2 id="hb-gallery-title">Galeri</h2>
						<p class="hb-lede">Potongan kenangan yang kami tempel satu per satu.</p>
					</header>
					<p class="hb-note hb-gallery-note" data-reveal>
						ketuk untuk melihat lebih dekat {@render arrow('down')}
					</p>
					<div class="hb-plates">
						{#each wedding.gallery as photo, index (index)}
							<figure class="hb-plate" data-reveal style="--i:{index % 4}">
								<button
									type="button"
									class="hb-plate-btn"
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<span class="hb-mount hb-plate-mount">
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
								<span class="hb-tape hb-tape-top" aria-hidden="true"></span>
								<figcaption>Fig. {index + 1}</figcaption>
							</figure>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ============================================================ 07–08 rsvp + wishes -->
			<div class="hb-pair">
				<section class="hb-sheet hb-rsvp" aria-labelledby="hb-rsvp-title">
					{@render head('07', 'Formulir Tamu')}
					<header class="hb-section-head" data-reveal>
						<p class="hb-eyebrow">Formula hospitis &middot; No. 007</p>
						<h2 id="hb-rsvp-title">Konfirmasi Kehadiran</h2>
						<p class="hb-lede">
							Mohon kesediaan Bapak/Ibu/Saudara/i untuk mengisi formulir berikut.
						</p>
					</header>
					<div class="hb-form-wrap" data-reveal>
						{#if rsvp.loading}
							<p class="hb-state" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<p class="hb-state">Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
						{:else if !rsvp.guest}
							<p class="hb-state" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="hb-btn-line" onclick={rsvp.loadGuest}>Coba lagi</button>
						{:else}
							<form class="hb-form" onsubmit={rsvp.submit}>
								<div class="hb-field">
									<label for="hb-guest-name">Nama tamu</label>
									<input id="hb-guest-name" class="hb-input" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="hb-choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="hb-choice" class:chosen={rsvp.attendance === 'attending'}>
										<input
											class="hb-radio"
											type="radio"
											name="hb-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/>
										<span class="hb-box" aria-hidden="true">
											<svg viewBox="0 0 28 24" focusable="false"
												><path pathLength="1" d="M3 13c3 2 5 5 7 8 4-8 9-14 16-19" /></svg
											>
										</span>
										<span>Ya, saya hadir</span>
									</label>
									<label class="hb-choice" class:chosen={rsvp.attendance === 'not_attending'}>
										<input
											class="hb-radio"
											type="radio"
											name="hb-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/>
										<span class="hb-box" aria-hidden="true">
											<svg viewBox="0 0 28 24" focusable="false"
												><path pathLength="1" d="M3 13c3 2 5 5 7 8 4-8 9-14 16-19" /></svg
											>
										</span>
										<span>Maaf, tidak bisa hadir</span>
									</label>
								</fieldset>
								<div class="hb-field">
									<div class="hb-field-top">
										<label for="hb-message">Ucapan &amp; Doa</label>
										<span>{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="hb-message"
										class="hb-input hb-textarea"
										rows="5"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<div class="hb-submit-row">
									<button class="hb-submit" type="submit" disabled={rsvp.sending}
										>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
									>
									<div class="hb-rsvp-stamp">{@render stamp('DITERIMA', 'rsvp')}</div>
								</div>
								{#if rsvp.errorMessage}<p class="hb-alert" role="alert">{rsvp.errorMessage}</p>{/if}
								{#if rsvp.feedback}<p class="hb-feedback" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="hb-sheet hb-wishes" aria-labelledby="hb-wishes-title">
					{@render head('08', 'Catatan Tamu')}
					<header class="hb-section-head" data-reveal>
						<p class="hb-eyebrow">Notae hospitum &middot; No. 008</p>
						<h2 id="hb-wishes-title">Ucapan &amp; Doa</h2>
					</header>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="hb-wish-list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="hb-wish">
								<header>
									<h3>{wish.name}</h3>
									<span class="hb-wish-status hb-wish-{wish.rsvp_status}"
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</header>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="hb-state" role="status">Memuat ucapan...</p>{/if}
						{#if rsvp.messagesError}
							<p class="hb-state" role="alert">{rsvp.messagesError}</p>
							<button type="button" class="hb-btn-line" onclick={rsvp.retryMessages}
								>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}
							<p class="hb-state">Belum ada ucapan.</p>
						{/if}
					</div>
				</section>
			</div>

			<!-- ============================================================ 09 gifts -->
			{#if kit.showGifts}
				<section class="hb-sheet hb-gifts" aria-labelledby="hb-gift-title">
					{@render head('09', 'Amplop')}
					<header class="hb-section-head" data-reveal>
						<p class="hb-eyebrow">Donum &middot; No. 009</p>
						<h2 id="hb-gift-title">Tanda Kasih</h2>
						<p class="hb-lede">
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
					</header>
					<div class="hb-envelopes">
						{#each kit.gifts as gift, index (index)}
							<article class="hb-envelope" data-reveal style="--i:{index}">
								<div class="hb-envelope-leaf" aria-hidden="true">
									<HerbariumSpecimen kind={index % 2 ? 'petals' : 'leaf'} />
								</div>
								<div class="hb-envelope-glass">
									<p class="hb-envelope-no">Amplop {String(index + 1).padStart(2, '0')}</p>
									<h3>{gift.provider || gift.name}</h3>
									<p class="hb-envelope-number">{gift.number}</p>
									<p class="hb-envelope-owner">a.n. {gift.owner || gift.name}</p>
									<button
										type="button"
										class="hb-btn-line"
										onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
									>
								</div>
							</article>
						{/each}
					</div>
					<p class="hb-copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ============================================================ 10 closing -->
			<footer class="hb-sheet hb-closing" aria-labelledby="hb-closing-title" data-reveal>
				{@render head('10', 'Penutup')}
				<div class="hb-bouquet" aria-hidden="true">
					<div class="hb-bq hb-bq-gyps hb-grow"><HerbariumSpecimen kind="gypsophila" /></div>
					<div class="hb-bq hb-bq-fern hb-grow"><HerbariumSpecimen kind="fern" /></div>
					<div class="hb-bq hb-bq-lav hb-grow"><HerbariumSpecimen kind="lavender" /></div>
					<div class="hb-bq hb-bq-daisy hb-grow"><HerbariumSpecimen kind="daisy" /></div>
					<div class="hb-bq hb-bq-rose hb-grow"><HerbariumSpecimen kind="rose" /></div>
					<div class="hb-bq-bow">{@render bow()}</div>
				</div>
				<h2 id="hb-closing-title">Terima Kasih</h2>
				<p class="hb-closing-text">
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="hb-sign">{kit.couple}</p>
				<div class="hb-closing-label">
					{@render label('010', 'Flores gratiae', [
						['Disusun oleh', kit.couple],
						...collected.filter(([key]) => key === 'Tanggal')
					])}
				</div>
			</footer>
			<p class="hb-colophon">Herbarium {kit.couple} &middot; {year || accession}</p>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="hb-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="hb-lb-sheet">
				<div class="hb-lb-bar">
					<p>Fig. {kit.galleryIndex + 1} / {wedding.gallery.length}</p>
					<button type="button" class="hb-btn-line" onclick={kit.closePhoto}>Tutup</button>
				</div>
				<div class="hb-mount hb-lb-mount">
					<img
						src={wedding.gallery[kit.galleryIndex]?.url}
						alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
					/>
					<span class="hb-tape hb-tape-top" aria-hidden="true"></span>
				</div>
				{#if wedding.gallery.length > 1}
					<div class="hb-lb-nav">
						<button type="button" class="hb-btn-line" onclick={kit.previousPhoto}
							><span aria-hidden="true">&larr;</span> Sebelumnya</button
						>
						<button type="button" class="hb-btn-line" onclick={kit.nextPhoto}
							>Berikutnya <span aria-hidden="true">&rarr;</span></button
						>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}
			<button
				class="hb-music"
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false">
					<g class="hb-music-petals">
						{#each [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] as petal (petal)}
							<ellipse cx="20" cy="9" rx="2.6" ry="7.5" transform="rotate({petal * 30} 20 20)" />
						{/each}
					</g>
					<circle cx="20" cy="20" r="5" class="hb-music-disc" />
				</svg>
			</button>
		{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Herbarium Fell';
		src: url('/fonts/puspa/herbarium-im-fell-english.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Herbarium Fell';
		src: url('/fonts/puspa/herbarium-im-fell-english-italic.woff2') format('woff2');
		font-weight: 400;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Herbarium Courier';
		src: url('/fonts/puspa/herbarium-courier-prime.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Herbarium Aurore';
		src: url('/fonts/puspa/herbarium-la-belle-aurore.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	/* ================================================================== root */
	.herbarium-theme {
		--hb-desk: #f3eee3;
		--hb-paper: #fbf8f1;
		--hb-ink: #33302a;
		--hb-sepia: #7a5c3e;
		--hb-rose: #b46a55;
		--hb-rose-ink: #96513f;
		--hb-green: #66714b;
		--hb-pencil: #5b564f;
		--hb-rule: rgba(122, 92, 62, 0.26);
		--hb-serif: 'Herbarium Fell', 'Iowan Old Style', 'Palatino Linotype', Georgia, serif;
		--hb-mono: 'Herbarium Courier', 'Courier New', monospace;
		--hb-script: 'Herbarium Aurore', 'Segoe Script', cursive;
		--hb-grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .36 0 0 0 0 .27 0 0 0 0 .16 0 0 0 .16 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23g)'/%3E%3C/svg%3E");
		--hb-fibre: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.006 .22' numOctaves='2' seed='4' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .3 0 0 0 0 .2 0 0 0 0 .1 0 0 0 .2 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23f)'/%3E%3C/svg%3E");
		--hb-gutter: clamp(10px, 3.4vw, 56px);
		position: relative;
		min-height: 100vh;
		overflow-x: clip;
		background:
			var(--hb-grain),
			radial-gradient(90% 60% at 20% 0%, rgba(255, 255, 255, 0.55), transparent 70%), var(--hb-desk);
		color: var(--hb-ink);
		font-family: var(--hb-serif);
		font-size: 1.0625rem;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
	}
	.herbarium-theme,
	.herbarium-theme :global(*),
	.herbarium-theme :global(*::before),
	.herbarium-theme :global(*::after) {
		box-sizing: border-box;
	}
	.herbarium-theme :global(:focus-visible) {
		outline: 2px dashed var(--hb-rose-ink);
		outline-offset: 4px;
	}
	.herbarium-theme p,
	.herbarium-theme h2,
	.herbarium-theme h3 {
		margin: 0;
	}

	.hb-content {
		display: grid;
		gap: clamp(36px, 6vw, 88px);
		padding: clamp(12px, 3vw, 40px) var(--hb-gutter) 110px;
	}
	.hb-content:focus {
		outline: none;
	}
	.hb-content {
		isolation: isolate;
	}
	.hb-tuck {
		display: none;
		position: absolute;
		z-index: -1;
		pointer-events: none;
	}
	.hb-tuck-hero {
		width: 170px;
		left: -104px;
		top: 16%;
		rotate: -28deg;
	}
	.hb-tuck-hero-b {
		width: 150px;
		right: -92px;
		bottom: 12%;
		rotate: 20deg;
	}
	.hb-tuck-events {
		width: 150px;
		right: -86px;
		top: 26%;
		rotate: 34deg;
	}
	.hb-tuck-story {
		width: 150px;
		left: -92px;
		top: 38%;
		rotate: -16deg;
	}

	/* ================================================================== sheet primitives */
	.hb-sheet {
		position: relative;
		width: 100%;
		max-width: 1200px;
		margin-inline: auto;
		padding: 16px clamp(18px, 5.2vw, 72px) clamp(30px, 5.4vw, 72px);
		background: var(--hb-grain), linear-gradient(180deg, #fdfbf6, #f9f5ec);
		box-shadow:
			0 0 0 1px rgba(122, 92, 62, 0.08),
			0 2px 3px rgba(60, 40, 20, 0.08),
			0 30px 50px -34px rgba(60, 40, 20, 0.5);
	}
	.hb-head {
		display: flex;
		justify-content: space-between;
		gap: 1em;
		padding-bottom: 10px;
		margin-bottom: clamp(22px, 4.4vw, 48px);
		border-bottom: 1px solid var(--hb-rule);
		font-family: var(--hb-mono);
		font-size: 0.66rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-head-title {
		display: none;
	}

	.hb-section-head {
		position: relative;
		display: grid;
		gap: 0.55rem;
		max-width: 40rem;
		margin-bottom: clamp(30px, 5.4vw, 60px);
	}
	.hb-center {
		margin-inline: auto;
		text-align: center;
		justify-items: center;
	}
	.hb-eyebrow {
		font-family: var(--hb-mono);
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-section-head h2,
	.hb-closing h2 {
		font-weight: 400;
		font-size: clamp(2.6rem, 10vw, 4.8rem);
		line-height: 1;
		letter-spacing: -0.01em;
	}
	.hb-lede {
		max-width: 34rem;
		font-style: italic;
		font-size: 1.12rem;
		color: #574c3f;
	}

	.hb-mount {
		position: relative;
		display: block;
		margin: 0;
		padding: clamp(6px, 1.3vw, 11px);
		background: #fffdf8;
		box-shadow:
			0 1px 2px rgba(60, 40, 20, 0.22),
			0 14px 26px -18px rgba(60, 40, 20, 0.55);
	}
	.hb-mount img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: sepia(0.16) saturate(0.86);
	}
	.hb-fallback {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		background:
			repeating-linear-gradient(135deg, rgba(122, 92, 62, 0.06) 0 1px, transparent 1px 9px), #f2ebdc;
		color: var(--hb-sepia);
		font-size: clamp(3rem, 12vw, 6rem);
		font-style: italic;
	}

	.hb-tape {
		position: absolute;
		z-index: 3;
		width: clamp(56px, 11vw, 100px);
		height: clamp(18px, 3vw, 26px);
		background:
			linear-gradient(180deg, rgba(255, 255, 255, 0.35), rgba(255, 255, 255, 0) 60%),
			rgba(222, 208, 176, 0.74);
		clip-path: polygon(
			2% 0,
			98% 0,
			100% 20%,
			97% 40%,
			100% 60%,
			97% 82%,
			99% 100%,
			1% 100%,
			3% 78%,
			0 58%,
			3% 38%,
			0 18%
		);
		transition:
			transform 500ms cubic-bezier(0.2, 0.8, 0.2, 1) 450ms,
			opacity 400ms ease 450ms;
	}
	.hb-tape-tl {
		left: -22px;
		top: 10px;
		rotate: -40deg;
	}
	.hb-tape-br {
		right: -22px;
		bottom: 12px;
		rotate: -40deg;
	}
	.hb-tape-top {
		left: 50%;
		top: -10px;
		translate: -50% 0;
		rotate: -3deg;
	}
	.hb-tape-stem {
		left: 44%;
		bottom: 22%;
		rotate: 72deg;
	}

	.hb-label {
		position: relative;
		width: min(100%, 23rem);
		padding: 12px 14px 12px;
		background: #fefcf7;
		border: 1px solid rgba(70, 55, 40, 0.55);
		box-shadow:
			inset 0 0 0 3px #fefcf7,
			inset 0 0 0 4px rgba(70, 55, 40, 0.2),
			0 6px 14px -10px rgba(60, 40, 20, 0.45);
		font-family: var(--hb-mono);
		font-size: 0.8rem;
		line-height: 1.45;
		text-align: left;
	}
	.hb-label-top {
		display: flex;
		justify-content: space-between;
		margin-bottom: 8px !important;
		padding-bottom: 6px;
		border-bottom: 3px double rgba(70, 55, 40, 0.45);
		font-size: 0.66rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}
	.hb-label-latin {
		margin-bottom: 6px !important;
		font-family: var(--hb-serif);
		font-size: 1.15rem;
	}
	.hb-label dl {
		display: grid;
		gap: 3px;
		margin: 0;
	}
	.hb-label dl div {
		display: grid;
		grid-template-columns: 7.6em minmax(0, 1fr);
		gap: 0.6em;
		padding-bottom: 2px;
		border-bottom: 1px dotted rgba(70, 55, 40, 0.38);
	}
	.hb-label dt {
		color: var(--hb-sepia);
	}
	.hb-label dd {
		margin: 0;
		overflow-wrap: anywhere;
	}

	.hb-note {
		font-family: var(--hb-script);
		color: var(--hb-pencil);
		font-size: 1.3rem;
		line-height: 1.25;
	}
	.hb-arrow {
		display: block;
		width: 62px;
		height: 40px;
		overflow: visible;
	}
	.hb-arrow path {
		fill: none;
		stroke: var(--hb-pencil);
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 0;
		transition: stroke-dashoffset 1.1s ease 700ms;
	}
	.hb-stamp {
		display: block;
		width: 100%;
		height: auto;
		fill: none;
		stroke: var(--hb-rose);
		mix-blend-mode: multiply;
	}
	.hb-stamp circle:first-of-type {
		stroke-width: 2.4;
	}
	.hb-stamp circle {
		stroke-width: 1.2;
	}
	.hb-stamp text {
		fill: var(--hb-rose);
		stroke: none;
		font-family: var(--hb-mono);
	}
	.hb-stamp-ring {
		font-size: 9.4px;
		letter-spacing: 0.04em;
	}
	.hb-stamp-word {
		font-size: 11px;
		letter-spacing: 0.08em;
	}

	.hb-btn-line {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5em;
		min-height: 44px;
		padding: 0.55em 1.2em;
		border: 1px solid var(--hb-sepia);
		border-radius: 1px;
		background: transparent;
		color: var(--hb-ink);
		font-family: var(--hb-mono);
		font-size: 0.78rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 200ms ease,
			color 200ms ease;
	}
	.hb-btn-line:hover {
		background: var(--hb-sepia);
		color: var(--hb-paper);
	}
	.hb-state {
		font-style: italic;
		color: #574c3f;
	}

	/* ================================================================== 01 hero */
	.hb-hero {
		padding-bottom: clamp(36px, 6vw, 80px);
	}
	.hb-hero-grid {
		display: grid;
		gap: clamp(34px, 6vw, 48px);
	}
	.hb-hero-plate {
		position: relative;
		width: 80%;
		margin: 8px 0 30px 3%;
	}
	.hb-hero-photo {
		aspect-ratio: 4 / 5;
		rotate: -1.6deg;
		z-index: 1;
	}
	.hb-hero-rose {
		position: absolute;
		z-index: 2;
		width: 50%;
		right: -21%;
		top: 32%;
		rotate: 14deg;
	}
	.hb-hero-gyps {
		position: absolute;
		z-index: 0;
		width: 62%;
		left: -14%;
		top: -9%;
		rotate: -18deg;
		opacity: 0.9;
	}
	.hb-hero-copy {
		position: relative;
		display: grid;
		gap: 14px;
	}
	.hb-hero-names {
		display: grid;
		justify-items: start;
		font-weight: 400;
		font-size: clamp(3.4rem, 17vw, 8.6rem);
		line-height: 0.92;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.hb-amp {
		margin: -0.02em 0 0.02em 0.7em;
		font-style: italic;
		font-size: 0.56em;
		line-height: 1;
		letter-spacing: 0;
		color: var(--hb-rose-ink);
	}
	.hb-latin {
		font-size: 1.15rem;
		color: #574c3f;
	}
	.hb-hero-date {
		position: relative;
		display: grid;
		justify-items: start;
		margin-top: 6px;
	}
	.hb-hero-note {
		margin-left: 1.4rem;
		rotate: -4deg;
	}
	.hb-hero-date .hb-arrow {
		margin: -2px 0 -6px 3.4rem;
	}
	.hb-hero-day {
		padding: 0.5em 0.9em;
		border: 1px solid rgba(70, 55, 40, 0.5);
		font-family: var(--hb-mono);
		font-size: 0.92rem;
		letter-spacing: 0.04em;
		background: #fefcf7;
	}
	.hb-hero-intro {
		max-width: 30rem;
		font-size: 1.12rem;
		color: #4a4137;
	}
	.hb-hero-label {
		position: relative;
		z-index: 3;
		justify-self: end;
		width: min(100%, 23rem);
	}
	.hb-hero-stamp {
		position: absolute;
		z-index: 0;
		width: clamp(84px, 11vw, 136px);
		right: 0;
		top: 2.4rem;
		rotate: -14deg;
		opacity: 0.72;
		pointer-events: none;
	}

	/* ================================================================== 02 quote */
	.hb-quote-grid {
		display: grid;
		gap: 28px;
		align-items: center;
	}
	.hb-quote-fern {
		position: relative;
		width: min(56%, 230px);
		margin: 0 auto;
	}
	.hb-quote-fern > .hb-grow {
		rotate: -8deg;
	}
	.hb-glassine {
		position: absolute;
		z-index: 2;
		inset: -6% -22% 42% -26%;
		rotate: -2.5deg;
		background:
			linear-gradient(
				118deg,
				rgba(255, 255, 255, 0.55) 0%,
				rgba(255, 255, 255, 0.08) 38%,
				rgba(255, 255, 255, 0.3) 62%,
				rgba(255, 255, 255, 0.05) 100%
			),
			rgba(244, 240, 230, 0.5);
		box-shadow:
			inset 0 0 0 1px rgba(255, 255, 255, 0.75),
			0 0 0 1px rgba(120, 100, 70, 0.12),
			0 8px 14px -10px rgba(60, 40, 20, 0.35);
		clip-path: polygon(0 0, 100% 0, 100% 82%, 88% 100%, 0 100%);
		transition:
			transform 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 300ms,
			opacity 900ms ease 300ms;
	}
	.hb-glassine::before {
		content: '';
		position: absolute;
		right: 0;
		bottom: 0;
		width: 12%;
		height: 18%;
		background: linear-gradient(
			135deg,
			rgba(255, 255, 255, 0.85) 0 49%,
			rgba(150, 130, 100, 0.25) 50%,
			transparent 52%
		);
	}
	.hb-glassine::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 30%;
		height: 1px;
		background: rgba(255, 255, 255, 0.95);
		box-shadow: 0 1px 0 rgba(120, 100, 70, 0.16);
	}
	.hb-quote-fern .hb-tape-stem {
		left: 30%;
		bottom: 8%;
		rotate: 80deg;
	}
	.hb-quote-text {
		display: grid;
		gap: 18px;
		margin: 0;
	}
	.hb-quote-text blockquote {
		position: relative;
		margin: 0;
		padding-top: 1.1em;
		font-style: italic;
		font-size: clamp(1.22rem, 2.1vw, 1.7rem);
		line-height: 1.6;
		color: #3a342d;
	}
	.hb-quote-text blockquote::before {
		content: '\201C';
		position: absolute;
		left: -0.04em;
		top: -0.24em;
		font-size: 3em;
		line-height: 1;
		color: rgba(180, 106, 85, 0.35);
	}
	.hb-quote-text figcaption {
		justify-self: end;
		rotate: -3deg;
	}

	/* ================================================================== 03 couple */
	.hb-couple-grid {
		display: grid;
		gap: 26px;
	}
	.hb-person {
		position: relative;
		display: grid;
		justify-items: start;
		gap: 8px;
	}
	.hb-person-plate {
		position: relative;
		width: 70%;
		max-width: 340px;
		margin-bottom: 14px;
	}
	.hb-person-photo {
		aspect-ratio: 3 / 4;
		rotate: -1.2deg;
	}
	.hb-person-sprig {
		position: absolute;
		z-index: 2;
		width: 42%;
		right: -34%;
		bottom: -6%;
		rotate: 14deg;
	}
	.hb-person-bride {
		justify-items: end;
		text-align: right;
	}
	.hb-person-bride .hb-person-photo {
		rotate: 1.4deg;
	}
	.hb-person-bride .hb-person-sprig {
		right: auto;
		left: -40%;
		width: 50%;
		rotate: -12deg;
	}
	.hb-person-no {
		font-family: var(--hb-mono);
		font-size: 0.72rem;
		letter-spacing: 0.08em;
		color: var(--hb-sepia);
	}
	.hb-person-no i {
		font-family: var(--hb-serif);
		font-size: 1.05rem;
		letter-spacing: 0;
	}
	.hb-person-role {
		font-family: var(--hb-mono);
		font-size: 0.74rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}
	.hb-person h3 {
		font-weight: 400;
		font-size: clamp(2.4rem, 9vw, 3.8rem);
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.hb-person-parents {
		font-style: italic;
		font-size: 1.08rem;
		color: #4a4137;
	}
	.hb-couple-amp {
		justify-self: center;
		font-style: italic;
		font-size: clamp(3.6rem, 12vw, 6.4rem);
		line-height: 1;
		color: var(--hb-rose-ink);
	}

	/* ================================================================== 04 events */
	.hb-events-sprig {
		position: absolute;
		z-index: 1;
		width: clamp(64px, 17vw, 150px);
		right: clamp(4px, 3vw, 64px);
		top: clamp(40px, 6vw, 80px);
		rotate: 10deg;
	}
	.hb-events-sprig .hb-tape-stem {
		left: 20%;
		bottom: 26%;
		width: clamp(40px, 9vw, 70px);
		rotate: 80deg;
	}
	.hb-events .hb-section-head {
		padding-right: clamp(64px, 18vw, 180px);
	}
	.hb-count-wrap {
		display: grid;
		gap: 10px;
		margin-bottom: clamp(36px, 6vw, 64px);
	}
	.hb-count {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(8px, 2vw, 22px);
		max-width: 46rem;
	}
	.hb-packet {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 4px;
		padding: clamp(26px, 4.4vw, 40px) 4px clamp(12px, 2vw, 18px);
		background: var(--hb-fibre), linear-gradient(180deg, #ece0c6, #e4d5b6);
		box-shadow:
			0 0 0 1px rgba(110, 80, 50, 0.18),
			0 8px 16px -12px rgba(60, 40, 20, 0.5);
		rotate: calc((var(--i) - 1.5) * 0.8deg);
	}
	.hb-packet::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: clamp(16px, 3vw, 26px);
		background:
			linear-gradient(
					to bottom right,
					transparent 48%,
					rgba(110, 80, 50, 0.28) 49%,
					transparent 51%
				)
				left / 50% 100% no-repeat,
			linear-gradient(to bottom left, transparent 48%, rgba(110, 80, 50, 0.28) 49%, transparent 51%)
				right / 50% 100% no-repeat,
			rgba(255, 255, 255, 0.22);
	}
	.hb-packet strong {
		font-family: var(--hb-mono);
		font-weight: 400;
		font-size: clamp(1.7rem, 7vw, 3rem);
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.hb-packet span {
		font-family: var(--hb-mono);
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: #5e4730;
	}
	.hb-count-note {
		margin-left: 8%;
		rotate: -2deg;
	}

	.hb-cards {
		display: grid;
		gap: clamp(22px, 4vw, 40px);
	}
	.hb-card {
		position: relative;
		display: grid;
		align-content: start;
		gap: 16px;
		padding: 18px clamp(18px, 3.4vw, 34px) 52px;
		background:
			repeating-linear-gradient(180deg, transparent 0 27px, rgba(110, 140, 160, 0.22) 27px 28px) 0
				78px / 100% calc(100% - 78px) no-repeat,
			#fefcf7;
		box-shadow:
			0 0 0 1px rgba(70, 55, 40, 0.16),
			0 16px 28px -22px rgba(60, 40, 20, 0.6);
	}
	.hb-card::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 70px;
		height: 1px;
		background: rgba(180, 106, 85, 0.6);
	}
	.hb-card-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		min-height: 44px;
	}
	.hb-card-head h3 {
		font-weight: 400;
		font-style: italic;
		font-size: clamp(1.9rem, 6vw, 2.4rem);
		line-height: 1.1;
	}
	.hb-card-head span {
		font-family: var(--hb-mono);
		font-size: 0.68rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--hb-sepia);
		white-space: nowrap;
	}
	.hb-card-day {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-top: 4px !important;
	}
	.hb-card-day strong {
		font-family: var(--hb-mono);
		font-weight: 400;
		font-size: clamp(3rem, 10vw, 4rem);
		line-height: 0.9;
		color: var(--hb-rose-ink);
	}
	.hb-card-day span {
		font-family: var(--hb-mono);
		font-size: 0.82rem;
		line-height: 1.5;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.hb-card-rows {
		display: grid;
		gap: 2px;
		margin: 0;
	}
	.hb-card-rows div {
		display: grid;
		grid-template-columns: 5.4em minmax(0, 1fr);
		gap: 0.8em;
		line-height: 1.65;
	}
	.hb-card-rows dt {
		padding-top: 0.2em;
		font-family: var(--hb-mono);
		font-size: 0.74rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-card-rows dd {
		margin: 0;
		font-size: 1.06rem;
	}
	.hb-card-rows .hb-card-time {
		font-family: var(--hb-mono);
		font-size: 0.98rem;
	}
	.hb-link {
		justify-self: start;
		display: inline-flex;
		align-items: center;
		gap: 0.5em;
		min-height: 44px;
		font-family: var(--hb-mono);
		font-size: 0.8rem;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: var(--hb-rose-ink);
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 6px;
	}
	.hb-link:hover {
		color: var(--hb-ink);
	}
	.hb-card-hole {
		position: absolute;
		left: 50%;
		bottom: 14px;
		width: 14px;
		height: 14px;
		translate: -50% 0;
		border-radius: 50%;
		background: var(--hb-desk);
		box-shadow: inset 0 1px 2px rgba(60, 40, 20, 0.4);
	}

	/* ================================================================== 05 story */
	.hb-story-wrap {
		position: relative;
	}
	.hb-stem {
		position: absolute;
		left: 19px;
		top: 0;
		bottom: 0;
		width: 2px;
		border-radius: 2px;
		background: linear-gradient(180deg, #7a7350, #6c6444 70%, rgba(108, 100, 68, 0));
		transform-origin: 50% 0;
		transform: scaleY(var(--draw, 0));
	}
	.hb-story-list {
		position: relative;
		display: grid;
		gap: clamp(48px, 8vw, 96px);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.hb-entry {
		position: relative;
		display: grid;
		grid-template-columns: 40px minmax(0, 1fr);
		column-gap: 14px;
		row-gap: 16px;
	}
	.hb-node {
		grid-column: 1;
		grid-row: 1;
		display: block;
		width: 40px;
		height: 26px;
		margin-top: 4px;
		transition: transform 800ms cubic-bezier(0.3, 1.4, 0.4, 1) 250ms;
	}
	.hb-node svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.hb-node-leaf {
		fill: rgba(138, 148, 104, 0.7);
		stroke: #5b6641;
		stroke-width: 0.8;
	}
	.hb-node-vein {
		fill: none;
		stroke: #4c5636;
		stroke-width: 0.6;
		opacity: 0.6;
	}
	.hb-node circle {
		fill: var(--hb-rose);
		stroke: #7e3f31;
		stroke-width: 0.8;
	}
	.hb-entry-media {
		grid-column: 2;
		grid-row: 2;
	}
	.hb-entry-text {
		grid-column: 2;
		grid-row: 1;
		display: grid;
		gap: 8px;
	}
	.hb-entry-photo {
		width: min(92%, 420px);
		aspect-ratio: 4 / 3;
		rotate: -1.4deg;
		margin-left: 10px;
	}
	.is-flip .hb-entry-photo {
		rotate: 1.6deg;
	}
	.hb-entry-sprig {
		display: none;
	}
	.hb-entry-date {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.4em 0.9em;
		font-family: var(--hb-mono);
		font-size: 0.8rem;
		letter-spacing: 0.08em;
		color: var(--hb-sepia);
	}
	.hb-entry-no {
		font-family: var(--hb-script);
		font-size: 1.5rem;
		letter-spacing: 0;
		color: var(--hb-rose-ink);
	}
	.hb-entry-long {
		font-family: var(--hb-serif);
		font-style: italic;
		font-size: 1rem;
		letter-spacing: 0;
		color: #574c3f;
	}
	.hb-entry h3 {
		font-weight: 400;
		font-size: clamp(1.9rem, 6.4vw, 2.6rem);
		line-height: 1.05;
	}
	.hb-entry-body {
		max-width: 32rem;
		color: #3f3830;
	}

	/* ================================================================== 06 gallery */
	.hb-gallery .hb-section-head {
		margin-bottom: 14px;
	}
	.hb-gallery-note {
		display: flex;
		align-items: center;
		gap: 4px;
		justify-content: flex-end;
		margin-bottom: clamp(22px, 4vw, 40px) !important;
		rotate: -2deg;
	}
	.hb-gallery-note .hb-arrow {
		width: 52px;
		rotate: 8deg;
		translate: 0 16px;
	}
	.hb-plates {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 34px clamp(14px, 3vw, 40px);
	}
	.hb-plate {
		position: relative;
		display: grid;
		gap: 10px;
		margin: 0;
		rotate: calc((var(--i) - 1.5) * 1deg);
	}
	.hb-plate:nth-child(even) {
		margin-top: 28px;
	}
	.hb-plate-btn {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
		transition: transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.hb-plate-btn:hover {
		transform: translateY(-4px) rotate(0.6deg);
	}
	.hb-plate-mount {
		aspect-ratio: 3 / 4;
	}
	.hb-plate:nth-child(4n + 2) .hb-plate-mount,
	.hb-plate:nth-child(4n + 3) .hb-plate-mount {
		aspect-ratio: 4 / 5;
	}
	.hb-plate figcaption {
		justify-self: center;
		font-family: var(--hb-mono);
		font-size: 0.74rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}

	/* ================================================================== 07 rsvp + 08 wishes */
	.hb-pair {
		display: grid;
		gap: clamp(36px, 6vw, 88px);
		width: 100%;
		max-width: 1200px;
		margin-inline: auto;
	}
	.hb-form-wrap {
		position: relative;
		z-index: 1;
	}
	.hb-form {
		display: grid;
		gap: 24px;
	}
	.hb-field {
		display: grid;
		gap: 6px;
	}
	.hb-field label,
	.hb-choices legend,
	.hb-field-top {
		font-family: var(--hb-mono);
		font-size: 0.74rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-field-top {
		display: flex;
		justify-content: space-between;
	}
	.hb-input {
		width: 100%;
		padding: 8px 2px;
		border: 0;
		border-bottom: 1px solid rgba(70, 55, 40, 0.5);
		border-radius: 0;
		background: transparent;
		color: var(--hb-ink);
		font-family: var(--hb-serif);
		font-size: 1.2rem;
	}
	.hb-input[readonly] {
		font-style: italic;
	}
	.hb-input:focus-visible {
		outline: none;
		border-bottom-color: var(--hb-rose-ink);
		box-shadow: 0 2px 0 var(--hb-rose-ink);
	}
	.hb-textarea {
		min-height: 168px;
		padding: 2px 12px;
		border: 1px solid rgba(70, 55, 40, 0.32);
		background:
			repeating-linear-gradient(180deg, transparent 0 31px, rgba(110, 140, 160, 0.25) 31px 32px)
				local,
			#fefcf7;
		font-size: 1.1rem;
		line-height: 32px;
		resize: vertical;
	}
	.hb-textarea:focus-visible {
		box-shadow: 0 0 0 1px var(--hb-rose-ink);
	}
	.hb-choices {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.hb-choices legend {
		margin-bottom: 10px;
		padding: 0;
	}
	.hb-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 14px;
		min-height: 52px;
		padding: 10px 16px;
		border: 1px solid rgba(70, 55, 40, 0.28);
		background: #fefcf7;
		font-size: 1.12rem;
		cursor: pointer;
		transition:
			border-color 200ms ease,
			background-color 200ms ease;
	}
	.hb-choice:hover {
		border-color: var(--hb-sepia);
	}
	.hb-choice.chosen {
		border-color: var(--hb-sepia);
		background: #f5eddc;
	}
	.hb-radio {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.hb-box {
		flex: none;
		display: grid;
		place-items: center;
		width: 22px;
		height: 22px;
		border: 1.5px solid var(--hb-sepia);
	}
	.hb-box svg {
		width: 30px;
		height: 26px;
		margin: -8px -6px 0 0;
		overflow: visible;
	}
	.hb-box path {
		fill: none;
		stroke: var(--hb-rose-ink);
		stroke-width: 2.4;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1;
		stroke-dashoffset: 1;
		transition: stroke-dashoffset 450ms ease;
	}
	.chosen .hb-box path {
		stroke-dashoffset: 0;
	}
	.hb-radio:focus-visible ~ .hb-box {
		outline: 2px dashed var(--hb-rose-ink);
		outline-offset: 4px;
	}
	.hb-submit {
		justify-self: start;
		min-height: 50px;
		padding: 0.9em 2em;
		border: 0;
		border-radius: 1px;
		background: var(--hb-sepia);
		color: var(--hb-paper);
		font-family: var(--hb-mono);
		font-size: 0.84rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		cursor: pointer;
		box-shadow:
			0 0 0 3px #fbf8f1,
			0 0 0 4px rgba(122, 92, 62, 0.5);
		transition: background-color 200ms ease;
	}
	.hb-submit:hover {
		background: #614830;
	}
	.hb-submit:disabled {
		opacity: 0.7;
		cursor: progress;
	}
	.hb-alert {
		color: #8e3b2c;
	}
	.hb-feedback {
		font-family: var(--hb-script);
		font-size: 1.35rem;
		color: var(--hb-green);
	}
	.hb-submit-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 16px;
	}
	.hb-rsvp-stamp {
		flex: none;
		width: clamp(86px, 12vw, 120px);
		margin: -12px 4px -20px 0;
		rotate: 12deg;
		opacity: 0.72;
		pointer-events: none;
	}

	.hb-wish-list {
		display: grid;
		align-content: start;
		gap: 12px;
		max-height: 30rem;
		overflow-y: auto;
		padding: 4px 8px 4px 2px;
		scrollbar-width: thin;
		scrollbar-color: rgba(122, 92, 62, 0.5) transparent;
	}
	.hb-wish {
		position: relative;
		padding: 14px 16px 14px 26px;
		background: #fefcf7;
		box-shadow:
			0 0 0 1px rgba(70, 55, 40, 0.14),
			0 4px 10px -8px rgba(60, 40, 20, 0.5);
	}
	.hb-wish::before {
		content: '';
		position: absolute;
		left: 13px;
		top: 0;
		bottom: 0;
		width: 1px;
		background: rgba(180, 106, 85, 0.5);
	}
	.hb-wish header {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 4px 12px;
	}
	.hb-wish h3 {
		font-weight: 400;
		font-style: italic;
		font-size: 1.3rem;
		line-height: 1.2;
		overflow-wrap: anywhere;
	}
	.hb-wish-status {
		padding: 2px 8px;
		border: 1px solid currentColor;
		font-family: var(--hb-mono);
		font-size: 0.66rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-wish-attending {
		color: #56613c;
	}
	.hb-wish-not_attending {
		color: var(--hb-rose-ink);
	}
	.hb-wish p {
		margin-top: 6px;
		font-size: 1.04rem;
		overflow-wrap: anywhere;
	}

	/* ================================================================== 09 gifts */
	.hb-envelopes {
		display: grid;
		gap: 28px;
	}
	.hb-envelope {
		position: relative;
		isolation: isolate;
	}
	.hb-envelope-leaf {
		position: absolute;
		z-index: -1;
		width: min(46%, 200px);
		right: 6%;
		top: 14%;
		rotate: 24deg;
	}
	.hb-envelope-glass {
		position: relative;
		display: grid;
		justify-items: start;
		gap: 6px;
		padding: 54px clamp(18px, 4vw, 32px) 24px;
		background:
			linear-gradient(
				112deg,
				rgba(255, 255, 255, 0.55),
				rgba(255, 255, 255, 0.08) 48%,
				rgba(255, 255, 255, 0.4)
			),
			rgba(246, 241, 230, 0.72);
		box-shadow:
			0 0 0 1px rgba(70, 55, 40, 0.16),
			inset 0 0 0 1px rgba(255, 255, 255, 0.7),
			0 18px 30px -22px rgba(60, 40, 20, 0.6);
	}
	.hb-envelope-glass::before {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		height: 40px;
		background:
			linear-gradient(
					to bottom right,
					transparent 48.5%,
					rgba(70, 55, 40, 0.26) 49.5%,
					transparent 51%
				)
				left / 50% 100% no-repeat,
			linear-gradient(
					to bottom left,
					transparent 48.5%,
					rgba(70, 55, 40, 0.26) 49.5%,
					transparent 51%
				)
				right / 50% 100% no-repeat;
	}
	.hb-envelope-no {
		font-family: var(--hb-mono);
		font-size: 0.7rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-envelope h3 {
		font-weight: 400;
		font-size: clamp(1.7rem, 5vw, 2.2rem);
		line-height: 1.1;
	}
	.hb-envelope-number {
		font-family: var(--hb-mono);
		font-size: clamp(1.2rem, 4.6vw, 1.5rem);
		letter-spacing: 0.1em;
		overflow-wrap: anywhere;
	}
	.hb-envelope-owner {
		margin-bottom: 10px !important;
		font-style: italic;
		color: #4a4137;
	}
	.hb-copy-status {
		min-height: 1.6em;
		margin-top: 18px !important;
		font-family: var(--hb-script);
		font-size: 1.25rem;
		color: var(--hb-green);
	}

	/* ================================================================== 10 closing */
	.hb-closing {
		display: grid;
		justify-items: center;
		text-align: center;
		gap: 16px;
		padding-bottom: clamp(36px, 6vw, 72px);
	}
	.hb-closing .hb-head {
		width: 100%;
		margin-bottom: 0;
	}
	.hb-bouquet {
		position: relative;
		width: min(86%, 420px);
		aspect-ratio: 1 / 1.08;
		margin: 6px auto 4px;
	}
	.hb-bq {
		position: absolute;
		left: 50%;
		bottom: 6%;
		translate: -50% 0;
		transform-origin: 50% 100%;
	}
	.hb-bq > :global(svg) {
		transform-origin: 50% 100%;
	}
	.hb-bq-gyps {
		width: 64%;
		rotate: -2deg;
	}
	.hb-bq-fern {
		width: 30%;
		rotate: 27deg;
	}
	.hb-bq-lav {
		width: 23%;
		rotate: -30deg;
	}
	.hb-bq-daisy {
		width: 40%;
		rotate: -13deg;
	}
	.hb-bq-rose {
		width: 35%;
		rotate: 9deg;
	}
	.hb-bq-bow {
		position: absolute;
		left: 50%;
		bottom: 9%;
		width: 24%;
		translate: -50% 0;
	}
	.hb-bow {
		display: block;
		width: 100%;
		overflow: visible;
	}
	.hb-bow path {
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	.hb-bow-under {
		stroke: #8c7556;
		stroke-width: 4.6;
	}
	.hb-bow-top {
		stroke: #efe5cf;
		stroke-width: 3;
		stroke-dasharray: 2.6 1.6;
	}
	.hb-bow ellipse {
		fill: #e4d7bb;
		stroke: #8c7556;
		stroke-width: 1.4;
	}
	.hb-closing h2 {
		font-size: clamp(3rem, 12vw, 6rem);
	}
	.hb-closing-text {
		max-width: 34rem;
		font-size: 1.14rem;
		color: #4a4137;
	}
	.hb-sign {
		font-family: var(--hb-script);
		font-size: clamp(1.8rem, 6vw, 2.6rem);
		line-height: 1.3;
		color: var(--hb-rose-ink);
		rotate: -3deg;
	}
	.hb-closing-label {
		justify-self: end;
		margin-top: 18px;
		width: min(100%, 20rem);
	}
	.hb-colophon {
		text-align: center;
		font-family: var(--hb-mono);
		font-size: 0.7rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}

	/* ================================================================== lightbox + music */
	.hb-lightbox {
		width: min(94vw, 1000px);
		max-width: none;
		max-height: 96svh;
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--hb-ink);
		overflow: visible;
	}
	.hb-lightbox::backdrop {
		background: rgba(36, 27, 18, 0.86);
	}
	.hb-lb-sheet {
		display: grid;
		gap: 12px;
		padding: clamp(12px, 2vw, 22px);
		background: var(--hb-grain), #fbf8f1;
		box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.6);
	}
	.hb-lb-bar,
	.hb-lb-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.hb-lb-bar p {
		font-family: var(--hb-mono);
		font-size: 0.8rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--hb-sepia);
	}
	.hb-lb-mount img {
		max-height: calc(96svh - 190px);
		object-fit: contain;
		background: #efe7d6;
	}
	.hb-music {
		position: fixed;
		right: max(14px, env(safe-area-inset-right));
		bottom: max(14px, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 54px;
		height: 54px;
		padding: 0;
		border: 1px solid rgba(70, 55, 40, 0.4);
		border-radius: 50%;
		background: var(--hb-grain), #f6efe0;
		box-shadow: 0 10px 22px -10px rgba(60, 40, 20, 0.6);
		cursor: pointer;
	}
	.hb-music svg {
		width: 34px;
		height: 34px;
		animation: hb-spin 10s linear infinite paused;
	}
	.hb-music[aria-pressed='true'] svg {
		animation-play-state: running;
	}
	.hb-music-petals ellipse {
		fill: #f8f2e5;
		stroke: #a99a7e;
		stroke-width: 0.8;
	}
	.hb-music-disc {
		fill: #c99a45;
		stroke: #8f6526;
		stroke-width: 0.8;
	}
	@keyframes hb-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ================================================================== reveal (motion only) */
	@media (prefers-reduced-motion: no-preference) {
		.herbarium-theme :global([data-reveal]) {
			transition:
				opacity 900ms ease,
				transform 1000ms cubic-bezier(0.2, 0.7, 0.2, 1);
		}
		.herbarium-theme :global([data-reveal]:not(.is-in)) {
			opacity: 0;
			transform: translateY(22px);
		}
		.hb-grow {
			transition:
				opacity 1.1s ease 200ms,
				transform 1.4s cubic-bezier(0.2, 0.7, 0.2, 1) 200ms;
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-grow),
		.herbarium-theme :global([data-reveal].hb-grow:not(.is-in)) {
			opacity: 0;
			transform: translateY(12px) rotate(-4deg) scale(0.95);
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-tape) {
			opacity: 0;
			transform: scaleX(0.4);
		}
		.hb-type {
			clip-path: inset(0 0 0 0);
			transition: clip-path 520ms steps(16) calc(300ms + var(--i, 0) * 120ms);
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-type) {
			clip-path: inset(0 100% 0 0);
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-arrow path) {
			stroke-dashoffset: 1;
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-glassine) {
			opacity: 0;
			transform: translateY(-26px) rotate(-2deg);
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-node) {
			transform: scale(0.2);
		}
		.herbarium-theme :global([data-reveal]:not(.is-in) .hb-packet) {
			transform: translateY(14px);
		}
		.hb-packet {
			transition: transform 700ms cubic-bezier(0.2, 0.8, 0.2, 1) calc(200ms + var(--i) * 110ms);
		}
		.hb-bq-gyps {
			transition-delay: 100ms;
		}
		.hb-bq-fern {
			transition-delay: 250ms;
		}
		.hb-bq-lav {
			transition-delay: 350ms;
		}
		.hb-bq-daisy {
			transition-delay: 450ms;
		}
		.hb-bq-rose {
			transition-delay: 550ms;
		}
		.hb-content > .hb-hero :global([data-reveal]) {
			transition-duration: 1100ms;
		}
		.hb-hero-copy {
			transition-delay: 150ms !important;
		}
		.hb-hero-label {
			transition-delay: 300ms !important;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.hb-music svg {
			animation: none;
		}
	}

	/* ================================================================== ≥ 640px (large phone / tablet) */
	@media (min-width: 640px) {
		.hb-head-title {
			display: inline;
		}
		.hb-hero-plate {
			width: 62%;
		}
		.hb-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			column-gap: clamp(16px, 3vw, 48px);
		}
		.hb-couple-amp {
			align-self: center;
			margin-top: -40%;
		}
		.hb-person,
		.hb-person-bride {
			justify-items: center;
			text-align: center;
		}
		.hb-person-plate {
			width: 82%;
		}
		.hb-person-sprig {
			width: 44%;
			right: -24%;
		}
		.hb-person-bride .hb-person-sprig {
			left: -26%;
			width: 50%;
		}
		.hb-cards {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.hb-plates {
			column-gap: clamp(28px, 6vw, 64px);
			padding-inline: 4%;
		}
		.hb-envelopes {
			grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
		}
		.hb-quote-grid {
			grid-template-columns: minmax(0, 0.62fr) minmax(0, 1.38fr);
			column-gap: clamp(32px, 6vw, 110px);
		}
		.hb-quote-fern {
			width: min(82%, 260px);
		}
	}

	/* ================================================================== ≥ 900px story spread */
	@media (min-width: 900px) {
		.hb-stem {
			left: 50%;
			translate: -50% 0;
		}
		.hb-entry {
			grid-template-columns: minmax(0, 1fr) 64px minmax(0, 1fr);
			column-gap: clamp(24px, 4vw, 56px);
			align-items: center;
		}
		.hb-node {
			grid-column: 2;
			grid-row: 1;
			width: 64px;
			height: 40px;
			margin: 0;
		}
		.hb-entry-media {
			grid-column: 1;
			grid-row: 1;
			justify-self: end;
			width: 100%;
			display: grid;
			justify-items: end;
		}
		.hb-entry-text {
			grid-column: 3;
			grid-row: 1;
		}
		.is-flip .hb-entry-media {
			grid-column: 3;
			justify-items: start;
		}
		.is-flip .hb-entry-text {
			grid-column: 1;
			justify-items: end;
			text-align: right;
		}
		.is-flip .hb-entry-date {
			justify-content: flex-end;
		}
		.hb-entry-photo {
			margin: 0;
		}
		.hb-entry-sprig {
			display: block;
			width: 140px;
		}
	}

	/* ================================================================== ≥ 1024px desktop compositions */
	@media (min-width: 1024px) {
		.hb-sheet {
			padding-top: 20px;
		}
		.hb-hero {
			min-height: calc(100svh - 80px);
		}
		.hb-hero-grid {
			grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
			grid-template-areas:
				'plate copy'
				'label copy';
			grid-template-rows: auto 1fr;
			column-gap: clamp(56px, 7vw, 130px);
			row-gap: 56px;
			align-items: start;
		}
		.hb-hero-plate {
			grid-area: plate;
			width: 74%;
			max-width: 460px;
			margin: 28px 0 0 9%;
		}
		.hb-hero-rose {
			width: 60%;
			right: -36%;
			top: 22%;
		}
		.hb-hero-copy {
			grid-area: copy;
			padding-top: clamp(20px, 4vw, 64px);
			gap: 20px;
		}
		.hb-hero-names {
			font-size: clamp(5rem, 8.4vw, 8.8rem);
		}
		.hb-hero-label {
			grid-area: label;
			justify-self: start;
			margin-left: 9%;
			width: min(80%, 23rem);
		}
		.hb-hero-stamp {
			top: clamp(60px, 7vw, 110px);
			right: 2%;
		}

		.hb-quote-grid {
			grid-template-columns: minmax(0, 0.7fr) minmax(0, 1.3fr);
			column-gap: clamp(40px, 6vw, 110px);
			padding: 10px 0 20px;
		}
		.hb-quote-fern {
			width: min(80%, 260px);
		}

		.hb-person h3 {
			font-size: clamp(3rem, 4.4vw, 4.4rem);
		}
		.hb-person-plate {
			width: 70%;
		}

		.hb-events .hb-section-head {
			padding-right: 0;
		}
		.hb-events-sprig {
			width: 140px;
			right: clamp(60px, 9vw, 140px);
			top: 70px;
		}
		.hb-count {
			gap: 22px;
		}

		.hb-plates {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			padding-inline: 0;
		}
		.hb-plate:nth-child(even) {
			margin-top: 46px;
		}

		.hb-pair {
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
			column-gap: clamp(28px, 3.4vw, 48px);
			align-items: start;
		}
		.hb-pair .hb-sheet {
			padding-inline: clamp(28px, 3.6vw, 56px);
			height: 100%;
		}
		.hb-pair .hb-section-head h2 {
			font-size: clamp(2.8rem, 4.4vw, 4.2rem);
		}
		.hb-wish-list {
			max-height: 36rem;
		}

		.hb-closing {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: 60px;
			text-align: left;
			justify-items: start;
			align-items: center;
		}
		.hb-closing .hb-head {
			grid-column: 1 / -1;
		}
		.hb-bouquet {
			grid-column: 1;
			grid-row: 2 / span 4;
			width: min(100%, 540px);
			justify-self: center;
		}
		.hb-closing h2,
		.hb-closing-text,
		.hb-sign,
		.hb-closing-label {
			grid-column: 2;
		}
		.hb-closing h2 {
			align-self: end;
		}
		.hb-closing-label {
			justify-self: start;
			align-self: start;
		}
	}

	@media (min-width: 1280px) {
		.hb-tuck {
			display: block;
		}
	}

	@media (min-width: 1600px) {
		.hb-sheet,
		.hb-pair {
			max-width: 1340px;
		}
		.herbarium-theme {
			font-size: 1.125rem;
		}
	}
</style>
