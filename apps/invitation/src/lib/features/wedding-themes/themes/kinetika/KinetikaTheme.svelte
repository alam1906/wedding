<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../kit/rsvp-kit.svelte.js';
	import KinetikaCover from './KinetikaCover.svelte';
	import KinetikaFleuron from './KinetikaFleuron.svelte';
	import {
		barcode,
		chapterWord,
		marbledPaper,
		nameScale,
		ordinal,
		placeLabel,
		roman
	} from './book.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();

	/** Marbled endpaper, painted once after first paint (it is only seen when the cover opens and at the end). */
	let endpaper = $state('');
	onMount(() => {
		const timer = window.setTimeout(() => (endpaper = marbledPaper(300, 430, 7)), 60);
		return () => window.clearTimeout(timer);
	});

	let failed = $state<Record<string, boolean>>({});
	const ok = (key: string, url: string | undefined | null) => Boolean(url) && !failed[key];
	const broken = (key: string) => () => (failed = { ...failed, [key]: true });

	const year = $derived(kit.calendar?.monthYear.split(' ').pop() ?? '');
	const place = $derived(placeLabel(wedding.address || ''));
	const bars = $derived(barcode(kit.targetDate));
	const isbn = $derived.by(() => {
		const digits = (kit.targetDate.replace(/\D/g, '') || '202712120000').slice(0, 8);
		return `978-${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6, 8)}-1`;
	});

	type Chapter = {
		id: string;
		kicker: string;
		title: string;
		blurb: string;
		weight: number;
	};

	/** The book's chapters, numbered in order of appearance (optional chapters simply drop out). */
	const chapters = $derived.by(() => {
		const list: Chapter[] = [
			{
				id: 'mempelai',
				kicker: 'Dua Tokoh Utama',
				title: 'Mempelai',
				blurb:
					'Setiap kisah membutuhkan tokoh. Inilah dua orang yang akan menulis sisa buku ini bersama.',
				weight: 4
			}
		];
		if (wedding.stories.length)
			list.push({
				id: 'kisah',
				kicker: 'Halaman yang Telah Ditulis',
				title: 'Kisah Kami',
				blurb: 'Beberapa halaman yang kami tulis bersama sebelum hari ini tiba.',
				weight: 2 + wedding.stories.length * 3
			});
		list.push({
			id: 'acara',
			kicker: 'Hari yang Dinanti',
			title: 'Waktu & Tempat',
			blurb: 'Bab yang paling kami nantikan, dan kami ingin Anda ada di dalamnya.',
			weight: 4
		});
		if (wedding.gallery.length)
			list.push({
				id: 'galeri',
				kicker: 'Lampiran Foto',
				title: 'Galeri',
				blurb: 'Lembar demi lembar kenangan, dilindungi kertas tipis seperti buku-buku lama.',
				weight: 2 + Math.ceil(wedding.gallery.length / 2)
			});
		list.push(
			{
				id: 'rsvp',
				kicker: 'Kartu Pinjam',
				title: 'Konfirmasi Kehadiran',
				blurb: 'Mohon isi kartu pinjam ini agar kami dapat menyiapkan tempat terbaik untuk Anda.',
				weight: 3
			},
			{
				id: 'ucapan',
				kicker: 'Catatan Pembaca',
				title: 'Ucapan & Doa',
				blurb: 'Catatan di tepi halaman dari para sahabat dan keluarga.',
				weight: 4
			}
		);
		if (kit.showGifts)
			list.push({
				id: 'hadiah',
				kicker: 'Saku Belakang',
				title: 'Tanda Kasih',
				blurb:
					'Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat melalui:',
				weight: 2
			});
		let page = 1;
		return list.map((chapter, index) => {
			const numbered = { ...chapter, index, label: chapterWord(index), page };
			page += chapter.weight;
			return numbered;
		});
	});
	const chapterOf = (id: string) => chapters.find((chapter) => chapter.id === id);
	const lastPage = $derived.by(() => {
		const last = chapters.at(-1);
		return last ? last.page + last.weight : 1;
	});

	let current = $state('judul');
	const runningTitle = $derived(
		current === 'judul'
			? 'Halaman Judul'
			: current === 'persembahan'
				? 'Persembahan'
				: current === 'isi'
					? 'Daftar Isi'
					: current === 'tamat'
						? 'Tamat'
						: (chapterOf(current)?.title ?? '')
	);

	/** Reading progress for the ribbon bookmark + the chapter shown in the running head. */
	const reading: Attachment<HTMLElement> = (element) => {
		const root = element.closest('main');
		let frame = 0;
		const update = () => {
			frame = 0;
			const max = document.documentElement.scrollHeight - window.innerHeight;
			const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
			root?.style.setProperty('--read', progress.toFixed(4));
		};
		const schedule = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		update();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule, { passive: true });

		const observer =
			'IntersectionObserver' in window
				? new IntersectionObserver(
						(entries) => {
							for (const entry of entries) {
								const id = (entry.target as HTMLElement).dataset.chapter;
								if (entry.isIntersecting && id) current = id;
							}
						},
						{ rootMargin: '-30% 0px -65% 0px' }
					)
				: undefined;
		const watch = () => {
			observer?.disconnect();
			element.querySelectorAll('[data-chapter]').forEach((node) => observer?.observe(node));
		};
		watch();
		const mutations = new MutationObserver(watch);
		mutations.observe(element, { childList: true, subtree: false });
		const book = element.querySelector('.kn-book');
		if (book) mutations.observe(book, { childList: true });
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
			mutations.disconnect();
			observer?.disconnect();
		};
	};

	function goTo(event: MouseEvent, id: string) {
		const target = document.getElementById(`${uid}-${id}`);
		if (!target) return;
		event.preventDefault();
		target.scrollIntoView({ behavior: kit.reducedMotion ? 'auto' : 'smooth', block: 'start' });
		target.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
	}

	const stamped = $derived(
		rsvp.guest && rsvp.guest.rsvp_status !== 'pending' ? rsvp.guest.rsvp_status : null
	);
</script>

