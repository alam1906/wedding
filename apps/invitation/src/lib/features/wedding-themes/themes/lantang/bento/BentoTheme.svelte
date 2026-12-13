<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import './bento.css';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	const uid = $props.id();
	// Plain (non-reactive) bookkeeping of pending timeouts so they can be cleared on destroy.
	let timers: number[] = [];
	const later = (fn: () => void, ms: number) => {
		const id = window.setTimeout(() => {
			timers = timers.filter((timer) => timer !== id);
			fn();
		}, ms);
		timers.push(id);
	};
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());
	onMount(() => () => timers.forEach((id) => window.clearTimeout(id)));

	/** Exit choreography length: last tile delay (6 × 60ms) + 820ms fall. */
	const EXIT_MS = 1180;

	// ——— Derived bits ———
	const numericDate = $derived.by(() => {
		const raw = wedding.akad || wedding.reception;
		const date = raw ? new Date(raw.replace(' ', 'T')) : null;
		if (!date || Number.isNaN(date.getTime())) return '';
		return new Intl.DateTimeFormat('id-ID', {
			timeZone: 'Asia/Jakarta',
			day: '2-digit',
			month: '2-digit',
			year: 'numeric'
		})
			.format(date)
			.replaceAll('/', '.');
	});
	const samePortrait = $derived(
		!!wedding.groom_photo_url && wedding.groom_photo_url === wedding.bride_photo_url
	);
	const sectionNo = $derived.by(() => {
		const keys = [
			'couple',
			'events',
			...(wedding.stories.length ? ['story'] : []),
			...(wedding.gallery.length ? ['gallery'] : []),
			'rsvp',
			'wishes',
			...(kit.showGifts ? ['gift'] : [])
		];
		return Object.fromEntries(keys.map((key, index) => [key, pad(index + 1)]));
	});
	const marquee = $derived(`${kit.groom} ♥ ${kit.bride} ✦ ${numericDate || kit.eventDate.date} ✦ `);
	const fills = ['cobalt', 'sun', 'pink', 'mint'] as const;
	/** Shrinks the display names when they are long so they never break mid-word. */
	const fit = $derived(
		String(Math.max(0.42, Math.min(1, 8.5 / Math.max(kit.groom.length, kit.bride.length + 2))))
	);
	const hashtag = $derived('#' + (kit.groom.split(' ')[0] ?? '') + (kit.bride.split(' ')[0] ?? ''));
	const firstEvent = $derived(kit.events.find((event) => event.calendar) ?? kit.events[0]);

	// Save-the-date sticker: a 24-point starburst.
	const burst = Array.from({ length: 48 }, (_, index) => {
		const angle = (Math.PI * index) / 24;
		const radius = index % 2 ? 54 : 60;
		return `${(60 + radius * Math.cos(angle)).toFixed(2)},${(60 + radius * Math.sin(angle)).toFixed(2)}`;
	}).join(' ');

	// ——— Cover heart counter ———
	let love = $state(0);
	let hearts = $state<{ id: number; x: number; r: number }[]>([]);
	let heartId = 0;
	function sendLove() {
		love += 1;
		if (kit.reducedMotion) return;
		const id = ++heartId;
		hearts.push({
			id,
			x: Math.round(Math.random() * 70 - 35),
			r: Math.round(Math.random() * 50 - 25)
		});
		later(() => (hearts = hearts.filter((heart) => heart.id !== id)), 950);
	}

	// ——— Gallery bento pattern: blocks of four fill a 4×2 (desktop) / 2×4 (mobile) grid exactly ———
	const pattern = ['big', 'wide', 'sq', 'sq', 'sq', 'sq', 'big', 'wide'] as const;
	function tileKind(index: number, count: number) {
		const whole = Math.floor(count / 4) * 4;
		if (index < whole) return pattern[index % 8];
		const rest = count - whole;
		if (rest === 1) return 'full';
		if (rest === 2) return 'big';
		return index === whole ? 'big' : 'wide';
	}

	// ——— Story rail ———
	let rail: HTMLOListElement | undefined;
	let atStart = $state(true);
	let atEnd = $state(false);
	const watchRail: Attachment<HTMLOListElement> = (element) => {
		rail = element;
		const update = () => {
			atStart = element.scrollLeft < 8;
			atEnd = element.scrollLeft + element.clientWidth >= element.scrollWidth - 8;
		};
		update();
		element.addEventListener('scroll', update, { passive: true });
		const observer = new ResizeObserver(update);
		observer.observe(element);
		return () => {
			element.removeEventListener('scroll', update);
			observer.disconnect();
			if (rail === element) rail = undefined;
		};
	};
	function slide(direction: 1 | -1) {
		if (!rail) return;
		const card = rail.querySelector('li');
		const step = (card?.getBoundingClientRect().width ?? rail.clientWidth * 0.8) + 20;
		rail.scrollBy({ left: direction * step, behavior: kit.reducedMotion ? 'auto' : 'smooth' });
	}

	// ——— Gifts ———
	let copiedIndex = $state(-1);
	let copyStamp = 0;
	async function copyGift(index: number, number: string) {
		await kit.copyAccount(number);
		if (!kit.copyFeedback.includes('berhasil')) return;
		copiedIndex = index;
		const stamp = ++copyStamp;
		later(() => {
			if (stamp === copyStamp) copiedIndex = -1;
		}, 1900);
	}
</script>

