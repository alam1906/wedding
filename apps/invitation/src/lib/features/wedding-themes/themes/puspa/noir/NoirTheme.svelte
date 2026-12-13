<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import NoirCover from './NoirCover.svelte';
	import NoirFrame from './NoirFrame.svelte';
	import NoirPainting from './NoirPainting.svelte';
	import NoirPetals from './NoirPetals.svelte';
	import NoirCandle from './NoirCandle.svelte';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	function roman(value: number) {
		const table: [number, string][] = [
			[1000, 'M'],
			[900, 'CM'],
			[500, 'D'],
			[400, 'CD'],
			[100, 'C'],
			[90, 'XC'],
			[50, 'L'],
			[40, 'XL'],
			[10, 'X'],
			[9, 'IX'],
			[5, 'V'],
			[4, 'IV'],
			[1, 'I']
		];
		let rest = Math.max(0, Math.floor(value));
		let out = '';
		for (const [n, s] of table) {
			while (rest >= n) {
				out += s;
				rest -= n;
			}
		}
		return out;
	}

	const year = $derived.by(() => {
		const date = new Date((kit.targetDate || '').replace(' ', 'T'));
		return Number.isNaN(date.getTime()) ? '' : roman(date.getFullYear());
	});
	const signature = $derived(`${kit.initials}${year ? ` · ${year}` : ''}`);

	/** Exhibition room numbers follow the sections that are actually shown. */
	const rooms = $derived(
		[
			'couple',
			'events',
			wedding.stories.length ? 'story' : '',
			wedding.gallery.length ? 'gallery' : '',
			'rsvp',
			'wishes',
			kit.showGifts ? 'gift' : ''
		].filter(Boolean)
	);
	const room = (key: string) => roman(rooms.indexOf(key) + 1);

	const galleryShapes = ['a', 'b', 'c', 'd', 'e', 'f'];
</script>

