import * as THREE from 'three';
import { STLLoader } from './lib/STLLoader.js';
import { OrbitControls } from './lib/OrbitControls.js';

const $ = (s) => document.querySelector(s);
const datos = await (await fetch('datos.json')).json();
const G = datos.grupos;
const RUTA = {"z":272.51,"L":1452.3,"p":[[966.3,459.0],[963.0,462.7],[959.5,466.3],[955.8,469.8],[952.0,473.0],[948.1,476.1],[944.0,479.0],[939.7,481.6],[935.4,484.1],[930.9,486.4],[926.4,488.4],[921.7,490.3],[917.0,492.0],[912.2,493.4],[907.3,494.5],[902.4,495.5],[897.4,496.2],[892.5,496.7],[887.5,497.0],[882.5,497.0],[877.4,497.0],[872.4,497.0],[867.4,497.0],[862.4,496.9],[857.4,496.8],[852.4,496.6],[847.4,496.5],[842.4,496.5],[837.4,496.5],[832.4,496.5],[827.4,496.5],[822.4,496.5],[817.4,496.5],[812.4,496.5],[807.3,496.3],[802.3,496.1],[797.3,496.0],[792.3,496.0],[787.3,496.0],[782.3,496.0],[777.3,496.0],[772.3,496.0],[767.3,496.0],[762.3,496.0],[757.3,495.8],[752.3,495.6],[747.3,495.5],[742.3,495.5],[737.3,495.5],[732.2,495.5],[727.2,495.5],[722.2,495.5],[717.2,495.5],[712.2,495.5],[707.2,495.3],[702.2,495.2],[697.2,495.0],[692.2,495.0],[687.2,495.0],[682.2,495.0],[677.2,495.0],[672.2,494.9],[667.2,494.8],[662.1,494.6],[657.1,494.5],[652.1,494.5],[647.1,494.5],[642.1,494.5],[637.1,494.5],[632.1,494.5],[627.1,494.5],[622.1,494.5],[617.1,494.3],[612.1,494.1],[607.1,494.0],[602.1,494.0],[597.1,494.0],[592.0,494.0],[587.0,494.0],[582.0,494.0],[577.0,494.0],[572.0,494.0],[567.0,493.8],[562.0,493.7],[557.0,493.5],[552.0,493.5],[547.0,493.5],[542.0,493.5],[537.0,493.5],[532.0,493.5],[526.9,493.5],[521.9,493.5],[516.9,493.3],[511.9,493.2],[506.9,493.0],[501.9,493.0],[496.9,493.0],[491.9,493.0],[486.9,493.0],[481.9,492.9],[476.9,492.9],[471.9,492.9],[466.9,492.9],[461.9,492.7],[456.9,492.3],[451.9,491.7],[447.0,490.6],[442.4,488.7],[438.0,486.3],[434.0,483.3],[430.4,479.8],[427.3,475.9],[424.8,471.6],[422.7,467.0],[421.4,462.2],[420.7,457.2],[420.6,452.2],[421.2,447.3],[422.3,442.4],[424.2,437.8],[426.7,433.4],[429.6,429.4],[432.8,425.5],[436.0,421.7],[439.3,417.9],[442.6,414.1],[445.9,410.3],[449.1,406.6],[452.4,402.7],[455.3,398.7],[457.6,394.2],[459.0,389.4],[459.1,384.4],[458.1,379.5],[456.3,374.9],[454.0,370.4],[451.5,366.1],[449.0,361.7],[446.5,357.4],[444.1,353.0],[441.6,348.7],[439.1,344.3],[436.7,339.9],[434.2,335.6],[431.7,331.3],[429.5,326.8],[427.8,322.1],[427.1,317.1],[427.4,312.1],[428.8,307.3],[431.5,303.1],[434.9,299.5],[439.1,296.8],[443.8,295.0],[448.7,294.0],[453.7,293.7],[458.7,293.6],[463.7,293.5],[468.7,293.4],[473.7,293.2],[478.7,293.1],[483.7,292.9],[488.7,292.7],[493.7,292.6],[498.7,292.4],[503.8,292.2],[508.8,292.1],[513.8,292.0],[518.8,291.9],[523.8,291.8],[528.8,291.6],[533.8,291.4],[538.8,291.3],[543.8,291.1],[548.8,290.9],[553.8,290.8],[558.8,290.6],[563.8,290.5],[568.8,290.5],[573.8,290.3],[578.8,290.1],[583.8,290.0],[588.8,289.8],[593.9,289.6],[598.9,289.5],[603.9,289.3],[608.9,289.1],[613.9,289.0],[618.9,289.0],[623.9,288.8],[628.9,288.7],[633.9,288.5],[638.9,288.3],[643.9,288.2],[648.9,288.0],[653.9,287.8],[658.9,287.7],[663.9,287.5],[668.9,287.5],[673.9,287.4],[678.9,287.2],[684.0,287.0],[689.0,286.9],[694.0,286.7],[699.0,286.5],[704.0,286.4],[709.0,286.2],[714.0,286.0],[719.0,286.0],[724.0,285.9],[729.0,285.7],[734.0,285.5],[739.0,285.4],[744.0,285.2],[749.0,285.0],[754.0,284.9],[759.0,284.7],[764.0,284.6],[769.0,284.5],[774.1,284.4],[779.1,284.2],[784.1,284.1],[789.1,283.9],[794.1,283.7],[799.1,283.6],[804.1,283.4],[809.1,283.2],[814.1,283.1],[819.1,283.0],[824.1,282.9],[829.1,282.8],[834.1,282.6],[839.1,282.4],[844.1,282.3],[849.1,282.1],[854.1,281.9],[859.1,281.8],[864.1,281.6],[869.2,281.5],[874.2,281.4],[879.2,281.3],[884.2,281.3],[889.2,281.4],[894.2,281.7],[899.2,282.3],[904.1,283.1],[909.0,284.1],[913.8,285.4],[918.6,286.9],[923.3,288.6],[927.9,290.5],[932.5,292.7],[936.9,295.0],[941.2,297.6],[945.3,300.4],[949.4,303.3],[953.3,306.4],[957.1,309.7],[960.7,313.2],[964.1,316.9],[967.4,320.6],[970.5,324.6],[973.4,328.6],[976.1,332.8],[978.6,337.2],[980.9,341.6],[983.0,346.2],[984.9,350.8],[986.6,355.5],[988.0,360.3],[989.3,365.2],[990.3,370.1],[991.0,375.0],[991.6,380.0],[991.9,385.0],[992.0,390.0],[991.8,395.0],[991.3,400.0],[990.7,405.0],[989.9,409.9],[988.9,414.8],[987.6,419.7],[986.0,424.4],[984.3,429.1],[982.3,433.7],[980.2,438.3],[977.8,442.7],[975.2,446.9],[972.4,451.1],[969.4,455.1]]};   // eje de la cadena (mm, plano XY): del STL de la cadena, 114 eslabones
const COLOR = { fijo: 0x3f8f52, direccion: 0x8a94a1, rueda_delantera: 0x2b2f36, rueda_trasera: 0x2b2f36, pedalier: 0xaab0b8, cadena: 0x6c727a };
// color propio de cada pieza: cada pieza distinta (por nombre) con su tono, repartidos con el angulo aureo
// para que dos piezas seguidas nunca se parezcan; el cuadro siempre verde y las gomas/punos negros
const FIJOS = [[/^Cuadro/, 0x2e7d43], [/Goma|Puno/, 0x222222], [/^Freno_Funda/, 0x2c2c2e], [/^Freno_(Cable|Muelle)/, 0xc9cdd3], [/^Freno_Soporte_soldado_al_tirante/, 0x2e7d43]];
const BASES = [...new Set(datos.piezas.map((p) => p.id.replace(/_\d+$/, '')))].sort();
const colorDe = (p) => {
  const base = p.id.replace(/_\d+$/, '');
  for (const [re, c] of FIJOS) if (re.test(base)) return c;
  const k = BASES.indexOf(base);
  return new THREE.Color().setHSL((k * 0.618034) % 1, 0.62, k % 2 ? 0.50 : 0.62).getHex();
};