{#snippet plate(
	key: string,
	url: string | undefined | null,
	alt: string,
	caption: string,
	initials: string,
	ratio = '4 / 5'
)}
	<figure class="kn-plate" data-reveal style:--ratio={ratio}>
		<div class="kn-plate-frame">
			{#if ok(key, url)}
				<img
					src={url}
					{alt}
					loading="lazy"
					decoding="async"
					width="600"
					height="750"
					onerror={broken(key)}
				/>
			{:else}
				<div class="kn-plate-empty">
					<span>{initials}</span>
					<KinetikaFleuron />
				</div>
			{/if}
			<span class="kn-tissue" aria-hidden="true"></span>
		</div>
		{#if caption}<figcaption>{caption}</figcaption>{/if}
	</figure>
{/snippet}

{#snippet opener(id: string)}
	{@const chapter = chapterOf(id)}
	{#if chapter}
		<div class="kn-opener" data-reveal>
			<p class="kn-chapter-no">{chapter.label}</p>
			<h2 id="{uid}-{id}-title" tabindex="-1">{chapter.title}</h2>
			<p class="kn-kicker">{chapter.kicker}</p>
			<div class="kn-opener-orn"><KinetikaFleuron /></div>
			<p class="kn-blurb">{chapter.blurb}</p>
			<span class="kn-numeral" aria-hidden="true">{roman(chapter.index).toUpperCase()}</span>
		</div>
	{/if}
{/snippet}

{#snippet folios(page: number)}
	<footer class="kn-folios" aria-hidden="true">
		<span>{page}</span><span class="kn-folio-mid">— {page} —</span><span>{page + 1}</span>
	</footer>
{/snippet}

<main class="kinetika-theme" class:is-open={kit.opened}>
	{#if kit.coverVisible}
		<KinetikaCover {kit} {endpaper} />
	{/if}

	{#if kit.opened}
		<div class="kn-ribbon" aria-hidden="true"><span></span></div>

		<div class="kn-content" tabindex="-1" {@attach kit.reveal} {@attach reading}>
			<div class="kn-runhead" aria-hidden="true">
				<span>Buku Kita</span>
				<span class="kn-runhead-title">{runningTitle}</span>
			</div>

			<article class="kn-book" aria-label="Buku Kita, undangan pernikahan {kit.couple}">
				<!-- =========================================================== title spread -->
				<section class="kn-spread kn-titlepage" data-chapter="judul" aria-label="Halaman judul">
					<div class="kn-left kn-frontis">
						{@render plate(
							'cover',
							wedding.cover_url,
							kit.couple,
							`Frontispis — ${kit.couple}`,
							kit.initials,
							'4 / 5'
						)}
					</div>
					<div class="kn-right kn-title-copy">
						<p class="kn-tp-kicker" data-reveal>Buku Kita</p>
						<h2 class="kn-tp-names" data-reveal>
							<span style:--s={nameScale(kit.groom)}>{kit.groom}</span>
							<i>&amp;</i>
							<span style:--s={nameScale(kit.bride)}>{kit.bride}</span>
						</h2>
						<p class="kn-tp-sub" data-reveal>Sebuah kisah cinta dalam beberapa bab</p>
						<div class="kn-tp-orn" data-reveal><KinetikaFleuron tone="red" /></div>
						<p class="kn-tp-date" data-reveal>{kit.eventDate.date}</p>
						<p class="kn-tp-imprint" data-reveal>
							Edisi Pertama{kit.calendar ? ` · ${kit.calendar.monthYear}` : ''}
						</p>
					</div>
				</section>

				<!-- =========================================================== dedication + epigraph -->
				<section
					class="kn-spread kn-dedication"
					id="{uid}-persembahan"
					data-chapter="persembahan"
					aria-labelledby="{uid}-persembahan-title"
				>
					<div class="kn-left kn-dedication-left" data-reveal>
						<p class="kn-chapter-no">Halaman {roman(4)}</p>
						<h2 id="{uid}-persembahan-title" tabindex="-1">Persembahan</h2>
						<p class="kn-dedication-text">
							Untuk Bapak/Ibu/Saudara/i yang kami hormati — dengan penuh rasa syukur, kami
							mengundang Anda menjadi bagian dari bab terpenting dalam hidup kami.
						</p>
						{#if kit.recipient}
							<p class="kn-dedication-for">
								<span>teruntuk</span>
								<strong>{kit.recipient}</strong>
							</p>
						{/if}
					</div>
					<div class="kn-right kn-epigraph-page">
						{#if wedding.quote}
							<blockquote class="kn-epigraph" data-reveal>
								<p>{wedding.quote}</p>
							</blockquote>
						{:else}
							<p class="kn-epigraph-empty" data-reveal>
								Ada kisah yang ditulis dengan tinta, dan ada yang ditulis dengan doa. Buku ini
								adalah keduanya.
							</p>
						{/if}
					</div>
					{@render folios(4)}
				</section>

				<!-- =========================================================== table of contents -->
				<section
					class="kn-spread kn-toc"
					id="{uid}-isi"
					data-chapter="isi"
					aria-labelledby="{uid}-isi-title"
				>
					<div class="kn-left kn-toc-left" data-reveal>
						<p class="kn-chapter-no">Halaman {roman(6)}</p>
						<h2 id="{uid}-isi-title" tabindex="-1">Daftar Isi</h2>
						<p class="kn-blurb">
							Silakan membaca berurutan, atau langsung menuju bab yang Anda cari.
						</p>
					</div>
					<div class="kn-right">
						<nav aria-label="Daftar isi">
							<ol class="kn-toc-list">
								{#each chapters as chapter (chapter.id)}
									<li data-reveal>
										<a href="#{uid}-{chapter.id}" onclick={(event) => goTo(event, chapter.id)}>
											<span class="kn-toc-no">{chapter.label}</span>
											<span class="kn-toc-title">{chapter.title}</span>
											<span class="kn-toc-dots" aria-hidden="true"></span>
											<span class="kn-toc-page">{chapter.page}</span>
										</a>
									</li>
								{/each}
								<li data-reveal>
									<a href="#{uid}-tamat" onclick={(event) => goTo(event, 'tamat')}>
										<span class="kn-toc-no">Penutup</span>
										<span class="kn-toc-title">Tamat</span>
										<span class="kn-toc-dots" aria-hidden="true"></span>
										<span class="kn-toc-page">{lastPage}</span>
									</a>
								</li>
							</ol>
						</nav>
					</div>
					{@render folios(6)}
				</section>

				<!-- =========================================================== couple -->
				<section
					class="kn-spread"
					id="{uid}-mempelai"
					data-chapter="mempelai"
					aria-labelledby="{uid}-mempelai-title"
				>
					<div class="kn-left">{@render opener('mempelai')}</div>
					<div class="kn-right">
						<p class="kn-prose kn-drop" data-reveal>
							Kisah ini ditulis oleh dua tokoh utama. Mereka tumbuh di halaman yang berbeda, hingga
							takdir menjilid keduanya dalam satu buku.
						</p>
						<div class="kn-cast">
							{#each kit.people as person, index (person.key)}
								<article class="kn-person" aria-label={person.role}>
									{@render plate(
										person.key,
										person.photo,
										person.name,
										`Lempeng ${roman(index).toUpperCase()} — ${person.role}`,
										person.name.charAt(0),
										'4 / 5'
									)}
									<div class="kn-person-copy" data-reveal>
										<p class="kn-role">{person.role}</p>
										<h3 style:--s={nameScale(person.name)}>{person.name}</h3>
										{#if person.parents}
											<p class="kn-parents">
												<em>{person.relationship}</em>
												{person.parents}
											</p>
										{/if}
									</div>
								</article>
							{/each}
						</div>
					</div>
					{@render folios(chapterOf('mempelai')?.page ?? 1)}
				</section>

				<!-- =========================================================== story -->
				{#if wedding.stories.length}
					<section
						class="kn-spread"
						id="{uid}-kisah"
						data-chapter="kisah"
						aria-labelledby="{uid}-kisah-title"
					>
						<div class="kn-left">{@render opener('kisah')}</div>
						<div class="kn-right">
							<ol class="kn-stories">
								{#each wedding.stories as story, index (story.id)}
									<li class="kn-story">
										<p class="kn-story-head" data-reveal>
											<span class="kn-section-mark">§ {index + 1}</span>
											{#if story.date}<span class="kn-story-date"
													>{formatStoryDate(story.date)}</span
												>{/if}
										</p>
										<h3 data-reveal>{story.title}</h3>
										<p class="kn-prose kn-drop" data-reveal>{story.content}</p>
										{#if story.image_url}
											{@render plate(
												'story-' + story.id,
												story.image_url,
												story.title,
												`Gambar ${index + 1}. ${story.title}`,
												String(index + 1),
												'3 / 2'
											)}
										{/if}
										{#if index < wedding.stories.length - 1}
											<p class="kn-asterism" aria-hidden="true">⁂</p>
										{/if}
									</li>
								{/each}
							</ol>
						</div>
						{@render folios(chapterOf('kisah')?.page ?? 1)}
					</section>
				{/if}

				<!-- =========================================================== events -->
				<section
					class="kn-spread"
					id="{uid}-acara"
					data-chapter="acara"
					aria-labelledby="{uid}-acara-title"
				>
					<div class="kn-left">{@render opener('acara')}</div>
					<div class="kn-right">
						{#if kit.targetDate}
							<div
								class="kn-countdown"
								role="timer"
								aria-label="Hitung mundur hari bahagia"
								data-reveal
							>
								<p class="kn-countdown-label">Bab berikutnya dimulai dalam</p>
								<div class="kn-countdown-grid">
									{#each kit.countdownItems as item (item.label)}
										<div class="kn-count">
											<strong>{item.label === 'Hari' ? item.value : pad(item.value)}</strong>
											<span>{item.label}</span>
										</div>
									{/each}
								</div>
							</div>
						{/if}
						<p class="kn-prose" data-reveal>
							Dengan memohon rahmat dan ridha Tuhan Yang Maha Esa, kami bermaksud menyelenggarakan
							acara pernikahan kami pada:
						</p>
						<div class="kn-scenes">
							{#each kit.events as event, index (event.key)}
								<article class="kn-scene" data-reveal>
									<p class="kn-scene-no">Adegan {ordinal(index)}</p>
									<h3>{event.label}</h3>
									{#if event.calendar}
										<p class="kn-scene-day">
											<strong>{event.calendar.day}</strong>
											<span>{event.calendar.weekday}<br />{event.calendar.monthYear}</span>
										</p>
									{/if}
									<dl class="kn-scene-meta">
										<div>
											<dt>Tanggal</dt>
											<dd>{event.date.date}</dd>
										</div>
										<div>
											<dt>Pukul</dt>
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
										<a class="kn-link" href={event.maps} target="_blank" rel="noopener noreferrer"
											>Lihat peta lokasi <span aria-hidden="true">↗</span></a
										>
									{/if}
								</article>
							{/each}
						</div>
					</div>
					{@render folios(chapterOf('acara')?.page ?? 1)}
				</section>

				<!-- =========================================================== gallery -->
				{#if wedding.gallery.length}
					<section
						class="kn-spread"
						id="{uid}-galeri"
						data-chapter="galeri"
						aria-labelledby="{uid}-galeri-title"
					>
						<div class="kn-left">{@render opener('galeri')}</div>
						<div class="kn-right">
							<div class="kn-gallery">
								{#each wedding.gallery as photo, index (index)}
									<button
										type="button"
										class="kn-shot"
										class:kn-shot-wide={index % 5 === 0}
										aria-label={'Lihat foto galeri ' + (index + 1)}
										onclick={(event) => kit.showPhoto(index, event.currentTarget)}
									>
										{@render plate(
											'gallery-' + index,
											photo.url,
											'',
											`Lempeng ${index + 1}`,
											String(index + 1),
											index % 5 === 0 ? '3 / 2' : '4 / 5'
										)}
									</button>
								{/each}
							</div>
						</div>
						{@render folios(chapterOf('galeri')?.page ?? 1)}
					</section>
				{/if}

				<!-- =========================================================== rsvp -->
				<section
					class="kn-spread"
					id="{uid}-rsvp"
					data-chapter="rsvp"
					aria-labelledby="{uid}-rsvp-title"
				>
					<div class="kn-left">{@render opener('rsvp')}</div>
					<div class="kn-right">
						<div class="kn-card" data-reveal>
							<div class="kn-card-head">
								<p>Kartu Pinjam</p>
								<span>Perpustakaan {kit.couple}</span>
							</div>
							<dl class="kn-card-table">
								<div>
									<dt>Judul</dt>
									<dd>Buku Kita</dd>
								</div>
								<div>
									<dt>Kembali</dt>
									<dd>{kit.eventDate.date}</dd>
								</div>
							</dl>

							{#if rsvp.loading}
								<p class="kn-state" role="status">Memuat data tamu...</p>
							{:else if !rsvp.token}
								<div class="kn-state kn-state-private">
									<p class="kn-state-title">Kartu ini bersifat pribadi</p>
									<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
									<p class="kn-state-hint">
										Tautan tersebut dikirimkan langsung oleh kedua mempelai kepada setiap tamu.
									</p>
								</div>
							{:else if !rsvp.guest}
								<div class="kn-state">
									<p role="alert">{rsvp.errorMessage}</p>
									<button type="button" class="kn-btn" onclick={rsvp.loadGuest}>Coba lagi</button>
								</div>
							{:else}
								<form class="kn-form" onsubmit={rsvp.submit}>
									<div class="kn-field">
										<label for="{uid}-guest-name">Nama peminjam</label>
										<input
											id="{uid}-guest-name"
											class="kn-signature"
											value={rsvp.guest.name}
											readonly
										/>
									</div>
									<fieldset class="kn-choice" disabled={rsvp.sending}>
										<legend>Konfirmasi kehadiran</legend>
										<label class:chosen={rsvp.attendance === 'attending'}>
											<input
												type="radio"
												name="{uid}-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/>
											<span class="kn-box" aria-hidden="true"></span>
											Ya, saya hadir
										</label>
										<label class:chosen={rsvp.attendance === 'not_attending'}>
											<input
												type="radio"
												name="{uid}-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/>
											<span class="kn-box" aria-hidden="true"></span>
											Maaf, tidak bisa hadir
										</label>
									</fieldset>
									<div class="kn-field">
										<div class="kn-field-row">
											<label for="{uid}-message">Ucapan &amp; doa</label>
											<span class="kn-counter">{rsvp.message.length}/1000</span>
										</div>
										<textarea
											id="{uid}-message"
											rows="4"
											maxlength="1000"
											placeholder="Tuliskan ucapan dan doa terbaik Anda..."
											bind:value={rsvp.message}
											disabled={rsvp.sending}></textarea>
									</div>
									<button class="kn-btn kn-btn-solid" type="submit" disabled={rsvp.sending}
										>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
									>
									{#if rsvp.errorMessage}
										<p class="kn-msg kn-msg-error" role="alert">{rsvp.errorMessage}</p>
									{/if}
									{#if rsvp.feedback}<p class="kn-msg" role="status">{rsvp.feedback}</p>{/if}
								</form>
								{#if stamped}
									{#key rsvp.feedback}
										<p
											class="kn-stamp"
											class:kn-stamp-no={stamped === 'not_attending'}
											aria-hidden="true"
										>
											<span>{stamped === 'attending' ? 'Hadir' : 'Berhalangan'}</span>
											<small>{kit.calendar ? kit.calendar.day + ' · ' + year : ''}</small>
										</p>
									{/key}
								{/if}
							{/if}
						</div>
					</div>
					{@render folios(chapterOf('rsvp')?.page ?? 1)}
				</section>

				<!-- =========================================================== wishes -->
				<section
					class="kn-spread"
					id="{uid}-ucapan"
					data-chapter="ucapan"
					aria-labelledby="{uid}-ucapan-title"
				>
					<div class="kn-left">{@render opener('ucapan')}</div>
					<div class="kn-right">
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="kn-notes"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							data-reveal
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="kn-note">
									<p class="kn-note-head">
										<sup>{index + 1}</sup>
										<strong>{wish.name}</strong>
										<span class:kn-note-yes={wish.rsvp_status === 'attending'}
											>{attendanceLabel(wish.rsvp_status)}</span
										>
									</p>
									<p class="kn-note-text">{wish.message}</p>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="kn-msg" role="status">Memuat ucapan...</p>{/if}
							{#if rsvp.messagesError}
								<p class="kn-msg kn-msg-error" role="alert">{rsvp.messagesError}</p>
								<button type="button" class="kn-btn" onclick={rsvp.retryMessages}>Coba lagi</button>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}
								<p class="kn-msg">Belum ada ucapan. Jadilah yang pertama menulis di halaman ini.</p>
							{/if}
						</div>
					</div>
					{@render folios(chapterOf('ucapan')?.page ?? 1)}
				</section>

				<!-- =========================================================== gifts -->
				{#if kit.showGifts}
					<section
						class="kn-spread"
						id="{uid}-hadiah"
						data-chapter="hadiah"
						aria-labelledby="{uid}-hadiah-title"
					>
						<div class="kn-left">{@render opener('hadiah')}</div>
						<div class="kn-right">
							<div class="kn-pockets">
								{#each kit.gifts as gift, index (index)}
									<article class="kn-pocket" data-reveal>
										<div class="kn-pocket-card">
											<p class="kn-pocket-kicker">Kartu {index + 1}</p>
											<h3>{gift.provider || gift.name}</h3>
											<p class="kn-pocket-number">{gift.number}</p>
											<p class="kn-pocket-owner">a.n. {gift.owner || gift.name}</p>
											<button
												type="button"
												class="kn-btn"
												onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
											>
										</div>
										<div class="kn-pocket-front" aria-hidden="true">
											<span>Saku Kartu</span>
											<small>Mohon dikembalikan bersama doa terbaik</small>
										</div>
									</article>
								{/each}
							</div>
							<p class="kn-msg kn-copy" role="status">{kit.copyFeedback}</p>
						</div>
						{@render folios(chapterOf('hadiah')?.page ?? 1)}
					</section>
				{/if}

				<!-- =========================================================== closing -->
				<section
					class="kn-spread kn-ending"
					id="{uid}-tamat"
					data-chapter="tamat"
					aria-labelledby="{uid}-tamat-title"
				>
					<div class="kn-left kn-ending-left" data-reveal>
						<h2 id="{uid}-tamat-title" tabindex="-1">Tamat</h2>
						<p class="kn-ending-sub">— dan di sinilah kisah kami yang sesungguhnya dimulai —</p>
						<div class="kn-opener-orn"><KinetikaFleuron tone="red" /></div>
						<p class="kn-prose">
							Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
							hadir dan memberikan doa restu.
						</p>
						<p class="kn-sign-label">Kami yang berbahagia,</p>
						<p class="kn-sign">{kit.groom} &amp; {kit.bride}</p>
					</div>
					<div class="kn-right kn-colophon" data-reveal>
						<p class="kn-colophon-title">Kolofon</p>
						<dl>
							<div>
								<dt>Judul</dt>
								<dd>Buku Kita</dd>
							</div>
							<div>
								<dt>Penulis</dt>
								<dd>{kit.couple}</dd>
							</div>
							<div>
								<dt>Terbit</dt>
								<dd>{kit.eventDate.date}{place ? `, ${place}` : ''}</dd>
							</div>
							<div>
								<dt>Edisi</dt>
								<dd>Pertama, dan satu-satunya</dd>
							</div>
							<div>
								<dt>Huruf</dt>
								<dd>Literata, dijilid dengan doa</dd>
							</div>
						</dl>
						<p class="kn-colophon-note">
							Dicetak terbatas untuk keluarga, sahabat, dan setiap tamu yang kami sayangi.
						</p>
					</div>
					{@render folios(lastPage)}
				</section>
			</article>

			<!-- =========================================================== back endpaper + back cover -->
			<footer class="kn-back" aria-label="Sampul belakang">
				<div
					class="kn-back-endpaper"
					aria-hidden="true"
					style:--endpaper={endpaper ? `url(${endpaper})` : 'none'}
				></div>
				<div class="kn-back-cover">
					<p class="kn-back-blurb">
						“Sebuah buku tentang dua orang yang memilih untuk saling membaca, halaman demi halaman,
						seumur hidup.”
					</p>
					<p class="kn-back-mono" aria-hidden="true">
						{kit.groom.charAt(0)}<i>&amp;</i>{kit.bride.charAt(0)}
					</p>
					<div class="kn-barcode" aria-hidden="true">
						<svg viewBox="0 0 100 40" preserveAspectRatio="none">
							{#each bars as [x, width], index (index)}
								<rect {x} y="0" {width} height="40" />
							{/each}
						</svg>
						<span>ISBN {isbn}</span>
					</div>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="kn-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="kn-lb-bar">
				<p>Lempeng {kit.galleryIndex + 1} dari {wedding.gallery.length}</p>
				<button type="button" class="kn-lb-btn" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<div class="kn-lb-stage">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="kn-lb-nav">
					<button type="button" class="kn-lb-btn" onclick={kit.previousPhoto}>Sebelumnya</button>
					<button type="button" class="kn-lb-btn" onclick={kit.nextPhoto}>Berikutnya</button>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}
			<button
				class="kn-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M9 17.5V6.5l9-2v11" /><circle cx="7" cy="17.5" r="2.2" /><circle
						cx="16"
						cy="15.5"
						r="2.2"
					/></svg
				>
			</button>
		{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Kinetika Literata';
		src: url('/fonts/kinetika/kinetika-literata.woff2') format('woff2');
		font-weight: 200 900;
		font-style: normal;
		font-display: swap;
	}

	@font-face {
		font-family: 'Kinetika Literata';
		src: url('/fonts/kinetika/kinetika-literata-italic.woff2') format('woff2');
		font-weight: 200 900;
		font-style: italic;
		font-display: swap;
	}

	@font-face {
		font-family: 'Kinetika Script';
		src: url('/fonts/kinetika/kinetika-mrs-saint-delafield.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	.kinetika-theme {
		--linen: #e7dfd0;
		--paper: #fbf7ee;
		--paper-2: #f4ecdd;
		--ink: #2b2622;
		--muted: #6a5b49;
		--rule: #dccfb7;
		--cloth: #1f3b33;
		--cloth-deep: #142822;
		--gold: #b8924a;
		--gold-text: #8a6a2e;
		--red: #9e2f2a;
		--pad: clamp(22px, 6vw, 40px);
		--book-w: min(1240px, calc(100vw - 64px));
		--read: 0;
		position: relative;
		min-height: 100svh;
		background:
			repeating-linear-gradient(0deg, rgb(43 38 34 / 0.018) 0 1px, transparent 1px 4px),
			repeating-linear-gradient(90deg, rgb(43 38 34 / 0.018) 0 1px, transparent 1px 4px),
			var(--linen);
		color: var(--ink);
		font-family: 'Kinetika Literata', Georgia, 'Times New Roman', serif;
		font-optical-sizing: auto;
		font-size: 17px;
		line-height: 1.7;
		-webkit-font-smoothing: antialiased;
		overflow-x: clip;
	}

	.kinetika-theme :where(h2, h3, p, figure, blockquote, dl, dd, ol) {
		margin: 0;
	}

	.kinetika-theme :where(button, input, textarea) {
		font: inherit;
		color: inherit;
	}

	.kinetika-theme :where(a, button, input, textarea, [tabindex]):focus-visible {
		outline: 2px solid var(--red);
		outline-offset: 3px;
	}

	.kn-content {
		outline: none;
		padding-bottom: 0;
	}

	/* ------------------------------------------------------------------ reveal */
	.kinetika-theme [data-reveal] {
		transition:
			opacity 0.9s cubic-bezier(0.2, 0.7, 0.2, 1),
			transform 0.9s cubic-bezier(0.2, 0.7, 0.2, 1);
	}

	.kinetika-theme [data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translateY(18px);
	}

	/* ------------------------------------------------------------------ ribbon bookmark */
	.kn-ribbon {
		position: fixed;
		top: 0;
		right: 7px;
		z-index: 20;
		width: 15px;
		height: 62svh;
		overflow: hidden;
		pointer-events: none;
	}

	.kn-ribbon span {
		position: absolute;
		inset: 0;
		background:
			linear-gradient(
				90deg,
				rgb(0 0 0 / 0.18),
				transparent 30%,
				rgb(255 255 255 / 0.16) 55%,
				transparent 75%
			),
			var(--red);
		clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 14px), 0 100%);
		transform: translate3d(0, calc((var(--read) - 1) * (62svh - 58px)), 0);
		filter: drop-shadow(0 2px 2px rgb(0 0 0 / 0.25));
		transition: transform 0.12s linear;
	}

	/* ------------------------------------------------------------------ running head */
	.kn-runhead {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		justify-content: space-between;
		gap: 16px;
		padding: 12px var(--pad) 10px;
		background: rgb(251 247 238 / 0.94);
		border-bottom: 1px solid var(--rule);
		font-size: 10.5px;
		font-weight: 600;
		line-height: 1.3;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--muted);
		padding-right: calc(var(--pad) + 30px);
	}

	.kn-runhead-title {
		font-style: italic;
		font-weight: 500;
		letter-spacing: 0.08em;
		text-transform: none;
		font-size: 13px;
		text-align: right;
		color: var(--ink);
	}

	/* ------------------------------------------------------------------ the book (mobile = one page) */
	.kn-book {
		position: relative;
		display: block;
		background:
			linear-gradient(90deg, rgb(43 38 34 / 0.1), transparent 14px),
			linear-gradient(
				270deg,
				#e6dcc8 0 1px,
				var(--paper) 1px 2px,
				#e0d5bf 2px 3px,
				transparent 3px
			),
			var(--paper);
	}

	.kn-spread {
		position: relative;
		display: grid;
		gap: 30px;
		padding: clamp(48px, 9vw, 72px) calc(var(--pad) + 14px) 28px var(--pad);
		scroll-margin-top: 44px;
	}

	.kn-spread + .kn-spread {
		border-top: 1px solid var(--rule);
	}

	.kn-left,
	.kn-right {
		position: relative;
		min-width: 0;
	}

	.kn-right {
		display: grid;
		gap: 26px;
		align-content: start;
	}

	/* folios */
	.kn-folios {
		display: flex;
		justify-content: center;
		padding-top: 10px;
		font-size: 13px;
		font-style: italic;
		color: var(--muted);
		font-variant-numeric: oldstyle-nums;
	}

	.kn-folios > span:not(.kn-folio-mid) {
		display: none;
	}

	/* ------------------------------------------------------------------ shared type */
	.kn-chapter-no {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kinetika-theme h2 {
		margin-top: 10px;
		font-size: clamp(38px, 10vw, 60px);
		font-weight: 500;
		font-variation-settings: 'opsz' 72;
		line-height: 1.04;
		letter-spacing: -0.015em;
		text-wrap: balance;
		outline: none;
	}

	.kn-kicker {
		margin-top: 8px;
		font-size: 19px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-opener {
		position: relative;
		display: grid;
		justify-items: start;
	}

	.kn-opener-orn {
		width: 150px;
		margin: 22px 0 18px;
	}

	.kn-blurb {
		max-width: 34ch;
		font-size: 16px;
		line-height: 1.65;
		color: var(--muted);
	}

	.kn-numeral {
		display: none;
	}

	.kn-prose {
		font-size: 17px;
		line-height: 1.75;
		hyphens: auto;
		text-wrap: pretty;
	}

	.kn-drop::first-letter {
		float: left;
		margin: 0.07em 0.06em 0 0;
		padding: 0;
		font-size: 3.55em;
		font-weight: 600;
		font-variation-settings: 'opsz' 72;
		line-height: 0.78;
		color: var(--cloth);
	}

	.kn-link {
		display: inline-flex;
		gap: 6px;
		align-items: center;
		min-height: 44px;
		color: var(--red);
		font-style: italic;
		font-weight: 500;
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 4px;
	}

	.kn-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 46px;
		padding: 0 22px;
		border: 1px solid var(--cloth);
		border-radius: 999px;
		background: transparent;
		color: var(--cloth);
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background 0.25s ease,
			color 0.25s ease,
			transform 0.25s ease;
	}

	.kn-btn:hover:not(:disabled) {
		background: var(--cloth);
		color: #f3dfa6;
	}

	.kn-btn-solid {
		background:
			repeating-linear-gradient(90deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 3px), var(--cloth);
		color: #f3dfa6;
		box-shadow: inset 0 0 0 1px rgb(201 159 82 / 0.55);
	}

	.kn-btn:disabled {
		opacity: 0.6;
		cursor: default;
	}

	.kn-msg {
		font-size: 15px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-msg-error {
		color: var(--red);
		font-style: normal;
	}

	/* ------------------------------------------------------------------ plates with tissue guard */
	.kn-plate {
		display: grid;
		gap: 10px;
	}

	.kn-plate-frame {
		position: relative;
		aspect-ratio: var(--ratio, 4 / 5);
		padding: 10px;
		background: #fffdf8;
		box-shadow:
			0 0 0 1px var(--rule),
			0 18px 30px -22px rgb(43 38 34 / 0.55);
		overflow: hidden;
		perspective: 900px;
	}

	.kn-plate-frame img,
	.kn-plate-empty {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: center 30%;
		box-shadow: inset 0 0 0 1px rgb(43 38 34 / 0.12);
	}

	.kn-plate-frame img {
		filter: sepia(0.08) saturate(0.96);
	}

	.kn-plate-empty {
		display: grid;
		place-content: center;
		justify-items: center;
		gap: 12px;
		padding: 18%;
		background: var(--paper-2);
		color: var(--cloth);
	}

	.kn-plate-empty span {
		font-size: clamp(40px, 9vw, 72px);
		font-style: italic;
		font-variation-settings: 'opsz' 72;
		line-height: 1;
	}

	.kn-plate-empty :global(svg) {
		width: 110px;
	}

	.kn-tissue {
		position: absolute;
		inset: 0;
		background:
			repeating-linear-gradient(8deg, rgb(255 255 255 / 0.12) 0 2px, transparent 2px 6px),
			rgb(250 246 236 / 0.8);
		box-shadow: 0 1px 0 rgb(43 38 34 / 0.08);
		transform-origin: 50% 0;
		transition:
			transform 1.25s cubic-bezier(0.55, 0.1, 0.2, 1) 0.35s,
			opacity 1.25s ease 0.35s;
		pointer-events: none;
	}

	.kn-plate:global(.is-in) .kn-tissue {
		opacity: 0;
		transform: rotateX(-82deg) translateY(-6%);
	}

	.kn-plate figcaption {
		font-size: 13px;
		font-style: italic;
		line-height: 1.4;
		color: var(--muted);
		text-align: center;
	}

	/* ------------------------------------------------------------------ title page */
	.kn-titlepage {
		padding-top: 44px;
	}

	.kn-title-copy {
		justify-items: center;
		gap: 14px;
		text-align: center;
	}

	.kn-tp-kicker {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.46em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-titlepage .kn-tp-names {
		display: grid;
		gap: 4px;
		margin: 0;
		font-size: clamp(46px, 14vw, 88px);
		font-style: italic;
		font-weight: 400;
		line-height: 1;
	}

	.kn-tp-names span {
		font-size: calc(1em * var(--s, 1));
		overflow-wrap: anywhere;
	}

	.kn-tp-names i {
		font-size: 0.55em;
		color: var(--red);
	}

	.kn-tp-sub {
		font-size: 18px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-tp-orn {
		width: 170px;
	}

	.kn-tp-date {
		font-size: 14px;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.kn-tp-imprint {
		margin-top: 18px;
		padding-top: 14px;
		border-top: 1px solid var(--rule);
		font-size: 13px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-frontis {
		max-width: 420px;
		justify-self: center;
		width: 100%;
	}

	/* ------------------------------------------------------------------ dedication */
	.kn-dedication-left {
		display: grid;
		gap: 14px;
	}

	.kn-dedication-text {
		font-size: 19px;
		font-style: italic;
		line-height: 1.65;
		text-wrap: pretty;
	}

	.kn-dedication-for {
		display: grid;
		gap: 0;
		margin-top: 4px;
	}

	.kn-dedication-for span {
		font-size: 12px;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-dedication-for strong {
		font-family: 'Kinetika Script', cursive;
		font-weight: 400;
		font-size: 40px;
		line-height: 1.2;
		color: var(--cloth);
		overflow-wrap: anywhere;
	}

	.kn-epigraph-page {
		align-content: center;
	}

	.kn-epigraph {
		position: relative;
		padding: 26px 0 0 22px;
		border-left: 2px solid var(--red);
	}

	.kn-epigraph::before {
		content: '“';
		position: absolute;
		top: -18px;
		left: 14px;
		font-size: 72px;
		font-style: italic;
		line-height: 1;
		color: rgb(158 47 42 / 0.28);
	}

	.kn-epigraph p,
	.kn-epigraph-empty {
		font-size: 18px;
		font-style: italic;
		line-height: 1.75;
		text-wrap: pretty;
	}

	/* ------------------------------------------------------------------ table of contents */
	.kn-toc-left {
		display: grid;
		gap: 10px;
	}

	.kn-toc-list {
		display: grid;
		gap: 2px;
		padding: 0;
		list-style: none;
		counter-reset: toc;
	}

	.kn-toc-list a {
		display: grid;
		grid-template-columns: auto auto 1fr auto;
		grid-template-areas: 'no no no no' 'title title dots page';
		align-items: baseline;
		column-gap: 10px;
		min-height: 44px;
		padding: 12px 0;
		border-bottom: 1px solid transparent;
		color: inherit;
		text-decoration: none;
		transition: color 0.2s ease;
	}

	.kn-toc-no {
		grid-area: no;
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-toc-title {
		grid-area: title;
		font-size: 21px;
		font-variation-settings: 'opsz' 40;
	}

	.kn-toc-dots {
		grid-area: dots;
		align-self: end;
		margin-bottom: 0.45em;
		border-bottom: 2px dotted #c4b495;
	}

	.kn-toc-page {
		grid-area: page;
		font-style: italic;
		font-variant-numeric: oldstyle-nums;
		color: var(--muted);
	}

	.kn-toc-list a:hover .kn-toc-title,
	.kn-toc-list a:focus-visible .kn-toc-title {
		color: var(--red);
	}

	/* ------------------------------------------------------------------ couple */
	.kn-cast {
		display: grid;
		gap: 40px;
	}

	.kn-person {
		display: grid;
		gap: 16px;
	}

	.kn-person-copy {
		display: grid;
		gap: 4px;
		text-align: center;
	}

	.kn-role {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-person h3 {
		font-size: calc(clamp(32px, 8vw, 40px) * var(--s, 1));
		font-style: italic;
		font-weight: 400;
		font-variation-settings: 'opsz' 72;
		line-height: 1.1;
		overflow-wrap: anywhere;
	}

	.kn-parents {
		font-size: 15.5px;
		line-height: 1.55;
		color: var(--muted);
	}

	.kn-parents em {
		display: block;
		color: var(--ink);
	}

	/* ------------------------------------------------------------------ story */
	.kn-stories {
		display: grid;
		gap: 22px;
		padding: 0;
		list-style: none;
	}

	.kn-story {
		display: grid;
		gap: 12px;
	}

	.kn-story-head {
		display: flex;
		flex-wrap: wrap;
		gap: 4px 14px;
		align-items: baseline;
	}

	.kn-section-mark {
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.24em;
		color: var(--red);
	}

	.kn-story-date {
		font-size: 14px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-story h3 {
		font-size: clamp(26px, 6.5vw, 32px);
		font-weight: 500;
		font-variation-settings: 'opsz' 48;
		line-height: 1.15;
	}

	.kn-asterism {
		margin-top: 10px;
		font-size: 20px;
		text-align: center;
		color: var(--gold-text);
	}

	/* ------------------------------------------------------------------ events */
	.kn-countdown {
		padding: 22px 18px 20px;
		border-block: 3px double var(--cloth);
		text-align: center;
	}

	.kn-countdown-label {
		font-size: 15px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-countdown-grid {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		margin-top: 10px;
	}

	.kn-count {
		display: grid;
		gap: 2px;
	}

	.kn-count + .kn-count {
		border-left: 1px solid var(--rule);
	}

	.kn-count strong {
		font-size: clamp(30px, 8.5vw, 44px);
		font-weight: 500;
		font-variation-settings: 'opsz' 72;
		line-height: 1.05;
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--cloth);
	}

	.kn-count span {
		font-size: 10.5px;
		font-weight: 600;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-scenes {
		display: grid;
		gap: 22px;
	}

	.kn-scene {
		position: relative;
		display: grid;
		gap: 10px;
		padding: 24px 22px 18px;
		background: #fffdf8;
		box-shadow:
			0 0 0 1px var(--rule),
			0 14px 26px -22px rgb(43 38 34 / 0.6);
	}

	.kn-scene::before {
		content: '';
		position: absolute;
		inset: 6px;
		border: 1px solid rgb(184 146 74 / 0.35);
		pointer-events: none;
	}

	.kn-scene-no {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-scene h3 {
		font-size: 30px;
		font-weight: 500;
		font-variation-settings: 'opsz' 60;
		line-height: 1.1;
	}

	.kn-scene-day {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 8px 0;
		border-block: 1px solid var(--rule);
	}

	.kn-scene-day strong {
		font-size: 50px;
		font-weight: 400;
		font-style: italic;
		font-variation-settings: 'opsz' 72;
		line-height: 1;
		font-variant-numeric: lining-nums;
		color: var(--cloth);
	}

	.kn-scene-day span {
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.14em;
		line-height: 1.5;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-scene-meta {
		display: grid;
		gap: 6px;
	}

	.kn-scene-meta div {
		display: grid;
		grid-template-columns: 72px 1fr;
		gap: 10px;
	}

	.kn-scene-meta dt {
		padding-top: 3px;
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-scene-meta dd {
		font-size: 16px;
		line-height: 1.55;
	}

	/* ------------------------------------------------------------------ gallery */
	.kn-gallery {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 18px 14px;
	}

	.kn-shot {
		display: block;
		padding: 0;
		border: 0;
		background: none;
		text-align: inherit;
		cursor: zoom-in;
		transition: transform 0.35s ease;
	}

	.kn-shot-wide {
		grid-column: 1 / -1;
	}

	.kn-shot:hover {
		transform: translateY(-3px) rotate(-0.4deg);
	}

	.kn-shot .kn-plate-frame {
		padding: 7px;
	}

	/* ------------------------------------------------------------------ rsvp: library card */
	.kn-card {
		position: relative;
		padding: 22px 20px 26px;
		background:
			repeating-linear-gradient(0deg, transparent 0 31px, rgb(98 140 170 / 0.22) 31px 32px), #f6ecd6;
		background-position: 0 14px;
		box-shadow:
			0 0 0 1px #e1d2b1,
			0 22px 40px -28px rgb(43 38 34 / 0.7);
		overflow: hidden;
	}

	.kn-card::before {
		content: '';
		position: absolute;
		inset: 0 auto 0 34px;
		width: 1px;
		background: rgb(158 47 42 / 0.35);
	}

	.kn-card > * {
		position: relative;
	}

	.kn-card-head {
		display: grid;
		gap: 2px;
		padding: 0 96px 12px 26px;
		border-bottom: 2px solid var(--red);
	}

	.kn-card-head p {
		font-size: 22px;
		font-weight: 700;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-card-head span {
		font-size: 13px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-card-table {
		display: grid;
		margin: 6px 0 16px;
		padding-left: 26px;
	}

	.kn-card-table div {
		display: grid;
		grid-template-columns: 76px 1fr;
		gap: 10px;
		align-items: baseline;
		min-height: 32px;
	}

	.kn-card-table dt,
	.kn-field label,
	.kn-choice legend {
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-card-table dd {
		font-size: 16px;
		font-style: italic;
	}

	.kn-form {
		display: grid;
		gap: 16px;
		padding-left: 26px;
	}

	.kn-field {
		display: grid;
		gap: 4px;
	}

	.kn-field-row {
		display: flex;
		justify-content: space-between;
		gap: 10px;
	}

	.kn-counter {
		font-size: 12px;
		color: var(--muted);
		font-variant-numeric: tabular-nums;
	}

	.kn-signature {
		width: 100%;
		min-height: 46px;
		padding: 0;
		border: 0;
		border-bottom: 1px solid #b6a37d;
		background: transparent;
		font-family: 'Kinetika Script', cursive;
		font-size: 34px;
		line-height: 1.3;
		color: #1d3a63;
	}

	.kn-choice {
		display: grid;
		gap: 6px;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}

	.kn-choice legend {
		margin-bottom: 6px;
		padding: 0;
	}

	.kn-choice label {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: 44px;
		font-size: 17px;
		cursor: pointer;
	}

	.kn-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}

	.kn-box {
		position: relative;
		flex: none;
		width: 22px;
		height: 22px;
		border: 1.5px solid var(--ink);
		background: #fffdf8;
	}

	.kn-choice label.chosen .kn-box::after {
		content: '';
		position: absolute;
		left: 5px;
		top: -6px;
		width: 9px;
		height: 20px;
		border: solid #1d3a63;
		border-width: 0 3px 3px 0;
		transform: rotate(40deg);
	}

	.kn-choice input:focus-visible + .kn-box {
		outline: 2px solid var(--red);
		outline-offset: 3px;
	}

	.kn-form textarea {
		width: 100%;
		min-height: 128px;
		padding: 2px 0 0;
		border: 0;
		background: transparent;
		font-size: 17px;
		line-height: 32px;
		resize: vertical;
		color: #1d3a63;
	}

	.kn-form textarea::placeholder {
		color: #9a8b72;
		font-style: italic;
	}

	.kn-state {
		display: grid;
		gap: 10px;
		justify-items: start;
		padding: 8px 0 4px 26px;
		font-size: 16px;
		line-height: 1.6;
	}

	.kn-state-title {
		font-size: 22px;
		font-style: italic;
		color: var(--cloth);
	}

	.kn-state-hint {
		font-size: 14px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-stamp {
		position: absolute;
		top: 16px;
		right: 14px;
		display: grid;
		justify-items: center;
		padding: 8px 14px 6px;
		border: 3px double rgb(158 47 42 / 0.85);
		border-radius: 8px;
		color: rgb(158 47 42 / 0.88);
		transform: rotate(-12deg);
		mix-blend-mode: multiply;
		pointer-events: none;
		animation: kn-stamp 0.5s cubic-bezier(0.3, 1.6, 0.5, 1) both;
	}

	.kn-stamp span {
		font-size: 22px;
		font-weight: 800;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.kn-stamp small {
		font-size: 11px;
		font-weight: 600;
		letter-spacing: 0.2em;
	}

	.kn-stamp-no {
		border-color: rgb(29 58 99 / 0.8);
		color: rgb(29 58 99 / 0.85);
	}

	@keyframes kn-stamp {
		from {
			opacity: 0;
			transform: rotate(-12deg) scale(1.9);
		}
	}

	/* ------------------------------------------------------------------ wishes: reader's notes */
	.kn-notes {
		display: grid;
		gap: 0;
		max-height: 520px;
		overflow-y: auto;
		padding: 4px 14px 8px 0;
		border-top: 1px solid var(--ink);
		scrollbar-width: thin;
		scrollbar-color: var(--gold) transparent;
	}

	.kn-note {
		display: grid;
		gap: 4px;
		padding: 16px 0;
		border-bottom: 1px solid var(--rule);
	}

	.kn-note-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 4px 10px;
	}

	.kn-note-head sup {
		font-size: 12px;
		font-weight: 600;
		color: var(--red);
	}

	.kn-note-head strong {
		font-size: 15px;
		font-weight: 600;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}

	.kn-note-head span {
		font-size: 13px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-note-head span.kn-note-yes {
		color: var(--cloth);
	}

	.kn-note-text {
		font-size: 16.5px;
		font-style: italic;
		line-height: 1.65;
		overflow-wrap: anywhere;
	}

	.kn-notes > .kn-msg,
	.kn-notes > .kn-btn {
		margin-top: 14px;
	}

	/* ------------------------------------------------------------------ gifts: card pockets */
	.kn-pockets {
		display: grid;
		gap: 30px;
	}

	.kn-pocket {
		position: relative;
		display: grid;
		padding-top: 18px;
	}

	.kn-pocket-card {
		position: relative;
		z-index: 1;
		display: grid;
		gap: 6px;
		justify-items: start;
		margin: 0 16px;
		padding: 18px 20px 22px;
		background: #fffdf8;
		box-shadow:
			0 0 0 1px var(--rule),
			0 -6px 16px -12px rgb(43 38 34 / 0.4);
	}

	.kn-pocket-kicker {
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-pocket-card h3 {
		font-size: 24px;
		font-weight: 500;
		line-height: 1.2;
	}

	.kn-pocket-number {
		font-size: 25px;
		font-weight: 500;
		letter-spacing: 0.08em;
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: anywhere;
		color: var(--cloth);
	}

	.kn-pocket-owner {
		margin-bottom: 8px;
		font-size: 15px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-pocket-front {
		position: relative;
		z-index: 2;
		display: grid;
		justify-items: center;
		gap: 2px;
		margin-top: -14px;
		padding: 22px 16px 16px;
		background:
			repeating-linear-gradient(90deg, rgb(43 38 34 / 0.03) 0 1px, transparent 1px 4px), #e9d9b6;
		clip-path: polygon(0 0, 42% 0, 50% 12px, 58% 0, 100% 0, 100% 100%, 0 100%);
		box-shadow: inset 0 -2px 0 rgb(43 38 34 / 0.1);
		text-align: center;
	}

	.kn-pocket-front span {
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-pocket-front small {
		font-size: 13px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-copy {
		min-height: 1.5em;
	}

	/* ------------------------------------------------------------------ ending + colophon */
	.kn-ending-left {
		display: grid;
		justify-items: center;
		gap: 14px;
		text-align: center;
	}

	.kn-ending-left h2 {
		font-size: clamp(64px, 18vw, 112px);
		font-style: italic;
		font-weight: 400;
	}

	.kn-ending-sub {
		font-size: 16px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-ending-left .kn-opener-orn {
		margin: 6px 0;
	}

	.kn-ending-left .kn-prose {
		max-width: 34ch;
	}

	.kn-sign-label {
		margin-top: 8px;
		font-size: 14px;
		font-style: italic;
		color: var(--muted);
	}

	.kn-sign {
		font-family: 'Kinetika Script', cursive;
		font-size: clamp(42px, 12vw, 60px);
		line-height: 1.25;
		color: var(--cloth);
		overflow-wrap: anywhere;
	}

	.kn-colophon {
		align-content: center;
		justify-items: center;
		gap: 16px;
		padding: 28px 22px;
		border: 1px solid var(--rule);
		text-align: center;
	}

	.kn-colophon-title {
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.4em;
		text-transform: uppercase;
		color: var(--red);
	}

	.kn-colophon dl {
		display: grid;
		gap: 8px;
		width: 100%;
		max-width: 360px;
	}

	.kn-colophon dl div {
		display: grid;
		grid-template-columns: 84px 1fr;
		gap: 12px;
		text-align: left;
	}

	.kn-colophon dt {
		padding-top: 3px;
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--muted);
	}

	.kn-colophon dd {
		font-size: 15px;
		line-height: 1.5;
	}

	.kn-colophon-note {
		max-width: 32ch;
		font-size: 14px;
		font-style: italic;
		color: var(--muted);
	}

	/* ------------------------------------------------------------------ back endpaper + cover */
	.kn-back {
		display: grid;
	}

	.kn-back-endpaper {
		height: clamp(90px, 18vw, 160px);
		background:
			linear-gradient(180deg, rgb(0 0 0 / 0.22), transparent 30%),
			var(--endpaper) center / 420px auto repeat,
			#3b4f4a;
	}

	.kn-back-cover {
		display: grid;
		justify-items: center;
		gap: 22px;
		padding: 54px var(--pad) 64px;
		background-color: var(--cloth);
		background-image:
			radial-gradient(90% 80% at 50% 0%, rgb(255 255 255 / 0.1), transparent 60%),
			repeating-linear-gradient(0deg, rgb(255 255 255 / 0.035) 0 1px, transparent 1px 3px),
			repeating-linear-gradient(90deg, rgb(0 0 0 / 0.08) 0 1px, transparent 1px 3px);
		color: #e9d6a6;
		text-align: center;
	}

	.kn-back-blurb {
		max-width: 34ch;
		font-size: 18px;
		font-style: italic;
		line-height: 1.6;
		color: #efe2bd;
	}

	.kn-back-mono {
		display: flex;
		align-items: baseline;
		gap: 4px;
		padding: 14px 18px;
		border: 1px solid rgb(201 159 82 / 0.7);
		border-radius: 50%;
		font-size: 26px;
		color: #d9b56c;
	}

	.kn-back-mono i {
		font-size: 0.7em;
	}

	.kn-barcode {
		display: grid;
		justify-items: center;
		gap: 4px;
		padding: 10px 14px 6px;
		background: #fbf7ee;
		color: var(--ink);
	}

	.kn-barcode svg {
		display: block;
		width: 150px;
		height: 46px;
		fill: var(--ink);
	}

	.kn-barcode span {
		font-size: 11px;
		letter-spacing: 0.12em;
		font-variant-numeric: lining-nums tabular-nums;
	}

	/* ------------------------------------------------------------------ lightbox */
	.kn-lightbox {
		width: min(100vw, 1100px);
		max-width: 100vw;
		height: min(100svh, 900px);
		max-height: 100svh;
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: #fbf7ee;
		overflow: hidden;
	}

	.kn-lightbox::backdrop {
		background: rgb(20 28 25 / 0.92);
	}

	.kn-lightbox[open] {
		display: grid;
		grid-template-rows: auto 1fr auto;
	}

	.kn-lb-bar,
	.kn-lb-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
		padding: 14px 18px;
	}

	.kn-lb-bar p {
		font-size: 15px;
		font-style: italic;
	}

	.kn-lb-stage {
		display: grid;
		place-items: center;
		min-height: 0;
		padding: 0 18px;
	}

	.kn-lb-stage img {
		max-width: 100%;
		max-height: 100%;
		padding: 10px;
		background: #fffdf8;
		object-fit: contain;
		box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.6);
	}

	.kn-lb-btn {
		min-height: 44px;
		padding: 0 20px;
		border: 1px solid rgb(243 223 166 / 0.6);
		border-radius: 999px;
		background: transparent;
		color: #f3dfa6;
		font-size: 12px;
		font-weight: 600;
		letter-spacing: 0.18em;
		text-transform: uppercase;
		cursor: pointer;
	}

	.kn-lb-btn:hover {
		background: rgb(243 223 166 / 0.12);
	}

	/* ------------------------------------------------------------------ music */
	.kn-music {
		position: fixed;
		left: 16px;
		bottom: 16px;
		z-index: 20;
		display: grid;
		place-items: center;
		width: 50px;
		height: 50px;
		border: 0;
		border-radius: 50%;
		background:
			repeating-linear-gradient(90deg, rgb(0 0 0 / 0.08) 0 1px, transparent 1px 3px), var(--cloth);
		color: #f3dfa6;
		box-shadow:
			inset 0 0 0 1px rgb(201 159 82 / 0.6),
			0 10px 22px -10px rgb(20 40 34 / 0.8);
		cursor: pointer;
	}

	.kn-music svg {
		width: 22px;
		height: 22px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.kn-music.is-playing svg {
		animation: kn-sway 1.8s ease-in-out infinite;
	}

	@keyframes kn-sway {
		50% {
			transform: rotate(-10deg) scale(1.06);
		}
	}

	@media (max-width: 639px) {
		.kn-card-head {
			padding-right: 88px;
		}

		.kn-card-head p {
			font-size: 18px;
			letter-spacing: 0.14em;
		}

		.kn-stamp {
			top: 12px;
			right: 8px;
			transform: rotate(-12deg) scale(0.86);
		}
	}

	/* ------------------------------------------------------------------ tablet */
	@media (min-width: 640px) {
		.kn-ribbon {
			right: max(8px, calc((100vw - min(760px, calc(100vw - 48px))) / 2 + 12px));
			width: 20px;
		}

		.kn-spread {
			padding-right: calc(var(--pad) + 22px);
		}

		.kn-book {
			width: min(760px, calc(100vw - 48px));
			margin: 0 auto;
			box-shadow:
				1px 0 0 #e6dcc8,
				2px 0 0 var(--paper),
				3px 0 0 #e0d5bf,
				4px 0 0 var(--paper),
				5px 0 0 #d6c9b0,
				0 30px 60px -30px rgb(43 38 34 / 0.5);
		}

		.kn-runhead {
			width: min(760px, calc(100vw - 48px));
			margin: 0 auto;
		}

		.kn-cast {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 28px;
		}

		.kn-pockets {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.kn-scenes {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.kn-gallery {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}

		.kn-shot-wide {
			grid-column: span 2;
		}

		.kn-titlepage {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
			align-items: center;
		}
	}

	/* ------------------------------------------------------------------ desktop: an open book spread */
	@media (min-width: 1024px) {
		.kinetika-theme {
			--pad: clamp(44px, 4.6vw, 72px);
		}

		.kn-content {
			padding: 0 0 0;
		}

		.kn-runhead {
			display: grid;
			grid-template-columns: 1fr 1fr;
			width: var(--book-w);
			margin: 0 auto;
			padding: 16px 0 12px;
			background: rgb(251 247 238 / 0.96);
			box-shadow: 0 10px 20px -18px rgb(43 38 34 / 0.6);
		}

		.kn-runhead span {
			text-align: center;
		}

		.kn-book {
			width: var(--book-w);
			margin: 0 auto;
			background:
				linear-gradient(
					90deg,
					transparent calc(50% - 46px),
					rgb(43 38 34 / 0.05) calc(50% - 14px),
					rgb(43 38 34 / 0.16) calc(50% - 1px),
					rgb(43 38 34 / 0.22) 50%,
					rgb(43 38 34 / 0.12) calc(50% + 2px),
					rgb(43 38 34 / 0.04) calc(50% + 16px),
					transparent calc(50% + 40px)
				),
				var(--paper);
			box-shadow:
				-1px 0 0 #e6dcc8,
				-2px 0 0 var(--paper),
				-3px 0 0 #e0d5bf,
				-4px 0 0 var(--paper),
				-5px 0 0 #d6c9b0,
				1px 0 0 #e6dcc8,
				2px 0 0 var(--paper),
				3px 0 0 #e0d5bf,
				4px 0 0 var(--paper),
				5px 0 0 #d6c9b0,
				0 40px 80px -40px rgb(43 38 34 / 0.6);
		}

		.kn-spread {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			gap: 0;
			padding: 0;
			padding-right: 0;
			scroll-margin-top: 48px;
		}

		.kn-spread + .kn-spread {
			border-top: 0;
		}

		.kn-spread + .kn-spread::before {
			content: '';
			position: absolute;
			top: 0;
			left: var(--pad);
			right: calc(50% + var(--pad));
			border-top: 1px solid var(--rule);
		}

		.kn-spread + .kn-spread::after {
			content: '';
			position: absolute;
			top: 0;
			left: calc(50% + var(--pad));
			right: var(--pad);
			border-top: 1px solid var(--rule);
		}

		.kn-left,
		.kn-right {
			padding: clamp(64px, 7vw, 96px) var(--pad) 40px;
		}

		.kn-left {
			position: sticky;
			top: 44px;
			align-self: start;
		}

		.kn-numeral {
			display: block;
			position: absolute;
			right: -0.06em;
			bottom: -0.32em;
			font-size: clamp(160px, 15vw, 240px);
			font-style: italic;
			font-weight: 300;
			font-variation-settings: 'opsz' 72;
			line-height: 1;
			color: rgb(184 146 74 / 0.13);
			pointer-events: none;
			user-select: none;
		}

		.kn-opener {
			min-height: min(62svh, 560px);
			align-content: start;
		}

		.kinetika-theme h2 {
			font-size: clamp(48px, 4.6vw, 72px);
		}

		.kn-folios {
			grid-column: 1 / -1;
			justify-content: space-between;
			padding: 0 var(--pad) 32px;
		}

		.kn-folios > span:not(.kn-folio-mid) {
			display: inline;
		}

		.kn-folio-mid {
			display: none;
		}

		/* title spread */
		.kn-titlepage .kn-left {
			position: relative;
			top: auto;
		}

		.kn-titlepage {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			min-height: calc(100svh - 44px);
		}

		.kn-titlepage .kn-left,
		.kn-titlepage .kn-right {
			align-self: center;
		}

		.kn-frontis {
			max-width: 460px;
		}

		.kn-titlepage .kn-tp-names {
			font-size: clamp(64px, 6.4vw, 100px);
		}

		/* dedication: centred, quiet */
		.kn-dedication-left {
			position: relative;
			top: auto;
			align-self: center;
			min-height: 64svh;
			align-content: center;
		}

		.kn-epigraph-page {
			min-height: 64svh;
		}

		/* toc + ending are short: no sticky */
		.kn-toc .kn-left,
		.kn-ending .kn-left {
			position: relative;
			top: auto;
		}

		.kn-cast {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.kn-scenes,
		.kn-pockets {
			grid-template-columns: 1fr;
		}

		.kn-gallery {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.kn-shot-wide {
			grid-column: 1 / -1;
		}

		.kn-ending .kn-left,
		.kn-ending .kn-right {
			align-self: center;
		}

		.kn-colophon {
			margin: clamp(64px, 7vw, 96px) var(--pad) 40px;
			padding: 40px 32px;
		}

		.kn-ribbon {
			right: calc((100vw - var(--book-w)) / 2 + 16px);
			width: 24px;
		}

		.kn-back {
			width: var(--book-w);
			margin: 0 auto;
			grid-template-columns: 1fr 1fr;
		}

		.kn-back-endpaper {
			height: auto;
			min-height: 380px;
			background:
				linear-gradient(270deg, rgb(0 0 0 / 0.3), transparent 14%),
				var(--endpaper) center / cover,
				#3b4f4a;
		}

		.kn-back-cover {
			align-content: center;
			padding: 64px 56px;
			box-shadow: inset 12px 0 18px -12px rgb(0 0 0 / 0.5);
		}
	}

	@media (min-width: 1024px) {
		.kn-back {
			margin-bottom: 64px;
			box-shadow: 0 40px 80px -40px rgb(43 38 34 / 0.6);
		}
	}

	/* ------------------------------------------------------------------ reduced motion */
	@media (prefers-reduced-motion: reduce) {
		.kinetika-theme [data-reveal],
		.kinetika-theme [data-reveal]:not(.is-in) {
			opacity: 1;
			transform: none;
			transition: none;
		}

		.kn-tissue {
			display: none;
		}

		.kn-ribbon span,
		.kn-shot,
		.kn-stamp,
		.kn-music.is-playing svg {
			transition: none;
			animation: none;
		}
	}
</style>
