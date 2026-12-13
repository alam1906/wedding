<script lang="ts">
	import { onMount } from 'svelte';
	import type { Attachment } from 'svelte/attachments';
	import type { WeddingThemeProps } from '../../../model/wedding-theme.js';
	import { InvitationKit, formatStoryDate, pad } from '../../kit/invitation-kit.svelte.js';
	import { RsvpKit, attendanceLabel } from '../../kit/rsvp-kit.svelte.js';
	import DesktopIcon, { type DesktopIconName } from './DesktopIcon.svelte';

	let { wedding }: WeddingThemeProps = $props();
	const uid = $props.id();
	const kit = new InvitationKit(() => wedding);
	const rsvp = new RsvpKit(
		() => wedding.slug,
		() => kit.token
	);

	const PINK = '#ff5c8a';
	const TEAL = '#2dd4bf';
	const SUN = '#ffd23f';
	const INK = '#111111';
	const BOOT_MS = 1300;
	/** Zoom rectangles + maximise + fade before the cover unmounts. */
	const OPEN_MS = 1200;

	let booted = $state(false);
	let bootPercent = $state(0);
	let now = $state<Date | null>(null);
	let dialogEl = $state<HTMLElement>();
	let zoomStyle = $state('');
	let active = $state('home');
	let toastOn = $state(false);
	let toastTimer = 0;
	let zTop = 5;

	const timeFormat = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit' });
	const dayFormat = new Intl.DateTimeFormat('id-ID', {
		weekday: 'short',
		day: 'numeric',
		month: 'short'
	});
	const clockTime = $derived(now ? timeFormat.format(now).replace(':', '.') : '--.--');
	const clockDate = $derived(now ? dayFormat.format(now) : '');
	const brand = $derived(`${kit.groom.charAt(0)}&${kit.bride.charAt(0)} OS`);
	const longNames = $derived(kit.couple.length > 22);
	/** Longest single word in the names: headline sizes shrink so no word ever breaks mid-way. */
	const nameChars = $derived(
		Math.max(6, ...`${kit.groom} ${kit.bride}`.split(/\s+/).map((word) => word.length))
	);
	const slug = (value: string) =>
		value
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, '-')
			.replace(/^-|-$/g, '') || 'mempelai';

	const deskIcons: { name: DesktopIconName; tone: string; label: string }[] = [
		{ name: 'folder', tone: PINK, label: 'Mempelai' },
		{ name: 'note', tone: SUN, label: 'Tanggal.txt' },
		{ name: 'folder', tone: TEAL, label: 'Galeri' },
		{ name: 'trash', tone: PINK, label: 'Masa Lajang' }
	];

	type App = { key: string; label: string; icon: DesktopIconName; tone: string };
	const apps = $derived<App[]>([
		{ key: 'home', label: 'Beranda', icon: 'heart', tone: PINK },
		{ key: 'couple', label: 'Mempelai', icon: 'people', tone: TEAL },
		{ key: 'events', label: 'Acara', icon: 'calendar', tone: SUN },
		...(wedding.stories.length
			? [{ key: 'story', label: 'Kisah', icon: 'doc' as const, tone: SUN }]
			: []),
		...(wedding.gallery.length
			? [{ key: 'gallery', label: 'Galeri', icon: 'photos' as const, tone: TEAL }]
			: []),
		{ key: 'rsvp', label: 'RSVP', icon: 'form', tone: PINK },
		{ key: 'wishes', label: 'Ucapan', icon: 'chat', tone: TEAL },
		...(kit.showGifts ? [{ key: 'gift', label: 'Hadiah', icon: 'wallet' as const, tone: SUN }] : [])
	]);
	const sid = (key: string) => `${uid}-app-${key}`;
	const hid = (key: string) => `${uid}-h-${key}`;

	/** Month grid for the calendar app, in the event time zone. */
	const month = $derived.by(() => {
		const partsOf = (value: string) => {
			const date = new Date(value.replace(' ', 'T'));
			if (!value || Number.isNaN(date.getTime())) return null;
			const parts = new Intl.DateTimeFormat('en-US', {
				timeZone: 'Asia/Jakarta',
				year: 'numeric',
				month: 'numeric',
				day: 'numeric'
			}).formatToParts(date);
			const get = (type: string) => Number(parts.find((part) => part.type === type)?.value);
			return { year: get('year'), month: get('month'), day: get('day') };
		};
		const main = partsOf(kit.targetDate);
		if (!main) return null;
		const marked: number[] = [];
		for (const value of [wedding.akad, wedding.reception]) {
			const parts = value ? partsOf(value) : null;
			if (parts && parts.year === main.year && parts.month === main.month) marked.push(parts.day);
		}
		marked.push(main.day);
		const first = new Date(Date.UTC(main.year, main.month - 1, 1)).getUTCDay();
		const total = new Date(Date.UTC(main.year, main.month, 0)).getUTCDate();
		const cells: (number | null)[] = [
			...Array.from({ length: first }, () => null),
			...Array.from({ length: total }, (_, index) => index + 1)
		];
		while (cells.length % 7) cells.push(null);
		return { cells, marked, label: kit.calendar?.monthYear ?? '' };
	});

	const meterMax: Record<string, number> = { Hari: 365, Jam: 24, Menit: 60, Detik: 60 };

	onMount(() => kit.mount());
	onMount(() => rsvp.mount());
	onMount(() => {
		const tickClock = () => (now = new Date());
		tickClock();
		const clock = window.setInterval(tickClock, 1000);
		let frame = 0;
		if (kit.reducedMotion) {
			bootPercent = 100;
			booted = true;
		} else {
			const start = performance.now();
			const step = (time: number) => {
				const progress = Math.min(1, (time - start) / BOOT_MS);
				// Stutter a little at ~70%, like a real loader.
				const eased = progress < 0.55 ? progress * 1.25 : 0.69 + (progress - 0.55) * 0.69;
				bootPercent = Math.round(Math.min(1, eased) * 100);
				if (progress < 1) frame = requestAnimationFrame(step);
				else booted = true;
			};
			frame = requestAnimationFrame(step);
		}
		return () => {
			window.clearInterval(clock);
			window.clearTimeout(toastTimer);
			cancelAnimationFrame(frame);
		};
	});

	function openInvitation() {
		if (kit.opening || kit.opened) return;
		if (dialogEl && !kit.reducedMotion) {
			const rect = dialogEl.getBoundingClientRect();
			const vw = document.documentElement.clientWidth;
			const vh = window.innerHeight;
			zoomStyle = [
				`--zx:${(rect.width / vw).toFixed(4)}`,
				`--zy:${(rect.height / vh).toFixed(4)}`,
				`--tx:${(rect.left + rect.width / 2 - vw / 2).toFixed(1)}px`,
				`--ty:${(rect.top + rect.height / 2 - vh / 2).toFixed(1)}px`,
				`--ct:${rect.top.toFixed(1)}px`,
				`--cr:${(vw - rect.right).toFixed(1)}px`,
				`--cb:${(vh - rect.bottom).toFixed(1)}px`,
				`--cl:${rect.left.toFixed(1)}px`
			].join(';');
		}
		void kit.open({ delay: OPEN_MS });
	}

	async function copy(number: string) {
		await kit.copyAccount(number);
		toastOn = true;
		window.clearTimeout(toastTimer);
		toastTimer = window.setTimeout(() => (toastOn = false), 3200);
	}

	function go(event: MouseEvent, key: string) {
		const target = document.getElementById(sid(key));
		if (!target) return;
		event.preventDefault();
		target.scrollIntoView({ behavior: kit.reducedMotion ? 'auto' : 'smooth', block: 'start' });
		target.focus({ preventScroll: true });
	}

	/** Highlights the dock app whose window is in the middle of the viewport. */
	const trackSections: Attachment<HTMLElement> = (root) => {
		void apps.length;
		let observer: IntersectionObserver | undefined;
		const start = () => {
			if (!('IntersectionObserver' in window)) return;
			observer = new IntersectionObserver(
				(entries) => {
					for (const entry of entries)
						if (entry.isIntersecting) active = (entry.target as HTMLElement).dataset.app ?? '';
				},
				{ rootMargin: '-45% 0px -50% 0px' }
			);
			root.querySelectorAll<HTMLElement>('[data-app]').forEach((node) => observer?.observe(node));
		};
		queueMicrotask(start);
		return () => observer?.disconnect();
	};

	/** Windows can be dragged by their title bar on large pointer devices; resets on resize. */
	const draggable: Attachment<HTMLElement> = (bar) => {
		const win = bar.closest<HTMLElement>('.dt-win');
		if (!win) return;
		const query = window.matchMedia('(pointer: fine) and (min-width: 960px)');
		let pointer: number | null = null;
		let startX = 0;
		let startY = 0;
		let originX = 0;
		let originY = 0;
		let x = 0;
		let y = 0;
		let bounds = { minX: 0, maxX: 0, minY: 0, maxY: 0 };
		const sync = () => bar.classList.toggle('is-draggable', query.matches);
		const reset = () => {
			x = 0;
			y = 0;
			win.style.translate = '';
			win.style.zIndex = '';
			win.classList.remove('is-dragging');
			pointer = null;
		};
		const down = (event: PointerEvent) => {
			if (!query.matches || event.button !== 0) return;
			if ((event.target as Element).closest('button, a')) return;
			event.preventDefault();
			pointer = event.pointerId;
			bar.setPointerCapture(pointer);
			startX = event.clientX;
			startY = event.clientY;
			originX = x;
			originY = y;
			const rect = win.getBoundingClientRect();
			const vw = document.documentElement.clientWidth;
			const vh = window.innerHeight;
			// Keep at least part of the title bar reachable.
			bounds = {
				minX: x + (96 - rect.right),
				maxX: x + (vw - 96 - rect.left),
				minY: y + (48 - rect.top),
				maxY: y + (vh - 56 - rect.top)
			};
			zTop = zTop > 40 ? 6 : zTop + 1;
			win.style.zIndex = String(zTop);
			win.classList.add('is-dragging');
		};
		const move = (event: PointerEvent) => {
			if (event.pointerId !== pointer) return;
			x = Math.min(bounds.maxX, Math.max(bounds.minX, originX + event.clientX - startX));
			y = Math.min(bounds.maxY, Math.max(bounds.minY, originY + event.clientY - startY));
			win.style.translate = `${x}px ${y}px`;
		};
		const up = (event: PointerEvent) => {
			if (event.pointerId !== pointer) return;
			pointer = null;
			win.classList.remove('is-dragging');
		};
		const media = () => {
			sync();
			reset();
		};
		sync();
		bar.addEventListener('pointerdown', down);
		bar.addEventListener('pointermove', move);
		bar.addEventListener('pointerup', up);
		bar.addEventListener('pointercancel', up);
		bar.addEventListener('dblclick', reset);
		window.addEventListener('resize', reset);
		query.addEventListener('change', media);
		return () => {
			bar.removeEventListener('pointerdown', down);
			bar.removeEventListener('pointermove', move);
			bar.removeEventListener('pointerup', up);
			bar.removeEventListener('pointercancel', up);
			bar.removeEventListener('dblclick', reset);
			window.removeEventListener('resize', reset);
			query.removeEventListener('change', media);
		};
	};

	/** Moves the story document's fake scroll thumb with reading progress (rAF + passive scroll). */
	const docProgress: Attachment<HTMLElement> = (element) => {
		let frame = 0;
		const update = () => {
			frame = 0;
			const rect = element.getBoundingClientRect();
			const vh = window.innerHeight;
			const progress = (vh * 0.65 - rect.top) / Math.max(1, rect.height - vh * 0.3);
			element.style.setProperty('--p', Math.min(1, Math.max(0, progress)).toFixed(4));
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

{#snippet bar(file: string, tone: string = PINK)}
	<div
		class="dt-bar"
		class:is-dark={tone === INK}
		style:--tone={tone}
		aria-hidden="true"
		{@attach draggable}
	>
		<span class="dt-bar__btns"><i></i><i></i><i></i></span>
		<span class="dt-bar__grip"></span>
		<span class="dt-bar__title">{file}</span>
		<span class="dt-bar__grip"></span>
		<span class="dt-bar__spacer"></span>
	</div>
{/snippet}

<main class="dt-theme" style:--chars={nameChars}>
	<header class="dt-menubar" class:is-hidden={!booted}>
		<span class="dt-menubar__logo" aria-hidden="true"
			><DesktopIcon name="heart" tone={PINK} size={18} /></span
		>
		<span class="dt-menubar__brand" aria-hidden="true">{brand}</span>
		<span class="dt-menubar__menus" aria-hidden="true">
			<span>Berkas</span><span>Lihat</span><span>Cinta</span><span>Bantuan</span>
		</span>
		<span class="dt-menubar__fill"></span>
		{#if kit.targetDate && kit.countdown.days > 0}
			<span class="dt-menubar__chip">H-{kit.countdown.days}</span>
		{/if}
		{#if wedding.music_url && kit.opened}
			<button
				class="dt-menubar__music"
				type="button"
				onclick={kit.toggleMusic}
				aria-pressed={kit.playing}
				aria-label={kit.playing ? 'Jeda musik' : 'Putar musik'}
			>
				<DesktopIcon name={kit.playing ? 'sound' : 'mute'} tone={TEAL} size={20} />
			</button>
		{/if}
		<span class="dt-menubar__date" aria-hidden="true">{clockDate}</span>
		<time class="dt-menubar__clock" aria-hidden="true">{clockTime}</time>
	</header>

	{#if kit.coverVisible}
		<section
			class="dt-cover"
			class:is-booted={booted}
			class:is-leaving={kit.opening}
			aria-label="Sampul undangan"
		>
			<div class="dt-boot" class:is-done={booted} aria-hidden="true">
				<div class="dt-boot__logo"><DesktopIcon name="heart" tone={PINK} size={64} /></div>
				<p class="dt-boot__brand">{brand}</p>
				<p class="dt-boot__version">versi {kit.calendar ? kit.calendar.day : '00'}.cinta</p>
				<div class="dt-boot__track">
					<span style:transform="scaleX({bootPercent / 100})"></span>
				</div>
				<p class="dt-boot__status">memuat cinta… {bootPercent}%</p>
			</div>

			<ul class="dt-desk" aria-hidden="true">
				{#each deskIcons as icon, index (icon.label)}
					<li style:--i={index}>
						<span class="dt-desk__tile"><DesktopIcon name={icon.name} tone={icon.tone} /></span>
						<span class="dt-desk__label">{icon.label}</span>
					</li>
				{/each}
			</ul>

			<div class="dt-sticky" aria-hidden="true">
				<p class="dt-sticky__eyebrow">jangan lupa!</p>
				<p class="dt-sticky__day">{kit.calendar?.day ?? '♥'}</p>
				<p class="dt-sticky__month">{kit.calendar?.monthYear ?? ''}</p>
				<p class="dt-sticky__note">simpan tanggalnya ♥</p>
			</div>

			<div class="dt-widget" aria-hidden="true">
				{@render bar('detak.sys', INK)}
				<div class="dt-widget__body">
					<svg viewBox="0 0 200 48" preserveAspectRatio="none">
						<path
							class="dt-ecg-base"
							d="M0 26h52l8-14 10 30 10-34 8 18h30l6-8 8 8h68"
							pathLength="100"
						/>
						<path
							class="dt-ecg-run"
							d="M0 26h52l8-14 10 30 10-34 8 18h30l6-8 8 8h68"
							pathLength="100"
						/>
					</svg>
					<p>detak jantung: <strong>berdebar</strong></p>
				</div>
			</div>

			<div class="dt-cover__stage">
				<div class="dt-win dt-dialog" bind:this={dialogEl}>
					{@render bar(`Undangan Pernikahan — ${kit.couple}`, PINK)}
					<div class="dt-dialog__body">
						<div class="dt-dialog__photo">
							{#if wedding.cover_url}
								<img src={wedding.cover_url} alt="" width="480" height="600" />
							{:else}
								<span class="dt-dialog__mono">{kit.initials}</span>
							{/if}
							<span class="dt-dialog__badge" aria-hidden="true">
								<DesktopIcon name="heart" tone={PINK} size={28} />
							</span>
						</div>
						<div class="dt-dialog__text">
							<p class="dt-eyebrow">The Wedding of</p>
							<h1 class="dt-dialog__names" class:is-long={longNames}>
								{kit.groom} <span class="dt-amp">&amp;</span>
								{kit.bride}
							</h1>
							<p class="dt-dialog__date">{kit.eventDate.date}</p>
							<div class="dt-field">
								<p class="dt-field__label">Kepada Yth. Bapak/Ibu/Saudara/i</p>
								<p class="dt-field__value">{kit.recipient || 'Tamu Undangan'}</p>
							</div>
						</div>
					</div>
					<div class="dt-dialog__actions">
						<p class="dt-dialog__hint" aria-hidden="true">1 undangan baru untuk Anda</p>
						<button
							class="dt-btn dt-btn--sun dt-dialog__open"
							type="button"
							onclick={openInvitation}
							disabled={kit.opening}
						>
							Buka Undangan
						</button>
					</div>
				</div>
			</div>

			{#if kit.opening && !kit.reducedMotion}
				<div class="dt-zoom" style={zoomStyle} aria-hidden="true">
					{#each [0, 1, 2, 3] as step (step)}
						<span class="dt-zoom__rect" style:--n={step}></span>
					{/each}
					<div class="dt-zoom__max">
						<div class="dt-zoom__bar">
							<span class="dt-bar__btns"><i></i><i></i><i></i></span>
							<span class="dt-bar__grip"></span>
							<span class="dt-bar__title">{kit.couple} — layar penuh</span>
							<span class="dt-bar__grip"></span>
						</div>
						<div class="dt-zoom__inner">
							<DesktopIcon name="heart" tone={PINK} size={56} />
							<p>membuka undangan…</p>
						</div>
					</div>
				</div>
			{/if}
		</section>
	{/if}

	{#if kit.opened}
		{#if !kit.reducedMotion}<div class="dt-veil" aria-hidden="true"></div>{/if}

		<div class="dt-content" tabindex="-1" {@attach kit.reveal} {@attach trackSections}>
			<!-- Hero -->
			<section
				class="dt-cluster dt-hero"
				class:has-photo={!!wedding.cover_url}
				id={sid('home')}
				data-app="home"
				tabindex="-1"
				aria-label="Pembuka"
			>
				<div class="dt-win dt-hero__title" data-reveal>
					{@render bar('selamat-datang.txt', PINK)}
					<div class="dt-win__body">
						<p class="dt-eyebrow">Undangan Pernikahan</p>
						<h2 class="dt-hero__names" class:is-long={longNames}>
							<span>{kit.groom}</span>
							<span class="dt-amp">&amp;</span>
							<span>{kit.bride}</span>
						</h2>
						<p class="dt-hero__lead">
							Dengan penuh syukur dan sukacita, kami mengundang Bapak/Ibu/Saudara/i untuk turut
							merayakan hari bahagia kami.
						</p>
						<dl class="dt-props">
							<div>
								<dt>Tanggal</dt>
								<dd>{kit.eventDate.date}</dd>
							</div>
							<div>
								<dt>Waktu</dt>
								<dd>{kit.eventDate.time}</dd>
							</div>
							{#if kit.events[0].address}
								<div>
									<dt>Tempat</dt>
									<dd>{kit.events[0].address}</dd>
								</div>
							{/if}
						</dl>
					</div>
				</div>

				{#if wedding.cover_url}
					<div class="dt-win dt-hero__photo" data-reveal style:--d="120ms">
						{@render bar(`${slug(kit.groom)}-${slug(kit.bride)}.jpg`, TEAL)}
						<img src={wedding.cover_url} alt={kit.couple} width="1200" height="800" />
						<p class="dt-status" aria-hidden="true">
							<span>foto-sampul.jpg</span><span>♥ 100%</span>
						</p>
					</div>
				{/if}

				{#if wedding.quote}
					<div class="dt-win dt-note dt-hero__quote" data-reveal style:--d="220ms">
						{@render bar('catatan.txt', SUN)}
						<blockquote class="dt-win__body">{wedding.quote}</blockquote>
					</div>
				{/if}
			</section>

			<!-- Couple -->
			<section
				class="dt-cluster dt-couple"
				id={sid('couple')}
				data-app="couple"
				tabindex="-1"
				aria-labelledby={hid('couple')}
			>
				<div class="dt-win dt-couple__intro" data-reveal>
					{@render bar('mempelai.app', TEAL)}
					<div class="dt-win__body">
						<p class="dt-eyebrow">2 kontak · tersimpan selamanya</p>
						<h2 class="dt-h2" id={hid('couple')}>Mempelai</h2>
						<p class="dt-copy">
							Dua nama, satu cerita. Dengan restu kedua orang tua, kami melangkah bersama menuju
							babak baru kehidupan.
						</p>
					</div>
				</div>
				{#each kit.people as person, index (person.key)}
					<article
						class="dt-win dt-profile dt-profile--{person.key}"
						aria-label={person.role}
						data-reveal
						style:--d="{120 + index * 120}ms"
					>
						{@render bar(`${slug(person.name)}.profil`, index ? PINK : SUN)}
						<div class="dt-profile__photo">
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
								<span class="dt-profile__initial" aria-hidden="true">{person.name.charAt(0)}</span>
							{/if}
						</div>
						<div class="dt-profile__info">
							<p class="dt-tag" class:is-pink={index === 1}>{person.role}</p>
							<h3 class="dt-profile__name">{person.name}</h3>
							{#if person.parents}
								<p class="dt-profile__parents">
									<span>{person.relationship}</span>
									{person.parents}
								</p>
							{/if}
						</div>
					</article>
				{/each}
				<span class="dt-couple__amp" aria-hidden="true">&amp;</span>
			</section>

			<!-- Events -->
			<section
				class="dt-cluster dt-events"
				id={sid('events')}
				data-app="events"
				tabindex="-1"
				aria-labelledby={hid('events')}
			>
				<div class="dt-win dt-cal" data-reveal>
					{@render bar('acara.cal', PINK)}
					<div class="dt-win__body">
						<p class="dt-eyebrow">Kalender</p>
						<h2 class="dt-h2" id={hid('events')}>Waktu &amp; Tempat</h2>
						{#if month}
							<div class="dt-cal__sheet" aria-hidden="true">
								<p class="dt-cal__month">{month.label}</p>
								<div class="dt-cal__grid">
									{#each ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'] as weekday (weekday)}
										<span class="dt-cal__wd">{weekday}</span>
									{/each}
									{#each month.cells as day, index (index)}
										<span
											class="dt-cal__day"
											class:is-sunday={index % 7 === 0}
											class:is-marked={day !== null && month.marked.includes(day)}>{day ?? ''}</span
										>
									{/each}
								</div>
							</div>
						{/if}
						<p class="dt-cal__legend">
							<span class="dt-cal__dot" aria-hidden="true"></span>
							Hari bahagia kami — {kit.eventDate.date}
						</p>
					</div>
				</div>

				<div class="dt-win dt-agenda" data-reveal style:--d="140ms">
					{@render bar('agenda.list', TEAL)}
					<div class="dt-win__body">
						{#each kit.events as event (event.key)}
							<article class="dt-agenda__item">
								<p class="dt-agenda__time">{event.date.time}</p>
								<div class="dt-agenda__main">
									<h3 class="dt-h3">{event.label}</h3>
									{#if event.calendar}
										<p class="dt-agenda__cal">
											{event.calendar.weekday}
											{event.calendar.day}
											{event.calendar.monthYear}
										</p>
									{/if}
									<p class="dt-agenda__date">{event.date.date}</p>
									{#if event.address}
										<p class="dt-agenda__place">
											<DesktopIcon name="pin" tone={PINK} size={20} />
											<span>{event.address}</span>
										</p>
									{/if}
									{#if event.maps}
										<a
											class="dt-btn dt-btn--teal dt-btn--sm"
											href={event.maps}
											target="_blank"
											rel="noopener noreferrer">Buka Google Maps</a
										>
									{/if}
								</div>
							</article>
						{/each}
					</div>
				</div>

				{#if kit.targetDate}
					<div class="dt-win dt-monitor" data-reveal style:--d="220ms">
						{@render bar('pemantau-hari.sys', INK)}
						<div class="dt-win__body">
							<p class="dt-monitor__title">Menuju hari bahagia</p>
							<div class="dt-monitor__rows" role="timer" aria-label="Hitung mundur hari bahagia">
								{#each kit.countdownItems as item (item.label)}
									<div class="dt-monitor__row">
										<strong>{pad(item.value)}</strong>
										<span class="dt-monitor__label">{item.label}</span>
										<span class="dt-monitor__meter" aria-hidden="true">
											<span
												style:transform="scaleX({Math.min(
													1,
													item.value / (meterMax[item.label] ?? 60)
												)})"
											></span>
										</span>
									</div>
								{/each}
							</div>
							<div class="dt-monitor__pulse" aria-hidden="true">
								<svg viewBox="0 0 200 40" preserveAspectRatio="none">
									<path
										class="dt-ecg-base"
										d="M0 22h44l7-12 9 24 9-28 7 16h40l5-7 7 7h72"
										pathLength="100"
									/>
									<path
										class="dt-ecg-run"
										d="M0 22h44l7-12 9 24 9-28 7 16h40l5-7 7 7h72"
										pathLength="100"
									/>
								</svg>
								<span>detak jantung: berdebar</span>
							</div>
						</div>
					</div>
				{/if}
			</section>

			<!-- Story -->
			{#if wedding.stories.length}
				<section
					class="dt-cluster dt-story"
					id={sid('story')}
					data-app="story"
					tabindex="-1"
					aria-labelledby={hid('story')}
				>
					<div class="dt-win dt-doc" data-reveal {@attach docProgress}>
						{@render bar('kisah.doc', SUN)}
						<div class="dt-doc__toolbar" aria-hidden="true">
							<span class="dt-doc__font">Archivo · 12</span>
							<span class="dt-doc__tool"><b>B</b></span>
							<span class="dt-doc__tool"><i>I</i></span>
							<span class="dt-doc__tool"><u>U</u></span>
							<span class="dt-doc__tool is-on">♥</span>
							<span class="dt-doc__words">{wedding.stories.length} bab</span>
						</div>
						<div class="dt-doc__canvas">
							<div class="dt-doc__page">
								<p class="dt-eyebrow">Dokumen · ditulis berdua</p>
								<h2 class="dt-h2" id={hid('story')}>Kisah Kami</h2>
								<ol class="dt-doc__list">
									{#each wedding.stories as story, index (story.id)}
										<li class="dt-chapter" class:has-image={!!story.image_url} data-reveal>
											<div class="dt-chapter__text">
												<p class="dt-chapter__meta">
													<span>Bab {String(index + 1).padStart(2, '0')}</span>
													{#if story.date}<span>{formatStoryDate(story.date)}</span>{/if}
												</p>
												<h3 class="dt-h3">{story.title}</h3>
												<p class="dt-copy">{story.content}</p>
											</div>
											{#if story.image_url}
												<figure class="dt-chapter__image">
													<img
														src={story.image_url}
														alt=""
														loading="lazy"
														decoding="async"
														width="640"
														height="480"
													/>
												</figure>
											{/if}
										</li>
									{/each}
								</ol>
							</div>
							<div class="dt-doc__scroll" aria-hidden="true">
								<span class="dt-doc__arrow">▲</span>
								<span class="dt-doc__track"><span class="dt-doc__thumb"></span></span>
								<span class="dt-doc__arrow">▼</span>
							</div>
						</div>
					</div>
				</section>
			{/if}

			<!-- Gallery -->
			{#if wedding.gallery.length}
				<section
					class="dt-cluster dt-gallery"
					id={sid('gallery')}
					data-app="gallery"
					tabindex="-1"
					aria-labelledby={hid('gallery')}
				>
					<div class="dt-win dt-explorer" data-reveal>
						{@render bar('galeri.img', TEAL)}
						<div class="dt-explorer__head">
							<h2 class="dt-h2" id={hid('gallery')}>Galeri</h2>
							<p class="dt-explorer__path" aria-hidden="true">~/kenangan/galeri</p>
						</div>
						<div class="dt-explorer__main">
							<ul class="dt-explorer__side" aria-hidden="true">
								<li class="is-on"><DesktopIcon name="folder" tone={TEAL} size={22} />Galeri</li>
								<li><DesktopIcon name="folder" tone={PINK} size={22} />Mempelai</li>
								<li><DesktopIcon name="doc" tone={SUN} size={22} />Kisah</li>
								<li><DesktopIcon name="trash" tone={PINK} size={22} />Masa Lajang</li>
							</ul>
							<div class="dt-explorer__grid">
								{#each wedding.gallery as photo, index (index)}
									<button
										type="button"
										class="dt-thumb"
										data-reveal
										style:--d="{(index % 4) * 70}ms"
										aria-label={'Lihat foto galeri ' + (index + 1)}
										onclick={(event) => kit.showPhoto(index, event.currentTarget)}
									>
										<span class="dt-thumb__frame">
											<img
												src={photo.url}
												alt={'Foto ' + kit.couple + ' ' + (index + 1)}
												width="600"
												height="800"
												loading="lazy"
												decoding="async"
											/>
										</span>
										<span class="dt-thumb__name" aria-hidden="true"
											>foto-{String(index + 1).padStart(2, '0')}.jpg</span
										>
									</button>
								{/each}
							</div>
						</div>
						<p class="dt-status" aria-hidden="true">
							<span>{wedding.gallery.length} berkas</span><span>klik untuk membuka</span>
						</p>
					</div>
				</section>
			{/if}

			<!-- RSVP + wishes -->
			<div class="dt-cluster dt-reply">
				<section
					class="dt-win dt-form"
					id={sid('rsvp')}
					data-app="rsvp"
					tabindex="-1"
					aria-labelledby={hid('rsvp')}
					data-reveal
				>
					{@render bar('rsvp.form', PINK)}
					<div class="dt-win__body">
						<p class="dt-eyebrow">Formulir</p>
						<h2 class="dt-h2" id={hid('rsvp')}>Konfirmasi Kehadiran</h2>
						<div>
							{#if rsvp.loading}
								<p class="dt-loading" role="status">
									<span class="dt-loading__bar" aria-hidden="true"></span>Memuat data tamu...
								</p>
							{:else if !rsvp.token}
								<div class="dt-alert">
									<DesktopIcon name="info" tone={TEAL} size={40} />
									<div>
										<p class="dt-alert__title">Butuh tautan pribadi</p>
										<p>Gunakan tautan undangan pribadi Anda untuk mengisi RSVP.</p>
									</div>
								</div>
							{:else if !rsvp.guest}
								<div class="dt-alert is-error">
									<DesktopIcon name="info" tone={PINK} size={40} />
									<div>
										<p role="alert">{rsvp.errorMessage}</p>
										<button type="button" class="dt-btn dt-btn--sm" onclick={rsvp.loadGuest}
											>Coba lagi</button
										>
									</div>
								</div>
							{:else}
								<form class="dt-rsvp" onsubmit={rsvp.submit}>
									<label class="dt-label" for="{uid}-guest-name">Nama tamu</label>
									<input class="dt-input" id="{uid}-guest-name" value={rsvp.guest.name} readonly />
									<fieldset class="dt-choices" disabled={rsvp.sending}>
										<legend class="dt-label">Konfirmasi kehadiran</legend>
										<label class="dt-choice" class:chosen={rsvp.attendance === 'attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="attending"
												bind:group={rsvp.attendance}
												required
											/><span class="dt-choice__box" aria-hidden="true"
												><DesktopIcon name="check" size={18} /></span
											>Ya, saya hadir</label
										>
										<label class="dt-choice" class:chosen={rsvp.attendance === 'not_attending'}
											><input
												type="radio"
												name="{uid}-attendance"
												value="not_attending"
												bind:group={rsvp.attendance}
												required
											/><span class="dt-choice__box" aria-hidden="true"
												><DesktopIcon name="check" size={18} /></span
											>Maaf, tidak bisa hadir</label
										>
									</fieldset>
									<div class="dt-label-row">
										<label class="dt-label" for="{uid}-message">Ucapan &amp; Doa</label>
										<span class="dt-count">{rsvp.message.length}/1000</span>
									</div>
									<textarea
										class="dt-input"
										id="{uid}-message"
										rows="4"
										maxlength="1000"
										bind:value={rsvp.message}
										disabled={rsvp.sending}></textarea>
									<button type="submit" class="dt-btn dt-btn--pink" disabled={rsvp.sending}
										>{rsvp.sending ? 'Mengirim...' : 'Kirim RSVP'}</button
									>
									{#if rsvp.errorMessage}<p class="dt-msg is-error" role="alert">
											{rsvp.errorMessage}
										</p>{/if}
									{#if rsvp.feedback}<p class="dt-msg" role="status">{rsvp.feedback}</p>{/if}
								</form>
							{/if}
						</div>
					</div>
				</section>

				<section
					class="dt-win dt-chat"
					id={sid('wishes')}
					data-app="wishes"
					tabindex="-1"
					aria-labelledby={hid('wishes')}
					data-reveal
					style:--d="140ms"
				>
					{@render bar('buku-tamu.chat', TEAL)}
					<div class="dt-chat__head">
						<p class="dt-eyebrow">Buku tamu</p>
						<h2 class="dt-h2" id={hid('wishes')}>Ucapan &amp; Doa</h2>
					</div>
					<!-- svelte-ignore a11y_no_noninteractive_tabindex (Keyboard users must be able to scroll this region.) -->
					<div
						class="dt-chat__list"
						tabindex="0"
						role="region"
						aria-label="Daftar ucapan dan doa"
						{@attach rsvp.wishes}
					>
						{#each rsvp.messages as wish, index (index)}
							<article class="dt-bubble" style:--av={[PINK, TEAL, SUN][index % 3]}>
								<span class="dt-bubble__avatar" aria-hidden="true">{wish.name.charAt(0)}</span>
								<div class="dt-bubble__body">
									<div class="dt-bubble__head">
										<h3>{wish.name}</h3>
										<span class="dt-bubble__status" class:is-yes={wish.rsvp_status === 'attending'}
											>{attendanceLabel(wish.rsvp_status)}</span
										>
									</div>
									<p>{wish.message}</p>
								</div>
							</article>
						{/each}
						{#if rsvp.messagesLoading}<p class="dt-chat__note" role="status">
								Memuat ucapan...
							</p>{/if}
						{#if rsvp.messagesError}<p class="dt-chat__note" role="alert">{rsvp.messagesError}</p>
							<button type="button" class="dt-btn dt-btn--sm" onclick={rsvp.retryMessages}
								>Coba lagi</button
							>
						{:else if !rsvp.messagesLoading && !rsvp.messages.length}<p class="dt-chat__empty">
								Belum ada ucapan.
							</p>{/if}
					</div>
					<a class="dt-chat__compose" href="#{sid('rsvp')}" onclick={(event) => go(event, 'rsvp')}>
						<span>Tulis ucapan lewat rsvp.form</span>
						<span class="dt-chat__send" aria-hidden="true">↵</span>
					</a>
				</section>
			</div>

			<!-- Gift -->
			{#if kit.showGifts}
				<section
					class="dt-cluster dt-gift"
					id={sid('gift')}
					data-app="gift"
					tabindex="-1"
					aria-labelledby={hid('gift')}
				>
					<div class="dt-win dt-wallet" data-reveal>
						{@render bar('hadiah.wallet', SUN)}
						<div class="dt-win__body">
							<p class="dt-eyebrow">Dompet</p>
							<h2 class="dt-h2" id={hid('gift')}>Tanda Kasih</h2>
							<p class="dt-copy dt-wallet__intro">
								Doa restu Anda adalah karunia terindah. Bila berkenan memberi tanda kasih, dapat
								melalui:
							</p>
							<div class="dt-wallet__cards">
								{#each kit.gifts as gift, index (index)}
									<article class="dt-card" class:is-teal={index % 2 === 1} data-reveal>
										<div class="dt-card__top">
											<h3>{gift.provider || gift.name}</h3>
											<span class="dt-card__chip" aria-hidden="true"></span>
										</div>
										<p class="dt-card__number">{gift.number}</p>
										<div class="dt-card__foot">
											<p class="dt-card__owner">{gift.owner || gift.name}</p>
											<button
												type="button"
												class="dt-btn dt-btn--cream dt-btn--sm"
												onclick={() => copy(gift.number)}
												aria-label={`Salin nomor rekening ${gift.provider || gift.name}`}
												>Salin</button
											>
										</div>
									</article>
								{/each}
							</div>
						</div>
					</div>
					<p class="dt-sr" role="status">{kit.copyFeedback}</p>
				</section>
			{/if}

			<!-- Closing -->
			<footer class="dt-cluster dt-closing" data-app="closing" aria-labelledby={hid('closing')}>
				<div class="dt-win dt-bye" data-reveal>
					{@render bar('terima-kasih.txt', PINK)}
					<div class="dt-win__body">
						<span class="dt-bye__heart" aria-hidden="true"
							><DesktopIcon name="heart" tone={PINK} size={64} /></span
						>
						<h2 class="dt-h2" id={hid('closing')}>Terima Kasih</h2>
						<p class="dt-copy">
							Merupakan kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan
							hadir dan memberikan doa restu.
						</p>
						<p class="dt-bye__names">{kit.couple}</p>
						<p class="dt-bye__sys" aria-hidden="true">
							sesi disimpan dengan cinta · sampai jumpa di hari bahagia
						</p>
					</div>
				</div>
			</footer>
		</div>

		<nav class="dt-dock" aria-label="Navigasi undangan">
			{#each apps as app (app.key)}
				<a
					class="dt-dock__app dt-dock__app--{app.key}"
					class:is-active={active === app.key}
					href="#{sid(app.key)}"
					aria-current={active === app.key ? 'location' : undefined}
					onclick={(event) => go(event, app.key)}
				>
					<span class="dt-dock__icon"
						><DesktopIcon name={app.icon} tone={app.tone} size={26} /></span
					>
					<span class="dt-dock__label">{app.label}</span>
				</a>
			{/each}
		</nav>

		<div class="dt-toast" class:is-on={toastOn && !!kit.copyFeedback} aria-hidden="true">
			{@render bar('pemberitahuan', TEAL)}
			<p><DesktopIcon name="check" size={20} />{kit.copyFeedback}</p>
		</div>
	{/if}

	{#if wedding.gallery.length}
		<dialog class="dt-lightbox" aria-label="Galeri foto" {@attach kit.lightbox}>
			<div class="dt-viewer">
				<div class="dt-viewer__bar">
					<span class="dt-bar__btns" aria-hidden="true"><i></i><i></i><i></i></span>
					<p class="dt-viewer__title">
						foto-{String(kit.galleryIndex + 1).padStart(2, '0')}.jpg — Penampil Gambar
					</p>
					<button type="button" class="dt-viewer__close" onclick={kit.closePhoto}>
						<span aria-hidden="true">×</span> Tutup
					</button>
				</div>
				<div class="dt-viewer__stage">
					<img
						src={wedding.gallery[kit.galleryIndex]?.url}
						alt={`Foto ${kit.couple} ${kit.galleryIndex + 1}`}
					/>
				</div>
				<div class="dt-viewer__tools">
					{#if wedding.gallery.length > 1}
						<button
							type="button"
							class="dt-btn dt-btn--sm dt-btn--cream"
							onclick={kit.previousPhoto}
							><span aria-hidden="true">←</span>
							<span class="dt-viewer__word">Sebelumnya</span></button
						>
					{/if}
					<p class="dt-viewer__count">{kit.galleryIndex + 1} / {wedding.gallery.length}</p>
					{#if wedding.gallery.length > 1}
						<button type="button" class="dt-btn dt-btn--sm dt-btn--sun" onclick={kit.nextPhoto}
							><span class="dt-viewer__word">Berikutnya</span>
							<span aria-hidden="true">→</span></button
						>
					{/if}
				</div>
			</div>
		</dialog>
	{/if}

	{#if wedding.music_url}
		<audio src={wedding.music_url} loop preload="none" {@attach kit.music}></audio>
	{/if}
</main>

<style>
	@font-face {
		font-family: 'Desktop Archivo';
		src: url('/fonts/lantang/desktop-archivo.woff2') format('woff2');
		font-weight: 100 900;
		font-stretch: 62% 125%;
		font-style: normal;
		font-display: swap;
	}
	@font-face {
		font-family: 'Desktop Martian Mono';
		src: url('/fonts/lantang/desktop-martian-mono.woff2') format('woff2');
		font-weight: 100 800;
		font-stretch: 75% 112.5%;
		font-style: normal;
		font-display: swap;
	}

	/* ---------- tokens ---------- */
	.dt-theme {
		--ink: #111111;
		--lav: #c9b8ff;
		--lav-deep: #b49ff8;
		--cream: #fffdf5;
		--paper: #ffffff;
		--pink: #ff5c8a;
		--pink-soft: #ffd3df;
		--teal: #2dd4bf;
		--teal-soft: #c8f5ee;
		--sun: #ffd23f;
		--sun-soft: #fff1b8;
		--muted: #4a4458;
		--bw: 3px;
		--radius: 12px;
		--shadow: 5px 5px 0 var(--ink);
		--shadow-lg: 8px 8px 0 var(--ink);
		--display: 'Desktop Archivo', 'Archivo', 'Helvetica Neue', Arial, sans-serif;
		--mono: 'Desktop Martian Mono', ui-monospace, 'SFMono-Regular', Menlo, monospace;
		--bar-h: 38px;
		--menu-h: 40px;
		--ease-pop: cubic-bezier(0.22, 1.4, 0.36, 1);
		--ease-io: cubic-bezier(0.7, 0, 0.2, 1);

		position: relative;
		min-height: 100vh;
		min-height: 100dvh;
		color: var(--ink);
		font-family: var(--display);
		font-size: 16px;
		line-height: 1.55;
		background-color: var(--lav);
		background-image: radial-gradient(rgb(17 17 17 / 0.17) 1.3px, transparent 1.6px);
		background-size: 22px 22px;
		-webkit-font-smoothing: antialiased;
		overflow-x: clip;
	}
	.dt-theme :where(h1, h2, h3, p, ol, ul, dl, dd, figure, blockquote, fieldset) {
		margin: 0;
	}
	.dt-theme :where(img) {
		display: block;
		max-width: 100%;
	}
	.dt-theme :where(button, a, input, textarea, [tabindex='0']):focus-visible {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
		box-shadow: 0 0 0 6px var(--sun);
	}
	.dt-sr {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}

	/* ---------- shared bits ---------- */
	.dt-eyebrow {
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 600;
		font-stretch: 87.5%;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.dt-h2 {
		margin-top: 6px;
		font-size: clamp(2.1rem, 8.5vw, 3.6rem);
		font-weight: 900;
		font-stretch: 125%;
		line-height: 0.95;
		letter-spacing: -0.02em;
		text-wrap: balance;
	}
	.dt-h3 {
		font-size: 1.35rem;
		font-weight: 800;
		font-stretch: 115%;
		line-height: 1.1;
	}
	.dt-copy {
		font-size: 1.0625rem;
		line-height: 1.65;
		color: #2a2633;
	}
	.dt-amp {
		display: inline-grid;
		place-items: center;
		width: 1.05em;
		height: 1.05em;
		margin-inline: 0.04em;
		border: var(--bw) solid var(--ink);
		border-radius: 50%;
		background: var(--pink);
		font-family: var(--mono);
		font-size: 0.6em;
		font-weight: 800;
		font-stretch: 100%;
		line-height: 1;
		vertical-align: 0.12em;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.dt-tag {
		display: inline-block;
		padding: 5px 10px 4px;
		border: 2.5px solid var(--ink);
		border-radius: 999px;
		background: var(--sun);
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 700;
		font-stretch: 87.5%;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}
	.dt-tag.is-pink {
		background: var(--pink);
	}

	/* ---------- buttons ---------- */
	.dt-btn {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 8px;
		min-height: 48px;
		padding: 12px 22px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--sun);
		color: var(--ink);
		font-family: var(--display);
		font-size: 1rem;
		font-weight: 800;
		font-stretch: 112%;
		line-height: 1;
		text-decoration: none;
		cursor: pointer;
		box-shadow: 4px 4px 0 var(--ink);
		transition:
			transform 0.14s ease,
			box-shadow 0.14s ease;
	}
	.dt-btn:hover:not(:disabled) {
		transform: translate(-2px, -2px);
		box-shadow: 6px 6px 0 var(--ink);
	}
	.dt-btn:active:not(:disabled) {
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--ink);
	}
	.dt-btn:disabled {
		cursor: progress;
		opacity: 0.75;
	}
	.dt-btn--sm {
		min-height: 42px;
		padding: 9px 16px;
		font-size: 0.9rem;
		box-shadow: 3px 3px 0 var(--ink);
	}
	.dt-btn--pink {
		background: var(--pink);
	}
	.dt-btn--teal {
		background: var(--teal);
	}
	.dt-btn--cream {
		background: var(--cream);
	}

	/* ---------- window chrome ---------- */
	.dt-win {
		position: relative;
		min-width: 0;
		border: var(--bw) solid var(--ink);
		border-radius: var(--radius);
		background: var(--cream);
		box-shadow: var(--shadow);
	}
	.dt-win__body {
		padding: 22px 20px 26px;
	}
	.dt-bar,
	.dt-viewer__bar {
		display: flex;
		align-items: center;
		gap: 10px;
		height: var(--bar-h);
		padding: 0 12px;
		border-bottom: var(--bw) solid var(--ink);
		border-radius: calc(var(--radius) - var(--bw)) calc(var(--radius) - var(--bw)) 0 0;
		background: var(--tone, var(--pink));
		color: var(--ink);
		font-family: var(--mono);
		font-size: 11.5px;
		font-weight: 700;
		font-stretch: 87.5%;
		user-select: none;
		-webkit-user-select: none;
	}
	.dt-bar.is-dark {
		color: var(--cream);
	}
	.dt-bar:global(.is-draggable) {
		cursor: grab;
	}
	.dt-win:global(.is-dragging) {
		box-shadow: 12px 12px 0 var(--ink);
	}
	.dt-win:global(.is-dragging) .dt-bar {
		cursor: grabbing;
	}
	.dt-bar__btns {
		display: flex;
		flex: none;
		gap: 5px;
	}
	.dt-bar__btns i {
		width: 13px;
		height: 13px;
		border: 2.5px solid var(--ink);
		border-radius: 4px;
		background: var(--cream);
	}
	.dt-bar__btns i:nth-child(2) {
		background: var(--sun);
	}
	.dt-bar__btns i:nth-child(3) {
		background: var(--ink);
	}
	.dt-bar.is-dark .dt-bar__btns i {
		border-color: var(--cream);
		background: var(--ink);
	}
	.dt-bar.is-dark .dt-bar__btns i:nth-child(1) {
		background: var(--pink);
	}
	.dt-bar__grip {
		flex: 1 1 0;
		min-width: 8px;
		height: 12px;
		background: repeating-linear-gradient(to bottom, currentColor 0 2px, transparent 2px 4.5px);
		opacity: 0.85;
	}
	.dt-bar__title {
		flex: 0 1 auto;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.dt-bar__spacer {
		flex: none;
		width: 0;
	}
	.dt-status {
		display: flex;
		justify-content: space-between;
		gap: 12px;
		padding: 8px 14px;
		border-top: var(--bw) solid var(--ink);
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		color: var(--muted);
	}

	/* ---------- menu bar ---------- */
	.dt-menubar {
		position: fixed;
		inset: 0 0 auto;
		z-index: 60;
		display: flex;
		align-items: center;
		gap: 10px;
		height: var(--menu-h);
		padding: 0 12px;
		border-bottom: var(--bw) solid var(--ink);
		background: var(--cream);
		font-family: var(--mono);
		font-size: 11.5px;
		font-weight: 600;
		font-stretch: 87.5%;
		white-space: nowrap;
		transition: transform 0.4s var(--ease-pop);
	}
	.dt-menubar.is-hidden {
		transform: translateY(-110%);
	}
	.dt-menubar__logo {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border: 2.5px solid var(--ink);
		border-radius: 7px;
		background: var(--sun);
	}
	.dt-menubar__brand {
		font-family: var(--display);
		font-size: 14px;
		font-weight: 900;
		font-stretch: 120%;
	}
	.dt-menubar__menus {
		display: none;
		gap: 18px;
		margin-left: 10px;
	}
	.dt-menubar__fill {
		flex: 1;
	}
	.dt-menubar__chip {
		padding: 3px 8px;
		border: 2.5px solid var(--ink);
		border-radius: 999px;
		background: var(--pink);
		font-weight: 700;
	}
	.dt-menubar__music {
		display: grid;
		place-items: center;
		width: 32px;
		height: 30px;
		padding: 0;
		border: 2.5px solid var(--ink);
		border-radius: 8px;
		background: var(--cream);
		cursor: pointer;
	}
	.dt-menubar__music[aria-pressed='true'] {
		background: var(--teal-soft);
	}
	.dt-menubar__date {
		display: none;
	}
	.dt-menubar__clock {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	/* ---------- cover ---------- */
	.dt-cover {
		position: fixed;
		inset: 0;
		z-index: 40;
		display: flex;
		flex-direction: column;
		overflow-y: auto;
		padding: calc(var(--menu-h) + 18px) 16px 28px;
		background-color: var(--lav);
		background-image: radial-gradient(rgb(17 17 17 / 0.17) 1.3px, transparent 1.6px);
		background-size: 22px 22px;
	}
	.dt-boot {
		position: fixed;
		inset: 0;
		z-index: 80;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 10px;
		padding: 24px;
		background: var(--sun);
		transition:
			opacity 0.35s ease,
			visibility 0s linear 0.35s;
	}
	.dt-boot.is-done {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.dt-boot__logo {
		display: grid;
		place-items: center;
		width: 104px;
		height: 104px;
		margin-bottom: 10px;
		border: var(--bw) solid var(--ink);
		border-radius: 26px;
		background: var(--cream);
		box-shadow: var(--shadow-lg);
		animation: dt-beat 0.9s ease-in-out infinite;
	}
	.dt-boot__brand {
		font-size: 2.4rem;
		font-weight: 900;
		font-stretch: 125%;
		line-height: 1;
		letter-spacing: -0.02em;
	}
	.dt-boot__version,
	.dt-boot__status {
		font-family: var(--mono);
		font-size: 12px;
		font-stretch: 87.5%;
	}
	.dt-boot__track {
		width: min(300px, 76vw);
		height: 26px;
		margin-top: 18px;
		padding: 3px;
		border: var(--bw) solid var(--ink);
		border-radius: 8px;
		background: var(--cream);
		box-shadow: 4px 4px 0 var(--ink);
		overflow: hidden;
	}
	.dt-boot__track span {
		display: block;
		height: 100%;
		border-radius: 4px;
		background: repeating-linear-gradient(-45deg, var(--pink) 0 10px, #ff86a8 10px 20px);
		transform-origin: left;
		transform: scaleX(0);
	}
	.dt-boot__status {
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.dt-desk {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 6px;
		padding: 0;
		margin: 0 auto 18px;
		width: min(100%, 420px);
		list-style: none;
	}
	.dt-desk li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 6px;
		text-align: center;
	}
	.dt-desk__tile {
		display: grid;
		place-items: center;
		width: 54px;
		height: 54px;
	}
	.dt-desk__tile :global(svg) {
		width: 46px;
		height: 46px;
	}
	.dt-desk__label {
		max-width: 100%;
		padding: 2px 6px;
		border-radius: 4px;
		background: var(--cream);
		border: 2px solid var(--ink);
		font-family: var(--mono);
		font-size: 10px;
		font-weight: 600;
		font-stretch: 80%;
		line-height: 1.3;
		white-space: nowrap;
	}
	.dt-sticky,
	.dt-widget {
		display: none;
	}

	.dt-cover__stage {
		flex: 1;
		display: grid;
		place-items: center;
	}
	.dt-dialog {
		width: min(100%, 680px);
		box-shadow: var(--shadow-lg);
	}
	.dt-dialog__body {
		display: grid;
		gap: 18px;
		padding: 18px 18px 6px;
	}
	.dt-dialog__photo {
		position: relative;
		aspect-ratio: 16 / 9;
		border: var(--bw) solid var(--ink);
		border-radius: 8px;
		background: var(--teal);
	}
	.dt-dialog__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 30%;
		border-radius: 5px;
	}
	.dt-dialog__mono {
		display: grid;
		place-items: center;
		height: 100%;
		font-size: 3rem;
		font-weight: 900;
		font-stretch: 125%;
	}
	.dt-dialog__badge {
		position: absolute;
		right: -12px;
		bottom: -14px;
		display: grid;
		place-items: center;
		width: 48px;
		height: 48px;
		border: var(--bw) solid var(--ink);
		border-radius: 50%;
		background: var(--sun);
		box-shadow: 3px 3px 0 var(--ink);
		transform: rotate(-10deg);
	}
	.dt-dialog__names {
		margin: 6px 0 10px;
		font-size: min(clamp(2.3rem, 11vw, 3.4rem), calc((100vw - 84px) / (var(--chars) * 0.82)));
		font-weight: 900;
		font-stretch: 125%;
		line-height: 0.98;
		letter-spacing: -0.025em;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}
	.dt-dialog__names.is-long {
		font-size: min(clamp(1.8rem, 8vw, 2.5rem), calc((100vw - 84px) / (var(--chars) * 0.82)));
	}
	.dt-dialog__date {
		font-family: var(--mono);
		font-size: 12.5px;
		font-weight: 600;
		font-stretch: 87.5%;
	}
	.dt-field {
		margin-top: 16px;
	}
	.dt-field__label {
		margin-bottom: 6px;
		font-size: 0.875rem;
		color: var(--muted);
	}
	.dt-field__value {
		padding: 10px 12px;
		border: var(--bw) solid var(--ink);
		border-radius: 8px;
		background: var(--paper);
		box-shadow: inset 3px 3px 0 rgb(17 17 17 / 0.12);
		font-size: 1.1rem;
		font-weight: 800;
		font-stretch: 110%;
		overflow-wrap: anywhere;
	}
	.dt-dialog__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 16px 18px 18px;
	}
	.dt-dialog__hint {
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		color: var(--muted);
	}
	.dt-dialog__hint::before {
		content: '';
		display: inline-block;
		width: 8px;
		height: 8px;
		margin-right: 8px;
		border-radius: 50%;
		background: var(--pink);
		box-shadow: 0 0 0 2px var(--ink);
		animation: dt-blink 1.2s steps(2) infinite;
	}
	.dt-dialog__open {
		flex: 1 1 auto;
		min-height: 54px;
		font-size: 1.1rem;
	}

	/* cover entrance: runs once the boot screen is done */
	.dt-cover:not(.is-booted) .dt-desk li,
	.dt-cover:not(.is-booted) .dt-dialog,
	.dt-cover:not(.is-booted) .dt-sticky,
	.dt-cover:not(.is-booted) .dt-widget {
		opacity: 0;
	}
	.dt-cover.is-booted .dt-desk li {
		animation: dt-pop 0.5s var(--ease-pop) both;
		animation-delay: calc(80ms + var(--i) * 70ms);
	}
	.dt-cover.is-booted .dt-dialog {
		animation: dt-window-in 0.6s var(--ease-pop) 0.32s both;
	}
	.dt-cover.is-booted .dt-sticky {
		animation: dt-pop 0.5s var(--ease-pop) 0.55s both;
	}
	.dt-cover.is-booted .dt-widget {
		animation: dt-pop 0.5s var(--ease-pop) 0.65s both;
	}

	/* opening: zoom rectangles, then the window maximises */
	.dt-cover.is-leaving .dt-desk,
	.dt-cover.is-leaving .dt-sticky,
	.dt-cover.is-leaving .dt-widget {
		opacity: 0;
		transform: scale(0.94);
		transition:
			opacity 0.3s ease,
			transform 0.3s ease;
	}
	.dt-cover.is-leaving .dt-dialog__open {
		opacity: 1;
		transform: translate(4px, 4px);
		box-shadow: 0 0 0 var(--ink);
	}
	.dt-zoom {
		position: fixed;
		inset: 0;
		z-index: 45;
		pointer-events: none;
	}
	.dt-zoom__rect {
		position: absolute;
		inset: 0;
		border: var(--bw) solid var(--ink);
		border-radius: 12px;
		opacity: 0;
		transform: translate(var(--tx), var(--ty)) scale(var(--zx), var(--zy));
		animation: dt-zoom-rect 0.5s var(--ease-io) both;
		animation-delay: calc(60ms + var(--n) * 85ms);
	}
	.dt-zoom__rect:nth-child(even) {
		border-style: dashed;
	}
	.dt-zoom__max {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		background: var(--cream);
		clip-path: inset(var(--ct) var(--cr) var(--cb) var(--cl) round 12px);
		animation:
			dt-appear 1ms linear 0.5s both,
			dt-maximise 0.46s var(--ease-io) 0.5s both;
	}
	.dt-zoom__bar {
		position: absolute;
		inset: var(--menu-h) 0 auto;
		display: flex;
		align-items: center;
		gap: 10px;
		height: var(--bar-h);
		padding: 0 12px;
		border-bottom: var(--bw) solid var(--ink);
		background: var(--pink);
		font-family: var(--mono);
		font-size: 11.5px;
		font-weight: 700;
		font-stretch: 87.5%;
		animation: dt-fade-out 0.25s ease 1s both;
	}
	.dt-zoom__inner {
		display: grid;
		justify-items: center;
		gap: 14px;
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
		font-stretch: 87.5%;
		animation: dt-fade-inout 0.7s ease 0.62s both;
	}
	.dt-zoom__inner :global(svg) {
		animation: dt-beat 0.6s ease-in-out infinite;
	}
	.dt-veil {
		position: fixed;
		inset: 0;
		z-index: 45;
		background: var(--cream);
		pointer-events: none;
		animation: dt-veil 0.5s ease 0.05s both;
	}

	/* ---------- content ---------- */
	.dt-content {
		display: flex;
		flex-direction: column;
		gap: 64px;
		width: min(100%, 1240px);
		margin: 0 auto;
		padding: calc(var(--menu-h) + 24px) 16px 132px;
	}
	.dt-content:focus {
		outline: none;
	}
	.dt-cluster {
		position: relative;
		display: grid;
		gap: 22px;
		scroll-margin-top: calc(var(--menu-h) + 20px);
	}
	.dt-cluster:focus,
	.dt-win:focus {
		outline: none;
	}
	.dt-theme [data-reveal] {
		transition:
			opacity 0.45s ease,
			transform 0.65s var(--ease-pop);
		transition-delay: var(--d, 0ms);
	}
	.dt-theme [data-reveal]:not(.is-in) {
		opacity: 0;
		transform: translateY(26px) scale(0.95);
	}

	/* hero */
	.dt-hero__names {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		column-gap: 0.18em;
		margin: 10px 0 16px;
		font-size: min(clamp(3rem, 15vw, 6.6rem), calc((100vw - 84px) / (var(--chars) * 0.82)));
		font-weight: 900;
		font-stretch: 125%;
		line-height: 0.92;
		letter-spacing: -0.035em;
		overflow-wrap: anywhere;
	}
	.dt-hero__names.is-long {
		font-size: min(clamp(2.2rem, 10vw, 4.4rem), calc((100vw - 84px) / (var(--chars) * 0.82)));
	}
	.dt-hero__names .dt-amp {
		font-size: 0.5em;
	}
	.dt-hero__lead {
		max-width: 34ch;
		font-size: 1.125rem;
		line-height: 1.55;
	}
	.dt-props {
		display: grid;
		margin-top: 22px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--paper);
		overflow: hidden;
	}
	.dt-props div {
		display: grid;
		grid-template-columns: 82px 1fr;
		gap: 12px;
		padding: 11px 14px;
	}
	.dt-props div + div {
		border-top: 2px dashed rgb(17 17 17 / 0.35);
	}
	.dt-props dt {
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 600;
		font-stretch: 87.5%;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
		padding-top: 3px;
	}
	.dt-props dd {
		font-weight: 700;
		line-height: 1.4;
	}
	.dt-hero__photo {
		overflow: hidden;
	}
	.dt-hero__photo img {
		width: 100%;
		aspect-ratio: 4 / 5;
		object-fit: cover;
		object-position: 50% 30%;
	}
	.dt-hero__photo .dt-status {
		background: var(--cream);
	}
	.dt-note {
		background: var(--sun-soft);
	}
	.dt-note blockquote {
		position: relative;
		font-size: 1.05rem;
		line-height: 1.7;
	}
	.dt-note blockquote::before {
		content: '“';
		display: block;
		height: 0.55em;
		font-size: 4rem;
		font-weight: 900;
		line-height: 1;
		color: var(--pink);
		-webkit-text-stroke: 2px var(--ink);
	}

	/* couple */
	.dt-couple__intro .dt-copy {
		margin-top: 14px;
		max-width: 46ch;
	}
	.dt-profile {
		overflow: hidden;
	}
	.dt-profile__photo {
		aspect-ratio: 4 / 5;
		border-bottom: var(--bw) solid var(--ink);
		background: var(--teal-soft);
		background-image: repeating-linear-gradient(
			45deg,
			rgb(17 17 17 / 0.08) 0 2px,
			transparent 2px 12px
		);
	}
	.dt-profile--bride .dt-profile__photo {
		background-color: var(--pink-soft);
	}
	.dt-profile__photo img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		object-position: 50% 28%;
	}
	.dt-profile__initial {
		display: grid;
		place-items: center;
		height: 100%;
		font-size: 9rem;
		font-weight: 900;
		font-stretch: 125%;
		line-height: 1;
		color: var(--cream);
		-webkit-text-stroke: 4px var(--ink);
		paint-order: stroke fill;
		text-shadow: 6px 6px 0 var(--ink);
	}
	.dt-profile__info {
		padding: 18px 20px 24px;
	}
	.dt-profile__name {
		margin: 12px 0 10px;
		font-size: min(clamp(2rem, 9vw, 2.8rem), calc((100vw - 84px) / (var(--chars) * 0.82)));
		font-weight: 900;
		font-stretch: 125%;
		line-height: 0.98;
		letter-spacing: -0.02em;
		overflow-wrap: anywhere;
	}
	.dt-profile__parents {
		color: #2a2633;
		line-height: 1.5;
	}
	.dt-profile__parents span {
		display: block;
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--muted);
	}
	.dt-couple__amp {
		display: none;
	}

	/* calendar */
	.dt-cal__sheet {
		margin-top: 20px;
		padding: 14px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--paper);
	}
	.dt-cal__month {
		margin-bottom: 10px;
		font-size: 1.15rem;
		font-weight: 800;
		font-stretch: 115%;
		text-transform: capitalize;
	}
	.dt-cal__grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: 4px;
		text-align: center;
	}
	.dt-cal__wd {
		padding-bottom: 6px;
		font-family: var(--mono);
		font-size: 10px;
		font-weight: 700;
		font-stretch: 80%;
		text-transform: uppercase;
		color: var(--muted);
	}
	.dt-cal__day {
		display: grid;
		place-items: center;
		aspect-ratio: 1;
		border-radius: 8px;
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 600;
		font-stretch: 87.5%;
		font-variant-numeric: tabular-nums;
	}
	.dt-cal__day.is-sunday {
		color: #c8164c;
	}
	.dt-cal__day.is-marked {
		position: relative;
		border: var(--bw) solid var(--ink);
		background: var(--pink);
		color: var(--ink);
		font-weight: 800;
		box-shadow: 3px 3px 0 var(--ink);
		animation: dt-beat 1.6s ease-in-out infinite;
	}
	.dt-cal__legend {
		display: flex;
		align-items: center;
		gap: 10px;
		margin-top: 14px;
		font-weight: 700;
		line-height: 1.35;
	}
	.dt-cal__dot {
		flex: none;
		width: 16px;
		height: 16px;
		border: 2.5px solid var(--ink);
		border-radius: 5px;
		background: var(--pink);
	}

	/* agenda */
	.dt-agenda .dt-win__body {
		display: grid;
		gap: 16px;
	}
	.dt-agenda__item {
		display: grid;
		gap: 12px;
		padding: 16px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--paper);
	}
	.dt-agenda__item + .dt-agenda__item {
		background: var(--teal-soft);
	}
	.dt-agenda__time {
		align-self: start;
		justify-self: start;
		padding: 5px 10px;
		border: 2.5px solid var(--ink);
		border-radius: 8px;
		background: var(--sun);
		font-family: var(--mono);
		font-size: 13px;
		font-weight: 700;
		font-stretch: 87.5%;
	}
	.dt-agenda__main {
		display: grid;
		gap: 6px;
		justify-items: start;
	}
	.dt-agenda__cal {
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--muted);
	}
	.dt-agenda__date {
		font-weight: 600;
	}
	.dt-agenda__place {
		display: flex;
		gap: 8px;
		align-items: flex-start;
		margin: 2px 0 8px;
		line-height: 1.45;
	}
	.dt-agenda__place :global(svg) {
		margin-top: 1px;
	}

	/* system monitor */
	.dt-monitor {
		background: #1c1a22;
		color: var(--cream);
	}
	.dt-monitor__title {
		margin-bottom: 14px;
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 700;
		font-stretch: 87.5%;
		letter-spacing: 0.08em;
		text-transform: uppercase;
		color: var(--sun);
	}
	.dt-monitor__rows {
		display: grid;
		gap: 12px;
	}
	.dt-monitor__row {
		display: grid;
		grid-template-columns: 4.6rem 4.4rem 1fr;
		align-items: center;
		gap: 12px;
	}
	.dt-monitor__row strong {
		font-family: var(--mono);
		font-size: 1.6rem;
		font-weight: 800;
		font-stretch: 87.5%;
		font-variant-numeric: tabular-nums;
		text-align: right;
	}
	.dt-monitor__label {
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: #d8d2e6;
	}
	.dt-monitor__meter {
		height: 16px;
		padding: 2px;
		border: 2.5px solid var(--cream);
		border-radius: 5px;
		overflow: hidden;
	}
	.dt-monitor__meter span {
		display: block;
		height: 100%;
		border-radius: 2px;
		background: repeating-linear-gradient(90deg, var(--teal) 0 6px, transparent 6px 8px);
		transform-origin: left;
		transition: transform 0.5s ease;
	}
	.dt-monitor__row:nth-child(1) .dt-monitor__meter span {
		background: repeating-linear-gradient(90deg, var(--pink) 0 6px, transparent 6px 8px);
	}
	.dt-monitor__row:nth-child(4) .dt-monitor__meter span {
		background: repeating-linear-gradient(90deg, var(--sun) 0 6px, transparent 6px 8px);
	}
	.dt-monitor__pulse {
		display: grid;
		gap: 6px;
		margin-top: 18px;
		padding-top: 14px;
		border-top: 2px dashed rgb(255 253 245 / 0.35);
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		color: #d8d2e6;
	}
	.dt-monitor__pulse svg,
	.dt-widget svg {
		width: 100%;
		height: 40px;
	}
	.dt-monitor__pulse path,
	.dt-widget path {
		fill: none;
		stroke: var(--pink);
		stroke-width: 3px;
		stroke-linejoin: round;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
	}
	.dt-monitor__pulse .dt-ecg-base,
	.dt-widget .dt-ecg-base {
		stroke: rgb(255 253 245 / 0.22);
	}
	.dt-monitor__pulse .dt-ecg-run,
	.dt-widget .dt-ecg-run {
		stroke-dasharray: 30 70;
		animation: dt-ecg 2.2s linear infinite;
	}

	/* story document */
	.dt-doc {
		overflow: hidden;
	}
	.dt-doc__toolbar {
		display: flex;
		align-items: center;
		gap: 6px;
		padding: 8px 12px;
		border-bottom: var(--bw) solid var(--ink);
		background: var(--cream);
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
	}
	.dt-doc__font {
		padding: 4px 8px;
		border: 2px solid var(--ink);
		border-radius: 6px;
		background: var(--paper);
	}
	.dt-doc__tool {
		display: grid;
		place-items: center;
		width: 26px;
		height: 26px;
		border: 2px solid var(--ink);
		border-radius: 6px;
		background: var(--paper);
		font-family: var(--display);
		font-size: 13px;
	}
	.dt-doc__tool.is-on {
		background: var(--pink);
	}
	.dt-doc__words {
		margin-left: auto;
		color: var(--muted);
	}
	.dt-doc__canvas {
		position: relative;
		display: grid;
		grid-template-columns: 1fr 22px;
		background: var(--lav-deep);
		background-image: radial-gradient(rgb(17 17 17 / 0.14) 1px, transparent 1.3px);
		background-size: 14px 14px;
	}
	.dt-doc__page {
		margin: 14px 0 14px 12px;
		padding: 26px 20px 30px;
		border: var(--bw) solid var(--ink);
		border-radius: 6px;
		background: var(--paper);
		box-shadow: 4px 4px 0 var(--ink);
	}
	.dt-doc__list {
		display: grid;
		gap: 34px;
		margin-top: 28px;
		padding: 0;
		list-style: none;
	}
	.dt-chapter {
		display: grid;
		gap: 16px;
	}
	.dt-chapter + .dt-chapter {
		padding-top: 30px;
		border-top: 2px dashed rgb(17 17 17 / 0.3);
	}
	.dt-chapter__meta {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin-bottom: 10px;
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 600;
		font-stretch: 87.5%;
		text-transform: uppercase;
		letter-spacing: 0.05em;
	}
	.dt-chapter__meta span:first-child {
		padding: 2px 8px;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--sun);
	}
	.dt-chapter__meta span + span {
		padding-top: 4px;
		color: var(--muted);
	}
	.dt-chapter .dt-h3 {
		margin-bottom: 8px;
	}
	.dt-chapter__image {
		border: var(--bw) solid var(--ink);
		border-radius: 8px;
		overflow: hidden;
		box-shadow: 4px 4px 0 var(--ink);
	}
	.dt-chapter__image img {
		width: 100%;
		aspect-ratio: 4 / 3;
		object-fit: cover;
	}
	.dt-doc__scroll {
		display: grid;
		grid-template-rows: auto 1fr auto;
		border-left: var(--bw) solid var(--ink);
		background: var(--cream);
		font-size: 9px;
		text-align: center;
	}
	.dt-doc__arrow {
		padding: 3px 0;
		border-bottom: 2px solid var(--ink);
	}
	.dt-doc__arrow:last-child {
		border-top: 2px solid var(--ink);
		border-bottom: 0;
	}
	.dt-doc__track {
		position: relative;
		margin: 3px;
		background: repeating-linear-gradient(45deg, rgb(17 17 17 / 0.12) 0 2px, transparent 2px 6px);
	}
	.dt-doc__thumb {
		position: absolute;
		inset: 0 0 auto;
		height: 16%;
		border: 2.5px solid var(--ink);
		border-radius: 4px;
		background: var(--sun);
		transform: translateY(calc(var(--p, 0) * 525%));
	}

	/* gallery explorer */
	.dt-explorer {
		overflow: hidden;
	}
	.dt-explorer__head {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px;
		padding: 20px 20px 16px;
		border-bottom: var(--bw) solid var(--ink);
	}
	.dt-explorer__path {
		padding: 6px 10px;
		border: 2.5px solid var(--ink);
		border-radius: 8px;
		background: var(--paper);
		font-family: var(--mono);
		font-size: 11.5px;
		font-stretch: 87.5%;
	}
	.dt-explorer__side {
		display: none;
	}
	.dt-explorer__grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 18px 14px;
		padding: 18px 16px 22px;
		background: var(--paper);
	}
	.dt-thumb {
		display: grid;
		gap: 8px;
		justify-items: center;
		padding: 0;
		border: 0;
		background: none;
		color: inherit;
		cursor: zoom-in;
		border-radius: 10px;
	}
	.dt-thumb__frame {
		display: block;
		width: 100%;
		aspect-ratio: 1;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		overflow: hidden;
		background: var(--lav);
		box-shadow: 4px 4px 0 var(--ink);
		transition:
			transform 0.18s ease,
			box-shadow 0.18s ease;
	}
	.dt-thumb__frame img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: transform 0.4s ease;
	}
	.dt-thumb:hover .dt-thumb__frame {
		transform: translate(-2px, -2px) rotate(-1deg);
		box-shadow: 6px 6px 0 var(--ink);
	}
	.dt-thumb:hover img {
		transform: scale(1.05);
	}
	.dt-thumb__name {
		padding: 2px 8px;
		border-radius: 5px;
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
	}
	.dt-thumb:hover .dt-thumb__name,
	.dt-thumb:focus-visible .dt-thumb__name {
		background: var(--teal);
	}

	/* rsvp + chat */
	.dt-form .dt-h2,
	.dt-chat .dt-h2 {
		font-size: clamp(1.9rem, 7.5vw, 2.6rem);
	}
	.dt-form .dt-h2 {
		margin-bottom: 20px;
	}
	.dt-loading {
		display: grid;
		gap: 10px;
		font-family: var(--mono);
		font-size: 12px;
		font-stretch: 87.5%;
	}
	.dt-loading__bar {
		height: 18px;
		border: var(--bw) solid var(--ink);
		border-radius: 6px;
		background: repeating-linear-gradient(-45deg, var(--teal) 0 8px, var(--cream) 8px 16px);
		background-size: 200% 100%;
		animation: dt-stripes 1s linear infinite;
	}
	.dt-alert {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 14px;
		align-items: start;
		padding: 16px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--teal-soft);
		box-shadow: 4px 4px 0 var(--ink);
		line-height: 1.5;
	}
	.dt-alert.is-error {
		background: var(--pink-soft);
	}
	.dt-alert .dt-btn {
		margin-top: 12px;
	}
	.dt-alert__title {
		margin-bottom: 4px;
		font-weight: 900;
		font-stretch: 115%;
	}
	.dt-rsvp {
		display: grid;
		gap: 10px;
	}
	.dt-label {
		font-family: var(--mono);
		font-size: 11px;
		font-weight: 700;
		font-stretch: 87.5%;
		letter-spacing: 0.06em;
		text-transform: uppercase;
	}
	.dt-label-row {
		display: flex;
		justify-content: space-between;
		margin-top: 8px;
	}
	.dt-count {
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		color: var(--muted);
	}
	.dt-input {
		width: 100%;
		padding: 12px 14px;
		border: var(--bw) solid var(--ink);
		border-radius: 8px;
		background: var(--paper);
		color: var(--ink);
		font: inherit;
		box-shadow: inset 3px 3px 0 rgb(17 17 17 / 0.1);
		box-sizing: border-box;
	}
	.dt-input[readonly] {
		background: var(--cream);
		font-weight: 700;
	}
	textarea.dt-input {
		min-height: 120px;
		resize: vertical;
	}
	.dt-choices {
		display: grid;
		gap: 10px;
		margin: 10px 0 0;
		padding: 0;
		border: 0;
	}
	.dt-choices legend {
		margin-bottom: 10px;
		padding: 0;
	}
	.dt-choice {
		position: relative;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 12px 14px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--paper);
		font-weight: 700;
		cursor: pointer;
		box-shadow: 3px 3px 0 var(--ink);
		transition: transform 0.12s ease;
	}
	.dt-choice input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}
	.dt-choice__box {
		display: grid;
		place-items: center;
		flex: none;
		width: 28px;
		height: 28px;
		border: var(--bw) solid var(--ink);
		border-radius: 7px;
		background: var(--cream);
	}
	.dt-choice__box :global(svg) {
		opacity: 0;
		transform: scale(0.4);
		transition:
			opacity 0.15s ease,
			transform 0.25s var(--ease-pop);
	}
	.dt-choice.chosen {
		background: var(--sun-soft);
	}
	.dt-choice.chosen .dt-choice__box {
		background: var(--teal);
	}
	.dt-choice.chosen .dt-choice__box :global(svg) {
		opacity: 1;
		transform: none;
	}
	.dt-choice:has(input:focus-visible) {
		outline: 3px solid var(--ink);
		outline-offset: 3px;
		box-shadow: 0 0 0 6px var(--sun);
	}
	.dt-rsvp > .dt-btn {
		margin-top: 12px;
		justify-self: start;
	}
	.dt-msg {
		padding: 10px 12px;
		border: 2.5px solid var(--ink);
		border-radius: 8px;
		background: var(--teal-soft);
		font-weight: 600;
	}
	.dt-msg.is-error {
		background: var(--pink-soft);
	}

	.dt-chat {
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.dt-chat__head {
		padding: 20px 20px 16px;
		border-bottom: var(--bw) solid var(--ink);
	}
	.dt-chat__list {
		display: flex;
		flex-direction: column;
		gap: 14px;
		max-height: 26rem;
		min-height: 12rem;
		padding: 18px 16px;
		overflow-y: auto;
		overscroll-behavior: contain;
		background: var(--paper);
		background-image: radial-gradient(rgb(17 17 17 / 0.09) 1px, transparent 1.3px);
		background-size: 16px 16px;
		scrollbar-color: var(--ink) var(--cream);
	}
	.dt-bubble {
		display: grid;
		grid-template-columns: 38px 1fr;
		gap: 10px;
		align-items: start;
	}
	.dt-bubble__avatar {
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		border: var(--bw) solid var(--ink);
		border-radius: 10px;
		background: var(--av);
		font-weight: 900;
		font-stretch: 120%;
	}
	.dt-bubble__body {
		min-width: 0;
		padding: 10px 14px 12px;
		border: var(--bw) solid var(--ink);
		border-radius: 4px 12px 12px 12px;
		background: var(--cream);
		box-shadow: 3px 3px 0 var(--ink);
	}
	.dt-bubble__head {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 4px 8px;
		margin-bottom: 4px;
	}
	.dt-bubble h3 {
		font-size: 0.98rem;
		font-weight: 800;
		overflow-wrap: anywhere;
	}
	.dt-bubble__status {
		padding: 1px 7px;
		border: 2px solid var(--ink);
		border-radius: 999px;
		background: var(--lav);
		font-family: var(--mono);
		font-size: 10px;
		font-stretch: 87.5%;
	}
	.dt-bubble__status.is-yes {
		background: var(--teal);
	}
	.dt-bubble p {
		line-height: 1.5;
		overflow-wrap: anywhere;
	}
	.dt-chat__note,
	.dt-chat__empty {
		font-family: var(--mono);
		font-size: 12px;
		font-stretch: 87.5%;
		text-align: center;
		color: var(--muted);
	}
	.dt-chat__empty {
		margin: auto;
		padding: 18px;
		border: 2.5px dashed var(--ink);
		border-radius: 10px;
		background: var(--cream);
	}
	.dt-chat__compose {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		margin: 0;
		padding: 12px 14px;
		border-top: var(--bw) solid var(--ink);
		color: var(--muted);
		font-family: var(--mono);
		font-size: 12px;
		font-stretch: 87.5%;
		text-decoration: none;
	}
	.dt-chat__compose:hover {
		background: var(--sun-soft);
		color: var(--ink);
	}
	.dt-chat__send {
		display: grid;
		place-items: center;
		width: 34px;
		height: 34px;
		border: var(--bw) solid var(--ink);
		border-radius: 8px;
		background: var(--pink);
		color: var(--ink);
		font-size: 16px;
		font-weight: 700;
	}

	/* gift wallet */
	.dt-wallet__intro {
		margin-top: 14px;
		max-width: 52ch;
	}
	.dt-wallet__cards {
		display: grid;
		gap: 20px;
		margin-top: 24px;
	}
	.dt-card {
		display: grid;
		gap: 14px;
		padding: 18px;
		border: var(--bw) solid var(--ink);
		border-radius: 14px;
		background: var(--pink);
		background-image:
			radial-gradient(circle at 110% -10%, rgb(255 253 245 / 0.35) 0 34%, transparent 34.5%),
			repeating-linear-gradient(-45deg, rgb(17 17 17 / 0.06) 0 2px, transparent 2px 10px);
		box-shadow: var(--shadow);
	}
	.dt-card.is-teal {
		background-color: var(--teal);
	}
	.dt-card__top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.dt-card h3 {
		font-size: 1.1rem;
		font-weight: 900;
		font-stretch: 115%;
	}
	.dt-card__chip {
		flex: none;
		width: 40px;
		height: 30px;
		border: 2.5px solid var(--ink);
		border-radius: 6px;
		background:
			linear-gradient(var(--ink), var(--ink)) 50% 0 / 2px 100% no-repeat,
			linear-gradient(var(--ink), var(--ink)) 0 50% / 100% 2px no-repeat,
			var(--sun);
	}
	.dt-card__number {
		font-family: var(--mono);
		font-size: clamp(1.15rem, 5.5vw, 1.5rem);
		font-weight: 700;
		font-stretch: 87.5%;
		letter-spacing: 0.08em;
		overflow-wrap: anywhere;
	}
	.dt-card__foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}
	.dt-card__owner {
		font-weight: 700;
		overflow-wrap: anywhere;
	}

	/* closing */
	.dt-bye {
		text-align: center;
	}
	.dt-bye .dt-win__body {
		display: grid;
		justify-items: center;
		gap: 14px;
		padding-block: 34px 30px;
	}
	.dt-bye__heart :global(svg) {
		animation: dt-beat 1.2s ease-in-out infinite;
	}
	.dt-bye .dt-copy {
		max-width: 44ch;
	}
	.dt-bye__names {
		font-size: 1.5rem;
		font-weight: 900;
		font-stretch: 125%;
	}
	.dt-bye__sys {
		margin-top: 6px;
		padding: 6px 12px;
		border: 2px dashed var(--ink);
		border-radius: 8px;
		font-family: var(--mono);
		font-size: 11px;
		font-stretch: 87.5%;
		color: var(--muted);
	}

	/* dock */
	.dt-dock {
		position: fixed;
		left: 50%;
		bottom: max(10px, env(safe-area-inset-bottom));
		z-index: 55;
		display: flex;
		gap: 2px;
		width: max-content;
		max-width: calc(100vw - 16px);
		padding: 5px;
		border: var(--bw) solid var(--ink);
		border-radius: 16px;
		background: var(--cream);
		box-shadow: var(--shadow);
		transform: translateX(-50%);
		animation: dt-dock-in 0.6s var(--ease-pop) 0.35s both;
	}
	.dt-dock__app {
		display: grid;
		justify-items: center;
		gap: 3px;
		min-width: 44px;
		padding: 5px 4px 4px;
		border: 2.5px solid transparent;
		border-radius: 10px;
		color: var(--ink);
		text-decoration: none;
	}
	.dt-dock__app--home {
		display: none;
	}
	.dt-dock__icon {
		display: grid;
		place-items: center;
		transition: transform 0.2s var(--ease-pop);
	}
	.dt-dock__app:hover .dt-dock__icon {
		transform: translateY(-3px) scale(1.08);
	}
	.dt-dock__label {
		font-family: var(--mono);
		font-size: 9.5px;
		font-weight: 600;
		font-stretch: 75%;
		line-height: 1.1;
	}
	.dt-dock__app.is-active {
		border-color: var(--ink);
		background: var(--sun);
	}

	/* toast */
	.dt-toast {
		position: fixed;
		left: 12px;
		right: 12px;
		bottom: calc(max(10px, env(safe-area-inset-bottom)) + 84px);
		z-index: 58;
		max-width: 360px;
		margin-inline: auto;
		border: var(--bw) solid var(--ink);
		border-radius: var(--radius);
		background: var(--cream);
		box-shadow: var(--shadow);
		opacity: 0;
		visibility: hidden;
		transform: translateY(16px) scale(0.96);
		transition:
			opacity 0.2s ease,
			transform 0.35s var(--ease-pop),
			visibility 0s linear 0.35s;
	}
	.dt-toast.is-on {
		opacity: 1;
		visibility: visible;
		transform: none;
		transition-delay: 0s;
	}
	.dt-toast p {
		display: flex;
		gap: 10px;
		align-items: center;
		padding: 12px 14px;
		font-weight: 700;
	}

	/* lightbox viewer */
	.dt-lightbox {
		width: min(94vw, 980px);
		max-width: none;
		max-height: none;
		margin: auto;
		padding: 0;
		border: 0;
		background: transparent;
		overflow: visible;
	}
	.dt-lightbox::backdrop {
		background-color: rgb(201 184 255 / 0.9);
		background-image: radial-gradient(rgb(17 17 17 / 0.2) 1.3px, transparent 1.6px);
		background-size: 22px 22px;
	}
	.dt-lightbox[open] .dt-viewer {
		animation: dt-window-in 0.45s var(--ease-pop) both;
	}
	.dt-viewer {
		--tone: var(--teal);
		border: var(--bw) solid var(--ink);
		border-radius: var(--radius);
		background: var(--cream);
		box-shadow: var(--shadow-lg);
		overflow: hidden;
		font-family: var(--display);
		color: var(--ink);
	}
	.dt-viewer__bar {
		border-radius: 0;
		height: auto;
		min-height: 46px;
	}
	.dt-viewer__title {
		flex: 1;
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.dt-viewer__close {
		display: inline-flex;
		align-items: center;
		gap: 6px;
		min-height: 34px;
		padding: 4px 12px;
		border: 2.5px solid var(--ink);
		border-radius: 8px;
		background: var(--cream);
		color: var(--ink);
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		font-stretch: 87.5%;
		cursor: pointer;
	}
	.dt-viewer__close span {
		font-size: 18px;
		line-height: 1;
	}
	.dt-viewer__stage {
		display: grid;
		place-items: center;
		padding: 12px;
		background-color: #f3f0fa;
		background-image: conic-gradient(#e4ddf7 25%, transparent 0 50%, #e4ddf7 0 75%, transparent 0);
		background-size: 24px 24px;
	}
	.dt-viewer__stage img {
		max-width: 100%;
		max-height: calc(100dvh - 210px);
		border: var(--bw) solid var(--ink);
		border-radius: 6px;
		object-fit: contain;
	}
	.dt-viewer__tools {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 12px;
		border-top: var(--bw) solid var(--ink);
	}
	.dt-viewer__count {
		white-space: nowrap;
		font-family: var(--mono);
		font-size: 12px;
		font-weight: 700;
		font-stretch: 87.5%;
		font-variant-numeric: tabular-nums;
	}

	/* ---------- keyframes ---------- */
	@keyframes dt-pop {
		from {
			opacity: 0;
			transform: translateY(14px) scale(0.85);
		}
	}
	@keyframes dt-window-in {
		from {
			opacity: 0;
			transform: scale(0.88) translateY(18px);
		}
	}
	@keyframes dt-beat {
		0%,
		100% {
			transform: scale(1);
		}
		15% {
			transform: scale(1.08);
		}
		30% {
			transform: scale(0.98);
		}
		45% {
			transform: scale(1.05);
		}
	}
	@keyframes dt-blink {
		50% {
			opacity: 0;
		}
	}
	@keyframes dt-zoom-rect {
		0% {
			opacity: 1;
			transform: translate(var(--tx), var(--ty)) scale(var(--zx), var(--zy));
		}
		80% {
			opacity: 1;
		}
		100% {
			opacity: 0;
			transform: none;
		}
	}
	@keyframes dt-fade-out {
		to {
			opacity: 0;
		}
	}
	@keyframes dt-appear {
		from {
			opacity: 0;
		}
	}
	@keyframes dt-maximise {
		to {
			clip-path: inset(0 0 0 0 round 0);
		}
	}
	@keyframes dt-fade-inout {
		0% {
			opacity: 0;
			transform: translateY(8px);
		}
		30%,
		70% {
			opacity: 1;
			transform: none;
		}
		100% {
			opacity: 0;
		}
	}
	@keyframes dt-veil {
		to {
			opacity: 0;
			visibility: hidden;
		}
	}
	@keyframes dt-dock-in {
		from {
			opacity: 0;
			transform: translate(-50%, 140%);
		}
	}
	@keyframes dt-ecg {
		from {
			stroke-dashoffset: 100;
		}
		to {
			stroke-dashoffset: 0;
		}
	}
	@keyframes dt-stripes {
		to {
			background-position: -45px 0;
		}
	}

	/* ---------- tablet / desktop ---------- */
	@media (max-width: 479px) {
		.dt-viewer__word {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
			white-space: nowrap;
		}
		.dt-viewer__tools .dt-btn {
			min-width: 56px;
			font-size: 1.2rem;
		}
	}
	@media (max-width: 599px) and (max-height: 740px) {
		.dt-desk {
			display: none;
		}
		.dt-dialog__photo {
			aspect-ratio: 21 / 9;
		}
		.dt-dialog__hint {
			display: none;
		}
		.dt-dialog__names {
			font-size: min(clamp(2rem, 10vw, 2.6rem), calc((100vw - 84px) / (var(--chars) * 0.82)));
		}
		.dt-field {
			margin-top: 12px;
		}
	}

	@media (min-width: 600px) {
		.dt-menubar__date {
			display: inline;
			color: var(--muted);
		}
		.dt-dock__app--home {
			display: grid;
		}
		.dt-dock__app {
			min-width: 58px;
			padding-inline: 6px;
		}
		.dt-dock__label {
			font-size: 10px;
		}
		.dt-explorer__grid {
			grid-template-columns: repeat(3, 1fr);
		}
		.dt-wallet__cards {
			grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
		}
		.dt-dialog__body {
			grid-template-columns: 200px 1fr;
			align-items: start;
			gap: 26px;
			padding: 26px 26px 8px;
		}
		.dt-dialog__photo {
			aspect-ratio: 4 / 5;
		}
		.dt-dialog__actions {
			padding: 18px 26px 24px;
		}
		.dt-dialog__open {
			flex: 0 0 auto;
		}
		.dt-toast {
			left: auto;
			right: 24px;
			bottom: 110px;
			width: 340px;
		}
	}

	@media (min-width: 960px) {
		.dt-theme {
			--shadow: 6px 6px 0 var(--ink);
			--shadow-lg: 10px 10px 0 var(--ink);
		}
		.dt-menubar {
			gap: 14px;
			padding: 0 18px;
		}
		.dt-menubar__menus {
			display: flex;
		}
		.dt-win__body {
			padding: 30px 34px 34px;
		}
		.dt-cover {
			padding: calc(var(--menu-h) + 24px) 40px 40px;
		}
		.dt-desk {
			position: absolute;
			top: calc(var(--menu-h) + 28px);
			left: 28px;
			grid-template-columns: 1fr;
			gap: 22px;
			width: 104px;
			margin: 0;
		}
		.dt-desk__tile {
			width: 64px;
			height: 64px;
		}
		.dt-desk__tile :global(svg) {
			width: 56px;
			height: 56px;
		}
		.dt-desk__label {
			font-size: 11px;
		}
		.dt-sticky {
			position: absolute;
			top: calc(var(--menu-h) + 44px);
			right: 56px;
			display: grid;
			width: 190px;
			padding: 18px 18px 20px;
			border: var(--bw) solid var(--ink);
			border-radius: 4px 4px 18px 4px;
			background: var(--sun);
			box-shadow: var(--shadow);
			rotate: 3deg;
		}
		.dt-sticky__eyebrow,
		.dt-sticky__note,
		.dt-sticky__month {
			font-family: var(--mono);
			font-size: 11px;
			font-weight: 600;
			font-stretch: 87.5%;
		}
		.dt-sticky__eyebrow {
			text-transform: uppercase;
			letter-spacing: 0.08em;
		}
		.dt-sticky__day {
			font-size: 5rem;
			font-weight: 900;
			font-stretch: 125%;
			line-height: 0.95;
			letter-spacing: -0.04em;
		}
		.dt-sticky__month {
			text-transform: capitalize;
			font-size: 13px;
		}
		.dt-sticky__note {
			margin-top: 10px;
			padding-top: 10px;
			border-top: 2px dashed var(--ink);
		}
		.dt-widget {
			position: absolute;
			right: 48px;
			bottom: 48px;
			display: block;
			width: 240px;
			border: var(--bw) solid var(--ink);
			border-radius: var(--radius);
			background: #1c1a22;
			color: var(--cream);
			box-shadow: var(--shadow);
		}
		.dt-widget__body {
			padding: 10px 14px 14px;
			font-family: var(--mono);
			font-size: 11px;
			font-stretch: 87.5%;
		}
		.dt-widget strong {
			color: var(--pink);
		}
		.dt-dialog__body {
			grid-template-columns: 230px 1fr;
		}
		.dt-dialog__names {
			font-size: min(3.5rem, calc(380px / (var(--chars) * 0.82)));
		}
		.dt-dialog__names.is-long {
			font-size: min(2.6rem, calc(380px / (var(--chars) * 0.82)));
		}

		.dt-content {
			gap: 120px;
			padding: calc(var(--menu-h) + 56px) 48px 170px;
		}
		.dt-cluster {
			grid-template-columns: repeat(12, minmax(0, 1fr));
			gap: 0;
			align-items: start;
		}
		.dt-cluster > * {
			grid-column: 1 / -1;
		}

		/* hero: big title window overlapping a portrait photo, sticky note on top */
		.dt-hero.has-photo .dt-hero__photo {
			grid-column: 1 / 6;
			grid-row: 1 / 3;
			margin-top: 40px;
		}
		.dt-hero.has-photo .dt-hero__title {
			grid-column: 5 / 13;
			grid-row: 1;
			z-index: 2;
		}
		.dt-hero.has-photo .dt-hero__quote {
			grid-column: 7 / 12;
			grid-row: 2;
			margin-top: -10px;
			z-index: 3;
		}
		.dt-hero:not(.has-photo) .dt-hero__title {
			grid-column: 2 / 12;
		}
		.dt-hero:not(.has-photo) .dt-hero__quote {
			grid-column: 6 / 12;
			margin-top: -28px;
			z-index: 2;
		}
		.dt-hero__title .dt-win__body {
			padding: 40px 44px 44px;
		}
		.dt-hero__names {
			font-size: min(
				clamp(4.5rem, 7.4vw, 7rem),
				calc(((min(100vw, 1240px) - 96px) * 0.667 - 100px) / (var(--chars) * 0.82))
			);
		}
		.dt-hero__names.is-long {
			font-size: min(
				clamp(3rem, 5vw, 4.6rem),
				calc(((min(100vw, 1240px) - 96px) * 0.667 - 100px) / (var(--chars) * 0.82))
			);
		}
		.dt-props {
			grid-template-columns: repeat(3, auto);
		}
		.dt-props div {
			grid-template-columns: 1fr;
			gap: 2px;
		}
		.dt-props div + div {
			border-top: 0;
			border-left: 2px dashed rgb(17 17 17 / 0.35);
		}

		/* couple: intro, then two offset profile windows */
		.dt-profile--groom {
			grid-column: 1 / 6;
			grid-row: 1 / 3;
			z-index: 1;
		}
		.dt-couple__intro {
			grid-column: 6 / 13;
			grid-row: 1;
			margin: 64px 0 0 -24px;
			z-index: 2;
		}
		.dt-couple__intro .dt-win__body {
			padding-left: 52px;
		}
		.dt-profile--bride {
			grid-column: 7 / 12;
			grid-row: 2;
			margin: -28px 0 0 24px;
			z-index: 3;
		}
		.dt-couple__amp {
			grid-column: 5 / 8;
			grid-row: 2;
			justify-self: center;
			display: grid;
			place-items: center;
			width: 84px;
			height: 84px;
			margin-top: 180px;
			z-index: 4;
			border: var(--bw) solid var(--ink);
			border-radius: 50%;
			background: var(--sun);
			font-family: var(--mono);
			font-size: 2.4rem;
			font-weight: 800;
			box-shadow: 4px 4px 0 var(--ink);
			rotate: -8deg;
		}
		.dt-profile__info {
			padding: 20px 24px 28px;
		}
		.dt-profile__name {
			font-size: min(
				clamp(2rem, 2.8vw, 2.7rem),
				calc(((min(100vw, 1240px) - 96px) * 0.4167 - 60px) / (var(--chars) * 0.82))
			);
		}

		/* events: calendar + agenda side by side, monitor tucked underneath */
		.dt-cal {
			grid-column: 1 / 7;
			grid-row: 1 / 3;
			z-index: 1;
		}
		.dt-agenda {
			grid-column: 7 / 13;
			grid-row: 1;
			margin: 70px 0 0 -24px;
			z-index: 2;
		}
		.dt-monitor {
			grid-column: 8 / 13;
			grid-row: 2;
			margin: -20px 0 0 -8px;
			z-index: 3;
		}
		.dt-agenda__item {
			grid-template-columns: 112px 1fr;
			gap: 18px;
		}
		.dt-agenda__time {
			text-align: center;
			justify-self: stretch;
		}
		.dt-cal__sheet {
			padding: 18px 20px;
		}
		.dt-cal__day {
			font-size: 14px;
		}

		/* story */
		.dt-story .dt-doc {
			grid-column: 2 / 12;
		}
		.dt-doc__canvas {
			grid-template-columns: 1fr 26px;
		}
		.dt-doc__page {
			margin: 28px 24px 28px 40px;
			padding: 48px 56px 56px;
		}
		.dt-chapter.has-image {
			grid-template-columns: 1.15fr 1fr;
			gap: 36px;
			align-items: center;
		}
		.dt-chapter.has-image:nth-child(even) .dt-chapter__image {
			order: -1;
		}

		/* gallery */
		.dt-explorer__main {
			display: grid;
			grid-template-columns: 200px 1fr;
		}
		.dt-explorer__head {
			padding: 26px 30px 20px;
		}
		.dt-explorer__side {
			display: grid;
			align-content: start;
			gap: 4px;
			margin: 0;
			padding: 18px 12px;
			border-right: var(--bw) solid var(--ink);
			list-style: none;
			font-family: var(--mono);
			font-size: 12px;
			font-stretch: 87.5%;
		}
		.dt-explorer__side li {
			display: flex;
			align-items: center;
			gap: 10px;
			padding: 8px 10px;
			border: 2.5px solid transparent;
			border-radius: 8px;
		}
		.dt-explorer__side li.is-on {
			border-color: var(--ink);
			background: var(--teal-soft);
		}
		.dt-explorer__grid {
			grid-template-columns: repeat(4, 1fr);
			gap: 26px 22px;
			padding: 28px 30px 32px;
		}

		/* rsvp + chat side by side, overlapping slightly */
		.dt-form {
			grid-column: 1 / 7;
			grid-row: 1;
			z-index: 1;
		}
		.dt-chat {
			grid-column: 7 / 13;
			grid-row: 1;
			margin: 90px 0 0 -24px;
			z-index: 2;
		}
		.dt-chat__head {
			padding: 26px 30px 20px;
		}
		.dt-chat__list {
			max-height: 30rem;
			padding: 22px 24px;
		}

		/* gift */
		.dt-gift .dt-wallet {
			grid-column: 2 / 12;
		}

		/* closing */
		.dt-closing .dt-bye {
			grid-column: 3 / 11;
		}
		.dt-bye .dt-win__body {
			padding-block: 48px 44px;
		}

		.dt-dock {
			bottom: 18px;
			gap: 4px;
			padding: 6px 8px;
		}
		.dt-dock__app {
			min-width: 66px;
		}
		.dt-dock__label {
			font-size: 10.5px;
		}
	}

	@media (min-width: 1280px) {
		.dt-desk {
			left: 40px;
		}
		.dt-dialog {
			width: 760px;
		}
		.dt-dialog__body {
			grid-template-columns: 260px 1fr;
			gap: 30px;
			padding: 30px 30px 8px;
		}
		.dt-dialog__actions {
			padding: 20px 30px 28px;
		}
		.dt-dialog__names {
			font-size: min(3.9rem, calc(400px / (var(--chars) * 0.82)));
		}
		.dt-sticky {
			right: 90px;
		}
	}

	/* ---------- reduced motion ---------- */
	@media (prefers-reduced-motion: reduce) {
		.dt-boot {
			display: none;
		}
		.dt-theme [data-reveal]:not(.is-in) {
			opacity: 1;
			transform: none;
		}
		.dt-theme [data-reveal],
		.dt-menubar,
		.dt-toast,
		.dt-btn,
		.dt-thumb__frame,
		.dt-thumb__frame img {
			transition: none;
		}
		.dt-cover:not(.is-booted) .dt-desk li,
		.dt-cover:not(.is-booted) .dt-dialog,
		.dt-cover:not(.is-booted) .dt-sticky,
		.dt-cover:not(.is-booted) .dt-widget {
			opacity: 1;
		}
		.dt-cover.is-booted .dt-desk li,
		.dt-cover.is-booted .dt-dialog,
		.dt-cover.is-booted .dt-sticky,
		.dt-cover.is-booted .dt-widget,
		.dt-boot__logo,
		.dt-zoom__inner :global(svg),
		.dt-cal__day.is-marked,
		.dt-bye__heart :global(svg),
		.dt-dialog__hint::before,
		.dt-monitor__pulse .dt-ecg-run,
		.dt-widget .dt-ecg-run,
		.dt-loading__bar,
		.dt-dock,
		.dt-lightbox[open] .dt-viewer {
			animation: none;
		}
	}
</style>
