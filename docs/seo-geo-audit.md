# Audit SEO dan GEO Wedez — 12 November 2026

Implementasi lokal; belum deploy, push, atau mengubah data production. Checkout awal bersih pada `b12a740`. Audit mencakup repository, respons GET situs live, HTML hasil build, server Caddy lokal, dan browser dengan PocketBase sintetis.

## Arsitektur dan cakupan indeks

Versi terpasang dan lockfile: Svelte 5.57.0, SvelteKit 3.0.0-next.25, adapter-static 4.0.0-next.4, Tailwind 4.3.3, Vite 8.2.2, GSAP 3.15.0, PocketBase SDK 0.28.0, Bun 1.4.0. Binary PocketBase 0.40.1; Dockerfile memakai Caddy 2.11.4.

Ketiga aplikasi menghasilkan file statis, dengan PocketBase sebagai backend bersama. Root layout web mewariskan `ssr=false`, tetapi `/` dan `/tema` **sudah** mengoverride `ssr=true` sebelum audit. HTML awal live keduanya berisi konten, judul, dan tautan. Tidak diperlukan server runtime baru. Deployment menggunakan Docker/Caddy di belakang Traefik/Cloudflare; aturan Cloudflare/Dokploy runtime tidak tersedia di repository.

| URL / kelompok route                                    | Intent / kebijakan                                                                                                                |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                     | Undangan pernikahan digital; fitur dan perbandingan paket pada halaman utama. SSG, canonical, masuk sitemap.                      |
| `/tema`                                                 | Template undangan digital dan demo. SSG, canonical, masuk sitemap.                                                                |
| `/panduan/rsvp`                                         | Panduan undangan online dengan RSVP. Halaman baru yang menjelaskan alur aktual, batas, dan troubleshooting. SSG, masuk sitemap.   |
| `/login`, `/register`, password, verification, `/start` | SPA, noindex; tetap dapat dicrawl untuk membaca directive.                                                                        |
| `/user/*`, `/affiliate/*`, `/payment`                   | SPA dengan autentikasi/otorisasi yang sudah ada; noindex, keluar sitemap.                                                         |
| `/{slug}` lama                                          | Pengalihan undangan di client dipertahankan, termasuk kapitalisasi lama; noindex, keluar sitemap.                                 |
| `wedding.wedez.id/preview/*`                            | Demo tetap berfungsi dan noindex; tidak menjadi puluhan halaman SEO yang mirip.                                                   |
| Subdomain undangan pengguna                             | Tidak dimasukkan sitemap. Kebijakan indeks undangan biasa tidak diubah. `?rsvp=...` diberi noindex, bukan dianggap kontrol akses. |

## Temuan dan implementasi

Tidak ada temuan P0 dalam cakupan ini. Semua status berikut berarti diperbaiki **lokal**, bukan sudah live.

| Prioritas | Bukti sebelum perubahan                                                                                                                                                                      | Dampak dan perubahan                                                                                                                                                                                                                                                                               |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1        | GET `https://wedez.id/sitemap.xml` → 200 `text/html`, 1.749 byte shell SPA. Tidak ada sitemap dalam source.                                                                                  | Crawler menerima dokumen yang salah. Endpoint prerender `apps/web/src/routes/sitemap.xml/+server.ts` menghasilkan XML hanya untuk tiga canonical marketing, tanpa tanggal `lastmod` buatan. `robots.txt` merujuk sitemap.                                                                          |
| P1        | GET `/tema/` → 200 shell SPA, sedangkan `/tema` → HTML penuh. GET `/missing/nested` juga → 200 shell. `deployment/Caddyfile.static` memakai fallback tanpa pembatasan.                       | Normalisasi slash/alias HTML dengan 308, mempertahankan query; path bertingkat dan aset yang tidak ada mendapat 404 nyata. Konfigurasi web dipisahkan ke `deployment/Caddyfile.web`, digunakan oleh Dockerfile web.                                                                                |
| P1        | GET `/login` dan demo preview tidak memiliki `X-Robots-Tag` maupun robots meta pada HTML awal. Directive pada beberapa komponen hanya muncul sesudah JS.                                     | Header noindex pada halaman aplikasi, demo, dan RSVP personal. Root layout web juga mengatur noindex saat navigasi client. Metadata publik dibersihkan ketika masuk halaman akun.                                                                                                                  |
| P2        | HTML live `/` dan `/tema` tidak memiliki canonical. Home hanya memiliki sebagian OG; katalog tidak memiliki OG.                                                                              | `MarketingSeo.svelte` dan `model/seo.ts` menyediakan title/description unik, canonical tanpa parameter, OG, Twitter card, dan JSON-LD WebSite/CollectionPage/WebPage yang sesuai konten. Tidak ada rating, harga, identitas legal, atau review rekaan.                                             |
| P2        | Landing menulis `Rp50rb`; harga transaksi berasal dari runtime `WEDEZ_PRO_PRICE` di `pocketbase/pb_hooks/duitku_helpers.js:36`. Klaim “kurang dari 5 Menit” tidak memiliki bukti pengukuran. | Risiko harga berbeda saat konfigurasi berubah, **bukan bukti harga production saat ini salah**. Nominal Pro publik diarahkan ke harga aktual di dashboard; Free Rp0, 30 tamu, 10 tema diverifikasi dari hooks. Klaim durasi dihapus. Jumlah tema mengikuti katalog; tautan TikTok generik dihapus. |
| P2        | Hero 1.499×1.049, 156.324 byte selalu dikirim; atribut lama 1.536×1.024 tidak sesuai file.                                                                                                   | Variasi WebP 640/960 dengan `srcset` dan `sizes`; dimensi HTML diperbaiki. File 640 = 46.022 byte, 960 = 77.174 byte. Browser 390px/DPR1 memilih 640. Pengurangan byte gambar 70,6%, bukan klaim peningkatan kecepatan halaman sebesar itu.                                                        |
| P2        | Reproduksi browser mobile: CTA pada y≈792px dalam viewport 844px masih `visibility:hidden` karena ScrollTrigger baru aktif pada `top 92%`.                                                   | CTA utama dikeluarkan dari reveal scroll sehingga selalu terlihat. CTA pembuatan mengarah ke `/register`, sedangkan tombol Masuk tetap tersedia.                                                                                                                                                   |