{#snippet heading(id: string, no: string, eyebrow: string, title: string, fill: string)}
	<div class="bt-head" data-reveal>
		<span class="bt-head-no" data-fill={fill} aria-hidden="true">{no}</span>
		<div class="bt-head-text">
			<span class="bt-eyebrow">{eyebrow}</span>
			<h2 {id}>{title}</h2>
		</div>
	</div>
{/snippet}

{#snippet strip(tone: string, tilt: string)}
	<div class="bt-marquee" data-tone={tone} style:--tilt={tilt} aria-hidden="true">
		<div class="bt-marquee-track">
			{#each [0, 1] as copy (copy)}
				<span>{marquee.repeat(4)}</span>
			{/each}
		</div>
	</div>
{/snippet}

{#snippet heartIcon()}
	<svg viewBox="0 0 24 24" aria-hidden="true"
		><path
			d="M12 21.2 3.6 12.9A5.3 5.3 0 0 1 11.1 5.4l.9.9.9-.9a5.3 5.3 0 0 1 7.5 7.5Z"
			fill="currentColor"
			stroke="#111"
			stroke-width="2"
			stroke-linejoin="round"
		/></svg
	>
{/snippet}

{#snippet arrow()}
	<svg viewBox="0 0 24 24" aria-hidden="true"
		><path
			d="M4 12h15m-6-7 7 7-7 7"
			fill="none"
			stroke="currentColor"
			stroke-width="3"
			stroke-linecap="square"
		/></svg
	>
{/snippet}

<main class="bento-theme" class:is-open={kit.opened}>
	{#if kit.coverVisible}
		<section class="bt-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
			<div class="bt-board">
				<div class="bt-tile bt-c-names" style:--i="0">
					<div class="bt-tile-top">
						<span class="bt-tag">The Wedding of</span>
						<span class="bt-tag bt-tag-ghost">{numericDate || 'Save the date'}</span>
					</div>
					<h1 class="bt-cover-title" style:--fit={fit}>
						<span class="bt-sr">{kit.couple}</span>
						<span class="bt-title-line" aria-hidden="true">{kit.groom}</span>
						<span class="bt-title-line" aria-hidden="true"
							><span class="bt-amp">&amp;</span> {kit.bride}</span
						>
					</h1>
				</div>

				<div class="bt-tile bt-c-photo" style:--i="1">
					<div class="bt-photo-frame">
						{#if wedding.cover_url}
							<img src={wedding.cover_url} alt={kit.couple} width="1066" height="1600" />
						{:else}
							<div class="bt-photo-fallback" aria-hidden="true">{kit.initials}</div>
						{/if}
					</div>
					<div class="bt-sticker" aria-hidden="true">
						<svg viewBox="0 0 120 120">
							<defs>
								<path id="{uid}-ring" d="M60,60 m-38,0 a38,38 0 1,1 76,0 a38,38 0 1,1 -76,0" />
							</defs>
							<g class="bt-sticker-spin">
								<polygon points={burst} />
								<text
									><textPath href="#{uid}-ring" textLength="236" lengthAdjust="spacing"
										>SAVE THE DATE ✦ SAVE THE DATE ✦</textPath
									></text
								>
							</g>
							<path
								class="bt-sticker-heart"
								d="M60 73.5 49.7 63.4a6.5 6.5 0 0 1 9.2-9.2l1.1 1.1 1.1-1.1a6.5 6.5 0 0 1 9.2 9.2Z"
							/>
						</svg>
					</div>
				</div>

				<div class="bt-tile bt-c-date" data-fill="sun" style:--i="2">
					{#if kit.calendar}
						<strong class="bt-c-day">{kit.calendar.day}</strong>
						<span class="bt-c-month">
							<span>{kit.calendar.monthYear}</span>
							<span class="bt-tag">{kit.calendar.weekday}</span>
						</span>
					{:else}
						<span class="bt-c-month"><span>{kit.eventDate.date}</span></span>
					{/if}
				</div>

				<div class="bt-tile bt-c-heart" data-fill="pink" style:--i="3">
					<span class="bt-tag">Kirim cinta</span>
					<div class="bt-heart-row">
						<button
							type="button"
							class="bt-heart-btn"
							onclick={sendLove}
							aria-label="Kirim cinta untuk {kit.couple}"
						>
							{@render heartIcon()}
							{#each hearts as heart (heart.id)}
								<span class="bt-heart-pop" style:--x="{heart.x}px" style:--r="{heart.r}deg"
									>{@render heartIcon()}</span
								>
							{/each}
						</button>
						<span class="bt-heart-count">
							<strong aria-live="polite">{love}</strong>
							<span>cinta terkirim</span>
						</span>
					</div>
				</div>

				<div class="bt-tile bt-c-guest" style:--i="4">
					<p class="bt-tag">Kepada Bapak/Ibu/Saudara/i</p>
					{#if kit.recipient}<p class="bt-recipient">{kit.recipient}</p>
					{:else}<p class="bt-recipient is-generic">Tamu Undangan</p>{/if}
				</div>

				<button
					type="button"
					class="bt-tile bt-c-open"
					style:--i="5"
					onclick={() => kit.open({ delay: EXIT_MS })}
					disabled={kit.opening}
				>
					<span>Buka Undangan</span>
					<span class="bt-open-arrow">{@render arrow()}</span>
				</button>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="bt-content" tabindex="-1" {@attach kit.reveal}>
			<!-- ——— Hero ——— -->
			<section
				class="bt-wrap bt-hero"
				aria-label="Pembuka"
				style:--rows={wedding.quote ? '4' : '3'}
			>
				<div class="bt-card bt-hero-title" data-fill="cobalt" style:--k="0">
					<span class="bt-tag" data-fill="sun">Kami menikah!</span>
					<h2 style:--fit={fit}>
						<span class="bt-sr">{kit.couple}</span>
						<span aria-hidden="true">{kit.groom}</span>
						<span aria-hidden="true"><span class="bt-amp">&amp;</span> {kit.bride}</span>
					</h2>
					<p>{kit.eventDate.date}</p>
				</div>

				<div class="bt-card bt-hero-photo" style:--k="1">
					{#if wedding.cover_url}
						<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
					{:else}
						<div class="bt-photo-fallback" aria-hidden="true">{kit.initials}</div>
					{/if}
					<span class="bt-hero-stamp" aria-hidden="true">{hashtag}</span>
				</div>

				<div class="bt-hero-pair">
					<div class="bt-card bt-mini" data-fill="mint" style:--k="2">
						<span class="bt-tag">{firstEvent.label}</span>
						<strong>{firstEvent.calendar ? firstEvent.date.time.replace(' WIB', '') : '—'}</strong>
						<span
							>{firstEvent.calendar
								? 'WIB · ' + firstEvent.calendar.weekday
								: firstEvent.date.time}</span
						>
					</div>
					<div class="bt-card bt-mini" data-fill="pink" style:--k="3">
						<span class="bt-tag">Menuju hari H</span>
						{#if kit.countdown.isElapsed}
							<strong>♥</strong>
							<span>Hari bahagia telah tiba</span>
						{:else}
							<strong>{kit.countdown.days}</strong>
							<span>hari lagi</span>
						{/if}
					</div>
				</div>

				<div class="bt-card bt-hero-intro" style:--k="4">
					<p>
						Dengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan merayakan hari
						bahagia kami.
					</p>
				</div>

				{#if wedding.quote}
					<blockquote class="bt-card bt-hero-quote" data-fill="sun" style:--k="5">
						<svg viewBox="0 0 48 36" aria-hidden="true"
							><path
								d="M0 36V20C0 8 6 1.5 18 0v8c-5 1.5-7.5 5-7.5 10H18v18Zm30 0V20c0-12 6-18.5 18-20v8c-5 1.5-7.5 5-7.5 10H48v18Z"
							/></svg
						>
						<p>{wedding.quote}</p>
					</blockquote>
				{/if}
			</section>

			{@render strip('ink', '-1.6deg')}

			<!-- ——— Couple ——— -->
			<section class="bt-wrap bt-section" aria-labelledby="{uid}-couple">
				{@render heading(`${uid}-couple`, sectionNo.couple, 'The Couple', 'Mempelai', 'sun')}
				<div class="bt-couple">
					{#each kit.people as person, index (person.key)}
						<article
							class="bt-card bt-person bt-tilt"
							class:is-bride={person.key === 'bride'}
							aria-label={person.role}
							data-reveal
							style:--d={index * 2}
						>
							<div class="bt-person-photo" data-fill={index ? 'pink' : 'cobalt'}>
								{#if person.photo}<img
										src={person.photo}
										alt={person.name}
										loading="lazy"
										decoding="async"
										width="480"
										height="640"
										class:is-crop={samePortrait}
										style:transform-origin={samePortrait ? (index ? '74% 40%' : '36% 24%') : null}
									/>{:else}<span class="bt-person-initial" aria-hidden="true"
										>{person.name.charAt(0)}</span
									>{/if}
								<span class="bt-tag bt-person-role">{person.role}</span>
							</div>
							<div class="bt-person-body">
								<h3 class="bt-name-tag" data-fill={index ? 'pink' : 'cobalt'}>{person.name}</h3>
								{#if person.parents}<p>
										<span>{person.relationship}</span><br />{person.parents}
									</p>{/if}
							</div>
						</article>
						{#if index === 0}
							<div class="bt-card bt-amp-tile" data-fill="sun" data-reveal style:--d="1">
								<span class="bt-amp-side" aria-hidden="true">{hashtag}</span>
								<span class="bt-amp-glyph" aria-hidden="true">&amp;</span>
								<span class="bt-amp-side bt-amp-heart" aria-hidden="true"
									>{@render heartIcon()}</span
								>
							</div>
						{/if}
					{/each}
				</div>
			</section>

			<!-- ——— Events ——— -->
			<section class="bt-wrap bt-section" aria-labelledby="{uid}-events">
				{@render heading(
					`${uid}-events`,
					sectionNo.events,
					'When & Where',
					'Waktu & Tempat',
					'pink'
				)}
				{#if kit.targetDate}
					<div class="bt-countdown" role="timer" aria-label="Hitung mundur hari bahagia">
						{#each kit.countdownItems as item, index (item.label)}
							<div class="bt-card bt-count" data-fill={fills[index]} data-reveal style:--d={index}>
								{#key item.value}<strong class="bt-tick">{pad(item.value)}</strong>{/key}
								<span>{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				<div class="bt-events">
					{#each kit.events as event, index (event.key)}
						<article class="bt-card bt-event bt-tilt" data-reveal style:--d={index}>
							<div class="bt-event-day" data-fill={index ? 'mint' : 'sun'}>
								<strong>{event.calendar?.day ?? '—'}</strong>
								<span>{event.calendar?.monthYear ?? ''}</span>
							</div>
							<div class="bt-event-head">
								<span class="bt-tag">Acara {pad(index + 1)}</span>
								<h3>{event.label}</h3>
								<p>{event.date.date}</p>
							</div>
							<div class="bt-event-time">
								<svg viewBox="0 0 24 24" aria-hidden="true"
									><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3.5 2.5" /></svg
								>
								<span>{event.date.time}</span>
							</div>
							{#if event.address}
								<p class="bt-event-place">
									<svg viewBox="0 0 24 24" aria-hidden="true"
										><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle
											cx="12"
											cy="9.5"
											r="2.5"
										/></svg
									>
									<span>{event.address}</span>
								</p>
							{/if}
							{#if event.maps}<a
									class="bt-btn bt-press"
									data-fill="cobalt"
									href={event.maps}
									target="_blank"
									rel="noopener noreferrer">Buka Google Maps {@render arrow()}</a
								>{/if}
						</article>
					{/each}
				</div>
			</section>

			<!-- ——— Story ——— -->
			{#if wedding.stories.length}
				<section class="bt-wrap bt-section" aria-labelledby="{uid}-story">
					<div class="bt-head-row">
						{@render heading(`${uid}-story`, sectionNo.story, 'Our Story', 'Kisah Kami', 'mint')}
						{#if wedding.stories.length > 1}
							<div class="bt-rail-nav" class:is-idle={atStart && atEnd} data-reveal>
								<button
									type="button"
									class="bt-round bt-press"
									aria-label="Kisah sebelumnya"
									aria-controls="{uid}-rail"
									disabled={atStart}
									onclick={() => slide(-1)}><span class="bt-flip">{@render arrow()}</span></button
								>
								<button
									type="button"
									class="bt-round bt-press"
									data-fill="sun"
									aria-label="Kisah berikutnya"
									aria-controls="{uid}-rail"
									disabled={atEnd}
									onclick={() => slide(1)}>{@render arrow()}</button
								>
							</div>
						{/if}
					</div>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll the rail.) -->
					<ol
						class="bt-rail"
						id="{uid}-rail"
						tabindex="0"
						aria-label="Kisah kami, geser ke samping"
						{@attach watchRail}
					>
						{#each wedding.stories as story, index (story.id)}
							<li class="bt-card bt-story" data-reveal style:--d={index}>
								<div class="bt-story-media" data-fill={fills[(index + 1) % 4]}>
									{#if story.image_url}<img
											src={story.image_url}
											alt=""
											loading="lazy"
											decoding="async"
											width="640"
											height="480"
										/>{:else}<span class="bt-story-no" aria-hidden="true">{pad(index + 1)}</span
										>{/if}
									<span class="bt-tag bt-chapter" data-fill={fills[index % 4]}
										>Chapter {pad(index + 1)}</span
									>
								</div>
								<div class="bt-story-body">
									{#if story.date}<p class="bt-story-date">{formatStoryDate(story.date)}</p>{/if}
									<h3>{story.title}</h3>
									<p>{story.content}</p>
								</div>
							</li>
						{/each}
					</ol>
				</section>
			{/if}

			<!-- ——— Gallery ——— -->
			{#if wedding.gallery.length}
				{@render strip('cobalt', '1.4deg')}
				<section class="bt-wrap bt-section" aria-labelledby="{uid}-gallery">
					{@render heading(`${uid}-gallery`, sectionNo.gallery, 'Gallery', 'Galeri', 'cobalt')}
					<div class="bt-gallery">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="bt-photo"
								data-kind={tileKind(index, wedding.gallery.length)}
								data-reveal
								style:--d={index % 4}
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<img
									src={photo.url}
									alt={'Foto ' + kit.couple + ' ' + (index + 1)}
									width="600"
									height="800"
									loading="lazy"
									decoding="async"
								/>
								<span class="bt-tag bt-photo-no" aria-hidden="true">{pad(index + 1)}</span>
								<span class="bt-photo-zoom" aria-hidden="true"
									><svg viewBox="0 0 24 24"
										><circle cx="10.5" cy="10.5" r="6.5" /><path
											d="m15.5 15.5 5 5M10.5 7.5v6M7.5 10.5h6"
										/></svg
									></span
								>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ——— RSVP + wishes ——— -->
			<div class="bt-wrap bt-duo">
				<section class="bt-section bt-rsvp" aria-labelledby="{uid}-rsvp">
					{@render heading(`${uid}-rsvp`, sectionNo.rsvp, 'RSVP', 'Konfirmasi Kehadiran', 'mint')}
					<div class="bt-card bt-rsvp-card" data-reveal>
						{#if rsvp.loading}
							<p class="bt-state" role="status">
								<span class="bt-spinner" aria-hidden="true"></span>Memuat data tamu...
							</p>
						{:else if !rsvp.token}
							<div class="bt-locked">
								<span class="bt-locked-icon" data-fill="sun" aria-hidden="true">
									<svg viewBox="0 0 48 40"
										><rect x="3" y="6" width="42" height="30" rx="4" /><path
											d="m4 9 20 15L44 9"
										/></svg
									>
								</span>
								<div>
									<span class="bt-tag">Undangan pribadi</span>
									<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
									<p class="bt-hint">
										Tautan khusus berisi nama Anda dikirim langsung oleh kedua mempelai.
									</p>
								</div>
							</div>
						{:else if !rsvp.guest}
							<p class="bt-state" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="bt-btn bt-press" data-fill="sun" onclick={rsvp.loadGuest}
								>Coba lagi</button
							>
						{:else}
							<form class="bt-form" onsubmit={rsvp.submit}>
								<div class="bt-field">
									<label for="{uid}-guest-name">Nama tamu</label>
									<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<div class="bt-pills">
										<label
											class="bt-pill"
											data-fill="mint"
											class:chosen={rsvp.attendance === 'attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/><span class="bt-pill-dot" aria-hidden="true"></span>Ya, saya hadir</label
										>
										<label
											class="bt-pill"
											data-fill="pink"
											class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span class="bt-pill-dot" aria-hidden="true"></span>Maaf, tidak bisa hadir</label
										>
									</div>
								</fieldset>
								<div class="bt-field">
									<div class="bt-field-row">
										<label for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="bt-counter">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button
									type="submit"
									class="bt-btn bt-press bt-submit"
									data-fill="cobalt"
									disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'} {@render arrow()}</button
								>
								{#if rsvp.errorMessage}<p class="bt-note" data-fill="pink" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="bt-note" data-fill="mint" role="status">
										{rsvp.feedback}
									</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="bt-section bt-wishes-wrap" aria-labelledby="{uid}-wishes">
					{@render heading(`${uid}-wishes`, sectionNo.wishes, 'Wishes', 'Ucapan & Doa', 'pink')}
					<div class="bt-card bt-wishes-card" data-reveal>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="bt-wishes"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="bt-wish">
									<span class="bt-avatar" data-fill={fills[index % 4]} aria-hidden="true"
										>{wish.name.charAt(0)}</span
									>
									<div>
										<div class="bt-wish-head">
											<h3>{wish.name}</h3>
											<span
												class="bt-status"
												data-fill={wish.rsvp_status === 'attending'
													? 'mint'
													: wish.rsvp_status === 'not_attending'
														? 'pink'
														: 'sun'}>{attendanceLabel(wish.rsvp_status)}</span
											>
										</div>
										<p>{wish.message}</p>
									</div>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="bt-state" role="status">
									<span class="bt-spinner" aria-hidden="true"></span>Memuat ucapan...
								</p>{/if}
							{#if rsvp.messagesError}<p class="bt-state" role="alert">{rsvp.messagesError}</p>
								<button
									type="button"
									class="bt-btn bt-press"
									data-fill="sun"
									onclick={rsvp.retryMessages}>Coba lagi</button
								>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}
								<div class="bt-empty">
									<span aria-hidden="true">{@render heartIcon()}</span>
									<p>Belum ada ucapan.</p>
								</div>
							{/if}
						</div>
					</div>
				</section>
			</div>

			<!-- ——— Gifts ——— -->
			{#if kit.showGifts}
				<section class="bt-wrap bt-section" aria-labelledby="{uid}-gift">
					{@render heading(`${uid}-gift`, sectionNo.gift, 'Gifts', 'Tanda Kasih', 'sun')}
					<div class="bt-gifts">
						<div class="bt-card bt-gift-intro" data-fill="mint" data-reveal>
							<p>
								Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
								melalui:
							</p>
							<svg viewBox="0 0 64 64" aria-hidden="true"
								><rect x="8" y="26" width="48" height="32" rx="4" /><rect
									x="4"
									y="16"
									width="56"
									height="12"
									rx="3"
								/><path
									d="M32 16v42M32 16c-4-10-18-12-16-3 1 4 10 3 16 3Zm0 0c4-10 18-12 16-3-1 4-10 3-16 3Z"
								/></svg
							>
						</div>
						{#each kit.gifts as gift, index (index)}
							<article class="bt-card bt-gift bt-tilt" data-reveal style:--d={index + 1}>
								<div class="bt-gift-top">
									<span
										class="bt-gift-chip"
										data-fill={index ? 'pink' : 'cobalt'}
										aria-hidden="true"
										><svg viewBox="0 0 32 24"
											><rect x="2" y="2" width="28" height="20" rx="3" /><path
												d="M2 8h28M7 16h7"
											/></svg
										></span
									>
									<h3>{gift.provider || gift.name}</h3>
								</div>
								<p class="bt-gift-number">{gift.number}</p>
								<p class="bt-gift-owner">a.n. {gift.owner || gift.name}</p>
								<button
									type="button"
									class="bt-btn bt-press"
									data-fill="sun"
									onclick={() => copyGift(index, gift.number)}>Salin nomor rekening</button
								>
								{#if copiedIndex === index}
									<span class="bt-copied" aria-hidden="true">Tersalin!</span>
								{/if}
							</article>
						{/each}
					</div>
					<p class="bt-sr" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ——— Closing ——— -->
			<footer class="bt-wrap bt-closing" aria-labelledby="{uid}-closing">
				<div class="bt-card bt-closing-card" data-fill="cobalt" data-reveal>
					<span class="bt-tag" data-fill="sun">See you there</span>
					<h2 id="{uid}-closing">Terima Kasih</h2>
					<p>
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<p class="bt-closing-names">{kit.couple}</p>
				</div>
				<div class="bt-closing-side">
					<div class="bt-card bt-mini" data-fill="sun" data-reveal style:--d="1">
						<span class="bt-tag">Hari bahagia</span>
						<strong>{numericDate || '♥'}</strong>
						<span>{kit.eventDate.date}</span>
					</div>
					<div class="bt-card bt-mini bt-closing-heart" data-fill="pink" data-reveal style:--d="2">
						{@render heartIcon()}
						<span>Dengan cinta, <span class="bt-nowrap">{kit.initials}</span></span>
					</div>
				</div>
			</footer>
			{@render strip('sun', '-1deg')}
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="bt-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="bt-lightbox-card">
				<div class="bt-lightbox-bar">
					<span class="bt-tag" data-fill="sun"
						>{kit.galleryIndex + 1} / {wedding.gallery.length}</span
					>
					<button type="button" class="bt-btn bt-press bt-close" onclick={kit.closePhoto}
						>Tutup <span aria-hidden="true">✕</span></button
					>
				</div>
				<div class="bt-lightbox-stage">
					<img
						src={wedding.gallery[kit.galleryIndex]?.url}
						alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
					/>
				</div>
				{#if wedding.gallery.length > 1}
					<div class="bt-lightbox-nav">
						<button type="button" class="bt-btn bt-press" onclick={kit.previousPhoto}
							><span class="bt-flip">{@render arrow()}</span> Sebelumnya</button
						>
						<button type="button" class="bt-btn bt-press" data-fill="cobalt" onclick={kit.nextPhoto}
							>Berikutnya {@render arrow()}</button
						>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="bt-music bt-press"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><span class="bt-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button
			>{/if}
	{/if}
</main>

<style>
	/* ═════════ Tokens ═════════ */
	.bento-theme {
		--ink: #111111;
		--cream: #fff4d6;
		--paper: #ffffff;
		--cobalt: #3a5bff;
		--sun: #ffc53d;
		--pink: #ff5ca8;
		--mint: #4ade9a;
		--muted: #3a3a3a;
		--line: 3px solid var(--ink);
		--shadow: 6px 6px 0 var(--ink);
		--shadow-sm: 4px 4px 0 var(--ink);
		--radius: 20px;
		--gap: 14px;
		--pad: 16px;
		--display: 'Bento Bricolage', 'Arial Black', system-ui, sans-serif;
		--body: 'Bento Figtree', system-ui, -apple-system, 'Segoe UI', sans-serif;
		--mono: 'Bento Space Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
		--spring: cubic-bezier(0.34, 1.56, 0.64, 1);

		position: relative;
		min-height: 100dvh;
		overflow-x: clip;
		background-color: var(--cream);
		background-image: radial-gradient(circle, rgb(17 17 17 / 0.17) 1.3px, transparent 1.7px);
		background-size: 22px 22px;
		color: var(--ink);
		font-family: var(--body);
		font-size: 1rem;
		line-height: 1.55;
		-webkit-font-smoothing: antialiased;
		-webkit-tap-highlight-color: transparent;
	}
	@supports (transition-timing-function: linear(0, 1)) {
		.bento-theme {
			--spring: linear(
				0,
				0.009,
				0.035 2.1%,
				0.141,
				0.281 6.7%,
				0.723 12.9%,
				0.938 16.7%,
				1.017,
				1.077,
				1.121,
				1.149 24.3%,
				1.159,
				1.163,
				1.161,
				1.154 29.9%,
				1.129 32.8%,
				1.051 39.6%,
				1.017 43.1%,
				0.991,
				0.977 51%,
				0.974 53.8%,
				0.975 57.1%,
				0.997 69.8%,
				1.003 76.9%,
				1
			);
		}
	}
	@media (min-width: 760px) {
		.bento-theme {
			--gap: 20px;
			--pad: 32px;
		}
	}

	.bento-theme :is(h1, h2, h3, p, blockquote, ol) {
		margin: 0;
	}
	.bento-theme img {
		display: block;
		max-width: 100%;
	}
	.bento-theme svg {
		display: block;
	}
	.bento-theme :is(button, a, input, textarea, [tabindex]):focus-visible {
		outline: 3px solid var(--cobalt);
		outline-offset: 4px;
	}
	.bento-theme [data-fill='cobalt'] {
		background-color: var(--cobalt);
		color: #fff;
	}
	.bento-theme [data-fill='sun'] {
		background-color: var(--sun);
		color: var(--ink);
	}
	.bento-theme [data-fill='pink'] {
		background-color: var(--pink);
		color: var(--ink);
	}
	.bento-theme [data-fill='mint'] {
		background-color: var(--mint);
		color: var(--ink);
	}
	.bt-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* ═════════ Atoms ═════════ */
	.bt-tag {
		display: inline-flex;
		align-items: center;
		gap: 0.4em;
		width: fit-content;
		padding: 0.3em 0.75em 0.25em;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--paper);
		color: var(--ink);
		font-family: var(--mono);
		font-size: 0.7rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		line-height: 1.2;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.bt-tag-ghost {
		background: transparent;
	}
	.bt-card {
		position: relative;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--paper);
		box-shadow: var(--shadow);
	}
	.bt-amp {
		display: inline-grid;
		place-items: center;
		width: 1.05em;
		height: 1.05em;
		margin-inline: 0.04em;
		border: 3px solid var(--ink);
		border-radius: 50%;
		background: var(--sun);
		color: var(--ink);
		font-size: 0.62em;
		line-height: 1;
		vertical-align: 0.12em;
		box-shadow: 3px 3px 0 var(--ink);
		rotate: -10deg;
	}
	.bt-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.55em;
		min-height: 52px;
		padding: 0.7em 1.3em;
		border-radius: 999px;
		background: var(--paper);
		color: var(--ink);
		font-family: var(--display);
		font-size: 1rem;
		font-weight: 700;
		letter-spacing: -0.005em;
		text-decoration: none;
		cursor: pointer;
	}
	.bt-btn :global(svg) {
		width: 1.15em;
		height: 1.15em;
	}
	.bt-press {
		border: var(--line);
		box-shadow: 5px 5px 0 var(--ink);
		transition:
			transform 0.14s ease,
			box-shadow 0.14s ease,
			background-color 0.2s ease;
	}
	@media (hover: hover) {
		.bt-press:hover:not(:disabled) {
			transform: translate(2px, 2px);
			box-shadow: 3px 3px 0 var(--ink);
		}
	}
	.bt-press:active:not(:disabled) {
		transform: translate(5px, 5px);
		box-shadow: 0 0 0 var(--ink);
		transition-duration: 0.05s;
	}
	.bt-press:disabled {
		cursor: not-allowed;
		opacity: 0.45;
		box-shadow: 2px 2px 0 var(--ink);
		transform: translate(3px, 3px);
	}
	.bt-flip {
		display: inline-flex;
		scale: -1 1;
	}
	.bt-photo-fallback {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		min-height: 200px;
		background-color: var(--cobalt);
		background-image: radial-gradient(circle, rgb(255 255 255 / 0.28) 1.6px, transparent 2px);
		background-size: 18px 18px;
		color: #fff;
		font-family: var(--display);
		font-size: clamp(3rem, 10vw, 7rem);
		font-weight: 800;
		letter-spacing: -0.04em;
	}

	/* ═════════ Cover ═════════ */
	.bt-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		place-items: center;
		padding: 14px;
		overflow-x: hidden;
		overflow-y: auto;
		background: inherit;
		background-color: var(--cream);
	}
	.bt-cover.is-leaving {
		overflow: hidden;
		pointer-events: none;
		animation: bt-cover-out 0.32s ease 0.86s both;
	}
	.bt-board {
		display: grid;
		grid-template-columns: repeat(6, minmax(0, 1fr));
		grid-template-rows: auto minmax(116px, 1fr) minmax(116px, 1fr) auto auto;
		grid-template-areas:
			'names names names names names names'
			'photo photo photo date date date'
			'photo photo photo heart heart heart'
			'guest guest guest guest guest guest'
			'open open open open open open';
		gap: 12px;
		width: 100%;
		max-width: 1240px;
		min-height: calc(100dvh - 34px);
		padding: 0 6px 6px 0;
	}
	.bt-tile {
		--fx: 0;
		--fy: 120vh;
		--fr: 0deg;
		position: relative;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 16px;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--paper);
		box-shadow: var(--shadow);
		animation: bt-drop 0.95s var(--spring) calc(0.12s + var(--i) * 0.085s) both;
	}
	.bt-cover.is-leaving .bt-tile {
		animation: bt-fall 0.82s cubic-bezier(0.45, -0.25, 0.75, 0.3) calc(var(--o, 0) * 0.06s) both;
	}
	.bt-tile-top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 8px;
	}
	.bt-c-names {
		--fx: -40vw;
		--fy: -120vh;
		--fr: -24deg;
		--o: 2;
		grid-area: names;
		justify-content: space-between;
		gap: 18px;
		padding-bottom: 14px;
	}
	.bt-cover-title {
		display: flex;
		flex-direction: column;
		font-family: var(--display);
		font-size: calc(clamp(3.4rem, min(17vw, 11vh), 8.6rem) * var(--fit, 1));
		font-weight: 800;
		letter-spacing: -0.045em;
		line-height: 0.9;
		overflow-wrap: anywhere;
	}
	.bt-c-photo {
		--fx: 60vw;
		--fy: 30vh;
		--fr: 28deg;
		--o: 4;
		grid-area: photo;
		z-index: 3;
		padding: 0;
		background: var(--ink);
	}
	.bt-photo-frame {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border-radius: calc(var(--radius) - 3px);
	}
	.bt-photo-frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 30%;
	}
	.bt-sticker {
		position: absolute;
		top: -22px;
		right: -18px;
		z-index: 2;
		width: clamp(88px, 22vw, 150px);
		filter: drop-shadow(3px 3px 0 var(--ink));
	}
	.bt-sticker polygon {
		fill: var(--pink);
		stroke: var(--ink);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.bt-sticker text {
		fill: var(--ink);
		font-family: var(--mono);
		font-size: 10.5px;
		font-weight: 700;
	}
	.bt-sticker-spin {
		transform-origin: 60px 60px;
		animation: bt-spin 16s linear infinite;
	}
	.bt-sticker-heart {
		fill: var(--sun);
		stroke: var(--ink);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.bt-c-date {
		--fx: -70vw;
		--fy: 40vh;
		--fr: -36deg;
		--o: 1;
		grid-area: date;
		justify-content: space-between;
		gap: 6px;
		padding: 12px 14px;
	}
	.bt-c-day {
		font-family: var(--display);
		font-size: clamp(3.4rem, min(17vw, 12vh), 7.5rem);
		font-weight: 800;
		letter-spacing: -0.06em;
		line-height: 0.82;
	}
	.bt-c-month {
		display: flex;
		flex-direction: column;
		gap: 6px;
		font-family: var(--display);
		font-size: clamp(0.95rem, 2.2vw, 1.45rem);
		font-weight: 700;
		line-height: 1.1;
	}
	.bt-c-heart {
		--fx: 30vw;
		--fy: 130vh;
		--fr: 50deg;
		--o: 0;
		grid-area: heart;
		justify-content: space-between;
		gap: 10px;
		padding: 12px 14px;
	}
	.bt-heart-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 10px;
	}
	.bt-heart-btn {
		position: relative;
		display: grid;
		flex: none;
		place-items: center;
		width: clamp(56px, 14vw, 78px);
		aspect-ratio: 1;
		padding: 0;
		border: var(--line);
		border-radius: 50%;
		background: var(--paper);
		color: var(--pink);
		box-shadow: var(--shadow-sm);
		cursor: pointer;
		transition:
			transform 0.14s ease,
			box-shadow 0.14s ease;
	}
	.bt-heart-btn > :global(svg) {
		width: 54%;
		animation: bt-beat 1.6s ease-in-out infinite;
	}
	.bt-heart-btn:active {
		transform: translate(4px, 4px) scale(0.94);
		box-shadow: 0 0 0 var(--ink);
	}
	.bt-heart-pop {
		position: absolute;
		top: 10%;
		left: 30%;
		width: 40%;
		color: var(--pink);
		pointer-events: none;
		animation: bt-pop 0.9s cubic-bezier(0.2, 0.7, 0.3, 1) both;
	}
	.bt-heart-count {
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		min-width: 0;
		text-align: right;
	}
	.bt-heart-count strong {
		font-family: var(--display);
		font-size: clamp(2.2rem, 9vw, 3.6rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 0.9;
		font-variant-numeric: tabular-nums;
	}
	.bt-heart-count span {
		font-family: var(--mono);
		font-size: 0.66rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		line-height: 1.25;
		text-transform: uppercase;
	}
	.bt-c-guest {
		--fx: -30vw;
		--fy: 130vh;
		--fr: 16deg;
		--o: 3;
		grid-area: guest;
		justify-content: center;
		gap: 8px;
		padding: 14px 16px;
	}
	.bt-c-guest .bt-tag {
		white-space: normal;
	}
	.bt-recipient {
		font-family: var(--display);
		font-size: clamp(1.5rem, 4.6vw, 2.4rem);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.02;
		overflow-wrap: anywhere;
	}
	.bt-recipient.is-generic {
		color: var(--muted);
	}
	.bt-c-open {
		--fx: 14vw;
		--fy: 120vh;
		--fr: -10deg;
		--o: 5;
		grid-area: open;
		flex-direction: row;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 74px;
		padding: 12px 12px 12px 24px;
		border-radius: 999px;
		background: var(--cobalt);
		color: #fff;
		font-family: var(--display);
		font-size: clamp(1.35rem, 5.4vw, 2.3rem);
		font-weight: 800;
		letter-spacing: -0.025em;
		line-height: 1;
		text-align: left;
		cursor: pointer;
		transition:
			translate 0.12s ease,
			box-shadow 0.12s ease;
	}
	.bt-open-arrow {
		display: grid;
		flex: none;
		place-items: center;
		width: 52px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 50%;
		background: var(--sun);
		color: var(--ink);
		transition: rotate 0.3s var(--spring);
	}
	.bt-open-arrow :global(svg) {
		width: 24px;
	}
	.bt-c-open:not(:disabled):hover {
		translate: 3px 3px;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.bt-c-open:not(:disabled):hover .bt-open-arrow {
		rotate: -45deg;
	}
	.bt-c-open:not(:disabled):active {
		translate: 6px 6px;
		box-shadow: 0 0 0 var(--ink);
	}
	.bt-c-open:disabled {
		cursor: default;
	}

	@media (min-width: 1000px) {
		.bt-cover {
			padding: 24px 32px;
		}
		.bt-board {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-template-rows: repeat(3, minmax(0, 1fr)) auto;
			grid-template-areas:
				'names names names names names names names photo photo photo photo photo'
				'names names names names names names names photo photo photo photo photo'
				'date date date date heart heart heart photo photo photo photo photo'
				'guest guest guest guest guest guest guest open open open open open';
			gap: 18px;
			min-height: min(calc(100dvh - 54px), 860px);
		}
		.bt-tile {
			padding: 22px 24px;
		}
		.bt-c-names {
			padding-bottom: 20px;
		}
		.bt-cover-title {
			font-size: calc(clamp(4rem, min(10.6vw, 19vh), 10.5rem) * var(--fit, 1));
		}
		.bt-c-date {
			flex-direction: row;
			align-items: flex-end;
			justify-content: space-between;
		}
		.bt-c-date .bt-c-month {
			align-items: flex-end;
			text-align: right;
		}
		.bt-c-guest {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
			flex-wrap: wrap;
		}
		.bt-c-open {
			min-height: 92px;
			padding-left: 32px;
		}
		.bt-open-arrow {
			width: 64px;
		}
		.bt-sticker {
			top: -30px;
			left: -34px;
			right: auto;
		}
	}

	/* ═════════ Content ═════════ */
	.bt-content {
		padding-bottom: 40px;
	}
	.bt-content:focus {
		outline: none;
	}
	.bt-wrap {
		width: 100%;
		max-width: 1240px;
		margin-inline: auto;
		padding-inline: var(--pad);
	}
	.bt-section {
		padding-block: 56px 8px;
	}
	@media (min-width: 760px) {
		.bt-section {
			padding-block: 96px 8px;
		}
	}

	/* reveal — individual `translate`/`rotate` so hover `transform` stays snappy */
	.bento-theme [data-reveal] {
		--rd: calc(var(--d, 0) * 80ms);
		transition:
			opacity 0.45s ease var(--rd),
			translate 0.95s var(--spring) var(--rd),
			rotate 0.95s var(--spring) var(--rd),
			transform 0.2s ease,
			box-shadow 0.2s ease;
	}
	.bento-theme [data-reveal]:not(.is-in) {
		opacity: 0;
		translate: 0 64px;
		rotate: -3deg;
	}
	.bento-theme [data-reveal]:nth-child(even):not(.is-in) {
		rotate: 3deg;
	}
	@media (hover: hover) and (pointer: fine) {
		.bt-tilt {
			transition:
				transform 0.2s ease,
				box-shadow 0.2s ease;
		}
		.bt-tilt:hover {
			transform: translate(-3px, -3px) rotate(-0.8deg);
			box-shadow: 9px 9px 0 var(--ink);
		}
		.bt-tilt:nth-child(even):hover {
			transform: translate(-3px, -3px) rotate(0.8deg);
		}
	}

	/* section heading */
	.bt-head {
		display: flex;
		align-items: center;
		gap: 14px;
		margin-bottom: 24px;
	}
	.bt-head-no {
		display: grid;
		flex: none;
		place-items: center;
		width: 56px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 14px;
		box-shadow: var(--shadow-sm);
		font-family: var(--mono);
		font-size: 1.1rem;
		font-weight: 700;
		rotate: -6deg;
	}
	.bt-head-text {
		display: flex;
		flex-direction: column;
		gap: 4px;
		min-width: 0;
	}
	.bt-eyebrow {
		font-family: var(--mono);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.bt-head h2 {
		font-family: var(--display);
		font-size: clamp(2.1rem, 9vw, 4.4rem);
		font-weight: 800;
		letter-spacing: -0.045em;
		line-height: 0.95;
		overflow-wrap: anywhere;
	}
	@media (min-width: 760px) {
		.bt-head {
			gap: 20px;
			margin-bottom: 36px;
		}
		.bt-head-no {
			width: 76px;
			border-radius: 18px;
			font-size: 1.45rem;
		}
	}

	/* marquee strip */
	.bt-marquee {
		position: relative;
		z-index: 1;
		width: calc(100% + 40px);
		margin: 64px -20px 8px;
		padding: 12px 0 10px;
		overflow: hidden;
		border-block: var(--line);
		background: var(--ink);
		color: var(--sun);
		font-family: var(--display);
		font-size: clamp(1.35rem, 4vw, 2.2rem);
		font-weight: 800;
		letter-spacing: -0.02em;
		line-height: 1;
		white-space: nowrap;
		rotate: var(--tilt);
	}
	.bt-marquee[data-tone='cobalt'] {
		background: var(--cobalt);
		color: #fff;
	}
	.bt-marquee[data-tone='sun'] {
		background: var(--sun);
		color: var(--ink);
	}
	.bt-marquee-track {
		display: flex;
		width: max-content;
		animation: bt-marquee 38s linear infinite;
	}
	.bt-marquee-track span {
		padding-right: 0.3em;
	}

	/* ——— Hero ——— */
	.bt-hero {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gap);
		padding-top: 20px;
	}
	.bt-hero > .bt-card,
	.bt-hero-pair > .bt-card {
		animation: bt-drop 0.95s var(--spring) calc(0.06s + var(--k) * 0.08s) both;
	}
	.bt-hero-title {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 18px;
		padding: 22px 20px 24px;
	}
	.bt-hero-title h2 {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		column-gap: 0.2em;
		font-family: var(--display);
		font-size: calc(clamp(3rem, 15vw, 7.4rem) * var(--fit, 1));
		font-weight: 800;
		letter-spacing: -0.05em;
		line-height: 0.9;
		overflow-wrap: anywhere;
	}
	.bt-hero-title p {
		font-family: var(--display);
		font-size: clamp(1.05rem, 2.4vw, 1.45rem);
		font-weight: 600;
	}
	.bt-hero-photo {
		min-height: 360px;
		overflow: hidden;
		background: var(--ink);
	}
	.bt-hero-photo img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 28%;
	}
	.bt-hero-photo .bt-photo-fallback {
		position: absolute;
		inset: 0;
	}
	.bt-hero-stamp {
		position: absolute;
		bottom: 14px;
		left: 14px;
		padding: 8px 14px 7px;
		border: var(--line);
		border-radius: 12px;
		background: var(--sun);
		box-shadow: var(--shadow-sm);
		font-family: var(--mono);
		font-size: 0.95rem;
		font-weight: 700;
		rotate: -4deg;
	}
	.bt-hero-pair {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--gap);
	}
	.bt-mini {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding: 14px 16px 16px;
	}
	.bt-mini strong {
		margin-top: 6px;
		font-family: var(--display);
		font-size: clamp(1.9rem, 8vw, 3.4rem);
		font-weight: 800;
		letter-spacing: -0.045em;
		line-height: 0.95;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.bt-mini > span:last-child {
		font-weight: 600;
		line-height: 1.3;
	}
	.bt-hero-intro {
		display: flex;
		align-items: center;
		padding: 20px;
	}
	.bt-hero-intro p {
		font-family: var(--display);
		font-size: clamp(1.2rem, 3.2vw, 1.75rem);
		font-weight: 600;
		letter-spacing: -0.02em;
		line-height: 1.2;
	}
	.bt-hero-quote {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding: 20px;
	}
	.bt-hero-quote svg {
		width: 40px;
		fill: var(--ink);
	}
	.bt-hero-quote p {
		font-size: 1rem;
		font-weight: 500;
		line-height: 1.6;
	}
	@media (min-width: 760px) {
		.bt-hero {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
			padding-top: 32px;
		}
		.bt-hero > :not(.bt-hero-photo) {
			grid-column: 1;
		}
		.bt-hero-photo {
			grid-column: 2;
			grid-row: 1 / span var(--rows);
			min-height: 520px;
		}
		.bt-hero-title {
			padding: 30px 32px 34px;
			gap: 26px;
		}
		.bt-hero-title h2 {
			font-size: calc(clamp(4rem, 7.4vw, 7.6rem) * var(--fit, 1));
		}
		.bt-mini,
		.bt-hero-intro,
		.bt-hero-quote {
			padding: 22px 26px 24px;
		}
		.bt-hero-quote {
			flex-direction: row;
			align-items: flex-start;
			gap: 22px;
		}
		.bt-hero-quote svg {
			flex: none;
			width: 52px;
		}
		.bt-hero-stamp {
			bottom: 20px;
			left: 20px;
			font-size: 1.1rem;
		}
	}

	/* ——— Couple ——— */
	.bt-couple {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gap);
	}
	.bt-person {
		display: flex;
		flex-direction: column;
		overflow: visible;
	}
	.bt-person-photo {
		position: relative;
		aspect-ratio: 1 / 1.08;
		overflow: hidden;
		border-bottom: var(--line);
		border-radius: calc(var(--radius) - 3px) calc(var(--radius) - 3px) 0 0;
	}
	.bt-person-photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 0.6s var(--spring);
	}
	.bt-person-photo img.is-crop {
		scale: 1.85;
	}
	@media (hover: hover) and (pointer: fine) {
		.bt-person:hover .bt-person-photo img.is-crop {
			scale: 1.7;
		}
	}
	.bt-person-initial {
		display: grid;
		place-items: center;
		height: 100%;
		background-image: radial-gradient(circle, rgb(17 17 17 / 0.2) 1.6px, transparent 2px);
		background-size: 18px 18px;
		font-family: var(--display);
		font-size: clamp(7rem, 30vw, 12rem);
		font-weight: 800;
		line-height: 1;
	}
	.bt-person-role {
		position: absolute;
		top: 14px;
		left: 14px;
	}
	.bt-person-body {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 0 18px 20px;
	}
	.bt-name-tag {
		position: relative;
		z-index: 1;
		width: fit-content;
		max-width: 100%;
		margin-top: -30px;
		padding: 8px 18px 10px;
		border: var(--line);
		border-radius: 14px;
		box-shadow: var(--shadow-sm);
		font-family: var(--display);
		font-size: clamp(2rem, 9vw, 3.4rem);
		font-weight: 800;
		letter-spacing: -0.045em;
		line-height: 1;
		overflow-wrap: anywhere;
		rotate: -2deg;
	}
	.is-bride .bt-name-tag {
		rotate: 2deg;
	}
	.bt-person-body p {
		color: var(--muted);
		font-size: 1rem;
		line-height: 1.45;
	}
	.bt-person-body p span {
		font-family: var(--mono);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.bt-amp-tile {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		min-height: 86px;
		padding: 12px 18px;
		overflow: hidden;
	}
	.bt-amp-glyph {
		font-family: var(--display);
		font-size: 4.6rem;
		font-weight: 800;
		line-height: 0.8;
		transition: rotate 0.5s var(--spring);
	}
	.bt-amp-side {
		flex: 1 1 0;
		min-width: 0;
		overflow: hidden;
		font-family: var(--mono);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.bt-amp-heart {
		display: flex;
		justify-content: flex-end;
		color: var(--pink);
	}
	.bt-amp-heart :global(svg) {
		width: 30px;
	}
	@media (hover: hover) {
		.bt-amp-tile:hover .bt-amp-glyph {
			rotate: 360deg;
		}
	}
	@media (min-width: 760px) {
		.bt-couple {
			grid-template-columns: minmax(0, 1fr) 120px minmax(0, 1fr);
			align-items: stretch;
		}
		.bt-person-photo {
			aspect-ratio: 4 / 4.4;
		}
		.bt-person-body {
			padding: 0 26px 28px;
		}
		.bt-amp-tile {
			flex-direction: column;
			padding: 18px 0;
		}
		.bt-amp-glyph {
			font-size: 7rem;
		}
		.bt-amp-side {
			flex: none;
			writing-mode: vertical-rl;
			max-height: 40%;
		}
		.bt-amp-heart {
			writing-mode: horizontal-tb;
		}
	}

	/* ——— Events ——— */
	.bt-countdown {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--gap);
		margin-bottom: var(--gap);
	}
	.bt-count {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 10px;
		min-height: 128px;
		padding: 14px 16px;
		overflow: hidden;
	}
	.bt-count strong {
		font-family: var(--display);
		font-size: clamp(3.2rem, 15vw, 6.4rem);
		font-weight: 800;
		letter-spacing: -0.05em;
		line-height: 0.85;
		font-variant-numeric: tabular-nums;
	}
	.bt-count span {
		font-family: var(--mono);
		font-size: 0.78rem;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.bt-tick {
		animation: bt-tick 0.42s var(--spring) both;
	}
	.bt-events {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gap);
	}
	.bt-event {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 14px 16px;
		align-items: start;
		padding: 16px;
	}
	.bt-event-day {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		width: 96px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 16px;
		box-shadow: var(--shadow-sm);
		text-align: center;
	}
	.bt-event-day strong {
		font-family: var(--display);
		font-size: 3.4rem;
		font-weight: 800;
		letter-spacing: -0.05em;
		line-height: 0.85;
	}
	.bt-event-day span {
		margin-top: 4px;
		font-family: var(--mono);
		font-size: 0.56rem;
		font-weight: 700;
		letter-spacing: 0.04em;
		line-height: 1.2;
		text-transform: uppercase;
	}
	.bt-event-head {
		display: flex;
		flex-direction: column;
		gap: 8px;
		align-self: center;
	}
	.bt-event-head h3 {
		font-family: var(--display);
		font-size: clamp(1.7rem, 7vw, 2.6rem);
		font-weight: 800;
		letter-spacing: -0.04em;
		line-height: 0.95;
	}
	.bt-event-head p {
		color: var(--muted);
		font-weight: 600;
		line-height: 1.3;
	}
	.bt-event-time {
		grid-column: 1 / -1;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 16px;
		border-radius: 14px;
		background: var(--ink);
		color: #fff;
		font-family: var(--display);
		font-size: clamp(1.6rem, 6vw, 2.2rem);
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1;
	}
	.bt-event-time svg,
	.bt-event-place svg {
		flex: none;
		width: 26px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.5;
		stroke-linecap: round;
	}
	.bt-event-time svg {
		stroke: var(--sun);
	}
	.bt-event-place {
		grid-column: 1 / -1;
		display: flex;
		align-items: flex-start;
		gap: 10px;
		font-size: 1rem;
		line-height: 1.45;
	}
	.bt-event-place svg {
		margin-top: 1px;
		width: 22px;
	}
	.bt-event .bt-btn {
		grid-column: 1 / -1;
		justify-self: start;
	}
	@media (min-width: 760px) {
		.bt-countdown {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.bt-count {
			min-height: 180px;
			padding: 20px 22px;
		}
		.bt-count strong {
			font-size: clamp(4rem, 8vw, 7.4rem);
		}
		.bt-event {
			gap: 18px 20px;
			padding: 24px;
		}
		.bt-event-day {
			width: 124px;
		}
		.bt-event-day strong {
			font-size: 4.6rem;
		}
		.bt-event-day span {
			font-size: 0.64rem;
		}
	}
	@media (min-width: 1000px) {
		.bt-events {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	/* ——— Story rail ——— */
	.bt-head-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		gap: 16px;
	}
	.bt-rail-nav.is-idle {
		visibility: hidden;
	}
	.bt-rail-nav {
		display: flex;
		gap: 12px;
		margin-bottom: 32px;
	}
	.bt-round {
		display: grid;
		place-items: center;
		width: 52px;
		aspect-ratio: 1;
		padding: 0;
		border-radius: 50%;
		background: var(--paper);
		color: var(--ink);
		cursor: pointer;
	}
	.bt-round :global(svg) {
		width: 22px;
	}
	.bt-rail {
		display: grid;
		grid-auto-columns: min(82%, 380px);
		grid-auto-flow: column;
		gap: var(--gap);
		margin: -8px calc(var(--pad) * -1) 0;
		padding: 8px var(--pad) 18px;
		overflow-x: auto;
		overscroll-behavior-x: contain;
		scroll-padding-inline: var(--pad);
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
		list-style: none;
	}
	.bt-rail::-webkit-scrollbar {
		display: none;
	}
	.bt-rail:focus-visible {
		outline-offset: -3px;
	}
	.bt-story {
		display: flex;
		flex-direction: column;
		scroll-snap-align: start;
	}
	.bt-story-media {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
		border-bottom: var(--line);
		border-radius: calc(var(--radius) - 3px) calc(var(--radius) - 3px) 0 0;
	}
	.bt-story-media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.bt-story-no {
		display: grid;
		place-items: center;
		height: 100%;
		font-family: var(--display);
		font-size: 7rem;
		font-weight: 800;
		letter-spacing: -0.06em;
	}
	.bt-chapter {
		position: absolute;
		top: 12px;
		left: 12px;
		box-shadow: 2px 2px 0 var(--ink);
	}
	.bt-story-body {
		display: flex;
		flex: 1;
		flex-direction: column;
		gap: 10px;
		padding: 18px 20px 22px;
	}
	.bt-story-date {
		font-family: var(--mono);
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.bt-story h3 {
		font-family: var(--display);
		font-size: 1.75rem;
		font-weight: 800;
		letter-spacing: -0.035em;
		line-height: 1;
	}
	.bt-story-body p:last-child {
		color: var(--muted);
	}
	@media (min-width: 760px) {
		.bt-rail {
			grid-auto-columns: 380px;
			margin-inline: 0;
			padding-inline: 0 8px;
			scroll-padding-inline: 0;
		}
		.bt-round {
			width: 60px;
		}
	}
	@media (min-width: 1240px) {
		.bt-rail {
			grid-auto-columns: calc((100% - 2 * var(--gap) - 8px) / 3);
		}
	}

	/* ——— Gallery ——— */
	.bt-gallery {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-rows: 150px;
		grid-auto-flow: dense;
		gap: var(--gap);
	}
	.bt-photo {
		position: relative;
		padding: 0;
		overflow: hidden;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--ink);
		box-shadow: var(--shadow);
		cursor: zoom-in;
	}
	.bt-photo[data-kind='big'] {
		grid-column: span 2;
		grid-row: span 2;
	}
	.bt-photo[data-kind='wide'] {
		grid-column: span 2;
	}
	.bt-photo[data-kind='full'] {
		grid-column: 1 / -1;
		grid-row: span 2;
	}
	.bt-photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 0.5s ease;
	}
	.bt-photo-no {
		position: absolute;
		top: 10px;
		left: 10px;
	}
	.bt-photo-zoom {
		position: absolute;
		right: 10px;
		bottom: 10px;
		display: grid;
		place-items: center;
		width: 40px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 50%;
		background: var(--sun);
		opacity: 0;
		scale: 0.6;
		transition:
			opacity 0.2s ease,
			scale 0.35s var(--spring);
	}
	.bt-photo-zoom svg {
		width: 20px;
		fill: none;
		stroke: var(--ink);
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.bt-photo:hover,
	.bt-photo:focus-visible {
		transform: translate(-4px, -4px);
		box-shadow: 11px 11px 0 var(--ink);
	}
	.bt-photo:hover img {
		scale: 1.05;
	}
	.bt-photo:hover .bt-photo-zoom,
	.bt-photo:focus-visible .bt-photo-zoom {
		opacity: 1;
		scale: 1;
	}
	.bt-photo:active {
		transform: translate(3px, 3px);
		box-shadow: 2px 2px 0 var(--ink);
	}
	@media (min-width: 760px) {
		.bt-gallery {
			grid-template-columns: repeat(4, minmax(0, 1fr));
			grid-auto-rows: clamp(180px, 19vw, 250px);
		}
		.bt-photo[data-kind='full'] {
			grid-row: span 2;
		}
		.bt-photo-zoom {
			width: 48px;
		}
	}

	/* ——— RSVP + wishes ——— */
	.bt-duo {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		column-gap: var(--gap);
	}
	.bt-duo .bt-section {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.bt-rsvp-card,
	.bt-wishes-card {
		flex: 1;
		padding: 18px;
	}
	.bt-state {
		display: flex;
		align-items: center;
		gap: 12px;
		font-weight: 600;
	}
	.bt-spinner {
		width: 22px;
		aspect-ratio: 1;
		border: 3px solid var(--ink);
		border-right-color: transparent;
		border-radius: 50%;
		animation: bt-spin 0.8s linear infinite;
	}
	.bt-locked {
		display: flex;
		flex-direction: column;
		gap: 18px;
	}
	.bt-locked > div {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.bt-locked-icon {
		display: grid;
		place-items: center;
		width: 84px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 18px;
		box-shadow: var(--shadow-sm);
		rotate: -5deg;
	}
	.bt-locked-icon svg {
		width: 48px;
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 3;
		stroke-linejoin: round;
	}
	.bt-locked p {
		font-family: var(--display);
		font-size: clamp(1.3rem, 4.6vw, 1.75rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.15;
	}
	.bt-locked p.bt-hint {
		color: var(--muted);
		font-family: var(--body);
		font-size: 0.98rem;
		font-weight: 500;
		letter-spacing: 0;
		line-height: 1.5;
	}
	.bt-form {
		display: flex;
		flex-direction: column;
		gap: 20px;
	}
	.bt-field {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.bt-field-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
	}
	.bt-form label,
	.bt-form legend {
		font-family: var(--mono);
		font-size: 0.74rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.bt-counter {
		font-family: var(--mono);
		font-size: 0.74rem;
		color: var(--muted);
	}
	.bt-form input:not([type='radio']),
	.bt-form textarea {
		width: 100%;
		padding: 14px 16px;
		border: var(--line);
		border-radius: 14px;
		background: var(--paper);
		color: var(--ink);
		font: 500 1rem/1.5 var(--body);
		box-shadow: inset 3px 3px 0 rgb(17 17 17 / 0.08);
	}
	.bt-form input[readonly] {
		background: var(--cream);
		font-family: var(--display);
		font-size: 1.2rem;
		font-weight: 700;
	}
	.bt-form textarea {
		resize: vertical;
		min-height: 120px;
	}
	.bt-form fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.bt-form legend {
		margin-bottom: 10px;
		padding: 0;
	}
	.bt-pills {
		display: flex;
		flex-wrap: wrap;
		gap: 12px;
	}
	.bento-theme .bt-pill {
		position: relative;
		display: inline-flex;
		flex: 1 1 200px;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		padding: 10px 18px;
		border: var(--line);
		border-radius: 999px;
		box-shadow: 4px 4px 0 var(--ink);
		color: var(--ink);
		font-family: var(--display);
		font-size: 1.05rem;
		font-weight: 700;
		letter-spacing: -0.01em;
		text-transform: none;
		cursor: pointer;
		transition:
			transform 0.14s ease,
			box-shadow 0.14s ease,
			background-color 0.2s ease;
	}
	.bento-theme .bt-pill:not(.chosen) {
		background: var(--paper);
	}
	.bt-pill.chosen {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--ink);
	}
	.bt-pill input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.bt-pill:has(input:focus-visible) {
		outline: 3px solid var(--cobalt);
		outline-offset: 4px;
	}
	.bt-pill-dot {
		display: grid;
		flex: none;
		place-items: center;
		width: 22px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 50%;
		background: var(--paper);
	}
	.bt-pill.chosen .bt-pill-dot::after {
		content: '';
		width: 10px;
		aspect-ratio: 1;
		border-radius: 50%;
		background: var(--ink);
	}
	@media (hover: hover) {
		.bt-pill:not(.chosen):hover {
			transform: translate(2px, 2px);
			box-shadow: 2px 2px 0 var(--ink);
		}
	}
	.bt-submit {
		width: 100%;
		min-height: 64px;
		font-size: 1.3rem;
	}
	.bt-note {
		padding: 12px 16px;
		border: var(--line);
		border-radius: 14px;
		font-weight: 600;
	}
	.bt-wishes {
		display: flex;
		flex-direction: column;
		gap: 12px;
		max-height: 30rem;
		margin: -6px;
		padding: 6px 12px 10px 6px;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-color: var(--ink) transparent;
		scrollbar-width: thin;
	}
	.bt-wish {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 12px;
		padding: 14px;
		border: var(--line);
		border-radius: 16px;
		background: var(--paper);
		box-shadow: 3px 3px 0 var(--ink);
	}
	.bt-avatar {
		display: grid;
		place-items: center;
		width: 42px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 50%;
		font-family: var(--display);
		font-size: 1.2rem;
		font-weight: 800;
		text-transform: uppercase;
	}
	.bt-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px 10px;
		margin-bottom: 4px;
	}
	.bt-wish h3 {
		font-family: var(--display);
		font-size: 1.1rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.bt-status {
		padding: 2px 8px;
		border: 2px solid var(--ink);
		border-radius: 999px;
		font-family: var(--mono);
		font-size: 0.62rem;
		font-weight: 700;
		letter-spacing: 0.05em;
		text-transform: uppercase;
	}
	.bt-wish p {
		color: var(--muted);
		overflow-wrap: anywhere;
		white-space: pre-line;
	}
	.bt-empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 12px;
		min-height: 180px;
		color: var(--pink);
		text-align: center;
	}
	.bt-empty svg {
		width: 54px;
		rotate: -10deg;
	}
	.bt-empty p {
		color: var(--ink);
		font-family: var(--display);
		font-size: 1.3rem;
		font-weight: 700;
	}
	@media (min-width: 960px) {
		.bt-duo {
			grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
		}
		.bt-rsvp-card,
		.bt-wishes-card {
			padding: 28px;
		}
		.bt-locked {
			flex-direction: row;
			align-items: flex-start;
			gap: 26px;
		}
		.bt-locked-icon {
			flex: none;
			width: 108px;
		}
		.bt-locked-icon svg {
			width: 60px;
		}
		.bt-wishes-card {
			min-height: 26rem;
		}
		.bt-wishes {
			position: absolute;
			inset: 22px 16px 22px 22px;
			max-height: none;
			margin: 0;
		}
		.bt-duo .bt-head h2 {
			font-size: clamp(2.2rem, 3.9vw, 3.6rem);
		}
	}

	/* ——— Gifts ——— */
	.bt-gifts {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gap);
	}
	.bt-gift-intro {
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 18px;
		padding: 20px;
		font-family: var(--display);
		font-size: clamp(1.2rem, 3vw, 1.6rem);
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.25;
	}
	.bt-gift-intro svg {
		align-self: flex-end;
		width: 64px;
		fill: var(--paper);
		stroke: var(--ink);
		stroke-width: 3;
		stroke-linejoin: round;
		rotate: 8deg;
	}
	.bt-gift {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding: 20px;
	}
	.bt-gift-top {
		display: flex;
		align-items: center;
		gap: 12px;
	}
	.bt-gift-chip {
		display: grid;
		flex: none;
		place-items: center;
		width: 52px;
		aspect-ratio: 1;
		border: var(--line);
		border-radius: 14px;
	}
	.bt-gift-chip svg {
		width: 30px;
		fill: none;
		stroke: currentColor;
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.bt-gift h3 {
		font-family: var(--display);
		font-size: 1.5rem;
		font-weight: 800;
		letter-spacing: -0.03em;
		line-height: 1.05;
	}
	.bt-gift-number {
		margin-top: 6px;
		font-family: var(--mono);
		font-size: clamp(1.45rem, 6vw, 1.9rem);
		font-weight: 700;
		letter-spacing: 0.04em;
		overflow-wrap: anywhere;
	}
	.bt-gift-owner {
		color: var(--muted);
		font-weight: 600;
	}
	.bt-gift .bt-btn {
		align-self: flex-start;
		margin-top: 8px;
	}
	.bt-copied {
		position: absolute;
		top: -16px;
		right: 16px;
		padding: 8px 14px;
		border: var(--line);
		border-radius: 12px;
		background: var(--pink);
		box-shadow: var(--shadow-sm);
		font-family: var(--display);
		font-size: 1.15rem;
		font-weight: 800;
		rotate: 6deg;
		animation: bt-stamp 0.5s var(--spring) both;
	}
	@media (min-width: 760px) {
		.bt-gifts {
			grid-template-columns: repeat(12, minmax(0, 1fr));
		}
		.bt-gift-intro {
			grid-column: 1 / -1;
			flex-direction: row;
			align-items: center;
			padding: 26px;
		}
		.bt-gift {
			grid-column: span 6;
			padding: 26px;
		}
	}
	@media (min-width: 1000px) {
		.bt-gift-intro,
		.bt-gift {
			grid-column: span 4;
		}
		.bt-gift-intro {
			flex-direction: column;
			align-items: stretch;
		}
		.bt-gifts:has(.bt-gift:nth-of-type(3)) .bt-gift-intro {
			grid-column: 1 / -1;
		}
		.bt-gifts:not(:has(.bt-gift:nth-of-type(2))) > * {
			grid-column: span 6;
		}
	}

	/* ——— Closing ——— */
	.bt-closing {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--gap);
		padding-top: 72px;
	}
	.bt-closing-card {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 18px;
		padding: 24px 20px 26px;
	}
	.bt-closing-card h2 {
		font-family: var(--display);
		font-size: clamp(3rem, 14vw, 7.2rem);
		font-weight: 800;
		letter-spacing: -0.05em;
		line-height: 0.88;
	}
	.bt-closing-card p {
		max-width: 38ch;
		font-size: 1.05rem;
		line-height: 1.55;
	}
	.bt-closing-card .bt-closing-names {
		font-family: var(--display);
		font-size: clamp(1.4rem, 4vw, 2rem);
		font-weight: 800;
		letter-spacing: -0.03em;
	}
	.bt-closing-side {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--gap);
	}
	.bt-closing-side .bt-mini strong {
		font-size: clamp(1.45rem, 6.4vw, 2.8rem);
		overflow-wrap: normal;
		white-space: nowrap;
	}
	.bt-nowrap {
		white-space: nowrap;
	}
	.bt-closing-heart {
		align-items: flex-start;
		justify-content: space-between;
	}
	.bt-closing-heart :global(svg) {
		width: 56px;
		color: var(--paper);
		animation: bt-beat 1.6s ease-in-out infinite;
	}
	.bt-closing-heart span {
		font-family: var(--display);
		font-size: 1.15rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		line-height: 1.15;
	}
	@media (min-width: 760px) {
		.bt-closing {
			padding-top: 112px;
		}
		.bt-closing-card {
			padding: 36px 36px 40px;
		}
	}
	@media (min-width: 1000px) {
		.bt-closing {
			grid-template-columns: minmax(0, 8fr) minmax(0, 4fr);
		}
		.bt-closing-side {
			grid-template-columns: minmax(0, 1fr);
		}
	}

	/* ——— Lightbox ——— */
	.bt-lightbox {
		width: min(94vw, 980px);
		max-width: none;
		max-height: 94dvh;
		margin: auto;
		padding: 0;
		overflow: visible;
		border: 0;
		background: transparent;
	}
	.bt-lightbox::backdrop {
		background: rgb(17 17 17 / 0.78);
	}
	.bt-lightbox[open] .bt-lightbox-card {
		animation: bt-drop 0.6s var(--spring) both;
	}
	.bt-lightbox-card {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 12px;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--cream);
		box-shadow: 8px 8px 0 var(--ink);
	}
	.bt-lightbox-bar,
	.bt-lightbox-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.bt-lightbox-stage {
		display: grid;
		place-items: center;
		overflow: hidden;
		border: var(--line);
		border-radius: 14px;
		background: var(--ink);
	}
	.bt-lightbox-stage img {
		width: 100%;
		max-height: calc(94dvh - 170px);
		object-fit: contain;
	}
	.bt-close {
		min-height: 44px;
		padding: 0.5em 1.1em;
	}
	.bt-lightbox-nav .bt-btn {
		flex: 1;
	}

	/* ——— Music ——— */
	.bt-music {
		position: fixed;
		right: 16px;
		bottom: 16px;
		z-index: 30;
		display: grid;
		place-items: center;
		width: 58px;
		aspect-ratio: 1;
		padding: 0;
		border-radius: 50%;
		background: var(--sun);
		cursor: pointer;
	}
	.bt-music.is-playing {
		background: var(--mint);
	}
	.bt-eq {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 20px;
	}
	.bt-eq i {
		width: 4px;
		height: 30%;
		background: var(--ink);
		border-radius: 2px;
	}
	.is-playing .bt-eq i {
		animation: bt-eq 0.9s ease-in-out infinite alternate;
	}
	.is-playing .bt-eq i:nth-child(2) {
		animation-delay: -0.3s;
	}
	.is-playing .bt-eq i:nth-child(3) {
		animation-delay: -0.6s;
	}
	.is-playing .bt-eq i:nth-child(4) {
		animation-delay: -0.15s;
	}

	/* ═════════ Keyframes ═════════ */
	@keyframes bt-drop {
		from {
			opacity: 0;
			transform: translateY(-70px) rotate(-5deg) scale(0.92);
		}
		22% {
			opacity: 1;
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes bt-fall {
		0% {
			transform: none;
		}
		22% {
			transform: translateY(-16px) rotate(calc(var(--fr) * -0.08)) scale(1.03);
		}
		100% {
			transform: translate(var(--fx), var(--fy)) rotate(var(--fr)) scale(0.9);
		}
	}
	@keyframes bt-cover-out {
		to {
			opacity: 0;
		}
	}
	@keyframes bt-spin {
		to {
			transform: rotate(360deg);
		}
	}
	@keyframes bt-beat {
		0%,
		100% {
			scale: 1;
		}
		12% {
			scale: 1.16;
		}
		24% {
			scale: 0.98;
		}
		36% {
			scale: 1.1;
		}
		50% {
			scale: 1;
		}
	}
	@keyframes bt-pop {
		from {
			opacity: 1;
			transform: translate(0, 0) rotate(0) scale(0.6);
		}
		to {
			opacity: 0;
			transform: translate(var(--x), -110px) rotate(var(--r)) scale(1.2);
		}
	}
	@keyframes bt-marquee {
		to {
			transform: translateX(-50%);
		}
	}
	@keyframes bt-tick {
		from {
			transform: translateY(-18%) scale(1.06);
			opacity: 0.4;
		}
		to {
			transform: none;
			opacity: 1;
		}
	}
	@keyframes bt-stamp {
		from {
			opacity: 0;
			transform: scale(1.8) rotate(-12deg);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes bt-eq {
		from {
			height: 25%;
		}
		to {
			height: 100%;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.bento-theme *,
		.bento-theme *::before,
		.bento-theme *::after {
			animation-duration: 0.01ms !important;
			animation-iteration-count: 1 !important;
			animation-delay: 0s !important;
			scroll-behavior: auto !important;
		}
		.bento-theme [data-reveal] {
			transition: opacity 0.3s ease;
		}
		.bento-theme [data-reveal]:not(.is-in) {
			translate: none;
			rotate: none;
		}
		.bento-theme .bt-tilt:hover {
			transform: none;
		}
	}
</style>
