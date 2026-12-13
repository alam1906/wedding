<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import MekarBloom from './MekarBloom.svelte';
	import MekarBurst from './MekarBurst.svelte';
	import MekarCover from './MekarCover.svelte';
	import MekarFrond from './MekarFrond.svelte';
	import { GRAIN, MEKAR as C } from './palette.js';
	import { longestWord, nameMeasure, scallopPath } from './shapes.js';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	/** Length of the cover exit (bud unfurl) before the content mounts underneath the burst. */
	const OPEN_DELAY = 700;
	const BURST_LENGTH = 1500;

	let burst = $state<{ x: number; y: number } | null>(null);
	let burstTimer = 0;

	function openInvitation(origin: { x: number; y: number }) {
		if (kit.opening || kit.opened) return;
		if (!kit.reducedMotion) {
			burst = origin;
			burstTimer = window.setTimeout(() => (burst = null), BURST_LENGTH);
		}
		void kit.open({ delay: OPEN_DELAY });
	}

	const nameLength = $derived(nameMeasure(kit.groom, kit.bride));
	const badge = scallopPath(50, 9, 0.09);
	const badgeColors = [C.marigold, C.blush, C.cream, C.mint];
	const shotMats = [C.coral, C.marigold, C.fuchsia, C.leaf, C.blush, C.sprout];
	const wishTints = [C.paper, C.marigoldLight, C.blushLight, C.paper, C.mint];
	const giftTints = [C.marigold, C.blush];

	/* Scroll-linked rotation for a handful of oversized blooms (rAF + passive listener, transform only). */
	/* Plain (non-reactive) registry: it only drives inline styles, never markup. */
	let spinners: { element: HTMLElement; factor: number }[] = [];
	let scrollFrame = 0;
	const applySpin = () => {
		scrollFrame = 0;
		const y = window.scrollY;
		for (const { element, factor } of spinners)
			element.style.rotate = `${(y * factor).toFixed(2)}deg`;
	};
	const spin =
		(factor: number): Attachment<HTMLElement> =>
		(element) => {
			if (kit.reducedMotion) return;
			const entry = { element, factor };
			spinners.push(entry);
			element.style.rotate = `${(window.scrollY * factor).toFixed(2)}deg`;
			return () => {
				spinners = spinners.filter((item) => item !== entry);
			};
		};
	onMount(() => {
		const onScroll = () => {
			if (!scrollFrame && spinners.length) scrollFrame = requestAnimationFrame(applySpin);
		};
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => {
			window.removeEventListener('scroll', onScroll);
			cancelAnimationFrame(scrollFrame);
			window.clearTimeout(burstTimer);
		};
	});
</script>

<main
	class="mekar-theme"
	style="--mekar-grain:{GRAIN};--len:{nameLength}"
	class:is-open={kit.opened}
