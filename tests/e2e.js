/* Prueba de humo end-to-end (Playwright). Uso: node tests/e2e.js  (requiere `playwright` instalado)
   Sirve el sitio en un servidor local, recorre el flujo completo en móvil y escritorio y falla si hay errores de consola. */
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
let jsQR, PNG; try { jsQR = require('jsqr'); PNG = require('pngjs').PNG; } catch (e) { /* opcional */ }

const ROOT = path.join(__dirname, '..');
const OUT = process.env.SHOT_DIR || path.join(require('os').tmpdir(), 'menudirecto-shots');
fs.mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT) || !fs.existsSync(f)) { res.writeHead(404); return res.end('nf'); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});

let failures = 0;
const TOTAL_PRODUCTS = (function () { const w = {}; new Function('window', fs.readFileSync(path.join(ROOT, 'config-menu.js'), 'utf8'))(w); return w.CONFIG_MENU.productos.length; })();
function ok(cond, msg) { if (cond) console.log('  ✔', msg); else { failures++; console.log('  ✘ FALLO:', msg); } }

async function run(browser, name, ctxOpts, base) {
  console.log('\n== ' + name + ' ==');
  const ctx = await browser.newContext(ctxOpts);
  await ctx.addInitScript(() => {
    window.__wa = [];
    const orig = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = function () { if (/wa\.me/.test(this.href)) { window.__wa.push(this.href); return; } return orig.call(this); };
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('requestfailed', r => errors.push('requestfailed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) errors.push('http ' + r.status() + ' ' + r.url()); });

  await page.goto(base + '/index.html');
  await page.waitForSelector('.card');
  ok((await page.title()).includes('Antojitos'), 'título del negocio aplicado');
  ok(await page.locator('.cat').count() === 6, '6 categorías renderizadas');
  ok(await page.locator('.cattab').count() === 6, 'barra de categorías con 6 pestañas');
  ok((await page.locator('.status').first().innerText()).match(/Abierto|Cerrado/), 'indicador abierto/cerrado visible: ' + (await page.locator('.status').first().innerText()));
  await page.screenshot({ path: path.join(OUT, name + '-1-inicio.png') });

  // búsqueda
  await page.fill('.search__input', 'bonles'); // typo -> sin resultados
  await page.waitForTimeout(250);
  ok(await page.locator('.empty').count() === 1, 'búsqueda sin resultados muestra estado vacío');
  await page.fill('.search__input', 'boneles');
  await page.fill('.search__input', 'boneless');
  await page.waitForTimeout(250);
  ok(await page.locator('.card:has-text("Boneless (300 g)")').count() === 1 && await page.locator('.card').count() >= 2, 'búsqueda «boneless» encuentra los platillos');
  await page.fill('.search__input', 'cafe'); await page.waitForTimeout(250);
  ok(await page.locator('.card').count() === 1, 'búsqueda sin acentos encuentra «Café de Olla»');
  await page.fill('.search__input', ''); await page.waitForTimeout(250);
  await page.click('.chips .chip:has-text("Picante")');
  ok(await page.locator('.card').count() >= 3, 'filtro «Picante» funciona');
  await page.click('.chips .chip:has-text("Todo")');

  // agregar rápido sin opciones
  await page.locator('.card:has-text("Tortillas de maíz") .card__add').click();
  ok(await page.locator('.cartbar').isVisible(), 'barra de carrito aparece al agregar');

  // producto con opciones obligatorias
  await page.locator('.card:has-text("Combo Pareja") .card__main').click();
  await page.waitForSelector('.sheet--product');
  await page.click('.pform__footer .btn--primary');
  ok(await page.locator('.pform .form-error').isVisible(), 'valida opciones obligatorias');
  await page.locator('.opt__item:has-text("2 Sprite")').click();
  await page.locator('.opt__item:has-text("Habanero")').click();
  await page.fill('.pform textarea', 'sin cebolla <b>x</b>');
  await page.click('.qty__btn[aria-label="Agregar uno"]');
  ok((await page.locator('.pform__footer .btn--primary').innerText()).includes('378'), 'precio dinámico (2 × $189 = $378)');
  await page.screenshot({ path: path.join(OUT, name + '-2-producto.png') });
  await page.click('.pform__footer .btn--primary');
  await page.waitForTimeout(300);

  // extras con costo adicional y máximo
  await page.locator('.card:has-text("Combo Familiar") .card__main').click();
  await page.locator('.opt__item:has-text("BBQ")').click();
  for (const x of ['Aderezo ranch', 'Queso cheddar', 'Guacamole']) await page.locator('.opt__item:has-text("' + x + '")').click();
  ok(await page.locator('.opt__item:has(input:checked)').count() === 4, 'máximo de extras respetado (3 extras + 1 salsa)');
  await page.click('.pform__footer .btn--primary');
  await page.waitForTimeout(300);

  // carrito
  await page.click('.cartbar');
  await page.waitForSelector('.sheet--cart .line');
  ok(await page.locator('.line').count() === 3, 'carrito tiene 3 líneas');
  await page.locator('.choice:has-text("Envío a domicilio")').click();
  await page.click('.cart .btn--wa');
  ok(await page.locator('.cart .form-error').isVisible(), 'valida nombre/zona antes de enviar');
  await page.fill('#f-nombre', 'Juan Pérez');
  await page.selectOption('#f-zona', 'centro');
  await page.fill('#f-calle', 'Calle 5 #12, Col. Roma');
  await page.fill('#f-refs', 'Portón negro');
  await page.fill('#f-efectivo', '100');
  ok((await page.locator('.cash-help').innerText()).includes('faltan'), 'avisa si el efectivo no cubre el total');
  await page.click('.cart .btn--wa');
  ok(await page.locator('.cart .form-error').isVisible(), 'bloquea envío si efectivo < total');
  await page.fill('#f-efectivo', '1000');
  ok((await page.locator('.cash-help').innerText()).includes('cambio'), 'calcula cambio');
  const summary = await page.locator('.summary').innerText();
  ok(/Envío[\s\S]*¡Gratis!|Envío[\s\S]*\$25/.test(summary), 'envío calculado: ' + summary.replace(/\s+/g, ' '));
  await page.screenshot({ path: path.join(OUT, name + '-3-carrito.png') });
  await page.click('.cart .btn--wa');
  await page.waitForSelector('.confirm__big');
  const wa = await page.evaluate(() => window.__wa);
  ok(wa.length === 1 && /^https:\/\/wa\.me\/5215500000000\?text=/.test(wa[0]), 'abre wa.me con el número configurado');
  const msg = decodeURIComponent(wa[0].split('text=')[1]);
  console.log('--- mensaje ---\n' + msg + '\n---------------');
  ok(msg.includes('Juan Pérez') && msg.includes('Combo Pareja') && msg.includes('TOTAL') && msg.includes('Portón negro') && msg.includes('cambio'), 'ticket completo');
  ok(msg.includes('sin cebolla <b>x</b>'), 'texto del cliente se conserva literal');
  await page.click('.sheet--small .btn--primary:has-text("vaciar")');
  await page.waitForTimeout(300);
  ok(await page.locator('.cartbar').isHidden(), 'carrito se vacía tras confirmar envío');

  // Modo dueño
  await page.click('.footer .link-btn');
  await page.fill('.input--pin', '0000'); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
  ok(await page.locator('.sheet--small .form-error').isVisible(), 'PIN incorrecto rechazado');
  await page.fill('.input--pin', '2468'); await page.keyboard.press('Enter');
  await page.waitForSelector('.sheet--owner .orow');
  ok(true, 'PIN correcto abre el panel');
  // precio
  const row = page.locator('.orow:has-text("Café de Olla")');
  await row.locator('input[type=number]').fill('40'); await row.locator('input[type=number]').dispatchEvent('change');
  // agotado
  await page.locator('.orow:has-text("Churros con Cajeta") .switch').click();
  // nuevo platillo con intento de XSS
  await page.click('.owner__bar .btn--primary');
  await page.fill('.editor label:has-text("Nombre") input', '<img src=x onerror="window.__xss=1">Taco XSS');
  await page.fill('.editor label:has-text("Precio") input', '33.5');
  await page.fill('.editor label:has-text("Descripción") textarea', '<script>window.__xss=2</script>desc');
  await page.fill('.editor label:has-text("Opciones") textarea', 'Salsa | unica | obligatorio | Roja, Verde:5');
  await page.click('.editor .btn--primary');
  await page.waitForTimeout(300);
  ok(await page.locator('.orow:has-text("Taco XSS")').count() === 1, 'platillo nuevo agregado');
  // pestañas QR
  await page.click('.tab:has-text("Código QR")');
  await page.fill('#qr-url', 'https://ejemplo.github.io/menu-demo/');
  await page.waitForTimeout(300);
  ok(await page.locator('.qrbox svg').count() === 1, 'QR renderizado');
  await page.screenshot({ path: path.join(OUT, name + '-4-qr.png') });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Solo QR (PNG)")')]);
  const pngPath = path.join(OUT, name + '-qr.png'); await dl.saveAs(pngPath);
  if (jsQR) {
    const png = PNG.sync.read(fs.readFileSync(pngPath));
    const r = jsQR(new Uint8ClampedArray(png.data), png.width, png.height);
    ok(r && r.data === 'https://ejemplo.github.io/menu-demo/', 'QR descargado se decodifica con un lector independiente');
  }
  const [dl2] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Cartel para imprimir")')]);
  ok(/cartel-qr-.*\.png$/.test(dl2.suggestedFilename()), 'cartel PNG descargable');
  await dl2.saveAs(path.join(OUT, name + '-cartel.png'));
  const [dl3] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Solo QR (SVG)")')]);
  ok(/\.svg$/.test(dl3.suggestedFilename()), 'SVG descargable');
  // respaldo
  await page.click('.tab:has-text("Respaldo")');
  const [dl4] = await Promise.all([page.waitForEvent('download'), page.click('button:has-text("Descargar menú .json")')]);
  const jsonPath = path.join(OUT, name + '-menu.json'); await dl4.saveAs(jsonPath);
  const exported = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
  ok(exported.productos.some(p => p.nombre.includes('Taco XSS')) && exported.productos.find(p => p.id === 'churros').agotado === true, 'JSON exportado incluye ediciones');
  // importar JSON inválido y válido
  await page.fill('.data textarea', '{"x":1}'); await page.click('button:has-text("Importar texto pegado")');
  ok(await page.locator('.data .form-error').isVisible(), 'importación inválida rechazada');
  await page.fill('.data textarea', JSON.stringify({ categorias: [{ id: 'a', nombre: 'Solo una' }], productos: [{ id: 'p', cat: 'a', nombre: 'Único', precio: 10, img: 'javascript:alert(1)' }] }));
  await page.click('button:has-text("Importar texto pegado")');
  await page.click('.sheet--small .btn--danger');
  await page.waitForTimeout(300);
  await page.click('.tab:has-text("Menú")');
  ok(await page.locator('.orow').count() === 1, 'importación válida reemplaza el menú');
  await page.click('.tab:has-text("Respaldo")');
  await page.click('button:has-text("Volver al menú original")');
  await page.click('.sheet--small .btn--danger');
  await page.waitForTimeout(300);
  await page.click('.tab:has-text("Menú")');
  ok(await page.locator('.orow').count() === TOTAL_PRODUCTS, 'restaurar vuelve al menú original (menú de config)');
  await page.screenshot({ path: path.join(OUT, name + '-5-dueno.png') });
  await page.keyboard.press('Escape');
  ok(await page.evaluate(() => window.__xss === undefined), 'sin XSS: ningún script del texto del usuario se ejecutó');
  ok(await page.locator('.card img[src="x"]').count() === 0, 'sin XSS: el HTML ingresado no se interpretó');

  // persistencia
  await page.locator('.card:has-text("Gringa") .card__add').click();
  await page.reload(); await page.waitForSelector('.card');
  ok(await page.locator('.cartbar').isVisible(), 'carrito persiste tras recargar');

  // Service worker
  const sw = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; const k = await caches.keys(); return { scope: r.scope, caches: k }; });
  ok(sw.caches.some(k => k.startsWith('menudirecto-')), 'service worker activo y caché creada: ' + JSON.stringify(sw.caches));
  // fuera de línea
  await ctx.setOffline(true);
  await page.reload(); await page.waitForSelector('.card', { timeout: 8000 }).then(() => ok(true, 'la app abre sin conexión'), () => ok(false, 'la app abre sin conexión'));
  await ctx.setOffline(false);

  const real = errors.filter(e => !/favicon/.test(e));
  ok(real.length === 0, 'sin errores de consola/red' + (real.length ? ': ' + JSON.stringify(real) : ''));
  await ctx.close();
}

(async () => {
  await new Promise(r => server.listen(0, r));
  const base = 'http://localhost:' + server.address().port;
  const browser = await chromium.launch();
  await run(browser, 'movil', { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, acceptDownloads: true, locale: 'es-MX', timezoneId: 'America/Mexico_City' }, base);
  await run(browser, 'escritorio', { viewport: { width: 1280, height: 800 }, acceptDownloads: true, locale: 'es-MX', timezoneId: 'America/Mexico_City' }, base);
  await browser.close(); server.close();
  console.log('\nCapturas en: ' + OUT);
  console.log(failures ? '\n' + failures + ' FALLO(S)' : '\nTODO OK');
  process.exit(failures ? 1 : 0);
})();
