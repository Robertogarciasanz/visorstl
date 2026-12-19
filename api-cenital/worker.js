/**
 * API de la bici en 3D de cenital.org para agentes de IA
 *
 * Catálogo gratuito de las 113 piezas de la bicicleta de carretera en 3D
 * (SolidWorks 2020) y, de pago con x402 v2 (USDC en Base), la ficha técnica
 * de cada pieza y el cálculo de impresión 3D. Sin librerías: x402 es solo
 * HTTP con tres cabeceras y el pago lo comprueba un "facilitador" externo.
 *
 * Se separó del worker de obratudela (api.obratudela.com) para que cada web
 * tenga su propia API. Configuración en wrangler.toml; pasos en LEEME.md.
 *
 * Rutas:
 *   GET  /                              Información gratuita y precios
 *   GET  /api/piezas?q=TEXTO            Catálogo de piezas (gratis)
 *   GET  /api/pieza?id=ID               Ficha técnica de una pieza (de pago)
 *   GET  /api/imprimir?id=ID&material=PLA&relleno=20   Cálculo de impresión (de pago)
 *   POST /mcp                           Conector MCP
 */

import SUPERFICIES_BICI from './bici-superficies.js';

// USDC en cada red admitida. "extra" es el dominio EIP-712 del contrato:
// tiene que coincidir exactamente con el del token o el pago no valida.
const REDES = {
  'eip155:84532': {
    nombre: 'Base Sepolia (red de pruebas, dinero ficticio)',
    usdc: '0x036CbD53842c5426634e7929541eC2318f3dCF7e',
    extra: { name: 'USDC', version: '2' }
  },
  'eip155:8453': {
    nombre: 'Base (red real)',
    usdc: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    extra: { name: 'USD Coin', version: '2' }
  }
};

const CONTACTO = {
  autor: 'Roberto García Sanz',
  web: 'https://cenital.org',
  visor: 'https://cenital.org/bici/'
};

const ICONO = 'https://cenital.org/og-bici.jpg';

function normalizar(texto) {
  return String(texto || '')
    .toLowerCase()
    .normalize('NFKD') // quita tildes
    .replace(/[\u0300-\u036f]/g, '');
}

// ---------------------------------------------------------------------------
// x402: pedir el pago, verificarlo y liquidarlo a través del facilitador
// ---------------------------------------------------------------------------

function aBase64(objeto) {
  const bytes = new TextEncoder().encode(JSON.stringify(objeto));
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario);
}

