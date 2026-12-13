<script lang="ts">
	import { page } from '$app/state';
	import { onMount, tick, untrack } from 'svelte';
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
	import CeriaRsvp from './CeriaRsvp.svelte';
	import type { CeriaTheme } from './ceria-types.js';
	import './ceria.css';

	let { wedding, theme }: { wedding: WeddingData; theme: CeriaTheme } = $props();
	const copy = $derived(theme.copy);
	const art = $derived(theme.art);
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
	const particles = $derived(
		Array.from({ length: art.Particle ? (theme.particles ?? 10) : 0 }, (_, index) => ({
			index,
			// Deterministic spread so server and client markup agree.
			x: (index * 37 + 11) % 100,
			delay: -((index * 2.3) % 14),
			duration: 12 + ((index * 7) % 9),
			size: 14 + ((index * 5) % 12),
			sway: 30 + ((index * 13) % 50)
		}))
	);

	let root = $state<HTMLElement>();
	let content = $state<HTMLElement>();
	let audio = $state<HTMLAudioElement>();
	let gallery = $state<HTMLDialogElement>();
	let recipient = $state('');
	let galleryIndex = $state(0);
	let playing = $state(false);
	let coverVisible = $state(true);
	let opened = $state(false);
	let opening = $state(false);
	let popping = $state(false);
	let bursting = $state(false);
	// Deterministic confetti burst that explodes from the open button.
	const burst = Array.from({ length: 28 }, (_, index) => {
		const angle = (index / 28) * Math.PI * 2 + (index % 3) * 0.21;
		const reach = 34 + ((index * 17) % 30);
		return {
			index,
			x: Math.cos(angle) * reach,
			y: Math.sin(angle) * reach - 18,
			rotate: ((index * 97) % 720) - 360,
			delay: (index % 5) * 0.025,
			size: 22 + ((index * 7) % 22)
		};
	});
	let countdown = $state(calculateCountdown(untrack(() => targetDate)));
	let copyFeedback = $state('');
	const countdownItems = $derived([
		{ value: countdown.days, label: 'Hari' },
		{ value: countdown.hours, label: 'Jam' },
		{ value: countdown.minutes, label: 'Menit' },
		{ value: countdown.seconds, label: 'Detik' }
	]);

	let reducedMotion = false;
	let releaseScroll = () => {};
	let galleryOverflow: string | undefined;
	let photoOrigin: HTMLElement | undefined;
	let disposed = false;
	let scrollFrame = 0;

	onMount(() => {
		if (!root) return;
		const element = root;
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

		// Layers marked .cr-depth drift with the pointer; the hero scene drifts with scroll.
		const onPointer = (event: PointerEvent) => {
			if (reducedMotion || event.pointerType !== 'mouse') return;
			element.style.setProperty(
				'--cr-px',
				((event.clientX / window.innerWidth) * 2 - 1).toFixed(3)
			);
			element.style.setProperty(
				'--cr-py',
				((event.clientY / window.innerHeight) * 2 - 1).toFixed(3)
			);
		};
		const onScroll = () => {
			if (scrollFrame || reducedMotion) return;
			scrollFrame = window.requestAnimationFrame(() => {
				scrollFrame = 0;
				element.style.setProperty('--cr-scroll', String(Math.min(window.scrollY, 1600)));
			});
		};
		window.addEventListener('pointermove', onPointer, { passive: true });
		window.addEventListener('scroll', onScroll, { passive: true });
		const interval = window.setInterval(() => {
			countdown = calculateCountdown(targetDate);
		}, 1000);
		return () => {
			disposed = true;
			window.clearInterval(interval);
			window.cancelAnimationFrame(scrollFrame);
			window.removeEventListener('pointermove', onPointer);
			window.removeEventListener('scroll', onScroll);
			audio?.pause();
			if (galleryOverflow !== undefined) body.style.overflow = galleryOverflow;
			releaseScroll();
			html.style.scrollBehavior = previous.behavior;
			history.scrollRestoration = previous.restoration;
		};
	});

	// Sections rise into place as they enter the viewport.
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
			{ rootMargin: '0px 0px -6% 0px', threshold: 0.1 }
		);
		targets.forEach((target) => observer.observe(target));
		return () => observer.disconnect();
	});

	const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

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
		void playMusic();
		if (!reducedMotion) {
			// Squash-and-stretch pop, a confetti burst, then the cover springs away.
			popping = true;
			bursting = true;
			await wait(820);
			if (disposed) return;
		}
		opened = true;
		coverVisible = false;
		releaseScroll();
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		await tick();
		if (disposed) return;
		opening = false;
		window.setTimeout(() => {
			if (!disposed) bursting = false;
		}, 1600);
		content?.focus({ preventScroll: true });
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
			photoOrigin = origin;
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

