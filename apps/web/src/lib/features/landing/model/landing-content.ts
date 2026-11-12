import { WEDDING_THEME_CATALOG } from '#lib/features/wedding-themes/model/theme-catalog.js';

export const landingStats = [
	{ value: 'Tanpa kode', label: 'Edit sendiri' },
	{ value: String(WEDDING_THEME_CATALOG.length), label: 'Tema pilihan' },
	{ value: '1 link', label: 'Untuk semua tamu' },
	{ value: '1 dashboard', label: 'Kelola undangan' }
] as const;

export const landingReasons = [
	{
		title: 'Desain Eksklusif',
		description:
			'Setiap tema dirancang dengan detail yang matang agar undangan kalian terasa personal, modern, dan tidak pasaran.',
		image: '/images/why-wedez/exclusive-design.webp',
		alt: 'Ilustrasi rangkaian kartu undangan pernikahan premium dengan detail botanical',
		color: '#e2d2ff'
	},
	{
		title: 'Edit Mudah Tanpa Skills',
		description:
			'Ubah teks, foto, jadwal, dan tampilan langsung dari dashboard yang sederhana tanpa perlu memahami coding atau desain.',
		image: '/images/why-wedez/easy-editing.webp',
		alt: 'Ilustrasi laptop dengan editor visual undangan pernikahan yang mudah digunakan',
		color: '#e5fa94'
	},
	{
		title: 'Fitur Lengkap',
		description:
			'Galeri, lokasi acara, daftar tamu, RSVP, hingga informasi kado tersusun rapi dalam satu undangan digital.',
		image: '/images/why-wedez/complete-features.webp',
		alt: 'Ilustrasi fitur lengkap undangan digital dalam tampilan dashboard',
		color: '#ffb8a5'
	},
	{
		title: 'Harga Terjangkau',
		description:
			'Mulai membuat secara gratis dan pilih paket saat sudah siap, tanpa biaya berlangganan yang membebani.',
		image: '/images/why-wedez/affordable-price.webp',
		alt: 'Ilustrasi undangan pernikahan elegan dengan koin dan cincin emas',
		color: '#c5e7ff'
	}
] as const;

export const landingDashboards = [
	{
		id: 'features-title',
		title: 'Dashboard pengantin',
		description: 'Semua informasi penting tersedia dalam satu tempat yang mudah dipahami.',
		image: '/images/dashboard/overview.webp',
		alt: 'Dashboard Wedez dengan progres undangan, paket aktif, dan statistik RSVP tamu',
		color: '#e2d2ff',
		benefits: [
			{
				title: 'Tautan personal',
				description: 'Sapa setiap tamu dengan nama mereka melalui tautan undangan yang personal.'
			},
			{
				title: 'RSVP terorganisir',
				description: 'Pantau siapa yang hadir, tidak hadir, dan belum memberikan jawaban.'
			},
			{
				title: 'Mudah diedit',
				description: 'Perbarui informasi acara kapan saja tanpa harus mengirim ulang undangan.'
			}
		]
	},
	{
		id: 'affiliate-title',
		title: 'Dashboard affiliate',
		description:
			'Bantu calon pengantin menemukan undangan favoritnya. Bagikan kode kuponmu dan pantau komisi dari setiap pembayaran berhasil, semuanya lewat satu dashboard.',
		image: '/images/dashboard/affiliate.webp',
		alt: 'Dashboard affiliate Wedez dengan kode kupon, saldo komisi, pembayaran berhasil, dan progres pencairan',
		color: '#e5fa94',
		benefits: [
			{
				title: 'Bagikan kode, dapatkan komisi',
				description: 'Bagikan kode kuponmu dan dapatkan komisi untuk setiap pembayaran berhasil.'
			},
			{
				title: 'Komisi transparan',
				description:
					'Pantau saldo tersedia, pembayaran berhasil, dan riwayat komisi langsung dari dashboard.'
			},
			{
				title: 'Pencairan mudah dipantau',
				description: 'Ajukan pencairan saldo ke rekeningmu dan ikuti statusnya dalam satu tempat.'
			}
		]
	}
] as const;

