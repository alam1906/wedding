<script lang="ts" module>
	import { milestoneBlossoms, plumBranch, vineSpray } from './painting.js';

	const BRANCH = plumBranch(31);
	const BLOSSOMS = milestoneBlossoms();
	const SPRAYS = [vineSpray(50), vineSpray(53), vineSpray(57)];
</script>

<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import PorselenBand from './PorselenBand.svelte';
	import PorselenInk from './PorselenInk.svelte';
	import PorselenMedallion from './PorselenMedallion.svelte';
	import PorselenPlate from './PorselenPlate.svelte';
	import PorselenSprig from './PorselenSprig.svelte';
	import PorselenTile from './PorselenTile.svelte';
	import { plateNames, pointerParallax } from './motion.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	/** Exit choreography of the cover (plate lifts, vine unfurls). */
	const OPEN_MS = 1200;

	const names = $derived(plateNames(kit.groom, kit.bride));
	const MONTHS = [
		'januari',
		'februari',
		'maret',
		'april',
		'mei',
		'juni',
		'juli',
		'agustus',
		'september',
		'oktober',
		'november',
		'desember'
	];
	const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
	/** The date as a porcelain maker's mark: "12 · XII · 2027" (falls back to the written date). */
	const plateDate = $derived.by(() => {
		const calendar = kit.calendar;
		if (!calendar) return kit.eventDate.date;
		const [month, year] = calendar.monthYear.toLowerCase().split(' ');
		const index = MONTHS.indexOf(month);
		return index < 0 || !year
			? `${calendar.day} ${calendar.monthYear}`
			: `${calendar.day} · ${ROMAN[index]} · ${year}`;
	});
	/** A gently waving painted vine for the story timeline (drawn in a 40 × 1000 box, stretched). */
	const vine = $derived.by(() => {
		const waves = Math.max(2, wedding.stories.length * 2);
		let d = 'M20 0';
		for (let i = 0; i < waves; i++) {
			const y0 = (i / waves) * 1000;
			const y1 = ((i + 1) / waves) * 1000;
			const dx = i % 2 ? -9 : 9;
			d += `C${20 + dx} ${(y0 + (y1 - y0) * 0.3).toFixed(1)} ${20 + dx} ${(y0 + (y1 - y0) * 0.7).toFixed(1)} 20 ${y1.toFixed(1)}`;
		}
		return d;
	});
</script>

