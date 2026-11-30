/* =====================================================================
   MenuDirecto QR  ·  config-menu.js
   ---------------------------------------------------------------------
   ESTE ES EL ÚNICO ARCHIVO QUE SE EDITA PARA UN CLIENTE NUEVO.
   Cambia los datos, guarda y listo. Guía paso a paso: GUIA_ENTREGA_CLIENTE.md
   ===================================================================== */
window.CONFIG_MENU = {

  /* ---------- 1. NEGOCIO ---------- */
  negocio: {
    nombre: "Antojitos Doña Lupe",
    eslogan: "Cocina de la casa, directo a tu mesa",
    descripcion: "Tacos, boneless y alitas preparados al momento con recetas de familia.",
    logo: "🌮",            // un emoji o una ruta/URL de imagen (ej. "img/logo.png")
    banner: "",            // ruta/URL de imagen de portada (opcional; si va vacío se usa el color del tema)
    direccion: "Av. Juárez 123, Col. Centro, Ciudad de México",
    mapaUrl: "",           // enlace de Google Maps (opcional; si va vacío se busca por la dirección)
    instagram: "",         // opcional, ej. "https://instagram.com/mi_negocio"
    facebook: ""           // opcional
  },

  /* ---------- 2. TEMA DE COLORES (formato #RRGGBB) ---------- */
  tema: {
    primario: "#D9480F",   // botones y acentos principales
    secundario: "#2B2118", // encabezados oscuros / textos fuertes
    acento: "#F59F00",     // detalles (etiquetas de promo, estrellas)
    fondo: "#FFF8F0",      // fondo de la página
    superficie: "#FFFFFF", // fondo de tarjetas
    texto: "#2B2118"       // texto principal
  },

  /* ---------- 3. WHATSAPP PARA PEDIDOS ---------- */
  // Solo dígitos con lada de país. México: 52 + 10 dígitos (ej. 5215512345678 o 525512345678).
  whatsapp: "5215500000000",

  /* ---------- 4. MONEDA Y HORARIOS ---------- */
  moneda: { codigo: "MXN", locale: "es-MX" },

  zonaHoraria: "America/Mexico_City",

  // Rangos "HH:MM" en formato 24 h. Si el cierre es menor o igual que la apertura,
  // se entiende que cierra después de medianoche (ej. 18:00 → 01:00).
  // Usa [] para un día cerrado. Puedes poner varios rangos por día (ej. comida y cena).
  horarios: {
    lun: [["12:00", "22:00"]],
    mar: [["12:00", "22:00"]],
    mie: [["12:00", "22:00"]],
    jue: [["12:00", "22:00"]],
    vie: [["12:00", "23:30"]],
    sab: [["12:00", "23:30"]],
    dom: [["12:00", "20:00"]]
  },

  // true  = si está cerrado igual se puede enviar el pedido (queda programado por WhatsApp).
  // false = si está cerrado se bloquea el envío.
  permitirPedidoCerrado: true,

  /* ---------- 5. MODALIDADES DE PEDIDO ---------- */
  // id válidos: "mesa", "recoger", "domicilio". Pon activo:false para ocultar una.
  modalidades: [
    { id: "mesa",      nombre: "Comer en mesa",         activo: true },
    { id: "recoger",   nombre: "Recoger en sucursal",   activo: true },
    { id: "domicilio", nombre: "Envío a domicilio",     activo: true }
  ],

  /* ---------- 6. ENVÍO A DOMICILIO ---------- */
  // costo: lo que se cobra. minimo: compra mínima en esa zona (0 = sin mínimo).
  // gratisDesde: si el subtotal alcanza esta cifra el envío es gratis (0 = nunca gratis).
  zonasEnvio: [
    { id: "centro",   nombre: "Centro y colonias cercanas (hasta 2 km)", costo: 25, minimo: 120, gratisDesde: 450 },
    { id: "media",    nombre: "Zona media (2 a 4 km)",                   costo: 45, minimo: 180, gratisDesde: 600 },
    { id: "lejana",   nombre: "Zona lejana (4 a 6 km)",                  costo: 70, minimo: 250, gratisDesde: 0 }
  ],

  /* ---------- 7. MÉTODOS DE PAGO ---------- */
  pagos: {
    efectivo: { activo: true, nombre: "Efectivo" },
    transferencia: {
      activo: true,
      nombre: "Transferencia",
      banco: "BBVA",
      titular: "Guadalupe Ramírez López",
      clabe: "012345678901234567",       // dato de EJEMPLO: reemplázalo
      concepto: "Pedido + tu nombre"
    },
    tarjeta: {
      activo: true,
      nombre: "Tarjeta (terminal)",
      modalidades: ["mesa", "recoger"],  // dónde se acepta tarjeta
      nota: "Aceptamos Visa, Mastercard y American Express."
    }
  },

  /* ---------- 8. SEGURIDAD DEL MODO DUEÑO ---------- */
  // PIN de interfaz (4 a 8 dígitos). Es una barrera sencilla contra curiosos: NO es seguridad
  // real porque este sitio es estático y el PIN viaja en este archivo. Cámbialo por cada cliente.
  pinDueno: "2468",

  /* ---------- 9. QR ---------- */
  // URL pública final del menú (la de GitHub Pages o tu dominio). Si se deja vacía, el generador
  // de QR usa la dirección desde la que estás abriendo el menú.
  urlPublica: "",

  /* ---------- 10. TÉCNICO ---------- */
  // Identificador para guardar datos en el celular. Cámbialo por cliente si compartes dominio.
  idAlmacen: "menudirecto-demo",
  // Súbelo (ej. 2, 3...) cuando cambies categorías/productos aquí y quieras que los celulares
  // que ya tenían guardadas ediciones del Modo Dueño tomen el menú nuevo.
  versionMenu: 1,

  /* ---------- 11. ETIQUETAS DISPONIBLES ---------- */
  etiquetas: ["Más pedido", "Picante", "Promo", "Nuevo", "Vegetariano"],

  /* ---------- 12. CATEGORÍAS ---------- */
  categorias: [
    { id: "combos",   nombre: "Combos",                 icono: "🍱" },
    { id: "platillos", nombre: "Tacos y Especialidades", icono: "🌮" },
    { id: "alitas",   nombre: "Boneless y Alitas",      icono: "🍗" },
    { id: "extras",   nombre: "Extras y Complementos",  icono: "🍟" },
    { id: "bebidas",  nombre: "Bebidas",                icono: "🥤" },
    { id: "postres",  nombre: "Postres",                icono: "🍰" }
  ],

  /* ---------- 13. PRODUCTOS ----------
     Campos: id (único), cat (id de categoría), nombre, desc, precio, emoji,
             img (opcional), etiquetas (lista), agotado (true/false),
             opciones: lista de grupos de personalización:
               { id, titulo, tipo: "unica" | "multiple", requerido: true/false, max: n (solo multiple),
                 items: [{ nombre, precio }] }   (precio = costo adicional, 0 si no cuesta)
  --------------------------------------------------------------------- */
  productos: [

    /* ===== COMBOS ===== */
    {
      id: "combo-pareja", cat: "combos", nombre: "Combo Pareja",
      desc: "6 tacos al pastor, orden de papas gajo y 2 refrescos. Ideal para compartir.",
      precio: 189, emoji: "🍱", etiquetas: ["Más pedido", "Promo"], agotado: false,
      opciones: [
        { id: "refresco", titulo: "Elige tus refrescos", tipo: "unica", requerido: true, items: [
          { nombre: "2 Coca-Cola", precio: 0 }, { nombre: "2 Sprite", precio: 0 },
          { nombre: "2 Jarritos de tamarindo", precio: 0 }, { nombre: "2 Aguas del día", precio: 0 } ] },
        { id: "salsa", titulo: "Salsa", tipo: "unica", requerido: true, items: [
          { nombre: "Roja (media)", precio: 0 }, { nombre: "Verde (suave)", precio: 0 },
          { nombre: "Habanero (muy picante)", precio: 0 } ] }
      ]
    },
    {
      id: "combo-familiar", cat: "combos", nombre: "Combo Familiar",
      desc: "12 boneless, 12 tacos surtidos, 2 papas grandes y refresco de 2 L. Para 4 personas.",
      precio: 449, emoji: "👨‍👩‍👧‍👦", etiquetas: ["Promo"], agotado: false,
      opciones: [
        { id: "salsa-b", titulo: "Salsa para los boneless", tipo: "unica", requerido: true, items: [
          { nombre: "BBQ", precio: 0 }, { nombre: "Búfalo", precio: 0 }, { nombre: "Mango habanero", precio: 0 },
          { nombre: "Lemon pepper", precio: 0 } ] },
        { id: "extras", titulo: "Agrega extras", tipo: "multiple", requerido: false, max: 3, items: [
          { nombre: "Aderezo ranch", precio: 12 }, { nombre: "Queso cheddar", precio: 20 }, { nombre: "Guacamole", precio: 25 } ] }
      ]
    },
    {
      id: "combo-individual", cat: "combos", nombre: "Combo Individual",
      desc: "3 tacos a elegir, papas y refresco chico. El favorito de la comida corrida.",
      precio: 99, emoji: "🥡", etiquetas: ["Más pedido"], agotado: false,
      opciones: [
        { id: "tacos", titulo: "Tipo de taco", tipo: "unica", requerido: true, items: [
          { nombre: "Pastor", precio: 0 }, { nombre: "Bistec", precio: 0 }, { nombre: "Suadero", precio: 0 }, { nombre: "Campechano", precio: 8 } ] },
        { id: "bebida", titulo: "Refresco", tipo: "unica", requerido: true, items: [
          { nombre: "Coca-Cola", precio: 0 }, { nombre: "Sprite", precio: 0 }, { nombre: "Agua de jamaica", precio: 0 } ] }
      ]
    },

    /* ===== TACOS Y ESPECIALIDADES ===== */
    {
      id: "tacos-pastor", cat: "platillos", nombre: "Tacos al Pastor (orden de 5)",
      desc: "Carne de cerdo marinada en adobo, piña asada, cebolla y cilantro en tortilla de maíz.",
      precio: 85, emoji: "🌮", etiquetas: ["Más pedido"], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Salsa", tipo: "unica", requerido: true, items: [
          { nombre: "Roja", precio: 0 }, { nombre: "Verde", precio: 0 }, { nombre: "Habanero", precio: 0 }, { nombre: "Sin salsa", precio: 0 } ] },
        { id: "extras", titulo: "Extras", tipo: "multiple", requerido: false, max: 3, items: [
          { nombre: "Queso gratinado", precio: 20 }, { nombre: "Guacamole", precio: 18 }, { nombre: "Cebollitas asadas", precio: 10 } ] }
      ]
    },
    {
      id: "tacos-bistec", cat: "platillos", nombre: "Tacos de Bistec (orden de 5)",
      desc: "Res a la plancha con cebolla, cilantro y limón. Sencillos y contundentes.",
      precio: 95, emoji: "🥩", etiquetas: [], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Salsa", tipo: "unica", requerido: true, items: [
          { nombre: "Roja", precio: 0 }, { nombre: "Verde", precio: 0 }, { nombre: "Sin salsa", precio: 0 } ] }
      ]
    },
    {
      id: "gringa", cat: "platillos", nombre: "Gringa de Pastor",
      desc: "Tortilla de harina con queso Chihuahua fundido y carne al pastor con piña.",
      precio: 65, emoji: "🫓", etiquetas: ["Nuevo"], agotado: false, opciones: []
    },
    {
      id: "quesadilla", cat: "platillos", nombre: "Quesadilla Grande",
      desc: "Tortilla de maíz azul con queso Oaxaca. Elige tu guisado.",
      precio: 58, emoji: "🧀", etiquetas: ["Vegetariano"], agotado: false,
      opciones: [
        { id: "guisado", titulo: "Guisado", tipo: "unica", requerido: true, items: [
          { nombre: "Solo queso", precio: 0 }, { nombre: "Champiñones", precio: 6 }, { nombre: "Flor de calabaza", precio: 8 }, { nombre: "Chicharrón prensado", precio: 8 } ] }
      ]
    },
    {
      id: "arrachera", cat: "platillos", nombre: "Arrachera con Guarniciones",
      desc: "250 g de arrachera marinada, frijoles charros, cebollitas, nopal y tortillas hechas a mano.",
      precio: 199, emoji: "🍖", etiquetas: ["Más pedido"], agotado: false,
      opciones: [
        { id: "termino", titulo: "Término de la carne", tipo: "unica", requerido: true, items: [
          { nombre: "Término medio", precio: 0 }, { nombre: "Tres cuartos", precio: 0 }, { nombre: "Bien cocida", precio: 0 } ] },
        { id: "extras", titulo: "Extras", tipo: "multiple", requerido: false, max: 2, items: [
          { nombre: "Queso fundido", precio: 35 }, { nombre: "Guacamole", precio: 25 } ] }
      ]
    },
    {
      id: "burrito-birria", cat: "platillos", nombre: "Burrito de Birria",
      desc: "Tortilla de harina rellena de birria de res, queso y cebolla, con consomé para sopear.",
      precio: 89, emoji: "🌯", etiquetas: ["Picante"], agotado: false,
      opciones: [
        { id: "picor", titulo: "Nivel de picante", tipo: "unica", requerido: true, items: [
          { nombre: "Sin picante", precio: 0 }, { nombre: "Medio", precio: 0 }, { nombre: "Picoso", precio: 0 } ] }
      ]
    },
    {
      id: "ensalada", cat: "platillos", nombre: "Ensalada de Nopales",
      desc: "Nopales asados, jitomate, cebolla morada, queso panela y aderezo de cilantro.",
      precio: 72, emoji: "🥗", etiquetas: ["Vegetariano"], agotado: false, opciones: []
    },

    /* ===== BONELESS Y ALITAS ===== */
    {
      id: "boneless-300", cat: "alitas", nombre: "Boneless (300 g)",
      desc: "Pechuga empanizada crujiente, bañada en la salsa que elijas. Incluye aderezo y apio.",
      precio: 119, emoji: "🍗", etiquetas: ["Más pedido"], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Elige tu salsa", tipo: "unica", requerido: true, items: [
          { nombre: "BBQ", precio: 0 }, { nombre: "Búfalo", precio: 0 }, { nombre: "Mango habanero", precio: 0 },
          { nombre: "Lemon pepper", precio: 0 }, { nombre: "Ajo parmesano", precio: 0 } ] },
        { id: "aderezo", titulo: "Aderezo", tipo: "unica", requerido: true, items: [
          { nombre: "Ranch", precio: 0 }, { nombre: "Queso azul", precio: 8 }, { nombre: "Sin aderezo", precio: 0 } ] }
      ]
    },
    {
      id: "boneless-500", cat: "alitas", nombre: "Boneless (500 g)",
      desc: "Porción grande para compartir, con dos salsas a elegir.",
      precio: 189, emoji: "🍗", etiquetas: ["Promo"], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Elige hasta 2 salsas", tipo: "multiple", requerido: true, max: 2, items: [
          { nombre: "BBQ", precio: 0 }, { nombre: "Búfalo", precio: 0 }, { nombre: "Mango habanero", precio: 0 },
          { nombre: "Lemon pepper", precio: 0 }, { nombre: "Ajo parmesano", precio: 0 } ] }
      ]
    },
    {
      id: "alitas-10", cat: "alitas", nombre: "Alitas (10 piezas)",
      desc: "Alitas de pollo doradas con tu salsa favorita, con zanahoria, apio y aderezo.",
      precio: 149, emoji: "🔥", etiquetas: ["Picante"], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Elige tu salsa", tipo: "unica", requerido: true, items: [
          { nombre: "Búfalo", precio: 0 }, { nombre: "BBQ", precio: 0 }, { nombre: "Diabla (extra picante)", precio: 0 },
          { nombre: "Mango habanero", precio: 0 } ] },
        { id: "extras", titulo: "Extras", tipo: "multiple", requerido: false, max: 2, items: [
          { nombre: "Aderezo extra", precio: 12 }, { nombre: "Queso cheddar", precio: 20 } ] }
      ]
    },
    {
      id: "alitas-20", cat: "alitas", nombre: "Alitas (20 piezas)",
      desc: "El doble de diversión: 20 alitas con hasta dos salsas.",
      precio: 269, emoji: "🔥", etiquetas: [], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Elige hasta 2 salsas", tipo: "multiple", requerido: true, max: 2, items: [
          { nombre: "Búfalo", precio: 0 }, { nombre: "BBQ", precio: 0 }, { nombre: "Diabla (extra picante)", precio: 0 },
          { nombre: "Mango habanero", precio: 0 } ] }
      ]
    },

    /* ===== EXTRAS Y COMPLEMENTOS ===== */
    {
      id: "papas-gajo", cat: "extras", nombre: "Papas Gajo",
      desc: "Papas sazonadas y doradas. Con queso o aderezo si lo deseas.",
      precio: 45, emoji: "🍟", etiquetas: ["Vegetariano"], agotado: false,
      opciones: [
        { id: "topping", titulo: "Agrega", tipo: "multiple", requerido: false, max: 2, items: [
          { nombre: "Queso cheddar", precio: 15 }, { nombre: "Aderezo ranch", precio: 10 }, { nombre: "Chile en polvo", precio: 0 } ] }
      ]
    },
    {
      id: "frijoles", cat: "extras", nombre: "Frijoles Charros",
      desc: "Frijoles con tocino, chorizo y chile. Porción individual.",
      precio: 35, emoji: "🫘", etiquetas: [], agotado: false, opciones: []
    },
    {
      id: "guacamole", cat: "extras", nombre: "Guacamole con Totopos",
      desc: "Aguacate fresco, jitomate, cebolla, cilantro y limón.",
      precio: 59, emoji: "🥑", etiquetas: ["Vegetariano"], agotado: false, opciones: []
    },
    {
      id: "tortillas", cat: "extras", nombre: "Tortillas de maíz (10 pzas)",
      desc: "Recién hechas, para acompañar tu pedido.",
      precio: 18, emoji: "🫓", etiquetas: [], agotado: false, opciones: []
    },
    {
      id: "salsa-extra", cat: "extras", nombre: "Salsa Extra",
      desc: "Frasquito de 60 ml de la salsa que prefieras.",
      precio: 10, emoji: "🌶️", etiquetas: ["Picante"], agotado: false,
      opciones: [
        { id: "salsa", titulo: "Salsa", tipo: "unica", requerido: true, items: [
          { nombre: "Roja", precio: 0 }, { nombre: "Verde", precio: 0 }, { nombre: "Habanero", precio: 0 }, { nombre: "Chipotle", precio: 0 } ] }
      ]
    },

    /* ===== BEBIDAS ===== */
    {
      id: "refresco", cat: "bebidas", nombre: "Refresco 600 ml",
      desc: "Bien frío. Elige tu sabor.",
      precio: 30, emoji: "🥤", etiquetas: [], agotado: false,
      opciones: [
        { id: "sabor", titulo: "Sabor", tipo: "unica", requerido: true, items: [
          { nombre: "Coca-Cola", precio: 0 }, { nombre: "Coca-Cola Zero", precio: 0 }, { nombre: "Sprite", precio: 0 },
          { nombre: "Fanta", precio: 0 }, { nombre: "Jarritos de tamarindo", precio: 0 } ] }
      ]
    },
    {
      id: "agua-fresca", cat: "bebidas", nombre: "Agua Fresca (1 L)",
      desc: "Preparada en casa cada mañana.",
      precio: 42, emoji: "🧃", etiquetas: ["Más pedido"], agotado: false,
      opciones: [
        { id: "sabor", titulo: "Sabor", tipo: "unica", requerido: true, items: [
          { nombre: "Jamaica", precio: 0 }, { nombre: "Horchata", precio: 0 }, { nombre: "Limón con chía", precio: 0 }, { nombre: "Tamarindo", precio: 0 } ] }
      ]
    },
    {
      id: "michelada", cat: "bebidas", nombre: "Michelada",
      desc: "Cerveza clara con limón, sal y salsas, escarchada con chile. Solo mayores de edad.",
      precio: 65, emoji: "🍺", etiquetas: ["Picante"], agotado: false,
      opciones: [
        { id: "estilo", titulo: "Estilo", tipo: "unica", requerido: true, items: [
          { nombre: "Clásica", precio: 0 }, { nombre: "Con clamato", precio: 5 }, { nombre: "Sin picante", precio: 0 } ] }
      ]
    },
    {
      id: "cafe", cat: "bebidas", nombre: "Café de Olla",
      desc: "Con canela y piloncillo, servido en jarrito de barro.",
      precio: 32, emoji: "☕", etiquetas: ["Nuevo"], agotado: false, opciones: []
    },
    {
      id: "agua-botella", cat: "bebidas", nombre: "Agua Embotellada",
      desc: "Botella de 600 ml.",
      precio: 18, emoji: "💧", etiquetas: [], agotado: false, opciones: []
    },

    /* ===== POSTRES ===== */
    {
      id: "churros", cat: "postres", nombre: "Churros con Cajeta",
      desc: "6 churros recién hechos con azúcar y canela, con cajeta para untar.",
      precio: 55, emoji: "🥖", etiquetas: ["Más pedido", "Vegetariano"], agotado: false,
      opciones: [
        { id: "dip", titulo: "Para acompañar", tipo: "unica", requerido: true, items: [
          { nombre: "Cajeta", precio: 0 }, { nombre: "Chocolate", precio: 0 }, { nombre: "Lechera", precio: 0 } ] }
      ]
    },
    {
      id: "flan", cat: "postres", nombre: "Flan Napolitano",
      desc: "Rebanada cremosa con caramelo casero.",
      precio: 48, emoji: "🍮", etiquetas: ["Vegetariano"], agotado: false, opciones: []
    },
    {
      id: "pastel-3-leches", cat: "postres", nombre: "Pastel de 3 Leches",
      desc: "Esponjoso, bañado en tres leches y cubierto con crema y fresas.",
      precio: 62, emoji: "🍰", etiquetas: ["Vegetariano"], agotado: true, opciones: []
    },
    {
      id: "helado-fritura", cat: "postres", nombre: "Plátano Frito con Helado",
      desc: "Plátano macho frito, helado de vainilla, miel y nuez.",
      precio: 58, emoji: "🍨", etiquetas: ["Nuevo", "Vegetariano"], agotado: false, opciones: []
    }
  ]
};