// ---------- cómo colaborar ----------
$('#colaborarBtn').onclick = () => { $('#colaborar').hidden = false; };
$('#cbNo').onclick = () => { $('#colaborar').hidden = true; };
$('#cbSubir').onclick = () => { $('#colaborar').hidden = true; $('#subir').hidden = false; $('#sbEstado').textContent = ''; };

// ---------- subir archivos (para el autor y para cualquier visitante) ----------
$('#subirBtn').onclick = () => { $('#subir').hidden = false; $('#sbEstado').textContent = ''; };
$('#sbNo').onclick = () => { $('#subir').hidden = true; };
$('#sbOk').onclick = () => {
  const f = $('#sbFile').files[0], est = $('#sbEstado');
  if (!f) { est.textContent = 'Elige un archivo.'; return; }
  if (!$('#sbLic').checked) { est.textContent = 'Marca la casilla de licencia libre para poder subirlo.'; return; }
  if (f.size > 24 * 1024 * 1024) { est.textContent = 'El archivo pesa más de 24 MB.'; return; }
  const x = new XMLHttpRequest();
  x.open('POST', '/api/subir');
  x.setRequestHeader('X-Nombre', encodeURIComponent(f.name)); x.setRequestHeader('X-Nota', encodeURIComponent($('#sbNota').value)); x.setRequestHeader('X-Autor', encodeURIComponent($('#sbAutor').value));
  x.upload.onprogress = (e) => { if (e.lengthComputable) est.textContent = 'Subiendo… ' + Math.round(e.loaded / e.total * 100) + ' %'; };
  x.onload = () => { let r = {}; try { r = JSON.parse(x.responseText); } catch {} est.textContent = x.status === 200 ? '✓ ' + r.mensaje : 'No se pudo subir: ' + (r.error || 'error ' + x.status); if (x.status === 200) $('#sbFile').value = ''; };
  x.onerror = () => { est.textContent = 'No se pudo conectar. Inténtalo más tarde.'; };
  est.textContent = 'Subiendo…'; x.send(f);
};
fetch('/api/mejoras').then((r) => (r.ok ? r.json() : [])).then((lista) => {
  if (!Array.isArray(lista) || !lista.length) return;
  const c = $('#comunidad'); c.hidden = false;
  const esc = (t) => String(t || '').replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  c.innerHTML = '<b>Archivos de la comunidad</b> <small>(revisados por el autor; ábrelos con precaución)</small><br>' +
    lista.map((a) => `<a href="/api/archivo/${a.id}" download="${esc(a.nombre)}">${esc(a.nombre)}</a> <small>${(a.tam / 1048576).toFixed(1)} MB${a.autor ? ' · ' + esc(a.autor) : ''}${a.nota ? ' · ' + esc(a.nota) : ''}</small>`).join('<br>');
}).catch(() => {});

// ---------- escena ----------
const canvas = $('#lienzo');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf4f5f7);
const camera = new THREE.PerspectiveCamera(32, 1, 20, 20000);
scene.add(new THREE.HemisphereLight(0xffffff, 0x9aa3ad, 1.1));
const sol = new THREE.DirectionalLight(0xffffff, 1.6); sol.position.set(900, 1600, 1400); scene.add(sol);
const sol2 = new THREE.DirectionalLight(0xffffff, 0.6); sol2.position.set(-1200, 400, -900); scene.add(sol2);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;

const centro = new THREE.Vector3(951, 588, 229);          // centro de la bici (coordenadas del STL)
const SUELO = 114.9;
const grid = new THREE.GridHelper(3200, 32, 0xc9ced6, 0xe1e4e9); grid.position.set(centro.x, SUELO, centro.z); scene.add(grid);

// ---------- grupos que se mueven (pivotes) ----------
const V = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const pivotes = {};                       // nombre -> {obj, mundo(Vector3), eje(Vector3)}
function crear(nombre, padre) {
  const g = G[nombre];
  const mundo = g.eje ? V(g.eje.punto) : new THREE.Vector3();
  const eje = g.eje ? V(g.eje.direccion).normalize() : new THREE.Vector3(0, 0, 1);
  const obj = new THREE.Group();
  const pm = padre ? pivotes[padre].mundo : new THREE.Vector3();
  obj.position.copy(mundo).sub(pm);
  (padre ? pivotes[padre].obj : scene).add(obj);
  pivotes[nombre] = { obj, mundo, eje };
}
crear('fijo'); crear('pedalier'); crear('rueda_trasera'); crear('cadena'); crear('direccion'); crear('rueda_delantera', 'direccion');

// sub-pivotes: cada pedal gira sobre su eje (para quedar horizontal) y las roldanas del cambio sobre el suyo
const centroDe = (id) => datos.piezas.find((p) => p.id === id)?.centro;
const SUB = {                                       // pivote -> [pieza que da el eje, padre, piezas que lleva]
  pedal_dcho: ['Eje_pedal_Campagnolo_dcho_1', 'pedalier', ['Eje_pedal_Campagnolo_dcho_1', 'Pedal_Campagnolo_dcho_1', 'Rodamientos_pedal_dcho_1']],
  pedal_izq: ['Eje_pedal_Campagnolo_izq_1', 'pedalier', ['Eje_pedal_Campagnolo_izq_1', 'Pedal_Campagnolo_izq_1', 'Rodamientos_pedal_izq_1']],
  roldana_1: ['Roldana_11T_1', 'fijo', ['Roldana_11T_1']],
  roldana_2: ['Roldana_11T_2', 'fijo', ['Roldana_11T_2']],
};
const PIV = {};                                     // id de pieza -> pivote propio
for (const [n, [ref, padre, ids]] of Object.entries(SUB)) {
  const c = centroDe(ref); if (!c) continue;
  G[n] = { eje: { punto: c, direccion: [0, 0, 1] } };
  crear(n, padre); ids.forEach((id) => (PIV[id] = n));
}
// frenos: cada maneta mueve su cable, el yugo, los dos brazos con sus gomas y el cable transversal (mismo mecanismo que en SolidWorks)
for (const f of datos.frenos.ejes) { G[f.id] = { eje: { punto: f.punto, direccion: f.eje } }; crear(f.id, f.padre); f.base = pivotes[f.id].obj.position.clone(); }
const pivDe = (p) => pivotes[PIV[p.id] || p.grupo];

// ---------- volumen, material y corte ----------
function volumen(geo) {                                // suma de volumenes con signo (malla cerrada), mm3 -> cm3
  const a = geo.attributes.position.array; let v = 0;
  for (let i = 0; i < a.length; i += 9) {
    v += a[i] * (a[i + 4] * a[i + 8] - a[i + 5] * a[i + 7]) - a[i + 1] * (a[i + 3] * a[i + 8] - a[i + 5] * a[i + 6]) + a[i + 2] * (a[i + 3] * a[i + 7] - a[i + 4] * a[i + 6]);
  }
  return Math.abs(v / 6) / 1000;
}
const plano = new THREE.Plane(new THREE.Vector3(1, 0, 0), 1e9);
renderer.localClippingEnabled = true;
const dens = () => parseFloat($('#mat').value);
const matNombre = () => $('#mat').selectedOptions[0].textContent.split(' (')[0];
const kg = (p) => p.vol * dens() / 1000;
const fmtKg = (x) => x < 1 ? (x * 1000).toFixed(0) + ' g' : x.toFixed(2).replace('.', ',') + ' kg';

