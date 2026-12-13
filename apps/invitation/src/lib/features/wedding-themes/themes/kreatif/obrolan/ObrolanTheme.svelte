<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import Icon from './ObrolanIcon.svelte';
	import ObrolanMap from './ObrolanMap.svelte';

	let { wedding }: WeddingThemeProps = $props();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);
	onMount(() => kit.mount());
	onMount(() => rsvp.mount());

	const uid = $props.id();
	/** Length of the "notification expands into the chat" exit animation. */
	const OPEN_MS = 1150;
	/** Time one message spends "typing" before it pops in. */
	const TYPE_MS = 460;

	let noteEl = $state<HTMLElement>();
	let morphClip = $state('');
	let typist = $state('');
	let dockHidden = $state(false);

	/** The lock-screen clock shows the hour of the celebration. */
	const clock = $derived.by(() => {
		const match = kit.eventDate.time.match(/^(\d{1,2})[.:](\d{2})/);
		return match ? `${match[1].padStart(2, '0')}.${match[2]}` : kit.initials.replace(' & ', '·');
	});
	/** Long names get smaller display type so they never overflow cards. */
	const nameSize = $derived.by(() => {
		const longest = Math.max(
			...`${kit.groom} ${kit.bride}`.split(/\s+/).map((word) => word.length)
		);
		if (longest > 12 || kit.couple.length > 34) return 'xl';
		if (longest > 9 || kit.couple.length > 24) return 'l';
		return undefined;
	});
	const recipientName = $derived(kit.recipient || 'Anda');
	const guestName = $derived(rsvp.guest?.name || kit.recipient || 'Anda');
	const galleryTiles = $derived(wedding.gallery.slice(0, 5));
	const galleryMore = $derived(Math.max(0, wedding.gallery.length - galleryTiles.length));

	// When both mempelai share one couple photo, crop each avatar towards one face.
	const sharedPhoto = $derived(
		!!wedding.groom_photo_url && wedding.groom_photo_url === wedding.bride_photo_url
	);
	// Face centres inside a square, top-anchored crop of a portrait couple photo (groom left, bride right).
	const crop = {
		groom: { fx: 0.43, fy: 0.45 },
		bride: { fx: 0.64, fy: 0.6 }
	};

	const nav = [
		{ id: 'couple', label: 'Mempelai', icon: 'users' },
		{ id: 'events', label: 'Waktu & Tempat', icon: 'calendar' },
		{ id: 'story', label: 'Kisah Kami', icon: 'book' },
		{ id: 'gallery', label: 'Galeri', icon: 'image' },
		{ id: 'rsvp', label: 'Konfirmasi Kehadiran', icon: 'mail' },
		{ id: 'wishes', label: 'Ucapan & Doa', icon: 'chat' },
		{ id: 'gift', label: 'Tanda Kasih', icon: 'gift' }
	] as const;
	const navItems = $derived(
		nav.filter(
			(item) =>
				(item.id !== 'story' || wedding.stories.length > 0) &&
				(item.id !== 'gallery' || wedding.gallery.length > 0) &&
				(item.id !== 'gift' || kit.showGifts)
		)
	);

	/** Fake but plausible chat timestamps. */
	function stamp(index: number) {
		const minutes = 19 * 60 + 8 + index * 3;
		return `${pad(Math.floor(minutes / 60) % 24)}.${pad(minutes % 60)}`;
	}

	const wishTones = ['#5b5bd6', '#e0663f', '#1f8a70', '#b2479a', '#2f6fb3', '#a8641c'];
	function tone(name: string) {
		let hash = 0;
		for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
		return wishTones[hash % wishTones.length];
	}

	const waveform = Array.from({ length: 30 }, (_, index) =>
		Math.round(28 + 62 * Math.abs(Math.sin(index * 1.7) * Math.cos(index * 0.45)))
	);

	function openInvitation() {
		if (kit.opening || kit.opened) return;
		const rect = noteEl?.getBoundingClientRect();
		if (rect) {
			const right = window.innerWidth - rect.right;
			const bottom = window.innerHeight - rect.bottom;
			morphClip = `inset(${rect.top}px ${right}px ${bottom}px ${rect.left}px round 26px)`;
		}
		void kit.open({ delay: OPEN_MS });
	}

	/**
	 * Messages arrive one by one: whenever kit.reveal marks a `[data-msg]` as visible, it is queued behind
	 * the previous one (typing indicator first, then the bubble). Fast scrolling never waits long.
	 */
	const sequence: Attachment<HTMLElement> = (root) => {
		if (kit.reducedMotion) return;
		let queueEnd = 0;
		const timers: number[] = [];
		const later = (fn: () => void, ms: number) => {
			timers.push(window.setTimeout(fn, ms));
		};
		const observer = new MutationObserver((records) => {
			const now = performance.now();
			for (const record of records) {
				const target = record.target as HTMLElement;
				if (!target.hasAttribute('data-msg') || target.dataset.queued) continue;
				if (!target.classList.contains('is-in')) continue;
				target.dataset.queued = '1';
				const delay = Math.min(Math.max(0, queueEnd - now), 900);
				target.style.setProperty('--ob-delay', `${Math.round(delay)}ms`);
				queueEnd = now + delay + TYPE_MS + 110;
				const from = target.dataset.from;
				if (from) {
					later(() => (typist = from), delay);
					later(() => {
						if (typist === from) typist = '';
					}, delay + TYPE_MS);
				}
			}
		});
		observer.observe(root, { attributes: true, attributeFilter: ['class'], subtree: true });
		return () => {
			observer.disconnect();
			timers.forEach((id) => window.clearTimeout(id));
		};
	};

	/** Dock button: bring the guest to the RSVP message field (or the personal-link notice). */
	function goToReply() {
		const target =
			document.getElementById(`${uid}-message`) ??
			document.getElementById(`${uid}-reply-target`) ??
			document.getElementById(`${uid}-s-rsvp`);
		if (!target) return;
		target.scrollIntoView({ behavior: kit.reducedMotion ? 'auto' : 'smooth', block: 'center' });
		target.focus({ preventScroll: true });
	}

	/** Hide the floating "write a reply" dock while the RSVP section is on screen. */
	const watchDock: Attachment<HTMLElement> = (section) => {
		if (!('IntersectionObserver' in window)) return;
		const observer = new IntersectionObserver(([entry]) => {
			dockHidden = entry.isIntersecting;
		});
		observer.observe(section);
		return () => observer.disconnect();
	};
</script>

