import * as THREE from 'three';
import { OrbitControls } from '../lib/OrbitControls.js';

const $ = (s) => document.querySelector(s);
const datos = await (await fetch('datos.json')).json();
const G = datos.grupos;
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
const SUELO = 118.6;                          // las ruedas del diseño no están a la misma altura: el suelo se inclina 0,55°
const grid = new THREE.GridHelper(3200, 32, 0xc9ced6, 0xe1e4e9); grid.position.set(centro.x, SUELO, centro.z); grid.rotation.z = Math.atan2(G.rueda_delantera.eje.punto[1] - G.rueda_trasera.eje.punto[1], G.rueda_delantera.eje.punto[0] - G.rueda_trasera.eje.punto[0]); scene.add(grid);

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
crear('fijo'); crear('pedalier'); crear('rueda_trasera'); crear('cadena'); crear('direccion'); crear('rueda_delantera', 'direccion'); crear('cassette'); crear('pedal_dcho', 'pedalier'); crear('pedal_izq', 'pedalier'); crear('roldana_1'); crear('roldana_2');

// frenos: cada maneta mueve su cable, el yugo, los dos brazos con sus gomas y el cable transversal (mismo mecanismo que en SolidWorks)
for (const f of datos.frenos.ejes) { G[f.id] = { eje: { punto: f.punto, direccion: f.eje } }; crear(f.id, f.padre); f.base = pivotes[f.id].obj.position.clone(); }
const pivDe = (p) => pivotes[p.grupo];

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
const kg = (p) => p.masa_g / 1000;                     // cada pieza con su material
const fmtKg = (x) => x < 1 ? (x * 1000).toFixed(0) + ' g' : x.toFixed(2).replace('.', ',') + ' kg';

// ---------- cadena: 112 eslabones, cada uno en su articulación del diseño ----------
const RUTA = datos.cadena, N_ESL = RUTA.p.length;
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
  for (let i = 0; i < N_ESL; i++) for (let k = 0; k < 2; k++) placas.setColorAt(i * 2 + k, c.setScalar(i % 2 ? 1 : 0.74));
  placas.instanceColor.needsUpdate = true;
  return placas;
}
const _q0 = new THREE.Quaternion(), _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _e = new THREE.Vector3(1, 1, 1), _m = new THREE.Matrix4(), _z = new THREE.Vector3(0, 0, 1);
const _pin = Array.from({ length: N_ESL }, () => new THREE.Vector2());
function enRuta(u, out) {                               // u: eslabones recorridos; la ruta es cerrada y tiene un punto por articulación
  u = ((u % N_ESL) + N_ESL) % N_ESL; const i = Math.floor(u), f = u - i, a = RUTA.p[i], b = RUTA.p[(i + 1) % N_ESL];
  return out.set(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f);
}
function mueveCadena() {                                // el avance de la cadena es el giro del plato por su radio, en los dos sentidos
  if (!cadenaObj) return;
  const s0 = -pedAng / (2 * Math.PI) * PLATO;            // un diente del plato, un eslabón
  for (let i = 0; i < N_ESL; i++) enRuta(s0 + i, _pin[i]);
  for (let i = 0; i < N_ESL; i++) {
    const a = _pin[i], b = _pin[(i + 1) % N_ESL], zz = i % 2 ? 1.6 : 2.7;   // eslabones alternos: exterior e interior
    _q.setFromAxisAngle(_z, Math.atan2(b.y - a.y, b.x - a.x));
    for (const sg of [-1, 1]) { _p.set((a.x + b.x) / 2, (a.y + b.y) / 2, RUTA.z + sg * zz); _m.compose(_p, _q, _e); cadenaObj.setMatrixAt(i * 2 + (sg > 0 ? 1 : 0), _m); }
    _p.set(a.x, a.y, RUTA.z); _m.compose(_p, _q0, _e); cadRod.setMatrixAt(i, _m); cadPin.setMatrixAt(i, _m);
  }
  cadenaObj.instanceMatrix.needsUpdate = true; cadRod.instanceMatrix.needsUpdate = true; cadPin.instanceMatrix.needsUpdate = true;
}

