<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import BuildSection from './BuildSection.svelte';
	import HouseElevation from './HouseElevation.svelte';
	import SitePlan from './SitePlan.svelte';
	import { STAGES, dateCode, shortName, stageFor } from './cetakbiru-geometry.js';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	/** Cover exit: unroll (≈850ms) + trace + fade into the first sheet. */
	const OPEN_DELAY = 1350;

	const groomShort = $derived(shortName(kit.groom));
	const brideShort = $derived(shortName(kit.bride));
	const code = $derived(dateCode(wedding.akad || wedding.reception));
	const projectNo = $derived(code ? code.split('.').reverse().join('') : '0001');
	const nameSize = $derived(
		kit.couple.length > 30
			? 'xl'
			: kit.couple.length > 22
				? 'l'
				: kit.couple.length > 15
					? 'm'
					: 's'
	);

	type Sheet = { id: string; title: string; label: string; no: string; index: number };

	const sheets = $derived.by(() => {
		const list = [
			{ id: 'hero', title: 'Tampak Depan', label: 'Elevation' },
			{ id: 'notes', title: 'Catatan Umum', label: 'General Notes' },
			{ id: 'couple', title: 'Mempelai', label: 'Details' },
			{ id: 'events', title: 'Waktu & Tempat', label: 'Site Plan' }
		];
		if (wedding.stories.length)
			list.push({ id: 'story', title: 'Kisah Kami', label: 'Section A–A' });
		if (wedding.gallery.length) list.push({ id: 'gallery', title: 'Galeri', label: 'Site Photos' });
		list.push(
			{ id: 'rsvp', title: 'Konfirmasi Kehadiran', label: 'Approval' },
			{ id: 'wishes', title: 'Ucapan & Doa', label: 'Revisions' }
		);
		if (kit.showGifts) list.push({ id: 'gift', title: 'Tanda Kasih', label: 'Appendix' });
		list.push({ id: 'closing', title: 'Terima Kasih', label: 'Sign-off' });
		return list.map((sheet, index) => ({ ...sheet, index: index + 1, no: `A-${pad(index + 1)}` }));
	});
	const sheetOf = (id: string): Sheet =>
		sheets.find((sheet) => sheet.id === id) ?? { id, title: '', label: '', no: 'A-00', index: 0 };

	let activeSheet = $state('hero');
	const current = $derived(sheetOf(activeSheet));

	/** Tracks which drawing sheet sits in the middle of the viewport (title block + sheet chip). */
	const trackSheets: Attachment<HTMLElement> = (root) => {
		if (!('IntersectionObserver' in window)) return;
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const id = (entry.target as HTMLElement).dataset.sheet;
					if (entry.isIntersecting && id) activeSheet = id;
				}
			},
			{ rootMargin: '-46% 0px -50% 0px' }
		);
		const watch = () =>
			root
				.querySelectorAll<HTMLElement>('[data-sheet]')
				.forEach((sheet) => observer.observe(sheet));
		watch();
		const mutations = new MutationObserver(watch);
		mutations.observe(root, { childList: true, subtree: true });
		return () => {
			mutations.disconnect();
			observer.disconnect();
		};
	};

	let storyStep = $state(-1);
	const stage = $derived(stageFor(storyStep, wedding.stories.length));

	/** The story whose card crosses the viewport centre decides how far the house is built. */
	const trackStory: Attachment<HTMLElement> = (list) => {
		if (!('IntersectionObserver' in window)) {
			storyStep = wedding.stories.length - 1;
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					const step = Number((entry.target as HTMLElement).dataset.step);
					if (entry.isIntersecting) storyStep = step;
					else if (step === 0 && entry.boundingClientRect.top > 0) storyStep = -1;
				}
			},
			{ rootMargin: '-40% 0px -40% 0px' }
		);
		list.querySelectorAll<HTMLElement>('[data-step]').forEach((item) => observer.observe(item));
		return () => observer.disconnect();
	};

	const stampText = (status: string) => (status === 'attending' ? 'Disetujui' : 'Diterima');
	const setSquareTicks = Array.from({ length: 25 }, (_, index) => 22 + index * 10);
	const rulerTicks = Array.from({ length: 61 }, (_, index) => index);
	const scaleCells = [0, 1, 2, 3, 4, 5, 6, 7];
</script>