{#snippet avatar(key: 'groom' | 'bride')}
	{@const person = key === 'groom' ? kit.people[0] : kit.people[1]}
	<span class="ob-ava ob-ava--{key}" aria-hidden="true">
		{#if person.photo}
			<img
				class:ob-crop={sharedPhoto}
				src={person.photo}
				alt=""
				width="96"
				height="96"
				loading="lazy"
				decoding="async"
				style:--fx={crop[key].fx}
				style:--fy={crop[key].fy}
			/>
		{:else}
			{person.name.charAt(0)}
		{/if}
	</span>
{/snippet}

{#snippet typing()}
	<span class="ob-typing" aria-hidden="true"><i></i><i></i><i></i></span>
{/snippet}

{#snippet topic(
	icon: 'users' | 'calendar' | 'book' | 'image' | 'mail' | 'chat' | 'gift' | 'heart',
	id: string,
	title: string,
	note: string
)}
	<div class="ob-topic" data-reveal>
		<span class="ob-topic__icon"><Icon name={icon} size={18} /></span>
		<div class="ob-topic__text">
			<span class="ob-topic__note" aria-hidden="true">{note}</span>
			<h2 {id}>{title}</h2>
		</div>
	</div>
{/snippet}

{#snippet meta(index: number, read = false)}
	<span class="ob-meta">
		<span>{stamp(index)}</span>
		{#if read}<span class="ob-meta__read"><Icon name="checks" size={15} /></span>{/if}
	</span>
{/snippet}

<main class="obrolan-theme" data-names={nameSize}>
	{#if kit.coverVisible}
		<section
			class="ob-lock"
			class:is-leaving={kit.opening}
			aria-label="Sampul undangan"
			style:--ob-clip={morphClip || undefined}
		>
			<div class="ob-lock__wall" aria-hidden="true">
				<span class="ob-blob ob-blob--a"></span>
				<span class="ob-blob ob-blob--b"></span>
				<span class="ob-blob ob-blob--c"></span>
				<span class="ob-blob ob-blob--d"></span>
				<span class="ob-lock__grain"></span>
			</div>

			<div class="ob-lock__status" aria-hidden="true">
				<span class="ob-lock__carrier">obrolan</span>
				<span class="ob-lock__icons">
					<Icon name="signal" size={15} />
					<Icon name="wifi" size={16} />
					<Icon name="battery" size={22} />
				</span>
			</div>

			<div class="ob-lock__time">
				<span class="ob-lock__padlock" aria-hidden="true"><Icon name="lock" size={22} /></span>
				<p class="ob-lock__date">{kit.eventDate.date}</p>
				<p class="ob-lock__clock">
					<span class="ob-sr">Pukul</span>
					{#each clock.split('') as char, index (index)}
						<span class="ob-lock__digit" style:--i={index} aria-hidden="true">{char}</span>
					{/each}
					<span class="ob-sr">{clock}</span>
				</p>
			</div>

			<div class="ob-lock__notes">
				<div class="ob-stackwrap">
					<span class="ob-ghost ob-ghost--1" aria-hidden="true"></span>
					<span class="ob-ghost ob-ghost--2" aria-hidden="true"></span>
					<div class="ob-note" bind:this={noteEl}>
						<div class="ob-note__app">
							<span class="ob-appicon" aria-hidden="true"><Icon name="chat" size={14} /></span>
							<span class="ob-note__appname">Obrolan</span>
							<span class="ob-note__ago">sekarang</span>
						</div>
						<div class="ob-note__body">
							<span class="ob-note__avatars" aria-hidden="true">
								{@render avatar('groom')}
								{@render avatar('bride')}
							</span>
							<div class="ob-note__text">
								<h1 class="ob-note__title">
									<span class="ob-note__from">Pesan baru dari</span>
									<span class="ob-note__names"
										>{kit.groom} <span class="ob-amp">&amp;</span> {kit.bride}</span
									>
								</h1>
								<p class="ob-note__msg">
									Kami mengundang Anda ke hari pernikahan kami, {kit.eventDate.date}.
								</p>
							</div>
						</div>
						{#if wedding.cover_url}
							<div class="ob-note__media">
								<img src={wedding.cover_url} alt={kit.couple} width="640" height="400" />
								<span class="ob-note__count" aria-hidden="true"
									><Icon name="image" size={14} /> 1 foto</span
								>
							</div>
						{/if}
						<div class="ob-note__to">
							<span>Kepada Yth. Bapak/Ibu/Saudara/i</span>
							{#if kit.recipient}<strong class="ob-note__recipient">{kit.recipient}</strong>{/if}
						</div>
					</div>
				</div>
				<div class="ob-mini" aria-hidden="true">
					<span class="ob-mini__icon"><Icon name="calendar" size={16} /></span>
					<span class="ob-mini__text">
						<strong>Pengingat · Hari bahagia</strong>
						<span>{kit.eventDate.date} · {kit.eventDate.time}</span>
					</span>
				</div>
			</div>

			<div class="ob-lock__foot">
				<p class="ob-lock__hint" aria-hidden="true">Ketuk untuk membaca pesan</p>
				<button class="ob-lock__open" type="button" onclick={openInvitation} disabled={kit.opening}>
					<span class="ob-lock__openicon"><Icon name="unlock" size={18} /></span>
					<span>Buka Undangan</span>
					<Icon name="chevron-up" size={18} />
				</button>
				<span class="ob-lock__home" aria-hidden="true"></span>
			</div>

			<div class="ob-morph" aria-hidden="true">
				<div class="ob-morph__inner">
					<span class="ob-morph__avatars">
						{@render avatar('groom')}
						{@render avatar('bride')}
					</span>
					<span class="ob-morph__title">{kit.couple}</span>
					<span class="ob-morph__sub">membuka obrolan<i></i><i></i><i></i></span>
				</div>
			</div>
		</section>
	{/if}

	{#if kit.opened}
		<div class="ob-app" tabindex="-1" {@attach kit.reveal} {@attach sequence}>
			<aside class="ob-info" aria-label="Info grup">
				<div class="ob-info__card">
					<div class="ob-info__photo">
						{#if wedding.cover_url}
							<img src={wedding.cover_url} alt="" width="720" height="540" decoding="async" />
						{:else}
							<span class="ob-info__initials" aria-hidden="true">{kit.initials}</span>
						{/if}
						<span class="ob-info__online"><i></i> online</span>
					</div>
					<p class="ob-info__name">
						{kit.groom} <span class="ob-amp">&amp;</span>
						{kit.bride}
					</p>
					<p class="ob-info__meta">Grup undangan · 3 anggota</p>
					<ul class="ob-info__facts">
						<li><Icon name="calendar" size={18} /><span>{kit.eventDate.date}</span></li>
						<li><Icon name="clock" size={18} /><span>{kit.eventDate.time}</span></li>
						{#if wedding.address}<li>
								<Icon name="pin" size={18} /><span>{wedding.address}</span>
							</li>{/if}
					</ul>
					<ul class="ob-info__members">
						<li>
							{@render avatar('groom')}<span><strong>{kit.groom}</strong> Mempelai Pria</span>
						</li>
						<li>
							{@render avatar('bride')}<span><strong>{kit.bride}</strong> Mempelai Wanita</span>
						</li>
						<li>
							<span class="ob-ava ob-ava--guest" aria-hidden="true">{recipientName.charAt(0)}</span
							><span><strong>{recipientName}</strong> Tamu kehormatan</span>
						</li>
					</ul>
				</div>
				<nav class="ob-info__nav" aria-label="Lompat ke bagian">
					<p class="ob-info__navtitle">Topik obrolan</p>
					{#each navItems as item (item.id)}
						<a href="#{uid}-s-{item.id}"
							><span class="ob-info__navicon"><Icon name={item.icon} size={17} /></span
							>{item.label}<Icon name="chevron-right" size={16} /></a
						>
					{/each}
				</nav>
			</aside>

			<div class="ob-panel">
				<header class="ob-head">
					<span class="ob-head__back" aria-hidden="true"
						><Icon name="chevron-left" size={22} /></span
					>
					<span class="ob-head__ava" aria-hidden="true">
						{@render avatar('groom')}
						{@render avatar('bride')}
					</span>
					<div class="ob-head__text">
						<p class="ob-head__title">{kit.couple}</p>
						<p class="ob-head__sub" class:is-typing={!!typist}>
							{#if typist}
								<span class="ob-head__dots" aria-hidden="true"><i></i><i></i><i></i></span>
								{typist} sedang mengetik
							{:else}
								{kit.groom}, {kit.bride}, dan {recipientName}
							{/if}
						</p>
					</div>
					{#if kit.targetDate && !kit.countdown.isElapsed}
						<span class="ob-head__pill" aria-hidden="true">H-{kit.countdown.days}</span>
					{/if}
					{#if wedding.music_url}
						<button
							class="ob-head__music"
							class:is-playing={kit.playing}
							type="button"
							onclick={kit.toggleMusic}
							aria-pressed={kit.playing}
							aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
						>
							<Icon name={kit.playing ? 'pause' : 'play'} size={16} />
							<span class="ob-head__eq" aria-hidden="true"><i></i><i></i><i></i></span>
						</button>
					{/if}
				</header>

				<div class="ob-thread">
					<!-- Pembuka -->
					<section class="ob-sec ob-sec--hero" aria-label="Pembuka">
						<p class="ob-sys" data-reveal>
							<Icon name="users" size={15} />{kit.groom} membuat grup “{kit.couple}”
						</p>
						<p class="ob-sys" data-reveal>
							<Icon name="sparkle" size={15} />{recipientName} ditambahkan oleh {kit.bride}
						</p>
						<p class="ob-day" data-reveal><span>Hari ini</span></p>

						<div class="ob-row ob-row--groom" data-msg data-reveal data-from={kit.groom}>
							{@render avatar('groom')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.groom}</span>
									<p>
										Selamat datang, Bapak/Ibu/Saudara/i. Terima kasih telah membuka pesan dari kami.
									</p>
									{@render meta(0)}
								</div>
							</div>
						</div>
						<div
							class="ob-row ob-row--bride ob-row--wide"
							data-msg
							data-reveal
							data-from={kit.bride}
						>
							{@render avatar('bride')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-hero ob-pop">
									<div class="ob-hero__media">
										{#if wedding.cover_url}
											<img
												src={wedding.cover_url}
												alt={kit.couple}
												width="1200"
												height="800"
												decoding="async"
											/>
										{:else}
											<span class="ob-hero__fallback" aria-hidden="true">{kit.initials}</span>
										{/if}
										<span class="ob-hero__shade" aria-hidden="true"></span>
										<div class="ob-hero__caption">
											<span class="ob-hero__eyebrow">The Wedding of</span>
											<h2 class="ob-hero__names">
												<span>{kit.groom}</span>
												<span class="ob-amp">&amp;</span>
												<span>{kit.bride}</span>
											</h2>
											<p class="ob-hero__date">{kit.eventDate.date}</p>
										</div>
									</div>
									<div class="ob-hero__foot">
										<span>Undangan pernikahan</span>
										{@render meta(1)}
									</div>
									<span class="ob-react" aria-hidden="true"
										><Icon name="heart" size={13} /><Icon name="heart" size={13} /> 2</span
									>
								</div>
							</div>
						</div>
						<div
							class="ob-row ob-row--bride ob-row--cont"
							data-msg
							data-reveal
							data-from={kit.bride}
						>
							{@render avatar('bride')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.bride}</span>
									<p>
										Dengan penuh rasa syukur, kami ingin berbagi kabar bahagia sekaligus mengundang
										Anda ke hari pernikahan kami.
									</p>
									{@render meta(2)}
								</div>
							</div>
						</div>

						{#if wedding.quote}
							<div class="ob-row ob-row--groom" data-msg data-reveal data-from={kit.groom}>
								{@render avatar('groom')}
								<div class="ob-stack">
									{@render typing()}
									<div class="ob-bubble ob-bubble--quote ob-pop">
										<span class="ob-fwd"><Icon name="forward" size={14} /> Diteruskan</span>
										<blockquote>{wedding.quote}</blockquote>
										{@render meta(3)}
									</div>
								</div>
							</div>
						{/if}

						{#if wedding.music_url}
							<div class="ob-row ob-row--bride" data-msg data-reveal data-from={kit.bride}>
								{@render avatar('bride')}
								<div class="ob-stack">
									{@render typing()}
									<div class="ob-bubble ob-voice ob-pop" class:is-playing={kit.playing}>
										<button
											class="ob-voice__btn"
											type="button"
											onclick={kit.toggleMusic}
											aria-pressed={kit.playing}
											aria-label={kit.playing ? 'Jeda pesan suara' : 'Putar pesan suara'}
										>
											<Icon name={kit.playing ? 'pause' : 'play'} size={18} />
										</button>
										<span class="ob-voice__wave" aria-hidden="true">
											{#each waveform as height, index (index)}
												<i style:--h="{height}%" style:--i={index}></i>
											{/each}
										</span>
										<span class="ob-voice__label">
											{wedding.music_title || 'Lagu untuk hari bahagia kami'}
										</span>
										{@render meta(4)}
									</div>
								</div>
							</div>
						{/if}
					</section>

					<!-- Mempelai -->
					<section class="ob-sec" id="{uid}-s-couple" aria-labelledby="{uid}-couple">
						{@render topic('users', `${uid}-couple`, 'Mempelai', 'Topik baru')}
						<div class="ob-row ob-row--groom" data-msg data-reveal data-from={kit.groom}>
							{@render avatar('groom')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.groom}</span>
									<p>Izinkan kami memperkenalkan diri terlebih dahulu.</p>
									{@render meta(5)}
								</div>
							</div>
						</div>
						<div class="ob-pair">
							{#each kit.people as person, index (person.key)}
								<article
									class="ob-row ob-row--{person.key} ob-row--wide"
									aria-label={person.role}
									data-msg
									data-reveal
									data-from={person.name}
								>
									{@render avatar(person.key)}
									<div class="ob-stack">
										{@render typing()}
										<div class="ob-contact ob-pop">
											<div class="ob-contact__photo">
												{#if person.photo}<img
														class:ob-crop-soft={sharedPhoto}
														style:--fx={crop[person.key].fx}
														style:--fy={crop[person.key].fy}
														src={person.photo}
														alt={person.name}
														loading="lazy"
														decoding="async"
														width="480"
														height="640"
													/>{:else}<span class="ob-contact__initial">{person.name.charAt(0)}</span
													>{/if}
											</div>
											<div class="ob-contact__body">
												<p class="ob-contact__role">{person.role}</p>
												<h3>{person.name}</h3>
												{#if person.parents}<p class="ob-contact__parents">
														{person.relationship}<br />{person.parents}
													</p>{/if}
											</div>
											<div class="ob-contact__foot">
												<span><Icon name="users" size={15} /> Kontak dibagikan</span>
												{@render meta(6 + index)}
											</div>
										</div>
									</div>
								</article>
							{/each}
						</div>
					</section>

					<!-- Waktu & Tempat -->
					<section class="ob-sec" id="{uid}-s-events" aria-labelledby="{uid}-events">
						{@render topic('calendar', `${uid}-events`, 'Waktu & Tempat', 'Simpan tanggal')}
						<div class="ob-row ob-row--bride" data-msg data-reveal data-from={kit.bride}>
							{@render avatar('bride')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.bride}</span>
									<p>
										Catat tanggalnya, ya. Kami sangat berharap Bapak/Ibu/Saudara/i berkenan hadir.
									</p>
									{@render meta(8)}
								</div>
							</div>
						</div>
						{#if kit.targetDate}
							<div
								class="ob-row ob-row--bride ob-row--cont ob-row--sticker"
								data-msg
								data-reveal
								data-from={kit.bride}
							>
								{@render avatar('bride')}
								<div class="ob-stack">
									{@render typing()}
									<div
										class="ob-sticker ob-pop"
										role="timer"
										aria-label="Hitung mundur hari bahagia"
									>
										<p class="ob-sticker__hand">
											{kit.countdown.isElapsed ? 'Hari bahagia telah tiba!' : 'menuju hari H!'}
										</p>
										<div class="ob-sticker__grid">
											{#each kit.countdownItems as item (item.label)}
												<div class="ob-sticker__cell">
													{#key item.value}<strong>{pad(item.value)}</strong>{/key}
													<span>{item.label}</span>
												</div>
											{/each}
										</div>
										<span class="ob-sticker__heart" aria-hidden="true"
											><Icon name="heart" size={26} /></span
										>
									</div>
								</div>
							</div>
						{/if}
						<div class="ob-row ob-row--groom" data-msg data-reveal data-from={kit.groom}>
							{@render avatar('groom')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.groom}</span>
									<p>Berikut lokasi acaranya. Ketuk peta untuk petunjuk arah.</p>
									{@render meta(9)}
								</div>
							</div>
						</div>
						<div class="ob-pair">
							{#each kit.events as event, index (event.key)}
								<article
									class="ob-row ob-row--groom ob-row--cont ob-row--wide"
									aria-labelledby="{uid}-ev-{event.key}"
									data-msg
									data-reveal
									data-from={kit.groom}
								>
									{@render avatar('groom')}
									<div class="ob-stack">
										{@render typing()}
										<div class="ob-loc ob-pop">
											<div class="ob-loc__map">
												<ObrolanMap variant={index} label={event.label} />
												<span class="ob-loc__live"><i></i> Lokasi dibagikan</span>
											</div>
											<div class="ob-loc__body">
												<h3 id="{uid}-ev-{event.key}">{event.label}</h3>
												{#if event.calendar}
													<p class="ob-loc__date">
														<span class="ob-loc__day">{event.calendar.day}</span>
														<span class="ob-loc__month"
															>{event.calendar.weekday}<br />{event.calendar.monthYear}</span
														>
													</p>
												{:else}
													<p class="ob-loc__line">
														<Icon name="calendar" size={17} /><span>{event.date.date}</span>
													</p>
												{/if}
												<p class="ob-loc__line">
													<Icon name="clock" size={17} /><span>{event.date.time}</span>
												</p>
												{#if event.address}
													<p class="ob-loc__line">
														<Icon name="pin" size={17} /><span>{event.address}</span>
													</p>
												{/if}
											</div>
											{#if event.maps}
												<a
													class="ob-loc__cta"
													href={event.maps}
													target="_blank"
													rel="noopener noreferrer"
													>Buka Google Maps <Icon name="arrow-up-right" size={17} /></a
												>
											{/if}
										</div>
									</div>
								</article>
							{/each}
						</div>
					</section>

					<!-- Kisah Kami -->
					{#if wedding.stories.length}
						<section class="ob-sec" id="{uid}-s-story" aria-labelledby="{uid}-story">
							{@render topic('book', `${uid}-story`, 'Kisah Kami', 'Cerita lama')}
							<ol class="ob-story">
								{#each wedding.stories as story, index (story.id)}
									{@const who = index % 2 ? 'bride' : 'groom'}
									<li>
										{#if story.date}<p class="ob-day" data-reveal>
												<span>{formatStoryDate(story.date)}</span>
											</p>{/if}
										<div
											class="ob-row ob-row--{who}"
											data-msg
											data-reveal
											data-from={who === 'groom' ? kit.groom : kit.bride}
										>
											{@render avatar(who)}
											<div class="ob-stack">
												{@render typing()}
												<div
													class="ob-bubble ob-bubble--story ob-pop"
													class:has-media={!!story.image_url}
												>
													{#if story.image_url}<img
															class="ob-bubble__img"
															src={story.image_url}
															alt=""
															loading="lazy"
															decoding="async"
															width="640"
															height="480"
														/>{/if}
													<div class="ob-bubble__pad">
														<span class="ob-name">{who === 'groom' ? kit.groom : kit.bride}</span>
														<h3>{story.title}</h3>
														<p>{story.content}</p>
														{@render meta(10 + index)}
													</div>
													{#if index % 2 === 0}
														<span class="ob-react" aria-hidden="true"
															><Icon name="heart" size={13} /> 1</span
														>
													{/if}
												</div>
											</div>
										</div>
									</li>
								{/each}
							</ol>
						</section>
					{/if}

					<!-- Galeri -->
					{#if wedding.gallery.length}
						<section class="ob-sec" id="{uid}-s-gallery" aria-labelledby="{uid}-gallery">
							{@render topic('image', `${uid}-gallery`, 'Galeri', 'Album bersama')}
							<div class="ob-row ob-row--bride" data-msg data-reveal data-from={kit.bride}>
								{@render avatar('bride')}
								<div class="ob-stack">
									{@render typing()}
									<div class="ob-bubble ob-pop">
										<span class="ob-name">{kit.bride}</span>
										<p>Beberapa momen yang ingin kami bagikan bersama Anda.</p>
										{@render meta(14)}
									</div>
								</div>
							</div>
							<div
								class="ob-row ob-row--bride ob-row--cont ob-row--wide"
								data-msg
								data-reveal
								data-from={kit.bride}
							>
								{@render avatar('bride')}
								<div class="ob-stack">
									{@render typing()}
									<div class="ob-album ob-pop">
										<div class="ob-album__grid" data-count={galleryTiles.length}>
											{#each galleryTiles as photo, index (index)}
												<button
													type="button"
													class="ob-album__tile"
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
													{#if index === galleryTiles.length - 1 && galleryMore}
														<span class="ob-album__more" aria-hidden="true">+{galleryMore}</span>
													{/if}
												</button>
											{/each}
										</div>
										<div class="ob-album__foot">
											<span
												><Icon name="image" size={15} /> Album · {wedding.gallery.length} foto</span
											>
											{@render meta(15)}
										</div>
									</div>
								</div>
							</div>
						</section>
					{/if}

					<!-- Konfirmasi Kehadiran -->
					<section
						class="ob-sec"
						id="{uid}-s-rsvp"
						aria-labelledby="{uid}-rsvp"
						{@attach watchDock}
					>
						{@render topic('mail', `${uid}-rsvp`, 'Konfirmasi Kehadiran', 'Giliran Anda')}
						<div class="ob-row ob-row--groom" data-msg data-reveal data-from={kit.groom}>
							{@render avatar('groom')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.groom}</span>
									<p>Mohon kabari kami, ya. Apakah Bapak/Ibu/Saudara/i berkenan hadir?</p>
									{@render meta(16)}
								</div>
							</div>
						</div>
						<div class="ob-reply" data-reveal>
							{#if rsvp.loading}
								<p class="ob-sys" role="status">Memuat data tamu...</p>
							{:else if !rsvp.token}
								<p class="ob-locked" id="{uid}-reply-target" tabindex="-1">
									<Icon name="lock" size={18} />
									<span>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</span>
								</p>
							{:else if !rsvp.guest}
								<div class="ob-locked ob-locked--error">
									<p role="alert">{rsvp.errorMessage}</p>
									<button class="ob-ghostbtn" type="button" onclick={rsvp.loadGuest}
										>Coba lagi</button
									>
								</div>
							{:else}
								{#if rsvp.guest.rsvp_status !== 'pending'}
									<div class="ob-mine">
										<p class="ob-mine__status">{attendanceLabel(rsvp.guest.rsvp_status)}</p>
										{#if rsvp.guest.message}<p class="ob-mine__text">{rsvp.guest.message}</p>{/if}
										<span class="ob-meta ob-meta--mine"
											>Balasan Anda <Icon name="checks" size={15} /></span
										>
									</div>
								{/if}
								<form class="ob-composer" onsubmit={rsvp.submit}>
									<div class="ob-composer__as">
										<span class="ob-ava ob-ava--guest" aria-hidden="true"
											>{guestName.charAt(0)}</span
										>
										<div class="ob-composer__who">
											<label for="{uid}-guest-name">Nama tamu</label>
											<input id="{uid}-guest-name" value={rsvp.guest.name} readonly />
										</div>
									</div>
									<fieldset class="ob-quick" disabled={rsvp.sending}>
										<legend>Konfirmasi kehadiran</legend>
										<div class="ob-quick__chips">
											<label class="ob-chip" class:chosen={rsvp.attendance === 'attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="attending"
													bind:group={rsvp.attendance}
													required
												/><span class="ob-chip__dot" aria-hidden="true"></span>Ya, saya hadir</label
											>
											<label class="ob-chip" class:chosen={rsvp.attendance === 'not_attending'}
												><input
													type="radio"
													name="{uid}-attendance"
													value="not_attending"
													bind:group={rsvp.attendance}
													required
												/><span class="ob-chip__dot" aria-hidden="true"></span>Maaf, tidak bisa
												hadir</label
											>
										</div>
									</fieldset>
									<div class="ob-composer__field">
										<div class="ob-composer__labels">
											<label for="{uid}-message">Ucapan &amp; Doa</label>
											<span class="ob-composer__count">{rsvp.message.length}/1000</span>
										</div>
										<div class="ob-composer__box">
											<textarea
												id="{uid}-message"
												rows="3"
												maxlength="1000"
												placeholder="Tulis ucapan dan doa untuk {kit.couple}…"
												bind:value={rsvp.message}
												disabled={rsvp.sending}></textarea>
											<button class="ob-send" type="submit" disabled={rsvp.sending}>
												<span>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</span>
												<span class="ob-send__icon"><Icon name="send" size={18} /></span>
											</button>
										</div>
									</div>
									{#if rsvp.errorMessage}<p class="ob-alert" role="alert">
											{rsvp.errorMessage}
										</p>{/if}
									{#if rsvp.feedback}<p class="ob-sent" role="status">
											<Icon name="checks" size={16} />{rsvp.feedback}
										</p>{/if}
								</form>
							{/if}
						</div>
					</section>

					<!-- Ucapan & Doa -->
					<section class="ob-sec" id="{uid}-s-wishes" aria-labelledby="{uid}-wishes">
						{@render topic('chat', `${uid}-wishes`, 'Ucapan & Doa', 'Utas grup')}
						<div class="ob-wishes" data-reveal>
							<div class="ob-wishes__head" aria-hidden="true">
								<span class="ob-wishes__stack">
									{#each rsvp.messages.slice(0, 3) as wish, index (index)}
										<span style:--tone={tone(wish.name)}>{wish.name.charAt(0)}</span>
									{/each}
								</span>
								<span>{rsvp.messages.length} balasan dalam utas</span>
							</div>
							<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
							<div
								class="ob-wishes__list"
								tabindex="0"
								role="region"
								aria-label="Daftar ucapan dan doa"
								{@attach rsvp.wishes}
							>
								{#each rsvp.messages as wish, index (index)}
									<article class="ob-wish" style:--tone={tone(wish.name)}>
										<span class="ob-wish__ava" aria-hidden="true">{wish.name.charAt(0)}</span>
										<div class="ob-wish__bubble">
											<div class="ob-wish__head">
												<h3>{wish.name}</h3>
												<span class="ob-wish__status ob-wish__status--{wish.rsvp_status}"
													>{attendanceLabel(wish.rsvp_status)}</span
												>
											</div>
											<p>{wish.message}</p>
										</div>
									</article>
								{/each}
								{#if rsvp.messagesLoading}<p class="ob-sys" role="status">Memuat ucapan...</p>{/if}
								{#if rsvp.messagesError}<p class="ob-alert" role="alert">{rsvp.messagesError}</p>
									<button class="ob-ghostbtn" type="button" onclick={rsvp.retryMessages}
										>Coba lagi</button
									>
								{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="ob-sys">
										Belum ada ucapan.
									</p>{/if}
							</div>
						</div>
					</section>

					<!-- Tanda Kasih -->
					{#if kit.showGifts}
						<section class="ob-sec" id="{uid}-s-gift" aria-labelledby="{uid}-gift">
							{@render topic('gift', `${uid}-gift`, 'Tanda Kasih', 'Amplop digital')}
							<div class="ob-row ob-row--bride" data-msg data-reveal data-from={kit.bride}>
								{@render avatar('bride')}
								<div class="ob-stack">
									{@render typing()}
									<div class="ob-bubble ob-pop">
										<span class="ob-name">{kit.bride}</span>
										<p>
											Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih,
											dapat melalui:
										</p>
										{@render meta(18)}
									</div>
								</div>
							</div>
							<div class="ob-pair">
								{#each kit.gifts as gift, index (index)}
									<article
										class="ob-row ob-row--bride ob-row--cont ob-row--wide"
										data-msg
										data-reveal
										data-from={kit.bride}
									>
										{@render avatar('bride')}
										<div class="ob-stack">
											{@render typing()}
											<div class="ob-pay ob-pop" class:ob-pay--alt={index % 2 === 1}>
												<div class="ob-pay__top">
													<span class="ob-pay__chip" aria-hidden="true"></span>
													<span class="ob-pay__kind"
														><Icon name="gift" size={15} /> Tanda kasih</span
													>
												</div>
												<h3>{gift.provider || gift.name}</h3>
												<p class="ob-pay__num">{gift.number}</p>
												<p class="ob-pay__owner">{gift.owner || gift.name}</p>
												<button
													class="ob-pay__copy"
													type="button"
													onclick={() => kit.copyAccount(gift.number)}
													><Icon name="copy" size={16} /> Salin nomor rekening</button
												>
											</div>
										</div>
									</article>
								{/each}
							</div>
							<p class="ob-toast" role="status">{kit.copyFeedback}</p>
						</section>
					{/if}

					<!-- Terima Kasih -->
					<footer class="ob-sec ob-end" aria-labelledby="{uid}-closing">
						{@render topic('heart', `${uid}-closing`, 'Terima Kasih', 'Pesan terakhir')}
						<div class="ob-row ob-row--groom" data-msg data-reveal data-from={kit.groom}>
							{@render avatar('groom')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-bubble ob-pop">
									<span class="ob-name">{kit.groom}</span>
									<p>
										Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i
										berkenan hadir dan memberikan doa restu.
									</p>
									{@render meta(20)}
								</div>
							</div>
						</div>
						<div
							class="ob-row ob-row--bride ob-row--sticker"
							data-msg
							data-reveal
							data-from={kit.bride}
						>
							{@render avatar('bride')}
							<div class="ob-stack">
								{@render typing()}
								<div class="ob-farewell ob-pop" aria-hidden="true">
									<svg viewBox="0 0 220 150" class="ob-farewell__art">
										<path
											d="M28 18h104a22 22 0 0 1 22 22v40a22 22 0 0 1-22 22H70l-26 20 4-20H28A22 22 0 0 1 6 80V40a22 22 0 0 1 22-22Z"
											fill="#5b5bd6"
											stroke="#fff"
											stroke-width="6"
											stroke-linejoin="round"
										/>
										<path
											d="M100 44h92a22 22 0 0 1 22 22v36a22 22 0 0 1-22 22h-12l4 20-26-20h-58a22 22 0 0 1-22-22V66a22 22 0 0 1 22-22Z"
											fill="#ff8a65"
											stroke="#fff"
											stroke-width="6"
											stroke-linejoin="round"
										/>
										<path
											d="M146 104s-17-10-17-22a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 12-17 22-17 22Z"
											fill="#fff"
										/>
									</svg>
									<span class="ob-farewell__text">sampai jumpa!</span>
								</div>
							</div>
						</div>
						<div class="ob-signoff" data-reveal>
							<p class="ob-signoff__eyebrow">Dengan cinta,</p>
							<p class="ob-signoff__names">
								<span>{kit.groom}</span> <span class="ob-amp">&amp;</span> <span>{kit.bride}</span>
							</p>
							<p class="ob-signoff__date">{kit.eventDate.date}</p>
						</div>
						<p class="ob-sys ob-sys--end" data-reveal>
							<Icon name="lock" size={14} /> Obrolan ini dijaga dengan doa dan kasih sayang.
						</p>
					</footer>
				</div>

				<div class="ob-dock" class:is-hidden={dockHidden} inert={dockHidden}>
					<button
						class="ob-dock__btn"
						type="button"
						aria-label="Tulis ucapan & konfirmasi kehadiran"
						onclick={goToReply}
					>
						<span class="ob-dock__field" aria-hidden="true">Tulis balasan untuk {kit.couple}…</span>
						<span class="ob-dock__send" aria-hidden="true"><Icon name="send" size={18} /></span>
					</button>
				</div>
			</div>

			<aside class="ob-shared" aria-label="Disematkan dan media bersama">
				<div class="ob-shared__card">
					<p class="ob-shared__title"><Icon name="pin" size={16} /> Pesan tersemat</p>
					<ul class="ob-shared__pins">
						{#each kit.events as event (event.key)}
							<li>
								<span class="ob-shared__day">{event.calendar?.day ?? '—'}</span>
								<span class="ob-shared__what">
									<strong>{event.label}</strong>
									<span>{event.date.time}</span>
								</span>
							</li>
						{/each}
					</ul>
					<a class="ob-shared__link" href="#{uid}-s-events"
						>Lihat detail acara <Icon name="chevron-right" size={16} /></a
					>
				</div>
				{#if wedding.gallery.length}
					<div class="ob-shared__card">
						<p class="ob-shared__title">
							<Icon name="image" size={16} /> Media
							<span class="ob-shared__count">{wedding.gallery.length}</span>
						</p>
						<div class="ob-shared__media">
							{#each wedding.gallery.slice(0, 6) as photo, index (index)}
								<button
									type="button"
									aria-label={'Buka media ' + (index + 1)}
									onclick={(event) => kit.showPhoto(index, event.currentTarget)}
								>
									<img
										src={photo.url}
										alt=""
										width="160"
										height="160"
										loading="lazy"
										decoding="async"
									/>
								</button>
							{/each}
						</div>
					</div>
				{/if}
				<div class="ob-shared__card ob-shared__card--accent">
					<p class="ob-shared__hand">psst…</p>
					<p class="ob-shared__copy">
						Balasan Anda sangat berarti. Mohon konfirmasi kehadiran sebelum hari bahagia, ya.
					</p>
					<button class="ob-shared__cta" type="button" onclick={goToReply}
						><Icon name="send" size={16} /> Balas sekarang</button
					>
				</div>
			</aside>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="ob-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="ob-lightbox__bar">
				<span class="ob-lightbox__who">
					{@render avatar('bride')}
					<span><strong>{kit.bride}</strong> Album pernikahan</span>
				</span>
				<p class="ob-lightbox__count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
				<button class="ob-lightbox__close" type="button" onclick={kit.closePhoto}
					><Icon name="close" size={18} /><span>Tutup</span></button
				>
			</div>
			<div class="ob-lightbox__stage">
				{#key kit.galleryIndex}
					<img
						src={wedding.gallery[kit.galleryIndex]?.url}
						alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
					/>
				{/key}
			</div>
			{#if wedding.gallery.length > 1}
				<div class="ob-lightbox__nav">
					<button type="button" onclick={kit.previousPhoto}
						><Icon name="chevron-left" size={20} /><span>Sebelumnya</span></button
					>
					<button type="button" onclick={kit.nextPhoto}
						><span>Berikutnya</span><Icon name="chevron-right" size={20} /></button
					>
				</div>
			{/if}
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Obrolan Onest';
		src: url('/fonts/kreatif/obrolan-onest.woff2') format('woff2');
		font-weight: 100 900;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Obrolan Unbounded';
		src: url('/fonts/kreatif/obrolan-unbounded.woff2') format('woff2');
		font-weight: 200 900;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Obrolan Shantell';
		src: url('/fonts/kreatif/obrolan-shantell-sans.woff2') format('woff2');
		font-weight: 300 800;
		font-style: normal;
		font-display: swap;
	}

	/* ───────── tokens & base ───────── */
	.obrolan-theme {
		--ob-bg: #eef1f7;
		--ob-panel: #f3f5fa;
		--ob-surface: #ffffff;
		--ob-ink: #1c2333;
		--ob-ink-2: #465066;
		--ob-ink-3: #636b80;
		--ob-primary: #5b5bd6;
		--ob-primary-deep: #4343b8;
		--ob-primary-soft: #e9e9fb;
		--ob-accent: #ff8a65;
		--ob-accent-ink: #b0431d;
		--ob-accent-soft: #fff2ec;
		--ob-line: rgba(28, 35, 51, 0.08);
		--ob-shadow: 0 1px 0 rgba(28, 35, 51, 0.04), 0 8px 22px -14px rgba(28, 35, 51, 0.35);
		--ob-ui: 'Obrolan Onest', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;
		--ob-display: 'Obrolan Unbounded', 'Obrolan Onest', ui-sans-serif, sans-serif;
		--ob-hand: 'Obrolan Shantell', 'Obrolan Onest', cursive;
		position: relative;
		isolation: isolate;
		min-height: 100vh;
		min-height: 100dvh;
		background: var(--ob-bg);
		color: var(--ob-ink);
		font-family: var(--ob-ui);
		font-size: 15px;
		line-height: 1.5;
		-webkit-font-smoothing: antialiased;
		text-rendering: optimizeLegibility;
		overflow-x: clip;
	}
	.obrolan-theme :where(h1, h2, h3, p, blockquote, ol, ul, fieldset) {
		margin: 0;
	}
	.obrolan-theme :where(button, input, textarea) {
		font: inherit;
		color: inherit;
	}
	.obrolan-theme :where(button) {
		cursor: pointer;
	}
	.obrolan-theme :where(img) {
		display: block;
		max-width: 100%;
	}
	.obrolan-theme :focus-visible {
		outline: 3px solid var(--ob-primary);
		outline-offset: 3px;
	}
	.ob-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	.ob-amp {
		color: var(--ob-accent);
	}

	/* ───────── avatars ───────── */
	.ob-ava {
		position: relative;
		display: grid;
		flex: none;
		width: 34px;
		height: 34px;
		place-items: center;
		overflow: hidden;
		border-radius: 50%;
		background: linear-gradient(140deg, #7474e6, var(--ob-primary-deep));
		color: #fff;
		font: 600 14px/1 var(--ob-display);
	}
	.ob-ava--bride {
		background: linear-gradient(140deg, #ff9d7e, #d4532d);
	}
	.ob-ava--guest {
		background: linear-gradient(140deg, #3c4560, var(--ob-ink));
	}
	.ob-ava img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 22%;
	}
	.ob-ava img.ob-crop,
	.ob-contact__photo img.ob-crop-soft {
		object-position: 50% 0%;
		transform: scale(var(--z, 2.6))
			translate(calc((0.5 - var(--fx)) * 100%), calc((0.5 - var(--fy)) * 100%));
	}

	/* ───────── lock screen (cover) ───────── */
	.ob-lock {
		position: fixed;
		inset: 0;
		z-index: 50;
		display: grid;
		grid-template-rows: auto auto 1fr auto;
		height: 100vh;
		height: 100dvh;
		padding: env(safe-area-inset-top) 18px env(safe-area-inset-bottom);
		overflow: hidden;
		background: #1d1f45;
		color: #fff;
	}
	.ob-lock__wall {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: linear-gradient(165deg, #1f2257 0%, #3a2f7c 42%, #77407f 74%, #d8705a 100%);
		animation: ob-wall-in 1.2s cubic-bezier(0.2, 0.8, 0.2, 1) both;
	}
	.ob-blob {
		position: absolute;
		width: 80vmax;
		height: 80vmax;
		border-radius: 50%;
		will-change: transform;
		animation: ob-drift 22s ease-in-out infinite alternate;
	}
	.ob-blob--a {
		top: -38vmax;
		left: -34vmax;
		background: radial-gradient(circle, rgba(116, 116, 255, 0.85), rgba(116, 116, 255, 0) 64%);
	}
	.ob-blob--b {
		right: -44vmax;
		bottom: -40vmax;
		background: radial-gradient(circle, rgba(255, 138, 101, 0.95), rgba(255, 138, 101, 0) 62%);
		animation-duration: 26s;
		animation-direction: alternate-reverse;
	}
	.ob-blob--c {
		top: 8vmax;
		right: -52vmax;
		background: radial-gradient(circle, rgba(244, 150, 200, 0.6), rgba(244, 150, 200, 0) 60%);
		animation-duration: 30s;
	}
	.ob-blob--d {
		bottom: -50vmax;
		left: -40vmax;
		background: radial-gradient(circle, rgba(120, 92, 235, 0.75), rgba(120, 92, 235, 0) 62%);
		animation-duration: 24s;
		animation-direction: alternate-reverse;
	}
	.ob-lock__grain {
		position: absolute;
		inset: 0;
		opacity: 0.13;
		background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .6 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
	}
	.ob-lock > :not(.ob-lock__wall, .ob-morph) {
		position: relative;
		z-index: 1;
	}
	.ob-lock__status {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12px 8px 0;
		font-size: 13px;
		font-weight: 600;
		animation: ob-fade 0.6s 0.15s both;
	}
	.ob-lock__carrier {
		font: 600 12.5px/1 var(--ob-display);
		letter-spacing: 0.02em;
	}
	.ob-lock__icons {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.ob-lock__time {
		display: grid;
		justify-items: center;
		margin-top: clamp(14px, 3.6vh, 44px);
		text-align: center;
	}
	.ob-lock__padlock {
		display: grid;
		width: 40px;
		height: 40px;
		place-items: center;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.14);
		animation: ob-in-up 0.7s 0.2s cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-lock__date {
		margin-top: 12px;
		font-size: 15px;
		font-weight: 500;
		letter-spacing: 0.01em;
		opacity: 0.92;
		animation: ob-in-up 0.7s 0.3s cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-lock__clock {
		display: flex;
		justify-content: center;
		margin-top: 2px;
		font: 300 clamp(4.6rem, 21vw, 6.6rem) / 1 var(--ob-display);
		letter-spacing: -0.05em;
		font-variant-numeric: tabular-nums;
	}
	.ob-lock__digit {
		display: inline-block;
		animation: ob-digit 0.95s calc(0.38s + var(--i) * 70ms) cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-lock__notes {
		display: grid;
		align-content: center;
		justify-items: center;
		gap: 26px;
		width: 100%;
		max-width: 420px;
		min-height: 0;
		margin: 0 auto;
		padding: 18px 0 10px;
	}
	.ob-stackwrap {
		position: relative;
		width: 100%;
	}
	.ob-ghost {
		position: absolute;
		right: 5%;
		bottom: -9px;
		left: 5%;
		height: 60px;
		border-radius: 22px;
		background: rgba(255, 255, 255, 0.42);
		animation: ob-fade 0.6s 1.45s both;
	}
	.ob-ghost--2 {
		right: 10%;
		bottom: -18px;
		left: 10%;
		background: rgba(255, 255, 255, 0.22);
		animation-delay: 1.55s;
	}
	.ob-note {
		position: relative;
		z-index: 1;
		padding: 12px 12px 14px;
		border-radius: 26px;
		background: rgba(255, 255, 255, 0.93);
		box-shadow: 0 30px 60px -28px rgba(8, 8, 40, 0.75);
		color: var(--ob-ink);
		-webkit-backdrop-filter: blur(18px) saturate(1.5);
		backdrop-filter: blur(18px) saturate(1.5);
		animation:
			ob-note-in 0.95s 0.95s cubic-bezier(0.2, 1.25, 0.3, 1) both,
			ob-buzz 0.55s 2.1s ease-in-out both;
	}
	.ob-note__app {
		display: flex;
		align-items: center;
		gap: 8px;
		padding: 0 4px;
		color: var(--ob-ink-2);
		font-size: 11.5px;
		font-weight: 650;
		letter-spacing: 0.09em;
		text-transform: uppercase;
	}
	.ob-appicon {
		display: grid;
		width: 22px;
		height: 22px;
		place-items: center;
		border-radius: 7px;
		background: linear-gradient(135deg, var(--ob-primary), #a46ce8 60%, var(--ob-accent));
		color: #fff;
	}
	.ob-note__ago {
		margin-left: auto;
		color: var(--ob-ink-3);
		font-weight: 500;
		letter-spacing: 0;
		text-transform: none;
	}
	.ob-note__body {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		margin-top: 12px;
		padding: 0 4px;
	}
	.ob-note__avatars {
		position: relative;
		flex: none;
		width: 58px;
		height: 54px;
	}
	.ob-note__avatars :global(.ob-ava) {
		position: absolute;
		width: 40px;
		height: 40px;
		border: 2.5px solid #fff;
		font-size: 15px;
	}
	.ob-note__avatars :global(.ob-ava--bride) {
		right: 0;
		bottom: 0;
	}
	.ob-note__title {
		display: grid;
		gap: 2px;
	}
	.ob-note__from {
		color: var(--ob-ink-3);
		font-size: 13px;
		font-weight: 500;
	}
	.ob-note__names {
		font: 600 1.32rem/1.12 var(--ob-display);
		letter-spacing: -0.03em;
	}
	.ob-note__msg {
		margin-top: 5px;
		color: var(--ob-ink-2);
		font-size: 14px;
		line-height: 1.45;
	}
	.ob-note__media {
		position: relative;
		margin-top: 12px;
		overflow: hidden;
		border-radius: 18px;
		aspect-ratio: 16 / 9;
		background: linear-gradient(135deg, #c9c9f4, #ffd6c8);
	}
	.ob-note__media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 30%;
	}
	.ob-note__count {
		position: absolute;
		bottom: 10px;
		left: 10px;
		display: inline-flex;
		align-items: center;
		gap: 5px;
		padding: 4px 9px;
		border-radius: 999px;
		background: rgba(20, 22, 40, 0.62);
		color: #fff;
		font-size: 11.5px;
		font-weight: 600;
	}
	.ob-note__to {
		display: grid;
		gap: 1px;
		margin-top: 12px;
		padding: 10px 4px 0;
		border-top: 1px solid var(--ob-line);
		color: var(--ob-ink-3);
		font-size: 12.5px;
	}
	.ob-note__recipient {
		color: var(--ob-ink);
		font-size: 16px;
		font-weight: 650;
		overflow-wrap: anywhere;
	}
	.ob-mini {
		display: flex;
		align-items: center;
		gap: 12px;
		width: 92%;
		padding: 10px 14px;
		border: 1px solid rgba(255, 255, 255, 0.24);
		border-radius: 20px;
		background: rgba(255, 255, 255, 0.16);
		animation: ob-in-up 0.7s 1.6s cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-mini__icon {
		display: grid;
		width: 32px;
		height: 32px;
		flex: none;
		place-items: center;
		border-radius: 10px;
		background: rgba(255, 255, 255, 0.24);
	}
	.ob-mini__text {
		display: grid;
		min-width: 0;
		font-size: 12px;
		line-height: 1.35;
	}
	.ob-mini__text strong {
		font-size: 13px;
	}
	.ob-lock__foot {
		display: grid;
		justify-items: center;
		gap: 12px;
		padding: 12px 0 10px;
		animation: ob-in-up 0.8s 1.75s cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-lock__hint {
		font-size: 13px;
		font-weight: 500;
		opacity: 0.86;
		animation: ob-breathe 2.6s 2.6s ease-in-out infinite;
	}
	.ob-lock__open {
		display: inline-flex;
		align-items: center;
		gap: 12px;
		min-height: 56px;
		padding: 8px 20px 8px 8px;
		border: 0;
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 22px 44px -18px rgba(0, 0, 0, 0.6);
		color: var(--ob-ink);
		font-size: 16px;
		font-weight: 650;
		transition:
			transform 0.25s ease,
			box-shadow 0.25s ease;
	}
	.ob-lock__open:hover {
		transform: translateY(-2px);
		box-shadow: 0 28px 50px -18px rgba(0, 0, 0, 0.65);
	}
	.ob-lock__open:focus-visible {
		outline-color: #ffd5c6;
		outline-offset: 4px;
	}
	.ob-lock__open:disabled {
		cursor: default;
	}
	.ob-lock__openicon {
		display: grid;
		width: 40px;
		height: 40px;
		place-items: center;
		border-radius: 50%;
		background: var(--ob-primary);
		color: #fff;
	}
	.ob-lock__home {
		width: 134px;
		height: 5px;
		margin-top: 4px;
		border-radius: 3px;
		background: rgba(255, 255, 255, 0.78);
	}

	/* opening: the notification grows into the chat */
	.ob-morph {
		position: absolute;
		inset: 0;
		z-index: 5;
		display: grid;
		place-items: center;
		opacity: 0;
		pointer-events: none;
		background: #fff;
		clip-path: var(--ob-clip, inset(32% 6% 26% 6% round 26px));
	}
	.ob-morph__inner {
		display: grid;
		justify-items: center;
		gap: 10px;
		color: var(--ob-ink);
		opacity: 0;
	}
	.ob-morph__avatars {
		display: flex;
	}
	.ob-morph__avatars :global(.ob-ava) {
		width: 64px;
		height: 64px;
		border: 3px solid var(--ob-bg);
		font-size: 22px;
	}
	.ob-morph__avatars :global(.ob-ava + .ob-ava) {
		margin-left: -18px;
	}
	.ob-morph__title {
		font: 600 1.35rem/1.1 var(--ob-display);
		letter-spacing: -0.03em;
	}
	.ob-morph__sub {
		display: inline-flex;
		align-items: center;
		gap: 3px;
		color: var(--ob-ink-3);
		font-size: 13px;
	}
	.ob-morph__sub i,
	.ob-head__dots i,
	.ob-typing i {
		display: block;
		width: 5px;
		height: 5px;
		border-radius: 50%;
		background: currentColor;
	}
	.ob-morph__sub i {
		animation: ob-dot 0.9s ease-in-out infinite;
	}
	.ob-morph__sub i:first-of-type {
		margin-left: 4px;
	}
	.ob-morph__sub i:nth-of-type(2),
	.ob-head__dots i:nth-of-type(2) {
		animation-delay: 0.15s;
	}
	.ob-morph__sub i:nth-of-type(3),
	.ob-head__dots i:nth-of-type(3) {
		animation-delay: 0.3s;
	}
	.ob-lock.is-leaving .ob-morph {
		animation: ob-morph 1.1s cubic-bezier(0.7, 0, 0.18, 1) forwards;
	}
	.ob-lock.is-leaving .ob-morph__inner {
		animation: ob-morph-inner 1.1s ease forwards;
	}
	.ob-lock.is-leaving .ob-lock__status,
	.ob-lock.is-leaving .ob-lock__time,
	.ob-lock.is-leaving .ob-mini,
	.ob-lock.is-leaving .ob-ghost {
		animation: ob-out-up 0.5s cubic-bezier(0.5, 0, 0.75, 0) forwards;
	}
	.ob-lock.is-leaving .ob-lock__foot {
		animation: ob-out-down 0.45s cubic-bezier(0.5, 0, 0.75, 0) forwards;
	}
	.ob-lock.is-leaving .ob-lock__padlock {
		animation: ob-unlock 0.5s ease forwards;
	}
	.ob-lock.is-leaving .ob-note {
		animation: ob-note-grow 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards;
	}

	/* ───────── app shell ───────── */
	.ob-app {
		position: relative;
		animation: ob-fade 0.5s ease both;
	}
	.ob-app:focus {
		outline: none;
	}
	.ob-info,
	.ob-shared {
		display: none;
	}
	.ob-panel {
		position: relative;
		min-height: 100vh;
		min-height: 100dvh;
		background-color: var(--ob-panel);
		background-image:
			radial-gradient(120% 60% at 50% 0%, rgba(91, 91, 214, 0.09), rgba(91, 91, 214, 0) 60%),
			radial-gradient(circle, rgba(91, 91, 214, 0.14) 1px, transparent 1.6px);
		background-size:
			100% 900px,
			22px 22px;
		background-repeat: no-repeat, repeat;
	}

	/* header */
	.ob-head {
		position: sticky;
		top: 0;
		z-index: 10;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: max(10px, env(safe-area-inset-top)) 14px 10px 8px;
		border-bottom: 1px solid var(--ob-line);
		background: rgba(255, 255, 255, 0.98);
		animation: ob-head-in 0.7s 0.05s cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-head__back {
		display: grid;
		width: 28px;
		place-items: center;
		color: var(--ob-primary);
	}
	.ob-head__ava {
		position: relative;
		display: flex;
		flex: none;
	}
	.ob-head__ava :global(.ob-ava) {
		width: 38px;
		height: 38px;
		border: 2px solid #fff;
	}
	.ob-head__ava :global(.ob-ava + .ob-ava) {
		margin-left: -14px;
	}
	.ob-head__text {
		flex: 1;
		min-width: 0;
	}
	.ob-head__title {
		overflow: hidden;
		font: 600 14.5px/1.25 var(--ob-display);
		letter-spacing: -0.02em;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.ob-head__sub {
		display: block;
		overflow: hidden;
		color: var(--ob-ink-3);
		font-size: 12.5px;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.ob-head__sub.is-typing {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--ob-primary-deep);
		font-weight: 600;
	}
	.ob-head__dots {
		display: inline-flex;
		gap: 2.5px;
	}
	.ob-head__dots i {
		width: 4px;
		height: 4px;
		animation: ob-dot 0.9s ease-in-out infinite;
	}
	.ob-head__pill {
		flex: none;
		padding: 6px 10px;
		border-radius: 999px;
		background: var(--ob-accent-soft);
		color: var(--ob-accent-ink);
		font: 600 11.5px/1 var(--ob-display);
		letter-spacing: -0.01em;
	}
	.ob-head__music {
		position: relative;
		display: grid;
		width: 40px;
		height: 40px;
		flex: none;
		place-items: center;
		border: 0;
		border-radius: 50%;
		background: var(--ob-primary);
		color: #fff;
	}
	.ob-head__eq {
		position: absolute;
		right: -2px;
		bottom: -2px;
		display: none;
		align-items: flex-end;
		gap: 1.5px;
		height: 14px;
		padding: 2px 3px;
		border-radius: 6px;
		background: var(--ob-accent);
	}
	.ob-head__eq i {
		display: block;
		width: 2px;
		height: 100%;
		border-radius: 1px;
		background: #fff;
		transform-origin: bottom;
		animation: ob-eq 0.8s ease-in-out infinite alternate;
	}
	.ob-head__eq i:nth-child(2) {
		animation-delay: -0.3s;
	}
	.ob-head__eq i:nth-child(3) {
		animation-delay: -0.55s;
	}
	.ob-head__music.is-playing .ob-head__eq {
		display: flex;
	}

	/* thread */
	.ob-thread {
		container-type: inline-size;
		padding: 18px 12px 28px;
	}
	.ob-sec {
		display: flex;
		flex-direction: column;
		gap: 10px;
		scroll-margin-top: 84px;
	}
	.ob-sec + .ob-sec {
		margin-top: 60px;
	}
	.ob-sys {
		display: inline-flex;
		align-self: center;
		align-items: center;
		gap: 7px;
		max-width: 92%;
		padding: 6px 13px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.78);
		box-shadow: 0 0 0 1px var(--ob-line);
		color: var(--ob-ink-2);
		font-size: 12.5px;
		font-weight: 500;
		text-align: center;
	}
	.ob-sys :global(.ob-icon) {
		color: var(--ob-primary);
	}
	.ob-day {
		align-self: center;
		margin: 8px 0 2px;
	}
	.ob-day span {
		display: inline-block;
		padding: 5px 12px;
		border-radius: 999px;
		background: #dfe3ef;
		color: #434c62;
		font-size: 11.5px;
		font-weight: 650;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.ob-topic {
		display: flex;
		align-self: center;
		align-items: center;
		gap: 12px;
		margin-bottom: 10px;
		padding: 7px 20px 7px 7px;
		border-radius: 999px;
		background: var(--ob-surface);
		box-shadow: var(--ob-shadow);
	}
	.ob-topic__icon {
		display: grid;
		width: 38px;
		height: 38px;
		flex: none;
		place-items: center;
		border-radius: 50%;
		background: linear-gradient(140deg, var(--ob-primary), #8a63e6);
		color: #fff;
	}
	.ob-topic__note {
		display: block;
		color: var(--ob-accent-ink);
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.12em;
		line-height: 1.2;
		text-transform: uppercase;
	}
	.ob-topic h2 {
		font: 600 15px/1.25 var(--ob-display);
		letter-spacing: -0.02em;
	}

	/* rows & bubbles */
	.ob-row {
		display: flex;
		align-items: flex-end;
		gap: 8px;
		min-width: 0;
	}
	.ob-row--cont {
		margin-top: -5px;
	}
	.ob-row--wide + .ob-row--cont {
		margin-top: 10px;
	}
	.ob-row:has(+ .ob-row--cont) > .ob-ava,
	.ob-row:has(+ .ob-pair) > .ob-ava,
	.ob-pair > .ob-row:has(+ .ob-row--cont) > .ob-ava {
		visibility: hidden;
	}
	.ob-row--cont .ob-name {
		display: none;
	}
	.ob-stack {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		min-width: 0;
		max-width: min(calc(100% - 42px), 31rem);
	}
	.ob-row--wide .ob-stack {
		flex: 1 1 auto;
	}
	.ob-bubble {
		position: relative;
		max-width: 100%;
		padding: 9px 14px 7px;
		border-radius: 22px 22px 22px 8px;
		background: var(--ob-surface);
		box-shadow: var(--ob-shadow);
		overflow-wrap: break-word;
	}
	.ob-row--cont .ob-bubble {
		border-top-left-radius: 8px;
	}
	.ob-row--bride .ob-bubble {
		background: #fff4ef;
		box-shadow:
			inset 0 0 0 1px #ffe2d7,
			var(--ob-shadow);
	}
	.ob-name {
		display: block;
		margin-bottom: 1px;
		color: var(--ob-primary-deep);
		font-size: 12.5px;
		font-weight: 700;
	}
	.ob-row--bride .ob-name {
		color: var(--ob-accent-ink);
	}
	.ob-meta {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 3px;
		margin-top: 2px;
		color: var(--ob-ink-3);
		font-size: 11px;
		font-variant-numeric: tabular-nums;
	}
	.ob-meta__read {
		color: var(--ob-primary);
	}
	.ob-react {
		position: absolute;
		left: 14px;
		bottom: -13px;
		z-index: 1;
		display: inline-flex;
		align-items: center;
		gap: 2px;
		padding: 3px 8px;
		border: 2px solid var(--ob-panel);
		border-radius: 999px;
		background: #fff;
		box-shadow: 0 4px 10px -6px rgba(28, 35, 51, 0.4);
		color: #e0475b;
		font-size: 11.5px;
		font-weight: 700;
	}
	.ob-typing {
		position: absolute;
		bottom: 0;
		left: 0;
		display: inline-flex;
		gap: 4px;
		padding: 13px 15px;
		border-radius: 18px 18px 18px 6px;
		background: var(--ob-surface);
		box-shadow: var(--ob-shadow);
		color: #8d94a8;
		opacity: 0;
		pointer-events: none;
	}
	.ob-typing i {
		width: 7px;
		height: 7px;
	}

	/* reveal + typing sequence */
	.obrolan-theme [data-reveal]:not([data-msg]) {
		transition:
			opacity 0.6s ease,
			transform 0.7s cubic-bezier(0.2, 0.9, 0.2, 1);
	}
	.obrolan-theme [data-reveal]:not([data-msg]):not(.is-in) {
		opacity: 0;
		transform: translateY(14px);
	}
	.obrolan-theme [data-msg]:not(.is-in) .ob-pop {
		opacity: 0;
	}
	.obrolan-theme [data-msg].is-in .ob-typing {
		animation: ob-typing 0.46s var(--ob-delay, 0ms) ease both;
	}
	.obrolan-theme [data-msg].is-in .ob-typing i {
		animation: ob-dot 0.42s ease-in-out calc(var(--ob-delay, 0ms) + var(--d, 0ms)) 1;
	}
	.ob-typing i:nth-child(2) {
		--d: 90ms;
	}
	.ob-typing i:nth-child(3) {
		--d: 180ms;
	}
	.obrolan-theme [data-msg].is-in .ob-pop {
		transform-origin: 0 100%;
		animation: ob-pop 0.6s calc(var(--ob-delay, 0ms) + 380ms) cubic-bezier(0.2, 1.3, 0.35, 1) both;
	}

	/* hero card */
	.ob-hero {
		position: relative;
		width: min(100%, 21.5rem);
		padding: 5px;
		border-radius: 26px 26px 26px 8px;
		background: var(--ob-surface);
		box-shadow: var(--ob-shadow);
	}
	.ob-hero__media {
		position: relative;
		overflow: hidden;
		border-radius: 21px 21px 21px 5px;
		aspect-ratio: 4 / 5;
		background: linear-gradient(150deg, #3a2f7c, #8a4a86 55%, #ff8a65);
	}
	.ob-hero__media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 28%;
	}
	.ob-hero__fallback {
		display: grid;
		height: 100%;
		place-items: center;
		padding-bottom: 30%;
		color: rgba(255, 255, 255, 0.92);
		font: 300 4.2rem/1 var(--ob-display);
		letter-spacing: -0.06em;
	}
	.ob-hero__shade {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			to top,
			rgba(14, 16, 36, 0.88) 0%,
			rgba(14, 16, 36, 0.35) 38%,
			rgba(14, 16, 36, 0) 58%
		);
	}
	.ob-hero__caption {
		position: absolute;
		right: 0;
		bottom: 0;
		left: 0;
		padding: 20px 20px 18px;
		color: #fff;
	}
	.ob-hero__eyebrow {
		display: inline-block;
		padding: 4px 9px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.18);
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.18em;
		text-transform: uppercase;
	}
	.ob-hero__names {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0 0.28em;
		margin: 10px 0 6px;
		font: 600 clamp(1.85rem, 8.6vw, 2.5rem) / 1.02 var(--ob-display);
		letter-spacing: -0.045em;
	}
	.ob-hero__names .ob-amp {
		color: #ffb59c;
		font-weight: 300;
	}
	.ob-hero__date {
		font-size: 13.5px;
		font-weight: 500;
		opacity: 0.92;
	}
	.ob-hero__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 8px 10px 12px 10px;
		color: var(--ob-ink-2);
		font-size: 13px;
		font-weight: 600;
	}
	.ob-hero__foot .ob-meta {
		margin: 0;
	}
	.ob-hero .ob-react {
		bottom: -12px;
		left: 16px;
	}

	/* forwarded quote */
	.ob-fwd {
		display: flex;
		align-items: center;
		gap: 5px;
		color: var(--ob-ink-3);
		font-size: 12px;
		font-style: italic;
		font-weight: 500;
	}
	.ob-bubble--quote blockquote {
		margin: 8px 0 4px;
		padding: 2px 0 2px 13px;
		border-left: 3px solid var(--ob-primary);
		color: var(--ob-ink-2);
		font-size: 14.5px;
		line-height: 1.6;
	}

	/* voice note (music) */
	.ob-voice {
		display: grid;
		grid-template-columns: auto 1fr;
		align-items: center;
		gap: 3px 12px;
		width: min(100%, 19rem);
		padding: 10px 14px 7px 10px;
	}
	.ob-voice__btn {
		display: grid;
		grid-row: span 2;
		width: 44px;
		height: 44px;
		place-items: center;
		border: 0;
		border-radius: 50%;
		background: var(--ob-accent-ink);
		color: #fff;
	}
	.ob-voice__wave {
		display: flex;
		align-items: center;
		gap: 2px;
		height: 30px;
	}
	.ob-voice__wave i {
		flex: 1;
		height: var(--h);
		border-radius: 2px;
		background: rgba(176, 67, 29, 0.38);
		transform-origin: center;
	}
	.ob-voice.is-playing .ob-voice__wave i {
		background: var(--ob-accent-ink);
		animation: ob-wave 0.9s ease-in-out calc(var(--i) * -70ms) infinite alternate;
	}
	.ob-voice__label {
		color: var(--ob-ink-2);
		font-size: 12.5px;
		font-weight: 500;
	}
	.ob-voice .ob-meta {
		grid-column: 1 / -1;
	}

	/* contact cards */
	.ob-pair {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}
	.ob-pair .ob-row--cont {
		margin-top: 0;
	}
	.ob-contact {
		width: min(100%, 19rem);
		overflow: hidden;
		border-radius: 24px 24px 24px 8px;
		background: var(--ob-surface);
		box-shadow: var(--ob-shadow);
	}
	.ob-contact__photo {
		position: relative;
		overflow: hidden;
		aspect-ratio: 1 / 1;
		background: linear-gradient(150deg, #6d6de0, #3a2f7c);
	}
	.ob-row--bride .ob-contact__photo {
		background: linear-gradient(150deg, #ffa588, #b0431d);
	}
	.ob-contact__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 22%;
	}
	.ob-contact__photo img.ob-crop-soft {
		--z: 2;
	}
	.ob-contact__initial {
		display: grid;
		height: 100%;
		place-items: center;
		color: rgba(255, 255, 255, 0.95);
		font: 300 6rem/1 var(--ob-display);
	}
	.ob-contact__body {
		padding: 14px 16px 12px;
	}
	.ob-contact__role {
		color: var(--ob-primary-deep);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.ob-row--bride .ob-contact__role {
		color: var(--ob-accent-ink);
	}
	.ob-contact h3 {
		margin-top: 4px;
		font: 600 1.4rem/1.12 var(--ob-display);
		letter-spacing: -0.035em;
		overflow-wrap: anywhere;
	}
	.ob-contact__parents {
		margin-top: 8px;
		color: var(--ob-ink-2);
		font-size: 14px;
		line-height: 1.5;
	}
	.ob-contact__foot,
	.ob-album__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 9px 14px 9px 16px;
		border-top: 1px solid var(--ob-line);
		color: var(--ob-ink-3);
		font-size: 12.5px;
	}
	.ob-contact__foot > span:first-child,
	.ob-album__foot > span:first-child {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-weight: 500;
	}
	.ob-contact__foot .ob-meta,
	.ob-album__foot .ob-meta {
		margin: 0;
	}

	/* countdown sticker */
	.ob-row--sticker .ob-stack {
		padding: 10px 0 6px;
	}
	.ob-sticker {
		position: relative;
		width: min(100%, 19rem);
		padding: 14px 14px 16px;
		border: 5px solid #fff;
		border-radius: 30px;
		background:
			radial-gradient(120% 90% at 100% 0%, rgba(255, 138, 101, 0.55), rgba(255, 138, 101, 0) 55%),
			linear-gradient(150deg, #3d3db4, #5b5bd6 50%, #7c55d8);
		box-shadow: 0 18px 34px -18px rgba(59, 47, 140, 0.7);
		color: #fff;
		rotate: -2.5deg;
	}
	.ob-sticker__hand {
		margin: 0 0 10px 4px;
		color: #ffd4c4;
		font: 700 1.25rem/1.1 var(--ob-hand);
		rotate: -2deg;
	}
	.ob-sticker__grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 6px;
	}
	.ob-sticker__cell {
		display: grid;
		justify-items: center;
		gap: 4px;
		padding: 10px 2px 8px;
		border-radius: 16px;
		background: rgba(255, 255, 255, 0.14);
	}
	.ob-sticker__cell strong {
		font: 600 1.5rem/1 var(--ob-display);
		letter-spacing: -0.04em;
		font-variant-numeric: tabular-nums;
		animation: ob-tick 0.45s cubic-bezier(0.2, 1.3, 0.35, 1);
	}
	.ob-sticker__cell span {
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}
	.ob-sticker__heart {
		position: absolute;
		top: -18px;
		right: -12px;
		display: grid;
		width: 44px;
		height: 44px;
		place-items: center;
		border-radius: 50%;
		background: #fff;
		box-shadow: 0 6px 14px -6px rgba(28, 35, 51, 0.45);
		color: #f0623f;
		rotate: 14deg;
		animation: ob-heartbeat 1.6s ease-in-out 1.5s infinite;
	}

	/* location cards */
	.ob-loc {
		width: min(100%, 20.5rem);
		overflow: hidden;
		border-radius: 24px 24px 24px 8px;
		background: var(--ob-surface);
		box-shadow: var(--ob-shadow);
	}
	.ob-loc__map {
		position: relative;
		height: 150px;
		overflow: hidden;
	}
	.ob-loc__live {
		position: absolute;
		top: 10px;
		left: 10px;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 5px 10px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.94);
		box-shadow: 0 4px 10px -6px rgba(28, 35, 51, 0.4);
		color: var(--ob-ink);
		font-size: 11.5px;
		font-weight: 650;
	}
	.ob-loc__live i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #1f9d63;
		box-shadow: 0 0 0 3px rgba(31, 157, 99, 0.2);
	}
	.ob-loc__body {
		padding: 14px 16px 6px;
	}
	.ob-loc h3 {
		font: 600 1.15rem/1.2 var(--ob-display);
		letter-spacing: -0.03em;
	}
	.ob-loc__date {
		display: flex;
		align-items: center;
		gap: 12px;
		margin: 10px 0 8px;
		padding: 10px 12px;
		border-radius: 16px;
		background: var(--ob-primary-soft);
	}
	.ob-loc__day {
		color: var(--ob-primary-deep);
		font: 600 2.3rem/1 var(--ob-display);
		letter-spacing: -0.05em;
	}
	.ob-loc__month {
		color: var(--ob-ink-2);
		font-size: 13px;
		font-weight: 600;
		line-height: 1.35;
	}
	.ob-loc__line {
		display: flex;
		align-items: flex-start;
		gap: 9px;
		margin-top: 7px;
		color: var(--ob-ink-2);
		font-size: 14px;
		line-height: 1.45;
	}
	.ob-loc__line :global(.ob-icon) {
		margin-top: 1px;
		color: var(--ob-primary);
	}
	.ob-loc__cta {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		margin: 12px;
		padding: 12px;
		border-radius: 16px;
		background: var(--ob-ink);
		color: #fff;
		font-size: 14px;
		font-weight: 650;
		text-decoration: none;
		transition: background 0.2s ease;
	}
	.ob-loc__cta:hover {
		background: var(--ob-primary-deep);
	}

	/* story */
	.ob-story {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding: 0;
		list-style: none;
	}
	.ob-story li {
		display: flex;
		flex-direction: column;
		gap: 8px;
	}
	.ob-bubble--story {
		width: min(100%, 22rem);
		padding: 0;
	}
	.ob-bubble--story.has-media {
		padding: 4px;
	}
	.ob-bubble__img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
		border-radius: 19px 19px 6px 6px;
	}
	.ob-bubble__pad {
		padding: 9px 14px 7px;
	}
	.has-media .ob-bubble__pad {
		padding: 9px 10px 4px;
	}
	.ob-bubble--story h3 {
		margin-top: 1px;
		font: 600 1.05rem/1.25 var(--ob-display);
		letter-spacing: -0.025em;
	}
	.ob-bubble--story p {
		margin-top: 4px;
		color: var(--ob-ink-2);
		font-size: 14.5px;
	}
	.ob-bubble--story .ob-react {
		left: 16px;
	}

	/* gallery album */
	.ob-album {
		width: min(100%, 21.5rem);
		padding: 4px;
		border-radius: 24px 24px 24px 8px;
		background: #fff4ef;
		box-shadow:
			inset 0 0 0 1px #ffe2d7,
			var(--ob-shadow);
	}
	.ob-album__grid {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 3px;
		overflow: hidden;
		border-radius: 20px 20px 6px 6px;
	}
	.ob-album__grid[data-count='1'] {
		grid-template-columns: 1fr;
	}
	.ob-album__tile {
		position: relative;
		display: block;
		padding: 0;
		overflow: hidden;
		border: 0;
		aspect-ratio: 1;
		background: #e7e2f3;
		cursor: zoom-in;
	}
	.ob-album__grid[data-count='1'] .ob-album__tile {
		aspect-ratio: 4 / 5;
	}
	.ob-album__grid[data-count='3'] .ob-album__tile:first-child,
	.ob-album__grid[data-count='5'] .ob-album__tile:first-child {
		grid-column: span 2;
		aspect-ratio: 2 / 1.15;
	}
	.ob-album__tile img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.ob-album__tile:hover img {
		transform: scale(1.06);
	}
	.ob-album__tile:focus-visible {
		outline-offset: -4px;
		outline-color: #fff;
		box-shadow: inset 0 0 0 6px var(--ob-primary);
	}
	.ob-album__more {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: rgba(20, 22, 44, 0.55);
		color: #fff;
		font: 600 1.7rem/1 var(--ob-display);
	}
	.ob-album__foot {
		border-top: 0;
		padding: 9px 10px 5px 12px;
	}

	/* RSVP reply composer */
	.ob-reply {
		display: flex;
		flex-direction: column;
		align-self: flex-end;
		align-items: flex-end;
		gap: 10px;
		width: min(100%, 28rem);
		margin-top: 6px;
	}
	.ob-locked {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 14px 16px;
		border: 1.5px dashed #c6cbe2;
		border-radius: 20px 20px 8px 20px;
		background: rgba(255, 255, 255, 0.85);
		color: var(--ob-ink-2);
		font-size: 14px;
	}
	.ob-locked :global(.ob-icon) {
		color: var(--ob-primary);
	}
	.ob-locked--error {
		flex-wrap: wrap;
		justify-content: space-between;
	}
	.ob-ghostbtn {
		align-self: center;
		padding: 8px 16px;
		border: 1.5px solid var(--ob-primary);
		border-radius: 999px;
		background: transparent;
		color: var(--ob-primary-deep);
		font-size: 13.5px;
		font-weight: 650;
	}
	.ob-mine {
		max-width: 88%;
		padding: 10px 14px 7px;
		border-radius: 22px 22px 8px 22px;
		background: linear-gradient(150deg, #6363dc, var(--ob-primary-deep));
		box-shadow: 0 10px 24px -14px rgba(67, 67, 184, 0.8);
		color: #fff;
		overflow-wrap: anywhere;
	}
	.ob-mine__status {
		font-size: 12px;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		opacity: 0.85;
	}
	.ob-mine__text {
		margin-top: 2px;
		font-size: 15px;
	}
	.ob-meta--mine {
		color: rgba(255, 255, 255, 0.85);
	}
	.ob-composer {
		width: 100%;
		padding: 14px;
		border-radius: 26px 26px 8px 26px;
		background: var(--ob-surface);
		box-shadow:
			0 0 0 1px #e3e5f3,
			0 24px 44px -28px rgba(67, 67, 184, 0.55);
	}
	.ob-composer__as {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 2px 2px 12px;
		border-bottom: 1px solid var(--ob-line);
	}
	.ob-composer__as .ob-ava {
		width: 38px;
		height: 38px;
	}
	.ob-composer__who {
		display: grid;
		flex: 1;
		min-width: 0;
	}
	.ob-composer label,
	.ob-quick legend {
		color: var(--ob-ink-3);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.1em;
		text-transform: uppercase;
	}
	.ob-composer__who input {
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: 4px;
		background: transparent;
		color: var(--ob-ink);
		font-size: 15.5px;
		font-weight: 650;
		text-overflow: ellipsis;
	}
	.ob-composer__who input:focus {
		outline: none;
	}
	.ob-composer__who input:focus-visible {
		outline: 3px solid var(--ob-primary);
	}
	.ob-quick {
		min-width: 0;
		margin-top: 12px;
		padding: 0;
		border: 0;
	}
	.ob-quick legend {
		margin-bottom: 8px;
		padding: 0;
	}
	.ob-quick__chips {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
	.obrolan-theme .ob-chip {
		position: relative;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		padding: 10px 16px 10px 11px;
		border: 1.5px solid #d6d9ec;
		border-radius: 999px;
		background: #f6f7fc;
		color: var(--ob-ink);
		font-size: 14px;
		font-weight: 650;
		letter-spacing: 0;
		text-transform: none;
		cursor: pointer;
		transition:
			background 0.2s ease,
			border-color 0.2s ease,
			color 0.2s ease,
			transform 0.2s ease;
	}
	.ob-chip input {
		position: absolute;
		inset: 0;
		margin: 0;
		opacity: 0;
		cursor: pointer;
	}
	.ob-chip__dot {
		width: 16px;
		height: 16px;
		flex: none;
		border: 2px solid #b5bad6;
		border-radius: 50%;
		background: #fff;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}
	.obrolan-theme .ob-chip:hover {
		border-color: var(--ob-primary);
	}
	.obrolan-theme .ob-chip.chosen {
		border-color: var(--ob-primary);
		background: var(--ob-primary);
		color: #fff;
		transform: translateY(-1px);
	}
	.ob-chip.chosen .ob-chip__dot {
		border-color: #fff;
		box-shadow: inset 0 0 0 3px var(--ob-primary);
	}
	.ob-chip:has(input:focus-visible) {
		outline: 3px solid var(--ob-primary);
		outline-offset: 3px;
	}
	.ob-quick:disabled .ob-chip {
		cursor: default;
		opacity: 0.65;
	}
	.ob-composer__field {
		margin-top: 14px;
	}
	.ob-composer__labels {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 10px;
		margin-bottom: 6px;
	}
	.ob-composer__count {
		color: var(--ob-ink-3);
		font-size: 11.5px;
		font-variant-numeric: tabular-nums;
	}
	.ob-composer__box {
		display: grid;
		gap: 10px;
	}
	.ob-composer textarea {
		width: 100%;
		min-height: 104px;
		box-sizing: border-box;
		padding: 12px 14px;
		border: 1.5px solid #e0e3f0;
		border-radius: 18px;
		background: #f7f8fc;
		color: var(--ob-ink);
		font-size: 15px;
		line-height: 1.5;
		resize: vertical;
		transition:
			border-color 0.2s ease,
			background 0.2s ease;
	}
	.ob-composer textarea::placeholder {
		color: #7b8296;
	}
	.ob-composer textarea:focus {
		border-color: var(--ob-primary);
		outline: none;
		background: #fff;
		box-shadow: 0 0 0 4px rgba(91, 91, 214, 0.18);
	}
	.ob-send {
		display: inline-flex;
		justify-self: end;
		align-items: center;
		gap: 12px;
		min-height: 50px;
		padding: 5px 5px 5px 20px;
		border: 0;
		border-radius: 999px;
		background: var(--ob-primary);
		box-shadow: 0 14px 26px -14px rgba(67, 67, 184, 0.9);
		color: #fff;
		font-size: 15px;
		font-weight: 650;
		transition:
			background 0.2s ease,
			transform 0.2s ease;
	}
	.ob-send:hover:not(:disabled) {
		background: var(--ob-primary-deep);
		transform: translateY(-1px);
	}
	.ob-send:disabled {
		cursor: progress;
		opacity: 0.7;
	}
	.ob-send__icon {
		display: grid;
		width: 40px;
		height: 40px;
		place-items: center;
		border-radius: 50%;
		background: rgba(255, 255, 255, 0.2);
	}
	.ob-alert {
		margin-top: 10px;
		padding: 9px 13px;
		border-radius: 14px;
		background: #fdecea;
		color: #a4231b;
		font-size: 13.5px;
	}
	.ob-sent {
		display: flex;
		align-items: center;
		gap: 7px;
		margin-top: 10px;
		padding: 9px 13px;
		border-radius: 14px;
		background: #e5f5ec;
		color: #18603e;
		font-size: 13.5px;
		font-weight: 600;
	}

	/* wishes thread */
	.ob-wishes {
		overflow: hidden;
		border-radius: 26px;
		background: var(--ob-surface);
		box-shadow:
			0 0 0 1px #e3e6f2,
			var(--ob-shadow);
	}
	.ob-wishes__head {
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 12px 16px;
		border-bottom: 1px solid var(--ob-line);
		color: var(--ob-ink-2);
		font-size: 13px;
		font-weight: 650;
	}
	.ob-wishes__stack {
		display: flex;
	}
	.ob-wishes__stack span {
		display: grid;
		width: 26px;
		height: 26px;
		place-items: center;
		border: 2px solid #fff;
		border-radius: 50%;
		background: var(--tone);
		color: #fff;
		font-size: 11px;
		font-weight: 700;
	}
	.ob-wishes__stack span + span {
		margin-left: -9px;
	}
	.ob-wishes__list {
		display: flex;
		flex-direction: column;
		gap: 12px;
		max-height: 27rem;
		padding: 16px 14px 18px;
		overflow-y: auto;
		scrollbar-color: #c9cde0 transparent;
		scrollbar-width: thin;
	}
	.ob-wishes__list:focus-visible {
		outline-offset: -3px;
	}
	.ob-wishes__list .ob-sys {
		box-shadow: none;
		background: #f1f3f9;
	}
	.ob-wish {
		display: flex;
		align-items: flex-start;
		gap: 10px;
	}
	.ob-wish__ava {
		display: grid;
		width: 32px;
		height: 32px;
		flex: none;
		place-items: center;
		border-radius: 50%;
		background: var(--tone);
		color: #fff;
		font: 600 13px/1 var(--ob-display);
	}
	.ob-wish__bubble {
		min-width: 0;
		padding: 8px 13px 9px;
		border-radius: 6px 18px 18px 18px;
		background: #f3f4f9;
	}
	.ob-wish__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
	}
	.ob-wish h3 {
		color: var(--tone);
		font-size: 13.5px;
		font-weight: 700;
		overflow-wrap: anywhere;
	}
	.ob-wish__status {
		padding: 2px 8px;
		border-radius: 999px;
		background: #fff2dc;
		color: #7d5200;
		font-size: 10.5px;
		font-weight: 700;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.ob-wish__status--attending {
		background: #e3f5eb;
		color: #18603e;
	}
	.ob-wish__status--not_attending {
		background: #eceef3;
		color: #4f5668;
	}
	.ob-wish p {
		margin-top: 3px;
		color: var(--ob-ink);
		font-size: 14px;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}

	/* gift cards */
	.ob-pay {
		position: relative;
		width: min(100%, 20rem);
		overflow: hidden;
		padding: 18px 18px 16px;
		border-radius: 24px 24px 24px 8px;
		background:
			radial-gradient(90% 80% at 100% 0%, rgba(255, 138, 101, 0.5), rgba(255, 138, 101, 0) 60%),
			radial-gradient(70% 60% at 0% 100%, rgba(140, 110, 255, 0.45), rgba(140, 110, 255, 0) 70%),
			linear-gradient(145deg, #23265c, #4343b8);
		box-shadow: 0 20px 36px -22px rgba(35, 38, 92, 0.9);
		color: #fff;
	}
	.ob-pay--alt {
		background:
			radial-gradient(90% 80% at 100% 0%, rgba(255, 196, 160, 0.45), rgba(255, 196, 160, 0) 60%),
			radial-gradient(70% 60% at 0% 100%, rgba(120, 40, 90, 0.5), rgba(120, 40, 90, 0) 70%),
			linear-gradient(145deg, #5a1f3d, #a23f2b);
	}
	.ob-pay::after {
		position: absolute;
		top: -60px;
		right: -60px;
		width: 180px;
		height: 180px;
		border: 1px solid rgba(255, 255, 255, 0.16);
		border-radius: 50%;
		box-shadow:
			0 0 0 26px rgba(255, 255, 255, 0.04),
			0 0 0 52px rgba(255, 255, 255, 0.03);
		content: '';
		pointer-events: none;
	}
	.ob-pay__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	.ob-pay__chip {
		width: 38px;
		height: 28px;
		border-radius: 7px;
		background:
			linear-gradient(90deg, transparent 45%, rgba(120, 80, 20, 0.35) 45% 55%, transparent 55%),
			linear-gradient(
				0deg,
				transparent 30%,
				rgba(120, 80, 20, 0.3) 30% 36%,
				transparent 36% 64%,
				rgba(120, 80, 20, 0.3) 64% 70%,
				transparent 70%
			),
			linear-gradient(135deg, #f8e0b0, #d4a35c);
	}
	.ob-pay__kind {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		font-size: 12px;
		font-weight: 600;
		opacity: 0.9;
	}
	.ob-pay h3 {
		margin-top: 22px;
		font: 600 1.05rem/1.2 var(--ob-display);
		letter-spacing: -0.02em;
	}
	.ob-pay__num {
		margin-top: 6px;
		font-size: 1.4rem;
		font-weight: 600;
		letter-spacing: 0.1em;
		font-variant-numeric: tabular-nums;
		overflow-wrap: anywhere;
	}
	.ob-pay__owner {
		margin-top: 2px;
		font-size: 13.5px;
		opacity: 0.88;
	}
	.ob-pay__copy {
		position: relative;
		z-index: 1;
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin-top: 16px;
		padding: 10px 16px;
		border: 1px solid rgba(255, 255, 255, 0.34);
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.14);
		color: #fff;
		font-size: 13.5px;
		font-weight: 650;
		transition: background 0.2s ease;
	}
	.ob-pay__copy:hover {
		background: rgba(255, 255, 255, 0.26);
	}
	.ob-pay__copy:focus-visible {
		outline-color: #fff;
	}
	.ob-toast {
		align-self: center;
		padding: 8px 14px;
		border-radius: 999px;
		background: var(--ob-ink);
		color: #fff;
		font-size: 13px;
		font-weight: 600;
		text-align: center;
	}
	.ob-toast:empty {
		padding: 0;
	}

	/* closing */
	.ob-farewell {
		position: relative;
		width: 12rem;
		margin: 4px 0 10px 4px;
		rotate: 3deg;
	}
	.ob-farewell__art {
		display: block;
		width: 100%;
		height: auto;
		overflow: visible;
	}
	.ob-farewell__text {
		position: absolute;
		bottom: -12px;
		left: -2px;
		padding: 3px 12px 5px;
		border-radius: 12px;
		background: #fff;
		box-shadow: 0 6px 14px -8px rgba(28, 35, 51, 0.5);
		color: var(--ob-ink);
		font: 700 1.2rem/1.1 var(--ob-hand);
		rotate: -7deg;
	}
	.ob-signoff {
		display: grid;
		justify-items: center;
		margin-top: 44px;
		text-align: center;
	}
	.ob-signoff__eyebrow {
		color: var(--ob-accent-ink);
		font: 600 1.2rem/1.2 var(--ob-hand);
		rotate: -3deg;
	}
	.ob-signoff__names {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 0.25em;
		margin-top: 10px;
		font: 600 clamp(2.3rem, 12vw, 4.6rem) / 1 var(--ob-display);
		letter-spacing: -0.055em;
	}
	.ob-signoff__names .ob-amp {
		font-weight: 300;
	}
	.ob-signoff__date {
		margin-top: 14px;
		color: var(--ob-ink-2);
		font-size: 12.5px;
		font-weight: 650;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}
	.ob-sys--end {
		margin-top: 28px;
	}

	/* reply dock */
	.ob-dock {
		position: sticky;
		bottom: 0;
		z-index: 9;
		display: flex;
		align-items: center;
		gap: 10px;
		padding: 18px 12px calc(12px + env(safe-area-inset-bottom));
		background: linear-gradient(to top, var(--ob-panel) 55%, rgba(243, 245, 250, 0));
		transition:
			opacity 0.35s ease,
			transform 0.4s cubic-bezier(0.2, 0.9, 0.2, 1);
	}
	.ob-dock.is-hidden {
		opacity: 0;
		transform: translateY(24px);
		pointer-events: none;
	}
	.ob-dock__btn {
		display: flex;
		flex: 1;
		align-items: center;
		gap: 10px;
		min-width: 0;
		padding: 0;
		border: 0;
		border-radius: 999px;
		background: none;
		color: var(--ob-ink-3);
		text-align: left;
	}
	.ob-dock__btn:hover .ob-dock__field {
		box-shadow:
			0 0 0 1.5px var(--ob-primary),
			0 10px 22px -16px rgba(28, 35, 51, 0.5);
	}
	.ob-dock__field {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		padding: 13px 18px;
		border-radius: 999px;
		background: #fff;
		box-shadow:
			0 0 0 1px #e2e5f1,
			0 10px 22px -16px rgba(28, 35, 51, 0.5);
		font-size: 14.5px;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.ob-dock__send {
		display: grid;
		width: 48px;
		height: 48px;
		flex: none;
		place-items: center;
		border-radius: 50%;
		background: var(--ob-primary);
		box-shadow: 0 12px 22px -12px rgba(67, 67, 184, 0.9);
		color: #fff;
	}
	.ob-dock__btn:focus-visible {
		outline-offset: 3px;
	}
	.ob-locked:focus {
		outline: none;
	}
	.ob-locked:focus-visible {
		outline: 3px solid var(--ob-primary);
		outline-offset: 3px;
	}

	/* lightbox */
	.ob-lightbox {
		width: 100vw;
		max-width: none;
		height: 100vh;
		height: 100dvh;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: rgba(12, 13, 30, 0.97);
		color: #fff;
	}
	.ob-lightbox[open] {
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto;
	}
	.ob-lightbox::backdrop {
		background: rgba(12, 13, 30, 0.7);
	}
	.ob-lightbox__bar {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		gap: 12px;
		padding: max(14px, env(safe-area-inset-top)) 16px 12px;
	}
	.ob-lightbox__who {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		font-size: 12.5px;
		line-height: 1.3;
	}
	.ob-lightbox__who > span:last-child {
		display: grid;
		opacity: 0.85;
	}
	.ob-lightbox__who strong {
		font-size: 14px;
		opacity: 1;
	}
	.ob-lightbox__count {
		padding: 5px 12px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.12);
		font-size: 13px;
		font-weight: 650;
		font-variant-numeric: tabular-nums;
	}
	.ob-lightbox__close,
	.ob-lightbox__nav button {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 10px 16px;
		border: 0;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.13);
		color: #fff;
		font-size: 14px;
		font-weight: 650;
		transition: background 0.2s ease;
	}
	.ob-lightbox__close {
		justify-self: end;
	}
	.ob-lightbox__close:hover,
	.ob-lightbox__nav button:hover {
		background: rgba(255, 255, 255, 0.24);
	}
	.ob-lightbox :focus-visible {
		outline-color: #ffc6b3;
	}
	.ob-lightbox__stage {
		position: relative;
		min-height: 0;
		margin: 6px 14px;
	}
	.ob-lightbox__stage img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: contain;
		animation: ob-photo-in 0.4s cubic-bezier(0.2, 0.9, 0.2, 1) both;
	}
	.ob-lightbox__nav {
		display: flex;
		justify-content: center;
		gap: 12px;
		padding: 12px 16px max(18px, env(safe-area-inset-bottom));
	}

	/* ───────── tablet & up ───────── */
	@container (min-width: 600px) {
		.ob-pair {
			display: grid;
			grid-template-columns: repeat(2, minmax(0, 1fr));
			align-items: end;
			gap: 14px;
		}
		.ob-pair > .ob-row > .ob-ava,
		.ob-pair > .ob-row:has(+ .ob-row--cont) > .ob-ava {
			visibility: visible;
		}
		.ob-pair .ob-stack {
			max-width: calc(100% - 42px);
		}
		.ob-hero {
			width: min(100%, 25rem);
		}
		.ob-bubble {
			font-size: 15.5px;
		}
	}

	@media (min-width: 768px) {
		.obrolan-theme {
			background:
				radial-gradient(60vw 50vw at 0% 0%, rgba(91, 91, 214, 0.16), transparent 70%),
				radial-gradient(50vw 40vw at 100% 100%, rgba(255, 138, 101, 0.16), transparent 70%),
				var(--ob-bg);
		}
		.ob-app {
			max-width: 800px;
			margin: 0 auto;
			padding: 24px 24px 0;
		}
		.ob-panel {
			min-height: calc(100dvh - 24px);
			border-radius: 34px 34px 0 0;
			box-shadow:
				0 0 0 1px rgba(28, 35, 51, 0.06),
				0 40px 80px -40px rgba(28, 35, 51, 0.35);
		}
		.ob-head {
			top: 0;
			margin: 12px 12px 0;
			padding: 10px 14px 10px 10px;
			border: 0;
			border-radius: 24px;
			box-shadow:
				0 0 0 1px rgba(28, 35, 51, 0.06),
				0 14px 30px -20px rgba(28, 35, 51, 0.4);
		}
		.ob-thread {
			padding: 30px 32px 40px;
		}
		.ob-sec {
			scroll-margin-top: 100px;
		}
		.ob-dock {
			padding: 18px 24px 20px;
			border-radius: 0 0 34px 34px;
		}
		.ob-topic h2 {
			font-size: 16px;
		}
		.ob-lock {
			padding-right: 32px;
			padding-left: 32px;
		}
		.ob-note {
			padding: 14px 14px 16px;
		}
		.ob-lock__clock {
			font-size: clamp(6rem, 17vw, 9rem);
		}
	}
	@media (min-width: 768px) and (hover: hover) {
		.ob-head {
			background: rgba(255, 255, 255, 0.88);
			-webkit-backdrop-filter: blur(16px) saturate(1.4);
			backdrop-filter: blur(16px) saturate(1.4);
		}
	}

	@media (min-width: 1024px) {
		.ob-lock {
			grid-template-columns: minmax(0, 1.1fr) minmax(380px, 460px);
			grid-template-rows: auto 1fr auto;
			column-gap: clamp(40px, 6vw, 120px);
			padding: 0 clamp(40px, 6vw, 120px);
		}
		.ob-lock__status {
			grid-column: 1 / -1;
			padding: 18px 0 0;
		}
		.ob-lock__time {
			align-self: center;
			justify-items: start;
			margin: 0;
			text-align: left;
		}
		.ob-lock__date {
			margin-top: 22px;
			font-size: 1.15rem;
		}
		.ob-lock__clock {
			justify-content: flex-start;
			margin-left: -0.06em;
			font-size: clamp(8rem, 14vw, 15rem);
			font-weight: 200;
			line-height: 0.92;
		}
		.ob-lock__notes {
			align-self: center;
			max-width: none;
		}
		.ob-lock__foot {
			grid-column: 1 / -1;
			padding-bottom: 18px;
		}
		.ob-note__names {
			font-size: 1.5rem;
		}
	}

	@media (min-width: 1100px) {
		.ob-app {
			display: grid;
			grid-template-columns: minmax(300px, 360px) minmax(0, 1fr);
			align-items: start;
			gap: 28px;
			max-width: 1260px;
			padding: 24px 32px 0;
		}
		.ob-info {
			position: sticky;
			top: 24px;
			display: flex;
			flex-direction: column;
			gap: 14px;
			max-height: calc(100dvh - 48px);
			overflow-y: auto;
			scrollbar-width: none;
			animation: ob-aside-in 0.8s 0.1s cubic-bezier(0.2, 0.9, 0.2, 1) both;
		}
		.ob-panel {
			min-width: 0;
		}
	}

	.ob-info__card,
	.ob-info__nav {
		border-radius: 28px;
		background: var(--ob-surface);
		box-shadow:
			0 0 0 1px rgba(28, 35, 51, 0.05),
			0 24px 48px -32px rgba(28, 35, 51, 0.4);
	}
	.ob-info__card {
		padding: 8px 8px 18px;
	}
	.ob-info__photo {
		position: relative;
		overflow: hidden;
		border-radius: 22px;
		aspect-ratio: 16 / 11;
		background: linear-gradient(150deg, #3a2f7c, #8a4a86 55%, #ff8a65);
	}
	.ob-info__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 28%;
	}
	.ob-info__initials {
		display: grid;
		height: 100%;
		place-items: center;
		color: #fff;
		font: 300 3.4rem/1 var(--ob-display);
		letter-spacing: -0.05em;
	}
	.ob-info__online {
		position: absolute;
		bottom: 10px;
		left: 10px;
		display: inline-flex;
		align-items: center;
		gap: 6px;
		padding: 4px 10px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.94);
		color: var(--ob-ink);
		font-size: 12px;
		font-weight: 650;
	}
	.ob-info__online i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: #1f9d63;
	}
	.ob-info__name {
		margin: 16px 12px 0;
		font: 600 1.85rem/1.02 var(--ob-display);
		letter-spacing: -0.05em;
	}
	.ob-info__name .ob-amp {
		font-weight: 300;
	}
	.ob-info__meta {
		margin: 6px 12px 0;
		color: var(--ob-ink-3);
		font-size: 13px;
	}
	.ob-info__facts {
		display: grid;
		gap: 8px;
		margin: 14px 12px 0;
		padding: 14px 0 0;
		border-top: 1px solid var(--ob-line);
		list-style: none;
	}
	.ob-info__facts li {
		display: flex;
		align-items: flex-start;
		gap: 10px;
		color: var(--ob-ink-2);
		font-size: 13.5px;
		line-height: 1.4;
	}
	.ob-info__facts :global(.ob-icon) {
		color: var(--ob-primary);
	}
	.ob-info__members {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 14px 12px 0;
		padding: 0;
		list-style: none;
	}
	.ob-info__members li {
		display: flex;
		align-items: center;
		gap: 7px;
		padding: 3px 11px 3px 3px;
		border-radius: 999px;
		background: #f2f3f9;
		color: var(--ob-ink-3);
		font-size: 11.5px;
	}
	.ob-info__members :global(.ob-ava) {
		width: 26px;
		height: 26px;
		font-size: 11px;
	}
	.ob-info__members span:last-child {
		display: grid;
		line-height: 1.2;
	}
	.ob-info__members strong {
		color: var(--ob-ink);
		font-size: 12.5px;
	}
	.ob-info__nav {
		display: grid;
		padding: 8px;
	}
	.ob-info__navtitle {
		padding: 8px 10px 6px;
		color: var(--ob-ink-3);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.ob-info__nav a {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 7px 10px 7px 7px;
		border-radius: 16px;
		color: var(--ob-ink);
		font-size: 14px;
		font-weight: 600;
		text-decoration: none;
		transition: background 0.2s ease;
	}
	.ob-info__nav a:hover {
		background: var(--ob-primary-soft);
	}
	.ob-info__nav a > :global(.ob-icon:last-child) {
		margin-left: auto;
		color: #9aa0b4;
	}
	.ob-info__navicon {
		display: grid;
		width: 32px;
		height: 32px;
		place-items: center;
		border-radius: 11px;
		background: var(--ob-primary-soft);
		color: var(--ob-primary-deep);
	}

	@media (min-width: 1100px) and (max-height: 960px) {
		.ob-info__photo {
			aspect-ratio: 16 / 9.5;
		}
		.ob-info__members {
			display: none;
		}
		.ob-info__nav a {
			padding-block: 5px;
		}
	}

	.ob-shared__card {
		padding: 16px;
		border-radius: 26px;
		background: var(--ob-surface);
		box-shadow:
			0 0 0 1px rgba(28, 35, 51, 0.05),
			0 24px 48px -32px rgba(28, 35, 51, 0.4);
	}
	.ob-shared__title {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--ob-ink-3);
		font-size: 11px;
		font-weight: 700;
		letter-spacing: 0.12em;
		text-transform: uppercase;
	}
	.ob-shared__title :global(.ob-icon) {
		color: var(--ob-primary);
	}
	.ob-shared__count {
		margin-left: auto;
		padding: 2px 8px;
		border-radius: 999px;
		background: var(--ob-primary-soft);
		color: var(--ob-primary-deep);
		letter-spacing: 0;
	}
	.ob-shared__pins {
		display: grid;
		gap: 8px;
		margin-top: 12px;
		padding: 0;
		list-style: none;
	}
	.ob-shared__pins li {
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 8px;
		border-radius: 16px;
		background: #f4f5fa;
	}
	.ob-shared__day {
		display: grid;
		width: 46px;
		height: 46px;
		place-items: center;
		border-radius: 14px;
		background: linear-gradient(150deg, var(--ob-primary), #8a63e6);
		color: #fff;
		font: 600 1.15rem/1 var(--ob-display);
		letter-spacing: -0.04em;
	}
	.ob-shared__what {
		display: grid;
		color: var(--ob-ink-3);
		font-size: 12.5px;
	}
	.ob-shared__what strong {
		color: var(--ob-ink);
		font-size: 14px;
	}
	.ob-shared__link {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 10px;
		padding: 8px 4px 0;
		color: var(--ob-primary-deep);
		font-size: 13.5px;
		font-weight: 650;
		text-decoration: none;
	}
	.ob-shared__media {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 4px;
		margin-top: 12px;
		overflow: hidden;
		border-radius: 16px;
	}
	.ob-shared__media button {
		padding: 0;
		overflow: hidden;
		border: 0;
		aspect-ratio: 1;
		background: #e7e2f3;
		cursor: zoom-in;
	}
	.ob-shared__media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.5s ease;
	}
	.ob-shared__media button:hover img {
		transform: scale(1.08);
	}
	.ob-shared__media button:focus-visible {
		outline-offset: -3px;
	}
	.ob-shared__card--accent {
		background:
			radial-gradient(120% 90% at 100% 0%, rgba(255, 138, 101, 0.5), rgba(255, 138, 101, 0) 60%),
			linear-gradient(150deg, #2b2e6e, #4343b8);
		color: #fff;
	}
	.ob-shared__hand {
		color: #ffd0bf;
		font: 700 1.3rem/1 var(--ob-hand);
		rotate: -3deg;
	}
	.ob-shared__copy {
		margin-top: 10px;
		font-size: 14px;
		line-height: 1.5;
	}
	.ob-shared__cta {
		display: inline-flex;
		align-items: center;
		gap: 8px;
		margin-top: 14px;
		padding: 10px 16px;
		border: 0;
		border-radius: 999px;
		background: #fff;
		color: var(--ob-primary-deep);
		font-size: 13.5px;
		font-weight: 700;
	}
	.ob-shared__cta:focus-visible {
		outline-color: #fff;
	}

	@media (min-width: 1560px) {
		.ob-app {
			grid-template-columns: 360px minmax(0, 1fr) 300px;
			gap: 28px;
			max-width: 1680px;
		}
		.ob-shared {
			position: sticky;
			top: 24px;
			display: flex;
			flex-direction: column;
			gap: 14px;
			animation: ob-shared-in 0.8s 0.2s cubic-bezier(0.2, 0.9, 0.2, 1) both;
		}
	}
	@media (min-width: 1800px) {
		.ob-app {
			grid-template-columns: 380px minmax(0, 1fr) 320px;
			gap: 36px;
			max-width: 1760px;
		}
		.ob-thread {
			padding: 40px 56px 48px;
		}
		.ob-hero {
			width: min(100%, 27rem);
		}
	}

	/* small / short phones */
	@media (max-width: 767px) {
		.ob-note__media {
			aspect-ratio: 2 / 1;
		}
	}
	@media (max-height: 900px) and (max-width: 1023px) {
		.ob-mini {
			display: none;
		}
	}
	@media (max-height: 760px) and (max-width: 1023px) {
		.ob-note__media {
			aspect-ratio: 2.4 / 1;
		}
		.ob-lock__clock {
			font-size: clamp(4rem, 18vw, 5.6rem);
		}
		.ob-lock__notes {
			padding-top: 10px;
		}
	}
	@media (max-width: 374px) {
		.ob-thread {
			padding-right: 8px;
			padding-left: 8px;
		}
		.ob-note__names {
			font-size: 1.18rem;
		}
		.ob-sticker__cell strong {
			font-size: 1.25rem;
		}
		.ob-sticker__cell span {
			font-size: 9.5px;
		}
		.ob-head__pill {
			display: none;
		}
	}

	/* long names */
	.obrolan-theme[data-names='l'] .ob-hero__names {
		font-size: clamp(1.5rem, 6.6vw, 2rem);
	}
	.obrolan-theme[data-names='xl'] .ob-hero__names {
		font-size: clamp(1.3rem, 5.6vw, 1.7rem);
	}
	.obrolan-theme[data-names='l'] .ob-note__names {
		font-size: 1.15rem;
	}
	.obrolan-theme[data-names='xl'] .ob-note__names {
		font-size: 1.02rem;
	}
	.obrolan-theme[data-names='l'] .ob-signoff__names {
		font-size: clamp(1.9rem, 8.5vw, 3.6rem);
	}
	.obrolan-theme[data-names='xl'] .ob-signoff__names {
		font-size: clamp(1.5rem, 6.4vw, 3rem);
	}
	.obrolan-theme[data-names='l'] .ob-info__name {
		font-size: 1.55rem;
	}
	.obrolan-theme[data-names='xl'] .ob-info__name {
		font-size: 1.3rem;
	}
	.obrolan-theme[data-names] .ob-morph__title {
		max-width: 80vw;
		font-size: 1.1rem;
		text-align: center;
	}

	/* ───────── keyframes ───────── */
	@keyframes ob-fade {
		from {
			opacity: 0;
		}
	}
	@keyframes ob-in-up {
		from {
			opacity: 0;
			transform: translateY(22px);
		}
	}
	@keyframes ob-wall-in {
		from {
			opacity: 0;
			transform: scale(1.08);
		}
	}
	@keyframes ob-drift {
		to {
			transform: translate3d(8vmax, 6vmax, 0) scale(1.08);
		}
	}
	@keyframes ob-digit {
		from {
			opacity: 0;
			transform: translateY(45%);
		}
	}
	@keyframes ob-note-in {
		from {
			opacity: 0;
			transform: translateY(-40px) scale(0.94);
		}
	}
	@keyframes ob-buzz {
		0%,
		100% {
			rotate: 0deg;
		}
		20% {
			rotate: -1.4deg;
		}
		40% {
			rotate: 1.2deg;
		}
		60% {
			rotate: -0.8deg;
		}
		80% {
			rotate: 0.5deg;
		}
	}
	@keyframes ob-breathe {
		50% {
			opacity: 0.5;
		}
	}
	@keyframes ob-out-up {
		to {
			opacity: 0;
			transform: translateY(-24px);
		}
	}
	@keyframes ob-out-down {
		to {
			opacity: 0;
			transform: translateY(30px);
		}
	}
	@keyframes ob-unlock {
		40% {
			transform: scale(1.15) rotate(-8deg);
		}
		to {
			opacity: 0;
			transform: scale(0.8) translateY(-20px);
		}
	}
	@keyframes ob-note-grow {
		to {
			transform: scale(1.03);
		}
	}
	@keyframes ob-morph {
		0% {
			opacity: 0;
			background: #fff;
			clip-path: var(--ob-clip, inset(32% 6% 26% 6% round 26px));
		}
		24% {
			opacity: 1;
			background: #fff;
		}
		72%,
		100% {
			opacity: 1;
			background: #eef1f7;
			clip-path: inset(0 0 0 0 round 0);
		}
	}
	@keyframes ob-morph-inner {
		0%,
		50% {
			opacity: 0;
			transform: translateY(14px) scale(0.96);
		}
		78%,
		100% {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes ob-head-in {
		from {
			opacity: 0;
			transform: translateY(-16px);
		}
	}
	@keyframes ob-aside-in {
		from {
			opacity: 0;
			transform: translateX(-24px);
		}
	}
	@keyframes ob-shared-in {
		from {
			opacity: 0;
			transform: translateX(24px);
		}
	}
	@keyframes ob-dot {
		0%,
		100% {
			opacity: 0.4;
			transform: translateY(0);
		}
		50% {
			opacity: 1;
			transform: translateY(-3px);
		}
	}
	@keyframes ob-typing {
		0% {
			opacity: 0;
			transform: scale(0.6);
		}
		18%,
		78% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
			transform: scale(0.85);
		}
	}
	@keyframes ob-pop {
		from {
			opacity: 0;
			transform: translateY(12px) scale(0.88);
		}
		to {
			opacity: 1;
			transform: none;
		}
	}
	@keyframes ob-tick {
		from {
			opacity: 0.2;
			transform: translateY(-40%);
		}
	}
	@keyframes ob-heartbeat {
		0%,
		60%,
		100% {
			transform: scale(1);
		}
		15% {
			transform: scale(1.18);
		}
		30% {
			transform: scale(0.96);
		}
		45% {
			transform: scale(1.1);
		}
	}
	@keyframes ob-eq {
		from {
			transform: scaleY(0.3);
		}
	}
	@keyframes ob-wave {
		from {
			transform: scaleY(0.45);
		}
	}
	@keyframes ob-photo-in {
		from {
			opacity: 0;
			transform: scale(0.96);
		}
	}

	/* ───────── reduced motion ───────── */
	@media (prefers-reduced-motion: reduce) {
		.obrolan-theme *,
		.obrolan-theme *::before,
		.obrolan-theme *::after {
			animation-duration: 0.01ms !important;
			animation-delay: 0ms !important;
			animation-iteration-count: 1 !important;
			transition-duration: 0.01ms !important;
		}
		.obrolan-theme [data-reveal]:not([data-msg]):not(.is-in) {
			opacity: 1;
			transform: none;
		}
		.obrolan-theme [data-msg] .ob-pop,
		.obrolan-theme [data-msg]:not(.is-in) .ob-pop {
			opacity: 1;
			animation: none;
		}
		.obrolan-theme .ob-typing {
			display: none;
		}
		.ob-blob,
		.ob-lock__hint,
		.ob-sticker__heart {
			animation: none;
		}
	}
</style>
