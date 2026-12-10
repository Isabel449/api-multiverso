require('dotenv').config();
const express = require('express');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { heroes, misiones, artefactos } = require('./data');
const { verificarToken, requerirRol } = require('./middleware/auth');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const PORT = process.env.PORT || 3000;

// ---------- Utilidades ----------
const listaEnv = (v) => (v || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

function asignarRol(usuarioGithub) {
  const u = usuarioGithub.toLowerCase();
  if (listaEnv(process.env.DIRECTOR_USERS).includes(u)) return 'director';
  if (listaEnv(process.env.COMANDANTE_USERS).includes(u)) return 'comandante';
  return 'agente';
}

const siguienteId = (arr) => (arr.length ? Math.max(...arr.map((x) => x.id)) + 1 : 1);

// =====================================================
//  AUTENTICACIÓN CON GITHUB
// =====================================================
const estadosPendientes = new Set(); // protección CSRF

app.get('/auth/github', (req, res) => {
  const state = crypto.randomBytes(16).toString('hex');
  estadosPendientes.add(state);

  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL,
    scope: 'read:user',
    state,
  });
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

app.get('/auth/github/callback', async (req, res) => {
  const { code, state } = req.query;

  if (!code || !estadosPendientes.has(state)) {
    return res.status(400).json({ error: 'Código o state inválido' });
  }
  estadosPendientes.delete(state);

  try {
    const tokenResp = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_CALLBACK_URL,
      }),
    });
    const tokenData = await tokenResp.json();

    if (!tokenData.access_token) {
      return res.status(401).json({ error: 'GitHub no validó la identidad', detalle: tokenData });
    }

    const userResp = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'User-Agent': 'api-multiverso',
        Accept: 'application/vnd.github+json',
      },
    });
    const perfil = await userResp.json();

    const rol = asignarRol(perfil.login);
    const token = jwt.sign(
      { sub: perfil.id, usuario: perfil.login, rol },
      process.env.SECRET_KEY,
      { expiresIn: process.env.TOKEN_EXPIRES_IN || '1h' }
    );

    res.redirect(`/#token=${token}`);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error en el flujo de autenticación' });
  }
});

app.get('/api/me', verificarToken, (req, res) => {
  res.json({ usuario: req.user.usuario, rol: req.user.rol, expira: req.user.exp });
});

// =====================================================
//  HÉROES
// =====================================================
function validarHeroe(body) {
  const { nombre, universo, poder } = body;
  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) return 'nombre es obligatorio (texto)';
  if (universo !== undefined && typeof universo !== 'string') return 'universo debe ser texto';
  if (typeof poder !== 'number' || poder < 1 || poder > 100) return 'poder debe ser un número entre 1 y 100';
  return null;
}

app.get('/api/heroes', (req, res) => res.json(heroes));

app.get('/api/heroes/:id', (req, res) => {
  const heroe = heroes.find((h) => h.id === Number(req.params.id));
  if (!heroe) return res.status(404).json({ error: 'Héroe no encontrado' });
  res.json(heroe);
});

app.post('/api/heroes', verificarToken, requerirRol('comandante', 'director'), (req, res) => {
  const error = validarHeroe(req.body);
  if (error) return res.status(400).json({ error });
  const nuevo = {
    id: siguienteId(heroes),
    nombre: req.body.nombre.trim(),
    universo: req.body.universo || 'Desconocido',
    poder: req.body.poder,
    icono: req.body.icono || 'usuario',
    imagen: req.body.imagen || '',
  };
  heroes.push(nuevo);
  res.status(201).json(nuevo);
});

app.put('/api/heroes/:id', verificarToken, requerirRol('comandante', 'director'), (req, res) => {
  const heroe = heroes.find((h) => h.id === Number(req.params.id));
  if (!heroe) return res.status(404).json({ error: 'Héroe no encontrado' });
  const error = validarHeroe(req.body);
  if (error) return res.status(400).json({ error });
  heroe.nombre = req.body.nombre.trim();
  heroe.universo = req.body.universo || heroe.universo;
  heroe.poder = req.body.poder;
  if (req.body.icono) heroe.icono = req.body.icono;
  if (req.body.imagen !== undefined) heroe.imagen = req.body.imagen;
  res.json(heroe);
});

