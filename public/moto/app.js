import * as THREE from 'three';
import { OrbitControls } from '../bici/lib/OrbitControls.js';
const $ = (s) => document.querySelector(s), ficha = $('#ficha');
const pon = (t, s) => { ficha.innerHTML = '<b></b><span></span>'; ficha.firstChild.textContent = t; ficha.lastChild.textContent = s; };
try {
  const d = await (await fetch('datos.json', { cache: 'no-cache' })).json();
  const bin = await (await fetch('modelo.bin', { cache: 'no-cache' })).arrayBuffer();
  const canvas = $('#c'), R = new THREE.WebGLRenderer({ canvas, antialias: true });
  R.setPixelRatio(Math.min(devicePixelRatio, 2));
  const S = new THREE.Scene(); S.background = new THREE.Color(0xf4f5f7);
  const cam = new THREE.PerspectiveCamera(30, 1, 20, 30000); cam.up.set(0, 0, 1);
  S.add(new THREE.HemisphereLight(0xffffff, 0x8d96a3, 1.5));
  for (const [x, y, z, i] of [[-1500, -2200, 2600, 1.9], [1800, 1600, 900, 0.9]]) { const l = new THREE.DirectionalLight(0xffffff, i); l.position.set(x, y, z); S.add(l); }
  const mn = new THREE.Vector3(...d.min), mx = new THREE.Vector3(...d.max), C = mn.clone().add(mx).multiplyScalar(0.5);
  const suelo = new THREE.GridHelper(4000, 40, 0xc4cad3, 0xdfe3e8); suelo.rotation.x = Math.PI / 2; suelo.position.set(C.x, C.y, mn.z); S.add(suelo);
  const ctl = new OrbitControls(cam, canvas);
  const geos = d.f.map((f) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bin, f.p, f.np), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(bin, f.i, f.ni), 1)); g.computeBoundingBox(); return g;
  });
  const M = d.p.map((p, k) => {
    const mat = new THREE.MeshStandardMaterial({ color: p.c, metalness: 0.15, roughness: 0.6, side: THREE.DoubleSide, flatShading: true });
    const m = new THREE.Mesh(geos[p.s], mat), w = new THREE.Matrix4().fromArray(p.m);
    w.decompose(m.position, m.quaternion, m.scale);
    const c = geos[p.s].boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(w);
    m.userData = { p, k, o: m.position.clone(), d: c.sub(C) }; S.add(m); return m;
  });
  let pend = false;
  const dibuja = () => { if (!pend) { pend = true; requestAnimationFrame(() => { pend = false; R.render(S, cam); }); } };
  ctl.addEventListener('change', dibuja);
  const mide = () => { const r = canvas.getBoundingClientRect(); R.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); dibuja(); };
  const V = { ini: [-0.75, -1, 0.42], lado: [0, -1, 0.001], frente: [-1, 0, 0.05], arriba: [0, -0.001, 1] };
  const mira = (v) => {
    const u = new THREE.Vector3(...V[v]).normalize(), t = mx.clone().sub(mn), ancho = v === 'frente' ? t.y : t.x, alto = v === 'arriba' ? t.y : t.z, k = Math.tan(cam.fov * Math.PI / 360);
    const D = Math.max(alto / 2 / k, ancho / 2 / k / cam.aspect) * 1.2 + (v === 'frente' ? t.x : t.y) / 2;
    ctl.target.copy(C); cam.position.copy(C).addScaledVector(u, D); ctl.update(); dibuja();
  };
  document.querySelectorAll('[data-v]').forEach((b) => (b.onclick = () => mira(b.dataset.v)));
  $('#sep').oninput = (e) => { const f = e.target.value / 100; M.forEach((m) => m.position.copy(m.userData.o).addScaledVector(m.userData.d, f)); dibuja(); };
  // lista por conjuntos; las piezas iguales van juntas
  const fila = new Map(); let sel = null;
  const inicio = () => pon('Moto eléctrica de campo', M.length + ' piezas. Toca una para ver cuál es.');
  const elige = (cl) => {
    sel = sel === cl ? null : cl;
    M.forEach((m) => { const si = !sel || m.userData.p.g + '|' + m.userData.p.n === sel, a = m.material; a.transparent = !si; a.opacity = si ? 1 : 0.1; a.depthWrite = si; a.needsUpdate = true; });
    fila.forEach((b, c) => b.classList.toggle('sel', c === sel));
    if (!sel) inicio(); else { const ms = M.filter((m) => m.userData.p.g + '|' + m.userData.p.n === sel), p = ms[0].userData.p; pon(p.n, p.g + (ms.length > 1 ? ' · ' + ms.length + ' unidades' : '') + ' · ocupa ' + p.t.join(' × ') + ' mm'); const f = fila.get(sel); f.closest('details').open = true; f.scrollIntoView({ block: 'nearest' }); }
    $('#stlp').hidden = !sel; dibuja();
  };
  for (const g of [...new Set(d.p.map((p) => p.g))]) {
    const ms = M.filter((m) => m.userData.p.g === g), de = document.createElement('details'), su = document.createElement('summary'), ch = document.createElement('input'), n = document.createElement('small');
    ch.type = 'checkbox'; ch.checked = true; ch.setAttribute('aria-label', 'Mostrar ' + g); ch.onclick = (e) => e.stopPropagation(); ch.onchange = () => { ms.forEach((m) => (m.visible = ch.checked)); dibuja(); };
    n.textContent = ms.length; su.append(ch, g, n); de.append(su);
    for (const nom of [...new Set(ms.map((m) => m.userData.p.n))]) {
      const ig = ms.filter((m) => m.userData.p.n === nom), b = document.createElement('button'), i = document.createElement('i'), q = document.createElement('small');
      b.className = 'it'; i.style.background = ig[0].userData.p.c; q.textContent = ig.length > 1 ? '×' + ig.length : ''; b.append(i, nom, q); b.onclick = () => elige(g + '|' + nom); fila.set(g + '|' + nom, b); de.append(b);
    }
    $('#lista').append(de);
  }
  let ab = null; const ray = new THREE.Raycaster();
  canvas.onpointerdown = (e) => (ab = [e.clientX, e.clientY]);
  canvas.onpointerup = (e) => {
    if (!ab || Math.hypot(e.clientX - ab[0], e.clientY - ab[1]) > 6) return;
    const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), cam);
    const h = ray.intersectObjects(M.filter((m) => m.visible))[0]; if (h) { const p = h.object.userData.p, cl = p.g + '|' + p.n; if (cl !== sel) elige(cl); } else if (sel) elige(sel);
  };
  // STL binario a tamaño real, en mm; la moto entera va montada y cada pieza suelta
  const bajaSTL = (ms, nombre) => {
    const T = ms.reduce((a, m) => a + m.geometry.index.count / 3, 0), v = new DataView(new ArrayBuffer(84 + 50 * T)); v.setUint32(80, T, true);
    let o = 84; const a = new THREE.Vector3(), b = a.clone(), c = a.clone(), n = a.clone(), e = a.clone();
    for (const m of ms) {
      const w = new THREE.Matrix4().compose(m.userData.o, m.quaternion, m.scale), ps = m.geometry.attributes.position, ix = m.geometry.index.array;
      for (let i = 0; i < ix.length; i += 3) {
        [a, b, c].forEach((q, j) => q.fromBufferAttribute(ps, ix[i + j]).applyMatrix4(w));
        n.subVectors(b, a).cross(e.subVectors(c, a)).normalize();
        [n, a, b, c].forEach((q, j) => { v.setFloat32(o + 12 * j, q.x, true); v.setFloat32(o + 12 * j + 4, q.y, true); v.setFloat32(o + 12 * j + 8, q.z, true); }); o += 50;
      }
    }
    const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([v.buffer], { type: 'model/stl' })); l.download = nombre + '.stl'; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000);
  };
  $('#stl').onclick = () => bajaSTL(M, 'moto_electrica');
  $('#stlp').onclick = () => { const m = M.find((x) => x.userData.p.g + '|' + x.userData.p.n === sel); if (m) bajaSTL([m], m.userData.p.n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '_').toLowerCase()); };
  new ResizeObserver(mide).observe($('#vista')); mide(); mira('ini'); inicio();
} catch (e) { console.error(e); pon('No se ha podido cargar la moto', 'Recarga la página. Hace falta un navegador con 3D activado.'); }
