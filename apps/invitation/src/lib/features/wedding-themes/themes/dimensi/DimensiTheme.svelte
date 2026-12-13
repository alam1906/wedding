<script lang="ts">
	import { page } from '$app/state';
	import { onMount, tick, untrack } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import { getPublicGuestRsvp } from '#lib/features/guests/index.js';
	import type { WeddingData } from '#lib/features/weddings/index.js';
	import {
		calculateCountdown,
		formatEventCalendarDate,
		formatEventDate,
		formatPersonName,
		formatStoryDate,
		getEventLocation
	} from '../../shared/theme-utils.js';
	import DimensiRsvp from './DimensiRsvp.svelte';
	import {
		isDimensiStation,
		type DimensiConfig,
		type DimensiScene,
		type DimensiStation
	} from './dimensi-types.js';
	import './dimensi.css';

	let { wedding, config }: { wedding: WeddingData; config: DimensiConfig } = $props();
	const copy = $derived(config.copy);
	const side = (station: DimensiStation, fallback: 'left' | 'right' | 'center') =>
		config.sides[station] ?? fallback;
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

	let scene: DimensiScene | undefined;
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

		// three.js loads on demand so the cover text renders immediately.
		if (!supportsWebGL()) fallback = true;
		else
			void config
				.loadScene()
				.then(({ createScene }) => {
					if (disposed || !canvas) return;
					try {
						scene = createScene({
							canvas,
							photos: wedding.gallery.map((photo) => photo.url),
							text: {
								groom,
								bride,
								date: eventDate.date,
								initials: `${groom.charAt(0)} & ${bride.charAt(0)}`
							},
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

	// Panels rise into place as they enter the viewport.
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
		const names: DimensiStation[] = [];
		const centers: number[] = [];
		for (const element of content.querySelectorAll<HTMLElement>('[data-station]')) {
			const name = element.dataset.station;
			if (!isDimensiStation(name)) continue;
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
			node.style.setProperty('--d3-tilt-x', `${(-y * 8).toFixed(2)}deg`);
			node.style.setProperty('--d3-tilt-y', `${(x * 10).toFixed(2)}deg`);
			node.style.setProperty('--d3-shine-x', `${((x + 0.5) * 100).toFixed(1)}%`);
			node.style.setProperty('--d3-shine-y', `${((y + 0.5) * 100).toFixed(1)}%`);
		};
		const leave = () => {
			node.style.setProperty('--d3-tilt-x', '0deg');
			node.style.setProperty('--d3-tilt-y', '0deg');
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
				if (!disposed && !reducedMotion) flashing = true;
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

{#snippet heading(title: { eyebrow: string; title: string }, id: string)}
	<header class="d3-heading" data-reveal>
		<p class="d3-eyebrow">{title.eyebrow}</p>
		<h2 {id}>{title.title}</h2>
	</header>
{/snippet}

{#snippet timer(label: string, extra: string)}
	<div class={'d3-countdown ' + extra} role="timer" aria-label={label}>
		{#each countdownItems as item (item.label)}
			<div>
				<strong>{String(item.value).padStart(2, '0')}</strong><span>{item.label}</span>
			</div>
		{/each}
	</div>
{/snippet}

<main
	class="d3-theme"
	data-d3={config.key}
	class:is-ready={sceneReady && !fallback}
	class:is-fallback={fallback}
	bind:this={root}
>
	<canvas class="d3-canvas" bind:this={canvas} aria-hidden="true"></canvas>
	<div class="d3-veil" aria-hidden="true"></div>
	<div class="d3-flash" class:is-active={flashing} aria-hidden="true"></div>

	{#if coverVisible}
		<section
			class="d3-cover"
			data-cover={config.cover}
			class:is-leaving={coverLeaving}
			aria-label="Sampul undangan"
		>
			<div class="d3-cover-copy">
				<div class="d3-cover-top">
					<p class="d3-eyebrow">{copy.eyebrow}</p>
					<h1 class="d3-cover-names">
						<span>{groom}</span>
						<span class="d3-amp">&amp;</span>
						<span>{bride}</span>
					</h1>
					<p class="d3-cover-date">{eventDate.date}</p>
				</div>
				<div class="d3-cover-bottom">
					<div class="d3-cover-guest">
						<p>Kepada Bapak/Ibu/Saudara/i</p>
						{#if recipient}<p class="d3-recipient">{recipient}</p>{/if}
					</div>
					{#if targetDate}{@render timer('Hitung mundur pernikahan', 'is-cover')}{/if}
					<button type="button" class="d3-open" onclick={openInvitation} disabled={opening}>
						<span class="d3-open-icon" aria-hidden="true"></span>
						<span>Buka Undangan</span>
					</button>
					<p class="d3-hint" aria-hidden="true">{copy.hint}</p>
				</div>
			</div>
		</section>
	{/if}

	{#if opened}
		<div
			class="d3-content"
			class:is-live={!coverVisible}
			inert={coverVisible}
			tabindex="-1"
			bind:this={content}
		>
			{#if wedding.quote}
				<section
					class="d3-section d3-quote-section"
					data-station="quote"
					data-side={side('quote', 'center')}
					aria-label="Kutipan"
				>
					<figure class="d3-quote d3-panel" data-reveal>
						<span class="d3-quote-mark" aria-hidden="true">&ldquo;</span>
						<blockquote>{wedding.quote}</blockquote>
					</figure>
				</section>
			{/if}

			<section
				class="d3-section"
				data-station="couple"
				data-side={side('couple', 'center')}
				aria-labelledby="d3-couple-title"
			>
				<div class="d3-wide">
					{@render heading(copy.titles.couple, 'd3-couple-title')}
					<div class="d3-couple">
						{#each people as person, index (person.role)}
							{#if index === 1}<span class="d3-couple-amp" aria-hidden="true">&amp;</span>{/if}
							<article class="d3-person" aria-label={person.role} data-reveal>
								<div class="d3-person-card d3-panel d3-tilt" {@attach tilt}>
									<div class="d3-portrait">
										{#if person.photo}<img
												src={person.photo}
												alt={person.name}
												loading="lazy"
												decoding="async"
												width="240"
												height="240"
											/>
										{:else}<span class="d3-initial" aria-hidden="true">{person.name.charAt(0)}</span
											>{/if}
									</div>
									<p class="d3-role">{person.role}</p>
									<h3>{person.name}</h3>
									{#if person.parents}
										<p class="d3-parents">{person.relationship}<br />{person.parents}</p>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<section
				class="d3-section"
				data-station="events"
				data-side={side('events', 'left')}
				aria-labelledby="d3-events-title"
			>
				<div class="d3-column">
					{@render heading(copy.titles.events, 'd3-events-title')}
					{#if targetDate}
						<div data-reveal>{@render timer('Hitung mundur hari bahagia', 'is-panel')}</div>
					{/if}
					{#each events as event (event.label)}
						<div class="d3-event-wrap" data-reveal>
							<article class="d3-event d3-panel d3-tilt" {@attach tilt}>
								{#if event.calendar}
									<div class="d3-calendar" aria-hidden="true">
										<span class="d3-calendar-day">{event.calendar.day}</span>
										<span>{event.calendar.weekday}</span>
										<span>{event.calendar.monthYear}</span>
									</div>
								{/if}
								<div class="d3-event-copy">
									<h3>{event.label}</h3>
									<p class="d3-event-date">{event.date.date}</p>
									<p class="d3-event-time">{event.date.time}</p>
									{#if event.address}<p class="d3-address">{event.address}</p>{/if}
									{#if event.maps}<a
											class="d3-button is-ghost"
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
					class="d3-section"
					data-station="stories"
					data-side={side('stories', 'right')}
					aria-labelledby="d3-stories-title"
				>
					<div class="d3-column">
						{@render heading(copy.titles.stories, 'd3-stories-title')}
						<ol class="d3-stories">
							{#each wedding.stories as story (story.id)}
								<li class="d3-story" data-reveal>
									<span class="d3-story-marker" aria-hidden="true"></span>
									<article class="d3-panel">
										{#if story.image_url}<img
												src={story.image_url}
												alt=""
												loading="lazy"
												decoding="async"
												width="480"
												height="300"
											/>{/if}
										{#if story.date}<p class="d3-story-date">{formatStoryDate(story.date)}</p>{/if}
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
					class="d3-section d3-gallery-section"
					data-station="gallery"
					data-side="center"
					aria-labelledby="d3-gallery-title"
				>
					{@render heading(copy.titles.gallery, 'd3-gallery-title')}
					<div class="d3-gallery-stage" aria-hidden="true"></div>
					<p class="d3-gallery-hint" aria-hidden="true">{copy.galleryHint}</p>
					<div class="d3-thumbs" data-reveal>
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

			{#key wedding.slug + ':' + token}<DimensiRsvp
					slug={wedding.slug}
					{token}
					rsvpTitle={copy.titles.rsvp}
					wishesTitle={copy.titles.wishes}
					rsvpSide={side('rsvp', 'left')}
					wishesSide={side('wishes', 'right')}
					onLayoutChange={measureStations}
				/>{/key}

			{#if wedding.gift_enabled && gifts.length}
				<section
					class="d3-section"
					data-station="gifts"
					data-side={side('gifts', 'left')}
					aria-labelledby="d3-gifts-title"
				>
					<div class="d3-column">
						{@render heading(copy.titles.gifts, 'd3-gifts-title')}
						<p class="d3-lede" data-reveal>
							Doa restu Anda adalah hadiah terindah. Bila ingin mengirim tanda kasih, dapat melalui:
						</p>
						{#each gifts as gift, index (index)}
							<article class="d3-gift" data-reveal>
								<div class="d3-gift-card d3-tilt" {@attach tilt}>
									<h3>{gift.provider || gift.name}</h3>
									<p class="d3-account">{gift.number}</p>
									<div class="d3-gift-bottom">
										<p>{gift.owner || gift.name}</p>
										<button type="button" onclick={() => copyAccount(gift.number)}
											>Salin nomor rekening</button
										>
									</div>
								</div>
							</article>
						{/each}
						<p class="d3-copy-feedback" role="status">{copyFeedback}</p>
					</div>
				</section>
			{/if}

			<footer
				class="d3-section d3-footer"
				data-station="footer"
				data-side={side('footer', 'center')}
			>
				<div class="d3-footer-copy" data-reveal>
					<p class="d3-footer-thanks">
						Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
						berkenan hadir dan memberikan doa restu.
					</p>
					<p class="d3-eyebrow">{copy.footerEyebrow}</p>
					<p class="d3-footer-names">{couple}</p>
					<p class="d3-cover-date">{eventDate.date}</p>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog
			class="d3-lightbox"
			bind:this={gallery}
			onclose={closeGallery}
			onkeydown={galleryKeys}
			aria-label="Galeri foto"
		>
			<div class="d3-lightbox-bar">
				<p>{galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" onclick={() => gallery?.close()}>Tutup</button>
			</div>
			<img src={wedding.gallery[galleryIndex]?.url} alt={`Foto ${couple} ${galleryIndex + 1}`} />
			{#if wedding.gallery.length > 1}<div class="d3-lightbox-controls">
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
				class="d3-music"
				class:is-playing={playing}
				type="button"
				onclick={toggleMusic}
				aria-pressed={playing}
				aria-label={playing ? 'Jeda musik' : 'Putar musik'}><span aria-hidden="true"></span></button
			>{/if}
	{/if}
</main>