// ---------- cadena: 114 eslabones sobre el recorrido plato - piñón - roldanas ----------
const R_PLATO = 12.7 / Math.sin(Math.PI / 52) / 2;     // radio primitivo del plato de 52 dientes (mm)
const N_ESL = 114;
let cadenaObj = null, cadRod = null, cadPin = null;
function creaCadena(mat) {
  const hl = 6.35, r = 4.1, sh = new THREE.Shape();      // placa de eslabon: paso 12,7, ancho 8,2
  sh.moveTo(-hl, -r); sh.lineTo(hl, -r); sh.absarc(hl, 0, r, -Math.PI / 2, Math.PI / 2, false);
  sh.lineTo(-hl, r); sh.absarc(-hl, 0, r, Math.PI / 2, 3 * Math.PI / 2, false);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.9, bevelEnabled: false, curveSegments: 6 }); g.translate(0, 0, -0.45);
  const placas = new THREE.InstancedMesh(g, mat, N_ESL * 2);
  const rg = new THREE.CylinderGeometry(3.875, 3.875, 2.6, 14); rg.rotateX(Math.PI / 2);
  cadRod = new THREE.InstancedMesh(rg, mat, N_ESL);
  const pg = new THREE.CylinderGeometry(2.1, 2.1, 6.4, 12); pg.rotateX(Math.PI / 2);        // pasadores: se ven como puntos claros
  const pmat = new THREE.MeshStandardMaterial({ color: 0xdfe3e8, metalness: 0.5, roughness: 0.4, clippingPlanes: [plano] });
  cadPin = new THREE.InstancedMesh(pg, pmat, N_ESL);
  placas.add(cadRod, cadPin); placas.frustumCulled = false; cadRod.frustumCulled = false; cadPin.frustumCulled = false;
  const c = new THREE.Color();                                                              // eslabones interiores algo mas oscuros
  for (let i = 0; i < N_ESL; i++) for (let k = 0; k < 2; k++) placas.setColorAt(i * 2 + k, c.setScalar(i % 2 ? 0.72 : 1));
  placas.instanceColor.needsUpdate = true;
  return placas;
}
const _q0 = new THREE.Quaternion(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _e = new THREE.Vector3(1, 1, 1), _m = new THREE.Matrix4(), _z = new THREE.Vector3(0, 0, 1);
const _pin = Array.from({ length: N_ESL }, () => new THREE.Vector2());
function enRuta(s, out) {                               // punto de la ruta a distancia s (mm); la ruta es cerrada
  const n = RUTA.p.length, u = (((s % RUTA.L) + RUTA.L) % RUTA.L) / RUTA.L * n, i = Math.floor(u) % n, f = u - Math.floor(u);
  const a = RUTA.p[i], b = RUTA.p[(i + 1) % n];
  return out.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
}
function mueveCadena() {                                // el avance de la cadena es el giro del plato por su radio, en los dos sentidos
  if (!cadenaObj) return;
  const paso = RUTA.L / N_ESL, s0 = -pedAng * R_PLATO;        // adelante: el ramal superior va hacia el plato (sentido horario visto desde el lado de la cadena)
  for (let i = 0; i < N_ESL; i++) enRuta(s0 + i * paso, _pin[i]);
  for (let i = 0; i < N_ESL; i++) {
    const a = _pin[i], b = _pin[(i + 1) % N_ESL], zz = i % 2 ? 1.6 : 2.5;   // eslabones alternos: exterior e interior
    _q.setFromAxisAngle(_z, Math.atan2(b.y - a.y, b.x - a.x));
    for (const sg of [-1, 1]) { _p.set((a.x + b.x) / 2, (a.y + b.y) / 2, RUTA.z + sg * zz); _m.compose(_p, _q, _e); cadenaObj.setMatrixAt(i * 2 + (sg > 0 ? 1 : 0), _m); }
    _p.set(a.x, a.y, RUTA.z); _m.compose(_p, _q0, _e); cadRod.setMatrixAt(i, _m); cadPin.setMatrixAt(i, _m);
  }
  cadenaObj.instanceMatrix.needsUpdate = true; cadRod.instanceMatrix.needsUpdate = true; cadPin.instanceMatrix.needsUpdate = true;
}

// ---------- carga de piezas ----------
const loader = new STLLoader();
const piezas = datos.piezas;
// piezas repetidas (p. ej. el freno trasero, casi igual que el delantero): se ven una sola vez en las listas, con su cantidad
const unicas = piezas.filter((p) => !p.copia_de);
const cant = (p) => (p.cantidad > 1 ? ' ×' + p.cantidad : '');
const malla = {};                          // id -> Mesh
let hechas = 0;
const prom = {};                           // id -> promesa de carga (una sola descarga por pieza)
function cargar(p) {
  return (prom[p.id] ||= (async () => {
    const esCad = p.id === 'Cadena_1' && p.vol != null;      // la cadena se monta con eslabones que se mueven (no se descarga su STL)
    const geo = esCad ? null : await new Promise((ok, ko) => loader.load(p.stl, ok, undefined, ko));
    const mat = new THREE.MeshStandardMaterial({ color: colorDe(p), metalness: 0.25, roughness: 0.55, side: THREE.DoubleSide });
    const m = esCad ? creaCadena(mat) : new THREE.Mesh(geo, mat);
    if (p.vol == null) p.vol = volumen(geo);             // cm3 (normalmente ya viene en datos.json)
    mat.clippingPlanes = [plano];
    m.userData = { p, base: mat.color.clone() };
    const pv = pivDe(p);
    m.position.copy(pv.mundo).multiplyScalar(-1);
    pv.obj.add(m);
    malla[p.id] = m;
    if (esCad) { cadenaObj = m; mueveCadena(); }
    if (p.id === 'Freno_Funda_del_freno_trasero_1') { fundaObj = m; fundaAng = 0; doblaFunda(); }
    if (typeof sel !== 'undefined' && sel) aplica(sel, null);
    if (typeof explo !== 'undefined' && explo) reposiciona();
    const it = document.querySelector('.it[data-id="' + p.id + '"]'); if (it) it.classList.remove('espera');
    $('#prog').style.width = (++hechas / piezas.length * 100) + '%';
    $('#cargaTxt').textContent = 'Cargando la bici en 3D: ' + hechas + ' / ' + piezas.length;
    if (hechas === piezas.length) $('#carga').remove();
  })());
}
// La lista se pinta enseguida; las mallas llegan en segundo plano (2-3 a la vez), las grandes primero.
const volCaja = (p) => p.caja[0] * p.caja[1] * p.caja[2];
const cola = [...piezas].sort((a, b) => volCaja(b) - volCaja(a));
const enMovil = matchMedia('(max-width:860px)').matches;
function arranca() {
  const sig = async () => { while (cola.length) { const p = cola.shift(); try { await cargar(p); } catch (e) { console.warn('No se pudo cargar', p.id); } } };
  Array.from({ length: enMovil ? 2 : 3 }, sig);
}
function prioridad(p) {                    // al elegir una pieza se carga ya, sin esperar su turno
  const i = cola.indexOf(p); if (i >= 0) cola.splice(i, 1);
  return cargar(p);
}

// ---------- lista ----------
const lista = $('#lista');
let sel = null;
function pintaLista(filtro = '') {
  const f = filtro.trim().toLowerCase();
  lista.innerHTML = '';
  const porConj = {};
  unicas.filter((p) => !f || (p.codigo + ' ' + p.nombre + ' ' + p.conjunto + ' ' + p.subconjunto).toLowerCase().includes(f))
    .forEach((p) => (porConj[p.conjunto] ||= []).push(p));
  Object.entries(porConj).forEach(([c, ps]) => {
    const g = document.createElement('details'); g.className = 'g'; if (f || ps.some((p) => p.id === sel)) g.open = true;
    const s = document.createElement('summary'); s.textContent = c + ' (' + ps.length + ')'; g.append(s);
    ps.sort((a, b) => (a.codigo || '').localeCompare(b.codigo || '', 'es', { numeric: true }) || a.nombre.localeCompare(b.nombre, 'es')).forEach((p) => {
      const d = document.createElement('div'); d.className = 'it' + (sel === p.id ? ' sel' : '') + (malla[p.id] ? '' : ' espera'); d.dataset.id = p.id;
      d.innerHTML = '<span></span><small></small>'; d.firstChild.textContent = (p.codigo ? p.codigo + ' · ' : '') + p.nombre + cant(p); d.lastChild.textContent = [p.subconjunto, p.clasificacion === 'normalizada' ? 'normalizada' : p.clasificacion === 'confirmar' ? 'por confirmar' : ''].filter(Boolean).join(' · ');
      d.onclick = () => { elegir(p.id, true); if (matchMedia('(max-width:860px),(max-height:520px)').matches) ponTab('bici'); };
      d.onmouseenter = () => resalta(p.id, true); d.onmouseleave = () => resalta(null);
      g.append(d);
    });
    lista.append(g);
  });
  if (!lista.children.length) lista.innerHTML = '<h3>Sin resultados</h3>';
}
$('#buscar').oninput = (e) => pintaLista(e.target.value);

// ---------- selección y resaltado ----------
const mm = (n) => n.toFixed(1).replace('.', ',');
function aplica(idSel, idHover) {
  const hay = idSel || idHover;
  for (const m of Object.values(malla)) {
    const mat = m.material, id = m.userData.p.id, activo = id === idSel || id === idHover;
    mat.transparent = !!hay && !activo; mat.opacity = hay && !activo ? 0.16 : 1; mat.depthWrite = !(hay && !activo);
    mat.emissive.set(activo ? 0xd9480f : 0x000000); mat.emissiveIntensity = activo ? 0.55 : 0;
  }
}
function resalta(id) { aplica(sel, id); }
const CAMA = 250;                                          // cama de impresion (mm)
let escala = 1;                                            // 1:escala
const cesta = new Set();
function elegir(id, enfocar) {
  sel = id; aplica(sel, null);
  history.replaceState(null, '', id ? '#pieza=' + id : location.pathname + location.search);
  document.querySelectorAll('.it').forEach((e) => e.classList.toggle('sel', e.dataset.id === id));
  document.querySelector('.it.sel')?.closest('details')?.setAttribute('open', '');
  const ficha = $('#ficha');
  if (!id) { ficha.innerHTML = '<div class="m">Pulsa una pieza de la lista, o en la bici, para ver sus medidas y descargarla: STL para imprimir, plano PDF y archivo de SolidWorks para modificarla. Mantén pulsada una maneta para frenar. Arrastra una biela o un pedal para mover la bici.</div>'; return; }
  const p = piezas.find((x) => x.id === id);
  const d = p.caja.map((v) => v / escala);
  const cabe = d.every((v) => v <= CAMA);
  const sugerida = [1, 2, 5, 10, 20].find((e) => Math.max(...p.caja) / e <= CAMA);
  ficha.innerHTML = `<h2></h2><div class="m" id="fm"></div>
    <div class="fila" style="margin:0 0 8px"><label>Escala de impresión <select id="esc">${[1, 2, 5, 10].map((e) => `<option value="${e}" ${e === escala ? 'selected' : ''}>${e === 1 ? '1:1 (tamaño real)' : '1:' + e}</option>`).join('')}</select></label></div>
    <div class="m" id="cabe" style="color:${cabe ? '#1a7f37' : '#b42318'}"></div>
    <div class="bt"></div>`;
  ficha.querySelector('h2').textContent = p.nombre;
  ficha.querySelector('#fm').textContent = `${p.codigo ? 'Código ' + p.codigo + ' · ' : ''}${p.norma ? (p.clasificacion === 'normalizada' ? 'Normalizada: ' : 'Por confirmar: ') + p.norma + ' · ' : ''}${p.conjunto}${p.subconjunto ? ' › ' + p.subconjunto : ''} · ${mm(p.caja[0])} × ${mm(p.caja[1])} × ${mm(p.caja[2])} mm · ${mm(p.vol)} cm³ · ${fmtKg(kg(p))} en ${matNombre().toLowerCase()}`;
  ficha.querySelector('#cabe').textContent = `A 1:${escala} mide ${d.map(mm).join(' × ')} mm: ` + (cabe ? `cabe en una cama de ${CAMA}×${CAMA} mm.` : `no cabe en ${CAMA} mm; usa 1:${sugerida || 50} o parte la pieza.`);
  ficha.querySelector('#esc').onchange = (e) => { escala = +e.target.value; elegir(id, false); };
  const bt = ficha.querySelector('.bt');
  const btnSTL = Object.assign(document.createElement('button'), { className: 'btn p', textContent: escala === 1 ? 'Descargar STL' : 'Descargar STL 1:' + escala });
  btnSTL.onclick = () => conAviso(() => descargaSTL(p, escala));
  const a2 = Object.assign(document.createElement('a'), { className: 'btn' + (p.pdf ? '' : ' off'), textContent: p.pdf ? 'Plano PDF' : 'Sin plano', href: p.pdf || '#', target: '_blank', rel: 'noopener' });
  const a3 = Object.assign(document.createElement('a'), { className: 'btn' + (p.sw ? '' : ' off'), textContent: 'SolidWorks (.SLDPRT)', href: p.sw || '#', download: '' });
  const b4 = Object.assign(document.createElement('button'), { textContent: cesta.has(id) ? '✓ En mi descarga' : '+ A mi descarga' });
  b4.onclick = () => { cesta.has(id) ? cesta.delete(id) : cesta.add(id); pintaCesta(); elegir(id, false); };
  bt.append(btnSTL, a2, a3, b4);
  if (enfocar && !malla[id]) { prioridad(p).then(() => { if (sel === id) elegir(id, true); }); return; }
  if (enfocar) {
    const m = malla[id]; m.updateWorldMatrix(true, false);
    const c = new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
    controls.target.lerp(c, 1);
    const tam = Math.max(...p.caja);
    const dir = camera.position.clone().sub(controls.target).normalize();
    camera.position.copy(controls.target).addScaledVector(dir, Math.max(tam * 3.2, 260));
  }
  const it = document.querySelector('.it.sel'); if (it) it.scrollIntoView({ block: 'nearest' });
}
async function descargaSTL(p, e) {
  const buf = await (await fetch(p.stl)).arrayBuffer();
  if (e !== 1) {
    const dv = new DataView(buf), n = dv.getUint32(80, true);
    for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) { const o = 84 + 50 * i + 12 + 4 * k; dv.setFloat32(o, dv.getFloat32(o, true) / e, true); }
  }
  guarda(new Blob([buf], { type: 'model/stl' }), p.id + (e === 1 ? '' : '_1a' + e) + '.stl');
}
let avisoCont = null;
const CULTS = 'https://cults3d.com/es/modelo-3d/juegos/complete-bicycle-3d-model-113-printable-parts';
function conAviso(accion) {                      // las descargas ya no son gratis: aviso y enlace a Cults3D
  avisoCont = null; $('#aviso').hidden = false;
}
$('#avOk').onclick = () => { $('#aviso').hidden = true; window.open(CULTS, '_blank', 'noopener'); };
$('#avNo').onclick = () => { $('#aviso').hidden = true; avisoCont = null; };
$('#avMejora').onclick = () => { sessionStorage.setItem('avisado', '1'); $('#aviso').hidden = true; avisoCont = null; $('#subirBtn').click(); };
document.addEventListener('click', (e) => {         // enlaces de descarga (zip, SolidWorks, bici completa)
  const a = e.target.closest('a[download], a.dl, a[href$=".zip"], a[href$=".SLDPRT"]');
  if (!a) return;
  e.preventDefault(); conAviso(() => { const b = Object.assign(document.createElement('a'), { href: a.href, download: a.getAttribute('download') ?? '' }); document.body.append(b); b.click(); b.remove(); });
});
function guarda(blob, nombre) {
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nombre });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
const TC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (u8) => { let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = TC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(archivos) {                               // zip sin compresion: [{nombre, datos:Uint8Array}]
  const enc = new TextEncoder(), partes = [], central = []; let pos = 0;
  for (const f of archivos) {
    const nom = enc.encode(f.nombre), crc = crc32(f.datos), cab = new DataView(new ArrayBuffer(30));
    cab.setUint32(0, 0x04034b50, true); cab.setUint16(4, 20, true); cab.setUint16(6, 0x0800, true); cab.setUint32(14, crc, true);
    cab.setUint32(18, f.datos.length, true); cab.setUint32(22, f.datos.length, true); cab.setUint16(26, nom.length, true);
    partes.push(new Uint8Array(cab.buffer), nom, f.datos);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true);
    c.setUint32(20, f.datos.length, true); c.setUint32(24, f.datos.length, true); c.setUint16(28, nom.length, true); c.setUint32(42, pos, true);
    central.push(new Uint8Array(c.buffer), nom);
    pos += 30 + nom.length + f.datos.length;
  }
  const tam = central.reduce((a, b) => a + b.length, 0), fin = new DataView(new ArrayBuffer(22));
  fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, archivos.length, true); fin.setUint16(10, archivos.length, true); fin.setUint32(12, tam, true); fin.setUint32(16, pos, true);
  return new Blob([...partes, ...central, new Uint8Array(fin.buffer)], { type: 'application/zip' });
}
function pintaCesta() {
  const c = $('#cesta');
  c.hidden = cesta.size === 0;
  c.querySelector('span').textContent = `Mi descarga: ${cesta.size} pieza${cesta.size === 1 ? '' : 's'}`;
}
$('#cestaZip').onclick = (ev) => conAviso(() => bajaCesta(ev.currentTarget));
async function bajaCesta(b) {
  b.disabled = true; b.textContent = 'Preparando…';
  const quiere = { stl: $('#cStl').checked, pdf: $('#cPdf').checked, sw: $('#cSw').checked }, files = [], vistos = new Set();
  const trae = async (url, nombre) => { if (vistos.has(nombre)) return; vistos.add(nombre); files.push({ nombre, datos: new Uint8Array(await (await fetch(url)).arrayBuffer()) }); };
  for (const id of cesta) {
    const p = piezas.find((x) => x.id === id);
    if (quiere.stl) await trae(p.stl, 'STL/' + p.id + '.stl');
    if (quiere.pdf && p.pdf) await trae(p.pdf, 'Planos/' + p.pdf.split('/').pop());
    if (quiere.sw && p.sw) await trae(p.sw, 'SolidWorks/' + p.sw.split('/').pop());
  }
  const txt = `Piezas de la bicicleta - ${cesta.size} seleccionadas\r\nAutor: ${datos.autor} - ${datos.web}\r\nTodos los derechos reservados: no se permite copiar, redistribuir, modificar ni vender estos archivos sin permiso por escrito del autor.\r\n`;
  files.push({ nombre: 'LEEME.txt', datos: new TextEncoder().encode(txt) });
  guarda(zip(files), 'piezas_bici.zip');
  b.disabled = false; b.textContent = 'Descargar ZIP';
}
$('#cestaVaciar').onclick = () => { cesta.clear(); pintaCesta(); if (sel) elegir(sel, false); };

