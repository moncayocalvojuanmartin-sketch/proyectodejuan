/* ==========================================================================
   motor.js — Reglas y estado de la partida.

   Este módulo NO toca el DOM: recibe acciones, actualiza el estado y devuelve
   descripciones de lo ocurrido. La interfaz decide cómo mostrarlas.

   Secuencia de un turno:
     tirarDado()  ->  accionPendiente()  ->  responder() | aplicarEfecto()
                                         ->  finalizarTurno()

   REGLA IMPORTANTE: el movimiento provocado por una carta NO vuelve a activar
   la casilla de destino. Evita cadenas infinitas (evento -> evento -> ...).
   ========================================================================== */

var Motor = (function () {
  'use strict';

  var MAX_REGISTRO = 60;
  var estado = null;

  /* --- Utilidades ------------------------------------------------------ */

  function dado() {
    return Math.floor(Math.random() * 6) + 1;
  }

  function barajar(lista) {
    var copia = lista.slice();
    for (var i = copia.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copia[i]; copia[i] = copia[j]; copia[j] = tmp;
    }
    return copia;
  }

  function anotar(texto) {
    estado.registro.unshift({ texto: texto, turno: estado.numeroTurno });
    if (estado.registro.length > MAX_REGISTRO) estado.registro.pop();
  }

  function jugadorPorId(id) {
    for (var i = 0; i < estado.jugadores.length; i++) {
      if (estado.jugadores[i].id === id) return estado.jugadores[i];
    }
    return null;
  }

  /* --- Creación de la partida ------------------------------------------ */

  function nuevaPartida(configJugadores) {
    var jugadores = [];
    for (var i = 0; i < configJugadores.length; i++) {
      jugadores.push({
        id: i,
        nombre: configJugadores[i].nombre,
        ficha: configJugadores[i].ficha,
        pos: Tablero.INICIO,
        conchas: 0,
        aciertos: 0,
        fallos: 0,
        enMeta: false,
        ordenLlegada: 0,
        pierdeTurno: false,
        bonusPendiente: 0,
        bonusActivo: 0,
        dadoElegidoPendiente: false,
        dadoElegido: false
      });
    }

    estado = {
      jugadores: jugadores,
      orden: jugadores.map(function (j) { return j.id; }),
      indiceTurno: 0,
      direccion: 1,
      numeroTurno: 1,
      usadas: { 1: [], 2: [], 3: [], 4: [], 5: [] },
      llegadas: 0,
      terminada: false,
      fase: 'esperando-tirada',
      pendiente: null,
      reTiradaDisponible: true,
      registro: []
    };

    anotar('Comienza la expedición desde el Punto de Partida.');
    prepararTurno();
    return estado;
  }

  function restaurar(guardado) {
    estado = guardado;
    return estado;
  }

  /* --- Turnos ---------------------------------------------------------- */

  function jugadorActual() {
    if (!estado) return null;
    return jugadorPorId(estado.orden[estado.indiceTurno]);
  }

  /* Activa las bonificaciones que quedaron pendientes del turno anterior. */
  function prepararTurno() {
    var j = jugadorActual();
    if (!j) return;

    if (j.bonusPendiente > 0) {
      j.bonusActivo = j.bonusPendiente;
      j.bonusPendiente = 0;
    }
    if (j.dadoElegidoPendiente) {
      j.dadoElegido = true;
      j.dadoElegidoPendiente = false;
    }
    estado.reTiradaDisponible = true;
    estado.fase = 'esperando-tirada';
  }

  function avanzarIndice() {
    var n = estado.orden.length;
    estado.indiceTurno = ((estado.indiceTurno + estado.direccion) % n + n) % n;
  }

  /* --- Movimiento ------------------------------------------------------- */

  /* Mueve al jugador y detecta la llegada a la meta. Devuelve el tramo
     recorrido para que la interfaz lo anime. */
  function mover(j, casillas) {
    var desde = j.pos;
    var hasta = Tablero.limitar(j.pos + casillas);
    j.pos = hasta;

    var llego = false;
    if (hasta === Tablero.META && !j.enMeta) {
      j.enMeta = true;
      estado.llegadas += 1;
      j.ordenLlegada = estado.llegadas;
      llego = true;
      anotar(j.nombre + ' alcanza el arrecife (llegada n.º ' + j.ordenLlegada + ').');
    }
    return { desde: desde, hasta: hasta, llego: llego };
  }

  function tirarDado(valorElegido) {
    if (!estado || estado.terminada) return null;
    var j = jugadorActual();
    if (!j) return null;

    var valor;
    var fueElegido = false;
    if (j.dadoElegido && valorElegido >= 1 && valorElegido <= 6) {
      valor = valorElegido;
      fueElegido = true;
      j.dadoElegido = false;
    } else {
      valor = dado();
      j.dadoElegido = false;
    }

    var tramo = mover(j, valor);
    anotar(j.nombre + (fueElegido ? ' elige un ' : ' saca un ') + valor +
           ' y avanza a la casilla ' + tramo.hasta + '.');

    estado.fase = 'resolviendo';
    estado.pendiente = construirAccion(j, tramo.llego);

    return {
      dado: valor,
      elegido: fueElegido,
      desde: tramo.desde,
      hasta: tramo.hasta,
      llego: tramo.llego
    };
  }

  /* --- Resolución de la casilla ----------------------------------------- */

  function construirAccion(j, llegoAMeta) {
    if (llegoAMeta || j.pos === Tablero.META) {
      return { tipo: 'meta', ordenLlegada: j.ordenLlegada };
    }

    var casilla = Tablero.casilla(j.pos);

    switch (casilla.tipo) {
      case Tablero.TIPO.DESAFIO:
        return construirPregunta(casilla.zona);

      case Tablero.TIPO.TESORO:
        var tesoro = Cartas.tesoros[Math.floor(Math.random() * Cartas.tesoros.length)];
        return { tipo: 'tesoro', carta: tesoro };

      case Tablero.TIPO.EVENTO:
        var evento = Cartas.eventos[Math.floor(Math.random() * Cartas.eventos.length)];
        var tirada = dado();
        return {
          tipo: 'evento',
          carta: evento,
          tirada: tirada,
          resultado: Cartas.resultadoPara(evento, tirada)
        };

      case Tablero.TIPO.CORRIENTE:
        return { tipo: 'corriente', valor: casilla.valor };

      case Tablero.TIPO.INICIO:
      case Tablero.TIPO.DESCANSO:
      default:
        return { tipo: 'descanso' };
    }
  }

  /* Elige una pregunta de la zona sin repetir. Si se agotan, se reinicia
     la bolsa de esa zona. Las opciones se barajan en cada aparición. */
  function construirPregunta(zona) {
    var disponibles = [];
    var todas = Preguntas.porZona(zona);
    var usadas = estado.usadas[zona] || [];

    for (var i = 0; i < todas.length; i++) {
      if (usadas.indexOf(todas[i]) === -1) disponibles.push(todas[i]);
    }
    if (disponibles.length === 0) {
      estado.usadas[zona] = [];
      disponibles = todas;
    }

    var indice = disponibles[Math.floor(Math.random() * disponibles.length)];
    estado.usadas[zona].push(indice);

    var pregunta = Preguntas.obtener(indice);
    var mezcla = barajar(pregunta.opciones.map(function (texto, i) {
      return { texto: texto, original: i };
    }));

    var correctaMezclada = 0;
    for (var k = 0; k < mezcla.length; k++) {
      if (mezcla[k].original === pregunta.correcta) correctaMezclada = k;
    }

    return {
      tipo: 'pregunta',
      indice: indice,
      zona: zona,
      dificultad: pregunta.dificultad,
      enunciado: pregunta.enunciado,
      opciones: mezcla.map(function (o) { return o.texto; }),
      correcta: correctaMezclada,
      explicacion: pregunta.explicacion,
      conchas: Preguntas.conchasDe(pregunta)
    };
  }

  function accionPendiente() {
    return estado ? estado.pendiente : null;
  }

  /* --- Conchas ---------------------------------------------------------- */

  function otorgarConchas(j, cantidad) {
    var total = cantidad;
    var bonificado = false;
    if (j.bonusActivo > 0 && cantidad > 0) {
      total = Math.ceil(cantidad * (1 + j.bonusActivo));
      bonificado = true;
    }
    j.conchas += total;
    return { total: total, bonificado: bonificado };
  }

  /* --- Respuesta a un Desafío Marino ------------------------------------ */

  function responder(indiceOpcion) {
    var accion = estado.pendiente;
    if (!accion || accion.tipo !== 'pregunta') return null;

    var j = jugadorActual();
    var correcto = (indiceOpcion === accion.correcta);
    var ganadas = 0;
    var bonificado = false;

    if (correcto) {
      var premio = otorgarConchas(j, accion.conchas);
      ganadas = premio.total;
      bonificado = premio.bonificado;
      j.aciertos += 1;
      anotar(j.nombre + ' acierta el Desafío Marino y gana ' + ganadas +
             (ganadas === 1 ? ' concha.' : ' conchas.'));
    } else {
      j.fallos += 1;
      anotar(j.nombre + ' falla el Desafío Marino y no gana conchas.');
    }

    estado.fase = 'fin-turno';
    return {
      correcto: correcto,
      conchas: ganadas,
      bonificado: bonificado,
      correctaIndice: accion.correcta,
      explicacion: accion.explicacion
    };
  }

  /* --- Efectos de cartas y casillas -------------------------------------- */

  /* Devuelve { mensajes:[], reTirada:bool, movimiento:{desde,hasta}|null } */
  function aplicarEfecto() {
    var accion = estado.pendiente;
    if (!accion) return { mensajes: [], reTirada: false, movimiento: null };

    var j = jugadorActual();
    var mensajes = [];
    var reTirada = false;
    var movimiento = null;

    if (accion.tipo === 'corriente') {
      movimiento = mover(j, accion.valor);
      var verbo = accion.valor > 0 ? 'te empuja ' : 'te arrastra ';
      mensajes.push('La corriente ' + verbo + Math.abs(accion.valor) + ' casillas.');
      anotar(j.nombre + (accion.valor > 0 ? ' avanza ' : ' retrocede ') +
             Math.abs(accion.valor) + ' casillas por la corriente.');

    } else if (accion.tipo === 'tesoro') {
      var res = aplicarTesoro(j, accion.carta);
      mensajes = res.mensajes;
      movimiento = res.movimiento;

    } else if (accion.tipo === 'evento') {
      var resEv = aplicarEvento(j, accion.resultado);
      mensajes = resEv.mensajes;
      movimiento = resEv.movimiento;
      reTirada = resEv.reTirada;

    } else if (accion.tipo === 'descanso') {
      mensajes.push('Un tramo tranquilo: no ocurre nada.');

    } else if (accion.tipo === 'meta') {
      mensajes.push('Llegas al arrecife en la posición ' + j.ordenLlegada +
                    '. A partir de ahora esperas al resto de la expedición.');
    }

    estado.fase = reTirada ? 'esperando-tirada' : 'fin-turno';
    return { mensajes: mensajes, reTirada: reTirada, movimiento: movimiento };
  }

  function aplicarTesoro(j, carta) {
    var mensajes = [];
    var movimiento = null;

    switch (carta.efecto) {
      case 'avanzar-y-bonificar':
        movimiento = mover(j, carta.valor);
        j.bonusPendiente = carta.bonus;
        mensajes.push('Avanzas ' + carta.valor + ' casillas.');
        mensajes.push('En tu próximo turno tus conchas valdrán un ' +
                      Math.round(carta.bonus * 100) + '% más.');
        anotar(j.nombre + ' abre El Cofre de la Fortuna y avanza ' + carta.valor + ' casillas.');
        break;

      case 'avanzar':
        movimiento = mover(j, carta.valor);
        mensajes.push('Avanzas ' + carta.valor + ' casillas.');
        anotar(j.nombre + ' avanza ' + carta.valor + ' casillas con ' + carta.titulo + '.');
        break;

      case 'ganar-conchas':
        var premio = otorgarConchas(j, carta.valor);
        mensajes.push('Ganas ' + premio.total +
                      (premio.total === 1 ? ' concha.' : ' conchas.'));
        anotar(j.nombre + ' gana ' + premio.total + ' conchas con ' + carta.titulo + '.');
        break;

      case 'elegir-dado':
        j.dadoElegidoPendiente = true;
        mensajes.push('En tu próximo turno podrás elegir el valor del dado.');
        anotar(j.nombre + ' obtiene La Brújula del Navegante.');
        break;

      case 'robar-concha':
        var lider = lideresEnConchas(j.id);
        if (lider && lider.conchas > 0) {
          lider.conchas -= carta.valor;
          j.conchas += carta.valor;
          mensajes.push('Le quitas ' + carta.valor + ' concha a ' + lider.nombre + '.');
          anotar(j.nombre + ' le quita una concha a ' + lider.nombre + '.');
        } else {
          mensajes.push('Nadie tiene conchas que rescatar todavía.');
          anotar(j.nombre + ' no encuentra conchas en la red.');
        }
        break;
    }

    return { mensajes: mensajes, movimiento: movimiento };
  }

  function aplicarEvento(j, resultado) {
    var mensajes = [];
    var movimiento = null;
    var reTirada = false;

    switch (resultado.efecto) {
      case 'invertir-orden':
        estado.direccion = -estado.direccion;
        mensajes.push('El orden de juego queda invertido para el resto de la partida.');
        anotar('¡Inversión de Turnos! El orden de juego se invierte.');
        break;

      case 'terremoto':
        var afectados = [];
        for (var i = 0; i < estado.jugadores.length; i++) {
          var otro = estado.jugadores[i];
          if (otro.id === j.id || otro.enMeta) continue;
          otro.pos = Tablero.limitar(otro.pos - resultado.valor);
          afectados.push(otro.nombre);
        }
        if (afectados.length) {
          mensajes.push('Retroceden ' + resultado.valor + ' casillas: ' + afectados.join(', ') + '.');
          anotar('¡Terremoto de Casillas! Retroceden ' + afectados.join(', ') + '.');
        } else {
          mensajes.push('No hay nadie más a quien sacudir.');
          anotar('¡Terremoto de Casillas! Pero no afecta a nadie.');
        }
        break;

      case 'volver-a-tirar':
        if (estado.reTiradaDisponible) {
          estado.reTiradaDisponible = false;
          reTirada = true;
          mensajes.push('Vuelves a lanzar el dado.');
          anotar('¡Reinicio de Dados! ' + j.nombre + ' lanza de nuevo.');
        } else {
          mensajes.push('Ya habías repetido tirada este turno: el efecto se desvanece.');
          anotar('El Reinicio de Dados no surte efecto (ya se usó este turno).');
        }
        break;

      case 'retroceder':
        movimiento = mover(j, -resultado.valor);
        mensajes.push('Retrocedes ' + resultado.valor + ' casillas.');
        anotar('¡Desvío de Tropas! ' + j.nombre + ' retrocede ' + resultado.valor + ' casillas.');
        break;

      case 'perder-turno':
        j.pierdeTurno = true;
        mensajes.push('Perderás tu próximo turno.');
        anotar('¡Interrupción de Rutas! ' + j.nombre + ' perderá su próximo turno.');
        break;
    }

    return { mensajes: mensajes, reTirada: reTirada, movimiento: movimiento };
  }

  /* Jugador con más conchas, excluyendo a quien juega la carta. */
  function lideresEnConchas(excluirId) {
    var lider = null;
    for (var i = 0; i < estado.jugadores.length; i++) {
      var j = estado.jugadores[i];
      if (j.id === excluirId) continue;
      if (!lider || j.conchas > lider.conchas) lider = j;
    }
    return lider;
  }

  /* --- Fin de turno y fin de partida -------------------------------------- */

  function todosEnMeta() {
    for (var i = 0; i < estado.jugadores.length; i++) {
      if (!estado.jugadores[i].enMeta) return false;
    }
    return true;
  }

  /* Avanza al siguiente explorador que pueda jugar. Salta a los que ya están
     en la meta y consume el castigo de quienes pierden turno. */
  function finalizarTurno() {
    var jugadorAnterior = jugadorActual();
    if (jugadorAnterior) jugadorAnterior.bonusActivo = 0;

    if (todosEnMeta()) {
      return terminarPartida();
    }

    estado.numeroTurno += 1;

    var intentos = 0;
    var maximo = estado.orden.length * 3;
    var saltados = [];

    while (intentos < maximo) {
      avanzarIndice();
      intentos += 1;
      var siguiente = jugadorActual();

      if (siguiente.enMeta) continue;

      if (siguiente.pierdeTurno) {
        siguiente.pierdeTurno = false;
        saltados.push(siguiente.nombre);
        anotar(siguiente.nombre + ' pierde el turno por la Interrupción de Rutas.');
        continue;
      }

      prepararTurno();
      return {
        terminada: false,
        siguienteId: siguiente.id,
        saltados: saltados
      };
    }

    return terminarPartida();
  }

  /* Gana quien más conchas tenga. Si hay empate, desempata haber llegado
     antes al arrecife. */
  function clasificacion() {
    var lista = estado.jugadores.slice();
    lista.sort(function (a, b) {
      if (b.conchas !== a.conchas) return b.conchas - a.conchas;
      var la = a.ordenLlegada || 999;
      var lb = b.ordenLlegada || 999;
      return la - lb;
    });
    return lista;
  }

  function terminarPartida() {
    estado.terminada = true;
    estado.fase = 'terminada';
    var orden = clasificacion();
    var ganador = orden[0];
    anotar('Fin de la expedición. Gana ' + ganador.nombre + ' con ' +
           ganador.conchas + ' conchas.');

    return {
      terminada: true,
      clasificacion: orden,
      ganador: ganador
    };
  }

  /* Resumen compacto para guardar en el historial. */
  function resumenPartida() {
    var orden = clasificacion();
    return {
      fecha: new Date().toISOString(),
      ganador: orden[0].nombre,
      jugadores: orden.map(function (j) {
        return {
          nombre: j.nombre,
          ficha: j.ficha,
          conchas: j.conchas,
          aciertos: j.aciertos,
          fallos: j.fallos,
          ordenLlegada: j.ordenLlegada
        };
      })
    };
  }

  return {
    nuevaPartida: nuevaPartida,
    restaurar: restaurar,
    estado: function () { return estado; },
    jugadorActual: jugadorActual,
    tirarDado: tirarDado,
    accionPendiente: accionPendiente,
    responder: responder,
    aplicarEfecto: aplicarEfecto,
    finalizarTurno: finalizarTurno,
    clasificacion: clasificacion,
    resumenPartida: resumenPartida,
    todosEnMeta: todosEnMeta
  };
})();
