const jwt = require('jsonwebtoken');
const mk = (rol, usuario, sub) =>
  jwt.sign({ sub, usuario, rol }, process.env.SECRET_KEY, { expiresIn: '2h' });
console.log(JSON.stringify({
  director: mk('director', 'test-director', 1),
  comandante: mk('comandante', 'test-comandante', 2),
  recluta: mk('recluta', 'test-recluta', 3)
}));