// =====================================================
//  MISIONES
// =====================================================
app.get('/api/misiones', (req, res) => res.json(misiones));

app.get('/api/misiones/:id', (req, res) => {
  const m = misiones.find((x) => x.id === Number(req.params.id));
  if (!m) return res.status(404).json({ error: 'Misión no encontrada' });
  res.json(m);
});

app.post('/api/misiones', verificarToken, requerirRol('comandante', 'director'), (req, res) => {
  const { titulo, riesgo } = req.body;
  if (!titulo || typeof titulo !== 'string' || !titulo.trim()) {
    return res.status(400).json({ error: 'titulo es obligatorio' });
  }
  if (typeof riesgo !== 'number' || riesgo < 1 || riesgo > 100) {
    return res.status(400).json({ error: 'riesgo debe ser un número entre 1 y 100' });
  }
  const nueva = {
    id: siguienteId(misiones),
    titulo: titulo.trim(),
    riesgo,
    estado: 'pendiente',
    heroesAsignados: [],
    icono: req.body.icono || 'diana',
    imagen: req.body.imagen || '',
  };
  misiones.push(nueva);
  res.status(201).json(nueva);
});

// Acción exclusiva del DIRECTOR: asignar héroes a una misión
app.patch('/api/misiones/:id/asignar', verificarToken, requerirRol('director'), (req, res) => {
  const mision = misiones.find((m) => m.id === Number(req.params.id));
  if (!mision) return res.status(404).json({ error: 'Misión no encontrada' });

  const { heroeIds } = req.body;
  if (!Array.isArray(heroeIds) || heroeIds.length === 0) {
    return res.status(400).json({ error: 'heroeIds debe ser un arreglo con al menos un id' });
  }
  const inexistentes = heroeIds.filter((id) => !heroes.some((h) => h.id === id));
  if (inexistentes.length) {
    return res.status(404).json({ error: 'Héroes inexistentes', ids: inexistentes });
  }

  mision.heroesAsignados = [...new Set([...mision.heroesAsignados, ...heroeIds])];
  mision.estado = 'en curso';
  res.json({ mensaje: 'Despliegue confirmado', mision });
});

// =====================================================
//  ARTEFACTOS
// =====================================================
app.get('/api/artefactos', (req, res) => res.json(artefactos));

app.get('/api/artefactos/:id', (req, res) => {
  const a = artefactos.find((x) => x.id === Number(req.params.id));
  if (!a) return res.status(404).json({ error: 'Artefacto no encontrado' });
  res.json(a);
});

app.post('/api/artefactos', verificarToken, requerirRol('comandante', 'director'), (req, res) => {
  const { nombre, poder, riesgo } = req.body;
  if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
    return res.status(400).json({ error: 'nombre es obligatorio' });
  }
  if (typeof poder !== 'number' || poder < 1 || poder > 100) {
    return res.status(400).json({ error: 'poder debe ser un número entre 1 y 100' });
  }
  if (typeof riesgo !== 'number' || riesgo < 1 || riesgo > 100) {
    return res.status(400).json({ error: 'riesgo debe ser un número entre 1 y 100' });
  }
  const nuevo = {
    id: siguienteId(artefactos),
    nombre: nombre.trim(),
    poder,
    riesgo,
    icono: req.body.icono || 'gema',
    imagen: req.body.imagen || '',
  };
  artefactos.push(nuevo);
  res.status(201).json(nuevo);
});

// =====================================================
//  HEALTH CHECK (v1.1) <-- LÍNEA NUEVA
// =====================================================
app.get('/health', (req, res) => res.json({ status: 'ok', version: '1.1' }));

app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));