const ray = new THREE.Raycaster(), pt = new THREE.Vector2();
let down = null;
canvas.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
canvas.addEventListener('pointerup', (e) => {
  if (tira || arrastre || !down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 4) return;
  const r = canvas.getBoundingClientRect();
  pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(pt, camera);
  const visibles = Object.values(malla).filter((m) => m.material.opacity > 0.5 || !sel);
  const h = ray.intersectObjects(visibles, false)[0];
  if (modoPlanos) { if (h) bajaPlano(h.object.userData.p); return; }
  if (medir) {
    if (!h) return;
    if (puntos.length >= 2) { puntos = []; marcas.clear(); }
    anotaPunto(puntoCercano(h)); return;
  }
  elegir(h ? h.object.userData.p.id : null, false);
  if (h) menuPieza(h.object.userData.p, e.clientX, e.clientY); else cierraMenu();
});

// ---------- menú al tocar una pieza en la bici ----------
const menu = document.createElement('div'); menu.id = 'menuPieza'; menu.hidden = true;
$('#vista').append(menu);
function cierraMenu() { menu.hidden = true; }
function menuPieza(p, x, y) {
  const r = $('#vista').getBoundingClientRect();
  menu.innerHTML = `<div class="t"></div><div class="s"></div>
    <a class="btn p" data-a="pdf">📄 Plano PDF</a>
    <a class="btn" data-a="sw">🛠 SolidWorks (.SLDPRT)</a>
    <a class="btn" data-a="stl">⬇ STL para imprimir</a>
    <button class="x" title="Cerrar">✕</button>`;
  menu.querySelector('.t').textContent = p.nombre;
  menu.querySelector('.s').textContent = `${p.conjunto}${p.subconjunto ? ' › ' + p.subconjunto : ''} · ${mm(p.caja[0])} × ${mm(p.caja[1])} × ${mm(p.caja[2])} mm`;
  const [aPdf, aSw, aStl] = menu.querySelectorAll('a');
  if (p.pdf) Object.assign(aPdf, { href: p.pdf, target: '_blank', rel: 'noopener' }); else { aPdf.classList.add('off'); aPdf.textContent = '📄 Sin plano PDF'; }
  if (p.sw) Object.assign(aSw, { href: p.sw, download: '' }); else aSw.classList.add('off');
  aStl.href = '#'; aStl.onclick = (ev) => { ev.preventDefault(); conAviso(() => descargaSTL(p, 1)); };
  menu.querySelector('.x').onclick = cierraMenu;
  menu.hidden = false;
  const w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(x - r.left + 12, r.width - w - 8)) + 'px';
  menu.style.top = Math.max(8, Math.min(y - r.top + 12, r.height - h - 8)) + 'px';
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') cierraMenu(); });
controls.addEventListener('start', cierraMenu);          // al girar la cámara se cierra

