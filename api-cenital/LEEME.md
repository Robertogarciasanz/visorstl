# API de la bici en 3D para agentes de IA (cobro x402)

Servicio para que **programas y agentes de IA** consulten las 113 piezas de la
bicicleta en 3D de cenital.org pagando céntimos, sin registrarse ni pedir
claves. Usa el protocolo abierto **x402 (versión 2)**: el pago va dentro de la
propia petición web, en USDC (1 USDC = 1 dólar), en la red Base.

Se separó el 19/12/2026 del worker de obratudela (`obratudela-api-agentes`),
que hasta entonces servía las dos cosas en `api.cenital.org`. Ahora:

- **Este worker** (`cenital-api-bici`): la bici, en `https://api.cenital.org`.
- **El de obratudela**: precios de obra y Catastro, en `https://api.obratudela.com`.

## Qué ofrece

| Ruta | Precio | Qué devuelve |
|---|---|---|
| `GET /` | Gratis | Servicios y precios |
| `GET /api/piezas?q=buje` | Gratis | Catálogo: id, nombre, conjunto y medidas |
| `GET /api/pieza?id=Buje_cuerpo_1` | 0,01 $ | Ficha técnica: medidas, volumen, superficie, peso en 5 materiales y enlaces a STL, PDF y SolidWorks |
| `GET /api/imprimir?id=Buje_cuerpo_1&material=PLA&relleno=20` | 0,05 $ | Gramos y metros de filamento, horas y coste de imprimirla |
| `POST /mcp` | — | Conector MCP con las herramientas `buscar_piezas_3d` (gratis), `ficha_pieza_3d` y `calcular_impresion_3d` (de pago) |

Si la pieza no existe, no se cobra. También sirve `/llms.txt`, `/openapi.json`
y `/.well-known/x402` para los directorios.

## Archivos

- `worker.js` — todo el programa, sin librerías. Comentado en español.
- `wrangler.toml` — la configuración (precios, red, facilitador).
- `bici-superficies.js` — superficie de cada pieza en mm². Se genera con
  `scripts/generar-superficies-bici.py` del repositorio de obratudela.
- Los datos de las piezas los lee de `https://cenital.org/bici/datos.json`
  (`public/bici/datos.json` de esta web).

## Desplegar

Desde esta carpeta, en PowerShell:

```
npx wrangler login
npx wrangler deploy --dry-run
npx wrangler deploy
npx wrangler secret put COBRAR_A
```

El último pide la dirección de cobro (`0x…`, la misma wallet que la API de
obratudela). **Nunca** se escribe en `wrangler.toml`: este repositorio es
público. Si al desplegar wrangler avisa de que `api.cenital.org` está
asignado a otro worker (`obratudela-api-agentes`), hay que aceptar que pase
a este.

Para probar sin dinero real: `npx wrangler dev --var RED:eip155:84532`.
Para apagar el cobro: `PAGOS_ACTIVOS = "no"` y volver a desplegar.

## Registros

En Cloudflare → Workers → `cenital-api-bici` → Registros se ve cada llamada:
las líneas `{"mcp":...}` dicen el método, la herramienta y si trae pago, y las
`{"cobro":...}` si el cobro salió bien o se rechazó.