Konten ditingkatkan tanpa halaman keyword massal: definisi produk, empat langkah penggunaan, FAQ RSVP/upgrade/kado, deskripsi katalog, dan panduan RSVP dengan screenshot dashboard yang sudah tersedia. Kado dijelaskan sebagai informasi rekening/dompet digital; Wedez tidak memproses transfer kado. RSVP membutuhkan tautan personal dan bukan bukti check-in. Nama, domain, WhatsApp, dan email mengikuti source serta landing live; kepemilikan/keterjangkauan inbox dan identitas legal belum diverifikasi secara terpisah.

## Hasil verifikasi

- Baseline `bun run check`, `bun run lint`, `bun run build`: lulus sebelum perubahan.
- Setelah perubahan: typecheck web, invitation, admin masing-masing **0 error, 0 warning**; lint lulus; build ketiganya lulus. Web dibuild ulang setelah perubahan landing terakhir.
- `bun run test:quality` dengan PocketBase sementara: **23 skenario lulus**.
- `scripts/test-quality-browser.mjs`: **114/114 lulus**, termasuk login, editor, guest management, preview/RSVP tema, pembayaran lokal dan admin; tidak ada unhandled JavaScript exception. Ini bukti lokal, bukan transaksi production.
- `bun scripts/test-seo.mjs`: HTML awal tiga halaman, canonical unik, metadata, parsing JSON-LD, escaping string berbahaya, gambar, sitemap allowlist, robots, dan 404 lulus.
- `test:seo:http` dengan binary Caddy **2.11.4**: marketing 200, redirect 308 dan query, XML content-type, 404 aset/path tidak ada, deep link seluruh route SPA dari source, kompatibilitas slug lama, noindex preview/RSVP termasuk token kosong, dan kebijakan undangan biasa lulus.
- Browser pada build Caddy: konten tanpa JS, FAQ native, mobile tanpa overflow, navigasi ke daftar, filter tema, pergantian canonical/robots/JSON-LD saat navigasi, CTA tetap terlihat, dan tidak ada request API production dari halaman yang diuji — lulus. Screenshot desktop/mobile diperiksa.
- `git diff --check`: lulus. Tidak ada dependency/framework yang ditambah atau diupgrade.
- Svelte MCP `list-sections`/`svelte-autofixer` tidak tersedia dalam sesi ini. Dokumentasi resmi, compiler Svelte, typecheck, ESLint, dan tes browser digunakan; tidak mengklaim autofixer sudah dijalankan.
- Warning import ganda `KinetikaTheme.svelte` yang ada pada baseline sudah diperbaiki pada tindak lanjut: Buku Kita menggunakan loader registry yang sama dengan tema dinamis lainnya. Build ketiga aplikasi lulus tanpa warning `INEFFECTIVE_DYNAMIC_IMPORT`. Warning environment `NO_COLOR`/`FORCE_COLOR` masih dapat muncul; tidak menunjukkan kesalahan aplikasi.

