<script lang="ts">
	import { page } from '$app/state';
	import { onMount, tick, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { getPublicGuestRsvp } from '#lib/features/guests/index.js';
	import type { WeddingThemeProps } from '../../model/wedding-theme.js';
	import {
		calculateCountdown,
		formatEventCalendarDate,
		formatEventDate,
		formatPersonName,
		formatStoryDate,
		getEventLocation
	} from '../../shared/theme-utils.js';
	import SemestaRsvp from './SemestaRsvp.svelte';
	import type { SemestaScene } from './semesta-scene.js';
	import { isSemestaStation, type SemestaStation } from './semesta-stations.js';
	import './semesta.css';

	let { wedding }: WeddingThemeProps = $props();
	const groom = $derived(formatPersonName(wedding.groom_name) || 'Mempelai Pria');
	const bride = $derived(formatPersonName(wedding.bride_name) || 'Mempelai Wanita');
	const couple = $derived(`${groom} & ${bride}`);
	const targetDate = $derived(wedding.akad || wedding.reception || '');
	const eventDate = $derived(formatEventDate(wedding.reception || wedding.akad));
	const token = $derived(page.url.searchParams.get('rsvp')?.trim() ?? '');
	const people = $derived([
		{
			name: groom,
			photo: wedding.groom_photo_url,
			role: 'Mempelai Pria',
			relationship: 'Putra dari',
			parents: [wedding.groom_father_name, wedding.groom_mother_name]
				.filter(Boolean)
				.map(formatPersonName)
				.join(' & ')
		},
		{
			name: bride,
			photo: wedding.bride_photo_url,
			role: 'Mempelai Wanita',
			relationship: 'Putri dari',
			parents: [wedding.bride_father_name, wedding.bride_mother_name]
				.filter(Boolean)
				.map(formatPersonName)
				.join(' & ')
		}
	]);
	const events = $derived([
		{
			label: 'Akad Nikah',
			...getEventLocation(wedding, 'akad'),
			date: formatEventDate(wedding.akad),
			calendar: formatEventCalendarDate(wedding.akad)
		},
		{
			label: 'Resepsi',
			...getEventLocation(wedding, 'reception'),
			date: formatEventDate(wedding.reception),
			calendar: formatEventCalendarDate(wedding.reception)
		}
	]);
	const gifts = $derived(
		[
			{
				name: groom,
				provider: wedding.groom_payment_provider,
				number: wedding.groom_payment_number,
				owner: wedding.groom_payment_account_name
			},
			{
				name: bride,
				provider: wedding.bride_payment_provider,
				number: wedding.bride_payment_number,
				owner: wedding.bride_payment_account_name
			}
		].filter((gift) => gift.number)
	);

	let root = $state<HTMLElement>();
	let canvas = $state<HTMLCanvasElement>();
	let content = $state<HTMLElement>();
	let audio = $state<HTMLAudioElement>();
	let gallery = $state<HTMLDialogElement>();
	let recipient = $state('');
	let galleryIndex = $state(0);
	let playing = $state(false);
	let coverVisible = $state(true);
	let coverLeaving = $state(false);
	let opened = $state(false);
	let opening = $state(false);
	let flashing = $state(false);
	let sceneReady = $state(false);
	let fallback = $state(false);
	let countdown = $state(calculateCountdown(untrack(() => targetDate)));
	let copyFeedback = $state('');
	const countdownItems = $derived([
		{ value: countdown.days, label: 'Hari' },
		{ value: countdown.hours, label: 'Jam' },
		{ value: countdown.minutes, label: 'Menit' },
		{ value: countdown.seconds, label: 'Detik' }
	]);

	let scene: SemestaScene | undefined;
	let stationCenters: number[] = [];
	let reducedMotion = false;
	let releaseScroll = () => {};
	let galleryOverflow: string | undefined;
	let photoOrigin: HTMLElement | undefined;
	let disposed = false;
	let progressFrame = 0;

	onMount(() => {
		if (!root) return;
		const html = document.documentElement;
		const body = document.body;
		const previous = {
			html: html.style.overflow,
			body: body.style.overflow,
			behavior: html.style.scrollBehavior,
			restoration: history.scrollRestoration
		};
		let locked = true;
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		html.style.scrollBehavior = 'auto';
		history.scrollRestoration = 'manual';
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		html.style.overflow = 'hidden';
		body.style.overflow = 'hidden';
		releaseScroll = () => {
			if (!locked) return;
			locked = false;
			html.style.overflow = previous.html;
			body.style.overflow = previous.body;
		};
		if (token) {
			void getPublicGuestRsvp(wedding.slug, token)
				.then((guest) => {
					if (!disposed) recipient = guest.name;
				})
				.catch(() => {});
		}

		// three.js is loaded on demand so the cover renders immediately.
		if (!supportsWebGL()) fallback = true;
		else
			void import('./semesta-scene.js')
				.then(({ createSemestaScene }) => {
					if (disposed || !canvas) return;
					try {
						scene = createSemestaScene({
							canvas,
							photos: wedding.gallery.map((photo) => photo.url),
							reducedMotion,
							onPhotoSelect: (index) => showPhoto(index),
							onReady: () => {
								if (!disposed) sceneReady = true;
							},
							onContextLost: () => {
								if (!disposed) fallback = true;
							}
						});
						if (!coverVisible) measureStations();
					} catch {
						fallback = true;
					}
				})
				.catch(() => {
					if (!disposed) fallback = true;
				});

		const onScroll = () => {
			if (progressFrame) return;
			progressFrame = window.requestAnimationFrame(() => {
				progressFrame = 0;
				updateProgress();
			});
		};
		const onResize = () => measureStations();
		window.addEventListener('scroll', onScroll, { passive: true });
		window.addEventListener('resize', onResize);
		const interval = window.setInterval(() => {
			countdown = calculateCountdown(targetDate);
		}, 1000);
		return () => {
			disposed = true;
			window.clearInterval(interval);
			window.cancelAnimationFrame(progressFrame);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('resize', onResize);
			scene?.destroy();
			scene = undefined;
			audio?.pause();
			if (galleryOverflow !== undefined) body.style.overflow = galleryOverflow;
			releaseScroll();
			html.style.scrollBehavior = previous.behavior;
			history.scrollRestoration = previous.restoration;
		};
	});

	// Re-measure the camera stations whenever the content reflows (RSVP, fonts, images).
	$effect(() => {
		const element = content;
		if (!element || coverVisible) return;
		const observer = new ResizeObserver(() => measureStations());
		observer.observe(element);
		return () => observer.disconnect();
	});

	// Panels tilt up into place as they enter the viewport.
	$effect(() => {
		const element = content;
		if (!element || coverVisible) return;
		const targets = element.querySelectorAll<HTMLElement>('[data-reveal]');
		if (!('IntersectionObserver' in window)) {
			targets.forEach((target) => target.classList.add('is-in'));
			return;
		}
		const observer = new IntersectionObserver(
			(entries) => {
				for (const entry of entries) {
					if (!entry.isIntersecting) continue;
					entry.target.classList.add('is-in');
					observer.unobserve(entry.target);
				}
			},
			{ rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
		);
		targets.forEach((target) => observer.observe(target));
		return () => observer.disconnect();
	});

	function supportsWebGL() {
		try {
			const probe = document.createElement('canvas');
			const context = probe.getContext('webgl2') ?? probe.getContext('webgl');
			// Release the probe context right away; browsers cap live WebGL contexts.
			context?.getExtension('WEBGL_lose_context')?.loseContext();
			return Boolean(context);
		} catch {
			return false;
		}
	}

	function measureStations() {
		if (!content || coverVisible) return;
		const names: SemestaStation[] = [];
		const centers: number[] = [];
		for (const element of content.querySelectorAll<HTMLElement>('[data-station]')) {
			const name = element.dataset.station;
			if (!isSemestaStation(name)) continue;
			const rect = element.getBoundingClientRect();
			names.push(name);
			centers.push(rect.top + window.scrollY + rect.height / 2);
		}
		stationCenters = centers;
		scene?.setStations(names);
		updateProgress();
	}

	function updateProgress() {
		const centers = stationCenters;
		if (!centers.length) return;
		const middle = window.scrollY + window.innerHeight / 2;
		let value = 0;
		if (middle >= centers[centers.length - 1]) value = centers.length - 1;
		else if (middle > centers[0]) {
			let index = 0;
			while (index < centers.length - 2 && middle >= centers[index + 1]) index += 1;
			value = index + (middle - centers[index]) / Math.max(1, centers[index + 1] - centers[index]);
		}
		scene?.setProgress(value);
	}

	const tilt: Attachment<HTMLElement> = (node) => {
		if (window.matchMedia('(hover: none), (prefers-reduced-motion: reduce)').matches) return;
		const move = (event: PointerEvent) => {
			const rect = node.getBoundingClientRect();
			const x = (event.clientX - rect.left) / rect.width - 0.5;
			const y = (event.clientY - rect.top) / rect.height - 0.5;
			node.style.setProperty('--semesta-tilt-x', `${(-y * 9).toFixed(2)}deg`);
			node.style.setProperty('--semesta-tilt-y', `${(x * 11).toFixed(2)}deg`);
			node.style.setProperty('--semesta-shine-x', `${((x + 0.5) * 100).toFixed(1)}%`);
			node.style.setProperty('--semesta-shine-y', `${((y + 0.5) * 100).toFixed(1)}%`);
		};
		const leave = () => {
			node.style.setProperty('--semesta-tilt-x', '0deg');
			node.style.setProperty('--semesta-tilt-y', '0deg');
		};
		node.addEventListener('pointermove', move);
		node.addEventListener('pointerleave', leave);
		return () => {
			node.removeEventListener('pointermove', move);
			node.removeEventListener('pointerleave', leave);
		};
	};

	async function playMusic() {
		try {
			await audio?.play();
		} catch {
			if (!disposed) playing = false;
		}
	}
	function toggleMusic() {
		if (audio?.paused) void playMusic();
		else audio?.pause();
	}
	async function openInvitation() {
		if (opening || opened) return;
		opening = true;
		opened = true;
		void playMusic();
		await tick();
		if (disposed) return;
		coverLeaving = true;
		if (scene && !fallback) {
			await scene.open(() => {
				if (!disposed) flashing = true;
			});
		} else {
			if (!reducedMotion) flashing = true;
			await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 0 : 420));
		}
		if (disposed) return;
		coverVisible = false;
		opening = false;
		releaseScroll();
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		await tick();
		if (disposed) return;
		measureStations();
		content?.focus({ preventScroll: true });
		window.setTimeout(() => {
			if (!disposed) flashing = false;
		}, 1300);
	}
	async function copyAccount(number: string) {
		try {
			await navigator.clipboard.writeText(number);
			if (!disposed) copyFeedback = 'Nomor rekening berhasil disalin.';
		} catch {
			if (!disposed)
				copyFeedback = 'Nomor belum dapat disalin. Silakan salin nomor rekening secara manual.';
		}
	}
	function showPhoto(index: number, origin?: HTMLElement) {
		if (!gallery || !wedding.gallery.length) return;
		galleryIndex = (index + wedding.gallery.length) % wedding.gallery.length;
		if (!gallery.open) {
			photoOrigin = origin ?? (document.activeElement as HTMLElement | null) ?? undefined;
			galleryOverflow = document.body.style.overflow;
			document.body.style.overflow = 'hidden';
			gallery.showModal();
		}
	}
	function closeGallery() {
		if (galleryOverflow !== undefined) {
			document.body.style.overflow = galleryOverflow;
			galleryOverflow = undefined;
		}
		photoOrigin?.focus({ preventScroll: true });
	}
	function galleryKeys(event: KeyboardEvent) {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
		event.preventDefault();
		showPhoto(galleryIndex + (event.key === 'ArrowRight' ? 1 : -1));
	}