export const landingPlans = [
	{
		name: 'Free',
		price: 'Rp0',
		description: 'Buat dan bagikan undangan dengan pilihan tema serta kuota tamu paket Free.',
		features: ['10 Pilihan Tema', 'Maksimal 30 Tamu', 'Ada Watermark'],
		featured: false
	},
	{
		name: 'Pro',
		price: 'Lihat harga',
		description:
			'Harga Pro terbaru tersedia di dashboard sebelum pembayaran. Total akhir memperhitungkan kupon yang valid dan biaya metode pembayaran.',
		features: ['Semua Tema Premium', 'Unlimited Tamu', 'No Watermark'],
		featured: true
	}
] as const;

export const landingFaqs = [
	{
		question: 'Apa itu Wedez?',
		answer:
			'Wedez adalah platform undangan pernikahan digital untuk calon pengantin di Indonesia. Kalian dapat memilih tema, mengisi informasi pasangan dan acara, menambahkan foto, membagikan tautan undangan, serta memantau konfirmasi kehadiran tamu dalam satu dashboard.'
	},
	{
		question: 'Apakah Wedez gratis digunakan?',
		answer:
			'Ya, Wedez menyediakan paket gratis dengan 10 pilihan tema dan maksimal 30 tamu. Paket Pro membuka semua tema premium, tamu tanpa batas, dan menghilangkan watermark.'
	},
	{
		question: 'Bagaimana cara membuat undangan di Wedez?',
		answer:
			'Daftar akun, masuk dan verifikasi email, lalu buat undangan. Pilih tema, lengkapi data pasangan dan acara, periksa preview, kemudian tambahkan tamu dan bagikan tautan personal mereka.'
	},
	{
		question: 'Bagaimana cara kerja RSVP di Wedez?',
		answer:
			'Tambahkan tamu di dashboard lalu kirim tautan personal masing-masing tamu. Dari tautan tersebut, tamu dapat memilih hadir atau tidak hadir dan menulis ucapan. Jawaban dapat dipantau di dashboard. Tautan umum tanpa identitas tamu tidak dapat dipakai untuk mengirim RSVP.'
	},
	{
		question: 'Bagaimana cara upgrade ke Pro?',
		answer:
			'Buka menu upgrade di dashboard, periksa harga terbaru, lalu pilih metode pembayaran. Paket Pro aktif setelah pembayaran berhasil dikonfirmasi oleh sistem. Jika status masih menunggu, periksa status pembayaran sebelum membuat transaksi baru.'
	},
	{
		question: 'Apakah Wedez memproses transfer kado digital?',
		answer:
			'Tidak. Fitur kado menampilkan informasi rekening atau dompet digital yang diisi pengantin jika diaktifkan. Tamu melakukan transfer melalui aplikasi pembayaran mereka sendiri. Wedez tidak memproses atau mengonfirmasi transfer kado tersebut.'
	},
	{
		question: 'Apakah Wedez menyediakan dukungan pelanggan?',
		answer:
			'Kalian dapat menghubungi kontak WhatsApp atau email support@wedez.id yang tercantum di halaman ini untuk meminta bantuan penggunaan Wedez.'
	}
] as const;

export const landingSteps = [
	{
		title: 'Daftar dan verifikasi email',
		description:
			'Buat akun Wedez, masuk, lalu selesaikan verifikasi email untuk mengakses dashboard.'
	},
	{
		title: 'Lengkapi undangan',
		description:
			'Pilih tema, isi nama pasangan, jadwal dan lokasi acara, lalu tambahkan foto atau cerita kalian.'
	},
	{
		title: 'Periksa dan bagikan',
		description:
			'Buka preview untuk memeriksa detail. Tambahkan tamu dan bagikan tautan personal dari daftar tamu.'
	},
	{
		title: 'Pantau konfirmasi tamu',
		description: 'Lihat jawaban hadir, tidak hadir, dan tamu yang belum menjawab melalui dashboard.'
	}
] as const;