Pengukuran lab final: Chrome headless lokal, viewport 390×844, DPR1, tanpa throttling jaringan/CPU; tiga context browser baru per URL. PerformanceObserver dibaca setelah network idle dan 1,5 detik. Tidak mengukur seluruh perjalanan halaman atau INP lapangan.

| Halaman         | LCP tiga run (ms) | Median LCP | CLS yang teramati |
| --------------- | ----------------- | ---------- | ----------------- |
| `/`             | 160 / 84 / 100    | 100 ms     | 0                 |
| `/tema`         | 80 / 108 / 72     | 80 ms      | 0                 |
| `/panduan/rsvp` | 60 / 48 / 52      | 52 ms      | 0                 |

Ini bukan skor Lighthouse, bukan CrUX/Core Web Vitals pengguna nyata, dan tidak menjadi persentase peningkatan kecepatan. Percobaan benchmark awal beririsan dengan rebuild; tidak digunakan untuk klaim perbandingan sebelum/sesudah. Optimasi byte gambar dapat diverifikasi langsung dari ukuran file.

## Batasan dan tindakan manual

1. **Belum deploy.** Sesudah deployment yang diotorisasi, verifikasi ulang domain production: tiga halaman, sitemap, header privat, redirect, status 404, dan alur login/RSVP. Header/routing baru membutuhkan image Caddy web/invitation terbaru; perubahan JavaScript saja tidak cukup.
2. HTTP → HTTPS dan www → non-www sudah teramati 301 pada live. Curl dengan user-agent Googlebot dan OAI-SearchBot mendapat 200; ini tidak membuktikan IP crawler asli lolos seluruh WAF. Python/web-fetch sempat ditolak; aturan bot/CDN perlu diperiksa dari panel/log pemilik. Tidak ada aturan WAF yang diubah.
3. `/{slug}` yang formatnya seperti undangan lama tetap 200/noindex karena server statis tidak dapat membedakan slug valid dan tidak valid. Undangan subdomain yang hilang juga masih bergantung pada client untuk pesan error. HTTP 404 yang akurat untuk keduanya memerlukan lookup keberadaan undangan di edge/backend; jangan memutus tautan lama tanpa desain itu.
4. Tetapkan kebijakan indeks undangan biasa bersama pemilik sebelum perubahan global. Tidak ada undangan pengguna yang dipromosikan sebagai konten marketing atau dicrawl massal pada audit ini. Noindex tidak menggantikan PocketBase rules.
5. Harga Pro runtime dan diskon production belum dibaca melalui akun pembayaran. Jika nominal harus ditampilkan publik, tentukan sumber harga publik yang sinkron dengan backend terlebih dahulu. Jangan menganggap default Compose sebagai harga transaksi aktual.
6. Verifikasi domain di Google Search Console dan Bing Webmaster Tools, kirim `https://wedez.id/sitemap.xml` setelah deploy, lalu inspeksi tiga URL canonical. Akses console, status indeks aktual, analytics, dan CrUX belum tersedia pada sesi ini.

`robots.txt` mempertahankan kebijakan crawler sebelumnya; crawling halaman noindex tidak diblokir. OAI-SearchBot digunakan untuk pencarian, sedangkan GPTBot untuk pelatihan. Keputusan tentang pelatihan model terpisah dari penemuan pencarian; tidak ada pembukaan WAF secara umum. Tidak menambahkan `llms.txt` atau mengklaim schema menjamin kutipan AI.

## Rencana pengukuran

Ambil baseline Search Console sebelum deploy; tinjau mingguan dengan perbandingan 28 hari setelah data mencukupi, terpisah per landing page, perangkat, dan kueri brand/non-brand. Jangan mengarang volume atau kompetisi keyword.

| Ukuran                   | Sumber / tindakan                                                                                                                                                                                                                                                                                                 |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Halaman terindeks        | URL Inspection dan laporan indeks/sitemap: cek tiga canonical, excluded/private URLs, soft 404, dan canonical pilihan Google.                                                                                                                                                                                     |
| Impressions, clicks, CTR | Search Console Performance; CTR = clicks / impressions. Pantau intent homepage, template, dan RSVP secara terpisah.                                                                                                                                                                                               |
| Pendaftaran organik      | Pilih analytics yang sesuai lalu catat event sukses registrasi setelah API berhasil di `AuthPage.svelte`; simpan atribusi sumber/landing yang diizinkan, jangan token RSVP, email, nama, atau query mentah. Analytics produksi tidak ditemukan dalam source yang diaudit, sehingga angka konversi belum tersedia. |
| Referral AI              | Kelompokkan referrer yang teridentifikasi, misalnya ChatGPT/Perplexity/Copilot, dan UTM sah. Jangan menganggap direct traffic sebagai AI. Referrer yang hilang tidak dapat diatribusikan secara pasti.                                                                                                            |
| Core Web Vitals          | Search Console/CrUX atau RUM berizin: LCP, INP, CLS p75 mobile dan desktop. Pisahkan dari angka lab lokal di atas.                                                                                                                                                                                                |