{#snippet heading(title: { local: string; id: string }, id: string)}
	<header class="cr-heading" data-reveal>
		<p class="cr-eyebrow">{title.local}</p>
		<h2 {id}>{title.id}</h2>
		<div class="cr-heading-ornament" aria-hidden="true"><art.Ornament /></div>
	</header>
{/snippet}

{#snippet band()}
	<div class="cr-band" aria-hidden="true" data-reveal><art.Pattern /></div>
{/snippet}

{#snippet timer(label: string)}
	<div class="cr-countdown" role="timer" aria-label={label}>
		{#each countdownItems as item (item.label)}
			<div>
				<strong>{String(item.value).padStart(2, '0')}</strong><span>{item.label}</span>
			</div>
		{/each}
	</div>
{/snippet}

<main class="cr-theme" data-ceria={theme.key} bind:this={root}>
	<div class="cr-paper" aria-hidden="true"></div>

	{#if coverVisible}
		<section class="cr-cover" class:is-popping={popping} aria-label="Sampul undangan">
			<div class="cr-cover-scene" aria-hidden="true"><art.Scene /></div>
			<div class="cr-cover-shade" aria-hidden="true"></div>
			<div class="cr-cover-band is-top" aria-hidden="true"><art.Pattern /></div>
			<div class="cr-cover-card">
				<span class="cr-corner is-tl" aria-hidden="true"></span>
				<span class="cr-corner is-tr" aria-hidden="true"></span>
				<span class="cr-corner is-bl" aria-hidden="true"></span>
				<span class="cr-corner is-br" aria-hidden="true"></span>
				<p class="cr-greeting">{copy.greeting}</p>
				<p class="cr-ceremony">{copy.ceremony}</p>
				<div class="cr-emblem" aria-hidden="true"><art.Ornament /></div>
				<h1 class="cr-cover-names">
					<span>{groom}</span>
					<span class="cr-amp">&amp;</span>
					<span>{bride}</span>
				</h1>
				<p class="cr-cover-date">{eventDate.date}</p>
				<div class="cr-recipient">
					<p>Kepada Bapak/Ibu/Saudara/i</p>
					{#if recipient}<p class="cr-recipient-name">{recipient}</p>{/if}
				</div>
				<button type="button" class="cr-open" onclick={openInvitation} disabled={opening}
					>Buka Undangan</button
				>
				<p class="cr-cover-label">{copy.label}</p>
			</div>
			<div class="cr-cover-band is-bottom" aria-hidden="true"><art.Pattern /></div>
		</section>
	{/if}

	{#if bursting && art.Particle}
		<div class="cr-burst" aria-hidden="true">
			{#each burst as piece (piece.index)}
				<span
					style:--bx={piece.x + 'vmin'}
					style:--by={piece.y + 'vmin'}
					style:--br={piece.rotate + 'deg'}
					style:--bd={piece.delay + 's'}
					style:--size={piece.size + 'px'}><art.Particle index={piece.index} /></span
				>
			{/each}
		</div>
	{/if}

	{#if particles.length && art.Particle}
		<div class="cr-particles" aria-hidden="true">
			{#each particles as particle (particle.index)}
				<span
					style:--x={particle.x + '%'}
					style:--delay={particle.delay + 's'}
					style:--duration={particle.duration + 's'}
					style:--size={particle.size + 'px'}
					style:--sway={particle.sway + 'px'}><art.Particle index={particle.index} /></span
				>
			{/each}
		</div>
	{/if}

	{#if opened}
		<div class="cr-content" inert={coverVisible} tabindex="-1" bind:this={content}>
			<section class="cr-hero" aria-label={couple}>
				<div class="cr-hero-scene" aria-hidden="true"><art.Scene /></div>
				<div class="cr-hero-shade" aria-hidden="true"></div>
				<div class="cr-hero-copy">
					<p class="cr-greeting">{copy.greeting}</p>
					<p class="cr-hero-meaning">{copy.greetingMeaning}</p>
					<p class="cr-hero-names">{groom} <span class="cr-amp">&amp;</span> {bride}</p>
					<p class="cr-cover-date">{eventDate.date}</p>
				</div>
				<span class="cr-scroll-hint" aria-hidden="true"></span>
			</section>

			{@render band()}

			<section class="cr-section cr-intro" aria-label="Pembuka">
				<div class="cr-container cr-narrow">
					<div class="cr-intro-ornament" aria-hidden="true" data-reveal><art.Ornament /></div>
					<p class="cr-ceremony" data-reveal>{copy.ceremony}</p>
					<p class="cr-intro-text" data-reveal>{copy.invitation}</p>
					{#if wedding.quote}
						<blockquote class="cr-quote cr-card" data-reveal>{wedding.quote}</blockquote>
					{/if}
				</div>
			</section>

			<section class="cr-section" aria-labelledby="cr-couple-title">
				<div class="cr-container">
					{@render heading(copy.titles.couple, 'cr-couple-title')}
					<div class="cr-couple">
						{#each people as person, index (person.role)}
							{#if index === 1}<span class="cr-couple-amp" aria-hidden="true" data-reveal
									>&amp;</span
								>{/if}
							<article class="cr-person" aria-label={person.role} data-reveal>
								<art.Frame kind="portrait">
									{#if person.photo}<img
											src={person.photo}
											alt={person.name}
											loading="lazy"
											decoding="async"
											width="480"
											height="640"
										/>
									{:else}<span class="cr-initial">{person.name.charAt(0)}</span>{/if}
								</art.Frame>
								<p class="cr-role">{person.role}</p>
								<h3>{person.name}</h3>
								{#if person.parents}
									<p class="cr-parents">{person.relationship}<br />{person.parents}</p>
								{/if}
							</article>
						{/each}
					</div>
				</div>
			</section>

			{@render band()}

			<section class="cr-section cr-events-section" aria-labelledby="cr-events-title">
				<div class="cr-container">
					{@render heading(copy.titles.events, 'cr-events-title')}
					{#if targetDate}<div data-reveal>{@render timer('Hitung mundur hari bahagia')}</div>{/if}
					<div class="cr-events">
						{#each events as event (event.label)}
							<article class="cr-event cr-card" data-reveal>
								<div class="cr-card-band" aria-hidden="true"><art.Pattern /></div>
								<h3>{event.label}</h3>
								{#if event.calendar}
									<div class="cr-calendar" aria-hidden="true">
										<span>{event.calendar.weekday}</span>
										<strong>{event.calendar.day}</strong>
										<span>{event.calendar.monthYear}</span>
									</div>
								{/if}
								<p class="cr-event-date">{event.date.date}</p>
								<p class="cr-event-time">{event.date.time}</p>
								{#if event.address}<p class="cr-address">{event.address}</p>{/if}
								{#if event.maps}<a
										class="cr-button is-ghost"
										href={event.maps}
										target="_blank"
										rel="noopener noreferrer">Buka Google Maps</a
									>{/if}
							</article>
						{/each}
					</div>
				</div>
			</section>

			{#if wedding.stories.length}
				<section class="cr-section" aria-labelledby="cr-story-title">
					<div class="cr-container">
						{@render heading(copy.titles.story, 'cr-story-title')}
						<ol class="cr-stories">
							{#each wedding.stories as story (story.id)}
								<li class="cr-story" data-reveal>
									{#if story.image_url}
										<art.Frame kind="story">
											<img
												src={story.image_url}
												alt=""
												loading="lazy"
												decoding="async"
												width="640"
												height="480"
											/>
										</art.Frame>
									{/if}
									<div class="cr-story-copy cr-card">
										{#if story.date}<p class="cr-story-date">{formatStoryDate(story.date)}</p>{/if}
										<h3>{story.title}</h3>
										<p>{story.content}</p>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			{#if wedding.gallery.length}
				{@render band()}
				<section class="cr-section" aria-labelledby="cr-gallery-title">
					<div class="cr-container">
						{@render heading(copy.titles.gallery, 'cr-gallery-title')}
						<div class="cr-gallery">
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									data-reveal
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => showPhoto(index, event.currentTarget)}
								>
									<img
										src={photo.url}
										alt={'Foto ' + couple + ' ' + (index + 1)}
										width="600"
										height="800"
										loading="lazy"
										decoding="async"
									/>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/if}

			{@render band()}

			{#key wedding.slug + ':' + token}<CeriaRsvp
					slug={wedding.slug}
					{token}
					rsvpTitle={copy.titles.rsvp}
					wishesTitle={copy.titles.wishes}
					Ornament={art.Ornament}
				/>{/key}

			{#if wedding.gift_enabled && gifts.length}
				<section class="cr-section" aria-labelledby="cr-gift-title">
					<div class="cr-container cr-narrow">
						{@render heading(copy.titles.gift, 'cr-gift-title')}
						<p class="cr-lede" data-reveal>
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
						<div class="cr-gifts">
							{#each gifts as gift, index (index)}
								<article class="cr-gift cr-card" data-reveal>
									<div class="cr-card-band" aria-hidden="true"><art.Pattern /></div>
									<h3>{gift.provider || gift.name}</h3>
									<p class="cr-account">{gift.number}</p>
									<p class="cr-owner">{gift.owner || gift.name}</p>
									<button
										type="button"
										class="cr-button is-ghost"
										onclick={() => copyAccount(gift.number)}>Salin nomor rekening</button
									>
								</article>
							{/each}
						</div>
						<p class="cr-copy-feedback" role="status">{copyFeedback}</p>
					</div>
				</section>
			{/if}

			<footer class="cr-closing" aria-labelledby="cr-closing-title">
				<div class="cr-closing-band" aria-hidden="true"><art.Pattern /></div>
				<div class="cr-closing-copy" data-reveal>
					<p class="cr-eyebrow">{copy.titles.closing.local}</p>
					<h2 id="cr-closing-title" class="cr-closing-phrase">{copy.closing}</h2>
					<p class="cr-closing-meaning">{copy.closingMeaning}</p>
					<div class="cr-heading-ornament" aria-hidden="true"><art.Ornament /></div>
					<p class="cr-closing-thanks">
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<p class="cr-closing-names">{couple}</p>
					<p class="cr-cover-date">{eventDate.date}</p>
				</div>
				<div class="cr-closing-scene" aria-hidden="true"><art.Scene /></div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog
			class="cr-lightbox"
			bind:this={gallery}
			onclose={closeGallery}
			onkeydown={galleryKeys}
			aria-label="Galeri foto"
		>
			<div class="cr-lightbox-bar">
				<p>{galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" onclick={() => gallery?.close()}>Tutup</button>
			</div>
			<img src={wedding.gallery[galleryIndex]?.url} alt={`Foto ${couple} ${galleryIndex + 1}`} />
			{#if wedding.gallery.length > 1}<div class="cr-lightbox-controls">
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
				class="cr-music"
				class:is-playing={playing}
				type="button"
				onclick={toggleMusic}
				aria-pressed={playing}
				aria-label={playing ? 'Jeda musik' : 'Putar musik'}><span aria-hidden="true"></span></button
			>{/if}
	{/if}
</main>
