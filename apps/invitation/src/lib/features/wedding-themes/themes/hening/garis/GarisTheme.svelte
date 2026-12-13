<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import { spine } from './garis-spine.js';
	import { DRAWING_PATH, DRAWING_VIEWBOX, pullThread } from './garis-thread.js';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	/** Length of the "pull": the drawing unravels into the spine, then the page appears. */
	const OPEN_MS = 1350;

	let drawing = $state<SVGPathElement>();
	let threadPath = $state<SVGPathElement>();
	let coverAxis = $state<HTMLElement>();
	let thread = $state<'off' | 'on' | 'fading'>('off');
	let pulling = false;
	let cancelPull = () => {};
	let fadeTimer = 0;

	async function openInvitation() {
		if (pulling || kit.opening || kit.opened) return;
		pulling = true;
		if (!kit.reducedMotion && drawing && coverAxis) {
			thread = 'on';
			await tick();
			if (threadPath)
				cancelPull = pullThread(
					drawing,
					threadPath,
					coverAxis.getBoundingClientRect().left,
					OPEN_MS - 60
				);
		}
		await kit.open({ delay: OPEN_MS });
		if (thread === 'on') {
			thread = 'fading';
			fadeTimer = window.setTimeout(() => (thread = 'off'), 1600);
		}
	}

	onMount(() => () => {
		cancelPull();
		window.clearTimeout(fadeTimer);
	});

	const drawSpine = spine({ reducedMotion: () => kit.reducedMotion });
</script>

