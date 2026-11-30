# MenuDirecto QR

Menú digital interactivo con carrito, **pedido directo por WhatsApp** y **generador de código QR** integrado.
Pensado para venderse como producto terminado a negocios de comida (taquerías, pizzerías, boneless/alitas,
cafeterías, postres, snacks, cocinas locales).

100 % estático: HTML + CSS + JavaScript vanilla, sin build, sin dependencias, sin servidor.
Funciona en **GitHub Pages**, es **mobile-first** y se instala como **PWA**.

## Qué incluye

**Para el comensal**
- Barra de categorías fija con resaltado automático, buscador instantáneo (sin distinguir acentos) y filtros rápidos por etiqueta (Más pedido, Picante, Promo…).
- Tarjetas con imagen (con respaldo elegante de emoji + degradado si no hay imagen o falla), descripción, precio y etiquetas.
- Personalización por producto: opciones únicas o múltiples (salsa, término, extras con costo), límites por grupo, instrucciones especiales y cantidad. Precio en vivo.
- Carrito persistente con edición de cada línea, modalidad **Mesa / Recoger / Envío a domicilio**, zonas de envío con costo, mínimo y envío gratis desde cierto monto.
- Pago en **efectivo** (calcula el cambio), **transferencia** (muestra y copia la CLABE) o **tarjeta**.
- Botón **Enviar pedido por WhatsApp**: genera un ticket ordenado y abre `wa.me` listo para enviar.
- Indicador automático **Abierto ahora / Cerrado** según horarios y zona horaria (soporta cierre pasada la medianoche y varios turnos por día).

**Para el dueño del negocio — «Modo dueño» (botón al pie del menú, protegido por PIN)**
- Editar precios, marcar **Agotado/Disponible** al instante, agregar, editar y eliminar platillos y categorías.
- **Generador de QR** local (sin librerías externas ni servicios): descarga PNG/SVG, **cartel listo para imprimir** (PNG o impresión directa en A4).
- Exportar / importar el menú en **JSON** y copiar el código para pegarlo en `config-menu.js`.

**Técnico**
- Toda la configuración del cliente vive en **`config-menu.js`**: clonar y personalizar toma minutos.
- Todo texto del usuario se pinta con `textContent` (sin `innerHTML`): protegido contra XSS. Los JSON importados se sanean y las URLs de imagen solo admiten `http(s)`/rutas relativas.
- Carrito, datos del pedido y ediciones del dueño se guardan en `localStorage`.
- `manifest.json` + Service Worker (stale-while-revalidate): carga ultrarrápida y funciona sin conexión.

## Estructura

```
index.html            Página única
config-menu.js        ← ÚNICO archivo a editar por cliente (negocio, tema, WhatsApp, horarios, envío, pagos, menú)
css/styles.css        Estilos (los colores salen del tema de la config)
js/util.js            Utilidades seguras (DOM sin innerHTML, moneda, storage, modales)
js/store.js           Datos: menú, carrito, horarios, totales, mensaje de WhatsApp
js/qr.js              Generador de códigos QR (UTF-8, versiones 1-40, niveles L/M/Q/H)
js/ui-menu.js         Portada, buscador, categorías, tarjetas, personalización
js/ui-cart.js         Carrito, datos del pedido, envío por WhatsApp
js/ui-owner.js        Modo dueño: PIN, editor, QR, respaldo
js/app.js             Arranque
manifest.json, sw.js  PWA
icons/                Íconos de la app
tests/                Pruebas (e2e con Playwright y horarios)
GUIA_ENTREGA_CLIENTE.md   Guía paso a paso para entregar a un cliente nuevo
```

## Probar en local

Cualquier servidor estático sirve (el Service Worker requiere `http://localhost` o `https`):

```bash
python3 -m http.server 8080
```

Abre <http://localhost:8080>. El PIN de dueño de la demo es **2468** (cámbialo en `config-menu.js`).

## Pruebas

```bash
npm install playwright jsqr pngjs   # una vez
node tests/horarios.js              # lógica de "Abierto ahora"
node tests/e2e.js                   # flujo completo en móvil y escritorio, sin errores de consola
```

## Límites que conviene explicar al cliente (honestidad comercial)

- Es un sitio **estático**: no hay base de datos ni cuentas. Lo que el dueño edita en el Modo dueño se guarda en **ese dispositivo**. Para que los cambios los vean **todos** los clientes, se copian a `config-menu.js` y se suben a GitHub (la guía explica cómo, en 2 minutos).
- El **PIN es una barrera de interfaz**, no seguridad real: el archivo de configuración es público. Sirve para evitar que un comensal curioso cambie precios en su propio teléfono, no para proteger datos.
- El pedido llega por WhatsApp como mensaje; no hay panel de pedidos ni cobro en línea.

Guía de entrega completa: [`GUIA_ENTREGA_CLIENTE.md`](GUIA_ENTREGA_CLIENTE.md).
