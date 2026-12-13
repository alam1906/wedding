import type { WeddingThemeDefinition, WeddingThemeKey } from '../model/wedding-theme.js';

export const DEFAULT_WEDDING_THEME: WeddingThemeKey = 'nocturne';

export const weddingThemes = [
	{
		key: 'post-wedding-1',
		name: 'Post Wedding 1',
		description: 'Foto panorama, tipografi serif berjarak, dan bunga kering bernuansa hangat.',
		load: () => import('../themes/occasions/PostWedding1Theme.svelte')
	},
	{
		key: 'wedding-anniversary-1',
		name: 'Wedding Anniversary 1',
		description: 'Foto abu-abu lembut, potret melingkar, dan aksen bunga peach.',
		load: () => import('../themes/occasions/WeddingAnniversary1Theme.svelte')
	},
	{
		key: 'islamic-1',
		name: 'Islamic 1',
		description: 'Lentera emas, siluet kubah, dan bidang putih yang lapang.',
		load: () => import('../themes/occasions/Islamic1Theme.svelte')
	},
	{
		key: 'islamic-2',
		name: 'Islamic 2',
		description: 'Geometri Islami, lengkung mihrab, dan warna hijau zamrud.',
		load: () => import('../themes/occasions/Islamic2Theme.svelte')
	},
	{
		key: 'luxury-2',
		name: 'Luxury 2',
		description: 'Komposisi editorial krem, potret oval, dan aksen terakota.',
		load: () => import('../themes/occasions/Luxury2Theme.svelte')
	},
	{
		key: 'luxury-1',
		name: 'Luxury 1',
		description: 'Garis emas mengalir, foto biru malam, dan potret lengkung klasik.',
		load: () => import('../themes/occasions/Luxury1Theme.svelte')
	},
	{
		key: 'wedding-shower-1',
		name: 'Wedding Shower 1',
		description: 'Foto penuh, serif elegan, dan nuansa rose-beige yang lembut.',
		load: () => import('../themes/occasions/WeddingShower1Theme.svelte')
	},
	{
		key: 'bachelorette-1',
		name: 'Bachelorette 1',
		description: 'Foto editorial, serif italic, dan perpaduan koral dengan hijau zaitun.',
		load: () => import('../themes/occasions/Bachelorette1Theme.svelte')
	},
	{
		key: 'rehearsal-dinner-1',
		name: 'Rehearsal Dinner 1',
		description: 'Foto besar, tipografi serif italic, dan nuansa sage yang tenang.',
		load: () => import('../themes/occasions/RehearsalDinner1Theme.svelte')
	},
	{
		key: 'overlay-shadow-1',
		name: 'Overlay Shadow 1',
		description: 'Foto tetap, panel kertas berbayang, dan warna zaitun yang hangat.',
		load: () => import('../themes/overlay-shadow/OverlayShadow1Theme.svelte')
	},
	{
		key: 'overlay-shadow-2',
		name: 'Overlay Shadow 2',
		description: 'Album foto dengan bingkai kertas, jepitan, dan bidang warna oker.',
		load: () => import('../themes/overlay-shadow/OverlayShadow2Theme.svelte')
	},
	{
		key: 'overlay-shadow-3',
		name: 'Overlay Shadow 3',
		description: 'Bayangan daun palem, tepi kertas, dan warna terakota.',
		load: () => import('../themes/overlay-shadow/OverlayShadow3Theme.svelte')
	},
	{
		key: 'sumatera-utara',
		name: 'Sumatera Utara',
		description:
			'Batak Toba: ukiran gorga merah-hitam-putih, Rumah Bolon, dan tirai ulos di tepi Danau Toba.',
		load: () => import('../themes/nusantara/sumatera-utara/SumateraUtaraTheme.svelte')
	},
	{
		key: 'sulawesi-selatan',
		name: 'Sulawesi Selatan',
		description:
			'Bugis-Makassar: kapal Pinisi saat senja, sarung lipa sabbe, dan motif bunga parenreng.',
		load: () => import('../themes/nusantara/sulawesi-selatan/SulawesiSelatanTheme.svelte')
	},
	{
		key: 'sumatera-barat',
		name: 'Sumatera Barat',
		description: 'Minangkabau: Rumah Gadang bergonjong, songket emas, dan mahkota suntiang.',
		load: () => import('../themes/nusantara/sumatera-barat/SumateraBaratTheme.svelte')
	},
	{
		key: 'jakarta',
		name: 'Jakarta',
		description:
			'Betawi: ondel-ondel, lisplang gigi balang, kembang kelapa, dan pantun palang pintu.',
		load: () => import('../themes/nusantara/jakarta/JakartaTheme.svelte')
	},
	{
		key: 'jawa-barat',
		name: 'Jawa Barat',
		description:
			'Cirebon: awan Mega Mendung dan gapura bata merah berhias piring porselen keraton.',
		load: () => import('../themes/nusantara/jawa-barat/JawaBaratTheme.svelte')
	},
	{
		key: 'jawa-tengah',
		name: 'Jawa Tengah',
		description:
			'Keraton Jawa: gunungan wayang, batik truntum, gebyok kayu jati, dan ronce melati.',
		load: () => import('../themes/nusantara/jawa-tengah/JawaTengahTheme.svelte')
	},
	{
		key: 'jawa-timur',
		name: 'Jawa Timur',
		description: 'Majapahit: gapura bata merah, Surya Majapahit, dan kipas bulu merak Reog.',
		load: () => import('../themes/nusantara/jawa-timur/JawaTimurTheme.svelte')
	},
	{
		key: 'bali',
		name: 'Bali',
		description: 'Bali: candi bentar, penjor melengkung, bunga kamboja, dan kain poleng.',
		load: () => import('../themes/nusantara/bali/BaliTheme.svelte')
	},
	{
		key: 'sunda',
		name: 'Sunda',
		description: 'Sunda Priangan: siger emas, kujang, anyaman bilik bambu, dan sawah berundak.',
		load: () => import('../themes/nusantara/sunda/SundaTheme.svelte')
	},
	{
		key: 'dayak',
		name: 'Dayak',
		description: 'Dayak: burung enggang, batang garing, perisai talawang, dan warna manik-manik.',
		load: () => import('../themes/nusantara/dayak/DayakTheme.svelte')
	},
	{
		key: 'banjar',
		name: 'Banjar',
		description: 'Banjar: Rumah Bubungan Tinggi, jukung pasar terapung, dan kain sasirangan.',
		load: () => import('../themes/nusantara/banjar/BanjarTheme.svelte')
	},
	{
		key: 'minimalist-1',
		name: 'Minimalist Galeri',
		description: 'Pameran seni yang tenang: dinding putih, foto berbingkai, dan label karya.',
		load: () => import('../themes/hening/galeri/GaleriTheme.svelte')
	},
	{
		key: 'minimalist-2',
		name: 'Minimalist Ma',
		description:
			'Ketenangan Japandi: kertas washi, lingkaran tinta ensō, dan ruang kosong yang lapang.',
		load: () => import('../themes/hening/ma/MaTheme.svelte')
	},
	{
		key: 'minimalist-3',
		name: 'Minimalist Garis',
		description:
			'Satu goresan garis yang menggambar kisah kalian, putih kapur di atas latar gelap.',
		load: () => import('../themes/hening/garis/GarisTheme.svelte')
	},
	{
		key: 'neubrutalism-1',
		name: 'Neobrutalism Bento',
		description: 'Kotak bento warna primer, border tebal, dan tombol yang terasa bisa ditekan.',
		load: () => import('../themes/lantang/bento/BentoTheme.svelte')
	},
	{
		key: 'neubrutalism-2',
		name: 'Neobrutalism Desktop',
		description: 'Undangan berwujud desktop retro: jendela, ikon folder, dan pop-up yang seru.',
		load: () => import('../themes/lantang/desktop/DesktopTheme.svelte')
	},
	{
		key: 'neubrutalism-3',
		name: 'Neobrutalism Poster',
		description: 'Poster konser dan tiket masuk: biru langit, merah tomat, dan stiker hijau limau.',
		load: () => import('../themes/lantang/poster/PosterTheme.svelte')
	},
	{
		key: 'playful-1',
		name: 'Playful Pop',
		description: 'Pastel permen yang memantul: blob kenyal, stiker lucu, dan ledakan confetti.',
		load: () => import('../themes/ceria/pop/PopTheme.svelte')
	},
	{
		key: 'playful-2',
		name: 'Playful Doodle',
		description: 'Coretan tangan di buku gambar: krayon, selotip washi, dan doodle yang bergerak.',
		load: () => import('../themes/ceria/doodle/DoodleTheme.svelte')
	},
	{
		key: 'playful-3',
		name: 'Playful Groovy',
		description: 'Retro 70-an yang ceria: garis bergelombang, bunga daisy, dan pelangi hangat.',
		load: () => import('../themes/ceria/groovy/GroovyTheme.svelte')
	},
	{
		key: '3d-design-1',
		name: '3D Origami',
		description:
			'Amplop kertas yang terbuka dalam 3D, bangau origami, dan polaroid di tali jemuran.',
		load: () => import('../themes/dimensi/origami/OrigamiTheme.svelte')
	},
	{
		key: '3d-design-2',
		name: '3D Samudra',
		description:
			'Dunia bawah laut 3D: kerang mutiara terbuka, ubur-ubur bercahaya, dan foto dalam gelembung.',
		load: () => import('../themes/dimensi/samudra/SamudraTheme.svelte')
	},
	{
		key: '3d-design-3',
		name: '3D Fajar',
		description: 'Balon udara di atas lautan awan saat fajar, terbang naik mengikuti gulir.',
		load: () => import('../themes/dimensi/fajar/FajarTheme.svelte')
	},
	{
		key: 'semesta',
		name: 'Semesta 3D',
		description:
			'Cincin emas bertaut di galaksi Three.js, kelopak melayang, dan galeri foto 3D yang berputar.',
		load: () => import('../themes/semesta/SemestaTheme.svelte')
	},
	{
		key: 'nocturne',
		name: 'Nocturne',
		description: 'Romansa malam sinematik dengan cahaya emas dan gerak yang mengalir.',
		load: () => import('../themes/nocturne/NocturneTheme.svelte')
	},
	{
		key: 'kinetika',
		name: 'Buku Kita',
		description:
			'Novel bersampul kain: sampul yang terbuka, bab demi bab, pita pembatas, dan kartu pinjam perpustakaan.',
		load: () => import('../themes/kinetika/KinetikaTheme.svelte')
	},
	{
		key: 'anomali',
		name: 'Anomali',
		description:
			'Editorial sinematik bernuansa ivory dan hijau dengan animasi berlapis yang halus.',
		load: () => import('../themes/anomali/AnomaliTheme.svelte')
	},
	{
		key: 'selaras',
		name: 'Selaras',
		description:
			'Ivory dan burgundy dengan cerita berbentuk stacked cards, galeri horizontal, dan parallax sinematik.',
		load: () => import('../themes/selaras/SelarasTheme.svelte')
	},
	{
		key: 'pramesti',
		name: 'Pramesti',
		description: 'Ivory dan emas dengan tipografi serif, galeri, dan timeline cerita yang elegan.',
		load: () => import('../themes/pramesti/PramestiTheme.svelte')
	},
	{
		key: 'seruni',
		name: 'Seruni',
		description: 'Foto layar penuh, kaligrafi, cerita polaroid, dan galeri oval bernuansa pastel.',
		load: () => import('../themes/seruni/SeruniTheme.svelte')
	},
	{
		key: 'arsir',
		name: 'Arsir',
		description:
			'Gaya industrial hitam dan krem, aksen kuning, tipografi tegas, dan galeri monokrom.',
		load: () => import('../themes/arsir/ArsirTheme.svelte')
	},
	{
		key: 'kusuma',
		name: 'Kusuma',
		description:
			'Sage dan pink pastel, panel transparan, foto bulat, dan kelopak yang bergerak lembut.',
		load: () => import('../themes/kusuma/KusumaTheme.svelte')
	},
	{
		key: 'aurelia',
		name: 'Aurelia',
		description: 'Champagne dan emas, sampul oval, kartu organik, dan transisi yang lembut.',
		load: () => import('../themes/aurelia/AureliaTheme.svelte')
	},
	{
		key: 'arunika',
		name: 'Arunika',
		description: 'Beige lembut, foto lengkung, kaligrafi, dan cerita dalam kartu foto.',
		load: () => import('../themes/arunika/ArunikaTheme.svelte')
	},
	{
		key: 'zamrud',
		name: 'Zamrud',
		description: 'Hijau zamrud gelap, bingkai emas, medali foto, dan cahaya yang lembut.',
		load: () => import('../themes/zamrud/ZamrudTheme.svelte')
	},
	{
		key: 'cendana',
		name: 'Cendana',
		description: 'Krem dan terakota, sampul gerbang, kartu miring, dan timeline organik.',
		load: () => import('../themes/cendana/CendanaTheme.svelte')
	},
	{
		key: 'lentera',
		name: 'Lentera',
		description: 'Lembaran perkamen, bingkai oval, hijau tua, dan kisah bergaya scrapbook.',
		load: () => import('../themes/lentera/LenteraTheme.svelte')
	},
	{
		key: 'safira',
		name: 'Safira',
		description: 'Biru kabut dan navy, potret besar, kaligrafi, dan kartu tanggal editorial.',
		load: () => import('../themes/safira/SafiraTheme.svelte')
	},
	{
		key: 'renjana',
		name: 'Renjana',
		description: 'Layout ramping biru-abu, foto lengkung, dan transisi yang tenang.',
		load: () => import('../themes/renjana/RenjanaTheme.svelte')
	},
	{
		key: 'monokrom',
		name: 'Monokrom',
		description: 'Hitam dan putih, layout ramping, potret lengkung, dan detail minimal.',
		load: () => import('../themes/monokrom/MonokromTheme.svelte')
	},
	{
		key: 'swarna',
		name: 'Swarna',
		description: 'Hitam dan emas, potret lengkung, detail sudut, dan komposisi yang intim.',
		load: () => import('../themes/swarna/SwarnaTheme.svelte')
	},
	{
		key: 'sonata',
		name: 'Sonata',
		description: 'Album vinil, tipografi tegas, dan aksen jingga.',
		load: () => import('../themes/sonata/SonataTheme.svelte')
	},
	{
		key: 'sakura',
		name: 'Sakura',
		description: 'Lanskap cat air, bunga sakura, dan warna merah muda lembut.',
		load: () => import('../themes/sakura/SakuraTheme.svelte')
	},
	{
		key: 'lazuardi',
		name: 'Lazuardi',
		description: 'Ilustrasi taman biru, lampu hangat, dan bingkai lengkung.',
		load: () => import('../themes/lazuardi/LazuardiTheme.svelte')
	},
	{
		key: 'melati',
		name: 'Floral Melati',
		description: 'Bunga putih dan sage dengan bingkai lengkung yang hangat.',
		load: () => import('../themes/floral/MelatiTheme.svelte')
	},
	{
		key: 'eukaliptus',
		name: 'Floral Eukaliptus',
		description: 'Eukaliptus biru, bingkai heksagonal, dan aksen emas tipis.',
		load: () => import('../themes/floral/EukaliptusTheme.svelte')
	},
	{
		key: 'jingga',
		name: 'Floral Jingga',
		description: 'Bunga peach, potret oval, dan lengkung aprikot yang lembut.',
		load: () => import('../themes/floral/JinggaTheme.svelte')
	},
	{
		key: 'peony',
		name: 'Floral Peony',
		description: 'Peony merah muda, nuansa mauve, dan bingkai berlekuk.',
		load: () => import('../themes/floral/PeonyTheme.svelte')
	},
	{
		key: 'gardenia',
		name: 'Floral Gardenia',
		description: 'Mawar ivory, bingkai geometris berlapis, dan potret berselang.',
		load: () => import('../themes/floral/GardeniaTheme.svelte')
	},
	{
		key: 'aster',
		name: 'Floral Aster',
		description: 'Dedaunan rustic, bunga kapas, dan tekstur linen bernuansa hangat.',
		load: () => import('../themes/floral/AsterTheme.svelte')
	},
	{
		key: 'elegan-1',
		name: 'Elegan Anggun',
		description: 'Suite alat tulis mewah: kertas linen, foil emas, monogram, dan kartu berlapis.',
		load: () => import('../themes/elegan/anggun/AnggunTheme.svelte')
	},
	{
		key: 'elegan-2',
		name: 'Elegan Sutra',
		description: 'Kain satin yang mengalir, untaian mutiara, dan nuansa mauve yang lembut.',
		load: () => import('../themes/elegan/sutra/SutraTheme.svelte')
	},
	{
		key: 'elegan-3',
		name: 'Elegan Porselen',
		description: 'Lukisan porselen biru-putih, lingkar piring bertepi emas, dan sulur halus.',
		load: () => import('../themes/elegan/porselen/PorselenTheme.svelte')
	},
	{
		key: 'islami-1',
		name: 'Islami Sakinah',
		description: 'Lengkung jendela berlapis kertas, hijau sage dan pasir yang tenang.',
		load: () => import('../themes/islami/sakinah/SakinahTheme.svelte')
	},
	{
		key: 'islami-2',
		name: 'Islami Andalusia',
		description: 'Gerbang lengkung tapal kuda, ubin zellige, dan pintu masyrabiyah.',
		load: () => import('../themes/islami/andalusia/AndalusiaTheme.svelte')
	},
	{
		key: 'islami-3',
		name: 'Islami Hilal',
		description: 'Langit malam, bulan sabit yang tumbuh, dan cahaya keemasan.',
		load: () => import('../themes/islami/hilal/HilalTheme.svelte')
	},
	{
		key: 'floral-1',
		name: 'Floral Herbarium',
		description:
			'Herbarium bunga kering: lembar spesimen, selotip kertas, dan label tulisan tangan.',
		load: () => import('../themes/puspa/herbarium/HerbariumTheme.svelte')
	},
	{
		key: 'floral-2',
		name: 'Floral Mekar',
		description:
			'Bunga potongan kertas berukuran besar dalam koral, kuning marigold, dan hijau tua.',
		load: () => import('../themes/puspa/mekar/MekarTheme.svelte')
	},
	{
		key: 'floral-3',
		name: 'Floral Noir',
		description:
			'Lukisan still-life klasik: buket di kegelapan, cahaya dramatis, dan bingkai emas.',
		load: () => import('../themes/puspa/noir/NoirTheme.svelte')
	},
	{
		key: 'luxury-3',
		name: 'Luxury Deco',
		description:
			'Art Deco hitam-emas: kipas sunburst, bingkai bertingkat, dan gerbang yang bergeser.',
		load: () => import('../themes/mewah/deco/DecoTheme.svelte')
	},
	{
		key: 'luxury-4',
		name: 'Luxury Permata',
		description: 'Kotak perhiasan beludru burgundy, permata berfaset, dan kilau champagne.',
		load: () => import('../themes/mewah/permata/PermataTheme.svelte')
	},
	{
		key: 'luxury-5',
		name: 'Luxury Marmer',
		description: 'Lempeng marmer putih dan hitam, huruf berukir, dan urat emas yang mengalir.',
		load: () => import('../themes/mewah/marmer/MarmerTheme.svelte')
	},
	{
		key: 'kreatif-1',
		name: 'Kreatif Obrolan',
		description: 'Undangan berupa obrolan: gelembung pesan, catatan suara, dan balasan RSVP.',
		load: () => import('../themes/kreatif/obrolan/ObrolanTheme.svelte')
	},
	{
		key: 'kreatif-2',
		name: 'Kreatif Peta',
		description:
			'Peta ilustrasi: rute perjalanan berdua, pin kenangan, dan kompas menuju lokasi acara.',
		load: () => import('../themes/kreatif/peta/PetaTheme.svelte')
	},
	{
		key: 'kreatif-3',
		name: 'Kreatif Cetak Biru',
		description: 'Cetak biru arsitek: denah rumah kita, garis ukur, dan stempel pengesahan.',
		load: () => import('../themes/kreatif/cetakbiru/CetakBiruTheme.svelte')
	}
] satisfies WeddingThemeDefinition[];

const weddingThemeMap = Object.fromEntries(
	weddingThemes.map((theme) => [theme.key, theme])
) as Record<WeddingThemeKey, WeddingThemeDefinition>;

export function getWeddingTheme(theme: string): WeddingThemeDefinition {
	const legacyAliases: Record<string, WeddingThemeKey> = {
		brutalism: 'neubrutalism-1',
		playful: 'playful-1'
	};
	const resolvedTheme = legacyAliases[theme] ?? theme;

	return (
		weddingThemeMap[resolvedTheme as WeddingThemeKey] ?? weddingThemeMap[DEFAULT_WEDDING_THEME]
	);
}
