# Guía de entrega: de la demo al menú de tu cliente (≈ 30 minutos)

Esta guía explica cómo clonar **MenuDirecto QR**, adaptarlo a un negocio nuevo, generar su QR y publicarlo gratis en **GitHub Pages**.

---

## 0. Antes de empezar: pídele esto al cliente

| Dato | Para qué sirve |
|---|---|
| Nombre del negocio, eslogan, dirección | Portada y cartel |
| Logo (PNG/JPG cuadrado) o un emoji | Portada |
| Color de marca (ej. `#C92A2A`) | Tema |
| **WhatsApp que recibirá pedidos** (con lada) | Botón de pedido |
| Horarios por día | Indicador «Abierto ahora» |
| Menú completo con precios (y qué se puede personalizar) | Catálogo |
| ¿Hacen envío? Zonas, costo, mínimo | Envío a domicilio |
| Formas de pago (y datos de transferencia) | Pagos |
| Fotos de platillos (opcional) | Tarjetas |

---

## 1. Crear el proyecto del cliente

1. Entra al repositorio de MenuDirecto QR y pulsa **Use this template / Fork**, o clónalo:
   ```bash
   git clone https://github.com/TU-USUARIO/menu-qr-pedidos.git menu-nombre-cliente
   cd menu-nombre-cliente
   ```
2. (Recomendado) Crea un repositorio **nuevo por cliente** y sube ahí la copia, para que cada uno tenga su propia URL y su propia configuración.

> Solo necesitas editar **`config-menu.js`**. No toques los archivos de `js/` ni `css/`.

---

## 2. Personalizar `config-menu.js`

Abre el archivo con cualquier editor de texto (VS Code, Bloc de notas, o el editor web de GitHub con la tecla `.`). Está comentado por secciones. Cambia, en este orden:

### 2.1 Negocio
```js
negocio: {
  nombre: "Taquería El Güero",
  eslogan: "Los mejores tacos de la colonia",
  logo: "img/logo.png",     // o un emoji: "🌮"
  banner: "img/portada.jpg",// opcional
  direccion: "Calle 5 #123, Col. Centro",
  ...
}
```
Si usas imágenes, crea una carpeta `img/` y súbelas ahí (ver sección 7).

### 2.2 Colores
```js
tema: { primario: "#C92A2A", secundario: "#2B2118", acento: "#F59F00", fondo: "#FFF8F0", ... }
```
Usa formato `#RRGGBB`. El texto de los botones se ajusta solo (claro u oscuro) según el color.

### 2.3 WhatsApp (¡lo más importante!)
```js
whatsapp: "5215512345678",
```
Solo dígitos: `52` (México) + 10 dígitos del número (el `1` intermedio es opcional). **Haz un pedido de prueba y verifica que el mensaje llega al número correcto.**

### 2.4 Horarios
```js
horarios: {
  lun: [["13:00", "22:00"]],
  mar: [],                                   // cerrado
  vie: [["13:00", "16:00"], ["19:00", "23:30"]], // dos turnos
  sab: [["18:00", "01:00"]],                 // cierra pasada la medianoche
  ...
}
```
Formato 24 h. `zonaHoraria` por defecto es `America/Mexico_City` (cámbiala si el negocio está en otra zona, p. ej. `America/Tijuana`, `America/Cancun`).
`permitirPedidoCerrado: false` bloquea el envío cuando el negocio está cerrado.

### 2.5 Modalidades, envío y pagos
- `modalidades`: pon `activo: false` a las que el negocio no ofrezca (ej. sin envío a domicilio).
- `zonasEnvio`: nombre, `costo`, `minimo` (compra mínima) y `gratisDesde` (0 = nunca gratis).
- `pagos`: activa/desactiva efectivo, transferencia (banco, titular, CLABE) y tarjeta (y en qué modalidades se acepta).

### 2.6 PIN del Modo dueño
```js
pinDueno: "7391",
```
Cámbialo por uno distinto **para cada cliente** (4 a 8 dígitos) y entrégaselo en privado. Recuerda: es una barrera de interfaz, no seguridad real (el archivo es público).

### 2.7 Identificador y versión
- `idAlmacen`: un nombre único por cliente (ej. `"taqueria-el-guero"`). Evita que dos menús alojados en el mismo dominio mezclen carrito y ediciones.
- `versionMenu`: súbelo (2, 3, 4…) cuando cambies el menú en el archivo y quieras que los dispositivos con ediciones locales del dueño tomen el menú nuevo (ver sección 6).

