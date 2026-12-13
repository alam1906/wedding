<script lang="ts">
	import { onMount } from 'svelte';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import PetaCompass from './PetaCompass.svelte';
	import PetaJourney from './PetaJourney.svelte';
	import PetaMapArt from './PetaMapArt.svelte';
	import PetaTerrain from './PetaTerrain.svelte';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	/** Length of the unfolding choreography: flaps → top row → dive into the chart. */
	const OPEN_MS = 1400;

	let centerPanel: HTMLElement | undefined = $state();
	/** Scale at which the fully unfolded 3 × 2 sheet fits the viewport. */
	let fit = $state(0.4);

	/** Shrinks the display names when they are long, so they never overflow the cartouches. */
	const nameScale = $derived(
		Math.min(1, Math.max(0.5, 8.5 / Math.max(kit.groom.length, kit.bride.length, 1)))
	);
	const markers = ['A', 'B'];
	/** Portolan rhumb lines (32 winds) radiating across the explorer's table. */
	const RHUMBS = Array.from({ length: 32 }, (_, index) => {
		const angle = (index * Math.PI) / 16;
		return `M0 0L${Math.round(Math.sin(angle) * 1000)} ${Math.round(-Math.cos(angle) * 1000)}`;
	});

	function unfold() {
		if (centerPanel) {
			const w = centerPanel.offsetWidth || 1;
			const h = centerPanel.offsetHeight || 1;
			fit = Math.min((window.innerWidth * 0.92) / (3 * w), (window.innerHeight * 0.78) / (2 * h));
		}
		void kit.open({ delay: OPEN_MS });
	}
</script>