</script>

<main
	class="semesta-theme"
	class:is-ready={sceneReady && !fallback}
	class:is-fallback={fallback}
	bind:this={root}
>
	<canvas class="semesta-canvas" bind:this={canvas} aria-hidden="true"></canvas>
	<div class="semesta-vignette" aria-hidden="true"></div>
	<div class="semesta-flash" class:is-active={flashing} aria-hidden="true"></div>

	{#if coverVisible}
		<section class="semesta-cover" class:is-leaving={coverLeaving} aria-label="Sampul undangan">
			<div class="semesta-cover-copy">
				<div class="semesta-cover-top">
					<p class="semesta-eyebrow">Undangan Pernikahan</p>
					<h1 class="semesta-cover-names">
						<span>{groom}</span>
						<span class="semesta-amp">&amp;</span>
						<span>{bride}</span>
					</h1>
					<p class="semesta-cover-date">{eventDate.date}</p>
				</div>
				<div class="semesta-cover-bottom">
					<div class="semesta-cover-guest">
						<p>Kepada Bapak/Ibu/Saudara/i</p>
						{#if recipient}<p class="semesta-recipient">{recipient}</p>{/if}
					</div>
					{#if targetDate}
						<div class="semesta-countdown" role="timer" aria-label="Hitung mundur pernikahan">
							{#each countdownItems as item (item.label)}
								<div>
									<strong>{String(item.value).padStart(2, '0')}</strong><span>{item.label}</span>
								</div>
							{/each}
						</div>
					{/if}
					<button type="button" class="semesta-open" onclick={openInvitation} disabled={opening}>
						<span class="semesta-open-orbit" aria-hidden="true"></span>
						<span>Buka Undangan</span>
					</button>
					<p class="semesta-hint" aria-hidden="true">Seret layar untuk memutar cincin</p>
				</div>
			</div>
		</section>
	{/if}

	{#if opened}
		<div
			class="semesta-content"
			class:is-live={!coverVisible}
			inert={coverVisible}
			tabindex="-1"
			bind:this={content}
		>
			{#if wedding.quote}
				<section
					class="semesta-section semesta-quote-section"
					data-station="quote"
					data-side="center"
					aria-label="Kutipan"
				>
					<figure class="semesta-quote semesta-panel" data-reveal>
						<span class="semesta-quote-mark" aria-hidden="true">&ldquo;</span>
						<blockquote>{wedding.quote}</blockquote>
					</figure>
				</section>
			{/if}

			<section
				class="semesta-section"
				data-station="couple"
				data-side="center"
				aria-labelledby="semesta-couple-title"
			>
				<div class="semesta-wide">
					<header class="semesta-heading" data-reveal>
						<p class="semesta-eyebrow">Dua Jiwa, Satu Orbit</p>
						<h2 id="semesta-couple-title">Mempelai</h2>
					</header>
					<div class="semesta-couple">
						{#each people as person, index (person.role)}
							{#if index === 1}<span class="semesta-couple-amp" aria-hidden="true">&amp;</span>{/if}
							<article class="semesta-person" aria-label={person.role} data-reveal>
								<div class="semesta-person-card semesta-panel semesta-tilt" {@attach tilt}>
									<div class="semesta-portrait">
										<span class="semesta-portrait-orbit" aria-hidden="true"></span>
										{#if person.photo}<img
												src={person.photo}
												alt={person.name}
												loading="lazy"
												decoding="async"
												width="240"
												height="240"
											/>
										{:else}<span class="semesta-initial" aria-hidden="true"
												>{person.name.charAt(0)}</span
											>{/if}
									</div>
									<p class="semesta-role">{person.role}</p>
									<h3>{person.name}</h3>
									{#if person.parents}
										<p class="semesta-parents">
											{person.relationship}<br />{person.parents}
										</p>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<section
				class="semesta-section"
				data-station="events"
				data-side="left"
				aria-labelledby="semesta-events-title"
			>
				<div class="semesta-column">
					<header class="semesta-heading" data-reveal>
						<p class="semesta-eyebrow">Simpan Tanggalnya</p>
						<h2 id="semesta-events-title">Waktu &amp; Tempat</h2>
					</header>
					{#if targetDate}
						<div
							class="semesta-countdown semesta-countdown-panel"
							role="timer"
							aria-label="Hitung mundur menuju hari bahagia"
							data-reveal
						>
							{#each countdownItems as item (item.label)}
								<div>
									<strong>{String(item.value).padStart(2, '0')}</strong><span>{item.label}</span>
								</div>
							{/each}
						</div>
					{/if}
					{#each events as event (event.label)}
						<div class="semesta-event-wrap" data-reveal>
							<article class="semesta-event semesta-panel semesta-tilt" {@attach tilt}>
								{#if event.calendar}
									<div class="semesta-calendar" aria-hidden="true">
										<span class="semesta-calendar-day">{event.calendar.day}</span>
										<span>{event.calendar.weekday}</span>
										<span>{event.calendar.monthYear}</span>
									</div>
								{/if}
								<div class="semesta-event-copy">
									<h3>{event.label}</h3>
									<p class="semesta-event-date">{event.date.date}</p>
									<p class="semesta-event-time">{event.date.time}</p>
									{#if event.address}<p class="semesta-address">{event.address}</p>{/if}
									{#if event.maps}<a
											class="semesta-outline"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer">Buka Google Maps</a
										>{/if}
								</div>
							</article>
						</div>
					{/each}
				</div>
			</section>

			{#if wedding.stories.length}
				<section
					class="semesta-section"
					data-station="stories"
					data-side="right"
					aria-labelledby="semesta-stories-title"
				>
					<div class="semesta-column">
						<header class="semesta-heading" data-reveal>
							<p class="semesta-eyebrow">Rasi Perjalanan</p>
							<h2 id="semesta-stories-title">Cerita Kami</h2>
						</header>
						<ol class="semesta-stories">
							{#each wedding.stories as story (story.id)}
								<li class="semesta-story" data-reveal>
									<span class="semesta-story-star" aria-hidden="true"></span>
									<article class="semesta-panel">
										{#if story.image_url}<img
												src={story.image_url}
												alt=""
												loading="lazy"
												decoding="async"
												width="480"
												height="300"
											/>{/if}
										{#if story.date}<p class="semesta-story-date">
												{formatStoryDate(story.date)}
											</p>{/if}
										<h3>{story.title}</h3>
										<p>{story.content}</p>
									</article>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			{#if wedding.gallery.length}
				<section
					class="semesta-section semesta-gallery-section"
					data-station="gallery"
					data-side="center"
					aria-labelledby="semesta-gallery-title"
				>
					<header class="semesta-heading" data-reveal>
						<p class="semesta-eyebrow">Galeri Orbit</p>
						<h2 id="semesta-gallery-title">Momen Kami</h2>
					</header>
					<div class="semesta-gallery-stage" aria-hidden="true"></div>
					<p class="semesta-gallery-hint" aria-hidden="true">
						Seret untuk memutar &middot; Ketuk foto untuk memperbesar
					</p>
					<div class="semesta-thumbs" data-reveal>
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => showPhoto(index, event.currentTarget)}
							>
								<img
									src={photo.url}
									alt={'Foto ' + couple + ' ' + (index + 1)}
									width="300"
									height="400"
									loading="lazy"
									decoding="async"
								/>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			{#key wedding.slug + ':' + token}<SemestaRsvp
					slug={wedding.slug}
					{token}
					onLayoutChange={measureStations}
				/>{/key}

			{#if wedding.gift_enabled && gifts.length}
				<section
					class="semesta-section"
					data-station="gifts"
					data-side="left"
					aria-labelledby="semesta-gifts-title"
				>
					<div class="semesta-column">
						<header class="semesta-heading" data-reveal>
							<p class="semesta-eyebrow">Tanda Kasih</p>
							<h2 id="semesta-gifts-title">Hadiah Pernikahan</h2>
						</header>
						<p class="semesta-lede" data-reveal>
							Doa restu Anda adalah hadiah terindah. Bila ingin mengirim tanda kasih, dapat melalui:
						</p>
						{#each gifts as gift, index (index)}
							<article class="semesta-gift" data-reveal>
								<div class="semesta-gift-card semesta-tilt" {@attach tilt}>
									<div class="semesta-gift-top">
										<span class="semesta-chip" aria-hidden="true"></span>
										<h3>{gift.provider || gift.name}</h3>
									</div>
									<p class="semesta-account">{gift.number}</p>
									<div class="semesta-gift-bottom">
										<p>{gift.owner || gift.name}</p>
										<button type="button" onclick={() => copyAccount(gift.number)}
											>Salin nomor rekening</button
										>
									</div>
								</div>
							</article>
						{/each}
						<p class="semesta-copy-feedback" role="status">{copyFeedback}</p>
					</div>
				</section>
			{/if}

			<footer class="semesta-section semesta-footer" data-station="footer" data-side="center">
				<div class="semesta-footer-copy" data-reveal>
					<p class="semesta-footer-thanks">
						Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
						berkenan hadir dan memberikan doa restu.
					</p>
					<p class="semesta-eyebrow">Kami yang berbahagia</p>
					<p class="semesta-footer-names">{couple}</p>
					<p class="semesta-footer-date">{eventDate.date}</p>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog
			class="semesta-lightbox"
			bind:this={gallery}
			onclose={closeGallery}
			onkeydown={galleryKeys}
			aria-label="Galeri foto"
		>
			<div class="semesta-lightbox-bar">
				<p>{galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" onclick={() => gallery?.close()}>Tutup</button>
			</div>
			<img src={wedding.gallery[galleryIndex]?.url} alt={`Foto ${couple} ${galleryIndex + 1}`} />
			{#if wedding.gallery.length > 1}<div class="semesta-lightbox-controls">
					<button type="button" onclick={() => showPhoto(galleryIndex - 1)}>Sebelumnya</button
					><button type="button" onclick={() => showPhoto(galleryIndex + 1)}>Berikutnya</button>
				</div>{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio
			bind:this={audio}
			src={wedding.music_url}
			loop
			preload="none"
			onplay={() => {
				playing = true;
			}}
			onpause={() => {
				playing = false;
			}}
			onerror={() => {
				playing = false;
			}}
		></audio>
		{#if opened && !coverVisible}<button
				class="semesta-music"
				class:is-playing={playing}
				type="button"
				onclick={toggleMusic}
				aria-pressed={playing}
				aria-label={playing ? 'Jeda musik' : 'Putar musik'}><span aria-hidden="true"></span></button
			>{/if}
	{/if}
</main>
