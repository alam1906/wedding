<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import type { GemTone } from './permata-geometry.js';
	import PermataCover from './PermataCover.svelte';
	import PermataGem from './PermataGem.svelte';
	import PermataRing from './PermataRing.svelte';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	/** Lid swing + light spill + push-in, in ms (see PermataCover). */
	const EXIT = 1350;
	const countdownTones: GemTone[] = ['ruby', 'diamond', 'champagne', 'rose'];
	const storyTones: GemTone[] = ['ruby', 'diamond', 'champagne', 'rose', 'sapphire'];
	const roman = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
	/** Longest single word of the names: display sizes shrink so a long name never breaks mid-word. */
	const longestWord = $derived(
		Math.max(6, ...`${kit.groom} ${kit.bride}`.split(/\s+/).map((word) => word.length))
	);

	/**
	 * Gallery "vitrine" shapes: a 3-column tray on desktop (feature 2×2 + fillers, never leaving holes) and a
	 * 2-column tray on phones.
	 */
	function tile(index: number, count: number) {
		const pos = index % 6;
		const size = Math.min(6, count - Math.floor(index / 6) * 6);
		let desk = 'one';
		if (size === 1) desk = 'full';
		else if (size === 2) desk = pos === 0 ? 'two' : 'one';
		else if (pos === 0) desk = 'feature';
		else if (pos === 3 && size === 4) desk = 'full';
		else if (pos === 4 && size === 5) desk = 'two';
		const phoneWide = pos === 0 || (pos === size - 1 && (size - 1) % 2 === 1);
		return `d-${desk}${phoneWide ? ' m-wide' : ''}`;
	}

	/** Light direction for the gem facets, driven by the pointer and by scrolling; also tilts the cover box. */
	const glint: Attachment<HTMLElement> = (root) => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		let px = 0.2;
		let py = 0.15;
		let moved = false;
		let frame = 0;
		const update = () => {
			frame = 0;
			const angle = (Math.atan2(py - 0.5, px - 0.5) * 180) / Math.PI + window.scrollY * 0.14;
			root.style.setProperty('--light', `${angle.toFixed(1)}deg`);
			if (!moved) return;
			root.style.setProperty('--px', ((px - 0.5) * 2).toFixed(3));
			root.style.setProperty('--py', ((py - 0.5) * 2).toFixed(3));
		};
		const queue = () => {
			if (!frame) frame = requestAnimationFrame(update);
		};
		const move = (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;
			moved = true;
			px = event.clientX / window.innerWidth;
			py = event.clientY / window.innerHeight;
			queue();
		};
		window.addEventListener('pointermove', move, { passive: true });
		window.addEventListener('scroll', queue, { passive: true });
		queue();
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('pointermove', move);
			window.removeEventListener('scroll', queue);
		};
	};
</script>

