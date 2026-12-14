// Requires existing builds and a Caddy binary matching deployment (CADDY_BIN).
// Uses temporary configs, isolated loopback ports, no Docker daemon or production data.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createServer } from 'node:net';
import { isMarketingPath } from '../apps/web/src/lib/features/landing/model/seo.ts';

assert.ok(process.env.CADDY_BIN, 'Set CADDY_BIN to an existing Caddy binary');
const root = path.resolve(import.meta.dirname, '..');
const temporary = await mkdtemp(path.join(tmpdir(), 'wedez-seo-http-'));
const children = [];

async function start(config, app) {
	const probe = createServer();
	probe.listen(0, '127.0.0.1');
	await once(probe, 'listening');
	const port = probe.address().port;
	await new Promise((resolve) => probe.close(resolve));
	const source = await readFile(path.join(root, 'deployment', config), 'utf8');
	const file = path.join(temporary, config);
	await writeFile(
		file,
		'{\n admin off\n auto_https off\n}\n' +
			source
				.replace(':80 {', `http://127.0.0.1:${port} {`)
				.replaceAll('/srv', path.join(root, 'apps', app, 'build'))
	);
	const processHandle = spawn(
		process.env.CADDY_BIN,
		['run', '--config', file, '--adapter', 'caddyfile'],
		{ stdio: ['ignore', 'pipe', 'pipe'] }
	);
	children.push(processHandle);
	let logs = '';
	processHandle.stderr.on('data', (data) => {
		logs += data;
	});
	const base = `http://127.0.0.1:${port}`;
	for (let i = 0; i < 100; i++) {
		if (processHandle.exitCode !== null) throw new Error(logs);
		try {
			if ((await fetch(base + '/healthz')).ok) return base;
		} catch {
			/* startup */
		}
		await new Promise((resolve) => setTimeout(resolve, 50));
	}
	throw new Error(`Caddy startup timeout: ${logs}`);
}

