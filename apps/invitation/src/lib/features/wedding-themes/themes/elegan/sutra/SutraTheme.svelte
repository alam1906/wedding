<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import SutraCover from './SutraCover.svelte';
	import SutraPearlRule from './SutraPearlRule.svelte';
	import SutraPearls from './SutraPearls.svelte';
	import SutraRibbon from './SutraRibbon.svelte';
	import SutraSatin from './SutraSatin.svelte';
	import { capsule, fit, storyPath, strand } from './geometry.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	const portraitPearls = capsule(300, 440, 6, 2.6, 1.4);
	const heroStrand = strand(
		{ x: -6, y: 18 },
		{ x: 60, y: 120 },
		{ x: 170, y: 150 },
		{ x: 300, y: 40 },
		2.6,
		5.6,
		0.8
	);
	const storyRibbon = storyPath(120, 1000, 6);

	let failed = $state<Record<string, boolean>>({});
	const ok = (key: string, url: string | undefined | null) => Boolean(url) && !failed[key];
	const broken = (key: string) => () => (failed = { ...failed, [key]: true });

	const year = $derived(kit.calendar?.monthYear.split(' ').pop() ?? '');

	/** Scroll-linked draw of the story ribbon (rAF-throttled, passive). */
	const drawOnScroll: Attachment<HTMLElement> = (element) => {
		if (kit.reducedMotion) {
			element.style.setProperty('--draw', '1');
			return;
		}
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const progress = (window.innerHeight * 0.78 - rect.top) / Math.max(rect.height, 1);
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

<main class="sutra-theme" class:is-open={kit.opened}>
	{#if kit.coverVisible}
		<SutraCover {kit} photo={wedding.cover_url} />
	{/if}

	{#if kit.opened}
		<div class="sx-content" tabindex="-1" {@attach kit.reveal}>
			<!-- ============================================================ hero -->
			<section class="sx-hero" aria-label="Pembuka">
				<div class="sx-wrap sx-hero-grid">
					<div class="sx-hero-copy">
						<p class="sx-eyebrow sx-hero-eyebrow">
							<span class="sx-line" aria-hidden="true"></span><span
								>The Wedding <span class="sx-hide-sm">Celebration </span>{year
									? `· ${year}`
									: ''}</span
							>
						</p>
						<h2 class="sx-hero-names">
							<span class="sx-fit" style={fit(kit.groom)}>{kit.groom}</span>
							<span class="sx-hero-amp">&amp;</span>
							<span class="sx-fit" style={fit(kit.bride)}>{kit.bride}</span>
						</h2>
						<p class="sx-hero-date">{kit.eventDate.date}</p>
						<p class="sx-hero-note">
							Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menjadi saksi
							bersatunya dua hati dalam ikatan suci pernikahan.
						</p>
					</div>
					<figure class="sx-hero-figure">
						<div class="sx-hero-panel" aria-hidden="true"><SutraSatin still /></div>
						<div class="sx-hero-mat">
							{#if ok('cover', wedding.cover_url)}
								<img
									src={wedding.cover_url}
									alt={kit.couple}
									width="1200"
									height="800"
									onerror={broken('cover')}
								/>
							{:else}
								<div class="sx-hero-fallback">
									<span>{kit.groom.charAt(0)}</span><i>&amp;</i><span>{kit.bride.charAt(0)}</span>
								</div>
							{/if}
						</div>
						<svg class="sx-hero-strand" viewBox="0 0 300 170" aria-hidden="true">
							<SutraPearls beads={heroStrand} shimmer />
						</svg>
					</figure>
				</div>
				{#if wedding.quote}
					<blockquote class="sx-wrap sx-quote" data-reveal>
						<span class="sx-quote-mark" aria-hidden="true"><SutraPearlRule /></span>
						<p>{wedding.quote}</p>
					</blockquote>
				{/if}
			</section>

			<SutraRibbon seed={3} />

			<!-- ============================================================ couple -->
			<section class="sx-section sx-couple" aria-labelledby="{uid}-couple">
				<header class="sx-wrap sx-head" data-reveal>
					<p class="sx-eyebrow"><span class="sx-num">01</span>The Couple</p>
					<h2 id="{uid}-couple">Mempelai</h2>
				</header>
				<div class="sx-wrap sx-couple-grid">
					{#each kit.people as person, index (person.key)}
						<article class="sx-person sx-person-{person.key}" aria-label={person.role} data-reveal>
							<div class="sx-portrait">
								<div class="sx-portrait-clip">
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
										<span class="sx-initial">{person.name.charAt(0)}</span>
									{/if}
								</div>
								<svg class="sx-portrait-pearls" viewBox="0 0 300 440" aria-hidden="true">
									<SutraPearls beads={portraitPearls} shadow={false} />
								</svg>
							</div>
							<p class="sx-role">{person.role}</p>
							<h3 class="sx-person-name" style={fit(person.name)}>{person.name}</h3>
							{#if person.parents}
								<p class="sx-parents">
									<span>{person.relationship}</span><br />{person.parents}
								</p>
							{/if}
						</article>
						{#if index === 0}
							<p class="sx-couple-amp" aria-hidden="true">&amp;</p>
						{/if}
					{/each}
				</div>
			</section>

			<SutraRibbon seed={8} flip />

			<!-- ============================================================ events -->
			<section class="sx-section sx-events" aria-labelledby="{uid}-events">
				<header class="sx-wrap sx-head" data-reveal>
					<p class="sx-eyebrow"><span class="sx-num">02</span>Save the Date</p>
					<h2 id="{uid}-events">Waktu &amp; Tempat</h2>
				</header>
				{#if kit.targetDate}
					<div
						class="sx-wrap sx-count"
						role="timer"
						aria-label="Hitung mundur hari bahagia"
						data-reveal
					>
						{#each kit.countdownItems as item, index (item.label)}
							{#if index > 0}<span class="sx-count-pearl" aria-hidden="true"></span>{/if}
							<div class="sx-count-cell">
								<strong>{pad(item.value)}</strong><span>{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				<div class="sx-wrap sx-event-grid">
					{#each kit.events as event, index (event.key)}
						<article class="sx-event" class:sx-event-plum={index === 1} data-reveal>
							<div class="sx-event-satin" aria-hidden="true"></div>
							<p class="sx-event-kicker">{index === 0 ? 'The Vows' : 'The Celebration'}</p>
							<h3>{event.label}</h3>
							{#if event.calendar}
								<p class="sx-event-day">
									<span>{event.calendar.weekday}</span>
									<strong>{event.calendar.day}</strong>
									<span>{event.calendar.monthYear}</span>
								</p>
							{/if}
							<p class="sx-event-date">{event.date.date}</p>
							<p class="sx-event-time">Pukul {event.date.time}</p>
							{#if event.address}<p class="sx-event-address">{event.address}</p>{/if}
							{#if event.maps}
								<a
									class="sx-btn sx-btn-ghost"
									href={event.maps}
									target="_blank"
									rel="noopener noreferrer">Buka Google Maps</a
								>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			{#if wedding.stories.length}
				<SutraRibbon seed={13} />
				<!-- ============================================================ story -->
				<section class="sx-section sx-story" aria-labelledby="{uid}-story">
					<header class="sx-wrap sx-head" data-reveal>
						<p class="sx-eyebrow"><span class="sx-num">03</span>Our Story</p>
						<h2 id="{uid}-story">Kisah Kami</h2>
					</header>
					<div class="sx-wrap sx-story-flow" {@attach drawOnScroll}>
						<svg
							class="sx-story-ribbon"
							viewBox="0 0 120 1000"
							preserveAspectRatio="none"
							aria-hidden="true"
						>
							<defs>
								<linearGradient id="{uid}-silk" x1="0" y1="0" x2="1" y2="0">
									<stop offset="0" stop-color="#b996a4" />
									<stop offset="0.45" stop-color="#e9d8da" />
									<stop offset="1" stop-color="#8f6b7c" />
								</linearGradient>
							</defs>
							<path
								class="sx-ribbon-body"
								d={storyRibbon}
								stroke="url(#{uid}-silk)"
								vector-effect="non-scaling-stroke"
							/>
							<path class="sx-ribbon-gloss" d={storyRibbon} vector-effect="non-scaling-stroke" />
						</svg>
						<ol class="sx-story-list">
							{#each wedding.stories as story, index (story.id)}
								<li class="sx-story-item" class:sx-story-flip={index % 2 === 1} data-reveal>
									<span class="sx-story-knot" aria-hidden="true"></span>
									<div class="sx-story-media">
										{#if ok('story-' + story.id, story.image_url)}
											<img
												src={story.image_url}
												alt=""
												loading="lazy"
												decoding="async"
												width="640"
												height="480"
												onerror={broken('story-' + story.id)}
											/>
										{:else}
											<span class="sx-story-numeral" aria-hidden="true">{pad(index + 1)}</span>
										{/if}
									</div>
									<div class="sx-story-text">
										{#if story.date}<p class="sx-story-date">{formatStoryDate(story.date)}</p>{/if}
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
				<SutraRibbon seed={21} flip />
				<!-- ============================================================ gallery -->
				<section class="sx-section sx-gallery" aria-labelledby="{uid}-gallery">
					<header class="sx-wrap sx-head" data-reveal>
						<p class="sx-eyebrow"><span class="sx-num">04</span>Gallery</p>
						<h2 id="{uid}-gallery">Galeri</h2>
					</header>
					<div class="sx-wrap sx-gallery-grid" class:sx-gallery-few={wedding.gallery.length < 4}>
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="sx-shot"
								data-reveal
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<span class="sx-shot-inner">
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
						{/each}
					</div>
				</section>
			{/if}

			<SutraRibbon seed={34} />

			<!-- ============================================================ rsvp + wishes -->
			<div class="sx-wrap sx-duo">
				<section class="sx-section sx-rsvp" aria-labelledby="{uid}-rsvp">
					<header class="sx-head" data-reveal>
						<p class="sx-eyebrow"><span class="sx-num">05</span>R.S.V.P.</p>
						<h2 id="{uid}-rsvp">Konfirmasi Kehadiran</h2>
					</header>
					<div class="sx-card sx-rsvp-card" data-reveal>
						{#if rsvp.loading}
							<p class="sx-state" role="status">
								<span class="sx-state-pearl" aria-hidden="true"></span>Memuat data tamu...
							</p>
						{:else if !rsvp.token}
							<div class="sx-state sx-state-invite">
								<span class="sx-state-pearl" aria-hidden="true"></span>
								<p class="sx-state-title">Undangan Pribadi</p>
								<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
								<p class="sx-state-hint">
									Tautan tersebut dikirimkan langsung oleh kedua mempelai kepada setiap tamu.
								</p>
							</div>
						{:else if !rsvp.guest}
							<div class="sx-state">
								<p role="alert">{rsvp.errorMessage}</p>
								<button type="button" class="sx-btn" onclick={rsvp.loadGuest}>Coba lagi</button>
							</div>
						{:else}
							<form class="sx-form" onsubmit={rsvp.submit}>
								<div class="sx-field">
									<label for="{uid}-guest-name">Nama tamu</label>
									<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="sx-choice" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class:chosen={rsvp.attendance === 'attending'}
										><input
											type="radio"
											name="{uid}-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/><span class="sx-radio-pearl" aria-hidden="true"></span>Ya, saya hadir</label
									>
									<label class:chosen={rsvp.attendance === 'not_attending'}
										><input
											type="radio"
											name="{uid}-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/><span class="sx-radio-pearl" aria-hidden="true"></span>Maaf, tidak bisa hadir</label
									>
								</fieldset>
								<div class="sx-field">
									<div class="sx-field-row">
										<label for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="sx-counter">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button class="sx-btn sx-btn-solid" type="submit" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="sx-msg sx-msg-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="sx-msg" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="sx-section sx-wishes" aria-labelledby="{uid}-wishes">
					<header class="sx-head" data-reveal>
						<p class="sx-eyebrow"><span class="sx-num">06</span>Well Wishes</p>
						<h2 id="{uid}-wishes">Ucapan &amp; Doa</h2>
					</header>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="sx-wish-list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						data-reveal
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="sx-wish">
								<div class="sx-wish-head">
									<h3>{wish.name}</h3>
									<span class="sx-chip" class:sx-chip-yes={wish.rsvp_status === 'attending'}
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</div>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="sx-msg" role="status">Memuat ucapan...</p>{/if}
						{#if rsvp.messagesError}<p class="sx-msg sx-msg-error" role="alert">
								{rsvp.messagesError}
							</p>
							<button type="button" class="sx-btn" onclick={rsvp.retryMessages}>Coba lagi</button>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="sx-msg">
								Belum ada ucapan.
							</p>{/if}
					</div>
				</section>
			</div>

			{#if kit.showGifts}
				<SutraRibbon seed={55} flip />
				<!-- ============================================================ gifts -->
				<section class="sx-section sx-gifts" aria-labelledby="{uid}-gift">
					<header class="sx-wrap sx-head" data-reveal>
						<p class="sx-eyebrow"><span class="sx-num">07</span>Wedding Gift</p>
						<h2 id="{uid}-gift">Tanda Kasih</h2>
					</header>
					<p class="sx-wrap sx-gift-intro" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="sx-wrap sx-gift-grid">
						{#each kit.gifts as gift, index (index)}
							<article class="sx-gift" data-reveal>
								<div class="sx-gift-sheen" aria-hidden="true"></div>
								<span class="sx-gift-pearl" aria-hidden="true"></span>
								<h3>{gift.provider || gift.name}</h3>
								<p class="sx-gift-number">{gift.number}</p>
								<p class="sx-gift-owner">{gift.owner || gift.name}</p>
								<button type="button" class="sx-btn" onclick={() => kit.copyAccount(gift.number)}
									>Salin nomor rekening</button
								>
							</article>
						{/each}
					</div>
					<p class="sx-wrap sx-copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ============================================================ closing -->
			<footer class="sx-closing" aria-labelledby="{uid}-closing" data-reveal>
				<div class="sx-closing-satin" aria-hidden="true"><SutraSatin variant="closing" /></div>
				<div class="sx-closing-inner">
					<SutraPearlRule size="lg" />
					<h2 id="{uid}-closing">Terima Kasih</h2>
					<p class="sx-closing-text">
						Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
						hadir dan memberikan doa restu.
					</p>
					<p class="sx-closing-sign">Kami yang berbahagia,</p>
					<p class="sx-closing-names">
						<span class="sx-fit" style={fit(kit.groom)}>{kit.groom}</span>
						<i>&amp;</i>
						<span class="sx-fit" style={fit(kit.bride)}>{kit.bride}</span>
					</p>
					<p class="sx-closing-date">{kit.eventDate.date}</p>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="sx-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="sx-lb-bar">
				<p class="sx-lb-count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" class="sx-lb-btn" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<div class="sx-lb-stage">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			{#if wedding.gallery.length > 1}
				<div class="sx-lb-nav">
					<button type="button" class="sx-lb-btn" onclick={kit.previousPhoto}>Sebelumnya</button>
					<button type="button" class="sx-lb-btn" onclick={kit.nextPhoto}>Berikutnya</button>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="sx-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M9 17.5V6.5l9-2v11" /><circle cx="7" cy="17.5" r="2.2" /><circle
						cx="16"
						cy="15.5"
						r="2.2"
					/></svg
				></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Sutra Bodoni';
		src: url('/fonts/elegan/sutra-bodoni-moda.woff2') format('woff2');
		font-weight: 400 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Sutra Bodoni';
		src: url('/fonts/elegan/sutra-bodoni-moda-italic.woff2') format('woff2');
		font-weight: 400 700;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Sutra Jost';
		src: url('/fonts/elegan/sutra-jost.woff2') format('woff2');
		font-weight: 300 500;
		font-style: normal;
		font-display: swap;
	}

	.sutra-theme {
		--bg: #f4eeec;
		--surface: #fffdfb;
		--ink: #3d2b33;
		--muted: #6b5560;
		--plum: #7e5a6b;
		--plum-deep: #5c3f4d;
		--rose: #d9c7c2;
		--pearl: #f8f1ee;
		--silver: #b9b0b6;
		--hair: rgb(126 90 107 / 0.22);
		--serif: 'Sutra Bodoni', 'Bodoni Moda', Didot, 'Bodoni 72', serif;
		--sans: 'Sutra Jost', 'Jost', 'Helvetica Neue', system-ui, sans-serif;
		--ease-silk: cubic-bezier(0.65, 0, 0.25, 1);
		--ease-out: cubic-bezier(0.2, 0.7, 0.2, 1);
		--gutter: clamp(1.25rem, 5.5vw, 4.5rem);
		position: relative;
		min-height: 100svh;
		background: var(--bg);
		color: var(--ink);
		font-family: var(--sans);
		font-weight: 300;
		font-size: 1rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
	}
	.sutra-theme :global(*),
	.sutra-theme :global(*::before),
	.sutra-theme :global(*::after) {
		box-sizing: border-box;
	}
	.sutra-theme :global(:focus-visible) {
		outline: 2px solid var(--plum);
		outline-offset: 3px;
	}
	.sx-content {
		position: relative;
		background:
			radial-gradient(60rem 40rem at 100% 0%, rgb(255 253 251 / 0.8), transparent 70%), var(--bg);
	}
	.sx-content:focus {
		outline: none;
	}
	.sx-wrap {
		width: min(100% - 2 * var(--gutter), 1240px);
		margin-inline: auto;
	}
	.sx-section {
		position: relative;
		padding-block: clamp(1rem, 3vw, 2.5rem);
	}

	/* -------------------------------------------------------------------------- reveal */
	.sutra-theme :global([data-reveal]) {
		transition:
			opacity 1.3s var(--ease-out),
			transform 1.3s var(--ease-out);
	}
	.sutra-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translate3d(0, 28px, 0);
	}

	/* -------------------------------------------------------------------------- type */
	.sx-eyebrow {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		margin: 0 0 0.9rem;
		font-family: var(--sans);
		font-weight: 400;
		font-size: 0.7rem;
		letter-spacing: 0.38em;
		text-transform: uppercase;
		color: var(--plum);
	}
	.sx-num {
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.05rem;
		letter-spacing: 0;
		color: var(--ink);
		padding-right: 0.9rem;
		border-right: 1px solid var(--hair);
		line-height: 1;
	}
	.sx-line {
		width: 2.5rem;
		height: 1px;
		background: currentColor;
		opacity: 0.6;
	}
	.sx-head {
		margin-bottom: clamp(2rem, 5vw, 3.5rem);
	}
	.sx-head h2 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(2.6rem, 9.5vw, 5.6rem);
		line-height: 1;
		letter-spacing: -0.02em;
		color: var(--ink);
		text-wrap: balance;
	}
	.sx-fit {
		display: block;
		font-size: min(calc(var(--max) * var(--k)), calc(100cqi / (var(--w) * 0.6)));
		overflow-wrap: anywhere;
		text-wrap: balance;
	}

	/* -------------------------------------------------------------------------- hero */
	.sx-hero {
		position: relative;
		padding: clamp(3.5rem, 9vw, 6rem) 0 clamp(1rem, 3vw, 2rem);
	}
	.sx-hero-grid {
		display: grid;
		gap: clamp(2.5rem, 6vw, 5rem);
		align-items: center;
	}
	.sx-hero-copy {
		container-type: inline-size;
		animation: sx-hero-in 1.5s var(--ease-out) both;
	}
	.sx-hero-names {
		--max: clamp(3.6rem, 17vw, 8.6rem);
		margin: 0;
		font-family: var(--serif);
		font-weight: 400;
		line-height: 0.95;
		letter-spacing: -0.025em;
		color: var(--ink);
	}
	.sx-hero-amp {
		display: block;
		font-style: italic;
		font-size: clamp(2.2rem, 9vw, 4.5rem);
		line-height: 1;
		color: var(--plum);
		padding-left: 0.9em;
		margin: 0.02em 0 0.04em;
	}
	.sx-hero-date {
		margin: 1.6rem 0 0;
		font-weight: 500;
		font-size: 0.74rem;
		letter-spacing: 0.36em;
		text-transform: uppercase;
	}
	.sx-hero-note {
		margin: 1.2rem 0 0;
		max-width: 30rem;
		font-size: 0.98rem;
		color: var(--muted);
	}
	.sx-hero-figure {
		position: relative;
		margin: 0;
		padding: clamp(1.25rem, 4vw, 2.5rem);
		animation: sx-hero-in 1.6s 0.15s var(--ease-out) both;
	}
	/* A swatch of the cover's satin behind the portrait, offset like a folded length of fabric. */
	.sx-hero-panel {
		position: absolute;
		inset: 12% 0 0 18%;
		border-radius: 36px;
		overflow: hidden;
		box-shadow: 0 40px 80px -50px rgb(61 43 51 / 0.6);
	}
	.sx-hero-panel :global(.ss-satin) {
		inset: -60% -40% -20% -60%;
	}
	.sx-hero-panel::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(160deg, rgb(255 250 248 / 0.35), rgb(255 250 248 / 0.05));
	}
	.sx-hero-mat {
		position: relative;
		aspect-ratio: 4 / 5;
		width: min(100%, 30rem);
		margin-inline: auto;
		padding: 10px;
		border-radius: 30px;
		background: linear-gradient(150deg, #fffdfb, #eadcda 45%, #fbf6f4 60%, #d7c3c5);
		box-shadow:
			0 30px 60px -30px rgb(61 43 51 / 0.55),
			inset 0 1px 0 rgb(255 255 255 / 0.9);
	}
	.sx-hero-mat img,
	.sx-hero-fallback {
		width: 100%;
		height: 100%;
		border-radius: 22px;
		object-fit: cover;
		display: block;
	}
	.sx-hero-fallback {
		display: grid;
		grid-auto-flow: column;
		place-content: center;
		align-items: center;
		font-family: var(--serif);
		font-size: clamp(4rem, 18vw, 8rem);
		color: var(--plum-deep);
		background:
			radial-gradient(circle at 30% 25%, #fffdfb, transparent 60%),
			linear-gradient(160deg, #efe2e0, #d9c3c7);
	}
	.sx-hero-fallback i {
		font-size: 0.45em;
		color: var(--plum);
		margin: 0 0.1em;
	}
	.sx-hero-strand {
		position: absolute;
		left: 0;
		top: 2%;
		width: min(70%, 22rem);
		overflow: visible;
		pointer-events: none;
		filter: drop-shadow(0 4px 4px rgb(61 43 51 / 0.12));
	}
	@keyframes sx-hero-in {
		from {
			opacity: 0;
			transform: translate3d(0, 30px, 0);
		}
	}
	.sx-quote {
		position: relative;
		margin-block: clamp(3.5rem, 9vw, 7rem) 0;
		padding: 0;
		text-align: center;
	}
	.sx-quote-mark {
		display: flex;
		justify-content: center;
		margin-bottom: 1.6rem;
	}
	.sx-hide-sm {
		display: none;
	}
	@media (min-width: 480px) and (max-width: 767px), (min-width: 1024px) {
		.sx-hide-sm {
			display: inline;
		}
	}
	.sx-quote p {
		max-width: 46rem;
		margin: 0 auto;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(1.15rem, 3.4vw, 1.6rem);
		line-height: 1.6;
		color: var(--ink);
		text-wrap: pretty;
	}

	/* -------------------------------------------------------------------------- couple */
	.sx-couple-grid {
		display: grid;
		gap: 1rem;
		justify-items: center;
	}
	.sx-person {
		display: grid;
		justify-items: center;
		text-align: center;
		width: min(100%, 22rem);
		container-type: inline-size;
	}
	.sx-portrait {
		position: relative;
		width: min(78%, 17rem);
		aspect-ratio: 300 / 440;
		margin-bottom: 1.6rem;
	}
	.sx-portrait-clip {
		position: absolute;
		inset: 4.2% 6.2%;
		border-radius: 999px;
		overflow: hidden;
		background: linear-gradient(165deg, #f7eeec, #dcc8cb);
		box-shadow:
			0 30px 50px -30px rgb(61 43 51 / 0.6),
			inset 0 0 0 1px rgb(255 255 255 / 0.5);
	}
	.sx-portrait-clip img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: transform 1.6s var(--ease-out);
	}
	.sx-person:hover .sx-portrait-clip img {
		transform: scale(1.04);
	}
	.sx-initial {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(5rem, 22vw, 8rem);
		color: var(--plum);
	}
	.sx-portrait-pearls {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.sx-role {
		margin: 0 0 0.5rem;
		font-size: 0.68rem;
		font-weight: 400;
		letter-spacing: 0.38em;
		text-transform: uppercase;
		color: var(--plum);
	}
	.sx-person-name {
		--max: clamp(2.4rem, 10vw, 3.6rem);
		margin: 0;
		width: 100%;
		font-family: var(--serif);
		font-weight: 400;
		font-size: min(calc(var(--max) * var(--k)), calc(100cqi / (var(--w) * 0.6)));
		line-height: 1.05;
		letter-spacing: -0.015em;
		overflow-wrap: anywhere;
		text-wrap: balance;
	}
	.sx-parents {
		margin: 0.9rem 0 0;
		font-size: 0.95rem;
		color: var(--muted);
		line-height: 1.6;
	}
	.sx-parents span {
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.05rem;
		color: var(--ink);
	}
	.sx-couple-amp {
		margin: 0;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(4rem, 16vw, 8rem);
		line-height: 1;
		color: var(--rose);
	}

	/* -------------------------------------------------------------------------- events */
	.sx-count {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 0.25rem;
		margin-bottom: clamp(2.5rem, 7vw, 5rem);
		padding-block: clamp(1.25rem, 3vw, 2rem);
		border-block: 1px solid var(--hair);
	}
	.sx-count-cell {
		display: grid;
		justify-items: center;
		flex: 1;
		min-width: 0;
	}
	.sx-count-cell strong {
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(2.5rem, 11.5vw, 8rem);
		line-height: 1;
		letter-spacing: -0.03em;
		font-variant-numeric: lining-nums tabular-nums;
		color: var(--ink);
	}
	.sx-count-cell span {
		margin-top: 0.6rem;
		font-size: 0.62rem;
		letter-spacing: 0.34em;
		margin-right: -0.34em;
		text-transform: uppercase;
		color: var(--plum);
	}
	.sx-count-pearl {
		flex: none;
		width: 8px;
		height: 8px;
		margin-top: clamp(1.1rem, 5vw, 3.6rem);
		border-radius: 50%;
		background: radial-gradient(circle at 34% 30%, #fff 0 14%, #efe4e3 45%, #b8a2ab 92%);
		box-shadow: 0 2px 3px rgb(61 43 51 / 0.2);
	}
	.sx-event-grid {
		display: grid;
		gap: clamp(1.25rem, 3vw, 2rem);
	}
	.sx-event {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		text-align: center;
		padding: clamp(2.25rem, 6vw, 3.5rem) clamp(1.5rem, 5vw, 3rem);
		border-radius: 28px;
		overflow: hidden;
		isolation: isolate;
		color: var(--ink);
		background: var(--surface);
		box-shadow:
			0 40px 70px -45px rgb(61 43 51 / 0.55),
			inset 0 0 0 1px rgb(255 255 255 / 0.9);
	}
	/* Satin texture: diagonal sheen bands, like light on a swatch of charmeuse. */
	.sx-event-satin {
		position: absolute;
		inset: 0;
		z-index: -1;
		background:
			linear-gradient(118deg, transparent 18%, rgb(255 255 255 / 0.9) 30%, transparent 42%),
			linear-gradient(118deg, transparent 52%, rgb(255 255 255 / 0.6) 62%, transparent 74%),
			linear-gradient(
				118deg,
				#f3e7e5 0%,
				#e2d0cf 24%,
				#f6eeec 36%,
				#dcc8c9 58%,
				#f1e6e4 70%,
				#e5d4d3 100%
			);
	}
	.sx-event-satin::after {
		content: '';
		position: absolute;
		inset: 12px;
		border-radius: 20px;
		border: 1px solid rgb(255 255 255 / 0.75);
	}
	.sx-event-plum {
		color: #fff8f6;
		box-shadow:
			0 40px 70px -40px rgb(61 43 51 / 0.75),
			inset 0 0 0 1px rgb(255 255 255 / 0.15);
	}
	.sx-event-plum .sx-event-satin {
		background:
			linear-gradient(118deg, transparent 16%, rgb(255 230 238 / 0.26) 30%, transparent 44%),
			linear-gradient(118deg, transparent 54%, rgb(255 230 238 / 0.18) 64%, transparent 76%),
			linear-gradient(
				118deg,
				#6a4859 0%,
				#4f3442 26%,
				#7e5a6b 40%,
				#4d3240 62%,
				#6e4c5d 78%,
				#563a48 100%
			);
	}
	.sx-event-plum .sx-event-satin::after {
		border-color: rgb(255 240 244 / 0.28);
	}
	.sx-event-kicker {
		margin: 0;
		font-size: 0.66rem;
		letter-spacing: 0.4em;
		margin-right: -0.4em;
		text-transform: uppercase;
		font-weight: 400;
		color: var(--plum);
	}
	.sx-event h3 {
		margin: 0.35rem 0 0;
		font-family: var(--serif);
		font-style: italic;
		font-weight: 400;
		font-size: clamp(2rem, 7vw, 2.8rem);
		line-height: 1.1;
	}
	.sx-event-day {
		display: grid;
		justify-items: center;
		margin: 1.4rem 0 0;
		line-height: 1;
	}
	.sx-event-day strong {
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(4.5rem, 18vw, 7rem);
		line-height: 0.95;
		letter-spacing: -0.04em;
	}
	.sx-event-day span {
		font-size: 0.68rem;
		letter-spacing: 0.36em;
		margin-right: -0.36em;
		text-transform: uppercase;
		font-weight: 500;
	}
	.sx-event-day span:first-child {
		margin-bottom: 0.7rem;
	}
	.sx-event-day span:last-child {
		margin-top: 0.75rem;
	}
	.sx-event-date {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.sx-event-time {
		margin: 1.4rem 0 0;
		padding-top: 1.1rem;
		border-top: 1px solid currentColor;
		border-top-color: color-mix(in srgb, currentColor 25%, transparent);
		font-family: var(--serif);
		font-size: 1.2rem;
	}
	.sx-event-address {
		margin: 0.5rem 0 0;
		max-width: 22rem;
		font-size: 0.95rem;
		line-height: 1.6;
		opacity: 0.88;
	}
	.sx-event-plum .sx-event-kicker {
		color: #ecd6de;
	}
	.sx-event .sx-btn {
		margin-top: 1.6rem;
	}
	.sx-event-plum .sx-btn-ghost {
		color: #fff8f6;
		border-color: rgb(255 240 244 / 0.55);
	}
	.sx-event-plum .sx-btn-ghost:hover {
		background: rgb(255 240 244 / 0.12);
	}

	/* -------------------------------------------------------------------------- buttons */
	.sx-btn {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 48px;
		padding: 0 1.6rem;
		border-radius: 999px;
		border: 1px solid rgb(126 90 107 / 0.45);
		background: transparent;
		color: var(--plum-deep);
		font-family: var(--sans);
		font-weight: 500;
		font-size: 0.68rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		text-decoration: none;
		text-align: center;
		cursor: pointer;
		transition:
			background-color 0.4s ease,
			color 0.4s ease,
			border-color 0.4s ease,
			transform 0.4s var(--ease-out);
	}
	.sx-btn:hover {
		background: rgb(126 90 107 / 0.08);
		border-color: var(--plum);
	}
	.sx-btn-solid {
		border: 0;
		color: #fffaf8;
		background:
			linear-gradient(172deg, rgb(255 255 255 / 0.24), transparent 50%),
			linear-gradient(100deg, #6a4859, #8c6879 42%, #6d4b5c 70%, #7e5a6b);
		box-shadow: 0 14px 28px -14px rgb(61 43 51 / 0.6);
	}
	.sx-btn-solid:hover {
		background:
			linear-gradient(172deg, rgb(255 255 255 / 0.3), transparent 50%),
			linear-gradient(100deg, #6a4859, #8c6879 42%, #6d4b5c 70%, #7e5a6b);
		transform: translateY(-1px);
	}
	.sx-btn:disabled {
		opacity: 0.6;
		cursor: default;
		transform: none;
	}

	/* -------------------------------------------------------------------------- story */
	.sx-story-flow {
		position: relative;
		--draw: 0;
	}
	.sx-story-ribbon {
		position: absolute;
		top: 0;
		bottom: 0;
		left: 0;
		width: 36px;
		height: 100%;
		overflow: visible;
		clip-path: inset(0 -20px calc((1 - var(--draw)) * 100%) -20px);
	}
	.sx-ribbon-body {
		fill: none;
		stroke-width: 9;
		stroke-linecap: round;
	}
	.sx-ribbon-gloss {
		fill: none;
		stroke: #fff;
		stroke-opacity: 0.7;
		stroke-width: 1.2;
		transform: translateX(-1.5px);
	}
	.sx-story-list {
		list-style: none;
		margin: 0;
		padding: 0;
		display: grid;
		gap: clamp(3rem, 8vw, 6rem);
	}
	.sx-story-item {
		position: relative;
		display: grid;
		gap: 1.25rem;
		padding-left: 3.25rem;
	}
	.sx-story-knot {
		position: absolute;
		left: 18px;
		top: 0.4rem;
		width: 22px;
		height: 22px;
		margin-left: -11px;
		border-radius: 50%;
		background: radial-gradient(
			circle at 34% 30%,
			#fff 0 12%,
			#fbf4f2 22%,
			#e6d6d6 58%,
			#b79fa8 88%,
			#977f8b
		);
		box-shadow:
			0 4px 8px rgb(61 43 51 / 0.25),
			0 0 0 5px var(--bg);
	}
	.sx-story-media {
		position: relative;
		aspect-ratio: 4 / 3;
		padding: 8px;
		border-radius: 24px;
		background: linear-gradient(150deg, #fffdfb, #eadcda 45%, #fbf6f4 60%, #d7c3c5);
		box-shadow: 0 30px 50px -34px rgb(61 43 51 / 0.6);
	}
	.sx-story-media img,
	.sx-story-numeral {
		width: 100%;
		height: 100%;
		border-radius: 17px;
		object-fit: cover;
		display: block;
	}
	.sx-story-numeral {
		display: grid;
		place-items: center;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(4rem, 14vw, 7rem);
		color: var(--plum);
		background: linear-gradient(150deg, #f3e8e6, #dfccce);
	}
	.sx-story-date {
		margin: 0 0 0.5rem;
		font-size: 0.68rem;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--plum);
		font-weight: 400;
	}
	.sx-story-text h3 {
		margin: 0 0 0.6rem;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.8rem, 6vw, 2.6rem);
		line-height: 1.1;
		letter-spacing: -0.01em;
	}
	.sx-story-text p:last-child {
		margin: 0;
		color: var(--muted);
		max-width: 30rem;
	}

	/* -------------------------------------------------------------------------- gallery */
	.sx-gallery-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-flow: dense;
		gap: clamp(0.75rem, 2vw, 1.25rem);
	}
	.sx-shot {
		position: relative;
		display: block;
		aspect-ratio: 3 / 4;
		padding: 6px;
		border: 0;
		border-radius: 22px;
		cursor: zoom-in;
		background: linear-gradient(150deg, #fffdfb, #eadcda 45%, #fbf6f4 60%, #d7c3c5);
		box-shadow: 0 24px 40px -30px rgb(61 43 51 / 0.6);
		transition: box-shadow 0.8s var(--ease-out);
	}
	.sx-shot:nth-child(3n + 1) {
		grid-column: span 2;
		aspect-ratio: 4 / 3;
	}
	.sx-shot-inner {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: 16px;
		overflow: hidden;
	}
	.sx-shot img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
		transition: transform 1.6s var(--ease-out);
	}
	.sx-shot:hover img,
	.sx-shot:focus-visible img {
		transform: scale(1.06);
	}
	.sx-shot:hover {
		box-shadow: 0 34px 50px -30px rgb(61 43 51 / 0.7);
	}

	/* -------------------------------------------------------------------------- rsvp + wishes */
	.sx-duo {
		display: grid;
		gap: clamp(3rem, 7vw, 4rem);
	}
	.sx-duo .sx-head h2 {
		font-size: clamp(2.3rem, 8vw, 3.8rem);
	}
	.sx-card {
		position: relative;
		padding: clamp(1.5rem, 5vw, 2.5rem);
		border-radius: 28px;
		background:
			linear-gradient(var(--surface), var(--surface)) padding-box,
			linear-gradient(140deg, #fffdfb, #d9c3c7 40%, #fbf6f4 60%, #c9b0b9) border-box;
		border: 1px solid transparent;
		box-shadow: 0 40px 70px -50px rgb(61 43 51 / 0.5);
	}
	.sx-state {
		margin: 0;
		display: grid;
		justify-items: center;
		gap: 0.75rem;
		text-align: center;
		color: var(--muted);
	}
	.sx-state p {
		margin: 0;
	}
	.sx-state-invite {
		padding-block: 1rem;
	}
	.sx-state-title {
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.7rem;
		line-height: 1.2;
		color: var(--ink);
	}
	.sx-state-hint {
		font-size: 0.85rem;
		max-width: 22rem;
		opacity: 0.85;
	}
	.sx-state-pearl {
		width: 34px;
		height: 34px;
		border-radius: 50%;
		background: radial-gradient(
			circle at 34% 30%,
			#fff 0 12%,
			#fbf4f2 22%,
			#e6d6d6 58%,
			#b79fa8 88%,
			#977f8b
		);
		box-shadow: 0 6px 12px rgb(61 43 51 / 0.2);
	}
	.sx-form {
		display: grid;
		gap: 1.4rem;
	}
	.sx-field {
		display: grid;
		gap: 0.45rem;
	}
	.sx-field-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.sx-field label,
	.sx-choice legend {
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--plum);
	}
	.sx-counter {
		font-size: 0.75rem;
		color: var(--muted);
	}
	.sx-field input,
	.sx-field textarea {
		width: 100%;
		min-height: 48px;
		padding: 0.75rem 1rem;
		border: 1px solid rgb(126 90 107 / 0.3);
		border-radius: 14px;
		background: #fbf7f6;
		color: var(--ink);
		font: inherit;
		font-size: 1rem;
		transition:
			border-color 0.3s ease,
			box-shadow 0.3s ease;
	}
	.sx-field input[readonly] {
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.15rem;
		background: transparent;
		border-color: transparent;
		border-bottom-color: var(--hair);
		border-radius: 0;
		padding-inline: 0;
	}
	.sx-field textarea {
		resize: vertical;
		min-height: 7.5rem;
	}
	.sx-field textarea:focus-visible,
	.sx-field input:focus-visible {
		outline: none;
		border-color: var(--plum);
		box-shadow: 0 0 0 3px rgb(126 90 107 / 0.18);
	}
	.sx-choice {
		margin: 0;
		padding: 0;
		border: 0;
		display: grid;
		gap: 0.6rem;
	}
	.sx-choice legend {
		padding: 0;
		margin-bottom: 0.6rem;
	}
	.sx-choice label {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.9rem;
		min-height: 54px;
		padding: 0.5rem 1.1rem;
		border-radius: 999px;
		border: 1px solid rgb(126 90 107 / 0.25);
		cursor: pointer;
		font-size: 1rem;
		transition:
			border-color 0.4s ease,
			background-color 0.4s ease;
	}
	.sx-choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.sx-radio-pearl {
		position: relative;
		flex: none;
		width: 26px;
		height: 26px;
		border-radius: 50%;
		border: 1px solid #c4b5bc;
		background: #fbf7f6;
		transition:
			background 0.4s ease,
			box-shadow 0.4s ease,
			border-color 0.4s ease;
	}
	.sx-radio-pearl::after {
		content: '';
		position: absolute;
		inset: 3px;
		border-radius: 50%;
		background: radial-gradient(
			circle at 34% 30%,
			#fff 0 12%,
			#fbf4f2 22%,
			#e6d6d6 58%,
			#b79fa8 88%,
			#977f8b
		);
		transform: scale(0);
		transition: transform 0.5s cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.sx-choice label.chosen {
		border-color: var(--plum);
		background: rgb(126 90 107 / 0.06);
	}
	.sx-choice label.chosen .sx-radio-pearl {
		border-color: transparent;
		box-shadow: 0 4px 8px rgb(61 43 51 / 0.28);
	}
	.sx-choice label.chosen .sx-radio-pearl::after {
		transform: scale(1.12);
	}
	.sx-choice label:has(input:focus-visible) {
		outline: 2px solid var(--plum);
		outline-offset: 3px;
	}
	.sx-form .sx-btn-solid {
		min-height: 54px;
	}
	.sx-msg {
		margin: 0;
		font-size: 0.92rem;
		color: var(--muted);
	}
	.sx-msg-error {
		color: #8a2f45;
	}
	.sx-wish-list {
		display: grid;
		align-content: start;
		gap: 0.9rem;
		max-height: 30rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding: 0.4rem 0.6rem 0.4rem 0.2rem;
		scrollbar-width: thin;
		scrollbar-color: var(--rose) transparent;
		border-radius: 12px;
	}
	.sx-wish {
		position: relative;
		padding: 1.15rem 1.25rem 1.15rem 2.6rem;
		border-radius: 20px;
		background: rgb(255 253 251 / 0.75);
		box-shadow: inset 0 0 0 1px rgb(126 90 107 / 0.12);
	}
	.sx-wish::before {
		content: '';
		position: absolute;
		left: 1.05rem;
		top: 1.55rem;
		width: 10px;
		height: 10px;
		border-radius: 50%;
		background: radial-gradient(circle at 34% 30%, #fff 0 14%, #efe4e3 45%, #b8a2ab 92%);
		box-shadow: 0 2px 3px rgb(61 43 51 / 0.2);
	}
	.sx-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.3rem 0.75rem;
	}
	.sx-wish h3 {
		margin: 0;
		font-family: var(--serif);
		font-style: italic;
		font-weight: 400;
		font-size: 1.2rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.sx-chip {
		font-size: 0.6rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--muted);
		padding: 0.2rem 0.65rem;
		border-radius: 999px;
		border: 1px solid var(--hair);
		white-space: nowrap;
	}
	.sx-chip-yes {
		color: var(--plum-deep);
		background: rgb(217 199 194 / 0.45);
		border-color: transparent;
	}
	.sx-wish p {
		margin: 0.4rem 0 0;
		font-size: 0.95rem;
		line-height: 1.65;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	/* -------------------------------------------------------------------------- gifts */
	.sx-gift-intro {
		margin-top: -1rem;
		margin-bottom: 2rem;
		padding-right: max(0px, calc(100% - 36rem));
		color: var(--muted);
	}
	.sx-gift-grid {
		display: grid;
		gap: 1.25rem;
	}
	.sx-gift {
		position: relative;
		container-type: inline-size;
		display: grid;
		justify-items: start;
		gap: 0.3rem;
		padding: clamp(1.75rem, 5vw, 2.5rem);
		border-radius: 26px;
		overflow: hidden;
		isolation: isolate;
		background: linear-gradient(
			125deg,
			#fbf8f8 0%,
			#e5dde1 28%,
			#fdfbfb 46%,
			#d9d0d6 70%,
			#f3eff1 100%
		);
		box-shadow:
			0 30px 60px -40px rgb(61 43 51 / 0.6),
			inset 0 0 0 1px rgb(255 255 255 / 0.9);
	}
	.sx-gift-sheen {
		position: absolute;
		inset: -50%;
		z-index: -1;
		background: linear-gradient(
			115deg,
			transparent 40%,
			rgb(255 255 255 / 0.8) 50%,
			transparent 60%
		);
		transform: translateX(-40%);
		transition: transform 1.6s var(--ease-out);
	}
	.sx-gift:hover .sx-gift-sheen {
		transform: translateX(40%);
	}
	.sx-gift-pearl {
		position: absolute;
		right: 1.6rem;
		top: 1.6rem;
		width: 28px;
		height: 28px;
		border-radius: 50%;
		background: radial-gradient(
			circle at 34% 30%,
			#fff 0 12%,
			#fbf4f2 22%,
			#e6d6d6 58%,
			#b79fa8 88%,
			#977f8b
		);
		box-shadow: 0 5px 10px rgb(61 43 51 / 0.22);
	}
	.sx-gift h3 {
		margin: 0;
		padding-right: 3rem;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--plum);
	}
	.sx-gift-number {
		margin: 0.8rem 0 0;
		font-family: var(--serif);
		font-size: clamp(1.3rem, 10cqi, 2.3rem);
		letter-spacing: 0.06em;
		line-height: 1.1;
		font-variant-numeric: lining-nums;
		overflow-wrap: anywhere;
	}
	.sx-gift-owner {
		margin: 0 0 1.2rem;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.05rem;
		color: var(--muted);
	}
	.sx-copy-status {
		min-height: 1.6em;
		margin-top: 1rem;
		text-align: center;
		color: var(--plum-deep);
		font-size: 0.92rem;
	}

	/* -------------------------------------------------------------------------- closing */
	.sx-closing {
		position: relative;
		display: grid;
		place-items: center;
		min-height: min(100svh, 56rem);
		margin-top: clamp(3rem, 8vw, 6rem);
		padding: clamp(5rem, 14vw, 8rem) var(--gutter);
		overflow: hidden;
		isolation: isolate;
		text-align: center;
	}
	.sx-closing-satin {
		position: absolute;
		inset: 0;
		z-index: -1;
	}
	.sx-closing-satin::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(
			60% 48% at 50% 52%,
			rgb(255 253 251 / 0.92),
			rgb(255 253 251 / 0.7) 55%,
			transparent 100%
		);
	}
	.sx-closing-inner {
		display: grid;
		justify-items: center;
		gap: 1rem;
		width: min(100%, 40rem);
		container-type: inline-size;
	}
	.sx-closing h2 {
		margin: 0.5rem 0 0;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(3rem, 12vw, 6.5rem);
		line-height: 1;
		letter-spacing: -0.02em;
	}
	.sx-closing-text {
		margin: 0;
		max-width: 30rem;
		color: var(--ink);
	}
	.sx-closing-sign {
		margin: 1rem 0 0;
		font-family: var(--serif);
		font-style: italic;
		color: var(--muted);
	}
	.sx-closing-names {
		--max: clamp(2.4rem, 9vw, 4.2rem);
		margin: 0;
		font-family: var(--serif);
		line-height: 1;
		width: 100%;
	}
	.sx-closing-names i {
		display: block;
		font-size: 1.6rem;
		color: var(--plum);
		margin: 0.3rem 0;
	}
	.sx-closing-date {
		margin: 0.6rem 0 0;
		font-size: 0.7rem;
		letter-spacing: 0.38em;
		margin-right: -0.38em;
		text-transform: uppercase;
		font-weight: 500;
	}

	/* -------------------------------------------------------------------------- lightbox */
	.sx-lightbox {
		width: min(100vw, 72rem);
		max-width: 100vw;
		height: 100svh;
		max-height: 100svh;
		margin: auto;
		padding: max(0.75rem, env(safe-area-inset-top)) 1rem max(1rem, env(safe-area-inset-bottom));
		border: 0;
		background: transparent;
		color: #fff8f6;
		font-family: var(--sans);
	}
	.sx-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
		gap: 0.75rem;
	}
	.sx-lightbox::backdrop {
		background: radial-gradient(circle at 50% 40%, rgb(74 50 62 / 0.94), rgb(36 22 30 / 0.97));
	}
	.sx-lb-bar,
	.sx-lb-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}
	.sx-lb-nav {
		justify-content: center;
	}
	.sx-lb-count {
		margin: 0;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.1rem;
	}
	.sx-lb-stage {
		display: grid;
		place-items: center;
		min-height: 0;
	}
	.sx-lb-stage img {
		max-width: 100%;
		max-height: 100%;
		object-fit: contain;
		border-radius: 18px;
		box-shadow: 0 30px 80px rgb(0 0 0 / 0.45);
	}
	.sx-lb-btn {
		min-height: 46px;
		min-width: 46px;
		padding: 0 1.3rem;
		border-radius: 999px;
		border: 1px solid rgb(255 240 244 / 0.45);
		background: rgb(255 255 255 / 0.06);
		color: #fff8f6;
		font: inherit;
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.sx-lb-btn:hover {
		background: rgb(255 255 255 / 0.14);
	}
	.sx-lightbox :focus-visible {
		outline-color: #f3dfe6;
	}

	/* -------------------------------------------------------------------------- music */
	.sx-music {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 52px;
		height: 52px;
		border: 0;
		border-radius: 50%;
		cursor: pointer;
		color: var(--plum-deep);
		background: radial-gradient(
			circle at 34% 30%,
			#fff 0 10%,
			#fbf4f2 24%,
			#eadcdc 60%,
			#c3adb5 92%
		);
		box-shadow:
			0 12px 24px -8px rgb(61 43 51 / 0.45),
			inset 0 -3px 6px rgb(61 43 51 / 0.12);
	}
	.sx-music svg {
		width: 20px;
		height: 20px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.4;
	}
	.sx-music svg circle {
		fill: currentColor;
	}
	.sx-music.is-playing {
		animation: sx-spin 9s linear infinite;
	}
	@keyframes sx-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ========================================================================== ≥ 640 */
	@media (min-width: 640px) {
		.sx-gift-grid {
			grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		}
	}

	/* ========================================================================== ≥ 768 tablet */
	@media (min-width: 768px) {
		.sx-hero-grid {
			grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
		}
		.sx-hero-names {
			--max: clamp(4rem, 9vw, 8.6rem);
		}
		.sx-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			gap: 0;
		}
		.sx-couple-amp {
			align-self: center;
			margin-top: -6rem;
		}
		.sx-person-bride {
			margin-top: clamp(4rem, 10vw, 9rem);
		}
		.sx-event-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.sx-story-ribbon {
			left: 50%;
			width: 120px;
			margin-left: -60px;
		}
		.sx-story-item {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: clamp(5rem, 12vw, 10rem);
			align-items: center;
			padding-left: 0;
		}
		.sx-story-knot {
			left: 50%;
			top: 50%;
			margin-top: -11px;
		}
		.sx-story-flip .sx-story-media {
			order: 2;
		}
		.sx-story-flip .sx-story-text {
			text-align: right;
			justify-self: end;
		}
		.sx-story-flip .sx-story-text p:last-child {
			margin-left: auto;
		}
	}

	/* ========================================================================== ≥ 1024 desktop */
	@media (min-width: 1024px) {
		.sx-head {
			display: grid;
			grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
			align-items: end;
			gap: 2rem;
		}
		.sx-head .sx-eyebrow {
			margin: 0 0 1.1rem;
		}
		.sx-hero {
			min-height: 100svh;
			display: grid;
			align-content: center;
			padding-top: 4rem;
		}
		.sx-hero-grid {
			grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
		}
		.sx-hero-mat {
			width: min(100%, 31rem);
			aspect-ratio: auto;
			height: min(74svh, 40rem);
		}
		.sx-person {
			width: min(100%, 27rem);
		}
		.sx-portrait {
			width: min(80%, 21rem);
		}
		.sx-duo {
			grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
			align-items: start;
			gap: clamp(3rem, 6vw, 6rem);
		}
		.sx-duo .sx-head {
			display: block;
		}
		.sx-wish-list {
			max-height: 34rem;
		}
		.sx-gallery-grid {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			grid-auto-rows: clamp(9rem, 12vw, 13rem);
		}
		.sx-shot,
		.sx-shot:nth-child(3n + 1) {
			aspect-ratio: auto;
			grid-column: span 4;
			grid-row: span 2;
		}
		.sx-shot:nth-child(6n + 1) {
			grid-column: span 5;
			grid-row: span 4;
		}
		.sx-shot:nth-child(6n + 2) {
			grid-column: span 7;
		}
		.sx-shot:nth-child(6n + 3) {
			grid-column: span 3;
		}
		.sx-shot:nth-child(6n + 4) {
			grid-column: span 4;
		}
		.sx-shot:nth-child(6n + 5) {
			grid-column: span 7;
		}
		.sx-shot:nth-child(6n) {
			grid-column: span 5;
		}
		.sx-gallery-few .sx-shot,
		.sx-gallery-few .sx-shot:nth-child(n) {
			grid-column: span 6;
			grid-row: span 3;
		}
		.sx-gift-grid {
			grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		}
		.sx-gift {
			max-width: 30rem;
		}
		/* Gifts sit under the heading column, like the body copy of an editorial spread. */
		.sx-gift-grid,
		.sx-gift-intro,
		.sx-copy-status {
			padding-left: calc((min(100vw - 2 * var(--gutter), 1240px) - 2rem) / 3 + 2rem);
		}
		.sx-gift-intro {
			padding-right: 22%;
		}
		.sx-copy-status {
			text-align: left;
		}
	}

	/* -------------------------------------------------------------------------- reduced motion */
	@media (prefers-reduced-motion: reduce) {
		.sutra-theme :global([data-reveal]),
		.sutra-theme :global([data-reveal]:not(.is-in)) {
			transition: none;
			opacity: 1;
			transform: none;
		}
		.sx-hero-copy,
		.sx-hero-figure,
		.sx-music.is-playing {
			animation: none;
		}
		.sx-portrait-clip img,
		.sx-shot img,
		.sx-gift-sheen {
			transition: none;
		}
	}
</style>