<main class="garis-theme">
	{#if kit.coverVisible}
		<section class="g-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
			<span class="g-axis" bind:this={coverAxis} aria-hidden="true"></span>
			<svg
				class="g-drawing"
				viewBox={DRAWING_VIEWBOX}
				aria-hidden="true"
				focusable="false"
				class:is-hidden={thread !== 'off'}
			>
				<path bind:this={drawing} d={DRAWING_PATH} pathLength="1000" />
			</svg>
			<div class="g-cover-text">
				<p class="g-eyebrow g-cover-eyebrow">The Wedding of</p>
				<h1 class="g-cover-names">
					<span>{kit.groom}</span>
					<span class="g-cover-amp">&amp;</span>
					<span>{kit.bride}</span>
				</h1>
				<p class="g-cover-date">{kit.eventDate.date}</p>
				<div class="g-cover-guest">
					<p>Kepada Bapak/Ibu/Saudara/i</p>
					{#if kit.recipient}<p class="g-cover-recipient">{kit.recipient}</p>{/if}
				</div>
				<button
					type="button"
					class="g-button g-open"
					onclick={openInvitation}
					disabled={kit.opening}>Buka Undangan</button
				>
			</div>
		</section>
	{/if}

	{#if thread !== 'off'}
		<svg
			class="g-thread"
			class:is-fading={thread === 'fading'}
			aria-hidden="true"
			focusable="false"
		>
			<path bind:this={threadPath} />
		</svg>
	{/if}

	{#if kit.opened}
		<div class="g-content" tabindex="-1" {@attach kit.reveal} {@attach drawSpine}>
			<span class="g-axis" data-spine-axis aria-hidden="true"></span>
			<svg class="g-spine" data-spine-svg aria-hidden="true" focusable="false">
				<path class="g-spine-line" data-spine-line />
				<g class="g-spine-tip" data-spine-tip>
					<circle class="g-spine-halo" r="7" />
					<circle class="g-spine-dot" r="2.4" />
				</g>
			</svg>

			<section class="g-hero" aria-label="Pembuka">
				<div class="g-hero-stage">
					<p class="g-eyebrow g-hero-eyebrow" data-reveal>The Wedding of</p>
					<h2 class="g-hero-names" data-reveal>
						<span class="g-hero-name g-hero-name--a">{kit.groom}</span>
						<span class="g-hero-amp" data-spine="oval">&amp;</span>
						<span class="g-hero-name g-hero-name--b">{kit.bride}</span>
					</h2>
					<p class="g-hero-date" data-reveal>{kit.eventDate.date}</p>
					<p class="g-hero-cue" aria-hidden="true">Ikuti garisnya</p>
				</div>
				{#if wedding.cover_url || wedding.quote}
					<div class="g-split g-hero-body">
						{#if wedding.cover_url}
							<figure class="g-photo g-hero-photo" data-spine="frame" data-reveal>
								<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
								<span class="g-tint" aria-hidden="true"></span>
							</figure>
						{/if}
						{#if wedding.quote}
							<blockquote class="g-quote" data-reveal>
								<p>{wedding.quote}</p>
							</blockquote>
						{/if}
					</div>
				{/if}
			</section>

			<section class="g-section g-couple" aria-labelledby="{uid}-couple">
				<h2 id="{uid}-couple" class="g-heading" data-reveal>
					<span data-spine="oval">Mempelai</span>
				</h2>
				<div class="g-split g-couple-grid">
					{#each kit.people as person (person.key)}
						<article class="g-person g-person--{person.key}" aria-label={person.role} data-reveal>
							<figure class="g-photo g-photo--framed g-portrait">
								{#if person.photo}
									<img
										src={person.photo}
										alt={person.name}
										loading="lazy"
										decoding="async"
										width="480"
										height="640"
									/>
									<span class="g-tint" aria-hidden="true"></span>
								{:else}
									<span class="g-initial" aria-hidden="true">{person.name.charAt(0)}</span>
								{/if}
							</figure>
							<p class="g-eyebrow">{person.role}</p>
							<h3 class="g-person-name">{person.name}</h3>
							{#if person.parents}
								<p class="g-parents">{person.relationship}<br />{person.parents}</p>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<section class="g-section g-events" aria-labelledby="{uid}-events">
				<h2 id="{uid}-events" class="g-heading" data-reveal>
					<span data-spine="oval">Waktu &amp; Tempat</span>
				</h2>
				{#if kit.targetDate}
					<div class="g-countdown" role="timer" aria-label="Hitung mundur hari bahagia" data-reveal>
						{#each kit.countdownItems as item (item.label)}
							<div class="g-count">
								<strong>{pad(item.value)}</strong><span>{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				<div class="g-rings" data-spine="rings" aria-hidden="true"></div>
				<div class="g-split g-event-grid">
					{#each kit.events as event (event.key)}
						<article class="g-event g-event--{event.key}" data-reveal>
							<h3 class="g-event-title">{event.label}</h3>
							{#if event.calendar}
								<p class="g-event-day">
									<span class="g-event-num">{event.calendar.day}</span>
									<span class="g-event-cal"
										>{event.calendar.weekday}<br />{event.calendar.monthYear}</span
									>
								</p>
							{:else}
								<p class="g-event-date">{event.date.date}</p>
							{/if}
							<p class="g-event-time">{event.date.time}</p>
							{#if event.address}<p class="g-event-address">{event.address}</p>{/if}
							{#if event.maps}
								<a class="g-link" href={event.maps} target="_blank" rel="noopener noreferrer"
									>Buka Google Maps</a
								>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			{#if wedding.stories.length}
				<section class="g-section g-story" aria-labelledby="{uid}-story">
					<h2 id="{uid}-story" class="g-heading" data-reveal>
						<span data-spine="oval">Kisah Kami</span>
					</h2>
					<ol class="g-chapters">
						{#each wedding.stories as story, index (story.id)}
							<li
								class="g-chapter"
								class:is-flip={index % 2 === 1}
								class:no-photo={!story.image_url}
								data-reveal
							>
								{#if story.image_url}
									<figure class="g-photo g-photo--framed g-chapter-photo">
										<img
											src={story.image_url}
											alt=""
											loading="lazy"
											decoding="async"
											width="640"
											height="480"
										/>
										<span class="g-tint" aria-hidden="true"></span>
									</figure>
								{/if}
								<div class="g-chapter-text">
									<span class="g-knot" data-spine="knot" aria-hidden="true"></span>
									<p class="g-eyebrow g-chapter-index">
										{String(index + 1).padStart(2, '0')}{#if story.date}<span>
												· {formatStoryDate(story.date)}</span
											>{/if}
									</p>
									<h3 class="g-chapter-title">{story.title}</h3>
									<p class="g-chapter-body">{story.content}</p>
								</div>
							</li>
						{/each}
					</ol>
				</section>
			{/if}

			{#if wedding.gallery.length}
				<section class="g-section g-gallery" aria-labelledby="{uid}-gallery">
					<h2 id="{uid}-gallery" class="g-heading" data-reveal>
						<span data-spine="oval">Galeri</span>
					</h2>
					<div class="g-gallery-grid" data-spine="weave">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="g-shot g-photo"
								data-spine-cell
								data-reveal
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
								<span class="g-tint" aria-hidden="true"></span>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<section class="g-section g-rsvp" aria-labelledby="{uid}-rsvp">
				<h2 id="{uid}-rsvp" class="g-heading" data-reveal>
					<span data-spine="oval">Konfirmasi Kehadiran</span>
				</h2>
				<div class="g-split g-aside">
					<p class="g-lede" data-reveal>
						Mohon kesediaan Bapak/Ibu/Saudara/i untuk mengabarkan kehadiran, agar kami dapat
						menyambut dengan sebaik-baiknya.
					</p>
					<div class="g-panel" data-reveal>
						{#if rsvp.loading}
							<p class="g-panel-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<div class="g-personal">
								<svg class="g-envelope" viewBox="0 0 120 72" aria-hidden="true" focusable="false">
									<path
										d="M4 60C4 40 4 22 6 8C38 10 82 9 114 8C116 26 116 46 114 64C80 66 40 66 6 64L56 36C58 34.6 61 34.6 63 36L114 64M6 8L54 42C58 45 62 45 66 42L114 8"
									/>
								</svg>
								<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
								<p class="g-panel-note">
									Tautan pribadi dikirimkan langsung oleh kedua mempelai kepada setiap tamu.
								</p>
							</div>
						{:else if !rsvp.guest}
							<p class="g-alert" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="g-button" onclick={rsvp.loadGuest}>Coba lagi</button>
						{:else}
							<form class="g-form" onsubmit={rsvp.submit}>
								<div class="g-field">
									<label for="{uid}-guest-name">Nama tamu</label>
									<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="g-choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="g-choice" class:chosen={rsvp.attendance === 'attending'}
										><input
											type="radio"
											name="{uid}-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/><span>Ya, saya hadir</span></label
									>
									<label class="g-choice" class:chosen={rsvp.attendance === 'not_attending'}
										><input
											type="radio"
											name="{uid}-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/><span>Maaf, tidak bisa hadir</span></label
									>
								</fieldset>
								<div class="g-field">
									<span class="g-field-head">
										<label for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="g-counter">{rsvp.message.length}/1000</span>
									</span>
									<textarea
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button type="submit" class="g-button" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="g-alert" role="alert">{rsvp.errorMessage}</p>{/if}
								{#if rsvp.feedback}<p class="g-feedback" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</div>
			</section>

			<section class="g-section g-wishes-section" aria-labelledby="{uid}-wishes">
				<h2 id="{uid}-wishes" class="g-heading" data-reveal>
					<span data-spine="oval">Ucapan &amp; Doa</span>
				</h2>
				<div class="g-split g-aside">
					<p class="g-lede" data-reveal>
						Setiap doa yang Bapak/Ibu/Saudara/i titipkan akan kami simpan sebagai bekal perjalanan
						kami berdua.
					</p>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="g-wishes"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="g-wish">
								<h3>{wish.name}</h3>
								<span class="g-wish-status">{attendanceLabel(wish.rsvp_status)}</span>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="g-panel-note" role="status">
								Memuat ucapan...
							</p>{/if}
						{#if rsvp.messagesError}<p class="g-alert" role="alert">{rsvp.messagesError}</p>
							<button type="button" class="g-button" onclick={rsvp.retryMessages}>Coba lagi</button>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="g-panel-note">
								Belum ada ucapan.
							</p>{/if}
					</div>
				</div>
			</section>

			{#if kit.showGifts}
				<section class="g-section g-gift" aria-labelledby="{uid}-gift">
					<h2 id="{uid}-gift" class="g-heading" data-reveal>
						<span data-spine="oval">Tanda Kasih</span>
					</h2>
					<div class="g-split g-aside">
						<p class="g-lede" data-reveal>
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
						<div class="g-gift-list">
							{#each kit.gifts as gift, index (index)}
								<article class="g-gift-card" data-reveal>
									<h3 class="g-eyebrow">{gift.provider || gift.name}</h3>
									<p class="g-gift-number">{gift.number}</p>
									<p class="g-gift-owner">{gift.owner || gift.name}</p>
									<button type="button" class="g-link" onclick={() => kit.copyAccount(gift.number)}
										>Salin nomor rekening</button
									>
								</article>
							{/each}
							<p class="g-feedback" role="status">{kit.copyFeedback}</p>
						</div>
					</div>
				</section>
			{/if}

			<footer class="g-closing" aria-labelledby="{uid}-closing" data-reveal>
				<div class="g-heart" data-spine="heart" aria-hidden="true"></div>
				<h2 id="{uid}-closing" class="g-closing-title">Terima Kasih</h2>
				<p>
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="g-closing-names">{kit.couple}</p>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="g-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="g-lightbox-bar">
				<p class="g-eyebrow">
					{String(kit.galleryIndex + 1).padStart(2, '0')} / {String(
						wedding.gallery.length
					).padStart(2, '0')}
				</p>
				<button type="button" class="g-link" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<figure class="g-lightbox-figure">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</figure>
			{#if wedding.gallery.length > 1}
				<div class="g-lightbox-nav">
					<button type="button" class="g-link" onclick={kit.previousPhoto}>Sebelumnya</button>
					<span class="g-lightbox-rule" aria-hidden="true"></span>
					<button type="button" class="g-link" onclick={kit.nextPhoto}>Berikutnya</button>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}
			<button
				class="g-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 28 16" aria-hidden="true" focusable="false">
					<path d="M0 8C3.5 8 3.5 2 7 2S10.5 14 14 14 17.5 2 21 2 24.5 8 28 8" />
				</svg>
			</button>
		{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Garis Instrument Serif';
		src: url('/fonts/hening/garis-instrument-serif.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Garis Instrument Serif';
		src: url('/fonts/hening/garis-instrument-serif-italic.woff2') format('woff2');
		font-weight: 400;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Garis Manrope';
		src: url('/fonts/hening/garis-manrope.woff2') format('woff2');
		font-weight: 200 700;
		font-style: normal;
		font-display: swap;
	}

	/* ---------- Tokens ---------- */
	.garis-theme {
		--g-bg: #121614;
		--g-surface: #1a1f1c;
		--g-text: #ece7dd;
		--g-line: #e8e1d3;
		--g-sage: #8fa89a;
		--g-muted: #a4aba4;
		--g-hair: rgb(232 225 211 / 0.16);
		--g-serif: 'Garis Instrument Serif', 'Cormorant Garamond', 'Times New Roman', serif;
		--g-sans: 'Garis Manrope', 'Helvetica Neue', Arial, sans-serif;
		--g-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
		--spine-x: clamp(20px, 6vw, 40px);
		--pad-l: calc(var(--spine-x) + 30px);
		--pad-r: 22px;
		--gut: 0px;
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		background: var(--g-bg);
		color: var(--g-text);
		font-family: var(--g-sans);
		font-weight: 300;
		font-size: 16px;
		line-height: 1.7;
		-webkit-font-smoothing: antialiased;
		-moz-osx-font-smoothing: grayscale;
	}

	.garis-theme :where(h1, h2, h3, p, figure, blockquote, ol) {
		margin: 0;
		padding: 0;
	}

	.garis-theme :where(button, input, textarea) {
		font: inherit;
		color: inherit;
	}

	.garis-theme :where(a, button, input, textarea, [tabindex='0']):focus-visible {
		outline: 1px solid var(--g-sage);
		outline-offset: 4px;
	}

	.g-axis {
		position: absolute;
		top: 0;
		left: var(--spine-x);
		width: 0;
		height: 0;
		pointer-events: none;
	}

	.g-eyebrow {
		font-family: var(--g-sans);
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--g-sage);
		line-height: 1.6;
	}

	.g-button {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		min-height: 48px;
		padding: 0 30px;
		border: 1px solid rgb(232 225 211 / 0.55);
		border-radius: 999px;
		background: transparent;
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			background-color 0.4s var(--g-ease),
			color 0.4s var(--g-ease),
			border-color 0.4s var(--g-ease);
	}

	.g-button:hover:not(:disabled) {
		background: var(--g-line);
		border-color: var(--g-line);
		color: var(--g-bg);
	}

	.g-button:disabled {
		cursor: default;
		opacity: 0.6;
	}

	.g-link {
		display: inline-block;
		padding: 6px 0;
		border: 0;
		background:
			linear-gradient(var(--g-sage), var(--g-sage)) left bottom / 100% 1px no-repeat,
			transparent;
		color: var(--g-text);
		font-size: 12px;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		transition: background-size 0.5s var(--g-ease);
	}

	.g-link:hover {
		background-size: 30% 1px;
	}

	/* ---------- Cover ---------- */
	.g-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: grid;
		grid-template-rows: minmax(0, 1fr) auto;
		justify-items: center;
		align-items: end;
		gap: clamp(8px, 2.4vh, 28px);
		padding: clamp(24px, 6vh, 64px) 22px clamp(28px, 6vh, 64px);
		background:
			radial-gradient(120% 80% at 50% 38%, rgb(143 168 154 / 0.07), transparent 60%), var(--g-bg);
		overflow: hidden;
	}

	.g-drawing {
		width: min(100%, 720px, 86vh);
		max-height: 100%;
		aspect-ratio: 566 / 370;
		overflow: visible;
	}

	.g-drawing.is-hidden {
		visibility: hidden;
	}

	.g-drawing path {
		fill: none;
		stroke: var(--g-line);
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 1000 1000;
		stroke-dashoffset: 1000;
		animation: g-draw 2.1s cubic-bezier(0.5, 0.05, 0.3, 1) 0.15s forwards;
	}

	@keyframes g-draw {
		to {
			stroke-dashoffset: 0;
		}
	}

	.g-cover-text {
		display: grid;
		justify-items: center;
		text-align: center;
		transition:
			opacity 0.45s ease,
			transform 0.6s var(--g-ease);
	}

	.g-cover.is-leaving .g-cover-text {
		opacity: 0;
		transform: translateY(10px);
	}

	.g-cover-text > * {
		animation: g-rise 1.4s var(--g-ease) both;
	}

	.g-cover-eyebrow {
		animation-delay: 1.15s !important;
	}

	.g-cover-names {
		margin: 10px 0 6px;
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(46px, 7.2vw, 92px);
		line-height: 1;
		letter-spacing: -0.01em;
		animation-delay: 1.3s !important;
	}

	.g-cover-amp {
		font-style: italic;
		color: var(--g-sage);
		padding: 0 0.06em;
	}

	.g-cover-names span:last-child {
		font-style: italic;
	}

	.g-cover-date {
		font-size: 13px;
		letter-spacing: 0.16em;
		color: var(--g-muted);
		animation-delay: 1.45s !important;
	}

	.g-cover-guest {
		margin: clamp(18px, 3.4vh, 34px) 0 clamp(16px, 2.6vh, 26px);
		font-size: 13px;
		color: var(--g-muted);
		animation-delay: 1.6s !important;
	}

	.g-cover-recipient {
		margin-top: 2px;
		font-family: var(--g-serif);
		font-size: 26px;
		line-height: 1.25;
		color: var(--g-text);
	}

	.g-open {
		animation-delay: 1.75s !important;
	}

	@media (max-width: 899px) {
		/* On phones the drawing bleeds off both edges so the faces stay large. */
		.g-drawing {
			justify-self: start;
			width: min(134vw, 640px);
			margin-left: calc(50% - min(67vw, 320px));
		}
	}

	@keyframes g-rise {
		from {
			opacity: 0;
			transform: translateY(14px);
		}
	}

	.g-thread {
		position: fixed;
		inset: 0;
		z-index: 41;
		width: 100%;
		height: 100%;
		overflow: visible;
		pointer-events: none;
	}

	.g-thread path {
		fill: none;
		stroke: var(--g-line);
		stroke-width: 1.4;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.g-thread.is-fading {
		opacity: 0;
		transition: opacity 1.4s ease 0.15s;
	}

	/* ---------- Content + spine ---------- */
	.g-content {
		position: relative;
		overflow-x: clip;
	}

	.g-content:focus {
		outline: none;
	}

	.g-spine {
		position: absolute;
		top: 0;
		left: 0;
		z-index: 2;
		overflow: visible;
		pointer-events: none;
	}

	.g-spine-line {
		fill: none;
		stroke: var(--g-line);
		stroke-width: 1.35;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.g-spine-tip {
		transition: opacity 0.4s ease;
	}

	.g-spine-halo {
		fill: var(--g-sage);
		opacity: 0.22;
	}

	.g-spine-dot {
		fill: var(--g-line);
	}

	.garis-theme [data-reveal] {
		transition:
			opacity 1.2s var(--g-ease),
			transform 1.2s var(--g-ease);
	}

	.garis-theme [data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translateY(18px);
	}

	.g-split {
		display: grid;
		gap: 56px;
	}

	.g-section {
		position: relative;
		padding: clamp(96px, 15vh, 140px) var(--pad-r) clamp(56px, 8vh, 88px) var(--pad-l);
	}

	.g-heading {
		margin-bottom: clamp(64px, 10vh, 104px);
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(40px, 11.5vw, 60px);
		line-height: 1.02;
		letter-spacing: -0.005em;
	}

	.g-heading span {
		display: inline-block;
	}

	.g-lede {
		max-width: 30em;
		font-family: var(--g-serif);
		font-size: 22px;
		line-height: 1.45;
		color: var(--g-text);
	}

	/* Photos: warm monochrome that blooms into colour when revealed. */
	.g-photo {
		position: relative;
		display: block;
	}

	.g-photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	.g-tint {
		position: absolute;
		inset: 0;
		background: #8f8574;
		mix-blend-mode: color;
		pointer-events: none;
		transition: opacity 2.6s ease 0.35s;
	}

	.garis-theme .is-in .g-tint,
	.garis-theme .is-in.g-photo .g-tint {
		opacity: 0.1;
	}

	.g-photo--framed::before {
		content: '';
		position: absolute;
		inset: -11px;
		border: 1px solid rgb(232 225 211 / 0.42);
		clip-path: inset(0 100% 100% 0);
		transition: clip-path 1.8s var(--g-ease) 0.25s;
		pointer-events: none;
	}

	.garis-theme .is-in .g-photo--framed::before {
		clip-path: inset(0 0 0 0);
	}

	/* ---------- Hero ---------- */
	.g-hero-stage {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 100vh;
		min-height: 100svh;
		padding: 96px var(--pad-r) 112px var(--pad-l);
	}

	.g-hero-names {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		margin: 22px 0 26px;
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(78px, 25vw, 132px);
		line-height: 0.9;
		letter-spacing: -0.02em;
	}

	.g-hero-name--b {
		font-style: italic;
	}

	.g-hero-amp {
		margin: 0.16em 0 0.2em 0.12em;
		font-style: italic;
		font-size: 0.42em;
		line-height: 1;
		color: var(--g-sage);
	}

	.g-hero-date {
		font-size: 14px;
		letter-spacing: 0.14em;
		color: var(--g-muted);
	}

	.g-hero-cue {
		position: absolute;
		bottom: 34px;
		left: calc(var(--spine-x) + 18px);
		font-size: 10px;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: rgb(164 171 164 / 0.8);
		animation: g-rise 1.4s var(--g-ease) 1.2s both;
	}

	.g-hero-body {
		padding: 40px var(--pad-r) 24px var(--pad-l);
		gap: 132px;
	}

	.g-hero-photo {
		aspect-ratio: 4 / 5;
		width: 100%;
		max-width: 460px;
	}

	.g-quote p {
		font-family: var(--g-serif);
		font-style: italic;
		font-size: 21px;
		line-height: 1.5;
		color: var(--g-text);
	}

	/* ---------- Couple ---------- */
	.g-couple-grid {
		gap: 88px;
	}

	.g-person {
		display: grid;
		justify-items: start;
		gap: 10px;
	}

	.g-portrait {
		width: min(78%, 300px);
		aspect-ratio: 3 / 4;
		margin: 11px 0 26px 11px;
		background: var(--g-surface);
	}

	.g-initial {
		display: grid;
		place-items: center;
		height: 100%;
		font-family: var(--g-serif);
		font-style: italic;
		font-size: 128px;
		color: var(--g-sage);
	}

	.g-person-name {
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(40px, 11vw, 56px);
		line-height: 1.02;
	}

	.g-parents {
		margin-top: 6px;
		color: var(--g-muted);
		font-size: 15px;
	}

	/* ---------- Events ---------- */
	.g-countdown {
		display: grid;
		grid-template-columns: 1.3fr repeat(3, minmax(0, 1fr));
		column-gap: 10px;
		max-width: 420px;
	}

	.g-count {
		display: grid;
		justify-items: start;
		gap: 2px;
	}

	.g-count strong {
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(40px, 11.5vw, 58px);
		line-height: 1;
		font-variant-numeric: tabular-nums lining-nums;
	}

	.g-count span {
		font-size: 10px;
		font-weight: 500;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--g-sage);
	}

	.g-rings {
		height: 232px;
	}

	.g-event-grid {
		gap: 72px;
	}

	.g-event {
		display: grid;
		justify-items: start;
		align-content: start;
	}

	.g-event-title {
		font-family: var(--g-serif);
		font-weight: 400;
		font-style: italic;
		font-size: 36px;
		line-height: 1.1;
	}

	.g-event-day {
		display: flex;
		align-items: center;
		gap: 16px;
		margin: 18px 0 10px;
	}

	.g-event-num {
		font-family: var(--g-serif);
		font-size: 96px;
		line-height: 0.85;
	}

	.g-event-cal {
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		line-height: 1.9;
		color: var(--g-muted);
	}

	.g-event-date {
		margin: 14px 0 6px;
		font-family: var(--g-serif);
		font-size: 24px;
	}

	.g-event-time {
		font-size: 15px;
		letter-spacing: 0.1em;
	}

	.g-event-address {
		max-width: 22em;
		margin: 10px 0 18px;
		color: var(--g-muted);
		font-size: 15px;
		line-height: 1.6;
	}

	/* ---------- Story ---------- */
	.g-chapters {
		display: grid;
		gap: 104px;
		list-style: none;
	}

	.g-chapter {
		display: grid;
		gap: 34px;
	}

	.g-chapter-photo {
		aspect-ratio: 4 / 3;
		width: calc(100% - 11px);
		margin: 11px 0 0 11px;
	}

	.g-chapter-text {
		position: relative;
		display: grid;
		gap: 12px;
	}

	.g-knot {
		position: absolute;
		top: 0;
		left: 0;
		width: 20px;
		height: 20px;
	}

	.g-chapter-index span {
		color: var(--g-muted);
	}

	.g-chapter-title {
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(32px, 9vw, 44px);
		line-height: 1.05;
	}

	.g-chapter-body {
		max-width: 30em;
		color: var(--g-muted);
	}

	/* ---------- Gallery ---------- */
	.g-gallery-grid {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		column-gap: 40px;
		row-gap: 44px;
	}

	.g-shot {
		aspect-ratio: 3 / 4;
		padding: 0;
		border: 0;
		background: var(--g-surface);
		overflow: hidden;
		cursor: zoom-in;
	}

	.g-shot img {
		transition: transform 1.2s var(--g-ease);
	}

	.g-shot:hover img {
		transform: scale(1.035);
	}

	.g-shot:nth-child(even) {
		transition-delay: 0.12s;
	}

	/* ---------- RSVP / wishes / gift ---------- */
	.g-panel {
		padding: 30px 24px;
		border: 1px solid var(--g-hair);
		background: var(--g-surface);
	}

	.g-panel-note {
		color: var(--g-muted);
		font-size: 14px;
	}

	.g-personal {
		display: grid;
		gap: 14px;
	}

	.g-personal > p:first-of-type {
		font-family: var(--g-serif);
		font-size: 25px;
		line-height: 1.3;
	}

	.g-envelope {
		width: 92px;
		margin-bottom: 8px;
		overflow: visible;
	}

	.g-envelope path {
		fill: none;
		stroke: var(--g-sage);
		stroke-width: 1.2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	.g-alert {
		margin-bottom: 16px;
		color: #e5b9a8;
	}

	.g-feedback {
		color: var(--g-sage);
		font-size: 14px;
	}

	.g-form {
		display: grid;
		gap: 26px;
	}

	.g-field {
		display: grid;
		gap: 6px;
	}

	.g-field label,
	.g-choices legend {
		font-size: 11px;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--g-sage);
	}

	.g-field-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}

	.g-counter {
		font-size: 12px;
		color: var(--g-muted);
		font-variant-numeric: tabular-nums;
	}

	.g-field input,
	.g-field textarea {
		width: 100%;
		padding: 10px 0;
		border: 0;
		border-bottom: 1px solid rgb(232 225 211 / 0.35);
		background: transparent;
		font-size: 16px;
		resize: vertical;
	}

	.g-field input[readonly] {
		font-family: var(--g-serif);
		font-size: 24px;
	}

	.g-field textarea:focus-visible,
	.g-field input:focus-visible {
		outline: none;
		border-bottom-color: var(--g-sage);
	}

	.g-choices {
		display: grid;
		gap: 10px;
		margin: 0;
		padding: 0;
		border: 0;
	}

	.g-choices legend {
		margin-bottom: 10px;
		padding: 0;
	}

	.g-choice {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 13px 16px;
		border: 1px solid var(--g-hair);
		border-radius: 999px;
		cursor: pointer;
		transition: border-color 0.3s ease;
	}

	.g-choice.chosen {
		border-color: var(--g-sage);
	}

	.g-choice input {
		appearance: none;
		flex: none;
		width: 16px;
		height: 16px;
		margin: 0;
		border: 1px solid var(--g-line);
		border-radius: 50%;
		background: radial-gradient(circle, var(--g-sage) 0 4px, transparent 4.5px) center / 0 0
			no-repeat;
		transition: background-size 0.3s var(--g-ease);
	}

	.g-choice input:checked {
		background-size: 100% 100%;
	}

	.g-wishes {
		max-height: 30rem;
		overflow-y: auto;
		padding-right: 10px;
		border-top: 1px solid var(--g-hair);
		scrollbar-width: thin;
		scrollbar-color: rgb(232 225 211 / 0.25) transparent;
	}

	.g-wish {
		display: grid;
		gap: 4px;
		padding: 22px 0;
		border-bottom: 1px solid var(--g-hair);
	}

	.g-wish h3 {
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: 24px;
		line-height: 1.2;
	}

	.g-wish-status {
		font-size: 10px;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--g-sage);
	}

	.g-wish p {
		margin-top: 4px;
		color: var(--g-muted);
		font-size: 15px;
		overflow-wrap: anywhere;
	}

	.g-wishes > .g-panel-note,
	.g-wishes > .g-alert {
		padding: 22px 0;
	}

	.g-gift-list {
		display: grid;
		gap: 20px;
	}

	.g-gift-card {
		display: grid;
		justify-items: start;
		gap: 4px;
		padding: 26px 24px 20px;
		border: 1px solid var(--g-hair);
	}

	.g-gift-number {
		margin-top: 8px;
		font-size: 26px;
		font-weight: 300;
		letter-spacing: 0.08em;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}

	.g-gift-owner {
		margin-bottom: 12px;
		color: var(--g-muted);
		font-size: 14px;
	}

	/* ---------- Closing ---------- */
	.g-closing {
		display: grid;
		justify-items: center;
		gap: 18px;
		padding: clamp(96px, 14vh, 140px) var(--pad-r) clamp(140px, 26vh, 240px) var(--pad-l);
		text-align: center;
	}

	.g-heart {
		width: 150px;
		height: 132px;
		margin-bottom: 30px;
	}

	.g-closing-title {
		font-family: var(--g-serif);
		font-weight: 400;
		font-size: clamp(48px, 14vw, 88px);
		line-height: 1;
	}

	.g-closing p {
		max-width: 30em;
		color: var(--g-muted);
	}

	.g-closing .g-closing-names {
		margin-top: 18px;
		font-family: var(--g-serif);
		font-style: italic;
		font-size: 30px;
		color: var(--g-text);
	}

	/* ---------- Lightbox ---------- */
	.g-lightbox {
		width: 100vw;
		max-width: none;
		height: 100vh;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: #0d100e;
		color: var(--g-text);
	}

	.g-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
	}

	.g-lightbox::backdrop {
		background: rgb(0 0 0 / 0.6);
	}

	.g-lightbox-bar,
	.g-lightbox-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		padding: 18px 22px;
	}

	.g-lightbox-nav {
		justify-content: center;
		padding-bottom: 26px;
	}

	.g-lightbox-rule {
		width: 56px;
		height: 1px;
		background: var(--g-hair);
	}

	.g-lightbox-figure {
		display: grid;
		place-items: center;
		min-height: 0;
		padding: 0 16px;
	}

	.g-lightbox-figure img {
		width: auto;
		height: auto;
		max-width: 100%;
		max-height: calc(100vh - 150px);
		max-height: calc(100dvh - 150px);
		object-fit: contain;
	}

	/* ---------- Music ---------- */
	.g-music {
		position: fixed;
		right: 18px;
		bottom: 18px;
		z-index: 30;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		padding: 0;
		border: 1px solid rgb(232 225 211 / 0.35);
		border-radius: 50%;
		background: rgb(18 22 20 / 0.82);
		backdrop-filter: blur(6px);
		cursor: pointer;
	}

	.g-music svg {
		width: 24px;
		overflow: visible;
	}

	.g-music path {
		fill: none;
		stroke: var(--g-line);
		stroke-width: 1.3;
		stroke-linecap: round;
		stroke-dasharray: 4 3;
	}

	.g-music.is-playing path {
		animation: g-flow 1.2s linear infinite;
	}

	@keyframes g-flow {
		to {
			stroke-dashoffset: -14;
		}
	}

	/* ---------- Desktop: the line divides every spread ---------- */
	@media (min-width: 900px) {
		.garis-theme {
			--spine-x: 50%;
			--gut: clamp(56px, 6vw, 92px);
			--pad-l: max(56px, calc((100% - 1240px) / 2));
			--pad-r: var(--pad-l);
		}

		.g-split {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: calc(var(--gut) * 2);
		}

		.g-heading {
			text-align: center;
			font-size: clamp(56px, 5.6vw, 84px);
		}

		.g-hero-stage {
			display: grid;
			align-content: center;
			padding-top: 72px;
		}

		.g-hero-eyebrow {
			width: calc(50% - var(--gut));
			text-align: right;
		}

		.g-hero-names {
			display: grid;
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			column-gap: calc(var(--gut) * 0.75);
			margin: 28px 0;
			font-size: clamp(104px, 11vw, 176px);
		}

		.g-hero-name--a {
			justify-self: end;
			margin-bottom: 0.62em;
		}

		.g-hero-name--b {
			justify-self: start;
			margin-top: 0.62em;
		}

		.g-hero-amp {
			margin: 0;
			font-size: 0.36em;
		}

		.g-hero-date {
			margin-left: calc(50% + var(--gut));
		}

		.g-hero-cue {
			left: calc(50% + 22px);
		}

		.g-hero-body {
			align-items: center;
			padding-top: 64px;
			gap: 0 calc(var(--gut) * 2);
		}

		.g-hero-photo {
			justify-self: end;
		}

		.g-quote {
			max-width: 27em;
		}

		.g-quote p {
			font-size: clamp(22px, 1.9vw, 27px);
		}

		.g-person--groom {
			justify-items: end;
			text-align: right;
		}

		.g-person--groom .g-portrait {
			margin: 11px 11px 26px 0;
		}

		.g-portrait {
			width: min(100%, 340px);
		}

		.g-countdown {
			grid-template-columns: 1fr 1fr calc(var(--gut) * 2) 1fr 1fr;
			column-gap: 0;
			max-width: 920px;
			margin: 0 auto;
		}

		.g-count {
			justify-items: center;
		}

		.g-count:nth-child(3) {
			grid-column: 4;
		}

		.g-count:nth-child(4) {
			grid-column: 5;
		}

		.g-count strong {
			font-size: clamp(80px, 7.6vw, 120px);
		}

		.g-rings {
			height: 200px;
		}

		.g-event--akad {
			justify-items: end;
			text-align: right;
		}

		.g-event--akad .g-event-day {
			flex-direction: row-reverse;
		}

		.g-event-title {
			font-size: 44px;
		}

		.g-event-num {
			font-size: 128px;
		}

		.g-chapters {
			gap: 140px;
		}

		.g-chapter {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: calc(var(--gut) * 2);
			align-items: center;
		}

		.g-chapter-photo {
			max-width: 480px;
			justify-self: end;
			margin: 11px 11px 11px 0;
		}

		.g-chapter.is-flip .g-chapter-photo {
			grid-column: 2;
			grid-row: 1;
			justify-self: start;
			margin: 11px 0 11px 11px;
		}

		.g-chapter.is-flip .g-chapter-text {
			grid-column: 1;
			grid-row: 1;
			justify-items: end;
			text-align: right;
		}

		.g-chapter.no-photo .g-chapter-text {
			grid-column: 2;
		}

		.g-chapter.no-photo.is-flip .g-chapter-text {
			grid-column: 1;
		}

		.g-chapter-body {
			max-width: 26em;
		}

		.g-gallery-grid {
			column-gap: calc(var(--gut) * 2);
			row-gap: 72px;
			max-width: 1000px;
			margin: 0 auto;
		}

		.g-aside {
			align-items: start;
		}

		.g-aside > .g-lede {
			justify-self: end;
			max-width: 18em;
			padding-top: 6px;
			text-align: right;
			font-size: clamp(24px, 2vw, 30px);
		}

		.g-panel,
		.g-wishes,
		.g-gift-list {
			max-width: 500px;
		}

		.g-panel {
			padding: 40px 36px;
		}

		.g-heart {
			width: 190px;
			height: 168px;
		}
	}

	@media (min-width: 600px) and (max-width: 899px) {
		/* Tablets keep the margin line; the reading column stays a comfortable width. */
		.g-split,
		.g-chapters,
		.g-gallery-grid,
		.g-hero-stage > *,
		.g-heading {
			max-width: 600px;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.garis-theme [data-reveal],
		.garis-theme [data-reveal]:not(.is-in) {
			opacity: 1;
			transform: none;
			transition: none;
		}

		.g-drawing path {
			stroke-dashoffset: 0;
			animation: none;
		}

		.g-cover-text > *,
		.g-hero-cue {
			animation: none;
		}

		.g-tint {
			opacity: 0.1;
			transition: none;
		}

		.g-photo--framed::before {
			clip-path: none;
			transition: none;
		}

		.g-music.is-playing path {
			animation: none;
		}
	}
</style>