function deBase64(texto) {
  const binario = atob(texto);
  const bytes = Uint8Array.from(binario, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

// "0.01" dólares -> "10000" (USDC tiene 6 decimales)
function aUnidadesUsdc(precio) {
  return String(Math.round(parseFloat(precio) * 1e6));
}

function pagosActivos(env) {
  return env.PAGOS_ACTIVOS === 'si' && /^0x[0-9a-fA-F]{40}$/.test(env.COBRAR_A || '') && REDES[env.RED];
}

// Ficha de cada servicio para los directorios de APIs x402 ("Bazaar"): va en
// la respuesta 402, en extensions.bazaar (especificación x402 v2).
const ESQUEMA_JSON = 'https://json-schema.org/draft/2020-12/schema';

const ESQUEMA_ID_PIEZA = { type: 'string', description: 'Id de la pieza (ver /api/piezas), p. ej. Buje_cuerpo_1' };

const FICHAS = {
  '/api/pieza': {
    descripcion: 'Technical data sheet of one part of an open-licence 3D road bicycle (113 parts, SolidWorks 2020, cenital.org): ' +
      'size in mm, volume, surface, weight in steel/aluminium/titanium/carbon/PLA, whether it fits a 256 mm 3D printer, and links to its STL, ' +
      'dimensioned PDF drawing and SolidWorks file. Ficha técnica de una pieza de la bici en 3D.',
    tags: ['3d-models', 'stl', 'cad', 'bicycle', 'solidworks'],
    bazaar: {
      info: {
        input: { type: 'http', method: 'GET', queryParams: { id: 'Buje_cuerpo_1' } },
        output: {
          type: 'json',
          example: { pieza: { id: 'Buje_cuerpo_1', nombre: 'Buje cuerpo', medidas_mm: { x: 50, y: 50, z: 75.5 }, volumen_cm3: 51.17, peso_g_segun_material: { aluminio: 138.2, PLA: 63.5 } } }
        }
      },
      schema: {
        $schema: ESQUEMA_JSON,
        type: 'object',
        properties: {
          input: {
            type: 'object',
            properties: {
              type: { type: 'string', const: 'http' },
              method: { type: 'string', enum: ['GET', 'HEAD', 'DELETE'] },
              queryParams: { type: 'object', properties: { id: ESQUEMA_ID_PIEZA }, required: ['id'] }
            },
            required: ['type', 'method'],
            additionalProperties: false
          },
          output: { type: 'object', properties: { type: { type: 'string' }, example: { type: 'object' } }, required: ['type'] }
        },
        required: ['input']
      }
    }
  },
  '/api/imprimir': {
    descripcion: '3D printing estimate for one part of an open-licence 3D road bicycle (cenital.org): filament grams, metres, ' +
      'approximate print time and cost for PLA, PETG, ABS or TPU at a given infill, and whether it fits a 256 mm printer (Elegoo Centuri Carbon). ' +
      'Cálculo de impresión 3D de una pieza.',
    tags: ['3d-printing', 'stl', 'filament', 'estimate', 'bicycle'],
    bazaar: {
      info: {
        input: { type: 'http', method: 'GET', queryParams: { id: 'Buje_cuerpo_1', material: 'PLA', relleno: '20' } },
        output: {
          type: 'json',
          example: { impresion: { pieza: 'Buje_cuerpo_1', material: 'PLA', relleno_pct: 20, gramos: 30.1, metros_filamento: 10.1, horas_aprox: 0.5, coste_eur_aprox: 0.6, cabe_en_impresora: true } }
        }
      },
      schema: {
        $schema: ESQUEMA_JSON,
        type: 'object',
        properties: {
          input: {
            type: 'object',
            properties: {
              type: { type: 'string', const: 'http' },
              method: { type: 'string', enum: ['GET', 'HEAD', 'DELETE'] },
              queryParams: {
                type: 'object',
                properties: {
                  id: ESQUEMA_ID_PIEZA,
                  material: { type: 'string', enum: ['PLA', 'PETG', 'ABS', 'TPU'], description: 'Filamento (por defecto PLA)' },
                  relleno: { type: 'string', description: 'Relleno en % de 0 a 100 (por defecto 20)' }
                },
                required: ['id']
              }
            },
            required: ['type', 'method'],
            additionalProperties: false
          },
          output: { type: 'object', properties: { type: { type: 'string' }, example: { type: 'object' } }, required: ['type'] }
        },
        required: ['input']
      }
    }
  }
};

function requisitosDePago(env, url, precio, ruta) {
  const red = REDES[env.RED];
  const ficha = FICHAS[ruta];
  return {
    x402Version: 2,
    error: 'Hace falta la cabecera PAYMENT-SIGNATURE con el pago',
    resource: {
      url,
      description: ficha.descripcion,
      mimeType: 'application/json',
      serviceName: 'Cenital bici 3D',
      tags: ficha.tags,
      iconUrl: ICONO
    },
    accepts: [{
      scheme: 'exact',
      network: env.RED,
      amount: aUnidadesUsdc(precio),
      asset: red.usdc,
      payTo: env.COBRAR_A,
      maxTimeoutSeconds: 60,
      extra: red.extra
    }],
    extensions: { bazaar: ficha.bazaar }
  };
}

// --- Firma para el facilitador de Coinbase (CDP) -------------------------
// Coinbase pide en cada llamada un JWT firmado con la clave secreta de API
// (tipo Ed25519, la que da por defecto). Los secretos CDP_API_KEY_ID y
// CDP_API_KEY_SECRET se guardan en Cloudflare con "npx wrangler secret put".

function aBase64Url(bytes) {
  let binario = '';
  for (const b of bytes) binario += String.fromCharCode(b);
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const jsonABase64Url = (objeto) => aBase64Url(new TextEncoder().encode(JSON.stringify(objeto)));

let clavePromesa = null;

function claveCoinbase(env) {
  if (!clavePromesa) {
    // La clave secreta Ed25519 de Coinbase son 64 bytes en base64: los 32
    // primeros son la semilla privada. WebCrypto la importa en formato PKCS#8.
    const bytes = Uint8Array.from(atob(env.CDP_API_KEY_SECRET.trim()), (c) => c.charCodeAt(0));
    if (bytes.length !== 64) {
      throw new Error('CDP_API_KEY_SECRET no parece una clave Ed25519 de Coinbase (64 bytes en base64)');
    }
    const cabeceraPkcs8 = [0x30, 0x2e, 0x02, 0x01, 0x00, 0x30, 0x05, 0x06, 0x03, 0x2b, 0x65, 0x70, 0x04, 0x22, 0x04, 0x20];
    const pkcs8 = new Uint8Array([...cabeceraPkcs8, ...bytes.slice(0, 32)]);
    clavePromesa = crypto.subtle.importKey('pkcs8', pkcs8, { name: 'Ed25519' }, false, ['sign'])
      .catch((err) => {
        clavePromesa = null;
        throw err;
      });
  }
  return clavePromesa;
}

async function jwtCoinbase(env, metodo, url) {
  const { host, pathname } = new URL(url);
  const ahora = Math.floor(Date.now() / 1000);
  const nonce = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const cabecera = { alg: 'EdDSA', typ: 'JWT', kid: env.CDP_API_KEY_ID, nonce };
  const datos = {
    sub: env.CDP_API_KEY_ID,
    iss: 'cdp',
    aud: ['cdp_service'],
    nbf: ahora,
    exp: ahora + 120,
    uri: metodo + ' ' + host + pathname
  };
  const entrada = jsonABase64Url(cabecera) + '.' + jsonABase64Url(datos);
  const firma = await crypto.subtle.sign({ name: 'Ed25519' }, await claveCoinbase(env), new TextEncoder().encode(entrada));
  return entrada + '.' + aBase64Url(new Uint8Array(firma));
}

async function llamarFacilitador(env, ruta, cuerpo) {
  const url = env.FACILITADOR.replace(/\/$/, '') + ruta;
  const cabeceras = { 'Content-Type': 'application/json' };
  if (env.CDP_API_KEY_ID && env.CDP_API_KEY_SECRET && new URL(url).host === 'api.cdp.coinbase.com') {
    cabeceras.Authorization = 'Bearer ' + await jwtCoinbase(env, 'POST', url);
  } else if (env.FACILITADOR_TOKEN) {
    cabeceras.Authorization = 'Bearer ' + env.FACILITADOR_TOKEN;
  }
  const res = await fetch(url, { method: 'POST', headers: cabeceras, body: JSON.stringify(cuerpo) });
  const texto = await res.text();
  let datos = null;
  try { datos = JSON.parse(texto); } catch { /* respuesta que no es JSON */ }
  if (res.ok && datos) return datos;
  // Algunos facilitadores responden a un pago inválido con un error HTTP
  // (400) en vez de {isValid:false}: se trata como pago rechazado.
  if (res.status >= 400 && res.status < 500 && datos && (datos.isValid === false || datos.success === false || datos.invalidReason || datos.errorReason)) {
    return { isValid: false, success: false, invalidReason: datos.invalidReason || datos.errorReason || 'pago_no_valido', errorReason: datos.errorReason || datos.invalidReason || 'pago_no_valido' };
  }
  if (res.status === 400) {
    return { isValid: false, success: false, invalidReason: 'pago_no_valido', errorReason: 'pago_no_valido' };
  }
  // El detalle va solo al registro de Cloudflare, no al cliente
  console.error('Facilitador', ruta, res.status, texto.slice(0, 500));
  throw new Error('Facilitador ' + ruta + ' respondió ' + res.status);
}

/**
 * Envuelve un servicio de pago. "servir" solo se ejecuta si el pago es
 * válido, y el cobro solo se liquida si "servir" ha funcionado.
 */
async function cobrar(request, env, precio, servir) {
  if (!pagosActivos(env)) {
    return json({
      error: 'servicio_no_activo',
      mensaje: 'Este servicio de pago todavía no está activo. Las descargas gratuitas están en https://cenital.org/bici/',
      contacto: CONTACTO
    }, 503);
  }

  const url = new URL(request.url);
  const requisitos = requisitosDePago(env, url.origin + url.pathname, precio, url.pathname);
  const firma = request.headers.get('PAYMENT-SIGNATURE');

  if (!firma) {
    return json(requisitos, 402, { 'PAYMENT-REQUIRED': aBase64(requisitos) });
  }

  // HEAD no entrega contenido: nunca se cobra (se responde el 402 sin cuerpo)
  if (request.method === 'HEAD') {
    return new Response(null, { status: 402, headers: { ...CORS, 'PAYMENT-REQUIRED': aBase64(requisitos) } });
  }

  let pago;
  try {
    pago = deBase64(firma);
  } catch {
    return json({ error: 'pago_ilegible', mensaje: 'La cabecera PAYMENT-SIGNATURE no es base64 de JSON válido' }, 400);
  }

  const peticion = { x402Version: 2, paymentPayload: pago, paymentRequirements: requisitos.accepts[0] };

  const verificacion = await llamarFacilitador(env, '/verify', peticion);
  if (!verificacion.isValid) {
    console.log(JSON.stringify({ cobro: 'rechazado', ruta: url.pathname, motivo: verificacion.invalidReason || 'pago_no_valido' }));
    const r = { ...requisitos, error: verificacion.invalidReason || 'pago_no_valido' };
    return json(r, 402, { 'PAYMENT-REQUIRED': aBase64(r) });
  }

  const respuesta = await servir();

  const liquidacion = await llamarFacilitador(env, '/settle', peticion);
  if (!liquidacion.success) {
    const r = { ...requisitos, error: liquidacion.errorReason || 'cobro_fallido' };
    return json(r, 402, { 'PAYMENT-REQUIRED': aBase64(r) });
  }

  console.log(JSON.stringify({ cobro: 'hecho', ruta: url.pathname, precio }));
  return json(respuesta, 200, { 'PAYMENT-RESPONSE': aBase64(liquidacion) });
}

// ---------------------------------------------------------------------------
// Servicios
// ---------------------------------------------------------------------------

function info(env) {
  const activo = Boolean(pagosActivos(env));
  return json({
    servicio: 'API de la bicicleta en 3D de cenital.org para agentes de IA',
    estado: activo ? 'activo' : 'en preparación (todavía no cobra ni sirve datos de pago)',
    pago: {
      protocolo: 'x402 v2',
      moneda: 'USDC',
      red: REDES[env.RED] ? env.RED + ' — ' + REDES[env.RED].nombre : env.RED
    },
    mcp: {
      url: 'https://api.cenital.org/mcp',
      transporte: 'streamable-http',
      descripcion: 'Conector MCP con las mismas herramientas, para Claude, ChatGPT y otros asistentes.'
    },
    servicios: [
      {
        ruta: 'GET /api/piezas?q=TEXTO',
        precio_usd: '0',
        descripcion: 'Gratis. Catálogo de las 113 piezas de la bici en 3D (todos los derechos reservados): id, nombre, conjunto y medidas.'
      },
      {
        ruta: 'GET /api/pieza?id=ID',
        precio_usd: env.PRECIO_PIEZA,
        descripcion: 'Ficha técnica de una pieza: medidas, volumen, superficie, peso en 5 materiales, si cabe en una impresora de 256 mm y enlaces a STL, plano PDF y SolidWorks.'
      },
      {
        ruta: 'GET /api/imprimir?id=ID&material=PLA&relleno=20',
        precio_usd: env.PRECIO_IMPRESION,
        descripcion: 'Cálculo de impresión 3D de una pieza: gramos y metros de filamento, horas y coste aproximados (PLA, PETG, ABS o TPU).'
      }
    ],
    contacto: CONTACTO
  });
}

// ---------------------------------------------------------------------------
// Bici en 3D de cenital.org: 113 piezas con STL, plano PDF y SolidWorks.
// Los datos salen de cenital.org/bici/datos.json (público, todos los derechos reservados);
// la superficie de cada pieza, de bici-superficies.js.
// ---------------------------------------------------------------------------

// Densidades en g/cm³ (las mismas que el visor de cenital.org)
const MATERIALES_PESO = { acero: 7.85, aluminio: 2.70, titanio: 4.51, fibra_carbono: 1.60, PLA: 1.24 };

// Filamentos para el cálculo de impresión: densidad g/cm³ y precio orientativo €/kg
const FILAMENTOS = {
  PLA: { densidad: 1.24, eur_kg: 20 },
  PETG: { densidad: 1.27, eur_kg: 22 },
  ABS: { densidad: 1.04, eur_kg: 22 },
  TPU: { densidad: 1.21, eur_kg: 30 }
};

// Impresora de referencia: Elegoo Centuri Carbon (volumen 256 × 256 × 256 mm)
const IMPRESORA = { nombre: 'Elegoo Centuri Carbon', volumen_mm: [256, 256, 256], caudal_mm3_s: 15 };
const PARED_MM = 1.2; // paredes: 3 perímetros de 0,4 mm más capas superior e inferior
const DIAMETRO_FILAMENTO_MM = 1.75;

let biciPromesa = null;

function cargarBici(env) {
  if (!biciPromesa) {
    biciPromesa = fetch(env.URL_BICI, { cf: { cacheTtl: 3600 } })
      .then((res) => {
        if (!res.ok) throw new Error('No se pudo descargar datos.json de la bici: ' + res.status);
        return res.json();
      })
      .then((datos) => ({
        base: new URL('./', env.URL_BICI).href,
        licencia: datos.licencia,
        autor: datos.autor,
        web: datos.web,
        piezas: datos.piezas,
        porId: new Map(datos.piezas.map((p) => [p.id.toLowerCase(), p]))
      }))
      .catch((err) => {
        biciPromesa = null;
        throw err;
      });
  }
  return biciPromesa;
}

const redondear = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;

function cabeEnImpresora(caja) {
  const pieza = [...caja].sort((a, b) => a - b);
  const vol = [...IMPRESORA.volumen_mm].sort((a, b) => a - b);
  return pieza.every((m, i) => m <= vol[i]);
}

function archivosPieza(bici, p) {
  return {
    stl: bici.base + p.stl,
    plano_pdf: p.pdf ? bici.base + p.pdf : null,
    solidworks: p.sw ? bici.base + p.sw : null,
    visor: 'https://cenital.org/bici/'
  };
}

// Catálogo GRATUITO de piezas (para encontrarlas); la ficha completa es de pago
async function catalogoBici(request, env) {
  const url = new URL(request.url);
  const q = normalizar(url.searchParams.get('q') || '');
  const bici = await cargarBici(env);
  const piezas = bici.piezas
    .filter((p) => !q || normalizar(p.nombre + ' ' + p.conjunto + ' ' + p.id + ' ' + (p.codigo || '')).includes(q))
    .map((p) => ({ id: p.id, nombre: p.nombre, conjunto: p.conjunto, codigo: p.codigo || null, medidas_mm: p.caja }));
  return json({
    modelo: 'Bicicleta de carretera completa en 3D (SolidWorks 2020), cenital.org',
    licencia: bici.licencia,
    autor: bici.autor,
    total: piezas.length,
    piezas,
    siguiente_paso: 'Ficha completa (volumen, superficie, peso en 5 materiales, archivos): GET ' + url.origin + '/api/pieza?id=ID (' +
      env.PRECIO_PIEZA + ' USD). Cálculo de impresión 3D: GET ' + url.origin + '/api/imprimir?id=ID&material=PLA&relleno=20 (' +
      env.PRECIO_IMPRESION + ' USD). Pago x402.',
    descargas_gratis: 'https://cenital.org/bici/'
  });
}

function fichaPieza(bici, p) {
  const area = SUPERFICIES_BICI[p.id] || null;
  const pesos = {};
  for (const [m, d] of Object.entries(MATERIALES_PESO)) pesos[m] = redondear(p.vol * d, 1);
  return {
    id: p.id,
    nombre: p.nombre,
    conjunto: p.conjunto,
    subconjunto: p.subconjunto || null,
    codigo: p.codigo || null,
    clasificacion: p.clasificacion || null,
    norma: p.norma || null,
    designacion: p.designacion || null,
    material_diseno: p.material || null,
    masa_diseno_g: p.masa_g,
    medidas_mm: { x: p.caja[0], y: p.caja[1], z: p.caja[2] },
    volumen_cm3: p.vol,
    superficie_cm2: area ? redondear(area / 100, 1) : null,
    triangulos: p.triangulos,
    peso_g_segun_material: pesos,
    densidades_g_cm3: MATERIALES_PESO,
    cabe_en_impresora: { impresora: IMPRESORA.nombre, volumen_mm: IMPRESORA.volumen_mm, cabe: cabeEnImpresora(p.caja) },
    archivos: archivosPieza(bici, p),
    licencia: bici.licencia,
    autor: bici.autor
  };
}

async function pieza(request, env) {
  const id = (new URL(request.url).searchParams.get('id') || '').trim();
  if (!id) {
    // Sin id y sin pago: 402 con la ficha (para directorios y agentes)
    if (!request.headers.get('PAYMENT-SIGNATURE')) return cobrar(request, env, env.PRECIO_PIEZA, null);
    return json({ error: 'falta_id', mensaje: 'Indique ?id=ID (ver /api/piezas)' }, 400);
  }
  const bici = await cargarBici(env);
  const p = bici.porId.get(id.toLowerCase());
  if (!p) return json({ error: 'no_encontrada', mensaje: 'No existe la pieza ' + id + '. Lista gratis en /api/piezas' }, 404);
  return cobrar(request, env, env.PRECIO_PIEZA, async () => ({ pieza: fichaPieza(bici, p) }));
}

function calculoImpresion(p, material, relleno) {
  const f = FILAMENTOS[material];
  const volumen = p.vol * 1000; // mm³
  const area = SUPERFICIES_BICI[p.id] || 0; // mm²
  const paredes = Math.min(volumen, area * PARED_MM);
  const interior = Math.max(0, volumen - paredes) * (relleno / 100);
  const plastico = paredes + interior; // mm³
  const gramos = plastico / 1000 * f.densidad;
  const seccion = Math.PI * (DIAMETRO_FILAMENTO_MM / 2) ** 2;
  const horas = plastico / IMPRESORA.caudal_mm3_s / 3600;
  const cabe = cabeEnImpresora(p.caja);
  return {
    pieza: p.id,
    nombre: p.nombre,
    material,
    relleno_pct: relleno,
    gramos: redondear(gramos, 1),
    metros_filamento: redondear(plastico / seccion / 1000, 2),
    horas_aprox: redondear(horas, 1),
    coste_eur_aprox: redondear(gramos / 1000 * f.eur_kg, 2),
    precio_filamento_eur_kg: f.eur_kg,
    impresora: IMPRESORA.nombre,
    cabe_en_impresora: cabe,
    aviso: cabe ? null : 'La pieza (' + p.caja.join(' × ') + ' mm) no cabe entera en ' + IMPRESORA.volumen_mm.join(' × ') +
      ' mm: hay que dividirla o escalarla.',
    supuestos: 'Estimación orientativa: paredes de ' + PARED_MM + ' mm, relleno ' + relleno + ' %, filamento de ' +
      DIAMETRO_FILAMENTO_MM + ' mm, caudal medio de ' + IMPRESORA.caudal_mm3_s + ' mm³/s, sin soportes.',
    stl: 'https://cenital.org/bici/' + p.stl
  };
}

async function imprimir(request, env) {
  const url = new URL(request.url);
  const id = (url.searchParams.get('id') || '').trim();
  if (!id) {
    if (!request.headers.get('PAYMENT-SIGNATURE')) return cobrar(request, env, env.PRECIO_IMPRESION, null);
    return json({ error: 'falta_id', mensaje: 'Indique ?id=ID (ver /api/piezas)' }, 400);
  }
  const material = (url.searchParams.get('material') || 'PLA').toUpperCase();
  if (!FILAMENTOS[material]) {
    return json({ error: 'material_no_valido', mensaje: 'Materiales: ' + Object.keys(FILAMENTOS).join(', ') }, 400);
  }
  const relleno = url.searchParams.has('relleno') ? Number(url.searchParams.get('relleno')) : 20;
  if (!Number.isFinite(relleno) || relleno < 0 || relleno > 100) {
    return json({ error: 'relleno_no_valido', mensaje: 'El relleno va de 0 a 100 (%)' }, 400);
  }
  const bici = await cargarBici(env);
  const p = bici.porId.get(id.toLowerCase());
  if (!p) return json({ error: 'no_encontrada', mensaje: 'No existe la pieza ' + id + '. Lista gratis en /api/piezas' }, 404);
  return cobrar(request, env, env.PRECIO_IMPRESION, async () => ({ impresion: calculoImpresion(p, material, relleno) }));
}

// llms.txt de la propia API, para agentes que llegan directamente aquí
function llmsTxt(request, env) {
  const o = new URL(request.url).origin;
  const red = REDES[env.RED] ? REDES[env.RED].nombre : env.RED;
  const texto = [
    '# Cenital bici 3D — API para agentes de IA',
    '',
    '> Bicicleta de carretera completa en 3D hecha en SolidWorks 2020 por Roberto García Sanz (cenital.org): 113 piezas con STL, plano PDF y pieza de SolidWorks. Todos los derechos reservados. Catálogo gratuito; ficha técnica y cálculo de impresión de pago por uso con x402 v2, en USDC (' + red + '), sin registro ni claves.',
    '',
    '## Cómo usarla',
    '',
    '1. Catálogo (gratis): `GET ' + o + '/api/piezas?q=buje` → id, nombre, conjunto y medidas de cada pieza.',
    '2. Ficha de una pieza (' + env.PRECIO_PIEZA + ' USD): `GET ' + o + '/api/pieza?id=Buje_cuerpo_1` → medidas, volumen, superficie, peso en acero, aluminio, titanio, carbono y PLA, si cabe en una impresora de 256 mm, y enlaces a STL, plano PDF y SolidWorks.',
    '3. Cálculo de impresión 3D (' + env.PRECIO_IMPRESION + ' USD): `GET ' + o + '/api/imprimir?id=Buje_cuerpo_1&material=PLA&relleno=20` → gramos, metros de filamento, horas y coste aproximados.',
    '',
    'Los servicios de pago responden 402 con la cabecera PAYMENT-REQUIRED (x402 v2); se repite la petición con la cabecera PAYMENT-SIGNATURE. Si la pieza no existe, no se cobra.',
    '',
    '## Conector MCP (para Claude, ChatGPT y otros asistentes)',
    '',
    '- Servidor MCP remoto (HTTP "streamable", sin registro): `' + o + '/mcp`',
    '- Herramientas: buscar_piezas_3d (gratis); ficha_pieza_3d y calcular_impresion_3d (de pago). Sin pago, las de pago devuelven el precio y los requisitos x402; con el pago firmado en el argumento `pago_x402` (o en `_meta["x402/payment"]`) devuelven los datos.',
    '',
    '## Documentos',
    '',
    '- [OpenAPI](' + o + '/openapi.json)',
    '- [Descubrimiento x402](' + o + '/.well-known/x402)',
    '- [Información y precios (JSON)](' + o + '/)',
    '- [Visor de la bici](https://cenital.org/bici/) y su [llms.txt](https://cenital.org/llms.txt)',
    ''
  ].join('\n');
  return new Response(texto, { headers: { 'Content-Type': 'text/plain; charset=utf-8', ...CORS } });
}

// Documento de descubrimiento OpenAPI (lo leen x402scan y otros directorios)
function openapi(request, env) {
  const origen = new URL(request.url).origin;
  const pago = (precio) => ({
    price: { mode: 'fixed', currency: 'USD', amount: parseFloat(precio).toFixed(6) },
    protocols: [{ x402: {} }]
  });
  const respuestas = (esquema, ejemplo) => ({
    200: { description: 'Successful response', content: { 'application/json': { schema: esquema, example: ejemplo } } },
    402: { description: 'Payment Required' }
  });
  return {
    openapi: '3.1.0',
    info: {
      title: 'Cenital bici 3D',
      version: '1.0.0',
      description: 'Bicicleta de carretera en 3D de cenital.org (113 piezas, SolidWorks 2020) para agentes de IA, con pago por uso x402. ' +
        'A complete 3D road bicycle (113 parts) for AI agents, pay-per-use with x402 (USDC on Base).',
      'x-guidance': 'The same tools are also available as a remote MCP server (streamable HTTP) at ' + origen + '/mcp. ' +
        'GET /api/piezas (FREE) lists the 113 parts; GET /api/pieza?id=ID returns its data sheet ' +
        '(size, volume, weight by material, STL/PDF/SolidWorks links); GET /api/imprimir?id=ID&material=PLA&relleno=20 estimates 3D printing grams, time and cost. ' +
        'Nothing is charged if the part does not exist.',
      contact: { name: CONTACTO.autor, url: CONTACTO.web }
    },
    servers: [{ url: origen }],
    paths: {
      '/api/piezas': {
        get: {
          operationId: 'catalogoPiezasBici',
          summary: 'Catálogo de piezas (gratis) - List the 113 parts of a 3D road bicycle',
          description: 'Free, no payment. Parts of a complete road bicycle modelled in SolidWorks 2020 (cenital.org): id, name, assembly, code and size in mm. Optional text filter q.',
          tags: ['3D models'],
          security: [],
          parameters: [{ name: 'q', in: 'query', required: false, description: 'Filtro de texto, p. ej. "buje" o "pedal"', schema: { type: 'string' } }],
          responses: {
            200: {
              description: 'Successful response',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      total: { type: 'integer' },
                      piezas: { type: 'array', items: { type: 'object', properties: { id: { type: 'string' }, nombre: { type: 'string' }, conjunto: { type: 'string' }, medidas_mm: { type: 'array', items: { type: 'number' } } }, required: ['id', 'nombre'] } }
                    },
                    required: ['piezas']
                  }
                }
              }
            }
          }
        }
      },
      '/api/pieza': {
        get: {
          operationId: 'fichaPiezaBici',
          summary: 'Ficha de pieza - Technical data sheet of one 3D bicycle part (size, volume, weight by material, STL/PDF/SolidWorks links)',
          description: FICHAS['/api/pieza'].descripcion,
          tags: ['3D models'],
          parameters: [{ name: 'id', in: 'query', required: true, description: ESQUEMA_ID_PIEZA.description, schema: { type: 'string', example: 'Buje_cuerpo_1' } }],
          responses: respuestas({ type: 'object', properties: { pieza: { type: 'object' } }, required: ['pieza'] }, FICHAS['/api/pieza'].bazaar.info.output.example),
          'x-payment-info': pago(env.PRECIO_PIEZA)
        }
      },
      '/api/imprimir': {
        get: {
          operationId: 'impresionPiezaBici',
          summary: 'Cálculo de impresión - 3D printing estimate (grams, metres, hours, cost) for one bicycle part',
          description: FICHAS['/api/imprimir'].descripcion,
          tags: ['3D models'],
          parameters: [
            { name: 'id', in: 'query', required: true, description: ESQUEMA_ID_PIEZA.description, schema: { type: 'string', example: 'Buje_cuerpo_1' } },
            { name: 'material', in: 'query', required: false, description: 'Filamento: PLA (por defecto), PETG, ABS o TPU', schema: { type: 'string', enum: Object.keys(FILAMENTOS) } },
            { name: 'relleno', in: 'query', required: false, description: 'Relleno en % (0-100, por defecto 20)', schema: { type: 'number', minimum: 0, maximum: 100 } }
          ],
          responses: respuestas({ type: 'object', properties: { impresion: { type: 'object' } }, required: ['impresion'] }, FICHAS['/api/imprimir'].bazaar.info.output.example),
          'x-payment-info': pago(env.PRECIO_IMPRESION)
        }
      }
    }
  };
}