Google melaporkan trafik fitur AI Search dalam laporan Web keseluruhan; laporan tersebut bukan hitungan semua kutipan AI. Tidak ada janji ranking atau rekomendasi layanan AI.

## Menjalankan ulang

```sh
bun run check
bun run lint
bun run build
bun scripts/test-seo.mjs
CADDY_BIN=/path/to/caddy bun run test:seo:http
```

Untuk bagian browser SEO, tambahkan `PLAYWRIGHT_MODULE` ke instalasi Playwright yang tersedia dan, jika perlu, `PLAYWRIGHT_CHROMIUM_EXECUTABLE`. Tidak perlu menambahkan dependency production. Test HTTP membuat konfigurasi sementara serta port loopback dan menghentikan servernya pada akhir tes.

Jika menambah halaman marketing: update `model/seo.ts`, aktifkan SSR/prerender, sediakan konten unik, dan sinkronkan allowlist/alias Caddy. Jika menambah route aplikasi: sinkronkan matcher SPA Caddy; test HTTP menginventarisasi source untuk memeriksa deep link. Jangan memasukkan data pengguna atau parameter personal ke sitemap.

## Referensi resmi yang digunakan

- [SvelteKit page options](https://svelte.dev/docs/kit/page-options), [adapter-static](https://svelte.dev/docs/kit/adapter-static), dan [SEO](https://svelte.dev/docs/kit/seo): prerender per route, metadata, dan adapter statis.
- [Google AI features](https://developers.google.com/search/docs/appearance/ai-features): fondasi SEO, konten terlihat, dan batas pengukuran AI Search.
- [Canonical](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls), [noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing), dan [sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap): canonical, akses crawl untuk noindex, dan sitemap akurat.
- [OpenAI crawlers](https://developers.openai.com/api/docs/bots): perbedaan crawler pencarian dan pelatihan.
- [Caddy try_files](https://caddyserver.com/docs/caddyfile/directives/try_files) dan [URI](https://caddyserver.com/docs/caddyfile/directives/uri): routing file dan normalisasi URL.
- [GSAP ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) dan [CSSPlugin](https://gsap.com/docs/v3/GSAP/CorePlugins/CSS/): ambang scroll dan visibilitas `autoAlpha`.

## Tindak lanjut: perbaikan lokal tambahan

- `WeddingThemeRenderer.svelte`: hapus import statis Buku Kita dan gunakan lazy loader yang sudah tersedia. Tes pada build memastikan tema lain tidak mengunduh chunk Buku Kita; kegagalan unduhan menampilkan pesan error dan reload berhasil membuka buku. Implementasi mengikuti [dynamic component import dengan await pada Svelte](https://svelte.dev/docs/svelte/await).
- `deployment/Caddyfile.static`: batasi fallback undangan pada `/` dan route demo; aset hilang serta path yang tidak dimiliki aplikasi sekarang 404/noindex. Root undangan dan demo valid tetap 200. Keberadaan slug pengguna dan nama tema demo yang tidak valid masih diperiksa oleh aplikasi client.
- `.github/workflows/deploy.yml`: tambahkan build, verifikasi HTML SEO, dan tes HTTP Caddy versi 2.11.4 ke quality job sebelum build/push image. Langkah tes HTTP di CI tidak membutuhkan Playwright; interaksi browser dijalankan lokal. Workflow GitHub belum dijalankan karena tidak ada push/deploy.
- `scripts/test-seo-http.mjs`: tambah regresi 404 pada host undangan serta pengujian chunk Buku Kita dalam mode browser opsional.

Verifikasi tindak lanjut: check tiga aplikasi 0 error/0 warning, lint dan build lulus; 23 skenario PocketBase sintetis, regresi browser penuh 114/114 (termasuk RSVP seluruh tema), serta tes SEO/HTTP/browser khusus lulus. Tidak ada unhandled JavaScript exception pada regresi penuh. Batas akses Search Console, WAF, harga runtime production, serta kebijakan indeks undangan pribadi tetap memerlukan akses/keputusan pemilik sebagaimana dijelaskan di atas.
