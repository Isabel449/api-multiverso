let token = null, tokenUsado = null;
let heroes = [], misiones = [], artefactos = [];
let tab = 'heroes';
const seleccionados = new Set();

const $ = (id) => document.getElementById(id);

// ---------- Biblioteca de iconos (SVG propios, sin descargas) ----------
const ICONOS = {
  usuario:   '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/>',
  arana:     '<circle cx="12" cy="13" r="3"/><path d="M12 10V6M9.5 11.5L5 8M9.5 14.5L5 18M14.5 11.5L19 8M14.5 14.5L19 18M9 13H3M15 13h6"/>',
  rayo:      '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  diana:     '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  robot:     '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V5"/><circle cx="12" cy="4" r="1"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/>',
  magia:     '<path d="M4 20L14 10"/><path d="M14 10l2-6 2 6 6 2-6 2-2 6-2-6-6-2z" transform="translate(-4 -2) scale(.85)"/>',
  escudo:    '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  fuerza:    '<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
  pantera:   '<circle cx="7" cy="9" r="2"/><circle cx="17" cy="9" r="2"/><circle cx="10" cy="5" r="2"/><circle cx="14" cy="5" r="2"/><path d="M12 11c-4 0-6 4-5 7 1 2 3 1 5 1s4 1 5-1c1-3-1-7-5-7z"/>',
  corona:    '<path d="M3 18l2-11 5 5 2-7 2 7 5-5 2 11z"/>',
  espada:    '<path d="M14 3h7v7L10 21l-3-3z"/><path d="M5 19l-2 2M8 16l3 3"/>',
  ciudad:    '<rect x="4" y="3" width="10" height="18"/><rect x="14" y="9" width="6" height="12"/><path d="M8 7h2M8 11h2M8 15h2"/>',
  cubo:      '<path d="M21 8l-9-5-9 5v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  montana:   '<path d="M3 20l6-11 4 6 3-4 5 9z"/>',
  portal:    '<circle cx="12" cy="12" r="9"/><path d="M12 7a5 5 0 1 0 5 5"/><circle cx="12" cy="12" r="1.5"/>',
  mundo:     '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  calavera:  '<path d="M12 3a8 8 0 0 0-8 8c0 3 1.5 4.5 3 5.5V20h10v-3.5c1.5-1 3-2.5 3-5.5a8 8 0 0 0-8-8z"/><circle cx="9" cy="11" r="1.5"/><circle cx="15" cy="11" r="1.5"/>',
  martillo:  '<rect x="3" y="3" width="12" height="6" rx="1"/><path d="M9 9v12"/>',
  gema:      '<polygon points="6 3 18 3 22 9 12 21 2 9"/><path d="M2 9h20M12 21L8 9l4-6 4 6z"/>',
  ojo:       '<path d="M2 12s4-8 10-8 10 8 10 8-4 8-10 8S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  engranaje: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
  estrella:  '<polygon points="12 2 15 9 22 9.5 16.5 14 18.5 21 12 17 5.5 21 7.5 14 2 9.5 9 9"/>',
  viento:    '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
  cohete:    '<path d="M5 15c-1 1-2 4-2 6 2 0 5-1 6-2M12 15l-3-3a22 22 0 0 1 11-9c0 5-3 9-8 12z"/><circle cx="15" cy="9" r="1"/>',
  llave:     '<circle cx="8" cy="15" r="4"/><path d="M11 12l9-9M16 7l3 3"/>',
};