// ---------------------------------------------------------------------------
// Conector MCP (Model Context Protocol), en POST /mcp, transporte HTTP
// "streamable" sin sesiones y con respuestas JSON. Cada herramienta llama por
// dentro a la misma ruta de la API, así que valida y cobra igual.
// ---------------------------------------------------------------------------

const VERSIONES_MCP = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];

const ARG_PAGO = {
  type: 'string',
  description: 'Opcional. Pago x402 v2 firmado: el valor que iría en la cabecera PAYMENT-SIGNATURE (base64). ' +
    'Sin él, la herramienta responde cuánto cuesta y los requisitos de pago.'
};

const SOLO_LECTURA = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };

function herramientasMcp(env) {
  const pago = (precio) => ' De pago: ' + precio + ' USD por llamada (x402, USDC en Base). No se cobra si la pieza no existe.';
  return [
    {
      name: 'buscar_piezas_3d',
      title: 'Catálogo de piezas 3D de la bicicleta (gratis)',
      description: 'Catálogo de las 113 piezas de la bicicleta de carretera en 3D de cenital.org (SolidWorks, todos los derechos reservados): ' +
        'id, nombre, conjunto y medidas. Gratis. Texto vacío = todas.',
      inputSchema: { type: 'object', properties: { texto: { type: 'string', description: 'Filtro, p. ej. buje, cuadro, tornillo' } } },
      annotations: SOLO_LECTURA
    },
    {
      name: 'ficha_pieza_3d',
      title: 'Ficha técnica de una pieza 3D',
      description: 'Ficha de una pieza de la bici de cenital.org: medidas, volumen, superficie, peso en acero, aluminio, titanio, ' +
        'carbono y PLA, si cabe en una impresora de 256 mm y enlaces a STL, plano PDF y SolidWorks.' + pago(env.PRECIO_PIEZA),
      inputSchema: {
        type: 'object',
        properties: { id: { type: 'string', description: 'Id de la pieza (ver buscar_piezas_3d)' }, pago_x402: ARG_PAGO },
        required: ['id']
      },
      annotations: SOLO_LECTURA
    },
    {
      name: 'calcular_impresion_3d',
      title: 'Cálculo de impresión 3D de una pieza',
      description: 'Gramos y metros de filamento, horas y coste aproximados de imprimir una pieza de la bici de cenital.org.' +
        pago(env.PRECIO_IMPRESION),
      inputSchema: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'Id de la pieza (ver buscar_piezas_3d)' },
          material: { type: 'string', enum: Object.keys(FILAMENTOS), description: 'Filamento (PLA por defecto)' },
          relleno: { type: 'number', minimum: 0, maximum: 100, description: 'Relleno en % (20 por defecto)' },
          pago_x402: ARG_PAGO
        },
        required: ['id']
      },
      annotations: SOLO_LECTURA
    }
  ];
}