{#snippet plaque(key: string, id: string, title: string, caption: string)}
	<header class="pl-wrap" data-reveal>
		<span class="pl-wire" aria-hidden="true"></span>
		<div class="pl">
			<span class="pl-screw pl-screw-l" aria-hidden="true"></span>
			<span class="pl-screw pl-screw-r" aria-hidden="true"></span>
			<span class="pl-no">Ruang {room(key)}</span>
			<h2 {id}>{title}</h2>
			<span class="pl-cap">{caption}</span>
		</div>
	</header>
{/snippet}

{#snippet oil(src: string, alt: string, width: number, height: number)}
	<span class="oil">
		<img {src} {alt} {width} {height} loading="lazy" decoding="async" />
		<span class="oil-varnish" aria-hidden="true"></span>
		<span class="oil-lit" aria-hidden="true"></span>
	</span>
{/snippet}

<main class="noir-theme">
	{#if kit.coverVisible}
		<NoirCover {kit} {signature} {year} />
	{/if}

	{#if kit.opened}
		<div class="nx" tabindex="-1" {@attach kit.reveal}>
			<!-- ============================================================ hero -->
			<section class="hx" aria-labelledby="noir-hero-title">
				<div class="hx-art" aria-hidden="true">
					<NoirPainting name="grand" {signature} />
					<span class="hx-glow"></span>
				</div>
				<NoirPetals count={11} class="hx-petals" />
				<div class="hx-copy">
					<p class="hx-eyebrow">
						<span>Sebuah Pernikahan</span>
						{#if year}<span class="hx-year">{year}</span>{/if}
					</p>
					<h2 id="noir-hero-title" class="hx-names">
						<span class="hx-name">{kit.groom}</span>
						<span class="hx-amp">&amp;</span>
						<span class="hx-name hx-name-2">{kit.bride}</span>
					</h2>
					<p class="hx-date">{kit.eventDate.date}</p>
					<p class="hx-lede">
						Dengan penuh rasa syukur, kami mengundang Bapak/Ibu/Saudara/i untuk menyaksikan dan
						memberkati hari bahagia kami.
					</p>
					<span class="hx-scroll" aria-hidden="true"><span>Gulir</span></span>
				</div>
			</section>

			<!-- ============================================================ portrait + quote -->
			<section class="qx sx" aria-label="Potret dan kutipan">
				<figure class="qx-portrait" data-reveal>
					<NoirFrame size="lg" class="qx-frame">
						{#if wedding.cover_url}
							{@render oil(wedding.cover_url, kit.couple, 1200, 800)}
						{:else}
							<span class="qx-still"><NoirPainting name="single" /></span>
						{/if}
					</NoirFrame>
					<figcaption class="label-card">
						<span class="label-title">{kit.couple}</span>
						<span class="label-meta">Potret pasangan{year ? `, ${year}` : ''}</span>
					</figcaption>
				</figure>
				{#if wedding.quote}
					<blockquote class="qx-quote" data-reveal>
						<span class="qx-mark" aria-hidden="true">&ldquo;</span>
						<p>{wedding.quote}</p>
						<span class="qx-rule" aria-hidden="true"></span>
					</blockquote>
				{/if}
			</section>

			<!-- ============================================================ couple -->
			<section class="cx sx" aria-labelledby="noir-couple">
				{@render plaque('couple', 'noir-couple', 'Mempelai', 'Sepasang potret pendamping')}
				<div class="cx-pair">
					{#each kit.people as person, index (person.key)}
						{#if index === 1}
							<span class="cx-amp" aria-hidden="true" data-reveal>&amp;</span>
						{/if}
						<article class="cx-person cx-{person.key}" aria-label={person.role} data-reveal>
							<NoirFrame size="md" class="cx-frame">
								{#if person.photo}
									{@render oil(person.photo, person.name, 480, 640)}
								{:else}
									<span class="cx-initial" aria-hidden="true">{person.name.charAt(0)}</span>
								{/if}
							</NoirFrame>
							<div class="cx-label">
								<p class="cx-role">{person.role}</p>
								<h3>{person.name}</h3>
								{#if person.parents}
									<p class="cx-parents">
										<em>{person.relationship}</em><br />{person.parents}
									</p>
								{/if}
							</div>
						</article>
					{/each}
				</div>
			</section>

			<!-- ============================================================ events -->
			<section class="ex sx" aria-labelledby="noir-events">
				{@render plaque('events', 'noir-events', 'Waktu & Tempat', 'Dua momen dalam satu hari')}
				{#if kit.targetDate}
					<div class="cd" role="timer" aria-label="Hitung mundur hari bahagia" data-reveal>
						{#each kit.countdownItems as item (item.label)}
							<div class="cd-item">
								<NoirFrame size="sm" ornate={false}>
									<span class="cd-cell">
										<strong>{pad(item.value)}</strong>
										<span>{item.label}</span>
									</span>
								</NoirFrame>
							</div>
						{/each}
					</div>
				{/if}
				<div class="ev-list">
					{#each kit.events as event, index (event.key)}
						<article class="ev" data-reveal>
							<NoirCandle />
							<p class="ev-no">{index === 0 ? 'Acara Pertama' : 'Acara Kedua'}</p>
							<h3>{event.label}</h3>
							{#if event.calendar}
								<p class="ev-cal">
									<span class="ev-day">{event.calendar.day}</span>
									<span class="ev-meta">
										<span>{event.calendar.weekday}</span>
										<span>{event.calendar.monthYear}</span>
									</span>
								</p>
								<p class="ev-time">Pukul {event.date.time}</p>
							{:else}
								<p class="ev-time">{event.date.date}</p>
								<p class="ev-time">{event.date.time}</p>
							{/if}
							{#if event.address}<p class="ev-addr">{event.address}</p>{/if}
							{#if event.maps}
								<a class="ev-map" href={event.maps} target="_blank" rel="noopener noreferrer">
									<span>Buka Google Maps</span>
									<svg viewBox="0 0 24 12" aria-hidden="true" focusable="false"
										><path d="M0 6h22M17 1l5 5-5 5" fill="none" stroke="currentColor" /></svg
									>
								</a>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<!-- ============================================================ story -->
			{#if wedding.stories.length}
				<section class="st sx" aria-labelledby="noir-story">
					{@render plaque('story', 'noir-story', 'Kisah Kami', 'Rangkaian kisah dalam bingkai')}
					<ol class="st-list">
						{#each wedding.stories as story, index (story.id)}
							<li class="st-item" class:st-flip={index % 2 === 1} data-reveal>
								<div class="st-art">
									<NoirFrame size="md" ornate={index % 2 === 0}>
										{#if story.image_url}
											{@render oil(story.image_url, '', 640, 480)}
										{:else}
											<span class="st-still"><NoirPainting name="single" /></span>
										{/if}
									</NoirFrame>
								</div>
								<div class="st-text">
									<p class="st-cat">
										<span>Kat. {pad(index + 1)}</span>
										{#if story.date}<span class="st-date">{formatStoryDate(story.date)}</span>{/if}
									</p>
									<h3>{story.title}</h3>
									<p class="st-body">{story.content}</p>
								</div>
							</li>
						{/each}
					</ol>
				</section>
			{/if}

			<!-- ============================================================ gallery (salon hang) -->
			{#if wedding.gallery.length}
				<section class="gl sx" aria-labelledby="noir-gallery">
					{@render plaque('gallery', 'noir-gallery', 'Galeri', 'Koleksi kenangan kami')}
					<div class="gl-wall">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="gl-item gl-{galleryShapes[index % galleryShapes.length]}"
								data-reveal
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<NoirFrame size={index % 3 === 0 ? 'md' : 'sm'} ornate={index % 3 === 0}>
									<span class="gl-photo">
										{@render oil(photo.url, 'Foto ' + kit.couple + ' ' + (index + 1), 600, 800)}
									</span>
								</NoirFrame>
								<span class="gl-tag" aria-hidden="true">N° {index + 1}</span>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ============================================================ rsvp + wishes -->
			<div class="duo">
				<section class="rv sx" aria-labelledby="noir-rsvp">
					{@render plaque('rsvp', 'noir-rsvp', 'Konfirmasi Kehadiran', 'Buku tamu pameran')}
					<div class="panel rv-panel" data-reveal>
						{#if rsvp.loading}<p class="rv-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}<p class="rv-note">
								Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
							</p>
						{:else if !rsvp.guest}
							<p class="rv-note" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="btn-ghost" onclick={rsvp.loadGuest}>Coba lagi</button>
						{:else}
							<form class="rv-form" onsubmit={rsvp.submit}>
								<div class="field">
									<label for="noir-guest-name">Nama tamu</label>
									<input id="noir-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="rv-choice" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<div class="rv-options">
										<label class:chosen={rsvp.attendance === 'attending'}
											><input
												type="radio"
												name="noir-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/><span class="rv-token" aria-hidden="true"></span>Ya, saya hadir</label
										>
										<label class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="noir-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span class="rv-token" aria-hidden="true"></span>Maaf, tidak bisa hadir</label
										>
									</div>
								</fieldset>
								<div class="field">
									<span class="field-row">
										<label for="noir-message">Ucapan &amp; Doa</label>
										<span class="field-count">{rsvp.message.length}/1000</span>
									</span>
									<textarea
										id="noir-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}
										placeholder="Tuliskan doa dan ucapan Anda…"></textarea>
								</div>
								<button type="submit" class="btn-brass" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="rv-msg rv-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="rv-msg" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="wx sx" aria-labelledby="noir-wishes">
					{@render plaque('wishes', 'noir-wishes', 'Ucapan & Doa', 'Untaian doa para tamu')}
					<div class="panel wx-panel" data-reveal>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="wx-list"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="wx-item">
									<div class="wx-head">
										<h3>{wish.name}</h3>
										<span
											class="wx-status"
											class:is-yes={wish.rsvp_status === 'attending'}
											class:is-no={wish.rsvp_status === 'not_attending'}
											>{attendanceLabel(wish.rsvp_status)}</span
										>
									</div>
									<p>{wish.message}</p>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="wx-note" role="status">Memuat ucapan...</p>{/if}
							{#if rsvp.messagesError}<p class="wx-note" role="alert">{rsvp.messagesError}</p>
								<button type="button" class="btn-ghost" onclick={rsvp.retryMessages}
									>Coba lagi</button
								>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="wx-note">
									Belum ada ucapan.
								</p>{/if}
						</div>
					</div>
				</section>
			</div>

			<!-- ============================================================ gifts -->
			{#if kit.showGifts}
				<section class="gx sx" aria-labelledby="noir-gift">
					{@render plaque('gift', 'noir-gift', 'Tanda Kasih', 'Bagi yang berkenan')}
					<p class="gx-intro" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="gx-list">
						{#each kit.gifts as gift, index (index)}
							<article class="gx-plate" data-reveal>
								<span class="pl-screw gx-screw gx-s1" aria-hidden="true"></span>
								<span class="pl-screw gx-screw gx-s2" aria-hidden="true"></span>
								<span class="pl-screw gx-screw gx-s3" aria-hidden="true"></span>
								<span class="pl-screw gx-screw gx-s4" aria-hidden="true"></span>
								<p class="gx-lot">Lot {pad(index + 1)}</p>
								<h3>{gift.provider || gift.name}</h3>
								<p class="gx-number">{gift.number}</p>
								<p class="gx-owner">a.n. {gift.owner || gift.name}</p>
								<button type="button" class="gx-copy" onclick={() => kit.copyAccount(gift.number)}
									>Salin nomor rekening</button
								>
							</article>
						{/each}
					</div>
					<p class="gx-feedback" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ============================================================ closing -->
			<footer class="fx" aria-labelledby="noir-closing" data-reveal>
				<div class="fx-art" aria-hidden="true"><NoirPainting name="spray" /></div>
				<h2 id="noir-closing">Terima Kasih</h2>
				<p class="fx-text">
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="fx-couple">{kit.couple}</p>
				<p class="fx-sign" aria-hidden="true">
					<span></span>{signature}<span></span>
				</p>
				<NoirPetals count={6} class="fx-petals" />
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="lb" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="lb-inner">
				<div class="lb-top">
					<p class="lb-count">N° {kit.galleryIndex + 1} / {wedding.gallery.length}</p>
					<button type="button" class="lb-btn" onclick={kit.closePhoto}>Tutup</button>
				</div>
				<div class="lb-stage">
					<NoirFrame size="md" class="lb-frame">
						<img
							class="lb-img"
							src={wedding.gallery[kit.galleryIndex]?.url}
							alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
						/>
					</NoirFrame>
				</div>
				{#if wedding.gallery.length > 1}
					<div class="lb-nav">
						<button type="button" class="lb-btn" onclick={kit.previousPhoto}>Sebelumnya</button>
						<button type="button" class="lb-btn" onclick={kit.nextPhoto}>Berikutnya</button>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="mu"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
					<path
						d="M9 17.5V5.5l10-2v12"
						fill="none"
						stroke="currentColor"
						stroke-width="1.5"
						stroke-linejoin="round"
					/>
					<ellipse cx="6.6" cy="17.6" rx="2.6" ry="2" fill="currentColor" />
					<ellipse cx="16.6" cy="15.6" rx="2.6" ry="2" fill="currentColor" />
				</svg>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Noir Gloock';
		src: url('/fonts/puspa/noir-gloock.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Noir Castoro';
		src: url('/fonts/puspa/noir-castoro.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Noir Castoro';
		src: url('/fonts/puspa/noir-castoro-italic.woff2') format('woff2');
		font-weight: 400;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Noir Castoro Titling';
		src: url('/fonts/puspa/noir-castoro-titling.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}

	.noir-theme {
		--bg: #14110f;
		--surface: #1e1915;
		--cream: #efe6d8;
		--muted: rgb(239 230 216 / 0.74);
		--gold: #c9a35b;
		--gold-hi: #e6c987;
		--crimson: #9c2f3b;
		--oxblood: #2a0f13;
		--display: 'Noir Gloock', 'Didot', Georgia, serif;
		--serif: 'Noir Castoro', Georgia, 'Times New Roman', serif;
		--caps: 'Noir Castoro Titling', 'Noir Castoro', Georgia, serif;
		--brass:
			repeating-linear-gradient(90deg, rgb(255 250 230 / 0.07) 0 1px, transparent 1px 3px),
			linear-gradient(180deg, #efd699 0%, #cfab63 34%, #b48c45 52%, #ddbd77 72%, #a37b38 100%);
		--brass-shadow:
			inset 0 1px 0 rgb(255 246 214 / 0.75), inset 0 -1px 0 rgb(70 45 10 / 0.6),
			0 0 0 1px rgb(40 26 8 / 0.75), 0 12px 26px rgb(0 0 0 / 0.55);
		--texture: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .62 0 0 0 0 .48 0 0 0 0 .33 0 0 0 .07 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		--ease: cubic-bezier(0.2, 0.7, 0.2, 1);
		--gutter: clamp(1.25rem, 5vw, 4rem);
		position: relative;
		min-height: 100svh;
		background: var(--bg);
		color: var(--cream);
		font-family: var(--serif);
		font-size: 1.0625rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
	}
	.noir-theme :global(*),
	.noir-theme :global(*::before),
	.noir-theme :global(*::after) {
		box-sizing: border-box;
	}
	.noir-theme :global(:focus-visible) {
		outline: 2px solid var(--gold-hi);
		outline-offset: 4px;
	}
	.noir-theme :global(::selection) {
		background: rgb(156 47 59 / 0.75);
		color: #fff;
	}
	.nx {
		position: relative;
		background: var(--texture), var(--bg);
	}
	.nx:focus {
		outline: none;
	}
	.nx p,
	.nx h2,
	.nx h3,
	.nx figure,
	.nx blockquote,
	.nx ol {
		margin: 0;
	}

	/* ---------------------------------------------------------------- reveal */
	[data-reveal] {
		transition:
			opacity 1.2s var(--ease),
			transform 1.2s var(--ease);
	}
	[data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translate3d(0, 28px, 0);
	}
	.oil-lit {
		transition: opacity 1.8s ease 0.35s;
	}
	[data-reveal]:not(.is-in) .oil-lit {
		opacity: 1;
	}

	/* ---------------------------------------------------------------- shared */
	.sx {
		position: relative;
		isolation: isolate;
		padding: clamp(4.5rem, 10vw, 7.5rem) var(--gutter);
	}
	.sx::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		z-index: -1;
		height: min(70%, 42rem);
		pointer-events: none;
		background: radial-gradient(
			ellipse 42% 46% at 50% 42%,
			rgb(255 208 145 / 0.07),
			transparent 70%
		);
	}

	/* the brass title plaque */
	.pl-wrap {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		margin-bottom: clamp(2.8rem, 7vw, 4.8rem);
	}
	.pl-wire {
		width: 1px;
		height: clamp(1.6rem, 4vw, 2.8rem);
		background: linear-gradient(transparent, rgb(201 163 91 / 0.6));
	}
	.pl {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: min(17rem, 100%);
		max-width: 100%;
		padding: 0.75rem 2.6rem 0.8rem;
		border-radius: 3px;
		background: var(--brass);
		color: #20160a;
		text-align: center;
		box-shadow: var(--brass-shadow);
	}
	.pl-no {
		font-family: var(--caps);
		font-size: 0.62rem;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: #4b3312;
	}
	.pl h2 {
		margin: 0.1rem 0 0.15rem;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.55rem, 5.4vw, 2.2rem);
		line-height: 1.12;
		text-shadow: 0 1px 0 rgb(255 238 196 / 0.55);
	}
	.pl-cap {
		padding-top: 0.3rem;
		border-top: 1px solid rgb(60 38 10 / 0.3);
		font-style: italic;
		font-size: 0.86rem;
		line-height: 1.4;
		color: #3a2710;
	}
	.pl-screw {
		position: absolute;
		top: 50%;
		width: 7px;
		height: 7px;
		margin-top: -3.5px;
		border-radius: 50%;
		background:
			linear-gradient(135deg, transparent 44%, rgb(50 32 8 / 0.7) 45% 55%, transparent 56%),
			radial-gradient(circle at 35% 30%, #fff1c8, #a77b34 60%, #5a3d12);
		box-shadow: 0 1px 0 rgb(255 240 200 / 0.5);
	}
	.pl-screw-l {
		left: 0.9rem;
	}
	.pl-screw-r {
		right: 0.9rem;
	}

	/* oil-painting treatment for photographs */
	.oil {
		position: relative;
		display: block;
		width: 100%;
		height: 100%;
	}
	.oil img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		filter: sepia(0.14) saturate(0.86) contrast(1.06) brightness(0.94);
	}
	.oil-varnish,
	.oil-lit {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.oil-varnish {
		background:
			radial-gradient(ellipse 80% 75% at 36% 30%, transparent 45%, rgb(12 7 4 / 0.62) 100%),
			linear-gradient(160deg, rgb(255 214 150 / 0.08), rgb(60 30 10 / 0.18));
	}
	.oil-lit {
		background: #0a0706;
		opacity: 0;
	}

	.label-card {
		display: flex;
		flex-direction: column;
		gap: 0.1rem;
		padding: 0.6rem 0.9rem;
		border-left: 2px solid var(--gold);
		background: rgb(239 230 216 / 0.06);
		font-size: 0.85rem;
		line-height: 1.45;
	}
	.label-title {
		font-family: var(--display);
		font-size: 1rem;
		color: var(--cream);
	}
	.label-meta {
		font-style: italic;
		color: var(--muted);
	}

	.panel {
		position: relative;
		padding: clamp(1.4rem, 4vw, 2.4rem);
		background: linear-gradient(180deg, rgb(255 230 190 / 0.035), transparent 40%), var(--surface);
		border: 1px solid rgb(201 163 91 / 0.45);
		box-shadow:
			inset 0 0 0 5px var(--surface),
			inset 0 0 0 6px rgb(201 163 91 / 0.22),
			0 30px 60px -30px rgb(0 0 0 / 0.9);
	}

	.btn-brass,
	.btn-ghost {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-height: 3rem;
		padding: 0.75rem 1.6rem;
		border-radius: 2px;
		font-family: var(--caps);
		font-size: 0.74rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		cursor: pointer;
		transition:
			filter 0.3s ease,
			transform 0.3s ease,
			background 0.3s ease;
	}
	.btn-brass {
		border: 0;
		background: var(--brass);
		color: #20160a;
		box-shadow: var(--brass-shadow);
	}
	.btn-brass:hover:not(:disabled) {
		filter: brightness(1.08);
		transform: translateY(-1px);
	}
	.btn-brass:disabled {
		opacity: 0.6;
		cursor: progress;
	}
	.btn-ghost {
		border: 1px solid rgb(201 163 91 / 0.6);
		background: transparent;
		color: var(--gold-hi);
	}
	.btn-ghost:hover {
		background: rgb(201 163 91 / 0.12);
	}

	/* ---------------------------------------------------------------- hero */
	.hx {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		min-height: 100svh;
		overflow: hidden;
		isolation: isolate;
	}
	.hx-art {
		position: absolute;
		inset: 0 0 auto;
		height: 70svh;
		z-index: -1;
		-webkit-mask-image: linear-gradient(to bottom, #000 50%, transparent 96%);
		mask-image: linear-gradient(to bottom, #000 50%, transparent 96%);
		animation: hx-art 2.2s cubic-bezier(0.16, 0.8, 0.24, 1) both;
		transform-origin: 40% 40%;
	}
	.hx-glow {
		position: absolute;
		inset: 0;
		background: radial-gradient(
			ellipse 50% 40% at 34% 30%,
			rgb(255 214 150 / 0.14),
			transparent 70%
		);
		animation: hx-breathe 7s ease-in-out 2s infinite alternate;
	}
	.hx :global(.hx-petals) {
		z-index: 2;
	}
	.hx-copy {
		position: relative;
		z-index: 3;
		display: flex;
		flex-direction: column;
		padding: 0 var(--gutter) clamp(2.2rem, 6svh, 3.5rem);
		background: linear-gradient(to bottom, transparent, rgb(20 17 15 / 0.55) 5rem);
	}
	.hx-copy > * {
		animation: hx-rise 1.3s var(--ease) both;
	}
	.hx-copy > :nth-child(1) {
		animation-delay: 0.5s;
	}
	.hx-copy > :nth-child(2) {
		animation-delay: 0.65s;
	}
	.hx-copy > :nth-child(3) {
		animation-delay: 0.95s;
	}
	.hx-copy > :nth-child(4) {
		animation-delay: 1.1s;
	}
	.hx-copy > :nth-child(5) {
		animation-delay: 1.4s;
	}
	.hx-eyebrow {
		text-shadow:
			0 1px 2px rgb(0 0 0 / 0.9),
			0 0 14px rgb(0 0 0 / 0.9);
		display: flex;
		align-items: center;
		gap: 0.8rem;
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.hx-year::before {
		content: '';
		display: inline-block;
		width: 1.6rem;
		height: 1px;
		margin-right: 0.8rem;
		vertical-align: middle;
		background: currentColor;
		opacity: 0.6;
	}
	.hx-names {
		display: flex;
		flex-direction: column;
		margin: 0.5rem 0 0.9rem !important;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(3.4rem, 17vw, 5.6rem);
		line-height: 0.92;
		letter-spacing: -0.01em;
		text-shadow: 0 4px 30px rgb(0 0 0 / 0.7);
	}
	.hx-name {
		overflow-wrap: anywhere;
	}
	.hx-name-2 {
		align-self: flex-end;
		text-align: right;
	}
	.hx-amp {
		align-self: center;
		margin: -0.05em 0 -0.12em;
		font-family: var(--serif);
		font-style: italic;
		font-size: 0.5em;
		line-height: 1;
		color: var(--gold);
	}
	.hx-date {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		font-family: var(--caps);
		font-size: 0.74rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--gold-hi);
	}
	.hx-date::after {
		content: '';
		flex: 1;
		height: 1px;
		background: linear-gradient(90deg, rgb(201 163 91 / 0.6), transparent);
	}
	.hx-lede {
		max-width: 30rem;
		margin-top: 0.9rem !important;
		font-style: italic;
		font-size: 1rem;
		line-height: 1.65;
		color: var(--muted);
	}
	.hx-scroll {
		display: flex;
		align-items: center;
		gap: 0.8rem;
		margin-top: 1.6rem;
		font-family: var(--caps);
		font-size: 0.6rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: rgb(239 230 216 / 0.55);
	}
	.hx-scroll::before {
		content: '';
		width: 2.6rem;
		height: 1px;
		background: var(--gold);
		transform-origin: left;
		animation: hx-line 2.4s ease-in-out 2.4s infinite;
	}

	@keyframes hx-art {
		from {
			opacity: 0;
			transform: scale(1.14);
		}
	}
	@keyframes hx-breathe {
		to {
			opacity: 0.4;
		}
	}
	@keyframes hx-rise {
		from {
			opacity: 0;
			transform: translateY(22px);
		}
	}
	@keyframes hx-line {
		0%,
		100% {
			transform: scaleX(0.3);
		}
		50% {
			transform: scaleX(1);
		}
	}

	/* ---------------------------------------------------------------- portrait + quote */
	.qx {
		display: grid;
		justify-items: center;
		gap: clamp(3rem, 8vw, 5rem);
	}
	.qx-portrait {
		display: grid;
		gap: 1rem;
		width: min(100%, 26rem);
	}
	.qx-portrait :global(.qx-frame) {
		aspect-ratio: 4 / 5;
	}
	.qx-still {
		display: block;
		height: 100%;
		padding: 8% 0 0;
		background: radial-gradient(ellipse at 35% 30%, #3a2a1c, #0d0907 75%);
	}
	.qx-portrait .label-card {
		justify-self: end;
		max-width: 80%;
	}
	.qx-quote {
		position: relative;
		max-width: 36rem;
		text-align: center;
	}
	.qx-mark {
		display: block;
		height: 0.55em;
		font-family: var(--display);
		font-size: clamp(5rem, 16vw, 7.5rem);
		line-height: 1;
		color: var(--gold);
		opacity: 0.85;
	}
	.qx-quote p {
		font-style: italic;
		font-size: clamp(1.12rem, 3.6vw, 1.42rem);
		line-height: 1.7;
		color: var(--cream);
		text-wrap: pretty;
	}
	.qx-rule {
		display: block;
		width: 5rem;
		height: 1px;
		margin: 2rem auto 0;
		background: linear-gradient(90deg, transparent, var(--gold), transparent);
	}

	/* ---------------------------------------------------------------- couple */
	.cx {
		background: linear-gradient(180deg, transparent, rgb(30 25 21 / 0.7) 30%, transparent);
	}
	.cx-pair {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 2rem;
		max-width: 64rem;
		margin-inline: auto;
	}
	.cx-person {
		display: grid;
		justify-items: center;
		gap: 1.5rem;
		width: min(100%, 22rem);
		text-align: center;
	}
	.cx-person :global(.cx-frame) {
		width: min(100%, 19rem);
		aspect-ratio: 3 / 4;
	}
	.cx-person .oil img {
		object-position: center 25%;
	}
	.cx-initial {
		display: grid;
		place-items: center;
		height: 100%;
		background: radial-gradient(ellipse at 35% 30%, #3b2a1d, #0d0907 75%);
		font-family: var(--display);
		font-size: clamp(6rem, 24vw, 9rem);
		color: var(--gold);
		text-shadow: 0 10px 40px rgb(0 0 0 / 0.7);
	}
	.cx-role {
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.cx-person h3 {
		margin: 0.3rem 0 0.6rem;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(2.2rem, 9vw, 3rem);
		line-height: 1.05;
		overflow-wrap: anywhere;
	}
	.cx-parents {
		font-size: 0.98rem;
		line-height: 1.6;
		color: var(--muted);
	}
	.cx-parents em {
		color: var(--gold-hi);
	}
	.cx-amp {
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(3.4rem, 12vw, 5rem);
		line-height: 1;
		color: var(--gold);
	}

	/* ---------------------------------------------------------------- events */
	.ex {
		background:
			radial-gradient(ellipse 70% 50% at 50% 40%, rgb(120 30 40 / 0.18), transparent 70%),
			linear-gradient(180deg, transparent, var(--oxblood) 18%, var(--oxblood) 82%, transparent);
	}
	.cd {
		position: relative;
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.55rem, 2.4vw, 1.4rem);
		max-width: 34rem;
		margin: 0 auto clamp(3.5rem, 8vw, 5.5rem);
	}
	.cd-cell {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		aspect-ratio: 4 / 5;
		background: radial-gradient(ellipse at 35% 25%, #2e2219, #0d0907 80%);
	}
	.cd-cell strong {
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.6rem, 7vw, 2.6rem);
		line-height: 1;
		font-variant-numeric: tabular-nums;
		color: var(--cream);
	}
	.cd-cell span {
		margin-top: 0.4rem;
		font-family: var(--caps);
		font-size: clamp(0.52rem, 1.8vw, 0.64rem);
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.ev-list {
		position: relative;
		display: grid;
		gap: 4.5rem;
		max-width: 62rem;
		margin-inline: auto;
		padding-top: 2rem;
	}
	.ev {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 3.6rem clamp(1.4rem, 5vw, 2.6rem) 2.4rem;
		text-align: center;
		background:
			radial-gradient(ellipse 70% 40% at 50% 0%, rgb(255 200 130 / 0.1), transparent 70%),
			linear-gradient(180deg, #1b1411, #120d0b);
		border: 1px solid rgb(201 163 91 / 0.5);
		box-shadow:
			inset 0 0 0 6px #160f0d,
			inset 0 0 0 7px rgb(201 163 91 / 0.22),
			0 40px 60px -30px rgb(0 0 0 / 0.9);
	}
	.ev-no {
		font-family: var(--caps);
		font-size: 0.62rem;
		letter-spacing: 0.34em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.ev h3 {
		margin: 0.3rem 0 1.2rem;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(2rem, 7vw, 2.6rem);
		line-height: 1.1;
	}
	.ev-cal {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.9rem 0;
		border-block: 1px solid rgb(201 163 91 / 0.3);
	}
	.ev-day {
		font-family: var(--display);
		font-size: clamp(3.6rem, 14vw, 4.6rem);
		line-height: 0.9;
		background: linear-gradient(180deg, #f6dea0, #c9a35b 60%, #8a6428);
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
	}
	.ev-meta {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		text-align: left;
		line-height: 1.35;
	}
	.ev-meta span:first-child {
		font-family: var(--caps);
		font-size: 0.78rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--gold-hi);
	}
	.ev-meta span:last-child {
		font-style: italic;
		font-size: 1.05rem;
	}
	.ev-time {
		margin-top: 1rem !important;
		font-family: var(--caps);
		font-size: 0.8rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--cream);
	}
	.ev-time + .ev-time {
		margin-top: 0.3rem !important;
	}
	.ev-addr {
		max-width: 22rem;
		margin-top: 0.8rem !important;
		font-style: italic;
		line-height: 1.6;
		color: var(--muted);
	}
	.ev-map {
		display: inline-flex;
		align-items: center;
		gap: 0.7rem;
		min-height: 2.75rem;
		margin-top: 1.4rem;
		padding: 0.4rem 0.2rem;
		border-bottom: 1px solid rgb(201 163 91 / 0.6);
		font-family: var(--caps);
		font-size: 0.7rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--gold-hi);
		text-decoration: none;
		transition:
			gap 0.3s ease,
			color 0.3s ease;
	}
	.ev-map svg {
		width: 1.4rem;
		height: 0.75rem;
	}
	.ev-map:hover {
		gap: 1rem;
		color: var(--cream);
	}

	/* ---------------------------------------------------------------- story */
	.st-list {
		position: relative;
		display: grid;
		gap: clamp(4rem, 10vw, 7rem);
		max-width: 68rem;
		margin-inline: auto;
		padding: 0;
		list-style: none;
	}
	.st-item {
		display: grid;
		gap: 1.8rem;
	}
	.st-art {
		width: min(88%, 30rem);
	}
	.st-art :global(.nf) {
		aspect-ratio: 4 / 3;
	}
	.st-flip .st-art {
		justify-self: end;
	}
	.st-flip .st-art :global(.nf) {
		aspect-ratio: 4 / 5;
	}
	.st-still {
		display: block;
		height: 100%;
		padding: 6% 0 0;
		background: radial-gradient(ellipse at 35% 30%, #3a2a1c, #0d0907 75%);
	}
	.st-text {
		max-width: 30rem;
	}
	.st-flip .st-text {
		justify-self: end;
		text-align: right;
	}
	.st-cat {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.4rem 0.9rem;
		font-family: var(--caps);
		font-size: 0.64rem;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.st-flip .st-cat {
		justify-content: flex-end;
	}
	.st-date {
		color: var(--muted);
	}
	.st-date::before {
		content: '·';
		margin-right: 0.9rem;
		color: var(--gold);
	}
	.st-text h3 {
		margin: 0.5rem 0 0.8rem;
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(1.9rem, 6.4vw, 2.6rem);
		line-height: 1.1;
	}
	.st-body {
		color: var(--muted);
	}

	/* ---------------------------------------------------------------- gallery (salon hang) */
	.gl {
		background:
			radial-gradient(ellipse 80% 50% at 50% 45%, rgb(110 26 36 / 0.35), transparent 75%),
			linear-gradient(180deg, transparent, var(--oxblood) 14%, var(--oxblood) 86%, transparent);
	}
	.gl-wall {
		position: relative;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: clamp(1.4rem, 4vw, 3rem) clamp(1rem, 3vw, 2.6rem);
		max-width: 72rem;
		margin-inline: auto;
	}
	.gl-item {
		--w: 46%;
		--ar: 4 / 5;
		position: relative;
		display: block;
		width: var(--w);
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: zoom-in;
	}
	.gl-photo {
		display: block;
		aspect-ratio: var(--ar);
	}
	.gl-photo .oil img {
		transition: transform 1.2s var(--ease);
	}
	.gl-item:hover .gl-photo .oil img,
	.gl-item:focus-visible .gl-photo .oil img {
		transform: scale(1.05);
	}
	.gl-a {
		--w: 54%;
		--ar: 4 / 5;
	}
	.gl-b {
		--w: 38%;
		--ar: 1 / 1;
	}
	.gl-c {
		--w: 40%;
		--ar: 3 / 4;
	}
	.gl-d {
		--w: 50%;
		--ar: 5 / 4;
	}
	.gl-e {
		--w: 44%;
		--ar: 4 / 5;
	}
	.gl-f {
		--w: 46%;
		--ar: 1 / 1;
	}
	.gl-tag {
		display: block;
		margin-top: 0.6rem;
		font-family: var(--caps);
		font-size: 0.58rem;
		letter-spacing: 0.28em;
		color: rgb(239 230 216 / 0.6);
		text-align: center;
	}

	/* ---------------------------------------------------------------- rsvp + wishes */
	.duo {
		display: grid;
	}
	.rv-panel,
	.wx-panel {
		max-width: 36rem;
		margin-inline: auto;
	}
	.rv-note {
		font-style: italic;
		color: var(--muted);
		text-align: center;
	}
	.rv-panel > .btn-ghost {
		display: flex;
		margin: 1rem auto 0;
	}
	.rv-form {
		display: grid;
		gap: 1.5rem;
	}
	.field {
		display: grid;
		gap: 0.45rem;
	}
	.field-row {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
	}
	.field label,
	.rv-choice legend {
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.26em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.field-count {
		font-size: 0.8rem;
		color: rgb(239 230 216 / 0.6);
		font-variant-numeric: tabular-nums;
	}
	.field input,
	.field textarea {
		width: 100%;
		padding: 0.7rem 0.1rem;
		border: 0;
		border-bottom: 1px solid rgb(201 163 91 / 0.5);
		border-radius: 0;
		background: transparent;
		color: var(--cream);
		font: inherit;
		font-size: 1.05rem;
	}
	.field input[readonly] {
		font-family: var(--display);
		font-size: 1.3rem;
	}
	.field textarea {
		min-height: 7.5rem;
		padding: 0.8rem 0.9rem;
		border: 1px solid rgb(201 163 91 / 0.35);
		background: rgb(10 7 5 / 0.35);
		resize: vertical;
		line-height: 1.6;
	}
	.field textarea::placeholder {
		color: rgb(239 230 216 / 0.42);
		font-style: italic;
	}
	.field input:focus-visible,
	.field textarea:focus-visible {
		outline: 1px solid var(--gold-hi);
		outline-offset: 2px;
	}
	.rv-choice {
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.rv-choice legend {
		padding: 0;
		margin-bottom: 0.7rem;
	}
	.rv-options {
		display: grid;
		gap: 0.7rem;
	}
	.rv-options label {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.85rem;
		min-height: 3.1rem;
		padding: 0.7rem 1rem;
		border: 1px solid rgb(201 163 91 / 0.4);
		background: rgb(10 7 5 / 0.25);
		cursor: pointer;
		transition:
			background 0.3s ease,
			border-color 0.3s ease;
	}
	.rv-options input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.rv-token {
		flex: none;
		width: 1.1rem;
		height: 1.1rem;
		border-radius: 50%;
		border: 1px solid var(--gold);
		transition:
			background 0.3s ease,
			box-shadow 0.3s ease;
	}
	.rv-options label:hover {
		border-color: var(--gold);
	}
	.rv-options label:has(input:focus-visible) {
		outline: 2px solid var(--gold-hi);
		outline-offset: 3px;
	}
	.rv-options label.chosen {
		border-color: var(--gold);
		background: rgb(201 163 91 / 0.14);
	}
	.rv-options label.chosen .rv-token {
		background: radial-gradient(circle at 35% 30%, #fff1c8, #c9a35b 55%, #6a4a1a);
		box-shadow: 0 0 12px rgb(255 205 130 / 0.45);
	}
	.rv-form .btn-brass {
		justify-self: stretch;
	}
	.rv-msg {
		font-style: italic;
		color: var(--gold-hi);
		text-align: center;
	}
	.rv-error {
		color: #f0a3a3;
	}

	.wx-panel {
		padding: 0.5rem;
	}
	.wx-list {
		max-height: 30rem;
		overflow-y: auto;
		padding: 0.6rem clamp(0.8rem, 3vw, 1.6rem);
		scrollbar-width: thin;
		scrollbar-color: rgb(201 163 91 / 0.5) transparent;
		overscroll-behavior: contain;
	}
	.wx-item {
		padding: 1.2rem 0;
		border-bottom: 1px solid rgb(201 163 91 / 0.18);
	}
	.wx-item:last-of-type {
		border-bottom: 0;
	}
	.wx-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.3rem 1rem;
	}
	.wx-item h3 {
		font-family: var(--display);
		font-weight: 400;
		font-size: 1.2rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.wx-status {
		font-family: var(--caps);
		font-size: 0.58rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: rgb(239 230 216 / 0.62);
	}
	.wx-status.is-yes {
		color: var(--gold-hi);
	}
	.wx-status.is-no {
		color: #e0a0a6;
	}
	.wx-item p {
		margin-top: 0.4rem !important;
		color: var(--muted);
		font-size: 1rem;
		overflow-wrap: anywhere;
	}
	.wx-note {
		padding: 1.4rem 0;
		font-style: italic;
		color: var(--muted);
		text-align: center;
	}
	.wx-list > .btn-ghost {
		display: flex;
		margin: 0 auto 1rem;
	}

	/* ---------------------------------------------------------------- gifts */
	.gx-intro {
		max-width: 32rem;
		margin: 0 auto clamp(2.4rem, 6vw, 3.4rem) !important;
		font-style: italic;
		text-align: center;
		color: var(--muted);
	}
	.gx-list {
		position: relative;
		display: grid;
		gap: 1.6rem;
		max-width: 52rem;
		margin-inline: auto;
	}
	.gx-plate {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 1.8rem 1.4rem 1.6rem;
		border-radius: 4px;
		background: var(--brass);
		color: #20160a;
		text-align: center;
		box-shadow: var(--brass-shadow);
	}
	.gx-plate::before {
		content: '';
		position: absolute;
		inset: 7px;
		border: 1px solid rgb(60 38 10 / 0.35);
		box-shadow: 0 1px 0 rgb(255 240 200 / 0.35);
		pointer-events: none;
	}
	.gx-screw {
		margin: 0;
	}
	.gx-s1 {
		top: 14px;
		left: 14px;
	}
	.gx-s2 {
		top: 14px;
		right: 14px;
	}
	.gx-s3 {
		top: auto;
		bottom: 14px;
		left: 14px;
	}
	.gx-s4 {
		top: auto;
		right: 14px;
		bottom: 14px;
	}
	.gx-lot {
		font-family: var(--caps);
		font-size: 0.6rem;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: #4b3312;
	}
	.gx-plate h3 {
		margin: 0.2rem 0 0.5rem;
		font-family: var(--caps);
		font-weight: 400;
		font-size: 1.05rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}
	.gx-number {
		font-family: var(--display);
		font-size: clamp(1.7rem, 7vw, 2.2rem);
		line-height: 1.1;
		letter-spacing: 0.06em;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
		text-shadow: 0 1px 0 rgb(255 238 196 / 0.55);
	}
	.gx-owner {
		margin-top: 0.2rem !important;
		font-style: italic;
		color: #3a2710;
	}
	.gx-copy {
		position: relative;
		z-index: 1;
		min-height: 2.75rem;
		margin-top: 1.1rem;
		padding: 0.6rem 1.3rem;
		border: 0;
		border-radius: 2px;
		background: #1c140c;
		color: var(--gold-hi);
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		cursor: pointer;
		transition: background 0.3s ease;
	}
	.gx-copy:hover {
		background: #3a2a18;
	}
	.gx-copy:focus-visible {
		outline-color: #1c140c;
	}
	.gx-feedback {
		position: relative;
		min-height: 1.6rem;
		margin-top: 1.2rem !important;
		font-style: italic;
		color: var(--gold-hi);
		text-align: center;
	}

	/* ---------------------------------------------------------------- closing */
	.fx {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		overflow: hidden;
		padding: clamp(3rem, 8vw, 6rem) var(--gutter) clamp(5rem, 10vw, 7rem);
		text-align: center;
		background: radial-gradient(ellipse 60% 50% at 50% 30%, rgb(84 60 38 / 0.35), transparent 70%);
	}
	.fx-art {
		width: min(100%, 52rem);
		aspect-ratio: 640 / 250;
		margin-bottom: 1rem;
	}
	.fx h2 {
		font-family: var(--display);
		font-weight: 400;
		font-size: clamp(3rem, 13vw, 6rem);
		line-height: 1;
	}
	.fx-text {
		max-width: 32rem;
		margin-top: 1.4rem !important;
		font-style: italic;
		font-size: 1.08rem;
		color: var(--muted);
	}
	.fx-couple {
		margin-top: 2.2rem !important;
		font-family: var(--display);
		font-size: clamp(1.6rem, 6vw, 2.2rem);
		color: var(--gold-hi);
	}
	.fx-sign {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.8rem !important;
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.32em;
		color: rgb(239 230 216 / 0.55);
	}
	.fx-sign span {
		width: 2.4rem;
		height: 1px;
		background: rgb(201 163 91 / 0.5);
	}

	/* ---------------------------------------------------------------- lightbox */
	.lb {
		width: 100%;
		max-width: 100%;
		height: 100%;
		max-height: 100%;
		margin: 0;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--cream);
	}
	.lb::backdrop {
		background:
			radial-gradient(ellipse 60% 50% at 50% 45%, rgb(84 60 38 / 0.35), transparent 70%),
			rgb(8 6 5 / 0.985);
	}
	.lb-inner {
		display: grid;
		grid-template-rows: auto 1fr auto;
		gap: 1rem;
		height: 100%;
		padding: max(1rem, env(safe-area-inset-top)) var(--gutter)
			max(1rem, env(safe-area-inset-bottom));
	}
	.lb-top,
	.lb-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
	}
	.lb-nav {
		justify-content: center;
	}
	.lb-count {
		margin: 0;
		font-family: var(--caps);
		font-size: 0.72rem;
		letter-spacing: 0.3em;
		color: var(--gold-hi);
	}
	.lb-stage {
		display: grid;
		place-items: center;
		min-height: 0;
	}
	.lb-stage :global(.lb-frame) {
		max-width: 100%;
	}
	.lb-img {
		display: block;
		max-width: min(84vw, 70rem);
		max-height: calc(100svh - 12rem);
		width: auto;
		height: auto;
	}
	.lb-btn {
		min-height: 2.75rem;
		padding: 0.6rem 1.2rem;
		border: 1px solid rgb(201 163 91 / 0.55);
		border-radius: 0;
		background: rgb(20 17 15 / 0.7);
		color: var(--gold-hi);
		font-family: var(--caps);
		font-size: 0.66rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.lb-btn:hover {
		background: rgb(201 163 91 / 0.16);
	}

	/* ---------------------------------------------------------------- music */
	.mu {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3.2rem;
		height: 3.2rem;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--brass);
		color: #20160a;
		box-shadow: var(--brass-shadow);
		cursor: pointer;
	}
	.mu svg {
		width: 1.3rem;
		height: 1.3rem;
	}
	.mu::after {
		content: '';
		position: absolute;
		inset: -6px;
		border-radius: 50%;
		border: 1px solid rgb(201 163 91 / 0.55);
		opacity: 0;
	}
	.mu.is-playing::after {
		animation: mu-ring 2.4s ease-out infinite;
	}
	@keyframes mu-ring {
		from {
			opacity: 0.9;
			transform: scale(0.9);
		}
		to {
			opacity: 0;
			transform: scale(1.35);
		}
	}

	/* ---------------------------------------------------------------- tablet */
	@media (min-width: 700px) {
		.hx-names {
			font-size: clamp(5rem, 13vw, 7rem);
		}
		.hx-art {
			height: 76svh;
		}
		.cx-pair {
			grid-template-columns: 1fr auto 1fr;
			align-items: start;
			gap: clamp(1rem, 3vw, 3rem);
		}
		.cx-amp {
			align-self: center;
			margin-top: -6rem;
		}
		.cx-person h3 {
			font-size: clamp(2rem, 4vw, 3rem);
		}
		.ev-list {
			grid-template-columns: 1fr 1fr;
			gap: clamp(1.4rem, 3vw, 3rem);
		}
		.gl-a {
			--w: 40%;
		}
		.gl-b {
			--w: 26%;
		}
		.gl-c {
			--w: 24%;
		}
		.gl-d {
			--w: 34%;
		}
		.gl-e {
			--w: 26%;
		}
		.gl-f {
			--w: 22%;
		}
		.gx-list {
			grid-template-columns: repeat(auto-fit, minmax(18rem, 1fr));
		}
		.st-item {
			grid-template-columns: 1fr 1fr;
			align-items: center;
			gap: clamp(2rem, 6vw, 5rem);
		}
		.st-art {
			width: 100%;
		}
		.st-flip .st-art {
			order: 2;
		}
		.st-flip .st-text {
			justify-self: start;
		}
	}

	/* ---------------------------------------------------------------- desktop */
	@media (min-width: 1024px) {
		.hx {
			justify-content: center;
		}
		.hx-art {
			inset: 0 0 0 auto;
			width: 62vw;
			height: 100%;
			-webkit-mask-image: linear-gradient(to right, transparent 0, #000 30%);
			mask-image: linear-gradient(to right, transparent 0, #000 30%);
		}
		.hx-copy {
			background: none;
			width: min(52vw, 46rem);
			padding: 6rem 0 4rem clamp(3rem, 7vw, 8rem);
		}
		.hx-names {
			font-size: clamp(5.5rem, 8.4vw, 9.5rem);
		}
		.hx-name-2 {
			align-self: flex-start;
			padding-left: 0.9em;
			text-align: left;
		}
		.hx-amp {
			align-self: flex-start;
			padding-left: 0.6em;
		}
		.qx {
			grid-template-columns: minmax(0, 26rem) minmax(0, 34rem);
			justify-content: center;
			align-items: center;
			gap: clamp(4rem, 8vw, 8rem);
		}
		.qx-quote {
			text-align: left;
		}
		.qx-rule {
			margin-left: 0;
		}
		.duo {
			grid-template-columns: 1fr 1fr;
			max-width: 82rem;
			margin-inline: auto;
		}
		.duo > .sx {
			padding-inline: clamp(1.5rem, 3vw, 3rem);
		}
		.wx-list {
			max-height: 34rem;
		}
		.cx-person {
			width: 24rem;
		}
		.cx-person :global(.cx-frame) {
			width: 22rem;
		}
		.cd {
			max-width: 40rem;
		}
	}
	@media (min-width: 1600px) {
		.noir-theme {
			font-size: 1.125rem;
		}
		.cx-person :global(.cx-frame) {
			width: 24rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		[data-reveal],
		.oil-lit {
			transition: none;
		}
		[data-reveal]:not(.is-in) {
			opacity: 1;
			transform: none;
		}
		[data-reveal]:not(.is-in) .oil-lit {
			opacity: 0;
		}
		.hx-art,
		.hx-glow,
		.hx-copy > *,
		.hx-scroll::before,
		.mu.is-playing::after {
			animation: none;
		}
	}
</style>