try {
	const web = await start('Caddyfile.web', 'web');
	const invitation = await start('Caddyfile.static', 'invitation');
	for (const route of ['/', '/tema', '/panduan/rsvp', '/?utm_source=seo-test']) {
		const response = await fetch(web + route);
		assert.equal(response.status, 200, route);
		assert.equal(response.headers.get('x-robots-tag'), null, route);
		assert.match(await response.text(), /rel="canonical"/);
	}
	for (const [from, to] of [
		['/tema/', '/tema'],
		['/tema/?utm_source=test', '/tema?utm_source=test'],
		['/panduan/rsvp/', '/panduan/rsvp'],
		['/tema.html', '/tema'],
		['/index.html?utm_source=test', '/?utm_source=test']
	]) {
		const response = await fetch(web + from, { redirect: 'manual' });
		assert.equal(response.status, 308, from);
		assert.equal(response.headers.get('location'), to, from);
	}
	console.log('PASS marketing HTML, canonical, slash/HTML redirects, query preservation');
	const sitemap = await fetch(web + '/sitemap.xml');
	assert.equal(sitemap.status, 200);
	assert.match(sitemap.headers.get('content-type'), /xml/);
	assert.match(await sitemap.text(), /<urlset/);
	for (const route of [
		'/missing/nested',
		'/user/not-a-route',
		'/images/not-a-file.webp',
		'/_app/missing.js',
		'/missing.xml'
	]) {
		const response = await fetch(web + route);
		assert.equal(response.status, 404, route);
		assert.match(response.headers.get('x-robots-tag'), /noindex/);
		assert.match(await response.text(), /Halaman tidak ditemukan/);
	}
	console.log('PASS XML sitemap and real 404 for missing nested routes/assets');
	// Verify every current SPA route, so adding or moving one cannot silently break deep links.
	const routes = new Set(
		(await readdir(path.join(root, 'apps/web/src/routes'), { recursive: true }))
			.filter((file) => file.endsWith('+page.svelte') || file.endsWith('+page.ts'))
			.map(
				(file) =>
					'/' +
					file
						.split(path.sep)
						.slice(0, -1)
						.filter((segment) => !segment.startsWith('('))
						.join('/')
			)
			.filter((route) => !route.includes('[') && !isMarketingPath(route))
	);
	for (const route of [...routes, '/legacy-wedding', '/Legacy-Wedding', '/panduan', '/200.html']) {
		const response = await fetch(web + route);
		assert.equal(response.status, 200, route);
		assert.match(response.headers.get('x-robots-tag'), /noindex/);
		assert.match(await response.text(), /_app\/immutable/);
	}
	for (const route of ['/preview/minimalist-1', '/?rsvp=synthetic-token', '/?rsvp=']) {
		const response = await fetch(invitation + route);
		assert.equal(response.status, 200, route);
		assert.match(response.headers.get('x-robots-tag'), /noindex/);
	}
	assert.equal(
		(await fetch(invitation + '/')).headers.get('x-robots-tag'),
		null,
		'Ordinary invitation indexing policy is unchanged'
	);
	// Guests on slow phones must not download every theme's CSS before the invitation paints.
	for (const route of ['/', '/?rsvp=synthetic-token', '/preview/minimalist-1']) {
		const html = await (await fetch(invitation + route)).text();
		const stylesheets = html.match(/rel="stylesheet"/g)?.length ?? 0;
		assert.ok(stylesheets <= 2, `Invitation ${route} links ${stylesheets} stylesheets up front`);
	}
	for (const route of [
		'/missing/nested',
		'/not-a-route',
		'/preview/minimalist-1/extra',
		'/images/missing.webp',
		'/_app/missing.js',
		'/sitemap.xml'
	]) {
		const response = await fetch(invitation + route);
		assert.equal(response.status, 404, `Invitation ${route}`);
		assert.match(response.headers.get('x-robots-tag'), /noindex/);
	}
	assert.equal((await fetch(invitation + '/favicon.svg')).status, 200);
	console.log(
		'PASS invitation missing routes/assets return 404 while root and preview remain available'
	);
	console.log('PASS SPA deep links, legacy compatibility, private headers, invitation policy');
	if (process.env.PLAYWRIGHT_MODULE) {
		const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
		const browser = await chromium.launch({
			headless: true,
			executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE
		});
		try {
			const context = await browser.newContext({
				viewport: { width: 390, height: 844 },
				javaScriptEnabled: false
			});
			const page = await context.newPage();
			page.setDefaultTimeout(10000);
			for (const route of ['/', '/tema', '/panduan/rsvp']) {
				await page.goto(web + route);
				assert.equal(await page.locator('h1').count(), 1);
				assert.ok((await page.locator('main').innerText()).length > 300);
				assert.ok(
					await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
					route
				);
			}
			await page.goto(web);
			await page.getByText('Bagaimana cara kerja RSVP di Wedez?', { exact: true }).click();
			assert.ok(await page.locator('details[open]').isVisible());
			await context.close();
			console.log('PASS JavaScript-disabled marketing content and FAQ');
			const client = await browser.newContext({ viewport: { width: 390, height: 844 } });
			const hydrated = await client.newPage();
			hydrated.setDefaultTimeout(10000);
			const errors = [];
			const external = [];
			hydrated.on('pageerror', (error) => errors.push(error.message));
			await hydrated.route('**/*', async (request) => {
				if (new URL(request.request().url()).origin !== web) {
					external.push(request.request().url());
					await request.abort();
				} else await request.continue();
			});
			await hydrated.goto(web);
			await hydrated.waitForLoadState('networkidle');
			assert.ok(
				await hydrated.locator('a[href="/register"]').first().isVisible(),
				'The primary CTA must not wait for a scroll reveal'
			);
			// Mobile CTA starts below the fold; reveal it by scrolling as a visitor would.
			await hydrated.locator('a[href="/register"]').first().scrollIntoViewIfNeeded();
			await hydrated
				.getByRole('link', { name: 'Buat undangan gratis', exact: true })
				.first()
				.click();
			await hydrated.getByRole('heading', { name: 'Daftar', exact: true }).waitFor();
			assert.equal(
				await hydrated.locator('link[rel=canonical]').count(),
				0,
				'Public metadata must not leak into account navigation'
			);
			assert.equal(
				await hydrated.locator('meta[name=robots]').getAttribute('content'),
				'noindex, nofollow'
			);
			await hydrated.goto(web + '/tema');
			await hydrated.getByRole('button', { name: 'Minimalist', exact: true }).click();
			assert.equal(await hydrated.locator('#theme-grid article').count(), 3);
			// /tema no longer links to the guide; follow the landing page link instead.
			await hydrated.goto(web);
			await hydrated.getByRole('link', { name: /Pelajari cara menggunakan RSVP/ }).click();
			await hydrated
				.getByRole('heading', { name: 'Cara menggunakan RSVP pada undangan online', exact: true })
				.waitFor();
			assert.equal(
				await hydrated.locator('link[rel=canonical]').getAttribute('href'),
				'https://wedez.id/panduan/rsvp'
			);
			assert.equal(await hydrated.locator('script[type="application/ld+json"]').count(), 1);
			assert.deepEqual(errors, []);
			assert.deepEqual(external, [], 'Marketing and auth shell should not request production APIs');
			await client.close();
			const manifest = JSON.parse(
				await readFile(
					path.join(root, 'apps/invitation/.svelte-kit/output/client/.vite/manifest.json'),
					'utf8'
				)
			);
			const kinetikaChunk =
				'/' + manifest['src/lib/features/wedding-themes/themes/kinetika/KinetikaTheme.svelte'].file;
			const themes = await browser.newContext({ reducedMotion: 'reduce' });
			const themePage = await themes.newPage();
			themePage.setDefaultTimeout(15000);
			const requests = [];
			themePage.on('request', (request) => requests.push(new URL(request.url()).pathname));
			await themePage.goto(invitation + '/preview/minimalist-1');
			await themePage
				.getByRole('button', { name: /Buka Undangan/i })
				.first()
				.waitFor();
			assert.ok(!requests.includes(kinetikaChunk), 'Unrelated themes must not download Buku Kita');
			await themePage.route('**' + kinetikaChunk, (request) => request.abort());
			await themePage.goto(invitation + '/preview/kinetika');
			await themePage
				.getByRole('alert')
				.filter({ hasText: 'Undangan belum dapat dimuat' })
				.waitFor();
			await themePage.unroute('**' + kinetikaChunk);
			await themePage.reload();
			await themePage
				.getByRole('button', { name: /Buka Undangan/i })
				.first()
				.click();
			await themePage.locator('.kinetika-theme.is-open .kn-book').waitFor();
			assert.ok(requests.includes(kinetikaChunk));
			await themes.close();
			console.log(
				'PASS Buku Kita loads only on demand, handles chunk failure, and recovers after reload'
			);
			console.log(
				'PASS JavaScript-disabled pages, mobile layout, FAQ, hydrated navigation, signup CTA, theme filter, no stale metadata'
			);
		} finally {
			await browser.close();
		}
	}
} finally {
	for (const child of children) {
		if (child.exitCode === null) {
			const exited = once(child, 'exit');
			child.kill('SIGTERM');
			await exited;
		}
	}
	await rm(temporary, { recursive: true, force: true });
}
