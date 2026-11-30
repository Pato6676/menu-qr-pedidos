/* MenuDirecto QR · ui-owner.js — Modo Dueño: PIN, editor de menú, generador de QR, respaldo JSON */
(function () {
  'use strict';
  const MD = (window.MD = window.MD || {});
  const U = MD.util, S = MD.store, Q = MD.qr, h = U.h;
  const O = (MD.ownerUI = {});

  let panel = null;
  let fails = 0, lockedUntil = 0;

  function unlocked() { return U.session.get('owner', false) === true; }

  O.open = function () {
    if (panel) return;
    if (unlocked()) openPanel(); else openPin();
  };

  /* ------------------------------------------------------------------ */
  /* PIN                                                                 */
  /* ------------------------------------------------------------------ */
  function openPin() {
    const pin = h('input', { class: 'input input--pin', type: 'password', inputmode: 'numeric', autocomplete: 'off', maxlength: 8, 'aria-label': 'PIN del dueño', placeholder: '••••' });
    const err = h('p', { class: 'form-error', role: 'alert', hidden: true });
    let sheet;
    function submit() {
      if (Date.now() < lockedUntil) {
        err.textContent = 'Demasiados intentos. Espera ' + Math.ceil((lockedUntil - Date.now()) / 1000) + ' s.'; err.hidden = false; return;
      }
      if (String(S.cfg.pinDueno || '') && pin.value === String(S.cfg.pinDueno)) {
        U.session.set('owner', true);
        sheet.close();
        openPanel();
      } else {
        fails++;
        pin.value = '';
        if (fails >= 3) { fails = 0; lockedUntil = Date.now() + 30000; err.textContent = 'PIN incorrecto. Bloqueado 30 s.'; }
        else err.textContent = 'PIN incorrecto.';
        err.hidden = false;
      }
    }
    pin.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    sheet = U.openSheet({
      title: 'Modo dueño', className: 'sheet--small',
      content: h('div', { class: 'confirm' },
        h('p', { text: 'Escribe tu PIN para editar el menú y generar tu código QR.' }),
        pin, err,
        h('div', { class: 'row-actions' },
          h('button', { class: 'btn btn--ghost', type: 'button', text: 'Cancelar', onClick: function () { sheet.close(); } }),
          h('button', { class: 'btn btn--primary', type: 'button', text: 'Entrar', onClick: submit })
        )
      )
    });
    setTimeout(function () { pin.focus(); }, 60);
  }

  /* ------------------------------------------------------------------ */
  /* Panel con pestañas                                                  */
  /* ------------------------------------------------------------------ */
  function openPanel() {
    const tabs = [
      { id: 'menu', label: '🍽️ Menú', render: renderMenuTab },
      { id: 'qr', label: '📱 Código QR', render: renderQrTab },
      { id: 'datos', label: '💾 Respaldo', render: renderDataTab }
    ];
    const tabBar = h('div', { class: 'tabs', role: 'tablist' });
    const view = h('div', { class: 'owner__view', role: 'tabpanel' });
    let current = U.session.get('ownerTab', 'menu');
    if (!tabs.some(function (t) { return t.id === current; })) current = 'menu';

    function show(id) {
      current = id;
      U.session.set('ownerTab', id);
      tabBar.querySelectorAll('button').forEach(function (b) {
        const on = b.dataset.tab === id;
        b.classList.toggle('tab--on', on);
        b.setAttribute('aria-selected', on ? 'true' : 'false');
      });
      U.clear(view);
      tabs.filter(function (t) { return t.id === id; })[0].render(view);
    }
    tabs.forEach(function (t) {
      tabBar.appendChild(h('button', { class: 'tab', type: 'button', role: 'tab', dataset: { tab: t.id }, text: t.label, onClick: function () { show(t.id); } }));
    });

    const content = h('div', { class: 'owner' },
      h('p', { class: 'owner__note' }, '🔒 Sesión de dueño activa. Los cambios del menú se guardan en ', h('strong', { text: 'este dispositivo' }), '. Para publicarlos a todos tus clientes usa «Respaldo».'),
      tabBar, view
    );
    panel = U.openSheet({
      title: 'Modo dueño · ' + (S.cfg.negocio.nombre || ''), content: content, className: 'sheet--owner',
      onClose: function () { panel = null; }
    });
    panel.refresh = function () { show(current); };
    show(current);
  }

  function redrawKeepScroll(view, fn) {
    const sc = panel ? panel.body.scrollTop : 0;
    U.clear(view);
    fn(view);
    if (panel) panel.body.scrollTop = sc;
  }

  /* ------------------------------------------------------------------ */
  /* Pestaña Menú                                                        */
  /* ------------------------------------------------------------------ */
  function renderMenuTab(view) {
    const total = S.menu.productos.length, sold = S.menu.productos.filter(function (p) { return p.agotado; }).length;
    view.appendChild(h('div', { class: 'owner__bar' },
      h('p', { class: 'muted', text: total + ' productos · ' + sold + ' agotados' }),
      h('div', { class: 'row-actions row-actions--wrap' },
        h('button', { class: 'btn btn--primary', type: 'button', text: '+ Nuevo platillo', onClick: function () { openEditor(null, view); } }),
        h('button', { class: 'btn btn--ghost', type: 'button', text: '+ Categoría', onClick: function () { openCategoryForm(view); } })
      )
    ));

    S.menu.categorias.forEach(function (c) {
      const prods = S.menu.productos.filter(function (p) { return p.cat === c.id; });
      view.appendChild(h('div', { class: 'owner__cat' },
        h('h3', { text: (c.icono ? c.icono + ' ' : '') + c.nombre }),
        !prods.length ? h('button', { class: 'link-btn link-btn--danger', type: 'button', text: 'Eliminar categoría vacía', onClick: function () {
          U.confirmDialog('¿Eliminar la categoría «' + c.nombre + '»?', 'Eliminar', function () {
            S.menu.categorias = S.menu.categorias.filter(function (x) { return x.id !== c.id; });
            if (!S.menu.categorias.length) { U.toast('Debe quedar al menos una categoría.', 'error'); S.menu.categorias.push(c); return; }
            persist(); redrawKeepScroll(view, renderMenuTab);
          });
        } }) : null
      ));
      prods.forEach(function (p) { view.appendChild(productRow(p, view)); });
    });
  }

  function persist() {
    S.saveMenu();
    MD.menuUI.renderChips();
    MD.menuUI.renderSections();
  }

  function productRow(p, view) {
    const price = h('input', { class: 'input input--price', type: 'number', min: 0, step: '0.5', inputmode: 'decimal', 'aria-label': 'Precio de ' + p.nombre });
    price.value = String(p.precio);
    price.addEventListener('change', function () {
      const v = Math.max(0, Math.round(U.num(price.value, p.precio) * 100) / 100);
      p.precio = v; price.value = String(v);
      persist(); U.toast('Precio guardado');
    });
    const sw = h('button', { class: 'switch', type: 'button', role: 'switch' });
    const row = h('div', { class: 'orow' });
    function paint() {
      sw.setAttribute('aria-checked', p.agotado ? 'false' : 'true');
      sw.setAttribute('aria-label', (p.agotado ? 'Agotado: ' : 'Disponible: ') + p.nombre);
      sw.textContent = p.agotado ? 'Agotado' : 'Disponible';
      sw.classList.toggle('switch--off', p.agotado);
      row.classList.toggle('orow--sold', p.agotado);
    }
    sw.addEventListener('click', function () { p.agotado = !p.agotado; paint(); persist(); U.toast(p.agotado ? 'Marcado como agotado' : 'Marcado como disponible'); });
    row.appendChild(h('div', { class: 'orow__name' }, h('strong', { text: p.nombre }), h('small', { class: 'muted', text: p.etiquetas.join(' · ') })));
    row.appendChild(h('div', { class: 'orow__controls' },
      h('label', { class: 'orow__price' }, h('span', { class: 'sr-only', text: 'Precio' }), '$', price),
      sw,
      h('button', { class: 'btn btn--ghost btn--sm', type: 'button', text: 'Editar', onClick: function () { openEditor(p, view); } })
    ));
    paint();
    return row;
  }

  function openCategoryForm(view) {
    const name = h('input', { class: 'input', type: 'text', maxlength: 40, placeholder: 'Ej. Ensaladas', 'aria-label': 'Nombre de la categoría' });
    const icon = h('input', { class: 'input', type: 'text', maxlength: 4, placeholder: '🥗', 'aria-label': 'Emoji' });
    const err = h('p', { class: 'form-error', hidden: true });
    let sheet;
    sheet = U.openSheet({ title: 'Nueva categoría', className: 'sheet--small', content: h('div', { class: 'confirm' },
      h('label', { class: 'field' }, h('span', { class: 'field__label', text: 'Nombre' }), name),
      h('label', { class: 'field' }, h('span', { class: 'field__label', text: 'Emoji (opcional)' }), icon),
      err,
      h('div', { class: 'row-actions' },
        h('button', { class: 'btn btn--ghost', type: 'button', text: 'Cancelar', onClick: function () { sheet.close(); } }),
        h('button', { class: 'btn btn--primary', type: 'button', text: 'Crear', onClick: function () {
          const n = name.value.trim();
          if (!n) { err.textContent = 'Escribe un nombre.'; err.hidden = false; return; }
          let id = U.slug(n);
          while (S.menu.categorias.some(function (c) { return c.id === id; })) id += '-2';
          S.menu.categorias.push({ id: id, nombre: n.slice(0, 60), icono: icon.value.trim().slice(0, 8) });
          persist(); sheet.close(); redrawKeepScroll(view, renderMenuTab);
        } })
      )
    ) });
  }

  /* ---- editor de producto ---- */
  function optionsToText(opts) {
    return opts.map(function (g) {
      return g.titulo + ' | ' + (g.tipo === 'multiple' ? 'multiple:' + g.max : 'unica') + ' | ' + (g.requerido ? 'obligatorio' : 'opcional') + ' | ' +
        g.items.map(function (i) { return i.nombre + (i.precio ? ':' + i.precio : ''); }).join(', ');
    }).join('\n');
  }

  function textToOptions(text) {
    const out = [];
    text.split('\n').forEach(function (line, idx) {
      line = line.trim();
      if (!line) return;
      const parts = line.split('|').map(function (x) { return x.trim(); });
      if (parts.length < 4) throw new Error('Opciones, línea ' + (idx + 1) + ': usa el formato  Título | unica | obligatorio | Item:precio, Item:precio');
      const m = /^multiple(?::(\d+))?$/i.exec(parts[1]);
      const tipo = m ? 'multiple' : 'unica';
      const items = parts.slice(3).join('|').split(',').map(function (raw) {
        const i = raw.lastIndexOf(':');
        const nombre = (i >= 0 ? raw.slice(0, i) : raw).trim();
        return { nombre: nombre, precio: i >= 0 ? U.num(raw.slice(i + 1), 0) : 0 };
      }).filter(function (it) { return it.nombre; });
      if (!items.length) throw new Error('Opciones, línea ' + (idx + 1) + ': agrega al menos un elemento.');
      out.push({ id: U.slug(parts[0]), titulo: parts[0], tipo: tipo, requerido: /^obligatori/i.test(parts[2]), max: m && m[1] ? parseInt(m[1], 10) : items.length, items: items });
    });
    return out;
  }

  function openEditor(prod, view) {
    const isNew = !prod;
    const f = {
      nombre: h('input', { class: 'input', type: 'text', maxlength: 80 }),
      desc: h('textarea', { class: 'input', rows: 3, maxlength: 280 }),
      precio: h('input', { class: 'input', type: 'number', min: 0, step: '0.5', inputmode: 'decimal' }),
      cat: h('select', { class: 'input' }, S.menu.categorias.map(function (c) { return h('option', { value: c.id, text: c.nombre }); })),
      emoji: h('input', { class: 'input', type: 'text', maxlength: 4, placeholder: '🌮' }),
      img: h('input', { class: 'input', type: 'url', maxlength: 400, placeholder: 'https://… o img/platillo.jpg (opcional)' }),
      opciones: h('textarea', { class: 'input mono', rows: 5, placeholder: 'Salsa | unica | obligatorio | Roja, Verde, Habanero:5\nExtras | multiple:2 | opcional | Queso:15, Tocino:20' })
    };
    f.nombre.value = prod ? prod.nombre : '';
    f.desc.value = prod ? prod.desc : '';
    f.precio.value = prod ? String(prod.precio) : '';
    f.cat.value = prod ? prod.cat : S.menu.categorias[0].id;
    f.emoji.value = prod ? prod.emoji : '';
    f.img.value = prod ? prod.img : '';
    f.opciones.value = prod ? optionsToText(prod.opciones) : '';
    const tagSet = {};
    (prod ? prod.etiquetas : []).forEach(function (t) { tagSet[t] = true; });
    const tagBoxes = S.cfg.etiquetas.map(function (t) {
      const cb = h('input', { type: 'checkbox', value: t });
      cb.checked = !!tagSet[t];
      return h('label', { class: 'chip chip--check' }, cb, h('span', { text: t }));
    });
    const sold = h('input', { type: 'checkbox' });
    sold.checked = !!(prod && prod.agotado);
    const err = h('p', { class: 'form-error', role: 'alert', hidden: true });
    let sheet;

    function save() {
      err.hidden = true;
      try {
        const nombre = f.nombre.value.trim();
        if (!nombre) throw new Error('Escribe el nombre del platillo.');
        const precio = U.num(f.precio.value, NaN);
        if (!isFinite(precio) || precio < 0) throw new Error('Escribe un precio válido.');
        const extra = prod ? prod.etiquetas.filter(function (t) { return S.cfg.etiquetas.indexOf(t) < 0; }) : [];
        const data = {
          id: prod ? prod.id : U.slug(nombre), cat: f.cat.value, nombre: nombre, desc: f.desc.value.trim(), precio: precio,
          emoji: f.emoji.value.trim(), img: f.img.value.trim(),
          etiquetas: tagBoxes.map(function (l) { return l.querySelector('input'); }).filter(function (i) { return i.checked; }).map(function (i) { return i.value; }).concat(extra),
          agotado: sold.checked, opciones: textToOptions(f.opciones.value)
        };
        if (data.img && !U.safeUrl(data.img)) throw new Error('La imagen debe ser una ruta o una URL http(s).');
        const next = { categorias: S.menu.categorias, productos: S.menu.productos.slice() };
        if (prod) next.productos[next.productos.indexOf(prod)] = data; else next.productos.push(data);
        S.menu = S.sanitizeMenu(next);
        persist();
        sheet.close();
        redrawKeepScroll(view, renderMenuTab);
        U.toast(isNew ? 'Platillo agregado' : 'Cambios guardados');
      } catch (e) {
        err.textContent = e.message; err.hidden = false;
      }
    }

    const content = h('div', { class: 'pform editor' },
      lab('Nombre *', f.nombre), lab('Descripción', f.desc), lab('Precio *', f.precio), lab('Categoría', f.cat),
      lab('Emoji (para el respaldo visual)', f.emoji), lab('Imagen (opcional)', f.img),
      h('div', { class: 'field' }, h('span', { class: 'field__label', text: 'Etiquetas' }), h('div', { class: 'chips chips--wrap' }, tagBoxes)),
      h('label', { class: 'field field--inline' }, sold, h('span', { text: 'Marcar como agotado' })),
      lab('Opciones de personalización (una por línea)', f.opciones),
      h('p', { class: 'muted small', text: 'Formato: Título | unica o multiple:máx | obligatorio u opcional | Elemento:precio extra, Elemento2. Ejemplo: Salsa | unica | obligatorio | Roja, Verde, Habanero:5' }),
      err,
      h('div', { class: 'row-actions row-actions--wrap' },
        prod ? h('button', { class: 'btn btn--danger', type: 'button', text: 'Eliminar', onClick: function () {
          U.confirmDialog('¿Eliminar «' + prod.nombre + '» del menú?', 'Eliminar', function () {
            S.menu.productos = S.menu.productos.filter(function (x) { return x !== prod; });
            persist(); sheet.close(); redrawKeepScroll(view, renderMenuTab);
          });
        } }) : null,
        h('button', { class: 'btn btn--ghost', type: 'button', text: 'Cancelar', onClick: function () { sheet.close(); } }),
        h('button', { class: 'btn btn--primary', type: 'button', text: 'Guardar', onClick: save })
      )
    );
    sheet = U.openSheet({ title: isNew ? 'Nuevo platillo' : 'Editar platillo', content: content, className: 'sheet--product' });
    function lab(text, control) { return h('label', { class: 'field' }, h('span', { class: 'field__label', text: text }), control); }
  }

  /* ------------------------------------------------------------------ */
  /* Pestaña QR                                                          */
  /* ------------------------------------------------------------------ */
  function defaultUrl() {
    const saved = U.storage.get('qrUrl', '');
    if (saved) return saved;
    if (S.cfg.urlPublica) return S.cfg.urlPublica;
    return (location.origin + location.pathname).replace(/index\.html$/, '');
  }

  function renderQrTab(view) {
    const url = h('input', { class: 'input', type: 'url', id: 'qr-url', maxlength: 500, 'aria-label': 'Dirección del menú', placeholder: 'https://tu-usuario.github.io/tu-menu/' });
    url.value = defaultUrl();
    const level = h('select', { class: 'input', 'aria-label': 'Nivel de corrección de errores' },
      h('option', { value: 'M', text: 'Estándar (M) — recomendado' }),
      h('option', { value: 'Q', text: 'Alto (Q) — para impresiones rústicas' }),
      h('option', { value: 'H', text: 'Máximo (H) — QR más denso' })
    );
    const box = h('div', { class: 'qrbox' });
    const warn = h('p', { class: 'notice', hidden: true });
    const info = h('p', { class: 'muted small' });
    let qr = null;

    function build() {
      U.clear(box);
      const v = url.value.trim();
      const safe = U.safeUrl(v);
      if (!v) { warn.textContent = 'Escribe la dirección pública de tu menú.'; warn.hidden = false; qr = null; return; }
      if (!safe) { warn.textContent = 'La dirección debe empezar con https:// (o http://).'; warn.hidden = false; qr = null; return; }
      const local = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|192\.168\.|10\.)/i.test(v);
      warn.textContent = local ? '⚠️ Esta dirección solo funciona en tu red o computadora. Para imprimir, escribe la URL pública del menú (por ejemplo la de GitHub Pages).' : '';
      warn.hidden = !local;
      try {
        qr = Q.encode(v, level.value);
        box.appendChild(Q.toSvg(qr, { margin: 4, label: 'Código QR de ' + (S.cfg.negocio.nombre || 'tu menú') }));
        info.textContent = 'Versión ' + qr.version + ' · ' + qr.size + '×' + qr.size + ' módulos. Prueba escanearlo con tu celular antes de imprimir.';
        U.storage.set('qrUrl', v);
      } catch (e) { qr = null; warn.textContent = e.message; warn.hidden = false; }
    }
    url.addEventListener('input', U.debounce(build, 150));
    level.addEventListener('change', build);

    const fname = U.slug(S.cfg.negocio.nombre || 'menu');
    function need(fn) { return function () { if (!qr) { U.toast('Primero escribe una dirección válida.', 'error'); return; } fn(); }; }

    view.appendChild(h('div', { class: 'qr' },
      h('label', { class: 'field' }, h('span', { class: 'field__label', text: 'Dirección (URL) de tu menú' }), url),
      h('label', { class: 'field' }, h('span', { class: 'field__label', text: 'Resistencia del código' }), level),
      warn,
      box, info,
      h('div', { class: 'row-actions row-actions--wrap' },
        h('button', { class: 'btn btn--primary', type: 'button', text: '⬇️ Cartel para imprimir (PNG)', onClick: need(function () { downloadPoster(qr, url.value.trim(), fname); }) }),
        h('button', { class: 'btn btn--ghost', type: 'button', text: '🖨️ Imprimir cartel', onClick: need(function () { printPoster(qr, url.value.trim()); }) })
      ),
      h('div', { class: 'row-actions row-actions--wrap' },
        h('button', { class: 'btn btn--ghost', type: 'button', text: 'Solo QR (PNG)', onClick: need(function () {
          Q.toPngBlob(qr, 1024, { margin: 4 }).then(function (b) { U.download('qr-' + fname + '.png', b); });
        }) }),
        h('button', { class: 'btn btn--ghost', type: 'button', text: 'Solo QR (SVG)', onClick: need(function () {
          U.download('qr-' + fname + '.svg', Q.svgString(qr, { margin: 4, px: 1024 }), 'image/svg+xml');
        }) })
      )
    ));
    build();
  }

  function posterColors() {
    const t = S.cfg.tema;
    return {
      bg: U.isHexColor(t.primario) ? t.primario : '#d9480f',
      fg: U.isHexColor(t.primario) && U.luminance(t.primario) > 0.5 ? '#1b1b1b' : '#ffffff'
    };
  }

  function downloadPoster(qr, url, fname) {
    const W = 1240, H = 1754, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d'), col = posterColors(), n = S.cfg.negocio;
    const font = '-apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
    ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = col.bg; ctx.fillRect(0, 0, W, 430);
    ctx.fillStyle = col.fg; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = '700 120px ' + font;
    fitText(ctx, (n.logo && !/^https?:|[./]/.test(n.logo) ? n.logo + ' ' : '') + (n.nombre || ''), W / 2, 220, W - 140, 96);
    ctx.font = '400 48px ' + font;
    fitText(ctx, n.eslogan || '', W / 2, 320, W - 160, 48);
    ctx.fillStyle = '#1b1b1b'; ctx.font = '800 92px ' + font;
    ctx.fillText('Escanea y pide', W / 2, 590);
    ctx.font = '400 54px ' + font;
    ctx.fillText('directo por WhatsApp', W / 2, 660);
    const size = 760, x = (W - size) / 2, y = 740;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = col.bg; ctx.lineWidth = 12;
    ctx.strokeRect(x - 30, y - 30, size + 60, size + 60);
    Q.drawOn(ctx, qr, x, y, size, { margin: 2 });
    ctx.fillStyle = '#1b1b1b'; ctx.font = '600 50px ' + font;
    ctx.fillText('📱 Abre la cámara de tu celular', W / 2, 1620);
    ctx.font = '400 38px ' + font; ctx.fillStyle = '#555555';
    fitText(ctx, url, W / 2, 1690, W - 160, 30);
    cv.toBlob(function (b) { U.download('cartel-qr-' + fname + '.png', b); }, 'image/png');
  }

  function fitText(ctx, text, x, y, maxW, minSize) {
    let size = parseInt(/(\d+)px/.exec(ctx.font)[1], 10);
    while (ctx.measureText(text).width > maxW && size > (minSize || 20)) { size -= 4; ctx.font = ctx.font.replace(/\d+px/, size + 'px'); }
    ctx.fillText(text, x, y);
  }

  function printPoster(qr, url) {
    const root = document.getElementById('print-root'), n = S.cfg.negocio, col = posterColors();
    U.clear(root);
    root.appendChild(h('div', { class: 'poster' },
      h('div', { class: 'poster__head', style: 'background:' + col.bg + ';color:' + col.fg },
        h('div', { class: 'poster__name', text: (n.logo && !/^https?:|[./]/.test(n.logo) ? n.logo + ' ' : '') + (n.nombre || '') }),
        n.eslogan ? h('div', { class: 'poster__tag', text: n.eslogan }) : null
      ),
      h('div', { class: 'poster__cta', text: 'Escanea y pide' }),
      h('div', { class: 'poster__sub', text: 'directo por WhatsApp' }),
      h('div', { class: 'poster__qr', style: 'border-color:' + col.bg }, Q.toSvg(qr, { margin: 2 })),
      h('div', { class: 'poster__how', text: '📱 Abre la cámara de tu celular' }),
      h('div', { class: 'poster__url', text: url })
    ));
    document.body.classList.add('printing');
    const cleanup = function () { document.body.classList.remove('printing'); U.clear(root); window.removeEventListener('afterprint', cleanup); };
    window.addEventListener('afterprint', cleanup);
    setTimeout(function () { window.print(); }, 80);
  }

  /* ------------------------------------------------------------------ */
  /* Pestaña Respaldo                                                    */
  /* ------------------------------------------------------------------ */
  function renderDataTab(view) {
    const fname = U.slug(S.cfg.negocio.nombre || 'menu');
    const paste = h('textarea', { class: 'input mono', rows: 5, placeholder: 'Pega aquí el JSON del menú…', 'aria-label': 'JSON del menú a importar' });
    const file = h('input', { type: 'file', accept: 'application/json,.json', class: 'sr-only', id: 'import-file' });
    const msg = h('p', { class: 'form-error', hidden: true, role: 'alert' });

    function doImport(text) {
      msg.hidden = true;
      let data;
      try { data = JSON.parse(text); } catch (e) { msg.textContent = 'El archivo no es un JSON válido.'; msg.hidden = false; return; }
      try {
        const clean = S.sanitizeMenu(data);
        U.confirmDialog('Se reemplazará tu menú actual por uno con ' + clean.productos.length + ' productos en ' + clean.categorias.length + ' categorías. ¿Continuar?', 'Importar', function () {
          S.replaceMenu(clean);
          MD.menuUI.renderChips(); MD.menuUI.renderSections();
          U.toast('Menú importado');
          if (panel) panel.refresh();
        });
      } catch (e) { msg.textContent = e.message; msg.hidden = false; }
    }
    file.addEventListener('change', function () {
      const f = file.files && file.files[0];
      if (!f) return;
      if (f.size > 2 * 1024 * 1024) { msg.textContent = 'El archivo es demasiado grande (máx. 2 MB).'; msg.hidden = false; return; }
      const r = new FileReader();
      r.onload = function () { doImport(String(r.result)); file.value = ''; };
      r.readAsText(f);
    });

    view.appendChild(h('div', { class: 'data' },
      h('section', { class: 'data__sec' },
        h('h3', { text: '📤 Publicar cambios para todos tus clientes' }),
        h('p', { class: 'muted', text: 'Lo que editas aquí vive en este celular o computadora. Para que lo vea todo el mundo, copia el código y pégalo en config-menu.js (reemplaza las secciones «categorias» y «productos»), luego sube el archivo a GitHub.' }),
        h('div', { class: 'row-actions row-actions--wrap' },
          h('button', { class: 'btn btn--primary', type: 'button', text: 'Copiar código para config-menu.js', onClick: function () { U.copy(S.exportConfigSnippet()).then(function () { U.toast('Código copiado'); }); } })
        )
      ),
      h('section', { class: 'data__sec' },
        h('h3', { text: '💾 Exportar / importar menú (JSON)' }),
        h('div', { class: 'row-actions row-actions--wrap' },
          h('button', { class: 'btn btn--ghost', type: 'button', text: 'Descargar menú .json', onClick: function () { U.download('menu-' + fname + '.json', S.exportJSON(), 'application/json'); } }),
          h('label', { class: 'btn btn--ghost', for: 'import-file', tabindex: '0', text: 'Cargar archivo .json', onKeydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } } })
        ),
        file, paste,
        h('div', { class: 'row-actions' }, h('button', { class: 'btn btn--ghost', type: 'button', text: 'Importar texto pegado', onClick: function () { doImport(paste.value); } })),
        msg
      ),
      h('section', { class: 'data__sec' },
        h('h3', { text: '♻️ Restaurar' }),
        h('p', { class: 'muted', text: S.hasLocalEdits ? 'Este dispositivo tiene ediciones guardadas.' : 'Este dispositivo muestra el menú original de config-menu.js.' }),
        h('div', { class: 'row-actions row-actions--wrap' },
          h('button', { class: 'btn btn--danger', type: 'button', text: 'Volver al menú original', onClick: function () {
            U.confirmDialog('Se borrarán tus ediciones de este dispositivo y volverá el menú de config-menu.js. ¿Continuar?', 'Restaurar', function () {
              S.resetMenu(); MD.menuUI.renderChips(); MD.menuUI.renderSections(); U.toast('Menú restaurado'); if (panel) panel.refresh();
            });
          } }),
          h('button', { class: 'btn btn--ghost', type: 'button', text: 'Cerrar sesión de dueño', onClick: function () { U.session.remove('owner'); if (panel) panel.close(); U.toast('Sesión cerrada'); } })
        )
      )
    ));
  }
})();