{#snippet heading(id: string, no: string, label: string, title: string)}
	<header class="pm-head" data-reveal>
		<p class="pm-eyebrow">
			<span>{no}</span>
			<span class="pm-eyebrow-gem"><PermataGem tone="champagne" /></span>
			<span>{label}</span>
		</p>
		<h2 {id}>{title}</h2>
	</header>
{/snippet}

<main class="permata-theme" style:--word={longestWord} {@attach glint}>
	{#if kit.coverVisible}
		<PermataCover {kit} exit={EXIT} />
	{/if}

	{#if kit.opened}
		<div class="pm-content" tabindex="-1" {@attach kit.reveal}>
			<!-- HERO: the opened case, the couple portrait set into the satin lid -->
			<section class="pm-hero" aria-label="Pembuka" data-reveal>
				<div class="pm-wrap hero-grid">
					<div class="hero-copy hero-top">
						<p class="pm-eyebrow hero-eyebrow">
							<span>Undangan Pernikahan</span>
							<span class="pm-eyebrow-gem"><PermataGem tone="ruby" /></span>
							<span>The Wedding of</span>
						</p>
						<h2 class="hero-names">
							<span class="hero-name">{kit.groom}</span>
							<span class="hero-amp">&amp;</span>
							<span class="hero-name">{kit.bride}</span>
						</h2>
					</div>
					<div class="hero-copy hero-bottom">
						<p class="hero-intro">
							Dengan penuh rasa syukur, kami bermaksud melangsungkan pernikahan kami. Kehadiran
							Bapak/Ibu/Saudara/i adalah permata yang melengkapi hari bahagia kami.
						</p>
						<p class="hero-date">
							<span class="hero-date-gem"><PermataGem tone="diamond" sparkle /></span>
							<span>{kit.eventDate.date}</span>
						</p>
					</div>

					<div class="case">
						<div class="case-lid">
							<div class="case-lining">
								<div class="case-window">
									{#if wedding.cover_url}
										<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
									{:else}
										<span class="case-mono" aria-hidden="true"
											>{kit.groom.charAt(0)}<i>&amp;</i>{kit.bride.charAt(0)}</span
										>
									{/if}
								</div>
							</div>
						</div>
						<div class="case-base" aria-hidden="true">
							<span class="case-tray"></span>
							<span class="case-front"
								><span class="case-clasp"><PermataGem tone="ruby" /></span></span
							>
							<span class="case-ring"><PermataRing /></span>
						</div>
						<span class="case-shadow" aria-hidden="true"></span>
					</div>
				</div>
			</section>

			{#if wedding.quote}
				<section class="pm-quote" aria-label="Kutipan">
					<figure class="quote-card" data-reveal>
						<span class="quote-gem"><PermataGem tone="ruby" sparkle /></span>
						<blockquote>{wedding.quote}</blockquote>
						<span class="quote-rule" aria-hidden="true"></span>
					</figure>
				</section>
			{/if}

			<!-- COUPLE: two cabochon settings -->
			<section class="pm-section pm-couple" aria-labelledby="{uid}-couple">
				<div class="pm-wrap">
					{@render heading(`${uid}-couple`, 'No. 02', 'The Couple', 'Mempelai')}
					<div class="couple-grid">
						{#each kit.people as person, index (person.key)}
							<article class="couple-card tray" aria-label={person.role} data-reveal>
								<div class="setting">
									<span class="prong p1" aria-hidden="true"></span>
									<span class="prong p2" aria-hidden="true"></span>
									<span class="prong p3" aria-hidden="true"></span>
									<span class="prong p4" aria-hidden="true"></span>
									<div class="cabochon">
										{#if person.photo}<img
												src={person.photo}
												alt={person.name}
												loading="lazy"
												decoding="async"
												width="480"
												height="640"
											/>{:else}<span class="cabochon-initial" aria-hidden="true"
												>{person.name.charAt(0)}</span
											>{/if}
									</div>
								</div>
								<p class="couple-role">{person.role}</p>
								<h3>{person.name}</h3>
								{#if person.parents}<p class="couple-parents">
										<span>{person.relationship}</span><br />{person.parents}
									</p>{/if}
							</article>
							{#if index === 0}
								<div class="couple-and" aria-hidden="true">
									<span class="couple-and-gem"><PermataGem tone="ruby" sparkle /></span>
									<span class="couple-and-amp">&amp;</span>
								</div>
							{/if}
						{/each}
					</div>
				</div>
			</section>

			<!-- EVENTS: emerald-cut countdown + drawer trays -->
			<section class="pm-section pm-events" aria-labelledby="{uid}-events">
				<div class="pm-wrap events-grid">
					<div class="events-side">
						{@render heading(`${uid}-events`, 'No. 03', 'Save the Date', 'Waktu & Tempat')}
						{#if kit.targetDate}
							<div
								class="countdown"
								role="timer"
								aria-label="Hitung mundur hari bahagia"
								data-reveal
							>
								{#each kit.countdownItems as item, index (item.label)}
									<div class="cd-tile" style:--d="{index * 90}ms">
										<span class="cd-stone">
											<PermataGem cut="emerald" tone={countdownTones[index]} />
											<strong class:is-long={item.value > 99}>{pad(item.value)}</strong>
										</span>
										<span class="cd-label">{item.label}</span>
									</div>
								{/each}
							</div>
							<p class="events-note" data-reveal>
								Menghitung hari menuju <em>{kit.eventDate.date}</em>. Kami menantikan kehadiran
								Bapak/Ibu/Saudara/i.
							</p>
						{/if}
					</div>
					<div class="events-list">
						{#each kit.events as event, index (event.key)}
							<article class="event tray" data-reveal>
								<header class="event-head">
									<span class="event-gem"><PermataGem tone={index ? 'diamond' : 'ruby'} /></span>
									<span class="event-no">Kompartemen {roman[index]}</span>
								</header>
								<h3>{event.label}</h3>
								{#if event.calendar}
									<div class="event-cal">
										<span>{event.calendar.weekday}</span>
										<strong>{event.calendar.day}</strong>
										<span>{event.calendar.monthYear}</span>
									</div>
								{/if}
								{#if !event.calendar}<p class="event-date">{event.date.date}</p>{/if}
								<p class="event-time">{event.date.time}</p>
								{#if event.address}<p class="event-address">{event.address}</p>{/if}
								{#if event.maps}<a
										class="pm-btn"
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
				<!-- STORY: a necklace with a pendant per chapter -->
				<section class="pm-section pm-story" aria-labelledby="{uid}-story">
					<div class="pm-wrap">
						{@render heading(`${uid}-story`, 'No. 04', 'Our Story', 'Kisah Kami')}
						<ol class="story">
							{#each wedding.stories as story, index (story.id)}
								<li class="story-item" class:is-alt={index % 2 === 1} data-reveal>
									<span class="story-pendant" aria-hidden="true"
										><PermataGem tone={storyTones[index % storyTones.length]} /></span
									>
									<div class="story-card tray">
										{#if story.image_url}<div class="story-photo">
												<img
													src={story.image_url}
													alt=""
													loading="lazy"
													decoding="async"
													width="640"
													height="480"
												/>
											</div>{/if}
										<div class="story-text">
											<p class="story-meta">
												<span>Bab {roman[index] ?? index + 1}</span>
												{#if story.date}<span>{formatStoryDate(story.date)}</span>{/if}
											</p>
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
				<!-- GALLERY: a vitrine tray of compartments -->
				<section class="pm-section pm-gallery" aria-labelledby="{uid}-gallery">
					<div class="pm-wrap">
						{@render heading(`${uid}-gallery`, 'No. 05', 'Gallery', 'Galeri')}
						<div class="vitrine tray">
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									class="vit-cell {tile(index, wedding.gallery.length)}"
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
									<span class="vit-no" aria-hidden="true">{pad(index + 1)}</span>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/if}

			<div class="pm-wrap pm-reply">
				<!-- RSVP: satin card -->
				<section class="pm-section pm-rsvp" aria-labelledby="{uid}-rsvp">
					{@render heading(`${uid}-rsvp`, 'No. 06', 'R.S.V.P.', 'Konfirmasi Kehadiran')}
					<div class="rsvp-card" data-reveal>
						{#if rsvp.loading}<p class="rsvp-note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}<p class="rsvp-note">
								Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
							</p>
						{:else if !rsvp.guest}
							<p class="rsvp-note" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="pm-btn is-dark" onclick={rsvp.loadGuest}
								>Coba lagi</button
							>
						{:else}
							<form class="rsvp-form" onsubmit={rsvp.submit}>
								<div class="field">
									<label for="{uid}-guest-name">Nama tamu</label>
									<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<div class="choices">
										<label class="choice" class:chosen={rsvp.attendance === 'attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/><span class="choice-gem"><PermataGem tone="ruby" still /></span>Ya, saya
											hadir</label
										>
										<label class="choice" class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span class="choice-gem"><PermataGem tone="diamond" still /></span>Maaf,
											tidak bisa hadir</label
										>
									</div>
								</fieldset>
								<div class="field">
									<div class="field-row">
										<label for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="count">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
								</div>
								<button class="pm-btn is-dark rsvp-submit" type="submit" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="rsvp-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="rsvp-ok" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<!-- WISHES: a velvet drawer of engraved tags -->
				<section class="pm-section pm-wishes" aria-labelledby="{uid}-wishes">
					{@render heading(`${uid}-wishes`, 'No. 07', 'Wishes', 'Ucapan & Doa')}
					<div class="wishes-frame tray" data-reveal>
						<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
						<div
							class="wishes"
							tabindex="0"
							role="region"
							aria-label="Daftar ucapan dan doa"
							{@attach rsvp.wishes}
						>
							{#each rsvp.messages as wish, index (index)}
								<article class="wish">
									<span class="wish-gem" aria-hidden="true"
										><PermataGem
											still
											tone={wish.rsvp_status === 'attending'
												? 'ruby'
												: wish.rsvp_status === 'not_attending'
													? 'diamond'
													: 'champagne'}
										/></span
									>
									<div class="wish-body">
										<div class="wish-head">
											<h3>{wish.name}</h3>
											<span class="wish-status">{attendanceLabel(wish.rsvp_status)}</span>
										</div>
										<p>{wish.message}</p>
									</div>
								</article>
							{/each}
							{#if rsvp.messagesLoading}<p class="wishes-note" role="status">
									Memuat ucapan...
								</p>{/if}
							{#if rsvp.messagesError}<p class="wishes-note" role="alert">{rsvp.messagesError}</p>
								<button type="button" class="pm-btn" onclick={rsvp.retryMessages}>Coba lagi</button>
							{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="wishes-note">
									Belum ada ucapan.
								</p>{/if}
						</div>
					</div>
				</section>
			</div>

			{#if kit.showGifts}
				<!-- GIFTS: champagne-gold cards -->
				<section class="pm-section pm-gift" aria-labelledby="{uid}-gift">
					<div class="pm-wrap gift-grid">
						<div class="gift-side">
							{@render heading(`${uid}-gift`, 'No. 08', 'Gift', 'Tanda Kasih')}
							<p class="gift-intro" data-reveal>
								Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
								melalui:
							</p>
						</div>
						<div class="gift-cards">
							{#each kit.gifts as gift, index (index)}
								<article class="gift-card" data-reveal>
									<div class="gift-top">
										<h3>{gift.provider || gift.name}</h3>
										<span class="gift-chip" aria-hidden="true"
											><PermataGem tone={index ? 'diamond' : 'ruby'} /></span
										>
									</div>
									<p class="gift-number">{gift.number}</p>
									<p class="gift-owner">{gift.owner || gift.name}</p>
									<button
										type="button"
										class="pm-btn is-dark"
										onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
									>
								</article>
							{/each}
							<p class="gift-status" role="status">{kit.copyFeedback}</p>
						</div>
					</div>
				</section>
			{/if}

			<footer class="pm-closing" aria-labelledby="{uid}-closing" data-reveal>
				<div class="closing-box" aria-hidden="true">
					<span class="closing-lid"
						><span class="closing-mono">{kit.groom.charAt(0)}<i>&amp;</i>{kit.bride.charAt(0)}</span
						></span
					>
					<span class="closing-base"><span class="closing-clasp"></span></span>
				</div>
				<h2 id="{uid}-closing">Terima Kasih</h2>
				<p class="closing-text">
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="closing-couple">{kit.couple}</p>
				<p class="closing-date">{kit.eventDate.date}</p>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="pm-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="lb-frame">
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
			</div>
			<div class="lb-bar">
				<p class="lb-count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
				{#if wedding.gallery.length > 1}
					<button type="button" class="lb-btn" onclick={kit.previousPhoto}>Sebelumnya</button>
					<button type="button" class="lb-btn" onclick={kit.nextPhoto}>Berikutnya</button>
				{/if}
				<button type="button" class="lb-btn is-close" onclick={kit.closePhoto}>Tutup</button>
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="pm-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><span class="pm-music-gem"><PermataGem tone="diamond" /></span></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Permata Display';
		src: url('/fonts/mewah/permata-noto-serif-display.woff2') format('woff2');
		font-weight: 200 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Permata Display';
		src: url('/fonts/mewah/permata-noto-serif-display-italic.woff2') format('woff2');
		font-weight: 200 700;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Permata Urbanist';
		src: url('/fonts/mewah/permata-urbanist.woff2') format('woff2');
		font-weight: 300 600;
		font-style: normal;
		font-display: swap;
	}

	.permata-theme {
		--velvet: #2a0e18;
		--velvet-2: #3a1522;
		--velvet-3: #4d1c2e;
		--velvet-deep: #18060d;
		--ivory: #f6ede4;
		--ivory-soft: #d9c8c0;
		--gold: #e3c79a;
		--gold-deep: #b8925e;
		--ice: #bfd7e0;
		--satin: #f4e8dc;
		--ink: #3a1522;
		--ink-soft: #6b3a4a;
		--serif: 'Permata Display', 'Didot', 'Bodoni 72', Georgia, serif;
		--sans: 'Permata Urbanist', 'Avenir Next', 'Helvetica Neue', system-ui, sans-serif;
		--ease-out: cubic-bezier(0.2, 0.75, 0.2, 1);
		--gutter: clamp(1.25rem, 5vw, 4.5rem);
		--light: -135deg;
		--gold-metal: linear-gradient(
			115deg,
			#9c7a46 0%,
			#e3c79a 18%,
			#fff3d8 32%,
			#c9a46c 48%,
			#f2dcb3 64%,
			#b48d58 82%,
			#ecd2a4 100%
		);
		--grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 0.8 0 0 0 0 0.86 0.24 0 0 0 -0.08'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
		--satin-sheen: linear-gradient(
			115deg,
			#ead9c8 0%,
			#fbf4ec 24%,
			#e4cfbc 44%,
			#fff8f1 60%,
			#e8d6c4 80%,
			#f6ebdf 100%
		);
		position: relative;
		min-height: 100svh;
		background: var(--velvet);
		color: var(--ivory);
		font-family: var(--sans);
		font-weight: 300;
		font-size: 1rem;
		line-height: 1.7;
		overflow-x: clip;
		-webkit-font-smoothing: antialiased;
	}
	.permata-theme :global(*),
	.permata-theme :global(*::before),
	.permata-theme :global(*::after) {
		box-sizing: border-box;
	}
	.permata-theme :global(:focus-visible) {
		outline: 2px solid var(--ice);
		outline-offset: 3px;
	}

	/* ---------- canvas ---------- */
	.pm-content {
		position: relative;
		background:
			var(--grain), radial-gradient(90rem 50rem at 15% 8%, rgb(120 40 66 / 0.35), transparent 60%),
			radial-gradient(70rem 50rem at 90% 40%, rgb(120 40 66 / 0.28), transparent 60%),
			radial-gradient(80rem 50rem at 10% 75%, rgb(120 40 66 / 0.3), transparent 60%), var(--velvet);
		background-size:
			180px 180px,
			auto,
			auto,
			auto,
			auto;
	}
	.pm-content:focus {
		outline: none;
	}
	/* The light that spilled from the box fades away as the content appears. */
	.pm-content::before {
		content: '';
		position: fixed;
		inset: 0;
		z-index: 30;
		pointer-events: none;
		background:
			radial-gradient(60% 50% at 50% 50%, #fffaf0, transparent 75%),
			radial-gradient(circle at 50% 50%, #f3e2c6, #e3c79a);
		animation: pm-veil 1.1s ease 0.05s both;
	}
	@keyframes pm-veil {
		from {
			opacity: 1;
		}
		to {
			opacity: 0;
			visibility: hidden;
		}
	}
	.pm-wrap {
		width: min(100% - 2 * var(--gutter), 1240px);
		margin-inline: auto;
	}
	.pm-section {
		position: relative;
		padding-block: clamp(4.5rem, 11vw, 8.5rem);
	}
	.pm-content img {
		display: block;
		max-width: 100%;
		height: auto;
	}

	/* ---------- reveal ---------- */
	[data-reveal] {
		transition:
			opacity 1s var(--ease-out),
			transform 1s var(--ease-out);
	}
	[data-reveal]:not(:global(.is-in)) {
		opacity: 0;
		transform: translateY(26px);
	}

	/* ---------- shared pieces ---------- */
	.pm-eyebrow {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		margin: 0;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.pm-eyebrow-gem {
		flex: none;
		width: 0.8rem;
		height: 0.8rem;
	}
	.pm-head {
		display: grid;
		justify-items: center;
		gap: 0.9rem;
		margin-bottom: clamp(2.5rem, 6vw, 4rem);
		text-align: center;
	}
	.pm-head h2 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(2.4rem, 8.5vw, 4.4rem);
		line-height: 1.05;
		letter-spacing: -0.01em;
		text-wrap: balance;
	}
	.pm-head h2::after {
		content: '';
		display: block;
		width: 4.5rem;
		height: 1px;
		margin: 1.1rem auto 0;
		background: linear-gradient(90deg, transparent, var(--gold), transparent);
	}
	.tray {
		position: relative;
		border-radius: 18px;
		background: var(--grain), radial-gradient(140% 100% at 50% 0%, #4c1b2d, #35101f 55%, #2a0b17);
		background-size:
			180px 180px,
			auto;
		box-shadow:
			inset 0 1px 0 rgb(255 220 230 / 0.06),
			inset 0 22px 40px -24px rgb(0 0 0 / 0.75),
			0 0 0 1px rgb(227 199 154 / 0.6),
			0 0 0 6px #22080f,
			0 0 0 7px rgb(227 199 154 / 0.22),
			0 34px 60px -30px rgb(0 0 0 / 0.85);
	}
	.pm-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 2.9rem;
		padding: 0.6rem 1.5rem;
		border: 0;
		border-radius: 999px;
		background: var(--gold-metal);
		background-size: 220% 100%;
		color: var(--ink);
		font: 600 0.74rem/1.2 var(--sans);
		letter-spacing: 0.2em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		box-shadow:
			inset 0 0 0 1px rgb(255 244 220 / 0.5),
			0 10px 24px -12px rgb(0 0 0 / 0.8);
		transition:
			background-position 0.7s var(--ease-out),
			transform 0.25s var(--ease-out);
	}
	.pm-btn:hover {
		background-position: 100% 0;
		transform: translateY(-1px);
	}
	.pm-btn.is-dark {
		background: linear-gradient(135deg, #5a1c30, #2a0e18);
		color: var(--gold);
		box-shadow:
			inset 0 0 0 1px rgb(227 199 154 / 0.6),
			0 10px 24px -12px rgb(0 0 0 / 0.6);
	}
	.pm-btn.is-dark:hover {
		color: #fff3d8;
	}
	.pm-btn:disabled {
		opacity: 0.6;
		cursor: default;
	}

	/* ---------- hero ---------- */
	.pm-hero {
		position: relative;
		display: grid;
		align-items: center;
		min-height: 100svh;
		padding-block: clamp(3.5rem, 9vw, 6rem) clamp(4rem, 9vw, 6rem);
		background: radial-gradient(60% 50% at 70% 45%, rgb(160 70 96 / 0.28), transparent 70%);
	}
	.pm-hero[data-reveal]:not(:global(.is-in)) {
		transform: none;
	}
	.hero-grid {
		display: grid;
		gap: clamp(2.5rem, 7vw, 4rem);
		justify-items: center;
		text-align: center;
	}
	.hero-copy {
		display: grid;
		justify-items: center;
		gap: 1.25rem;
	}
	.hero-copy > * {
		animation: pm-rise 1.2s var(--ease-out) both;
	}
	.hero-top > :nth-child(2) {
		animation-delay: 0.15s;
	}
	.hero-bottom > :nth-child(1) {
		animation-delay: 0.4s;
	}
	.hero-bottom > :nth-child(2) {
		animation-delay: 0.55s;
	}
	.case {
		order: 1;
	}
	.hero-bottom {
		order: 2;
	}
	@keyframes pm-rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.hero-eyebrow {
		flex-wrap: wrap;
		justify-content: center;
	}
	.hero-names {
		display: grid;
		margin: 0;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(2.2rem, min(15vw, calc(160vw / var(--word))), 5.4rem);
		line-height: 0.98;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.hero-amp {
		font-style: italic;
		font-size: 0.62em;
		line-height: 1.1;
		color: var(--gold);
	}
	.hero-intro {
		max-width: 34rem;
		margin: 0;
		color: var(--ivory-soft);
		font-size: 1rem;
	}
	.hero-date {
		display: inline-flex;
		align-items: center;
		gap: 0.75rem;
		margin: 0;
		padding: 0.55rem 1.2rem 0.55rem 0.6rem;
		border: 1px solid rgb(227 199 154 / 0.45);
		border-radius: 999px;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(1.05rem, 4vw, 1.25rem);
		color: var(--gold);
	}
	.hero-date-gem {
		width: 1.6rem;
		height: 1.6rem;
	}

	/* the opened case */
	.case {
		position: relative;
		width: min(84vw, 25rem);
		animation: pm-case 1.4s var(--ease-out) 0.1s both;
	}
	@keyframes pm-case {
		from {
			opacity: 0;
			transform: translateY(30px) scale(0.96);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.case-lid {
		position: relative;
		width: 88%;
		margin-inline: auto;
		aspect-ratio: 0.84;
		padding: 7%;
		border-radius: 28px 28px 10px 10px;
		background: var(--grain), radial-gradient(120% 100% at 50% 0%, #6a2840, #3e1222 60%, #2c0b18);
		background-size:
			180px 180px,
			auto;
		box-shadow:
			inset 0 0 0 1.5px rgb(227 199 154 / 0.8),
			inset 0 0 0 6px #2c0b18,
			inset 0 0 0 7px rgb(227 199 154 / 0.3),
			0 30px 60px -30px rgb(0 0 0 / 0.9);
	}
	.case-lining {
		position: relative;
		display: grid;
		place-items: center;
		height: 100%;
		padding: 9%;
		border-radius: 18px 18px 6px 6px;
		background:
			radial-gradient(circle at 50% 50%, rgb(160 110 100 / 0.55) 0 1.6px, transparent 2.4px) 0 0 /
				34px 34px,
			repeating-linear-gradient(45deg, transparent 0 23px, rgb(150 100 92 / 0.28) 23px 24px),
			repeating-linear-gradient(-45deg, transparent 0 23px, rgb(150 100 92 / 0.28) 23px 24px),
			var(--satin-sheen);
		box-shadow:
			inset 0 10px 26px -6px rgb(60 20 30 / 0.55),
			inset 0 -6px 18px -8px rgb(60 20 30 / 0.4);
	}
	.case-window {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border-radius: 999px 999px 14px 14px;
		background: var(--velvet-2);
		box-shadow:
			0 0 0 3px #c9a46c,
			0 0 0 4px #fff3d8,
			0 0 0 7px #9c7a46,
			0 12px 24px -8px rgb(60 20 30 / 0.7);
	}
	.case-window img {
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: cover;
	}
	.case-mono {
		display: grid;
		place-items: center;
		height: 100%;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(3rem, 14vw, 4.5rem);
		color: var(--gold);
	}
	.case-mono i {
		font-size: 0.6em;
	}
	.case-base {
		position: relative;
		display: block;
		margin-top: -1px;
		aspect-ratio: 3.4;
	}
	.case-tray {
		position: absolute;
		left: 3%;
		right: 3%;
		top: 0;
		height: 30%;
		clip-path: polygon(3% 0, 97% 0, 100% 100%, 0 100%);
		background: linear-gradient(180deg, #8e6f62, #d9c3b0 40%, #f3e6d8);
	}
	.case-front {
		position: absolute;
		inset: 30% 0 0;
		border-radius: 6px 6px 16px 16px;
		background: var(--grain), linear-gradient(180deg, #5f2238, #3b1020 60%, #2a0a16);
		background-size:
			180px 180px,
			auto;
		box-shadow:
			inset 0 0 0 1.5px rgb(227 199 154 / 0.8),
			inset 0 3px 0 3px rgb(227 199 154 / 0.18),
			0 26px 40px -18px rgb(0 0 0 / 0.9);
	}
	.case-clasp {
		position: absolute;
		left: 50%;
		top: -10%;
		width: 12%;
		aspect-ratio: 1;
		translate: -50% 0;
		padding: 2%;
		border-radius: 30% 30% 50% 50%;
		background: var(--gold-metal);
		box-shadow: 0 6px 12px rgb(0 0 0 / 0.5);
	}
	.case-ring {
		position: absolute;
		left: 50%;
		bottom: 52%;
		width: 42%;
		translate: -50% 0;
		filter: drop-shadow(0 12px 16px rgb(0 0 0 / 0.55));
	}
	.case-shadow {
		position: absolute;
		left: 50%;
		bottom: -6%;
		width: 110%;
		height: 12%;
		translate: -50% 0;
		border-radius: 50%;
		background: radial-gradient(closest-side, rgb(6 0 3 / 0.7), transparent);
		z-index: -1;
	}

	/* ---------- quote ---------- */
	.pm-quote {
		padding: clamp(2rem, 6vw, 4rem) var(--gutter) clamp(0.5rem, 3vw, 2rem);
	}
	.quote-card {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 1.25rem;
		max-width: 46rem;
		margin: 0 auto;
		padding: clamp(2.5rem, 8vw, 4.5rem) clamp(1.5rem, 6vw, 4.5rem) clamp(2rem, 6vw, 3.5rem);
		border-radius: 4px;
		background: var(--satin-sheen);
		color: var(--ink);
		text-align: center;
		box-shadow:
			0 0 0 1px rgb(184 146 94 / 0.7),
			0 0 0 7px var(--satin),
			0 0 0 8px rgb(184 146 94 / 0.55),
			0 40px 70px -30px rgb(0 0 0 / 0.9);
	}
	.quote-card::before {
		content: '\201C';
		position: absolute;
		top: 0.1em;
		left: 0.18em;
		font-family: var(--serif);
		font-size: clamp(6rem, 20vw, 10rem);
		line-height: 1;
		color: rgb(184 146 94 / 0.28);
	}
	.quote-gem {
		position: absolute;
		top: 0;
		left: 50%;
		width: 2.6rem;
		height: 2.6rem;
		translate: -50% -55%;
	}
	blockquote {
		position: relative;
		margin: 0;
		font-family: var(--serif);
		font-style: italic;
		font-weight: 400;
		font-size: clamp(1.08rem, 3.6vw, 1.4rem);
		line-height: 1.65;
		color: var(--ink);
	}
	.quote-rule {
		width: 3.5rem;
		height: 1px;
		background: var(--gold-deep);
	}

	/* ---------- couple ---------- */
	.couple-grid {
		display: grid;
		gap: 1.75rem;
		justify-items: center;
	}
	.couple-card {
		display: grid;
		justify-items: center;
		width: 100%;
		max-width: 26rem;
		padding: clamp(2rem, 7vw, 2.75rem) 1.5rem 2.25rem;
		text-align: center;
	}
	.setting {
		position: relative;
		width: min(62%, 13rem);
		aspect-ratio: 3 / 4;
		margin-bottom: 1.75rem;
	}
	.cabochon {
		position: absolute;
		inset: 0;
		overflow: hidden;
		border-radius: 50%;
		background: var(--satin-sheen);
		box-shadow:
			0 0 0 3px #c9a46c,
			0 0 0 4px #fff1d2,
			0 0 0 8px #a4804c,
			0 0 0 9px rgb(255 241 210 / 0.6),
			0 22px 36px -12px rgb(0 0 0 / 0.85);
	}
	.cabochon::after {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: radial-gradient(60% 40% at 32% 18%, rgb(255 255 255 / 0.35), transparent 70%);
		pointer-events: none;
	}
	.cabochon img {
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: cover;
	}
	.cabochon-initial {
		display: grid;
		place-items: center;
		height: 100%;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(4rem, 18vw, 6rem);
		color: var(--ink);
	}
	.prong {
		position: absolute;
		z-index: 2;
		width: 9%;
		aspect-ratio: 1;
		translate: -50% -50%;
		border-radius: 0 50% 50% 50%;
		background: radial-gradient(circle at 60% 60%, #fff6e0, #e3c79a 45%, #8f6a39);
		box-shadow: 0 2px 4px rgb(0 0 0 / 0.55);
	}
	.p1 {
		left: 14.6%;
		top: 14.6%;
		rotate: 180deg;
	}
	.p2 {
		left: 85.4%;
		top: 14.6%;
		rotate: 270deg;
	}
	.p3 {
		left: 14.6%;
		top: 85.4%;
		rotate: 90deg;
	}
	.p4 {
		left: 85.4%;
		top: 85.4%;
		rotate: 0deg;
	}
	.couple-role {
		margin: 0 0 0.35rem;
		font-size: 0.7rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.couple-card h3 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(2.1rem, 8vw, 2.8rem);
		line-height: 1.1;
		overflow-wrap: anywhere;
	}
	.couple-parents {
		margin: 0.9rem 0 0;
		color: var(--ivory-soft);
		font-size: 0.95rem;
		line-height: 1.6;
	}
	.couple-parents span {
		font-family: var(--serif);
		font-style: italic;
		color: var(--gold);
	}
	.couple-and {
		display: grid;
		justify-items: center;
		gap: 0.25rem;
	}
	.couple-and-gem {
		width: 3rem;
		height: 3rem;
	}
	.couple-and-amp {
		font-family: var(--serif);
		font-style: italic;
		font-size: 2.2rem;
		line-height: 1;
		color: var(--gold);
	}

	/* ---------- events ---------- */
	.events-grid {
		display: grid;
		gap: 2.5rem;
	}
	.countdown {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.5rem, 2.5vw, 1rem);
		max-width: 34rem;
		margin-inline: auto;
	}
	.cd-tile {
		display: grid;
		justify-items: center;
		gap: 0.55rem;
	}
	.cd-stone {
		position: relative;
		display: grid;
		place-items: center;
		width: 100%;
		aspect-ratio: 104 / 128;
	}
	.cd-stone :global(.pm-gem) {
		position: absolute;
		inset: 0;
	}
	.cd-stone strong {
		position: relative;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.45rem, 6.4vw, 2.6rem);
		line-height: 1;
		font-variant-numeric: lining-nums tabular-nums;
		color: #fff;
		text-shadow:
			0 1px 2px rgb(0 0 0 / 0.75),
			0 0 14px rgb(0 0 0 / 0.5);
	}
	.cd-stone strong.is-long {
		font-size: clamp(1.1rem, 4.6vw, 2rem);
		letter-spacing: -0.03em;
	}
	.events-note {
		max-width: 24rem;
		margin: 2rem auto 0;
		text-align: center;
		color: var(--ivory-soft);
	}
	.events-note em {
		font-family: var(--serif);
		color: var(--gold);
	}
	.cd-label {
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.countdown:global(.is-in) .cd-tile {
		animation: pm-glint-in 1.1s var(--ease-out) both;
		animation-delay: var(--d);
	}
	@keyframes pm-glint-in {
		from {
			opacity: 0;
			transform: translateY(14px) rotate(-4deg) scale(0.9);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	.events-list {
		display: grid;
		gap: 2.25rem;
	}
	.event {
		display: grid;
		justify-items: center;
		gap: 0.3rem;
		padding: 2rem clamp(1.25rem, 5vw, 2.5rem) 2.25rem;
		text-align: center;
	}
	.event-head {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		margin-bottom: 0.5rem;
	}
	.event-gem {
		width: 1.4rem;
		height: 1.4rem;
	}
	.event-no {
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.event h3 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(2rem, 7vw, 2.6rem);
		line-height: 1.1;
	}
	.event-cal {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 1rem;
		width: 100%;
		max-width: 20rem;
		margin: 1rem 0 0.5rem;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ivory-soft);
	}
	.event-cal span:first-child {
		text-align: right;
		padding-block: 0.4rem;
		border-block: 1px solid rgb(227 199 154 / 0.4);
	}
	.event-cal span:last-child {
		text-align: left;
		padding-block: 0.4rem;
		border-block: 1px solid rgb(227 199 154 / 0.4);
	}
	.event-cal strong {
		font-family: var(--serif);
		font-weight: 300;
		font-size: 3.6rem;
		line-height: 1;
		letter-spacing: 0;
		color: var(--gold);
	}
	.event-date {
		margin: 0;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.05rem;
		color: var(--ivory);
	}
	.event-time {
		margin: 0;
		font-weight: 500;
		letter-spacing: 0.12em;
		color: var(--gold);
	}
	.event-address {
		max-width: 26rem;
		margin: 0.6rem 0 1.1rem;
		color: var(--ivory-soft);
	}

	/* ---------- story: necklace ---------- */
	.story {
		position: relative;
		display: grid;
		gap: clamp(2.5rem, 7vw, 4rem);
		margin: 0;
		padding: 0 0 0 2.6rem;
		list-style: none;
	}
	.story::before {
		content: '';
		position: absolute;
		top: 0.5rem;
		bottom: 0.5rem;
		left: 0.85rem;
		width: 8px;
		translate: -50% 0;
		background: radial-gradient(
				ellipse 3px 5.5px at 50% 50%,
				transparent 55%,
				#e3c79a 62%,
				#9c7a46 85%,
				transparent 92%
			)
			0 0 / 8px 10px repeat-y;
		opacity: 0.9;
	}
	.story-item {
		position: relative;
	}
	.story-pendant {
		position: absolute;
		top: 1.4rem;
		left: -2.6rem;
		width: 1.7rem;
		height: 1.7rem;
		translate: 0 0;
	}
	.story-card {
		overflow: hidden;
	}
	.story-photo {
		aspect-ratio: 16 / 10;
		overflow: hidden;
		border-bottom: 1px solid rgb(227 199 154 / 0.5);
	}
	.story-photo img {
		width: 100%;
		height: 100%;
		max-width: none;
		object-fit: cover;
		transition: transform 1.6s var(--ease-out);
	}
	.story-item:hover .story-photo img {
		transform: scale(1.04);
	}
	.story-text {
		padding: 1.5rem clamp(1.25rem, 4vw, 2rem) 1.75rem;
	}
	.story-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1rem;
		margin: 0 0 0.5rem;
		font-size: 0.68rem;
		font-weight: 500;
		letter-spacing: 0.24em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.story-text h3 {
		margin: 0 0 0.6rem;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(1.6rem, 5.5vw, 2.1rem);
		line-height: 1.15;
	}
	.story-text p:last-child {
		margin: 0;
		color: var(--ivory-soft);
	}

	/* ---------- gallery: vitrine ---------- */
	.vitrine {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		grid-auto-rows: clamp(9rem, 40vw, 15rem);
		gap: 10px;
		padding: 10px;
		grid-auto-flow: dense;
	}
	.vit-cell {
		position: relative;
		overflow: hidden;
		padding: 0;
		border: 0;
		border-radius: 10px;
		background: var(--velvet-deep);
		cursor: zoom-in;
		box-shadow:
			inset 0 0 0 1px rgb(227 199 154 / 0.55),
			inset 0 10px 24px rgb(0 0 0 / 0.7);
	}
	.vit-cell.m-wide {
		grid-column: span 2;
	}
	.vit-cell img {
		position: absolute;
		inset: 6px;
		width: calc(100% - 12px);
		height: calc(100% - 12px);
		max-width: none;
		border-radius: 6px;
		object-fit: cover;
		transition:
			transform 1.2s var(--ease-out),
			filter 0.6s ease;
	}
	.vit-cell::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			110deg,
			transparent 35%,
			rgb(255 248 230 / 0.35) 50%,
			transparent 65%
		);
		transform: translateX(-120%);
		transition: transform 1s var(--ease-out);
		pointer-events: none;
	}
	.vit-cell:hover::after,
	.vit-cell:focus-visible::after {
		transform: translateX(120%);
	}
	.vit-cell:hover img {
		transform: scale(1.04);
	}
	.vit-no {
		position: absolute;
		left: 14px;
		bottom: 12px;
		padding: 0.15rem 0.55rem;
		border-radius: 999px;
		background: rgb(26 6 13 / 0.7);
		color: var(--gold);
		font-size: 0.66rem;
		font-weight: 500;
		letter-spacing: 0.2em;
	}

	/* ---------- RSVP + wishes ---------- */
	.pm-reply {
		display: grid;
	}
	.rsvp-card {
		position: relative;
		max-width: 36rem;
		margin-inline: auto;
		padding: clamp(1.75rem, 6vw, 2.75rem) clamp(1.25rem, 5vw, 2.5rem);
		border-radius: 4px;
		background: var(--satin-sheen);
		color: var(--ink);
		box-shadow:
			0 0 0 1px rgb(184 146 94 / 0.7),
			0 0 0 7px var(--satin),
			0 0 0 8px rgb(184 146 94 / 0.55),
			0 40px 70px -30px rgb(0 0 0 / 0.9);
	}
	.rsvp-note {
		margin: 0 0 1rem;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.1rem;
		text-align: center;
	}
	.rsvp-note:last-child {
		margin: 0;
	}
	.rsvp-form {
		display: grid;
		gap: 1.4rem;
	}
	.field {
		display: grid;
		gap: 0.45rem;
	}
	.field-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.field label,
	legend {
		font-size: 0.7rem;
		font-weight: 600;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--ink-soft);
	}
	.count {
		font-size: 0.75rem;
		color: var(--ink-soft);
	}
	input:not([type='radio']),
	textarea {
		width: 100%;
		padding: 0.8rem 1rem;
		border: 1px solid rgb(184 146 94 / 0.75);
		border-radius: 10px;
		background: rgb(255 252 248 / 0.75);
		color: var(--ink);
		font: 400 1rem/1.5 var(--sans);
		box-shadow: inset 0 2px 6px rgb(90 40 50 / 0.1);
	}
	input[readonly] {
		font-family: var(--serif);
		font-size: 1.15rem;
		background: transparent;
		box-shadow: none;
		border-style: dashed;
	}
	textarea {
		resize: vertical;
		min-height: 7.5rem;
	}
	input:focus-visible,
	textarea:focus-visible {
		outline: 2px solid var(--ink);
		outline-offset: 2px;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	legend {
		padding: 0;
		margin-bottom: 0.55rem;
	}
	.choices {
		display: grid;
		gap: 0.6rem;
	}
	.choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		min-height: 3.2rem;
		padding: 0.6rem 1rem;
		border: 1px solid rgb(184 146 94 / 0.6);
		border-radius: 999px;
		background: rgb(255 252 248 / 0.55);
		color: var(--ink);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.3s ease,
			border-color 0.3s ease,
			box-shadow 0.3s ease;
	}
	.choice input {
		position: absolute;
		opacity: 0;
		width: 1px;
		height: 1px;
	}
	.choice-gem {
		width: 1.5rem;
		height: 1.5rem;
		opacity: 0.45;
		filter: grayscale(0.7);
		transition:
			opacity 0.3s ease,
			filter 0.3s ease,
			transform 0.5s var(--ease-out);
	}
	.choice.chosen {
		border-color: var(--ink);
		background: #fffaf3;
		box-shadow: 0 0 0 1px var(--ink);
	}
	.choice.chosen .choice-gem {
		opacity: 1;
		filter: none;
		transform: rotate(45deg) scale(1.15);
	}
	.choice:has(input:focus-visible) {
		outline: 2px solid var(--ink);
		outline-offset: 3px;
	}
	.rsvp-submit {
		justify-self: stretch;
	}
	.rsvp-error,
	.rsvp-ok {
		margin: 0;
		padding: 0.7rem 1rem;
		border-radius: 10px;
		font-weight: 500;
	}
	.rsvp-error {
		background: rgb(155 27 58 / 0.1);
		color: #7d1230;
	}
	.rsvp-ok {
		background: rgb(58 21 34 / 0.08);
		color: var(--ink);
	}
	.pm-wishes {
		padding-top: 0;
	}
	.wishes-frame {
		max-width: 40rem;
		margin-inline: auto;
		padding: 8px;
	}
	.wishes {
		display: grid;
		gap: 0.75rem;
		max-height: 26rem;
		overflow-y: auto;
		padding: 0.9rem;
		border-radius: 12px;
		scrollbar-width: thin;
		scrollbar-color: rgb(227 199 154 / 0.6) transparent;
		overscroll-behavior: contain;
	}
	.wish {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.85rem;
		padding: 1rem 1.1rem;
		border-radius: 12px;
		background: rgb(255 240 245 / 0.04);
		box-shadow: inset 0 0 0 1px rgb(227 199 154 / 0.22);
	}
	.wish-gem {
		width: 1.2rem;
		height: 1.2rem;
		margin-top: 0.3rem;
	}
	.wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.2rem 0.75rem;
	}
	.wish h3 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 400;
		font-size: 1.2rem;
		line-height: 1.3;
		overflow-wrap: anywhere;
	}
	.wish-status {
		font-size: 0.64rem;
		font-weight: 500;
		letter-spacing: 0.2em;
		text-transform: uppercase;
		color: var(--gold);
	}
	.wish p {
		margin: 0.35rem 0 0;
		color: var(--ivory-soft);
		overflow-wrap: anywhere;
	}
	.wishes-note {
		margin: 0;
		padding: 1rem;
		text-align: center;
		font-family: var(--serif);
		font-style: italic;
		color: var(--ivory-soft);
	}

	/* ---------- gifts ---------- */
	.gift-grid {
		display: grid;
		gap: 0.5rem;
	}
	.gift-intro {
		max-width: 32rem;
		margin: -1.5rem auto 2.5rem;
		text-align: center;
		color: var(--ivory-soft);
	}
	.gift-cards {
		display: grid;
		gap: 1.5rem;
		justify-items: center;
	}
	.gift-card {
		position: relative;
		display: grid;
		gap: 0.35rem;
		width: 100%;
		max-width: 26rem;
		padding: 1.5rem 1.5rem 1.6rem;
		border-radius: 18px;
		overflow: hidden;
		background:
			repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 3px),
			var(--gold-metal);
		color: var(--ink);
		box-shadow:
			inset 0 0 0 1px rgb(255 248 230 / 0.7),
			inset 0 0 0 7px rgb(122 90 51 / 0.12),
			0 30px 50px -24px rgb(0 0 0 / 0.9);
	}
	.gift-card::after {
		content: '';
		position: absolute;
		inset: 0;
		background: linear-gradient(
			105deg,
			transparent 30%,
			rgb(255 255 255 / 0.45) 48%,
			transparent 62%
		);
		transform: translateX(-110%);
		pointer-events: none;
	}
	.gift-card:global(.is-in)::after {
		animation: pm-sheen 1.6s var(--ease-out) 0.4s both;
	}
	@keyframes pm-sheen {
		to {
			transform: translateX(110%);
		}
	}
	.gift-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		margin-bottom: 1.1rem;
	}
	.gift-card h3 {
		margin: 0;
		font-size: 0.78rem;
		font-weight: 600;
		letter-spacing: 0.26em;
		text-transform: uppercase;
	}
	.gift-chip {
		flex: none;
		width: 1.9rem;
		height: 1.9rem;
	}
	.gift-number {
		margin: 0;
		font-family: var(--serif);
		font-weight: 400;
		font-size: clamp(1.45rem, 6vw, 1.85rem);
		letter-spacing: 0.12em;
		font-variant-numeric: lining-nums tabular-nums;
		overflow-wrap: anywhere;
	}
	.gift-owner {
		margin: 0 0 1rem;
		font-family: var(--serif);
		font-style: italic;
		font-size: 1.05rem;
		color: #4a2030;
	}
	.gift-card .pm-btn {
		justify-self: start;
	}
	.gift-status {
		min-height: 1.5rem;
		margin: 0;
		text-align: center;
		color: var(--gold);
	}

	/* ---------- closing ---------- */
	.pm-closing {
		display: grid;
		justify-items: center;
		gap: 1rem;
		padding: clamp(4rem, 12vw, 8rem) var(--gutter) clamp(5rem, 14vw, 9rem);
		text-align: center;
		background: radial-gradient(60% 50% at 50% 30%, rgb(160 70 96 / 0.3), transparent 70%);
	}
	.closing-box {
		display: grid;
		justify-items: center;
		width: 11rem;
		margin-bottom: 1.25rem;
		perspective: 600px;
	}
	.closing-lid {
		display: grid;
		place-items: center;
		width: 100%;
		height: 3.6rem;
		border-radius: 16px 16px 4px 4px;
		background: var(--grain), linear-gradient(180deg, #6a2840, #3e1222);
		background-size:
			180px 180px,
			auto;
		box-shadow:
			inset 0 0 0 1.5px rgb(227 199 154 / 0.8),
			inset 0 0 0 5px #3e1222,
			inset 0 0 0 6px rgb(227 199 154 / 0.3);
		transform-origin: 50% 100%;
		transition: transform 1.3s cubic-bezier(0.5, 0, 0.15, 1) 0.35s;
	}
	/* Bookend of the cover: the case closes again as the guest reaches the end. */
	.pm-closing:not(:global(.is-in)) .closing-lid {
		transform: rotateX(68deg);
	}
	.closing-mono {
		font-family: var(--serif);
		font-size: 1.6rem;
		font-weight: 300;
		color: var(--gold);
	}
	.closing-mono i {
		font-size: 0.75em;
	}
	.closing-base {
		position: relative;
		width: 100%;
		height: 4rem;
		margin-top: 3px;
		border-radius: 4px 4px 12px 12px;
		background: var(--grain), linear-gradient(180deg, #5a1c30, #2a0a16);
		background-size:
			180px 180px,
			auto;
		box-shadow:
			inset 0 0 0 1.5px rgb(227 199 154 / 0.8),
			0 24px 30px -16px rgb(0 0 0 / 0.9);
	}
	.closing-base::before {
		content: '';
		position: absolute;
		left: 8%;
		right: 8%;
		top: -2px;
		height: 2px;
		border-radius: 2px;
		background: #fff6df;
		box-shadow: 0 0 14px 4px rgb(255 230 190 / 0.7);
		opacity: 0.25;
		transition: opacity 1.2s ease 1.2s;
	}
	.pm-closing:not(:global(.is-in)) .closing-base::before {
		opacity: 1;
	}
	.closing-clasp {
		position: absolute;
		left: 50%;
		top: -7px;
		width: 1.1rem;
		height: 1.3rem;
		translate: -50% 0;
		border-radius: 30% 30% 50% 50%;
		background: var(--gold-metal);
	}
	.pm-closing h2 {
		margin: 0;
		font-family: var(--serif);
		font-weight: 300;
		font-size: clamp(2.8rem, 11vw, 5.5rem);
		line-height: 1;
	}
	.closing-text {
		max-width: 34rem;
		margin: 0.5rem 0 0;
		color: var(--ivory-soft);
	}
	.closing-couple {
		margin: 1rem 0 0;
		font-family: var(--serif);
		font-style: italic;
		font-size: clamp(1.6rem, 6vw, 2.2rem);
		color: var(--gold);
	}
	.closing-date {
		margin: 0;
		font-size: 0.72rem;
		font-weight: 500;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--ivory-soft);
	}

	/* ---------- lightbox ---------- */
	.pm-lightbox {
		width: min(100vw - 1.5rem, 64rem);
		max-width: none;
		max-height: calc(100svh - 1.5rem);
		margin: auto;
		padding: 10px;
		border: 0;
		border-radius: 18px;
		background: var(--grain), radial-gradient(120% 100% at 50% 0%, #4c1b2d, #2a0b17);
		background-size:
			180px 180px,
			auto;
		color: var(--ivory);
		box-shadow:
			inset 0 0 0 1px rgb(227 199 154 / 0.6),
			0 40px 90px rgb(0 0 0 / 0.7);
		overflow: hidden;
	}
	.pm-lightbox::backdrop {
		background: rgb(14 3 8 / 0.88);
		backdrop-filter: blur(4px);
	}
	.lb-frame {
		display: grid;
		place-items: center;
		border-radius: 10px;
		overflow: hidden;
		background: var(--velvet-deep);
		box-shadow: inset 0 0 0 1px rgb(227 199 154 / 0.45);
	}
	.lb-frame img {
		display: block;
		width: 100%;
		max-height: calc(100svh - 8.5rem);
		object-fit: contain;
	}
	.lb-bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
		padding: 0.75rem 0.25rem 0.25rem;
	}
	.lb-count {
		margin: 0 auto 0 0.5rem;
		font-family: var(--serif);
		font-style: italic;
		color: var(--gold);
	}
	.lb-btn {
		min-height: 2.6rem;
		padding: 0.4rem 1rem;
		border: 1px solid rgb(227 199 154 / 0.55);
		border-radius: 999px;
		background: transparent;
		color: var(--ivory);
		font: 500 0.7rem/1 var(--sans);
		letter-spacing: 0.18em;
		text-transform: uppercase;
		cursor: pointer;
	}
	.lb-btn:hover {
		background: rgb(227 199 154 / 0.14);
	}
	.lb-btn.is-close {
		position: absolute;
		top: 20px;
		right: 20px;
		background: var(--gold-metal);
		color: var(--ink);
		border-color: transparent;
		box-shadow: 0 6px 16px rgb(0 0 0 / 0.5);
	}
	.lb-btn.is-close:hover {
		background: var(--gold-metal);
		filter: brightness(1.06);
	}

	/* ---------- music ---------- */
	.pm-music {
		position: fixed;
		right: clamp(1rem, 3vw, 2rem);
		bottom: clamp(1rem, 3vw, 2rem);
		z-index: 25;
		display: grid;
		place-items: center;
		width: 3.4rem;
		height: 3.4rem;
		padding: 0.7rem;
		border: 0;
		border-radius: 50%;
		background: radial-gradient(circle at 40% 30%, #6a2840, #2a0e18);
		cursor: pointer;
		box-shadow:
			inset 0 0 0 1.5px rgb(227 199 154 / 0.85),
			inset 0 0 0 4px #2a0e18,
			inset 0 0 0 5px rgb(227 199 154 / 0.35),
			0 12px 28px rgb(0 0 0 / 0.6);
	}
	.pm-music-gem {
		width: 100%;
		height: 100%;
		opacity: 0.6;
		transition: opacity 0.3s ease;
	}
	.pm-music.is-playing .pm-music-gem {
		opacity: 1;
		animation: pm-spin 9s linear infinite;
	}
	@keyframes pm-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ---------- tablet ---------- */
	@media (min-width: 700px) {
		.couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			gap: clamp(1rem, 3vw, 3rem);
		}
		.couple-card {
			max-width: none;
		}
		.events-list {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 1.75rem;
		}
		.vitrine {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			grid-auto-rows: clamp(11rem, 22vw, 17rem);
			gap: 12px;
			padding: 12px;
		}
		.vit-cell.m-wide {
			grid-column: auto;
		}
		.vit-cell.d-feature {
			grid-column: span 2;
			grid-row: span 2;
		}
		.vit-cell.d-two {
			grid-column: span 2;
		}
		.vit-cell.d-full {
			grid-column: 1 / -1;
		}
		.gift-cards {
			grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
			align-items: start;
		}
		.gift-status {
			grid-column: 1 / -1;
		}
		.story {
			padding: 0;
		}
		.story::before {
			left: 50%;
		}
		.story-item {
			display: grid;
			grid-template-columns: minmax(0, 1fr) 4rem minmax(0, 1fr);
		}
		.story-card {
			grid-column: 1;
		}
		.story-item.is-alt .story-card {
			grid-column: 3;
		}
		.story-pendant {
			left: 50%;
			top: 2rem;
			width: 2.2rem;
			height: 2.2rem;
			translate: -50% 0;
		}
		.story-item::before {
			content: '';
			position: absolute;
			top: 3.1rem;
			height: 1px;
			width: calc(2rem - 1.1rem);
			right: calc(50% + 1.1rem);
			background: var(--gold);
			opacity: 0.6;
		}
		.story-item.is-alt::before {
			right: auto;
			left: calc(50% + 1.1rem);
		}
	}

	/* ---------- desktop ---------- */
	@media (min-width: 1024px) {
		.pm-head {
			margin-bottom: 4.5rem;
		}
		.hero-grid {
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
			grid-template-areas:
				'top case'
				'bottom case';
			align-items: center;
			justify-items: stretch;
			text-align: left;
			column-gap: clamp(3rem, 6vw, 7rem);
			row-gap: 2rem;
		}
		.hero-copy {
			justify-items: start;
			gap: 1.75rem;
		}
		.hero-top {
			grid-area: top;
			align-self: end;
		}
		.hero-bottom {
			grid-area: bottom;
			align-self: start;
		}
		.case {
			grid-area: case;
		}
		.hero-eyebrow {
			justify-content: flex-start;
		}
		.hero-names {
			font-size: clamp(3.4rem, min(8.4vw, calc(80vw / var(--word))), 9.5rem);
			line-height: 0.92;
		}
		.hero-amp {
			padding-left: 0.6em;
			line-height: 1.15;
		}
		.hero-intro {
			font-size: 1.08rem;
		}
		.case {
			justify-self: center;
			width: min(100%, 30rem);
		}
		.events-grid {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
			align-items: start;
			gap: clamp(3rem, 6vw, 6rem);
		}
		.events-side {
			position: sticky;
			top: 4rem;
		}
		.events-side .pm-head {
			justify-items: start;
			text-align: left;
		}
		.events-side .pm-head h2::after {
			margin-left: 0;
		}
		.countdown {
			margin-inline: 0;
		}
		.events-list {
			grid-template-columns: 1fr;
		}
		.event {
			grid-template-columns: auto 1fr;
			justify-items: start;
			column-gap: 2.5rem;
			padding: 2.25rem 2.5rem 2.5rem;
			text-align: left;
		}
		.event > * {
			grid-column: 2;
		}
		.event-cal {
			grid-column: 1;
			grid-row: 1 / span 6;
			grid-template-columns: 1fr;
			justify-items: center;
			align-self: center;
			gap: 0.4rem;
			align-content: center;
			width: 10rem;
			aspect-ratio: 1;
			margin: 0;
			padding: 0.5rem;
			border-radius: 50%;
			box-shadow:
				inset 0 0 0 1px rgb(227 199 154 / 0.7),
				inset 0 0 0 6px rgb(20 4 10 / 0.5),
				inset 0 0 0 7px rgb(227 199 154 / 0.3),
				inset 0 14px 30px -12px rgb(0 0 0 / 0.8);
			background: radial-gradient(circle at 50% 35%, #4c1b2d, #22080f);
		}
		.event-cal span:first-child,
		.event-cal span:last-child {
			text-align: center;
			border: 0;
			padding: 0;
		}
		.event-cal strong {
			font-size: 3.4rem;
		}
		.event-cal span {
			font-size: 0.6rem;
			letter-spacing: 0.16em;
		}
		.events-note {
			margin-inline: 0;
			text-align: left;
		}
		.pm-reply .pm-head h2 {
			font-size: clamp(2.6rem, 3.6vw, 3.4rem);
		}
		.pm-reply {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			gap: clamp(3rem, 5vw, 5rem);
			align-items: start;
		}
		.pm-wishes {
			padding-top: clamp(4.5rem, 11vw, 8.5rem);
		}
		.rsvp-card,
		.wishes-frame {
			max-width: none;
		}
		.wishes {
			max-height: 34rem;
		}
		.gift-grid {
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
			align-items: center;
			gap: clamp(3rem, 6vw, 6rem);
		}
		.gift-side .pm-head {
			justify-items: start;
			text-align: left;
		}
		.gift-side .pm-head h2::after {
			margin-left: 0;
		}
		.gift-intro {
			margin: -2rem 0 0;
			text-align: left;
		}
		.story-item {
			grid-template-columns: minmax(0, 1fr) 6rem minmax(0, 1fr);
		}
		.story-item::before {
			width: calc(3rem - 1.1rem);
		}
		.story-card {
			display: grid;
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
		}
		.story-photo {
			aspect-ratio: auto;
			min-height: 100%;
			border-bottom: 0;
			border-right: 1px solid rgb(227 199 154 / 0.5);
		}
		.story-text {
			align-self: center;
		}
	}
	@media (min-width: 1600px) {
		.pm-wrap {
			width: min(100% - 2 * var(--gutter), 1400px);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		[data-reveal],
		[data-reveal]:not(:global(.is-in)) {
			opacity: 1;
			transform: none;
			transition: none;
		}
		.pm-content::before {
			display: none;
		}
		.closing-lid,
		.pm-closing:not(:global(.is-in)) .closing-lid {
			transform: none;
			transition: none;
		}
		.hero-copy > *,
		.case,
		.countdown:global(.is-in) .cd-tile,
		.gift-card:global(.is-in)::after,
		.pm-music.is-playing .pm-music-gem {
			animation: none;
		}
	}
</style>