// Herramienta → ruta de la API y sus parámetros
const RUTAS_MCP = {
  buscar_piezas_3d: (a) => ({ ruta: '/api/piezas', params: { q: a.texto } }),
  ficha_pieza_3d: (a) => ({ ruta: '/api/pieza', params: { id: a.id } }),
  calcular_impresion_3d: (a) => ({ ruta: '/api/imprimir', params: { id: a.id, material: a.material, relleno: a.relleno } })
};

const textoMcp = (objeto) => [{ type: 'text', text: JSON.stringify(objeto, null, 2) }];

async function llamarHerramienta(request, env, nombre, args, meta) {
  const destino = RUTAS_MCP[nombre];
  if (!destino) return null;
  const { ruta, params, cuerpo } = destino(args || {});
  const url = new URL(ruta, new URL(request.url).origin);
  for (const [k, v] of Object.entries(params || {})) {
    if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
  }

  // El pago puede llegar como argumento (base64) o en _meta["x402/payment"] (objeto)
  let firma = args && typeof args.pago_x402 === 'string' ? args.pago_x402.trim() : '';
  if (!firma && meta && meta['x402/payment']) firma = aBase64(meta['x402/payment']);

  const cabeceras = { 'Content-Type': 'application/json' };
  if (firma) cabeceras['PAYMENT-SIGNATURE'] = firma;
  const interna = new Request(url, {
    method: cuerpo ? 'POST' : 'GET',
    headers: cabeceras,
    body: cuerpo ? JSON.stringify(cuerpo) : undefined
  });
  const r = await api.fetch(interna, env);
  const datos = await r.json().catch(() => ({}));

  if (r.status === 200) {
    const resultado = { content: textoMcp(datos), structuredContent: datos };
    const recibo = r.headers.get('PAYMENT-RESPONSE');
    if (recibo) {
      try { resultado._meta = { 'x402/payment-response': deBase64(recibo) }; } catch { /* sin justificante legible */ }
    }
    return resultado;
  }

  if (r.status === 402) {
    const precioUsd = datos.accepts && datos.accepts[0] ? (Number(datos.accepts[0].amount) / 1e6).toFixed(2) : '?';
    const aviso = {
      pago_requerido: true,
      precio_usd: precioUsd,
      mensaje: 'Este dato es de pago: ' + precioUsd + ' USD (x402 v2, USDC en ' +
        (REDES[env.RED] ? REDES[env.RED].nombre : env.RED) + '). Para obtenerlo, firme el pago con estos requisitos y ' +
        'vuelva a llamar a la herramienta con el argumento pago_x402 (base64), o pida directamente ' + url.href +
        ' con la cabecera PAYMENT-SIGNATURE.',
      ...(datos.error && datos.error !== 'Hace falta la cabecera PAYMENT-SIGNATURE con el pago' ? { error_pago: datos.error } : {}),
      x402: { x402Version: datos.x402Version, accepts: datos.accepts, resource: datos.resource },
      contacto: CONTACTO
    };
    return { content: textoMcp(aviso), structuredContent: aviso, isError: true };
  }

  // 400, 404, 503...: error explicado, sin cobro
  return { content: textoMcp(datos), structuredContent: datos, isError: true };
}

