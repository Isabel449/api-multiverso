const jwt = require('jsonwebtoken');

// 1) Verifica que exista un token válido
function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  // Sin token -> 401 (aplicado de forma consistente)
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Acceso denegado: token no proporcionado' });
  }

  const token = authHeader.split(' ')[1];

  try {
    // Verifica firma y expiración con SECRET_KEY
    const payload = jwt.verify(token, process.env.SECRET_KEY);
    req.user = payload; // { sub, usuario, rol, iat, exp }
    next();
  } catch (err) {
    const mensaje = err.name === 'TokenExpiredError'
      ? 'Token expirado'
      : 'Token inválido o alterado';
    return res.status(401).json({ error: mensaje });
  }
}

// 2) Verifica que el rol del usuario esté permitido
function requerirRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        error: 'Prohibido: rol insuficiente',
        tuRol: req.user ? req.user.rol : null,
        rolesRequeridos: rolesPermitidos,
      });
    }
    next();
  };
}

module.exports = { verificarToken, requerirRol };