// ---------- modo "Descargar planos": se pulsa el botón y luego la pieza en la bici ----------
let modoPlanos = false, ultHover = 0;
const avisoPl = $('#avisoPlanos');
$('#planosBtn').onclick = (e) => {
  if (medir) $('#medir').click();
  modoPlanos = !modoPlanos; cierraMenu();
  e.currentTarget.classList.toggle('on', modoPlanos);
  e.currentTarget.textContent = modoPlanos ? '✕ Salir de planos' : '📄 Descargar planos';
  avisoPl.hidden = !modoPlanos;
  avisoPl.textContent = 'Toca en la bici la pieza de la que quieres el plano.';
  canvas.style.cursor = modoPlanos ? 'pointer' : '';
  if (!modoPlanos) aplica(sel, null);
};
function bajaPlano(p) {
  if (!p.pdf) { avisoPl.textContent = `«${p.nombre}» no tiene plano (pieza comercial o de serie). Prueba con otra.`; return; }
  avisoPl.textContent = `Descargando el plano de «${p.nombre}». Toca otra pieza o pulsa «Salir de planos».`;
  { const a = Object.assign(document.createElement('a'), { href: p.pdf, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); }   // los planos PDF se siguen viendo gratis
}
canvas.addEventListener('pointermove', (e) => {          // resalta la pieza que hay debajo del dedo o ratón
  if (!modoPlanos || e.buttons || performance.now() - ultHover < 50) return;
  ultHover = performance.now();
  rayoDe(e);
  const h = ray.intersectObjects(Object.values(malla), false)[0];
  aplica(sel, h ? h.object.userData.p.id : null);
});

// ---------- despiece, dirección, pedaleo ----------
let explo = 0;
$('#explo').oninput = (e) => { explo = e.target.value / 100; reposiciona(); };
function reposiciona() {
  for (const m of Object.values(malla)) {
    const p = m.userData.p, pv = pivDe(p);
    const d = V(p.centro).sub(centro).multiplyScalar(explo * 0.9);
    d.y += explo * 160 * Math.sign(d.y || 1) * 0.2; d.z *= 1.6;
    m.position.copy(pv.mundo).multiplyScalar(-1).add(d);
  }
}
// Pedaleo. La rueda trasera gira 52/19 veces por vuelta de pedal y tiene rueda libre:
// pedalear hacia atrás no la frena. La delantera gira igual (mismo diámetro, sin patinar).
const PLATO = 52, PINON = 19, ROLDANA = 11;
const D_RUEDA = (datos.piezas.find((p) => p.id === 'Rueda_delantera_1')?.caja[0] || 667.8) / 1000;   // m
let dirAng = 0, pedAng = 0, ruedaAng = 0, ruedaVel = 0;
// Frenos: f.v es lo apretada que va la maneta (0 suelta, 1 a fondo) y f.pide lo que se le pide con el dedo, el botón o la tecla
const frenos = { d: { v: 0, pide: 0 }, t: { v: 0, pide: 0 } };
const TOCA = 0.97;                                   // a partir de aquí las gomas tocan la llanta
let fundaObj = null, fundaAng = 0;
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
let anima = !quieto;                                 // pedalea sola al abrir la página
const rpm = () => +$('#cad').value;
const kmh = (vueltasPedalPorSeg) => vueltasPedalPorSeg * PLATO / PINON * Math.PI * D_RUEDA * 3.6;
function pintaVel() {
  const v = anima ? rpm() / 60 : ruedaVel / (2 * Math.PI) / (PLATO / PINON);
  $('#vel').textContent = (anima ? rpm() + ' rpm · ' : '') + kmh(Math.max(0, v)).toFixed(1).replace('.', ',') + ' km/h';
}
function botonPedal() { const b = $('#pedal'); b.textContent = anima ? '❚❚ Parar' : '▶ Pedalear'; b.classList.toggle('on', anima); pintaVel(); }
$('#dir').oninput = (e) => { dirAng = e.target.value * Math.PI / 180; mueve(); };
$('#pedal').onclick = () => { anima = !anima; if (!anima) ruedaVel = rpm() / 60 * 2 * Math.PI * PLATO / PINON; botonPedal(); };
$('#cad').oninput = pintaVel;
function avanza(d) {                                 // d: giro de los pedales en radianes (+ = hacia delante)
  pedAng += d;
  if (d > 0) ruedaAng += d * PLATO / PINON;          // rueda libre: hacia atrás no arrastra la rueda
}
function mueveFrenos() {
  for (const f of datos.frenos.ejes) {
    const g = datos.frenos.recorrido * frenos[f.freno].v, pv = pivotes[f.id];     // g: grados de la maneta
    if (f.avance) pv.obj.position.copy(f.base).addScaledVector(pv.eje, f.avance * g);
    else pv.obj.quaternion.setFromAxisAngle(pv.eje, f.giro * g * Math.PI / 180);
  }
}
function doblaFunda() {                               // la funda trasera va del manillar al cuadro: al girar la dirección se dobla
  if (!fundaObj || fundaAng === dirAng) return;
  fundaAng = dirAng;
  const at = fundaObj.geometry.attributes, pv = pivotes.direccion, v = new THREE.Vector3(), q = new THREE.Quaternion();
  const p0 = (fundaObj.userData.p0 ||= at.position.array.slice()), n0 = (fundaObj.userData.n0 ||= at.normal.array.slice());
  for (let i = 0; i < at.position.count; i++) {
    const w = THREE.MathUtils.smoothstep(p0[3 * i], 1085, 1285);
    if (!w && !dirAng) { at.position.setXYZ(i, p0[3 * i], p0[3 * i + 1], p0[3 * i + 2]); continue; }
    q.setFromAxisAngle(pv.eje, dirAng * w);
    v.fromArray(p0, 3 * i).sub(pv.mundo).applyQuaternion(q).add(pv.mundo); at.position.setXYZ(i, v.x, v.y, v.z);
    v.fromArray(n0, 3 * i).applyQuaternion(q); at.normal.setXYZ(i, v.x, v.y, v.z);
  }
  at.position.needsUpdate = at.normal.needsUpdate = true; fundaObj.geometry.computeBoundingSphere();
}
const gira = (n, a) => pivotes[n] && pivotes[n].obj.quaternion.setFromAxisAngle(pivotes[n].eje, a);
function mueve() {
  gira('direccion', dirAng);
  gira('pedalier', -pedAng);
  gira('pedal_dcho', pedAng); gira('pedal_izq', pedAng);          // los pedales se quedan horizontales
  const cadena = -pedAng * PLATO;                                  // dientes recorridos por la cadena
  gira('roldana_1', -cadena / ROLDANA); gira('roldana_2', cadena / ROLDANA);   // la superior toca la cadena por el otro lado: gira al revés
  gira('rueda_trasera', -ruedaAng);
  gira('rueda_delantera', -ruedaAng);                // gira sobre su eje, que además gira con la dirección
  mueveFrenos(); doblaFunda();
  mueveCadena();                                       // la cadena sigue el giro de los pedales (adelante y atrás)
}
mueve();

// ---------- arrastrar los pedales con el ratón o el dedo ----------
const esPedalier = (m) => m.userData.p.grupo === 'pedalier';
const frenoDe = (m) => /^palanca_/.test(m.userData.p.grupo) ? m.userData.p.grupo.slice(-1) : /^Freno_Cuerpo_de_la_maneta/.test(m.userData.p.id) ? (m.userData.p.centro[2] > 229 ? 't' : 'd') : null;
let tira = null;                                      // maneta agarrada: {f, t, x, y, id}
let seguia = false;                                   // si pedaleaba sola antes de frenar, al soltar sigue
function aprieta(f) {
  if (anima) { ruedaVel = rpm() / 60 * 2 * Math.PI * PLATO / PINON; anima = false; seguia = true; botonPedal(); }
  frenos[f].pide = 1; $(f === 'd' ? '#frenoD' : '#frenoT').classList.add('on');
}
function suelta(f) {
  frenos[f].pide = 0; $(f === 'd' ? '#frenoD' : '#frenoT').classList.remove('on');
  if (seguia && !frenos.d.pide && !frenos.t.pide) { seguia = false; anima = true; botonPedal(); }
}
for (const [id, f] of [['#frenoD', 'd'], ['#frenoT', 't']]) {
  const b = $(id);
  b.addEventListener('pointerdown', (e) => { if (e.button > 0) return; b.setPointerCapture(e.pointerId); aprieta(f); });
  for (const ev of ['pointerup', 'pointercancel', 'blur']) b.addEventListener(ev, () => { if (frenos[f].pide) suelta(f); });
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) aprieta(f); } });
  b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') suelta(f); });
}
const TECLA = { d: 'd', t: 't' };
addEventListener('keydown', (e) => { const f = TECLA[e.key.toLowerCase()]; if (f && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) aprieta(f); });
addEventListener('keyup', (e) => { const f = TECLA[e.key.toLowerCase()]; if (f && frenos[f].pide) suelta(f); });
addEventListener('blur', () => { for (const f of ['d', 't']) if (frenos[f].pide) suelta(f); });
const planoBiela = new THREE.Plane(), tocado = new THREE.Vector3();
let arrastre = null;                                  // {ang, t, x, y, movido, id}
function rayoDe(e) {
  const r = canvas.getBoundingClientRect();
  pt.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(pt, camera);
}
function anguloBiela(e) {                             // ángulo del puntero alrededor del eje del pedalier
  rayoDe(e);
  const pv = pivotes.pedalier;
  planoBiela.setFromNormalAndCoplanarPoint(pv.eje, pv.mundo);
  if (!ray.ray.intersectPlane(planoBiela, tocado)) return null;
  const d = tocado.sub(pv.mundo);
  return Math.atan2(d.y, d.x);
}
canvas.parentElement.addEventListener('pointerdown', (e) => {   // fase de captura: antes que la cámara
  if (e.target !== canvas || medir || modoPlanos || e.button > 0) return;
  rayoDe(e);
  const visibles = Object.values(malla).filter((m) => m.material.opacity > 0.5 || !sel);
  const h = ray.intersectObjects(visibles, false)[0];
  const fr = h && frenoDe(h.object);
  if (fr) {                                             // maneta agarrada: frena mientras no se suelte
    e.stopPropagation(); canvas.setPointerCapture(e.pointerId);
    tira = { f: fr, t: performance.now(), id: h.object.userData.p.id }; aprieta(fr); canvas.style.cursor = 'grabbing'; return;
  }
  if (!h || !esPedalier(h.object)) return;
  const a = anguloBiela(e); if (a === null) return;
  e.stopPropagation();
  canvas.setPointerCapture(e.pointerId);
  arrastre = { ang: a, t: performance.now(), x: e.clientX, y: e.clientY, movido: false, id: h.object.userData.p.id };
  if (anima) { anima = false; botonPedal(); }
  ruedaVel = 0; canvas.style.cursor = 'grabbing';
}, true);
canvas.addEventListener('pointermove', (e) => {
  if (tira) return;
  if (!arrastre) {                                      // mano encima de bielas y pedales
    if (medir || modoPlanos || e.buttons) return;
    rayoDe(e);
    const h = ray.intersectObjects(Object.values(malla).filter((m) => esPedalier(m) || frenoDe(m)), false)[0];
    canvas.style.cursor = h ? 'grab' : '';
    return;
  }
  if (Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) > 4) arrastre.movido = true;
  const a = anguloBiela(e); if (a === null) return;
  let d = a - arrastre.ang; d = Math.atan2(Math.sin(d), Math.cos(d));
  const t = performance.now(), dt = Math.max((t - arrastre.t) / 1000, 1e-3);
  avanza(-d);                                           // sentido horario visto desde el lado de la cadena = adelante
  ruedaVel = 0.7 * ruedaVel + 0.3 * Math.max(0, -d) * PLATO / PINON / dt;
  arrastre.ang = a; arrastre.t = t;
  mueve(); pintaVel();
});
function sueltaPedal(e) {
  if (tira) {
    const t = tira; tira = null; suelta(t.f); canvas.style.cursor = 'grab'; down = null;
    if (e.type === 'pointerup' && performance.now() - t.t < 220) { elegir(t.id, false); menuPieza(malla[t.id].userData.p, e.clientX, e.clientY); }   // toque corto: menú de la pieza
    return;
  }
  if (!arrastre) return;
  if (!arrastre.movido) { elegir(arrastre.id, false); menuPieza(malla[arrastre.id].userData.p, e.clientX, e.clientY); }   // un clic sin mover: menú de la pieza
  if (performance.now() - arrastre.t > 120) ruedaVel = 0;
  arrastre = null; canvas.style.cursor = 'grab'; down = null;
}
canvas.addEventListener('pointerup', sueltaPedal);
canvas.addEventListener('pointercancel', sueltaPedal);