### 2.8 Categorías y productos
```js
categorias: [
  { id: "tacos", nombre: "Tacos", icono: "🌮" },
  { id: "bebidas", nombre: "Bebidas", icono: "🥤" }
],
productos: [
  {
    id: "taco-pastor", cat: "tacos", nombre: "Taco al pastor",
    desc: "Con piña, cebolla y cilantro.",
    precio: 18, emoji: "🌮", img: "img/pastor.jpg",
    etiquetas: ["Más pedido"], agotado: false,
    opciones: [
      { id: "salsa", titulo: "Salsa", tipo: "unica", requerido: true,
        items: [ { nombre: "Roja", precio: 0 }, { nombre: "Verde", precio: 0 } ] },
      { id: "extras", titulo: "Extras", tipo: "multiple", requerido: false, max: 2,
        items: [ { nombre: "Queso", precio: 15 }, { nombre: "Guacamole", precio: 20 } ] }
    ]
  }
]
```
Reglas rápidas:
- `id` único por producto, sin espacios. `cat` debe coincidir con el `id` de una categoría.
- `tipo: "unica"` = elegir una opción; `"multiple"` = varias, hasta `max`.
- `precio` dentro de `items` es el **costo adicional** (0 si no cuesta).
- Etiquetas disponibles: las de la lista `etiquetas` (Más pedido, Picante, Promo, Nuevo, Vegetariano).
- Sin `img`, se muestra el `emoji` sobre un degradado de color (se ve bien igual).
- Si cometes un error de sintaxis (coma de más, comilla sin cerrar) la página mostrará «No se pudo cargar el menú»: revisa la última línea que editaste.

> Atajo: puedes empezar editando el menú desde el **Modo dueño** del sitio ya publicado y luego usar **Respaldo → Copiar código para config-menu.js** (ver sección 6).

---

## 3. Probar en tu computadora

```bash
python3 -m http.server 8080
```
Abre <http://localhost:8080>. Revisa:

- [ ] Nombre, colores y logo correctos
- [ ] Indicador «Abierto ahora / Cerrado» coherente con los horarios
- [ ] Agregar un producto con opciones, ver el total en el carrito
- [ ] Probar cada modalidad (mesa / recoger / domicilio) y cada forma de pago
- [ ] **Enviar pedido por WhatsApp** → verificar que abre el chat del número correcto con el ticket completo
- [ ] En el celular (misma red Wi‑Fi: `http://IP-DE-TU-PC:8080`) o con las herramientas de desarrollador en vista móvil

---

## 4. Publicar en GitHub Pages

1. Sube el proyecto a un repositorio de GitHub (puede ser privado o público; Pages gratis requiere público en cuentas gratuitas).
   ```bash
   git add . && git commit -m "Menú de Taquería El Güero" && git push origin main
   ```
2. En GitHub: **Settings → Pages → Build and deployment → Source: «Deploy from a branch»** → Branch **`main`**, carpeta **`/ (root)`** → **Save**.
3. En 1–2 minutos aparece tu URL: `https://TU-USUARIO.github.io/NOMBRE-DEL-REPO/`.
4. Ábrela en el celular. Verifica que todo carga (el candado `https` aparece solo).

**Dominio propio (opcional):** en *Settings → Pages → Custom domain* escribe, por ejemplo, `menu.eltaquero.com` y crea un registro `CNAME` en tu proveedor de dominio apuntando a `TU-USUARIO.github.io`.

> El proyecto usa rutas relativas, así que funciona tanto en `usuario.github.io/repo/` como en un dominio propio.

---

## 5. Generar el QR y el cartel

1. Abre tu menú **ya publicado** (la URL de GitHub Pages).
2. Baja al pie y pulsa **🔒 Modo dueño**, escribe el PIN.
3. Pestaña **📱 Código QR**:
   - Verifica que la dirección sea la **URL pública** (empieza con `https://`). Si ves una advertencia de `localhost`, escribe la URL correcta. (Opcional: guárdala en `urlPublica` dentro de `config-menu.js` para que aparezca siempre.)
   - **⬇️ Cartel para imprimir (PNG)** → imagen lista para mandar a imprenta o imprimir (proporción A4/A5).
   - **🖨️ Imprimir cartel** → abre el diálogo de impresión con el cartel en A4.
   - **Solo QR (PNG / SVG)** → para ponerlo en volantes, stickers o cajas. El SVG es ideal para imprenta (se ve nítido en cualquier tamaño).
4. **Prueba el QR con 2 celulares distintos antes de imprimir.** Tamaño mínimo recomendado impreso: 3 × 3 cm (mejor 5 cm o más); buen contraste (negro sobre blanco) y sin cubrirlo con micas con reflejo.

Tip de venta: pon el cartel en mesas, mostrador, ventana y empaques; agrega el QR en el estado de WhatsApp Business y en el perfil de Instagram.

---

