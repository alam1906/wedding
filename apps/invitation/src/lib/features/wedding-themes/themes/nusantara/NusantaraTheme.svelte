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
	import NusantaraRsvp from './NusantaraRsvp.svelte';
	import type { NusantaraRegion } from './nusantara-types.js';
	import './nusantara.css';

	let { wedding, region }: { wedding: WeddingData; region: NusantaraRegion } = $props();
	const copy = $derived(region.copy);
	const art = $derived(region.art);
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
		Array.from({ length: art.Particle ? (region.particles ?? 14) : 0 }, (_, index) => ({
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
	let gateState = $state<'idle' | 'closed' | 'open'>('idle');
	let gatesVisible = $state(true);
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

		// Layers marked .nus-depth drift with the pointer; the hero scene drifts with scroll.
		const onPointer = (event: PointerEvent) => {
			if (reducedMotion || event.pointerType !== 'mouse') return;
			element.style.setProperty(
				'--nus-px',
				((event.clientX / window.innerWidth) * 2 - 1).toFixed(3)
			);
			element.style.setProperty(
				'--nus-py',
				((event.clientY / window.innerHeight) * 2 - 1).toFixed(3)
			);
		};
		const onScroll = () => {
			if (scrollFrame || reducedMotion) return;
			scrollFrame = window.requestAnimationFrame(() => {
				scrollFrame = 0;
				element.style.setProperty('--nus-scroll', String(Math.min(window.scrollY, 1600)));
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
			// The two leaves close over the cover, then swing open onto the invitation.
			gateState = 'closed';
			await wait(950);
			if (disposed) return;
		}
		opened = true;
		coverVisible = false;
		releaseScroll();
		window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
		await tick();
		if (disposed) return;
		if (!reducedMotion) {
			gateState = 'open';
			await wait(1650);
			if (disposed) return;
		}
		gatesVisible = false;
		opening = false;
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
	<header class="nus-heading" data-reveal>
		<p class="nus-eyebrow">{title.local}</p>
		<h2 {id}>{title.id}</h2>
		<div class="nus-heading-ornament" aria-hidden="true"><art.Ornament /></div>
	</header>
{/snippet}

{#snippet band()}
	<div class="nus-band" aria-hidden="true" data-reveal><art.Pattern /></div>
{/snippet}

{#snippet timer(label: string)}
	<div class="nus-countdown" role="timer" aria-label={label}>
		{#each countdownItems as item (item.label)}
			<div>
				<strong>{String(item.value).padStart(2, '0')}</strong><span>{item.label}</span>
			</div>
		{/each}
	</div>
{/snippet}

<main class="nus-theme" data-region={region.key} bind:this={root}>
	<div class="nus-paper" aria-hidden="true"></div>

	{#if coverVisible}
		<section class="nus-cover" class:is-closing={gateState !== 'idle'} aria-label="Sampul undangan">
			<div class="nus-cover-scene" aria-hidden="true"><art.Scene /></div>
			<div class="nus-cover-shade" aria-hidden="true"></div>
			<div class="nus-cover-band is-top" aria-hidden="true"><art.Pattern /></div>
			<div class="nus-cover-card">
				<span class="nus-corner is-tl" aria-hidden="true"></span>
				<span class="nus-corner is-tr" aria-hidden="true"></span>
				<span class="nus-corner is-bl" aria-hidden="true"></span>
				<span class="nus-corner is-br" aria-hidden="true"></span>
				<p class="nus-greeting">{copy.greeting}</p>
				<p class="nus-ceremony">{copy.ceremony}</p>
				<div class="nus-emblem" aria-hidden="true"><art.Ornament /></div>
				<h1 class="nus-cover-names">
					<span>{groom}</span>
					<span class="nus-amp">&amp;</span>
					<span>{bride}</span>
				</h1>
				<p class="nus-cover-date">{eventDate.date}</p>
				<div class="nus-recipient">
					<p>Kepada Bapak/Ibu/Saudara/i</p>
					{#if recipient}<p class="nus-recipient-name">{recipient}</p>{/if}
				</div>
				<button type="button" class="nus-open" onclick={openInvitation} disabled={opening}
					>Buka Undangan</button
				>
				<p class="nus-cover-label">{copy.label}</p>
			</div>
			<div class="nus-cover-band is-bottom" aria-hidden="true"><art.Pattern /></div>
		</section>
	{/if}

	{#if gatesVisible}
		<div class="nus-gates" data-state={gateState} aria-hidden="true">
			<div class="nus-gate is-left"><art.Curtain side="left" /></div>
			<div class="nus-gate is-right"><art.Curtain side="right" /></div>
		</div>
	{/if}

	{#if particles.length && art.Particle}
		<div class="nus-particles" aria-hidden="true">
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
		<div class="nus-content" inert={coverVisible} tabindex="-1" bind:this={content}>
			<section class="nus-hero" aria-label={couple}>
				<div class="nus-hero-scene" aria-hidden="true"><art.Scene /></div>
				<div class="nus-hero-shade" aria-hidden="true"></div>
				<div class="nus-hero-copy">
					<p class="nus-greeting">{copy.greeting}</p>
					<p class="nus-hero-meaning">{copy.greetingMeaning}</p>
					<p class="nus-hero-names">{groom} <span class="nus-amp">&amp;</span> {bride}</p>
					<p class="nus-cover-date">{eventDate.date}</p>
				</div>
				<span class="nus-scroll-hint" aria-hidden="true"></span>
			</section>

			{@render band()}

			<section class="nus-section nus-intro" aria-label="Pembuka">
				<div class="nus-container nus-narrow">
					<div class="nus-intro-ornament" aria-hidden="true" data-reveal><art.Ornament /></div>
					<p class="nus-ceremony" data-reveal>{copy.ceremony}</p>
					<p class="nus-intro-text" data-reveal>{copy.invitation}</p>
					{#if wedding.quote}
						<blockquote class="nus-quote nus-card" data-reveal>{wedding.quote}</blockquote>
					{/if}
				</div>
			</section>

			<section class="nus-section" aria-labelledby="nus-couple-title">
				<div class="nus-container">
					{@render heading(copy.titles.couple, 'nus-couple-title')}
					<div class="nus-couple">
						{#each people as person, index (person.role)}
							{#if index === 1}<span class="nus-couple-amp" aria-hidden="true" data-reveal
									>&amp;</span
								>{/if}
							<article class="nus-person" aria-label={person.role} data-reveal>
								<art.Frame kind="portrait">
									{#if person.photo}<img
											src={person.photo}
											alt={person.name}
											loading="lazy"
											decoding="async"
											width="480"
											height="640"
										/>
									{:else}<span class="nus-initial">{person.name.charAt(0)}</span>{/if}
								</art.Frame>
								<p class="nus-role">{person.role}</p>
								<h3>{person.name}</h3>
								{#if person.parents}
									<p class="nus-parents">{person.relationship}<br />{person.parents}</p>
								{/if}
							</article>
						{/each}
					</div>
				</div>
			</section>

			{@render band()}

			<section class="nus-section nus-events-section" aria-labelledby="nus-events-title">
				<div class="nus-container">
					{@render heading(copy.titles.events, 'nus-events-title')}
					{#if targetDate}<div data-reveal>{@render timer('Hitung mundur hari bahagia')}</div>{/if}
					<div class="nus-events">
						{#each events as event (event.label)}
							<article class="nus-event nus-card" data-reveal>
								<div class="nus-card-band" aria-hidden="true"><art.Pattern /></div>
								<h3>{event.label}</h3>
								{#if event.calendar}
									<div class="nus-calendar" aria-hidden="true">
										<span>{event.calendar.weekday}</span>
										<strong>{event.calendar.day}</strong>
										<span>{event.calendar.monthYear}</span>
									</div>
								{/if}
								<p class="nus-event-date">{event.date.date}</p>
								<p class="nus-event-time">{event.date.time}</p>
								{#if event.address}<p class="nus-address">{event.address}</p>{/if}
								{#if event.maps}<a
										class="nus-button is-ghost"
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
				<section class="nus-section" aria-labelledby="nus-story-title">
					<div class="nus-container">
						{@render heading(copy.titles.story, 'nus-story-title')}
						<ol class="nus-stories">
							{#each wedding.stories as story (story.id)}
								<li class="nus-story" data-reveal>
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
									<div class="nus-story-copy nus-card">
										{#if story.date}<p class="nus-story-date">{formatStoryDate(story.date)}</p>{/if}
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
				<section class="nus-section" aria-labelledby="nus-gallery-title">
					<div class="nus-container">
						{@render heading(copy.titles.gallery, 'nus-gallery-title')}
						<div class="nus-gallery">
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

			{#key wedding.slug + ':' + token}<NusantaraRsvp
					slug={wedding.slug}
					{token}
					rsvpTitle={copy.titles.rsvp}
					wishesTitle={copy.titles.wishes}
					Ornament={art.Ornament}
				/>{/key}

			{#if wedding.gift_enabled && gifts.length}
				<section class="nus-section" aria-labelledby="nus-gift-title">
					<div class="nus-container nus-narrow">
						{@render heading(copy.titles.gift, 'nus-gift-title')}
						<p class="nus-lede" data-reveal>
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
						<div class="nus-gifts">
							{#each gifts as gift, index (index)}
								<article class="nus-gift nus-card" data-reveal>
									<div class="nus-card-band" aria-hidden="true"><art.Pattern /></div>
									<h3>{gift.provider || gift.name}</h3>
									<p class="nus-account">{gift.number}</p>
									<p class="nus-owner">{gift.owner || gift.name}</p>
									<button
										type="button"
										class="nus-button is-ghost"
										onclick={() => copyAccount(gift.number)}>Salin nomor rekening</button
									>
								</article>
							{/each}
						</div>
						<p class="nus-copy-feedback" role="status">{copyFeedback}</p>
					</div>
				</section>
			{/if}

			<footer class="nus-closing" aria-labelledby="nus-closing-title">
				<div class="nus-closing-band" aria-hidden="true"><art.Pattern /></div>
				<div class="nus-closing-copy" data-reveal>
					<p class="nus-eyebrow">{copy.titles.closing.local}</p>
					<h2 id="nus-closing-title" class="nus-closing-phrase">{copy.closing}</h2>
					<p class="nus-closing-meaning">{copy.closingMeaning}</p>
					<div class="nus-heading-ornament" aria-hidden="true"><art.Ornament /></div>
					<p class="nus-closing-thanks">
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<p class="nus-closing-names">{couple}</p>
					<p class="nus-cover-date">{eventDate.date}</p>
				</div>
				<div class="nus-closing-scene" aria-hidden="true"><art.Scene /></div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog
			class="nus-lightbox"
			bind:this={gallery}
			onclose={closeGallery}
			onkeydown={galleryKeys}
			aria-label="Galeri foto"
		>
			<div class="nus-lightbox-bar">
				<p>{galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" onclick={() => gallery?.close()}>Tutup</button>
			</div>
			<img src={wedding.gallery[galleryIndex]?.url} alt={`Foto ${couple} ${galleryIndex + 1}`} />
			{#if wedding.gallery.length > 1}<div class="nus-lightbox-controls">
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
				class="nus-music"
				class:is-playing={playing}
				type="button"
				onclick={toggleMusic}
				aria-pressed={playing}
				aria-label={playing ? 'Jeda musik' : 'Putar musik'}><span aria-hidden="true"></span></button
			>{/if}
	{/if}
</main>