// ---------- datos generales de la bici ----------
function pintaDatos() {
  const f = piezas.find((p) => p.id === 'Rueda_delantera_1'), r = piezas.find((p) => p.id === 'Rueda_trasera_1');
  const eF = G.rueda_delantera.eje.punto, eR = G.rueda_trasera.eje.punto;
  const caja = new THREE.Box3();
  piezas.forEach((p) => { const c = V(p.centro), h = V(p.caja).multiplyScalar(0.5); caja.expandByPoint(c.clone().sub(h)); caja.expandByPoint(c.clone().add(h)); });
  const t = caja.getSize(new THREE.Vector3());
  const masa = piezas.reduce((a, p) => a + kg(p), 0);
  const desarrollo = 52 / 19 * Math.PI * f.caja[0] / 1000;
  const fila = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  $('#datos').innerHTML = '<table>' +
    fila('Distancia entre ejes', mm(eF[0] - eR[0]) + ' mm') + fila('Diámetro de rueda (con cubierta)', mm(f.caja[0]) + ' mm') +
    fila('Largo × alto × ancho', mm(t.x) + ' × ' + mm(t.y) + ' × ' + mm(t.z) + ' mm') +
    fila('Relación plato/piñón', '52 / 19 (' + (52 / 19).toFixed(2).replace('.', ',') + ')') +
    fila('Desarrollo por pedalada', desarrollo.toFixed(2).replace('.', ',') + ' m') +
    fila('Piezas / triángulos', piezas.length + ' / ' + piezas.reduce((a, p) => a + p.triangulos, 0).toLocaleString('es')) +
    fila('Masa estimada (' + matNombre().toLowerCase() + ')', fmtKg(masa)) + '</table>' +
    '<div style="margin-top:6px;font-size:12px">Masa: volumen de cada pieza × densidad del material elegido. Es solo una estimación.</div>';
}
$('#datosBtn').onclick = () => { const d = $('#datos'); d.hidden = !d.hidden; if (!d.hidden) pintaDatos(); };
$('#mat').onchange = () => { if (!$('#datos').hidden) pintaDatos(); if (sel) elegir(sel, false); };