<main class="cetakbiru-theme" style:--cb-paper="#123c6b">
	{#if kit.coverVisible}
		<section
			class="cb-cover"
			class:is-leaving={kit.opening}
			class:name-m={nameSize === 'm'}
			class:name-l={nameSize === 'l'}
			class:name-xl={nameSize === 'xl'}
			aria-label="Sampul undangan"
		>
			<div class="cb-desk" aria-hidden="true">
				<svg class="cb-setsquare" viewBox="0 0 300 300" focusable="false">
					<path d="M10 290H290L10 10ZM58 250H186L58 122Z" fill-rule="evenodd" />
					{#each setSquareTicks as x (x)}
						<line x1={x} y1="290" x2={x} y2={x % 50 === 2 ? 278 : 284} />
					{/each}
				</svg>
				<svg class="cb-ruler" viewBox="0 0 640 64" focusable="false">
					<rect x="1" y="1" width="638" height="62" rx="3" />
					{#each rulerTicks as index (index)}
						<line
							x1={20 + index * 10}
							y1="1"
							x2={20 + index * 10}
							y2={index % 10 === 0 ? 22 : index % 5 === 0 ? 15 : 10}
						/>
						{#if index % 10 === 0}<text x={20 + index * 10} y="36">{index / 10}</text>{/if}
					{/each}
					<text class="cb-ruler-scale" x="620" y="54">1 : 100</text>
				</svg>
			</div>

			<div class="cb-cover-sheet">
				<div class="cb-cover-paper">
					<div class="cb-cover-frame">
						<div class="cb-cover-strip">
							<span>Lembar A-00</span>
							<span class="cb-cover-strip-mid">Gambar Kerja · Rumah Kita</span>
							<span>No. {projectNo}</span>
						</div>
						<div class="cb-cover-body">
							<div class="cb-cover-text">
								<p class="cb-cover-eyebrow">Undangan Pernikahan</p>
								<div class="cb-cover-title">
									<h1 class="cb-cover-names">
										<span>{kit.groom}</span>
										<span class="cb-amp">&amp;</span>
										<span>{kit.bride}</span>
									</h1>
									<p class="cb-cover-date">
										<span class="cb-dim-arrow" aria-hidden="true"></span>
										<span class="cb-dim-value">{kit.eventDate.date}</span>
										<span class="cb-dim-arrow cb-dim-arrow--end" aria-hidden="true"></span>
									</p>
								</div>
							</div>
							<div class="cb-cover-drawing" aria-hidden="true">
								<HouseElevation
									groom={groomShort}
									bride={brideShort}
									date={code}
									on
									full={kit.opening}
									delay={1150}
									fullDelay={220}
									speed={1500}
								/>
							</div>
						</div>
						<div class="cb-cover-lower" aria-hidden="true">
							<dl class="cb-titleblock cb-cover-tb">
								<div>
									<dt>Proyek</dt>
									<dd>Membangun Rumah Tangga</dd>
								</div>
								<div>
									<dt>Arsitek</dt>
									<dd>{kit.couple}</dd>
								</div>
								<div>
									<dt>Skala</dt>
									<dd>1 : 1</dd>
								</div>
								<div>
									<dt>Tanggal</dt>
									<dd>{code || '—'}</dd>
								</div>
							</dl>
						</div>
					</div>
				</div>

				<div class="cb-roll-track" aria-hidden="true">
					<div class="cb-roll-shadow"></div>
					<div class="cb-roll"><span class="cb-roll-string"></span></div>
				</div>

				<div class="cb-tag-track">
					<div class="cb-tag">
						<span class="cb-tag-hole" aria-hidden="true"></span>
						<p class="cb-tag-label">Kepada Yth.</p>
						<p class="cb-tag-guest">Bapak/Ibu/Saudara/i</p>
						{#if kit.recipient}<p class="cb-tag-name">{kit.recipient}</p>{/if}
						<button
							type="button"
							class="cb-open"
							onclick={() => kit.open({ delay: OPEN_DELAY })}
							disabled={kit.opening}
						>
							<span>Buka Undangan</span>
							<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
								><path d="M12 4v14M6 12l6 6 6-6" /></svg
							>
						</button>
					</div>
				</div>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="cb-frame" aria-hidden="true">
			<span class="cb-frame-top">
				{#each ['A', 'B', 'C', 'D', 'E', 'F'] as letter (letter)}<span>{letter}</span>{/each}
			</span>
			<span class="cb-frame-side">
				{#each ['1', '2', '3', '4'] as number (number)}<span>{number}</span>{/each}
			</span>
		</div>

		<div class="cb-content" tabindex="-1" {@attach kit.reveal} {@attach trackSheets}>
			<div class="cb-main">
				<!-- A-01 Tampak depan -->
				<section
					class="cb-sheet cb-hero"
					id="{uid}-s-hero"
					data-sheet="hero"
					aria-labelledby="{uid}-hero"
				>
					<div class="cb-hero-top">
						<p class="cb-eyebrow" data-reveal>
							<span class="cb-eyebrow-no">{sheetOf('hero').no}</span> Elevation · Tampak Depan
						</p>
						<p class="cb-eyebrow cb-eyebrow--right" data-reveal>Proyek No. {projectNo}</p>
					</div>
					<p class="cb-hero-kicker" data-reveal>Undangan Pernikahan</p>
					<div class="cb-hero-title">
						<h2
							id="{uid}-hero"
							class="cb-hero-names"
							class:name-m={nameSize === 'm'}
							class:name-l={nameSize === 'l'}
							class:name-xl={nameSize === 'xl'}
							data-reveal
						>
							<span>{kit.groom}</span>
							<span class="cb-amp">&amp;</span>
							<span>{kit.bride}</span>
						</h2>
						<p class="cb-dimline" data-reveal>
							<span class="cb-dim-arrow" aria-hidden="true"></span>
							<span class="cb-dim-value">{kit.eventDate.date}</span>
							<span class="cb-dim-arrow cb-dim-arrow--end" aria-hidden="true"></span>
						</p>
					</div>

					{#if kit.couple.length <= 13}<div class="cb-hero-key" aria-hidden="true" data-reveal>
							<svg viewBox="0 0 170 132" focusable="false">
								<path class="cb-key-ring" d="M57 46a28 28 0 1 0 56 0a28 28 0 1 0-56 0" />
								<path class="cb-key-arrow" d="M85 10L95 52L85 46L75 52Z" />
								<path class="cb-key-cross" d="M85 18V74M57 46H113" />
								<text x="85" y="94">UTARA</text>
								<path class="cb-key-bar" d="M10 112H160V118H10Z" />
								<path class="cb-key-fill" d="M10 112H30V118H10ZM50 112H85V118H50Z" />
								<text class="cb-key-num" x="10" y="130">0</text>
								<text class="cb-key-num" x="50" y="130">2</text>
								<text class="cb-key-num" x="85" y="130">4</text>
								<text class="cb-key-num" x="160" y="130">8 m</text>
							</svg>
						</div>{/if}

					<div class="cb-hero-grid">
						<figure class="cb-hero-drawing" data-reveal>
							<HouseElevation
								groom={groomShort}
								bride={brideShort}
								date={code}
								on
								full
								delay={450}
								fullDelay={1100}
							/>
							<figcaption class="cb-figtitle">
								<span class="cb-figno" aria-hidden="true">1</span>
								<span>
									<strong>Tampak Depan — Rumah Kita</strong>
									<small>Skala 1 : 1 · Dua hati, satu atap</small>
								</span>
							</figcaption>
						</figure>

						<div class="cb-hero-side">
							{#if wedding.cover_url}
								<figure class="cb-print cb-hero-photo" data-reveal>
									<span class="cb-tape cb-tape--a" aria-hidden="true"></span>
									<span class="cb-tape cb-tape--b" aria-hidden="true"></span>
									<span class="cb-print-img">
										<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
									</span>
									<figcaption>
										<span>Foto Lokasi</span>
										<span>Ref. 01</span>
									</figcaption>
								</figure>
							{:else}
								<div class="cb-hero-monogram" data-reveal aria-hidden="true">
									<span>{kit.initials}</span>
								</div>
							{/if}
							<p class="cb-hero-lede" data-reveal>
								Dengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menyaksikan
								<mark>peletakan batu pertama</mark> rumah tangga kami.
							</p>
						</div>
					</div>
					<p class="cb-scrollcue" data-reveal aria-hidden="true">
						<span>Gulir untuk membuka lembar berikutnya</span>
						<svg viewBox="0 0 16 40" focusable="false"><path d="M8 0V38M2 32l6 6 6-6" /></svg>
					</p>
				</section>

				<!-- A-02 Catatan umum -->
				<section
					class="cb-sheet cb-notes"
					id="{uid}-s-notes"
					data-sheet="notes"
					aria-labelledby="{uid}-notes"
				>
					{@render head('notes', 'Catatan Umum')}
					<ol class="cb-notes-list">
						{#if wedding.quote}
							<li class="cb-note cb-note--quote" data-reveal>
								<span class="cb-note-no" aria-hidden="true">01</span>
								<blockquote>{wedding.quote}</blockquote>
								<span class="cb-bracket" aria-hidden="true"></span>
							</li>
						{/if}
						<li class="cb-note" data-reveal>
							<span class="cb-note-no" aria-hidden="true">{wedding.quote ? '02' : '01'}</span>
							<p>
								Seluruh pekerjaan dilaksanakan dengan memohon rahmat Tuhan Yang Maha Esa serta doa
								restu kedua orang tua dan keluarga besar.
							</p>
						</li>
						<li class="cb-note" data-reveal>
							<span class="cb-note-no" aria-hidden="true">{wedding.quote ? '03' : '02'}</span>
							<p>
								Kehadiran Bapak/Ibu/Saudara/i adalah bagian terpenting dari konstruksi kebahagiaan
								ini.
							</p>
							<span class="cb-hand cb-hand--note" aria-hidden="true">← sangat kami nantikan</span>
						</li>
					</ol>
				</section>

				<!-- A-03 Mempelai -->
				<section
					class="cb-sheet cb-couple"
					id="{uid}-s-couple"
					data-sheet="couple"
					aria-labelledby="{uid}-couple"
				>
					{@render head('couple', 'Mempelai')}
					<div class="cb-couple-grid">
						{#each kit.people as person, index (person.key)}
							<article
								class="cb-person cb-person--{person.key}"
								aria-label={person.role}
								data-reveal
							>
								<div class="cb-person-figure">
									<span class="cb-person-dim cb-person-dim--v" aria-hidden="true">
										<span>{person.role}</span>
									</span>
									<div class="cb-print cb-person-photo">
										{#if person.photo}
											<span class="cb-print-img">
												<img
													src={person.photo}
													alt={person.name}
													loading="lazy"
													decoding="async"
													width="480"
													height="640"
												/>
											</span>
										{:else}
											<span class="cb-person-fallback" aria-hidden="true">
												<span>{person.name.charAt(0)}</span>
												<small>Foto menyusul</small>
											</span>
										{/if}
									</div>
									<span class="cb-callout" aria-hidden="true">
										<span>{index + 1}</span>
										<span>{sheetOf('couple').no}</span>
									</span>
								</div>
								<p class="cb-person-role">Detail {index + 1} · {person.role}</p>
								<h3>{person.name}</h3>
								{#if person.parents}
									<p class="cb-person-parents">
										<span>{person.relationship}</span>
										{person.parents}
									</p>
								{/if}
							</article>
							{#if index === 0}
								<div class="cb-joint" aria-hidden="true" data-reveal>
									<svg viewBox="0 0 160 120" focusable="false">
										<path class="cb-joint-beam" d="M4 46H70V74H4M156 46H90V74H156" />
										<path class="cb-joint-plate" d="M58 36H102V84H58Z" />
										<path
											class="cb-joint-bolt"
											d="M70 50a4 4 0 1 0 8 0a4 4 0 1 0-8 0M82 50a4 4 0 1 0 8 0a4 4 0 1 0-8 0M70 70a4 4 0 1 0 8 0a4 4 0 1 0-8 0M82 70a4 4 0 1 0 8 0a4 4 0 1 0-8 0"
										/>
										<path class="cb-joint-dim" d="M58 100H102M58 94V106M102 94V106" />
									</svg>
									<span class="cb-joint-amp">&amp;</span>
									<span class="cb-joint-label">Sambungan kaku<br />tidak terpisahkan</span>
								</div>
							{/if}
						{/each}
					</div>
				</section>

				<!-- A-04 Waktu & tempat -->
				<section
					class="cb-sheet cb-events"
					id="{uid}-s-events"
					data-sheet="events"
					aria-labelledby="{uid}-events"
				>
					{@render head('events', 'Waktu & Tempat')}
					{#if kit.targetDate}
						<div class="cb-timer-wrap" data-reveal>
							<p class="cb-timer-title">Skala Waktu · Menuju Hari Bahagia</p>
							<div class="cb-timer" role="timer" aria-label="Hitung mundur hari bahagia">
								{#each kit.countdownItems as item (item.label)}
									<div class="cb-timer-cell">
										<strong>{pad(item.value)}</strong>
										<span>{item.label}</span>
									</div>
								{/each}
							</div>
							<div class="cb-scalebar" aria-hidden="true">
								{#each scaleCells as cell (cell)}<span></span>{/each}
							</div>
						</div>
					{/if}
					<div class="cb-events-grid">
						{#each kit.events as event, index (event.key)}
							<article class="cb-event" data-reveal>
								<header class="cb-event-head">
									<span class="cb-event-no">Detail {pad(index + 1)}</span>
									<h3>{event.label}</h3>
								</header>
								<div class="cb-event-plan">
									<SitePlan variant={event.key} label={event.key === 'akad' ? 'AKAD' : 'RESEPSI'} />
									<span class="cb-event-plan-title">Rencana Tapak</span>
								</div>
								<div class="cb-event-body">
									{#if event.calendar}
										<p class="cb-event-cal">
											<span class="cb-event-day">{event.calendar.day}</span>
											<span>
												<span class="cb-event-weekday">{event.calendar.weekday}</span>
												{event.calendar.monthYear}
											</span>
										</p>
									{/if}
									<dl class="cb-titleblock cb-event-tb">
										<div>
											<dt>Tanggal</dt>
											<dd>{event.date.date}</dd>
										</div>
										<div>
											<dt>Waktu</dt>
											<dd>{event.date.time || '—'}</dd>
										</div>
										{#if event.address}<div>
												<dt>Lokasi</dt>
												<dd>{event.address}</dd>
											</div>{/if}
									</dl>
									{#if event.maps}
										<a
											class="cb-btn cb-btn--ghost"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer"
										>
											<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
												><path
													d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11z"
												/><path d="M12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5" /></svg
											>
											Buka Google Maps
										</a>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</section>

				<!-- A-05 Kisah kami -->
				{#if wedding.stories.length}
					<section
						class="cb-sheet cb-story"
						id="{uid}-s-story"
						data-sheet="story"
						aria-labelledby="{uid}-story"
					>
						{@render head('story', 'Kisah Kami')}
						<p class="cb-lede" data-reveal>
							Setiap rumah dibangun bertahap. Begitu pula kisah kami — dari fondasi pertama hingga
							ruang yang hangat untuk pulang.
						</p>
						<div class="cb-story-grid">
							<div class="cb-story-figure" aria-hidden="true">
								<div class="cb-story-figure-inner">
									<BuildSection level={stage} />
									<div class="cb-story-meta">
										<span class="cb-figno">2</span>
										<span>
											<strong>Potongan A–A</strong>
											<small>
												Tahap {stage}/4 · {stage ? STAGES[stage - 1] : 'Persiapan lahan'}
											</small>
										</span>
									</div>
									<div class="cb-story-progress">
										{#each STAGES as name, index (name)}
											<span class:on={stage > index}></span>
										{/each}
									</div>
								</div>
							</div>
							<ol class="cb-story-list" {@attach trackStory}>
								{#each wedding.stories as story, index (story.id)}
									<li class="cb-story-item" data-reveal data-step={index}>
										<p class="cb-story-step">
											Tahap {pad(index + 1)} · {STAGES[stageFor(index, wedding.stories.length) - 1]}
										</p>
										{#if story.date}<p class="cb-story-date">{formatStoryDate(story.date)}</p>{/if}
										<h3>{story.title}</h3>
										<p class="cb-story-text">{story.content}</p>
										{#if story.image_url}
											<span class="cb-print cb-story-photo">
												<span class="cb-print-img">
													<img
														src={story.image_url}
														alt=""
														loading="lazy"
														decoding="async"
														width="640"
														height="480"
													/>
												</span>
											</span>
										{/if}
									</li>
								{/each}
							</ol>
						</div>
					</section>
				{/if}

				<!-- A-06 Galeri -->
				{#if wedding.gallery.length}
					<section
						class="cb-sheet cb-gallery"
						id="{uid}-s-gallery"
						data-sheet="gallery"
						aria-labelledby="{uid}-gallery"
					>
						{@render head('gallery', 'Galeri')}
						<p class="cb-lede" data-reveal>
							Dokumentasi lapangan — dicetak biru, dan berwarna kembali saat Anda membukanya.
						</p>
						<div class="cb-gallery-grid">
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									class="cb-shot"
									data-reveal
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<span class="cb-print">
										<span class="cb-print-img">
											<img
												src={photo.url}
												alt={'Foto ' + kit.couple + ' ' + (index + 1)}
												width="600"
												height="800"
												loading="lazy"
												decoding="async"
											/>
										</span>
										<span class="cb-shot-label" aria-hidden="true">
											<span>Dok. {pad(index + 1)}</span>
											<span>{photo.name || 'Lapangan'}</span>
										</span>
									</span>
								</button>
							{/each}
						</div>
					</section>
				{/if}

				<!-- A-07 RSVP -->
				<section
					class="cb-sheet cb-rsvp"
					id="{uid}-s-rsvp"
					data-sheet="rsvp"
					aria-labelledby="{uid}-rsvp"
				>
					{@render head('rsvp', 'Konfirmasi Kehadiran')}
					<div class="cb-rsvp-grid">
						<div class="cb-rsvp-intro" data-reveal>
							<p class="cb-lede">
								Mohon kesediaan Bapak/Ibu/Saudara/i memeriksa dan menandatangani lembar persetujuan
								ini, agar kami dapat menyiapkan tempat terbaik untuk Anda.
							</p>
							<ul class="cb-checklist" aria-hidden="true">
								<li>Periksa nama tamu</li>
								<li>Pilih status kehadiran</li>
								<li>Tuliskan ucapan &amp; doa</li>
							</ul>
						</div>
						<div class="cb-formsheet" data-reveal>
							<div class="cb-formsheet-head" aria-hidden="true">
								<span>Formulir Persetujuan</span>
								<span>No. {projectNo}-RSVP</span>
							</div>
							<div class="cb-formsheet-body">
								{#if rsvp.loading}<p class="cb-state" role="status">Memuat data tamu...</p>
								{:else if !rsvp.token}<p class="cb-state">
										Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
									</p>
								{:else if !rsvp.guest}
									<p class="cb-state" role="alert">{rsvp.errorMessage}</p>
									<button type="button" class="cb-btn cb-btn--ghost" onclick={rsvp.loadGuest}
										>Coba lagi</button
									>
								{:else}
									<form class="cb-form" onsubmit={rsvp.submit}>
										<div class="cb-field">
											<label for="{uid}-guest-name">Nama tamu</label>
											<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
										</div>
										<fieldset class="cb-field cb-choices" disabled={rsvp.sending}>
											<legend>Konfirmasi kehadiran</legend>
											<label class="cb-choice" class:chosen={rsvp.attendance === 'attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="attending"
													bind:group={rsvp.attendance}
													required
												/><span class="cb-box" aria-hidden="true"></span>Ya, saya hadir</label
											>
											<label class="cb-choice" class:chosen={rsvp.attendance === 'not_attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="not_attending"
													bind:group={rsvp.attendance}
													required
												/><span class="cb-box" aria-hidden="true"></span>Maaf, tidak bisa hadir</label
											>
										</fieldset>
										<div class="cb-field">
											<span class="cb-field-row">
												<label for="{uid}-message">Ucapan &amp; Doa</label>
												<span class="cb-count">{rsvp.message.length}/1000</span>
											</span>
											<textarea
												id="{uid}-message"
												rows="4"
												maxlength="1000"
												bind:value={rsvp.message}
												disabled={rsvp.sending}></textarea>
										</div>
										<button type="submit" class="cb-btn cb-btn--solid" disabled={rsvp.sending}
											>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
										>
										{#if rsvp.errorMessage}<p class="cb-msg cb-msg--error" role="alert">
												{rsvp.errorMessage}
											</p>{/if}
										{#if rsvp.feedback}<p class="cb-msg" role="status">{rsvp.feedback}</p>{/if}
									</form>
									{#if rsvp.guest.rsvp_status !== 'pending'}
										{#key rsvp.guest.rsvp_status}
											<div
												class="cb-stamp"
												class:cb-stamp--soft={rsvp.guest.rsvp_status !== 'attending'}
												aria-hidden="true"
											>
												<span class="cb-stamp-word">{stampText(rsvp.guest.rsvp_status)}</span>
												<span class="cb-stamp-sub"
													>{attendanceLabel(rsvp.guest.rsvp_status)} · {code || 'RSVP'}</span
												>
											</div>
										{/key}
									{/if}
								{/if}
							</div>
						</div>
					</div>
				</section>

				<!-- A-08 Ucapan -->
				<section
					class="cb-sheet cb-wishes"
					id="{uid}-s-wishes"
					data-sheet="wishes"
					aria-labelledby="{uid}-wishes"
				>
					{@render head('wishes', 'Ucapan & Doa')}
					<p class="cb-lede" data-reveal>
						Catatan revisi dari para sahabat — setiap doa menguatkan rumah yang kami bangun.
					</p>
					<div class="cb-revtable" data-reveal>
						<div class="cb-rev-head" aria-hidden="true">
							<span>Rev.</span><span>Nama</span><span>Catatan</span><span>Status</span>
						</div>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="cb-rev-scroll"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="cb-rev">
									<span class="cb-rev-no" aria-hidden="true">
										<svg viewBox="0 0 28 24" focusable="false"><path d="M14 2L26 22H2Z" /></svg>
										<span>{index + 1}</span>
									</span>
									<h3>{wish.name}</h3>
									<p>{wish.message}</p>
									<span
										class="cb-rev-status"
										class:is-yes={wish.rsvp_status === 'attending'}
										class:is-no={wish.rsvp_status === 'not_attending'}
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="cb-state" role="status">Memuat ucapan...</p>{/if}
							{#if rsvp.messagesError}<p class="cb-state" role="alert">{rsvp.messagesError}</p>
								<button type="button" class="cb-btn cb-btn--ghost" onclick={rsvp.retryMessages}
									>Coba lagi</button
								>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="cb-state">
									Belum ada ucapan.
								</p>{/if}
						</div>
					</div>
				</section>

				<!-- A-09 Tanda kasih -->
				{#if kit.showGifts}
					<section
						class="cb-sheet cb-gift"
						id="{uid}-s-gift"
						data-sheet="gift"
						aria-labelledby="{uid}-gift"
					>
						{@render head('gift', 'Tanda Kasih')}
						<p class="cb-lede" data-reveal>
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
						<div class="cb-gift-grid">
							{#each kit.gifts as gift, index (index)}
								<article class="cb-giftcard" data-reveal>
									<span class="cb-giftcard-hole" aria-hidden="true"></span>
									<p class="cb-giftcard-no">Lampiran {String.fromCharCode(65 + index)}</p>
									<h3>{gift.provider || gift.name}</h3>
									<p class="cb-giftcard-number">{gift.number}</p>
									<p class="cb-giftcard-owner">a.n. {gift.owner || gift.name}</p>
									<button
										type="button"
										class="cb-btn cb-btn--ghost"
										onclick={() => kit.copyAccount(gift.number)}
									>
										<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"
											><path d="M9 9h10v11H9zM5 15V4h10" /></svg
										>
										Salin nomor rekening
									</button>
								</article>
							{/each}
						</div>
						<p class="cb-msg" role="status">{kit.copyFeedback}</p>
					</section>
				{/if}

				<!-- A-10 Penutup -->
				<footer
					class="cb-sheet cb-closing"
					id="{uid}-s-closing"
					data-sheet="closing"
					aria-labelledby="{uid}-closing"
					data-reveal
				>
					<p class="cb-eyebrow">
						<span class="cb-eyebrow-no">{sheetOf('closing').no}</span> Sign-off · Lembar terakhir
					</p>
					<h2 id="{uid}-closing" class="cb-closing-title">Terima Kasih</h2>
					<p class="cb-closing-text">
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<div class="cb-signs">
						{#each kit.people as person (person.key)}
							<div class="cb-sign">
								<span class="cb-sign-name" aria-hidden="true">{person.name}</span>
								<span class="cb-sign-role">{person.role}</span>
							</div>
						{/each}
					</div>
					<p class="cb-closing-couple">{kit.couple}</p>
					<dl class="cb-titleblock cb-closing-tb">
						<div>
							<dt>Proyek</dt>
							<dd>Membangun Rumah Tangga</dd>
						</div>
						<div>
							<dt>Arsitek</dt>
							<dd>{kit.couple}</dd>
						</div>
						<div>
							<dt>Tanggal</dt>
							<dd>{kit.eventDate.date}</dd>
						</div>
						<div>
							<dt>Skala</dt>
							<dd>1 : 1</dd>
						</div>
						<div>
							<dt>Lembar</dt>
							<dd>{sheetOf('closing').no} / {pad(sheets.length)}</dd>
						</div>
					</dl>
				</footer>
			</div>

			<aside class="cb-rail" aria-label="Blok judul gambar">
				<div class="cb-rail-mark" aria-hidden="true">
					<span>{kit.initials}</span>
				</div>
				<dl class="cb-rail-dl">
					<div>
						<dt>Proyek</dt>
						<dd>Membangun Rumah Tangga</dd>
					</div>
					<div>
						<dt>Arsitek</dt>
						<dd>{kit.couple}</dd>
					</div>
					<div>
						<dt>Tanggal</dt>
						<dd>{code || kit.eventDate.date}</dd>
					</div>
				</dl>
				<nav class="cb-rail-nav" aria-label="Daftar gambar">
					<p class="cb-rail-label">Daftar Gambar</p>
					<ol>
						{#each sheets as sheet (sheet.id)}
							<li>
								<a
									href="#{uid}-s-{sheet.id}"
									aria-current={activeSheet === sheet.id ? 'location' : undefined}
								>
									<span class="cb-rail-no">{sheet.no}</span>
									<span>{sheet.title}</span>
								</a>
							</li>
						{/each}
					</ol>
				</nav>
				<div class="cb-rail-current" aria-hidden="true">
					<span>Lembar</span>
					<strong>{current.no}</strong>
					<span>dari {pad(sheets.length)}</span>
				</div>
			</aside>

			{#key current.no}
				<p class="cb-chip" aria-hidden="true">
					<strong>{current.no}</strong>
					<span>{current.title}</span>
				</p>
			{/key}
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="cb-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="cb-lightbox-inner">
				<div class="cb-lightbox-bar">
					<p>Dok. {pad(kit.galleryIndex + 1)} / {pad(wedding.gallery.length)}</p>
					<button type="button" class="cb-btn cb-btn--ghost" onclick={kit.closePhoto}>Tutup</button>
				</div>
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
				{#if wedding.gallery.length > 1}
					<div class="cb-lightbox-nav">
						<button type="button" class="cb-btn cb-btn--ghost" onclick={kit.previousPhoto}
							>Sebelumnya</button
						>
						<button type="button" class="cb-btn cb-btn--ghost" onclick={kit.nextPhoto}
							>Berikutnya</button
						>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="cb-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">
					<circle class="cb-music-ring" cx="24" cy="24" r="21" />
					<path d="M19 31V17l12-3v14" />
					<circle cx="16.5" cy="31" r="2.6" />
					<circle cx="28.5" cy="28" r="2.6" />
				</svg>
			</button>{/if}
	{/if}
</main>

{#snippet head(id: string, title: string)}
	{@const sheet = sheetOf(id)}
	<header class="cb-head" data-reveal>
		<span class="cb-callout cb-callout--head" aria-hidden="true">
			<span>{sheet.index}</span>
			<span>{sheet.no}</span>
		</span>
		<div class="cb-head-text">
			<p class="cb-eyebrow">{sheet.label} · Lembar {sheet.no}</p>
			<h2 id="{uid}-{id}">{title}</h2>
			<p class="cb-scale" aria-hidden="true">Skala 1 : 1</p>
		</div>
	</header>
{/snippet}

<style>
	@font-face {
		font-family: 'CetakBiru Saira';
		src: url('/fonts/kreatif/cetakbiru-saira.woff2') format('woff2');
		font-weight: 100 900;
		font-stretch: 50% 125%;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'CetakBiru Red Hat Mono';
		src: url('/fonts/kreatif/cetakbiru-red-hat-mono.woff2') format('woff2');
		font-weight: 300 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'CetakBiru Architects Daughter';
		src: url('/fonts/kreatif/cetakbiru-architects-daughter.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	/* ---------- Tokens & paper ---------- */
	.cetakbiru-theme {
		--cb-bg: #123c6b;
		--cb-deep: #0c2e55;
		--cb-panel: rgb(10 38 72 / 0.62);
		--cb-ink: #eaf2ff;
		--cb-soft: rgb(234 242 255 / 0.8);
		--cb-line: rgb(234 242 255 / 0.78);
		--cb-hair: rgb(234 242 255 / 0.2);
		--cb-sky: #9ccbff;
		--cb-yellow: #ffc857;
		--cb-red: #ff8a7a;
		--cb-print: #f1f5fb;
		--cb-print-ink: #123c6b;
		--cb-display: 'CetakBiru Saira', 'Arial Narrow', 'Roboto Condensed', sans-serif;
		--cb-mono: 'CetakBiru Red Hat Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
		--cb-hand: 'CetakBiru Architects Daughter', 'Segoe Print', 'Comic Sans MS', cursive;
		--cb-ease: cubic-bezier(0.22, 0.8, 0.24, 1);
		--cb-pad: clamp(22px, 5.6vw, 76px);
		--cb-noise: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .92 0 0 0 0 .96 0 0 0 0 1 0 0 0 .13 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		--cb-grid:
			var(--cb-noise), linear-gradient(rgb(234 242 255 / 0.1) 1px, transparent 1px),
			linear-gradient(90deg, rgb(234 242 255 / 0.1) 1px, transparent 1px),
			linear-gradient(rgb(234 242 255 / 0.045) 1px, transparent 1px),
			linear-gradient(90deg, rgb(234 242 255 / 0.045) 1px, transparent 1px);
		--cb-grid-size: 220px 220px, 96px 96px, 96px 96px, 16px 16px, 16px 16px;
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		overflow-x: clip;
		background-color: var(--cb-bg);
		background-image: var(--cb-grid);
		background-size: var(--cb-grid-size);
		color: var(--cb-ink);
		font-family: var(--cb-display);
		font-size: 16px;
		font-weight: 400;
		line-height: 1.65;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	.cetakbiru-theme::before {
		content: '';
		position: fixed;
		inset: 0;
		z-index: 0;
		pointer-events: none;
		background:
			radial-gradient(110% 70% at 18% 0%, rgb(84 150 220 / 0.2), transparent 62%),
			radial-gradient(90% 60% at 100% 100%, rgb(3 16 36 / 0.5), transparent 70%),
			radial-gradient(80% 60% at 0% 100%, rgb(3 16 36 / 0.32), transparent 70%);
	}

	.cetakbiru-theme :where(h1, h2, h3, p, figure, blockquote, ol, ul, dl, dd, fieldset) {
		margin: 0;
		padding: 0;
	}

	.cetakbiru-theme :where(button, input, textarea) {
		font: inherit;
		color: inherit;
	}

	.cetakbiru-theme :where(a, button, input, textarea, [tabindex='0']):focus-visible {
		outline: 2px solid var(--cb-yellow);
		outline-offset: 3px;
	}

	.cetakbiru-theme [data-reveal] {
		transition:
			opacity 0.9s var(--cb-ease),
			transform 0.9s var(--cb-ease);
	}

	.cetakbiru-theme [data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translateY(22px);
	}

	/* ---------- Shared type ---------- */
	.cb-eyebrow {
		font: 500 11px/1.5 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--cb-sky);
	}

	.cb-eyebrow-no {
		display: inline-block;
		margin-right: 8px;
		padding: 1px 6px;
		border: 1px solid currentColor;
		color: var(--cb-yellow);
		letter-spacing: 0.12em;
	}

	.cb-lede {
		max-width: 58ch;
		margin: 0 0 clamp(32px, 5vw, 56px);
		color: var(--cb-soft);
		font-size: clamp(1.02rem, 1.4vw, 1.18rem);
		line-height: 1.7;
	}

	.cb-hand {
		font-family: var(--cb-hand);
		color: var(--cb-red);
	}

	.cb-figno {
		flex: none;
		display: grid;
		place-items: center;
		width: 30px;
		height: 30px;
		border: 1.5px solid var(--cb-line);
		border-radius: 50%;
		font: 600 12px var(--cb-mono);
	}

	.cb-figtitle,
	.cb-story-meta {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-top: 16px;
	}

	.cb-figtitle strong,
	.cb-story-meta strong {
		display: block;
		padding-bottom: 3px;
		border-bottom: 2px solid var(--cb-ink);
		box-shadow: 0 3px 0 -2px var(--cb-ink);
		font: 600 12px/1.3 var(--cb-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.cb-figtitle small,
	.cb-story-meta small {
		display: block;
		margin-top: 6px;
		font: 500 10.5px/1.3 var(--cb-mono);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		color: var(--cb-sky);
	}

	/* Dimension line with architectural ticks (used for dates). */
	.cb-cover-date,
	.cb-dimline {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--cb-sky);
		font: 500 clamp(11px, 1.1vw, 13px) / 1.3 var(--cb-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.cb-dim-value {
		flex: none;
		max-width: 80%;
		color: var(--cb-ink);
		text-align: center;
	}

	.cb-dim-arrow {
		position: relative;
		flex: 1 1 0;
		min-width: 22px;
		height: 1px;
		background: currentColor;
		transform-origin: right;
	}

	.cb-dim-arrow--end {
		transform-origin: left;
	}

	.cb-dim-arrow::before,
	.cb-dim-arrow::after {
		content: '';
		position: absolute;
		top: -9px;
		left: 0;
		width: 1px;
		height: 19px;
		background: currentColor;
	}

	.cb-dim-arrow::after {
		top: -6px;
		height: 13px;
		transform: rotate(45deg);
	}

	.cb-dim-arrow--end::before,
	.cb-dim-arrow--end::after {
		left: auto;
		right: 0;
	}

	/* ---------- Buttons ---------- */
	.cb-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		min-height: 46px;
		padding: 0 18px;
		border: 1.5px solid var(--cb-line);
		background: transparent;
		color: var(--cb-ink);
		font: 600 12px/1.2 var(--cb-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			color 0.25s ease,
			transform 0.25s ease;
	}

	.cb-btn svg {
		flex: none;
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.cb-btn--ghost:hover {
		background: rgb(234 242 255 / 0.12);
	}

	.cb-btn--solid {
		border-color: var(--cb-yellow);
		background: var(--cb-yellow);
		color: #0d2b50;
	}

	.cb-btn--solid:hover {
		background: #ffd57d;
	}

	.cb-btn:disabled {
		cursor: progress;
		opacity: 0.7;
	}

	/* ---------- Cyanotype prints ---------- */
	.cb-print {
		position: relative;
		display: block;
		padding: 9px 9px 0;
		background: var(--cb-print);
		color: var(--cb-print-ink);
		box-shadow:
			0 1px 0 rgb(255 255 255 / 0.6) inset,
			0 22px 40px -22px rgb(2 10 24 / 0.9);
	}

	.cb-print-img {
		position: relative;
		display: block;
		overflow: hidden;
		aspect-ratio: 4 / 5;
		background: #1d4f8a;
		isolation: isolate;
	}

	.cb-print-img img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: grayscale(1) contrast(1.18) brightness(1.06);
		transition: filter 0.8s ease;
	}

	.cb-print-img::after {
		content: '';
		position: absolute;
		inset: 0;
		background: #14427a;
		mix-blend-mode: screen;
		transition: opacity 0.8s ease;
	}

	.cb-print-img::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 1;
		box-shadow: inset 0 0 0 1px rgb(18 60 107 / 0.35);
		pointer-events: none;
	}

	.cb-tape {
		position: absolute;
		top: -11px;
		width: 76px;
		height: 22px;
		background: rgb(255 236 186 / 0.6);
		box-shadow: 0 1px 2px rgb(0 0 0 / 0.15);
	}

	.cb-tape--a {
		left: 16px;
		transform: rotate(-7deg);
	}

	.cb-tape--b {
		right: 16px;
		transform: rotate(6deg);
	}

	/* ---------- Title block tables ---------- */
	.cb-titleblock {
		display: grid;
		border: 1.5px solid var(--cb-line);
	}

	.cb-titleblock > div {
		display: grid;
		grid-template-columns: 86px minmax(0, 1fr);
		border-top: 1px solid var(--cb-hair);
	}

	.cb-titleblock > div:first-child {
		border-top: 0;
	}

	.cb-titleblock dt {
		padding: 9px 10px;
		border-right: 1px solid var(--cb-hair);
		color: var(--cb-sky);
		font: 600 9.5px/1.5 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.cb-titleblock dd {
		padding: 7px 12px;
		font-size: 0.98rem;
		line-height: 1.45;
		overflow-wrap: anywhere;
	}

	/* ---------- Cover ---------- */
	.cb-cover {
		--cb-peek: clamp(318px, 47svh, 392px);
		--cb-roll: 50px;
		--cb-gap: 14px;
		position: fixed;
		inset: 0;
		z-index: 30;
		overflow: hidden;
		overflow: clip;
		display: flex;
		justify-content: center;
		background:
			radial-gradient(80% 60% at 50% 28%, #173f6e 0%, transparent 70%),
			linear-gradient(180deg, #0b223f 0%, #071629 100%);
	}

	.cb-desk {
		position: absolute;
		inset: 0;
		pointer-events: none;
		background-image: radial-gradient(rgb(234 242 255 / 0.07) 1px, transparent 1.4px);
		background-size: 22px 22px;
	}

	.cb-setsquare {
		position: absolute;
		right: -70px;
		bottom: -50px;
		width: clamp(230px, 34vw, 470px);
		transform: rotate(-9deg);
		opacity: 0.55;
		animation: cb-tool-in 1.6s var(--cb-ease) 0.2s both;
	}

	.cb-setsquare path {
		fill: rgb(156 203 255 / 0.08);
		stroke: rgb(234 242 255 / 0.45);
		stroke-width: 1.4;
	}

	.cb-setsquare line,
	.cb-ruler line {
		stroke: rgb(234 242 255 / 0.4);
		stroke-width: 1;
	}

	.cb-ruler {
		position: absolute;
		left: -60px;
		bottom: 7%;
		width: clamp(300px, 44vw, 640px);
		transform: rotate(5deg);
		opacity: 0.5;
		animation: cb-tool-in 1.6s var(--cb-ease) 0.35s both;
	}

	.cb-ruler rect {
		fill: rgb(234 242 255 / 0.07);
		stroke: rgb(234 242 255 / 0.4);
	}

	.cb-ruler text {
		fill: rgb(234 242 255 / 0.55);
		font: 500 11px var(--cb-mono);
		text-anchor: middle;
	}

	.cb-ruler .cb-ruler-scale {
		text-anchor: end;
		letter-spacing: 0.12em;
	}

	.cb-cover-sheet {
		position: relative;
		width: min(100% - 32px, 1080px);
		height: calc(100svh - var(--cb-gap) * 2);
		margin-top: var(--cb-gap);
		animation: cb-rise 0.9s var(--cb-ease) both;
	}

	.cb-cover-paper {
		position: absolute;
		inset: 0;
		background-color: var(--cb-bg);
		background-image: var(--cb-grid);
		background-size: var(--cb-grid-size);
		clip-path: inset(0 0 calc(100% - var(--cb-peek)) 0);
		animation: cb-peek-paper 1.4s cubic-bezier(0.62, 0.04, 0.24, 1) 0.3s both;
	}

	.cb-cover-frame {
		position: absolute;
		inset: 10px;
		display: flex;
		flex-direction: column;
		padding: 0 clamp(14px, 4vw, 44px);
		border: 1.5px solid var(--cb-line);
		box-shadow:
			inset 0 0 0 4px var(--cb-bg),
			inset 0 0 0 5px var(--cb-hair);
	}

	.cb-cover-strip {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 0 10px;
		border-bottom: 1px solid var(--cb-hair);
		color: var(--cb-sky);
		font: 500 10px/1.3 var(--cb-mono);
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.cb-cover-strip-mid {
		display: none;
	}

	.cb-cover-eyebrow {
		margin-top: clamp(24px, 5.5svh, 58px);
		color: var(--cb-yellow);
		font: 500 11px/1.4 var(--cb-mono);
		letter-spacing: 0.34em;
		text-transform: uppercase;
		animation: cb-fade-up 0.9s var(--cb-ease) 1s both;
	}

	.cb-cover-title {
		width: fit-content;
		max-width: 100%;
	}

	.cb-cover-names,
	.cb-hero-names {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.2em;
		font-family: var(--cb-display);
		font-weight: 600;
		font-stretch: 60%;
		line-height: 0.88;
		letter-spacing: 0.005em;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}

	.cb-cover-names {
		margin-top: 12px;
		font-size: min(clamp(3.3rem, 17vw, 8.8rem), 12.5svh);
		animation: cb-fade-up 1s var(--cb-ease) 1.1s both;
	}

	.cb-hero-names.name-m {
		font-size: clamp(2.7rem, 13vw, 7.4rem);
	}

	.cb-hero-names.name-l {
		font-size: clamp(2.2rem, 10.5vw, 6rem);
	}

	.cb-hero-names.name-xl {
		font-size: clamp(1.9rem, 8.4vw, 4.8rem);
	}

	.name-m .cb-cover-names {
		font-size: min(clamp(2.7rem, 13vw, 7rem), 10.5svh);
	}

	.name-l .cb-cover-names {
		font-size: min(clamp(2.2rem, 10.5vw, 5.6rem), 8.5svh);
	}

	.name-xl .cb-cover-names {
		font-size: min(clamp(1.9rem, 8.4vw, 4.4rem), 7svh);
	}

	.cb-amp {
		color: var(--cb-yellow);
		font-weight: 300;
	}

	.cb-cover-date {
		margin-top: 18px;
		animation: cb-fade-up 0.9s var(--cb-ease) 1.3s both;
	}

	.cb-cover-date .cb-dim-arrow,
	.cb-dimline .cb-dim-arrow {
		animation: cb-dim-draw 0.9s var(--cb-ease) 1.5s both;
	}

	.cb-cover-body {
		display: grid;
		gap: 26px;
	}

	.cb-cover-drawing {
		width: min(100%, 460px);
		margin: 0 auto;
	}

	.cb-cover-lower {
		margin-top: auto;
		padding: 16px 0;
	}

	.cb-cover-tb dd {
		font-size: 0.9rem;
	}

	.cb-cover-tb dt,
	.cb-cover-tb dd {
		padding-block: 5px;
	}

	/* Roll */
	.cb-roll-track,
	.cb-tag-track {
		position: absolute;
		inset: 0;
		pointer-events: none;
		transform: translateY(var(--cb-peek));
		animation: cb-peek-roll 1.4s cubic-bezier(0.62, 0.04, 0.24, 1) 0.3s both;
	}

	.cb-roll {
		position: absolute;
		top: 0;
		left: -7px;
		right: -7px;
		height: var(--cb-roll);
		border-radius: 10px;
		transform: translateY(-50%);
		background:
			repeating-linear-gradient(90deg, rgb(234 242 255 / 0.14) 0 1px, transparent 1px 16px),
			linear-gradient(
				180deg,
				#0a2647 0%,
				#1a5594 20%,
				#4f93d6 36%,
				#2c6fb3 52%,
				#174a85 74%,
				#0a2442 100%
			);
		box-shadow:
			0 16px 26px -10px rgb(0 0 0 / 0.7),
			0 2px 0 rgb(255 255 255 / 0.06) inset;
	}

	.cb-roll::before,
	.cb-roll::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: calc(var(--cb-roll) * 0.36);
		border-radius: 50%;
		background:
			radial-gradient(circle, #0a2442 0 12%, transparent 13%),
			repeating-radial-gradient(circle, #dbe9ff 0 1px, #1b5596 1.6px 3.6px);
		box-shadow: 0 0 0 1px rgb(234 242 255 / 0.45);
	}

	.cb-roll::before {
		left: calc(var(--cb-roll) * -0.16);
	}

	.cb-roll::after {
		right: calc(var(--cb-roll) * -0.16);
	}

	.cb-roll-string {
		position: absolute;
		top: -2px;
		bottom: -2px;
		left: calc(50% - 1.5px);
		width: 3px;
		background: #f1dfbd;
		box-shadow: 0 0 0 0.5px rgb(0 0 0 / 0.3);
	}

	.cb-roll-shadow {
		position: absolute;
		left: 0;
		right: 0;
		top: calc(var(--cb-roll) * -0.5 - 30px);
		height: 30px;
		background: linear-gradient(to bottom, transparent, rgb(2 12 28 / 0.42));
	}

	/* Tag */
	.cb-tag {
		--cb-tag-w: min(300px, 84vw);
		position: absolute;
		top: calc(var(--cb-roll) / 2 + 26px);
		left: 50%;
		width: var(--cb-tag-w);
		margin-left: calc(var(--cb-tag-w) / -2);
		padding: 30px 22px 20px;
		color: var(--cb-print-ink);
		text-align: center;
		pointer-events: auto;
		background:
			linear-gradient(135deg, transparent 16px, var(--cb-print) 16.5px) top left / 51% 44px
				no-repeat,
			linear-gradient(225deg, transparent 16px, var(--cb-print) 16.5px) top right / 51% 44px
				no-repeat,
			linear-gradient(var(--cb-print), var(--cb-print)) bottom / 100% calc(100% - 43px) no-repeat;
		filter: drop-shadow(0 14px 18px rgb(0 0 0 / 0.45));
		transform-origin: 50% -26px;
		animation: cb-swing 1.8s cubic-bezier(0.3, 1.3, 0.4, 1) 1.45s both;
	}

	.cb-tag::before {
		content: '';
		position: absolute;
		left: calc(50% - 1px);
		bottom: calc(100% - 18px);
		width: 2px;
		height: 44px;
		background: #f1dfbd;
	}

	.cb-tag-hole {
		position: absolute;
		top: 10px;
		left: calc(50% - 7px);
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: #0b223f;
		box-shadow: 0 0 0 3px #d9e6f7;
	}

	.cb-tag-label {
		font: 600 10px/1.4 var(--cb-mono);
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: #3a6aa5;
	}

	.cb-tag-guest {
		margin-top: 4px;
		font-size: 0.98rem;
	}

	.cb-tag-name {
		margin: 6px auto 0;
		padding: 0 6px 4px;
		width: fit-content;
		max-width: 100%;
		border-bottom: 1.5px dashed rgb(18 60 107 / 0.45);
		font: 400 clamp(1.35rem, 5.6vw, 1.6rem) / 1.25 var(--cb-hand);
		overflow-wrap: anywhere;
	}

	.cb-open {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 10px;
		width: 100%;
		min-height: 50px;
		margin-top: 16px;
		border: 0;
		background: var(--cb-print-ink);
		color: #fff;
		font: 600 12.5px/1 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		cursor: pointer;
		transition: background-color 0.25s ease;
	}

	.cb-open svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: var(--cb-yellow);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		animation: cb-bob 1.8s ease-in-out 3s infinite;
	}

	.cb-open:hover {
		background: #1b528f;
	}

	.cb-open:focus-visible {
		outline: 2px solid var(--cb-yellow);
		outline-offset: 3px;
	}

	/* Opening: unroll the sheet, trace the drawing, zoom into sheet A-01 */
	.is-leaving .cb-cover-paper {
		animation: cb-open-paper 0.9s cubic-bezier(0.65, 0, 0.35, 1) forwards;
	}

	.is-leaving .cb-roll-track {
		animation: cb-open-roll 0.9s cubic-bezier(0.65, 0, 0.35, 1) forwards;
	}

	.is-leaving .cb-roll {
		animation: cb-roll-out 0.32s ease-in 0.74s forwards;
	}

	.is-leaving .cb-tag-track {
		animation: cb-tag-out 0.5s cubic-bezier(0.5, 0, 0.75, 0) forwards;
	}

	.is-leaving .cb-cover-sheet {
		animation: cb-sheet-zoom 0.45s ease-in 0.95s forwards;
	}

	.cb-cover.is-leaving {
		animation: cb-fade-out 0.36s ease 1s forwards;
	}

	.is-leaving .cb-setsquare,
	.is-leaving .cb-ruler {
		animation: cb-fade-out 0.5s ease forwards;
	}

	@keyframes cb-rise {
		from {
			opacity: 0;
			transform: translateY(36px);
		}
	}

	@keyframes cb-tool-in {
		from {
			opacity: 0;
			translate: 0 40px;
		}
	}

	@keyframes cb-peek-paper {
		from {
			clip-path: inset(0 0 100% 0);
		}
		to {
			clip-path: inset(0 0 calc(100% - var(--cb-peek)) 0);
		}
	}

	@keyframes cb-peek-roll {
		from {
			transform: translateY(0);
		}
		to {
			transform: translateY(var(--cb-peek));
		}
	}

	@keyframes cb-open-paper {
		from {
			clip-path: inset(0 0 calc(100% - var(--cb-peek)) 0);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}

	@keyframes cb-open-roll {
		from {
			transform: translateY(var(--cb-peek));
		}
		to {
			transform: translateY(100%);
		}
	}

	@keyframes cb-roll-out {
		to {
			opacity: 0;
			transform: translateY(-50%) scaleY(0.2);
		}
	}

	@keyframes cb-tag-out {
		from {
			opacity: 1;
			transform: translateY(var(--cb-peek));
		}
		to {
			opacity: 0;
			transform: translateY(calc(var(--cb-peek) + 120px));
		}
	}

	@keyframes cb-sheet-zoom {
		to {
			transform: scale(1.04);
		}
	}

	@keyframes cb-fade-out {
		to {
			opacity: 0;
		}
	}

	@keyframes cb-fade-up {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	@keyframes cb-dim-draw {
		from {
			transform: scaleX(0);
		}
	}

	@keyframes cb-swing {
		0% {
			opacity: 0;
			transform: rotate(-14deg);
		}
		25% {
			opacity: 1;
		}
		100% {
			opacity: 1;
			transform: rotate(0deg);
		}
	}

	@keyframes cb-bob {
		0%,
		100% {
			transform: translateY(0);
		}
		50% {
			transform: translateY(3px);
		}
	}

	/* ---------- Content frame ---------- */
	.cb-frame {
		position: fixed;
		inset: 7px;
		z-index: 5;
		border: 1px solid var(--cb-hair);
		pointer-events: none;
	}

	.cb-frame-top,
	.cb-frame-side {
		display: none;
	}

	.cb-content {
		position: relative;
		z-index: 1;
	}

	.cb-content:focus {
		outline: none;
	}

	.cb-main {
		min-width: 0;
	}

	.cb-sheet {
		position: relative;
		max-width: 1320px;
		margin: 0 auto;
		padding: clamp(76px, 11vw, 136px) var(--cb-pad);
	}

	.cb-sheet + .cb-sheet::before {
		content: '';
		position: absolute;
		top: 0;
		left: var(--cb-pad);
		right: var(--cb-pad);
		border-top: 1px dashed var(--cb-hair);
	}

	/* Section heading: detail callout + drawing title */
	.cb-head {
		display: flex;
		align-items: flex-start;
		gap: clamp(14px, 3vw, 28px);
		margin-bottom: clamp(30px, 5vw, 60px);
	}

	.cb-callout {
		position: relative;
		flex: none;
		display: grid;
		grid-template-rows: 1fr 1fr;
		width: 54px;
		height: 54px;
		border: 1.5px solid var(--cb-line);
		border-radius: 50%;
		background: var(--cb-bg);
		font: 600 14px/1 var(--cb-mono);
		text-align: center;
	}

	.cb-callout::after {
		content: '';
		position: absolute;
		top: 50%;
		left: 0;
		right: 0;
		border-top: 1.5px solid var(--cb-line);
	}

	.cb-callout > span:first-child {
		align-self: end;
		padding-bottom: 4px;
	}

	.cb-callout > span:last-child {
		align-self: start;
		padding-top: 5px;
		color: var(--cb-sky);
		font-size: 9.5px;
		letter-spacing: 0.06em;
	}

	.cb-callout--head {
		margin-top: 22px;
	}

	.cb-head-text {
		min-width: 0;
	}

	.cb-head h2 {
		position: relative;
		display: inline-block;
		margin-top: 6px;
		padding-bottom: 14px;
		font-family: var(--cb-display);
		font-size: clamp(2.6rem, 11vw, 5.6rem);
		font-weight: 600;
		font-stretch: 62%;
		line-height: 0.9;
		letter-spacing: 0.005em;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}

	.cb-head h2::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		height: 7px;
		border-top: 3px solid var(--cb-ink);
		border-bottom: 1px solid var(--cb-ink);
		transform-origin: left;
		transition: transform 1.1s var(--cb-ease) 0.35s;
	}

	.cb-head:not(.is-in) h2::after {
		transform: scaleX(0);
	}

	.cb-scale {
		margin-top: 10px;
		color: var(--cb-sky);
		font: 500 10.5px/1.3 var(--cb-mono);
		letter-spacing: 0.22em;
		text-transform: uppercase;
	}

	/* ---------- A-01 Hero ---------- */
	.cb-hero {
		padding-top: clamp(30px, 5vw, 60px);
	}

	.cb-hero-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px 20px;
		padding-bottom: 12px;
		border-bottom: 1px solid var(--cb-hair);
	}

	.cb-eyebrow--right {
		display: none;
	}

	.cb-hero-kicker {
		margin-top: clamp(30px, 6vw, 68px);
		color: var(--cb-yellow);
		font: 500 11.5px/1.4 var(--cb-mono);
		letter-spacing: 0.34em;
		text-transform: uppercase;
	}

	.cb-hero-title {
		width: fit-content;
		max-width: 100%;
	}

	.cb-hero-names {
		margin-top: 12px;
		font-size: clamp(3.5rem, 18vw, 11rem);
	}

	.cb-dimline {
		margin-top: 18px;
	}

	.cb-hero-key {
		display: none;
	}

	.cb-hero-key svg {
		display: block;
		width: 100%;
		overflow: visible;
	}

	.cb-hero-key path {
		fill: none;
		stroke: var(--cb-sky);
		stroke-width: 1.2;
	}

	.cb-hero-key .cb-key-arrow {
		fill: var(--cb-yellow);
		stroke: var(--cb-yellow);
	}

	.cb-hero-key .cb-key-cross {
		stroke: rgb(156 203 255 / 0.5);
		stroke-dasharray: 3 3;
	}

	.cb-hero-key .cb-key-fill {
		fill: var(--cb-ink);
		stroke: none;
	}

	.cb-hero-key text {
		fill: var(--cb-sky);
		font: 600 9.5px var(--cb-mono);
		letter-spacing: 0.2em;
		text-anchor: middle;
	}

	.cb-hero-grid {
		display: grid;
		gap: 44px;
		margin-top: clamp(36px, 6vw, 72px);
	}

	.cb-hero-drawing {
		min-width: 0;
	}

	.cb-hero-side {
		display: grid;
		gap: 30px;
		align-content: start;
	}

	.cb-hero-photo {
		width: min(100%, 420px);
		justify-self: center;
		transform: rotate(1.6deg);
	}

	.cb-hero-photo .cb-print-img {
		aspect-ratio: 5 / 4;
	}

	.cb-print figcaption {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 9px 2px 11px;
		font: 600 10px/1.3 var(--cb-mono);
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.cb-hero-monogram {
		display: grid;
		place-items: center;
		aspect-ratio: 5 / 4;
		width: min(100%, 420px);
		justify-self: center;
		border: 1.5px dashed var(--cb-line);
		background: repeating-linear-gradient(
			45deg,
			rgb(234 242 255 / 0.06) 0 1px,
			transparent 1px 10px
		);
	}

	.cb-hero-monogram span {
		font: 600 clamp(4rem, 14vw, 7rem) / 1 var(--cb-display);
		font-stretch: 60%;
		text-transform: uppercase;
	}

	.cb-hero-lede {
		max-width: 36ch;
		color: var(--cb-soft);
		font-size: clamp(1.06rem, 1.5vw, 1.28rem);
		line-height: 1.7;
	}

	.cb-hero-lede mark {
		padding: 0 0.22em;
		background: linear-gradient(
			100deg,
			transparent 0.12em,
			var(--cb-yellow) 0.2em calc(100% - 0.18em),
			transparent calc(100% - 0.1em)
		);
		color: #0d2b50;
		-webkit-box-decoration-break: clone;
		box-decoration-break: clone;
	}

	.cb-scrollcue {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-top: clamp(40px, 6vw, 72px);
		color: var(--cb-sky);
		font: 500 10.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-scrollcue svg {
		width: 14px;
		height: 36px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
		animation: cb-bob 2s ease-in-out infinite;
	}

	/* ---------- A-02 Notes ---------- */
	.cb-notes-list {
		display: grid;
		max-width: 1100px;
		list-style: none;
	}

	.cb-note {
		position: relative;
		display: grid;
		grid-template-columns: 42px minmax(0, 1fr);
		gap: 6px 14px;
		padding: 24px 0;
		border-top: 1px solid var(--cb-hair);
	}

	.cb-note-no {
		padding-top: 3px;
		color: var(--cb-yellow);
		font: 600 13px/1.4 var(--cb-mono);
		letter-spacing: 0.1em;
	}

	.cb-note blockquote {
		font-size: clamp(1.28rem, 3vw, 2.1rem);
		font-weight: 300;
		font-stretch: 86%;
		line-height: 1.45;
		text-wrap: pretty;
	}

	.cb-note p {
		max-width: 60ch;
		color: var(--cb-soft);
		font-size: clamp(1rem, 1.3vw, 1.12rem);
	}

	.cb-bracket {
		position: absolute;
		top: 26px;
		bottom: 26px;
		left: -14px;
		width: 9px;
		border: 2px solid var(--cb-red);
		border-right: 0;
		border-radius: 12px 0 0 12px;
		transform-origin: top;
		transition: transform 0.9s var(--cb-ease) 0.6s;
	}

	.cb-note:not(.is-in) .cb-bracket {
		transform: scaleY(0);
	}

	.cb-hand--note {
		grid-column: 2;
		justify-self: start;
		font-size: 1.25rem;
		transform: rotate(-3deg);
	}

	/* ---------- A-03 Couple ---------- */
	.cb-couple-grid {
		display: grid;
		gap: 40px;
	}

	.cb-person {
		min-width: 0;
	}

	.cb-person-figure {
		position: relative;
		max-width: 400px;
		padding-left: 34px;
	}

	.cb-person-dim--v {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: 26px;
		border-top: 1px solid var(--cb-sky);
		border-bottom: 1px solid var(--cb-sky);
	}

	.cb-person-dim--v::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: 11px;
		border-left: 1px solid var(--cb-sky);
	}

	.cb-person-dim--v > span {
		position: absolute;
		top: 50%;
		left: 11px;
		padding: 0 8px;
		background: var(--cb-bg);
		color: var(--cb-sky);
		font: 600 9.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
		white-space: nowrap;
		transform: translate(-50%, -50%) rotate(-90deg);
	}

	.cb-person-photo {
		transform: rotate(-1.2deg);
	}

	.cb-person--bride .cb-person-photo {
		transform: rotate(1.2deg);
	}

	.cb-person-fallback {
		display: grid;
		place-items: center;
		align-content: center;
		gap: 6px;
		aspect-ratio: 4 / 5;
		background:
			repeating-linear-gradient(45deg, rgb(18 60 107 / 0.12) 0 1px, transparent 1px 10px),
			var(--cb-print);
		color: var(--cb-print-ink);
	}

	.cb-person-fallback span {
		font: 600 clamp(5rem, 20vw, 8rem) / 0.9 var(--cb-display);
		font-stretch: 60%;
		text-transform: uppercase;
	}

	.cb-person-fallback small {
		font: 600 10px var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-person .cb-print {
		padding-bottom: 9px;
	}

	.cb-person-figure .cb-callout {
		position: absolute;
		right: -10px;
		bottom: -18px;
	}

	.cb-person-role {
		margin-top: 30px;
		color: var(--cb-yellow);
		font: 600 11px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-person h3 {
		margin-top: 8px;
		font-size: clamp(2.3rem, 8vw, 3.6rem);
		font-weight: 600;
		font-stretch: 64%;
		line-height: 0.92;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}

	.cb-person-parents {
		margin-top: 14px;
		color: var(--cb-soft);
		font-size: 1.05rem;
		line-height: 1.55;
	}

	.cb-person-parents span {
		display: block;
		margin-bottom: 2px;
		color: var(--cb-sky);
		font: 600 10px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-joint {
		display: grid;
		justify-items: center;
		gap: 6px;
		padding: 8px 0;
		text-align: center;
	}

	.cb-joint svg {
		width: 150px;
		fill: none;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.cb-joint-beam {
		stroke: var(--cb-ink);
		stroke-width: 1.6;
	}

	.cb-joint-plate {
		stroke: var(--cb-yellow);
		stroke-width: 1.6;
		fill: rgb(255 200 87 / 0.1);
	}

	.cb-joint-bolt {
		stroke: var(--cb-yellow);
		stroke-width: 1.3;
	}

	.cb-joint-dim {
		stroke: var(--cb-sky);
		stroke-width: 1;
	}

	.cb-joint-amp {
		margin-top: -6px;
		color: var(--cb-yellow);
		font: 300 3.4rem/1 var(--cb-display);
	}

	.cb-joint-label {
		color: var(--cb-sky);
		font: 600 10px/1.6 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	/* ---------- A-04 Events ---------- */
	.cb-timer-wrap {
		max-width: 880px;
		margin-bottom: clamp(40px, 6vw, 72px);
	}

	.cb-timer-title {
		margin-bottom: 12px;
		color: var(--cb-sky);
		font: 600 10.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-timer {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		border: 1.5px solid var(--cb-line);
		background: var(--cb-panel);
	}

	.cb-timer-cell {
		padding: 14px 4px 12px;
		border-left: 1px solid var(--cb-hair);
		text-align: center;
	}

	.cb-timer-cell:first-child {
		border-left: 0;
	}

	.cb-timer-cell strong {
		display: block;
		font-size: clamp(2.3rem, 10vw, 4.8rem);
		font-weight: 600;
		font-stretch: 66%;
		font-variant-numeric: tabular-nums;
		line-height: 1;
	}

	.cb-timer-cell span {
		display: block;
		margin-top: 6px;
		color: var(--cb-sky);
		font: 600 10px/1.2 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-scalebar {
		display: grid;
		grid-template-columns: repeat(8, 1fr);
		height: 9px;
		border: 1.5px solid var(--cb-line);
		border-top: 0;
	}

	.cb-scalebar span:nth-child(odd) {
		background: var(--cb-ink);
	}

	.cb-events-grid {
		display: grid;
		gap: 28px;
	}

	.cb-event {
		min-width: 0;
		border: 1.5px solid var(--cb-line);
		background: var(--cb-panel);
	}

	.cb-event-head {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 12px;
		padding: 14px 18px 12px;
		border-bottom: 1.5px solid var(--cb-line);
	}

	.cb-event-no {
		color: var(--cb-yellow);
		font: 600 10.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-event h3 {
		font-size: clamp(1.9rem, 6vw, 2.5rem);
		font-weight: 600;
		font-stretch: 64%;
		line-height: 1;
		text-transform: uppercase;
	}

	.cb-event-plan {
		position: relative;
		padding: 8px;
		border-bottom: 1px solid var(--cb-hair);
	}

	.cb-event-plan-title {
		position: absolute;
		left: 14px;
		bottom: 10px;
		padding: 2px 6px;
		background: var(--cb-deep);
		color: var(--cb-sky);
		font: 600 9.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-event-body {
		display: grid;
		gap: 18px;
		padding: 18px;
	}

	.cb-event-cal {
		display: flex;
		align-items: center;
		gap: 14px;
		color: var(--cb-soft);
		font-size: 1rem;
		line-height: 1.3;
	}

	.cb-event-day {
		font-size: 4.2rem;
		font-weight: 600;
		font-stretch: 60%;
		line-height: 0.85;
		color: var(--cb-ink);
	}

	.cb-event-weekday {
		display: block;
		margin-bottom: 2px;
		color: var(--cb-yellow);
		font: 600 12px/1.4 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.cb-event .cb-btn {
		justify-self: start;
	}

	/* ---------- A-05 Story ---------- */
	.cb-story-grid {
		display: grid;
	}

	.cb-story-figure {
		position: sticky;
		top: 0;
		z-index: 2;
		margin: 0 calc(var(--cb-pad) * -1);
		padding: 12px var(--cb-pad) 12px;
		border-bottom: 1px solid var(--cb-hair);
		background-color: #0f3562;
		background-image:
			linear-gradient(rgb(234 242 255 / 0.05) 1px, transparent 1px),
			linear-gradient(90deg, rgb(234 242 255 / 0.05) 1px, transparent 1px);
		background-size: 16px 16px;
		box-shadow: 0 18px 24px -18px rgb(2 10 24 / 0.7);
	}

	.cb-story-figure-inner {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 0.9fr);
		align-items: center;
		gap: 4px 16px;
	}

	.cb-story-figure-inner :global(.build) {
		max-height: 190px;
	}

	.cb-story-figure .cb-story-meta {
		margin-top: 0;
		align-items: flex-start;
	}

	.cb-story-progress {
		grid-column: 1 / -1;
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 4px;
	}

	.cb-story-progress span {
		height: 4px;
		background: var(--cb-hair);
		transition: background-color 0.6s ease;
	}

	.cb-story-progress span.on {
		background: var(--cb-yellow);
	}

	.cb-story-list {
		list-style: none;
	}

	.cb-story-item {
		padding: 44px 0;
		border-top: 1px dashed var(--cb-hair);
	}

	.cb-story-item:first-child {
		border-top: 0;
	}

	.cb-story-step {
		color: var(--cb-yellow);
		font: 600 10.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-story-date {
		margin-top: 6px;
		color: var(--cb-sky);
		font: 500 12px/1.4 var(--cb-mono);
		letter-spacing: 0.1em;
	}

	.cb-story-item h3 {
		margin-top: 10px;
		font-size: clamp(2rem, 6vw, 3rem);
		font-weight: 600;
		font-stretch: 64%;
		line-height: 0.95;
		text-transform: uppercase;
	}

	.cb-story-text {
		max-width: 52ch;
		margin-top: 12px;
		color: var(--cb-soft);
		font-size: 1.04rem;
	}

	.cb-story-photo {
		width: min(100%, 340px);
		margin-top: 22px;
		padding-bottom: 9px;
		transform: rotate(-1.4deg);
	}

	.cb-story-item:nth-child(even) .cb-story-photo {
		transform: rotate(1.4deg);
	}

	.cb-story-photo .cb-print-img {
		aspect-ratio: 4 / 3;
	}

	/* ---------- A-06 Gallery ---------- */
	.cb-gallery-grid {
		columns: 2;
		column-gap: 14px;
	}

	.cb-shot {
		display: block;
		width: 100%;
		margin: 0 0 16px;
		padding: 0;
		border: 0;
		background: none;
		text-align: left;
		cursor: zoom-in;
		break-inside: avoid;
	}

	.cb-shot .cb-print {
		transform: rotate(-0.8deg);
		transition: transform 0.5s var(--cb-ease);
	}

	.cb-shot:nth-child(even) .cb-print {
		transform: rotate(1deg);
	}

	.cb-shot:hover .cb-print,
	.cb-shot:focus-visible .cb-print {
		transform: rotate(0deg) translateY(-4px);
	}

	.cb-shot:nth-child(4n + 2) .cb-print-img {
		aspect-ratio: 1;
	}

	.cb-shot:nth-child(4n + 3) .cb-print-img {
		aspect-ratio: 3 / 4;
	}

	.cb-shot:nth-child(4n + 4) .cb-print-img {
		aspect-ratio: 4 / 3;
	}

	.cb-shot:hover .cb-print-img img,
	.cb-shot:focus-visible .cb-print-img img {
		filter: none;
	}

	.cb-shot:hover .cb-print-img::after,
	.cb-shot:focus-visible .cb-print-img::after {
		opacity: 0;
	}

	.cb-shot-label {
		display: flex;
		justify-content: space-between;
		gap: 10px;
		padding: 8px 2px 10px;
		font: 600 9.5px/1.3 var(--cb-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.cb-shot-label span:first-child {
		flex: none;
		white-space: nowrap;
	}

	.cb-shot-label span:last-child {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		opacity: 0.7;
	}

	/* ---------- A-07 RSVP ---------- */
	.cb-rsvp-grid {
		display: grid;
		gap: 30px;
	}

	.cb-rsvp-intro .cb-lede {
		margin-bottom: 24px;
	}

	.cb-checklist {
		display: grid;
		gap: 12px;
		list-style: none;
	}

	.cb-checklist li {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--cb-soft);
		font: 500 11.5px/1.4 var(--cb-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.cb-checklist li::before {
		content: '';
		flex: none;
		width: 14px;
		height: 14px;
		border: 1.5px solid var(--cb-sky);
	}

	.cb-formsheet {
		position: relative;
		background:
			linear-gradient(rgb(18 60 107 / 0.06) 1px, transparent 1px),
			linear-gradient(90deg, rgb(18 60 107 / 0.06) 1px, transparent 1px), var(--cb-print);
		background-size:
			16px 16px,
			16px 16px,
			auto;
		color: var(--cb-print-ink);
		box-shadow: 0 30px 60px -30px rgb(2 10 24 / 0.9);
	}

	.cb-formsheet :focus-visible {
		outline-color: var(--cb-print-ink);
	}

	.cb-formsheet-head {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 12px 18px;
		background: var(--cb-print-ink);
		color: var(--cb-ink);
		font: 600 10px/1.4 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.cb-formsheet-body {
		position: relative;
		padding: clamp(20px, 4vw, 34px);
	}

	.cb-form {
		display: grid;
		gap: 22px;
	}

	.cb-field {
		display: grid;
		gap: 8px;
		min-width: 0;
		border: 0;
	}

	.cb-field > label:not(.cb-choice),
	.cb-field-row label,
	.cb-field legend {
		padding: 0;
		color: #2f5f99;
		font: 600 10.5px/1.4 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.cb-field-row {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}

	.cb-count {
		color: #4d77ab;
		font: 500 10.5px/1.4 var(--cb-mono);
	}

	.cb-field input[readonly] {
		width: 100%;
		padding: 6px 2px 8px;
		border: 0;
		border-bottom: 1.5px solid var(--cb-print-ink);
		background: transparent;
		color: var(--cb-print-ink);
		font: 400 1.5rem/1.3 var(--cb-hand);
	}

	.cb-choices {
		display: grid;
		gap: 10px;
	}

	.cb-choices legend {
		margin-bottom: 8px;
	}

	.cb-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 13px 14px;
		border: 1.5px solid rgb(18 60 107 / 0.35);
		color: var(--cb-print-ink);
		font: 500 1.05rem/1.3 var(--cb-display);
		cursor: pointer;
		transition:
			border-color 0.25s ease,
			background-color 0.25s ease;
	}

	.cb-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}

	.cb-choice:has(input:focus-visible) {
		outline: 2px solid var(--cb-print-ink);
		outline-offset: 2px;
	}

	.cb-choice.chosen {
		border-color: var(--cb-print-ink);
		background: rgb(255 200 87 / 0.38);
	}

	.cb-box {
		position: relative;
		flex: none;
		width: 22px;
		height: 22px;
		border: 1.5px solid var(--cb-print-ink);
		background: #fff;
	}

	.cb-box::after {
		content: '';
		position: absolute;
		left: 6px;
		top: -4px;
		width: 9px;
		height: 18px;
		border-right: 3px solid #d6453a;
		border-bottom: 3px solid #d6453a;
		border-radius: 1px;
		transform: rotate(40deg) scale(0);
		transform-origin: center;
		transition: transform 0.3s cubic-bezier(0.3, 1.6, 0.5, 1);
	}

	.chosen .cb-box::after {
		transform: rotate(40deg) scale(1);
	}

	.cb-field textarea {
		width: 100%;
		min-height: 136px;
		padding: 2px 12px;
		border: 1.5px solid var(--cb-print-ink);
		background:
			repeating-linear-gradient(transparent 0 31px, rgb(18 60 107 / 0.18) 31px 32px), #fff;
		color: var(--cb-print-ink);
		font: 400 1.12rem/32px var(--cb-hand);
		resize: vertical;
	}

	.cb-formsheet .cb-btn--solid {
		width: 100%;
		border-color: var(--cb-print-ink);
		background: var(--cb-print-ink);
		color: #fff;
		min-height: 52px;
	}

	.cb-formsheet .cb-btn--solid:hover {
		background: #1b528f;
	}

	.cb-formsheet .cb-btn--ghost {
		border-color: var(--cb-print-ink);
		color: var(--cb-print-ink);
	}

	.cb-formsheet .cb-btn--ghost:hover {
		background: rgb(18 60 107 / 0.08);
	}

	.cb-state {
		color: var(--cb-soft);
		font: 500 12px/1.6 var(--cb-mono);
		letter-spacing: 0.08em;
	}

	.cb-formsheet .cb-state {
		margin-bottom: 14px;
		color: var(--cb-print-ink);
	}

	.cb-msg {
		color: var(--cb-sky);
		font: 500 12px/1.6 var(--cb-mono);
		letter-spacing: 0.06em;
	}

	.cb-formsheet .cb-msg {
		color: #1f6b3a;
	}

	.cb-formsheet .cb-msg--error {
		color: #b3261e;
	}

	.cb-stamp {
		position: absolute;
		top: clamp(12px, 3vw, 24px);
		right: clamp(10px, 3vw, 26px);
		display: grid;
		justify-items: center;
		gap: 2px;
		padding: 8px 14px 7px;
		border: 3px solid #d6453a;
		border-radius: 6px;
		color: #d6453a;
		box-shadow:
			inset 0 0 0 2px var(--cb-print),
			inset 0 0 0 3px #d6453a;
		opacity: 0.86;
		pointer-events: none;
		transform: rotate(-9deg);
		mix-blend-mode: multiply;
	}

	.cb-stamp--soft {
		border-color: #2f5f99;
		color: #2f5f99;
		box-shadow:
			inset 0 0 0 2px var(--cb-print),
			inset 0 0 0 3px #2f5f99;
	}

	.cb-stamp-word {
		font-size: clamp(1.5rem, 5vw, 1.9rem);
		font-weight: 700;
		font-stretch: 70%;
		line-height: 1;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.cb-stamp-sub {
		font: 700 9px/1.3 var(--cb-mono);
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.cb-formsheet:global(.is-in) .cb-stamp {
		animation: cb-stamp 0.55s cubic-bezier(0.2, 1.5, 0.4, 1) 0.45s both;
	}

	@keyframes cb-stamp {
		from {
			opacity: 0;
			transform: rotate(-3deg) scale(1.9);
		}
	}

	/* ---------- A-08 Wishes ---------- */
	.cb-revtable {
		border: 1.5px solid var(--cb-line);
		background: var(--cb-panel);
	}

	.cb-rev-head {
		display: none;
	}

	.cb-rev-scroll {
		max-height: 30rem;
		overflow-y: auto;
		scrollbar-color: var(--cb-sky) transparent;
		scrollbar-width: thin;
	}

	.cb-rev {
		display: grid;
		grid-template-columns: 34px minmax(0, 1fr);
		grid-template-areas:
			'no name'
			'no status'
			'no msg';
		gap: 4px 12px;
		padding: 16px;
		border-bottom: 1px solid var(--cb-hair);
	}

	.cb-rev-no {
		grid-area: no;
		position: relative;
		width: 28px;
		height: 24px;
		display: grid;
		place-items: center;
	}

	.cb-rev-no svg {
		position: absolute;
		inset: 0;
		fill: none;
		stroke: var(--cb-yellow);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}

	.cb-rev-no span {
		position: relative;
		top: 3px;
		color: var(--cb-yellow);
		font: 700 9.5px/1 var(--cb-mono);
	}

	.cb-rev h3 {
		grid-area: name;
		font-size: 1.3rem;
		font-weight: 600;
		font-stretch: 72%;
		line-height: 1.15;
		letter-spacing: 0.03em;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}

	.cb-rev p {
		grid-area: msg;
		color: var(--cb-soft);
		font-size: 1rem;
		line-height: 1.6;
		overflow-wrap: anywhere;
	}

	.cb-rev-status {
		grid-area: status;
		justify-self: start;
		color: var(--cb-soft);
		font: 600 10px/1.4 var(--cb-mono);
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.cb-rev-status::before {
		content: '';
		display: inline-block;
		width: 7px;
		height: 7px;
		margin-right: 8px;
		border: 1.5px solid currentColor;
		vertical-align: 1px;
	}

	.cb-rev-status.is-yes {
		color: var(--cb-sky);
	}

	.cb-rev-status.is-yes::before {
		background: currentColor;
	}

	.cb-rev-status.is-no {
		color: var(--cb-red);
	}

	.cb-rev-scroll > .cb-state,
	.cb-rev-scroll > .cb-btn {
		margin: 16px;
	}

	/* ---------- A-09 Gifts ---------- */
	.cb-gift-grid {
		display: grid;
		gap: 22px;
		max-width: 1000px;
	}

	.cb-giftcard {
		position: relative;
		display: grid;
		gap: 6px;
		justify-items: start;
		padding: 26px 24px 24px;
		background: var(--cb-print);
		color: var(--cb-print-ink);
		outline: 1px dashed rgb(18 60 107 / 0.4);
		outline-offset: -9px;
		box-shadow: 0 26px 50px -30px rgb(2 10 24 / 0.9);
	}

	.cb-giftcard-hole {
		position: absolute;
		top: 20px;
		right: 22px;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--cb-bg);
		box-shadow: 0 0 0 4px #d9e6f7;
	}

	.cb-giftcard-no {
		color: #2f5f99;
		font: 600 10px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-giftcard h3 {
		font-size: 1.9rem;
		font-weight: 600;
		font-stretch: 66%;
		line-height: 1;
		text-transform: uppercase;
	}

	.cb-giftcard-number {
		margin-top: 8px;
		font: 600 clamp(1.3rem, 4.6vw, 1.7rem) / 1.2 var(--cb-mono);
		letter-spacing: 0.08em;
		overflow-wrap: anywhere;
	}

	.cb-giftcard-owner {
		color: #2f5f99;
		font-size: 1rem;
	}

	.cb-giftcard .cb-btn {
		margin-top: 12px;
		border-color: var(--cb-print-ink);
		color: var(--cb-print-ink);
	}

	.cb-giftcard .cb-btn:hover {
		background: rgb(18 60 107 / 0.08);
	}

	.cb-giftcard .cb-btn:focus-visible {
		outline-color: var(--cb-print-ink);
	}

	.cb-gift .cb-msg {
		min-height: 1.6em;
		margin-top: 18px;
	}

	/* ---------- A-10 Closing ---------- */
	.cb-closing {
		padding-bottom: clamp(110px, 13vw, 170px);
		text-align: center;
	}

	.cb-closing-title {
		margin-top: 22px;
		font-size: clamp(3.6rem, 19vw, 11rem);
		font-weight: 600;
		font-stretch: 58%;
		line-height: 0.86;
		text-transform: uppercase;
	}

	.cb-closing-text {
		max-width: 46ch;
		margin: 26px auto 0;
		color: var(--cb-soft);
		font-size: clamp(1.04rem, 1.5vw, 1.2rem);
	}

	.cb-signs {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 22px;
		max-width: 620px;
		margin: 52px auto 0;
	}

	.cb-sign-name {
		display: block;
		padding-bottom: 6px;
		border-bottom: 1px solid var(--cb-line);
		font: 400 clamp(1.5rem, 6vw, 2.3rem) / 1.2 var(--cb-hand);
		transform: rotate(-3deg);
		overflow-wrap: anywhere;
	}

	.cb-sign-role {
		display: block;
		margin-top: 10px;
		color: var(--cb-sky);
		font: 600 9.5px/1.4 var(--cb-mono);
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}

	.cb-closing-couple {
		margin-top: 44px;
		color: var(--cb-yellow);
		font: 600 12px/1.5 var(--cb-mono);
		letter-spacing: 0.26em;
		text-transform: uppercase;
	}

	.cb-closing-tb {
		max-width: 1000px;
		margin: 28px auto 0;
		text-align: left;
	}

	/* ---------- Rail (desktop title block) ---------- */
	.cb-rail {
		display: none;
	}

	.cb-chip {
		position: fixed;
		left: 14px;
		bottom: 14px;
		z-index: 6;
		display: flex;
		align-items: center;
		gap: 8px;
		max-width: calc(100% - 96px);
		padding: 7px 12px;
		border: 1px solid var(--cb-hair);
		background: rgb(8 30 58 / 0.9);
		color: var(--cb-soft);
		font: 600 10px/1.3 var(--cb-mono);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		pointer-events: none;
		opacity: 0;
		animation: cb-chip 2.8s ease forwards;
	}

	@keyframes cb-chip {
		0% {
			opacity: 0;
			transform: translateY(8px);
		}
		12%,
		78% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
		}
	}

	.cb-chip strong {
		color: var(--cb-yellow);
	}

	.cb-chip span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	/* ---------- Music ---------- */
	.cb-music {
		position: fixed;
		right: 14px;
		bottom: 14px;
		z-index: 7;
		display: grid;
		place-items: center;
		width: 50px;
		height: 50px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: rgb(8 30 58 / 0.92);
		color: var(--cb-ink);
		cursor: pointer;
	}

	.cb-music svg {
		width: 50px;
		height: 50px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.cb-music svg circle:not(.cb-music-ring) {
		fill: currentColor;
		stroke: none;
	}

	.cb-music-ring {
		stroke: var(--cb-sky);
		stroke-dasharray: 3 4;
		transform-origin: center;
	}

	.cb-music.is-playing .cb-music-ring {
		stroke: var(--cb-yellow);
		animation: cb-spin 9s linear infinite;
	}

	@keyframes cb-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ---------- Lightbox ---------- */
	.cb-lightbox {
		width: min(94vw, 1100px);
		max-width: none;
		max-height: 94svh;
		margin: auto;
		padding: 0;
		border: 1.5px solid var(--cb-line);
		background-color: var(--cb-deep);
		background-image:
			linear-gradient(rgb(234 242 255 / 0.05) 1px, transparent 1px),
			linear-gradient(90deg, rgb(234 242 255 / 0.05) 1px, transparent 1px);
		background-size: 16px 16px;
		color: var(--cb-ink);
	}

	.cb-lightbox::backdrop {
		background: rgb(3 12 26 / 0.88);
	}

	.cb-lightbox-inner {
		display: grid;
		gap: 12px;
		padding: 14px;
	}

	.cb-lightbox-bar,
	.cb-lightbox-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
	}

	.cb-lightbox-bar p {
		color: var(--cb-yellow);
		font: 600 12px/1.4 var(--cb-mono);
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}

	.cb-lightbox img {
		display: block;
		width: 100%;
		max-height: calc(94svh - 150px);
		object-fit: contain;
		background: #08203c;
	}

	/* ---------- Breakpoints ---------- */
	@media (min-width: 600px) {
		.cb-cover {
			--cb-peek: clamp(330px, 48svh, 460px);
			--cb-roll: 58px;
			--cb-gap: 22px;
		}

		.cb-cover-strip-mid {
			display: inline;
		}

		.cb-roll {
			left: -14px;
			right: -14px;
		}

		.cb-cover-sheet {
			width: min(100% - 56px, 1080px);
		}

		.cb-eyebrow--right {
			display: block;
		}

		.cb-callout {
			width: 62px;
			height: 62px;
		}

		.cb-callout--head {
			margin-top: 26px;
		}

		.cb-gift-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}

		.cb-closing-tb {
			grid-template-columns: repeat(5, auto);
		}

		.cb-closing-tb > div {
			grid-template-columns: 1fr;
			border-top: 0;
			border-left: 1px solid var(--cb-hair);
		}

		.cb-closing-tb > div:first-child {
			border-left: 0;
		}

		.cb-closing-tb dt {
			border-right: 0;
			border-bottom: 1px solid var(--cb-hair);
		}
	}

	@media (min-width: 768px) {
		.cb-frame {
			inset: 14px;
		}

		.cb-frame-top,
		.cb-frame-side {
			position: absolute;
			display: flex;
			justify-content: space-around;
			color: rgb(234 242 255 / 0.4);
			font: 600 9px/1 var(--cb-mono);
		}

		.cb-frame-top {
			top: -11px;
			left: 0;
			right: 0;
		}

		.cb-frame-side {
			top: 0;
			bottom: 0;
			left: -11px;
			flex-direction: column;
		}

		.cb-frame-top span,
		.cb-frame-side span {
			padding: 1px 3px;
		}

		.cb-gallery-grid {
			columns: 3;
			column-gap: 22px;
		}

		.cb-shot {
			margin-bottom: 24px;
		}

		.cb-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			gap: clamp(20px, 3.4vw, 56px);
		}

		.cb-person--bride {
			margin-top: clamp(60px, 9vw, 120px);
		}

		.cb-joint {
			align-self: center;
		}

		.cb-joint svg {
			width: clamp(100px, 12vw, 150px);
		}

		.cb-rev-head {
			display: grid;
			grid-template-columns: 56px minmax(120px, 0.6fr) minmax(0, 2fr) 150px;
			gap: 16px;
			padding: 10px 20px;
			border-bottom: 1.5px solid var(--cb-line);
			color: var(--cb-sky);
			font: 600 9.5px/1.4 var(--cb-mono);
			letter-spacing: 0.2em;
			text-transform: uppercase;
		}

		.cb-rev {
			grid-template-columns: 56px minmax(120px, 0.6fr) minmax(0, 2fr) 150px;
			grid-template-areas: 'no name msg status';
			align-items: baseline;
			gap: 16px;
			padding: 18px 20px;
		}

		.cb-rev-no {
			align-self: start;
		}

		.cb-rev-status {
			justify-self: start;
		}

		.cb-cover-tb {
			grid-template-columns: 1.3fr 1.3fr 0.7fr 0.9fr;
		}

		.cb-cover-tb > div {
			grid-template-columns: 1fr;
			border-top: 0;
			border-left: 1px solid var(--cb-hair);
		}

		.cb-cover-tb > div:first-child {
			border-left: 0;
		}

		.cb-cover-tb dt {
			border-right: 0;
		}
	}

	@media (min-width: 600px) and (max-width: 899.98px) {
		.cb-event {
			display: grid;
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr);
		}

		.cb-event-head {
			grid-column: 1 / -1;
		}

		.cb-event-plan {
			display: grid;
			align-content: center;
			border-right: 1px solid var(--cb-hair);
			border-bottom: 0;
		}
	}

	@media (min-width: 900px) {
		.cb-cover-body {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
			align-items: start;
			gap: clamp(32px, 4vw, 56px);
		}

		.name-l .cb-cover-body,
		.name-xl .cb-cover-body {
			grid-template-columns: minmax(0, 1fr);
		}

		.name-l .cb-cover-drawing,
		.name-xl .cb-cover-drawing {
			width: min(100%, 520px);
			justify-self: end;
			padding-top: 0;
		}

		.cb-cover-drawing {
			width: 100%;
			margin: 0;
			padding-top: clamp(34px, 7svh, 70px);
		}

		.cb-hero-grid {
			grid-template-columns: minmax(0, 1.5fr) minmax(0, 1fr);
			align-items: start;
			gap: clamp(40px, 5vw, 84px);
		}

		.cb-hero-side {
			padding-top: 20px;
		}

		.cb-hero-photo,
		.cb-hero-monogram {
			justify-self: stretch;
			width: 100%;
		}

		.cb-hero-photo .cb-print-img {
			aspect-ratio: 4 / 5;
		}

		.cb-notes-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			column-gap: 48px;
		}

		.cb-note--quote {
			grid-column: 1 / -1;
		}

		.cb-note--quote blockquote {
			max-width: 40ch;
		}

		.cb-events-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 32px;
		}

		.cb-rsvp-grid {
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
			gap: clamp(40px, 5vw, 80px);
			align-items: start;
		}

		.cb-story-grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
			gap: clamp(40px, 5vw, 90px);
			align-items: start;
		}

		.cb-story-figure {
			top: 14vh;
			margin: 0;
			padding: 22px;
			border: 1.5px solid var(--cb-line);
			box-shadow: none;
		}

		.cb-story-figure-inner {
			grid-template-columns: 1fr;
			gap: 14px;
		}

		.cb-story-figure-inner :global(.build) {
			max-height: none;
		}

		.cb-story-figure .cb-story-meta {
			align-items: center;
		}

		.cb-story-item {
			padding: 18vh 0;
		}

		.cb-story-item:first-child {
			padding-top: 4vh;
		}

		.cb-story-item:last-child {
			padding-bottom: 8vh;
		}
	}

	@media (min-width: 1200px) {
		.cb-content {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 300px;
		}

		.cb-chip {
			display: none;
		}

		.cb-rail {
			position: sticky;
			top: 0;
			display: flex;
			flex-direction: column;
			gap: 20px;
			height: 100vh;
			height: 100svh;
			padding: 30px 30px 30px 24px;
			overflow-y: auto;
			border-left: 1.5px solid var(--cb-line);
			background: rgb(9 34 64 / 0.6);
			scrollbar-width: none;
		}

		.cb-rail-mark {
			display: grid;
			place-items: center;
			height: 84px;
			border: 1.5px solid var(--cb-line);
			box-shadow:
				inset 0 0 0 4px transparent,
				inset 0 0 0 5px var(--cb-hair);
		}

		.cb-rail-mark span {
			font-size: 2.5rem;
			font-weight: 600;
			font-stretch: 60%;
			letter-spacing: 0.04em;
			text-transform: uppercase;
		}

		.cb-rail-dl > div {
			padding: 8px 0;
			border-top: 1px solid var(--cb-hair);
		}

		.cb-rail-dl dt,
		.cb-rail-label {
			color: var(--cb-sky);
			font: 600 9.5px/1.4 var(--cb-mono);
			letter-spacing: 0.2em;
			text-transform: uppercase;
		}

		.cb-rail-dl dd {
			margin-top: 2px;
			font-size: 0.98rem;
			line-height: 1.35;
		}

		.cb-rail-label {
			padding-bottom: 8px;
			border-bottom: 1px solid var(--cb-hair);
		}

		.cb-rail-nav ol {
			display: grid;
			gap: 2px;
			margin-top: 8px;
			list-style: none;
		}

		.cb-rail-nav a {
			display: grid;
			grid-template-columns: 46px minmax(0, 1fr);
			align-items: baseline;
			padding: 5px 8px;
			color: var(--cb-soft);
			font-size: 0.95rem;
			line-height: 1.3;
			text-decoration: none;
			transition:
				background-color 0.3s ease,
				color 0.3s ease;
		}

		.cb-rail-nav a:hover {
			background: rgb(234 242 255 / 0.08);
			color: var(--cb-ink);
		}

		.cb-rail-no {
			color: var(--cb-sky);
			font: 600 10px/1.3 var(--cb-mono);
			letter-spacing: 0.08em;
		}

		.cb-rail-nav a[aria-current='location'] {
			background: var(--cb-yellow);
			color: #0d2b50;
		}

		.cb-rail-nav a[aria-current='location'] .cb-rail-no {
			color: #0d2b50;
		}

		.cb-rail-current {
			display: grid;
			justify-items: center;
			margin-top: auto;
			padding: 12px;
			border: 1.5px solid var(--cb-line);
			color: var(--cb-sky);
			font: 600 9.5px/1.4 var(--cb-mono);
			letter-spacing: 0.2em;
			text-transform: uppercase;
		}

		.cb-rail-current strong {
			color: var(--cb-ink);
			font: 600 3rem/1 var(--cb-display);
			font-stretch: 60%;
			letter-spacing: 0.02em;
		}

		.cb-frame {
			inset: 16px;
		}
	}

	@media (min-width: 1400px) {
		.cb-hero-key {
			position: absolute;
			top: clamp(150px, 11vw, 200px);
			right: var(--cb-pad);
			display: block;
			width: 150px;
		}
	}

	@media (min-width: 1600px) {
		.cb-gallery-grid {
			columns: 4;
		}

		.cb-content {
			grid-template-columns: minmax(0, 1fr) 330px;
		}
	}

	/* ---------- Reduced motion ---------- */
	@media (prefers-reduced-motion: reduce) {
		.cetakbiru-theme [data-reveal],
		.cetakbiru-theme [data-reveal]:not(.is-in) {
			opacity: 1;
			transform: none;
			transition: none;
		}

		.cb-cover *,
		.cb-cover,
		.cb-scrollcue svg,
		.cb-open svg,
		.cb-music.is-playing .cb-music-ring,
		.cb-formsheet:global(.is-in) .cb-stamp {
			animation: none !important;
		}

		.cb-chip {
			display: none;
		}

		.cb-head h2::after,
		.cb-bracket {
			transition: none;
		}

		.cb-head:not(.is-in) h2::after,
		.cb-note:not(.is-in) .cb-bracket {
			transform: none;
		}
	}
</style>