{#snippet tileGround(id: string, ink = '#1F3F8C')}
	<svg class="po-ground-art" aria-hidden="true" focusable="false">
		<defs>
			<pattern {id} width="132" height="132" patternUnits="userSpaceOnUse">
				<rect width="132" height="132" fill="none" stroke={ink} stroke-opacity="0.07" />
				<g fill={ink} fill-opacity="0.045" stroke={ink} stroke-opacity="0.1" stroke-width="0.8">
					{#each [[0, 0], [132, 0], [0, 132], [132, 132]] as [x, y] (`${x}-${y}`)}
						<g transform="translate({x} {y})">
							{#each [0, 90, 180, 270] as turn (turn)}
								<path transform="rotate({turn + 45})" d="M0 0C6 -6 14 -8 22 -2C16 4 8 6 0 0Z" />
							{/each}
							<circle r="30" fill="none" />
						</g>
					{/each}
					<g transform="translate(66 66)">
						{#each [0, 90, 180, 270] as turn (turn)}
							<path transform="rotate({turn})" d="M0 -3C3 -7 3 -11 0 -14C-3 -11 -3 -7 0 -3Z" />
						{/each}
						<circle r="2" />
					</g>
				</g>
			</pattern>
		</defs>
		<rect width="100%" height="100%" fill="url(#{id})" />
	</svg>
{/snippet}

{#snippet head(id: string, eyebrow: string, title: string)}
	<header class="po-head" data-reveal>
		<p class="po-eyebrow">{eyebrow}</p>
		<h2 {id}>{title}</h2>
		<PorselenSprig class="po-head-sprig" />
	</header>
{/snippet}

<main class="porselen-theme">
	<div class="po-ground" aria-hidden="true">{@render tileGround(`${uid}-ground`)}</div>

	{#if kit.coverVisible}
		<section
			class="po-cover"
			class:is-leaving={kit.opening}
			aria-label="Sampul undangan"
			{@attach pointerParallax}
		>
			<div class="po-cover-ground" aria-hidden="true">
				{@render tileGround(`${uid}-cover-ground`)}
			</div>
			<svg
				class="po-branch po-branch-a"
				viewBox="-20 10 440 350"
				aria-hidden="true"
				focusable="false"
			>
				<PorselenInk layers={BRANCH} />
			</svg>
			<svg
				class="po-branch po-branch-b"
				viewBox="-20 10 440 350"
				aria-hidden="true"
				focusable="false"
			>
				<PorselenInk layers={BRANCH} />
			</svg>

			<div class="po-cover-stage">
				<div class="po-cover-plate">
					<PorselenPlate leaving={kit.opening}>
						<p class="po-cover-eyebrow">The Wedding of</p>
						<h1
							class="po-cover-names"
							class:is-long={names.twoLines}
							style="--name: {names.size}cqi"
						>
							<span class="po-cover-name">{kit.groom}</span>
							<span class="po-cover-amp">&amp;</span>
							<span class="po-cover-name">{kit.bride}</span>
						</h1>
						<p class="po-cover-date">
							{plateDate}
						</p>
					</PorselenPlate>
				</div>
				<div class="po-cover-invite">
					<p class="po-cover-to">Kepada Bapak/Ibu/Saudara/i</p>
					{#if kit.recipient}<p class="po-cover-recipient">{kit.recipient}</p>{/if}
					<button
						class="po-button po-cover-open"
						type="button"
						onclick={() => kit.open({ delay: OPEN_MS })}
						disabled={kit.opening}
					>
						<span>Buka Undangan</span>
					</button>
				</div>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="po-content" tabindex="-1" {@attach kit.reveal} {@attach pointerParallax}>
			<section class="po-hero" aria-label="Pembuka">
				<div class="po-hero-plate">
					<PorselenPlate live photo={wedding.cover_url} photoAlt={kit.couple}>
						{#if !wedding.cover_url}
							<p class="po-hero-monogram" aria-hidden="true">
								<span>{kit.groom.charAt(0)}</span><span class="po-hero-monogram-amp">&amp;</span
								><span>{kit.bride.charAt(0)}</span>
							</p>
						{/if}
					</PorselenPlate>
				</div>
				<div class="po-hero-text" data-reveal>
					<p class="po-eyebrow">Undangan Pernikahan</p>
					<h2 class="po-hero-names">
						<span>{kit.groom}</span>
						<span class="po-amp">&amp;</span>
						<span>{kit.bride}</span>
					</h2>
					<p class="po-hero-date">{kit.eventDate.date}</p>
					<PorselenSprig class="po-hero-sprig" />
					<p class="po-hero-lead">
						Dengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk turut berbagi kebahagiaan
						di hari pernikahan kami.
					</p>
				</div>
				{#if wedding.quote}
					<div class="po-quote" data-reveal>
						<PorselenTile>
							<blockquote>{wedding.quote}</blockquote>
						</PorselenTile>
					</div>
				{/if}
			</section>

			<PorselenBand class="po-divider-band" />

			<section class="po-section po-couple" aria-labelledby="po-couple">
				{@render head('po-couple', 'The Couple', 'Mempelai')}
				<div class="po-couple-grid">
					{#each kit.people as person, index (person.key)}
						{#if index === 1}<span class="po-couple-amp" aria-hidden="true" data-reveal>&amp;</span
							>{/if}
						<article class="po-person" aria-label={person.role} data-reveal>
							<div class="po-person-medal">
								<PorselenMedallion
									photo={person.photo}
									alt={person.name}
									initial={person.name.charAt(0)}
								/>
							</div>
							<p class="po-label">{person.role}</p>
							<h3 class="po-person-name">{person.name}</h3>
							{#if person.parents}
								<p class="po-person-parents">
									<span>{person.relationship}</span>
									{person.parents}
								</p>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<section class="po-section po-events" aria-labelledby="po-events">
				{@render head('po-events', 'Save the Date', 'Waktu & Tempat')}
				{#if kit.targetDate}
					<div
						class="po-countdown"
						role="timer"
						aria-label="Hitung mundur hari bahagia"
						data-reveal
					>
						{#each kit.countdownItems as item (item.label)}
							<div class="po-saucer">
								<strong>{pad(item.value)}</strong>
								<span>{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				<div class="po-events-grid">
					{#each kit.events as event (event.key)}
						<article class="po-event" data-reveal>
							<PorselenTile class="po-event-tile">
								<div class="po-event-body">
									<h3 class="po-event-title">{event.label}</h3>
									{#if event.calendar}
										<p class="po-event-calendar">
											<span class="po-label">{event.calendar.weekday}</span>
											<span class="po-event-day">{event.calendar.day}</span>
											<span class="po-label">{event.calendar.monthYear}</span>
										</p>
									{:else}
										<p class="po-event-fallback">{event.date.date}</p>
									{/if}
									{#if event.date.time}<p class="po-event-time">Pukul {event.date.time}</p>{/if}
									{#if event.address}<p class="po-event-address">{event.address}</p>{/if}
									{#if event.maps}
										<a
											class="po-button po-button-ghost"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer">Buka Google Maps</a
										>
									{/if}
								</div>
							</PorselenTile>
						</article>
					{/each}
				</div>
			</section>

			{#if wedding.stories.length}
				<section class="po-section po-story" aria-labelledby="po-story">
					{@render head('po-story', 'Our Story', 'Kisah Kami')}
					<div class="po-story-track">
						<svg
							class="po-story-vine"
							viewBox="0 0 40 1000"
							preserveAspectRatio="none"
							aria-hidden="true"
							focusable="false"
						>
							<path d={vine} pathLength="1" vector-effect="non-scaling-stroke" />
						</svg>
						<ol class="po-story-list">
							{#each wedding.stories as story, index (story.id)}
								<li class="po-story-item" class:is-right={index % 2 === 1} data-reveal>
									<svg
										class="po-story-spray"
										viewBox="0 0 60 90"
										aria-hidden="true"
										focusable="false"
									>
										<PorselenInk layers={SPRAYS[index % SPRAYS.length]} />
									</svg>
									<span class="po-story-blossom" aria-hidden="true">
										<svg viewBox="-30 -30 60 60" focusable="false">
											<circle r="27" class="po-story-blossom-ring" />
											<PorselenInk layers={BLOSSOMS[index % BLOSSOMS.length]} />
										</svg>
									</span>
									<div class="po-story-card">
										{#if story.image_url}
											<div class="po-story-photo">
												<img
													src={story.image_url}
													alt=""
													loading="lazy"
													decoding="async"
													width="640"
													height="480"
												/>
											</div>
										{/if}
										<div class="po-story-text">
											{#if story.date}<p class="po-label">{formatStoryDate(story.date)}</p>{/if}
											<h3>{story.title}</h3>
											<p>{story.content}</p>
										</div>
									</div>
								</li>
							{/each}
						</ol>
					</div>
				</section>
			{/if}

			{#if wedding.gallery.length}
				<section class="po-gallery" aria-labelledby="po-gallery">
					<div class="po-gallery-ground" aria-hidden="true">
						{@render tileGround(`${uid}-gallery-ground`, '#FFFFFF')}
					</div>
					<div class="po-section po-gallery-inner">
						{@render head('po-gallery', 'Moments', 'Galeri')}
						<div
							class="po-gallery-grid"
							style="--cols-sm: {Math.min(2, wedding.gallery.length)}; --cols-md: {wedding.gallery
								.length === 4
								? 2
								: Math.min(3, wedding.gallery.length)}; --cols-lg: {Math.min(
								4,
								wedding.gallery.length
							)}"
						>
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									class="po-gallery-item"
									data-reveal
									style="--i: {index % 4}"
									aria-label={'Lihat foto galeri ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<PorselenTile class="po-gallery-tile">
										<span class="po-gallery-frame">
											<img
												src={photo.url}
												alt={'Foto ' + kit.couple + ' ' + (index + 1)}
												width="600"
												height="600"
												loading="lazy"
												decoding="async"
											/>
										</span>
									</PorselenTile>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/if}

			<div class="po-section po-letters">
				<section class="po-card po-rsvp" aria-labelledby="po-rsvp">
					{@render head('po-rsvp', 'R.S.V.P.', 'Konfirmasi Kehadiran')}
					<div class="po-rsvp-body" data-reveal>
						{#if rsvp.loading}<p class="po-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<div class="po-rsvp-empty">
								<svg viewBox="-30 -30 60 60" aria-hidden="true" focusable="false">
									<circle r="27" class="po-story-blossom-ring" />
									<PorselenInk layers={BLOSSOMS[0]} />
								</svg>
								<p class="po-note">Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
							</div>
						{:else if !rsvp.guest}
							<p class="po-note" role="alert">{rsvp.errorMessage}</p>
							<button class="po-button po-button-ghost" type="button" onclick={rsvp.loadGuest}
								>Coba lagi</button
							>
						{:else}
							<form class="po-form" onsubmit={rsvp.submit}>
								<div class="po-field">
									<label for="po-guest-name">Nama tamu</label>
									<input id="po-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="po-choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="po-choice" class:chosen={rsvp.attendance === 'attending'}
										><input
											type="radio"
											name="po-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/><span>Ya, saya hadir</span></label
									>
									<label class="po-choice" class:chosen={rsvp.attendance === 'not_attending'}
										><input
											type="radio"
											name="po-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/><span>Maaf, tidak bisa hadir</span></label
									>
								</fieldset>
								<div class="po-field">
									<div class="po-field-row">
										<label for="po-message">Ucapan &amp; Doa</label>
										<span class="po-count">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="po-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button class="po-button" type="submit" disabled={rsvp.sending}
									><span>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</span></button
								>
								{#if rsvp.errorMessage}<p class="po-note po-alert" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="po-note po-success" role="status">
										{rsvp.feedback}
									</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="po-card po-wishes" aria-labelledby="po-wishes">
					{@render head('po-wishes', 'Well Wishes', 'Ucapan & Doa')}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="po-wishes-list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						data-reveal
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="po-wish">
								<div class="po-wish-head">
									<h3>{wish.name}</h3>
									<span class="po-wish-status" class:is-yes={wish.rsvp_status === 'attending'}
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</div>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="po-note" role="status">Memuat ucapan...</p>{/if}
						{#if rsvp.messagesError}<p class="po-note" role="alert">{rsvp.messagesError}</p>
							<button class="po-button po-button-ghost" type="button" onclick={rsvp.retryMessages}
								>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="po-note">
								Belum ada ucapan.
							</p>{/if}
					</div>
				</section>
			</div>

			{#if kit.showGifts}
				<section class="po-section po-gifts" aria-labelledby="po-gift">
					{@render head('po-gift', 'Wedding Gift', 'Tanda Kasih')}
					<p class="po-gifts-intro" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="po-gifts-grid">
						{#each kit.gifts as gift, index (index)}
							<article class="po-plaque" data-reveal>
								<h3>{gift.provider || gift.name}</h3>
								<p class="po-plaque-number">{gift.number}</p>
								<p class="po-plaque-owner">a.n. {gift.owner || gift.name}</p>
								<button
									class="po-button po-button-ghost"
									type="button"
									onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
								>
							</article>
						{/each}
					</div>
					<p class="po-note po-copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<PorselenBand class="po-divider-band" />

			<footer class="po-closing" aria-labelledby="po-closing" data-reveal>
				<div class="po-closing-plate">
					<PorselenPlate live>
						<p class="po-cover-eyebrow">With Gratitude</p>
						<h2 id="po-closing" class="po-closing-title">Terima Kasih</h2>
						<PorselenSprig class="po-closing-sprig" />
						<p class="po-cover-date">
							{plateDate}
						</p>
					</PorselenPlate>
				</div>
				<p class="po-closing-text">
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="po-closing-sign">Kami yang berbahagia, <span>{kit.couple}</span></p>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="po-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="po-lightbox-inner">
				<div class="po-lightbox-bar">
					<p class="po-label">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
					<button class="po-round" type="button" onclick={kit.closePhoto}>
						<span class="po-sr">Tutup</span>
						<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
					</button>
				</div>
				<figure class="po-lightbox-figure">
					<img
						src={wedding.gallery[kit.galleryIndex]?.url}
						alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
					/>
				</figure>
				{#if wedding.gallery.length > 1}
					<div class="po-lightbox-nav">
						<button class="po-round" type="button" onclick={kit.previousPhoto}>
							<span class="po-sr">Sebelumnya</span>
							<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
						</button>
						<button class="po-round" type="button" onclick={kit.nextPhoto}>
							<span class="po-sr">Berikutnya</span>
							<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
						</button>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="po-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true"
					><path d="M9 17.5V5.5l10-2v12" /><circle cx="6.5" cy="17.5" r="2.5" /><circle
						cx="16.5"
						cy="15.5"
						r="2.5"
					/></svg
				>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Porselen Caslon Display';
		src: url('/fonts/elegan/porselen-libre-caslon-display.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Porselen Caslon Text';
		src: url('/fonts/elegan/porselen-libre-caslon-text.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Porselen Montserrat';
		src: url('/fonts/elegan/porselen-montserrat.woff2') format('woff2');
		font-weight: 300 600;
		font-style: normal;
		font-display: swap;
	}

	.porselen-theme {
		--po-bg: #f6f7f9;
		--po-surface: #ffffff;
		--po-text: #1c2a4a;
		--po-muted: #4b587a;
		--po-cobalt: #1f3f8c;
		--po-cobalt-deep: #162f6b;
		--po-gold: #c9a96a;
		--po-gold-ink: #8f6f35;
		--po-wash-pale: #dce4f3;
		--po-wash-light: #a9bde6;
		--po-wash-mid: #5c7bc0;
		--po-display: 'Porselen Caslon Display', 'Libre Caslon Display', Georgia, serif;
		--po-serif: 'Porselen Caslon Text', 'Libre Caslon Text', Georgia, serif;
		--po-sans: 'Porselen Montserrat', 'Montserrat', 'Helvetica Neue', Arial, sans-serif;
		--po-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
		position: relative;
		isolation: isolate;
		min-height: 100vh;
		min-height: 100svh;
		overflow-x: clip;
		background: var(--po-bg);
		color: var(--po-text);
		font-family: var(--po-serif);
		font-size: 1rem;
		line-height: 1.7;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
	}
	.porselen-theme :where(h1, h2, h3, p, blockquote, figure, ol) {
		margin: 0;
	}
	.porselen-theme :where(img) {
		display: block;
		max-width: 100%;
	}
	.porselen-theme :where(button, a, input, textarea, [tabindex='0']):focus-visible {
		outline: 2px solid var(--po-cobalt);
		outline-offset: 3px;
	}
	.po-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* Glazed-tile ground */
	.po-ground,
	.po-cover-ground {
		position: fixed;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}
	.po-ground {
		background:
			radial-gradient(90% 60% at 50% 0%, rgba(255, 255, 255, 0.9), transparent 70%), var(--po-bg);
	}
	.po-ground :global(.po-ground-art),
	.po-cover-ground :global(.po-ground-art) {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.po-ground :global(.po-ground-art) {
		opacity: 0.38;
	}

	/* Shared type */
	.po-eyebrow,
	.po-label {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.6875rem;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--po-cobalt);
	}
	.po-amp {
		font-family: var(--po-display);
		color: var(--po-gold-ink);
	}
	.po-note {
		color: var(--po-muted);
		font-size: 0.95rem;
	}

	/* Buttons */
	.po-button {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.6rem;
		min-height: 3rem;
		padding: 0.85rem 2rem;
		border: 0;
		border-radius: 999px;
		background: linear-gradient(180deg, #2a4c9c, var(--po-cobalt) 55%, var(--po-cobalt-deep));
		color: #ffffff;
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.75rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 1px rgba(255, 255, 255, 0.12),
			inset 0 0 0 4px var(--po-cobalt),
			inset 0 0 0 5px rgba(226, 202, 146, 0.85),
			0 10px 24px -12px rgba(31, 63, 140, 0.7);
		transition:
			transform 0.4s var(--po-ease),
			box-shadow 0.4s var(--po-ease);
		overflow: hidden;
	}
	.po-button::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			105deg,
			transparent 35%,
			rgba(255, 255, 255, 0.35) 50%,
			transparent 65%
		);
		translate: -100% 0;
		transition: translate 0.9s var(--po-ease);
	}
	.po-button:hover::after {
		translate: 100% 0;
	}
	.po-button:hover {
		transform: translateY(-1px);
	}
	.po-button:disabled {
		cursor: default;
		opacity: 0.7;
	}
	.po-button-ghost {
		background: var(--po-surface);
		color: var(--po-cobalt);
		box-shadow:
			inset 0 0 0 1.5px var(--po-cobalt),
			inset 0 0 0 4px var(--po-surface),
			inset 0 0 0 4.75px rgba(31, 63, 140, 0.35);
	}
	.po-button-ghost::after {
		background: linear-gradient(
			105deg,
			transparent 35%,
			rgba(31, 63, 140, 0.08) 50%,
			transparent 65%
		);
	}

	/* ───────── Cover ───────── */
	.po-cover {
		position: fixed;
		inset: 0;
		z-index: 20;
		display: grid;
		place-items: center;
		overflow: hidden;
		padding: max(1rem, env(safe-area-inset-top)) 1rem max(1.25rem, env(safe-area-inset-bottom));
		background:
			radial-gradient(
				60% 50% at 50% 42%,
				#ffffff 0%,
				rgba(255, 255, 255, 0.6) 45%,
				transparent 75%
			),
			linear-gradient(180deg, #f8f9fb, #eef1f6);
	}
	.po-cover-ground {
		position: absolute;
		z-index: 0;
		-webkit-mask: radial-gradient(70% 60% at 50% 45%, transparent 20%, #000 80%);
		mask: radial-gradient(70% 60% at 50% 45%, transparent 20%, #000 80%);
		animation: po-fade 1.6s ease both;
	}
	.po-branch {
		position: absolute;
		z-index: 0;
		width: clamp(11rem, 30vw, 26rem);
		height: auto;
		opacity: 0;
		--po-line: 2px;
		--po-hair: 1.2px;
		pointer-events: none;
		translate: calc(var(--px, 0) * 18px) calc(var(--py, 0) * 14px);
		transition: translate 0.8s var(--po-ease);
		animation: po-branch 1.8s var(--po-ease) 0.9s forwards;
	}
	.po-branch-a {
		left: -3%;
		bottom: -2%;
	}
	.po-branch-b {
		right: -3%;
		top: -2%;
		rotate: 180deg;
		translate: calc(var(--px, 0) * -18px) calc(var(--py, 0) * -14px);
	}
	@keyframes po-branch {
		from {
			opacity: 0;
			transform: scale(0.94);
		}
		to {
			opacity: 0.85;
			transform: none;
		}
	}
	@keyframes po-fade {
		from {
			opacity: 0;
		}
	}
	.po-cover-stage {
		position: relative;
		z-index: 1;
		display: grid;
		justify-items: center;
		gap: clamp(1rem, 2.6svh, 1.75rem);
		width: 100%;
	}
	.po-cover-plate {
		width: min(94vw, calc(100svh - 15.5rem), 44rem);
		min-width: 16rem;
		animation: po-plate-in 1.4s var(--po-ease) both;
	}
	@keyframes po-plate-in {
		from {
			opacity: 0;
			transform: translateY(14px) scale(0.97);
		}
	}
	.po-cover-eyebrow {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: max(0.5625rem, 2.2cqi);
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--po-cobalt);
		margin-bottom: 2.4cqi;
		padding-left: 0.24em;
	}
	.po-cover-names {
		display: grid;
		justify-items: center;
		font-family: var(--po-display);
		font-weight: 400;
		font-size: var(--name);
		line-height: 1.02;
		color: var(--po-text);
		max-width: 52cqi;
		text-wrap: balance;
		overflow-wrap: anywhere;
		animation: po-ink-in 1.6s var(--po-ease) 0.6s both;
	}
	.po-cover-names.is-long {
		line-height: 1.06;
	}
	.po-cover-name {
		display: block;
	}
	.po-cover-amp {
		font-size: 0.6em;
		line-height: 1.15;
		color: var(--po-gold-ink);
	}
	.po-cover-date {
		margin-top: 2.8cqi;
		padding: 2cqi 1.2cqi 0;
		border-top: 1px solid rgba(201, 169, 106, 0.85);
		font-family: var(--po-display);
		font-size: max(0.875rem, 3.6cqi);
		line-height: 1.2;
		letter-spacing: 0.12em;
		color: var(--po-cobalt);
		white-space: nowrap;
		font-variant-numeric: lining-nums;
		animation: po-ink-in 1.4s var(--po-ease) 0.9s both;
	}
	@keyframes po-ink-in {
		from {
			opacity: 0;
			filter: blur(3px);
			transform: translateY(6px);
		}
	}
	.po-cover-invite {
		display: grid;
		justify-items: center;
		gap: 0.35rem;
		text-align: center;
		animation: po-ink-in 1.2s var(--po-ease) 1.2s both;
	}
	.po-cover-to {
		font-family: var(--po-sans);
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		color: var(--po-muted);
	}
	.po-cover-recipient {
		font-family: var(--po-display);
		font-size: clamp(1.35rem, 4.6vw, 1.75rem);
		line-height: 1.2;
		color: var(--po-text);
		max-width: 22ch;
		overflow-wrap: anywhere;
	}
	.po-cover-open {
		margin-top: 0.85rem;
		min-width: 14rem;
	}
	.po-cover.is-leaving .po-cover-invite {
		animation: po-sink 0.6s ease forwards;
	}
	.po-cover.is-leaving {
		animation: po-cover-out 1.2s ease forwards;
	}
	.po-cover.is-leaving .po-branch {
		animation: po-branch-out 1s ease forwards;
	}
	@keyframes po-sink {
		to {
			opacity: 0;
			transform: translateY(16px);
		}
	}
	@keyframes po-branch-out {
		from {
			opacity: 0.85;
		}
		to {
			opacity: 0;
			transform: scale(1.06);
		}
	}
	@keyframes po-cover-out {
		0%,
		60% {
			opacity: 1;
		}
		100% {
			opacity: 0;
		}
	}

	/* ───────── Content ───────── */
	.po-content {
		position: relative;
		z-index: 1;
		outline: none;
	}
	.porselen-theme :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translateY(18px);
	}
	.porselen-theme :global([data-reveal]) {
		transition:
			opacity 1s var(--po-ease),
			transform 1s var(--po-ease);
	}
	.po-section {
		width: min(100% - 2.5rem, 70rem);
		margin-inline: auto;
		padding-block: clamp(3.75rem, 8vw, 6rem);
	}
	.po-head {
		display: grid;
		justify-items: center;
		gap: 0.5rem;
		text-align: center;
		margin-bottom: clamp(2.25rem, 5vw, 3.5rem);
	}
	.po-head h2 {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: clamp(2.25rem, 7vw, 3.5rem);
		line-height: 1.08;
		color: var(--po-text);
		text-wrap: balance;
	}
	.po-head :global(.po-head-sprig) {
		width: min(12.5rem, 60%);
		margin-top: 0.35rem;
	}
	.po-content :global(.po-divider-band) {
		width: 100%;
		opacity: 0.95;
	}

	/* Hero */
	.po-hero {
		width: min(100% - 2.5rem, 72rem);
		margin-inline: auto;
		padding: clamp(2.5rem, 7vw, 5.5rem) 0 clamp(3.5rem, 8vw, 6rem);
		display: grid;
		justify-items: center;
		gap: clamp(2rem, 5vw, 3rem);
	}
	.po-hero-plate {
		width: min(100%, 30rem);
	}
	.po-hero-plate :global(.po-plate) {
		--paint: 1.8s;
		--paint-delay: 0.1s;
	}
	.po-hero-monogram {
		display: flex;
		align-items: baseline;
		gap: 3cqi;
		font-family: var(--po-display);
		font-size: 20cqi;
		line-height: 1;
		color: var(--po-cobalt);
	}
	.po-hero-monogram-amp {
		font-size: 0.5em;
		color: var(--po-gold-ink);
	}
	.po-hero-text {
		display: grid;
		justify-items: center;
		gap: 0.75rem;
		text-align: center;
		max-width: 34rem;
	}
	.po-hero-names {
		display: grid;
		justify-items: center;
		font-family: var(--po-display);
		font-weight: 400;
		font-size: clamp(2.6rem, 11vw, 4.75rem);
		line-height: 1;
		color: var(--po-text);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.po-hero-names .po-amp {
		font-size: 0.6em;
		line-height: 1.35;
	}
	.po-hero-date {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.8125rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--po-cobalt);
	}
	.po-hero-text :global(.po-hero-sprig) {
		width: min(13rem, 62%);
		margin-block: 0.4rem;
	}
	.po-hero-lead {
		font-size: 1.0625rem;
		color: var(--po-muted);
		max-width: 30rem;
	}
	.po-quote {
		width: min(100%, 46rem);
	}
	.po-quote blockquote {
		padding: clamp(3.75rem, 9vw, 4.75rem) clamp(1.75rem, 7vw, 5rem);
		text-align: center;
		font-family: var(--po-serif);
		font-size: clamp(0.98rem, 2.4vw, 1.0625rem);
		line-height: 1.9;
		color: var(--po-text);
	}
	.po-quote blockquote::before {
		content: '“';
		display: block;
		font-family: var(--po-display);
		font-size: 3rem;
		line-height: 0.6;
		color: var(--po-gold-ink);
		margin-bottom: 0.4rem;
	}

	/* Couple */
	.po-couple-grid {
		display: grid;
		justify-items: center;
		gap: 1.5rem;
	}
	.po-person {
		width: 100%;
		display: grid;
		justify-items: center;
		gap: 0.5rem;
		text-align: center;
		max-width: 24rem;
	}
	.po-person-medal {
		width: min(78vw, 19rem);
		margin-bottom: 0.75rem;
	}
	.po-person-name {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: clamp(2rem, 7vw, 2.6rem);
		line-height: 1.1;
		color: var(--po-text);
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.po-person-parents {
		color: var(--po-muted);
		font-size: 1rem;
	}
	.po-person-parents span {
		display: block;
		font-family: var(--po-sans);
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		color: var(--po-muted);
	}
	.po-couple-amp {
		font-family: var(--po-display);
		font-size: clamp(3.5rem, 12vw, 5.5rem);
		line-height: 1;
		color: var(--po-gold-ink);
	}

	/* Countdown saucers */
	.po-countdown {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.5rem, 2.5vw, 1.75rem);
		width: min(100%, 36rem);
		margin: 0 auto clamp(2.5rem, 6vw, 4rem);
	}
	.po-saucer {
		position: relative;
		display: grid;
		place-content: center;
		justify-items: center;
		aspect-ratio: 1;
		border-radius: 50%;
		border: clamp(3px, 0.8vw, 5px) solid transparent;
		background:
			radial-gradient(circle at 42% 36%, #ffffff 0 52%, #f2f5fa 70%, #e3e9f3 100%) padding-box,
			conic-gradient(from 200deg, #f1e3b9, #b8964f, #8a6a30, #e7d29c, #c9a96a, #9c7a3e, #f1e3b9)
				border-box;
		box-shadow: 0 12px 22px -14px rgba(28, 42, 74, 0.45);
	}
	.po-saucer::before,
	.po-saucer::after {
		content: '';
		position: absolute;
		border-radius: 50%;
		pointer-events: none;
	}
	.po-saucer::before {
		inset: 9%;
		border: 2px solid var(--po-cobalt);
	}
	.po-saucer::after {
		inset: 14%;
		border: 1px solid var(--po-cobalt);
		opacity: 0.55;
	}
	.po-saucer strong {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: clamp(1.5rem, 6.2vw, 2.4rem);
		line-height: 1;
		color: var(--po-cobalt);
		font-variant-numeric: lining-nums tabular-nums;
	}
	.po-saucer span {
		margin-top: 0.2rem;
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: clamp(0.5625rem, 1.8vw, 0.6875rem);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		color: var(--po-muted);
	}

	/* Event tiles */
	.po-events-grid {
		display: grid;
		gap: clamp(1.25rem, 3vw, 2rem);
		width: min(100%, 60rem);
		margin-inline: auto;
	}
	.po-event :global(.po-event-tile) {
		height: 100%;
	}
	.po-event-body {
		display: grid;
		justify-items: center;
		gap: 0.6rem;
		text-align: center;
		padding: clamp(4.5rem, 12vw, 5.5rem) clamp(1.75rem, 6vw, 3rem);
	}
	.po-event-title {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: clamp(1.9rem, 6vw, 2.4rem);
		line-height: 1.1;
		color: var(--po-text);
	}
	.po-event-calendar {
		display: grid;
		justify-items: center;
		gap: 0.15rem;
		margin-block: 0.4rem;
		padding: 0.75rem 1.75rem;
		border-block: 1px solid rgba(201, 169, 106, 0.85);
	}
	.po-event-day {
		font-family: var(--po-display);
		font-size: clamp(3.25rem, 12vw, 4.25rem);
		line-height: 1;
		color: var(--po-cobalt);
	}
	.po-event-fallback,
	.po-event-time {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.8125rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--po-text);
	}
	.po-event-address {
		max-width: 22rem;
		color: var(--po-muted);
		text-wrap: balance;
	}
	.po-event-body .po-button {
		margin-top: 0.6rem;
	}

	/* Story: a painted vine runs down the page, a blossom at each milestone */
	.po-story-list {
		list-style: none;
		padding: 0;
		width: min(100%, 60rem);
		margin-inline: auto;
	}
	.po-story-track {
		position: relative;
		width: min(100%, 60rem);
		margin-inline: auto;
	}
	.po-story-list {
		position: relative;
		display: grid;
		gap: 2.5rem;
	}
	.po-story-vine {
		position: absolute;
		top: 1rem;
		bottom: 1rem;
		left: 0.5rem;
		width: 2rem;
		height: calc(100% - 2rem);
		overflow: visible;
		pointer-events: none;
	}
	.po-story-vine path {
		fill: none;
		stroke: var(--po-cobalt);
		stroke-width: 2.5px;
		stroke-linecap: round;
	}
	@supports (animation-timeline: view()) {
		.po-story-vine path {
			stroke-dasharray: 1;
			stroke-dashoffset: 1;
			animation: po-vine linear both;
			animation-timeline: view();
			animation-range: entry 15% cover 70%;
		}
	}
	@keyframes po-vine {
		to {
			stroke-dashoffset: 0;
		}
	}
	.po-story-item {
		position: relative;
		padding-left: 3.75rem;
	}
	.po-story-blossom {
		position: absolute;
		z-index: 1;
		top: 1.25rem;
		left: 0;
		width: 3rem;
		height: 3rem;
		filter: drop-shadow(0 6px 10px rgba(28, 42, 74, 0.18));
	}
	.po-story-spray {
		position: absolute;
		top: 4rem;
		left: -0.25rem;
		width: 3.5rem;
		height: auto;
		overflow: visible;
		--po-line: 1.4px;
		--po-hair: 0.9px;
		transform-origin: 50% 0;
		transition: scale 1.2s var(--po-ease) 0.35s;
	}
	.po-story-item:not(.is-in) .po-story-spray {
		scale: 0.4;
	}
	.po-story-blossom svg,
	.po-rsvp-empty svg {
		display: block;
		width: 100%;
		height: 100%;
		overflow: visible;
		--po-line: 1.4px;
		--po-hair: 1px;
	}
	.po-story-blossom :global(.po-story-blossom-ring),
	.po-rsvp-empty :global(.po-story-blossom-ring) {
		fill: #ffffff;
		stroke: var(--po-gold);
		stroke-width: 1.6px;
	}
	.po-story-card {
		background: var(--po-surface);
		border-radius: 6px;
		box-shadow:
			0 0 0 1px rgba(31, 63, 140, 0.1),
			0 18px 40px -26px rgba(28, 42, 74, 0.4);
		overflow: hidden;
	}
	.po-story-photo {
		position: relative;
		aspect-ratio: 4 / 3;
		overflow: hidden;
	}
	.po-story-photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.po-story-photo::after {
		content: '';
		position: absolute;
		inset: 0.6rem;
		border: 1px solid rgba(255, 255, 255, 0.85);
		border-radius: 3px;
		pointer-events: none;
	}
	.po-story-text {
		display: grid;
		gap: 0.4rem;
		padding: 1.4rem 1.5rem 1.6rem;
		border-top: 3px double var(--po-cobalt);
	}
	.po-story-text h3 {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: 1.6rem;
		line-height: 1.15;
		color: var(--po-text);
	}
	.po-story-text p:last-child {
		color: var(--po-muted);
	}
	.po-story-item:not(.is-in) .po-story-blossom {
		scale: 0.6;
	}
	.po-story-blossom {
		transition: scale 1s var(--po-ease) 0.2s;
	}

	/* Gallery: Delft tiles, each with a round painted cartouche */
	.po-gallery {
		position: relative;
		isolation: isolate;
		overflow: hidden;
		margin-block: clamp(1rem, 3vw, 2rem);
		background:
			radial-gradient(80% 60% at 50% 0%, rgba(92, 123, 192, 0.45), transparent 70%),
			linear-gradient(180deg, #1f3f8c, #182f6c);
		color: #ffffff;
	}
	.po-gallery::before,
	.po-gallery::after {
		content: '';
		position: absolute;
		left: 0;
		right: 0;
		height: 5px;
		background: linear-gradient(
			90deg,
			#8a6a30,
			#e7d29c 18%,
			#b8964f 36%,
			#f1e3b9 52%,
			#9c7a3e 70%,
			#e7d29c 86%,
			#8a6a30
		);
		z-index: 1;
	}
	.po-gallery::before {
		top: 0;
		box-shadow: 0 6px 0 -4px rgba(241, 227, 185, 0.45);
	}
	.po-gallery::after {
		bottom: 0;
		box-shadow: 0 -6px 0 -4px rgba(241, 227, 185, 0.45);
	}
	.po-gallery-ground {
		position: absolute;
		inset: 0;
		z-index: -1;
		opacity: 0.9;
	}
	.po-gallery-ground :global(.po-ground-art) {
		width: 100%;
		height: 100%;
	}
	.po-gallery :global(.po-head) {
		--po-cobalt: #ffffff;
		--po-wash-pale: #3a5aa6;
		--po-wash-light: #5674b6;
		--po-wash-mid: #7f97cb;
	}
	.po-gallery :global(.po-head h2) {
		color: #ffffff;
	}
	.po-gallery :global(.po-head .po-eyebrow) {
		color: #dce4f3;
	}
	.po-gallery-item:focus-visible {
		outline-color: #ffffff;
	}
	.po-gallery-grid {
		--cols: var(--cols-sm);
		--gap: clamp(0.75rem, 2.4vw, 1.5rem);
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--gap);
	}
	.po-gallery-item {
		flex: 0 0 calc((100% - (var(--cols) - 1) * var(--gap)) / var(--cols));
		max-width: 20rem;
		display: block;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
		border-radius: 6px;
		transition-delay: calc(var(--i) * 90ms);
	}
	.po-gallery-item :global(.po-gallery-tile) {
		aspect-ratio: 1;
		--corner: clamp(2.6rem, 9vw, 4.5rem);
		transition:
			transform 0.6s var(--po-ease),
			box-shadow 0.6s var(--po-ease);
	}
	.po-gallery-item :global(.po-tile-body) {
		height: 100%;
		display: grid;
		place-items: center;
	}
	.po-gallery-frame {
		display: block;
		width: 74%;
		aspect-ratio: 1;
		border-radius: 50%;
		overflow: hidden;
		box-shadow:
			0 0 0 2px #ffffff,
			0 0 0 4px var(--po-gold),
			0 0 0 5px rgba(143, 111, 53, 0.6),
			0 8px 18px -8px rgba(28, 42, 74, 0.5);
	}
	.po-gallery-frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: scale 1s var(--po-ease);
	}
	.po-gallery-item:hover :global(.po-gallery-tile) {
		transform: translateY(-3px);
	}
	.po-gallery-item:hover .po-gallery-frame img {
		scale: 1.06;
	}

	/* RSVP + wishes: glazed white cards with cobalt double rules */
	.po-letters {
		display: grid;
		gap: clamp(1.5rem, 4vw, 2.5rem);
		align-items: start;
	}
	.po-card {
		position: relative;
		padding: clamp(2.75rem, 7vw, 3.75rem) clamp(1.5rem, 5vw, 3rem);
		background: var(--po-surface);
		border-radius: 6px;
		box-shadow:
			0 0 0 1px rgba(31, 63, 140, 0.08),
			0 24px 50px -30px rgba(28, 42, 74, 0.45);
	}
	.po-card::before,
	.po-card::after {
		content: '';
		position: absolute;
		pointer-events: none;
		border: solid var(--po-cobalt);
		border-radius: 3px;
	}
	.po-card::before {
		inset: 0.6rem;
		border-width: 2.5px;
	}
	.po-card::after {
		inset: 0.95rem;
		border-width: 1px;
	}
	.po-card :global(.po-head) {
		margin-bottom: 2rem;
	}
	.po-card :global(.po-head h2) {
		font-size: clamp(1.9rem, 6vw, 2.5rem);
	}
	.po-rsvp-empty {
		display: grid;
		justify-items: center;
		gap: 1rem;
		text-align: center;
		padding: 0.5rem 0 0.75rem;
	}
	.po-rsvp-empty svg {
		width: 3.5rem;
		height: 3.5rem;
	}
	.po-rsvp-empty .po-note {
		max-width: 20rem;
		font-size: 1.0625rem;
		color: var(--po-text);
	}
	.po-form {
		display: grid;
		gap: 1.4rem;
	}
	.po-field {
		display: grid;
		gap: 0.4rem;
	}
	.po-field-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
	}
	.po-field label,
	.po-choices legend {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.6875rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--po-cobalt);
	}
	.po-count {
		font-family: var(--po-sans);
		font-size: 0.75rem;
		color: var(--po-muted);
	}
	.po-field input,
	.po-field textarea {
		width: 100%;
		box-sizing: border-box;
		min-height: 2.9rem;
		padding: 0.7rem 0.9rem;
		border: 1px solid rgba(31, 63, 140, 0.28);
		border-radius: 4px;
		background: #fbfcfe;
		color: var(--po-text);
		font: inherit;
		font-size: 1rem;
		transition:
			border-color 0.3s ease,
			box-shadow 0.3s ease;
	}
	.po-field textarea {
		resize: vertical;
		min-height: 7.5rem;
	}
	.po-field input:focus,
	.po-field textarea:focus {
		border-color: var(--po-cobalt);
		box-shadow: 0 0 0 3px rgba(31, 63, 140, 0.12);
	}
	.po-field input[readonly] {
		background: var(--po-bg);
	}
	.po-choices {
		display: grid;
		gap: 0.6rem;
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.po-choices legend {
		padding: 0;
		margin-bottom: 0.4rem;
	}
	.po-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-height: 3rem;
		padding: 0.6rem 1rem;
		border: 1px solid rgba(31, 63, 140, 0.25);
		border-radius: 999px;
		cursor: pointer;
		transition:
			border-color 0.3s ease,
			background-color 0.3s ease;
	}
	.po-choice input {
		appearance: none;
		flex: none;
		width: 1.15rem;
		height: 1.15rem;
		margin: 0;
		border-radius: 50%;
		border: 1.5px solid var(--po-cobalt);
		background: #ffffff;
		display: grid;
		place-items: center;
	}
	.po-choice input::before {
		content: '';
		width: 0.55rem;
		height: 0.55rem;
		border-radius: 50%;
		background: var(--po-cobalt);
		scale: 0;
		transition: scale 0.3s var(--po-ease);
	}
	.po-choice input:checked::before {
		scale: 1;
	}
	.po-choice.chosen {
		border-color: var(--po-cobalt);
		background: rgba(220, 228, 243, 0.55);
	}
	.po-choice:has(input:focus-visible) {
		outline: 2px solid var(--po-cobalt);
		outline-offset: 2px;
	}
	.po-choice input:focus-visible {
		outline: none;
	}
	.po-form .po-button {
		justify-self: stretch;
	}
	.po-alert {
		color: #8c2a2a;
	}
	.po-success {
		color: var(--po-cobalt);
	}
	.po-wishes-list {
		display: grid;
		gap: 0;
		max-height: 26rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		padding-right: 0.5rem;
		scrollbar-width: thin;
		scrollbar-color: var(--po-wash-light) transparent;
	}
	.po-wish {
		padding: 1.1rem 0;
		border-bottom: 1px solid rgba(31, 63, 140, 0.14);
	}
	.po-wish:first-child {
		padding-top: 0;
	}
	.po-wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.3rem 1rem;
		margin-bottom: 0.35rem;
	}
	.po-wish h3 {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: 1.3rem;
		line-height: 1.2;
		color: var(--po-text);
		overflow-wrap: anywhere;
	}
	.po-wish-status {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.625rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--po-muted);
		padding: 0.2rem 0.6rem;
		border-radius: 999px;
		border: 1px solid rgba(75, 88, 122, 0.35);
	}
	.po-wish-status.is-yes {
		color: var(--po-cobalt);
		border-color: rgba(31, 63, 140, 0.4);
		background: rgba(220, 228, 243, 0.6);
	}
	.po-wish p {
		color: var(--po-muted);
		overflow-wrap: anywhere;
	}

	/* Gifts: gilded porcelain plaques */
	.po-gifts-intro {
		max-width: 32rem;
		margin: -1rem auto 2.5rem;
		text-align: center;
		color: var(--po-muted);
	}
	.po-gifts-grid {
		display: grid;
		gap: 1.5rem;
		width: min(100%, 50rem);
		margin-inline: auto;
	}
	.po-plaque {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.35rem;
		padding: 2.5rem 1.5rem 2.25rem;
		text-align: center;
		border-radius: 1.75rem;
		border: 4px solid transparent;
		background:
			radial-gradient(120% 90% at 40% 20%, #ffffff 40%, #eef2f8) padding-box,
			linear-gradient(135deg, #f1e3b9, #b8964f 30%, #8a6a30 50%, #e7d29c 70%, #b08d4c) border-box;
		box-shadow: 0 22px 40px -26px rgba(28, 42, 74, 0.5);
	}
	.po-plaque::before {
		content: '';
		position: absolute;
		inset: 0.55rem;
		border-radius: inherit;
		border: 1.5px solid var(--po-cobalt);
		pointer-events: none;
	}
	.po-plaque h3 {
		font-family: var(--po-sans);
		font-weight: 500;
		font-size: 0.75rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--po-cobalt);
	}
	.po-plaque-number {
		font-family: var(--po-display);
		font-size: clamp(1.6rem, 6vw, 2.1rem);
		letter-spacing: 0.06em;
		color: var(--po-text);
		font-variant-numeric: lining-nums;
		overflow-wrap: anywhere;
	}
	.po-plaque-owner {
		color: var(--po-muted);
	}
	.po-plaque .po-button {
		margin-top: 0.75rem;
		position: relative;
	}
	.po-copy-status {
		min-height: 1.5rem;
		margin-top: 1.25rem;
		text-align: center;
	}

	/* Closing: the plate again */
	.po-closing {
		display: grid;
		justify-items: center;
		gap: 1.5rem;
		padding: clamp(3rem, 8vw, 6rem) 1.25rem clamp(5rem, 10vw, 7rem);
		text-align: center;
	}
	.po-closing-plate {
		width: min(100%, 34rem);
	}
	.po-closing-plate :global(.po-plate) {
		--paint-delay: 0.2s;
	}
	.po-closing-title {
		font-family: var(--po-display);
		font-weight: 400;
		font-size: 11cqi;
		line-height: 1.05;
		color: var(--po-text);
	}
	.po-closing-plate :global(.po-closing-sprig) {
		width: 30cqi;
		margin-top: 2.4cqi;
	}
	.po-closing-text {
		max-width: 32rem;
		color: var(--po-muted);
		font-size: 1.0625rem;
	}
	.po-closing-sign {
		display: grid;
		gap: 0.2rem;
		font-family: var(--po-sans);
		font-size: 0.75rem;
		letter-spacing: 0.08em;
		color: var(--po-muted);
	}
	.po-closing-sign span {
		font-family: var(--po-display);
		font-size: 1.6rem;
		letter-spacing: 0;
		color: var(--po-text);
	}

	/* Lightbox */
	.po-lightbox {
		width: min(100vw - 1.5rem, 64rem);
		max-width: none;
		max-height: calc(100svh - 1.5rem);
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: #ffffff;
		overflow: visible;
	}
	.po-lightbox::backdrop {
		background: rgba(14, 24, 52, 0.9);
		backdrop-filter: blur(4px);
	}
	.po-lightbox-inner {
		display: grid;
		gap: 0.75rem;
	}
	.po-lightbox-bar,
	.po-lightbox-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.po-lightbox-nav {
		justify-content: center;
	}
	.po-lightbox .po-label {
		color: #dce4f3;
	}
	.po-lightbox-figure {
		padding: 6px;
		border-radius: 6px;
		background: linear-gradient(135deg, #f1e3b9, #b8964f 30%, #8a6a30 50%, #e7d29c 70%, #b08d4c);
	}
	.po-lightbox-figure img {
		width: 100%;
		max-height: calc(100svh - 10rem);
		object-fit: contain;
		background: #0e1834;
		border-radius: 3px;
	}
	.po-round {
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		padding: 0;
		border-radius: 50%;
		border: 1.5px solid rgba(220, 228, 243, 0.6);
		background: rgba(255, 255, 255, 0.06);
		color: #ffffff;
		cursor: pointer;
		transition: background-color 0.3s ease;
	}
	.po-round:hover {
		background: rgba(255, 255, 255, 0.16);
	}
	.po-round svg {
		width: 1.25rem;
		height: 1.25rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* Music */
	.po-music {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 15;
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		padding: 0;
		border-radius: 50%;
		border: 3px solid transparent;
		background:
			radial-gradient(circle, #ffffff 55%, #eef2f9) padding-box,
			conic-gradient(from 200deg, #f1e3b9, #b8964f, #8a6a30, #e7d29c, #c9a96a, #f1e3b9) border-box;
		color: var(--po-cobalt);
		cursor: pointer;
		box-shadow: 0 10px 24px -12px rgba(28, 42, 74, 0.6);
	}
	.po-music svg {
		width: 1.35rem;
		height: 1.35rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
	}
	.po-music.is-playing svg {
		animation: po-spin 8s linear infinite;
	}
	@keyframes po-spin {
		to {
			rotate: 360deg;
		}
	}

	/* ───────── Responsive ───────── */
	@media (min-width: 640px) {
		.po-gallery-grid {
			--cols: var(--cols-md);
		}
		.po-gifts-grid {
			grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		}
	}
	@media (min-width: 760px) {
		.po-hero {
			grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
			align-items: center;
			column-gap: clamp(2rem, 5vw, 5rem);
		}
		.po-hero-plate {
			width: 100%;
			max-width: 32rem;
		}
		.po-hero-text {
			justify-items: start;
			text-align: left;
		}
		.po-hero-names {
			justify-items: start;
			font-size: clamp(3rem, 6.4vw, 5rem);
		}
		.po-hero-text :global(.po-hero-sprig) {
			margin-left: -0.5rem;
		}
		.po-quote {
			grid-column: 1 / -1;
		}
		.po-couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: start;
			column-gap: clamp(1rem, 3vw, 3rem);
		}
		.po-couple-amp {
			align-self: center;
			margin-top: -6rem;
		}
		.po-person-medal {
			width: min(100%, 18.5rem);
		}
		.po-events-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.po-story-list {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: 7rem;
			row-gap: 3rem;
		}
		.po-story-vine {
			left: calc(50% - 1rem);
		}
		.po-story-item {
			padding-left: 0;
		}
		.po-story-item.is-right {
			margin-top: 9rem;
			margin-bottom: -9rem;
		}
		.po-story-blossom {
			top: 2.5rem;
			left: auto;
			right: calc(-3.5rem - 2rem);
			width: 4rem;
			height: 4rem;
		}
		.po-story-item.is-right .po-story-blossom {
			right: auto;
			left: calc(-3.5rem - 2rem);
		}
		.po-story-spray {
			top: 6.25rem;
			left: auto;
			right: calc(-3.5rem - 1.75rem);
		}
		.po-story-item.is-right .po-story-spray {
			right: auto;
			left: calc(-3.5rem - 1.75rem);
		}
		.po-story-list:has(.po-story-item.is-right:last-child) {
			padding-bottom: 9rem;
		}
	}
	@media (min-width: 1024px) {
		.po-gallery-grid {
			--cols: var(--cols-lg);
		}
		.po-letters {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		}
	}
	/* Short landscape screens (phones turned sideways): plate and invitation side by side. */
	@media (orientation: landscape) and (max-height: 560px) {
		.po-cover-stage {
			grid-template-columns: auto minmax(0, 18rem);
			align-items: center;
			justify-content: center;
			column-gap: 2rem;
		}
		.po-cover-plate {
			width: min(calc(100svh - 2.5rem), 60vw);
			min-width: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.porselen-theme :global([data-reveal]) {
			transition: none;
		}
		.porselen-theme :global([data-reveal]:not(.is-in)) {
			opacity: 1;
			transform: none;
		}
		.po-cover-plate,
		.po-cover-names,
		.po-cover-date,
		.po-cover-invite,
		.po-cover-ground,
		.po-branch,
		.po-cover.is-leaving,
		.po-cover.is-leaving .po-cover-invite,
		.po-cover.is-leaving .po-branch,
		.po-music.is-playing svg {
			animation: none;
		}
		.po-branch {
			opacity: 0.85;
			translate: none;
		}
		.po-button,
		.po-button::after,
		.po-gallery-item :global(.po-gallery-tile),
		.po-gallery-frame img,
		.po-story-blossom {
			transition: none;
		}
		.po-story-item:not(.is-in) .po-story-blossom,
		.po-story-item:not(.is-in) .po-story-spray {
			scale: 1;
		}
		.po-story-spray {
			transition: none;
		}
	}
</style>