async function atenderMcp(request, env, mensaje) {
  const { id, method, params } = mensaje || {};
  const esNotificacion = id === undefined || id === null;
  const ok = (result) => ({ jsonrpc: '2.0', id, result });
  const fallo = (code, message) => ({ jsonrpc: '2.0', id: esNotificacion ? null : id, error: { code, message } });

  if (!mensaje || mensaje.jsonrpc !== '2.0' || typeof method !== 'string') return fallo(-32600, 'Petición JSON-RPC no válida');

  // Registro (Workers Logs): método, herramienta, si trae pago y quién llama
  console.log(JSON.stringify({
    mcp: method,
    herramienta: method === 'tools/call' && params ? params.name : undefined,
    con_pago: !!(params && ((params.arguments && params.arguments.pago_x402) || (params._meta && params._meta['x402/payment']))),
    agente: (request.headers.get('User-Agent') || '').slice(0, 120)
  }));
  if (esNotificacion) return null; // notifications/initialized y demás: nada que responder

  if (method === 'initialize') {
    const pedida = params && params.protocolVersion;
    return ok({
      protocolVersion: VERSIONES_MCP.includes(pedida) ? pedida : VERSIONES_MCP[0],
      capabilities: { tools: { listChanged: false } },
      serverInfo: {
        name: 'cenital-bici-3d',
        title: 'Cenital: bicicleta de carretera en 3D',
        version: '1.0.0',
        websiteUrl: 'https://cenital.org/bici/',
        icons: [{ src: ICONO, mimeType: 'image/png', sizes: ['192x192'] }]
      },
      instructions: 'Bicicleta de carretera completa en 3D de cenital.org (113 piezas, SolidWorks 2020). ' +
        'buscar_piezas_3d (gratis) → ficha_pieza_3d o calcular_impresion_3d (de pago, x402). ' +
        'Las herramientas de pago, sin pago, devuelven el precio y los requisitos x402.'
    });
  }
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: herramientasMcp(env) });
  if (method === 'tools/call') {
    const resultado = await llamarHerramienta(request, env, params && params.name, params && params.arguments, params && params._meta);
    if (!resultado) return fallo(-32602, 'Herramienta desconocida: ' + (params && params.name));
    return ok(resultado);
  }
  if (method === 'resources/list') return ok({ resources: [] });
  if (method === 'prompts/list') return ok({ prompts: [] });
  return fallo(-32601, 'Método no disponible: ' + method);
}

