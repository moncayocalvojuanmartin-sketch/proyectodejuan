/* ==========================================================================
   tablero.js — Definición del recorrido de la expedición.
   Solo datos y consultas: no toca el DOM ni el estado de la partida.
   ========================================================================== */

var Tablero = (function () {
  'use strict';

  var INICIO = 0;
  var META = 41;
  var COLUMNAS = 7;

  var TIPO = {
    INICIO: 'inicio',
    DESAFIO: 'desafio',
    TESORO: 'tesoro',
    EVENTO: 'evento',
    CORRIENTE: 'corriente',
    DESCANSO: 'descanso',
    META: 'meta'
  };

  var ZONAS = [
    { id: 1, nombre: 'Pulpo Reef', tema: 'Arrecifes de coral', color: '#c9508f', desde: 1, hasta: 8 },
    { id: 2, nombre: 'Golden Kelp Forests', tema: 'Bosques de algas', color: '#d19226', desde: 9, hasta: 16 },
    { id: 3, nombre: 'Pei-Pei Atoll', tema: 'Biodiversidad marina', color: '#e2673c', desde: 17, hasta: 24 },
    { id: 4, nombre: 'Turtle Shallows', tema: 'Especies en peligro', color: '#369b76', desde: 25, hasta: 32 },
    { id: 5, nombre: 'Sunken Atlantis', tema: 'Contaminación y conservación', color: '#4a7fd4', desde: 33, hasta: 40 }
  ];

  /* Patrón de cada zona: 8 casillas con 4 Desafío, 1 Tesoro, 1 Evento,
     1 Corriente y 1 Descanso. El orden cambia por zona para que el
     recorrido no se sienta repetitivo. La corriente lleva su valor. */
  var PATRONES = [
    ['desafio', 'desafio', 'corriente:+2', 'desafio', 'tesoro', 'desafio', 'evento', 'descanso'],
    ['desafio', 'tesoro', 'desafio', 'desafio', 'corriente:-2', 'evento', 'desafio', 'descanso'],
    ['desafio', 'desafio', 'evento', 'corriente:+3', 'desafio', 'tesoro', 'desafio', 'descanso'],
    ['tesoro', 'desafio', 'desafio', 'evento', 'desafio', 'corriente:-3', 'desafio', 'descanso'],
    ['desafio', 'evento', 'desafio', 'tesoro', 'desafio', 'corriente:+2', 'desafio', 'descanso']
  ];

  var ETIQUETAS = {
    inicio: 'Punto de Partida',
    desafio: 'Desafío Marino',
    tesoro: 'Carta de Tesoro',
    evento: 'Carta de Evento',
    corriente: 'Corriente',
    descanso: 'Descanso',
    meta: 'Meta · El Arrecife'
  };

  var ICONOS = {
    inicio: '⛵',
    desafio: '❓',
    tesoro: '💎',
    evento: '🌀',
    descanso: '🫧',
    meta: '🏝️'
  };

  /* --- Construcción de las 42 casillas -------------------------------- */

  function construir() {
    var casillas = [];
    casillas.push({ pos: INICIO, tipo: TIPO.INICIO, zona: null, valor: 0 });

    for (var z = 0; z < ZONAS.length; z++) {
      var zona = ZONAS[z];
      var patron = PATRONES[z];
      for (var i = 0; i < patron.length; i++) {
        var partes = patron[i].split(':');
        casillas.push({
          pos: zona.desde + i,
          tipo: partes[0],
          zona: zona.id,
          valor: partes.length > 1 ? parseInt(partes[1], 10) : 0
        });
      }
    }

    casillas.push({ pos: META, tipo: TIPO.META, zona: 5, valor: 0 });
    return casillas;
  }

  var CASILLAS = construir();

  /* --- Consultas ------------------------------------------------------ */

  function casilla(pos) {
    return CASILLAS[limitar(pos)];
  }

  function zonaDe(pos) {
    var c = casilla(pos);
    if (c.zona === null) return null;
    return ZONAS[c.zona - 1];
  }

  /* Mantiene una posición dentro del tablero: nunca antes de la salida
     ni más allá de la meta (no exigimos tirada exacta para llegar). */
  function limitar(pos) {
    if (pos < INICIO) return INICIO;
    if (pos > META) return META;
    return pos;
  }

  /* Coordenadas en serpentina: las filas alternan de dirección, igual que
     el camino serpenteante del tablero original. */
  function coordenadas(pos) {
    var fila = Math.floor(pos / COLUMNAS);
    var resto = pos % COLUMNAS;
    var columna = (fila % 2 === 0) ? resto : (COLUMNAS - 1 - resto);
    return { fila: fila, columna: columna };
  }

  function etiqueta(tipo) {
    return ETIQUETAS[tipo] || tipo;
  }

  function icono(casillaObj) {
    if (casillaObj.tipo === TIPO.CORRIENTE) {
      return casillaObj.valor > 0 ? '🌊' : '🪸';
    }
    return ICONOS[casillaObj.tipo] || '•';
  }

  return {
    INICIO: INICIO,
    META: META,
    COLUMNAS: COLUMNAS,
    TIPO: TIPO,
    ZONAS: ZONAS,
    casillas: CASILLAS,
    casilla: casilla,
    zonaDe: zonaDe,
    limitar: limitar,
    coordenadas: coordenadas,
    etiqueta: etiqueta,
    icono: icono
  };
})();
