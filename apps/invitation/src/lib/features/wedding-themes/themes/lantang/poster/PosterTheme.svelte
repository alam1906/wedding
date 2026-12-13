<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import PosterBarcode from './PosterBarcode.svelte';
	import PosterMarquee from './PosterMarquee.svelte';
	import { fitText, shortDate, splitAddress } from './poster-utils.js';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	/** Stub tears (0–520ms), the poster lifts from 380ms; content pops in after. */
	const EXIT_MS = 1000;

	const dateShort = $derived(shortDate(kit.targetDate));
	const dateLong = $derived(shortDate(kit.targetDate, true));
	const place = $derived(splitAddress(wedding.address));
	const ticketNo = $derived(dateShort ? dateShort.replaceAll('.', '') : '000001');
	const startTime = $derived(wedding.akad ? kit.events[0].date.time : kit.eventDate.time);

	const lines = (name: string) => {
		const words = name.split(/\s+/).filter(Boolean);
		return words.length > 1 && name.length > 10 ? words : [name];
	};
	const groomLines = $derived(lines(kit.groom));
	const brideLines = $derived(lines(kit.bride));
	const lineCount = $derived(groomLines.length + brideLines.length);

	const stampText = $derived(
		`Save the Date • ${dateShort || 'Segera'} • Save the Date • ${dateShort || 'Segera'} • `
	);
	const marquee = $derived([
		'Live in Love',
		'Satu Hari Saja',
		kit.couple,
		dateShort || 'Save the Date',
		place.city || 'One Night Only'
	]);

	const order = $derived(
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
	const num = (key: string) => pad(order.indexOf(key) + 1);
</script>

{#snippet stamp(key: string)}
	<svg class="pt-stamp" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
		<defs>
			<path id="{uid}-{key}-ring" d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
		</defs>
		<circle class="pt-stamp-disc" cx="100" cy="100" r="96" />
		<circle class="pt-stamp-line" cx="100" cy="100" r="48" />
		<text class="pt-stamp-text"
			><textPath href="#{uid}-{key}-ring" textLength="436" lengthAdjust="spacing"
				>{stampText}</textPath
			></text
		>
		<path
			class="pt-stamp-star"
			transform="translate(100 100) scale(1.45) translate(-12 -12)"
			d="M12 0l2.6 8.2L22.4 4.4l-4 7.6L24 12l-5.6 0 4 7.6-7.8-3.8L12 24l-2.6-8.2-7.8 3.8 4-7.6L0 12l5.6 0-4-7.6 7.8 3.8z"
		/>
	</svg>
{/snippet}

{#snippet names()}
	{#each groomLines as line, index (index)}
		<span class="pt-fit pt-pop" style:--i={index} {@attach fitText}
			><span class="pt-fit-in">{line}</span></span
		>
	{/each}
	<span class="pt-amp pt-pop" style:--i={groomLines.length}>
		<span class="pt-amp-badge">&amp;</span>
		<span class="pt-amp-rule" aria-hidden="true"></span>
	</span>
	{#each brideLines as line, index (index)}
		<span
			class="pt-fit pt-pop pt-name-bride"
			style:--i={groomLines.length + 1 + index}
			{@attach fitText}><span class="pt-fit-in">{line}</span></span
		>
	{/each}
{/snippet}

{#snippet head(key: string, eyebrow: string, title: string, id: string)}
	<header class="pt-head" data-reveal>
		<span class="pt-num" aria-hidden="true">{num(key)}</span>
		<div class="pt-head-text">
			<p class="pt-eyebrow">{eyebrow}</p>
			<h2 {id} class="pt-h2">{title}</h2>
		</div>
	</header>
{/snippet}

<main class="pt" class:is-reduced={kit.reducedMotion}>
	{#if kit.coverVisible}
		<section class="pt-cover" class:is-leaving={kit.opening} aria-label="Sampul undangan">
			<div class="pt-cover-under" aria-hidden="true">
				<span class="pt-welcome">Silakan masuk!</span>
			</div>
			<div class="pt-sheet">
				<div class="pt-sheet-grid">
					<div class="pt-poster pt-in" style:--i="0">
						<div class="pt-poster-top">
							<span class="pt-chip">The Wedding of</span>
							<span class="pt-poster-no">№ {ticketNo}</span>
						</div>
						<h1 class="pt-cover-names" style:--lines={lineCount}>
							{@render names()}
						</h1>
						<p class="pt-poster-tag">Satu hari saja · Live in Love</p>
						<dl class="pt-cover-info">
							<div>
								<dt>Tanggal</dt>
								<dd>{kit.eventDate.date}</dd>
							</div>
							<div>
								<dt>Mulai</dt>
								<dd>{startTime}</dd>
							</div>
							<div>
								<dt>Tempat</dt>
								<dd>{place.city || place.venue || 'Segera diumumkan'}</dd>
							</div>
						</dl>
						<div class="pt-poster-band">
							<PosterMarquee items={marquee} tone="lime" duration={40} />
						</div>
						<div class="pt-cover-stamp">{@render stamp('cover')}</div>
					</div>

					<figure class="pt-cover-photo pt-in" style:--i="2">
						{#if wedding.cover_url}
							<img src={wedding.cover_url} alt={kit.couple} width="900" height="1125" />
						{:else}
							<span class="pt-fallback" aria-hidden="true">{kit.initials}</span>
						{/if}
						<figcaption>Feat. {kit.couple}</figcaption>
					</figure>

					<div class="pt-ticket-wrap">
						<div class="pt-ticket">
							<div class="pt-ticket-main">
								<p class="pt-ticket-row">
									<span>Admit one</span><span>№ {ticketNo}</span>
								</p>
								<p class="pt-ticket-to">Kepada Bapak/Ibu/Saudara/i</p>
								{#if kit.recipient}
									<p class="pt-ticket-name pt-recipient">{kit.recipient}</p>
								{:else}
									<p class="pt-ticket-name is-placeholder">Tamu Undangan</p>
								{/if}
								<div class="pt-ticket-code">
									<PosterBarcode seed={kit.couple + ticketNo} />
								</div>
								<span class="pt-admitted" aria-hidden="true">Admitted</span>
							</div>
							<button
								type="button"
								class="pt-ticket-stub"
								aria-label="Buka Undangan"
								onclick={() => kit.open({ delay: EXIT_MS })}
								disabled={kit.opening}
							>
								<span class="pt-stub-cut" aria-hidden="true">
									<svg viewBox="0 0 24 24" focusable="false"
										><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path
											d="M8.1 8.1 20 20M8.1 15.9 20 4"
										/></svg
									>Sobek di sini</span
								>
								<span class="pt-stub-label" aria-hidden="true">Buka Undangan</span>
								<span class="pt-stub-arrow" aria-hidden="true">→</span>
							</button>
						</div>
					</div>
				</div>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="pt-enter" aria-hidden="true"><span class="pt-welcome">Silakan masuk!</span></div>
		<div class="pt-content" tabindex="-1" {@attach kit.reveal}>
			<!-- HERO -->
			<section class="pt-hero" aria-label="Pembuka">
				<div class="pt-wrap">
					<div class="pt-hero-grid">
						<div class="pt-hero-copy" data-reveal style:--i="0">
							<p class="pt-hero-kicker">
								<span class="pt-chip">The Wedding of</span>
								<span class="pt-chip pt-chip-lime">{dateLong || 'Segera'}</span>
							</p>
							<h2 class="pt-hero-title">
								<span class="pt-sr">{kit.couple}</span>
								<span class="pt-hero-names" aria-hidden="true">{@render names()}</span>
							</h2>
							<dl class="pt-facts">
								<div>
									<dt>Hari &amp; tanggal</dt>
									<dd>{kit.eventDate.date}</dd>
								</div>
								<div>
									<dt>Pintu dibuka</dt>
									<dd>{startTime}</dd>
								</div>
								<div>
									<dt>Tempat</dt>
									<dd>
										{place.venue || 'Segera diumumkan'}{place.city ? `, ${place.city}` : ''}
									</dd>
								</div>
							</dl>
						</div>
						<figure class="pt-hero-photo" data-reveal style:--i="1">
							<span class="pt-frame">
								{#if wedding.cover_url}
									<img
										src={wedding.cover_url}
										alt={kit.couple}
										width="900"
										height="1125"
										decoding="async"
									/>
								{:else}
									<span class="pt-fallback" aria-hidden="true">{kit.initials}</span>
								{/if}
							</span>
							<span class="pt-hero-stamp">{@render stamp('hero')}</span>
						</figure>
					</div>

					{#if wedding.quote}
						<blockquote class="pt-quote" data-reveal>
							<span class="pt-quote-mark" aria-hidden="true">“</span>
							<p>{wedding.quote}</p>
						</blockquote>
					{/if}
				</div>
			</section>

			<!-- COUPLE -->
			<section class="pt-sec pt-couple" aria-labelledby="{uid}-couple">
				<div class="pt-wrap">
					{@render head('couple', 'Headliners', 'Mempelai', `${uid}-couple`)}
					<div class="pt-lineup">
						{#each kit.people as person, index (person.key)}
							<article
								class="pt-card pt-act pt-act-{person.key}"
								aria-label={person.role}
								data-reveal
							>
								<div class="pt-act-photo">
									{#if person.photo}
										<img
											src={person.photo}
											alt={person.name}
											loading="lazy"
											decoding="async"
											width="480"
											height="600"
										/>
									{:else}
										<span class="pt-fallback" aria-hidden="true">{person.name.charAt(0)}</span>
									{/if}
									<span class="pt-act-billing" aria-hidden="true"
										>Act {index === 0 ? 'I' : 'II'}</span
									>
								</div>
								<div class="pt-act-body">
									<p class="pt-tag">{person.role}</p>
									<h3 class="pt-act-name">
										<span class="pt-fit" {@attach fitText}
											><span class="pt-fit-in">{person.name}</span></span
										>
									</h3>
									{#if person.parents}
										<p class="pt-act-parents">
											<span>{person.relationship}</span>
											{person.parents}
										</p>
									{/if}
								</div>
							</article>
							{#if index === 0}
								<div class="pt-lineup-amp" aria-hidden="true"><span>&amp;</span></div>
							{/if}
						{/each}
					</div>
				</div>
			</section>

			<!-- EVENTS -->
			<section class="pt-sec pt-events" aria-labelledby="{uid}-events">
				<div class="pt-wrap">
					{@render head('events', 'Tickets', 'Waktu & Tempat', `${uid}-events`)}
					{#if kit.targetDate}
						<div class="pt-board" role="timer" aria-label="Hitung mundur hari bahagia" data-reveal>
							<p class="pt-board-label" aria-hidden="true">
								{kit.countdown.isElapsed ? 'Hari bahagia telah tiba' : 'Menuju hari bahagia'}
							</p>
							<div class="pt-board-cells">
								{#each kit.countdownItems as item (item.label)}
									<div class="pt-flap">
										<span class="pt-flap-face">
											{#key item.value}<strong class="pt-flap-num">{pad(item.value)}</strong>{/key}
										</span>
										<span class="pt-flap-label">{item.label}</span>
									</div>
								{/each}
							</div>
						</div>
					{/if}

					<div class="pt-tickets">
						{#each kit.events as event, index (event.key)}
							<article
								class="pt-evt pt-evt-{event.key}"
								aria-labelledby="{uid}-evt-{event.key}"
								data-reveal
							>
								<div class="pt-evt-main">
									<div class="pt-evt-date">
										{#if event.calendar}
											<span class="pt-evt-weekday">{event.calendar.weekday}</span>
											<span class="pt-evt-day">{event.calendar.day}</span>
											<span class="pt-evt-month">{event.calendar.monthYear}</span>
										{:else}
											<span class="pt-evt-day">TBA</span>
										{/if}
									</div>
									<div class="pt-evt-info">
										<p class="pt-evt-kicker">Tiket {pad(index + 1)} · Admit one</p>
										<h3 id="{uid}-evt-{event.key}">{event.label}</h3>
										<dl class="pt-evt-fields">
											<div>
												<dt>Tanggal</dt>
												<dd>{event.date.date}</dd>
											</div>
											<div>
												<dt>Waktu</dt>
												<dd>{event.date.time}</dd>
											</div>
											{#if event.address}
												<div class="pt-evt-wide">
													<dt>Tempat</dt>
													<dd>{event.address}</dd>
												</div>
											{/if}
										</dl>
									</div>
								</div>
								<div class="pt-evt-stub">
									<span class="pt-evt-gate" aria-hidden="true"
										>Gate {pad(index + 1)}<strong
											>{event.key === 'akad' ? 'Akad' : 'Resepsi'}</strong
										></span
									>
									<span class="pt-evt-code">
										<PosterBarcode
											seed={event.key + kit.couple + event.date.date}
											code={ticketNo + pad(index + 1)}
										/>
									</span>
									{#if event.maps}
										<a
											class="pt-btn pt-btn-white"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer"
											>Buka Google Maps <span aria-hidden="true">↗</span></a
										>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>
			</section>

			<!-- STORY -->
			{#if wedding.stories.length}
				<section class="pt-sec pt-story" aria-labelledby="{uid}-story">
					<div class="pt-wrap">
						{@render head('story', 'Tour History', 'Kisah Kami', `${uid}-story`)}
						<div class="pt-card pt-setlist">
							<div class="pt-setlist-head" aria-hidden="true">
								<span>Setlist</span>
								<span>{kit.couple}</span>
							</div>
							<ol>
								{#each wedding.stories as story, index (story.id)}
									<li class="pt-set" data-reveal>
										<span class="pt-set-no" aria-hidden="true">{pad(index + 1)}</span>
										<div class="pt-set-body">
											{#if story.date}<p class="pt-set-date">{formatStoryDate(story.date)}</p>{/if}
											<h3>{story.title}</h3>
											<p>{story.content}</p>
										</div>
										{#if story.image_url}
											<span class="pt-set-img">
												<img
													src={story.image_url}
													alt=""
													loading="lazy"
													decoding="async"
													width="640"
													height="480"
												/>
											</span>
										{/if}
									</li>
								{/each}
							</ol>
						</div>
					</div>
				</section>
			{/if}

			<!-- GALLERY -->
			{#if wedding.gallery.length}
				<section class="pt-sec pt-gallery" aria-labelledby="{uid}-gallery">
					<div class="pt-wrap">
						{@render head('gallery', 'Photo Wall', 'Galeri', `${uid}-gallery`)}
						<div class="pt-wall">
							{#each wedding.gallery as photo, index (index)}
								<button
									type="button"
									class="pt-shot pt-shot-{index % 6}"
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
									<span class="pt-shot-no" aria-hidden="true">{pad(index + 1)}</span>
								</button>
							{/each}
						</div>
					</div>
				</section>
			{/if}

			<!-- RSVP -->
			<section class="pt-sec pt-rsvp" aria-labelledby="{uid}-rsvp">
				<div class="pt-wrap">
					{@render head('rsvp', 'Guest List', 'Konfirmasi Kehadiran', `${uid}-rsvp`)}
					<div class="pt-list" data-reveal>
						<div class="pt-list-intro">
							<p class="pt-list-big">Masuk daftar tamu</p>
							<p>
								Kehadiran Bapak/Ibu/Saudara/i sangat berarti bagi kami. Mohon konfirmasi melalui
								daftar tamu berikut.
							</p>
						</div>
						<div class="pt-card pt-list-card">
							<p class="pt-list-head" aria-hidden="true">
								<span>Guest list</span><span>{kit.couple}</span>
							</p>
							<div class="pt-list-body">
								{#if rsvp.loading}
									<p class="pt-list-state" role="status">Memuat data tamu...</p>
								{:else if !rsvp.token}
									<div class="pt-list-locked">
										<ol class="pt-list-ghost" aria-hidden="true">
											<li><span></span><b>✓</b></li>
											<li><span></span><b>✓</b></li>
											<li><span></span><b></b></li>
										</ol>
										<p class="pt-list-note">
											Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.
										</p>
									</div>
								{:else if !rsvp.guest}
									<p class="pt-list-state" role="alert">{rsvp.errorMessage}</p>
									<button type="button" class="pt-btn" onclick={rsvp.loadGuest}>Coba lagi</button>
								{:else}
									<form class="pt-form" onsubmit={rsvp.submit}>
										<label class="pt-label" for="{uid}-guest-name">Nama tamu</label>
										<input
											id="{uid}-guest-name"
											class="pt-input pt-input-name"
											value={rsvp.guest.name}
											readonly
										/>
										<fieldset class="pt-choices" disabled={rsvp.sending}>
											<legend class="pt-label">Konfirmasi kehadiran</legend>
											<label class="pt-choice" class:chosen={rsvp.attendance === 'attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="attending"
													bind:group={rsvp.attendance}
													required
												/><span>Ya, saya hadir</span></label
											>
											<label class="pt-choice" class:chosen={rsvp.attendance === 'not_attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="not_attending"
													bind:group={rsvp.attendance}
													required
												/><span>Maaf, tidak bisa hadir</span></label
											>
										</fieldset>
										<div class="pt-label-row">
											<label class="pt-label" for="{uid}-message">Ucapan &amp; Doa</label>
											<span class="pt-count">{rsvp.message.length}/1000</span>
										</div>
										<textarea
											id="{uid}-message"
											class="pt-input"
											rows="4"
											maxlength="1000"
											bind:value={rsvp.message}
											disabled={rsvp.sending}></textarea>
										<button type="submit" class="pt-btn pt-btn-submit" disabled={rsvp.sending}
											>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}
											<span aria-hidden="true">→</span></button
										>
										{#if rsvp.errorMessage}<p class="pt-form-msg is-error" role="alert">
												{rsvp.errorMessage}
											</p>{/if}
										{#if rsvp.feedback}<p class="pt-form-msg" role="status">
												{rsvp.feedback}
											</p>{/if}
									</form>
								{/if}
							</div>
						</div>
					</div>
				</div>
			</section>

			<!-- WISHES -->
			<section class="pt-sec pt-wishes" aria-labelledby="{uid}-wishes">
				<div class="pt-wrap">
					{@render head('wishes', 'Shout-outs', 'Ucapan & Doa', `${uid}-wishes`)}
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="pt-card pt-wishlist"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						data-reveal
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="pt-wish pt-wish-{index % 3}">
								<div class="pt-wish-top">
									<h3>{wish.name}</h3>
									<span class="pt-status pt-status-{wish.rsvp_status}"
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</div>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="pt-wish-state" role="status">
								Memuat ucapan...
							</p>{/if}
						{#if rsvp.messagesError}
							<p class="pt-wish-state" role="alert">{rsvp.messagesError}</p>
							<button type="button" class="pt-btn" onclick={rsvp.retryMessages}>Coba lagi</button>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}
							<p class="pt-wish-state pt-wish-empty">Belum ada ucapan.</p>
						{/if}
					</div>
				</div>
			</section>

			<!-- GIFTS -->
			{#if kit.showGifts}
				<section class="pt-sec pt-gift" aria-labelledby="{uid}-gift">
					<div class="pt-wrap">
						{@render head('gift', 'Merch Booth', 'Tanda Kasih', `${uid}-gift`)}
						<div class="pt-gift-grid">
							<p class="pt-lede" data-reveal>
								Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
								melalui:
							</p>
							<div class="pt-merch">
								{#each kit.gifts as gift, index (index)}
									<article class="pt-card pt-tagcard pt-tagcard-{index % 2}" data-reveal>
										<span class="pt-tagcard-hole" aria-hidden="true"></span>
										<p class="pt-tagcard-kicker">
											<span>Item {pad(index + 1)}</span><span>{gift.name}</span>
										</p>
										<h3>{gift.provider || gift.name}</h3>
										<p class="pt-tagcard-num">{gift.number}</p>
										<p class="pt-tagcard-owner">a.n. {gift.owner || gift.name}</p>
										<button
											type="button"
											class="pt-btn"
											onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
										>
									</article>
								{/each}
							</div>
						</div>
						<p class="pt-copy-status" role="status">{kit.copyFeedback}</p>
					</div>
				</section>
			{/if}

			<PosterMarquee items={marquee} tone="tomato" tilt={-1.2} />

			<!-- CLOSING -->
			<footer class="pt-encore" aria-labelledby="{uid}-closing" data-reveal>
				<div class="pt-wrap">
					<div class="pt-card pt-encore-card">
						<p class="pt-encore-kicker">
							<span class="pt-chip">Encore</span>
							<span>Sampai jumpa di hari bahagia</span>
						</p>
						<h2 id="{uid}-closing" class="pt-encore-title">
							<span class="pt-fit" {@attach fitText}
								><span class="pt-fit-in">Terima Kasih</span></span
							>
						</h2>
						<div class="pt-encore-grid">
							<p class="pt-encore-text">
								Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
								hadir dan memberikan doa restu.
							</p>
							<div class="pt-encore-sign">
								<span class="pt-encore-small">Kami yang berbahagia</span>
								<p class="pt-encore-couple">{kit.couple}</p>
							</div>
						</div>
						<span class="pt-encore-stamp">{@render stamp('encore')}</span>
					</div>
					<div class="pt-encore-foot" aria-hidden="true">
						<span>{dateLong || 'Save the date'}</span>
						<span>{place.city || 'Live in Love'}</span>
						<span>№ {ticketNo}</span>
					</div>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog
			class="pt-lightbox"
			aria-label="Galeri foto"
			{@attach kit.lightbox}
			onclick={(event) => {
				if (event.target === event.currentTarget) kit.closePhoto();
			}}
		>
			<div class="pt-lb-bar">
				<p class="pt-lb-count">{pad(kit.galleryIndex + 1)} / {pad(wedding.gallery.length)}</p>
				<button type="button" class="pt-btn pt-btn-small pt-btn-white" onclick={kit.closePhoto}
					>Tutup</button
				>
			</div>
			<img
				class="pt-lb-img"
				src={wedding.gallery[kit.galleryIndex]?.url}
				alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
			/>
			{#if wedding.gallery.length > 1}
				<div class="pt-lb-nav">
					<button type="button" class="pt-btn pt-btn-small" onclick={kit.previousPhoto}
						>← Sebelumnya</button
					>
					<button type="button" class="pt-btn pt-btn-small" onclick={kit.nextPhoto}
						>Berikutnya →</button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="pt-music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><span aria-hidden="true"><i></i><i></i><i></i><i></i></span></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Poster Anton';
		src: url('/fonts/lantang/poster-anton.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Poster Instrument Sans';
		src: url('/fonts/lantang/poster-instrument-sans.woff2') format('woff2');
		font-weight: 400 700;
		font-stretch: 75% 100%;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Poster Plex Mono';
		src: url('/fonts/lantang/poster-plex-mono.woff2') format('woff2');
		font-weight: 500;
		font-style: normal;
		font-display: swap;
	}

	/* ------------------------------------------------------------------ root */
	.pt {
		--bg: #d4ebff;
		--white: #ffffff;
		--ink: #111111;
		--tomato: #ff5a36;
		--tomato-soft: #ffc9bb;
		--lime: #b9f24a;
		--muted: #3b3f45;
		--line: 3px solid var(--ink);
		--radius: 14px;
		--radius-sm: 10px;
		--shadow: 6px 6px 0 var(--ink);
		--shadow-sm: 4px 4px 0 var(--ink);
		--display: 'Poster Anton', Impact, 'Arial Narrow Bold', sans-serif;
		--sans: 'Poster Instrument Sans', 'Helvetica Neue', Arial, sans-serif;
		--mono: 'Poster Plex Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
		--pad: 1rem;
		--spring: cubic-bezier(0.34, 1.56, 0.64, 1);
		--ease: cubic-bezier(0.65, 0, 0.35, 1);
		position: relative;
		min-height: 100dvh;
		overflow-x: clip;
		background: var(--bg);
		color: var(--ink);
		font-family: var(--sans);
		font-size: 1rem;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
	}
	.pt :focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.pt-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.pt-fit {
		display: block;
		font-size: min(var(--fit, 12vw), var(--fit-max, 100vw));
		line-height: 0.92;
		white-space: nowrap;
	}
	.pt-fit-in {
		display: inline-block;
		white-space: nowrap;
	}
	.pt-card {
		border: var(--line);
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: var(--shadow);
	}
	.pt-chip {
		display: inline-flex;
		align-items: center;
		padding: 0.3rem 0.7rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--white);
		color: var(--ink);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		line-height: 1.2;
		text-transform: uppercase;
		white-space: nowrap;
	}
	.pt-chip-lime {
		background: var(--lime);
	}
	.pt-fallback {
		display: grid;
		place-items: center;
		width: 100%;
		height: 100%;
		background: var(--lime);
		color: var(--ink);
		font-family: var(--display);
		font-size: clamp(4rem, 16vw, 9rem);
		line-height: 1;
		text-transform: uppercase;
	}

	/* ---------------------------------------------------------------- stamp */
	.pt-stamp {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
		animation: pt-spin 30s linear infinite;
	}
	.pt-stamp-disc {
		fill: var(--lime);
		stroke: var(--ink);
		stroke-width: 6;
	}
	.pt-stamp-line {
		fill: var(--white);
		stroke: var(--ink);
		stroke-width: 4;
	}
	.pt-stamp-text {
		fill: var(--ink);
		font-family: var(--display);
		font-size: 19px;
		letter-spacing: 1px;
		text-transform: uppercase;
	}
	.pt-stamp-star {
		fill: var(--tomato);
		stroke: var(--ink);
		stroke-width: 1.4;
	}
	@keyframes pt-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ---------------------------------------------------------------- buttons */
	.pt-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 3rem;
		padding: 0.75rem 1.15rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--tomato);
		color: var(--ink);
		font-family: var(--sans);
		font-size: 0.9375rem;
		font-weight: 700;
		line-height: 1.15;
		text-decoration: none;
		box-shadow: var(--shadow-sm);
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}
	.pt-btn:hover {
		transform: translate(-2px, -2px);
		box-shadow: 6px 6px 0 var(--ink);
	}
	.pt-btn:active {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--ink);
	}
	.pt-btn:disabled {
		opacity: 0.6;
		cursor: progress;
	}
	.pt-btn-white {
		background: var(--white);
	}
	.pt-btn-small {
		min-height: 2.75rem;
		padding: 0.5rem 0.9rem;
		font-size: 0.875rem;
	}

	/* ================================================================ COVER */
	.pt-cover {
		position: fixed;
		inset: 0;
		z-index: 30;
		overflow: hidden;
		background: var(--bg);
	}
	.pt-cover-under,
	.pt-enter {
		display: grid;
		place-items: center;
		pointer-events: none;
	}
	.pt-cover-under {
		position: absolute;
		inset: 0;
	}
	.pt-welcome {
		padding: 0.9rem 1.6rem 0.75rem;
		border: var(--line);
		border-radius: 999px;
		background: var(--lime);
		box-shadow: var(--shadow);
		font-family: var(--display);
		font-size: clamp(1.75rem, 6vw, 3rem);
		line-height: 1;
		text-transform: uppercase;
	}
	.pt-cover-under .pt-welcome {
		transform: scale(0.6) rotate(-6deg);
		opacity: 0;
	}
	.pt-cover.is-leaving .pt-cover-under .pt-welcome {
		animation: pt-welcome-in 0.5s 0.5s var(--spring) forwards;
	}
	@keyframes pt-welcome-in {
		to {
			opacity: 1;
			transform: rotate(-3deg);
		}
	}
	.pt-enter {
		position: fixed;
		inset: 0;
		z-index: 25;
	}
	.pt-enter .pt-welcome {
		transform: rotate(-3deg);
		animation: pt-welcome-out 0.45s 0.05s var(--ease) forwards;
	}
	@keyframes pt-welcome-out {
		to {
			opacity: 0;
			transform: rotate(-3deg) scale(0.7);
			visibility: hidden;
		}
	}
	.pt-sheet {
		position: absolute;
		inset: 0;
		overflow-x: hidden;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--bg);
	}
	.pt-sheet-grid {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		grid-template-areas: 'poster' 'ticket';
		align-content: center;
		gap: 1.5rem;
		min-height: 100%;
		padding: 1.25rem var(--pad) calc(1.25rem + env(safe-area-inset-bottom));
	}
	.pt-poster {
		grid-area: poster;
		position: relative;
		display: flex;
		flex-direction: column;
		gap: 0.9rem;
		padding: 1rem 1rem 0;
		overflow: visible;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: var(--shadow);
	}
	.pt-poster-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 1rem;
		padding-right: 4.5rem;
	}
	.pt-poster-no {
		white-space: nowrap;
		font-family: var(--mono);
		font-size: 0.6875rem;
		letter-spacing: 0.12em;
	}
	.pt-cover-names {
		margin: 0.25rem 0 0;
		font-family: var(--display);
		font-weight: 400;
		text-transform: uppercase;
		--fit-max: max(3rem, min(6.25rem, calc((100dvh - 33rem) / (var(--lines) * 0.92 + 0.6))));
	}
	.pt-name-bride {
		color: var(--tomato);
		-webkit-text-stroke: 0.04em var(--ink);
		paint-order: stroke fill;
	}
	.pt-amp {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-block: 0.3rem;
	}
	.pt-amp-badge {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.9rem;
		height: 2.9rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--lime);
		box-shadow: 3px 3px 0 var(--ink);
		font-size: 1.5rem;
		line-height: 1;
	}
	.pt-amp-rule {
		flex: 1;
		height: 3px;
		background: var(--ink);
	}
	.pt-poster-tag {
		margin: 0;
		font-size: 0.9375rem;
		font-weight: 600;
	}
	.pt-cover-info {
		display: grid;
		grid-template-columns: 1.3fr 1fr 1fr;
		margin: 0;
		border: var(--line);
		border-radius: var(--radius-sm);
		overflow: hidden;
	}
	.pt-cover-info > div {
		min-width: 0;
		padding: 0.5rem 0.6rem 0.55rem;
	}
	.pt-cover-info > div + div {
		border-left: var(--line);
	}
	.pt-cover-info dt,
	.pt-facts dt,
	.pt-evt-fields dt {
		color: var(--muted);
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		line-height: 1.3;
		text-transform: uppercase;
	}
	.pt-cover-info dd {
		margin: 0.15rem 0 0;
		font-size: 0.8125rem;
		font-weight: 650;
		line-height: 1.25;
	}
	.pt-poster-band {
		margin: 0.1rem -1rem -3px;
		overflow: hidden;
		border-radius: 0 0 11px 11px;
	}
	.pt-cover-stamp {
		position: absolute;
		top: -1.1rem;
		right: -0.6rem;
		z-index: 3;
		width: 5.25rem;
		animation: pt-stamp-in 0.6s 0.55s var(--spring) both;
	}
	@keyframes pt-stamp-in {
		from {
			opacity: 0;
			transform: scale(0.3) rotate(-60deg);
		}
	}
	.pt-cover-photo {
		display: none;
	}

	/* ticket */
	.pt-ticket-wrap {
		grid-area: ticket;
		animation: pt-ticket-in 0.7s 0.45s var(--spring) both;
	}
	@keyframes pt-ticket-in {
		from {
			opacity: 0;
			transform: translateY(2.5rem);
		}
	}
	.pt-ticket {
		--stub: 7.5rem;
		display: grid;
		grid-template-columns: minmax(0, 1fr) var(--stub);
		filter: drop-shadow(6px 6px 0 var(--ink));
	}
	.pt-ticket-main,
	.pt-ticket-stub {
		border: var(--line);
	}
	.pt-ticket-main {
		position: relative;
		z-index: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
		padding: 0.8rem 1rem 0.85rem;
		border-right: 0;
		border-radius: var(--radius) 0 0 var(--radius);
		background: var(--white);
	}
	.pt-ticket-main::before,
	.pt-ticket-main::after {
		content: '';
		position: absolute;
		right: -0.75rem;
		z-index: 2;
		width: 1.5rem;
		height: 0.75rem;
		border: var(--line);
		background: var(--bg);
	}
	.pt-ticket-main::before {
		top: -3px;
		border-top: 0;
		border-radius: 0 0 1rem 1rem;
	}
	.pt-ticket-main::after {
		bottom: -3px;
		border-bottom: 0;
		border-radius: 1rem 1rem 0 0;
	}
	.pt-ticket-row {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
		margin: 0;
		font-family: var(--mono);
		font-size: 0.6875rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.pt-ticket-to {
		margin: 0.5rem 0 0;
		font-size: 0.875rem;
		line-height: 1.3;
	}
	.pt-ticket-name {
		margin: 0.15rem 0 0;
		overflow-wrap: anywhere;
		font-family: var(--display);
		font-size: clamp(1.5rem, 6.5vw, 2rem);
		line-height: 1.02;
		text-transform: uppercase;
	}
	.pt-ticket-name.is-placeholder {
		color: #5d6168;
	}
	.pt-ticket-code {
		--bar-h: 1.3rem;
		width: 60%;
		margin-top: auto;
		padding-top: 0.6rem;
	}
	.pt-admitted {
		position: absolute;
		right: 0.9rem;
		bottom: 0.85rem;
		padding: 0.2rem 0.55rem 0.1rem;
		border: var(--line);
		border-radius: 8px;
		background: var(--lime);
		font-family: var(--display);
		font-size: 1.25rem;
		letter-spacing: 0.05em;
		line-height: 1.1;
		text-transform: uppercase;
		box-shadow: 3px 3px 0 var(--ink);
		opacity: 0;
		transform: rotate(-10deg) scale(1.8);
	}
	.pt-ticket-stub {
		position: relative;
		display: flex;
		flex-direction: column;
		justify-content: space-between;
		gap: 0.5rem;
		min-height: 9rem;
		margin: 0;
		padding: 0.75rem 0.75rem 0.8rem 0.9rem;
		border-left: 3px dashed var(--ink);
		border-radius: 0 var(--radius) var(--radius) 0;
		background: var(--tomato);
		color: var(--ink);
		text-align: left;
		cursor: pointer;
		transform-origin: 0 0;
		transition: transform 0.25s var(--spring);
	}
	.pt-ticket-stub:hover {
		transform: rotate(3deg);
	}
	.pt-ticket-stub:active {
		transform: rotate(1deg) translate(2px, 2px);
	}
	.pt-ticket-stub:focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 4px;
	}
	.pt-stub-cut {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: 0.6875rem;
		font-weight: 700;
		line-height: 1.2;
		text-transform: uppercase;
	}
	.pt-stub-cut svg {
		flex: none;
		width: 0.95rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 2;
	}
	.pt-stub-label {
		font-family: var(--display);
		font-size: 1.45rem;
		line-height: 0.98;
		text-transform: uppercase;
	}
	.pt-stub-arrow {
		display: grid;
		place-items: center;
		width: 2.1rem;
		height: 2.1rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--white);
		font-size: 1rem;
		font-weight: 700;
		line-height: 1;
	}

	/* cover entrance — tidy springs */
	.pt-in {
		animation: pt-rise 0.7s calc(0.05s + var(--i, 0) * 0.1s) var(--spring) both;
	}
	@keyframes pt-rise {
		from {
			opacity: 0;
			transform: translateY(1.5rem);
		}
	}
	.pt-cover .pt-pop {
		transform-origin: 0 70%;
		animation: pt-pop 0.6s calc(0.2s + var(--i, 0) * 0.09s) var(--spring) both;
	}
	@keyframes pt-pop {
		from {
			opacity: 0;
			transform: translateY(0.6em) scale(0.92);
		}
	}

	/* opening: tear the stub, stamp the ticket, lift the poster */
	.pt-cover.is-leaving .pt-sheet {
		overflow: hidden;
		animation: pt-lift 0.6s 0.4s var(--ease) forwards;
	}
	@keyframes pt-lift {
		to {
			transform: translateY(-105%);
		}
	}
	.pt-cover.is-leaving .pt-ticket-stub {
		animation: pt-tear 0.52s cubic-bezier(0.5, 0, 0.75, 0.3) forwards;
		cursor: default;
	}
	@keyframes pt-tear {
		0% {
			transform: none;
		}
		25% {
			transform: rotate(-6deg) translate(4px, -6px);
		}
		100% {
			transform: translate(2.5rem, 70vh) rotate(24deg);
			opacity: 0;
		}
	}
	.pt-cover.is-leaving .pt-admitted {
		animation: pt-stamped 0.34s 0.12s var(--spring) forwards;
	}
	@keyframes pt-stamped {
		to {
			opacity: 1;
			transform: rotate(-10deg) scale(1);
		}
	}

	/* ============================================================== CONTENT */
	.pt-content {
		position: relative;
		outline: none;
	}
	.pt-content:focus {
		outline: none;
	}
	.pt-wrap {
		width: min(100% - 2 * var(--pad), 80rem);
		margin-inline: auto;
	}
	.pt-content [data-reveal] {
		transition:
			opacity 0.5s ease,
			transform 0.75s var(--spring);
		transition-delay: var(--delay, 0ms);
	}
	.pt-content [data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translate3d(0, 2rem, 0);
	}
	.pt-sec {
		padding-block: clamp(3.5rem, 8vw, 6.5rem);
	}

	/* section header */
	.pt-head {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		margin-bottom: clamp(1.75rem, 4vw, 3rem);
	}
	.pt-num {
		display: grid;
		place-items: center;
		flex: none;
		width: 3.4rem;
		height: 3.4rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--lime);
		box-shadow: var(--shadow-sm);
		font-family: var(--display);
		font-size: 1.5rem;
		line-height: 1;
	}
	.pt-eyebrow {
		margin: 0 0 0.15rem;
		color: var(--muted);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 1.4;
		text-transform: uppercase;
	}
	.pt-h2 {
		margin: 0;
		font-family: var(--display);
		font-size: clamp(2.25rem, 8vw, 4.5rem);
		font-weight: 400;
		line-height: 0.98;
		text-transform: uppercase;
		text-wrap: balance;
	}

	/* ------------------------------------------------------------------ hero */
	.pt-hero {
		padding-block: 1.5rem clamp(2.5rem, 6vw, 4.5rem);
	}
	.pt-hero [data-reveal] {
		--delay: calc(120ms + var(--i, 0) * 110ms);
	}
	.pt-hero-grid {
		display: grid;
		gap: 2.25rem;
	}
	.pt-hero-kicker {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0 0 1.1rem;
	}
	.pt-hero-title {
		margin: 0;
		font-family: var(--display);
		font-weight: 400;
		text-transform: uppercase;
	}
	.pt-hero-names {
		display: block;
		--fit-max: 6.5rem;
	}
	.pt-hero-names .pt-amp {
		margin-block: 0.4rem;
	}
	.pt-facts {
		display: grid;
		gap: 0.75rem;
		margin: 1.75rem 0 0;
	}
	.pt-facts > div {
		padding: 0.75rem 0.9rem 0.8rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--white);
		box-shadow: var(--shadow-sm);
	}
	.pt-facts > div:nth-child(2) {
		background: var(--lime);
	}
	.pt-facts dd {
		margin: 0.2rem 0 0;
		font-family: var(--display);
		font-size: clamp(1.35rem, 5vw, 1.75rem);
		line-height: 1.08;
		text-transform: uppercase;
	}
	.pt-hero-photo {
		position: relative;
		margin: 0 0.4rem 0 0;
	}
	.pt-frame {
		display: block;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: 8px 8px 0 var(--ink);
	}
	.pt-frame img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 25%;
	}
	.pt-hero-stamp {
		position: absolute;
		right: -0.6rem;
		bottom: -1.75rem;
		width: 6.5rem;
	}
	.pt-quote {
		position: relative;
		margin: clamp(3rem, 7vw, 4.5rem) 0 0;
		padding: 2.25rem 1.25rem 1.4rem;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: var(--shadow);
	}
	.pt-quote-mark {
		position: absolute;
		top: -1.5rem;
		left: 1rem;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--tomato);
		font-family: var(--display);
		font-size: 2.4rem;
		line-height: 1;
		padding-top: 0.9rem;
	}
	.pt-quote p {
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 500;
		line-height: 1.65;
		text-wrap: pretty;
	}

	/* ---------------------------------------------------------------- couple */
	.pt-lineup {
		display: grid;
		gap: 0.75rem;
	}
	.pt-act {
		--accent: var(--lime);
		display: grid;
		gap: 1rem;
		padding: 0.75rem 0.75rem 1.1rem;
	}
	.pt-act-bride {
		--accent: var(--tomato);
	}
	.pt-act-photo {
		position: relative;
		aspect-ratio: 4 / 5;
		overflow: hidden;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--accent);
	}
	.pt-act-photo img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 28%;
		transition: transform 0.6s var(--ease);
	}
	.pt-act:hover .pt-act-photo img {
		transform: scale(1.04);
	}
	.pt-act-bride .pt-fallback {
		background: var(--tomato);
	}
	.pt-act-billing {
		position: absolute;
		top: 0.6rem;
		left: 0.6rem;
		padding: 0.2rem 0.6rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--white);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.pt-act-body {
		padding-inline: 0.35rem;
	}
	.pt-tag {
		display: inline-block;
		margin: 0 0 0.6rem;
		padding: 0.25rem 0.65rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--accent);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.pt-act-name {
		margin: 0;
		font-family: var(--display);
		font-weight: 400;
		text-transform: uppercase;
		--fit-max: 4.75rem;
	}
	.pt-act-parents {
		margin: 0.8rem 0 0;
		padding-top: 0.75rem;
		border-top: 2px dashed var(--ink);
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.45;
	}
	.pt-act-parents span {
		display: block;
		color: var(--muted);
		font-size: 0.8125rem;
		font-weight: 600;
	}
	.pt-lineup-amp {
		display: grid;
		place-items: center;
	}
	.pt-lineup-amp span {
		display: grid;
		place-items: center;
		width: 3.75rem;
		height: 3.75rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--lime);
		box-shadow: var(--shadow-sm);
		font-family: var(--display);
		font-size: 2rem;
		line-height: 1;
	}

	/* ---------------------------------------------------------------- events */
	.pt-board {
		margin-bottom: clamp(2.5rem, 6vw, 4rem);
		padding: 1rem;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--lime);
		box-shadow: var(--shadow);
	}
	.pt-board-label {
		margin: 0 0 0.8rem;
		font-size: 0.8125rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.pt-board-cells {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: 0.5rem;
	}
	.pt-flap {
		display: grid;
		gap: 0.35rem;
		text-align: center;
	}
	.pt-flap-face {
		display: block;
		overflow: hidden;
		padding: 0.6rem 0 0.45rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--white);
		box-shadow: 3px 3px 0 var(--ink);
		perspective: 30rem;
	}
	.pt-flap-num {
		display: block;
		font-family: var(--display);
		font-size: clamp(2rem, 9vw, 4.5rem);
		font-weight: 400;
		font-variant-numeric: tabular-nums;
		line-height: 1;
		animation: pt-flip 0.4s var(--spring) both;
	}
	@keyframes pt-flip {
		from {
			opacity: 0.4;
			transform: translateY(-35%);
		}
	}
	.pt-flap-label {
		font-size: 0.75rem;
		font-weight: 700;
	}

	.pt-tickets {
		display: grid;
		gap: 2rem;
	}
	.pt-evt {
		--accent: var(--tomato);
		display: grid;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: var(--shadow);
		transition:
			opacity 0.5s ease,
			transform 0.75s var(--spring),
			box-shadow 0.2s ease;
	}
	.pt-evt-reception {
		--accent: var(--lime);
	}
	.pt-evt-main {
		position: relative;
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 1rem;
		padding: 1.1rem;
	}
	.pt-evt-main::before,
	.pt-evt-main::after {
		content: '';
		position: absolute;
		bottom: -0.75rem;
		z-index: 2;
		width: 0.75rem;
		height: 1.5rem;
		border: var(--line);
		background: var(--bg);
	}
	.pt-evt-main::before {
		left: -3px;
		border-left: 0;
		border-radius: 0 1rem 1rem 0;
	}
	.pt-evt-main::after {
		right: -3px;
		border-right: 0;
		border-radius: 1rem 0 0 1rem;
	}
	.pt-evt-date {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-width: 5.25rem;
		padding: 0.6rem 0.5rem 0.5rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--accent);
		align-self: start;
		text-align: center;
	}
	.pt-evt-weekday,
	.pt-evt-month {
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		line-height: 1.25;
		text-transform: uppercase;
	}
	.pt-evt-day {
		margin: 0.1rem 0;
		font-family: var(--display);
		font-size: 3.25rem;
		line-height: 1;
	}
	.pt-evt-kicker {
		margin: 0;
		font-family: var(--mono);
		font-size: 0.6875rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.pt-evt-info h3 {
		margin: 0.25rem 0 0.75rem;
		font-family: var(--display);
		font-size: clamp(1.9rem, 8vw, 3rem);
		font-weight: 400;
		line-height: 1.02;
		text-transform: uppercase;
	}
	.pt-evt-fields {
		display: grid;
		gap: 0.6rem 1rem;
		margin: 0;
	}
	.pt-evt-fields dd {
		margin: 0.1rem 0 0;
		font-size: 1rem;
		font-weight: 650;
		line-height: 1.35;
	}
	.pt-evt-stub {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		align-items: center;
		gap: 0.9rem 1rem;
		padding: 1.1rem;
		border-top: 3px dashed var(--ink);
		border-radius: 0 0 11px 11px;
		background: var(--accent);
	}
	.pt-evt-gate {
		display: flex;
		flex-direction: column;
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.pt-evt-gate strong {
		font-family: var(--display);
		font-size: 1.6rem;
		font-weight: 400;
		letter-spacing: 0.02em;
		line-height: 1;
	}
	.pt-evt-code {
		--bar-h: 2.4rem;
		display: block;
	}
	.pt-evt-stub .pt-btn {
		grid-column: 1 / -1;
		padding-inline: 0.8rem;
		font-size: 0.875rem;
		white-space: nowrap;
	}

	/* ----------------------------------------------------------------- story */
	.pt-setlist {
		overflow: hidden;
	}
	.pt-setlist-head {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		padding: 0.7rem 1rem;
		border-bottom: var(--line);
		background: var(--tomato);
		font-size: 0.8125rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.pt-setlist ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.pt-set {
		display: grid;
		grid-template-columns: 2.75rem minmax(0, 1fr);
		gap: 0.25rem 0.9rem;
		padding: 1.25rem 1rem 1.4rem;
		transition:
			opacity 0.5s ease,
			transform 0.75s var(--spring),
			background-color 0.2s ease;
	}
	.pt-set + .pt-set {
		border-top: 2px dashed var(--ink);
	}
	.pt-set-no {
		display: grid;
		place-items: center;
		width: 2.75rem;
		height: 2.75rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--lime);
		font-family: var(--display);
		font-size: 1.2rem;
		line-height: 1;
	}
	.pt-set-date {
		display: inline-block;
		margin: 0 0 0.4rem;
		padding: 0.1rem 0.6rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		font-size: 0.75rem;
		font-weight: 700;
	}
	.pt-set h3 {
		margin: 0 0 0.4rem;
		font-family: var(--display);
		font-size: clamp(1.6rem, 6vw, 2.4rem);
		font-weight: 400;
		line-height: 1.02;
		text-transform: uppercase;
	}
	.pt-set p:not(.pt-set-date) {
		margin: 0;
		max-width: 52ch;
		font-size: 1rem;
		line-height: 1.6;
	}
	.pt-set-img {
		grid-column: 2;
		display: block;
		margin-top: 0.9rem;
		aspect-ratio: 3 / 2;
		overflow: hidden;
		border: var(--line);
		border-radius: var(--radius-sm);
		box-shadow: var(--shadow-sm);
	}
	.pt-set-img img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}

	/* --------------------------------------------------------------- gallery */
	.pt-wall {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1rem;
	}
	.pt-shot {
		position: relative;
		display: block;
		padding: 0;
		overflow: hidden;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--white);
		box-shadow: var(--shadow-sm);
		cursor: zoom-in;
		transition:
			opacity 0.5s ease,
			transform 0.75s var(--spring),
			box-shadow 0.18s ease;
	}
	.pt-shot.is-in:hover {
		transform: translate(-3px, -3px);
		box-shadow: 8px 8px 0 var(--ink);
		transition-duration: 0.5s, 0.18s, 0.18s;
		transition-delay: 0ms;
	}
	.pt-shot-0,
	.pt-shot-3 {
		grid-column: 1 / -1;
	}
	.pt-shot img {
		display: block;
		width: 100%;
		height: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
	}
	.pt-shot-0 img,
	.pt-shot-3 img {
		aspect-ratio: 3 / 2;
	}
	.pt-shot-no {
		position: absolute;
		left: 0.6rem;
		bottom: 0.6rem;
		padding: 0.15rem 0.55rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--white);
		font-size: 0.75rem;
		font-weight: 700;
	}

	/* ------------------------------------------------------------------ rsvp */
	.pt-list {
		display: grid;
		gap: 1.75rem;
	}
	.pt-list-intro p {
		margin: 0;
		max-width: 36ch;
		color: var(--muted);
		font-size: 1.0625rem;
	}
	.pt-list-intro .pt-list-big {
		margin-bottom: 0.6rem;
		color: var(--ink);
		font-family: var(--display);
		font-size: clamp(1.9rem, 6vw, 3rem);
		line-height: 1;
		text-transform: uppercase;
	}
	.pt-list-card {
		overflow: hidden;
	}
	.pt-list-head {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin: 0;
		padding: 0.7rem 1.1rem;
		border-bottom: var(--line);
		background: var(--tomato);
		font-size: 0.8125rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.pt-list-body {
		padding: 1.1rem;
	}
	.pt-list-state {
		margin: 0 0 1rem;
		font-weight: 600;
	}
	.pt-list-ghost {
		display: grid;
		gap: 0.65rem;
		margin: 0 0 1.25rem;
		padding: 0;
		list-style: none;
	}
	.pt-list-ghost li {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		padding-bottom: 0.65rem;
		border-bottom: 2px dashed rgba(17, 17, 17, 0.25);
	}
	.pt-list-ghost span {
		flex: 1;
		height: 0.8rem;
		border-radius: 999px;
		background: #e7eef5;
	}
	.pt-list-ghost li:nth-child(2) span {
		flex: 0.7;
	}
	.pt-list-ghost li:nth-child(3) span {
		flex: 0.85;
	}
	.pt-list-ghost b {
		display: grid;
		place-items: center;
		width: 1.6rem;
		height: 1.6rem;
		border: var(--line);
		border-radius: 6px;
		background: var(--lime);
		font-size: 0.875rem;
	}
	.pt-list-ghost li:nth-child(3) b {
		background: var(--white);
	}
	.pt-list-note {
		margin: 0;
		padding: 0.9rem 1rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--lime);
		font-size: 1.0625rem;
		font-weight: 650;
		line-height: 1.45;
	}
	.pt-form {
		display: grid;
		gap: 0.55rem;
	}
	.pt-label {
		padding: 0;
		font-size: 0.8125rem;
		font-weight: 700;
	}
	.pt-label-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		margin-top: 0.6rem;
	}
	.pt-count {
		color: var(--muted);
		font-family: var(--mono);
		font-size: 0.75rem;
	}
	.pt-input {
		width: 100%;
		padding: 0.75rem 0.85rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--white);
		color: var(--ink);
		font: inherit;
		font-size: 1rem;
		resize: vertical;
	}
	.pt-input:focus-visible {
		outline: none;
		box-shadow: var(--shadow-sm);
	}
	.pt-input-name {
		background: #f1f7fd;
		font-family: var(--display);
		font-size: 1.5rem;
		text-transform: uppercase;
	}
	.pt-choices {
		display: grid;
		gap: 0.6rem;
		margin: 0.6rem 0 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	.pt-choices legend {
		margin-bottom: 0.5rem;
	}
	.pt-choice {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3.25rem;
		padding: 0.6rem 0.9rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--white);
		font-weight: 700;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}
	.pt-choice:hover {
		transform: translate(-1px, -1px);
		box-shadow: 3px 3px 0 var(--ink);
	}
	.pt-choice input {
		appearance: none;
		flex: none;
		width: 1.3rem;
		height: 1.3rem;
		margin: 0;
		border: var(--line);
		border-radius: 50%;
		background: var(--white);
		cursor: pointer;
	}
	.pt-choice input:checked {
		background: radial-gradient(circle, var(--ink) 38%, var(--white) 44%);
	}
	.pt-choice.chosen {
		background: var(--lime);
		box-shadow: var(--shadow-sm);
		transform: translate(-2px, -2px);
	}
	.pt-choice:has(input:focus-visible) {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
	}
	.pt-btn-submit {
		justify-self: start;
		margin-top: 0.75rem;
		min-width: 11rem;
		font-size: 1rem;
	}
	.pt-form-msg {
		margin: 0.5rem 0 0;
		padding: 0.6rem 0.8rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--lime);
		font-weight: 650;
	}
	.pt-form-msg.is-error {
		background: var(--tomato-soft);
	}

	/* ---------------------------------------------------------------- wishes */
	.pt-wishlist {
		display: grid;
		gap: 0.85rem;
		align-content: start;
		max-height: 34rem;
		overflow-y: auto;
		padding: 0.9rem;
		scrollbar-color: var(--ink) transparent;
		scrollbar-width: thin;
	}
	.pt-wish {
		padding: 0.9rem 1rem 1rem;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--white);
	}
	.pt-wish-1 {
		background: #eaf5ff;
	}
	.pt-wish-2 {
		background: #f3fbe3;
	}
	.pt-wish-top {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.4rem 0.75rem;
		margin-bottom: 0.4rem;
	}
	.pt-wish h3 {
		margin: 0;
		font-family: var(--display);
		font-size: 1.35rem;
		font-weight: 400;
		line-height: 1.05;
		text-transform: uppercase;
		overflow-wrap: anywhere;
	}
	.pt-wish p {
		margin: 0;
		overflow-wrap: anywhere;
		white-space: pre-line;
	}
	.pt-status {
		padding: 0.15rem 0.55rem;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--white);
		font-size: 0.75rem;
		font-weight: 700;
	}
	.pt-status-attending {
		background: var(--lime);
	}
	.pt-status-not_attending {
		background: var(--tomato-soft);
	}
	.pt-wish-state {
		margin: 0;
		color: var(--muted);
		font-weight: 600;
	}
	.pt-wish-empty {
		padding: 2.5rem 1rem;
		text-align: center;
	}

	/* ----------------------------------------------------------------- gifts */
	.pt-lede {
		max-width: 40ch;
		margin: 0 0 2rem;
		font-size: 1.125rem;
		font-weight: 500;
	}
	.pt-merch {
		display: grid;
		gap: 1.75rem;
	}
	.pt-tagcard {
		--accent: var(--lime);
		position: relative;
		display: grid;
		gap: 0.25rem;
		padding: 2.6rem 1.2rem 1.3rem;
		transition:
			opacity 0.5s ease,
			transform 0.75s var(--spring);
	}
	.pt-tagcard-1 {
		--accent: var(--tomato);
	}
	.pt-tagcard::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		height: 1.6rem;
		border-bottom: var(--line);
		border-radius: 11px 11px 0 0;
		background: var(--accent);
	}
	.pt-tagcard-hole {
		position: absolute;
		top: 0.4rem;
		left: 50%;
		z-index: 1;
		width: 0.9rem;
		height: 0.9rem;
		border: var(--line);
		border-radius: 50%;
		background: var(--bg);
		transform: translateX(-50%);
	}
	.pt-tagcard-kicker {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
		margin: 0 0 0.35rem;
		color: var(--muted);
		font-size: 0.75rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.pt-tagcard h3 {
		margin: 0.2rem 0 0;
		font-family: var(--display);
		font-size: clamp(1.75rem, 7vw, 2.5rem);
		font-weight: 400;
		line-height: 1.02;
		text-transform: uppercase;
	}
	.pt-tagcard-num {
		margin: 0.3rem 0 0;
		font-family: var(--mono);
		font-size: clamp(1.2rem, 5vw, 1.5rem);
		letter-spacing: 0.06em;
		overflow-wrap: anywhere;
	}
	.pt-tagcard-owner {
		margin: 0 0 1rem;
		font-weight: 600;
	}
	.pt-tagcard .pt-btn {
		justify-self: start;
		background: var(--accent);
	}
	.pt-copy-status {
		min-height: 1.6em;
		margin: 1.5rem 0 0;
		font-weight: 600;
	}

	/* --------------------------------------------------------------- closing */
	.pt-encore {
		padding-block: clamp(3rem, 7vw, 5rem) clamp(2.5rem, 5vw, 3.5rem);
	}
	.pt-encore-card {
		position: relative;
		padding: 1.25rem 1.25rem 1.5rem;
		background: var(--tomato);
	}
	.pt-encore-kicker {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem 0.9rem;
		margin: 0 0 1.1rem;
		padding-right: 5rem;
		font-size: 0.8125rem;
		font-weight: 700;
	}
	.pt-encore-title {
		margin: 0;
		font-family: var(--display);
		font-weight: 400;
		text-transform: uppercase;
		--fit-max: 9rem;
	}
	.pt-encore-grid {
		display: grid;
		gap: 1.25rem;
		margin-top: 1.25rem;
		padding-top: 1.25rem;
		border-top: var(--line);
	}
	.pt-encore-text {
		max-width: 40ch;
		margin: 0;
		font-size: 1.0625rem;
		font-weight: 600;
		line-height: 1.55;
	}
	.pt-encore-small {
		font-size: 0.8125rem;
		font-weight: 700;
	}
	.pt-encore-couple {
		margin: 0.2rem 0 0;
		font-family: var(--display);
		font-size: clamp(2rem, 7vw, 3.25rem);
		line-height: 1;
		text-transform: uppercase;
	}
	.pt-encore-stamp {
		position: absolute;
		top: -1.5rem;
		right: -0.5rem;
		width: 5.5rem;
	}
	.pt-encore-foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0.3rem 1rem;
		margin-top: 2rem;
		font-family: var(--mono);
		font-size: 0.75rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}

	/* -------------------------------------------------------------- lightbox */
	.pt-lightbox {
		width: min(100% - 1.5rem, 60rem);
		max-width: none;
		max-height: calc(100dvh - 1.5rem);
		margin: auto;
		padding: 0.75rem;
		border: var(--line);
		border-radius: var(--radius);
		background: var(--bg);
		color: var(--ink);
		box-shadow: 8px 8px 0 var(--ink);
	}
	.pt-lightbox::backdrop {
		background: rgba(17, 17, 17, 0.6);
	}
	.pt-lightbox[open] {
		display: grid;
		gap: 0.75rem;
	}
	.pt-lb-bar,
	.pt-lb-nav {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 0.75rem;
	}
	.pt-lb-count {
		margin: 0;
		font-family: var(--mono);
		font-size: 0.875rem;
		letter-spacing: 0.1em;
	}
	.pt-lb-img {
		display: block;
		width: 100%;
		max-height: calc(100dvh - 10rem);
		object-fit: contain;
		border: var(--line);
		border-radius: var(--radius-sm);
		background: var(--white);
	}

	/* ----------------------------------------------------------------- music */
	.pt-music {
		position: fixed;
		right: 1rem;
		bottom: calc(1rem + env(safe-area-inset-bottom));
		z-index: 20;
		display: grid;
		place-items: center;
		width: 3.25rem;
		height: 3.25rem;
		padding: 0;
		border: var(--line);
		border-radius: 50%;
		background: var(--lime);
		color: var(--ink);
		box-shadow: var(--shadow-sm);
		cursor: pointer;
		transition:
			transform 0.15s ease,
			box-shadow 0.15s ease;
	}
	.pt-music:active {
		transform: translate(3px, 3px);
		box-shadow: 1px 1px 0 var(--ink);
	}
	.pt-music span {
		display: flex;
		align-items: flex-end;
		gap: 3px;
		height: 1.1rem;
	}
	.pt-music i {
		width: 3px;
		height: 35%;
		border-radius: 2px;
		background: currentColor;
	}
	.pt-music.is-playing i {
		animation: pt-eq 0.9s ease-in-out infinite alternate;
	}
	.pt-music.is-playing i:nth-child(2) {
		animation-delay: -0.3s;
	}
	.pt-music.is-playing i:nth-child(3) {
		animation-delay: -0.6s;
	}
	.pt-music.is-playing i:nth-child(4) {
		animation-delay: -0.15s;
	}
	@keyframes pt-eq {
		to {
			height: 100%;
		}
	}

	/* ============================================================ ≥ 720px */
	@media (min-width: 720px) {
		.pt {
			--pad: 2rem;
		}
		.pt-sheet-grid {
			justify-items: center;
		}
		.pt-poster,
		.pt-ticket-wrap {
			width: min(100%, 36rem);
		}
		.pt-poster {
			padding: 1.5rem 1.5rem 0;
		}
		.pt-poster-band {
			margin-inline: -1.5rem;
		}
		.pt-cover-names {
			--fit-max: max(3rem, min(8rem, calc((100dvh - 34rem) / (var(--lines) * 0.92 + 0.6))));
		}
		.pt-cover-stamp {
			top: -1.75rem;
			right: -1.75rem;
			width: 7rem;
		}
		.pt-cover-info dd {
			font-size: 0.9375rem;
		}
		.pt-facts {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.pt-facts > div:last-child {
			grid-column: 1 / -1;
		}
		.pt-hero-names {
			--fit-max: 8rem;
		}
		.pt-lineup {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			gap: 1.5rem;
		}
		.pt-act {
			align-self: start;
		}
		.pt-act-bride {
			margin-top: 3rem;
		}
		.pt-act-photo {
			aspect-ratio: 1;
		}
		.pt-evt {
			grid-template-columns: minmax(0, 1fr) 15rem;
		}
		.pt-evt-main {
			gap: 1.75rem;
			padding: 1.5rem 1.75rem;
		}
		.pt-evt-main::before,
		.pt-evt-main::after {
			left: auto;
			right: -0.75rem;
			bottom: auto;
			width: 1.5rem;
			height: 0.75rem;
			border: var(--line);
		}
		.pt-evt-main::before {
			top: -3px;
			border-top: 0;
			border-radius: 0 0 1rem 1rem;
		}
		.pt-evt-main::after {
			bottom: -3px;
			border-bottom: 0;
			border-radius: 1rem 1rem 0 0;
		}
		.pt-evt-date {
			min-width: 7rem;
			padding: 0.8rem 0.75rem 0.7rem;
		}
		.pt-evt-day {
			font-size: 4.5rem;
		}
		.pt-evt-fields {
			grid-template-columns: max-content max-content;
			column-gap: 3rem;
			row-gap: 0.9rem;
		}
		.pt-evt-fields dd {
			font-size: 1.125rem;
		}
		.pt-evt-wide {
			grid-column: 1 / -1;
		}
		.pt-evt-stub {
			grid-template-columns: 1fr;
			align-content: space-between;
			padding: 1.5rem 1.4rem;
			border-top: 0;
			border-left: 3px dashed var(--ink);
			border-radius: 0 11px 11px 0;
		}
		.pt-set {
			grid-template-columns: 3.25rem minmax(0, 1fr) 13rem;
			gap: 1.5rem;
			padding: 1.6rem 1.6rem 1.75rem;
			align-items: start;
		}
		.pt-set-no {
			width: 3.25rem;
			height: 3.25rem;
			font-size: 1.4rem;
		}
		.pt-set-img {
			grid-column: 3;
			grid-row: 1;
			margin: 0;
		}
		.pt-wall {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			gap: 1.5rem;
		}
		.pt-shot {
			grid-column: span 4;
		}
		.pt-shot-0 {
			grid-column: span 7;
		}
		.pt-shot-1 {
			grid-column: span 5;
		}
		.pt-shot-3 {
			grid-column: span 8;
		}
		.pt-shot-5 {
			grid-column: span 8;
		}
		.pt-shot-0 img,
		.pt-shot-1 img,
		.pt-shot-2 img,
		.pt-shot-3 img,
		.pt-shot-4 img,
		.pt-shot-5 img {
			aspect-ratio: auto;
			height: 22rem;
		}
		.pt-list {
			grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
			align-items: start;
			gap: 3rem;
		}
		.pt-list-body {
			padding: 1.5rem;
		}
		.pt-choices {
			grid-template-columns: 1fr 1fr;
		}
		.pt-choices legend {
			grid-column: 1 / -1;
		}
		.pt-wishlist {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			padding: 1.25rem;
			gap: 1rem;
		}
		.pt-wishlist > p,
		.pt-wishlist > button {
			grid-column: 1 / -1;
		}
		.pt-merch {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 2rem;
		}
		.pt-encore-card {
			padding: 2rem 2.25rem 2.25rem;
		}
		.pt-encore-grid {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
			align-items: end;
		}
		.pt-encore-stamp {
			top: -2.5rem;
			right: -2rem;
			width: 8rem;
		}
	}

	/* ============================================================ ≥ 1024px */
	@media (min-width: 1024px) {
		.pt-sheet-grid {
			grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
			grid-template-rows: minmax(0, 1fr) auto;
			grid-template-areas:
				'poster photo'
				'poster ticket';
			justify-items: stretch;
			align-content: stretch;
			column-gap: 2.5rem;
			row-gap: 2rem;
			width: min(100%, 92rem);
			height: 100%;
			min-height: 38rem;
			margin-inline: auto;
			padding: 2rem var(--pad) 2.25rem;
		}
		.pt-poster,
		.pt-ticket-wrap {
			width: auto;
		}
		.pt-poster {
			justify-content: space-between;
			padding: 1.75rem 2rem 0;
		}
		.pt-poster-band {
			margin-inline: -2rem;
		}
		.pt-cover-names {
			--fit-max: max(4rem, min(11rem, calc((100dvh - 30rem) / (var(--lines) * 0.92 + 0.6))));
		}
		.pt-amp-badge {
			width: 3.5rem;
			height: 3.5rem;
			font-size: 1.85rem;
		}
		.pt-poster-tag {
			font-size: 1.125rem;
		}
		.pt-cover-info dd {
			font-family: var(--display);
			font-size: clamp(1.2rem, 1.7vw, 1.6rem);
			font-weight: 400;
			line-height: 1.08;
			text-transform: uppercase;
		}
		.pt-cover-info > div {
			padding: 0.7rem 0.9rem 0.8rem;
		}
		.pt-cover-stamp {
			top: -2.25rem;
			right: -3.25rem;
			width: 8.5rem;
		}
		.pt-cover-photo {
			grid-area: photo;
			position: relative;
			display: block;
			min-height: 0;
			margin: 0;
			overflow: hidden;
			border: var(--line);
			border-radius: var(--radius);
			background: var(--white);
			box-shadow: var(--shadow);
		}
		.pt-cover-photo img {
			position: absolute;
			inset: 0;
			display: block;
			width: 100%;
			height: 100%;
			object-fit: cover;
			object-position: 50% 25%;
		}
		.pt-cover-photo figcaption {
			position: absolute;
			left: 0.75rem;
			bottom: 0.75rem;
			padding: 0.25rem 0.7rem;
			border: 2px solid var(--ink);
			border-radius: 999px;
			background: var(--white);
			font-size: 0.75rem;
			font-weight: 700;
			letter-spacing: 0.06em;
			text-transform: uppercase;
		}
		.pt-ticket-name {
			font-size: 2rem;
		}

		.pt-hero {
			padding-top: 3rem;
		}
		.pt-hero-grid {
			grid-template-columns: minmax(0, 1.25fr) minmax(0, 0.85fr);
			gap: 4rem;
			align-items: center;
		}
		.pt-hero-names {
			--fit-max: 10rem;
		}
		.pt-hero-stamp {
			right: auto;
			left: -3rem;
			bottom: -2.5rem;
			width: 8rem;
		}
		.pt-quote {
			display: grid;
			grid-template-columns: 4.5rem minmax(0, 1fr);
			gap: 1.5rem;
			padding: 2.25rem 2.5rem;
		}
		.pt-quote-mark {
			position: static;
			width: 4.5rem;
			height: 4.5rem;
			font-size: 3.5rem;
			padding-top: 1.35rem;
		}
		.pt-quote p {
			font-size: 1.25rem;
			line-height: 1.6;
		}
		.pt-lineup {
			gap: 2.5rem;
		}
		.pt-board {
			padding: 1.25rem 1.5rem 1.5rem;
		}
		.pt-board-cells {
			gap: 1rem;
		}
		.pt-flap-num {
			font-size: clamp(4rem, 6vw, 6rem);
		}
		.pt-wishlist {
			grid-template-columns: repeat(3, minmax(0, 1fr));
		}
		.pt-gift-grid {
			display: grid;
			grid-template-columns: minmax(0, 0.8fr) minmax(0, 2fr);
			gap: 4rem;
			align-items: start;
		}
		.pt-lede {
			margin: 0;
			font-size: 1.3rem;
			line-height: 1.5;
		}
	}

	/* ===================================================== reduced motion */
	@media (prefers-reduced-motion: reduce) {
		.pt *,
		.pt *::before,
		.pt *::after {
			animation-duration: 0.001ms !important;
			animation-delay: 0s !important;
			animation-iteration-count: 1 !important;
			transition-duration: 0.001ms !important;
			transition-delay: 0s !important;
		}
		.pt-enter {
			display: none;
		}
		.pt-stamp {
			animation: none;
		}
	}
	.pt.is-reduced .pt-enter {
		display: none;
	}
</style>