<main class="peta-theme">
	{#if kit.coverVisible}
		<section
			class="cover"
			class:is-leaving={kit.opening}
			style:--fit={fit}
			style:--names={nameScale}
			aria-label="Sampul undangan"
		>
			<div class="cover-table" aria-hidden="true">
				<svg class="graticule" viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
					{#each [-420, -260, -100, 60, 220, 380] as offset (offset)}
						<path d="M{500 + offset} -40 Q{500 + offset * 1.35} 500 {500 + offset} 1040" />
					{/each}
					{#each [120, 300, 480, 660, 840] as y (y)}
						<path d="M-40 {y} Q500 {y - 60} 1040 {y}" />
					{/each}
				</svg>
				{#each ['a', 'b'] as rose (rose)}
					<div class="table-rose {rose}">
						<svg class="rhumbs" viewBox="-1000 -1000 2000 2000">
							{#each RHUMBS as line, index (index)}
								<path d={line} class:major={index % 4 === 0} />
							{/each}
						</svg>
						{#if rose === 'a'}<PetaCompass />{/if}
					</div>
				{/each}
				<p class="table-note n1">6°54′ LS</p>
				<p class="table-note n2">107°36′ BT</p>
			</div>

			<svg class="defs" width="0" height="0" aria-hidden="true" focusable="false">
				<defs>
					<g id="{uid}-map"><PetaMapArt groom={kit.groom} bride={kit.bride} uid="{uid}-c" /></g>
				</defs>
			</svg>

			<p class="cover-caption">Sebuah peta kecil menuju hari bahagia kami</p>

			<div class="zoom">
				<div class="stage">
					<div class="panel top" aria-hidden="true">
						<div class="face front">
							<svg viewBox="0 0 900 400"><use href="#{uid}-map" /></svg>
						</div>
						<div class="face back"></div>
					</div>
					<div class="panel center" aria-hidden="true" bind:this={centerPanel}>
						<div class="face front">
							<svg viewBox="300 400 300 400"><use href="#{uid}-map" /></svg>
						</div>
					</div>
					<div class="panel right" aria-hidden="true">
						<div class="face front">
							<svg viewBox="600 400 300 400"><use href="#{uid}-map" /></svg>
						</div>
						<div class="face back"></div>
					</div>
					<div class="panel left">
						<div class="face front" aria-hidden="true">
							<svg viewBox="0 400 300 400"><use href="#{uid}-map" /></svg>
						</div>
						<div class="face back packet">
							<div class="packet-frame">
								<p class="packet-top" aria-hidden="true">
									<span>Cetakan Pertama</span><span>Lembar Undangan</span>
								</p>
								<div class="packet-compass" aria-hidden="true"><PetaCompass /></div>
								<p class="packet-kicker">Peta Perjalanan Pernikahan</p>
								<h1 class="packet-names">
									<span>{kit.groom}</span>
									<span class="amp">&amp;</span>
									<span>{kit.bride}</span>
								</h1>
								<p class="packet-date">{kit.eventDate.date}</p>
								<svg class="packet-route" viewBox="0 0 220 34" aria-hidden="true">
									<path d="M18 26 C60 4 90 34 120 16 S180 6 202 24" />
									<g class="house">
										<path d="M10 30V22H26V30Z" />
										<path d="M7 22.5L18 13L29 22.5Z" class="roof" />
									</g>
									<g class="house">
										<path d="M194 30V22H210V30Z" />
										<path d="M191 22.5L202 13L213 22.5Z" class="roof" />
									</g>
								</svg>
								<p class="packet-scale">Skala 1 : selamanya</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			<div class="cover-foot">
				<p class="to-label">Kepada Yth. Bapak/Ibu/Saudara/i</p>
				{#if kit.recipient}<p class="to-name">{kit.recipient}</p>{/if}
				<button type="button" class="open-button" onclick={unfold} disabled={kit.opening}>
					<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
						<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z" />
						<path d="M9 4v14M15 6v14" />
					</svg>
					Buka Undangan
				</button>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="content" tabindex="-1" style:--names={nameScale} {@attach kit.reveal}>
			<!-- HERO: the chart the cover unfolded into -->
			<section class="hero" aria-label="Pembuka">
				<div class="hero-map" aria-hidden="true">
					<svg viewBox="0 0 900 800" preserveAspectRatio="xMidYMid slice">
						<PetaMapArt groom={kit.groom} bride={kit.bride} uid="{uid}-h" />
					</svg>
				</div>
				<div class="hero-stage">
					<div class="hero-grid">
						<div class="cartouche">
							{#each ['tl', 'tr', 'bl', 'br'] as corner (corner)}
								<svg class="corner {corner}" viewBox="0 0 40 40" aria-hidden="true">
									<path d="M2 26 A24 24 0 0 0 26 2" />
									<path d="M2 36 C14 36 36 14 36 2" class="faint" />
									<path d="M12 12 l5 -5 l5 5 l-5 5 z" class="gem" />
								</svg>
							{/each}
							<p class="kicker"><span>Peta Perjalanan Cinta</span></p>
							<h2 class="names">
								<span>{kit.groom}</span>
								<span class="amp" aria-hidden="true">&amp;</span>
								<span class="sr-only">dan</span>
								<span>{kit.bride}</span>
							</h2>
							<p class="hero-date">{kit.eventDate.date}</p>
							<p class="hero-sub">Dua rumah · satu tujuan</p>
							<div class="hero-compass" aria-hidden="true"><PetaCompass needle /></div>
						</div>

						<figure class="hero-inset">
							{#if wedding.cover_url}
								<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
							{:else}
								<div class="inset-fallback" aria-hidden="true">
									<PetaCompass />
									<span>{kit.initials}</span>
								</div>
							{/if}
							<figcaption><span>Gambar I</span> Kedua mempelai</figcaption>
						</figure>
					</div>
					<p class="hero-scroll" aria-hidden="true">
						<span>Gulir untuk menelusuri peta</span>
						<svg viewBox="0 0 20 40"><path d="M10 2 V34 M3 27 L10 35 L17 27" /></svg>
					</p>
				</div>

				{#if wedding.quote}
					<div class="strait" data-reveal>
						<span class="strait-label" aria-hidden="true">Selat Doa</span>
						<blockquote>{wedding.quote}</blockquote>
					</div>
				{/if}
			</section>

			<!-- COUPLE -->
			<section class="couple" aria-labelledby="{uid}-couple">
				<header class="head" data-reveal>
					<span class="grid-ref" aria-hidden="true">B·2</span>
					<p class="eyebrow">Dua penjelajah</p>
					<h2 id="{uid}-couple">Mempelai</h2>
					<p class="lead">
						Dua titik di peta yang berbeda, kini dipertemukan oleh-Nya dalam satu tujuan yang sama.
					</p>
				</header>
				<div class="margin-art l" aria-hidden="true"><PetaTerrain kind="island" /></div>
				<div class="margin-art r" aria-hidden="true"><PetaTerrain kind="sea" /></div>
				<div class="couple-grid">
					{#each kit.people as person, index (person.key)}
						<article
							class="explorer"
							class:bride={index === 1}
							aria-label={person.role}
							data-reveal
						>
							<div class="loupe">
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
								<svg class="loupe-ring" viewBox="-110 -110 220 220" aria-hidden="true">
									<circle r="104" />
									<circle r="96" class="thin" />
									{#each Array.from({ length: 48 }, (_, t) => t) as tick (tick)}
										<path
											d="M0 -104 V{tick % 6 === 0 ? -94 : -99}"
											transform="rotate({tick * 7.5})"
										/>
									{/each}
								</svg>
								<span class="loupe-tag" aria-hidden="true">{markers[index]}</span>
							</div>
							<p class="explorer-tag">{index === 0 ? 'Titik berangkat' : 'Titik tujuan'}</p>
							<p class="role">{person.role}</p>
							<h3>{person.name}</h3>
							{#if person.parents}
								<p class="parents">{person.relationship}<br />{person.parents}</p>
							{/if}
						</article>
						{#if index === 0}
							<div class="couple-link" aria-hidden="true">
								<svg viewBox="0 0 120 220" preserveAspectRatio="xMidYMid meet">
									<path d="M60 6 C10 60 110 100 60 150 C40 170 50 196 60 214" />
								</svg>
								<span>&amp;</span>
							</div>
						{/if}
					{/each}
				</div>
			</section>

			<!-- STORY: the self-drawing route -->
			{#if wedding.stories.length}
				<PetaJourney
					stories={wedding.stories}
					groom={kit.groom}
					bride={kit.bride}
					reducedMotion={kit.reducedMotion}
				/>
			{/if}

			<!-- EVENTS -->
			<section class="events" aria-labelledby="{uid}-events">
				<header class="head" data-reveal>
					<span class="grid-ref" aria-hidden="true">D·4</span>
					<p class="eyebrow">Tujuan akhir</p>
					<h2 id="{uid}-events">Waktu &amp; Tempat</h2>
				</header>

				{#if kit.targetDate}
					<div class="eta" data-reveal>
						<p class="eta-title">Perkiraan waktu tiba</p>
						<div class="milestones" role="timer" aria-label="Hitung mundur hari bahagia">
							{#each kit.countdownItems as item (item.label)}
								<div class="milestone">
									<span class="cap">{item.label}</span>
									<strong>{pad(item.value)}</strong>
								</div>
							{/each}
						</div>
						<p class="eta-note">sisa jarak menuju hari bahagia</p>
					</div>
				{/if}

				<div class="dest-layout">
					<div class="dest-list">
						{#each kit.events as event, index (event.key)}
							<article class="dest" data-reveal>
								<span class="dest-mark" aria-hidden="true">
									<svg viewBox="-16 -40 32 42">
										<path
											d="M0 0 C-5 -10 -14 -16 -14 -26 A14 14 0 1 1 14 -26 C14 -16 5 -10 0 0 Z"
										/>
									</svg>
									<b>{markers[index]}</b>
								</span>
								<p class="dest-kicker">Tujuan {markers[index]}</p>
								<h3>{event.label}</h3>
								{#if event.calendar}
									<p class="dest-date">
										<span class="day">{event.calendar.day}</span>
										<span class="rest"
											>{event.calendar.weekday}<br />{event.calendar.monthYear}</span
										>
									</p>
								{:else}
									<p class="dest-fulldate">{event.date.date}</p>
								{/if}
								{#if event.date.time}<p class="dest-time">Pukul {event.date.time}</p>{/if}
								{#if event.address}<p class="dest-address">{event.address}</p>{/if}
								{#if event.maps}
									<a class="route-link" href={event.maps} target="_blank" rel="noopener noreferrer">
										<svg viewBox="0 0 24 24" aria-hidden="true">
											<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
											<circle cx="12" cy="9.5" r="2.5" />
										</svg>
										Buka Google Maps
									</a>
								{/if}
							</article>
						{/each}
					</div>

					<aside class="legend" aria-label="Legenda peta" data-reveal>
						<p class="legend-title">Legenda</p>
						<ul>
							<li>
								<svg viewBox="0 0 40 16" aria-hidden="true"
									><path class="lg-route" d="M2 8 H38" /></svg
								>Rute perjalanan
							</li>
							<li>
								<svg viewBox="0 0 40 24" aria-hidden="true">
									<path
										class="lg-pin"
										d="M20 22 C17 17 12 14 12 9 A8 8 0 1 1 28 9 C28 14 23 17 20 22Z"
									/>
								</svg>Tujuan acara
							</li>
							<li>
								<svg viewBox="0 0 40 24" aria-hidden="true">
									<path class="lg-wall" d="M12 22V13H28V22Z" /><path
										class="lg-roof"
										d="M9 13.5L20 4L31 13.5Z"
									/>
								</svg>Rumah mempelai
							</li>
							<li>
								<svg viewBox="0 0 40 24" aria-hidden="true">
									<path class="lg-mount" d="M4 22 L16 5 L24 15 L29 9 L37 22" />
								</svg>Bukit kenangan
							</li>
						</ul>
						<div class="legend-scale" aria-hidden="true">
							<span></span><span></span><span></span><span></span>
						</div>
						<p class="legend-note">Skala 1 : selamanya</p>
					</aside>
				</div>
			</section>

			<!-- GALLERY -->
			{#if wedding.gallery.length}
				<section class="gallery" aria-labelledby="{uid}-gallery">
					<header class="head" data-reveal>
						<span class="grid-ref" aria-hidden="true">E·5</span>
						<p class="eyebrow">Kartu pos dari perjalanan</p>
						<h2 id="{uid}-gallery">Galeri</h2>
					</header>
					<div class="postcards">
						{#each wedding.gallery as photo, index (index)}
							<button
								type="button"
								class="postcard"
								data-reveal
								aria-label={'Lihat foto galeri ' + (index + 1)}
								onclick={(event) => kit.showPhoto(index, event.currentTarget)}
							>
								<span class="pc-photo">
									<img
										src={photo.url}
										alt={'Foto ' + kit.couple + ' ' + (index + 1)}
										width="600"
										height="800"
										loading="lazy"
										decoding="async"
									/>
									<span class="pc-print">Salam dari perjalanan</span>
								</span>
								<span class="pc-foot">
									<span class="pc-no">No. {pad(index + 1)}</span>
									<span class="pc-hand">Kenangan kami</span>
								</span>
							</button>
						{/each}
					</div>
				</section>
			{/if}

			<div class="guestbook">
				<!-- RSVP -->
				<section class="rsvp" aria-labelledby="{uid}-rsvp">
					<header class="head" data-reveal>
						<span class="grid-ref" aria-hidden="true">F·6</span>
						<p class="eyebrow">Buku tamu penjelajah</p>
						<h2 id="{uid}-rsvp">Konfirmasi Kehadiran</h2>
					</header>
					<div class="logbook" data-reveal>
						{#if rsvp.loading}<p class="state" role="status">Memuat data tamu...</p>
						{:else if !rsvp.token}
							<p class="state">Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
						{:else if !rsvp.guest}
							<p class="state" role="alert">{rsvp.errorMessage}</p>
							<button type="button" class="btn ghost" onclick={rsvp.loadGuest}>Coba lagi</button>
						{:else}
							<form onsubmit={rsvp.submit}>
								<div class="field">
									<label for="{uid}-guest-name">Nama tamu</label>
									<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
								</div>
								<fieldset class="choices" disabled={rsvp.sending}>
									<legend>Konfirmasi kehadiran</legend>
									<label class="choice" class:chosen={rsvp.attendance === 'attending'}>
										<input
											type="radio"
											name="{uid}-attendance"
											value="attending"
											bind:group={rsvp.attendance}
											required
										/>
										<svg viewBox="0 0 32 32" aria-hidden="true">
											<path d="M16 29 C12 23 6 19 6 12 A10 10 0 1 1 26 12 C26 19 20 23 16 29Z" />
											<path class="tick" d="M11 12.5 L15 16 L21 9" />
										</svg>
										<span>Ya, saya hadir</span>
									</label>
									<label class="choice" class:chosen={rsvp.attendance === 'not_attending'}>
										<input
											type="radio"
											name="{uid}-attendance"
											value="not_attending"
											bind:group={rsvp.attendance}
											required
										/>
										<svg viewBox="0 0 32 32" aria-hidden="true">
											<circle cx="16" cy="16" r="11" />
											<path class="tick" d="M12 12 L20 20 M20 12 L12 20" />
										</svg>
										<span>Maaf, tidak bisa hadir</span>
									</label>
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
								<button type="submit" class="btn" disabled={rsvp.sending}
									>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
								>
								{#if rsvp.errorMessage}<p class="msg error" role="alert">
										{rsvp.errorMessage}
									</p>{/if}
								{#if rsvp.feedback}<p class="msg ok" role="status">{rsvp.feedback}</p>{/if}
							</form>
						{/if}
					</div>
				</section>

				<!-- WISHES -->
				<section class="wishes" aria-labelledby="{uid}-wishes">
					<header class="head" data-reveal>
						<span class="grid-ref" aria-hidden="true">F·7</span>
						<p class="eyebrow">Catatan di tepi peta</p>
						<h2 id="{uid}-wishes">Ucapan &amp; Doa</h2>
					</header>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="wish-list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						data-reveal
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="wish">
								<span
									class="wish-pin"
									class:yes={wish.rsvp_status === 'attending'}
									class:no={wish.rsvp_status === 'not_attending'}
									aria-hidden="true"
								></span>
								<div class="wish-head">
									<h3>{wish.name}</h3>
									<span class="wish-status">{attendanceLabel(wish.rsvp_status)}</span>
								</div>
								<p>{wish.message}</p>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="state" role="status">Memuat ucapan...</p>{/if}
						{#if rsvp.messagesError}<p class="state" role="alert">{rsvp.messagesError}</p>
							<button type="button" class="btn ghost" onclick={rsvp.retryMessages}>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="state">
								Belum ada ucapan.
							</p>{/if}
					</div>
				</section>
			</div>

			<!-- GIFTS -->
			{#if kit.showGifts}
				<section class="gifts" aria-labelledby="{uid}-gift">
					<header class="head" data-reveal>
						<span class="grid-ref" aria-hidden="true">G·8</span>
						<p class="eyebrow">Bekal perjalanan</p>
						<h2 id="{uid}-gift">Tanda Kasih</h2>
						<p class="lead">
							Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
							melalui:
						</p>
					</header>
					<div class="margin-art l" aria-hidden="true"><PetaTerrain kind="lake" /></div>
					<div class="margin-art r" aria-hidden="true"><PetaTerrain kind="mountains" /></div>
					<div class="gift-list">
						{#each kit.gifts as gift, index (index)}
							<article class="gift" data-reveal>
								<p class="gift-no" aria-hidden="true">Lembar {pad(index + 1)}</p>
								<h3>{gift.provider || gift.name}</h3>
								<p class="gift-number">{gift.number}</p>
								<p class="gift-owner">{gift.owner || gift.name}</p>
								<button
									type="button"
									class="btn ghost"
									onclick={() => kit.copyAccount(gift.number)}
								>
									<svg viewBox="0 0 24 24" aria-hidden="true">
										<rect x="8" y="8" width="12" height="13" rx="1.5" />
										<path
											d="M16 8V4.5A1.5 1.5 0 0 0 14.5 3h-9A1.5 1.5 0 0 0 4 4.5v11A1.5 1.5 0 0 0 5.5 17H8"
										/>
									</svg>
									Salin nomor rekening
								</button>
							</article>
						{/each}
					</div>
					<p class="copy-status" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- CLOSING -->
			<footer class="closing" aria-labelledby="{uid}-closing" data-reveal>
				<div class="closing-terrain" aria-hidden="true">
					<PetaTerrain kind="mountains" />
					<PetaTerrain kind="forest" />
					<PetaTerrain kind="sea" />
				</div>
				<div class="closing-compass" aria-hidden="true"><PetaCompass needle /></div>
				<p class="eyebrow">Sampai jumpa di tujuan</p>
				<h2 id="{uid}-closing">Terima Kasih</h2>
				<p class="closing-text">
					Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir
					dan memberikan doa restu.
				</p>
				<p class="closing-names">{kit.couple}</p>
				<p class="closing-date">{kit.eventDate.date}</p>
				<div class="colophon" aria-hidden="true">
					<span class="colophon-bar"></span>
					<p>Dipetakan dengan cinta · Lembar terakhir · Skala 1 : selamanya</p>
				</div>
			</footer>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="lb-card">
				<div class="lb-bar">
					<p class="lb-count">Kartu pos {kit.galleryIndex + 1} / {wedding.gallery.length}</p>
					<button type="button" class="lb-close" onclick={kit.closePhoto}>Tutup</button>
				</div>
				<img
					src={wedding.gallery[kit.galleryIndex]?.url}
					alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
				/>
				{#if wedding.gallery.length > 1}
					<div class="lb-nav">
						<button type="button" onclick={kit.previousPhoto}>Sebelumnya</button>
						<button type="button" onclick={kit.nextPhoto}>Berikutnya</button>
					</div>
				{/if}
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
		{#if kit.opened}<button
				class="music"
				class:playing={kit.playing}
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
				><svg viewBox="-20 -20 40 40" aria-hidden="true">
					<circle r="17" />
					<g class="needle"
						><path d="M0 -13 L4 0 L0 13 L-4 0Z" /><path d="M0 -13 L4 0 L-4 0Z" class="n" /></g
					>
				</svg></button
			>{/if}
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Peta Fell';
		src: url('/fonts/kreatif/peta-im-fell-english.woff2') format('woff2');
		font-weight: 400;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Peta Fell';
		src: url('/fonts/kreatif/peta-im-fell-english-italic.woff2') format('woff2');
		font-weight: 400;
		font-style: italic;
		font-display: swap;
	}
	@font-face {
		font-family: 'Peta Caveat';
		src: url('/fonts/kreatif/peta-caveat.woff2') format('woff2');
		font-weight: 400 700;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Peta Crimson';
		src: url('/fonts/kreatif/peta-crimson-pro.woff2') format('woff2');
		font-weight: 300 700;
		font-style: normal;
		font-display: swap;
	}

	.peta-theme {
		--peta-paper: #f1e8d4;
		--peta-paper-2: #faf4e6;
		--peta-sea: #dcd9c4;
		--peta-ink: #2b3a40;
		--peta-ink-soft: #46555a;
		--peta-teal: #2f6f7e;
		--peta-teal-ink: #275f6c;
		--peta-teal-deep: #183a42;
		--peta-red: #d9583b;
		--peta-red-ink: #a8402a;
		--peta-red-deep: #b5432a;
		--peta-sepia: #5a4a36;
		--peta-leaf: #c9d0b4;
		--peta-display: 'Peta Fell', 'IM Fell English', 'Iowan Old Style', Georgia, serif;
		--peta-hand: 'Peta Caveat', 'Segoe Print', 'Bradley Hand', cursive;
		--peta-text: 'Peta Crimson', 'Crimson Pro', Georgia, serif;
		--peta-ease: cubic-bezier(0.2, 0.7, 0.2, 1);
		position: relative;
		isolation: isolate;
		min-height: 100vh;
		min-height: 100svh;
		overflow-x: clip;
		background: var(--peta-paper);
		color: var(--peta-ink);
		font-family: var(--peta-text);
		font-size: 1.125rem;
		line-height: 1.6;
		-webkit-font-smoothing: antialiased;
	}
	.peta-theme :global(:focus-visible) {
		outline: 2px dashed var(--peta-red-deep);
		outline-offset: 3px;
	}
	.sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* ───────────── COVER: a folded map on the explorer's table ───────────── */
	.cover {
		--pw: min(82vw, 21.5rem, calc((100svh - 17rem) * 0.75));
		--ph: calc(var(--pw) * 4 / 3);
		position: fixed;
		inset: 0;
		z-index: 30;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: clamp(1rem, 2.6svh, 1.6rem);
		padding: 1rem;
		overflow: hidden;
		background:
			radial-gradient(ellipse 70% 60% at 50% 45%, #22505a 0%, transparent 70%),
			radial-gradient(ellipse 120% 90% at 50% 50%, #183a42 0%, #0f272d 100%);
		color: var(--peta-paper);
	}
	.cover::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: 5;
		background: var(--peta-paper);
		opacity: 0;
		pointer-events: none;
		transition: opacity 0.38s ease 1s;
	}
	.cover.is-leaving::after {
		opacity: 1;
	}
	.cover-table {
		position: absolute;
		inset: 0;
		pointer-events: none;
		animation: fade-in 1.4s ease both;
	}
	.graticule {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.graticule path {
		fill: none;
		stroke: #9fc3c2;
		stroke-opacity: 0.12;
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.table-rose {
		position: absolute;
		width: clamp(16rem, 34vw, 30rem);
		aspect-ratio: 1;
		translate: -50% -50%;
		color: #9fc3c2;
		--peta-compass-fill: rgba(159, 195, 194, 0.18);
		--peta-compass-tint: rgba(159, 195, 194, 0.4);
		--peta-compass-accent: #c9785f;
	}
	.table-rose.a {
		left: 14%;
		top: 78%;
		opacity: 0.4;
	}
	.table-rose.b {
		left: 88%;
		top: 14%;
		opacity: 0.22;
	}
	.rhumbs {
		position: absolute;
		left: -250%;
		top: -250%;
		width: 600%;
		height: 600%;
		overflow: visible;
	}
	.rhumbs path {
		stroke: #9fc3c2;
		stroke-opacity: 0.28;
		stroke-width: 1;
		vector-effect: non-scaling-stroke;
	}
	.rhumbs path.major {
		stroke-opacity: 0.5;
	}
	.table-note {
		position: absolute;
		margin: 0;
		font-family: var(--peta-hand);
		font-size: 1.15rem;
		color: #9fc3c2;
		opacity: 0.55;
	}
	.n1 {
		top: 1.2rem;
		left: 1.4rem;
	}
	.n2 {
		right: 1.4rem;
		bottom: 1.2rem;
	}
	.cover-caption {
		position: relative;
		z-index: 1;
		margin: 0;
		max-width: 22rem;
		text-align: center;
		font-family: var(--peta-hand);
		font-size: clamp(1.2rem, 4.4vw, 1.45rem);
		line-height: 1.2;
		color: #e9dcc0;
		animation: rise 0.9s var(--peta-ease) 0.5s backwards;
		transition: opacity 0.25s ease;
	}
	.defs {
		position: absolute;
		width: 0;
		height: 0;
		overflow: hidden;
	}

	.zoom {
		position: relative;
		z-index: 1;
		width: var(--pw);
		height: var(--ph);
		flex: none;
		perspective: 2200px;
		perspective-origin: 50% 40%;
		transition:
			transform 0.42s cubic-bezier(0.55, 0, 0.8, 0.3) 1s,
			opacity 0.36s ease 1.02s;
		animation: packet-drop 1.1s cubic-bezier(0.2, 0.8, 0.25, 1) 0.1s backwards;
	}
	.stage {
		position: absolute;
		inset: 0;
		transform-style: preserve-3d;
		transform: rotate(-2.5deg);
		transition: transform 0.95s cubic-bezier(0.55, 0.05, 0.25, 1);
	}
	.panel {
		position: absolute;
		top: 0;
		left: 0;
		width: var(--pw);
		height: var(--ph);
		transform-style: preserve-3d;
	}
	.face {
		position: absolute;
		inset: 0;
		backface-visibility: hidden;
		-webkit-backface-visibility: hidden;
		background: var(--peta-paper);
	}
	.face svg {
		display: block;
		width: 100%;
		height: 100%;
	}
	.face.front::after {
		content: '';
		position: absolute;
		inset: 0;
		pointer-events: none;
		background: linear-gradient(
			90deg,
			rgba(60, 40, 20, 0.16),
			transparent 9%,
			transparent 88%,
			rgba(255, 255, 255, 0.22)
		);
	}
	.face.back:not(.packet) {
		transform: rotateY(180deg);
		background:
			radial-gradient(ellipse at 70% 30%, rgba(255, 255, 255, 0.35), transparent 60%),
			radial-gradient(circle at 20% 80%, rgba(138, 106, 69, 0.14), transparent 45%), #ebe0c6;
	}
	.panel.top .face.back {
		transform: rotateX(180deg);
	}
	.panel.center .face {
		box-shadow: 0 24px 50px -18px rgba(0, 0, 0, 0.55);
	}
	.panel.left {
		left: calc(var(--pw) * -1);
		transform-origin: 100% 50%;
		transform: translateZ(3px) rotateY(180deg);
		transition: transform 0.56s cubic-bezier(0.45, 0, 0.2, 1);
	}
	.panel.right {
		left: var(--pw);
		transform-origin: 0 50%;
		transform: translateZ(1.5px) rotateY(-180deg);
		transition: transform 0.56s cubic-bezier(0.45, 0, 0.2, 1) 0.22s;
	}
	.panel.top {
		left: calc(var(--pw) * -1);
		top: calc(var(--ph) * -1);
		width: calc(var(--pw) * 3);
		transform-origin: 50% 100%;
		transform: translateZ(-2px) rotateX(180deg);
		visibility: hidden;
		transition:
			transform 0.5s cubic-bezier(0.4, 0, 0.2, 1) 0.6s,
			visibility 0s linear 0.6s;
	}
	.panel.top .face.front::after {
		background: linear-gradient(
			90deg,
			transparent 33.2%,
			rgba(60, 40, 20, 0.12) 33.33%,
			transparent 34.5%,
			transparent 66.2%,
			rgba(60, 40, 20, 0.12) 66.66%,
			transparent 67.8%
		);
	}
	.is-leaving .stage {
		transform: translateY(calc(var(--ph) * 0.5 * var(--fit))) scale(var(--fit));
	}
	.is-leaving .panel.left,
	.is-leaving .panel.right,
	.is-leaving .panel.top {
		transform: none;
		visibility: visible;
	}
	.is-leaving .zoom {
		transform: scale(2.4);
		opacity: 0;
	}
	.is-leaving .cover-caption,
	.is-leaving .cover-foot {
		opacity: 0;
	}

	/* the printed cover of the folded map */
	.packet {
		transform: rotateY(180deg);
		display: flex;
		padding: calc(var(--pw) * 0.04);
		background:
			radial-gradient(ellipse at 30% 20%, rgba(255, 255, 255, 0.5), transparent 60%),
			radial-gradient(circle at 85% 90%, rgba(138, 106, 69, 0.18), transparent 40%),
			var(--peta-paper-2);
		color: var(--peta-ink);
		box-shadow:
			1px 1px 0 #e3d6b8,
			2px 2px 0 #d6c7a5,
			3px 3px 0 #e3d6b8,
			4px 4px 0 #cbbb98,
			0 30px 60px -16px rgba(0, 0, 0, 0.6);
	}
	.packet-frame {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: space-between;
		padding: calc(var(--pw) * 0.045) calc(var(--pw) * 0.05) calc(var(--pw) * 0.04);
		border: 1.5px solid var(--peta-ink);
		outline: 1px solid var(--peta-ink);
		outline-offset: -6px;
		text-align: center;
	}
	.packet-top {
		display: flex;
		justify-content: space-between;
		width: 100%;
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: calc(var(--pw) * 0.036);
		color: var(--peta-ink-soft);
		padding: 0 0.3rem;
	}
	.packet-compass {
		width: calc(var(--pw) * 0.2);
		margin-top: calc(var(--pw) * 0.015);
		animation: spin-in 1.6s cubic-bezier(0.2, 0.8, 0.2, 1) 0.4s both;
	}
	.packet-kicker {
		margin: 0;
		font-family: var(--peta-display);
		font-size: calc(var(--pw) * 0.037);
		letter-spacing: 0.28em;
		text-transform: uppercase;
		color: var(--peta-teal-ink);
	}
	.packet-names {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: 0;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: calc(var(--pw) * 0.15 * var(--names));
		line-height: 0.98;
		overflow-wrap: anywhere;
	}
	.packet-names .amp,
	.names .amp {
		font-family: var(--peta-hand);
		font-size: 0.62em;
		line-height: 1;
		color: var(--peta-red);
	}
	.packet-date {
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: calc(var(--pw) * 0.05);
	}
	.packet-route {
		width: 78%;
		overflow: visible;
	}
	.packet-route > path {
		fill: none;
		stroke: var(--peta-red);
		stroke-width: 2;
		stroke-dasharray: 6 5;
		stroke-linecap: round;
		animation: draw-dash 1.4s ease-out 0.9s both;
	}
	.packet-route .house path {
		fill: var(--peta-paper-2);
		stroke: var(--peta-ink);
		stroke-width: 1.3;
		stroke-linejoin: round;
	}
	.packet-route .house .roof {
		fill: var(--peta-red);
	}
	.packet-scale {
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: calc(var(--pw) * 0.036);
		color: var(--peta-ink-soft);
	}

	.cover-foot {
		position: relative;
		z-index: 1;
		display: grid;
		justify-items: center;
		gap: 0.25rem;
		text-align: center;
		animation: rise 0.9s var(--peta-ease) 0.75s backwards;
		transition: opacity 0.25s ease;
	}
	.to-label {
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 1rem;
		color: #d9ccb0;
	}
	.to-name {
		margin: 0;
		max-width: 22rem;
		font-family: var(--peta-hand);
		font-size: 1.7rem;
		line-height: 1.15;
		color: #fff6e2;
		overflow-wrap: anywhere;
	}
	.open-button {
		display: inline-flex;
		align-items: center;
		gap: 0.6rem;
		margin-top: 0.6rem;
		padding: 0.85rem 1.6rem;
		border: 0;
		border-radius: 999px;
		background: var(--peta-red-deep);
		color: #fff8ec;
		font-family: var(--peta-text);
		font-size: 1.05rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		cursor: pointer;
		box-shadow:
			0 0 0 1px rgba(255, 246, 226, 0.25) inset,
			0 12px 26px -10px rgba(0, 0, 0, 0.6);
		transition:
			transform 0.25s var(--peta-ease),
			background-color 0.25s ease;
	}
	.open-button:hover {
		transform: translateY(-2px);
		background: #c44d32;
	}
	.open-button svg {
		width: 1.3rem;
		height: 1.3rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.cover .open-button:focus-visible {
		outline-color: #fff6e2;
	}

	/* ───────────── CONTENT: the unfolded chart ───────────── */
	.content {
		position: relative;
		padding-inline: clamp(1.4rem, 5vw, 3rem);
		background-color: var(--peta-paper);
		background-image:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .36 0 0 0 0 .27 0 0 0 0 .15 0 0 0 .1 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E"),
			linear-gradient(
				90deg,
				transparent calc(33.33% - 1px),
				rgba(90, 70, 40, 0.09) calc(33.33% - 1px),
				rgba(255, 255, 255, 0.35) calc(33.33% + 1px),
				transparent calc(33.33% + 2px),
				transparent calc(66.66% - 1px),
				rgba(90, 70, 40, 0.09) calc(66.66% - 1px),
				rgba(255, 255, 255, 0.35) calc(66.66% + 1px),
				transparent calc(66.66% + 2px)
			),
			radial-gradient(circle 260px at 12% 18%, rgba(138, 106, 69, 0.1), transparent),
			radial-gradient(circle 320px at 88% 64%, rgba(138, 106, 69, 0.08), transparent),
			repeating-linear-gradient(90deg, transparent 0 179px, rgba(47, 111, 126, 0.05) 179px 180px),
			repeating-linear-gradient(0deg, transparent 0 179px, rgba(47, 111, 126, 0.05) 179px 180px);
		background-size:
			240px 240px,
			100% 100%,
			100% 1600px,
			100% 1600px,
			auto,
			auto;
	}
	.content:focus {
		outline: none;
	}
	/* graduated neatline running down both page edges */
	.content::before,
	.content::after {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		width: 6px;
		border: 1px solid var(--peta-ink);
		background: repeating-linear-gradient(
			180deg,
			var(--peta-ink) 0 48px,
			var(--peta-paper-2) 48px 96px
		);
		opacity: 0.8;
		pointer-events: none;
	}
	.content::before {
		left: 7px;
	}
	.content::after {
		right: 7px;
	}
	.content :global([data-reveal]) {
		transition:
			opacity 0.85s ease,
			transform 1s var(--peta-ease);
	}
	.content :global([data-reveal]:not(.is-in)) {
		opacity: 0;
		transform: translateY(24px);
	}

	/* shared section header */
	.head {
		position: relative;
		max-width: 40rem;
		margin: 0 auto clamp(2.2rem, 6vw, 3.6rem);
		text-align: center;
	}
	.grid-ref {
		display: inline-grid;
		place-items: center;
		min-width: 2.6rem;
		height: 1.6rem;
		margin-bottom: 0.9rem;
		padding-inline: 0.4rem;
		border: 1px solid var(--peta-ink);
		font-family: var(--peta-display);
		font-size: 0.85rem;
		letter-spacing: 0.12em;
	}
	.eyebrow {
		margin: 0;
		font-family: var(--peta-hand);
		font-size: clamp(1.35rem, 3.6vw, 1.7rem);
		line-height: 1.1;
		color: var(--peta-red-ink);
	}
	.head h2,
	.closing h2 {
		margin: 0.15rem 0 0;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: clamp(2.6rem, 9vw, 4.6rem);
		line-height: 1;
		color: var(--peta-ink);
	}
	@media (min-width: 640px) {
		.head h2 {
			display: flex;
			align-items: center;
			justify-content: center;
			gap: 1.4rem;
		}
		.head h2::before,
		.head h2::after {
			content: '';
			flex: 1 1 0;
			max-width: 9rem;
			height: 7px;
			background:
				linear-gradient(var(--peta-ink), var(--peta-ink)) center / 100% 1px no-repeat,
				repeating-linear-gradient(90deg, var(--peta-ink) 0 1px, transparent 1px 12px) center / 100%
					7px no-repeat;
			opacity: 0.45;
		}
	}
	.lead {
		margin: 1.1rem auto 0;
		max-width: 32rem;
		font-size: 1.08rem;
		color: var(--peta-ink-soft);
	}
	.content > section,
	.guestbook {
		position: relative;
		max-width: 76rem;
		margin-inline: auto;
	}
	.guestbook > section {
		position: relative;
	}
	.margin-art {
		display: none;
	}
	.grid-ref {
		position: relative;
	}
	.grid-ref::before {
		content: '';
		position: absolute;
		bottom: calc(100% + 0.5rem);
		left: 50%;
		height: clamp(2rem, 5vw, 3.4rem);
		border-left: 2px dashed var(--peta-red);
		opacity: 0.55;
	}
	.hero-stage {
		display: grid;
		align-content: center;
		min-height: calc(100svh - clamp(2.4rem, 6vw, 3rem));
	}

	/* HERO */
	.hero {
		padding-top: clamp(2.4rem, 6vw, 3rem);
	}
	.content > .hero {
		max-width: none;
		margin-inline: calc(clamp(1.4rem, 5vw, 3rem) * -1);
		padding-inline: clamp(1.4rem, 5vw, 3rem);
	}
	.hero-map {
		position: absolute;
		inset: 0 0 auto;
		height: 100svh;
		overflow: hidden;
		pointer-events: none;
		-webkit-mask-image: linear-gradient(180deg, #000 55%, transparent 88%);
		mask-image: linear-gradient(180deg, #000 55%, transparent 88%);
	}
	.hero-map svg {
		width: 100%;
		height: 100%;
		opacity: 0.4;
		transform-origin: 50% 55%;
		animation: chart-settle 1.8s cubic-bezier(0.2, 0.75, 0.2, 1) both;
	}
	.hero-map::after {
		content: '';
		position: absolute;
		inset: 0;
		background: radial-gradient(
			ellipse 75% 60% at 50% 40%,
			color-mix(in srgb, var(--peta-paper) 70%, transparent),
			transparent 75%
		);
	}
	.hero-grid {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 1.6rem;
		max-width: 76rem;
		margin-inline: auto;
	}
	.cartouche {
		position: relative;
		width: min(100%, 25rem);
		margin-top: 1.1rem;
		padding: 2.3rem 1.6rem 1.6rem;
		text-align: center;
		background:
			radial-gradient(ellipse at 50% 0, rgba(255, 255, 255, 0.7), transparent 70%),
			var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		outline: 1px solid var(--peta-ink);
		outline-offset: -8px;
		box-shadow:
			0 0 0 5px color-mix(in srgb, var(--peta-paper-2) 80%, transparent),
			0 0 0 6px color-mix(in srgb, var(--peta-ink) 30%, transparent),
			0 26px 44px -28px rgba(43, 58, 64, 0.7);
		animation: rise 1s var(--peta-ease) 0.25s both;
	}
	.corner {
		position: absolute;
		width: 2.3rem;
		height: 2.3rem;
		overflow: visible;
	}
	.corner path {
		fill: none;
		stroke: var(--peta-ink);
		stroke-width: 1.4;
	}
	.corner .faint {
		stroke-width: 0.8;
		opacity: 0.6;
	}
	.corner .gem {
		fill: var(--peta-red);
		stroke-width: 1;
	}
	.corner.tl {
		top: 3px;
		left: 3px;
	}
	.corner.tr {
		top: 3px;
		right: 3px;
		transform: scaleX(-1);
	}
	.corner.bl {
		bottom: 3px;
		left: 3px;
		transform: scaleY(-1);
	}
	.corner.br {
		bottom: 3px;
		right: 3px;
		transform: scale(-1);
	}
	.kicker {
		position: absolute;
		top: -1.15rem;
		left: 50%;
		translate: -50% 0;
		margin: 0;
		filter: drop-shadow(0 6px 6px rgba(24, 58, 66, 0.25));
	}
	.kicker span {
		display: block;
		padding: 0.5rem 1.7rem 0.45rem;
		background: var(--peta-teal-ink);
		clip-path: polygon(0 0, 100% 0, calc(100% - 0.75rem) 50%, 100% 100%, 0 100%, 0.75rem 50%);
		font-family: var(--peta-display);
		font-size: 0.78rem;
		letter-spacing: 0.3em;
		white-space: nowrap;
		text-transform: uppercase;
		color: #fff8ec;
	}
	.names {
		display: flex;
		flex-direction: column;
		align-items: center;
		margin: 0.4rem 0 0.5rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: calc(clamp(3.3rem, 15vw, 6.2rem) * var(--names));
		line-height: 0.95;
		overflow-wrap: anywhere;
	}
	.hero-date {
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 1.2rem;
	}
	.hero-sub {
		margin: 0.4rem 0 0;
		font-family: var(--peta-hand);
		font-size: 1.3rem;
		color: var(--peta-red-ink);
	}
	.hero-inset {
		position: relative;
		width: min(86%, 24rem);
		margin: 0;
		padding: 7px;
		background: var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		rotate: 2deg;
		box-shadow: 0 24px 40px -22px rgba(43, 58, 64, 0.7);
		animation: inset-settle 1.2s var(--peta-ease) 0.45s both;
	}
	.hero-inset img,
	.inset-fallback {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border: 1px solid var(--peta-ink);
		filter: sepia(0.18) saturate(0.92);
	}
	.inset-fallback {
		position: relative;
		display: grid;
		place-items: center;
		background: var(--peta-sea);
	}
	.inset-fallback :global(.compass) {
		position: absolute;
		width: 70%;
		opacity: 0.2;
	}
	.inset-fallback span {
		position: relative;
		font-family: var(--peta-display);
		font-size: 3.4rem;
	}
	.hero-inset figcaption {
		display: flex;
		align-items: baseline;
		gap: 0.5rem;
		padding: 0.45rem 0.2rem 0.1rem;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 0.95rem;
		color: var(--peta-ink-soft);
	}
	.hero-inset figcaption span {
		font-style: normal;
		letter-spacing: 0.14em;
		text-transform: uppercase;
		font-size: 0.75rem;
		color: var(--peta-red-ink);
	}
	.hero-compass {
		position: absolute;
		width: 4.8rem;
		right: -1rem;
		bottom: -2.2rem;
		--peta-compass-fill: var(--peta-paper-2);
		animation: spin-in 1.8s cubic-bezier(0.2, 0.8, 0.2, 1) 0.6s both;
	}
	.hero-scroll {
		position: relative;
		display: grid;
		justify-items: center;
		gap: 0.2rem;
		margin: 1.6rem 0 0;
		font-family: var(--peta-hand);
		font-size: 1.2rem;
		color: var(--peta-ink-soft);
		animation: fade-in 1s ease 1.2s both;
	}
	.hero-scroll > :first-child {
		padding: 0 0.6rem;
		background: color-mix(in srgb, var(--peta-paper) 85%, transparent);
	}
	.hero-scroll svg {
		width: 0.9rem;
		height: 1.8rem;
		fill: none;
		stroke: var(--peta-red);
		stroke-width: 2;
		stroke-dasharray: 4 4;
		animation: nudge 2s ease-in-out infinite;
	}

	/* quote as a strait of sea */
	.strait {
		position: relative;
		max-width: 60rem;
		margin: clamp(3rem, 8vw, 5rem) auto 0;
		padding: clamp(2.2rem, 6vw, 3.6rem) clamp(1.4rem, 6vw, 4rem);
		background:
			url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='60'%3E%3Cpath d='M10 20q5-5 10 0t10 0t10 0M70 48q5-5 10 0t10 0t10 0' fill='none' stroke='%23a9cfd0' stroke-opacity='.35' stroke-width='1.4' stroke-linecap='round'/%3E%3C/svg%3E"),
			var(--peta-teal);
		color: var(--peta-paper-2);
		border-radius: 46% 54% 42% 58% / 14% 18% 12% 16%;
		box-shadow:
			0 0 0 6px var(--peta-paper),
			0 0 0 7px color-mix(in srgb, var(--peta-teal) 45%, transparent),
			0 0 0 13px var(--peta-paper),
			0 0 0 14px color-mix(in srgb, var(--peta-teal) 25%, transparent);
	}
	.strait-label {
		display: block;
		margin-bottom: 0.8rem;
		text-align: center;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 0.85rem;
		letter-spacing: 0.4em;
		text-transform: uppercase;
		color: #cfe3e0;
	}
	.strait blockquote {
		margin: 0;
		text-align: center;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: clamp(1.12rem, 2.6vw, 1.45rem);
		line-height: 1.6;
	}

	/* COUPLE */
	.couple,
	.events,
	.gallery,
	.rsvp,
	.wishes,
	.gifts {
		padding-block: clamp(4.5rem, 10vw, 8rem) 0;
	}
	.couple-grid {
		display: grid;
		justify-items: center;
		gap: 0.6rem;
	}
	.explorer {
		display: grid;
		justify-items: center;
		max-width: 22rem;
		text-align: center;
	}
	.loupe {
		position: relative;
		width: clamp(12rem, 56vw, 15.5rem);
		aspect-ratio: 1;
		margin-bottom: 1.2rem;
	}
	.loupe img,
	.loupe .initial {
		position: absolute;
		inset: 9%;
		width: 82%;
		height: 82%;
		border-radius: 50%;
		object-fit: cover;
		filter: sepia(0.2) saturate(0.9);
	}
	.loupe .initial {
		display: grid;
		place-items: center;
		background: var(--peta-sea);
		font-family: var(--peta-display);
		font-size: 4.4rem;
		color: var(--peta-teal-ink);
	}
	.loupe-ring {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.loupe-ring circle,
	.loupe-ring path {
		fill: none;
		stroke: var(--peta-ink);
		stroke-width: 1.4;
	}
	.loupe-ring .thin {
		stroke-width: 0.7;
	}
	.loupe-tag {
		position: absolute;
		top: -0.4rem;
		left: 50%;
		display: grid;
		place-items: center;
		width: 2.3rem;
		height: 2.3rem;
		translate: -50% 0;
		border-radius: 50%;
		background: var(--peta-red-deep);
		border: 2px solid var(--peta-paper-2);
		font-family: var(--peta-display);
		font-size: 1.15rem;
		color: #fff8ec;
	}
	.explorer-tag {
		margin: 0;
		font-family: var(--peta-hand);
		font-size: 1.35rem;
		line-height: 1;
		color: var(--peta-red-ink);
	}
	.role {
		margin: 0.4rem 0 0;
		font-family: var(--peta-display);
		font-size: 0.8rem;
		letter-spacing: 0.3em;
		text-transform: uppercase;
		color: var(--peta-teal-ink);
	}
	.explorer h3 {
		margin: 0.2rem 0 0.4rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: clamp(2.3rem, 8vw, 3.2rem);
		line-height: 1.02;
		overflow-wrap: anywhere;
	}
	.parents {
		margin: 0;
		color: var(--peta-ink-soft);
		line-height: 1.5;
	}
	.couple-link {
		position: relative;
		display: grid;
		place-items: center;
		width: 7rem;
		height: 9rem;
	}
	.couple-link svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.couple-link path {
		fill: none;
		stroke: var(--peta-red);
		stroke-width: 2.4;
		stroke-dasharray: 8 7;
		stroke-linecap: round;
	}
	.couple-link span {
		position: relative;
		display: grid;
		place-items: center;
		width: 3rem;
		height: 3rem;
		border-radius: 50%;
		background: var(--peta-paper);
		font-family: var(--peta-hand);
		font-size: 2.2rem;
		color: var(--peta-red);
	}

	/* EVENTS */
	.eta {
		max-width: 40rem;
		margin: 0 auto clamp(2.6rem, 6vw, 4rem);
		text-align: center;
	}
	.eta-title {
		margin: 0 0 1rem;
		font-family: var(--peta-display);
		font-size: 0.85rem;
		letter-spacing: 0.32em;
		text-transform: uppercase;
		color: var(--peta-teal-ink);
	}
	.milestones {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: clamp(0.5rem, 2.4vw, 1.2rem);
		align-items: end;
		padding-bottom: 0.7rem;
		background: linear-gradient(var(--peta-ink-soft), var(--peta-ink-soft)) bottom / 100% 1.5px
			no-repeat;
	}
	.milestone {
		position: relative;
		display: grid;
		justify-items: center;
		padding: 0 0 0.7rem;
		background: var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		border-radius: 46% 46% 4px 4px / 34% 34% 4px 4px;
		overflow: hidden;
		box-shadow: 4px 6px 0 -1px rgba(43, 58, 64, 0.12);
	}
	.milestone .cap {
		width: 100%;
		padding: 0.75rem 0 0.35rem;
		background: var(--peta-red-deep);
		border-bottom: 1.5px solid var(--peta-ink);
		font-family: var(--peta-text);
		font-weight: 700;
		font-size: clamp(0.68rem, 2.6vw, 0.85rem);
		letter-spacing: 0.14em;
		text-transform: uppercase;
		color: #fff8ec;
	}
	.milestone strong {
		margin-top: 0.4rem;
		font-family: var(--peta-text);
		font-weight: 500;
		font-size: clamp(1.9rem, 8vw, 3.2rem);
		line-height: 1;
		font-variant-numeric: tabular-nums lining-nums;
	}
	.eta-note {
		margin: 0.9rem 0 0;
		font-family: var(--peta-hand);
		font-size: 1.3rem;
		color: var(--peta-ink-soft);
	}
	.dest-layout {
		display: grid;
		gap: 1.6rem;
	}
	.dest-list {
		display: grid;
		gap: 1.6rem;
	}
	.dest {
		position: relative;
		padding: 2rem 1.4rem 1.6rem;
		background: var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		outline: 1px solid color-mix(in srgb, var(--peta-ink) 40%, transparent);
		outline-offset: -7px;
	}
	.dest-mark {
		position: absolute;
		top: -1.5rem;
		left: 1.2rem;
		display: grid;
		place-items: center;
		width: 2.4rem;
		height: 3.15rem;
	}
	.dest-mark svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		overflow: visible;
	}
	.dest-mark path {
		fill: var(--peta-red-deep);
		stroke: var(--peta-ink);
		stroke-width: 1.4;
	}
	.dest-mark b {
		position: relative;
		margin-top: -0.8rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: 1.15rem;
		color: #fff8ec;
	}
	.dest-kicker {
		margin: 0;
		font-family: var(--peta-hand);
		font-size: 1.3rem;
		line-height: 1;
		color: var(--peta-red-ink);
	}
	.dest h3 {
		margin: 0.2rem 0 0.9rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: clamp(2rem, 7vw, 2.6rem);
		line-height: 1;
	}
	.dest-date {
		display: flex;
		align-items: center;
		gap: 0.9rem;
		margin: 0;
		padding: 0.7rem 0;
		border-block: 1px solid color-mix(in srgb, var(--peta-ink) 35%, transparent);
	}
	.dest-date .day {
		font-family: var(--peta-display);
		font-size: 3.4rem;
		line-height: 0.9;
		color: var(--peta-teal-ink);
	}
	.dest-date .rest {
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 1.1rem;
		line-height: 1.25;
	}
	.dest-fulldate {
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 1.15rem;
	}
	.dest-time {
		margin: 0.7rem 0 0;
		font-weight: 600;
		letter-spacing: 0.02em;
	}
	.dest-address {
		margin: 0.3rem 0 0;
		color: var(--peta-ink-soft);
	}
	.route-link,
	.btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 1.1rem;
		padding: 0.7rem 1.25rem;
		border: 1.5px solid var(--peta-ink);
		border-radius: 999px;
		background: var(--peta-teal-ink);
		color: #fff8ec;
		font-family: var(--peta-text);
		font-size: 1rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		text-decoration: none;
		cursor: pointer;
		transition:
			transform 0.2s var(--peta-ease),
			background-color 0.2s ease;
	}
	.route-link:hover,
	.btn:hover:not(:disabled) {
		transform: translateY(-2px);
		background: var(--peta-teal-deep);
	}
	.route-link svg,
	.btn svg {
		width: 1.15rem;
		height: 1.15rem;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
	}
	.btn.ghost {
		background: transparent;
		color: var(--peta-ink);
	}
	.btn.ghost:hover:not(:disabled) {
		background: var(--peta-paper);
	}
	.btn:disabled {
		opacity: 0.6;
		cursor: progress;
	}
	.legend {
		align-self: start;
		padding: 1.3rem 1.4rem 1.2rem;
		border: 1.5px solid var(--peta-ink);
		background: color-mix(in srgb, var(--peta-paper-2) 70%, transparent);
	}
	.legend-title {
		margin: 0 0 0.7rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--peta-ink);
		font-family: var(--peta-display);
		font-size: 0.9rem;
		letter-spacing: 0.34em;
		text-transform: uppercase;
	}
	.legend ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
		gap: 0.5rem 1rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: 0.7rem;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 1.02rem;
	}
	.legend svg {
		width: 2.5rem;
		height: 1.5rem;
		flex: none;
		overflow: visible;
	}
	.lg-route {
		fill: none;
		stroke: var(--peta-red);
		stroke-width: 3;
		stroke-dasharray: 7 5;
	}
	.lg-pin {
		fill: var(--peta-red-deep);
		stroke: var(--peta-ink);
		stroke-width: 1.3;
	}
	.lg-wall {
		fill: var(--peta-paper-2);
		stroke: var(--peta-ink);
		stroke-width: 1.4;
	}
	.lg-roof {
		fill: var(--peta-red);
		stroke: var(--peta-ink);
		stroke-width: 1.4;
		stroke-linejoin: round;
	}
	.lg-mount {
		fill: none;
		stroke: var(--peta-ink);
		stroke-width: 1.6;
		stroke-linejoin: round;
	}
	.legend-scale {
		display: flex;
		width: 12rem;
		height: 0.5rem;
		margin-top: 1rem;
		border: 1px solid var(--peta-ink);
	}
	.legend-scale span {
		flex: 1;
	}
	.legend-scale span:nth-child(odd) {
		background: var(--peta-ink);
	}
	.legend-note {
		margin: 0.35rem 0 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 0.95rem;
		color: var(--peta-ink-soft);
	}

	/* GALLERY: picture postcards */
	.postcards {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 1.6rem 0.9rem;
		max-width: 68rem;
		margin-inline: auto;
	}
	.postcard {
		display: grid;
		padding: 0.45rem 0.45rem 0.3rem;
		border: 0;
		background: #fffaf0;
		color: var(--peta-ink);
		text-align: left;
		cursor: zoom-in;
		box-shadow:
			0 1px 0 rgba(43, 58, 64, 0.12),
			0 16px 28px -18px rgba(43, 58, 64, 0.65);
		rotate: -2deg;
		transition:
			rotate 0.35s var(--peta-ease),
			translate 0.35s var(--peta-ease),
			opacity 0.85s ease,
			transform 1s var(--peta-ease);
	}
	.postcard:nth-child(even) {
		rotate: 2.2deg;
		translate: 0 1.2rem;
	}
	.postcard:nth-child(3n) {
		rotate: -0.8deg;
	}
	.postcard:hover,
	.postcard:focus-visible {
		rotate: 0deg;
		translate: 0 -4px;
	}
	.pc-photo {
		position: relative;
		display: block;
		overflow: hidden;
	}
	.pc-photo img {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 4;
		object-fit: cover;
		filter: sepia(0.16) saturate(0.95);
		transition: scale 0.6s var(--peta-ease);
	}
	.postcard:hover .pc-photo img {
		scale: 1.04;
	}
	.pc-print {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 1.6rem 0.5rem 0.5rem;
		background: linear-gradient(transparent, rgba(24, 58, 66, 0.78));
		font-family: var(--peta-display);
		font-style: italic;
		font-size: clamp(0.85rem, 2.8vw, 1.05rem);
		color: #fff8ec;
		text-align: center;
	}
	.pc-foot {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: baseline;
		gap: 0.4rem;
		padding: 0.35rem 0.15rem 0.1rem;
	}
	.pc-no {
		white-space: nowrap;
		font-family: var(--peta-display);
		font-size: 0.8rem;
		letter-spacing: 0.12em;
	}
	.pc-hand {
		font-family: var(--peta-hand);
		font-size: 1.1rem;
		color: var(--peta-red-ink);
		white-space: nowrap;
	}

	/* RSVP: explorer's log book */
	.logbook {
		position: relative;
		max-width: 40rem;
		margin-inline: auto;
		padding: 1.8rem 1.3rem 1.8rem 2.2rem;
		background:
			linear-gradient(
				90deg,
				transparent 1.3rem,
				rgba(217, 88, 59, 0.5) 1.3rem 1.4rem,
				transparent 1.4rem
			),
			repeating-linear-gradient(
				180deg,
				transparent 0 2.1rem,
				rgba(47, 111, 126, 0.16) 2.1rem 2.17rem
			),
			var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		box-shadow: 0 24px 40px -28px rgba(43, 58, 64, 0.7);
	}
	.logbook form {
		display: grid;
		gap: 1.3rem;
	}
	.field {
		display: grid;
		gap: 0.35rem;
	}
	.field-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
	}
	.field label,
	.choices legend {
		font-family: var(--peta-display);
		font-size: 0.85rem;
		letter-spacing: 0.22em;
		text-transform: uppercase;
		color: var(--peta-teal-ink);
	}
	.count {
		font-size: 0.9rem;
		color: var(--peta-ink-soft);
	}
	.field input,
	.field textarea {
		width: 100%;
		box-sizing: border-box;
		padding: 0.7rem 0.85rem;
		border: 1.5px solid var(--peta-ink);
		border-radius: 2px;
		background: #fffdf7;
		color: var(--peta-ink);
		font: inherit;
		font-size: 1.08rem;
	}
	.field input[readonly] {
		background: transparent;
		border-style: dashed;
		font-family: var(--peta-hand);
		font-size: 1.5rem;
		padding-block: 0.35rem;
	}
	.field textarea {
		resize: vertical;
		min-height: 7rem;
	}
	.field input:focus-visible,
	.field textarea:focus-visible {
		outline-offset: 2px;
	}
	.choices {
		display: grid;
		gap: 0.7rem;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.choices legend {
		margin-bottom: 0.6rem;
		padding: 0;
	}
	.choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 0.8rem;
		padding: 0.75rem 1rem;
		border: 1.5px solid var(--peta-ink);
		background: #fffdf7;
		font-size: 1.1rem;
		cursor: pointer;
		transition:
			background-color 0.25s ease,
			color 0.25s ease;
	}
	.choice input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.choice svg {
		width: 1.9rem;
		height: 1.9rem;
		flex: none;
	}
	.choice svg path:first-child,
	.choice svg circle {
		fill: var(--peta-paper);
		stroke: var(--peta-ink);
		stroke-width: 1.5;
	}
	.choice .tick {
		fill: none;
		stroke: var(--peta-ink);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
		stroke-dasharray: 20;
		stroke-dashoffset: 20;
		transition: stroke-dashoffset 0.4s ease;
	}
	.choice.chosen {
		background: var(--peta-teal-ink);
		color: #fff8ec;
	}
	.choice.chosen svg path:first-child,
	.choice.chosen svg circle {
		fill: var(--peta-red-deep);
		stroke: #fff8ec;
	}
	.choice.chosen .tick {
		stroke: #fff8ec;
		stroke-dashoffset: 0;
	}
	.choice:has(input:focus-visible) {
		outline: 2px dashed var(--peta-red-deep);
		outline-offset: 3px;
	}
	.logbook .btn {
		justify-self: start;
		margin-top: 0;
		background: var(--peta-red-deep);
		padding-inline: 1.8rem;
	}
	.logbook .btn:hover:not(:disabled) {
		background: #9a3923;
	}
	.state {
		margin: 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 1.1rem;
		color: var(--peta-ink-soft);
	}
	.msg {
		margin: 0;
		padding: 0.6rem 0.8rem;
		border-left: 3px solid;
	}
	.msg.error {
		border-color: var(--peta-red-deep);
		color: #8f3421;
	}
	.msg.ok {
		border-color: var(--peta-teal);
		color: var(--peta-teal-ink);
	}

	/* WISHES */
	.wish-list {
		display: grid;
		align-content: start;
		gap: 1rem;
		max-width: 46rem;
		max-height: 30rem;
		margin-inline: auto;
		padding: 1.2rem;
		overflow-y: auto;
		overscroll-behavior: contain;
		border: 1.5px solid var(--peta-ink);
		background: color-mix(in srgb, var(--peta-sea) 60%, transparent);
		scrollbar-color: var(--peta-teal) transparent;
	}
	.wish {
		position: relative;
		padding: 0.95rem 1.1rem 1rem 2.6rem;
		background: var(--peta-paper-2);
		border: 1px solid color-mix(in srgb, var(--peta-ink) 50%, transparent);
		box-shadow: 0 8px 16px -14px rgba(43, 58, 64, 0.6);
	}
	.wish:nth-child(odd) {
		rotate: -0.4deg;
	}
	.wish:nth-child(even) {
		rotate: 0.4deg;
	}
	.wish-pin {
		position: absolute;
		top: 1.05rem;
		left: 0.95rem;
		width: 0.95rem;
		height: 0.95rem;
		border-radius: 50% 50% 50% 0;
		rotate: -45deg;
		background: var(--peta-ink-soft);
		border: 1px solid var(--peta-ink);
	}
	.wish-pin.yes {
		background: var(--peta-red);
	}
	.wish-pin.no {
		background: var(--peta-teal);
	}
	.wish-head {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		justify-content: space-between;
		gap: 0.1rem 0.8rem;
	}
	.wish h3 {
		margin: 0;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: 1.3rem;
		line-height: 1.2;
	}
	.wish-status {
		font-family: var(--peta-hand);
		font-size: 1.1rem;
		color: var(--peta-red-ink);
	}
	.wish p {
		margin: 0.3rem 0 0;
		color: var(--peta-ink-soft);
		overflow-wrap: anywhere;
	}

	/* GIFTS */
	.gift-list {
		display: grid;
		gap: 1.4rem;
		max-width: 52rem;
		margin-inline: auto;
	}
	.gift {
		position: relative;
		padding: 1.5rem 1.4rem 1.4rem;
		text-align: center;
		background:
			radial-gradient(circle at 100% 0, rgba(47, 111, 126, 0.12), transparent 40%),
			var(--peta-paper-2);
		border: 1.5px solid var(--peta-ink);
		outline: 1px dashed color-mix(in srgb, var(--peta-ink) 45%, transparent);
		outline-offset: -8px;
	}
	.gift-no {
		margin: 0;
		font-family: var(--peta-hand);
		font-size: 1.2rem;
		color: var(--peta-red-ink);
	}
	.gift h3 {
		margin: 0.1rem 0 0.5rem;
		font-family: var(--peta-display);
		font-weight: 400;
		font-size: 1.8rem;
	}
	.gift-number {
		margin: 0;
		font-family: var(--peta-text);
		font-weight: 500;
		font-size: clamp(1.5rem, 6.4vw, 2rem);
		letter-spacing: 0.12em;
		font-variant-numeric: tabular-nums lining-nums;
		overflow-wrap: anywhere;
		color: var(--peta-teal-ink);
	}
	.gift-owner {
		margin: 0.2rem 0 0;
		font-style: italic;
		color: var(--peta-ink-soft);
	}
	.copy-status {
		min-height: 1.6em;
		margin: 1rem 0 0;
		text-align: center;
		font-family: var(--peta-hand);
		font-size: 1.25rem;
		color: var(--peta-teal-ink);
	}

	/* CLOSING */
	.closing {
		position: relative;
		max-width: 76rem;
		margin: clamp(4.5rem, 10vw, 8rem) auto 0;
		padding: 0 0 clamp(3rem, 8vw, 5rem);
		text-align: center;
	}
	.closing-terrain {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 0.5rem;
		max-width: 40rem;
		margin: 0 auto 0.5rem;
		opacity: 0.75;
	}
	.closing-compass {
		width: clamp(7rem, 26vw, 10rem);
		margin: 0.5rem auto 1rem;
	}
	.closing-text {
		max-width: 34rem;
		margin: 1.1rem auto 0;
		color: var(--peta-ink-soft);
	}
	.closing-names {
		margin: 1.4rem 0 0;
		font-family: var(--peta-display);
		font-size: clamp(2rem, 7vw, 3rem);
		line-height: 1.1;
		overflow-wrap: anywhere;
	}
	.closing-date {
		margin: 0.3rem 0 0;
		font-family: var(--peta-hand);
		font-size: 1.35rem;
		color: var(--peta-red-ink);
	}
	.colophon {
		margin: clamp(3rem, 8vw, 4.5rem) auto 0;
		max-width: 46rem;
	}
	.colophon-bar {
		display: block;
		height: 7px;
		border: 1px solid var(--peta-ink);
		background: repeating-linear-gradient(
			90deg,
			var(--peta-ink) 0 48px,
			var(--peta-paper-2) 48px 96px
		);
		opacity: 0.8;
	}
	.colophon p {
		margin: 0.7rem 0 0;
		font-family: var(--peta-display);
		font-style: italic;
		font-size: 0.92rem;
		letter-spacing: 0.04em;
		color: var(--peta-ink-soft);
	}

	/* LIGHTBOX */
	.lightbox {
		width: min(94vw, 56rem);
		max-width: none;
		max-height: 94svh;
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		color: var(--peta-ink);
		overflow: visible;
	}
	.lightbox::backdrop {
		background: rgba(15, 39, 45, 0.86);
	}
	.lb-card {
		display: grid;
		gap: 0.7rem;
		padding: 0.7rem 0.7rem 0.9rem;
		background: #fffaf0;
		box-shadow: 0 30px 70px -20px rgba(0, 0, 0, 0.7);
	}
	.lb-bar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 1rem;
	}
	.lb-count {
		margin: 0;
		font-family: var(--peta-hand);
		font-size: 1.3rem;
		color: var(--peta-red-ink);
	}
	.lb-card img {
		display: block;
		width: 100%;
		max-height: calc(94svh - 9rem);
		object-fit: contain;
		background: var(--peta-teal-deep);
	}
	.lb-close,
	.lb-nav button {
		padding: 0.5rem 1rem;
		border: 1.5px solid var(--peta-ink);
		border-radius: 999px;
		background: transparent;
		color: var(--peta-ink);
		font: inherit;
		font-size: 1rem;
		font-weight: 600;
		cursor: pointer;
	}
	.lb-close:hover,
	.lb-nav button:hover {
		background: var(--peta-paper);
	}
	.lb-nav {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}

	/* MUSIC: a compass whose needle spins while playing */
	.music {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 20;
		display: grid;
		place-items: center;
		width: 3.2rem;
		height: 3.2rem;
		padding: 0;
		border: 1.5px solid var(--peta-ink);
		border-radius: 50%;
		background: var(--peta-paper-2);
		cursor: pointer;
		box-shadow: 0 10px 22px -10px rgba(43, 58, 64, 0.7);
	}
	.music svg {
		width: 2.4rem;
		height: 2.4rem;
	}
	.music circle {
		fill: none;
		stroke: var(--peta-ink);
		stroke-width: 1.4;
		stroke-dasharray: 2 3;
	}
	.music path {
		fill: var(--peta-ink);
	}
	.music .n {
		fill: var(--peta-red);
	}
	.music .needle {
		transform-origin: 0 0;
	}
	.music.playing .needle {
		animation: needle-spin 3.2s linear infinite;
	}

	/* ───────────── keyframes ───────────── */
	@keyframes fade-in {
		from {
			opacity: 0;
		}
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(18px);
		}
	}
	@keyframes packet-drop {
		from {
			opacity: 0;
			transform: translateY(-36px) rotate(5deg) scale(1.06);
		}
		60% {
			opacity: 1;
		}
	}
	@keyframes spin-in {
		from {
			opacity: 0;
			transform: rotate(-160deg) scale(0.7);
		}
	}
	@keyframes draw-dash {
		from {
			clip-path: inset(0 100% 0 0);
		}
		to {
			clip-path: inset(0 0 0 0);
		}
	}
	@keyframes chart-settle {
		from {
			transform: scale(1.35);
			opacity: 0;
		}
	}
	@keyframes inset-settle {
		from {
			opacity: 0;
			transform: translateY(30px) rotate(-6deg);
		}
	}
	@keyframes nudge {
		50% {
			transform: translateY(5px);
		}
	}
	@keyframes needle-spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* ───────────── tablet ───────────── */
	@media (min-width: 640px) {
		.cover {
			--pw: min(24rem, calc((100svh - 16rem) * 0.75));
		}
		.postcards {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			gap: 2rem 1.4rem;
		}
		.postcard:nth-child(even) {
			translate: 0 1.6rem;
		}
		.choices {
			grid-template-columns: 1fr 1fr;
		}
		.choices legend {
			grid-column: 1 / -1;
		}
		.gift-list {
			grid-template-columns: repeat(auto-fit, minmax(17rem, 1fr));
		}
		.logbook {
			padding: 2.4rem 2.2rem 2.2rem 3.2rem;
		}
		.logbook {
			background:
				linear-gradient(
					90deg,
					transparent 2rem,
					rgba(217, 88, 59, 0.5) 2rem 2.1rem,
					transparent 2.1rem
				),
				repeating-linear-gradient(
					180deg,
					transparent 0 2.1rem,
					rgba(47, 111, 126, 0.16) 2.1rem 2.17rem
				),
				var(--peta-paper-2);
		}
		.content::before {
			left: 12px;
			width: 8px;
		}
		.content::after {
			right: 12px;
			width: 8px;
		}
		.hero-compass {
			width: 6rem;
			right: -2rem;
		}
	}

	@media (min-width: 768px) {
		.couple-grid {
			grid-template-columns: 1fr auto 1fr;
			align-items: start;
			max-width: 64rem;
			margin-inline: auto;
		}
		.couple-link {
			align-self: start;
			width: 9rem;
			height: 7rem;
			margin-top: 5rem;
		}
		.couple-link svg {
			display: none;
		}
		.couple-link::before {
			content: '';
			position: absolute;
			left: -3rem;
			right: -3rem;
			top: 1.2rem;
			height: 3.2rem;
			border-top: 2.4px dashed var(--peta-red);
			border-radius: 50% 50% 0 0 / 100% 100% 0 0;
		}
		.dest-list {
			grid-template-columns: 1fr 1fr;
		}
	}

	/* ───────────── desktop ───────────── */
	@media (min-width: 1000px) {
		.hero-stage {
			min-height: calc(100svh - 3rem);
			padding-bottom: 1.5rem;
		}
		.hero-grid {
			grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
			align-items: center;
			gap: clamp(2rem, 5vw, 5rem);
			padding-inline: 3rem;
		}
		.cartouche {
			justify-self: end;
			width: min(100%, 31rem);
			padding: 2.4rem 2.4rem 2rem;
		}
		.names {
			font-size: calc(clamp(4.5rem, 7vw, 7rem) * var(--names));
		}
		.hero-inset {
			justify-self: start;
			width: min(100%, 36rem);
		}
		.hero-compass {
			width: 8rem;
			left: -3.2rem;
			right: auto;
			bottom: -3.2rem;
		}
		.hero-scroll {
			margin-top: 3.5rem;
		}
		.loupe {
			width: 17.5rem;
		}
		.explorer {
			max-width: 26rem;
		}
		.dest-layout {
			grid-template-columns: minmax(0, 1fr) 17rem;
			align-items: start;
			max-width: 70rem;
			margin-inline: auto;
		}
		.legend ul {
			grid-template-columns: 1fr;
		}
		.postcards {
			grid-template-columns: repeat(4, minmax(0, 1fr));
		}
		.gallery .postcards:has(.postcard:nth-child(3):last-child) {
			grid-template-columns: repeat(3, minmax(0, 1fr));
			max-width: 54rem;
		}
		.couple-link {
			width: 12rem;
		}
	}

	@media (min-width: 1180px) {
		.margin-art {
			position: absolute;
			top: 46%;
			display: block;
			width: clamp(11rem, 15vw, 15rem);
			opacity: 0.55;
			pointer-events: none;
		}
		.margin-art.l {
			left: 0;
		}
		.margin-art.r {
			right: 0;
		}
		.guestbook {
			display: grid;
			grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr);
			gap: 3.5rem;
			align-items: start;
		}
		.guestbook > section {
			display: grid;
			grid-row: span 2;
			grid-template-rows: subgrid;
			row-gap: 0;
		}
		.guestbook .head {
			align-self: start;
		}
		.guestbook .logbook,
		.guestbook .wish-list {
			align-self: start;
			width: 100%;
			box-sizing: border-box;
		}
		.wish-list {
			max-height: 37rem;
		}
	}

	@media (min-width: 1600px) {
		.peta-theme {
			font-size: 1.2rem;
		}
		.cartouche {
			width: min(100%, 36rem);
		}
		.names {
			font-size: calc(7.8rem * var(--names));
		}
		.hero-inset {
			width: min(100%, 44rem);
		}
		.content > section,
		.guestbook,
		.hero-grid,
		.closing {
			max-width: 86rem;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.cover *,
		.cover::after,
		.content *,
		.content :global(*) {
			animation: none !important;
			transition: none !important;
		}
		.content :global([data-reveal]:not(.is-in)) {
			opacity: 1;
			transform: none;
		}
	}
</style>
