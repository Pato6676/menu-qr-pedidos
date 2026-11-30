/* MenuDirecto QR · app.js — arranque de la aplicación */
(function () {
  'use strict';
  const MD = (window.MD = window.MD || {});
  const U = MD.util, S = MD.store;

  function fatal(msg) {
    const root = document.getElementById('app');
    U.clear(root);
    root.appendChild(U.h('div', { class: 'fatal' },
      U.h('h1', { text: 'No se pudo cargar el menú' }),
      U.h('p', { text: msg })
    ));
  }

  function init() {
    const root = document.getElementById('app');
    try {
      S.initConfig(window.CONFIG_MENU);
      S.loadMenu();
      S.loadCart();
      S.loadCheckout();
      MD.menuUI.applyTheme();
      MD.menuUI.mount(root);
      MD.cartUI.mountBar();
    } catch (e) {
      console.error(e);
      fatal(e && e.message ? e.message : 'Revisa el archivo config-menu.js.');
      return;
    }
    if (location.hash === '#dueno') MD.ownerUI.open();
    window.addEventListener('hashchange', function () { if (location.hash === '#dueno') MD.ownerUI.open(); });

    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function (err) { console.warn('Service Worker no registrado:', err); });
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