// ---------- corte ----------
const EJES = { x: [new THREE.Vector3(1, 0, 0), 0], y: [new THREE.Vector3(0, 1, 0), 1], z: [new THREE.Vector3(0, 0, 1), 2] };
function actualizaCorte() {
  const e = $('#corteEje').value, sl = $('#corte');
  sl.disabled = !e;
  if (!e) { plano.constant = 1e9; return; }
  const caja = new THREE.Box3().setFromCenterAndSize(centro, new THREE.Vector3(1700, 1000, 460));
  const [n, i] = EJES[e], lo = caja.min.getComponent(i), hi = caja.max.getComponent(i);
  const pos = lo + (hi - lo) * sl.value / 100;
  plano.normal.copy(n).multiplyScalar(-1); plano.constant = pos;      // se oculta lo que queda del lado + del plano
}
$('#corteEje').onchange = actualizaCorte; $('#corte').oninput = actualizaCorte;

// ---------- medir entre dos puntos ----------
let medir = false, puntos = [];
const marcas = new THREE.Group(); scene.add(marcas);
const readout = $('#medida');
$('#medir').onclick = (e) => {
  if (modoPlanos) $('#planosBtn').click();
  medir = !medir; e.currentTarget.classList.toggle('on', medir); puntos = []; marcas.clear();
  readout.hidden = !medir; readout.textContent = 'Pulsa dos puntos de la bici para medir la distancia.';
};
function puntoCercano(h) {
  if (h.object.isInstancedMesh) return h.point.clone();                         // se pega al vértice más cercano del triángulo pulsado
  const g = h.object.geometry.attributes.position, v = new THREE.Vector3(); let mejor = null, dm = 1e9;
  [h.face.a, h.face.b, h.face.c].forEach((i) => {
    v.fromBufferAttribute(g, i); h.object.localToWorld(v);
    const d = v.distanceTo(h.point); if (d < dm) { dm = d; mejor = v.clone(); }
  });
  return dm < 12 ? mejor : h.point.clone();
}
function anotaPunto(w) {
  puntos.push(w);
  const s = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 8), new THREE.MeshBasicMaterial({ color: 0xd9480f, depthTest: false }));
  s.position.copy(w); s.renderOrder = 9; marcas.add(s);
  if (puntos.length === 2) {
    const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(puntos), new THREE.LineBasicMaterial({ color: 0xd9480f, depthTest: false }));
    l.renderOrder = 9; marcas.add(l);
    const d = puntos[1].clone().sub(puntos[0]);
    readout.innerHTML = `<b>${mm(d.length())} mm</b> &nbsp; Δx ${mm(Math.abs(d.x))} · Δy ${mm(Math.abs(d.y))} · Δz ${mm(Math.abs(d.z))} mm`;
  } else readout.textContent = 'Punto 1 marcado. Pulsa el segundo punto.';
}

