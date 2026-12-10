const fs = require('fs');

const casos = [
  ['GET heroes (público) -> 200', 'GET', '/api/heroes', null, null, 200],
  ['GET heroe 1 -> 200', 'GET', '/api/heroes/1', null, null, 200],
  ['GET heroe inexistente -> 404', 'GET', '/api/heroes/9999', null, null, 404],
  ['GET me sin token -> 401', 'GET', '/api/me', null, null, 401],
  ['GET me token falso -> 401', 'GET', '/api/me', null, 'token_falso', 401],
  ['GET me director -> 200', 'GET', '/api/me', null, '{{tokenDirector}}', 200],
  ['POST heroe recluta -> 403', 'POST', '/api/heroes', {}, '{{tokenRecluta}}', 403],
  ['PATCH asignar comandante -> 403', 'PATCH', '/api/misiones/1/asignar', {}, '{{tokenComandante}}', 403],
  ['POST heroe director body vacio -> 400', 'POST', '/api/heroes', {}, '{{tokenDirector}}', 400],
  ['PATCH asignar director body vacio -> 400', 'PATCH', '/api/misiones/1/asignar', {}, '{{tokenDirector}}', 400],
];

const item = casos.map(([name, method, path, body, token, code]) => {
  const header = [];
  if (token) header.push({ key: 'Authorization', value: 'Bearer ' + token });
  if (body) header.push({ key: 'Content-Type', value: 'application/json' });
  const request = { method, header, url: '{{baseUrl}}' + path };
  if (body) request.body = { mode: 'raw', raw: JSON.stringify(body) };
  return {
    name,
    event: [{ listen: 'test', script: { type: 'text/javascript',
      exec: ['pm.test("Status ' + code + '", () => pm.response.to.have.status(' + code + '));'] } }],
    request,
  };
});

const coleccion = {
  info: { name: 'Multiverso API', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  item,
};
fs.writeFileSync('tests/multiverso.postman_collection.json', JSON.stringify(coleccion, null, 2));
console.log('Colección creada con', item.length, 'casos');
