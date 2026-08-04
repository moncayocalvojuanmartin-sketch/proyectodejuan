/* ==========================================================================
   almacenamiento.js — Única puerta de acceso al localStorage.

   Todo va envuelto en try/catch: en modo incógnito, con cookies bloqueadas
   o si la cuota está llena, el navegador lanza excepción. En ese caso el
   juego debe seguir funcionando, solo que sin guardar.
   ========================================================================== */

var Almacenamiento = (function () {
  'use strict';

  var PREFIJO = 'aventura_profundidades:';
  var VERSION = 1;
  var MAX_HISTORIAL = 20;

  var CLAVES = {
    partida: PREFIJO + 'partida',
    historial: PREFIJO + 'historial',
    ranking: PREFIJO + 'ranking',
    prefs: PREFIJO + 'prefs'
  };

  /* --- Acceso de bajo nivel ------------------------------------------- */

  var disponible = (function () {
    try {
      var prueba = PREFIJO + 'prueba';
      window.localStorage.setItem(prueba, '1');
      window.localStorage.removeItem(prueba);
      return true;
    } catch (e) {
      return false;
    }
  })();

  function leer(clave, porDefecto) {
    if (!disponible) return porDefecto;
    try {
      var crudo = window.localStorage.getItem(clave);
      if (crudo === null) return porDefecto;
      var dato = JSON.parse(crudo);
      /* Un guardado de otra versión se descarta en vez de romper el juego. */
      if (dato && dato.version !== undefined && dato.version !== VERSION) {
        window.localStorage.removeItem(clave);
        return porDefecto;
      }
      return dato;
    } catch (e) {
      return porDefecto;
    }
  }

  function escribir(clave, valor) {
    if (!disponible) return false;
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
      return true;
    } catch (e) {
      return false;
    }
  }

  function borrar(clave) {
    if (!disponible) return;
    try {
      window.localStorage.removeItem(clave);
    } catch (e) { /* nada que hacer */ }
  }

  /* --- Partida en curso ----------------------------------------------- */

  function guardarPartida(estado) {
    var copia = JSON.parse(JSON.stringify(estado));
    copia.version = VERSION;
    copia.guardadoEn = new Date().toISOString();
    return escribir(CLAVES.partida, copia);
  }

  function cargarPartida() {
    return leer(CLAVES.partida, null);
  }

  function borrarPartida() {
    borrar(CLAVES.partida);
  }

  function hayPartida() {
    var p = cargarPartida();
    return !!(p && p.jugadores && !p.terminada);
  }

  /* --- Historial de partidas ------------------------------------------ */

  function leerHistorial() {
    var dato = leer(CLAVES.historial, null);
    return (dato && dato.partidas) ? dato.partidas : [];
  }

  function agregarAlHistorial(resumen) {
    var partidas = leerHistorial();
    partidas.unshift(resumen);
    if (partidas.length > MAX_HISTORIAL) {
      partidas = partidas.slice(0, MAX_HISTORIAL);
    }
    return escribir(CLAVES.historial, { version: VERSION, partidas: partidas });
  }

  function borrarHistorial() {
    borrar(CLAVES.historial);
  }

  /* --- Ranking acumulado ---------------------------------------------- */

  function leerRanking() {
    var dato = leer(CLAVES.ranking, null);
    return (dato && dato.jugadores) ? dato.jugadores : {};
  }

  /* Acumula por nombre de jugador (sin distinguir mayúsculas ni espacios). */
  function actualizarRanking(jugadores, idGanador) {
    var ranking = leerRanking();

    for (var i = 0; i < jugadores.length; i++) {
      var j = jugadores[i];
      var clave = j.nombre.trim().toLowerCase();
      if (!clave) continue;

      if (!ranking[clave]) {
        ranking[clave] = {
          nombre: j.nombre.trim(),
          partidas: 0, victorias: 0, conchas: 0, aciertos: 0, fallos: 0
        };
      }
      var r = ranking[clave];
      r.nombre = j.nombre.trim();
      r.partidas += 1;
      r.conchas += j.conchas;
      r.aciertos += j.aciertos;
      r.fallos += j.fallos;
      if (j.id === idGanador) r.victorias += 1;
    }

    escribir(CLAVES.ranking, { version: VERSION, jugadores: ranking });
    return ranking;
  }

  function borrarRanking() {
    borrar(CLAVES.ranking);
  }

  /* --- Preferencias ---------------------------------------------------- */

  var PREFS_POR_DEFECTO = { version: VERSION, sonido: true, ultimosJugadores: [] };

  function leerPrefs() {
    var p = leer(CLAVES.prefs, null);
    if (!p) return JSON.parse(JSON.stringify(PREFS_POR_DEFECTO));
    if (p.sonido === undefined) p.sonido = true;
    if (!p.ultimosJugadores) p.ultimosJugadores = [];
    return p;
  }

  function guardarPrefs(prefs) {
    var copia = JSON.parse(JSON.stringify(prefs));
    copia.version = VERSION;
    return escribir(CLAVES.prefs, copia);
  }

  /* --- Utilidades ------------------------------------------------------ */

  function borrarTodo() {
    borrarPartida();
    borrarHistorial();
    borrarRanking();
    borrar(CLAVES.prefs);
  }

  return {
    disponible: disponible,
    guardarPartida: guardarPartida,
    cargarPartida: cargarPartida,
    borrarPartida: borrarPartida,
    hayPartida: hayPartida,
    leerHistorial: leerHistorial,
    agregarAlHistorial: agregarAlHistorial,
    borrarHistorial: borrarHistorial,
    leerRanking: leerRanking,
    actualizarRanking: actualizarRanking,
    borrarRanking: borrarRanking,
    leerPrefs: leerPrefs,
    guardarPrefs: guardarPrefs,
    borrarTodo: borrarTodo
  };
})();
