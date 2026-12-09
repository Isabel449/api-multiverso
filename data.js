const heroes = [
  { id: 1, nombre: 'Spider-Man',      universo: 'Tierra-616', poder: 78, icono: 'arana',  imagen: '/img/spiderman.jpg' },
  { id: 2, nombre: 'Thor',            universo: 'Asgard',     poder: 95, icono: 'rayo',   imagen: '/img/thor.jpg' },
  { id: 3, nombre: 'Black Widow',     universo: 'Tierra-616', poder: 65, icono: 'diana',  imagen: '/img/blackwidow.jpg' },
  { id: 4, nombre: 'Iron Man',        universo: 'Tierra-616', poder: 88, icono: 'robot',  imagen: '/img/ironman.jpg' },
  { id: 5, nombre: 'Doctor Strange',  universo: 'Tierra-616', poder: 92, icono: 'magia',  imagen: '/img/strange.jpg' },
  { id: 6, nombre: 'Capitán América', universo: 'Tierra-616', poder: 80, icono: 'escudo', imagen: '/img/capitan.jpg' },
];

const misiones = [
  { id: 1, titulo: 'Defender Nueva York',          riesgo: 70,  estado: 'pendiente', heroesAsignados: [], icono: 'ciudad',   imagen: '/img/mision1.jpg' },
  { id: 2, titulo: 'Recuperar el Tesseract',       riesgo: 90,  estado: 'pendiente', heroesAsignados: [], icono: 'cubo',     imagen: '/img/mision2.jpg' },
  { id: 3, titulo: 'Rescate en Asgard',            riesgo: 85,  estado: 'pendiente', heroesAsignados: [], icono: 'montana',  imagen: '/img/mision3.jpg' },
  { id: 4, titulo: 'Cerrar el portal dimensional', riesgo: 95,  estado: 'pendiente', heroesAsignados: [], icono: 'portal',   imagen: '/img/mision4.jpg' },
  { id: 5, titulo: 'Proteger Wakanda',             riesgo: 75,  estado: 'pendiente', heroesAsignados: [], icono: 'mundo',    imagen: '/img/mision5.jpg' },
  { id: 6, titulo: 'Detener a Thanos',             riesgo: 100, estado: 'pendiente', heroesAsignados: [], icono: 'calavera', imagen: '/img/mision6.jpg' },
];

const artefactos = [
  { id: 1, nombre: 'Martillo Mjolnir',        poder: 98,  riesgo: 40,  icono: 'martillo',  imagen: '/img/mjolnir.jpg' },
  { id: 2, nombre: 'Guantelete del Infinito', poder: 100, riesgo: 100, icono: 'gema',      imagen: '/img/guantelete.jpg' },
  { id: 3, nombre: 'Ojo de Agamotto',         poder: 90,  riesgo: 60,  icono: 'ojo',       imagen: '/img/agamotto.jpg' },
  { id: 4, nombre: 'Escudo de Vibranium',     poder: 75,  riesgo: 20,  icono: 'escudo',    imagen: '/img/escudo.jpg' },
  { id: 5, nombre: 'Tesseract',               poder: 96,  riesgo: 85,  icono: 'cubo',      imagen: '/img/tesseract.jpg' },
  { id: 6, nombre: 'Arco Reactor',            poder: 70,  riesgo: 30,  icono: 'engranaje', imagen: '/img/reactor.jpg' },
  { id: 7, nombre: 'Gema de la Mente',        poder: 94,  riesgo: 70,  icono: 'estrella',  imagen: '/img/gema.jpg' },
  { id: 8, nombre: 'Capa de Levitación',      poder: 68,  riesgo: 25,  icono: 'viento',    imagen: '/img/capa.jpg' },
];

module.exports = { heroes, misiones, artefactos };