>
	{#if kit.coverVisible}
		<MekarCover {kit} onopen={openInvitation} />
	{/if}

	{#if burst}
		<MekarBurst x={burst.x} y={burst.y} />
	{/if}

	{#if kit.opened}
		<div class="content" tabindex="-1" {@attach kit.reveal}>
			<!-- ============ HERO ============ -->
			<section class="hero" aria-label="Pembuka">
				<div class="decor" aria-hidden="true">
					<div class="d hero-dahlia" {@attach spin(0.045)}>
						<MekarBloom kind="dahlia" colors={[C.coral, C.blush, C.marigold, C.coral]} seed={3} />
					</div>
					<div class="d hero-frond-a">
						<MekarFrond color={C.leaf} seed={2} lobes={6} />
					</div>
					<div class="d hero-frond-b">
						<MekarFrond color={C.sprout} seed={8} lobes={4} bend={-50} />
					</div>
					<div class="d hero-aster" {@attach spin(-0.06)}>
						<MekarBloom
							kind="aster"
							colors={[C.marigold, C.marigoldLight, C.coral, C.cream]}
							seed={4}
						/>
					</div>
				</div>

				<div class="hero-copy">
					<p class="eyebrow" data-reveal>The Wedding · Kami Menikah</p>
					<h2 class="hero-names" data-reveal>
						<span class="n1">{kit.groom}</span>
						<span class="n2"><span class="amp">&amp;</span>&nbsp;{kit.bride}</span>
					</h2>
					{#if kit.eventDate.date}
						<p class="hero-date" data-reveal>
							<span>{kit.eventDate.date}</span>
							{#if kit.eventDate.time}<span class="hero-time">{kit.eventDate.time}</span>{/if}
						</p>
					{/if}
					<p class="hero-lede" data-reveal>
						Dengan penuh sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk turut merayakan hari
						bahagia kami.
					</p>
				</div>

				<div class="hero-visual" data-reveal>
					<figure class="hero-photo">
						{#if wedding.cover_url}
							<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
						{:else}
							<span class="mono" aria-hidden="true">{kit.initials}</span>
						{/if}
					</figure>
					<div class="hero-cosmos" aria-hidden="true">
						<MekarBloom kind="cosmos" colors={[C.fuchsia, C.rose, C.marigold, C.green]} seed={5} />
					</div>
				</div>
			</section>

			<!-- ============ QUOTE ============ -->
			{#if wedding.quote}
				<section class="field f-coral quote" aria-label="Kutipan">
					<div class="decor" aria-hidden="true">
						<div class="d quote-poppy behind" {@attach spin(0.05)}>
							<MekarBloom
								kind="poppy"
								colors={[C.marigold, C.marigoldLight, C.green, C.marigold]}
								seed={7}
							/>
						</div>
						<div class="d quote-frond behind">
							<MekarFrond color={C.leaf} seed={21} lobes={5} />
						</div>
					</div>
					<span class="quote-mark" aria-hidden="true">“</span>
					<blockquote data-reveal><p>{wedding.quote}</p></blockquote>
				</section>
			{/if}

			<!-- ============ COUPLE ============ -->
			<section class="field f-blush couple" aria-labelledby="{uid}-couple">
				<div class="decor" aria-hidden="true">
					<div class="d couple-frond behind">
						<MekarFrond color={C.sprout} seed={31} lobes={6} bend={60} />
					</div>
					<div class="d couple-ranunculus" {@attach spin(-0.04)}>
						<MekarBloom
							kind="ranunculus"
							colors={[C.coral, C.rose, C.fuchsia, C.fuchsia]}
							seed={9}
						/>
					</div>
				</div>
				<header class="head">
					<p class="eyebrow" data-reveal>Sang Mempelai</p>
					<h2 id="{uid}-couple" data-reveal>Mempelai</h2>
				</header>
				<div class="couple-grid">
					{#each kit.people as person, index (person.key)}
						<article
							class="person person-{index}"
							aria-label={person.role}
							style="--plen:{longestWord(person.name)}"
							data-reveal
						>
							<div class="portrait">
								<div class="portrait-cut">
									{#if person.photo}
										<img
											src={person.photo}
											alt={person.name}
											loading="lazy"
											decoding="async"
											width="480"
											height="640"
										/>
									{:else}
										<span class="initial" aria-hidden="true">{person.name.charAt(0)}</span>
									{/if}
								</div>
								<div class="portrait-bloom" aria-hidden="true">
									{#if index === 0}
										<MekarBloom
											kind="aster"
											colors={[C.marigold, C.coral, C.green, C.marigold]}
											seed={12}
										/>
									{:else}
										<MekarBloom
											kind="cosmos"
											colors={[C.coral, C.fuchsia, C.marigold, C.green]}
											seed={14}
										/>
									{/if}
								</div>
							</div>
							<p class="role">{person.role}</p>
							<h3>{person.name}</h3>
							{#if person.parents}
								<p class="parents">{person.relationship}<br />{person.parents}</p>
							{/if}
						</article>
						{#if index === 0}
							<p class="couple-amp" aria-hidden="true" data-reveal>&amp;</p>
						{/if}
					{/each}
				</div>
			</section>

			<!-- ============ EVENTS ============ -->
			<section class="field f-green events" aria-labelledby="{uid}-events">
				<div class="decor" aria-hidden="true">
					<div class="d events-dahlia behind" {@attach spin(0.04)}>
						<MekarBloom
							kind="dahlia"
							colors={[C.fuchsia, C.rose, C.marigold, C.fuchsia]}
							seed={17}
						/>
					</div>
					<div class="d events-frond behind">
						<MekarFrond color={C.coral} seed={41} lobes={5} bend={-40} />
					</div>
				</div>
				<header class="head">
					<p class="eyebrow" data-reveal>Save the Date</p>
					<h2 id="{uid}-events" data-reveal>Waktu &amp; Tempat</h2>
				</header>
				{#if kit.targetDate}
					<div class="countdown" role="timer" aria-label="Hitung mundur hari bahagia" data-reveal>
						{#each kit.countdownItems as item, index (item.label)}
							<div class="tick" style="--i:{index}">
								<svg viewBox="-56 -56 112 112" aria-hidden="true" focusable="false">
									<path d={badge} class="tick-shade" />
									<path d={badge} fill={badgeColors[index]} />
								</svg>
								<strong>{pad(item.value)}</strong>
								<span>{item.label}</span>
							</div>
						{/each}
					</div>
				{/if}
				<div class="event-grid">
					{#each kit.events as event, index (event.key)}
						<article class="event event-{index}" data-reveal>
							<div class="event-top">
								<span class="event-no" aria-hidden="true">{pad(index + 1)}</span>
								<h3>{event.label}</h3>
							</div>
							{#if event.calendar}
								<p class="event-cal">
									<span class="event-day">{event.calendar.day}</span>
									<span class="event-month"
										>{event.calendar.weekday}<br />{event.calendar.monthYear}</span
									>
								</p>
							{/if}
							<dl class="event-meta">
								{#if event.date.date}<div>
										<dt>Tanggal</dt>
										<dd>{event.date.date}</dd>
									</div>{/if}
								{#if event.date.time}<div>
										<dt>Pukul</dt>
										<dd>{event.date.time}</dd>
									</div>{/if}
								{#if event.address}<div>
										<dt>Tempat</dt>
										<dd>{event.address}</dd>
									</div>{/if}
							</dl>
							{#if event.maps}
								<a
									class="pill pill-green"
									href={event.maps}
									target="_blank"
									rel="noopener noreferrer">Buka Google Maps <span aria-hidden="true">↗</span></a
								>
							{/if}
						</article>
					{/each}
				</div>
			</section>

			<!-- ============ STORY ============ -->
			{#if wedding.stories.length}
				<section class="field f-marigold story" aria-labelledby="{uid}-story">
					<div class="decor" aria-hidden="true">
						<div class="d story-frond behind">
							<MekarFrond color={C.leaf} seed={51} lobes={7} bend={30} />
						</div>
					</div>
					<header class="head">
						<p class="eyebrow" data-reveal>Perjalanan Cinta</p>
						<h2 id="{uid}-story" data-reveal>Kisah Kami</h2>
					</header>
					<ol class="chapters">
						{#each wedding.stories as story, index (story.id)}
							<li class="chapter" class:flip={index % 2 === 1} data-reveal>
								<div class="node" aria-hidden="true">
									<MekarBloom
										kind={index % 2 ? 'poppy' : 'cosmos'}
										colors={index % 2
											? [C.coral, C.blush, C.green, C.marigold]
											: [C.fuchsia, C.rose, C.marigold, C.green]}
										seed={60 + index}
									/>
								</div>
								<div class="chapter-media">
									{#if story.image_url}
										<img
											src={story.image_url}
											alt=""
											loading="lazy"
											decoding="async"
											width="640"
											height="480"
										/>
									{:else}
										<span class="chapter-fallback" aria-hidden="true"
											><MekarBloom
												kind="ranunculus"
												colors={[C.coral, C.blush, C.marigold, C.marigold]}
												seed={120 + index}
												reveal={false}
											/></span
										>
									{/if}
								</div>
								<div class="chapter-text">
									<span class="chapter-no" aria-hidden="true">{pad(index + 1)}</span>
									{#if story.date}<p class="chapter-date">{formatStoryDate(story.date)}</p>{/if}
									<h3>{story.title}</h3>
									<p>{story.content}</p>
								</div>
							</li>
						{/each}
					</ol>
				</section>
			{/if}

			<!-- ============ GALLERY ============ -->
			{#if wedding.gallery.length}
				<section class="gallery" aria-labelledby="{uid}-gallery">
					<div class="decor" aria-hidden="true">
						<div class="d gallery-poppy" {@attach spin(-0.05)}>
							<MekarBloom kind="poppy" colors={[C.coral, C.blush, C.green, C.marigold]} seed={71} />
						</div>
						<div class="d gallery-frond">
							<MekarFrond color={C.fuchsia} seed={73} lobes={5} bend={50} />
						</div>
					</div>
					<header class="head">
						<p class="eyebrow" data-reveal>Potret Bahagia</p>
						<h2 id="{uid}-gallery" data-reveal>Galeri</h2>
					</header>
					<div class="shots">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="shot shape-{index % 6}"
								style="--mat:{shotMats[index % shotMats.length]};--i:{index % 4}"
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
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<!-- ============ RSVP + WISHES ============ -->
			<div class="duo">
				<section class="field f-fuchsia rsvp" aria-labelledby="{uid}-rsvp">
					<div class="decor" aria-hidden="true">
						<div class="d rsvp-aster" {@attach spin(0.05)}>
							<MekarBloom
								kind="aster"
								colors={[C.marigold, C.marigoldLight, C.coral, C.cream]}
								seed={81}
							/>
						</div>
					</div>
					<header class="head">
						<p class="eyebrow" data-reveal>RSVP</p>
						<h2 id="{uid}-rsvp" data-reveal>Konfirmasi Kehadiran</h2>
					</header>
					<div class="sheet" data-reveal>
						{#if rsvp.loading}
							<p class="note" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<p class="note">Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
						{:else if !rsvp.guest}
							<p class="note" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="pill pill-green" onclick={rsvp.loadGuest}
								>Coba lagi</button
							>
						{:else}
							<form class="form" onsubmit={rsvp.submit}>
								<div class="row">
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
											/><span>Ya, saya hadir</span></label
										>
										<label class="choice" class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span>Maaf, tidak bisa hadir</span></label
										>
									</div>
								</fieldset>
								<div class="row">
									<div class="row-label">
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
								<button type="submit" class="pill pill-marigold" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="msg msg-error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="msg msg-ok" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<section class="field f-mint wishes" aria-labelledby="{uid}-wishes">
					<header class="head">
						<p class="eyebrow" data-reveal>Dari Hati</p>
						<h2 id="{uid}-wishes" data-reveal>Ucapan &amp; Doa</h2>
					</header>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="wish-list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="wish" style="--tint:{wishTints[index % wishTints.length]}">
								<div class="wish-head">
									<h3>{wish.name}</h3>
									<span class="wish-status" class:is-yes={wish.rsvp_status === 'attending'}
										>{attendanceLabel(wish.rsvp_status)}</span
									>
								</div>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="note" role="status">Memuat ucapan...</p>{/if}
						{#if rsvp.messagesError}
							<p class="note" role="alert">{rsvp.messagesError}</p>
							<button type="button" class="pill pill-green" onclick={rsvp.retryMessages}
								>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}
							<p class="note">Belum ada ucapan.</p>
						{/if}
					</div>
				</section>
			</div>

			<!-- ============ GIFTS ============ -->
			{#if kit.showGifts}
				<section class="field f-paper gifts" aria-labelledby="{uid}-gift">
					<div class="decor" aria-hidden="true">
						<div class="d gift-ranunculus" {@attach spin(-0.05)}>
							<MekarBloom
								kind="ranunculus"
								colors={[C.marigold, C.coral, C.fuchsia, C.fuchsia]}
								seed={91}
							/>
						</div>
						<div class="d gift-frond behind">
							<MekarFrond color={C.blush} seed={93} lobes={5} bend={-30} />
						</div>
					</div>
					<header class="head">
						<p class="eyebrow" data-reveal>Wedding Gift</p>
						<h2 id="{uid}-gift" data-reveal>Tanda Kasih</h2>
					</header>
					<p class="gift-lede" data-reveal>
						Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
						melalui:
					</p>
					<div class="gift-grid">
						{#each kit.gifts as gift, index (index)}
							<article
								class="gift"
								style="--tint:{giftTints[index % giftTints.length]}"
								data-reveal
							>
								<h3>{gift.provider || gift.name}</h3>
								<p class="gift-number">{gift.number}</p>
								<p class="gift-owner">{gift.owner || gift.name}</p>
								<button
									type="button"
									class="pill pill-green"
									onclick={() => kit.copyAccount(gift.number)}>Salin nomor rekening</button
								>
							</article>
						{/each}
					</div>
					<p class="copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- ============ CLOSING ============ -->
			<footer class="closing" aria-labelledby="{uid}-closing">
				<div class="decor" aria-hidden="true">
					<div class="d close-dahlia" {@attach spin(0.05)}>
						<MekarBloom kind="dahlia" colors={[C.coral, C.blush, C.marigold, C.coral]} seed={101} />
					</div>
					<div class="d close-poppy" {@attach spin(-0.045)}>
						<MekarBloom kind="poppy" colors={[C.fuchsia, C.rose, C.marigold, C.green]} seed={103} />
					</div>
					<div class="d close-frond-a">
						<MekarFrond color={C.sprout} seed={105} lobes={6} />
					</div>
					<div class="d close-frond-b">
						<MekarFrond color={C.blush} seed={107} lobes={5} bend={-40} />
					</div>
					<div class="d close-aster">
						<MekarBloom
							kind="aster"
							colors={[C.marigold, C.marigoldLight, C.coral, C.cream]}
							seed={109}
						/>
					</div>
				</div>
				<p class="eyebrow" data-reveal>Sampai Jumpa di Hari Bahagia</p>
				<h2 id="{uid}-closing" data-reveal>Terima Kasih</h2>
				<p class="closing-text" data-reveal>
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="closing-names" data-reveal>{kit.couple}</p>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="lb-bar">
				<p class="lb-count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
				<button type="button" class="pill pill-cream" onclick={kit.closePhoto}>Tutup</button>
			</div>
			<img
				class="lb-img"
				src={wedding.gallery[kit.galleryIndex]?.url}
				alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
			/>
			{#if wedding.gallery.length > 1}
				<div class="lb-nav">
					<button type="button" class="pill pill-cream" onclick={kit.previousPhoto}
						>Sebelumnya</button
					>
					<button type="button" class="pill pill-marigold" onclick={kit.nextPhoto}
						>Berikutnya</button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="music"
				class:is-playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<svg viewBox="-12 -12 24 24" aria-hidden="true" focusable="false">
					{#each [0, 60, 120, 180, 240, 300] as angle (angle)}
						<ellipse cx="0" cy="-6" rx="3.4" ry="5.6" transform="rotate({angle})" />
					{/each}
					<circle r="3.2" class="music-dot" />
				</svg>
			</button>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Mekar Young Serif';
		src: url('/fonts/puspa/mekar-young-serif.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Mekar Syne';
		src: url('/fonts/puspa/mekar-syne.woff2') format('woff2');
		font-weight: 500 800;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Mekar Onest';
		src: url('/fonts/puspa/mekar-onest.woff2') format('woff2');
		font-weight: 400 600;
		font-style: normal;
		font-display: swap;
	}

	.mekar-theme {
		--m-cream: #fff4e6;
		--m-paper: #ffffff;
		--m-green: #1f3b2d;
		--m-leaf: #2f6b47;
		--m-sprout: #5e9a5f;
		--m-mint: #d4e6c3;
		--m-coral: #d9472b;
		--m-coral-ink: #b23a20;
		--m-marigold: #f2b33d;
		--m-marigold-light: #f8cf74;
		--m-blush: #f6bfb3;
		--m-blush-light: #fbdcd3;
		--m-fuchsia: #c02a68;
		--m-shadow: rgb(31 59 45 / 0.16);
		--m-display: 'Mekar Young Serif', Georgia, 'Times New Roman', serif;
		--m-label: 'Mekar Syne', 'Avenir Next', 'Segoe UI', sans-serif;
		--m-body: 'Mekar Onest', 'Segoe UI', system-ui, sans-serif;
		--m-gutter: clamp(0.75rem, 3.4vw, 3rem);
		position: relative;
		min-height: 100vh;
		min-height: 100svh;
		overflow-x: clip;
		background: var(--m-cream);
		color: var(--m-green);
		font-family: var(--m-body);
		font-size: 1rem;
		line-height: 1.65;
		-webkit-font-smoothing: antialiased;
	}
	.content {
		position: relative;
		padding-bottom: 0;
	}
	.content:focus {
		outline: none;
	}
	img {
		display: block;
		max-width: 100%;
	}
	h2,
	h3 {
		margin: 0;
		font-family: var(--m-display);
		font-weight: 400;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	p {
		margin: 0;
	}

	/* ---------- shared pieces ---------- */
	.decor {
		position: absolute;
		inset: 0;
		pointer-events: none;
	}
	.d {
		position: absolute;
	}
	.behind {
		z-index: -2;
	}
	.eyebrow {
		display: inline-block;
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.74rem;
		line-height: 1.2;
		letter-spacing: 0.26em;
		text-transform: uppercase;
	}
	.head {
		position: relative;
		margin-bottom: clamp(2.25rem, 6vw, 4rem);
		text-align: center;
	}
	.head h2 {
		margin-top: 0.85rem;
		font-size: clamp(2.7rem, 11vw, 6.25rem);
		line-height: 0.96;
	}
	.head .eyebrow {
		padding: 0.5rem 0.95rem 0.45rem;
		border-radius: 999px;
		background: var(--m-green);
		color: var(--m-cream);
	}

	.field {
		position: relative;
		isolation: isolate;
		width: min(100% - 2 * var(--m-gutter), 86rem);
		margin: clamp(4rem, 11vw, 8.5rem) auto 0;
		padding: clamp(3.75rem, 10vw, 7.5rem) clamp(1.25rem, 6vw, 6.5rem);
		border-radius: var(--r, clamp(1.75rem, 5vw, 4rem));
	}
	.field::before {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		border-radius: inherit;
		background: var(--mekar-grain), var(--bg);
		box-shadow:
			0 1px 2px rgb(31 59 45 / 0.08),
			0.55rem 0.75rem 0 var(--m-shadow);
		transition:
			transform 1s cubic-bezier(0.2, 1, 0.3, 1),
			box-shadow 1s ease;
	}
	.f-coral {
		--bg: var(--m-coral);
		--r: clamp(1.75rem, 5vw, 4rem) clamp(5rem, 18vw, 14rem) clamp(1.75rem, 5vw, 4rem)
			clamp(1.75rem, 5vw, 4rem);
		color: var(--m-cream);
	}
	.f-blush {
		--bg: var(--m-blush);
	}
	.f-green {
		--bg: var(--m-green);
		--r: clamp(5rem, 18vw, 14rem) clamp(1.75rem, 5vw, 4rem) clamp(1.75rem, 5vw, 4rem)
			clamp(1.75rem, 5vw, 4rem);
		color: var(--m-cream);
	}
	.f-marigold {
		--bg: var(--m-marigold);
		--r: clamp(1.75rem, 5vw, 4rem) clamp(1.75rem, 5vw, 4rem) clamp(5rem, 18vw, 14rem)
			clamp(1.75rem, 5vw, 4rem);
	}
	.f-fuchsia {
		--bg: var(--m-fuchsia);
		color: var(--m-cream);
	}
	.f-mint {
		--bg: var(--m-mint);
	}
	.f-paper::before {
		background: var(--m-paper);
	}
	.f-paper {
		--bg: var(--m-paper);
		--r: clamp(1.75rem, 5vw, 4rem) clamp(1.75rem, 5vw, 4rem) clamp(1.75rem, 5vw, 4rem)
			clamp(5rem, 18vw, 14rem);
	}
	.f-green .head .eyebrow,
	.f-fuchsia .head .eyebrow {
		background: var(--m-cream);
		color: var(--m-green);
	}

	.pill {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		min-height: 3rem;
		padding: 0.75rem 1.4rem;
		border: 2.5px solid var(--m-green);
		border-radius: 999px;
		font: 700 0.8rem/1.1 var(--m-label);
		letter-spacing: 0.12em;
		text-transform: uppercase;
		text-decoration: none;
		cursor: pointer;
		box-shadow: 0 0.25rem 0 var(--m-green);
		transition:
			transform 0.18s ease,
			box-shadow 0.18s ease,
			background-color 0.2s ease;
	}
	.pill:hover {
		transform: translateY(-2px);
		box-shadow: 0 0.38rem 0 var(--m-green);
	}
	.pill:active {
		transform: translateY(0.2rem);
		box-shadow: 0 0.05rem 0 var(--m-green);
	}
	.pill:disabled {
		cursor: default;
		opacity: 0.7;
		transform: none;
	}
	.pill-green {
		background: var(--m-green);
		color: var(--m-cream);
		border-color: var(--m-green);
		box-shadow: 0 0.25rem 0 rgb(10 24 17 / 0.45);
	}
	.pill-green:hover {
		box-shadow: 0 0.38rem 0 rgb(10 24 17 / 0.45);
	}
	.pill-marigold {
		background: var(--m-marigold);
		color: var(--m-green);
	}
	.pill-cream {
		background: var(--m-cream);
		color: var(--m-green);
	}
	.mekar-theme :focus-visible {
		outline: 3px solid var(--m-coral);
		outline-offset: 3px;
	}
	.f-coral :focus-visible,
	.f-fuchsia :focus-visible,
	.f-green :focus-visible,
	.closing :focus-visible,
	.lightbox :focus-visible {
		outline-color: var(--m-marigold);
	}

	/* ---------- reveal ---------- */
	[data-reveal] {
		transition:
			opacity 0.85s cubic-bezier(0.2, 0.8, 0.2, 1),
			transform 0.95s cubic-bezier(0.2, 1.05, 0.3, 1);
	}
	[data-reveal]:global(:not(.is-in)) {
		opacity: 0;
		transform: translateY(2rem) rotate(-1.5deg);
	}

	/* ============ HERO ============ */
	.hero {
		position: relative;
		display: grid;
		gap: 2.75rem;
		min-height: 100svh;
		padding: clamp(6rem, 30vw, 8rem) var(--m-gutter) 1rem;
		padding-inline: clamp(1.25rem, 6vw, 7rem);
		align-content: center;
	}
	.hero-copy {
		position: relative;
		z-index: 2;
		container-type: inline-size;
	}
	.hero .eyebrow {
		color: var(--m-coral-ink);
	}
	.hero-names {
		margin-top: 1rem;
		font-size: min(clamp(3.4rem, 19cqi, 10.5rem), calc(100cqi / (var(--len) * 0.68 + 0.5)));
		line-height: 0.9;
		letter-spacing: -0.03em;
		text-wrap: initial;
	}
	.hero-names > span {
		display: block;
	}
	.hero-names .n2 {
		padding-left: 0.5em;
	}
	.amp {
		color: var(--m-coral);
		font-size: 0.8em;
	}
	.hero-date {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1.6rem;
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.8rem;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.hero-date span {
		padding: 0.55rem 0.95rem 0.5rem;
		border-radius: 999px;
		background: var(--m-marigold);
	}
	.hero-date .hero-time {
		background: var(--m-green);
		color: var(--m-cream);
	}
	.hero-lede {
		max-width: 30rem;
		margin-top: 1.25rem;
		font-size: 1.05rem;
	}
	.hero-visual {
		position: relative;
		z-index: 1;
		justify-self: center;
		width: min(84vw, 26rem);
	}
	.hero-photo {
		position: relative;
		margin: 0;
		aspect-ratio: 4 / 5;
	}
	.hero-photo::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 999px 999px 1.5rem 1.5rem;
		background: var(--m-coral);
		transform: translate(0.9rem, 0.9rem);
		transition: transform 1.1s cubic-bezier(0.2, 1.3, 0.3, 1) 0.5s;
	}
	.hero-photo img,
	.hero-photo .mono {
		position: relative;
		width: 100%;
		height: 100%;
		border-radius: 999px 999px 1.5rem 1.5rem;
		object-fit: cover;
	}
	.mono {
		display: grid;
		place-items: center;
		background: var(--m-marigold);
		font-family: var(--m-display);
		font-size: clamp(3rem, 16vw, 6rem);
	}
	.hero-cosmos {
		position: absolute;
		z-index: 2;
		width: 46%;
		left: -16%;
		bottom: -12%;
	}
	.hero-dahlia {
		width: clamp(12rem, 52vw, 42rem);
		top: clamp(-14rem, -19vw, -4rem);
		right: clamp(-16rem, -19vw, -4rem);
	}
	.hero-aster {
		width: clamp(6.5rem, 24vw, 15rem);
		right: -2.75rem;
		bottom: 40%;
		z-index: 2;
	}
	.hero-frond-a {
		width: clamp(6rem, 22vw, 11rem);
		left: -2rem;
		bottom: -5rem;
		rotate: 34deg;
		z-index: 0;
	}
	.hero-frond-b {
		width: clamp(5.5rem, 20vw, 10rem);
		right: 6%;
		bottom: -6rem;
		rotate: -18deg;
	}
	/* hero reveals wait for the opening burst to clear */
	.hero [data-reveal] {
		transition-delay: 0.35s;
	}
	.hero .hero-names {
		transition-delay: 0.45s;
	}
	.hero .hero-date {
		transition-delay: 0.6s;
	}
	.hero .hero-lede {
		transition-delay: 0.7s;
	}
	.hero .hero-visual {
		transition-delay: 0.5s;
	}
	.hero-visual:global(:not(.is-in)) .hero-photo::before {
		transform: translate(0, 0);
	}

	/* ============ QUOTE ============ */
	.quote {
		text-align: center;
	}
	.quote-mark {
		display: block;
		height: 0.55em;
		font-family: var(--m-display);
		font-size: clamp(6rem, 22vw, 11rem);
		line-height: 1;
		color: var(--m-marigold);
	}
	blockquote {
		max-width: 52rem;
		margin: 0 auto;
	}
	blockquote p {
		font-family: var(--m-display);
		font-size: clamp(1.5rem, 3.4vw, 2.35rem);
		line-height: 1.35;
		letter-spacing: -0.01em;
		text-wrap: pretty;
	}
	.quote-poppy {
		width: clamp(10rem, 34vw, 22rem);
		top: clamp(-9rem, -15vw, -4rem);
		left: clamp(-7rem, -10vw, -2.5rem);
	}
	.quote-frond {
		width: clamp(7rem, 22vw, 14rem);
		right: clamp(-3rem, -4vw, -1rem);
		bottom: clamp(-8rem, -14vw, -4rem);
		rotate: 160deg;
	}

	/* ============ COUPLE ============ */
	.couple-grid {
		display: grid;
		gap: 2.5rem;
		justify-items: center;
		text-align: center;
	}
	.person {
		container-type: inline-size;
		width: 100%;
		display: grid;
		justify-items: center;
		gap: 0.4rem;
		max-width: 26rem;
	}
	.portrait {
		position: relative;
		width: min(68vw, 17rem);
		aspect-ratio: 1;
		margin-bottom: 1.2rem;
	}
	.portrait::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 50%;
		background: var(--mat, var(--m-coral));
		transform: translate(-0.85rem, 0.75rem);
	}
	.person-1 .portrait::before {
		--mat: var(--m-fuchsia);
		transform: translate(0.85rem, 0.75rem);
	}
	.portrait-cut {
		position: relative;
		width: 100%;
		height: 100%;
		overflow: hidden;
		border-radius: 50%;
		background: var(--m-cream);
	}
	.person-1 .portrait-cut {
		border-radius: 50% 50% 50% 0.75rem;
	}
	.person-0 .portrait-cut {
		border-radius: 50% 50% 0.75rem 50%;
	}
	.person-1 .portrait::before {
		border-radius: 50% 50% 50% 0.75rem;
	}
	.person-0 .portrait::before {
		border-radius: 50% 50% 0.75rem 50%;
	}
	.portrait img {
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.initial {
		display: grid;
		place-items: center;
		height: 100%;
		font-family: var(--m-display);
		font-size: 6rem;
		color: var(--m-coral-ink);
	}
	.portrait-bloom {
		position: absolute;
		width: 40%;
		top: -8%;
		right: -10%;
	}
	.person-1 .portrait-bloom {
		right: auto;
		left: -10%;
	}
	.role {
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.74rem;
		letter-spacing: 0.24em;
		text-transform: uppercase;
	}
	.person h3 {
		font-size: min(clamp(2.4rem, 9vw, 4rem), calc(100cqi / (var(--plen) * 0.7)));
		line-height: 1;
		overflow-wrap: anywhere;
	}
	.parents {
		margin-top: 0.35rem;
		font-size: 1rem;
	}
	.couple-amp {
		font-family: var(--m-display);
		font-size: clamp(5rem, 16vw, 10rem);
		line-height: 0.7;
		color: var(--m-coral-ink);
	}
	.couple-frond {
		width: clamp(7rem, 24vw, 15rem);
		left: clamp(-5rem, -7vw, -1.5rem);
		bottom: clamp(-9rem, -16vw, -5rem);
		rotate: 200deg;
	}
	.couple-ranunculus {
		width: clamp(8rem, 30vw, 19rem);
		right: clamp(-6rem, -9vw, -2rem);
		top: clamp(-6rem, -10vw, -2.5rem);
	}

	/* ============ EVENTS ============ */
	.countdown {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.6rem, 2vw, 1.75rem);
		max-width: 54rem;
		margin: 0 auto clamp(2.5rem, 7vw, 4.5rem);
	}
	.tick {
		position: relative;
		container-type: inline-size;
		display: grid;
		place-content: center;
		justify-items: center;
		aspect-ratio: 1;
		color: var(--m-green);
	}
	.tick svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
		animation: turn 40s linear infinite;
		animation-direction: var(--dir, normal);
	}
	.tick:nth-child(2n) svg {
		--dir: reverse;
	}
	.tick-shade {
		fill: rgb(0 0 0 / 0.28);
		transform: translate(3px, 4px);
	}
	.tick strong {
		position: relative;
		font-family: var(--m-label);
		font-weight: 800;
		font-size: 20cqi;
		font-weight: 700;
		line-height: 1;
		letter-spacing: -0.03em;
		font-variant-numeric: tabular-nums;
	}
	.tick span {
		position: relative;
		margin-top: 0.15rem;
		font-family: var(--m-label);
		font-weight: 700;
		font-size: max(0.62rem, 8.5cqi);
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}
	.event-grid {
		display: grid;
		gap: 1.5rem;
	}
	.event {
		position: relative;
		display: grid;
		align-content: start;
		gap: 1.1rem;
		padding: clamp(1.5rem, 5vw, 2.6rem);
		border-radius: 2rem 2rem 2rem 0.6rem;
		background: var(--m-cream);
		color: var(--m-green);
		box-shadow: 0.5rem 0.65rem 0 rgb(0 0 0 / 0.25);
	}
	.event-1 {
		border-radius: 2rem 2rem 0.6rem 2rem;
	}
	.event-top {
		display: flex;
		align-items: center;
		gap: 0.9rem;
	}
	.event-no {
		display: grid;
		place-items: center;
		flex: none;
		width: 2.7rem;
		height: 2.7rem;
		border-radius: 50%;
		background: var(--m-coral);
		color: var(--m-cream);
		font: 800 0.9rem/1 var(--m-label);
	}
	.event-1 .event-no {
		background: var(--m-fuchsia);
	}
	.event h3 {
		font-size: clamp(2rem, 7vw, 2.9rem);
		line-height: 1;
	}
	.event-cal {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding: 0.9rem 0;
		border-block: 2.5px solid var(--m-green);
	}
	.event-day {
		font-family: var(--m-display);
		font-size: clamp(4rem, 15vw, 5.5rem);
		line-height: 0.85;
		color: var(--m-coral-ink);
	}
	.event-1 .event-day {
		color: var(--m-fuchsia);
	}
	.event-month {
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.86rem;
		line-height: 1.45;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.event-meta {
		display: grid;
		gap: 0.7rem;
		margin: 0;
	}
	.event-meta div {
		display: grid;
		grid-template-columns: 5.2rem 1fr;
		gap: 0.75rem;
	}
	.event-meta dt {
		padding-top: 0.2rem;
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
		color: var(--m-coral-ink);
	}
	.event-meta dd {
		margin: 0;
	}
	.event .pill {
		justify-self: start;
		margin-top: 0.4rem;
	}
	.events-dahlia {
		width: clamp(11rem, 40vw, 26rem);
		right: clamp(-9rem, -13vw, -3rem);
		top: clamp(-9rem, -14vw, -4rem);
	}
	.events-frond {
		width: clamp(7rem, 22vw, 15rem);
		left: clamp(-4rem, -6vw, -1.25rem);
		bottom: clamp(-8rem, -15vw, -4rem);
		rotate: 200deg;
	}

	/* ============ STORY ============ */
	.chapters {
		position: relative;
		display: grid;
		gap: clamp(3rem, 8vw, 5.5rem);
		margin: 0;
		padding: 0 0 0 3.1rem;
		list-style: none;
	}
	.chapters::before {
		content: '';
		position: absolute;
		top: 1.5rem;
		bottom: 1.5rem;
		left: 1.05rem;
		width: 6px;
		border-radius: 6px;
		background: var(--m-leaf);
	}
	.chapter {
		position: relative;
		display: grid;
		gap: 1.25rem;
	}
	.node {
		position: absolute;
		left: -3.55rem;
		top: -0.4rem;
		width: 3.4rem;
	}
	.chapter-media {
		position: relative;
		aspect-ratio: 4 / 3;
	}
	.chapter-media::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: 1.75rem 6rem 1.75rem 1.75rem;
		background: var(--m-coral);
		transform: translate(0.65rem, 0.65rem);
	}
	.chapter:nth-child(3n + 2) .chapter-media::before {
		background: var(--m-fuchsia);
	}
	.chapter:nth-child(3n) .chapter-media::before {
		background: var(--m-leaf);
	}
	.chapter-media img,
	.chapter-fallback {
		position: relative;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 1.75rem 6rem 1.75rem 1.75rem;
	}
	.chapter-fallback {
		display: grid;
		grid-template-columns: min(44%, 12rem);
		place-content: center;
		overflow: hidden;
		background: var(--m-cream);
	}
	.chapter-no {
		display: block;
		font: 800 clamp(3rem, 12vw, 5rem) / 0.9 var(--m-label);
		letter-spacing: -0.04em;
		color: var(--m-green);
	}
	.chapter-date {
		margin-top: 0.6rem;
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.74rem;
		letter-spacing: 0.2em;
		text-transform: uppercase;
	}
	.chapter h3 {
		margin: 0.35rem 0 0.6rem;
		font-size: clamp(1.9rem, 6.5vw, 2.8rem);
		line-height: 1.02;
	}
	.story-frond {
		width: clamp(8rem, 24vw, 17rem);
		right: clamp(-6rem, -8vw, -2rem);
		top: clamp(-10rem, -18vw, -5rem);
		rotate: 22deg;
	}

	/* ============ GALLERY ============ */
	.gallery {
		position: relative;
		width: min(100% - 2 * var(--m-gutter), 86rem);
		margin: clamp(4.5rem, 12vw, 9rem) auto 0;
		padding-inline: clamp(0.5rem, 3vw, 3rem);
	}
	.gallery .head .eyebrow {
		background: var(--m-coral);
		color: var(--m-cream);
		background: var(--m-coral-ink);
	}
	.shots {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		align-items: center;
		gap: clamp(1.4rem, 4vw, 3.25rem) clamp(1.1rem, 3.5vw, 3rem);
	}
	.shot {
		position: relative;
		display: block;
		width: 100%;
		aspect-ratio: 3 / 4;
		padding: 0;
		border: 0;
		background: none;
		cursor: zoom-in;
		--rad: 1.5rem;
	}
	.shot::before {
		content: '';
		position: absolute;
		inset: 0;
		border-radius: var(--rad);
		background: var(--mat);
		transform: translate(0.6rem, 0.7rem);
		transition: transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.shot img {
		position: relative;
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: var(--rad);
		transition: transform 0.35s cubic-bezier(0.3, 1.5, 0.5, 1);
	}
	.shot:hover img,
	.shot:focus-visible img {
		transform: translate(-0.2rem, -0.3rem) rotate(-1.5deg);
	}
	.shot:hover::before {
		transform: translate(0.9rem, 1rem);
	}
	.shape-0 {
		--rad: 999px 999px 1.25rem 1.25rem;
	}
	.shape-1 {
		aspect-ratio: 1;
		--rad: 50%;
	}
	.shape-2 {
		--rad: 0 6rem 0 6rem;
	}
	.shape-3 {
		--rad: 1.25rem 1.25rem 999px 999px;
	}
	.shape-4 {
		aspect-ratio: 1;
		--rad: 2.5rem;
	}
	.shape-5 {
		--rad: 6rem 0 6rem 0;
	}
	.gallery-poppy {
		width: clamp(9rem, 30vw, 20rem);
		right: clamp(-7rem, -9vw, -2.5rem);
		top: clamp(-6rem, -8vw, -2rem);
	}
	.gallery-frond {
		width: clamp(6rem, 18vw, 12rem);
		left: clamp(-5rem, -7vw, -1.5rem);
		top: 30%;
		rotate: 30deg;
	}

	/* ============ RSVP + WISHES ============ */
	.duo .field {
		margin-top: clamp(4rem, 11vw, 8.5rem);
	}
	.sheet {
		position: relative;
		max-width: 40rem;
		margin: 0 auto;
		padding: clamp(1.4rem, 5vw, 2.5rem);
		border-radius: 2rem 2rem 2rem 0.6rem;
		background: var(--m-cream);
		color: var(--m-green);
		box-shadow: 0.5rem 0.65rem 0 rgb(0 0 0 / 0.25);
	}
	.note {
		text-align: center;
		font-size: 1rem;
	}
	.sheet > .pill {
		display: flex;
		margin: 1rem auto 0;
	}
	.form {
		display: grid;
		gap: 1.4rem;
	}
	.row {
		display: grid;
		gap: 0.45rem;
	}
	.row-label {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 1rem;
	}
	.form label,
	.form legend {
		font-family: var(--m-label);
		font-weight: 700;
		font-size: 0.72rem;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}
	.count {
		font-size: 0.82rem;
		font-variant-numeric: tabular-nums;
	}
	input[readonly],
	textarea {
		width: 100%;
		padding: 0.85rem 1rem;
		border: 2.5px solid var(--m-green);
		border-radius: 1rem;
		background: var(--m-paper);
		color: var(--m-green);
		font: 400 1rem/1.5 var(--m-body);
	}
	input[readonly] {
		background: var(--m-blush-light);
		font-weight: 600;
	}
	textarea {
		resize: vertical;
		min-height: 7.5rem;
	}
	textarea:focus-visible,
	input:focus-visible {
		outline: 3px solid var(--m-coral);
		outline-offset: 2px;
	}
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		min-width: 0;
	}
	legend {
		margin-bottom: 0.55rem;
		padding: 0;
	}
	.choices {
		display: grid;
		gap: 0.7rem;
	}
	.form .choice {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		min-height: 3.2rem;
		padding: 0.7rem 1rem;
		border: 2.5px solid var(--m-green);
		border-radius: 999px;
		background: var(--m-paper);
		font: 600 0.98rem/1.25 var(--m-body);
		letter-spacing: 0;
		text-transform: none;
		cursor: pointer;
		transition:
			background-color 0.2s ease,
			color 0.2s ease,
			transform 0.25s cubic-bezier(0.3, 1.6, 0.5, 1);
	}
	.choice input {
		appearance: none;
		flex: none;
		display: grid;
		place-items: center;
		width: 1.4rem;
		height: 1.4rem;
		margin: 0;
		border: 2.5px solid currentColor;
		border-radius: 50%;
		background: transparent;
		color: inherit;
	}
	.choice input::after {
		content: '';
		width: 0.6rem;
		height: 0.6rem;
		border-radius: 50%;
		background: var(--m-marigold);
		transform: scale(0);
		transition: transform 0.3s cubic-bezier(0.3, 1.8, 0.5, 1);
	}
	.choice input:checked::after {
		transform: scale(1);
	}
	.choice input:focus-visible {
		outline: 3px solid var(--m-coral);
		outline-offset: 3px;
	}
	.choice:hover {
		transform: translateY(-2px);
	}
	.choice.chosen {
		background: var(--m-green);
		color: var(--m-cream);
	}
	fieldset:disabled .choice {
		opacity: 0.7;
		cursor: default;
	}
	.form > .pill {
		justify-self: stretch;
		min-height: 3.4rem;
	}
	.msg {
		padding: 0.8rem 1rem;
		border-radius: 1rem;
		font-weight: 600;
	}
	.msg-error {
		background: var(--m-blush-light);
		color: #8f2a14;
	}
	.msg-ok {
		background: var(--m-mint);
	}
	.rsvp-aster {
		width: clamp(8rem, 26vw, 16rem);
		right: clamp(-5rem, -8vw, -2rem);
		top: clamp(-6rem, -10vw, -3rem);
	}

	.wish-list {
		display: grid;
		align-content: start;
		gap: 1rem;
		max-height: 32rem;
		margin: 0 auto;
		max-width: 40rem;
		padding: 0.4rem 0.9rem 1.2rem 0.2rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		scrollbar-color: var(--m-leaf) transparent;
		scrollbar-width: thin;
		border-radius: 1.5rem;
	}
	.wish-list:focus-visible {
		outline: 3px solid var(--m-coral);
		outline-offset: 4px;
	}
	.wish {
		padding: 1.1rem 1.25rem 1.2rem;
		border-radius: 1.4rem 1.4rem 1.4rem 0.4rem;
		background: var(--tint);
		box-shadow: 0.35rem 0.45rem 0 rgb(31 59 45 / 0.14);
	}
	.wish:nth-child(even) {
		border-radius: 1.4rem 1.4rem 0.4rem 1.4rem;
		margin-left: 1rem;
	}
	.wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 0.35rem 0.75rem;
		margin-bottom: 0.4rem;
	}
	.wish h3 {
		font-size: 1.3rem;
		line-height: 1.15;
		overflow-wrap: anywhere;
	}
	.wish-status {
		padding: 0.28rem 0.6rem;
		border-radius: 999px;
		border: 2px solid var(--m-green);
		font: 700 0.62rem/1.2 var(--m-label);
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.wish-status.is-yes {
		background: var(--m-green);
		color: var(--m-cream);
	}
	.wish p {
		overflow-wrap: anywhere;
	}
	.wish-list > .pill {
		justify-self: center;
	}

	/* ============ GIFTS ============ */
	.gift-lede {
		max-width: 36rem;
		margin: -1.5rem auto 2.5rem;
		text-align: center;
		font-size: 1.05rem;
	}
	.gift-grid {
		display: grid;
		gap: 1.5rem;
		max-width: 56rem;
		margin: 0 auto;
	}
	.gift {
		position: relative;
		display: grid;
		gap: 0.35rem;
		justify-items: start;
		padding: clamp(1.5rem, 5vw, 2.25rem);
		border-radius: 2rem 2rem 2rem 0.6rem;
		background: var(--tint);
		box-shadow: 0.5rem 0.65rem 0 var(--m-shadow);
		overflow: hidden;
	}
	.gift h3 {
		font-size: clamp(1.6rem, 5vw, 2.1rem);
		line-height: 1.05;
	}
	.gift-number {
		margin-top: 0.6rem;
		font: 600 clamp(1.3rem, 5.4vw, 2rem) / 1.15 var(--m-label);
		letter-spacing: 0.02em;
		overflow-wrap: anywhere;
		font-variant-numeric: tabular-nums;
	}
	.gift-owner {
		font-weight: 600;
	}
	.gift .pill {
		margin-top: 1rem;
		padding-inline: 1.1rem;
		letter-spacing: 0.07em;
	}
	.copy-status {
		min-height: 1.5rem;
		margin-top: 1.25rem;
		text-align: center;
		font-weight: 600;
	}
	.gift-ranunculus {
		width: clamp(8rem, 26vw, 17rem);
		left: clamp(-5rem, -8vw, -2rem);
		top: clamp(-6rem, -10vw, -3rem);
	}
	.gift-frond {
		width: clamp(7rem, 20vw, 13rem);
		right: clamp(-4rem, -6vw, -1.5rem);
		bottom: clamp(-7rem, -12vw, -3rem);
		rotate: 190deg;
	}

	/* ============ CLOSING ============ */
	.closing {
		position: relative;
		isolation: isolate;
		display: grid;
		justify-items: center;
		align-content: center;
		gap: 1.2rem;
		min-height: 92svh;
		margin-top: clamp(4.5rem, 12vw, 9rem);
		padding: clamp(10rem, 30vw, 12rem) clamp(1.5rem, 8vw, 8rem) clamp(11rem, 34vw, 13rem);
		overflow: hidden;
		background: var(--mekar-grain), var(--m-green);
		color: var(--m-cream);
		text-align: center;
	}
	.closing .eyebrow {
		color: var(--m-marigold);
	}
	.closing h2 {
		font-size: clamp(3.4rem, 15vw, 9.5rem);
		line-height: 0.92;
	}
	.closing-text {
		max-width: 34rem;
		font-size: 1.08rem;
	}
	.closing-names {
		margin-top: 0.6rem;
		padding: 0.6rem 1.4rem 0.5rem;
		border-radius: 999px;
		background: var(--m-marigold);
		color: var(--m-green);
		font-family: var(--m-display);
		font-size: clamp(1.4rem, 5vw, 2.2rem);
		line-height: 1.2;
	}
	.closing .decor {
		z-index: -1;
	}
	.close-dahlia {
		width: clamp(16rem, 72vw, 36rem);
		top: clamp(-18rem, -26vw, -6rem);
		left: clamp(-18rem, -26vw, -6rem);
	}
	.close-poppy {
		width: clamp(16rem, 70vw, 34rem);
		bottom: clamp(-17rem, -24vw, -6rem);
		right: clamp(-17rem, -24vw, -6rem);
	}
	.close-frond-a {
		width: clamp(7rem, 24vw, 16rem);
		right: clamp(-2rem, -2vw, 0rem);
		top: -2rem;
		rotate: 200deg;
	}
	.close-frond-b {
		width: clamp(7rem, 22vw, 15rem);
		left: clamp(-2.5rem, -3vw, -1rem);
		bottom: -3rem;
		rotate: 20deg;
	}
	.close-aster {
		width: clamp(5rem, 16vw, 10rem);
		left: 8%;
		top: 62%;
	}

	/* ============ LIGHTBOX ============ */
	.lightbox {
		width: min(100vw - 1.5rem, 64rem);
		max-width: none;
		max-height: calc(100dvh - 1.5rem);
		margin: auto;
		padding: clamp(0.85rem, 3vw, 1.5rem);
		border: 0;
		border-radius: 2rem;
		background: var(--m-green);
		color: var(--m-cream);
		box-shadow: 0.6rem 0.8rem 0 rgb(0 0 0 / 0.3);
	}
	.lightbox::backdrop {
		background: rgb(31 59 45 / 0.86);
	}
	.lightbox[open] {
		display: grid;
		gap: 1rem;
		animation: lb-in 0.45s cubic-bezier(0.2, 1.3, 0.4, 1);
	}
	.lb-bar,
	.lb-nav {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.75rem;
	}
	.lb-count {
		font: 800 1rem/1 var(--m-label);
		letter-spacing: 0.12em;
	}
	.lb-img {
		width: 100%;
		max-height: calc(100dvh - 12rem);
		object-fit: contain;
		border-radius: 1.25rem;
	}
	.lb-nav .pill {
		flex: 1;
	}
	@keyframes lb-in {
		from {
			opacity: 0;
			transform: scale(0.9) rotate(-2deg);
		}
	}

	/* ============ MUSIC ============ */
	.music {
		position: fixed;
		right: max(1rem, env(safe-area-inset-right));
		bottom: max(1rem, env(safe-area-inset-bottom));
		z-index: 30;
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 3.5rem;
		padding: 0;
		border: 2.5px solid var(--m-green);
		border-radius: 50%;
		background: var(--m-marigold);
		box-shadow: 0.2rem 0.3rem 0 var(--m-green);
		cursor: pointer;
	}
	.music svg {
		width: 2rem;
		height: 2rem;
		fill: var(--m-coral);
	}
	.music-dot {
		fill: var(--m-green);
	}
	.music.is-playing svg {
		animation: turn 6s linear infinite;
	}
	.music:not(.is-playing) svg {
		opacity: 0.75;
	}

	@keyframes turn {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 559px) {
		.countdown {
			grid-template-columns: repeat(2, minmax(0, 9rem));
			justify-content: center;
			gap: 0.4rem 1rem;
		}
		.tick:nth-child(odd) {
			translate: 0 0.6rem;
		}
	}

	/* ============ TABLET ============ */
	@media (min-width: 700px) {
		.gift-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.chapter {
			grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
			column-gap: 2rem;
			align-items: center;
		}
		.choices {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.couple-grid {
			grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
			align-items: center;
			gap: clamp(1rem, 3vw, 3rem);
		}
		.couple-amp {
			align-self: center;
			padding-bottom: 5rem;
		}
		.portrait {
			width: min(30vw, 19rem);
		}
	}

	/* ============ DESKTOP ============ */
	@media (min-width: 960px) {
		.event-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.hero {
			grid-template-columns: minmax(0, 1.2fr) minmax(0, 0.8fr);
			align-items: center;
			gap: clamp(2rem, 5vw, 6rem);
			padding-top: 6rem;
			padding-bottom: 5rem;
		}
		.hero-visual {
			width: min(100%, 30rem);
			justify-self: end;
		}
		.hero-photo {
			max-height: 78vh;
			aspect-ratio: 4 / 5.2;
		}
		.hero-aster {
			right: 40%;
			bottom: -3rem;
		}
		.hero-frond-b {
			right: auto;
			left: 46%;
			bottom: -6rem;
		}
		.head {
			text-align: left;
		}
		.couple .head,
		.events .head {
			text-align: center;
		}
		.chapters {
			padding-left: 0;
		}
		.chapters::before {
			left: calc(50% - 3px);
		}
		.chapter {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			column-gap: clamp(4rem, 9vw, 8rem);
			align-items: center;
		}
		.node {
			left: calc(50% - 2.6rem);
			top: calc(50% - 2.6rem);
			width: 5.2rem;
		}
		.chapter.flip .chapter-media {
			order: 2;
		}
		.chapter.flip .chapter-text {
			text-align: right;
		}
		.chapter.flip .chapter-media::before,
		.chapter.flip .chapter-media img,
		.chapter.flip .chapter-fallback {
			border-radius: 6rem 1.75rem 1.75rem 1.75rem;
		}
		.chapter.flip .chapter-media::before {
			transform: translate(-0.65rem, 0.65rem);
		}
		.story .head {
			text-align: center;
		}
		.shots {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.shot:nth-child(4n + 2) {
			translate: 0 2.5rem;
		}
		.shot:nth-child(4n + 4) {
			translate: 0 -2rem;
		}
		.gallery .head {
			margin-bottom: 5rem;
		}
	}

	@media (min-width: 1100px) {
		.gifts {
			display: grid;
			grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
			column-gap: clamp(2.5rem, 5vw, 6rem);
			align-items: center;
		}
		.gifts > .head,
		.gifts > .gift-lede {
			grid-column: 1;
			text-align: left;
		}
		.gifts > .head {
			align-self: end;
			margin-bottom: 1.5rem;
		}
		.gifts .head h2 {
			font-size: clamp(3rem, 4.4vw, 4.75rem);
		}
		.duo .field {
			padding-bottom: clamp(3rem, 5vw, 5rem);
		}
		.gifts > .gift-lede {
			align-self: start;
			margin: 0;
		}
		.gift-grid {
			grid-column: 2;
			grid-row: 1 / span 2;
			grid-template-columns: minmax(0, 1fr);
			width: 100%;
		}
		.gift {
			grid-template-columns: minmax(0, 1fr) auto;
			column-gap: 1.5rem;
			align-items: center;
		}
		.gift > :not(.pill) {
			grid-column: 1;
		}
		.gift .pill {
			grid-column: 2;
			grid-row: 1 / span 3;
			margin-top: 0;
		}
		.copy-status {
			grid-column: 1 / -1;
		}
		.portrait {
			width: min(24vw, 21rem);
		}
		.duo {
			display: grid;
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 0.92fr);
			align-items: start;
			gap: clamp(1.5rem, 2.5vw, 3rem);
			width: min(100% - 2 * var(--m-gutter), 86rem);
			margin: 0 auto;
		}
		.duo .field {
			width: 100%;
			padding-inline: clamp(1.75rem, 3.5vw, 4rem);
		}
		.duo .head h2 {
			font-size: clamp(2.8rem, 4.6vw, 4.6rem);
		}
		.wishes {
			margin-top: clamp(7rem, 14vw, 12rem) !important;
		}
		.wish-list {
			max-height: 36rem;
		}
	}

	@media (min-width: 1600px) {
		.mekar-theme {
			font-size: 1.06rem;
		}
		.hero {
			padding-inline: clamp(7rem, 9vw, 12rem);
		}
		.hero-visual {
			width: min(100%, 36rem);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		[data-reveal],
		.field::before,
		.hero-photo::before {
			transition: none !important;
		}
		[data-reveal]:global(:not(.is-in)) {
			opacity: 1;
			transform: none;
		}
		.tick svg,
		.music.is-playing svg,
		.lightbox[open] {
			animation: none;
		}
		.hero-visual:global(:not(.is-in)) .hero-photo::before {
			transform: translate(0.9rem, 0.9rem);
		}
	}
</style>