async function mcp(request, env) {
  let cuerpo;
  try {
    cuerpo = await request.json();
  } catch {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'JSON no válido' } }, 400);
  }
  if (Array.isArray(cuerpo)) {
    const respuestas = (await Promise.all(cuerpo.map((m) => atenderMcp(request, env, m)))).filter(Boolean);
    return respuestas.length ? json(respuestas) : new Response(null, { status: 202, headers: CORS });
  }
  const respuesta = await atenderMcp(request, env, cuerpo);
  return respuesta ? json(respuesta) : new Response(null, { status: 202, headers: CORS });
}

// ---------------------------------------------------------------------------
// Entrada
// ---------------------------------------------------------------------------

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, HEAD, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, PAYMENT-SIGNATURE, Accept, Authorization, Mcp-Session-Id, MCP-Protocol-Version',
  'Access-Control-Expose-Headers': 'PAYMENT-REQUIRED, PAYMENT-RESPONSE'
};

function json(cuerpo, estado = 200, cabeceras = {}) {
  return new Response(JSON.stringify(cuerpo, null, 2), {
    status: estado,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS, ...cabeceras }
  });
}

const api = {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    try {
      if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
      // Conector MCP: solo POST (sin canal SSE; GET responde 405 como pide el protocolo)
      if (pathname === '/mcp') {
        if (request.method === 'POST') return await mcp(request, env);
        return json({ error: 'solo_post', mensaje: 'Conector MCP: envíe JSON-RPC por POST a esta dirección.' }, 405, { Allow: 'POST, OPTIONS' });
      }
      if (request.method === 'GET' && (pathname === '/' || pathname === '/api' || pathname === '/api/')) return info(env);
      if (request.method === 'GET' && pathname === '/api/piezas') return await catalogoBici(request, env);
      // HEAD como GET: el robot de los directorios prueba primero con HEAD
      if ((request.method === 'GET' || request.method === 'HEAD') && (pathname === '/api/pieza' || pathname === '/api/imprimir')) {
        const r = pathname === '/api/pieza' ? await pieza(request, env) : await imprimir(request, env);
        return request.method === 'HEAD' ? new Response(null, { status: r.status, headers: r.headers }) : r;
      }
      if (request.method === 'GET' && pathname === '/llms.txt') return llmsTxt(request, env);
      if (request.method === 'GET' && pathname === '/openapi.json') return json(openapi(request, env));
      if ((request.method === 'GET' || request.method === 'HEAD') && (pathname === '/favicon.ico' || pathname === '/favicon.png')) {
        return Response.redirect(ICONO, 302);
      }
      if (request.method === 'GET' && pathname === '/.well-known/x402') {
        const origen = new URL(request.url).origin;
        return json({
          version: 1,
          resources: [origen + '/api/pieza', origen + '/api/imprimir'],
          instructions: 'Spec OpenAPI completa en ' + origen + '/openapi.json. Pago x402 v2 en USDC (Base).'
        });
      }
      return json({ error: 'no_existe', mensaje: 'Ruta no encontrada. Vea GET / para la lista de servicios.' }, 404);
    } catch (err) {
      console.error(err);
      return json({ error: 'error_interno', mensaje: 'Error del servidor; no se ha cobrado nada si el pago no se liquidó.' }, 500);
    }
  }
};

export default api;