// ---------- carga de piezas ----------
const piezas = datos.piezas;
// piezas repetidas (p. ej. el freno trasero, casi igual que el delantero): se ven una sola vez en las listas, con su cantidad
const unicas = piezas.filter((p) => !p.copia_de);
const cant = (p) => (p.cantidad > 1 ? ' ×' + p.cantidad : '');
const malla = {};                          // id -> Mesh
const fundas = [];                         // fundas que van del manillar al cuadro: se doblan al girar la dirección
const GOMA = /Goma|PVC|ABS|Nailon|POM|Espuma/;
function monta(p, buf) {
  let geo = null;
  if (p.bin) {                                         // posiciones en 16 bits dentro de la caja de la pieza, normales en 8 bits e índices
    const b = p.bin, q = new Uint16Array(buf, b.o, b.nv * 4), n = new Int8Array(buf, b.o + b.nv * 8, b.nv * 4), pos = new Float32Array(b.nv * 3), nor = new Float32Array(b.nv * 3);
    for (let i = 0; i < b.nv; i++) for (let k = 0; k < 3; k++) { pos[3 * i + k] = b.lo[k] + q[4 * i + k] / 65535 * b.tam[k]; nor[3 * i + k] = n[4 * i + k] / 127; }
    geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setIndex(new THREE.BufferAttribute(new (b.nv > 65535 ? Uint32Array : Uint16Array)(buf, b.o + b.nv * 12, b.ni), 1));
  }
  const blando = GOMA.test(p.material);
  const mat = new THREE.MeshStandardMaterial({ color: p.color, metalness: blando ? 0 : 0.25, roughness: blando ? 0.85 : 0.45, side: THREE.DoubleSide });
  const m = geo ? new THREE.Mesh(geo, mat) : creaCadena(mat);
  mat.clippingPlanes = [plano]; m.userData = { p, base: mat.color.clone() };
  const pv = pivDe(p); m.position.copy(pv.mundo).multiplyScalar(-1); pv.obj.add(m); malla[p.id] = m;
  if (!geo) { cadenaObj = m; mueveCadena(); }
  if (p.id === 'funda_i' || p.id === 'funda_cambio') fundas.push({ m, ang: 0 });
}
async function arranca() {
  const txt = $('#cargaTxt');
  try {
    const r = await fetch('modelo.bin'); if (!r.ok) throw new Error(r.status);
    const trozos = [], lee = r.body.getReader(); let van = 0;
    for (;;) { const { done, value } = await lee.read(); if (done) break; trozos.push(value); van += value.length; const pc = Math.min(100, Math.round(van / datos.bytes * 100)); $('#prog').style.width = pc + '%'; txt.textContent = 'Cargando la bici en 3D: ' + pc + ' %'; }
    const u8 = new Uint8Array(van); let o = 0; for (const x of trozos) { u8.set(x, o); o += x.length; }
    for (const p of piezas) monta(p, u8.buffer);
    $('#carga').remove(); pintaLista($('#buscar').value); if (explo) reposiciona();
      } catch (e) { console.warn(e); txt.textContent = 'No se ha podido cargar la bici. Recarga la página para intentarlo otra vez.'; }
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
      d.innerHTML = '<span></span><small></small>'; d.firstChild.textContent = (p.codigo ? p.codigo + ' · ' : '') + p.nombre + cant(p); d.lastChild.textContent = p.material;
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
const medidas = (p) => p.caja.map(mm).join(' × ') + ' mm';
function elegir(id, enfocar) {
  sel = id; aplica(sel, null);
  history.replaceState(null, '', id ? '#pieza=' + id : location.pathname + location.search);
  document.querySelectorAll('.it').forEach((e) => e.classList.toggle('sel', e.dataset.id === id));
  document.querySelector('.it.sel')?.closest('details')?.setAttribute('open', '');
  const ficha = $('#ficha');
  if (!id) { ficha.innerHTML = '<div class="m">Pulsa una pieza de la lista, o en la bici, para ver su material, sus medidas y su peso. Arrastra una biela o un pedal para mover la bici, y mantén pulsada una maneta para frenar.</div>'; return; }
  const p = piezas.find((x) => x.id === id);
  ficha.innerHTML = '<h2></h2><div class="m" id="fm"></div>';
  ficha.querySelector('h2').textContent = p.nombre + cant(p);
  ficha.querySelector('#fm').textContent = `${p.conjunto}. ${p.material}. ${medidas(p)}${p.masa_g ? '. Peso ' + fmtKg(kg(p)) : ''}`;
  if (!malla[id]) return;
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
    <button class="x" title="Cerrar">✕</button>`;
  menu.querySelector('.t').textContent = p.nombre;
  menu.querySelector('.s').textContent = `${p.material}. ${medidas(p)}`;
  menu.querySelector('.x').onclick = cierraMenu;
  menu.hidden = false;
  const w = menu.offsetWidth, h = menu.offsetHeight;
  menu.style.left = Math.max(8, Math.min(x - r.left + 12, r.width - w - 8)) + 'px';
  menu.style.top = Math.max(8, Math.min(y - r.top + 12, r.height - h - 8)) + 'px';
}
addEventListener('keydown', (e) => { if (e.key === 'Escape') cierraMenu(); });
controls.addEventListener('start', cierraMenu);          // al girar la cámara se cierra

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
// Pedaleo. La rueda trasera gira 42/19 veces por vuelta de pedal y tiene rueda libre:
// pedalear hacia atrás no la frena. La delantera gira igual (mismo diámetro, sin patinar).
const PLATO = 42, PINON = 19, ROLDANA = 11;
const D_RUEDA = Math.max(...datos.piezas.find((p) => p.id === 'cubierta_t').caja) / 1000;   // m
let dirAng = 0, pedAng = 0, ruedaAng = 0, ruedaVel = 0;
// Frenos: f.v es lo apretada que va la maneta (0 suelta, 1 a fondo) y f.pide lo que se le pide con el dedo, el botón o la tecla
const frenos = { d: { v: 0, pide: 0 }, t: { v: 0, pide: 0 } };
const TOCA = 0.97;                                   // a partir de aquí las gomas tocan la llanta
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
  for (const F of fundas) if (F.ang !== dirAng) { F.ang = dirAng; dobla(F.m); }
}
function dobla(fundaObj) {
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
  gira('cassette', cadena / PINON);                    // el cassette va con la cadena; la rueda, además, sigue sola
  gira('rueda_trasera', -ruedaAng);
  gira('rueda_delantera', -ruedaAng);                // gira sobre su eje, que además gira con la dirección
  mueveFrenos(); doblaFunda();
  mueveCadena();                                       // la cadena sigue el giro de los pedales (adelante y atrás)
}
mueve();

// ---------- arrastrar los pedales con el ratón o el dedo ----------
const esPedalier = (m) => /^pedal/.test(m.userData.p.grupo);
const frenoDe = (m) => /^palanca_/.test(m.userData.p.grupo) ? m.userData.p.grupo.slice(-1) : /^maneta_cuerpo/.test(m.userData.p.id) ? (m.userData.p.centro[2] > 229 ? 't' : 'd') : null;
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
  if (e.target !== canvas || medir || e.button > 0) return;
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
    if (medir || e.buttons) return;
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
  const eF = G.rueda_delantera.eje.punto, eR = G.rueda_trasera.eje.punto;
  const caja = new THREE.Box3();
  piezas.forEach((p) => { const c = V(p.centro), h = V(p.caja).multiplyScalar(0.5); caja.expandByPoint(c.clone().sub(h)); caja.expandByPoint(c.clone().add(h)); });
  const t = caja.getSize(new THREE.Vector3());
  const masa = piezas.reduce((a, p) => a + kg(p), 0);
  const desarrollo = PLATO / PINON * Math.PI * D_RUEDA;
  const fila = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
  $('#datos').innerHTML = '<table>' +
    fila('Distancia entre ejes', mm(eF[0] - eR[0]) + ' mm') + fila('Diámetro de rueda (con cubierta)', mm(D_RUEDA * 1000) + ' mm') +
    fila('Largo × alto × ancho', mm(t.x) + ' × ' + mm(t.y) + ' × ' + mm(t.z) + ' mm') +
    fila('Relación plato/piñón', '42 / 19 (' + (42 / 19).toFixed(2).replace('.', ',') + ')') +
    fila('Desarrollo por pedalada', desarrollo.toFixed(2).replace('.', ',') + ' m') +
    fila('Piezas / triángulos', piezas.length + ' / ' + piezas.reduce((a, p) => a + p.triangulos, 0).toLocaleString('es')) +
    fila('Peso estimado', fmtKg(masa)) + '</table>' +
    '<div style="margin-top:6px;font-size:12px">Peso: volumen de cada pieza por la densidad de su material. Es una estimación.</div>';
}
$('#datosBtn').onclick = () => { const d = $('#datos'); d.hidden = !d.hidden; if (!d.hidden) pintaDatos(); };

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

// ---------- pestañas (móvil) ----------
function ponTab(t) {
  document.body.dataset.tab = t;
  document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === t));
  setTimeout(() => { ajusta(); if (t === 'bici') renderer.render(scene, camera); }, 30);
}
document.querySelectorAll('#tabs button').forEach((b) => { b.onclick = () => ponTab(b.dataset.t); });
$('#ctlBtn').onclick = () => document.body.classList.toggle('ctl');
$('#indice').querySelectorAll('h3').forEach((h3) => {          // cada grupo de la lista, desplegable
  const ul = h3.nextElementSibling, g = document.createElement('details'), s = document.createElement('summary');
  g.className = 'g'; s.textContent = h3.textContent; g.append(s);
  h3.replaceWith(g); g.append(ul);
});

// ---------- pie ----------
$('#pie').innerHTML = `<span>Diseño para ver y mover. No es un plano de fabricación: antes de construir o montar nada, tiene que revisarlo alguien cualificado.</span><span style="flex:1"></span><span>© 2026 ${datos.autor}. <a href="https://${datos.web}">${datos.web}</a>. Todos los derechos reservados</span>`;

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
pintaLista(); botonPedal();
arranca();
window.__bici = { elegir, vista, frenos, aprieta, suelta, malla, pivotes, camera, controls, avanza, mueve, estado: () => ({ pedAng, ruedaAng, anima, ruedaVel }) };
