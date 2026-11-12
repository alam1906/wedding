<script lang="ts">
	import MarketingSeo from '#lib/features/landing/components/MarketingSeo.svelte';
</script>

<MarketingSeo path="/panduan/rsvp" />

<div class="min-h-dvh bg-[#fffaf1] text-[#191919]">
	<header class="border-b-2 border-[#191919]">
		<nav
			class="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-6 py-5"
			aria-label="Navigasi panduan"
		>
			<a href="/" class="text-2xl font-black">wedez<span class="text-[#8030e4]">.id</span></a>
			<a href="/tema" class="font-bold underline underline-offset-4">Lihat template undangan</a>
		</nav>
	</header>
	<main class="mx-auto max-w-5xl px-6 py-12 sm:py-16">
		<article class="max-w-3xl space-y-10 text-base leading-8">
			<div>
				<p class="text-sm font-bold text-[#8030e4]">Panduan Wedez</p>
				<h1 class="mt-3 text-4xl leading-tight font-black tracking-tight sm:text-5xl">
					Cara menggunakan RSVP pada undangan online
				</h1>
				<p class="mt-6">
					RSVP adalah permintaan konfirmasi kehadiran. Di Wedez, tamu dapat memilih hadir atau tidak
					hadir melalui tautan personal. Jawaban mereka membantu pengantin memperkirakan kehadiran
					dan mengetahui siapa yang perlu dihubungi kembali.
				</p>
			</div>
			<section aria-labelledby="setup">
				<h2 id="setup" class="text-2xl font-extrabold">
					Untuk pengantin: siapkan tautan setiap tamu
				</h2>
				<ol class="mt-4 list-decimal space-y-3 pl-6">
					<li>
						Daftar akun, masuk, dan verifikasi email. Buat undangan lalu lengkapi data pasangan,
						jadwal, serta lokasi acara.
					</li>
					<li>
						Buka daftar tamu di dashboard. Tambahkan nama dan nomor WhatsApp tamu yang akan
						diundang.
					</li>
					<li>
						Periksa nama tamu dan pesan undangan sebelum membagikannya. Kirim tautan personal yang
						tersedia untuk tamu tersebut.
					</li>
					<li>
						Pantau jawaban di dashboard. Hubungi kembali tamu yang belum memberikan konfirmasi bila
						diperlukan.
					</li>
				</ol>
			</section>
			<figure>
				<img
					src="/images/dashboard/overview.webp"
					alt="Contoh dashboard Wedez untuk memantau progres undangan dan statistik RSVP"
					width="1280"
					height="800"
					loading="lazy"
					decoding="async"
					class="h-auto w-full border-2 border-[#191919] shadow-[5px_5px_0_#191919]"
				/>
				<figcaption class="mt-3 text-sm">
					Contoh tampilan dashboard pengantin. Data undangan dikelola melalui akun masing-masing.
				</figcaption>
			</figure>
			<section aria-labelledby="guest">
				<h2 id="guest" class="text-2xl font-extrabold">
					Untuk tamu: isi konfirmasi dari tautan personal
				</h2>
				<p class="mt-4">
					Buka tautan yang dikirim pengantin, masuk ke bagian RSVP, lalu pilih hadir atau tidak
					hadir. Tambahkan ucapan bila diinginkan dan kirim jawaban. Tunggu pemberitahuan berhasil;
					jika jaringan bermasalah, periksa kembali sebelum mencoba lagi.
				</p>
				<p class="mt-4">
					Jangan membagikan tautan personal kepada orang lain untuk mengisi RSVP. Tautan itu
					terhubung dengan identitas tamu penerimanya.
				</p>
			</section>
			<section
				aria-labelledby="troubleshooting"
				class="border-2 border-[#191919] bg-[#e5fa94] p-6 shadow-[5px_5px_0_#191919]"
			>
				<h2 id="troubleshooting" class="text-2xl font-extrabold">
					Mengapa form RSVP tidak bisa diisi?
				</h2>
				<p class="mt-4">
					Tautan umum undangan tidak memiliki identitas tamu. Minta pengantin mengirim ulang tautan
					personal dari daftar tamu. Jika tautan tidak valid atau data tamu sudah dihapus, pengantin
					perlu memeriksa daftar tamunya. Bila pesan kesalahan menyebut koneksi, tunggu jaringan
					pulih lalu coba kembali.
				</p>
			</section>
			<section aria-labelledby="limits">
				<h2 id="limits" class="text-2xl font-extrabold">Batas paket dan cara membaca hasilnya</h2>
				<p class="mt-4">
					Paket Free menyediakan maksimal 30 data tamu dan 10 tema pilihan. Pro membuka semua tema,
					menghapus watermark, dan tidak menerapkan kuota jumlah data tamu seperti paket Free. Lihat <a
						href="/#harga"
						class="font-bold underline underline-offset-4">perbandingan paket</a
					>; harga Pro terbaru ditampilkan di dashboard sebelum pembayaran.
				</p>
				<p class="mt-4">
					Status belum menjawab tidak berarti tamu tidak hadir. RSVP juga merupakan rencana
					kehadiran, bukan bukti bahwa seseorang sudah tiba di lokasi. Gunakan hasilnya sebagai
					bahan koordinasi dan tetap konfirmasi perubahan langsung dengan tamu.
				</p>
			</section>
			<div class="flex flex-wrap gap-5">
				<a
					href="/register"
					class="inline-flex border-2 border-[#191919] bg-[#ff96ca] px-6 py-3 font-extrabold shadow-[4px_4px_0_#191919]"
					>Buat undangan gratis</a
				>
				<a href="/tema" class="inline-flex items-center font-bold underline underline-offset-4"
					>Coba demo template</a
				>
			</div>
		</article>
	</main>
	<footer class="border-t-2 border-[#191919] px-6 py-8 text-center text-sm">
		<a href="/" class="underline underline-offset-4">Kembali ke Wedez</a>
	</footer>
</div>