// ---------- vistas ----------
let vistaAct = 'iso';
function vista(v) {
  if (v === 'frd' || v === 'frt') {                     // de cerca, para ver trabajar las gomas; centrado en el hueco que deja libre el panel
    vistaAct = v;
    const pv = pivotes[v === 'frd' ? 'brazo_d_d' : 'brazo_d_t'].mundo, s = v === 'frd' ? 1 : -1, b = $('.barra'), alto = canvas.clientHeight || 1;
    const tapa = b.offsetHeight ? Math.min(0.75, (canvas.getBoundingClientRect().bottom - b.getBoundingClientRect().top) / alto) : 0;
    const dir = new THREE.Vector3(s * 620, 190, 330).normalize(), d = 420 * Math.max(1, 0.8 / camera.aspect) / (1 - tapa);
    const baja = tapa * d * Math.tan(camera.fov * Math.PI / 360);
    controls.target.set(pv.x, pv.y + 15 - baja, centro.z); camera.position.copy(controls.target).addScaledVector(dir, d); return;
  }
  vistaAct = v;
  const d = 2600 * Math.max(1, 1.05 / (camera.aspect || 1.5)), t = centro.clone();
  const pos = { lat: [0, 0, d], fre: [d, 0, 0], pla: [0, d, 0.01], iso: [d * 0.55, d * 0.35, d * 0.85] }[v];
  controls.target.copy(t); camera.position.set(t.x + pos[0], t.y + pos[1], t.z + pos[2]);
}
document.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => { if (b.dataset.v !== 'fren') return vista(b.dataset.v); if (sel) elegir(null); vista(vistaAct === 'frd' ? 'frt' : 'frd'); }));
vista('iso');

// ---------- pestañas (móvil) y descargas desplegables ----------
function ponTab(t) {
  document.body.dataset.tab = t;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
  setTimeout(() => { ajusta(); if (t === 'bici') renderer.render(scene, camera); }, 30);
}
document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => ponTab(b.dataset.t); });
$('#ctlBtn').onclick = () => document.body.classList.toggle('ctl');
(() => {
  const D = $('#descargas'), porC = {};
  unicas.forEach((p) => (porC[p.conjunto] ||= []).push(p));
  D.innerHTML = '<h2>Paquetes completos</h2><div class="zips">' + `<a class="btn p" href="${CULTS}" target="_blank" rel="noopener">🛒 Comprar los STL de la bici en Cults3D</a>` + '<a class="btn" href="#" id="csv2">Lista de piezas (CSV)</a></div><h2>Piezas sueltas</h2>';
  const PRINCIPAL = { 'Rueda delantera': 'Rueda delantera', 'Rueda trasera': 'Rueda trasera', 'Cuadro y frenos traseros': 'Cuadro' };
  const fila = (p, neg) => {
    const r = document.createElement('div'); r.className = 'fd';
    r.innerHTML = '<span></span><span class="l"><a download>STL</a>' + (p.pdf ? '<a>Plano</a>' : '') + (p.sw ? '<a download>SolidWorks</a>' : '') + '</span>';
    r.firstChild.textContent = p.nombre + cant(p); if (neg) r.firstChild.style.fontWeight = '650';
    const l = r.querySelectorAll('a'); l[0].href = p.stl; let k = 1; if (p.pdf) l[k++].href = p.pdf; if (p.sw) l[k].href = p.sw;
    return r;
  };
  Object.entries(porC).forEach(([c, ps]) => {            // árbol: conjunto > pieza / subconjunto > piezas
    ps.sort((x, y) => x.nombre.localeCompare(y.nombre, 'es'));
    const g = document.createElement('details'); g.className = 'g';
    g.innerHTML = '<summary></summary>'; g.firstChild.textContent = c + ' (' + ps.length + ')';
    const pr = ps.find((p) => p.nombre === PRINCIPAL[c]);
    if (pr) g.append(fila(pr, true));                          // la pieza entera, a la vista
    const cuerpo = document.createElement('div'); cuerpo.className = 'arb'; g.append(cuerpo);
    ps.filter((p) => p !== pr && !p.subconjunto).forEach((p) => cuerpo.append(fila(p)));
    const subs = {}; ps.filter((p) => p.subconjunto).forEach((p) => (subs[p.subconjunto] ||= []).push(p));
    Object.entries(subs).forEach(([s, sp]) => {
      const d = document.createElement('details'); d.className = 'g sub';
      d.innerHTML = '<summary></summary>'; d.firstChild.textContent = s + ' (' + sp.length + ')';
      sp.forEach((p) => d.append(fila(p))); cuerpo.append(d);
    });
    D.append(g);
  });
})();

$('#indice').querySelectorAll('h3').forEach((h3) => {          // cada grupo de la lista, desplegable
  const ul = h3.nextElementSibling, g = document.createElement('details'), s = document.createElement('summary');
  g.className = 'g'; s.textContent = h3.textContent; g.append(s);
  h3.replaceWith(g); g.append(ul);
});

// ---------- pie ----------
$('#pie').innerHTML = `<span class="pd"><b>Descargas:</b> <a href="#" id="csv">Lista de piezas (CSV)</a> · ` + datos.descargas.map(([f, t]) => `<a href="../descargas/bici/${f}" title="${t}">${f}</a>`).join(' · ') + '</span>' +
  `<span style="flex:1"></span><span>© 2026 ${datos.autor} · <a href="mailto:Excavacionesart@gmail.com">Excavacionesart@gmail.com</a> · <a href="https://${datos.web}">${datos.web}</a> · Todos los derechos reservados</span>`;

// ---------- lista de piezas (CSV) ----------
$('#csv2').onclick = $('#csv').onclick = (e) => {
  e.preventDefault();
  const f = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  const filas = [['Pieza', 'Conjunto', 'Subconjunto', 'Largo mm', 'Ancho mm', 'Alto mm', 'Volumen cm3', 'Masa g (' + matNombre() + ')', 'Plano PDF', 'STL', 'Cantidad', 'Referencia']];
  unicas.forEach((p) => filas.push([p.nombre, p.conjunto, p.subconjunto, ...p.caja, p.vol.toFixed(2), (kg(p) * 1000).toFixed(1), p.pdf ? new URL(p.pdf, location.href).href : '', new URL(p.stl, location.href).href, p.cantidad || 1, p.codigo || '']));
  const blob = new Blob([String.fromCharCode(0xFEFF) + filas.map((r) => r.map(f).join(';')).join(String.fromCharCode(13, 10))], { type: 'text/csv;charset=utf-8' });
  Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: 'bici_lista_de_piezas.csv' }).click();
};

// ---------- bucle ----------
function ajusta() {
  const r = canvas.parentElement.getBoundingClientRect();
  renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix();
}
let vert = null;
function ajusta2() { ajusta(); const v = camera.aspect < 1.2; if (v !== vert) { vert = v; vista(vistaAct); } }
addEventListener('resize', ajusta2); ajusta2();
let t0 = performance.now();
renderer.setAnimationLoop((t) => {
  const dt = Math.min((t - t0) / 1000, 0.1); t0 = t;
  for (const f of Object.values(frenos)) {               // la maneta va a donde se le pide; al soltarla la devuelven los muelles
    if (f.v === f.pide) continue;
    f.v = f.pide > f.v ? Math.min(f.pide, f.v + dt / 0.35) : Math.max(f.pide, f.v - dt / 0.25);
    if (!anima) mueve();
  }
  const agarran = (frenos.d.v > TOCA) + (frenos.t.v > TOCA);
  if (agarran && !anima && !arrastre) ruedaVel = Math.max(0, ruedaVel - dt * 11 * agarran);      // las gomas aprietan la llanta
  if (anima) { avanza(dt * rpm() / 60 * 2 * Math.PI); mueve(); }
  else if (!arrastre && ruedaVel > 0.05) {               // la bici sigue rodando y se va frenando
    ruedaAng += ruedaVel * dt; ruedaVel *= Math.exp(-dt / 2.5); mueve(); pintaVel();
  } else if (!arrastre && (ruedaVel || agarran)) { ruedaVel = 0; pintaVel(); }
  controls.update(); renderer.render(scene, camera);
});
pintaLista(); pintaCesta(); botonPedal();
arranca();
const h = /pieza=([\w]+)/.exec(location.hash); if (h && piezas.some((p) => p.id === h[1])) elegir(h[1], true);
window.__bici = { elegir, vista, frenos, aprieta, suelta, malla, pivotes, camera, controls, avanza, mueve, estado: () => ({ pedAng, ruedaAng, anima, ruedaVel }) };