## 6. Cómo actualiza el dueño su menú (lo que debes explicarle)

El sitio es estático, así que hay **dos niveles** de edición:

| Qué quiere hacer | Cómo | ¿Quién lo ve? |
|---|---|---|
| Marcar **Agotado/Disponible** o cambiar un precio **en el momento** | Modo dueño → pestaña Menú | Solo el dispositivo donde lo hizo (útil para avisar «se acabó» a su equipo/mostrador) |
| **Publicar** cambios para **todos** los clientes | Modo dueño → **Respaldo → Copiar código para config-menu.js**, pegarlo en `config-menu.js` (reemplazando `categorias` y `productos`), subir a GitHub | Todos, en la siguiente visita |

Pasos para publicar cambios (también puedes hacerlo tú como servicio de mantenimiento):
1. Modo dueño → **Respaldo** → **Copiar código para config-menu.js**.
2. En GitHub abre `config-menu.js` → ✏️ **Editar** → reemplaza desde `categorias: [` hasta el final de `productos: [ ... ]` por el código copiado → **Commit changes**.
3. Sube `versionMenu` (por ejemplo de `1` a `2`) para que ningún dispositivo siga mostrando una edición local antigua.
4. En 1–2 minutos GitHub Pages publica; los clientes ven el cambio en su siguiente visita (la app se actualiza sola en segundo plano; con el Service Worker, a veces en la segunda apertura).

Otras opciones del Respaldo:
- **Descargar menú .json** → copia de seguridad.
- **Cargar archivo .json** → restaurar o pasar el menú de un dispositivo a otro.
- **Volver al menú original** → descarta las ediciones locales del dispositivo.

---

## 7. Imágenes (opcional pero recomendado)

1. Crea la carpeta `img/` y sube fotos **cuadradas** (≈ 600 × 600 px, JPG/WebP, < 100 KB cada una). Comprímelas con <https://squoosh.app>.
2. En el producto: `img: "img/pastor.jpg"`.
3. Si una foto falta o falla, el menú muestra automáticamente el emoji con degradado, sin romperse.

---

## 8. PWA (instalar como app)

- En el celular, abre la URL → menú del navegador → **«Agregar a pantalla de inicio»**. Funciona con mala señal gracias al Service Worker.
- Personaliza **`manifest.json`**: `name`, `short_name`, `theme_color` y `background_color` (mismo valor que `tema.primario` y `tema.fondo`). Reemplaza los iconos de `icons/` (`icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `icon.svg`) por el logo del cliente (mismos tamaños).
- Cuando cambies archivos de `js/` o `css/` en un proyecto ya entregado, sube el número de `VERSION` en `sw.js` (`'v1'` → `'v2'`) para forzar la actualización del caché.

---

## 9. Checklist final de entrega

- [ ] `config-menu.js` con datos reales (nombre, WhatsApp, horarios, envío, pagos, menú)
- [ ] `pinDueno` cambiado y entregado al dueño en privado
- [ ] `idAlmacen` único, `versionMenu` en su valor correcto
- [ ] Datos de transferencia reales (la CLABE de la demo es de ejemplo)
- [ ] Pedido de prueba completado hasta WhatsApp, en modalidad mesa, recoger y domicilio
- [ ] Sitio publicado en GitHub Pages y abierto desde un celular
- [ ] QR probado con 2 celulares; cartel impreso
- [ ] Dueño capacitado en: marcar agotados, cambiar precios, publicar cambios, respaldar el menú
- [ ] `manifest.json` e iconos con la marca del cliente

## Preguntas frecuentes

**El botón de WhatsApp no abre nada.** Revisa que `whatsapp` tenga solo dígitos con lada (`52…`). En computadora requiere WhatsApp Web/Desktop; el botón «Copiar pedido» sirve de respaldo.

**Cambié `config-menu.js` pero sigo viendo lo anterior.** Es el caché del Service Worker o una edición local del Modo dueño: recarga dos veces, o usa *Respaldo → Volver al menú original*, o sube `versionMenu`.

**«No se pudo cargar el menú».** Hay un error de sintaxis en `config-menu.js` (coma, comilla o llave faltante). Revisa la consola del navegador (F12) para ver la línea.

**¿Puedo cobrar en línea o recibir los pedidos en un panel?** No en esta versión: el pedido llega como mensaje de WhatsApp. Es una ventaja para negocios pequeños (cero comisiones, cero configuración), pero conviene decirlo al cliente desde la venta.

**¿Es seguro el PIN?** Es una barrera para evitar manipulación casual. Cualquiera con conocimientos técnicos puede leer `config-menu.js`. Los cambios del Modo dueño no afectan a otros dispositivos, así que un comensal no puede alterar el menú de los demás.