function svg(nombre) {
  const paths = ICONOS[nombre] || ICONOS.estrella;
  return `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
}
function iconoEl(nombre) {
  const s = document.createElement('span');
  s.className = 'ico-wrap';
  s.innerHTML = svg(nombre); // el contenido sale de ICONOS (código propio), no del usuario
  return s;
}
function pintarIconosFijos() {
  document.querySelectorAll('[data-ico]').forEach((e) => { e.innerHTML = svg(e.dataset.ico); });
}

// ---------- Utilidades ----------
function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}
function msg(t, tipo = '') { const m = $('msg'); m.textContent = t; m.className = tipo; }

// Todas las peticiones pasan por aquí: adjunta el JWT en la cabecera Authorization
async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
  if (tokenUsado) headers['Authorization'] = 'Bearer ' + tokenUsado;
  const res = await fetch(path, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

function mostrarLogin() { $('login').classList.remove('oculto'); $('app').classList.add('oculto'); }

async function iniciar() {
  pintarIconosFijos();

  // Captura el token que llega en la URL tras el login con GitHub
  if (location.hash.startsWith('#token=')) {
    localStorage.setItem('token', location.hash.slice(7));
    history.replaceState(null, '', '/');
  }
  token = localStorage.getItem('token');
  tokenUsado = token;
  if (!token) return mostrarLogin();

  // Carga el estado del usuario; si el token caducó o es inválido, lo borra
  const { status, data } = await api('/api/me');
  if (status === 401) {
    localStorage.removeItem('token');
    token = tokenUsado = null;
    return mostrarLogin();
  }
  $('usuario').textContent = data.usuario;
  $('rol').textContent = data.rol;
  $('rol').classList.add(data.rol);
  $('tokenBox').value = token;
  $('login').classList.add('oculto');
  $('app').classList.remove('oculto');
  await cargarDatos();
}

async function cargarDatos() {
  heroes = (await api('/api/heroes')).data;
  misiones = (await api('/api/misiones')).data;
  artefactos = (await api('/api/artefactos')).data;
  const actual = $('mision').value;
  $('mision').innerHTML = '';
  misiones.forEach((m) => {
    const o = el('option', '', `${m.titulo} (riesgo ${m.riesgo})`);
    o.value = m.id;
    $('mision').appendChild(o);
  });
  if (actual) $('mision').value = actual;
  render();
}

// ---------- Componentes visuales ----------
function barra(tipo, valor) {
  const b = el('div', 'bar ' + tipo);
  const i = document.createElement('i');
  i.style.width = Math.min(valor, 100) + '%';
  b.appendChild(i);
  return b;
}
function stat(label, valor, tipo) {
  const wrap = document.createElement('div');
  const s = el('div', 'stat');
  s.append(el('span', '', label), el('b', '', String(valor)));
  wrap.append(s, barra(tipo, valor));
  return wrap;
}

// Muestra la imagen si existe; si falla o no hay, usa el icono
function avatar(icono, imagen) {
  const a = el('div', 'avatar');
  if (imagen) {
    const img = document.createElement('img');
    img.src = imagen;
    img.alt = '';
    img.onerror = () => { img.remove(); a.appendChild(iconoEl(icono)); };
    a.appendChild(img);
  } else {
    a.appendChild(iconoEl(icono));
  }
  return a;
}

function render() {
  const g = $('grid');
  g.innerHTML = '';

  if (tab === 'heroes') {
    heroes.forEach((h) => {
      const sel = seleccionados.has(h.id);
      const c = el('div', 'card' + (sel ? ' sel' : ''));
      const btn = el('button', sel ? 'sec' : '', sel ? 'Quitar' : 'Seleccionar');
      btn.onclick = () => { sel ? seleccionados.delete(h.id) : seleccionados.add(h.id); render(); };
      c.append(avatar(h.icono || 'usuario', h.imagen), el('h3', '', h.nombre), el('div', 'sub', h.universo),
               stat('Poder', h.poder, 'poder'), btn);
      g.appendChild(c);
    });
  }

  if (tab === 'misiones') {
    misiones.forEach((m) => {
      const c = el('div', 'card');
      const btn = el('button', 'sec', 'Elegir para despliegue');
      btn.onclick = () => { $('mision').value = m.id; msg('Misión seleccionada: ' + m.titulo, 'ok'); };
      c.append(avatar(m.icono || 'diana', m.imagen), el('h3', '', m.titulo), el('div', 'sub', 'Estado: ' + m.estado),
               stat('Riesgo', m.riesgo, 'riesgo'),
               el('div', 'estado', 'Héroes asignados: ' + m.heroesAsignados.length), btn);
      g.appendChild(c);
    });
  }

  if (tab === 'artefactos') {
    artefactos.forEach((a) => {
      const c = el('div', 'card');
      c.append(avatar(a.icono || 'gema', a.imagen), el('h3', '', a.nombre), el('div', 'sub', 'Artefacto #' + a.id),
               stat('Poder', a.poder, 'poder'), stat('Riesgo', a.riesgo, 'riesgo'));
      g.appendChild(c);
    });
  }

  // Panel flotante
  const elegidos = heroes.filter((h) => seleccionados.has(h.id));
  $('contador').textContent = elegidos.length;
  $('acumulado').textContent = elegidos.reduce((s, h) => s + h.poder, 0);
  const chips = $('chips');
  chips.innerHTML = '';
  if (!elegidos.length) chips.appendChild(el('span', 'vacio', 'Ningún héroe seleccionado (ve a la pestaña Héroes)'));
  elegidos.forEach((h) => {
    const chip = el('span', 'chip');
    chip.append(iconoEl(h.icono || 'usuario'), document.createTextNode(' ' + h.nombre));
    chips.appendChild(chip);
  });
}

document.querySelectorAll('.tab').forEach((b) => {
  b.onclick = () => {
    tab = b.dataset.tab;
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('activa', x === b));
    render();
  };
});

// ---------- Confirmar despliegue (endpoint protegido: solo director) ----------
async function confirmar() {
  if (!seleccionados.size) return msg('Selecciona al menos un héroe', 'err');
  const id = $('mision').value;
  const { status, data } = await api(`/api/misiones/${id}/asignar`, {
    method: 'PATCH',
    body: JSON.stringify({ heroeIds: [...seleccionados] }),
  });
  const texto = `HTTP ${status}: ` + (data.mensaje || data.error);
  msg(texto, status === 200 ? 'ok' : 'err');
  if (status === 200) { seleccionados.clear(); await cargarDatos(); }
}

// ---------- Modo diagnóstico ----------
function alterarToken() {
  tokenUsado = token.slice(0, -3) + 'abc';
  $('tokenBox').value = tokenUsado;
  msg('Token alterado. Pulsa "Probar /api/me".', 'err');
}
function restaurarToken() { tokenUsado = token; $('tokenBox').value = token; msg('Token restaurado', 'ok'); }
async function probarToken() {
  const { status, data } = await api('/api/me');
  msg(`HTTP ${status}: ` + JSON.stringify(data), status === 200 ? 'ok' : 'err');
}
function cerrarSesion() { localStorage.removeItem('token'); location.reload(); }

iniciar();